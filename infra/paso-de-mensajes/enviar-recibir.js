if (typeof Motor === "undefined") { var Motor = require("../comun/motor.js"); }

/* Enviar y recibir con MPI: la corrida de enviar.cpp paso a paso, el instante
   en que el receptor sale de MPI_Recv segun quien llegue primero, la etiqueta
   que no coincide y tres resultados recogidos en orden fijo. */

/* La corrida de enviar.cpp con dos procesos. linea0 y linea1 son las lineas
   del codigo en que esta cada rango. */
var CORRIDA = [
  { t: "0,0", linea0: 2, linea1: null, hace0: "calcula", hace1: "arranca",
    dato0: 0, dato1: 0 },
  { t: "0,0", linea0: 2, linea1: 6, hace0: "calcula",
    hace1: "llega a <code>MPI_Recv</code> y se detiene", dato0: 0, dato1: 0 },
  { t: "2,0", linea0: 3, linea1: 6, hace0: "guarda el resultado", hace1: "sigue detenido",
    dato0: 42, dato1: 0 },
  { t: "2,0", linea0: 4, linea1: 6, hace0: "envía 42", hace1: "sigue detenido",
    dato0: 42, dato1: 0 },
  { t: "2,0", linea0: null, linea1: null, hace0: "termina", hace1: "recibió 42 y sigue",
    dato0: 42, dato1: 42 }
];

var TARDAN = [6, 1, 2];
var ESTADO = { cero: 2, uno: 1 };

/* ---------- las cuentas ---------- */

/* El receptor sale cuando ya llamo a MPI_Recv y el mensaje ya salio. */
function salida(cero, uno) { return Math.max(cero, uno); }
function espera(cero, uno) { return Math.max(0, cero - uno); }

/* Recibir en orden fijo: despues de cada MPI_Recv el reloj queda en el maximo
   entre lo que iba y lo que tardo ese proceso. */
function recoger(tardan) {
  var reloj = 0;
  return tardan.map(function (t) {
    reloj = Math.max(reloj, t);
    return reloj;
  });
}

function sinRepetir(lista) {
  var vistos = {};
  return lista.filter(function (o) {
    var ya = vistos[o.valor];
    vistos[o.valor] = true;
    return !ya;
  });
}

/* ---------- opciones de los numeros ---------- */

function opcionesSalida(cero, uno) {
  var real = salida(cero, uno);
  var razon = cero > uno
    ? "Llega a <code>MPI_Recv</code> en el segundo " + uno + " y no hay mensaje. Se detiene " +
      espera(cero, uno) + " s, hasta que el rango 0 envía en el " + cero + "."
    : "El mensaje salió en el segundo " + cero + " y quedó guardado. Cuando el rango 1 llama a " +
      "<code>MPI_Recv</code> en el " + uno + " ya lo encuentra y no espera.";
  return sinRepetir([
    { valor: real, clave: "correcta", razon: "Correcto. " + razon },
    { valor: cero + uno, clave: "suma",
      razon: "Eso suma los dos trabajos, como si uno esperara a que el otro terminara para " +
        "empezar. Los dos corren a la vez. " + razon },
    { valor: Math.min(cero, uno), clave: "primero",
      razon: "En ese segundo solo uno de los dos está listo. Para salir de " +
        "<code>MPI_Recv</code> hacen falta el mensaje y quien lo pida. " + razon },
    { valor: Math.abs(cero - uno), clave: "resta",
      razon: "Esa es la diferencia entre los dos, no un instante del reloj. " + razon }
  ]);
}

function opcionesTres() {
  var real = recoger(TARDAN)[TARDAN.length - 1];
  return [
    { valor: real, clave: "correcta",
      razon: "Correcto. El primer <code>MPI_Recv</code> termina en el 6. Los otros dos mensajes " +
        "ya estaban esperando, y los dos <code>MPI_Recv</code> que faltan salen enseguida." },
    { valor: TARDAN.reduce(function (s, t) { return s + t; }, 0), clave: "suma",
      razon: "Nueve es la suma de los tres, lo que tardaría un solo proceso haciendo las tres " +
        "cuentas. Aquí corren a la vez." },
    { valor: 2, clave: "ultimo",
      razon: "En el segundo 2 llega el del rango 3, que es el último que se recibe. Antes de ese " +
        "<code>MPI_Recv</code> está el del rango 1, que tarda 6." },
    { valor: 3, clave: "promedio",
      razon: "Tres es el promedio de los tres tiempos. Lo que cuenta es el más lento." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_HOLA = {
  correcta: "Correcto. Una corrida imprimió 3, 2, 0, 1 y la siguiente puede dar otro orden: los " +
    "cuatro procesos escriben cuando les toca y nadie los coordina.",
  uno: "Los cuatro procesos ejecutan el archivo completo, también el <code>printf</code>. Para " +
    "que imprima solo el 0 hay que escribir <code>if (rango == 0)</code>.",
  orden: "Los procesos son independientes y cada uno llega al <code>printf</code> cuando puede. " +
    "Una corrida de este programa imprimió 3, 2, 0, 1.",
  igual: "El archivo es el mismo y <code>rango</code> no: cada proceso recibe un número distinto " +
    "de <code>MPI_Comm_rank</code>."
};

var RAZONES_COPIA = {
  correcta: "Correcto. <code>MPI_Recv</code> dejó una copia en la memoria del rango 1. Lo que el " +
    "0 haga después con su variable no viaja solo.",
  cincuenta: "Eso pasaría entre hilos. Aquí hay dos variables <code>dato</code>, una en la " +
    "memoria de cada proceso, que se llaman igual porque el archivo es el mismo.",
  depende: "Para que dependiera de quién llega primero tendría que haber una variable " +
    "compartida. El mensaje salió con 42 y con 42 llega.",
  cero: "El 0 inicial se perdió al recibir: <code>MPI_Recv</code> escribió 42 encima."
};

var RAZONES_ETIQUETA = {
  correcta: "Correcto. Al correrlo con <code>timeout 5</code> imprime <code>0: envié</code> y " +
    "sale con 124, el código de <code>timeout</code>. El mensaje llegó, pero " +
    "<code>MPI_Recv</code> espera uno con etiqueta 7.",
  igual: "<code>MPI_Recv</code> compara el origen y la etiqueta. Un mensaje con la etiqueta 8 no " +
    "sirve para quien pidió la 7, aunque sea el único.",
  error: "No hay nada que MPI pueda señalar: el mensaje con la etiqueta 7 podría enviarse más " +
    "tarde. El proceso sigue esperando.",
  nada: "Un entero cabe en el búfer, así que <code>MPI_Send</code> regresa y el 0 alcanza a " +
    "imprimir. El que no pasa de su línea es el 1."
};

var RAZONES_USADOS = {
  correcta: "Correcto. Los resultados del 2 y el 3 llegaron, y nadie los ha recibido: el rango " +
    "0 está en la línea que pide el del 1. El orden de los <code>MPI_Recv</code> le cuesta " +
    "tener dos resultados listos sin poder usarlos.",
  dos: "Terminaron y enviaron, pero el rango 0 no ha llegado a esas líneas. Está en el " +
    "<code>MPI_Recv</code> del rango 1, que tarda 6 segundos.",
  uno: "Llegó primero y será el segundo en recibirse. El <code>MPI_Recv</code> que está " +
    "corriendo solo acepta mensajes del rango 1.",
  tres: "Corren a la vez, y el 1 todavía va en la mitad de su cuenta: le faltan 3 segundos."
};

/* ---------- pintado y conexiones ---------- */

function filasCorrida(hasta) {
  return CORRIDA.slice(0, hasta).map(function (p) {
    return [p.t, p.hace0, p.dato0, p.hace1, p.dato1];
  });
}

function filasGantt(cero, uno) {
  var sale = salida(cero, uno);
  var bloques1 = [{ inicio: 0, fin: uno, color: "var(--azul)", texto: "trabaja" }];
  if (sale > uno) {
    bloques1.push({ inicio: uno, fin: sale, color: "var(--ambar)", texto: "espera" });
  }
  return [
    { rotulo: "rango 0", valor: cero + " s",
      bloques: [{ inicio: 0, fin: cero, color: "var(--azul)", texto: "calcula" }] },
    { rotulo: "rango 1", valor: sale + " s", bloques: bloques1 }
  ];
}

function iniciar() {
  var paso = 1;

  function pintarCorrida() {
    document.getElementById("cuerpo-corrida").innerHTML = filasCorrida(paso).map(function (f) {
      return "<tr>" + f.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>";
    }).join("");
    document.getElementById("progreso-corrida").textContent = paso + " de " + CORRIDA.length;
    document.getElementById("btn-paso").disabled = paso >= CORRIDA.length;
    document.getElementById("pregunta-copia").hidden = paso < CORRIDA.length;
    var p = CORRIDA[paso - 1];
    for (var i = 1; i <= 7; i++) {
      document.getElementById("lin-" + i).className =
        "linea" + (i === p.linea0 || i === p.linea1 ? " actual" : "");
    }
  }

  document.getElementById("btn-paso").addEventListener("click", function () {
    if (paso < CORRIDA.length) { paso += 1; pintarCorrida(); }
  });
  document.getElementById("btn-reiniciar").addEventListener("click", function () {
    paso = 1;
    pintarCorrida();
  });
  pintarCorrida();

  var opSalida = Motor.opcionesNumericas("op-salida", "ver-salida", function () {
    return opcionesSalida(ESTADO.cero, ESTADO.uno);
  });
  function pintarEspera() {
    document.querySelectorAll("[data-cero]").forEach(function (b) {
      b.className = Number(b.dataset.cero) === ESTADO.cero ? "primario" : "";
    });
    document.querySelectorAll("[data-uno]").forEach(function (b) {
      b.className = Number(b.dataset.uno) === ESTADO.uno ? "primario" : "";
    });
    document.getElementById("caja-gantt").hidden = true;
    Motor.pintarGantt("panel-gantt", filasGantt(ESTADO.cero, ESTADO.uno),
      salida(ESTADO.cero, ESTADO.uno));
    Motor.pintarChips("chips-espera", [
      { texto: "espera del rango 1", valor: espera(ESTADO.cero, ESTADO.uno) + " s", cuenta: true }
    ]);
    opSalida.refrescar();
  }
  document.querySelectorAll("[data-cero]").forEach(function (b) {
    b.addEventListener("click", function () {
      ESTADO.cero = Number(b.dataset.cero);
      pintarEspera();
    });
  });
  document.querySelectorAll("[data-uno]").forEach(function (b) {
    b.addEventListener("click", function () {
      ESTADO.uno = Number(b.dataset.uno);
      pintarEspera();
    });
  });
  document.getElementById("op-salida").addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { document.getElementById("caja-gantt").hidden = false; }
  });
  pintarEspera();

  Motor.opcionesNumericas("op-tres", "ver-tres", opcionesTres);
  Motor.conectarOpciones("op-hola", "ver-hola", RAZONES_HOLA);
  Motor.conectarOpciones("op-copia", "ver-copia", RAZONES_COPIA);
  Motor.conectarOpciones("op-etiqueta", "ver-etiqueta", RAZONES_ETIQUETA);
  Motor.conectarOpciones("op-usados", "ver-usados", RAZONES_USADOS);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    CORRIDA: CORRIDA, TARDAN: TARDAN, salida: salida, espera: espera, recoger: recoger,
    opcionesSalida: opcionesSalida, opcionesTres: opcionesTres, filasGantt: filasGantt,
    filasCorrida: filasCorrida, RAZONES_HOLA: RAZONES_HOLA, RAZONES_COPIA: RAZONES_COPIA,
    RAZONES_ETIQUETA: RAZONES_ETIQUETA, RAZONES_USADOS: RAZONES_USADOS
  };
}
