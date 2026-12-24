if (typeof Motor === "undefined") { var Motor = require("./motor.js"); }

/* Lo que deja minikube start --cpus=2 --memory=2g --driver=docker: un solo
   contenedor con la imagen kicbase, cinco puertos publicados y los cuatro
   componentes que informa minikube status. Las cifras son las de la sesion. */

var MINIKUBE = {
  cpus: 2,
  memoria: "2 GB",
  imagen: "gcr.io/k8s-minikube/kicbase:v0.0.46",
  contenedor: "minikube",
  contenedores: 1
};

var ROLES_PUERTO = [
  { clave: "kubectl", rotulo: "entra kubectl" },
  { clave: "nodeport", rotulo: "es un NodePort" },
  { clave: "andamio", rotulo: "andamio del nodo" }
];

/* El rango del que Kubernetes toma los NodePort si no se cambia. */
var RANGO_NODEPORT = { desde: 30000, hasta: 32767 };

var PUERTOS = [
  { publicado: 32768, interno: 22, clave: "andamio",
    razon: "Andamio. Es el SSH hacia el nodo, el que usa <code>minikube ssh</code> para " +
      "entrar al contenedor." },
  { publicado: 32769, interno: 2376, clave: "andamio",
    razon: "Andamio. Es el daemon de Docker del nodo, que el propio Minikube consulta." },
  { publicado: 32770, interno: 5000, clave: "andamio",
    razon: "Andamio. Es el registry local de imágenes del nodo." },
  { publicado: 32771, interno: 8443, clave: "kubectl",
    razon: "Por aquí entra <code>kubectl</code>: el 8443 del nodo es el API server, el punto " +
      "único de entrada al clúster." },
  { publicado: 32772, interno: 32443, clave: "andamio",
    razon: "Andamio. Es el proxy de la pausa automática de Minikube. El número cae entre " +
      RANGO_NODEPORT.desde + " y " + RANGO_NODEPORT.hasta + ", el rango por defecto de los " +
      "<code>NodePort</code>, pero es un solo puerto y no pertenece a ningún Service." }
];

/* ---------- las cuentas ---------- */

function cuantosConRol(clave) {
  return PUERTOS.filter(function (p) { return p.clave === clave; }).length;
}

function puertoDeRol(clave) {
  var hallado = null;
  PUERTOS.forEach(function (p) { if (p.clave === clave) { hallado = p; } });
  return hallado;
}

function aciertosPuertos(respuestas) {
  return respuestas.filter(function (r, i) {
    return r !== undefined && r === PUERTOS[i].clave;
  }).length;
}

function completo(respuestas) {
  return aciertosPuertos(respuestas) === PUERTOS.length;
}

function razonPuerto(indice, elegida) {
  var p = PUERTOS[indice];
  if (elegida === p.clave) { return p.razon; }
  return "Es de otro. " + p.razon;
}

/* ---------- opciones de los numeros ---------- */

function opcionesContenedores() {
  return [
    { valor: MINIKUBE.contenedores, clave: "correcta",
      razon: "Eso es: uno solo, con la imagen <code>kicbase</code>. El nodo maestro del " +
        "clúster es, él mismo, un contenedor sobre el motor que ya veníamos usando." },
    { valor: 2, clave: "dos",
      razon: "Dos serían el plano de control y el nodo trabajador por separado. Aquí el " +
        "clúster tiene un nodo y ese nodo carga con las dos cosas." },
    { valor: 4, clave: "plano",
      razon: "Cuatro son los componentes del plano de control: API server, scheduler, " +
        "controller manager y etcd. Los cuatro corren dentro del mismo contenedor, no uno " +
        "por contenedor." },
    { valor: PUERTOS.length, clave: "puertos",
      razon: "Cinco son los puertos publicados, y los cinco salen del mismo contenedor." }
  ];
}

function opcionesApi() {
  var api = puertoDeRol("kubectl");
  return [
    { valor: api.publicado, clave: "correcta",
      razon: "Eso es. El <code>" + api.publicado + "</code> del equipo se traduce al " +
        "<code>" + api.interno + "</code> del nodo, que es donde escucha el API server." },
    { valor: api.interno, clave: "interno",
      razon: "El <code>" + api.interno + "</code> es el puerto del nodo, el lado derecho de " +
        "la flecha. Desde el equipo se marca el publicado." },
    { valor: PUERTOS[4].publicado, clave: "pausa",
      razon: "Ese lleva al <code>" + PUERTOS[4].interno + "</code> del nodo, el proxy de la " +
        "pausa automática de Minikube." },
    { valor: PUERTOS[0].publicado, clave: "ssh",
      razon: "El SSH del nodo está detrás de ese. Sirve para entrar a la máquina, no para hablarle al " +
        "API server." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_DENTRO = {
  correcta: "Eso es. Dentro de ese contenedor corren el plano de control y el kubelet del " +
    "único nodo, así que el nodo maestro del clúster es un contenedor como los de las " +
    "sesiones anteriores.",
  vacio: "No está en blanco: el clúster ya responde a <code>kubectl</code> en cuanto " +
    "<code>minikube status</code> muestra el API server en <code>Running</code>.",
  cliente: "<code>kubectl</code> corre en el equipo y habla con el clúster por el puerto " +
    "publicado. Lo que vive dentro es lo que atiende esas órdenes.",
  etcd: "<code>etcd</code> está ahí dentro, con el resto del plano de control. Nada del " +
    "clúster quedó como proceso suelto del equipo."
};

var RAZONES_NODEPORT = {
  correcta: "Eso es. Docker publicó los cinco puertos al crear el nodo, antes de que existiera " +
    "ningún Service, y el 30575 no está entre ellos. En Linux se llega con la IP del " +
    "nodo y ese puerto; en macOS y Windows, por el túnel que abre " +
    "<code>minikube service</code>.",
  pausa: "El 32443 es un solo puerto, el del proxy de la pausa automática. Que caiga en el " +
    "rango de los <code>NodePort</code> no lo vuelve la entrada de los demás.",
  api: "Por el 8443 entran las órdenes de <code>kubectl</code>, no las peticiones de los " +
    "clientes de un Service.",
  nuevo: "Los puertos de un contenedor se publican al crearlo. Docker no agrega otro cuando " +
    "aparece un Service dentro del nodo."
};

var RAZONES_STATUS = {
  correcta: "Eso es. <code>Configured</code> dice que el archivo de configuración ya apunta a " +
    "este clúster y trae sus credenciales, así que <code>kubectl</code> habla con él sin más " +
    "banderas.",
  archivo: "El archivo no queda a medias. Si hubiera que decirle a qué clúster apunta, " +
    "<code>kubectl</code> respondería que no encuentra contexto.",
  demonio: "No hay un proceso de configuración. Los tres que corren son los que aparecen " +
    "arriba: el host, el kubelet y el API server.",
  nube: "No hay proveedor de nube en este montaje. El clúster es local y las credenciales son " +
    "las que generó Minikube."
};

var RAZONES_UNNODO = {
  correcta: "Eso es. Con un solo nodo no hay a dónde replanificar: apagar el nodo apaga el " +
    "clúster entero, igual que apagar el host se llevaba el compose. Lo que Kubernetes " +
    "aporta sobre esto se ve con varios nodos.",
  matar: "Eso sí se puede, y es el primer ejercicio del tema: se borra un Pod y el controlador " +
    "crea otro en el mismo nodo.",
  balanceo: "Eso sí se puede. Un Service reparte entre las réplicas que seleccione, y las " +
    "réplicas pueden estar las tres en el mismo nodo.",
  escalar: "Eso sí se puede, mientras los recursos del nodo alcancen para los " +
    "<code>requests</code> de cada réplica."
};

var RAZONES_RECURSOS = {
  correcta: "Eso es. Las dos cosas comparten los " + MINIKUBE.cpus + " núcleos y los " +
    MINIKUBE.memoria + " del contenedor, así que lo que gasta el plano de control no está " +
    "disponible para los Pods y el scheduler lo descuenta de lo que puede prometer.",
  pods: "El plano de control no corre fuera: está dentro del mismo contenedor, y de ahí salen " +
    "sus recursos.",
  mitad: "Minikube no reparte a la mitad. Lo que se reserva para cada Pod lo pide su " +
    "<code>requests</code>, y el resto queda disponible.",
  suma: "El contenedor tiene el límite que se le pidió al arrancar. Un Pod de dentro no " +
    "alcanza lo que haya fuera de ese límite."
};

var RAZONES_CIERRE = {
  correcta: "Eso es. <code>minikube stop</code> apaga el contenedor y lo que el clúster tenía " +
    "guardado sigue ahí, de modo que al volver a arrancar los Pods aplicados reaparecen.",
  delete: "<code>minikube delete</code> borra el clúster, y con él los objetos aplicados. Lo " +
    "que queda en el disco es el archivo del manifiesto.",
  docker: "Parar el contenedor por fuera deja el clúster apagado, pero Minikube no registra " +
    "ese cambio y su propia orden de arranque es la que repone el estado que espera.",
  ninguna: "No hace falta exportar nada: el estado del clúster vive en el nodo y sobrevive a " +
    "un apagado ordenado."
};

/* ---------- pintado y conexiones ---------- */

function iniciar() {
  var puertos = new Array(PUERTOS.length);

  function pintarPuertos() {
    document.getElementById("cuerpo-puertos").innerHTML = PUERTOS.map(function (p, i) {
      var elegida = puertos[i];
      var bien = elegida === p.clave;
      var botones = ROLES_PUERTO.map(function (r) {
        return "<button data-fila=\"" + i + "\" data-rol=\"" + r.clave + "\"" +
          (elegida === r.clave ? " class=\"primario\"" : "") + ">" + r.rotulo + "</button>";
      }).join("");
      var celda = elegida === undefined
        ? "<span class=\"pend\">sin responder</span>"
        : (bien ? "" : "<b>") + razonPuerto(i, elegida) + (bien ? "" : "</b>");
      return "<tr><td>" + p.publicado + " &rarr; " + p.interno + "</td>" +
        "<td><div class=\"opciones\" style=\"justify-content:center\">" + botones +
        "</div></td><td style=\"text-align:left\">" + celda + "</td></tr>";
    }).join("");
    document.getElementById("progreso-puertos").textContent =
      aciertosPuertos(puertos) + " de " + PUERTOS.length + " bien";
    Motor.pintarChips("chips-puertos", [
      { texto: "puertos publicados", valor: PUERTOS.length },
      { texto: "andamio del nodo",
        valor: completo(puertos) ? cuantosConRol("andamio") : "?", cuenta: true },
      { texto: "NodePort",
        valor: completo(puertos) ? cuantosConRol("nodeport") : "?", cuenta: true }
    ]);
    document.querySelectorAll("#cuerpo-puertos button").forEach(function (b) {
      b.addEventListener("click", function () {
        puertos[Number(b.dataset.fila)] = b.dataset.rol;
        pintarPuertos();
      });
    });
  }

  pintarPuertos();

  Motor.opcionesNumericas("op-contenedores", "ver-contenedores", opcionesContenedores);
  Motor.opcionesNumericas("op-api", "ver-api", opcionesApi);

  Motor.conectarOpciones("op-dentro", "ver-dentro", RAZONES_DENTRO);
  Motor.conectarOpciones("op-nodeport", "ver-nodeport", RAZONES_NODEPORT);
  Motor.conectarOpciones("op-status", "ver-status", RAZONES_STATUS);
  Motor.conectarOpciones("op-unnodo", "ver-unnodo", RAZONES_UNNODO);
  Motor.conectarOpciones("op-recursos", "ver-recursos", RAZONES_RECURSOS);
  Motor.conectarOpciones("op-cierre", "ver-cierre", RAZONES_CIERRE);

  document.getElementById("btn-reiniciar-puertos").addEventListener("click", function () {
    puertos = new Array(PUERTOS.length);
    pintarPuertos();
  });
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    MINIKUBE: MINIKUBE, ROLES_PUERTO: ROLES_PUERTO, PUERTOS: PUERTOS,
    cuantosConRol: cuantosConRol, puertoDeRol: puertoDeRol,
    aciertosPuertos: aciertosPuertos, completo: completo, razonPuerto: razonPuerto,
    opcionesContenedores: opcionesContenedores, opcionesApi: opcionesApi,
    RANGO_NODEPORT: RANGO_NODEPORT, RAZONES_NODEPORT: RAZONES_NODEPORT,
    RAZONES_DENTRO: RAZONES_DENTRO, RAZONES_STATUS: RAZONES_STATUS,
    RAZONES_UNNODO: RAZONES_UNNODO, RAZONES_RECURSOS: RAZONES_RECURSOS,
    RAZONES_CIERRE: RAZONES_CIERRE
  };
}
