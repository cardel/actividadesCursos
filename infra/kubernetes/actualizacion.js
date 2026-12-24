if (typeof Motor === "undefined") { var Motor = require("./motor.js"); }

/* La actualizacion progresiva de 14-rolling-rollback: seis replicas,
   maxSurge 2 y maxUnavailable 1, de nginx:1.25-alpine a nginx:1.27-alpine,
   con la sonda de readiness cada 3 s. La traza de los ocho pasos es la de la
   sesion, y el techo y el piso se recalculan con los dos controles.        */

var REPLICAS = 6;
var SURGE_MANIFIESTO = 2;
var UNAVAILABLE_MANIFIESTO = 1;
var PERIODO_SONDA = 3;        // segundos entre preguntas de la sonda
var IMAGEN_VIEJA = "nginx:1.25-alpine";
var IMAGEN_NUEVA = "nginx:1.27-alpine";

/* Lo que mueven los controles. En node se leen estos valores. */
var ESTADO = {
  surge: SURGE_MANIFIESTO,
  unavailable: UNAVAILABLE_MANIFIESTO,
  arranque: 10
};

var VIVOS_POSIBLES = [5, 6, 8];

/* La traza de la sesion, paso por paso, con los numeros del manifiesto. */
var TRAZA = [
  { paso: "Estado inicial", v1: 6, v2: 0, vivos: 6, disponibles: 6,
    razon: "Las seis réplicas de <code>" + IMAGEN_VIEJA + "</code> atendiendo." },
  { paso: "Crea 2 de la versión nueva", v1: 6, v2: 0, vivos: 8, disponibles: 6,
    razon: "El <code>maxSurge: 2</code> autoriza dos Pods por encima de las seis, y las dos " +
      "nuevas todavía no cuentan como disponibles." },
  { paso: "Las 2 pasan readiness", v1: 6, v2: 2, vivos: 8, disponibles: 8,
    razon: "Siguen siendo ocho Pods vivos, y ahora los ocho están disponibles." },
  { paso: "Termina 3 de la versión vieja", v1: 3, v2: 2, vivos: 5, disponibles: 5,
    razon: "Retirar tres deja cinco vivos, que es el piso que fija " +
      "<code>maxUnavailable: 1</code> sobre las seis pedidas." },
  { paso: "Crea 3 de la versión nueva", v1: 3, v2: 2, vivos: 8, disponibles: 5,
    razon: "Vuelve al techo de ocho, con las tres nuevas aún sin pasar readiness." },
  { paso: "Las 3 pasan readiness", v1: 3, v2: 5, vivos: 8, disponibles: 8,
    razon: "Ocho vivos y ocho disponibles: el momento de más capacidad del cambio." },
  { paso: "Termina 3 de la vieja y crea 1 de la nueva", v1: 0, v2: 5, vivos: 6, disponibles: 5,
    razon: "Ya no quedan réplicas viejas. Seis vivos, y cinco disponibles mientras la última " +
      "arranca." },
  { paso: "La última pasa readiness", v1: 0, v2: 6, vivos: 6, disponibles: 6,
    razon: "Seis réplicas de <code>" + IMAGEN_NUEVA + "</code>, y el rollout terminó." }
];

/* ---------- las cuentas ---------- */

function techo(surge) { return REPLICAS + surge; }

function piso(unavailable) { return Math.max(0, REPLICAS - unavailable); }

function bandaCerrada(surge, unavailable) {
  return surge === 0 && unavailable === 0;
}

/* Las preguntas de la sonda salen en el segundo 3, 6, 9 y asi; la primera que
   cae en o despues del arranque de la app es la que pasa.                   */
function preguntasFalladas(arranque) {
  return Math.ceil(arranque / PERIODO_SONDA) - 1;
}

function picoTraza() {
  return TRAZA.reduce(function (m, f) { return Math.max(m, f.vivos); }, 0);
}

function minimoDisponibles() {
  return TRAZA.reduce(function (m, f) { return Math.min(m, f.disponibles); }, Infinity);
}

/* El rollout se detiene en el paso donde las replicas nuevas no pasan
   readiness: el segundo de la traza, con el techo de Pods vivos y las seis
   viejas como unicas disponibles.                                           */
function pasoDetenido() { return TRAZA[1]; }

function aciertosTraza(respuestas) {
  return respuestas.filter(function (r, i) {
    return r !== undefined && r === TRAZA[i].vivos;
  }).length;
}

function trazaCompleta(respuestas) {
  return aciertosTraza(respuestas) === TRAZA.length;
}

function razonTraza(indice, elegida) {
  var f = TRAZA[indice];
  if (elegida === f.vivos) { return f.razon; }
  return "Son " + f.vivos + ". " + f.razon;
}

function unicas(candidatas) {
  var vistos = {}, salida = [];
  candidatas.forEach(function (c) {
    var k = String(c.valor);
    if (!vistos[k]) { vistos[k] = true; salida.push(c); }
  });
  return salida.slice(0, 4);
}

/* ---------- opciones de los numeros ---------- */

function opcionesTecho() {
  var s = ESTADO.surge, u = ESTADO.unavailable;
  return unicas([
    { valor: techo(s), clave: "correcta",
      razon: "Eso es: las " + REPLICAS + " pedidas más los " + s + " que autoriza " +
        "<code>maxSurge</code>. Ese techo es capacidad que el clúster tiene que poder " +
        "sostener durante el cambio." },
    { valor: REPLICAS, clave: "pedidas",
      razon: "Las réplicas pedidas son seis. <code>maxSurge</code> autoriza crear por encima " +
        "de ellas mientras el cambio dura." },
    { valor: piso(u), clave: "piso",
      razon: "El piso de disponibles lo fija <code>maxUnavailable</code>. El techo " +
        "de Pods vivos es otro número." },
    { valor: REPLICAS + u, clave: "cambiadas",
      razon: "La suma toma <code>maxUnavailable</code>. La bandera que autoriza Pods de más " +
        "es <code>maxSurge</code>." },
    { valor: REPLICAS + s + u, clave: "suma",
      razon: "Las dos banderas no se suman: una da el techo de Pods vivos y la otra el piso de " +
        "disponibles." },
    { valor: REPLICAS * 2, clave: "doble",
      razon: "Duplicar el Deployment sería <code>maxSurge: " + REPLICAS + "</code>, que crea " +
        "la versión nueva completa antes de retirar nada." },
    { valor: REPLICAS + 1, clave: "uno-mas",
      razon: "Un Pod de más es lo que autorizaría <code>maxSurge: 1</code>." }
  ]);
}

function opcionesPiso() {
  var s = ESTADO.surge, u = ESTADO.unavailable;
  return unicas([
    { valor: piso(u), clave: "correcta",
      razon: "Eso es: las " + REPLICAS + " pedidas menos " + u + ". Por debajo de ahí el " +
        "controlador no baja, y eso es lo que sostiene el servicio mientras entra la versión " +
        "nueva." },
    { valor: REPLICAS, clave: "pedidas",
      razon: "Las pedidas son seis. El piso es menor, porque <code>maxUnavailable</code> " +
        "tolera que falte alguna mientras el cambio dura." },
    { valor: techo(s), clave: "techo",
      razon: "El techo de Pods vivos lo da <code>maxSurge</code>." },
    { valor: Math.max(0, REPLICAS - s), clave: "surge",
      razon: "La resta toma <code>maxSurge</code>, que es la bandera que suma. La que " +
        "resta disponibles es <code>maxUnavailable</code>." },
    { valor: 0, clave: "cero",
      razon: "Cero disponibles sería <code>maxUnavailable: " + REPLICAS + "</code>, y con eso " +
        "el clúster podría apagarlo todo de una vez." },
    { valor: REPLICAS - 1, clave: "uno-menos",
      razon: "Un Pod menos es lo que toleraría <code>maxUnavailable: 1</code>." }
  ]);
}

function opcionesUnavailableSeis() {
  return [
    { valor: 0, clave: "correcta",
      razon: "Eso es: ninguno. Con <code>maxUnavailable: " + REPLICAS + "</code> el piso baja " +
        "a cero y el controlador puede retirar las seis réplicas antes de que alguna nueva " +
        "esté lista." },
    { valor: REPLICAS, clave: "pedidas",
      razon: "Seis es lo que pide el manifiesto y lo que habría si la bandera fuera cero. Con " +
        "seis de tolerancia el piso desaparece." },
    { valor: 1, clave: "una",
      razon: "Ninguna réplica queda garantizada. La bandera dice cuántas puede faltar, y " +
        "seis de seis es todas." },
    { valor: piso(UNAVAILABLE_MANIFIESTO), clave: "manifiesto",
      razon: "Cinco es el piso con el <code>maxUnavailable: 1</code> del manifiesto." }
  ];
}

function opcionesDetenidoVivos() {
  var p = pasoDetenido();
  return [
    { valor: p.vivos, clave: "correcta",
      razon: "Eso es: ocho. Las seis viejas siguen en pie y las dos nuevas arrancaron, así que " +
        "el rollout llegó al techo y ahí se quedó." },
    { valor: REPLICAS, clave: "pedidas",
      razon: "Seis son las pedidas, y las dos nuevas también están vivas: por eso el techo " +
        "existe." },
    { valor: p.disponibles + SURGE_MANIFIESTO + 1, clave: "mas",
      razon: "El techo no se pasa. Mientras las dos nuevas no pasen readiness, el controlador " +
        "no crea más ni retira ninguna vieja." },
    { valor: SURGE_MANIFIESTO, clave: "nuevas",
      razon: "Dos son las nuevas. La pregunta cuenta todos los Pods vivos, de las dos " +
        "versiones." }
  ];
}

function opcionesDetenidoDisponibles() {
  var p = pasoDetenido();
  return [
    { valor: p.disponibles, clave: "correcta",
      razon: "Eso es: seis, y todas de la versión vieja. El servicio no se cayó, y tampoco " +
        "avanzó: hay que deshacer." },
    { valor: p.vivos, clave: "vivos",
      razon: "Ocho son los Pods vivos. Las dos nuevas no pasan readiness, así que no cuentan " +
        "como disponibles." },
    { valor: piso(UNAVAILABLE_MANIFIESTO), clave: "piso",
      razon: "Cinco es el piso que el manifiesto tolera. Aquí no se retiró ninguna vieja, de " +
        "modo que las seis siguen disponibles." },
    { valor: 0, clave: "cero",
      razon: "El servicio sigue atendiendo con la versión vieja. Eso es lo que compra la " +
        "actualización progresiva." }
  ];
}

function opcionesSonda() {
  var t = ESTADO.arranque;
  var fallos = preguntasFalladas(t);
  return unicas([
    { valor: fallos, clave: "correcta",
      razon: "Eso es. Las preguntas salen en el segundo " + PERIODO_SONDA + ", " +
        (PERIODO_SONDA * 2) + ", " + (PERIODO_SONDA * 3) + " y así; las que caen antes del " +
        "segundo " + t + " fallan, y la primera que cae en o después de él ya pasa." },
    { valor: fallos + 1, clave: "con-la-buena",
      razon: "La cuenta incluye la pregunta que sí pasó, la del segundo " +
        (PERIODO_SONDA * (fallos + 1)) + "." },
    { valor: t, clave: "segundos",
      razon: "Los segundos que tarda la app en contestar no son las preguntas que la " +
        "sonda alcanza a hacer en ese rato." },
    { valor: PERIODO_SONDA, clave: "periodo",
      razon: "Tres es el <code>periodSeconds</code>, los segundos entre una pregunta y la " +
        "siguiente." },
    { valor: t * PERIODO_SONDA, clave: "multiplica",
      razon: "La operación multiplica por el periodo, y lo que hay que hacer es repartir los " +
        "segundos del arranque entre ese periodo." }
  ]);
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_UNAVAILABLE_CERO = {
  correcta: "Eso es. Sin tolerancia a réplicas faltantes, el controlador no puede retirar " +
    "ninguna vieja hasta que una nueva esté disponible, así que cada paso espera el readiness " +
    "del anterior y el cambio completo toma más tiempo.",
  nada: "El techo y el piso son dos cosas. Con <code>maxUnavailable: 1</code> el controlador " +
    "podía retirar antes de que la nueva estuviera lista, y con cero ya no.",
  bloquea: "Sí puede empezar: crea primero, dentro del techo que da <code>maxSurge</code>, y " +
    "retira cuando la nueva está disponible.",
  piso: "El piso sube a seis con esa bandera en cero, no baja. Las seis réplicas tienen que " +
    "estar disponibles en todo momento."
};

var RAZONES_STATUS_ESPERA = {
  correcta: "Eso es. <code>rollout status</code> se queda esperando a que el rollout termine, " +
    "y no termina nunca porque las réplicas nuevas no llegan a disponibles. El " +
    "<code>--timeout=90s</code> es lo que hace que la orden devuelva el control en algún " +
    "momento.",
  rollback: "No vuelve solo. Kubernetes detiene el avance y deja el Deployment donde está: la " +
    "vuelta atrás se pide con <code>rollout undo</code>.",
  exito: "Arrancar no es estar listo. La sonda de readiness es la que decide, y es la que no " +
    "pasa.",
  corta: "El Deployment ya apunta a la revisión nueva, cierto, y la orden no corta nada: se " +
    "queda esperando el final que no llega."
};

var RAZONES_SIN_READINESS = {
  correcta: "Eso es. Sin sonda de readiness, el clúster da por bueno cualquier Pod en " +
    "ejecución, así que un rollout de una versión que arranca y contesta errores termina con " +
    "éxito y el servicio queda roto.",
  puerto: "Nada se comprueba por omisión. El puerto que acepta conexiones es justo lo que " +
    "habría que escribir en la sonda.",
  ninguno: "Al contrario: sin sonda todos cuentan como disponibles en cuanto arrancan, y el " +
    "rollout termina más rápido de lo que debería.",
  service: "El Service decide a quién le manda tráfico usando esa misma condición. No es él " +
    "quien la define."
};

var RAZONES_HISTORY = {
  correcta: "Eso es. El Deployment guarda sus revisiones, <code>rollout history</code> las " +
    "lista con su número y <code>undo</code> recibe el de la que se quiera. Sin bandera vuelve " +
    "a la anterior.",
  replicas: "Las réplicas no numeran revisiones: dos versiones seguidas pueden tener las " +
    "mismas seis.",
  imagen: "El tag de la imagen no se convierte en número de revisión. Dos revisiones pueden " +
    "diferir en otra cosa, como los recursos pedidos.",
  hash: "El hash del ReplicaSet identifica la plantilla y no es el número de la revisión."
};

var RAZONES_PAUSE = {
  correcta: "Eso es. <code>pause</code> congela el avance: lo que ya entró se queda " +
    "atendiendo junto a las réplicas viejas, y el controlador no crea ni retira más hasta el " +
    "<code>resume</code>. Sirve para mirar las nuevas antes de seguir.",
  viejas: "Las nuevas no se detienen: siguen vivas y, si están disponibles, siguen recibiendo " +
    "tráfico.",
  reinicia: "<code>resume</code> continúa desde donde quedó. Lo que ya se cambió no se " +
    "vuelve a cambiar.",
  bloqueo: "El Deployment sigue aceptando cambios, y se aplican cuando se reanuda. Lo que " +
    "<code>kubectl</code> rechaza en pausa es <code>rollout undo</code>: antes hay que " +
    "escribir <code>rollout resume</code>."
};

var RAZONES_DESHACER = {
  correcta: "Eso es. <code>undo</code> vuelve a la revisión anterior y el cambio de vuelta " +
    "también es progresivo, así que el servicio sigue atendiendo mientras ocurre.",
  pause: "Pausar deja las cosas como están, con las dos versiones conviviendo. No devuelve " +
    "nada.",
  borrar: "Borrar el Deployment baja el servicio entero y se lleva el historial de revisiones.",
  cero: "Bajar a cero réplicas apaga el servicio, que es peor que tener la mitad en pie."
};

/* ---------- pintado y conexiones ---------- */

function iniciar() {
  var respuestas = new Array(TRAZA.length);
  var banda = [], sonda = null;

  function pintarBanda() {
    var s = ESTADO.surge, u = ESTADO.unavailable;
    document.getElementById("valor-surge").textContent = s;
    document.getElementById("valor-unavailable").textContent = u;
    Motor.pintarChips("chips-banda", [
      { texto: "réplicas", valor: REPLICAS },
      { texto: "techo de Pods vivos", valor: techo(s), cuenta: true },
      { texto: "piso de disponibles", valor: piso(u), cuenta: true }
    ]);
    document.getElementById("nota-banda").hidden = !bandaCerrada(s, u);
    banda.forEach(function (c) { c.refrescar(); });
  }

  function pintarSonda() {
    var t = ESTADO.arranque;
    document.getElementById("valor-arranque").textContent = t + " s";
    Motor.pintarChips("chips-sonda", [
      { texto: "periodSeconds", valor: PERIODO_SONDA },
      { texto: "la app responde a los", valor: t + " s" },
      { texto: "primera pregunta que pasa",
        valor: PERIODO_SONDA * (preguntasFalladas(t) + 1) + " s", cuenta: true }
    ]);
    if (sonda) { sonda.refrescar(); }
  }

  function pintarTraza() {
    document.getElementById("cuerpo-traza").innerHTML = TRAZA.map(function (f, i) {
      var elegida = respuestas[i];
      var bien = elegida === f.vivos;
      var botones = VIVOS_POSIBLES.map(function (n) {
        return "<button data-fila=\"" + i + "\" data-vivos=\"" + n + "\"" +
          (elegida === n ? " class=\"primario\"" : "") + ">" + n + "</button>";
      }).join("");
      var celda = elegida === undefined
        ? "<span class=\"pend\">sin responder</span>"
        : (bien ? "" : "<b>") + razonTraza(i, elegida) + (bien ? "" : "</b>");
      return "<tr><td>" + f.paso + "</td>" +
        "<td><div class=\"opciones\" style=\"justify-content:center\">" + botones +
        "</div></td><td style=\"text-align:left\">" + celda + "</td></tr>";
    }).join("");
    document.getElementById("progreso-traza").textContent =
      aciertosTraza(respuestas) + " de " + TRAZA.length + " bien";
    Motor.pintarChips("chips-traza", [
      { texto: "pasos", valor: TRAZA.length },
      { texto: "pico de Pods vivos",
        valor: trazaCompleta(respuestas) ? picoTraza() : "?", cuenta: true },
      { texto: "mínimo de disponibles",
        valor: trazaCompleta(respuestas) ? minimoDisponibles() : "?", cuenta: true }
    ]);
    document.getElementById("nota-traza").hidden = !trazaCompleta(respuestas);
    document.querySelectorAll("#cuerpo-traza button").forEach(function (b) {
      b.addEventListener("click", function () {
        respuestas[Number(b.dataset.fila)] = Number(b.dataset.vivos);
        pintarTraza();
      });
    });
  }

  banda.push(Motor.opcionesNumericas("op-techo", "ver-techo", opcionesTecho));
  banda.push(Motor.opcionesNumericas("op-piso", "ver-piso", opcionesPiso));
  sonda = Motor.opcionesNumericas("op-sonda", "ver-sonda", opcionesSonda);
  pintarBanda();
  pintarSonda();
  pintarTraza();

  document.getElementById("rango-surge").addEventListener("input", function (e) {
    ESTADO.surge = Number(e.target.value);
    pintarBanda();
  });
  document.getElementById("rango-unavailable").addEventListener("input", function (e) {
    ESTADO.unavailable = Number(e.target.value);
    pintarBanda();
  });
  document.getElementById("rango-arranque").addEventListener("input", function (e) {
    ESTADO.arranque = Number(e.target.value);
    pintarSonda();
  });

  Motor.opcionesNumericas("op-unavailable-seis", "ver-unavailable-seis",
    opcionesUnavailableSeis);
  Motor.opcionesNumericas("op-detenido-vivos", "ver-detenido-vivos", opcionesDetenidoVivos);
  Motor.opcionesNumericas("op-detenido-disponibles", "ver-detenido-disponibles",
    opcionesDetenidoDisponibles);

  Motor.conectarOpciones("op-unavailable-cero", "ver-unavailable-cero",
    RAZONES_UNAVAILABLE_CERO);
  Motor.conectarOpciones("op-status-espera", "ver-status-espera", RAZONES_STATUS_ESPERA);
  Motor.conectarOpciones("op-sin-readiness", "ver-sin-readiness", RAZONES_SIN_READINESS);
  Motor.conectarOpciones("op-history", "ver-history", RAZONES_HISTORY);
  Motor.conectarOpciones("op-pause", "ver-pause", RAZONES_PAUSE);
  Motor.conectarOpciones("op-deshacer", "ver-deshacer", RAZONES_DESHACER);

  document.getElementById("btn-reiniciar-traza").addEventListener("click", function () {
    respuestas = new Array(TRAZA.length);
    pintarTraza();
  });
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    REPLICAS: REPLICAS, SURGE_MANIFIESTO: SURGE_MANIFIESTO,
    UNAVAILABLE_MANIFIESTO: UNAVAILABLE_MANIFIESTO, PERIODO_SONDA: PERIODO_SONDA,
    IMAGEN_VIEJA: IMAGEN_VIEJA, IMAGEN_NUEVA: IMAGEN_NUEVA,
    ESTADO: ESTADO, VIVOS_POSIBLES: VIVOS_POSIBLES, TRAZA: TRAZA,
    techo: techo, piso: piso, bandaCerrada: bandaCerrada,
    preguntasFalladas: preguntasFalladas, picoTraza: picoTraza,
    minimoDisponibles: minimoDisponibles, pasoDetenido: pasoDetenido,
    aciertosTraza: aciertosTraza, trazaCompleta: trazaCompleta, razonTraza: razonTraza,
    unicas: unicas,
    opcionesTecho: opcionesTecho, opcionesPiso: opcionesPiso,
    opcionesUnavailableSeis: opcionesUnavailableSeis,
    opcionesDetenidoVivos: opcionesDetenidoVivos,
    opcionesDetenidoDisponibles: opcionesDetenidoDisponibles,
    opcionesSonda: opcionesSonda,
    RAZONES_UNAVAILABLE_CERO: RAZONES_UNAVAILABLE_CERO,
    RAZONES_STATUS_ESPERA: RAZONES_STATUS_ESPERA,
    RAZONES_SIN_READINESS: RAZONES_SIN_READINESS,
    RAZONES_HISTORY: RAZONES_HISTORY, RAZONES_PAUSE: RAZONES_PAUSE,
    RAZONES_DESHACER: RAZONES_DESHACER
  };
}
