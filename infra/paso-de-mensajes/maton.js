if (typeof Motor === "undefined") { var Motor = require("../comun/motor.js"); }

/* El algoritmo del maton, con los mensajes de maton.py: que imprime cada
   proceso, cuantos mensajes salen segun quien empiece y quien queda de lider
   cuando la red se parte. */

var TODOS = [1, 2, 3, 4, 5];
var MAYORIA = 3;

/* Cada particion con la que se pregunta. En cada grupo empieza el menor. */
var PARTICIONES = [
  [[1, 2], [3, 4, 5]],
  [[1, 2, 3], [4, 5]],
  [[1, 3, 4, 5], [2]]
];

var ESTADO = { inicia: 4, particion: 0 };

/* ---------- el simulador ---------- */

/* Corre un grupo que se alcanza entre si. Un mensaje a quien esta fuera se
   cuenta como enviado y se pierde. Devuelve las lineas que imprime maton.py,
   las cuentas de mensajes y el lider. */
function elegir(grupo, inicia) {
  var lineas = [], cola = [], eligio = {}, recibioOk = {};
  var cuenta = { eleccion: 0, ok: 0, coordinador: 0 };

  function empezar(yo) {
    var mayores = TODOS.filter(function (n) { return n > yo; });
    eligio[yo] = true;
    lineas.push({ quien: yo, tipo: "eleccion", texto: yo + ": ELECCIÓN a [" +
      mayores.join(", ") + "]" });
    cuenta.eleccion += mayores.length;
    mayores.forEach(function (n) {
      if (grupo.indexOf(n) >= 0) { cola.push({ de: yo, a: n }); }
    });
  }

  empezar(inicia);
  while (cola.length) {
    var m = cola.shift();
    lineas.push({ quien: m.a, tipo: "ok", a: m.de, texto: m.a + ": OK a " + m.de });
    cuenta.ok += 1;
    recibioOk[m.de] = true;
    if (!eligio[m.a]) { empezar(m.a); }
  }
  var lider = Object.keys(eligio).map(Number).filter(function (n) { return !recibioOk[n]; })[0];
  lineas.push({ quien: lider, tipo: "lider",
    texto: lider + ": nadie contestó, soy el LÍDER" });
  cuenta.coordinador = TODOS.length - 1;
  grupo.filter(function (n) { return n !== lider; }).sort(function (a, b) { return b - a; })
    .forEach(function (n) {
      lineas.push({ quien: n, tipo: "anuncio", texto: n + ": el líder es " + lider });
    });
  return { lineas: lineas, cuenta: cuenta, lider: lider };
}

function caidaDelCinco(inicia) { return elegir([1, 2, 3, 4], inicia); }

function lideres(particion) {
  return particion.map(function (g) { return elegir(g, Math.min.apply(null, g)).lider; });
}

/* Con la regla: el lider del grupo vale si el grupo tiene mayoria. */
function lideresConRegla(particion) {
  return lideres(particion).filter(function (l, i) { return particion[i].length >= MAYORIA; });
}

function peorCaso(n) { return n * (n - 1) / 2; }

function sinRepetir(lista) {
  var vistos = {};
  return lista.filter(function (o) {
    var ya = vistos[o.valor];
    vistos[o.valor] = true;
    return !ya;
  });
}

/* ---------- opciones de los numeros ---------- */

function opcionesMensajes(inicia) {
  var c = caidaDelCinco(inicia).cuenta;
  var suma = [];
  for (var i = inicia; i <= 4; i++) { suma.push(TODOS.length - i); }
  var alCinco = 5 - inicia;               // uno por cada proceso que empieza
  return sinRepetir([
    { valor: c.eleccion, clave: "correcta",
      razon: "Correcto. " + (inicia === 4
        ? "Al 4 solo le queda uno mayor, el 5."
        : "Cada uno les pregunta a todos sus mayores: " + suma.join(" + ") + " = " +
          c.eleccion + ".") },
    { valor: TODOS.length - inicia, clave: "primero",
      razon: "Esos son los que envía el " + inicia + ". Quien los recibe empieza su propia " +
        "elección y envía los suyos: " + suma.join(" + ") + "." },
    { valor: c.eleccion - alCinco, clave: "vivos",
      razon: "Faltan los que van al 5. Nadie sabe que está caído hasta que vence el plazo, así " +
        "que cada proceso también le pregunta." },
    { valor: c.eleccion + c.ok, clave: "conok",
      razon: "Eso suma también los " + c.ok + " mensajes <code>OK</code>. La pregunta es solo " +
        "por <code>ELECCIÓN</code>." },
    { valor: TODOS.length - 1, clave: "todos",
      razon: "Cuatro serían a todos los demás. <code>ELECCIÓN</code> va solo a los mayores." }
  ]).slice(0, 4);
}

function opcionesCambios() {
  return [
    { valor: 12, clave: "correcta",
      razon: "Correcto. Cada caída pone al 4 y cada regreso devuelve al 5: dos cambios por " +
        "apagón. Escoger siempre al mayor le entrega el puesto al nodo menos confiable." },
    { valor: 6, clave: "caidas",
      razon: "Esos son los cambios del 5 al 4. Cada vez que el 5 vuelve también recupera el " +
        "puesto, y es otro cambio." },
    { valor: 7, clave: "ultimo",
      razon: "Eso cuenta los seis apagones y un solo regreso. El 5 vuelve después de cada uno." },
    { valor: 1, clave: "uno",
      razon: "Con un cambio, el 4 se quedaría de líder. En este algoritmo el 5 lo desplaza apenas " +
        "arranca." }
  ];
}

function texto(l) { return l.length === 0 ? "nadie" : l.join(" y "); }

function opcionesPartida(particion) {
  var l = lideres(particion).slice().sort();
  var otro = l[0];
  return [
    { valor: texto(l), clave: "correcta",
      razon: "Correcto. Cada lado interpreta el silencio del otro como una caída y elige a su " +
        "mayor. Quedan dos líderes a la vez." },
    { valor: "5", clave: "cinco",
      razon: "El 5 sigue siendo líder de su lado. En el otro nadie lo oye, y ahí el que no recibe " +
        "ningún <code>OK</code> se declara líder." },
    { valor: String(otro), clave: "menor",
      razon: "El " + otro + " gana en su lado, y el 5 sigue vivo en el suyo sin enterarse de esa " +
        "elección." },
    { valor: "nadie", clave: "nadie",
      razon: "El algoritmo no mira cuántos quedaron en cada lado. Siempre que alguien empiece, " +
        "alguien termina de líder." }
  ];
}

function opcionesRegla(particion) {
  var real = lideresConRegla(particion);
  var todos = lideres(particion).slice().sort();
  var tamano = particion.filter(function (g) { return g.length >= MAYORIA; })[0].length;
  var menor = todos[0];
  var lista = [
    { valor: texto(real), clave: "correcta",
      razon: "Correcto. Su lado tiene " + tamano + " de cinco. El otro no llega a tres y se queda " +
        "sin líder." + (real[0] === 5 ? "" : " El 5 está vivo y es el mayor, pero no alcanza a " +
        "una mayoría.") }
  ];
  if (real[0] !== 5) {
    lista.push({ valor: "5", clave: "cinco",
      razon: "Es el mayor de todos y su lado tiene dos procesos. Con la regla no se puede " +
        "declarar líder." });
  } else {
    lista.push({ valor: String(menor), clave: "menor",
      razon: "Su lado no llega a tres de cinco, así que la regla no se lo permite." });
  }
  lista.push({ valor: texto(todos), clave: "ambos",
    razon: "Para que hubiera dos, los dos lados tendrían que alcanzar a tres de cinco, y harían " +
      "falta seis procesos." });
  lista.push({ valor: "nadie", clave: "nadie",
    razon: "Uno de los lados sí tiene mayoría: son " + tamano + " de cinco." });
  return lista;
}

/* ---------- razones de cada bloque ---------- */

var RAZONES_OK = {
  correcta: "Correcto. Un <code>OK</code> dice que hay por lo menos uno mayor vivo, así que el 2 " +
    "no puede ganar. Si el anuncio no llega, vuelve a empezar.",
  lider: "El <code>OK</code> significa <em>hay uno mayor que tú y sigue vivo</em>, no que el 3 " +
    "sea el ganador. El 3 apenas va a empezar su elección.",
  insiste: "El 2 ya no compite. Averiguar si el 5 vive le queda al que siga en carrera.",
  sigue: "El 2 no escoge a nadie. Con un solo <code>OK</code> ya sabe que perdió."
};

var RAZONES_VUELVE = {
  correcta: "Correcto. Nadie es mayor que él, así que nadie le contesta y se declara líder. El " +
    "nombre del algoritmo viene de ahí: el más grande saca al que esté.",
  sigue: "Así funcionaría si se respetara al líder en ejercicio. Este algoritmo pone siempre al " +
    "mayor de los vivos.",
  vota: "Aquí no hay votos. Decide el identificador, y el del 5 es el más alto.",
  dos: "El 5 envía <code>COORDINADOR</code> a todos, también al 4, que deja el puesto. Dos " +
    "líderes quedan cuando el mensaje no puede llegar."
};

/* ---------- pintado y conexiones ---------- */

function filasMensajes() {
  return [4, 3, 2, 1].map(function (i) {
    var s = caidaDelCinco(i);
    return [i, s.cuenta.eleccion, s.cuenta.ok, s.cuenta.coordinador, s.lider];
  });
}

function nombreParticion(p) {
  return p.map(function (g) { return "{" + g.join(", ") + "}"; }).join(" y ");
}

function iniciar() {
  var corrida = caidaDelCinco(2);
  var paso = 1;
  var vistos = {};

  function codigo(lineas, ultima) {
    return lineas.map(function (l, i) {
      return "<div class=\"linea" + (i === ultima ? " actual" : "") + "\"><span class=\"txt\">" +
        l + "</span></div>";
    }).join("");
  }

  function pintarCorrida() {
    var hechas = corrida.lineas.slice(0, paso);
    var retirados = {}, lider = null;
    hechas.forEach(function (l) {
      if (l.tipo === "ok") { retirados[l.a] = true; }
      if (l.tipo === "lider") { lider = l.quien; }
    });
    document.getElementById("fichas-maton").innerHTML = TODOS.map(function (n) {
      if (n === 5) { return "<span class=\"ficha tachada\">5 caído</span>"; }
      var estilo = n === lider ? " style=\"background:var(--verde)\""
        : (retirados[n] ? " style=\"background:var(--gris)\"" : "");
      return "<span class=\"ficha\"" + estilo + ">" + n +
        (n === lider ? " líder" : (retirados[n] ? " se retira" : "")) + "</span>";
    }).join("");
    document.getElementById("traza-maton").innerHTML =
      codigo(hechas.map(function (l) { return l.texto; }), paso - 1);
    document.getElementById("progreso-maton").textContent =
      paso + " de " + corrida.lineas.length;
    document.getElementById("btn-paso").disabled = paso >= corrida.lineas.length;
    document.getElementById("pregunta-ok").hidden = paso < 2;
  }
  document.getElementById("btn-paso").addEventListener("click", function () {
    if (paso < corrida.lineas.length) { paso += 1; pintarCorrida(); }
  });
  document.getElementById("btn-reiniciar").addEventListener("click", function () {
    paso = 1;
    pintarCorrida();
  });
  pintarCorrida();

  function pintarMensajes() {
    document.querySelectorAll("[data-inicia]").forEach(function (b) {
      b.className = Number(b.dataset.inicia) === ESTADO.inicia ? "primario" : "";
    });
    document.getElementById("cuerpo-mensajes").innerHTML = filasMensajes().map(function (f) {
      return "<tr><td>el " + f[0] + "</td>" + f.slice(1).map(function (c) {
        return vistos[f[0]] ? "<td>" + c + "</td>" : "<td class=\"pend\">?</td>";
      }).join("") + "</tr>";
    }).join("");
    document.getElementById("nota-peor").hidden = Object.keys(vistos).length < 4;
  }
  var opMensajes = Motor.opcionesNumericas("op-mensajes", "ver-mensajes", function () {
    return opcionesMensajes(ESTADO.inicia);
  });
  document.querySelectorAll("[data-inicia]").forEach(function (b) {
    b.addEventListener("click", function () {
      ESTADO.inicia = Number(b.dataset.inicia);
      opMensajes.refrescar();
      pintarMensajes();
    });
  });
  document.getElementById("op-mensajes").addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { vistos[ESTADO.inicia] = true; pintarMensajes(); }
  });
  pintarMensajes();

  document.getElementById("presets-red").innerHTML = PARTICIONES.map(function (p, i) {
    return "<button data-red=\"" + i + "\">" + nombreParticion(p) + "</button>";
  }).join("");
  var opPartida = Motor.opcionesNumericas("op-partida", "ver-partida", function () {
    return opcionesPartida(PARTICIONES[ESTADO.particion]);
  });
  var opRegla = Motor.opcionesNumericas("op-regla", "ver-regla", function () {
    return opcionesRegla(PARTICIONES[ESTADO.particion]);
  });
  function pintarPartida() {
    var p = PARTICIONES[ESTADO.particion];
    document.querySelectorAll("[data-red]").forEach(function (b) {
      b.className = Number(b.dataset.red) === ESTADO.particion ? "primario" : "";
    });
    document.getElementById("caja-partida").hidden = true;
    var lineas = [];
    p.forEach(function (g) {
      elegir(g, Math.min.apply(null, g)).lineas.forEach(function (l) {
        if (l.tipo === "lider" || l.tipo === "anuncio") { lineas.push(l.texto); }
      });
    });
    document.getElementById("traza-partida").innerHTML = codigo(lineas, -1);
    opPartida.refrescar();
    opRegla.refrescar();
  }
  document.querySelectorAll("[data-red]").forEach(function (b) {
    b.addEventListener("click", function () {
      ESTADO.particion = Number(b.dataset.red);
      pintarPartida();
    });
  });
  document.getElementById("op-partida").addEventListener("click", function (e) {
    if (e.target.tagName === "BUTTON") { document.getElementById("caja-partida").hidden = false; }
  });
  pintarPartida();

  Motor.opcionesNumericas("op-cambios", "ver-cambios", opcionesCambios);
  Motor.conectarOpciones("op-ok", "ver-ok", RAZONES_OK);
  Motor.conectarOpciones("op-vuelve", "ver-vuelve", RAZONES_VUELVE);
}

if (typeof document !== "undefined") { iniciar(); }

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    TODOS: TODOS, PARTICIONES: PARTICIONES, elegir: elegir, caidaDelCinco: caidaDelCinco,
    lideres: lideres, lideresConRegla: lideresConRegla, peorCaso: peorCaso,
    filasMensajes: filasMensajes, opcionesMensajes: opcionesMensajes,
    opcionesCambios: opcionesCambios, opcionesPartida: opcionesPartida,
    opcionesRegla: opcionesRegla, RAZONES_OK: RAZONES_OK, RAZONES_VUELVE: RAZONES_VUELVE
  };
}
