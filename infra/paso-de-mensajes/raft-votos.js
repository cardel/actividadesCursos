if (typeof Motor === "undefined") { var Motor = require("../comun/motor.js"); }

/* Los votos de Raft: conceder() y al_dia() tal como estan en raft.py, la
   primera eleccion de la corrida y quien puede ganar despues de un corte. Un
   registro es la lista de los terminos de sus entradas. */

var NODOS = [0, 1, 2, 3, 4];
var MAYORIA = Math.floor(NODOS.length / 2) + 1;
var ESTADO = { candidato: 1 };

/* ---------- las reglas ---------- */

/* Gana el ultimo termino; si empatan, el registro mas largo. */
function alDia(registro) {
  return [registro.length ? registro[registro.length - 1] : 0, registro.length];
}

function alMenos(a, b) { return a[0] > b[0] || (a[0] === b[0] && a[1] >= b[1]); }

/* Devuelve "si" o la linea que lo niega: "viejo", "voto" o "registro". */
function conceder(estado, termino, candidato, suRegistro) {
  if (termino < estado.termino) { return "viejo"; }
  if (estado.voto !== null && estado.voto !== candidato) { return "voto"; }
  return alMenos(alDia(suRegistro), alDia(estado.registro)) ? "si" : "registro";
}

/* Lo que hace un nodo al recibir la peticion: adoptar el termino si es mayor
   y despues decidir. */
function recibir(votante, pide) {
  var e = { termino: votante.termino, voto: votante.voto, registro: votante.registro };
  if (pide.termino > e.termino) { e.termino = pide.termino; e.voto = null; }
  return conceder(e, pide.termino, pide.candidato, pide.registro);
}

/* ---------- los casos ---------- */

var RESPUESTAS = [
  { clave: "si", rotulo: "sí" },
  { clave: "viejo", rotulo: "no, línea 2" },
  { clave: "voto", rotulo: "no, línea 4" },
  { clave: "registro", rotulo: "no, línea 6" }
];

var CASOS = [
  { votante: { termino: 0, voto: null, registro: [] },
    pide: { termino: 1, candidato: 0, registro: [] },
    razon: "Es la primera elección: nadie ha votado y los dos registros están vacíos, así que " +
      "empatan." },
  { votante: { termino: 3, voto: null, registro: [1] },
    pide: { termino: 2, candidato: 4, registro: [1] },
    razon: "El votante ya va en el término 3. El candidato estuvo desconectado y pide votos para " +
      "una elección que pasó." },
  { votante: { termino: 2, voto: 0, registro: [1] },
    pide: { termino: 2, candidato: 3, registro: [1] },
    razon: "En el término 2 ya votó por el 0. Un voto por término." },
  { votante: { termino: 1, voto: 0, registro: [1] },
    pide: { termino: 2, candidato: 3, registro: [1] },
    razon: "El término 2 es nuevo para él: lo adopta y el voto por el 0, que era del término 1, " +
      "queda borrado." },
  { votante: { termino: 2, voto: 3, registro: [1] },
    pide: { termino: 2, candidato: 3, registro: [1] },
    razon: "Es el mismo candidato. La petición pudo repetirse porque la respuesta se perdió, y " +
      "contestarle otra vez no agrega un voto." },
  { votante: { termino: 2, voto: null, registro: [1, 1] },
    pide: { termino: 3, candidato: 4, registro: [1] },
    razon: "La última entrada de los dos es del término 1, y el registro del candidato es más " +
      "corto: le falta una que el votante tiene." },
  { votante: { termino: 2, voto: null, registro: [1, 2] },
    pide: { termino: 3, candidato: 1, registro: [1, 1, 1] },
    razon: "El del candidato es más largo, pero primero se compara el último término, y 1 es menor " +
      "que 2. El largo solo desempata." }
];

/* La primera eleccion de salida_raft.txt. */
var ELECCION = [
  { texto: "[0.8 s] 0: sin líder, pido votos para el término 1", votos: 1, lider: false },
  { texto: "[0.8 s] 2: voto por 0 en el término 1", votos: 2, lider: false },
  { texto: "[0.8 s] 3: voto por 0 en el término 1", votos: 3, lider: false },
  { texto: "[0.8 s] 1: voto por 0 en el término 1", votos: 4, lider: false },
  { texto: "[0.8 s] 0: 3 votos, soy el LÍDER del término 1", votos: 4, lider: true },
  { texto: "[0.8 s] 4: voto por 0 en el término 1", votos: 5, lider: true }
];

/* Los cinco registros al volver la red, con x=5 en el lado pequeno. */
var DESPUES = [
  { termino: 2, voto: null, registro: [1, 1] },
  { termino: 2, voto: null, registro: [1, 1] },
  { termino: 2, voto: 2, registro: [1, 2] },
  { termino: 2, voto: 2, registro: [1, 2] },
  { termino: 2, voto: 2, registro: [1, 2] }
];

function votosDe(candidato) {
  var pide = { termino: 3, candidato: candidato, registro: DESPUES[candidato].registro };
  return NODOS.filter(function (n) {
    return n === candidato || recibir(DESPUES[n], pide) === "si";
  });
}

/* ---------- opciones de los numeros ---------- */

function opcionesBastan() {
  return [
    { valor: MAYORIA - 1, clave: "correcta",
      razon: "Correcto. Vota por sí mismo y con dos más llega a tres de cinco. Los otros dos votos " +
        "llegaron cuando ya no hacían falta." },
    { valor: MAYORIA, clave: "mayoria",
      razon: "Tres es la mayoría de cinco, y el suyo es uno de los tres." },
    { valor: 4, clave: "todos",
      razon: "No espera a todos. Si los necesitara, un solo nodo caído impediría elegir líder." },
    { valor: 1, clave: "uno",
      razon: "Con uno más tendría dos de cinco. Otro candidato podría juntar tres en el mismo " +
        "término." }
  ];
}

function opcionesJunta(candidato) {
  var real = votosDe(candidato).length;
  if (real >= MAYORIA) {
    return [
      { valor: real, clave: "correcta",
        razon: "Correcto. Su última entrada es del término 2 y ningún registro está más al día. El " +
          "0 y el 1 también le dan el voto." },
      { valor: 3, clave: "lado",
        razon: "Esos son los de su lado. La red ya volvió, y los registros de 0 y 1 terminan en el " +
          "término 1, menor que el suyo." },
      { valor: 1, clave: "solo",
        razon: "Los nodos 2 y 4 tienen el mismo registro que él, y en un empate el voto se da." },
      { valor: 2, clave: "dos",
        razon: "Dos juntaría el nodo 1. El 3 tiene la entrada del término 2." }
    ];
  }
  return [
    { valor: real, clave: "correcta",
      razon: "Correcto: el suyo y el del 0. Los nodos 2, 3 y 4 tienen una entrada del término 2 y el " +
        "registro del 1 termina en el término 1. Con dos de cinco no puede ganar." },
    { valor: 5, clave: "todos",
      razon: "Los dos registros tienen el mismo largo, pero primero se compara el último término: 1 " +
        "contra 2. Los nodos 2, 3 y 4 no votan por él." },
    { valor: 1, clave: "solo",
      razon: "El 0 tiene el mismo registro que él, y en un empate el voto se da. Además, el término " +
        "3 es nuevo y nadie ha votado en él." },
    { valor: 3, clave: "mayoria",
      razon: "Para llegar a tres necesita a alguno de 2, 3 y 4, y los tres están más al día que él." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_SORTEO = {
  correcta: "Correcto. Con el mismo plazo los cinco se postularían a la vez, cada uno votaría por sí " +
    "mismo y la elección se repetiría igual. Con el sorteo casi siempre hay uno que pide los votos " +
    "antes que los demás.",
  justo: "No importa quién mande. El sorteo no busca turnar el puesto: si el líder no falla, sigue " +
    "siendo el mismo.",
  rapido: "El plazo sale al azar y no mide el equipo. Cualquiera de los cinco puede ser el primero.",
  seguro: "Eso lo garantiza el voto único por término junto con la mayoría, aunque los plazos " +
    "fueran iguales. El sorteo ayuda a que la elección termine."
};

var RAZONES_EMPATE = {
  correcta: "Correcto. Cada uno tiene dos votos de cinco. El que primero vea vencer su plazo se " +
    "postula para el término 6, donde todos pueden votar otra vez.",
  menor: "Raft no desempata por identificador. Con dos votos de cinco no hay líder.",
  dos: "Para ser líder hacen falta tres votos, y en un término solo caben cinco: no alcanzan para " +
    "dos.",
  cambian: "En el término 5 el 1 y el 2 ya gastaron su voto. Para volver a votar tiene que cambiar " +
    "el término."
};

var RAZONES_SINMIRAR = {
  correcta: "Correcto. El nodo 1 podría ganar con cinco votos y mandar su registro, donde " +
    "<code>x=8</code> no está. Un cliente ya había recibido el aviso de que quedó guardada.",
  mayoria: "Esa la sostiene el voto único por término, que no mira el registro.",
  tiempo: "Los empates dependen de cuántos se postulan a la vez, no de lo que traiga cada registro.",
  nada: "En Raft el líder manda su registro y los demás lo copian. No les pregunta qué tienen, y por " +
    "eso el que gana tiene que venir al día."
};

/* ---------- pintado y conexiones ---------- */

function lista(r) { return "<code>[" + r.join(", ") + "]</code>"; }

function textoVotante(v) {
  return "término " + v.termino + ", " +
    (v.voto === null ? "sin votar" : "votó por el " + v.voto) + ", registro " + lista(v.registro);
}

function textoPide(p) {
  return "el " + p.candidato + " para el término " + p.termino + ", registro " + lista(p.registro);
}

function iniciar() {
  var dijo = new Array(CASOS.length);
  var paso = 1;

  function pintarVotos() {
    document.getElementById("cuerpo-votos").innerHTML = CASOS.map(function (c, i) {
      var real = recibir(c.votante, c.pide);
      var botones = RESPUESTAS.map(function (r) {
        return "<button data-i=\"" + i + "\" data-v=\"" + r.clave + "\"" +
          (dijo[i] === r.clave ? " class=\"primario\"" : "") + ">" + r.rotulo + "</button>";
      }).join("");
      var celda = dijo[i] === undefined ? "<span class=\"pend\">sin responder</span>"
        : (dijo[i] === real ? "Correcto. " : (real === "si" ? "Sí vota. " : "No es esa. ")) +
          c.razon;
      return "<tr><td style=\"text-align:left\">" + textoVotante(c.votante) +
        "</td><td style=\"text-align:left\">" + textoPide(c.pide) +
        "</td><td><div class=\"opciones\" style=\"justify-content:center\">" + botones +
        "</div></td><td style=\"text-align:left\">" + celda + "</td></tr>";
    }).join("");
    document.getElementById("progreso-votos").textContent = CASOS.filter(function (c, i) {
      return dijo[i] === recibir(c.votante, c.pide);
    }).length + " de " + CASOS.length + " bien";
    document.querySelectorAll("#cuerpo-votos button").forEach(function (b) {
      b.addEventListener("click", function () {
        dijo[Number(b.dataset.i)] = b.dataset.v;
        pintarVotos();
      });
    });
  }
  document.getElementById("btn-votos").addEventListener("click", function () {
    dijo = new Array(CASOS.length);
    pintarVotos();
  });
  pintarVotos();

  function pintarEleccion() {
    document.getElementById("traza-eleccion").innerHTML =
      ELECCION.slice(0, paso).map(function (l, i) {
        return "<div class=\"linea" + (i === paso - 1 ? " actual" : "") +
          "\"><span class=\"txt\">" + l.texto + "</span></div>";
      }).join("");
    var e = ELECCION[paso - 1];
    Motor.pintarChips("chips-votos", [
      { texto: "votos concedidos al 0", valor: e.votos + " de 5", cuenta: true },
      { texto: "líder", valor: e.lider ? "el 0" : "ninguno" }
    ]);
    document.getElementById("progreso-eleccion").textContent = paso + " de " + ELECCION.length;
    document.getElementById("btn-paso").disabled = paso >= ELECCION.length;
  }
  document.getElementById("btn-paso").addEventListener("click", function () {
    if (paso < ELECCION.length) { paso += 1; pintarEleccion(); }
  });
  document.getElementById("btn-reiniciar").addEventListener("click", function () {
    paso = 1;
    pintarEleccion();
  });
  pintarEleccion();

  var opJunta = Motor.opcionesNumericas("op-junta", "ver-junta", function () {
    return opcionesJunta(ESTADO.candidato);
  });
  function pintarJunta(abierto) {
    document.querySelectorAll("[data-candidato]").forEach(function (b) {
      b.className = Number(b.dataset.candidato) === ESTADO.candidato ? "primario" : "";
    });
    var votan = votosDe(ESTADO.candidato);
    document.getElementById("fichas-junta").innerHTML = NODOS.map(function (n) {
      var da = votan.indexOf(n) >= 0;
      if (!abierto) { return "<span class=\"ficha\">" + n + ": ?</span>"; }
      return "<span class=\"ficha" + (da ? "" : " tachada") + "\"" +
        (da ? " style=\"background:var(--verde)\"" : "") + ">" + n + (da ? ": vota" : ": no") +
        "</span>";
    }).join("");
  }
  document.querySelectorAll("[data-candidato]").forEach(function (b) {
    b.addEventListener("click", function () {
      ESTADO.candidato = Number(b.dataset.candidato);
      opJunta.refrescar();
      pintarJunta(false);
    });
  });
  document.getElementById("op-junta").addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { pintarJunta(true); }
  });
  pintarJunta(false);

  Motor.opcionesNumericas("op-bastan", "ver-bastan", opcionesBastan);
  Motor.conectarOpciones("op-sorteo", "ver-sorteo", RAZONES_SORTEO);
  Motor.conectarOpciones("op-empate", "ver-empate", RAZONES_EMPATE);
  Motor.conectarOpciones("op-sinmirar", "ver-sinmirar", RAZONES_SINMIRAR);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    NODOS: NODOS, MAYORIA: MAYORIA, CASOS: CASOS, RESPUESTAS: RESPUESTAS, ELECCION: ELECCION,
    DESPUES: DESPUES, alDia: alDia, alMenos: alMenos, conceder: conceder, recibir: recibir,
    votosDe: votosDe, opcionesBastan: opcionesBastan, opcionesJunta: opcionesJunta,
    RAZONES_SORTEO: RAZONES_SORTEO, RAZONES_EMPATE: RAZONES_EMPATE,
    RAZONES_SINMIRAR: RAZONES_SINMIRAR
  };
}
