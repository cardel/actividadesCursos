if (typeof Motor === "undefined") { var Motor = require("./motor.js"); }

/* El Pod como unidad y la salida de kubectl get pods de la sesion, con sus
   seis filas tal como las devolvio el comando doce segundos despues de
   aplicar una carpeta de manifiestos.                                       */

/* Lo que mueve el control. En node se lee este valor. */
var ESTADO = { contenedores: 2 };

var FILAS = [
  { nombre: "app-deployment-6994f5bd48-4nqc5", listos: 0, total: 1,
    estado: "ContainerCreating", reinicios: 0, edad: "12s", clave: "pronto",
    razon: "Va a atender en segundos. <code>ContainerCreating</code> es transitorio: falta " +
      "bajar la imagen, montar un volumen o adjuntar la red." },
  { nombre: "app-deployment-6994f5bd48-m7c8l", listos: 0, total: 1,
    estado: "ContainerCreating", reinicios: 0, edad: "12s", clave: "pronto",
    razon: "Va a atender en segundos, por lo mismo que la anterior: las tres salieron del " +
      "mismo Deployment y van juntas." },
  { nombre: "app-deployment-6994f5bd48-mgrtv", listos: 0, total: 1,
    estado: "ContainerCreating", reinicios: 0, edad: "12s", clave: "pronto",
    razon: "Va a atender en segundos. Es la tercera réplica del mismo Deployment." },
  { nombre: "hello-node-58dc948877-59r2s", listos: 0, total: 1,
    estado: "ImagePullBackOff", reinicios: 0, edad: "4m", clave: "nunca",
    razon: "No arranca sola. El kubelet no pudo bajar la imagen y espera cada vez más entre " +
      "reintentos: se queda ahí indefinidamente." },
  { nombre: "mysql-0", listos: 1, total: 1,
    estado: "Running", reinicios: 1, edad: "12s", clave: "atiende",
    razon: "Atiende: está en <code>1/1</code>. El <code>1 (3m ago)</code> avisa que ya se " +
      "cayó una vez y volvió, y eso no le quita tráfico." },
  { nombre: "nginx-deployment-65d5b8cd9b-6mqx6", listos: 1, total: 1,
    estado: "Running", reinicios: 0, edad: "12s", clave: "atiende",
    razon: "Atiende: su contenedor está listo y sin reinicios." }
];

var SITUACIONES = [
  { clave: "atiende", rotulo: "atiende" },
  { clave: "pronto", rotulo: "atiende en segundos" },
  { clave: "nunca", rotulo: "no arranca sola" }
];

var ESTADOS = [
  { clave: "pending", rotulo: "Pending" },
  { clave: "pull", rotulo: "ImagePullBackOff" },
  { clave: "crash", rotulo: "CrashLoopBackOff" },
  { clave: "terminating", rotulo: "Terminating" },
  { clave: "completed", rotulo: "Completed" }
];

var SINTOMAS = [
  { sintoma: "El scheduler no encontró nodo con espacio para los <code>requests</code> pedidos",
    clave: "pending",
    razon: "<code>Pending</code>. El objeto existe y nadie le asignó nodo." },
  { sintoma: "El kubelet no pudo bajar la imagen y espera cada vez más entre reintentos",
    clave: "pull",
    razon: "<code>ImagePullBackOff</code>. Casi siempre es una de tres: nombre mal escrito, " +
      "tag que no existe o registry privado sin credenciales." },
  { sintoma: "El contenedor arranca y muere en ciclo, y el error está en la aplicación",
    clave: "crash",
    razon: "<code>CrashLoopBackOff</code>. La imagen bajó bien: lo que falla es lo que corre " +
      "dentro." },
  { sintoma: "Está en el periodo de gracia antes de que lo maten", clave: "terminating",
    razon: "<code>Terminating</code>. El borrado ya entró y el Pod tiene su plazo para cerrar." },
  { sintoma: "Terminó con éxito, y eso es normal en un Job y sospechoso en un Deployment",
    clave: "completed",
    razon: "<code>Completed</code>. En un Deployment significa que el proceso de la imagen " +
      "devuelve el control en vez de quedarse atendiendo." }
];

/* ---------- las cuentas ---------- */

function atienden() {
  return FILAS.filter(function (f) { return f.listos === f.total; }).length;
}

function cuantasFilas(clave) {
  return FILAS.filter(function (f) { return f.clave === clave; }).length;
}

function contenedoresListos() {
  return FILAS.reduce(function (s, f) { return s + f.listos; }, 0);
}

/* Todos los contenedores de un Pod comparten el namespace de red, asi que la
   direccion es una sola por Pod, cualquiera sea su numero.                  */
function direccionesDelPod() { return 1; }

/* Dentro del mismo Pod los dos procesos se hablan por la pila de red que
   comparten, de modo que el dato no sale a la red del cluster.             */
function saltosEnElPod() { return 0; }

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
  return "Es otro. " + f.razon;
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

function opcionesDirecciones() {
  var n = ESTADO.contenedores;
  return unicas([
    { valor: direccionesDelPod(), clave: "correcta",
      razon: "Eso es: una, con los " + n + " contenedores detrás. Comparten el namespace de " +
        "red, así que comparten dirección y comparten los puertos." },
    { valor: n, clave: "por-contenedor",
      razon: "Una dirección por contenedor es lo que habría con " + n + " Pods de un " +
        "contenedor cada uno. Dentro de un Pod la pila de red es una sola." },
    { valor: n + 1, clave: "mas-pod",
      razon: "El Pod no suma una dirección a las de sus contenedores: la dirección del Pod es " +
        "la única que hay." },
    { valor: n * 2, clave: "doble",
      razon: "La multiplicación daría dos direcciones por contenedor, una por dentro y otra por " +
        "fuera. El Pod tiene una y los contenedores la usan." }
  ]);
}

function opcionesRedSidecar() {
  return unicas([
    { valor: saltosEnElPod(), clave: "correcta",
      razon: "Eso es: ninguna. Los dos contenedores están en el mismo Pod, así que se hablan " +
        "por la pila de red que comparten y el dato no sale del Pod." },
    { valor: 1, clave: "uno",
      razon: "Un salto sería con la app y el sidecar en Pods distintos, aunque los dos " +
        "cayeran en el mismo nodo." },
    { valor: 2, clave: "dos",
      razon: "Dos saltos sería ida y vuelta entre dos Pods. Aquí no hay ni el primero." },
    { valor: ESTADO.contenedores, clave: "contenedores",
      razon: "El número de contenedores no cuenta saltos: estén dos o cinco en el Pod, se " +
        "hablan sin salir de él." }
  ]);
}

function opcionesAtienden() {
  return [
    { valor: atienden(), clave: "correcta",
      razon: "Eso es: dos, <code>mysql-0</code> y <code>nginx-deployment</code>, los únicos " +
        "en <code>1/1</code>. Con <code>0/1</code> el Pod existe y ningún Service le manda " +
        "tráfico." },
    { valor: FILAS.length, clave: "todos",
      razon: "Los seis existen como objetos, y existir no es estar listo: cuatro están en " +
        "<code>0/1</code>." },
    { valor: FILAS.length - 1, clave: "sin-pull",
      razon: "Cinco serían los que no están en <code>ImagePullBackOff</code>. No tener ese " +
        "error tampoco es estar listo: las tres de <code>ContainerCreating</code> todavía no " +
        "atienden." },
    { valor: cuantasFilas("pronto"), clave: "deployment",
      razon: "Tres son las réplicas del <code>app-deployment</code>, y las tres están en " +
        "<code>0/1</code>." }
  ];
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_SIDECAR_PORQUE = {
  correcta: "Eso es. Cuando dos procesos van tan acoplados como una app y el sidecar que " +
    "reenvía sus logs, conviene que compartan red y disco: el dato pasa de uno a otro sin " +
    "atravesar la red del clúster.",
  nodo: "Dos Pods distintos pueden caer en el mismo nodo. Lo que no se puede es exigirlo sin " +
    "más, y el Pod es la forma de garantizarlo.",
  dns: "El nombre DNS lo da un Service, y un Service puede seleccionar los Pods que quiera. No " +
    "es lo que fuerza a juntarlos.",
  logs: "El kubelet recoge los logs de cualquier contenedor que corra en su nodo, sea del Pod " +
    "que sea."
};

var RAZONES_PUERTO_SIDECAR = {
  correcta: "Eso es. Los contenedores del Pod comparten los puertos porque comparten la pila " +
    "de red, así que el 80 lo toma el primero que lo pida y el segundo falla al arrancar. Es " +
    "el mismo choque de dos contenedores que piden el mismo puerto del host, ahora dentro del " +
    "Pod.",
  dos: "No hay una dirección por contenedor. La dirección del Pod es una, y con ella el " +
    "espacio de puertos también.",
  corre: "Nadie corre el puerto. El número es el que diga el contenedor, y el clúster no lo " +
    "cambia por su cuenta.",
  rechazo: "El manifiesto pasa la validación: declarar un puerto en dos contenedores no rompe " +
    "el schema. El problema aparece al arrancar."
};

var RAZONES_READY = {
  correcta: "Eso es. <code>READY</code> cuenta contenedores listos sobre el total del Pod, y " +
    "con <code>0/1</code> el Pod está creado y no recibe tráfico de ningún Service.",
  cero: "El denominador es el total de contenedores declarados y el numerador los que están " +
    "listos. Un escalado a cero quita Pods, no deja Pods en <code>0/1</code>.",
  falta: "El numerador es cero: no hay contenedor corriendo todavía. Y el total ya dice que el " +
    "Pod declara uno.",
  labels: "Al revés: el contenedor no está listo. Un Service puede tenerlo seleccionado y " +
    "aun así no le manda tráfico hasta que lo esté."
};

var RAZONES_RESTARTS = {
  correcta: "Eso es. La columna cuenta los reinicios del contenedor, y el paréntesis dice " +
    "cuándo fue el último: <code>mysql-0</code> ya se cayó una vez y volvió.",
  nodo: "Cambiar de nodo no es reiniciar: un Pod no se mueve, y lo que aparece en otro nodo es " +
    "un Pod nuevo con otro nombre.",
  espera: "La espera del kubelet no se cuenta aquí. Lo que mide el tiempo de vida del Pod es " +
    "la columna <code>AGE</code>.",
  descargas: "Los intentos de bajar una imagen no suben esta columna: el contenedor todavía no " +
    "existe, así que no hay nada que reiniciar."
};

var RAZONES_BACKOFF_ESPERA = {
  correcta: "Eso es. <code>ImagePullBackOff</code> no se arregla solo: el kubelet reintenta " +
    "con esperas cada vez más largas y el problema está fuera del clúster. Los otros Pods " +
    "siguen su camino y ese se queda ahí.",
  segundos: "El backoff no termina en una cuenta: crece con cada intento fallido, y cada " +
    "intento vuelve a fallar por la misma razón.",
  espacio: "El espacio del nodo no es la causa. Las tres causas típicas son el nombre mal " +
    "escrito, el tag que no existe y el registry privado sin credenciales.",
  borrar: "El Pod nuevo baja la misma imagen desde el mismo sitio y falla igual. Lo que hay " +
    "que cambiar es la referencia a la imagen."
};

var RAZONES_MANIFEST = {
  correcta: "Eso es. <code>no such manifest</code> dice que el registry respondió y no tiene " +
    "ese tag para la arquitectura del nodo. El nombre está bien escrito, porque si no, el " +
    "mensaje sería otro.",
  nombre: "El nombre está bien: el registry contestó sobre esa imagen. Un nombre inventado da " +
    "un error de repositorio, no de manifiesto.",
  privado: "Un registry privado sin credenciales responde que no está autorizado, y ese " +
    "mensaje lo dice.",
  disco: "El disco del nodo no entra aquí. El fallo ocurre antes de descargar nada, al " +
    "resolver qué hay que descargar."
};

var RAZONES_LOGS_VACIO = {
  correcta: "Eso es. <code>logs</code> devuelve lo que imprimió el proceso del contenedor, y " +
    "aquí el contenedor nunca arrancó: no hay nada que leer. El mensaje está en los eventos.",
  registry: "El error del registry está en <code>get events</code> y en el bloque " +
    "<code>Events</code> del <code>describe</code>, no en el log del contenedor.",
  kubelet: "El log del kubelet es del nodo y se lee por fuera de <code>kubectl logs</code>, " +
    "que trabaja sobre contenedores de Pods.",
  anterior: "<code>--previous</code> pide el log del contenedor anterior, y para que haya uno " +
    "anterior tuvo que haber arrancado alguno."
};

var RAZONES_CRASH_DONDE = {
  correcta: "Eso es. En <code>CrashLoopBackOff</code> el contenedor sí arrancó, así que hay " +
    "log, y el que importa es el del que acaba de morir: el actual puede estar recién " +
    "arrancado o no existir entre dos reintentos.",
  describe: "El bloque <code>Events</code> cuenta lo que intentaron el scheduler y el kubelet. " +
    "Lo que la aplicación imprime no pasa por ahí.",
  eventos: "Los eventos son del clúster, no de los procesos. Ahí se ve que el contenedor murió " +
    "y no por qué.",
  actual: "Sin banderas se lee el contenedor de ahora, que entre dos reintentos puede llevar " +
    "dos segundos de vida o no estar."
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
      return "<tr><td>" + cfg.texto(f) + "</td>" +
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
  var direcciones = null, saltos = null;

  function pintarPod() {
    var n = ESTADO.contenedores;
    document.getElementById("valor-contenedores").textContent = n;
    Motor.pintarChips("chips-pod", [
      { texto: "contenedores", valor: n },
      { texto: "direcciones", valor: direccionesDelPod() },
      { texto: "nodos", valor: 1 }
    ]);
    if (direcciones) { direcciones.refrescar(); }
    if (saltos) { saltos.refrescar(); }
  }

  direcciones = Motor.opcionesNumericas("op-direcciones", "ver-direcciones",
    opcionesDirecciones);
  saltos = Motor.opcionesNumericas("op-red-sidecar", "ver-red-sidecar", opcionesRedSidecar);
  pintarPod();

  document.getElementById("rango-contenedores").addEventListener("input", function (e) {
    ESTADO.contenedores = Number(e.target.value);
    pintarPod();
  });

  Motor.opcionesNumericas("op-atienden", "ver-atienden", opcionesAtienden);

  tablaFija({
    lista: FILAS, etiquetas: SITUACIONES, texto: function (f) { return f.nombre; },
    cuerpo: "cuerpo-salida", progreso: "progreso-salida",
    chips: "chips-salida", boton: "btn-reiniciar-salida",
    pintarChips: function (listo) {
      return [
        { texto: "filas", valor: FILAS.length },
        { texto: "contenedores listos", valor: listo ? contenedoresListos() : "?",
          cuenta: true },
        { texto: "no arrancan solas", valor: listo ? cuantasFilas("nunca") : "?", cuenta: true }
      ];
    }
  });

  tablaFija({
    lista: SINTOMAS, etiquetas: ESTADOS, texto: function (f) { return f.sintoma; },
    cuerpo: "cuerpo-estados", progreso: "progreso-estados",
    chips: "chips-estados", boton: "btn-reiniciar-estados",
    pintarChips: function (listo) {
      return [
        { texto: "síntomas", valor: SINTOMAS.length },
        { texto: "estados", valor: ESTADOS.length },
        { texto: "aciertos", valor: listo ? SINTOMAS.length : "?", cuenta: true }
      ];
    }
  });

  Motor.conectarOpciones("op-sidecar-porque", "ver-sidecar-porque", RAZONES_SIDECAR_PORQUE);
  Motor.conectarOpciones("op-puerto-sidecar", "ver-puerto-sidecar", RAZONES_PUERTO_SIDECAR);
  Motor.conectarOpciones("op-ready", "ver-ready", RAZONES_READY);
  Motor.conectarOpciones("op-restarts", "ver-restarts", RAZONES_RESTARTS);
  Motor.conectarOpciones("op-backoff-espera", "ver-backoff-espera", RAZONES_BACKOFF_ESPERA);
  Motor.conectarOpciones("op-manifest", "ver-manifest", RAZONES_MANIFEST);
  Motor.conectarOpciones("op-logs-vacio", "ver-logs-vacio", RAZONES_LOGS_VACIO);
  Motor.conectarOpciones("op-crash-donde", "ver-crash-donde", RAZONES_CRASH_DONDE);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    ESTADO: ESTADO, FILAS: FILAS, SITUACIONES: SITUACIONES,
    ESTADOS: ESTADOS, SINTOMAS: SINTOMAS,
    atienden: atienden, cuantasFilas: cuantasFilas, contenedoresListos: contenedoresListos,
    direccionesDelPod: direccionesDelPod, saltosEnElPod: saltosEnElPod,
    aciertos: aciertos, completo: completo, razonFila: razonFila, unicas: unicas,
    opcionesDirecciones: opcionesDirecciones, opcionesRedSidecar: opcionesRedSidecar,
    opcionesAtienden: opcionesAtienden,
    RAZONES_SIDECAR_PORQUE: RAZONES_SIDECAR_PORQUE,
    RAZONES_PUERTO_SIDECAR: RAZONES_PUERTO_SIDECAR,
    RAZONES_READY: RAZONES_READY, RAZONES_RESTARTS: RAZONES_RESTARTS,
    RAZONES_BACKOFF_ESPERA: RAZONES_BACKOFF_ESPERA, RAZONES_MANIFEST: RAZONES_MANIFEST,
    RAZONES_LOGS_VACIO: RAZONES_LOGS_VACIO, RAZONES_CRASH_DONDE: RAZONES_CRASH_DONDE
  };
}
