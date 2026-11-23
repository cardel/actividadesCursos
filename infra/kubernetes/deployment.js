if (typeof Motor === "undefined") { var Motor = require("./motor.js"); }

/* El Deployment de 02-deployment/deployment.yaml: tres replicas de
   nginx:1.27-alpine con requests de 100m y 64Mi y limits de 500m y 128Mi, y
   la cadena Deployment, ReplicaSet y Pods que deja en el cluster. Los 2000
   milicores del nodo son los --cpus=2 con que arranco Minikube.             */

var POD = {
  requestsCpu: 100,       // milicores por replica
  requestsMemoria: 64,    // MiB por replica
  limitsCpu: 500,         // milicores por replica
  limitsMemoria: 128      // MiB por replica
};

var NODO_MILICORES = 2000;
var REPLICAS_MANIFIESTO = 3;
var REPLICAS_ESCALADAS = 5;
var HASH_RS = "65d5b8cd9b";

/* Lo que mueve el control. En node se lee este valor. */
var ESTADO = { replicas: REPLICAS_MANIFIESTO };

var CONTEOS_BORRADO = [3, 4, 5, 6];

var BORRADO = [
  { momento: "Con <code>--replicas=5</code> aplicado", pods: 5,
    razon: "Cinco: es lo que pide el estado deseado y lo que el ReplicaSet sostiene." },
  { momento: "Justo después del <code>kubectl delete pod</code>", pods: 4,
    razon: "Cuatro. El borrado cambió el estado real, y el del manifiesto sigue en cinco." },
  { momento: "Un segundo más tarde", pods: 5,
    razon: "Cinco otra vez. El ReplicaSet vio que faltaba uno y creó otro, con el mismo hash " +
      "y otro sufijo." }
];

/* ---------- las cuentas ---------- */

/* Un Deployment, un ReplicaSet y un Pod por replica. */
function objetos(replicas) { return 2 + replicas; }

function cpuReservada(replicas) { return POD.requestsCpu * replicas; }

function cpuTecho(replicas) { return POD.limitsCpu * replicas; }

function memoriaReservada(replicas) { return POD.requestsMemoria * replicas; }

function memoriaTecho(replicas) { return POD.limitsMemoria * replicas; }

/* Cuantas replicas caben en el nodo contando solo lo que reserva cada una. */
function replicasQueCaben(milicores) {
  return Math.floor(milicores / POD.requestsCpu);
}

function aciertosBorrado(respuestas) {
  return respuestas.filter(function (r, i) {
    return r !== undefined && r === BORRADO[i].pods;
  }).length;
}

function borradoCompleto(respuestas) {
  return aciertosBorrado(respuestas) === BORRADO.length;
}

function minimoBorrado() {
  return BORRADO.reduce(function (m, f) { return Math.min(m, f.pods); }, Infinity);
}

function razonBorrado(indice, elegida) {
  var f = BORRADO[indice];
  if (elegida === f.pods) { return f.razon; }
  return "Son " + f.pods + ". " + f.razon;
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

function opcionesObjetos() {
  var n = ESTADO.replicas;
  return unicas([
    { valor: objetos(n), clave: "correcta",
      razon: "Eso es: un Deployment, un ReplicaSet y " + n + " Pod" + (n === 1 ? "" : "s") +
        ". La cadena es la misma con cualquier número de réplicas." },
    { valor: n, clave: "solo-pods",
      razon: "Los Pods son esos. El Deployment y el ReplicaSet también son objetos del " +
        "clúster, y los dos aparecen en <code>kubectl get deploy,rs,pods</code>." },
    { valor: n + 1, clave: "sin-rs",
      razon: "Falta el ReplicaSet. El Deployment no gobierna los Pods directamente: crea un " +
        "ReplicaSet y ese lleva la cuenta de las réplicas." },
    { valor: n * 3, clave: "por-pod",
      razon: "No hay un Deployment ni un ReplicaSet por Pod. Un ReplicaSet gobierna las " +
        n + " réplicas, y un Deployment gobierna al ReplicaSet." }
  ]);
}

function opcionesCpu() {
  var n = ESTADO.replicas;
  return unicas([
    { valor: cpuReservada(n), clave: "correcta",
      razon: "Eso es: " + POD.requestsCpu + "m por réplica, " + n + " réplica" +
        (n === 1 ? "" : "s") + ". El scheduler compromete el <code>requests</code>, y por eso " +
        "el nodo se llena con esa cuenta y no con la CPU que se esté usando." },
    { valor: cpuTecho(n), clave: "limits",
      razon: "El techo es la suma de los <code>limits</code>. El kubelet lo hace cumplir " +
        "y el scheduler no lo reserva." },
    { valor: POD.requestsCpu, clave: "una",
      razon: "Los milicores de una réplica son esos, y la pregunta es por el conjunto." },
    { valor: (POD.requestsCpu + POD.limitsCpu) * n, clave: "suma",
      razon: "<code>requests</code> y <code>limits</code> no se suman: el primero es el piso " +
        "reservado y el segundo el techo de lo mismo." }
  ]);
}

function opcionesMemoria() {
  var n = ESTADO.replicas;
  return unicas([
    { valor: memoriaTecho(n), clave: "correcta",
      razon: "Eso es: " + POD.limitsMemoria + "Mi por réplica, " + n + " réplica" +
        (n === 1 ? "" : "s") + ". Pasado ese techo el kubelet mata el contenedor." },
    { valor: memoriaReservada(n), clave: "requests",
      razon: "Eso es lo que se reserva, el <code>requests</code>. El techo lo fija el " +
        "<code>limits</code>, que es el doble en este manifiesto." },
    { valor: POD.limitsMemoria, clave: "una",
      razon: "Los MiB de una réplica son esos, y la pregunta es por el conjunto." },
    { valor: (POD.requestsMemoria + POD.limitsMemoria) * n, clave: "suma",
      razon: "Las dos cifras no se suman: <code>64Mi</code> es el piso y <code>128Mi</code> " +
        "el techo del mismo contenedor." }
  ]);
}

function opcionesCaben() {
  return [
    { valor: replicasQueCaben(NODO_MILICORES), clave: "correcta",
      razon: "Eso es: " + NODO_MILICORES + " entre " + POD.requestsCpu + " da " +
        replicasQueCaben(NODO_MILICORES) + ". En el clúster real caben menos, porque el plano " +
        "de control reserva su parte de los mismos dos núcleos." },
    { valor: Math.floor(NODO_MILICORES / POD.limitsCpu), clave: "limits",
      razon: "La división usa el <code>limits</code>. El scheduler decide con el " +
        "<code>requests</code>, que es menor, así que caben más de las que da esa división." },
    { valor: Math.floor(NODO_MILICORES / 1000), clave: "nucleos",
      razon: "Dos son los núcleos, no las réplicas. Cada réplica pide una décima de núcleo." },
    { valor: Math.floor(1000 / POD.requestsCpu), clave: "un-nucleo",
      razon: "La división parte de 1000 milicores, que es un núcleo. El clúster arrancó con " +
        "dos." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_SELECTOR = {
  correcta: "Eso es. El <code>selector</code> es la pregunta que el Deployment le hace al " +
    "clúster para saber cuáles son sus Pods, y los <code>labels</code> de la plantilla son la " +
    "respuesta que lleva cada Pod que crea. Si no coincidieran, el Deployment crearía Pods que " +
    "después no reconoce.",
  nombres: "El Deployment se llama por su <code>metadata.name</code>, que aquí es " +
    "<code>web</code>. Esos dos labels no nombran a nadie.",
  deduce: "No se deduce: el <code>selector</code> es parte del estado deseado y hay que " +
    "escribirlo. Un Deployment sin él no pasa la validación.",
  comentario: "Los labels de la plantilla son los que terminan puestos en cada Pod, y son los " +
    "que un Service usará más adelante para encontrarlos."
};

var RAZONES_RS_A_MANO = {
  correcta: "Eso es. El Deployment crea el ReplicaSet, lo mantiene y es quien se encarga de " +
    "reemplazarlo cuando cambia la plantilla. Escribir el ReplicaSet a mano deja fuera todo eso.",
  una: "Un ReplicaSet admite las réplicas que se le pidan: es justo el objeto que lleva esa " +
    "cuenta.",
  labels: "El ReplicaSet también selecciona por labels: es el mecanismo con que encuentra sus " +
    "Pods.",
  interno: "El API server lo acepta: es un recurso de <code>apps/v1</code> como el Deployment. " +
    "Lo que pasa es que casi nunca hace falta."
};

var RAZONES_HASH = {
  correcta: "Eso es. Ese tramo identifica al ReplicaSet y se deriva de la plantilla del Pod, " +
    "así que todas las réplicas de la misma plantilla lo comparten.",
  nodo: "El nodo no está en el nombre. Dos Pods del mismo nodo llevan tramos del medio " +
    "distintos si vienen de plantillas distintas.",
  azar: "El tramo al azar es el último. El del medio es igual en las tres réplicas, y eso " +
    "delata que no es del Pod.",
  imagen: "La versión de la imagen no se escribe ahí. El tramo sí cambia cuando cambia la " +
    "plantilla, y la imagen es parte de la plantilla, pero lo que nombra es al ReplicaSet."
};

var RAZONES_NOMBRE_NUEVO = {
  correcta: "Eso es. La plantilla no cambió, así que el ReplicaSet es el mismo y su hash " +
    "también; lo que cambia es el sufijo del Pod. Por eso el nombre de un Pod no sirve como " +
    "dirección estable.",
  mismo: "El estado deseado dice cuántos Pods y con qué plantilla, no qué nombre lleva cada " +
    "uno. El nombre lo arma el ReplicaSet al crearlo.",
  sin: "El nombre del Deployment lo lleva el Deployment. Los Pods siempre traen los dos tramos " +
    "de más.",
  "otro-hash": "El ReplicaSet no se recrea: sigue ahí con sus otras réplicas, y el hash sale de " +
    "la plantilla, que nadie tocó."
};

var RAZONES_ESCALA_OBJETO = {
  correcta: "Eso es. <code>scale</code> escribe el nuevo número en el Deployment, el " +
    "ReplicaSet lo recibe y crea los Pods que faltan. Queda escrito en el clúster, y por eso " +
    "sobrevive hasta la pasada siguiente del manifiesto.",
  pods: "Los Pods no se crean sueltos: el ReplicaSet los crea, y por eso el borrado de uno se " +
    "repone solo.",
  rs: "El ReplicaSet también cambia, y no por su cuenta: el número entra por el Deployment, " +
    "que es quien lo gobierna.",
  ninguno: "Queda escrito en el objeto del clúster. Lo que no queda es en el archivo del " +
    "repositorio, y de ahí que la pasada siguiente del manifiesto lo deshaga."
};

var RAZONES_CERO = {
  correcta: "Eso es. Con cero réplicas el Deployment y su ReplicaSet siguen en el clúster, con " +
    "su historial de revisiones, y no queda ningún Pod consumiendo nada. El lunes se vuelve a " +
    "subir el número.",
  delete: "Borrar el objeto se lleva el historial de revisiones, que es lo que permite volver " +
    "a una versión anterior.",
  pods: "El ReplicaSet los vuelve a crear en segundos: el estado deseado sigue pidiendo los " +
    "que había.",
  nodo: "Parar el nodo apaga el clúster entero, con lo que esté corriendo de los demás. La " +
    "pregunta es por este Deployment."
};

/* ---------- pintado y conexiones ---------- */

function iniciar() {
  var respuestas = new Array(BORRADO.length);
  var cajas = [];

  function pintarCadena() {
    var n = ESTADO.replicas;
    document.getElementById("valor-replicas").textContent = n;
    Motor.pintarChips("chips-cadena", [
      { texto: "Deployments", valor: 1 },
      { texto: "ReplicaSets", valor: 1 },
      { texto: "Pods", valor: n }
    ]);
    cajas.forEach(function (c) { c.refrescar(); });
  }

  function pintarBorrado() {
    document.getElementById("cuerpo-borrado").innerHTML = BORRADO.map(function (f, i) {
      var elegida = respuestas[i];
      var bien = elegida === f.pods;
      var botones = CONTEOS_BORRADO.map(function (n) {
        return "<button data-fila=\"" + i + "\" data-pods=\"" + n + "\"" +
          (elegida === n ? " class=\"primario\"" : "") + ">" + n + "</button>";
      }).join("");
      var celda = elegida === undefined
        ? "<span class=\"pend\">sin responder</span>"
        : (bien ? "" : "<b>") + razonBorrado(i, elegida) + (bien ? "" : "</b>");
      return "<tr><td>" + f.momento + "</td>" +
        "<td><div class=\"opciones\" style=\"justify-content:center\">" + botones +
        "</div></td><td style=\"text-align:left\">" + celda + "</td></tr>";
    }).join("");
    document.getElementById("progreso-borrado").textContent =
      aciertosBorrado(respuestas) + " de " + BORRADO.length + " bien";
    Motor.pintarChips("chips-borrado", [
      { texto: "réplicas pedidas", valor: REPLICAS_ESCALADAS },
      { texto: "momentos", valor: BORRADO.length },
      { texto: "mínimo de la traza",
        valor: borradoCompleto(respuestas) ? minimoBorrado() : "?", cuenta: true }
    ]);
    document.querySelectorAll("#cuerpo-borrado button").forEach(function (b) {
      b.addEventListener("click", function () {
        respuestas[Number(b.dataset.fila)] = Number(b.dataset.pods);
        pintarBorrado();
      });
    });
  }

  cajas.push(Motor.opcionesNumericas("op-objetos", "ver-objetos", opcionesObjetos));
  cajas.push(Motor.opcionesNumericas("op-cpu", "ver-cpu", opcionesCpu));
  cajas.push(Motor.opcionesNumericas("op-memoria", "ver-memoria", opcionesMemoria));
  pintarCadena();
  pintarBorrado();

  document.getElementById("rango-replicas").addEventListener("input", function (e) {
    ESTADO.replicas = Number(e.target.value);
    pintarCadena();
  });

  Motor.opcionesNumericas("op-caben", "ver-caben", opcionesCaben);

  Motor.conectarOpciones("op-selector", "ver-selector", RAZONES_SELECTOR);
  Motor.conectarOpciones("op-rs-a-mano", "ver-rs-a-mano", RAZONES_RS_A_MANO);
  Motor.conectarOpciones("op-hash", "ver-hash", RAZONES_HASH);
  Motor.conectarOpciones("op-nombre-nuevo", "ver-nombre-nuevo", RAZONES_NOMBRE_NUEVO);
  Motor.conectarOpciones("op-escala-objeto", "ver-escala-objeto", RAZONES_ESCALA_OBJETO);
  Motor.conectarOpciones("op-cero", "ver-cero", RAZONES_CERO);

  document.getElementById("btn-reiniciar-borrado").addEventListener("click", function () {
    respuestas = new Array(BORRADO.length);
    pintarBorrado();
  });
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    POD: POD, NODO_MILICORES: NODO_MILICORES, HASH_RS: HASH_RS,
    REPLICAS_MANIFIESTO: REPLICAS_MANIFIESTO, REPLICAS_ESCALADAS: REPLICAS_ESCALADAS,
    ESTADO: ESTADO, CONTEOS_BORRADO: CONTEOS_BORRADO, BORRADO: BORRADO,
    objetos: objetos, cpuReservada: cpuReservada, cpuTecho: cpuTecho,
    memoriaReservada: memoriaReservada, memoriaTecho: memoriaTecho,
    replicasQueCaben: replicasQueCaben,
    aciertosBorrado: aciertosBorrado, borradoCompleto: borradoCompleto,
    minimoBorrado: minimoBorrado, razonBorrado: razonBorrado, unicas: unicas,
    opcionesObjetos: opcionesObjetos, opcionesCpu: opcionesCpu,
    opcionesMemoria: opcionesMemoria, opcionesCaben: opcionesCaben,
    RAZONES_SELECTOR: RAZONES_SELECTOR, RAZONES_RS_A_MANO: RAZONES_RS_A_MANO,
    RAZONES_HASH: RAZONES_HASH, RAZONES_NOMBRE_NUEVO: RAZONES_NOMBRE_NUEVO,
    RAZONES_ESCALA_OBJETO: RAZONES_ESCALA_OBJETO, RAZONES_CERO: RAZONES_CERO
  };
}
