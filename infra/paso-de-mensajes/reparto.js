if (typeof Motor === "undefined") { var Motor = require("../comun/motor.js"); }

/* Quien calcula que parte: el tramo que sale del rango, MPI_Scatter y
   MPI_Reduce sobre doce numeros, y lo que cuesta mandar el vector. Los
   tiempos son los medidos con integral.cpp y vector.cpp. */

var N = 1000;
var NUMEROS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/* Ryzen 5 3600, la mas rapida de 25 corridas, en milisegundos. */
var PI = { sec: 1270.8, seis: 216.8, speedup: "5,86" };
var VECTOR = { sec: 169.4, repartir: 104.7, seis: 120.3, speedup: "1,41",
  elementos: 96000000, megabytes: 768 };

var EQUIPOS = 4;
var ESTADO = { total: 4, partes: 4, red: 1 };

/* ---------- las cuentas ---------- */

/* Division entera, igual que en C++ con valores positivos. */
function desde(n, rango, total) { return Math.floor(n * rango / total); }
function hasta(n, rango, total) { return Math.floor(n * (rango + 1) / total); }

function tramos(n, total) {
  var lista = [];
  for (var r = 0; r < total; r++) {
    var a = desde(n, r, total), b = hasta(n, r, total);
    lista.push({ rango: r, primero: a, ultimo: b - 1, cuantos: b - a });
  }
  return lista;
}

/* MPI_Scatter con k = 12 / total: lo que sobra no se le manda a nadie. */
function repartir(numeros, total) {
  var k = Math.floor(numeros.length / total);
  var lista = [];
  for (var r = 0; r < total; r++) {
    var mio = numeros.slice(r * k, (r + 1) * k);
    lista.push({ rango: r, mio: mio, parcial: sumar(mio) });
  }
  return lista;
}

function sumar(lista) { return lista.reduce(function (s, x) { return s + x; }, 0); }

function reducir(partes) { return sumar(partes.map(function (p) { return p.parcial; })); }

/* Segundos para mandar los tramos de los demas por una red de g Gbit/s. */
function segundosRed(megabytes, equipos, g) {
  return megabytes * (equipos - 1) / equipos * 8 / 1000 / g;
}

/* Tiempo en un equipo y en cuatro. viaja: megabytes que salen del rango 0 si
   el dato no esta ya repartido. Los tiempos van en segundos. */
function comparar(caso) {
  var uno = caso.elementos * caso.ns / 1e9;
  var red = segundosRed(caso.megabytes, EQUIPOS, 1);
  return { uno: uno, red: red, cuatro: red + uno / EQUIPOS };
}

function convieneRepartir(caso) {
  var c = comparar(caso);
  return c.cuatro < c.uno;
}

function sinRepetir(lista) {
  var vistos = {};
  return lista.filter(function (o) {
    var ya = vistos[o.valor];
    vistos[o.valor] = true;
    return !ya;
  });
}

function fmt(x, d) { return Motor.num(x, d); }

/* Dos cifras que importan: 4,6 con la red lenta y 0,046 con la rapida. */
function segundos(x) { return fmt(x, x >= 1 ? 1 : (x >= 0.1 ? 2 : 3)) + " s"; }

/* ---------- los casos para decidir ---------- */

/* ns por elemento: sumar un double cuesta 169,4 ms / 96 millones, cerca de
   1,8 ns; un rectangulo del area, 1270,8 ms / mil millones, cerca de 1,3. */
var CASOS = [
  { texto: "Sumar 96 millones de <code>double</code> que están en el rango 0",
    elementos: 96000000, ns: 169.4 / 96, megabytes: 768 },
  { texto: "El área que da π: cada proceso deduce su tramo del rango",
    elementos: 1000000000, ns: 1.2708, megabytes: 0 },
  { texto: "Los mismos 96 millones, si cada equipo ya tiene su cuarta parte en el disco",
    elementos: 96000000, ns: 169.4 / 96, megabytes: 0,
    aparte: "La lectura del disco no entra en la cuenta. Por la red viaja un " +
      "<code>double</code> por equipo." },
  { texto: "96 millones en el rango 0, y cada uno pide una cuenta de 20 ns",
    elementos: 96000000, ns: 20, megabytes: 768 },
  { texto: "96 millones en el rango 0, y cada uno pide una cuenta de 200 ns",
    elementos: 96000000, ns: 200, megabytes: 768 }
];

function razonCaso(i, dijo) {
  var caso = CASOS[i], c = comparar(caso);
  var bien = dijo === convieneRepartir(caso);
  var cuenta = "En uno, " + segundos(c.uno) + ". En cuatro, " +
    (c.red > 0 ? segundos(c.red) + " de red más " + segundos(c.uno / EQUIPOS) + " de cálculo."
               : segundos(c.cuatro) + ", sin vector que enviar.");
  return (bien ? "Correcto. " : "No. ") + cuenta + (caso.aparte ? " " + caso.aparte : "");
}

/* ---------- opciones de los numeros ---------- */

function opcionesTramo(total) {
  var a = desde(N, 1, total), b = hasta(N, 1, total);
  return sinRepetir([
    { valor: b - 1, clave: "correcta",
      razon: "Correcto. <code>hasta</code> vale " + b + " y el ciclo usa <code>i &lt; " +
        "hasta</code>, así que el último es " + (b - 1) + "." },
    { valor: b, clave: "incluye",
      razon: b + " es <code>hasta</code>, y el ciclo se detiene antes de ese índice. Con él " +
        "empieza el rango 2." },
    { valor: a, clave: "primero",
      razon: a + " es <code>desde</code>, el primer índice del rango 1." },
    { valor: a - 1, clave: "cero",
      razon: "Ahí termina el rango 0. Los rangos se cuentan desde cero, y el 1 es el segundo " +
        "proceso." }
  ]);
}

function opcionesSuma(total) {
  var partes = repartir(NUMEROS, total);
  var real = reducir(partes), completa = sumar(NUMEROS);
  var k = Math.floor(NUMEROS.length / total);
  var sobran = NUMEROS.slice(k * total);
  var ultimo = partes[total - 1].parcial;
  return sinRepetir([
    { valor: real, clave: "correcta",
      razon: sobran.length === 0
        ? "Correcto. Los " + total + " parciales suman " + real + ", lo mismo que el vector " +
          "completo."
        : "Correcto. <code>12 / 5</code> da " + k + ", se reparten " + k * total + " números y " +
          "nadie recibe el " + sobran.join(" ni el ") + ". El programa termina sin error y el " +
          "total sale mal." },
    { valor: completa, clave: "completa",
      razon: "Eso suma el vector completo. Con " + total + " procesos <code>k</code> vale " + k +
        ", se reparten " + k * total + " números y el " + sobran.join(" y el ") +
        " se quedan en el rango 0 sin sumar." },
    { valor: ultimo, clave: "ultimo",
      razon: ultimo + " es el parcial del último rango. <code>MPI_SUM</code> los junta todos." },
    { valor: partes[0].parcial, clave: "propio",
      razon: partes[0].parcial + " es el parcial del rango 0. Con <code>MPI_Reduce</code> le " +
        "llegan también los de los demás." }
  ]);
}

function opcionesParte() {
  var real = Math.round(VECTOR.repartir / VECTOR.seis * 100);
  return [
    { valor: "13 %", clave: "resto",
      razon: "Ese es el resto, lo que se va en sumar y juntar: 120,3 − 104,7 = 15,6 ms." },
    { valor: real + " %", clave: "correcta",
      razon: "Correcto: 104,7 / 120,3 = 0,87. Quedan 15,6 ms para sumar y juntar, así que agregar " +
        "procesos ya casi no mejora el total." },
    { valor: Math.round(VECTOR.repartir / VECTOR.sec * 100) + " %", clave: "sec",
      razon: "Eso compara con los 169,4 ms de la versión secuencial. La pregunta es por el " +
        "tiempo de la repartida, que son 120,3." },
    { valor: Math.round(VECTOR.seis / VECTOR.sec * 100) + " %", clave: "inverso",
      razon: "Eso es 120,3 / 169,4: lo que tarda la repartida frente a la secuencial." }
  ];
}

function opcionesRed(g) {
  var real = segundosRed(VECTOR.megabytes, EQUIPOS, g);
  return [
    { valor: segundos(real), clave: "correcta",
      razon: "Correcto. Tres tramos de 192 MB son 576 MB, es decir 4608 megabits, y a " + g +
        " Gbit/s tardan " + segundos(real) + ". Sumar los 96 millones en un solo equipo tarda " +
        "0,17 s." + (real < VECTOR.sec / 1000 ? " Con esta red el envío ya tarda menos que la " +
        "suma." : "") },
    { valor: segundos(VECTOR.megabytes * 8 / 1000 / g), clave: "todo",
      razon: "Eso envía los 768 MB. El rango 0 se queda con su cuarta parte y salen 576." },
    { valor: segundos(real / 8), clave: "bytes",
      razon: "Eso trata los 576 MB como si fueran megabits. Cada byte son ocho bits." },
    { valor: segundos(real / 3), clave: "uno",
      razon: "Ese es un solo tramo, 192 MB. Los tres salen del rango 0 por el mismo enlace." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_OTRO = {
  correcta: "Correcto. El quinto número de la llamada a <code>MPI_Reduce</code>, después de la " +
    "operación, es el rango que recibe el resultado, y aquí es el 0. En los demás " +
    "<code>suma</code> se queda como estaba.",
  total: "La llaman todos porque todos ponen su parcial. El resultado llega solo al rango que " +
    "dice la llamada, el 0.",
  parcial: "24 está en <code>parcial</code>, que es otra variable. <code>suma</code> no se " +
    "vuelve a escribir en este proceso.",
  acumulado: "<code>MPI_Reduce</code> no deja resultados intermedios en los demás rangos. El " +
    "único que recibe algo en <code>suma</code> es el 0."
};

/* ---------- pintado y conexiones ---------- */

function iniciar() {
  var casos = new Array(CASOS.length);

  function filas(id, lista) {
    document.getElementById(id).innerHTML = lista.map(function (f) {
      return "<tr>" + f.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
    }).join("");
  }
  function marcar(atributo, valor) {
    document.querySelectorAll("[data-" + atributo + "]").forEach(function (b) {
      b.className = Number(b.dataset[atributo]) === valor ? "primario" : "";
    });
  }
  function alResponder(id, caja) {
    document.getElementById(id).addEventListener("click", function (e) {
      if (e.target.tagName === "BUTTON") { document.getElementById(caja).hidden = false; }
    });
  }

  var opTramo = Motor.opcionesNumericas("op-tramo", "ver-tramo", function () {
    return opcionesTramo(ESTADO.total);
  });
  function pintarTramos() {
    marcar("total", ESTADO.total);
    document.getElementById("caja-tramos").hidden = true;
    filas("cuerpo-tramos", tramos(N, ESTADO.total).map(function (t) {
      return [t.rango, t.primero, t.ultimo, t.cuantos];
    }));
    opTramo.refrescar();
  }

  var opSuma = Motor.opcionesNumericas("op-suma", "ver-suma", function () {
    return opcionesSuma(ESTADO.partes);
  });
  function pintarPartes() {
    marcar("partes", ESTADO.partes);
    document.getElementById("caja-partes").hidden = true;
    filas("cuerpo-partes", repartir(NUMEROS, ESTADO.partes).map(function (p) {
      return [p.rango, p.mio.join(", "), p.parcial];
    }));
    opSuma.refrescar();
  }

  var opRed = Motor.opcionesNumericas("op-red", "ver-red", function () {
    return opcionesRed(ESTADO.red);
  });
  function pintarRed(abierto) {
    var t = segundosRed(VECTOR.megabytes, EQUIPOS, ESTADO.red);
    marcar("red", ESTADO.red);
    Motor.pintarChips("chips-red", [
      { texto: "sumar todo en un equipo", valor: "0,17 s" },
      { texto: "enviar los tres tramos", valor: abierto ? segundos(t) : "?", cuenta: true },
      { texto: "enviar y sumar en cuatro",
        valor: abierto ? segundos(t + VECTOR.sec / 1000 / EQUIPOS) : "?", cuenta: true }
    ]);
  }

  function pintarCasos() {
    document.getElementById("cuerpo-casos").innerHTML = CASOS.map(function (c, i) {
      var dijo = casos[i];
      var botones = [[true, "se reparte"], [false, "en uno solo"]].map(function (b) {
        return "<button data-caso=\"" + i + "\" data-si=\"" + b[0] + "\"" +
          (dijo === b[0] ? " class=\"primario\"" : "") + ">" + b[1] + "</button>";
      }).join("");
      return "<tr><td style=\"text-align:left\">" + c.texto + "</td><td><div class=\"opciones\" " +
        "style=\"justify-content:center\">" + botones + "</div></td><td style=\"text-align:left\">" +
        (dijo === undefined ? "<span class=\"pend\">sin responder</span>" : razonCaso(i, dijo)) +
        "</td></tr>";
    }).join("");
    var bien = casos.filter(function (d, i) { return d === convieneRepartir(CASOS[i]); }).length;
    document.getElementById("progreso-casos").textContent = bien + " de " + CASOS.length + " bien";
    document.getElementById("nota-casos").hidden = bien < CASOS.length;
    document.querySelectorAll("#cuerpo-casos button").forEach(function (b) {
      b.addEventListener("click", function () {
        casos[Number(b.dataset.caso)] = b.dataset.si === "true";
        pintarCasos();
      });
    });
  }

  document.querySelectorAll("[data-total]").forEach(function (b) {
    b.addEventListener("click", function () {
      ESTADO.total = Number(b.dataset.total);
      pintarTramos();
    });
  });
  document.querySelectorAll("[data-partes]").forEach(function (b) {
    b.addEventListener("click", function () {
      ESTADO.partes = Number(b.dataset.partes);
      pintarPartes();
    });
  });
  document.querySelectorAll("[data-red]").forEach(function (b) {
    b.addEventListener("click", function () {
      ESTADO.red = Number(b.dataset.red);
      opRed.refrescar();
      pintarRed(false);
    });
  });
  alResponder("op-tramo", "caja-tramos");
  alResponder("op-suma", "caja-partes");
  document.getElementById("op-red").addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { pintarRed(true); }
  });
  document.getElementById("btn-reiniciar").addEventListener("click", function () {
    casos = new Array(CASOS.length);
    pintarCasos();
  });

  filas("cuerpo-medidas", [
    ["el área que da π", fmt(PI.sec, 1) + " ms", fmt(PI.seis, 1) + " ms", PI.speedup],
    ["el vector del rango 0", fmt(VECTOR.sec, 1) + " ms", fmt(VECTOR.seis, 1) + " ms",
      VECTOR.speedup]
  ]);
  pintarTramos();
  pintarPartes();
  pintarRed(false);
  pintarCasos();
  Motor.opcionesNumericas("op-parte", "ver-parte", opcionesParte);
  Motor.conectarOpciones("op-otro", "ver-otro", RAZONES_OTRO);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    N: N, NUMEROS: NUMEROS, PI: PI, VECTOR: VECTOR, CASOS: CASOS, tramos: tramos,
    repartir: repartir, reducir: reducir, segundosRed: segundosRed, comparar: comparar,
    convieneRepartir: convieneRepartir, razonCaso: razonCaso, opcionesTramo: opcionesTramo,
    opcionesSuma: opcionesSuma, opcionesParte: opcionesParte, opcionesRed: opcionesRed,
    RAZONES_OTRO: RAZONES_OTRO
  };
}
