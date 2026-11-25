/* mergeSort paralelo: las dos mitades con parallel y la mezcla en secuencial.
   El codigo del panel es el de la sesion de paralelismo de tareas. La pagina
   corre mergeSortPar(profMax)(0)(List(5, 3, 8, 1, 9, 2, 7, 4)) con profMax = 0,
   1, 2 y 3. De esa corrida salen el arbol de llamadas paso a paso, los
   contadores de cada linea, los tamanos que llegan a mergeSortSec y la tabla de
   la mezcla final. Las comparaciones se cuentan corriendo merge. */
(function () {

  var LISTA = [5, 3, 8, 1, 9, 2, 7, 4];
  var PRESETS = [0, 1, 2, 3];

  var CODIGO = [
    { txt: "// mergeSort divide a la mitad, ordena las dos mitades y las mezcla", num: null },
    { txt: "// partir(xs) entrega los n/2 primeros y el resto", num: null },
    { txt: "", num: null },
    { txt: "def merge(xs: List[Int], ys: List[Int]): List[Int] = {", num: null },
    { txt: "  def aux(as: List[Int], bs: List[Int], acc: List[Int]): List[Int] =", num: null },
    { txt: "    if (as.isEmpty) acc.reverse ::: bs", num: 1, bloque: 1 },
    { txt: "    else if (bs.isEmpty) acc.reverse ::: as", num: 2, bloque: 1 },
    { txt: "    else if (as.head <= bs.head) aux(as.tail, bs, as.head :: acc)", num: 3, bloque: 1 },
    { txt: "    else aux(as, bs.tail, bs.head :: acc)", num: 4, bloque: 1 },
    { txt: "  aux(xs, ys, Nil)", num: 5, bloque: 1 },
    { txt: "}", num: null },
    { txt: "", num: null },
    { txt: "def mergeSortSec(xs: List[Int]): List[Int] =", num: null },
    { txt: "  if (xs.isEmpty || xs.tail.isEmpty) xs", num: 6, bloque: 2 },
    { txt: "  else {", num: null },
    { txt: "    val (izq, der) = partir(xs)", num: 7, bloque: 2 },
    { txt: "    merge(mergeSortSec(izq), mergeSortSec(der))", num: 8, bloque: 2 },
    { txt: "  }", num: null },
    { txt: "", num: null },
    { txt: "def mergeSortPar(profMax: Int)(prof: Int)(xs: List[Int]): List[Int] =", num: null },
    { txt: "  if (xs.isEmpty || xs.tail.isEmpty) xs", num: 9, bloque: 3 },
    { txt: "  else if (prof >= profMax) mergeSortSec(xs)", num: 10, bloque: 3 },
    { txt: "  else {", num: null },
    { txt: "    val (izq, der) = partir(xs)", num: 11, bloque: 3 },
    { txt: "    val (izqOrd, derOrd) = parallel(", num: 12, bloque: 3 },
    { txt: "      mergeSortPar(profMax)(prof + 1)(izq),", num: null },
    { txt: "      mergeSortPar(profMax)(prof + 1)(der)", num: null },
    { txt: "    )", num: null },
    { txt: "    merge(izqOrd, derOrd)", num: 13, bloque: 3 },
    { txt: "  }", num: null }
  ];

  function texto(xs) {
    return "[" + xs.join(", ") + "]";
  }

  /* --- El algoritmo, escrito una sola vez -----------------------------
     merge avisa de cada paso por el parametro emitir, de modo que la traza de
     la pagina, los contadores y la tabla de la mezcla final salen de la misma
     corrida y no de tres cuentas separadas. */

  function partir(xs) {
    var m = Math.floor(xs.length / 2);
    return [xs.slice(0, m), xs.slice(m)];
  }

  function merge(xs, ys, emitir) {
    emitir({ tipo: "entra", as: xs, bs: ys, acc: [] });
    function aux(as, bs, acc) {
      if (as.length === 0) {
        emitir({ tipo: "izq-vacia", as: as, bs: bs, acc: acc });
        return acc.slice().reverse().concat(bs);
      }
      if (bs.length === 0) {
        emitir({ tipo: "der-vacia", as: as, bs: bs, acc: acc });
        return acc.slice().reverse().concat(as);
      }
      if (as[0] <= bs[0]) {
        emitir({ tipo: "izq", as: as, bs: bs, acc: acc, sale: as[0] });
        return aux(as.slice(1), bs, [as[0]].concat(acc));
      }
      emitir({ tipo: "der", as: as, bs: bs, acc: acc, sale: bs[0] });
      return aux(as, bs.slice(1), [bs[0]].concat(acc));
    }
    return aux(xs, ys, []);
  }

  function nada() { return; }

  function ordenarSec(xs) {
    if (xs.length <= 1) { return xs; }
    var p = partir(xs);
    return merge(ordenarSec(p[0]), ordenarSec(p[1]), nada);
  }

  /* Niveles de division y nodos del arbol: los dos aparecen como distractores
     de las preguntas que cuentan llamadas a parallel. */
  function niveles(xs) {
    if (xs.length <= 1) { return 0; }
    var p = partir(xs);
    return 1 + Math.max(niveles(p[0]), niveles(p[1]));
  }

  function nodos(xs) {
    if (xs.length <= 1) { return 1; }
    var p = partir(xs);
    return 1 + nodos(p[0]) + nodos(p[1]);
  }

  var NIVELES = niveles(LISTA);
  var NODOS = nodos(LISTA);
  var MITADES = partir(LISTA);
  var ORDENADAS = [ordenarSec(MITADES[0]), ordenarSec(MITADES[1])];

  /* --- La traza: mergeSortPar(profMax)(0)(LISTA) ---------------------- */

  function correr(profMax) {
    var pasos = [];
    var cuenta = { par: 0, cota: 0, sec: 0, cmp: 0 };

    function anotar(linea, llamada, prof, xs, reparto, que) {
      pasos.push({
        linea: linea, llamada: llamada, prof: prof,
        segmento: texto(xs), largo: xs.length,
        reparto: reparto, que: que,
        par: cuenta.par, cota: cuenta.cota, sec: cuenta.sec, cmp: cuenta.cmp
      });
    }

    function mezclar(as, bs, prof) {
      return merge(as, bs, function (e) {
        if (e.tipo === "entra") {
          anotar(5, "merge", prof, e.as.concat(e.bs), "mezcla",
            "merge de " + texto(e.as) + " con " + texto(e.bs) +
            ": el acumulador arranca vacío y se va llenando al revés");
          return;
        }
        if (e.tipo === "izq-vacia") {
          anotar(1, "merge", prof, e.bs, "mezcla",
            "la mitad izquierda se agotó, de modo que el resto de la derecha, " +
            texto(e.bs) + ", sale sin comparar");
          return;
        }
        if (e.tipo === "der-vacia") {
          anotar(2, "merge", prof, e.as, "mezcla",
            "la mitad derecha se agotó, de modo que el resto de la izquierda, " +
            texto(e.as) + ", sale sin comparar");
          return;
        }
        cuenta.cmp = cuenta.cmp + 1;
        if (e.tipo === "izq") {
          anotar(3, "merge", prof, e.as.concat(e.bs), "mezcla",
            "comparación " + cuenta.cmp + ": " + e.as[0] + " <= " + e.bs[0] +
            ", sale " + e.sale + " de la izquierda");
          return;
        }
        anotar(4, "merge", prof, e.as.concat(e.bs), "mezcla",
          "comparación " + cuenta.cmp + ": " + e.as[0] + " > " + e.bs[0] +
          ", sale " + e.sale + " de la derecha");
      });
    }

    function mergeSortSec(xs, prof) {
      cuenta.sec = cuenta.sec + 1;
      var base = xs.length <= 1;
      anotar(6, "mergeSortSec", prof, xs, "secuencial",
        base
          ? "mergeSortSec sobre " + texto(xs) + ": con un solo elemento la lista " +
            "ya está ordenada y vuelve tal cual"
          : "mergeSortSec sobre " + texto(xs) + ": tiene más de un elemento, " +
            "hay que partirla");
      if (base) { return xs; }
      var p = partir(xs);
      anotar(7, "mergeSortSec", prof, xs, "secuencial",
        "partir " + texto(xs) + " entrega " + texto(p[0]) + " y " + texto(p[1]) +
        ", y las dos se ordenan una después de la otra");
      var izq = mergeSortSec(p[0], prof);
      var der = mergeSortSec(p[1], prof);
      anotar(8, "mergeSortSec", prof, xs, "secuencial",
        "las dos mitades ordenadas, " + texto(izq) + " y " + texto(der) +
        ", entran a merge");
      return mezclar(izq, der, prof);
    }

    function mergeSortPar(prof, xs) {
      var base = xs.length <= 1;
      var rotulo = "mergeSortPar(" + profMax + ")(" + prof + ")";
      anotar(9, rotulo, prof, xs, base ? "caso base" : "decide",
        base
          ? rotulo + " sobre " + texto(xs) + ": una lista de un elemento vuelve " +
            "tal cual y no se reparte nada"
          : rotulo + " sobre " + texto(xs) + ": " + xs.length +
            " elementos, falta decidir si se reparte");
      if (base) { return xs; }
      if (prof >= profMax) {
        cuenta.cota = cuenta.cota + 1;
        anotar(10, rotulo, prof, xs, "cota",
          "prof = " + prof + " alcanzó profMax = " + profMax + ", de modo que " +
          texto(xs) + " se ordena con mergeSortSec y el reparto termina aquí");
        return mergeSortSec(xs, prof);
      }
      var p = partir(xs);
      anotar(11, rotulo, prof, xs, "parte",
        "partir " + texto(xs) + " entrega " + texto(p[0]) + " y " + texto(p[1]));
      cuenta.par = cuenta.par + 1;
      anotar(12, rotulo, prof, xs, "parallel",
        "llamada a parallel número " + cuenta.par + ": " + texto(p[0]) + " y " +
        texto(p[1]) + " se ordenan al tiempo, cada una con prof = " + (prof + 1));
      var izqOrd = mergeSortPar(prof + 1, p[0]);
      var derOrd = mergeSortPar(prof + 1, p[1]);
      anotar(13, rotulo, prof, xs, "mezcla",
        "vuelven las dos mitades ordenadas, " + texto(izqOrd) + " y " +
        texto(derOrd) + ", y la mezcla las junta en secuencial");
      return mezclar(izqOrd, derOrd, prof);
    }

    var salida = mergeSortPar(0, LISTA);
    pasos.forEach(function (p) { p.salida = texto(salida); });
    return pasos;
  }

  function simular(params) {
    return correr(params.profMax);
  }

  /* --- Lo que queda al final de cada corrida -------------------------- */

  function resumen(profMax) {
    var pasos = correr(profMax);
    var c = {};
    var tamanos = {};
    var hojas = 0;
    pasos.forEach(function (p) {
      c[p.linea] = (c[p.linea] || 0) + 1;
      if (p.linea === 10) { tamanos[p.largo] = true; }
      if (p.linea === 9 && p.reparto === "caso base") { hojas = hojas + 1; }
    });
    var lista = Object.keys(tamanos).map(Number).sort(function (a, b) { return a - b; });
    return {
      profMax: profMax,
      par: c[12] || 0,
      cota: c[10] || 0,
      sec: c[6] || 0,
      mezclas: c[5] || 0,
      cmp: (c[3] || 0) + (c[4] || 0),
      hojas: hojas,
      tamanos: lista,
      rotuloTamanos: lista.length === 0 ? "ninguna" : lista.join(" y "),
      pasos: pasos.length,
      salida: pasos[pasos.length - 1].salida
    };
  }

  var RESUMEN = PRESETS.map(resumen);

  function de(profMax) {
    var fila = RESUMEN[0];
    RESUMEN.forEach(function (r) { if (r.profMax === profMax) { fila = r; } });
    return fila;
  }

  /* Como se lee una corrida, con la concordancia que pide cada caso. */
  function fraseParallel(r) {
    if (r.par === 0) { return "ninguna llamada a parallel"; }
    if (r.par === 1) { return "una llamada a parallel"; }
    return r.par + " llamadas a parallel";
  }

  function frase(r) {
    if (r.cota === 0) {
      return "el reparto baja hasta las " + r.hojas + " listas de un elemento";
    }
    if (r.cota === 1) {
      return "un corte por la cota sobre la lista de " + r.rotuloTamanos +
        " elementos";
    }
    return r.cota + " cortes por la cota sobre listas de " + r.rotuloTamanos +
      " elementos";
  }

  /* La mezcla final, fila por fila, con la misma merge de arriba. */
  function filasMezclaFinal() {
    var filas = [];
    var n = 0;
    merge(ORDENADAS[0], ORDENADAS[1], function (e) {
      if (e.tipo === "entra") { return; }
      if (e.tipo === "izq" || e.tipo === "der") {
        n = n + 1;
        filas.push({
          n: String(n),
          izq: texto(e.as), der: texto(e.bs),
          cara: e.as[0] + (e.tipo === "izq" ? " <= " : " > ") + e.bs[0],
          sale: String(e.sale)
        });
        return;
      }
      var resto = e.tipo === "izq-vacia" ? e.bs : e.as;
      filas.push({
        n: "",
        izq: texto(e.as), der: texto(e.bs),
        cara: "una mitad vacía",
        sale: texto(resto) + " sin comparar"
      });
    });
    return filas;
  }

  var MEZCLA_FINAL = filasMezclaFinal();
  var CMP_FINAL = MEZCLA_FINAL.filter(function (f) { return f.n !== ""; }).length;

  var CMP = de(0).cmp;
  var PAR2 = de(2).par;
  var PAR3 = de(3).par;
  var HOJAS3 = de(3).hojas;

  /* --- Las cuatro preguntas numericas -------------------------------- */

  function opcionesParCero() {
    return [
      { valor: NIVELES, clave: "niveles",
        razon: "Tres son los niveles de división de ocho elementos, los que " +
          "habría si el reparto bajara hasta las listas de un elemento. Con la " +
          "cota en cero no se reparte ninguno." },
      { valor: 2, clave: "mitades",
        razon: "Dos mitades es lo que <code>parallel</code> ordenaría al tiempo " +
          "si llegara a repartir. La cota corta antes de <code>partir</code>, " +
          "así que no hay mitades que entregar." },
      { valor: de(0).par, clave: "correcta",
        razon: "Ninguna. La condición <code>prof >= profMax</code> se evalúa en " +
          "la primera llamada, con prof = 0 y profMax = 0, de modo que la lista " +
          "entera pasa a <code>mergeSortSec</code> sin partirse." },
      { valor: 1, clave: "la-raiz",
        razon: "Uno saldría si la primera llamada repartiera. La comparación " +
          "ocurre en esa misma llamada: 0 >= 0 es verdadero y la lista se va a " +
          "la versión secuencial." }
    ];
  }

  function opcionesParDos() {
    return [
      { valor: PAR2, clave: "correcta",
        razon: "Tres: una sobre la lista de ocho con prof = 0, y una en cada " +
          "mitad de cuatro con prof = 1. Las cuatro listas de dos llegan con " +
          "prof = 2, que ya es profMax, y pasan a <code>mergeSortSec</code>." },
      { valor: 1, clave: "primer-nivel",
        razon: "Una es la del primer nivel. Las dos mitades de cuatro llegan con " +
          "prof = 1, todavía por debajo de profMax, de modo que cada una reparte " +
          "otra vez." },
      { valor: PAR3, clave: "sin-la-cota",
        razon: "Siete sale de contar una llamada por cada lista que se parte, " +
          "como si la cota no estuviera. Con profMax = 3 el conteo da justo eso. " +
          "Con profMax = 2 las cuatro listas de dos entran por la rama secuencial." },
      { valor: NODOS, clave: "todos-los-nodos",
        razon: "Quince son todos los nodos del árbol de división, contando las " +
          "ocho listas de un elemento. La cota de profundidad existe para no " +
          "lanzar una tarea por nodo." }
    ];
  }

  function opcionesTamanoSec() {
    return [
      { valor: de(1).tamanos[0], clave: "un-nivel-arriba",
        razon: "Cuatro es el tamaño con profMax = 1, donde la rama secuencial " +
          "recibe las dos mitades. Un nivel más de cota las parte otra vez antes " +
          "de ceder el turno." },
      { valor: de(0).tamanos[0], clave: "la-lista-entera",
        razon: "Ocho es la lista entera, que es lo que recibe " +
          "<code>mergeSortSec</code> con profMax = 0. Con la cota en dos el " +
          "reparto baja dos niveles antes de llegar ahí." },
      { valor: 1, clave: "hasta-las-hojas",
        razon: "Uno es el tamaño de las hojas del árbol de división, donde para " +
          "el caso base y no la cota. Lo que corta en profMax = 2 son las listas " +
          "de dos." },
      { valor: de(2).tamanos[0], clave: "correcta",
        razon: "Dos. Con prof = 2 y profMax = 2 la rama secuencial recibe las " +
          "cuatro listas de dos elementos, y el contador de esa línea lo marca " +
          de(2).cota + " veces." }
    ];
  }

  function opcionesMezclaFinal() {
    return [
      { valor: LISTA.length, clave: "uno-por-elemento",
        razon: "Ocho es la cantidad de elementos que salen de la mezcla. La " +
          "última comparación deja una mitad vacía, y lo que queda de la otra se " +
          "copia con <code>acc.reverse ::: bs</code>." },
      { valor: CMP_FINAL, clave: "correcta",
        razon: "Siete. La tabla las numera una por una: cada comparación saca un " +
          "elemento, y cuando una mitad se vacía el resto de la otra sale sin " +
          "comparar." },
      { valor: ORDENADAS[0].length, clave: "una-por-pareja",
        razon: "Cuatro es el largo de una mitad. Una comparación no acomoda una " +
          "pareja: saca un solo elemento, y la cabeza que perdió sigue en su " +
          "sitio para la comparación siguiente." },
      { valor: CMP, clave: "todas-las-del-orden",
        razon: "Diecisiete son las comparaciones del ordenamiento completo, " +
          "repartidas entre las siete mezclas. La de la raíz es la última de " +
          "esas siete." }
    ];
  }

  /* --- Los items de opciones ------------------------------------------ */

  var ANALISIS = [
    {
      titulo: "Lo que no se puede repartir",
      pregunta: "En mergeSortPar, qué parte del algoritmo no admite que las dos " +
        "mitades se trabajen al tiempo?",
      cierre: "La mezcla queda secuencial en esta sesión. merge compara las " +
        "cabezas de las dos mitades, así que no arranca hasta que las dos vuelven " +
        "ordenadas. Las llamadas recursivas sí son independientes, y de ahí sale " +
        "el parallel.",
      opciones: [
        { txt: "partir, porque recorre la lista desde el frente y no entrega la segunda mitad antes que la primera",
          fallo: "partir recorre la lista una vez y entrega las dos mitades a la vez, cuando todavía no hay nada repartido. Lo que espera un resultado ajeno es la mezcla.", larga: true },
        { txt: "la mezcla, porque merge necesita las dos mitades ya ordenadas antes de comparar la primera pareja de cabezas", correcta: true, larga: true },
        { txt: "las dos llamadas recursivas, porque la izquierda deja ordenada la lista que la derecha necesita para seguir",
          fallo: "Las dos llamadas recursivas son independientes: una trabaja sobre la mitad izquierda y la otra sobre la derecha, sin mirar lo que hizo la vecina. Por eso entran a parallel.", larga: true },
        { txt: "el caso base, porque una lista de un elemento ya viene ordenada y la rama paralela no tiene nada que hacer con ella",
          fallo: "El caso base devuelve la lista tal cual y cuesta una prueba de longitud. Ahí no hay nada que impida repartir; lo que lo impide es que merge pida las dos mitades ordenadas.", larga: true }
      ]
    },
    {
      titulo: "El trabajo al repartir",
      pregunta: "Medido en comparaciones de merge, qué le pasa a W cuando profMax " +
        "pasa de 0 a 3?",
      cierre: "W(n) = 2W(n/2) + O(n) = O(n log n), el mismo trabajo que la " +
        "versión secuencial. Repartir cambia quién hace cada comparación, no " +
        "cuántas comparaciones hay.",
      opciones: [
        { txt: "baja a la mitad por cada nivel que profMax agrega, porque cada tarea nueva ordena la mitad de los elementos que ordenaba la anterior",
          fallo: "Cada tarea hace menos, y hay más tareas. Las comparaciones que una mitad deja de hacer aparecen en la otra, y el total de la tabla no se mueve de " + CMP + ".", larga: true },
        { txt: "baja a O(n), que es lo que cuesta una mezcla, porque cada lista se recorre una sola vez de punta a punta",
          fallo: "O(n) es el costo de una mezcla. Las mezclas de un mismo nivel suman del orden de n, y hay log2 n niveles, tres con ocho elementos, de donde W(n) = O(n log n).", larga: true },
        { txt: "sube, porque cada llamada a parallel agrega el costo de lanzar las dos tareas y de esperar a que vuelvan con su resultado",
          fallo: "Ese sobrecosto de hilos entra en la regla de composición de W como la constante de parallel, no como una comparación de merge. El conteo de comparaciones se queda en " + CMP + ".", larga: true },
        { txt: "no se mueve: la tabla marca " + CMP + " comparaciones con los cuatro valores de profMax, repartidas entre más tareas", correcta: true, larga: true }
      ]
    },
    {
      titulo: "Por qué la profundidad queda lineal",
      pregunta: "Si las dos mitades se ordenan al tiempo, por qué D(n) resulta O(n)?",
      cierre: "D(n) = D(n/2) + O(n) porque la mezcla es lineal. Al resolver la " +
        "recurrencia queda D(n) = O(n): las mezclas de la cadena más larga suman " +
        "n + n/2 + n/4 y eso ya es del orden de n.",
      opciones: [
        { txt: "porque la mezcla no se reparte: D(n) = D(n/2) + O(n), y la de la raíz recorre los n elementos cuando ya no queda nada más que hacer", correcta: true, larga: true },
        { txt: "porque parallel suma las profundidades de los dos lados, y esas sumas se van acumulando nivel por nivel hasta dar del orden de n elementos",
          fallo: "parallel toma el máximo: D(parallel(e1, e2)) = max(D(e1), D(e2)) + c2. Sumar las dos profundidades es la regla de una expresión cuyos lados van uno tras otro.", larga: true },
        { txt: "porque el reparto para en profMax y los niveles de abajo se ordenan en secuencial, que es donde se gasta el tiempo",
          fallo: "La cota recorta tareas y la recurrencia no depende de ella: con profMax tan grande como se quiera sigue valiendo D(n) = D(n/2) + O(n), porque la mezcla de la raíz no se reparte.", larga: true },
        { txt: "porque las dos mitades terminan en momentos distintos y la expresión no entrega su par de valores hasta que la más lenta vuelve",
          fallo: "Esperar a la más lenta es justo lo que dice el máximo de la regla, y con mitades del mismo tamaño ese máximo vale D(n/2). Lo lineal viene de la mezcla que sigue después.", larga: true }
      ]
    },
    {
      titulo: "El tope de la ganancia",
      pregunta: "Con W = O(n log n) y D = O(n), hasta dónde llega el speedup y " +
        "qué pasa al agregar núcleos?",
      cierre: "El tope es W/D = O(n log n) / O(n) = O(log n), y no es " +
        "proporcional a P. Ningún núcleo acorta la mezcla de la raíz, que sola " +
        "cuesta O(n). Subirlo pediría paralelizar también merge, y eso queda " +
        "fuera del alcance del curso.",
      opciones: [
        { txt: "el tope es O(n / log n), que crece con n, así que en una lista grande cada núcleo que se agrega aporta su parte de la ganancia",
          fallo: "La división quedó al revés: W/D = O(n log n) / O(n) = O(log n), que crece mucho más despacio. Con la mezcla en secuencial el speedup no llega a esos topes.", larga: true },
        { txt: "el tope es proporcional a P, porque con P núcleos se ordenan al tiempo las P mitades que haya en un mismo nivel del reparto",
          fallo: "En W/D no entra P. Las mitades de un nivel sí se ordenan al tiempo, y después la mezcla de la raíz recorre los n elementos sola, sin que ningún núcleo la acompañe.", larga: true },
        { txt: "el tope es W/D = O(log n), que depende del tamaño de la lista y no de P, de modo que sumar núcleos no lo mueve", correcta: true, larga: true },
        { txt: "el tope es 2, porque parallel reparte en dos mitades y la mezcla final espera a las dos antes de comparar nada",
          fallo: "El reparto no se queda en un nivel: cada mitad vuelve a partirse mientras prof siga por debajo de profMax. Con profMax = 3 la página cuenta " + PAR3 + " llamadas a parallel, no una.", larga: true }
      ]
    },
    {
      titulo: "La cota alta sobre una lista corta",
      pregunta: "Qué pasa con profMax = 3 sobre estos ocho elementos?",
      cierre: "Con profMax = 3 hay " + PAR3 + " llamadas a parallel y el reparto " +
        "llega a las " + HOJAS3 + " listas de un elemento. Crear del orden de n " +
        "tareas para mezclar dos elementos es sobrecosto de hilos, y de ahí viene " +
        "la cota de profundidad.",
      opciones: [
        { txt: "nada distinto de profMax = 2, porque el caso base corta antes y las llamadas a parallel se quedan en las tres de ese reparto",
          fallo: "La página cuenta " + PAR2 + " llamadas con profMax = 2 y " + PAR3 + " con profMax = 3. El caso base corta un nivel más abajo, en las " + HOJAS3 + " listas de un elemento.", larga: true },
        { txt: "el resultado deja de salir ordenado, porque una lista de un elemento no se parte en dos mitades y parallel recibe una vacía",
          fallo: "La primera línea devuelve la lista tal cual cuando tiene un elemento o ninguno, de modo que parallel no recibe una mitad vacía por ese camino. Lo que se paga de más es el reparto.", larga: true },
        { txt: "el trabajo sube a O(n^2), porque se lanza una tarea por cada elemento y cada una vuelve a recorrer la lista entera",
          fallo: "Las comparaciones se quedan en " + CMP + " con los cuatro valores de profMax. Lo que crece con profMax es el número de tareas, no el trabajo del ordenamiento.", larga: true },
        { txt: "el reparto llega a las listas de un elemento, y lanzar y esperar cada tarea cuesta más que la mezcla que esa tarea evita", correcta: true, larga: true }
      ]
    }
  ];

  function indiceCorrecta(opciones) {
    var idx = -1;
    opciones.forEach(function (o, i) {
      if (o.correcta === true || o.clave === "correcta") { idx = i; }
    });
    return idx;
  }

  function verificar() {
    var cmps = RESUMEN.map(function (r) { return r.cmp; });
    var ordenada = LISTA.slice().sort(function (a, b) { return a - b; });
    return {
      lista: texto(LISTA),
      salida: de(0).salida,
      quedaOrdenada: de(0).salida === texto(ordenada),
      mitadesOrdenadas: texto(ORDENADAS[0]) + " y " + texto(ORDENADAS[1]),
      nivelesDivision: NIVELES,
      nodosArbol: NODOS,
      trabajoPorPreset: cmps.join(" = ") + " comparaciones",
      porProfMax: RESUMEN.map(function (r) {
        return "profMax = " + r.profMax + ": " + fraseParallel(r) +
          ", " + frase(r) + ", entradas a mergeSortSec " + r.sec +
          ", mezclas " + r.mezclas + ", comparaciones " + r.cmp +
          ", hojas " + r.hojas + ", pasos " + r.pasos;
      }),
      mezclaFinal: CMP_FINAL + " comparaciones en " + MEZCLA_FINAL.length + " filas",
      indiceCorrectaNumericas: {
        par0: indiceCorrecta(opcionesParCero()),
        par2: indiceCorrecta(opcionesParDos()),
        tamano: indiceCorrecta(opcionesTamanoSec()),
        mezcla: indiceCorrecta(opcionesMezclaFinal())
      },
      indiceCorrectaItems: ANALISIS.map(function (i) { return indiceCorrecta(i.opciones); })
    };
  }

  var API = {
    LISTA: LISTA, PRESETS: PRESETS, CODIGO: CODIGO,
    NIVELES: NIVELES, NODOS: NODOS, ORDENADAS: ORDENADAS,
    RESUMEN: RESUMEN, MEZCLA_FINAL: MEZCLA_FINAL, CMP_FINAL: CMP_FINAL,
    ANALISIS: ANALISIS,
    partir: partir, merge: merge, ordenarSec: ordenarSec, frase: frase, fraseParallel: fraseParallel,
    correr: correr, simular: simular, resumen: resumen, de: de,
    opcionesParCero: opcionesParCero, opcionesParDos: opcionesParDos,
    opcionesTamanoSec: opcionesTamanoSec, opcionesMezclaFinal: opcionesMezclaFinal,
    verificar: verificar
  };
  if (typeof module !== "undefined") { module.exports = API; }
  if (typeof document === "undefined") { return; }

  /* ================ la pagina ================ */

  var resueltos = 0;
  var fallados = 0;
  var acertadas = {};

  function cuentaAcertadas() {
    var n = 0;
    var k;
    for (k in acertadas) {
      if (acertadas[k]) { n = n + 1; }
    }
    return n;
  }

  function marcar() {
    document.getElementById("marcador-analisis").textContent =
      "resueltos: " + resueltos + " de " + ANALISIS.length +
      "    ·    opciones falladas: " + fallados;
    if (cuentaAcertadas() === 4 && resueltos === ANALISIS.length) {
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
    PRESETS.forEach(function (d) {
      var b = document.createElement("button");
      b.textContent = "profMax = " + d;
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(caja.children, function (x) {
          x.className = x.className.replace(" primario", "");
        });
        b.className = b.className + " primario";
        Motor.reiniciar({ profMax: d });
      });
      caja.appendChild(b);
    });
    caja.children[0].className = caja.children[0].className + " primario";
  }

  function pintarCuentas(e) {
    var c = e.conteos;
    document.getElementById("cuenta-par").textContent = c[12] || 0;
    document.getElementById("cuenta-cota").textContent = c[10] || 0;
    document.getElementById("cuenta-sec").textContent = c[6] || 0;
    document.getElementById("cuenta-cmp").textContent = (c[3] || 0) + (c[4] || 0);
    var pie = document.getElementById("pie-traza");
    var r = de(e.params.profMax);
    if (!e.actual) {
      pie.textContent = "Avance paso a paso. La cota se decide en la segunda " +
        "línea de mergeSortPar, antes de partir la lista, y de ahí sale la forma " +
        "del árbol de llamadas.";
      return;
    }
    if (e.terminado) {
      pie.textContent = "Con profMax = " + r.profMax + ": " + fraseParallel(r) +
        ", " + frase(r) + ". " + r.cmp + " comparaciones en " + r.mezclas +
        " mezclas. Resultado " + r.salida + ".";
      return;
    }
    pie.textContent = e.actual.que + ".";
  }

  function fila(cuerpo, valores) {
    var tr = document.createElement("tr");
    valores.forEach(function (v) {
      var td = document.createElement("td");
      td.textContent = v;
      if (v === "") { td.className = "pend"; }
      tr.appendChild(td);
    });
    cuerpo.appendChild(tr);
  }

  function pintarResumen() {
    var cuerpo = document.getElementById("cuerpo-resumen");
    cuerpo.innerHTML = "";
    RESUMEN.forEach(function (r) {
      fila(cuerpo, [String(r.profMax), String(r.par), String(r.cota),
                    r.rotuloTamanos, String(r.mezclas), String(r.cmp)]);
    });
  }

  function pintarMezclaFinal() {
    var cuerpo = document.getElementById("cuerpo-mezcla");
    cuerpo.innerHTML = "";
    MEZCLA_FINAL.forEach(function (f) {
      fila(cuerpo, [f.n, f.izq, f.der, f.cara, f.sale]);
    });
  }

  function rotar(lista, giro) {
    var corte = giro % lista.length;
    return lista.slice(corte).concat(lista.slice(0, corte));
  }

  function construirItems() {
    var caja = document.getElementById("analisis");
    ANALISIS.forEach(function (item, indice) {
      var contenedor = document.createElement("div");
      var expr = document.createElement("div");
      var preg = document.createElement("div");
      var ops = document.createElement("div");
      var ver = document.createElement("div");
      contenedor.className = "item";
      expr.className = "expr";
      expr.textContent = item.titulo;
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
  pintarResumen();
  pintarMezclaFinal();
  construirItems();
  Motor.iniciar({
    codigo: CODIGO,
    simular: simular,
    chips: [
      { campo: "llamada", rotulo: "llamada" },
      { campo: "prof", rotulo: "prof" },
      { campo: "segmento", rotulo: "segmento" },
      { campo: "reparto", rotulo: "rama" }
    ],
    paramsIniciales: { profMax: PRESETS[0] },
    alPintar: pintarCuentas
  });
  Motor.opcionesNumericas("opciones-par0", "veredicto-par0", opcionesParCero);
  Motor.opcionesNumericas("opciones-par2", "veredicto-par2", opcionesParDos);
  Motor.opcionesNumericas("opciones-tam", "veredicto-tam", opcionesTamanoSec);
  Motor.opcionesNumericas("opciones-mezcla", "veredicto-mezcla", opcionesMezclaFinal);
  vigilar("opciones-par0", "veredicto-par0", "par0");
  vigilar("opciones-par2", "veredicto-par2", "par2");
  vigilar("opciones-tam", "veredicto-tam", "tam");
  vigilar("opciones-mezcla", "veredicto-mezcla", "mezcla");
  marcar();
})();
