if (typeof Motor === "undefined") { var Motor = require("../comun/motor.js"); }

/* El monitor de latidos.py: un nodo muere, otro se pausa, y un plazo decide
   de quien se sospecha. Todo en milisegundos enteros. Los latidos caen cada
   200 ms, el ultimo antes de cada segundo en ,99, que es la fase de la
   corrida medida. */

var CADA = 200;
var DURA = 5000;
var MUERE_C = 1000;
var PAUSA_B = { desde: 2000, dura: 1200 };
var FASE = 190;
var NOMBRES = ["A", "B", "C"];

var PLAZOS_TABLA = [500, 1000, 1200, 1500, 2000, 3000];
var ESTADO = { plazo: 500 };

/* ---------- el simulador ---------- */

/* El ciclo de nodo() en latidos.py: mira la hora, tal vez muere o se pausa,
   manda el latido y duerme. */
function latidos(nombre) {
  var ahora = FASE - CADA, pausado = false, vivo = true, lista = [];
  while (vivo && ahora < DURA) {
    if (nombre === "C" && ahora >= MUERE_C) {
      vivo = false;
    } else {
      if (nombre === "B" && ahora >= PAUSA_B.desde && !pausado) {
        pausado = true;
        ahora += PAUSA_B.dura;
      }
      lista.push(ahora);
      ahora += CADA;
    }
  }
  return lista;
}

/* Lo que anuncia el monitor: [{ t, nodo, tipo }], en orden. */
function avisos(plazo) {
  var lista = [];
  NOMBRES.forEach(function (n) {
    var l = latidos(n);
    l.forEach(function (t, i) {
      var sigue = i + 1 < l.length ? l[i + 1] : DURA;
      if (t + plazo < sigue) {
        lista.push({ t: t + plazo, nodo: n, tipo: "sospecha" });
        if (i + 1 < l.length) { lista.push({ t: sigue, nodo: n, tipo: "vuelve" }); }
      }
    });
  });
  return lista.sort(function (a, b) { return a.t - b.t; });
}

function detecta(nombre, plazo) {
  var a = avisos(plazo).filter(function (x) {
    return x.nodo === nombre && x.tipo === "sospecha";
  });
  return a.length ? a[0].t : null;
}

/* El silencio mas largo de un nodo que sigue vivo. */
function silencioMaximo(nombre) {
  var l = latidos(nombre), mayor = 0;
  for (var i = 1; i < l.length; i++) { mayor = Math.max(mayor, l[i] - l[i - 1]); }
  return mayor;
}

/* 1490 -> "1,5", con un decimal siempre, como lo imprime el programa. */
function seg(ms) { return (ms / 1000).toFixed(1).replace(".", ","); }

function lineas(plazo) {
  return avisos(plazo).map(function (a) {
    var hora = "[" + (a.t / 1000).toFixed(1) + " s] " + a.nodo;
    return a.tipo === "sospecha"
      ? hora + " lleva " + (plazo / 1000).toFixed(1) + " s callado: sospechoso"
      : hora + " volvió a latir: estaba vivo";
  });
}

/* ---------- opciones de los numeros ---------- */

function sinRepetir(lista) {
  var vistos = {};
  return lista.filter(function (o) {
    var ya = vistos[o.valor];
    vistos[o.valor] = true;
    return !ya;
  });
}

function opcionesSospecha(plazo) {
  var real = detecta("C", plazo);
  return sinRepetir([
    { valor: seg(real) + " s", clave: "correcta",
      razon: "Correcto. El último latido de C llegó justo antes del segundo 1, y el monitor " +
        "espera " + seg(plazo) + " s desde ahí." },
    { valor: seg(plazo) + " s", clave: "arranque",
      razon: "Eso cuenta el plazo desde el arranque. El reloj del plazo vuelve a empezar con cada " +
        "latido, y C latió hasta el segundo 1." },
    { valor: seg(MUERE_C) + " s", clave: "muerte",
      razon: "Ahí murió C. El monitor no se entera en ese momento: solo deja de recibir, y tiene " +
        "que esperar a que venza el plazo." },
    { valor: seg(MUERE_C + CADA) + " s", clave: "falta",
      razon: "Ahí falta el primer latido. Uno que se retrasa no alcanza para sospechar: el " +
        "monitor tolera " + seg(plazo) + " s de silencio." }
  ]);
}

function opcionesMinimo() {
  return [
    { valor: "1,0 s", clave: "corto",
      razon: "Con 1 s sospecha de B en el 3,0, y B vuelve a latir en el 3,4." },
    { valor: "1,2 s", clave: "pausa",
      razon: "Es lo que dura la pausa, y falta contar los 0,2 s que ya habían pasado desde el " +
        "último latido. El silencio completo es de " + seg(silencioMaximo("B")) + " s, y con " +
        "este plazo B queda acusado en el 3,2." },
    { valor: "1,5 s", clave: "correcta",
      razon: "Correcto. B calla " + seg(silencioMaximo("B")) + " s: los 0,2 desde su último " +
        "latido y los 1,2 de la pausa. A cambio, la muerte de C se descubre en el 2,5." },
    { valor: "3,0 s", clave: "largo",
      razon: "Tampoco acusa a B, pero hay uno más corto que lo logra. Con 3 s la muerte de C se " +
        "descubre en el 4,0." }
  ];
}

/* ---------- las dos tablas de clasificar ---------- */

var CAUSAS = [
  { texto: "B se apagó antes de empezar", veces: 1,
    razon: "Lo hace C. B ya no iba a hacerlo." },
  { texto: "B está saturado y responde tarde", veces: 2,
    razon: "Lo hacen los dos. B no sabe que A dejó de esperarlo." },
  { texto: "Se perdió la respuesta de B", veces: 2,
    razon: "B ya lo había hecho cuando su respuesta se perdió. C lo repite." },
  { texto: "Se perdió la pregunta de A", veces: 1,
    razon: "Lo hace C. B nunca se enteró del encargo." }
];

var INDICIOS = [
  { clave: "proceso", rotulo: "el proceso no está" },
  { clave: "camino", rotulo: "el camino entre A y B" },
  { clave: "b", rotulo: "B cayó o quedó aislado" },
  { clave: "a", rotulo: "el aislado es A" }
];

var PISTAS = [
  { texto: "El equipo de B rechaza la conexión de inmediato", clave: "proceso",
    razon: "Alguien contestó para rechazarla: el equipo y la red viven, y nadie escucha en ese " +
      "puerto." },
  { texto: "A no llega a nadie", clave: "a",
    razon: "Que B, C y D fallen a la vez es menos probable que un corte del lado de A." },
  { texto: "A no llega a B, pero C y D sí", clave: "camino",
    razon: "B le contesta a los demás. Lo que falla está entre A y B." },
  { texto: "Ni A ni C ni D llegan a B, y entre ellos sí se hablan", clave: "b",
    razon: "Lo común a los tres intentos es B. No se sabe si está apagado o aislado." }
];

/* ---------- razones de cada bloque ---------- */

var RAZONES_CORTO = {
  correcta: "Correcto. Entre dos latidos sanos pasan 0,2 s, más que el plazo. La corrida se llena " +
    "de avisos de sospecha seguidos de <code>volvió a latir</code>. El plazo tiene que cubrir " +
    "varios latidos.",
  mejor: "Sospecharía de C antes, y también de cualquiera que esté sano: entre dos latidos pasan " +
    "0,2 s y el plazo vence a los 0,15.",
  igual: "El monitor revisa el silencio todo el tiempo, no solo cuando llega un latido. A los " +
    "0,15 s ya lo declara sospechoso.",
  soloB: "Antes de su pausa B late igual que A. El plazo le vence a los tres por la misma razón."
};

var RAZONES_SEGURO = {
  correcta: "Correcto. Ninguna observación separa a un B apagado de un B aislado que sigue " +
    "trabajando. Preguntar a otros mejora la sospecha y no la vuelve certeza.",
  tres: "Descarta que falle solo el camino de A. Si el corte dejó a B por fuera de la red, los " +
    "tres ven lo mismo y B sigue vivo.",
  plazo: "La próxima pausa puede ser más larga que todas las anteriores. Un plazo largo baja la " +
    "cantidad de errores y no los elimina.",
  otra: "Un cuarto nodo del mismo lado del corte vería lo mismo que los otros tres."
};

/* ---------- pintado y conexiones ---------- */

function barras(plazo) {
  return NOMBRES.map(function (n) {
    var l = latidos(n), bloques = [], inicio = 0;
    function agregar(a, b, color, texto) {
      if (b > a) { bloques.push({ inicio: a / 1000, fin: b / 1000, color: color, texto: texto }); }
    }
    l.forEach(function (t, i) {
      var sigue = i + 1 < l.length ? l[i + 1] : DURA;
      if (sigue - t > CADA) {
        agregar(inicio, t, "var(--azul)", "late");
        agregar(t, Math.min(t + plazo, sigue), "var(--ambar)", "calla");
        agregar(t + plazo, sigue, "var(--rojo)", "sospecha");
        inicio = sigue;
      }
    });
    if (inicio < DURA) { agregar(inicio, DURA, "var(--azul)", "late"); }
    return { rotulo: "nodo " + n, bloques: bloques, valor: "" };
  });
}

function filasPlazos() {
  return PLAZOS_TABLA.map(function (p) {
    var c = detecta("C", p), b = detecta("B", p);
    return [seg(p) + " s", seg(c) + " s", seg(p) + " s",
      b === null ? "sin error" : "acusado en " + seg(b) + " s"];
  });
}

function iniciar() {
  function tabla(ids, filas, opciones, buena, pinta, nota) {
    var dijo = new Array(filas.length);
    function pintar() {
      document.getElementById(ids.cuerpo).innerHTML = filas.map(function (f, i) {
        var botones = opciones.map(function (o) {
          return "<button data-i=\"" + i + "\" data-v=\"" + o.clave + "\"" +
            (dijo[i] === o.clave ? " class=\"primario\"" : "") + ">" + o.rotulo + "</button>";
        }).join("");
        var celda = dijo[i] === undefined ? "<span class=\"pend\">sin responder</span>"
          : (dijo[i] === buena(f) ? "Correcto. " : "No. ") + pinta(f);
        return "<tr><td style=\"text-align:left\">" + f.texto + "</td><td><div class=\"opciones\"" +
          " style=\"justify-content:center\">" + botones +
          "</div></td><td style=\"text-align:left\">" + celda + "</td></tr>";
      }).join("");
      var bien = dijo.filter(function (d, i) { return d === buena(filas[i]); }).length;
      document.getElementById(ids.progreso).textContent = bien + " de " + filas.length + " bien";
      if (nota) { document.getElementById(nota).hidden = bien < filas.length; }
      document.querySelectorAll("#" + ids.cuerpo + " button").forEach(function (b) {
        b.addEventListener("click", function () {
          dijo[Number(b.dataset.i)] = b.dataset.v;
          pintar();
        });
      });
    }
    document.getElementById(ids.boton).addEventListener("click", function () {
      dijo = new Array(filas.length);
      pintar();
    });
    pintar();
  }

  var opSospecha = Motor.opcionesNumericas("op-sospecha", "ver-sospecha", function () {
    return opcionesSospecha(ESTADO.plazo);
  });
  function pintarMonitor() {
    document.querySelectorAll("[data-plazo]").forEach(function (b) {
      b.className = Number(b.dataset.plazo) === ESTADO.plazo ? "primario" : "";
    });
    document.getElementById("caja-traza").hidden = true;
    document.getElementById("traza-latidos").innerHTML =
      ["$ python latidos.py " + ESTADO.plazo / 1000].concat(lineas(ESTADO.plazo))
        .map(function (l) {
          return "<div class=\"linea\"><span class=\"txt\">" + l + "</span></div>";
        }).join("");
    Motor.pintarGantt("panel-latidos", barras(ESTADO.plazo), DURA / 1000);
    opSospecha.refrescar();
  }
  document.querySelectorAll("[data-plazo]").forEach(function (b) {
    b.addEventListener("click", function () {
      ESTADO.plazo = Number(b.dataset.plazo);
      pintarMonitor();
    });
  });
  document.getElementById("op-sospecha").addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { document.getElementById("caja-traza").hidden = false; }
  });
  pintarMonitor();

  Motor.opcionesNumericas("op-minimo", "ver-minimo", opcionesMinimo);
  document.getElementById("cuerpo-plazos").innerHTML = filasPlazos().map(function (f) {
    return "<tr><td>" + f.join("</td><td>") + "</td></tr>";
  }).join("");
  document.getElementById("op-minimo").addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { document.getElementById("caja-plazos").hidden = false; }
  });

  tabla({ cuerpo: "cuerpo-causas", progreso: "progreso-causas", boton: "btn-causas" }, CAUSAS,
    [{ clave: "1", rotulo: "una vez" }, { clave: "2", rotulo: "dos veces" }],
    function (f) { return String(f.veces); }, function (f) { return f.razon; }, "nota-causas");
  tabla({ cuerpo: "cuerpo-pistas", progreso: "progreso-pistas", boton: "btn-pistas" }, PISTAS,
    INDICIOS, function (f) { return f.clave; }, function (f) { return f.razon; }, null);

  Motor.conectarOpciones("op-corto", "ver-corto", RAZONES_CORTO);
  Motor.conectarOpciones("op-seguro", "ver-seguro", RAZONES_SEGURO);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    latidos: latidos, avisos: avisos, detecta: detecta, silencioMaximo: silencioMaximo,
    lineas: lineas, barras: barras, filasPlazos: filasPlazos, CAUSAS: CAUSAS, PISTAS: PISTAS,
    INDICIOS: INDICIOS, opcionesSospecha: opcionesSospecha, opcionesMinimo: opcionesMinimo,
    RAZONES_CORTO: RAZONES_CORTO, RAZONES_SEGURO: RAZONES_SEGURO
  };
}
