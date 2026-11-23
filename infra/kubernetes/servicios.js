if (typeof Motor === "undefined") { var Motor = require("./motor.js"); }

/* Labels, selectors y Service. Los cuatro Pods son los de
   07-namespaces-labels: uno en el namespace dev y tres en prod, con los
   labels app, env y tier. Los terminos del selector son los tres comandos de
   la sesion, y la salida de kubectl get services es la del deck.           */

var PODS = [
  { rotulo: "dev · réplica 1", namespace: "dev",
    labels: { app: "web", env: "dev", tier: "frontend" } },
  { rotulo: "prod · réplica 1", namespace: "prod",
    labels: { app: "web", env: "prod", tier: "frontend" } },
  { rotulo: "prod · réplica 2", namespace: "prod",
    labels: { app: "web", env: "prod", tier: "frontend" } },
  { rotulo: "prod · réplica 3", namespace: "prod",
    labels: { app: "web", env: "prod", tier: "frontend" } }
];

var TERMINOS = [
  { id: "env-prod", texto: "env=prod", encendido: true,
    prueba: function (p) { return p.labels.env === "prod"; } },
  { id: "tier-in", texto: "tier in (frontend,backend)", encendido: false,
    prueba: function (p) {
      return p.labels.tier === "frontend" || p.labels.tier === "backend";
    } },
  { id: "env-no-dev", texto: "env!=dev", encendido: false,
    prueba: function (p) { return p.labels.env !== "dev"; } },
  { id: "team", texto: "team=plataforma", encendido: false,
    prueba: function (p) { return p.labels.team === "plataforma"; } }
];

/* La salida de kubectl get services de la sesion. */
var SERVICIOS = [
  { nombre: "app-service", tipo: "ClusterIP", externa: "<none>", puertos: "3000/TCP" },
  { nombre: "hello-node", tipo: "LoadBalancer", externa: "<pending>",
    puertos: "8080:30877/TCP", nodePort: 30877 },
  { nombre: "kubernetes", tipo: "ClusterIP", externa: "<none>", puertos: "443/TCP" },
  { nombre: "mysql-service", tipo: "ClusterIP", externa: "<none>", puertos: "3306/TCP" },
  { nombre: "nginx-service", tipo: "NodePort", externa: "<none>", puertos: "80:30575/TCP",
    nodePort: 30575 }
];

var ORDENES = [
  { clave: "forward", rotulo: "kubectl port-forward" },
  { clave: "service", rotulo: "minikube service" },
  { clave: "tunnel", rotulo: "minikube tunnel" }
];

var LLEGAR = [
  { tipo: "<code>ClusterIP</code>", clave: "forward",
    razon: "<code>kubectl port-forward svc/app-service 3000:3000</code>. La dirección virtual " +
      "solo existe dentro del clúster, y el reenvío de puertos abre un camino desde el equipo." },
  { tipo: "<code>NodePort</code>", clave: "service",
    razon: "<code>minikube service nginx-service</code> imprime la dirección del nodo con el " +
      "puerto asignado y abre el navegador." },
  { tipo: "<code>LoadBalancer</code>", clave: "tunnel",
    razon: "<code>minikube tunnel</code>, en otra terminal y con permisos de administrador, " +
      "crea la ruta y llena la columna <code>EXTERNAL-IP</code>." }
];

/* ---------- las cuentas ---------- */

function terminosEncendidos() {
  return TERMINOS.filter(function (t) { return t.encendido; });
}

/* La coma entre terminos es un y logico: el Pod tiene que cumplir todos. */
function cumple(pod) {
  return terminosEncendidos().every(function (t) { return t.prueba(pod); });
}

function seleccionados() {
  return PODS.filter(cumple).length;
}

function ordenSelector() {
  var activos = terminosEncendidos();
  if (activos.length === 0) { return "kubectl get pods -A"; }
  var expr = activos.map(function (t) { return t.texto; }).join(",");
  return activos.length === 1
    ? "kubectl get pods -A -l " + expr
    : "kubectl get pods -A -l '" + expr + "'";
}

function enNamespace(ns) {
  return PODS.filter(function (p) { return p.namespace === ns; }).length;
}

function conExterna() {
  return SERVICIOS.filter(function (s) {
    return s.externa !== "<none>" && s.externa !== "<pending>";
  }).length;
}

function cuantosTipo(tipo) {
  return SERVICIOS.filter(function (s) { return s.tipo === tipo; }).length;
}

function servicio(nombre) {
  var hallado = null;
  SERVICIOS.forEach(function (s) { if (s.nombre === nombre) { hallado = s; } });
  return hallado;
}

function aciertosLlegar(respuestas) {
  return respuestas.filter(function (r, i) {
    return r !== undefined && r === LLEGAR[i].clave;
  }).length;
}

function llegarCompleto(respuestas) {
  return aciertosLlegar(respuestas) === LLEGAR.length;
}

function razonLlegar(indice, elegida) {
  var f = LLEGAR[indice];
  if (elegida === f.clave) { return f.razon; }
  return "Es otra orden. " + f.razon;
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

function opcionesSelector() {
  var real = seleccionados();
  var nombres = PODS.filter(cumple).map(function (p) { return p.rotulo; });
  var detalle = real === 0
    ? " Ningún Pod cumple todos los términos encendidos."
    : " Los devuelve: " + nombres.join(", ") + ".";
  return unicas([
    { valor: real, clave: "correcta", razon: "Eso es." + detalle },
    { valor: PODS.length, clave: "todos",
      razon: "Cuatro son todos los Pods de los dos namespaces, uno en <code>dev</code> y tres " +
        "en <code>prod</code>. Un término los filtra solo si alguno no lo cumple." },
    { valor: enNamespace("prod"), clave: "prod",
      razon: "Tres son los de <code>prod</code>, y son los que quedan cuando el selector " +
        "excluye el entorno de desarrollo." },
    { valor: enNamespace("dev"), clave: "dev",
      razon: "Uno es el de <code>dev</code>: el único con <code>env: dev</code>." },
    { valor: 0, clave: "ninguno",
      razon: "Ninguno sale cuando algún término no lo cumple nadie, como " +
        "<code>team=plataforma</code>, que no está puesto en estos Pods." }
  ]);
}

function opcionesDireccionesCliente() {
  return [
    { valor: 1, clave: "correcta",
      razon: "Eso es: una, la del Service. Recibe una dirección virtual y un nombre DNS, y " +
        "reparte el tráfico entre los Pods que seleccione." },
    { valor: 3, clave: "pods",
      razon: "Las direcciones de los Pods son esas, y son justo las que cambian cada vez que " +
        "un Pod se recrea." },
    { valor: 4, clave: "todas",
      razon: "La suma junta las tres de los Pods y la del Service. Al cliente le basta la " +
        "última." },
    { valor: 0, clave: "ninguna",
      razon: "El nombre DNS que usa el cliente resuelve a una dirección, la virtual del " +
        "Service, así que hay una y es estable." }
  ];
}

function opcionesExternal() {
  return [
    { valor: conExterna(), clave: "correcta",
      razon: "Eso es: ninguno. Tres traen <code>&lt;none&gt;</code> porque no la piden, y el " +
        "<code>LoadBalancer</code> se queda en <code>&lt;pending&gt;</code> para siempre: en " +
        "un clúster local no hay proveedor que responda." },
    { valor: 1, clave: "pendiente",
      razon: "Uno la pidió, y <code>&lt;pending&gt;</code> significa que no la " +
        "tiene. La columna no cambia nunca en un clúster local." },
    { valor: cuantosTipo("ClusterIP"), clave: "clusterip",
      razon: "Los <code>ClusterIP</code> son tres, y la dirección que muestran es la interna: " +
        "su columna externa dice <code>&lt;none&gt;</code>." },
    { valor: SERVICIOS.length, clave: "todos",
      razon: "Los cinco tienen <code>CLUSTER-IP</code>, que es otra columna. La externa la " +
        "pidió uno y no la consiguió." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_SELECTOR_AND = {
  correcta: "Eso es. La coma encadena condiciones y el Pod tiene que cumplirlas todas, así " +
    "que agregar un término nunca aumenta el resultado. Por eso " +
    "<code>tier in (frontend,backend),env!=dev</code> deja fuera al de desarrollo.",
  o: "El <code>in</code> sí admite varios valores de la misma clave, y la coma entre términos " +
    "es lo contrario: los exige los dos.",
  orden: "El orden no se escribe ahí. El resultado es el mismo con los términos en cualquier " +
    "posición.",
  separa: "El comando imprime un solo listado. Lo que hay es una condición compuesta, no dos " +
    "consultas."
};

var RAZONES_EFIMERO = {
  correcta: "Eso es. Los Pods son efímeros y su dirección cambia con cada recreación, así que " +
    "un cliente que la guarde deja de encontrar a nadie en cuanto el Pod se reemplaza. El " +
    "Service existe para dar un destino que no cambie.",
  nodo: "La dirección del Pod se alcanza desde todo el clúster: por eso dos Pods de nodos " +
    "distintos se hablan.",
  comparte: "Cada Pod tiene su propia dirección, y la comparte entre sus contenedores, no con " +
    "los demás Pods.",
  puerto: "El puerto del nodo hace falta para llegar desde fuera. Dentro del clúster la " +
    "dirección del Pod y su puerto alcanzan."
};

var RAZONES_IP_CAMBIA = {
  correcta: "Eso es. El Service tiene su propia dirección virtual y su nombre, y ninguno de " +
    "los dos depende de qué Pods haya detrás: el reparto se recalcula y el cliente no se " +
    "entera.",
  reintento: "La conexión que estaba abierta contra el Pod que se fue sí se corta, y para las " +
    "siguientes el cliente no necesita reiniciarse ni resolver otra vez.",
  service: "El Service no cambia de dirección cuando cambian sus Pods: la conserva mientras " +
    "exista.",
  editar: "El Service no lista direcciones: selecciona por labels, y el Pod nuevo trae los " +
    "mismos labels de la plantilla."
};

var RAZONES_PENDING_LB = {
  correcta: "Eso es. Un Service <code>LoadBalancer</code> recibe de todos modos un puerto del " +
    "rango de <code>NodePort</code>, y el <code>30877</code> de la segunda línea es ese " +
    "puerto: por ahí se alcanza mientras la columna externa siga pendiente.",
  interna: "La dirección virtual del clúster no se alcanza desde el equipo.",
  puerto: "El <code>8080</code> es el puerto del Service, el lado de dentro. Desde el equipo " +
    "se marca el del nodo.",
  nunca: "En un clúster local no hay proveedor que entregue nada, y el servicio se alcanza " +
    "igual. Para llenar la columna está <code>minikube tunnel</code>."
};

var RAZONES_NODEPORT_ASIGNADO = {
  correcta: "Eso es. Son dos Services distintos: el del manifiesto fija el " +
    "<code>nodePort</code> y este no lo declaró, así que el clúster le asignó uno del rango. " +
    "Lo mismo pasó con el <code>30877</code> del <code>LoadBalancer</code>.",
  ocupado: "El clúster no corre un puerto pedido. Si el número declarado está ocupado, el " +
    "Service no se crea.",
  ignora: "Un <code>nodePort</code> declarado se respeta: por eso el manifiesto del tema puede " +
    "fijarlo y contar con él.",
  interno: "El puerto de dentro es el <code>80</code>, el que aparece a la izquierda de los " +
    "dos puntos."
};

var RAZONES_SITUACION_TIPOS = {
  correcta: "Eso es. La base solo necesita que el backend la encuentre, y para eso alcanza la " +
    "dirección virtual con su nombre DNS. El backend sí tiene que abrirse al equipo, y el " +
    "<code>NodePort</code> da una dirección que se escribe en el navegador con " +
    "<code>minikube service</code>.",
  lb: "En un clúster local la columna externa de un <code>LoadBalancer</code> se queda " +
    "pendiente, y además abrir la base de datos al exterior no hace falta para nada.",
  nodeport: "Abrir un puerto en el nodo para la base es exponer lo que solo habla por dentro, " +
    "y eso no lo pide nadie.",
  clusterip: "La <code>CLUSTER-IP</code> no se alcanza desde el equipo: es una dirección " +
    "virtual que solo existe dentro del clúster."
};

/* ---------- pintado y conexiones ---------- */

function iniciar() {
  var respuestas = new Array(LLEGAR.length);
  var caja = null;

  function pintarPods() {
    document.getElementById("cuerpo-pods").innerHTML = PODS.map(function (p) {
      var bien = cumple(p);
      return "<tr><td>" + p.rotulo + "</td><td>" + p.labels.app + "</td><td>" +
        p.labels.env + "</td><td>" + p.labels.tier + "</td><td>" +
        (bien ? "sí" : "no") + "</td></tr>";
    }).join("");
  }

  function pintarTerminos() {
    document.getElementById("terminos").innerHTML = TERMINOS.map(function (t) {
      return "<button data-termino=\"" + t.id + "\"" +
        (t.encendido ? " class=\"primario\"" : "") + ">" + t.texto + "</button>";
    }).join("");
    document.querySelectorAll("#terminos button").forEach(function (b) {
      b.addEventListener("click", function () {
        TERMINOS.forEach(function (t) {
          if (t.id === b.dataset.termino) { t.encendido = !t.encendido; }
        });
        pintarSelector();
      });
    });
  }

  function pintarSelector() {
    document.getElementById("orden-selector").textContent = ordenSelector();
    pintarPods();
    pintarTerminos();
    Motor.pintarChips("chips-selector", [
      { texto: "Pods en el clúster", valor: PODS.length },
      { texto: "términos encendidos", valor: terminosEncendidos().length },
      { texto: "los devuelve", valor: seleccionados(), cuenta: true }
    ]);
    if (caja) { caja.refrescar(); }
  }

  function pintarLlegar() {
    document.getElementById("cuerpo-llegar").innerHTML = LLEGAR.map(function (f, i) {
      var elegida = respuestas[i];
      var bien = elegida === f.clave;
      var botones = ORDENES.map(function (o) {
        return "<button data-fila=\"" + i + "\" data-clave=\"" + o.clave + "\"" +
          (elegida === o.clave ? " class=\"primario\"" : "") + ">" + o.rotulo + "</button>";
      }).join("");
      var celda = elegida === undefined
        ? "<span class=\"pend\">sin responder</span>"
        : (bien ? "" : "<b>") + razonLlegar(i, elegida) + (bien ? "" : "</b>");
      return "<tr><td>" + f.tipo + "</td>" +
        "<td><div class=\"opciones\" style=\"justify-content:center\">" + botones +
        "</div></td><td style=\"text-align:left\">" + celda + "</td></tr>";
    }).join("");
    document.getElementById("progreso-llegar").textContent =
      aciertosLlegar(respuestas) + " de " + LLEGAR.length + " bien";
    Motor.pintarChips("chips-llegar", [
      { texto: "tipos", valor: LLEGAR.length },
      { texto: "puerto del NodePort del ejemplo",
        valor: llegarCompleto(respuestas) ? servicio("nginx-service").nodePort : "?",
        cuenta: true },
      { texto: "el del LoadBalancer",
        valor: llegarCompleto(respuestas) ? servicio("hello-node").nodePort : "?",
        cuenta: true }
    ]);
    document.querySelectorAll("#cuerpo-llegar button").forEach(function (b) {
      b.addEventListener("click", function () {
        respuestas[Number(b.dataset.fila)] = b.dataset.clave;
        pintarLlegar();
      });
    });
  }

  caja = Motor.opcionesNumericas("op-selector", "ver-selector", opcionesSelector);
  pintarSelector();
  pintarLlegar();

  Motor.opcionesNumericas("op-direcciones-cliente", "ver-direcciones-cliente",
    opcionesDireccionesCliente);
  Motor.opcionesNumericas("op-external", "ver-external", opcionesExternal);

  Motor.conectarOpciones("op-selector-and", "ver-selector-and", RAZONES_SELECTOR_AND);
  Motor.conectarOpciones("op-efimero", "ver-efimero", RAZONES_EFIMERO);
  Motor.conectarOpciones("op-ip-cambia", "ver-ip-cambia", RAZONES_IP_CAMBIA);
  Motor.conectarOpciones("op-pending-lb", "ver-pending-lb", RAZONES_PENDING_LB);
  Motor.conectarOpciones("op-nodeport-asignado", "ver-nodeport-asignado",
    RAZONES_NODEPORT_ASIGNADO);
  Motor.conectarOpciones("op-situacion-tipos", "ver-situacion-tipos", RAZONES_SITUACION_TIPOS);

  document.getElementById("btn-reiniciar-llegar").addEventListener("click", function () {
    respuestas = new Array(LLEGAR.length);
    pintarLlegar();
  });
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    PODS: PODS, TERMINOS: TERMINOS, SERVICIOS: SERVICIOS,
    ORDENES: ORDENES, LLEGAR: LLEGAR,
    terminosEncendidos: terminosEncendidos, cumple: cumple, seleccionados: seleccionados,
    ordenSelector: ordenSelector, enNamespace: enNamespace,
    conExterna: conExterna, cuantosTipo: cuantosTipo, servicio: servicio,
    aciertosLlegar: aciertosLlegar, llegarCompleto: llegarCompleto,
    razonLlegar: razonLlegar, unicas: unicas,
    opcionesSelector: opcionesSelector,
    opcionesDireccionesCliente: opcionesDireccionesCliente,
    opcionesExternal: opcionesExternal,
    RAZONES_SELECTOR_AND: RAZONES_SELECTOR_AND, RAZONES_EFIMERO: RAZONES_EFIMERO,
    RAZONES_IP_CAMBIA: RAZONES_IP_CAMBIA, RAZONES_PENDING_LB: RAZONES_PENDING_LB,
    RAZONES_NODEPORT_ASIGNADO: RAZONES_NODEPORT_ASIGNADO,
    RAZONES_SITUACION_TIPOS: RAZONES_SITUACION_TIPOS
  };
}
