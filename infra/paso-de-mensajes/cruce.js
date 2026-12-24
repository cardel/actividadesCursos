if (typeof Motor === "undefined") { var Motor = require("../comun/motor.js"); }

/* Dos envios que se cruzan: los tres ordenes de cruce.cpp y un anillo de P
   procesos. Un mensaje que cabe en el bufer deja regresar a MPI_Send; uno
   grande espera a que el otro lado este en su MPI_Recv. */

/* Lo medido con Open MPI 5.0.11: con 1000 enteros cabe, con 1100 no. */
var CABE = 1000;

var ESTADO = { orden: "turnos", n: 1 };

/* ---------- el simulador ---------- */

function cabe(n) { return n <= CABE; }

function envia(a) { return { op: "envia", con: a }; }
function recibe(de) { return { op: "recibe", con: de }; }

function programaCruce(orden) {
  var primeroEnvia = [envia(1), recibe(1)];
  var primeroRecibe = [recibe(0), envia(0)];
  if (orden === "recibir") { return [[recibe(1), envia(1)], primeroRecibe]; }
  if (orden === "enviar") { return [primeroEnvia, [envia(0), recibe(0)]]; }
  return [primeroEnvia, primeroRecibe];
}

/* recibePrimero(rango) dice si ese proceso llama antes a MPI_Recv. */
function programaAnillo(p, recibePrimero) {
  var programas = [];
  for (var r = 0; r < p; r++) {
    var e = envia((r + 1) % p), l = recibe((r + p - 1) % p);
    programas.push(recibePrimero(r) ? [l, e] : [e, l]);
  }
  return programas;
}

/* Avanza por rondas. En cada una se mira en que linea esta cada proceso y
   pasa todo lo que puede pasar con esa foto. Termina cuando nadie avanza. */
function simular(programas, n) {
  var linea = programas.map(function () { return 0; });
  var guardados = {};                      // mensajes en el bufer, "de>a"
  var rondas = [];
  var avanzo = true;

  function actual(r) { return programas[r][linea[r]] || null; }

  while (avanzo) {
    var foto = programas.map(function (x, r) { return actual(r); });
    var pasan = [], mueve = {}, llegan = [];
    foto.forEach(function (o, r) {
      if (o === null) { return; }
      if (o.op === "envia") {
        var otro = foto[o.con];
        var encuentro = otro !== null && otro.op === "recibe" && otro.con === r;
        if (cabe(n)) {
          llegan.push(r + ">" + o.con);
          mueve[r] = true;
          pasan.push({ de: r, a: o.con, modo: "bufer" });
        } else if (encuentro) {
          mueve[r] = true;
          mueve[o.con] = true;
          pasan.push({ de: r, a: o.con, modo: "directo" });
        }
      } else if (guardados[o.con + ">" + r]) {
        guardados[o.con + ">" + r] = false;
        mueve[r] = true;
        pasan.push({ de: o.con, a: r, modo: "recibido" });
      }
    });
    llegan.forEach(function (k) { guardados[k] = true; });
    Object.keys(mueve).forEach(function (r) { linea[r] += 1; });
    avanzo = pasan.length > 0;
    if (avanzo) {
      rondas.push({ pasan: pasan, linea: linea.slice() });
    }
  }
  var terminan = linea.filter(function (l, r) { return l === programas[r].length; }).length;
  return { rondas: rondas, terminan: terminan, completo: terminan === programas.length,
    linea: linea };
}

function corridaCruce(orden, n) { return simular(programaCruce(orden), n); }

function rondasAnillo(p, regla) {
  var s = simular(programaAnillo(p, regla), 1000000);
  return s.completo ? s.rondas.length : null;
}

function soloElCero(r) { return r === 0; }
function losImpares(r) { return r % 2 === 1; }
function ninguno() { return false; }

/* ---------- textos ---------- */

function textoOp(o) {
  if (!o) { return "terminó"; }
  return o.op === "envia" ? "<code>MPI_Send</code> al " + o.con
                          : "<code>MPI_Recv</code> del " + o.con;
}

function textoPasa(m) {
  if (m.modo === "bufer") { return "el envío del " + m.de + " se copia en el búfer"; }
  if (m.modo === "recibido") { return "el " + m.a + " recoge lo del " + m.de; }
  return "el " + m.de + " le entrega al " + m.a;
}

function explicarCruce(orden, n) {
  if (orden === "recibir") {
    return "Los dos están en <code>MPI_Recv</code>, y el envío que cada uno espera es la línea " +
      "siguiente del otro. Pasa con cualquier tamaño, aun con un entero: no hay mensaje que " +
      "guardar porque nadie ha enviado.";
  }
  if (orden === "turnos") {
    return "El 0 envía y encuentra al 1 recibiendo. Después se cambian los papeles. El tamaño " +
      "no importa: con 1.000.000 de enteros también termina.";
  }
  return cabe(n)
    ? "Cada mensaje cabe en el búfer, <code>MPI_Send</code> regresa y los dos alcanzan a " +
      "recibir. Termina por el tamaño del mensaje, no por el orden de las llamadas."
    : "El mensaje no cabe en el búfer y <code>MPI_Send</code> espera a que el otro empiece a " +
      "recibir. El otro está en su propio <code>MPI_Send</code>, esperando lo mismo.";
}

function filasRondas(orden, n) {
  var programas = programaCruce(orden);
  var s = simular(programas, n);
  var filas = s.rondas.map(function (r, i) {
    return [i + 1, r.pasan.map(textoPasa).join("; "),
      textoOp(programas[0][r.linea[0]]), textoOp(programas[1][r.linea[1]])];
  });
  if (!s.completo) {
    filas.push([filas.length + 1, "nada", textoOp(programas[0][s.linea[0]]),
      textoOp(programas[1][s.linea[1]])]);
  }
  return filas;
}

function filasAnillo() {
  return [4, 8, 16].map(function (p) {
    return [p, rondasAnillo(p, soloElCero) + " rondas", rondasAnillo(p, losImpares) + " rondas"];
  });
}

/* ---------- opciones de los numeros ---------- */

function opcionesAnillo() {
  var real = simular(programaAnillo(4, ninguno), 1000000).terminan;
  return [
    { valor: real, clave: "correcta",
      razon: "Correcto. Los cuatro están en <code>MPI_Send</code> y nadie recibe. Es el mismo " +
        "ciclo de dos procesos, con cuatro." },
    { valor: 1, clave: "uno",
      razon: "Para que uno termine, alguien tendría que recibirle. Los otros tres también están " +
        "enviando." },
    { valor: 2, clave: "dos",
      razon: "Habría dos si la mitad recibiera mientras la otra mitad envía. Aquí los cuatro " +
        "ejecutan primero la misma línea." },
    { valor: 4, clave: "todos",
      razon: "Con mil enteros terminan los cuatro, porque el mensaje cabe en el búfer. Con un " +
        "millón cada <code>MPI_Send</code> espera a su receptor." }
  ];
}

function opcionesRondas() {
  var real = rondasAnillo(4, soloElCero);
  return [
    { valor: real, clave: "correcta",
      razon: "Correcto: 3 le entrega a 0, después 2 a 3, 1 a 2 y 0 a 1. Cada mensaje destraba al " +
        "siguiente, así que pasan de uno en uno." },
    { valor: 1, clave: "una",
      razon: "En la primera ronda solo hay alguien recibiendo, el 0. Los demás siguen en su " +
        "<code>MPI_Send</code>." },
    { valor: rondasAnillo(4, losImpares), clave: "dos",
      razon: "Dos rondas hacen falta cuando la mitad recibe primero. Con un solo proceso " +
        "cambiado los mensajes pasan de uno en uno." },
    { valor: 3, clave: "falta",
      razon: "Falta el envío del 0, que es el último: primero recibe del 3 y envía cuando el 1 " +
        "ya está recibiendo." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_ARREGLO = {
  correcta: "Correcto. Así cada envío encuentra al otro recibiendo y el tamaño deja de " +
    "importar. Es el orden por turnos de la primera parte.",
  trozos: "Los dos seguirían enviando a la vez. Cada trozo ocupa búfer hasta que el otro lo " +
    "recibe, y el programa vuelve a depender de un límite que cambia con la instalación.",
  barrera: "La barrera junta a los dos justo antes de <code>MPI_Send</code>. Al salir, los dos " +
    "envían y ninguno recibe: el ciclo es el mismo.",
  plazo: "Más tiempo no destraba nada. Los dos esperan algo que solo el otro puede hacer, y el " +
    "otro también está esperando."
};

var RAZONES_PRIMERO = {
  correcta: "Correcto. El 0 es el único que está recibiendo, y recibe del 3. Cuando el 3 termina " +
    "de enviar pasa a recibir, y entonces puede enviar el 2.",
  uno: "El 1 le envía al 2, que también está enviando. Será el tercero en lograrlo.",
  todos: "Un envío grande necesita que su destino esté recibiendo. De los tres destinos, solo el " +
    "0 lo está.",
  cero: "El 0 está recibiendo; su envío es la segunda línea y resulta ser el último del anillo."
};

/* ---------- pintado y conexiones ---------- */

function iniciar() {
  var vistas = {};
  var veredicto = document.getElementById("ver-acaba");

  function marcar(selector, atributo, valor) {
    document.querySelectorAll(selector).forEach(function (b) {
      b.className = b.dataset[atributo] === String(valor) ? "primario" : "";
    });
  }

  function pintar() {
    marcar("[data-orden]", "orden", ESTADO.orden);
    marcar("[data-n]", "n", ESTADO.n);
    var p = programaCruce(ESTADO.orden);
    document.getElementById("cuerpo-programa").innerHTML = [0, 1].map(function (i) {
      return "<tr><td>" + (i === 0 ? "primero" : "después") + "</td><td>" + textoOp(p[0][i]) +
        "</td><td>" + textoOp(p[1][i]) + "</td></tr>";
    }).join("");
    document.getElementById("caja-rondas").hidden = true;
    veredicto.className = "veredicto";
    veredicto.innerHTML = "";
    var lista = Object.keys(vistas);
    Motor.pintarChips("chips-cruce", [
      { texto: "combinaciones probadas", valor: lista.length + " de 12" },
      { texto: "terminan", valor: lista.filter(function (k) { return vistas[k]; }).length,
        cuenta: true },
      { texto: "se cuelgan", valor: lista.filter(function (k) { return !vistas[k]; }).length,
        cuenta: true }
    ]);
  }

  document.querySelectorAll("[data-orden]").forEach(function (b) {
    b.addEventListener("click", function () { ESTADO.orden = b.dataset.orden; pintar(); });
  });
  document.querySelectorAll("[data-n]").forEach(function (b) {
    b.addEventListener("click", function () { ESTADO.n = Number(b.dataset.n); pintar(); });
  });
  document.querySelectorAll("[data-fin]").forEach(function (b) {
    b.addEventListener("click", function () {
      var s = corridaCruce(ESTADO.orden, ESTADO.n);
      var bien = (b.dataset.fin === "termina") === s.completo;
      vistas[ESTADO.orden + ESTADO.n] = s.completo;
      pintar();
      veredicto.className = "veredicto " + (bien ? "bien" : "mal");
      veredicto.innerHTML = (bien ? "Correcto. " : "No. ") +
        explicarCruce(ESTADO.orden, ESTADO.n);
      document.getElementById("cuerpo-rondas").innerHTML =
        filasRondas(ESTADO.orden, ESTADO.n).map(function (f) {
          return "<tr>" + f.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
        }).join("");
      document.getElementById("caja-rondas").hidden = false;
    });
  });
  pintar();

  document.getElementById("cuerpo-anillo").innerHTML = filasAnillo().map(function (f) {
    return "<tr><td>" + f.join("</td><td>") + "</td></tr>";
  }).join("");
  Motor.opcionesNumericas("op-anillo", "ver-anillo", opcionesAnillo);
  Motor.opcionesNumericas("op-rondas", "ver-rondas", opcionesRondas);
  document.getElementById("op-rondas").addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { document.getElementById("caja-anillo").hidden = false; }
  });
  Motor.conectarOpciones("op-arreglo", "ver-arreglo", RAZONES_ARREGLO);
  Motor.conectarOpciones("op-primero", "ver-primero", RAZONES_PRIMERO);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    simular: simular, programaCruce: programaCruce, programaAnillo: programaAnillo,
    corridaCruce: corridaCruce, rondasAnillo: rondasAnillo, soloElCero: soloElCero,
    losImpares: losImpares, ninguno: ninguno, filasRondas: filasRondas,
    filasAnillo: filasAnillo, explicarCruce: explicarCruce, opcionesAnillo: opcionesAnillo,
    opcionesRondas: opcionesRondas, RAZONES_ARREGLO: RAZONES_ARREGLO,
    RAZONES_PRIMERO: RAZONES_PRIMERO
  };
}
