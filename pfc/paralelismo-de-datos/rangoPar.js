/* rangoPar: el for paralelo de la clase, escrito con parallel y sin colecciones
   paralelas. La pagina corre el reparto de verdad: cada llamada registra su
   rango [i, j), si se parte o si recorre el tramo base, y que indices toca. De
   ahi salen los contadores por linea, los totales de cada preset y las cuentas
   que se preguntan.
   El caso incorrecto, llenarIncrementalPar, se corre con cuatro ordenes de las
   ramas sobre el mismo arreglo de diez posiciones. Los cuatro arreglos salen
   de ejecutar el reparto con ese orden, no de una lista escrita a mano.
   Los distractores son los errores que se cometen de verdad: contar las
   llamadas a rangoPar como llamadas a parallel, suponer que el umbral fija el
   tamano del tramo, leer un valor de llenarIncrementalPar como si el orden
   estuviera garantizado y tratar la dependencia entre iteraciones como la
   carrera de un contador compartido. */
(function () {

  var VALOR = 7;        // llenarPar(a, 7), como en el main de la clase
  var INICIAL = 3;      // llenarIncrementalPar(b, 3), como en el deck
  var N_INC = 10;       // el arreglo de diez posiciones del deck
  var U_INC = 2;

  var PRESETS = [
    { clave: "8-2", n: 8, u: 2, rotulo: "n = 8, umbral 2" },
    { clave: "8-8", n: 8, u: 8, rotulo: "n = 8, umbral 8" },
    { clave: "10-4", n: 10, u: 4, rotulo: "n = 10, umbral 4" }
  ];

  var CODIGO = [
    { txt: "// aplica accion a cada indice del rango [i, j)", num: null },
    { txt: "def rangoPar(i: Int, j: Int)(accion: Int => Unit): Unit =", num: null },
    { txt: "  if (j - i <= umbralFor) {", num: 1, bloque: 1 },
    { txt: "    def aux(k: Int): Unit =", num: null },
    { txt: "      if (k >= j) ()", num: null },
    { txt: "      else { accion(k); aux(k + 1) }", num: 2, bloque: 1 },
    { txt: "    aux(i)", num: 3, bloque: 1 },
    { txt: "  } else {", num: null },
    { txt: "    val m = i + (j - i) / 2", num: 4, bloque: 2 },
    { txt: "    parallel(rangoPar(i, m)(accion), rangoPar(m, j)(accion))", num: 5, bloque: 2 },
    { txt: "  }", num: null },
    { txt: "", num: null },
    { txt: "def llenarPar(xs: Array[Int], v: Int): Unit =", num: null },
    { txt: "  rangoPar(0, xs.length)(i => xs(i) = v)", num: 6, bloque: 3 }
  ];

  var LINEA_PRUEBA = 1, LINEA_ACCION = 2, LINEA_TRAMO = 3;
  var LINEA_MITAD = 4, LINEA_PARALLEL = 5, LINEA_ENTRADA = 6;

  function rango(i, j) { return "[" + i + ", " + j + ")"; }

  /* --- El reparto, corriendo ----------------------------------------- */

  /* Recorre rangoPar(0, n) con el umbral u y devuelve la traza, los tramos
     base con su tamano y los rangos de todas las llamadas. */
  function reparto(n, u) {
    var pasos = [];
    var tramos = [];
    var llamadas = [];
    var parallels = 0;

    function rec(i, j) {
      llamadas.push({ i: i, j: j });
      pasos.push({
        linea: LINEA_PRUEBA, rango: rango(i, j), umbral: u, k: null, m: null,
        escribe: null,
        nota: "rangoPar" + rango(i, j) + " mide j - i = " + (j - i) +
          (j - i <= u ? ", que cabe en el umbral " + u + ", de modo que recorre el tramo."
                      : ", que pasa del umbral " + u + ", de modo que parte por la mitad.")
      });
      if (j - i <= u) {
        tramos.push({ i: i, j: j, cuenta: j - i });
        pasos.push({
          linea: LINEA_TRAMO, rango: rango(i, j), umbral: u, k: i, m: null,
          escribe: null,
          nota: "Tramo base " + rango(i, j) + ": aux arranca en " + i +
            " y recorre " + (j - i) + (j - i === 1 ? " índice." : " índices.")
        });
        var k;
        for (k = i; k < j; k = k + 1) {
          pasos.push({
            linea: LINEA_ACCION, rango: rango(i, j), umbral: u, k: k, m: null,
            escribe: k,
            nota: "La acción escribe xs(" + k + ") = " + VALOR +
              ". Ninguna otra iteración toca esa posición."
          });
        }
      } else {
        var m = i + Math.floor((j - i) / 2);
        parallels = parallels + 1;
        pasos.push({
          linea: LINEA_MITAD, rango: rango(i, j), umbral: u, k: null, m: m,
          escribe: null,
          nota: "La mitad de " + rango(i, j) + " cae en m = " + m + "."
        });
        pasos.push({
          linea: LINEA_PARALLEL, rango: rango(i, j), umbral: u, k: null, m: m,
          escribe: null,
          nota: "parallel reparte " + rango(i, m) + " y " + rango(m, j) +
            ", dos rangos sin ningún índice en común."
        });
        rec(i, m);
        rec(m, j);
      }
    }

    pasos.push({
      linea: LINEA_ENTRADA, rango: rango(0, n), umbral: u, k: null, m: null,
      escribe: null,
      nota: "llenarPar llama rangoPar" + rango(0, n) + " con la acción xs(i) = " +
        VALOR + "."
    });
    rec(0, n);

    return {
      n: n, u: u, pasos: pasos, tramos: tramos, llamadas: llamadas,
      parallels: parallels, acciones: n
    };
  }

  var CORRIDAS = {};
  PRESETS.forEach(function (p) { CORRIDAS[p.clave] = reparto(p.n, p.u); });

  var R82 = CORRIDAS["8-2"], R88 = CORRIDAS["8-8"], R104 = CORRIDAS["10-4"];

  function tamanos(r) {
    return r.tramos.map(function (t) { return t.cuenta; });
  }

  function menorTramo(r) { return Math.min.apply(null, tamanos(r)); }

  function mayorTramo(r) { return Math.max.apply(null, tamanos(r)); }

  /* Cuantas veces escribe el reparto la posicion p, y cuantas llamadas la
     tienen dentro de su rango. */
  function escrituras(r, p) {
    var c = 0;
    r.pasos.forEach(function (s) { if (s.escribe === p) { c = c + 1; } });
    return c;
  }

  function cubren(r, p) {
    var c = 0;
    r.llamadas.forEach(function (l) { if (p >= l.i && p < l.j) { c = c + 1; } });
    return c;
  }

  var POS = 5;

  function simular(params) {
    return CORRIDAS[params.clave].pasos;
  }

  /* --- El caso incorrecto, con cuatro ordenes ------------------------- */

  /* Los tramos base del reparto de [i, j), en el orden en que rangoPar los
     deja. Las politicas los reordenan; cada tramo se recorre por dentro con
     aux, de menor a mayor indice. */
  function tramosBase(i, j, u, acc) {
    if (j - i <= u) {
      acc.push({ i: i, j: j });
    } else {
      var m = i + Math.floor((j - i) / 2);
      tramosBase(i, m, u, acc);
      tramosBase(m, j, u, acc);
    }
    return acc;
  }

  function unoDeCadaDos(ts, desde) {
    var a = [], b = [], i;
    for (i = 0; i < ts.length; i = i + 1) {
      if (i % 2 === desde) { a.push(ts[i]); } else { b.push(ts[i]); }
    }
    return a.concat(b);
  }

  var POLITICAS = [
    { clave: "izquierda", rotulo: "de izquierda a derecha",
      ordenar: function (ts) { return ts.slice(); } },
    { clave: "derecha", rotulo: "de derecha a izquierda",
      ordenar: function (ts) { return ts.slice().reverse(); } },
    { clave: "alterna0", rotulo: "un tramo de cada dos, desde el primero",
      ordenar: function (ts) { return unoDeCadaDos(ts, 0); } },
    { clave: "alterna1", rotulo: "un tramo de cada dos, desde el segundo",
      ordenar: function (ts) { return unoDeCadaDos(ts, 1); } }
  ];

  /* llenarIncrementalPar(xs, inicial) con los tramos atendidos en el orden que
     diga la politica. Ninguna posicion la escriben dos tramos; lo que cambia
     es si xs(i - 1) ya esta escrito cuando la iteracion i lo lee. */
  function correrIncremental(n, u, politica) {
    var xs = [], i;
    for (i = 0; i < n; i = i + 1) { xs.push(0); }
    xs[0] = INICIAL;
    var ts = politica.ordenar(tramosBase(1, n, u, []));
    var lecturas = [];
    ts.forEach(function (t) {
      var k;
      for (k = t.i; k < t.j; k = k + 1) {
        var leido = xs[k - 1];
        xs[k] = leido + 1;
        lecturas.push({ tramo: rango(t.i, t.j), k: k, leido: leido, escrito: xs[k] });
      }
    });
    return {
      clave: politica.clave, rotulo: politica.rotulo,
      orden: ts.map(function (t) { return rango(t.i, t.j); }),
      xs: xs, lecturas: lecturas, enPos: xs[POS]
    };
  }

  var ORDENES = POLITICAS.map(function (p) {
    return correrIncremental(N_INC, U_INC, p);
  });

  /* La misma funcion con el umbral en el tamano del arreglo: el rango cabe en
     el tramo base y el recorrido queda en secuencia. */
  var SECUENCIAL = correrIncremental(N_INC, N_INC, POLITICAS[0]);

  var V_IZQ = ORDENES[0].enPos;
  var V_DER = ORDENES[1].enPos;
  var V_ALT = ORDENES[3].enPos;

  function distintos(lista) {
    var fuera = [];
    lista.forEach(function (x) { if (fuera.indexOf(x) < 0) { fuera.push(x); } });
    return fuera;
  }

  var VALORES_POS = distintos(ORDENES.map(function (o) { return o.enPos; }));

  /* La corrida que registra el deck, con las colecciones paralelas. */
  var CORRIDA_DECK = [3, 4, 5, 6, 7, 1, 1, 2, 3, 1];

  /* --- Las preguntas numericas --------------------------------------- */

  function opcionesParallelUmbralAlto() {
    return [
      { valor: R88.parallels, clave: "correcta",
        razon: "Ninguna. La prueba <code>j - i &lt;= umbralFor</code> da " +
          "8 &lt;= 8, así que <code>rangoPar(0, 8)</code> recorre el tramo " +
          "completo y nunca entra al <code>else</code>." },
      { valor: 1, clave: "una-de-entrada",
        razon: "Con el umbral en 8 el rango completo cabe en el tramo base, así " +
          "que no hay ninguna partición de entrada que contar." },
      { valor: R82.parallels, clave: "las-del-umbral-2",
        razon: "Con umbral 2 el tramo de ocho sí pasa del umbral y se parte tres " +
          "veces. El umbral decide cuándo se deja de partir." },
      { valor: R82.llamadas.length, clave: "llamadas-a-rangopar",
        razon: "Siete llamadas a <code>rangoPar</code> hace el reparto con umbral " +
          "2, contando las que se parten y las que recorren un tramo; con umbral " +
          "8 hay una sola." },
      { valor: R88.acciones, clave: "escrituras",
        razon: "Las escrituras las hace <code>accion</code>, una por posición, y " +
          "<code>parallel</code> solo reparte rangos." }
    ];
  }

  function opcionesTramos() {
    return [
      { valor: 2, clave: "ramas-del-primero",
        razon: "El primer <code>parallel</code> deja dos ramas, <code>[0, 4)</code> " +
          "y <code>[4, 8)</code>, y las dos pasan del umbral 2: cada una se " +
          "parte otra vez." },
      { valor: R82.tramos.length, clave: "correcta",
        razon: "Cuatro: <code>[0, 2)</code>, <code>[2, 4)</code>, " +
          "<code>[4, 6)</code> y <code>[6, 8)</code>. El contador de " +
          "<code>aux(i)</code> queda en 4." },
      { valor: R82.parallels, clave: "los-parallel",
        razon: "A <code>parallel</code> se le llama tres veces. Cada llamada deja " +
          "dos rangos, de modo que los tramos que caben en el umbral son uno " +
          "más." },
      { valor: R82.acciones, clave: "las-posiciones",
        razon: "Ocho son las posiciones del arreglo, y cada tramo base cubre dos " +
          "de ellas." },
      { valor: R82.llamadas.length, clave: "todas-las-llamadas",
        razon: "El total de llamadas a <code>rangoPar</code> es siete: tres se " +
          "parten y cuatro recorren un tramo." }
    ];
  }

  function opcionesIndicesPorTramo() {
    return [
      { valor: 4, clave: "la-mitad",
        razon: "Cuatro miden <code>[0, 4)</code> y <code>[4, 8)</code>, que " +
          "todavía pasan del umbral 2 y vuelven a partirse." },
      { valor: 1, clave: "hasta-un-indice",
        razon: "Eso supondría partir hasta dejar un índice por tramo. La " +
          "partición se detiene en cuanto el tramo cabe en el umbral, y dos " +
          "índices ya caben." },
      { valor: R82.tramos[0].cuenta, clave: "correcta",
        razon: "Dos. Los cuatro tramos son <code>[0, 2)</code>, " +
          "<code>[2, 4)</code>, <code>[4, 6)</code> y <code>[6, 8)</code>." },
      { valor: R82.acciones, clave: "todo-el-arreglo",
        razon: "Ocho son todas las posiciones, repartidas entre los cuatro " +
          "tramos base." }
    ];
  }

  function opcionesParallelUmbral2() {
    return [
      { valor: R82.tramos.length, clave: "los-tramos",
        razon: "El reparto deja cuatro tramos base. Cada <code>parallel</code> deja " +
          "dos rangos, así que con cuatro tramos las llamadas son tres." },
      { valor: 1, clave: "solo-la-de-arriba",
        razon: "El rango completo <code>[0, 8)</code> aporta una. Sus dos mitades " +
          "miden cuatro y también pasan del umbral, de modo que cada una vuelve " +
          "a partirse." },
      { valor: R82.llamadas.length, clave: "todas-las-llamadas",
        razon: "Siete es el total de llamadas a <code>rangoPar</code>, y cuatro " +
          "de ellas recorren su tramo sin llamar a <code>parallel</code>." },
      { valor: R82.parallels, clave: "correcta",
        razon: "Tres: una en <code>[0, 8)</code>, una en <code>[0, 4)</code> y " +
          "una en <code>[4, 8)</code>. El contador de la línea de " +
          "<code>parallel</code> queda en 3." },
      { valor: 2, clave: "los-niveles",
        razon: "La partición tiene dos niveles, y en el segundo se parten dos " +
          "rangos." }
    ];
  }

  function opcionesTramoMenor() {
    return [
      { valor: mayorTramo(R104), clave: "el-mayor",
        razon: "Tres miden <code>[2, 5)</code> y <code>[7, 10)</code>. Los " +
          "otros dos tramos, <code>[0, 2)</code> y <code>[5, 7)</code>, " +
          "recorren menos." },
      { valor: 4, clave: "el-umbral",
        razon: "Cuatro es el umbral. La partición no reparte tramos de ese " +
          "tamaño: parte mientras el rango lo pase, y <code>[0, 5)</code> queda " +
          "en 2 y 3." },
      { valor: 1, clave: "hasta-un-indice",
        razon: "Uno saldría de partir hasta dejar un índice por tramo. " +
          "<code>[0, 2)</code> ya cabe en el umbral y se recorre completo." },
      { valor: menorTramo(R104), clave: "correcta",
        razon: "Dos. Los cuatro tramos quedan de 2, 3, 2 y 3 índices, porque " +
          "<code>[0, 5)</code> se parte en <code>[0, 2)</code> y " +
          "<code>[2, 5)</code>." },
      { valor: 5, clave: "la-mitad-de-diez",
        razon: "Cinco mide <code>[0, 5)</code>, la mitad de diez. Ese rango pasa " +
          "del umbral y se parte otra vez." }
    ];
  }

  function opcionesEscriturasPos() {
    return [
      { valor: cubren(R82, POS), clave: "ramas-que-la-cubren",
        razon: "Tres llamadas tienen el 5 en su rango: <code>[0, 8)</code>, " +
          "<code>[4, 8)</code> y <code>[4, 6)</code>. Las dos primeras se parten " +
          "sin escribir nada." },
      { valor: 2, clave: "las-dos-ramas",
        razon: "Las dos ramas de un <code>parallel</code> reciben rangos sin " +
          "índices en común, <code>[4, 6)</code> y <code>[6, 8)</code>, de modo " +
          "que el 5 cae en una sola." },
      { valor: escrituras(R82, POS), clave: "correcta",
        razon: "Una sola vez, en el tramo <code>[4, 6)</code>. Esa es la " +
          "condición que hace correcto el reparto: cada iteración escribe en una " +
          "posición distinta." },
      { valor: R82.tramos.length, clave: "los-tramos",
        razon: "Cuatro son los tramos base del reparto. Cada posición cae en uno " +
          "solo, y la 5 cae en <code>[4, 6)</code>." }
    ];
  }

  /* --- Los items de opciones ----------------------------------------- */

  var ITEMS = [
    {
      expr: "paralelismo de tareas y paralelismo de datos",
      pregunta: "¿Qué distingue al paralelismo de datos?",
      cierre: "Una misma operación, aplicada en paralelo a pedazos distintos de " +
        "los datos. En llenarPar la operación es xs(i) = v y los pedazos son los " +
        "rangos en que rangoPar parte el arreglo.",
      opciones: [
        { txt: "Una misma operación se aplica en paralelo a diferentes pedazos de los datos.",
          correcta: true, larga: true },
        { txt: "Corren en paralelo operaciones distintas, cada una sobre el pedazo que le toque.",
          fallo: "Esa es la definición del paralelismo de tareas, el de la cocina que prepara entrada, plato fuerte y postre al mismo tiempo. En el reparto de datos la operación es una sola.",
          larga: true },
        { txt: "El reparto de datos pide un arreglo, y el de tareas sirve con cualquier estructura.",
          fallo: "La estructura no decide. rangoPar recorre un rango de índices y está escrito con parallel, que es el mecanismo del reparto de tareas; lo que cambia es si la operación es una o son varias.",
          larga: true },
        { txt: "El reparto de datos aprovecha varios núcleos, y el de tareas se queda en un hilo.",
          fallo: "Los dos reparten entre núcleos. llenarPar sale de parallel, igual que cualquier reparto de tareas.",
          larga: true }
      ]
    },
    {
      expr: "llenarPar: rangoPar(0, xs.length)(i => xs(i) = v)",
      pregunta: "¿Qué hace correcto este recorrido paralelo?",
      cierre: "Que las iteraciones son independientes: una no usa lo que otra " +
        "escribió. Por la regla 1 del modelo de memoria de la JVM, escribir en " +
        "posiciones distintas no pide sincronización.",
      opciones: [
        { txt: "Que las escrituras entran en el mismo orden en que las haría el recorrido secuencial.",
          fallo: "El orden de las ramas no está garantizado, y con v fijo tampoco hace falta: cualquier orden deja el mismo arreglo.",
          larga: true },
        { txt: "Que el umbral parte el arreglo en tramos del mismo tamaño, sin posiciones repetidas.",
          fallo: "Con diez posiciones y umbral 4 los tramos quedan de dos y de tres índices, y llenarPar sigue dejando v en todas las posiciones.",
          larga: true },
        { txt: "Que cada iteración escribe en una posición distinta y ninguna usa lo que otra escribió.",
          correcta: true, larga: true },
        { txt: "Que parallel espera a las dos ramas antes de devolver, y al volver el arreglo está completo.",
          fallo: "Eso vale para cualquier parallel. llenarIncrementalPar también espera a sus dos ramas y el arreglo que deja cambia de una corrida a otra.",
          larga: true },
        { txt: "Que aux recorre cada tramo base de izquierda a derecha, de menor a mayor índice.",
          fallo: "aux recorre así también en llenarIncrementalPar, donde el resultado se mueve. Dentro de un tramo el orden se conoce; entre tramos, no.",
          larga: true }
      ]
    },
    {
      expr: "llenarIncrementalPar(b, 3), diez posiciones y umbral 2",
      pregunta: "¿Qué valor queda en xs(5)?",
      cierre: "El main de la clase no pone un assert después de esta llamada, y " +
        "esa ausencia es el punto. La página deja " + VALORES_POS.join(", ") +
        " en xs(5) según el orden de los tramos.",
      opciones: [
        { txt: V_IZQ + ", el valor que deja el recorrido secuencial.",
          fallo: "Ese es el resultado del orden de izquierda a derecha, uno de los cuatro que corre la página. Nada obliga a las ramas a tomar ese orden.",
          larga: true },
        { txt: V_DER + ", porque la rama lee xs(4) cuando todavía está en cero.",
          fallo: "La página llega a ese valor en las dos corridas que atienden el tramo [5, 7) antes que [3, 5). En las otras dos la posición 4 ya tenía un valor escrito.",
          larga: true },
        { txt: V_ALT + ", el valor que deja el tramo [5, 7) cuando lee xs(4) a medio llenar.",
          fallo: "Así queda cuando los tramos se atienden de dos en dos empezando por el segundo. Es uno de los cuatro resultados que deja la página, y ninguno está garantizado.",
          larga: true },
        { txt: "Ninguno fijo: cambia con el orden en que corran las ramas.",
          correcta: true, larga: true }
      ]
    },
    {
      expr: "umbralFor = 10 con un arreglo de diez posiciones",
      pregunta: "llenarIncrementalPar deja [3,4,5,6,7,8,9,10,11,12] en todas las corridas. ¿Qué dice eso del código?",
      cierre: "Que el reparto desapareció. El umbral decide cuándo se deja de " +
        "partir, y en 10 el rango entero cabe en el tramo base; la dependencia " +
        "entre iteraciones sigue escrita donde estaba.",
      opciones: [
        { txt: "Que la dependencia entre iteraciones desapareció al subir el umbral a diez.",
          fallo: "xs(i) = xs(i - 1) + 1 sigue leyendo lo que escribe la iteración anterior. Lo que cambió es que ya nada corre al tiempo, así que el recorrido las ejecuta en orden.",
          larga: true },
        { txt: "Que ya no hay reparto: el rango entero se recorre en secuencia.",
          correcta: true, larga: true },
        { txt: "Que el umbral corrige la lectura adelantada de xs(i - 1) en las ramas.",
          fallo: "El umbral solo decide cuándo se deja de partir. Con el umbral de la clase, 256, un arreglo de mil posiciones vuelve a partirse y el resultado vuelve a moverse.",
          larga: true },
        { txt: "Que parallel pone las ramas en orden cuando el tramo pasa del umbral.",
          fallo: "parallel lanza las dos ramas y espera a las dos, sin ordenarlas. Con umbral 10 no se llama ni una vez, y de ahí sale el resultado fijo.",
          larga: true },
        { txt: "Que con ese umbral la función ya sirve tal como está escrita.",
          fallo: "Lo que queda es un recorrido en secuencia dentro de una función escrita para repartir. El arreglo de 10 000 posiciones del main volvería a partirse.",
          larga: true }
      ]
    },
    {
      expr: "la dependencia de datos entre iteraciones",
      pregunta: "¿En qué se diferencia esta falla de la condición de carrera de un contador compartido?",
      cierre: "En el contador compartido dos hilos actualizan la misma celda al " +
        "tiempo. Aquí cada posición tiene una sola iteración que la escribe, y " +
        "esa iteración lee una posición que otra todavía no escribió.",
      opciones: [
        { txt: "En nada: dos ramas actualizan xs(5) al tiempo, igual que dos hilos el contador.",
          fallo: "Los rangos de un parallel no comparten índices, de modo que xs(5) la escribe una sola iteración. El problema está en lo que esa iteración lee.",
          larga: true },
        { txt: "En que basta un synchronized alrededor de la escritura de xs(i) para arreglarla.",
          fallo: "Un candado ordena los accesos a una posición y no obliga a que el tramo [3, 5) corra antes que [5, 7). La dependencia queda como estaba.",
          larga: true },
        { txt: "En que aquí el resultado es determinista, y en el contador compartido no lo es.",
          fallo: "La página deja tres valores distintos en xs(5) según el orden de los tramos. El determinista con cualquier orden es llenarPar.",
          larga: true },
        { txt: "En que aquí el dato que se comparte es un arreglo, y en el contador una variable suelta.",
          fallo: "El tipo del dato no decide. Un arreglo también se corrompe cuando dos ramas escriben la misma posición, y aquí ninguna comparte posición con otra.",
          larga: true },
        { txt: "En que la falla está en la lectura: la iteración i depende de lo que escribe i - 1.",
          correcta: true, larga: true }
      ]
    }
  ];

  function verificar() {
    return {
      presets: PRESETS.map(function (p) {
        var r = CORRIDAS[p.clave];
        return p.rotulo + ": parallel " + r.parallels + ", tramos base " +
          r.tramos.length + " de " + tamanos(r).join("+") + " indices, acciones " +
          r.acciones + ", llamadas a rangoPar " + r.llamadas.length +
          ", pasos " + r.pasos.length;
      }),
      posicion5: "escrituras " + escrituras(R82, POS) + ", llamadas que la cubren " +
        cubren(R82, POS),
      secuencial: SECUENCIAL.xs.join(","),
      ordenes: ORDENES.map(function (o) {
        return o.rotulo + ": " + o.orden.join(" ") + " -> [" + o.xs.join(",") +
          "], xs(5) = " + o.enPos;
      }),
      valoresEnPos5: VALORES_POS,
      corridaDelDeck: CORRIDA_DECK.join(","),
      items: ITEMS.length,
      correctasPorIndice: ITEMS.map(function (it) {
        var idx = -1;
        it.opciones.forEach(function (o, i) { if (o.correcta) { idx = i; } });
        return idx;
      }),
      correctaEsLaMasLarga: ITEMS.map(function (it) {
        var largos = it.opciones.map(function (o) { return o.txt.length; });
        var max = Math.max.apply(null, largos);
        var idx = -1;
        it.opciones.forEach(function (o, i) { if (o.correcta) { idx = i; } });
        return largos[idx] === max;
      }),
      numericas: 6
    };
  }

  var API = {
    PRESETS: PRESETS, CODIGO: CODIGO, POLITICAS: POLITICAS, ITEMS: ITEMS,
    ORDENES: ORDENES, SECUENCIAL: SECUENCIAL, CORRIDA_DECK: CORRIDA_DECK,
    reparto: reparto, simular: simular, tramosBase: tramosBase,
    correrIncremental: correrIncremental,
    escrituras: escrituras, cubren: cubren,
    opcionesParallelUmbralAlto: opcionesParallelUmbralAlto,
    opcionesTramos: opcionesTramos,
    opcionesIndicesPorTramo: opcionesIndicesPorTramo,
    opcionesParallelUmbral2: opcionesParallelUmbral2,
    opcionesTramoMenor: opcionesTramoMenor,
    opcionesEscriturasPos: opcionesEscriturasPos,
    verificar: verificar
  };
  if (typeof module !== "undefined") { module.exports = API; }
  if (typeof document === "undefined") { return; }

  /* ================ la pagina ================ */

  var resueltos = 0;
  var fallados = 0;
  var acertadas = {};

  function cuentaAcertadas() {
    var n = 0, k;
    for (k in acertadas) {
      if (acertadas[k]) { n = n + 1; }
    }
    return n;
  }

  function marcar() {
    document.getElementById("marcador-items").textContent =
      "resueltos: " + resueltos + " de " + ITEMS.length +
      "    ·    opciones falladas: " + fallados +
      "    ·    cuentas acertadas: " + cuentaAcertadas() + " de 6";
    if (cuentaAcertadas() === 6 && resueltos === ITEMS.length) {
      document.getElementById("carta-cierre").classList.remove("bloqueado");
    }
  }

  function vigilar(idOpciones, idVeredicto, clave) {
    document.getElementById(idOpciones).addEventListener("click", function () {
      if (document.getElementById(idVeredicto).className.indexOf("bien") >= 0) {
        acertadas[clave] = true;
        marcar();
      }
    });
  }

  function construirPresets() {
    var caja = document.getElementById("presets");
    PRESETS.forEach(function (p) {
      var b = document.createElement("button");
      b.textContent = p.rotulo;
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(caja.children, function (x) {
          x.className = x.className.replace(" primario", "");
        });
        b.className = b.className + " primario";
        Motor.reiniciar({ clave: p.clave });
      });
      caja.appendChild(b);
    });
    caja.children[0].className = caja.children[0].className + " primario";
  }

  function pintarArreglo(caja, valores, escritas, actual) {
    caja.innerHTML = "";
    valores.forEach(function (v, i) {
      var c = document.createElement("div");
      var idx = document.createElement("span");
      c.className = "caja" + (escritas[i] ? " visitada" : "") +
        (i === actual ? " actual" : "");
      idx.className = "indice";
      idx.textContent = i;
      c.appendChild(idx);
      c.appendChild(document.createTextNode(escritas[i] ? String(v) : "·"));
      caja.appendChild(c);
    });
  }

  function pintarTraza(e) {
    var r = CORRIDAS[e.params.clave];
    var escritas = [], valores = [], i;
    for (i = 0; i < r.n; i = i + 1) { escritas.push(false); valores.push(0); }
    var m;
    for (m = 0; m < e.k; m = m + 1) {
      if (e.pasos[m].escribe !== null) {
        escritas[e.pasos[m].escribe] = true;
        valores[e.pasos[m].escribe] = VALOR;
      }
    }
    var actual = e.actual && e.actual.escribe !== null ? e.actual.escribe : -1;
    pintarArreglo(document.getElementById("arreglo-vivo"), valores, escritas, actual);

    document.getElementById("cuenta-par").textContent = e.conteos[LINEA_PARALLEL] || 0;
    document.getElementById("cuenta-tramos").textContent = e.conteos[LINEA_TRAMO] || 0;
    document.getElementById("cuenta-acciones").textContent = e.conteos[LINEA_ACCION] || 0;

    var pie = document.getElementById("pie-traza");
    if (!e.actual) {
      pie.textContent = "Avance paso a paso. El contador de cada línea dice " +
        "cuántas veces se evaluó, y el arreglo de abajo se llena con las " +
        "escrituras del tramo base.";
      return;
    }
    if (e.terminado) {
      pie.textContent = "Con n = " + r.n + " y umbral " + r.u + ": " +
        r.parallels + (r.parallels === 1 ? " llamada" : " llamadas") +
        " a parallel, " + r.tramos.length +
        (r.tramos.length === 1 ? " tramo base de " : " tramos base de ") +
        tamanos(r).join(" + ") + " índices y " + r.acciones +
        " posiciones escritas, una por iteración.";
      return;
    }
    pie.textContent = e.actual.nota;
  }

  function construirOrdenes() {
    var caja = document.getElementById("ordenes");
    var filas = [{
      rotulo: "en secuencia, con el umbral en 10",
      orden: SECUENCIAL.orden, xs: SECUENCIAL.xs
    }].concat(ORDENES);
    filas.forEach(function (f) {
      var bloque = document.createElement("div");
      var rot = document.createElement("div");
      var ord = document.createElement("div");
      var arr = document.createElement("div");
      bloque.className = "orden";
      rot.className = "rotulo-orden";
      rot.textContent = "Tramos atendidos " + f.rotulo;
      ord.className = "datos";
      ord.textContent = f.orden.join("  →  ");
      arr.className = "arreglo fila-arreglo";
      bloque.appendChild(rot);
      bloque.appendChild(ord);
      bloque.appendChild(arr);
      caja.appendChild(bloque);
      var escritas = f.xs.map(function () { return true; });
      pintarArreglo(arr, f.xs, escritas, POS);
    });
    document.getElementById("lectura-ordenes").innerHTML =
      "Los cuatro órdenes dejan <b>" + VALORES_POS.join("</b>, <b>") +
      "</b> en la posición 5. La corrida que registra la clase con las " +
      "colecciones paralelas deja <code>[" + CORRIDA_DECK.join(",") +
      "]</code>, un quinto arreglo.";
  }

  function rotar(lista, giro) {
    var corte = giro % lista.length;
    return lista.slice(corte).concat(lista.slice(0, corte));
  }

  function construirItems() {
    var caja = document.getElementById("items");
    ITEMS.forEach(function (item, indice) {
      var contenedor = document.createElement("div");
      var expr = document.createElement("div");
      var preg = document.createElement("div");
      var ops = document.createElement("div");
      var ver = document.createElement("div");
      contenedor.className = "item";
      expr.className = "expr";
      expr.textContent = item.expr;
      preg.className = "pregunta";
      preg.textContent = item.pregunta;
      ops.className = "opciones";
      ver.className = "veredicto";
      contenedor.appendChild(expr);
      contenedor.appendChild(preg);
      rotar(item.opciones, indice + 1).forEach(function (o) {
        var b = document.createElement("button");
        b.textContent = o.txt;
        if (o.larga) { b.className = "larga"; }
        b.addEventListener("click", function () {
          if (o.correcta) {
            b.className = b.className.replace(" errada", "") + " acertada";
            Array.prototype.forEach.call(ops.children, function (x) { x.disabled = true; });
            ver.className = "veredicto bien";
            ver.textContent = item.cierre;
            resueltos = resueltos + 1;
          } else {
            b.className = b.className + " errada";
            b.disabled = true;
            ver.className = "veredicto mal";
            ver.textContent = o.fallo;
            fallados = fallados + 1;
          }
          marcar();
        });
        ops.appendChild(b);
      });
      contenedor.appendChild(ops);
      contenedor.appendChild(ver);
      caja.appendChild(contenedor);
    });
  }

  construirPresets();
  construirOrdenes();
  construirItems();
  Motor.iniciar({
    codigo: CODIGO,
    simular: simular,
    chips: [
      { campo: "rango", rotulo: "rango" },
      { campo: "umbral", rotulo: "umbral", clase: "cuenta" },
      { campo: "m", rotulo: "mitad" },
      { campo: "k", rotulo: "índice" }
    ],
    paramsIniciales: { clave: PRESETS[0].clave },
    alPintar: pintarTraza
  });
  Motor.opcionesNumericas("opciones-par8", "veredicto-par8", opcionesParallelUmbralAlto);
  Motor.opcionesNumericas("opciones-tramos", "veredicto-tramos", opcionesTramos);
  Motor.opcionesNumericas("opciones-indices", "veredicto-indices", opcionesIndicesPorTramo);
  Motor.opcionesNumericas("opciones-par2", "veredicto-par2", opcionesParallelUmbral2);
  Motor.opcionesNumericas("opciones-menor", "veredicto-menor", opcionesTramoMenor);
  Motor.opcionesNumericas("opciones-pos", "veredicto-pos", opcionesEscriturasPos);
  vigilar("opciones-par8", "veredicto-par8", "par8");
  vigilar("opciones-tramos", "veredicto-tramos", "tramos");
  vigilar("opciones-indices", "veredicto-indices", "indices");
  vigilar("opciones-par2", "veredicto-par2", "par2");
  vigilar("opciones-menor", "veredicto-menor", "menor");
  vigilar("opciones-pos", "veredicto-pos", "pos");
  marcar();
})();
