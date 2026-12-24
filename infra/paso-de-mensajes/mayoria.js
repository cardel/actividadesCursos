if (typeof Motor === "undefined") { var Motor = require("../comun/motor.js"); }

/* Decidir por mayoria: el cupo que se vende dos veces con dos replicas,
   cuantos nodos pueden caer, un nodo que vota una sola vez y que lado de una
   particion sigue decidiendo. */

var CUPO = [
  ["0,0", "se corta la red entre las dos", 1, 1],
  ["0,5", "la 2 sospecha de la 1 y se declara principal", 1, 1],
  ["0,8", "Ana compra en la 1", 0, 1],
  ["0,9", "Beto compra en la 2", 0, 0],
  ["5,0", "vuelve la red: dos ventas de un solo cupo", 0, 0]
];

var CORTES = [[3, 2], [4, 3], [3, 3], [2, 2, 1]];
var ESTADO = { nodos: 3, f: 1, corte: 0 };

/* ---------- las cuentas ---------- */

function mayoria(n) { return Math.floor(n / 2) + 1; }
function puedenCaer(n) { return n - mayoria(n); }
function nodosPara(f) { return 2 * f + 1; }

/* Los tamanos de los grupos que alcanzan la mayoria del total: a lo sumo uno. */
function ladosQueDeciden(corte) {
  var n = corte.reduce(function (s, x) { return s + x; }, 0);
  return corte.filter(function (x) { return x >= mayoria(n); });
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

function opcionesCaen(n) {
  var real = puedenCaer(n), m = mayoria(n);
  return sinRepetir([
    { valor: real, clave: "correcta",
      razon: "Correcto. La mayoría de " + n + " es " + m + ", y " + n + " − " + m + " = " + real +
        "." },
    { valor: m, clave: "mayoria",
      razon: m + " es la mayoría, los que tienen que quedar vivos. Pueden caer los demás: " +
        n + " − " + m + "." },
    { valor: Math.floor(n / 2), clave: "mitad",
      razon: "Si cae la mitad quedan " + (n - Math.floor(n / 2)) + ", y la mayoría de " + n +
        " es " + m + ". Falta un voto." },
    { valor: n - 1, clave: "uno",
      razon: "Con un solo nodo vivo no hay mayoría: hacen falta " + m + " de " + n + "." },
    { valor: 0, clave: "ninguno",
      razon: "Cero es lo que toleran dos nodos. Con " + n + " la mayoría es " + m + " y sobra " +
        "por lo menos uno." }
  ]).slice(0, 4);
}

function opcionesHacen(f) {
  var real = nodosPara(f);
  return sinRepetir([
    { valor: real, clave: "correcta",
      razon: "Correcto. Con " + f + (f === 1 ? " caído" : " caídos") + " quedan " + (f + 1) +
        " vivos, que son la mayoría de " + real + ": 2 · " + f + " + 1." },
    { valor: 2 * f, clave: "doble",
      razon: "De " + 2 * f + (f === 1 ? " queda 1 vivo" : " quedan " + f + " vivos") +
        ", justo la mitad. La mayoría es " +
        mayoria(2 * f) + "." },
    { valor: f + 1, clave: "vivo",
      razon: "Quedaría un nodo vivo. El sistema tendría los datos y no podría decidir: la " +
        "mayoría de " + (f + 1) + " es " + mayoria(f + 1) + "." },
    { valor: 2 * f + 2, clave: "sobra",
      razon: "Alcanza, y sobra uno: " + (2 * f + 2) + " toleran " + puedenCaer(2 * f + 2) +
        ", lo mismo que " + real + "." }
  ]);
}

function nombreCorte(c) { return c.slice(0, -1).join(", ") + " y " + c[c.length - 1]; }

function opcionesLado(corte) {
  var n = corte.reduce(function (s, x) { return s + x; }, 0), m = mayoria(n);
  var deciden = ladosQueDeciden(corte);
  var cuenta = "Son " + n + " managers y la mayoría es " + m + ". ";
  var unicos = corte.filter(function (x, i) { return corte.indexOf(x) === i; });
  var lista = unicos.map(function (x) {
    var repetido = corte.filter(function (y) { return y === x; }).length > 1;
    var bien = deciden.indexOf(x) >= 0;
    return { valor: repetido ? "uno de los de " + x : "el lado de " + x,
      clave: bien ? "correcta" : "lado" + x,
      razon: (bien ? "Correcto. " : "No. ") + cuenta + (bien
        ? "El lado de " + x + " la junta sin preguntarle a nadie más."
        : "Con " + x + " no se llega, y ese lado no puede saber si los demás se cayeron o " +
          "quedaron al otro lado del corte.") };
  });
  lista.push({ valor: "ninguno", clave: deciden.length ? "ninguno" : "correcta",
    razon: deciden.length
      ? cuenta + "El lado de " + deciden[0] + " sí la alcanza."
      : "Correcto. " + cuenta + "Ningún grupo la alcanza, y todo el Swarm queda sin aceptar " +
        "cambios hasta que vuelva la red." });
  lista.push({ valor: "todos", clave: "todos",
    razon: "Si cada lado aceptara cambios, al volver la red habría versiones distintas del mismo " +
      "estado: el cerebro dividido de la primera parte." });
  return lista;
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_FALLA = {
  correcta: "Correcto. Las dos estaban vivas y cada una siguió sus reglas. El silencio de la 1 " +
    "venía del corte, y con dos nodos no hay a quién preguntarle.",
  uno: "La 1 siguió siendo la principal, como estaba previsto. No tiene cómo saber si la 2 se " +
    "cayó o si se cortó la red.",
  dos: "El plazo era de 0,5 s y se declaró principal en el 0,5. Cumplió la regla.",
  ambas: "En el segundo 0,0 las dos tenían un cupo. Empezaron a diferir en el 0,8, con la " +
    "primera compra."
};

var RAZONES_CUARTO = {
  correcta: "Correcto. La mayoría sube de dos a tres y sigue pudiendo caer uno solo. Por eso se " +
    "usan 3 o 5.",
  tolera: "Con cuatro la mayoría es tres. Si caen dos quedan dos vivos, y el grupo se detiene " +
    "igual que uno de tres con dos caídos.",
  rapido: "La decisión espera a la mayoría, que pasa de dos votos a tres. Son más respuestas, " +
    "no menos.",
  empate: "Cuatro es justo lo que permite partirse en dos y dos. Con tres siempre hay un lado " +
    "más grande."
};

var RAZONES_VOTO = {
  correcta: "Correcto. Dos mayorías de cinco suman seis votos y solo hay cinco nodos: alguno " +
    "estaría en las dos. Ese es el 3, y vota una vez.",
  cambia: "Si los votos se pudieran cambiar, Beto habría contado tres y Ana también. La regla " +
    "de un voto por nodo existe para eso.",
  tres: "El 3 no está disponible para ella: ya votó por Beto. Le quedan 1 y 2.",
  empate: "No hay empate. Beto junta 3, 4 y 5, que son mayoría, y la decisión ya está tomada."
};

var RAZONES_CAE = {
  correcta: "Correcto. La mayoría se cuenta sobre el total, no sobre los que contestan. Este es " +
    "el costo: hay cuatro nodos vivos y la votación no decide. Para salir hay que repetirla, y " +
    "Raft lo hace con un número de término nuevo.",
  cuatro: "El total no cambia porque un nodo calle. Desde afuera no se sabe si el 3 se cayó o si " +
    "ya votó y su respuesta se perdió.",
  primero: "Dos votos no son mayoría de cinco, así que llegar antes no le sirve a ninguno.",
  reparte: "El cupo es uno solo. Contar únicamente a los que contestan dejaría que dos grupos " +
    "separados decidieran cosas distintas."
};

var RAZONES_TAREAS = {
  correcta: "Correcto. El consenso cuida el estado del Swarm. Los contenedores que ya corren no " +
    "lo necesitan, y crear, mover o actualizar sí.",
  paran: "Las tareas no votan ni consultan a los managers para atender una petición. Detenerlas " +
    "apagaría un servicio que funciona.",
  migran: "Moverlas es una decisión sobre el estado del Swarm, y ese lado no la puede tomar. El " +
    "otro lado puede crear reemplazos, pero no llega hasta estas.",
  normal: "Un manager sin mayoría rechaza la orden, no la guarda. Quien la dio recibe un error."
};

/* ---------- pintado y conexiones ---------- */

function iniciar() {
  var paso = 1;
  var vistos = {};

  function marcar(atributo, valor) {
    document.querySelectorAll("[data-" + atributo + "]").forEach(function (b) {
      b.className = Number(b.dataset[atributo]) === valor ? "primario" : "";
    });
  }
  function elegir(atributo, hacer) {
    document.querySelectorAll("[data-" + atributo + "]").forEach(function (b) {
      b.addEventListener("click", function () { hacer(Number(b.dataset[atributo])); });
    });
  }

  function pintarCupo() {
    document.getElementById("cuerpo-cupo").innerHTML = CUPO.slice(0, paso).map(function (f) {
      return "<tr><td>" + f[0] + "</td><td style=\"text-align:left\">" + f[1] + "</td><td>" +
        f[2] + "</td><td>" + f[3] + "</td></tr>";
    }).join("");
    document.getElementById("progreso-cupo").textContent = paso + " de " + CUPO.length;
    document.getElementById("btn-paso").disabled = paso >= CUPO.length;
    document.getElementById("pregunta-falla").hidden = paso < CUPO.length;
  }
  document.getElementById("btn-paso").addEventListener("click", function () {
    if (paso < CUPO.length) { paso += 1; pintarCupo(); }
  });
  document.getElementById("btn-reiniciar").addEventListener("click", function () {
    paso = 1;
    pintarCupo();
  });
  pintarCupo();

  function pintarTabla() {
    document.getElementById("cuerpo-mayoria").innerHTML = [3, 4, 5, 6, 7].map(function (n) {
      return "<tr><td>" + n + "</td>" + (vistos[n]
        ? "<td>" + mayoria(n) + "</td><td>" + puedenCaer(n) + "</td>"
        : "<td class=\"pend\">?</td><td class=\"pend\">?</td>") + "</tr>";
    }).join("");
  }
  var opCaen = Motor.opcionesNumericas("op-caen", "ver-caen", function () {
    return opcionesCaen(ESTADO.nodos);
  });
  document.getElementById("op-caen").addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { vistos[ESTADO.nodos] = true; pintarTabla(); }
  });
  elegir("nodos", function (n) { ESTADO.nodos = n; marcar("nodos", n); opCaen.refrescar(); });
  marcar("nodos", ESTADO.nodos);
  pintarTabla();

  var opHacen = Motor.opcionesNumericas("op-hacen", "ver-hacen", function () {
    return opcionesHacen(ESTADO.f);
  });
  elegir("f", function (f) { ESTADO.f = f; marcar("f", f); opHacen.refrescar(); });
  marcar("f", ESTADO.f);

  document.getElementById("presets-corte").innerHTML = CORTES.map(function (c, i) {
    return "<button data-corte=\"" + i + "\">" + nombreCorte(c) + "</button>";
  }).join("");
  var opLado = Motor.opcionesNumericas("op-lado", "ver-lado", function () {
    return opcionesLado(CORTES[ESTADO.corte]);
  });
  function pintarCorte() {
    marcar("corte", ESTADO.corte);
    var k = 0;
    document.getElementById("fichas-corte").innerHTML =
      CORTES[ESTADO.corte].map(function (x) {
        var grupo = "";
        for (var i = 0; i < x; i++) { k += 1; grupo += "<span class=\"ficha\">M" + k + "</span> "; }
        return grupo;
      }).join("<span class=\"flecha\">|</span> ");
    opLado.refrescar();
  }
  elegir("corte", function (i) { ESTADO.corte = i; pintarCorte(); });
  pintarCorte();

  Motor.conectarOpciones("op-falla", "ver-falla", RAZONES_FALLA);
  Motor.conectarOpciones("op-cuarto", "ver-cuarto", RAZONES_CUARTO);
  Motor.conectarOpciones("op-voto", "ver-voto", RAZONES_VOTO);
  Motor.conectarOpciones("op-cae", "ver-cae", RAZONES_CAE);
  Motor.conectarOpciones("op-tareas", "ver-tareas", RAZONES_TAREAS);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    CUPO: CUPO, CORTES: CORTES, mayoria: mayoria, puedenCaer: puedenCaer, nodosPara: nodosPara,
    ladosQueDeciden: ladosQueDeciden, opcionesCaen: opcionesCaen, opcionesHacen: opcionesHacen,
    opcionesLado: opcionesLado, RAZONES_FALLA: RAZONES_FALLA, RAZONES_CUARTO: RAZONES_CUARTO,
    RAZONES_VOTO: RAZONES_VOTO, RAZONES_CAE: RAZONES_CAE, RAZONES_TAREAS: RAZONES_TAREAS
  };
}
