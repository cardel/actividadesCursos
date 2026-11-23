if (typeof Motor === "undefined") { var Motor = require("./motor.js"); }

/* El modelo declarativo del tema: el bucle que compara el estado deseado del
   YAML con el real del cluster, y el manifiesto del Pod armado seccion por
   seccion. Las cifras son las del deck: tres replicas de nginx:1.27-alpine,
   el pod web con la direccion 10.244.0.7 y las cinco claves de raiz que
   devuelve kubectl get pod -o yaml.                                         */

var IMAGEN = "nginx:1.27-alpine";
var DIRECCION_POD = "10.244.0.7";

/* Lo que mueven los dos controles. En node se leen estos valores. */
var ESTADO = { deseadas: 3, reales: 2 };

/* Las cinco claves de raiz de la salida, y si las escribe el usuario. */
var CLAVES_RAIZ = [
  { clave: "apiVersion", aMano: true },
  { clave: "kind", aMano: true },
  { clave: "metadata", aMano: true },
  { clave: "spec", aMano: true },
  { clave: "status", aMano: false }
];

var SECCIONES = [
  { clave: "apiVersion", rotulo: "apiVersion" },
  { clave: "kind", rotulo: "kind" },
  { clave: "metadata", rotulo: "metadata" },
  { clave: "spec", rotulo: "spec" }
];

var DATOS = [
  { dato: "v1", clave: "apiVersion",
    razon: "Va en <code>apiVersion</code>. <code>v1</code> es el grupo core, donde viven Pod, " +
      "Service, ConfigMap y Namespace." },
  { dato: "Pod", clave: "kind",
    razon: "Va en <code>kind</code>: es el tipo de objeto que se declara." },
  { dato: "name: web", clave: "metadata",
    razon: "Va en <code>metadata</code>. Es la identidad del objeto, única dentro del " +
      "namespace." },
  { dato: "app: web", clave: "metadata",
    razon: "Va en <code>metadata</code>, bajo <code>labels</code>: pares clave y valor que " +
      "otros recursos usarán para seleccionarlo." },
  { dato: "containers", clave: "spec",
    razon: "Va en <code>spec</code>, que es el estado deseado del objeto. En un Pod lo " +
      "importante es la lista de contenedores." },
  { dato: "image: " + IMAGEN, clave: "spec",
    razon: "Va en <code>spec</code>, dentro del contenedor: la imagen con la sintaxis de " +
      "etiquetado <code>repo:tag</code>." },
  { dato: "containerPort: 80", clave: "spec",
    razon: "Va en <code>spec</code>, dentro del contenedor: el puerto que expone hacia " +
      "adentro del Pod." }
];

/* ---------- las cuentas ---------- */

/* La diferencia entre lo pedido y lo que hay es lo que el controlador toca en
   la pasada siguiente: si hay menos, crea; si hay mas, elimina.             */
function diferencia(deseadas, reales) {
  return Math.abs(deseadas - reales);
}

function accion(deseadas, reales) {
  if (deseadas > reales) { return "crea"; }
  if (deseadas < reales) { return "elimina"; }
  return "no toca nada";
}

function clavesAMano() {
  return CLAVES_RAIZ.filter(function (c) { return c.aMano; }).length;
}

function cuantosDatos(clave) {
  return DATOS.filter(function (d) { return d.clave === clave; }).length;
}

function aciertosDatos(respuestas) {
  return respuestas.filter(function (r, i) {
    return r !== undefined && r === DATOS[i].clave;
  }).length;
}

function completo(respuestas) {
  return aciertosDatos(respuestas) === DATOS.length;
}

function razonDato(indice, elegida) {
  var d = DATOS[indice];
  if (elegida === d.clave) { return d.razon; }
  return "Cuelga de otra clave. " + d.razon;
}

/* ---------- opciones de los numeros ---------- */

/* Los dos controles pueden dejar valores que coincidan, y entonces dos
   candidatos dan el mismo numero. Se recorren en orden y se deja el primero
   de cada valor, de modo que la correcta siempre entra.                     */
function unicas(candidatas) {
  var vistos = {}, salida = [];
  candidatas.forEach(function (c) {
    var k = String(c.valor);
    if (!vistos[k]) { vistos[k] = true; salida.push(c); }
  });
  return salida.slice(0, 4);
}

function opcionesBucle() {
  var d = ESTADO.deseadas, r = ESTADO.reales;
  var real = diferencia(d, r);
  var verbo = accion(d, r);
  var cola = verbo === "no toca nada"
    ? " El estado real ya coincide con el deseado, así que la pasada no cambia nada."
    : " El manifiesto pide " + d + " y en el clúster hay " + r + ", de modo que el " +
      "controlador " + verbo + " " + real + ".";
  return unicas([
    { valor: real, clave: "correcta", razon: "Eso es." + cola },
    { valor: d, clave: "deseadas",
      razon: "El total que pide el manifiesto no es lo que hay que mover. El " +
        "controlador no vuelve a crear los que ya están." },
    { valor: r, clave: "reales",
      razon: "Las réplicas que ya existen son esas, y la pasada se ocupa de la diferencia." },
    { valor: d + r, clave: "suma",
      razon: "Las dos cuentas no se suman: el controlador las compara y actúa por la " +
        "diferencia." },
    { valor: real + 1, clave: "uno-mas",
      razon: "La cuenta es exacta: falta o sobra justo esa diferencia, ni un Pod más." }
  ]);
}

function opcionesClavesMano() {
  return [
    { valor: clavesAMano(), clave: "correcta",
      razon: "Eso es: <code>apiVersion</code>, <code>kind</code>, <code>metadata</code> y " +
        "<code>spec</code>. El <code>status</code> lo mantiene el clúster y no se escribe." },
    { valor: CLAVES_RAIZ.length, clave: "todas",
      razon: "El <code>status</code> no se escribe: lo añade el clúster con lo que está " +
        "pasando de verdad, y por eso ahí aparecen la fase y la dirección." },
    { valor: clavesAMano() - 1, clave: "sin-metadata",
      razon: "<code>metadata</code> también se escribe: de ahí salen el nombre y los labels " +
        "del objeto." },
    { valor: 2, clave: "cabecera",
      razon: "<code>apiVersion</code> y <code>kind</code> no alcanzan. Sin " +
        "<code>metadata</code> el objeto no tiene nombre, y sin <code>spec</code> no hay " +
        "estado deseado que cumplir." }
  ];
}

function opcionesScale() {
  return [
    { valor: 3, clave: "correcta",
      razon: "Eso es: tres. El manifiesto es el estado deseado, y aplicarlo vuelve a fijarlo " +
        "en lo que dice el archivo." },
    { valor: 5, clave: "pico",
      razon: "Cinco es lo que dejó el martes. La pasada del miércoles compara con el archivo " +
        "y elimina dos." },
    { valor: 8, clave: "suma",
      razon: "Las dos órdenes no se suman. Cada una fija el estado deseado completo." },
    { valor: 4, clave: "promedio",
      razon: "No hay promedio entre las dos cifras. Manda la última declaración, y dice tres." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_DELETE_POD = {
  correcta: "Eso es. El borrado cambia el estado real, no el deseado, así que el controlador " +
    "ve dos donde pidieron tres y crea una. Esa es la diferencia con <code>docker compose " +
    "up</code>, que es un evento puntual y termina cuando termina.",
  dos: "Nadie tiene que volver a aplicar nada. El bucle es continuo y actúa sin que se lo " +
    "pidan.",
  mismo: "El Pod nuevo lleva otro nombre y otra dirección. El estado deseado dice cuántos y " +
    "con qué plantilla, no qué nombre lleva cada uno.",
  deseado: "Borrar un Pod no reescribe el manifiesto. El estado deseado solo cambia cuando se " +
    "declara otra cosa."
};

var RAZONES_VACIO = {
  correcta: "Eso es. La pareja <code>(apiVersion, kind)</code> hace que el manifiesto se " +
    "valide como Pod, y una lista vacía de contenedores es válida para ese schema. El objeto " +
    "entra al clúster sin nada que levantar.",
  rechazo: "El schema la admite vacía. Lo que no hay es trabajo que hacer con ella.",
  default: "No hay imagen por omisión. Lo que se ejecuta sale de la lista de contenedores del " +
    "<code>spec</code>, y esa lista está vacía.",
  espera: "No hay borradores. El objeto queda creado tal como se declaró, y el clúster " +
    "sostiene ese estado."
};

var RAZONES_APIVERSION = {
  correcta: "Eso es. Con esa pareja el API server elige el schema y valida el resto del " +
    "manifiesto. Por eso un recurso de <code>apps/v1</code> admite campos que uno de " +
    "<code>v1</code> no.",
  version: "La versión del clúster y la del API del recurso son dos cosas. <code>v1</code> es " +
    "el grupo core, y los recursos de otros grupos se escriben <code>apps/v1</code> o " +
    "<code>batch/v1</code>.",
  namespace: "El namespace por omisión es <code>default</code> y no sale de esa pareja: va en " +
    "<code>metadata</code>.",
  nodos: "El reparto entre nodos lo decide el scheduler con los <code>requests</code> del Pod, " +
    "no con el tipo del objeto."
};

var RAZONES_LABELS = {
  correcta: "Eso es. Los labels no tienen significado fijo: los pone el operador para " +
    "clasificar, y después un Deployment, un Service o una NetworkPolicy los nombran en su " +
    "selector para decidir sobre qué Pods actúan.",
  listar: "El listado sale del namespace, no de los labels. Un Pod sin labels aparece igual en " +
    "<code>kubectl get pods</code>.",
  dns: "El nombre DNS lo da un Service, y el Service llega a estos Pods usando los labels. El " +
    "label no es el nombre.",
  comentario: "No los ignora. Son el mecanismo con que los demás recursos encuentran a este " +
    "Pod, y de ahí que convenga ponerlos desde el principio."
};

var RAZONES_IP = {
  correcta: "Eso es. La dirección vive en el <code>status</code>, que es la parte que " +
    "mantiene el clúster. En el manifiesto que se escribió no hay ninguna dirección.",
  spec: "El <code>spec</code> no tiene <code>podIP</code>: ahí va lo que se pide, y una " +
    "dirección no se pide.",
  puerto: "<code>containerPort: 80</code> es el puerto que expone el contenedor. No tiene " +
    "relación con el rango de direcciones de los Pods.",
  usuario: "Nadie la escogió. Si se pudiera escoger, dos Pods del mismo nodo podrían pedir la " +
    "misma."
};

var RAZONES_SOBREVIVIR = {
  correcta: "Eso es. Lo que no está en el manifiesto dura hasta la pasada siguiente, así que " +
    "el número se cambia donde está declarado y se vuelve a aplicar.",
  anotar: "Manda la última declaración que entra, y el miércoles la que entra es la del " +
    "archivo. El objeto del clúster no tiene prioridad sobre ella.",
  nunca: "El manifiesto se lee cada vez que se aplica, y cada pasada vuelve a fijar el estado " +
    "deseado completo.",
  bloquear: "Bloquear el objeto deja el clúster y el repositorio diciendo cosas distintas, que " +
    "es el problema que el modelo declarativo evita."
};

/* ---------- pintado y conexiones ---------- */

function iniciar() {
  var respuestas = new Array(DATOS.length);
  var bucle = null;

  function pintarBucle() {
    var d = ESTADO.deseadas, r = ESTADO.reales;
    document.getElementById("valor-deseadas").textContent = d;
    document.getElementById("valor-reales").textContent = r;
    Motor.pintarChips("chips-bucle", [
      { texto: "estado deseado", valor: d },
      { texto: "estado real", valor: r },
      { texto: "imagen", valor: IMAGEN }
    ]);
    if (bucle) { bucle.refrescar(); }
  }

  function pintarClaves() {
    document.getElementById("cuerpo-claves").innerHTML = DATOS.map(function (d, i) {
      var elegida = respuestas[i];
      var bien = elegida === d.clave;
      var botones = SECCIONES.map(function (s) {
        return "<button data-fila=\"" + i + "\" data-clave=\"" + s.clave + "\"" +
          (elegida === s.clave ? " class=\"primario\"" : "") + ">" + s.rotulo + "</button>";
      }).join("");
      var celda = elegida === undefined
        ? "<span class=\"pend\">sin responder</span>"
        : (bien ? "" : "<b>") + razonDato(i, elegida) + (bien ? "" : "</b>");
      return "<tr><td>" + d.dato + "</td>" +
        "<td><div class=\"opciones\" style=\"justify-content:center\">" + botones +
        "</div></td><td style=\"text-align:left\">" + celda + "</td></tr>";
    }).join("");
    document.getElementById("progreso-claves").textContent =
      aciertosDatos(respuestas) + " de " + DATOS.length + " bien";
    Motor.pintarChips("chips-claves", [
      { texto: "datos", valor: DATOS.length },
      { texto: "en metadata", valor: completo(respuestas) ? cuantosDatos("metadata") : "?",
        cuenta: true },
      { texto: "en spec", valor: completo(respuestas) ? cuantosDatos("spec") : "?",
        cuenta: true }
    ]);
    document.querySelectorAll("#cuerpo-claves button").forEach(function (b) {
      b.addEventListener("click", function () {
        respuestas[Number(b.dataset.fila)] = b.dataset.clave;
        pintarClaves();
      });
    });
  }

  bucle = Motor.opcionesNumericas("op-bucle", "ver-bucle", opcionesBucle);
  pintarBucle();
  pintarClaves();

  document.getElementById("rango-deseadas").addEventListener("input", function (e) {
    ESTADO.deseadas = Number(e.target.value);
    pintarBucle();
  });
  document.getElementById("rango-reales").addEventListener("input", function (e) {
    ESTADO.reales = Number(e.target.value);
    pintarBucle();
  });

  Motor.opcionesNumericas("op-claves-mano", "ver-claves-mano", opcionesClavesMano);
  Motor.opcionesNumericas("op-scale", "ver-scale", opcionesScale);

  Motor.conectarOpciones("op-delete-pod", "ver-delete-pod", RAZONES_DELETE_POD);
  Motor.conectarOpciones("op-vacio", "ver-vacio", RAZONES_VACIO);
  Motor.conectarOpciones("op-apiversion", "ver-apiversion", RAZONES_APIVERSION);
  Motor.conectarOpciones("op-labels", "ver-labels", RAZONES_LABELS);
  Motor.conectarOpciones("op-ip", "ver-ip", RAZONES_IP);
  Motor.conectarOpciones("op-sobrevivir", "ver-sobrevivir", RAZONES_SOBREVIVIR);

  document.getElementById("btn-reiniciar-claves").addEventListener("click", function () {
    respuestas = new Array(DATOS.length);
    pintarClaves();
  });
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    IMAGEN: IMAGEN, DIRECCION_POD: DIRECCION_POD, ESTADO: ESTADO,
    CLAVES_RAIZ: CLAVES_RAIZ, SECCIONES: SECCIONES, DATOS: DATOS,
    diferencia: diferencia, accion: accion, clavesAMano: clavesAMano,
    cuantosDatos: cuantosDatos, aciertosDatos: aciertosDatos, completo: completo,
    razonDato: razonDato, unicas: unicas,
    opcionesBucle: opcionesBucle, opcionesClavesMano: opcionesClavesMano,
    opcionesScale: opcionesScale,
    RAZONES_DELETE_POD: RAZONES_DELETE_POD, RAZONES_VACIO: RAZONES_VACIO,
    RAZONES_APIVERSION: RAZONES_APIVERSION, RAZONES_LABELS: RAZONES_LABELS,
    RAZONES_IP: RAZONES_IP, RAZONES_SOBREVIVIR: RAZONES_SOBREVIVIR
  };
}
