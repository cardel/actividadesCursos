if (typeof Motor === "undefined") { var Motor = require("./motor.js"); }

/* Los siete componentes del tema repartidos entre el plano de control y el
   nodo, y el camino que recorre un kubectl apply hasta el contenedor
   corriendo: entra al API server, queda en etcd, el scheduler elige nodo y el
   kubelet de ese nodo levanta el contenedor.                                */

var MIEMBROS_ETCD = 3;

var LADOS = [
  { clave: "plano", rotulo: "plano de control" },
  { clave: "nodo", rotulo: "nodo" }
];

var COMPONENTES = [
  { nombre: "<code>kube-apiserver</code>", clave: "plano",
    razon: "Plano de control. Es el punto único de entrada: valida y persiste todo en " +
      "<code>etcd</code>, y es con él con quien habla <code>kubectl</code>." },
  { nombre: "<code>etcd</code>", clave: "plano",
    razon: "Plano de control. Almacenamiento clave y valor distribuido con Raft, y la única " +
      "base de datos del clúster." },
  { nombre: "<code>kube-scheduler</code>", clave: "plano",
    razon: "Plano de control. Decide en qué nodo se ejecuta cada Pod: filtra los nodos y " +
      "puntúa los que quedan." },
  { nombre: "<code>controller-manager</code>", clave: "plano",
    razon: "Plano de control. Ejecuta los controllers incorporados, los de Deployment, " +
      "ReplicaSet y Node entre otros, y hace la reconciliación continua." },
  { nombre: "<code>kubelet</code>", clave: "nodo",
    razon: "Del nodo. Es el agente local: recibe specs de Pod y las pasa al runtime." },
  { nombre: "<code>kube-proxy</code>", clave: "nodo",
    razon: "Del nodo. Mantiene las reglas de red de la máquina, con iptables o IPVS, para que " +
      "los Services funcionen." },
  { nombre: "Container runtime", clave: "nodo",
    razon: "Del nodo. containerd o CRI-O, que hablan con el kubelet por la interfaz CRI." }
];

var ACTORES = [
  { clave: "api", rotulo: "API server" },
  { clave: "etcd", rotulo: "etcd" },
  { clave: "scheduler", rotulo: "scheduler" },
  { clave: "kubelet", rotulo: "kubelet" }
];

var CAMINO = [
  { paso: "Recibe el manifiesto y lo valida contra el schema del recurso", clave: "api",
    razon: "El API server. Todo entra por él, y lo que no pasa la validación no llega a " +
      "guardarse." },
  { paso: "Queda guardado el objeto, con su nombre y su <code>uid</code>", clave: "etcd",
    razon: "<code>etcd</code>. Desde ese momento el objeto existe para el clúster, aunque " +
      "todavía no corra nada." },
  { paso: "Se elige el nodo donde va a correr el Pod", clave: "scheduler",
    razon: "El scheduler, con los <code>requests</code> del Pod, los taints del nodo y las " +
      "reglas de afinidad." },
  { paso: "Arranca el contenedor en el nodo elegido", clave: "kubelet",
    razon: "El kubelet de ese nodo, que recibe la spec y se la pasa al runtime por la interfaz " +
      "CRI." }
];

/* ---------- las cuentas ---------- */

function cuantosComponentes(clave) {
  return COMPONENTES.filter(function (c) { return c.clave === clave; }).length;
}

function componentesDelCamino() {
  var vistos = {};
  CAMINO.forEach(function (p) { vistos[p.clave] = true; });
  return Object.keys(vistos).length;
}

/* Mayoria estricta de los miembros: con tres, dos. */
function quorum(miembros) {
  return Math.floor(miembros / 2) + 1;
}

function aciertos(lista, respuestas) {
  return respuestas.filter(function (r, i) {
    return r !== undefined && r === lista[i].clave;
  }).length;
}

function completo(lista, respuestas) {
  return aciertos(lista, respuestas) === lista.length;
}

function razonFila(lista, indice, elegida) {
  var f = lista[indice];
  if (elegida === f.clave) { return f.razon; }
  return "Es de otro. " + f.razon;
}

/* ---------- opciones de los numeros ---------- */

function opcionesToca() {
  return [
    { valor: componentesDelCamino(), clave: "correcta",
      razon: "Eso es: el API server, <code>etcd</code>, el scheduler y el kubelet. Los otros " +
        "tres están en el clúster y no aparecen en este camino." },
    { valor: COMPONENTES.length, clave: "todos",
      razon: "Los siete viven en el clúster, y el camino de este <code>apply</code> nombra " +
        "cuatro. El <code>controller-manager</code>, por ejemplo, entra cuando el objeto es un " +
        "Deployment y hay réplicas que sostener." },
    { valor: 2, clave: "guardado",
      razon: "El API server y <code>etcd</code> dejan el objeto guardado, y con eso todavía no " +
        "hay contenedor corriendo." },
    { valor: componentesDelCamino() - 1, clave: "sin-kubelet",
      razon: "Falta el que levanta el contenedor: hasta que el kubelet del nodo elegido " +
        "recibe la spec, el Pod existe solo como objeto." }
  ];
}

function opcionesQuorum() {
  return [
    { valor: quorum(MIEMBROS_ETCD), clave: "correcta",
      razon: "Eso es: dos de tres. Raft pide mayoría estricta, así que el clúster aguanta la " +
        "caída de uno y no la de dos." },
    { valor: MIEMBROS_ETCD, clave: "todos",
      razon: "Tres sería unanimidad. Lo que pide Raft es mayoría, y de ahí que el plano de " +
        "control se replique en número impar." },
    { valor: 1, clave: "uno",
      razon: "Uno de tres no es mayoría. Si bastara, dos grupos aislados podrían escribir " +
        "cosas distintas y el estado del clúster quedaría partido." },
    { valor: MIEMBROS_ETCD + 1, clave: "cuatro",
      razon: "Los miembros son tres, y la mayoría se cuenta sobre los que hay." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_APISERVER = {
  correcta: "Eso es. Ningún componente escribe en <code>etcd</code> por su cuenta: todos " +
    "pasan por el API server, que valida y persiste. Por eso el estado del clúster tiene un " +
    "solo sitio donde cambiarse.",
  conexion: "Atiende muchas conexiones a la vez. Se replica para que la caída de una máquina " +
    "no deje el clúster sin entrada, que es otra razón.",
  kubectl: "<code>kubectl</code> es un cliente del API, y los demás componentes del clúster " +
    "son clientes igual que él.",
  directo: "Al contrario: el scheduler y los controllers leen y escriben por el API server, no " +
    "entre ellos."
};

var RAZONES_SCHEDULER = {
  correcta: "Eso es. El scheduler filtra los nodos que no sirven y puntúa los que quedan, con " +
    "lo que el Pod pidió en sus <code>requests</code>, los taints del nodo y las reglas de " +
    "afinidad.",
  uso: "Lo que mira es lo reservado, no lo usado. Un nodo con la CPU libre y sus " +
    "<code>requests</code> comprometidos no recibe el Pod.",
  turnos: "No hay turnos. El reparto sale de las condiciones de cada nodo, y por eso dos Pods " +
    "seguidos pueden caer en el mismo.",
  imagen: "La imagen descargada ahorra tiempo de arranque y no es lo que decide. Si lo fuera, " +
    "todos los Pods iguales caerían en el mismo nodo."
};

var RAZONES_PENDING = {
  correcta: "Eso es. <code>Pending</code> dice que el Pod existe como objeto y nadie le " +
    "asignó nodo: el scheduler no encontró uno con espacio para los <code>requests</code> " +
    "pedidos.",
  kubelet: "El kubelet no llega a enterarse. Mientras el Pod no tenga nodo asignado, ningún " +
    "kubelet recibe su spec.",
  api: "El manifiesto pasó la validación: si no, no habría objeto que listar.",
  controller: "El objeto ya está creado, y por eso aparece en <code>kubectl get pods</code>."
};

var RAZONES_ETCD_PERDIDO = {
  correcta: "Eso es. Los contenedores que ya corren siguen, porque el kubelet los mantiene, y " +
    "el clúster se perdió: sin <code>etcd</code> no hay estado deseado contra el que " +
    "reconciliar ni objetos que consultar. De ahí que su respaldo sea el respaldo del clúster.",
  nada: "El kubelet sabe lo que tiene ahora, no lo que se pidió. Nadie puede decir cuántas " +
    "réplicas debería haber ni qué Services existen.",
  reconstruye: "Lo que corre en los nodos es el estado real, y el estado deseado no se deduce " +
    "de él: dos réplicas corriendo no dicen si pidieron dos o cinco.",
  paran: "No los paran. El kubelet sigue sosteniendo los Pods que tiene, y eso es lo que deja " +
    "margen para reponer el plano de control."
};

var RAZONES_REPLICAS_PLANO = {
  correcta: "Eso es. Con el plano de control replicado, perder una de sus máquinas deja a las " +
    "demás atendiendo el API y manteniendo la reconciliación, que es lo que el clúster de un " +
    "nodo no puede ofrecer.",
  carga: "Los nodos de carga son otros. Replicar el plano no agrega sitio donde correr Pods.",
  rapido: "Las decisiones del scheduler no se reparten: una réplica es la activa y las demás " +
    "esperan.",
  etcd: "<code>etcd</code> sigue siendo la única base de datos. Lo que se replica es ella " +
    "misma, con todos sus miembros guardando lo mismo."
};

var RAZONES_PROXY = {
  correcta: "Eso es. <code>kube-proxy</code> mantiene las reglas de red del nodo para que la " +
    "dirección virtual del Service lleve a los Pods. Si los Pods responden por su propia " +
    "dirección, lo que falta es la traducción, y esa es su tarea.",
  kubelet: "El kubelet levanta los contenedores, y eso ya ocurrió: los Pods están en " +
    "<code>Running</code> y responden.",
  runtime: "La red del Pod está adjunta, porque el Pod contesta cuando se le llama directo. Lo " +
    "que no funciona es la dirección del Service.",
  api: "El API server no interviene en cada petición de tráfico. Las reglas se escriben una " +
    "vez en el nodo y el tráfico ya no lo consulta."
};

/* ---------- pintado y conexiones ---------- */

function tablaFija(cfg) {
  var respuestas = new Array(cfg.lista.length);

  function pintar() {
    document.getElementById(cfg.cuerpo).innerHTML = cfg.lista.map(function (f, i) {
      var elegida = respuestas[i];
      var bien = elegida === f.clave;
      var botones = cfg.etiquetas.map(function (e) {
        return "<button data-fila=\"" + i + "\" data-clave=\"" + e.clave + "\"" +
          (elegida === e.clave ? " class=\"primario\"" : "") + ">" + e.rotulo + "</button>";
      }).join("");
      var celda = elegida === undefined
        ? "<span class=\"pend\">sin responder</span>"
        : (bien ? "" : "<b>") + razonFila(cfg.lista, i, elegida) + (bien ? "" : "</b>");
      return "<tr><td>" + f[cfg.campo] + "</td>" +
        "<td><div class=\"opciones\" style=\"justify-content:center\">" + botones +
        "</div></td><td style=\"text-align:left\">" + celda + "</td></tr>";
    }).join("");
    document.getElementById(cfg.progreso).textContent =
      aciertos(cfg.lista, respuestas) + " de " + cfg.lista.length + " bien";
    Motor.pintarChips(cfg.chips, cfg.pintarChips(completo(cfg.lista, respuestas)));
    document.querySelectorAll("#" + cfg.cuerpo + " button").forEach(function (b) {
      b.addEventListener("click", function () {
        respuestas[Number(b.dataset.fila)] = b.dataset.clave;
        pintar();
      });
    });
  }

  pintar();
  document.getElementById(cfg.boton).addEventListener("click", function () {
    respuestas = new Array(cfg.lista.length);
    pintar();
  });
}

function iniciar() {
  tablaFija({
    lista: COMPONENTES, etiquetas: LADOS, campo: "nombre",
    cuerpo: "cuerpo-componentes", progreso: "progreso-componentes",
    chips: "chips-componentes", boton: "btn-reiniciar-componentes",
    pintarChips: function (listo) {
      return [
        { texto: "componentes", valor: COMPONENTES.length },
        { texto: "plano de control", valor: listo ? cuantosComponentes("plano") : "?",
          cuenta: true },
        { texto: "por nodo", valor: listo ? cuantosComponentes("nodo") : "?", cuenta: true }
      ];
    }
  });

  tablaFija({
    lista: CAMINO, etiquetas: ACTORES, campo: "paso",
    cuerpo: "cuerpo-camino", progreso: "progreso-camino",
    chips: "chips-camino", boton: "btn-reiniciar-camino",
    pintarChips: function (listo) {
      return [
        { texto: "pasos", valor: CAMINO.length },
        { texto: "componentes que nombra", valor: listo ? componentesDelCamino() : "?",
          cuenta: true },
        { texto: "los que no entran",
          valor: listo ? COMPONENTES.length - componentesDelCamino() : "?", cuenta: true }
      ];
    }
  });

  Motor.opcionesNumericas("op-toca", "ver-toca", opcionesToca);
  Motor.opcionesNumericas("op-quorum", "ver-quorum", opcionesQuorum);

  Motor.conectarOpciones("op-apiserver", "ver-apiserver", RAZONES_APISERVER);
  Motor.conectarOpciones("op-scheduler", "ver-scheduler", RAZONES_SCHEDULER);
  Motor.conectarOpciones("op-pending", "ver-pending", RAZONES_PENDING);
  Motor.conectarOpciones("op-etcd-perdido", "ver-etcd-perdido", RAZONES_ETCD_PERDIDO);
  Motor.conectarOpciones("op-replicas-plano", "ver-replicas-plano", RAZONES_REPLICAS_PLANO);
  Motor.conectarOpciones("op-proxy", "ver-proxy", RAZONES_PROXY);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    MIEMBROS_ETCD: MIEMBROS_ETCD, LADOS: LADOS, COMPONENTES: COMPONENTES,
    ACTORES: ACTORES, CAMINO: CAMINO,
    cuantosComponentes: cuantosComponentes, componentesDelCamino: componentesDelCamino,
    quorum: quorum, aciertos: aciertos, completo: completo, razonFila: razonFila,
    opcionesToca: opcionesToca, opcionesQuorum: opcionesQuorum,
    RAZONES_APISERVER: RAZONES_APISERVER, RAZONES_SCHEDULER: RAZONES_SCHEDULER,
    RAZONES_PENDING: RAZONES_PENDING, RAZONES_ETCD_PERDIDO: RAZONES_ETCD_PERDIDO,
    RAZONES_REPLICAS_PLANO: RAZONES_REPLICAS_PLANO, RAZONES_PROXY: RAZONES_PROXY
  };
}
