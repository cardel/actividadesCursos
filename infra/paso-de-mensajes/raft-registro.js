if (typeof Motor === "undefined") { var Motor = require("../comun/motor.js"); }

/* El registro replicado de Raft: la corrida de raft.py con x=3, x=5 y x=8, la
   regla de confirmar por mayoria en el termino del lider, cuanto espera un
   cliente y la lectura en un lider que ya no lo es. */

var NODOS = [0, 1, 2, 3, 4];

/* ---------- la corrida ---------- */

function mayoria(n) { return Math.floor(n / 2) + 1; }

/* Estado inicial: el 0 ya gano la eleccion del termino 1. */
function estadoInicial() {
  return NODOS.map(function (n) {
    return { termino: 1, papel: n === 0 ? "líder" : "seguidor", registro: [], confirmadas: 0 };
  });
}

function anotar(e, lider, orden) {
  e[lider].registro = e[lider].registro.concat([{ termino: e[lider].termino, orden: orden }]);
}

/* El lider manda su registro a los que alcanza, y ellos lo copian. */
function copiar(e, lider, a) {
  a.forEach(function (n) {
    if (e[n].termino <= e[lider].termino) {
      e[n].termino = e[lider].termino;
      e[n].papel = "seguidor";
      e[n].registro = e[lider].registro.slice();
      e[n].confirmadas = Math.min(e[lider].confirmadas, e[n].registro.length);
    }
  });
}

function copias(e, orden) {
  return e.filter(function (x) {
    return x.registro.some(function (r) { return r.orden === orden; });
  }).length;
}

/* Confirma la ultima entrada si es del termino del lider y esta en mayoria. */
function confirmar(e, lider) {
  var r = e[lider].registro, ultima = r[r.length - 1];
  if (ultima.termino === e[lider].termino && copias(e, ultima.orden) >= mayoria(NODOS.length)) {
    e[lider].confirmadas = r.length;
  }
}

function elegir(e, nuevo, votan) {
  var t = e[nuevo].termino + 1;
  votan.concat([nuevo]).forEach(function (n) { e[n].termino = t; });
  e[nuevo].papel = "líder";
}

var MOMENTOS = [
  { t: "0,8", texto: "El nodo 0 ganó la elección del término 1.", hace: function () {} },
  { t: "1,3", texto: "Un cliente le pide <code>x=3</code> al 0, que la anota.",
    hace: function (e) { anotar(e, 0, "x=3"); } },
  { t: "1,3", texto: "La copian el 1 y el 2: está en 3 de 5 y queda confirmada.",
    hace: function (e) { copiar(e, 0, [1, 2]); confirmar(e, 0); } },
  { t: "1,8", texto: "Con los latidos siguientes la tienen todos. Se parte la red: 0 y 1 de un " +
      "lado; 2, 3 y 4 del otro.",
    hace: function (e) { copiar(e, 0, [1, 2, 3, 4]); } },
  { t: "1,8", texto: "Un cliente le pide <code>x=5</code> al 0. La copia el 1: está en 2 de 5.",
    hace: function (e) { anotar(e, 0, "x=5"); copiar(e, 0, [1]); confirmar(e, 0); } },
  { t: "2,5", texto: "Al 2 se le vence el plazo sin latidos. Junta tres votos y es el líder del " +
      "término 2.",
    hace: function (e) { elegir(e, 2, [3, 4]); } },
  { t: "3,0", texto: "Otro cliente le pide <code>x=8</code> al 2. La copian el 3 y el 4: está en 3 " +
      "de 5 y queda confirmada.",
    hace: function (e) { anotar(e, 2, "x=8"); copiar(e, 2, [3, 4]); confirmar(e, 2);
      copiar(e, 2, [3, 4]); } },
  { t: "3,5", texto: "Vuelve la red. El 0 ve el término 2 y deja de ser líder; el 0 y el 1 " +
      "descartan <code>x=5</code> y copian el registro del 2.",
    hace: function (e) { copiar(e, 2, [0, 1, 3, 4]); } }
];

var PASO_CINCO = 5, PASO_VUELVE = 7;

/* El estado despues de los primeros `hasta` momentos. */
function estadoEn(hasta) {
  var e = estadoInicial();
  MOMENTOS.slice(0, hasta).forEach(function (m) { m.hace(e); });
  return e;
}

function valorConfirmado(nodo) {
  var r = nodo.registro.slice(0, nodo.confirmadas);
  return r.length ? Number(r[r.length - 1].orden.split("=")[1]) : null;
}

/* ---------- los casos para decidir ---------- */

var CASOS = [
  { nodos: 5, copias: 3, propia: true, texto: "5 nodos, está en el líder y en dos seguidores",
    razon: "Son 3 de 5, contando la copia del líder." },
  { nodos: 5, copias: 2, propia: true, texto: "5 nodos, está en el líder y en un seguidor",
    razon: "Son 2 de 5 y hacen falta 3." },
  { nodos: 4, copias: 2, propia: true, texto: "4 nodos, está en el líder y en un seguidor",
    razon: "La mitad no es mayoría: de 4 hacen falta 3." },
  { nodos: 7, copias: 4, propia: true, texto: "7 nodos, está en 4 y los otros 3 están caídos",
    razon: "Cuatro es la mayoría de siete. Los que faltan la reciben cuando vuelvan." },
  { nodos: 5, copias: 2, propia: true, texto: "5 nodos, 3 caídos: está en los 2 que quedan vivos",
    razon: "La tienen todos los vivos y son 2 de 5. Los tres que callan podrían estar eligiendo " +
      "otro líder del otro lado de un corte." },
  { nodos: 5, copias: 3, propia: false,
    texto: "5 nodos, está en 3, pero la anotó un líder anterior en un término menor",
    razon: "Contar copias solo vale para las entradas del término del líder. Esta queda confirmada " +
      "junto con la primera que él anote y llegue a la mayoría." }
];

function seConfirma(c) { return c.propia && c.copias >= mayoria(c.nodos); }

/* ---------- la espera ---------- */

var DEMORAS = [[2, 3, 40, 90], [2, 3, 40], [2, 3, 5, 40, 90, 95]];
var ESTADO = { demoras: 0 };

/* El lider ya tiene su copia: espera a los seguidores que faltan para la
   mayoria, que son los mas rapidos. */
function confirmaEn(demoras) {
  var orden = demoras.slice().sort(function (a, b) { return a - b; });
  return orden[mayoria(demoras.length + 1) - 2];
}

function sinRepetir(lista) {
  var vistos = {};
  return lista.filter(function (o) {
    var ya = vistos[o.valor];
    vistos[o.valor] = true;
    return !ya;
  });
}

function opcionesDemora(demoras) {
  var n = demoras.length + 1, m = mayoria(n), real = confirmaEn(demoras);
  var suma = demoras.slice(0, m - 1).reduce(function (s, x) { return s + x; }, 0);
  return sinRepetir([
    { valor: real, clave: "correcta",
      razon: "Correcto. Son " + n + " nodos y la mayoría es " + m + ". El líder ya tiene su copia y " +
        "le faltan " + (m - 1) + ". No espera a los demás." },
    { valor: demoras[m - 1], clave: "olvida",
      razon: "Eso espera a " + m + " seguidores. La copia del líder también cuenta, así que " +
        "bastan " + (m - 1) + "." },
    { valor: demoras[demoras.length - 1], clave: "todos",
      razon: "Ahí contesta el último. Si hubiera que esperarlo, un nodo caído detendría todas las " +
        "escrituras." },
    { valor: suma, clave: "suma",
      razon: "Eso suma las esperas, como si el líder les escribiera de a uno. Les manda a todos a la " +
        "vez." },
    { valor: demoras[0], clave: "primero",
      razon: "Con la primera respuesta hay 2 copias de " + n + ", y hacen falta " + m + "." }
  ]).slice(0, 4);
}

function opcionesLee() {
  var e = estadoEn(PASO_VUELVE);
  return [
    { valor: valorConfirmado(e[0]), clave: "correcta",
      razon: "Correcto, y es un dato viejo: el otro lado ya le confirmó <code>x=8</code> a su " +
        "cliente. El nodo 0 no tiene cómo enterarse mientras dure el corte." },
    { valor: valorConfirmado(e[2]), clave: "nuevo",
      razon: "Ese valor está en los nodos 2, 3 y 4. Al 0 no le ha llegado ningún mensaje de ellos " +
        "desde el corte." },
    { valor: 5, clave: "sin",
      razon: "La tiene anotada, no confirmada. El enunciado dice que contesta con lo confirmado, y " +
        "<code>x=5</code> se va a descartar." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_CINCO = {
  correcta: "Correcto. La mayoría es tres y del lado pequeño solo hay dos. El cliente se queda " +
    "esperando y no sabe si la escritura quedó. Antes de repetirla tiene que preguntarle al líder " +
    "nuevo.",
  listo: "Anotar no es confirmar. Si el 0 contestara que quedó guardada, habría prometido una " +
    "escritura que se descarta al volver la red.",
  mayoria: "La mayoría se cuenta sobre los cinco. Que solo dos contesten no reduce el total.",
  rechazo: "Todavía no sabe nada: no le ha llegado ningún mensaje con un término mayor. Se entera al " +
    "volver la red."
};

var RAZONES_VUELVE = {
  correcta: "Correcto. El 0 recibe un latido con el término 2, lo adopta y vuelve a ser seguidor. " +
    "Copia el registro del 2, donde <code>x=5</code> no está. Nadie había recibido un aviso de que " +
    "estuviera guardada.",
  viejo: "El término decide, no la antigüedad: 2 es mayor que 1. Además, <code>x=8</code> ya se le " +
    "confirmó a un cliente.",
  junta: "El líder no recoge lo que traigan los seguidores. Manda su registro y ellos quitan lo que " +
    "no coincide.",
  vota: "Las escrituras no se votan. Se votó por un líder, y él manda su registro."
};

var RAZONES_EVITA = {
  correcta: "Correcto. Con cada lectura, o cada cierto tiempo, el líder confirma por latidos que " +
    "tres de cinco lo reconocen. El 0 solo alcanza a dos, así que no contesta. Leer también cuesta " +
    "un viaje por la red.",
  reloj: "El 0 fue elegido un segundo antes del corte. Lo reciente no dice si ya hay otro líder.",
  ultima: "Contestaría 5, una escritura que se va a descartar. Es peor que el dato viejo.",
  vecino: "El que alcanza es el 1, que está de su mismo lado y tampoco sabe de <code>x=8</code>."
};

/* ---------- pintado y conexiones ---------- */

function celdaRegistro(nodo) {
  if (nodo.registro.length === 0) { return "<span class=\"pend\">vacío</span>"; }
  return nodo.registro.map(function (r, i) {
    var color = i < nodo.confirmadas ? "var(--verde)" : "var(--ambar);color:#1f2328";
    return "<span class=\"ficha\" style=\"background:" + color + "\">" + r.termino + ": " +
      r.orden + "</span>";
  }).join(" ");
}

function iniciar() {
  var paso = 1;
  var dijo = new Array(CASOS.length);

  function pintarRaft() {
    var m = MOMENTOS[paso - 1];
    document.getElementById("texto-raft").innerHTML = "<b>" + m.t + " s.</b> " + m.texto;
    document.getElementById("cuerpo-raft").innerHTML = estadoEn(paso).map(function (n, i) {
      return "<tr><td>" + i + "</td><td>" + n.termino + "</td><td>" +
        (n.papel === "líder" ? "<b>líder</b>" : n.papel) + "</td><td style=\"text-align:left\">" +
        celdaRegistro(n) + "</td></tr>";
    }).join("");
    document.getElementById("progreso-raft").textContent = paso + " de " + MOMENTOS.length;
    document.getElementById("btn-paso").disabled = paso >= MOMENTOS.length;
    document.getElementById("pregunta-cinco").hidden = paso < PASO_CINCO;
    document.getElementById("pregunta-vuelve").hidden = paso < PASO_VUELVE;
  }
  document.getElementById("btn-paso").addEventListener("click", function () {
    if (paso < MOMENTOS.length) { paso += 1; pintarRaft(); }
  });
  document.getElementById("btn-reiniciar").addEventListener("click", function () {
    paso = 1;
    pintarRaft();
  });
  pintarRaft();

  function pintarCasos() {
    document.getElementById("cuerpo-casos").innerHTML = CASOS.map(function (c, i) {
      var botones = [[true, "sí"], [false, "todavía no"]].map(function (o) {
        return "<button data-i=\"" + i + "\" data-si=\"" + o[0] + "\"" +
          (dijo[i] === o[0] ? " class=\"primario\"" : "") + ">" + o[1] + "</button>";
      }).join("");
      var celda = dijo[i] === undefined ? "<span class=\"pend\">sin responder</span>"
        : (dijo[i] === seConfirma(c) ? "Correcto. " : (seConfirma(c) ? "Sí se confirma. "
                                                                    : "Todavía no. ")) + c.razon;
      return "<tr><td style=\"text-align:left\">" + c.texto + "</td><td><div class=\"opciones\"" +
        " style=\"justify-content:center\">" + botones + "</div></td><td style=\"text-align:left\">" +
        celda + "</td></tr>";
    }).join("");
    document.getElementById("progreso-casos").textContent = CASOS.filter(function (c, i) {
      return dijo[i] === seConfirma(c);
    }).length + " de " + CASOS.length + " bien";
    document.querySelectorAll("#cuerpo-casos button").forEach(function (b) {
      b.addEventListener("click", function () {
        dijo[Number(b.dataset.i)] = b.dataset.si === "true";
        pintarCasos();
      });
    });
  }
  document.getElementById("btn-casos").addEventListener("click", function () {
    dijo = new Array(CASOS.length);
    pintarCasos();
  });
  pintarCasos();

  document.getElementById("presets-demoras").innerHTML = DEMORAS.map(function (d, i) {
    return "<button data-demoras=\"" + i + "\">" + d.slice(0, -1).join(", ") + " y " +
      d[d.length - 1] + " ms</button>";
  }).join("");
  var opDemora = Motor.opcionesNumericas("op-demora", "ver-demora", function () {
    return opcionesDemora(DEMORAS[ESTADO.demoras]);
  });
  function pintarDemora(abierto) {
    var d = DEMORAS[ESTADO.demoras];
    document.querySelectorAll("[data-demoras]").forEach(function (b) {
      b.className = Number(b.dataset.demoras) === ESTADO.demoras ? "primario" : "";
    });
    Motor.pintarChips("chips-demora", [
      { texto: "nodos, con el líder", valor: d.length + 1 },
      { texto: "esperando a la mayoría", valor: abierto ? confirmaEn(d) + " ms" : "?", cuenta: true },
      { texto: "esperando a todos", valor: abierto ? Math.max.apply(null, d) + " ms" : "?",
        cuenta: true }
    ]);
  }
  document.querySelectorAll("[data-demoras]").forEach(function (b) {
    b.addEventListener("click", function () {
      ESTADO.demoras = Number(b.dataset.demoras);
      opDemora.refrescar();
      pintarDemora(false);
    });
  });
  document.getElementById("op-demora").addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { pintarDemora(true); }
  });
  pintarDemora(false);

  Motor.opcionesNumericas("op-lee", "ver-lee", opcionesLee);
  Motor.conectarOpciones("op-cinco", "ver-cinco", RAZONES_CINCO);
  Motor.conectarOpciones("op-vuelve", "ver-vuelve", RAZONES_VUELVE);
  Motor.conectarOpciones("op-evita", "ver-evita", RAZONES_EVITA);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    NODOS: NODOS, MOMENTOS: MOMENTOS, CASOS: CASOS, DEMORAS: DEMORAS, mayoria: mayoria,
    estadoEn: estadoEn, copias: copias, valorConfirmado: valorConfirmado, seConfirma: seConfirma,
    confirmaEn: confirmaEn, opcionesDemora: opcionesDemora, opcionesLee: opcionesLee,
    RAZONES_CINCO: RAZONES_CINCO, RAZONES_VUELVE: RAZONES_VUELVE, RAZONES_EVITA: RAZONES_EVITA
  };
}
