if (typeof Motor === "undefined") { var Motor = require("../comun/motor.js"); }

/* La taxonomia de Flynn: las dos preguntas, siete casos para clasificar y el
   mismo ciclo compilado como SISD y como SIMD, con los tiempos medidos. */

var CASILLAS = {
  "11": { nombre: "SISD", texto: "Una instrucción trabaja sobre un dato. Es el programa secuencial." },
  "12": { nombre: "SIMD", texto: "Una instrucción trabaja sobre varios datos. Es lo que hacen las " +
    "instrucciones AVX y, en grande, la GPU. Se programa vectorizando los ciclos." },
  "21": { nombre: "MISD", texto: "Varias instrucciones distintas trabajan sobre el mismo dato. Casi " +
    "no se usa; el ejemplo son los computadores de vuelo que hacen la misma cuenta y votan." },
  "22": { nombre: "MIMD", texto: "Cada uno ejecuta sus instrucciones sobre sus datos. Con memoria " +
    "compartida se programa con hilos y con memoria distribuida, con mensajes." }
};

var NOMBRES = ["SISD", "SIMD", "MISD", "MIMD"];

var CASOS = [
  { texto: "Un hilo suma un vector, elemento por elemento, sin vectorizar", clave: "SISD",
    razon: "Una instrucción por vuelta y un elemento cada vez." },
  { texto: "Seis hilos calculan cada uno un tramo del vector", clave: "MIMD",
    razon: "Cada núcleo lleva su propia secuencia de instrucciones y su tramo. Que el código sea el " +
      "mismo no los obliga a ir en la misma línea." },
  { texto: "Un hilo suma el vector con AVX, de a ocho <code>float</code>", clave: "SIMD",
    razon: "Una sola instrucción suma ocho elementos." },
  { texto: "Una GPU le aplica la misma cuenta a cada píxel de una imagen", clave: "SIMD",
    razon: "La misma instrucción sobre muchos píxeles a la vez." },
  { texto: "Cuatro equipos en red calculan cada uno una parte y se mandan los resultados",
    clave: "MIMD", razon: "Es MIMD de memoria distribuida: cada equipo tiene sus instrucciones y sus " +
      "datos, y los demás los piden con mensajes." },
  { texto: "Tres computadores de vuelo reciben la misma lectura, la procesan con programas distintos " +
      "y votan el resultado", clave: "MISD",
    razon: "El dato es uno y las instrucciones son tres series distintas. No va más rápido: sirve " +
      "para detectar al que se equivoca." },
  { texto: "Un hilo recorre el vector en un computador de seis núcleos", clave: "SISD",
    razon: "Lo que cuenta es lo que ejecuta el programa. Los otros cinco núcleos no trabajan en él." }
];

var POLI = { escalar: 40.9, avx: 9.5, carriles: 8 };
var ESTADO = { instrucciones: 1, datos: 1 };

function casilla(instrucciones, datos) { return CASILLAS[String(instrucciones) + String(datos)]; }

function aciertos(dijo) {
  return CASOS.filter(function (c, i) { return dijo[i] === c.clave; }).length;
}

function opcionesVeces() {
  var real = POLI.escalar / POLI.avx;
  return [
    { valor: Motor.num(real, 1), clave: "correcta",
      razon: "Correcto: 40,9 / 9,5. El código y el resultado son los mismos, y las dos versiones " +
        "corren en un hilo." },
    { valor: Motor.num(POLI.carriles), clave: "carriles",
      razon: "Ocho es cuántos datos entran en cada instrucción. Lo medido es menos: 40,9 / 9,5 da " +
        Motor.num(real, 1) + "." },
    { valor: Motor.num(POLI.escalar - POLI.avx, 1), clave: "resta",
      razon: "Esa es la resta, los milisegundos que se ahorran. Cuántas veces más rápido es una " +
        "división." },
    { valor: Motor.num(POLI.avx / POLI.escalar, 2), clave: "inverso",
      razon: "La división está al revés: eso es qué parte del tiempo original tarda la segunda." }
  ];
}

var RAZONES_MEZCLA = {
  correcta: "Correcto. Las casillas describen niveles y un programa puede usar dos a la vez. Los " +
    "seis hilos llevan cada uno sus instrucciones, y cada instrucción calcula ocho datos.",
  simd: "El código es el mismo, pero cada núcleo lleva su propia secuencia y puede ir en otra línea. " +
    "Entre núcleos es MIMD.",
  mimd: "No se reemplazan. Cada hilo sigue usando las instrucciones AVX de su núcleo.",
  misd: "Evalúan el mismo polinomio en puntos distintos. En MISD el dato sería el mismo para todos."
};

var RAZONES_MATRIZ = {
  correcta: "Correcto. Son 50 GB por equipo, que caben en 64. Dentro de cada uno se puede seguir con " +
    "hilos sobre su trozo.",
  compartida: "Los hilos comparten memoria dentro de un equipo. Un hilo del primero no puede leer lo " +
    "que está en la memoria del segundo.",
  simd: "Una instrucción vectorial procesa más datos por vez y no los comprime. La matriz sigue " +
    "ocupando 200 GB.",
  sisd: "Tendría que traer los trozos del disco, uno tras otro, con 256 GB de memoria y 24 núcleos " +
    "disponibles entre los cuatro equipos."
};

function iniciar() {
  var dijo = new Array(CASOS.length);

  function pintarCasillas() {
    ["instrucciones", "datos"].forEach(function (k) {
      document.querySelectorAll("[data-" + k + "]").forEach(function (b) {
        b.className = Number(b.dataset[k]) === ESTADO[k] ? "primario" : "";
      });
    });
    document.getElementById("cuerpo-casillas").innerHTML = [1, 2].map(function (i) {
      return "<tr><td>" + (i === 1 ? "Una instrucción" : "Varias instrucciones") + "</td>" +
        [1, 2].map(function (d) {
          var es = i === ESTADO.instrucciones && d === ESTADO.datos;
          return "<td" + (es ? " style=\"background:var(--resalte)\"" : "") + ">" +
            (es ? "<b>" + casilla(i, d).nombre + "</b>" : casilla(i, d).nombre) + "</td>";
        }).join("") + "</tr>";
    }).join("");
    var c = casilla(ESTADO.instrucciones, ESTADO.datos);
    document.getElementById("texto-casilla").innerHTML = "<b>" + c.nombre + ".</b> " + c.texto;
  }
  ["instrucciones", "datos"].forEach(function (k) {
    document.querySelectorAll("[data-" + k + "]").forEach(function (b) {
      b.addEventListener("click", function () {
        ESTADO[k] = Number(b.dataset[k]);
        pintarCasillas();
      });
    });
  });
  pintarCasillas();

  function pintarCasos() {
    document.getElementById("cuerpo-casos").innerHTML = CASOS.map(function (c, i) {
      var botones = NOMBRES.map(function (n) {
        return "<button data-i=\"" + i + "\" data-v=\"" + n + "\"" +
          (dijo[i] === n ? " class=\"primario\"" : "") + ">" + n + "</button>";
      }).join("");
      var celda = dijo[i] === undefined ? "<span class=\"pend\">sin responder</span>"
        : (dijo[i] === c.clave ? "Correcto. " : "Es " + c.clave + ". ") + c.razon;
      return "<tr><td style=\"text-align:left\">" + c.texto + "</td><td><div class=\"opciones\"" +
        " style=\"justify-content:center\">" + botones + "</div></td><td style=\"text-align:left\">" +
        celda + "</td></tr>";
    }).join("");
    document.getElementById("progreso-casos").textContent =
      aciertos(dijo) + " de " + CASOS.length + " bien";
    document.querySelectorAll("#cuerpo-casos button").forEach(function (b) {
      b.addEventListener("click", function () {
        dijo[Number(b.dataset.i)] = b.dataset.v;
        pintarCasos();
      });
    });
  }
  document.getElementById("btn-casos").addEventListener("click", function () {
    dijo = new Array(CASOS.length);
    pintarCasos();
  });
  pintarCasos();

  Motor.opcionesNumericas("op-veces", "ver-veces", opcionesVeces);
  Motor.conectarOpciones("op-mezcla", "ver-mezcla", RAZONES_MEZCLA);
  Motor.conectarOpciones("op-matriz", "ver-matriz", RAZONES_MATRIZ);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    CASILLAS: CASILLAS, CASOS: CASOS, POLI: POLI, casilla: casilla, aciertos: aciertos,
    opcionesVeces: opcionesVeces, RAZONES_MEZCLA: RAZONES_MEZCLA, RAZONES_MATRIZ: RAZONES_MATRIZ
  };
}
