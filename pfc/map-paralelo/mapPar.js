/* mapPar: el reparto de map sobre un arreglo y sobre un arbol inmutable.
   El codigo que se muestra es el de la sesion: mapSegmentoSec, mapSegmentoPar
   con su umbral y mapArbolPar con su match sobre Hoja y Nodo. Ninguna traza
   esta escrita a mano. La pagina corre la recursion y de ahi salen los rangos,
   las posiciones que quedan escritas, las llamadas a parallel y los niveles
   anidados; los dos arboles se recorren con el mismo codigo y su altura sale
   del recorrido.
   Los distractores son las confusiones que ocurren de verdad: leer el umbral
   como un tope inclusivo, contar los nodos internos por las hojas, pedirle a f
   la asociatividad que necesita reduce y tomar la altura por el logaritmo del
   numero de hojas. */
(function () {

  var TOPE_NIVEL = 20;

  var CODIGO = [
    { txt: "val umbralMap = 1024", num: null },
    { txt: "", num: null },
    { txt: "def mapSegmentoSec[A, B](xs: Array[A], ys: Array[B],", num: null, bloque: 1 },
    { txt: "                         i: Int, j: Int, f: A => B): Unit = {", num: null, bloque: 1 },
    { txt: "  def aux(k: Int): Unit =", num: null, bloque: 1 },
    { txt: "    if (k >= j) ()", num: null, bloque: 1 },
    { txt: "    else { ys(k) = f(xs(k)); aux(k + 1) }", num: 1, bloque: 1 },
    { txt: "  aux(i)", num: null, bloque: 1 },
    { txt: "}", num: null, bloque: 1 },
    { txt: "", num: null },
    { txt: "def mapSegmentoPar[A, B](xs: Array[A], ys: Array[B],", num: null, bloque: 2 },
    { txt: "                         i: Int, j: Int, f: A => B): Unit =", num: null, bloque: 2 },
    { txt: "  if (j - i < umbralMap) mapSegmentoSec(xs, ys, i, j, f)", num: 2, bloque: 2 },
    { txt: "  else {", num: null, bloque: 2 },
    { txt: "    val m = i + (j - i) / 2", num: 3, bloque: 2 },
    { txt: "    parallel(", num: 4, bloque: 2 },
    { txt: "      mapSegmentoPar(xs, ys, i, m, f),", num: null, bloque: 2 },
    { txt: "      mapSegmentoPar(xs, ys, m, j, f)", num: null, bloque: 2 },
    { txt: "    )", num: null, bloque: 2 },
    { txt: "  }", num: null, bloque: 2 },
    { txt: "", num: null },
    { txt: "sealed trait Arbol[+A]", num: null, bloque: 3 },
    { txt: "case class Hoja[+A](valor: A) extends Arbol[A]", num: null, bloque: 3 },
    { txt: "case class Nodo[+A](izq: Arbol[A], der: Arbol[A])", num: null, bloque: 3 },
    { txt: "  extends Arbol[A]", num: null, bloque: 3 },
    { txt: "", num: null },
    { txt: "def mapArbolPar[A, B](t: Arbol[A])(f: A => B): Arbol[B] =", num: null, bloque: 4 },
    { txt: "  t match {", num: null, bloque: 4 },
    { txt: "    case Hoja(v) => Hoja(f(v))", num: 5, bloque: 4 },
    { txt: "    case Nodo(l, r) =>", num: null, bloque: 4 },
    { txt: "      val (lp, rp) = parallel(mapArbolPar(l)(f),", num: 6, bloque: 4 },
    { txt: "                              mapArbolPar(r)(f))", num: null, bloque: 4 },
    { txt: "      Nodo(lp, rp)", num: 7, bloque: 4 },
    { txt: "  }", num: null, bloque: 4 }
  ];

  /* --- El reparto sobre un arreglo ----------------------------------- */

  function rango(i, j) {
    return "[" + i + ", " + j + ")";
  }

  /* Concordancia de numero, para que la traza no escriba "1 posicion(es)". */
  function cuantos(n, uno, varios) {
    return n + " " + (n === 1 ? uno : varios);
  }

  /* xs(k) = k y f = _ * 2, como en la corrida de la sesion. El recorrido
     devuelve los pasos, los contadores y el arreglo de salida, de modo que la
     pagina puede comprobar que coincide con el map secuencial. */
  function correrArreglo(n, umbral) {
    var xs = [];
    var ys = [];
    var pasos = [];
    var c = { parallel: 0, base: 0, escritas: 0, fondo: 0 };
    var i;
    for (i = 0; i < n; i = i + 1) { xs.push(i); ys.push(null); }

    function f(x) { return x * 2; }

    function anotar(linea, foco, accion, nivel) {
      pasos.push({
        linea: linea, foco: foco, accion: accion, nivel: nivel,
        pParallel: c.parallel, pBase: c.base,
        pEscritas: c.escritas, pFondo: c.fondo
      });
    }

    function par(i, j, nivel) {
      if (nivel > TOPE_NIVEL) { throw new Error("la recursion no termina con umbral " + umbral); }
      if (j - i < umbral) {
        c.base = c.base + 1;
        anotar(2, rango(i, j), "segmento base de " +
          cuantos(j - i, "posición", "posiciones") + ", en secuencia", nivel);
        var k;
        for (k = i; k < j; k = k + 1) {
          ys[k] = f(xs[k]);
          c.escritas = c.escritas + 1;
          anotar(1, rango(i, j), "ys(" + k + ") = " + ys[k], nivel);
        }
      } else {
        var m = i + Math.floor((j - i) / 2);
        c.parallel = c.parallel + 1;
        if (nivel + 1 > c.fondo) { c.fondo = nivel + 1; }
        anotar(3, rango(i, j), "m = " + m, nivel);
        anotar(4, rango(i, j), "reparte " + rango(i, m) + " y " + rango(m, j), nivel);
        par(i, m, nivel + 1);
        par(m, j, nivel + 1);
      }
    }

    par(0, n, 0);
    var esperado = xs.map(f);
    var coincide = ys.length === esperado.length &&
      ys.every(function (v, idx) { return v === esperado[idx]; });
    return { pasos: pasos, cuenta: c, ys: ys, coincide: coincide, n: n, umbral: umbral };
  }

  /* Con que umbral la particion se repite a si misma: el lado derecho vuelve a
     recibir el rango del padre cuando m queda en i. */
  function repiteRango(n, umbral) {
    var visto = null;
    function mirar(i, j, hondura) {
      if (hondura > TOPE_NIVEL || visto !== null) { return; }
      if (j - i < umbral) { return; }
      var m = i + Math.floor((j - i) / 2);
      if (m === i || m === j) { visto = { rango: rango(i, j), m: m }; return; }
      mirar(i, m, hondura + 1);
      mirar(m, j, hondura + 1);
    }
    mirar(0, n, 0);
    return visto;
  }

  /* --- El mismo reparto sobre un arbol inmutable --------------------- */

  function hoja(v) { return { tipo: "hoja", valor: v }; }
  function nodo(l, r) { return { tipo: "nodo", izq: l, der: r }; }

  var BALANCEADO = nodo(nodo(hoja(1), hoja(2)), nodo(hoja(3), hoja(4)));
  var DESBALANCEADO = nodo(hoja(1), nodo(hoja(2), nodo(hoja(3), hoja(4))));

  function mostrar(t) {
    return t.tipo === "hoja"
      ? "Hoja(" + t.valor + ")"
      : "Nodo(" + mostrar(t.izq) + ", " + mostrar(t.der) + ")";
  }

  function correrArbol(t) {
    var pasos = [];
    var c = { parallel: 0, base: 0, escritas: 0, fondo: 0 };

    function f(v) { return v + 10; }

    function anotar(linea, foco, accion, nivel) {
      pasos.push({
        linea: linea, foco: foco, accion: accion, nivel: nivel,
        pParallel: c.parallel, pBase: c.base,
        pEscritas: c.escritas, pFondo: c.fondo
      });
    }

    function mapArbol(t, nivel) {
      if (t.tipo === "hoja") {
        c.base = c.base + 1;
        c.escritas = c.escritas + 1;
        anotar(5, "Hoja(" + t.valor + ")", "Hoja(" + f(t.valor) + ")", nivel);
        return hoja(f(t.valor));
      }
      c.parallel = c.parallel + 1;
      if (nivel + 1 > c.fondo) { c.fondo = nivel + 1; }
      anotar(6, "Nodo con " + hojasDe(t) + " hojas", "reparte izq y der", nivel);
      var lp = mapArbol(t.izq, nivel + 1);
      var rp = mapArbol(t.der, nivel + 1);
      anotar(7, "Nodo con " + hojasDe(t) + " hojas", "Nodo(lp, rp) ya armado", nivel);
      return nodo(lp, rp);
    }

    var salida = mapArbol(t, 0);
    return {
      pasos: pasos, cuenta: c, salida: salida,
      texto: mostrar(salida), entrada: mostrar(t)
    };
  }

  function hojasDe(t) {
    return t.tipo === "hoja" ? 1 : hojasDe(t.izq) + hojasDe(t.der);
  }

  /* Cuantos repartos hay en un nivel dado del arbol de llamadas. */
  function repartosEnNivel(c, nivel) {
    return c.pasos.filter(function (p) {
      return p.linea === 4 && p.nivel === nivel;
    }).length;
  }

  /* --- Las corridas de las que salen todas las cifras ---------------- */

  var A_8_2 = correrArreglo(8, 2);
  var A_16_4 = correrArreglo(16, 4);
  var A_8_8 = correrArreglo(8, 8);
  var T_BAL = correrArbol(BALANCEADO);
  var T_DES = correrArbol(DESBALANCEADO);
  var UMBRAL_UNO = repiteRango(8, 1);

  var PRESETS = [
    { clave: "a82", rotulo: "arreglo n = 8, umbral 2", modo: "arreglo", n: 8, umbral: 2 },
    { clave: "a164", rotulo: "arreglo n = 16, umbral 4", modo: "arreglo", n: 16, umbral: 4 },
    { clave: "a88", rotulo: "arreglo n = 8, umbral 8", modo: "arreglo", n: 8, umbral: 8 },
    { clave: "tbal", rotulo: "árbol balanceado", modo: "arbol", forma: "balanceado" },
    { clave: "tdes", rotulo: "árbol desbalanceado", modo: "arbol", forma: "desbalanceado" }
  ];

  function simular(params) {
    if (params.modo === "arbol") {
      return (params.forma === "balanceado" ? T_BAL : T_DES).pasos;
    }
    return correrArreglo(params.n, params.umbral).pasos;
  }

  /* --- Carta 1: el primer reparto ------------------------------------ */

  function opcionesUmbralIgual() {
    return [
      { valor: 0, clave: "tope-inclusivo",
        razon: "Con la condición <code>j - i &lt;= umbralMap</code> el rango entero " +
          "sería un segmento base y no habría reparto. La del código es estricta: " +
          "8 - 0 no es menor que 8, así que la primera llamada se parte." },
      { valor: A_8_8.cuenta.parallel, clave: "correcta",
        razon: "Una. La primera llamada encuentra 8 - 0 y eso no es menor que el " +
          "umbral, de modo que calcula <code>m = 4</code> y reparte. Los dos " +
          "pedazos miden 4, que sí es menor que 8, y cada uno escribe en secuencia." },
      { valor: A_8_8.cuenta.base, clave: "cuenta-las-hojas",
        razon: "Dos son los segmentos base, [0, 4) y [4, 8). Las llamadas a " +
          "<code>parallel</code> son los repartos que los crean, y aquí hay uno solo." },
      { valor: A_8_2.cuenta.parallel, clave: "parte-hasta-el-fondo",
        razon: "Con umbral 2 el reparto llega a segmentos de una posición y hace siete " +
          "llamadas. Con umbral 8 se detiene en el segundo nivel." }
    ];
  }

  /* --- Carta 3: lo que el reparto deja sobre el arreglo -------------- */

  function opcionesSegmentosBase() {
    return [
      { valor: A_8_2.cuenta.base, clave: "correcta",
        razon: "Ocho segmentos base, uno por posición. Un segmento de tamaño 2 " +
          "todavía se parte, porque 2 no es menor que 2, y los dos pedazos de " +
          "tamaño 1 son los que llaman a <code>mapSegmentoSec</code>." },
      { valor: A_8_2.cuenta.parallel, clave: "nodos-por-hojas",
        razon: "Siete son las llamadas a <code>parallel</code>, los nodos que " +
          "reparten. Los segmentos base son las hojas de ese árbol, y un reparto " +
          "binario con siete nodos internos deja ocho hojas." },
      { valor: A_8_2.n / A_8_2.umbral, clave: "umbral-inclusivo",
        razon: "Cuatro segmentos quedarían si la recursión parara en tamaño 2. La " +
          "comparación es <code>j - i &lt; umbralMap</code>, de modo que con umbral " +
          "2 el tamaño 2 no alcanza para detenerla." },
      { valor: 1, clave: "tamano-por-cantidad",
        razon: "Uno es el tamaño de cada segmento base con este umbral. La pregunta " +
          "es cuántos hay, y la traza los enciende uno por uno sobre la línea del " +
          "<code>if</code>." }
    ];
  }

  function opcionesParallelOcho() {
    return [
      { valor: A_8_2.cuenta.base, clave: "hojas-por-nodos",
        razon: "Ocho son los segmentos base. Cada <code>parallel</code> parte un " +
          "rango en dos, así que para llegar a ocho pedazos bastan siete repartos." },
      { valor: A_8_2.cuenta.fondo, clave: "niveles-por-llamadas",
        razon: "Tres son los niveles de <code>parallel</code> anidados. En cada nivel " +
          "hay más de una llamada: una, dos y cuatro." },
      { valor: repartosEnNivel(A_8_2, A_8_2.cuenta.fondo - 1), clave: "solo-el-ultimo-nivel",
        razon: "Cuatro son los repartos del último nivel, los de [0, 2), [2, 4), " +
          "[4, 6) y [6, 8). Arriba de ellos quedan tres más." },
      { valor: A_8_2.cuenta.parallel, clave: "correcta",
        razon: "Siete, y la traza las cuenta en la línea de <code>parallel(</code>: " +
          "una en [0, 8), dos en el nivel siguiente y cuatro en el último." }
    ];
  }

  function opcionesNivelesAnidados() {
    return [
      { valor: A_8_2.cuenta.parallel, clave: "total-por-cadena",
        razon: "Siete es el total de llamadas. Lo que se pregunta es la cadena más " +
          "larga de <code>parallel</code> dentro de otro, y las cuatro del último " +
          "nivel están al mismo nivel entre sí." },
      { valor: 2, clave: "un-nivel-de-menos",
        razon: "Dos niveles dejan cuatro pedazos. Cada nivel duplica la cantidad, " +
          "así que para llegar a ocho hace falta uno más." },
      { valor: A_8_2.cuenta.fondo, clave: "correcta",
        razon: "Tres: el reparto de [0, 8), el de [0, 4) y el de [0, 2). Debajo del " +
          "tercero ya está el segmento que escribe, que no llama a " +
          "<code>parallel</code>." },
      { valor: A_8_2.cuenta.fondo + 1, clave: "cuenta-la-hoja",
        razon: "Cuatro es la altura del árbol de llamadas contando el segmento base " +
          "del final. Lo que se cuenta aquí son los repartos, y el segmento base " +
          "escribe en secuencia." }
    ];
  }

  /* --- Carta 4: la altura de cada arbol ------------------------------ */

  function opcionesAlturaBalanceado() {
    return [
      { valor: T_BAL.cuenta.base, clave: "cuenta-hojas",
        razon: "Cuatro son las hojas. La altura cuenta los <code>Nodo</code> del " +
          "camino más largo desde la raíz, y aquí ese camino pasa por dos." },
      { valor: T_BAL.cuenta.fondo, clave: "correcta",
        razon: "Dos, el <code>log2</code> de las cuatro hojas. La raíz reparte, cada hijo vuelve a " +
          "repartir y debajo ya están las hojas, de modo que ningún camino tiene " +
          "tres <code>Nodo</code>." },
      { valor: T_BAL.cuenta.parallel, clave: "todos-los-nodos",
        razon: "Tres son los <code>Nodo</code> del árbol, y también las llamadas a " +
          "<code>parallel</code> que hace el recorrido. La altura mira un camino, no " +
          "el total de nodos." },
      { valor: 1, clave: "solo-la-raiz",
        razon: "Uno es el reparto de la raíz. Debajo de cada hijo hay otro " +
          "<code>Nodo</code> que reparte antes de llegar a las hojas." }
    ];
  }

  function opcionesAlturaDesbalanceado() {
    return [
      { valor: T_DES.cuenta.fondo, clave: "correcta",
        razon: "Tres. <code>Hoja(1)</code> cuelga de la raíz, pero el camino hasta " +
          "<code>Hoja(4)</code> pasa por los tres <code>Nodo</code>, uno dentro del " +
          "otro, y ese es el que manda." },
      { valor: T_BAL.cuenta.fondo, clave: "sigue-el-logaritmo",
        razon: "Dos es la altura del árbol balanceado, y también <code>log2 4</code>. " +
          "El logaritmo vale cuando las hojas están repartidas por igual, y en este " +
          "árbol no lo están." },
      { valor: T_DES.cuenta.base, clave: "cuenta-hojas",
        razon: "Cuatro sería la altura si cada hoja colgara de su propio " +
          "<code>Nodo</code>. La primera cuelga de la raíz, de modo que el camino " +
          "más largo tiene tres repartos." },
      { valor: T_DES.cuenta.parallel + T_DES.cuenta.base, clave: "todo-el-arbol",
        razon: "Siete son todos los nodos del árbol, los tres <code>Nodo</code> y " +
          "las cuatro <code>Hoja</code>. La altura se mide sobre un camino." }
    ];
  }

  /* --- Carta 5: lo que decide sobre el reparto ----------------------- */

  var ITEMS = [
    {
      expr: "mapSegmentoPar(xs, ys, 0, n, f)",
      pregunta: "¿Tiene que ser f asociativa para que el reparto dé lo mismo que el map secuencial?",
      cierre: "No. f se aplica a un elemento cada vez y ningún elemento depende del " +
        "resultado de otro, de modo que cómo se agrupe el rango no cambia qué valor " +
        "queda en cada posición de ys.",
      opciones: [
        { txt: "sí: el reparto cambia el orden en que se agrupan las operaciones, y sin asociatividad el resultado depende de ese agrupamiento",
          fallo: "Esa es la precondición de reduce, donde cada paso combina dos resultados parciales y el agrupamiento se ve en el valor final. En map no hay fase de combinación: cada posición de salida la calcula una aplicación de f.", larga: true },
        { txt: "sí, aunque solo cuando n es impar: ahí las dos mitades quedan de tamaños distintos y el agrupamiento deja de ser simétrico",
          fallo: "Las mitades desiguales cambian cuántas posiciones escribe cada rama, no qué valor queda en cada una. ys(k) sale de f(xs(k)) sin importar cómo se partió el rango.", larga: true },
        { txt: "no: f recibe un elemento y devuelve otro, así que el orden de las aplicaciones no cambia el arreglo de salida",
          correcta: true, larga: true },
        { txt: "no, porque lo que se le pide a f es que sea conmutativa, condición más débil que cumple cualquier función de un argumento",
          fallo: "Conmutatividad y asociatividad son propiedades de una operación de dos argumentos. A f se le pasa uno solo, de modo que ninguna de las dos se le puede exigir.", larga: true }
      ]
    },
    {
      expr: "parallel(mapSegmentoPar(xs, ys, i, m, f),\n         mapSegmentoPar(xs, ys, m, j, f))",
      pregunta: "Las dos ramas escriben en el mismo ys. ¿Qué hace que no se estorben?",
      cierre: "Los rangos [i, m) y [m, j) no se solapan, así que cada posición de ys la " +
        "escribe una sola rama. La regla del modelo de memoria dice que escrituras en " +
        "posiciones distintas no requieren sincronización, y de ahí sale que el reparto " +
        "sea correcto.",
      opciones: [
        { txt: "que los rangos [i, m) y [m, j) no se solapan: cada posición de ys queda a cargo de una sola rama",
          correcta: true, larga: true },
        { txt: "que cada rama recibe su propia copia de ys y, al volver de parallel, las dos copias se pegan en el orden de los índices",
          fallo: "ys se crea una vez, antes del primer reparto, y las dos ramas reciben la misma referencia. Lo que las separa son los índices con que entra cada una.", larga: true },
        { txt: "que parallel arranca la segunda rama cuando la primera termina de escribir, de modo que nunca hay dos escrituras al mismo tiempo",
          fallo: "Entonces no quedaría paralelismo: parallel lanza las dos y espera a las dos. Las escrituras ocurren a la vez, en posiciones distintas.", larga: true },
        { txt: "que cada asignación a ys(k) ocurre dentro de una sección sincronizada, que la biblioteca pide y libera posición por posición",
          fallo: "No hay bloqueo en el código, y por eso repartir no cuesta más que lanzar las tareas. La corrección viene de los rangos disjuntos.", larga: true }
      ]
    },
    {
      expr: "val umbralMap = 1",
      pregunta: "¿Qué hace mapSegmentoPar con ese umbral?",
      cierre: "La recursión no termina. En un rango de una posición, (j - i) / 2 da 0 y m " +
        "queda igual a i, así que la segunda rama vuelve a llamar con el rango del padre.",
      opciones: [
        { txt: "cada posición queda en su propio segmento base y el reparto lanza una tarea por cada escritura",
          fallo: "Eso es lo que hace el umbral 2, el primer preset de la traza. Con umbral 1 la condición j - i < 1 solo es verdadera en un rango vacío.", larga: true },
        { txt: "el arreglo entero se escribe en secuencia, porque con umbral 1 la condición del if es verdadera desde la primera llamada",
          fallo: "La condición es verdadera cuando el segmento mide menos que el umbral, y ningún segmento con elementos mide menos de 1. La primera llamada entra por el else.", larga: true },
        { txt: "el resultado es el mismo y lo único que sube es el tiempo, por el costo de crear tantas tareas de una posición",
          fallo: "Con umbrales pequeños el costo de crear tareas pesa más, y eso se compara entre el umbral 2 y el 8. Con 1 no hay tiempo que medir, porque la llamada no devuelve.", larga: true },
        { txt: "la recursión no termina: en un rango de una posición m queda igual a i y la segunda rama repite el rango del padre",
          correcta: true, larga: true }
      ]
    },
    {
      expr: "mapArbolPar(t)(_ + 10)",
      pregunta: "¿Por qué el árbol balanceado alcanza profundidad logarítmica sin umbral, y qué se pierde con uno desbalanceado?",
      cierre: "Cada Nodo reparte, de modo que la profundidad es la altura del árbol. Con las " +
        "hojas repartidas por igual la altura es log2 de su número; en el desbalanceado los tres " +
        "repartos quedan uno dentro de otro y la altura sube a 3 con las mismas cuatro hojas.",
      opciones: [
        { txt: "porque el match sobre Hoja y Nodo corta antes que una comparación de índices, y en el desbalanceado ese match tiene que probar más casos antes de dar con el que aplica",
          fallo: "El match mira el constructor del nodo y cuesta lo mismo en los dos árboles. Lo que cambia es cuántos Nodo hay en el camino más largo desde la raíz.", larga: true },
        { txt: "porque cada Nodo reparte y la profundidad es la altura: repartidas por igual, la altura es log2 del número de hojas, y desbalanceado llega a 3",
          correcta: true, larga: true },
        { txt: "porque el balanceado tiene menos Nodo que el desbalanceado, así que hace menos llamadas a parallel y cada una abarca más hojas",
          fallo: "Los dos tienen tres Nodo y la página cuenta tres llamadas a parallel en los dos. El trabajo es el mismo y lo que cambia es la altura.", larga: true },
        { txt: "porque parallel reparte las hojas entre los núcleos disponibles, y en el desbalanceado quedan hojas que ningún núcleo alcanza a tomar",
          fallo: "parallel recibe dos expresiones y no sabe nada de hojas ni de núcleos. Las cuatro hojas se visitan en los dos árboles, solo que unas quedan más lejos de la raíz.", larga: true }
      ]
    },
    {
      expr: "f tarda milisegundos en cada elemento",
      pregunta: "¿Qué cambia en la decisión de repartir?",
      cierre: "El reparto rinde con arreglos cortos. Lo que hay que amortizar es el costo de " +
        "lanzar la tarea, y con f costosa pocos elementos ya lo pagan, de modo que el " +
        "umbral puede bajar.",
      opciones: [
        { txt: "nada, porque el costo de f entra igual en las dos versiones y lo que decide el reparto es cuántos elementos tiene el arreglo",
          fallo: "El costo de f entra igual en el trabajo, y ahí está el punto: lo que decide es cuánto trabajo lleva cada tarea lanzada, no cuántos elementos hay en total.", larga: true },
        { txt: "el umbral conviene más alto, para que cada segmento base lleve más elementos y amortice entre todos ellos el costo de f",
          fallo: "Lo que hay que amortizar es el costo de lanzar la tarea. Con f costosa un segmento corto ya lo paga, así que el umbral puede bajar en vez de subir.", larga: true },
        { txt: "el reparto rinde con arreglos cortos, porque cada segmento base lleva trabajo de sobra para pagar lo que cuesta lanzar la tarea",
          correcta: true, larga: true },
        { txt: "la profundidad baja, porque las dos ramas de parallel se esperan menos entre sí cuando cada una tarda más en su mitad",
          fallo: "La profundidad del reparto es la altura del árbol de llamadas y no depende de lo que cueste f. Con f más costosa cada nivel tarda más y la altura es la misma.", larga: true }
      ]
    }
  ];

  /* --- Lo que la corrida en node tiene que mostrar ------------------- */

  function resumenArreglo(c) {
    return "n = " + c.n + ", umbral " + c.umbral + ": parallel " + c.cuenta.parallel +
      ", segmentos base " + c.cuenta.base + ", posiciones escritas " + c.cuenta.escritas +
      ", niveles anidados " + c.cuenta.fondo + ", pasos " + c.pasos.length +
      ", coincide con el map secuencial: " + (c.coincide ? "sí" : "no");
  }

  function resumenArbol(nombre, c) {
    return nombre + ": parallel " + c.cuenta.parallel + ", hojas " + c.cuenta.base +
      ", altura " + c.cuenta.fondo + ", pasos " + c.pasos.length + ", salida " + c.texto;
  }

  function verificar() {
    return {
      arreglo: [resumenArreglo(A_8_2), resumenArreglo(A_16_4), resumenArreglo(A_8_8)],
      umbralUno: UMBRAL_UNO === null
        ? "con umbral 1 ninguna partición se repite"
        : "con umbral 1 la partición de " + UMBRAL_UNO.rango + " da m = " +
          UMBRAL_UNO.m + ", de modo que una rama repite el rango del padre",
      arboles: [resumenArbol("balanceado", T_BAL), resumenArbol("desbalanceado", T_DES)],
      numericas: {
        parallelConUmbralIgualAN: A_8_8.cuenta.parallel,
        segmentosBaseConUmbral2: A_8_2.cuenta.base,
        parallelConUmbral2: A_8_2.cuenta.parallel,
        nivelesAnidadosConUmbral2: A_8_2.cuenta.fondo,
        alturaBalanceado: T_BAL.cuenta.fondo,
        alturaDesbalanceado: T_DES.cuenta.fondo
      },
      items: ITEMS.length
    };
  }

  var API = {
    CODIGO: CODIGO, PRESETS: PRESETS, ITEMS: ITEMS,
    A_8_2: A_8_2, A_16_4: A_16_4, A_8_8: A_8_8,
    T_BAL: T_BAL, T_DES: T_DES, UMBRAL_UNO: UMBRAL_UNO,
    correrArreglo: correrArreglo, correrArbol: correrArbol,
    repiteRango: repiteRango, mostrar: mostrar, simular: simular,
    opcionesUmbralIgual: opcionesUmbralIgual,
    opcionesSegmentosBase: opcionesSegmentosBase,
    opcionesParallelOcho: opcionesParallelOcho,
    opcionesNivelesAnidados: opcionesNivelesAnidados,
    opcionesAlturaBalanceado: opcionesAlturaBalanceado,
    opcionesAlturaDesbalanceado: opcionesAlturaDesbalanceado,
    verificar: verificar
  };
  if (typeof module !== "undefined") { module.exports = API; }
  if (typeof document === "undefined") { return; }

  /* ================ la pagina ================ */

  var acertadas = {};
  var resueltos = 0;
  var fallados = 0;

  function cuentaAcertadas() {
    var n = 0;
    var k;
    for (k in acertadas) {
      if (acertadas[k]) { n = n + 1; }
    }
    return n;
  }

  function marcar() {
    document.getElementById("marcador-items").textContent =
      "resueltos: " + resueltos + " de " + ITEMS.length +
      "    ·    opciones falladas: " + fallados;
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
        Motor.reiniciar(p);
      });
      caja.appendChild(b);
    });
    caja.children[0].className = caja.children[0].className + " primario";
  }

  function rotulosDe(params) {
    if (params.modo === "arbol") {
      document.getElementById("rot-base").textContent = "hojas";
      document.getElementById("rot-escritas").textContent = "valores de f calculados";
      document.getElementById("rot-fondo").textContent = "altura del árbol";
    } else {
      document.getElementById("rot-base").textContent = "segmentos base";
      document.getElementById("rot-escritas").textContent = "posiciones escritas";
      document.getElementById("rot-fondo").textContent = "niveles de parallel anidados";
    }
  }

  function llamada(params) {
    if (params.modo === "arbol") {
      var t = params.forma === "balanceado" ? T_BAL : T_DES;
      return "mapArbolPar(" + t.entrada + ")(_ + 10)";
    }
    return "mapSegmentoPar(xs, ys, 0, " + params.n + ", _ * 2) con umbralMap = " +
      params.umbral + ", sobre xs = Array.tabulate(" + params.n + ")(i => i)";
  }

  function pintarCuentas(e) {
    var a = e.actual;
    rotulosDe(e.params);
    document.getElementById("ver-llamada").textContent = llamada(e.params);
    document.getElementById("cuenta-parallel").textContent = a ? a.pParallel : 0;
    document.getElementById("cuenta-base").textContent = a ? a.pBase : 0;
    document.getElementById("cuenta-escritas").textContent = a ? a.pEscritas : 0;
    document.getElementById("cuenta-fondo").textContent = a ? a.pFondo : 0;
    var pie = document.getElementById("pie-traza");
    if (!a) {
      pie.textContent = "Avance paso a paso y siga los rangos: cada reparto deja dos " +
        "rangos que no se solapan, y el segmento base escribe las posiciones que le toca.";
      return;
    }
    if (e.terminado && e.params.modo === "arbol") {
      var t = e.params.forma === "balanceado" ? T_BAL : T_DES;
      pie.textContent = "Salida: " + t.texto + ". Los " + t.cuenta.parallel +
        " Nodo reparten y las " + t.cuenta.base + " Hoja aplican f. La profundidad " +
        "es el camino más largo desde la raíz, con " +
        cuantos(t.cuenta.fondo, "Nodo", "Nodo") + "."
      return;
    }
    if (e.terminado) {
      var c = correrArreglo(e.params.n, e.params.umbral);
      pie.textContent = "ys = [" + c.ys.join(", ") + "]. " +
        cuantos(c.cuenta.parallel, "llamada", "llamadas") + " a parallel, " +
        cuantos(c.cuenta.base, "segmento base", "segmentos base") + " de " +
        cuantos(c.n / c.cuenta.base, "posición", "posiciones") + " y " +
        cuantos(c.cuenta.escritas, "posición escrita", "posiciones escritas") +
        ", con " + cuantos(c.cuenta.fondo, "nivel anidado", "niveles anidados") + ".";
      return;
    }
    pie.textContent = "Nivel " + a.nivel + ", " + a.foco + ": " + a.accion + ".";
  }

  function pintarLecturaArboles() {
    document.getElementById("lectura-arboles").innerHTML =
      "Los dos árboles llevan las mismas cuatro hojas, y el recorrido hace en los dos " +
      "<b>" + T_BAL.cuenta.parallel + "</b> llamadas a parallel y <b>" +
      T_BAL.cuenta.base + "</b> aplicaciones de f. La altura es <b>" +
      T_BAL.cuenta.fondo + "</b> en el balanceado y <b>" + T_DES.cuenta.fondo +
      "</b> en el desbalanceado.";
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
  construirItems();
  pintarLecturaArboles();
  Motor.iniciar({
    codigo: CODIGO,
    simular: simular,
    chips: [
      { campo: "foco", rotulo: "rango o nodo" },
      { campo: "accion", rotulo: "qué hace" },
      { campo: "nivel", rotulo: "nivel", clase: "cuenta" }
    ],
    paramsIniciales: PRESETS[0],
    alPintar: pintarCuentas
  });
  Motor.opcionesNumericas("opciones-primer-reparto", "veredicto-primer-reparto", opcionesUmbralIgual);
  Motor.opcionesNumericas("opciones-base", "veredicto-base", opcionesSegmentosBase);
  Motor.opcionesNumericas("opciones-parallel", "veredicto-parallel", opcionesParallelOcho);
  Motor.opcionesNumericas("opciones-niveles", "veredicto-niveles", opcionesNivelesAnidados);
  Motor.opcionesNumericas("opciones-altura-bal", "veredicto-altura-bal", opcionesAlturaBalanceado);
  Motor.opcionesNumericas("opciones-altura-des", "veredicto-altura-des", opcionesAlturaDesbalanceado);
  vigilar("opciones-primer-reparto", "veredicto-primer-reparto", "primer");
  vigilar("opciones-base", "veredicto-base", "base");
  vigilar("opciones-parallel", "veredicto-parallel", "parallel");
  vigilar("opciones-niveles", "veredicto-niveles", "niveles");
  vigilar("opciones-altura-bal", "veredicto-altura-bal", "alturabal");
  vigilar("opciones-altura-des", "veredicto-altura-des", "alturades");
  marcar();
})();
