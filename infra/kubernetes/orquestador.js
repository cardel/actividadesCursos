if (typeof Motor === "undefined") { var Motor = require("./motor.js"); }

/* Las tres pruebas de la sesion sobre el backend de tres replicas: matar una
   replica, apagar el host y repetir el fallo en un cluster. La traza, las
   cifras de docker service ps y el reparto de capacidades entre lo que Swarm
   ya resolvia y lo que pide un orquestador de cluster.                      */

var REPLICAS = 3;
var NODOS = 3;

/* Las filas que devolvio docker service ps despues de apagar node-b. */
var FILAS_SERVICE = [
  { tarea: "demo_backend.1", nodo: "node-a", actual: "Running" },
  { tarea: "demo_backend.2", nodo: "node-b", actual: "Shutdown" },
  { tarea: "demo_backend.2", nodo: "node-c", actual: "Running" },
  { tarea: "demo_backend.3", nodo: "node-a", actual: "Running" }
];

var QUIENES = [
  { clave: "nada", rotulo: "no hay nada que reparar" },
  { clave: "compose", rotulo: "compose, en el mismo host" },
  { clave: "nadie", rotulo: "nadie puede" },
  { clave: "manager", rotulo: "el manager, desde fuera" }
];

var MOMENTOS = [
  { momento: "Las tres réplicas arriba", clave: "nada",
    razon: "No hay nada que reparar: el estado real ya es el que se pidió." },
  { momento: "<code>docker kill demo-backend-2</code>", clave: "compose",
    razon: "Compose detecta la caída y reinicia el contenedor en la misma máquina. Funciona, " +
      "siempre que la máquina siga viva." },
  { momento: "Cinco segundos más tarde", clave: "nada",
    razon: "No hay nada que reparar: la réplica ya volvió y las tres aparecen en " +
      "<code>Up</code>." },
  { momento: "Se apaga el host", clave: "nadie",
    razon: "Nadie puede. Compose vive dentro del mismo host que gestiona; si el host se va, se " +
      "va con él." },
  { momento: "En el clúster, cae el nodo de la segunda réplica", clave: "manager",
    razon: "El manager replanifica la tarea en otro nodo, y lo hace desde un plano de control " +
      "que no comparte destino con la carga." }
];

var LADOS = [
  { clave: "swarm", rotulo: "Swarm ya" },
  { clave: "falta", rotulo: "pide un orquestador de clúster" }
];

var CAPACIDADES = [
  { capacidad: "Levantar las tres réplicas con una sola orden", clave: "swarm",
    razon: "Swarm ya. El archivo describe el servicio y el despliegue lo aplica completo." },
  { capacidad: "Replanificar una réplica en otro nodo cuando el suyo cae", clave: "swarm",
    razon: "Swarm ya. Es justo lo que mostró la traza: resuelve el fallo de máquina, no solo " +
      "el de proceso." },
  { capacidad: "Repartir el tráfico de un nombre entre las réplicas del servicio",
    clave: "swarm",
    razon: "Swarm ya. El puerto es del servicio y responde en todos los nodos del clúster." },
  { capacidad: "Agregar o quitar réplicas según la carga medida", clave: "falta",
    razon: "Pide un orquestador de clúster. El escalado automático mira CPU, latencia o una " +
      "métrica de negocio, y además puede agregar nodos de cómputo." },
  { capacidad: "Distinguir si una réplica está viva de si está lista para recibir tráfico",
    clave: "falta",
    razon: "Pide un orquestador de clúster. Es la distinción que le faltaba al caso de la " +
      "réplica que contesta errores con el proceso vivo." },
  { capacidad: "Cortar el tráfico a una réplica enferma sin reiniciarla", clave: "falta",
    razon: "Pide un orquestador de clúster. Sacarla del reparto y dejarla en pie para mirarla " +
      "es otra cosa que matarla." },
  { capacidad: "Reservar disco que sobreviva al borrado del contenedor y se mueva con la " +
      "réplica", clave: "falta",
    razon: "Pide un orquestador de clúster. Un volumen del host se queda en el host, y la " +
      "réplica replanificada aparece en otro." },
  { capacidad: "Aislar tráfico, permisos y cuotas por equipo dentro del mismo clúster",
    clave: "falta",
    razon: "Pide un orquestador de clúster. Con un solo espacio compartido, dos equipos se " +
      "pisan los nombres y los recursos." }
];

/* ---------- las cuentas ---------- */

function atendiendoConHostApagado() { return 0; }

function tareasQueAtienden() {
  return FILAS_SERVICE.filter(function (f) { return f.actual === "Running"; }).length;
}

function cuantosMomentos(clave) {
  return MOMENTOS.filter(function (m) { return m.clave === clave; }).length;
}

function cuantasCapacidades(clave) {
  return CAPACIDADES.filter(function (c) { return c.clave === clave; }).length;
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
  return "Es de otro lado. " + f.razon;
}

/* ---------- opciones de los numeros ---------- */

function opcionesApagado() {
  return [
    { valor: atendiendoConHostApagado(), clave: "correcta",
      razon: "Eso es: ninguna. Las tres vivían en la misma máquina, así que se fueron juntas " +
        "y no quedó nadie que las repusiera." },
    { valor: REPLICAS, clave: "pedidas",
      razon: "Tres es lo que pide el archivo. Pedirlas no las levanta cuando la máquina está " +
        "apagada." },
    { valor: REPLICAS - 1, clave: "una-menos",
      razon: "Dos quedarían si hubiera caído una sola réplica, que es el caso del " +
        "<code>docker kill</code>. Aquí se fue el host completo." },
    { valor: 1, clave: "balanceador",
      razon: "Ni el balanceador queda: también es un contenedor del proyecto y vivía en ese " +
        "mismo host." }
  ];
}

function opcionesTareas() {
  return [
    { valor: tareasQueAtienden(), clave: "correcta",
      razon: "Eso es: tres en <code>Running</code>. El servicio volvió a " +
        tareasQueAtienden() + "/" + REPLICAS + " sin que nadie lo pidiera." },
    { valor: FILAS_SERVICE.length, clave: "todas",
      razon: "Cuatro son las filas. La de <code>Shutdown</code> es la tarea que se fue con " +
        "node-b, y queda ahí como historial." },
    { valor: REPLICAS - 1, clave: "sin-replanificar",
      razon: "Dos quedarían si nadie replanificara. La fila de node-c es la réplica que el " +
        "líder puso a correr en otra parte." },
    { valor: REPLICAS * 2, clave: "doble",
      razon: "Las filas no son dos por réplica: solo <code>demo_backend.2</code> aparece dos " +
        "veces, porque es la única que se movió." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_COMPARTEN = {
  correcta: "Eso es. Las tres son procesos de la misma máquina: comparten kernel, los recursos " +
    "que haya y el disco del host. De ahí que apagar esa máquina se las lleve a las tres.",
  puerto: "El puerto repetido es una consecuencia, no lo que comparten: cada réplica escucha " +
    "el mismo puerto dentro de su propia red, y el host no se lo reserva a ninguna.",
  imagen: "Un contenedor no trae kernel: usa el del host, y eso es parte de lo que comparten. " +
    "La imagen también, pero no es lo que decide qué pasa cuando el host se cae.",
  red: "La red del proyecto la comparten, y además el kernel, el disco y los recursos de la " +
    "máquina."
};

var RAZONES_REPLANIFICA = {
  correcta: "Eso es. La réplica sigue siendo la segunda del servicio; lo que cambió es la " +
    "tarea que la encarna. La vieja queda con <code>Shutdown</code> y la nueva corre en " +
    "node-c, así que la cuenta de tareas que atienden vuelve a tres.",
  dos: "El servicio sigue pidiendo tres. Si el líder creara una de más, la columna " +
    "<code>DESIRED</code> de la vieja no diría <code>Running</code>.",
  vuelve: "La tarea de node-b no espera nada: está apagada y ahí se queda. Cuando node-b " +
    "encienda, el líder no la revive.",
  nombre: "La numeración es del servicio, no del nodo. La primera y la tercera tarea viven " +
    "las dos en node-a y llevan números distintos."
};

var RAZONES_POWEROFF = {
  correcta: "Eso es. El cliente de Compose intenta conectarse al motor de ese host y no hay " +
    "nadie del otro lado. Compose resuelve el fallo de un proceso, no el fallo de una máquina.",
  dns: "El nombre no es el problema: la máquina está apagada, y resolverlo no cambiaría la " +
    "respuesta.",
  archivo: "El archivo del proyecto no hace falta para este error. Compose se cae antes, al " +
    "intentar hablar con el motor.",
  permiso: "El permiso sobre el socket no cambió. Lo que desapareció es el motor al que ese " +
    "socket llevaba."
};

var RAZONES_LINEA = {
  correcta: "Eso es. En el <code>kill</code> el que repara vive dentro de la máquina que " +
    "falló; cuando cae un nodo del clúster, vive fuera. Un orquestador mantiene el estado " +
    "deseado desde un plano de control que no comparte destino con la carga.",
  rapidez: "El tiempo no es lo que separa los dos casos. Compose reaccionó en segundos, y de " +
    "nada sirvió cuando lo que se apagó fue el host.",
  replicas: "Las réplicas pedidas son tres en los dos montajes. Lo que cambia es quién se " +
    "ocupa de que se cumplan.",
  datos: "Ninguna de las dos vuelve con datos: el contenedor se recrea en los dos casos. Lo " +
    "que persiste depende de los volúmenes, y eso es otro asunto."
};

var RAZONES_ENFERMA = {
  correcta: "Eso es. La tarea está en <code>Running</code> y eso es todo lo que se mira, así " +
    "que un tercio de las peticiones se va a una réplica que contesta errores. Distinguir viva " +
    "de lista es lo que falta.",
  reinicia: "Las respuestas de la aplicación no se miran. Para Swarm la tarea está corriendo, " +
    "que es la única condición que comprueba.",
  corta: "Cortar el tráfico a una réplica enferma sin reiniciarla es justo lo que no hay. Si " +
    "nadie sabe que está enferma, nadie la saca del reparto.",
  replanifica: "Replanificar pasa cuando la tarea muere o cae su nodo. Esta sigue viva, así " +
    "que no hay nada que disparar."
};

var RAZONES_DECISION = {
  correcta: "Eso es. Mientras el que repara comparta máquina con la carga, apagar esa máquina " +
    "se lleva las dos cosas. Varios nodos y un plano de control aparte es lo que cambia el " +
    "resultado.",
  seis: "Seis réplicas en la misma máquina caen igual que tres cuando esa máquina se apaga. " +
    "Lo que falta no es cantidad.",
  restart: "<code>restart: always</code> necesita un motor encendido que lo cumpla, y ese " +
    "motor es el que se apaga con el host.",
  copia: "Eso es lo que hace un orquestador, y hacerlo a mano pide que alguien esté mirando a " +
    "la hora en que el host se cae."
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
    if (cfg.nota) {
      document.getElementById(cfg.nota).hidden = !completo(cfg.lista, respuestas);
    }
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
    lista: MOMENTOS, etiquetas: QUIENES, campo: "momento",
    cuerpo: "cuerpo-momentos", progreso: "progreso-momentos",
    chips: "chips-momentos", boton: "btn-reiniciar-momentos", nota: "nota-momentos",
    pintarChips: function (listo) {
      return [
        { texto: "momentos", valor: MOMENTOS.length },
        { texto: "repara alguien de dentro",
          valor: listo ? cuantosMomentos("compose") : "?", cuenta: true },
        { texto: "repara alguien de fuera",
          valor: listo ? cuantosMomentos("manager") : "?", cuenta: true }
      ];
    }
  });

  tablaFija({
    lista: CAPACIDADES, etiquetas: LADOS, campo: "capacidad",
    cuerpo: "cuerpo-capacidades", progreso: "progreso-capacidades",
    chips: "chips-capacidades", boton: "btn-reiniciar-capacidades",
    pintarChips: function (listo) {
      return [
        { texto: "capacidades", valor: CAPACIDADES.length },
        { texto: "ya en Swarm", valor: listo ? cuantasCapacidades("swarm") : "?",
          cuenta: true },
        { texto: "piden clúster", valor: listo ? cuantasCapacidades("falta") : "?",
          cuenta: true }
      ];
    }
  });

  Motor.opcionesNumericas("op-apagado", "ver-apagado", opcionesApagado);
  Motor.opcionesNumericas("op-tareas", "ver-tareas", opcionesTareas);

  Motor.conectarOpciones("op-comparten", "ver-comparten", RAZONES_COMPARTEN);
  Motor.conectarOpciones("op-replanifica", "ver-replanifica", RAZONES_REPLANIFICA);
  Motor.conectarOpciones("op-poweroff", "ver-poweroff", RAZONES_POWEROFF);
  Motor.conectarOpciones("op-linea", "ver-linea", RAZONES_LINEA);
  Motor.conectarOpciones("op-enferma", "ver-enferma", RAZONES_ENFERMA);
  Motor.conectarOpciones("op-decision", "ver-decision", RAZONES_DECISION);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    REPLICAS: REPLICAS, NODOS: NODOS, FILAS_SERVICE: FILAS_SERVICE,
    QUIENES: QUIENES, MOMENTOS: MOMENTOS, LADOS: LADOS, CAPACIDADES: CAPACIDADES,
    atendiendoConHostApagado: atendiendoConHostApagado,
    tareasQueAtienden: tareasQueAtienden,
    cuantosMomentos: cuantosMomentos, cuantasCapacidades: cuantasCapacidades,
    aciertos: aciertos, completo: completo, razonFila: razonFila,
    opcionesApagado: opcionesApagado, opcionesTareas: opcionesTareas,
    RAZONES_COMPARTEN: RAZONES_COMPARTEN, RAZONES_REPLANIFICA: RAZONES_REPLANIFICA,
    RAZONES_POWEROFF: RAZONES_POWEROFF, RAZONES_LINEA: RAZONES_LINEA,
    RAZONES_ENFERMA: RAZONES_ENFERMA, RAZONES_DECISION: RAZONES_DECISION
  };
}
