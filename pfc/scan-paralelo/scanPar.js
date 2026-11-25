/* scanPar: el scanLeft paralelo del deck de paralelismo de tareas, corrido
   sobre el arbol de la clase, Nodo(Nodo(Hoja(1), Hoja(2)), Nodo(Hoja(3),
   Hoja(4))). La pagina corre upsweep y downsweep tal como estan escritos en
   el deck, con la operacion y el a0 que escoge el preset: de ahi salen las
   anotaciones de cada subarbol, los prefijos que bajan desde la raiz, el
   valor final de cada hoja, las aplicaciones de f de cada pasada y las
   llamadas a parallel. Ninguna cifra esta escrita a mano.
   Los distractores son las confusiones que ocurren de verdad: confundir el
   prefijo que llega a una hoja con el valor que queda en ella, bajar a0 por
   la rama derecha sin combinarlo con el reducido del hermano izquierdo, leer
   el reducido de un hijo como la anotacion del padre, olvidar a0 en la
   primera hoja y contar las aplicaciones de f de una sola pasada. */
(function () {

  var HOJAS = [1, 2, 3, 4];

  var ARBOL = {
    tipo: "nodo", id: "raiz",
    izq: {
      tipo: "nodo", id: "izq",
      izq: { tipo: "hoja", id: "h1", valor: HOJAS[0] },
      der: { tipo: "hoja", id: "h2", valor: HOJAS[1] }
    },
    der: {
      tipo: "nodo", id: "der",
      izq: { tipo: "hoja", id: "h3", valor: HOJAS[2] },
      der: { tipo: "hoja", id: "h4", valor: HOJAS[3] }
    }
  };

  var EN_ORDEN = ["h1", "h2", "h3", "h4"];

  var ROTULO = {
    raiz: "raíz", izq: "subárbol izq", der: "subárbol der",
    h1: "hoja 1", h2: "hoja 2", h3: "hoja 3", h4: "hoja 4"
  };

  var OPERACIONES = {
    suma: {
      rotulo: "suma",
      f: function (a, b) { return a + b; },
      muestra: function (a, b) { return a + " + " + b; }
    },
    maximo: {
      rotulo: "máximo",
      f: function (a, b) { return Math.max(a, b); },
      muestra: function (a, b) { return "max(" + a + ", " + b + ")"; }
    }
  };

  var PRESETS = [
    { clave: "suma-0", rotulo: "suma, a0 = 0", op: "suma", a0: 0 },
    { clave: "suma-100", rotulo: "suma, a0 = 100", op: "suma", a0: 100 },
    { clave: "max-0", rotulo: "máximo, a0 = 0", op: "maximo", a0: 0 }
  ];

  var CODIGO = [
    { txt: "def upsweep[A](t: Arbol[A])(f: (A, A) => A): ArbolRed[A] =", num: null },
    { txt: "  t match {", num: null },
    { txt: "    case Hoja(v) => HojaRed(v, v)", num: 1, bloque: 1 },
    { txt: "    case Nodo(l, r) =>", num: null },
    { txt: "      val (la, ra) = parallel(upsweep(l)(f), upsweep(r)(f))", num: 2, bloque: 1 },
    { txt: "      NodoRed(la, ra, f(reducidoDe(la), reducidoDe(ra)))", num: 3, bloque: 1 },
    { txt: "  }", num: null },
    { txt: "", num: null },
    { txt: "def downsweep[A](t: ArbolRed[A], a0: A, f: (A, A) => A)", num: null },
    { txt: "    : Arbol[A] = t match {", num: null },
    { txt: "  case HojaRed(v, _) => Hoja(f(a0, v))", num: 4, bloque: 2 },
    { txt: "  case NodoRed(l, r, _) =>", num: null },
    { txt: "    val (lp, rp) = parallel(", num: 5, bloque: 2 },
    { txt: "      downsweep(l, a0, f),", num: 6, bloque: 2 },
    { txt: "      downsweep(r, f(a0, reducidoDe(l)), f)", num: 7, bloque: 2 },
    { txt: "    )", num: null },
    { txt: "    Nodo(lp, rp)", num: null },
    { txt: "}", num: null },
    { txt: "", num: null },
    { txt: "def scanPar[A](t: Arbol[A], a0: A)(f: (A, A) => A): Arbol[A] =", num: null },
    { txt: "  downsweep(upsweep(t)(f), a0, f)", num: null, bloque: 3 }
  ];

  /* --- Las dos pasadas, corriendo el codigo del deck ------------------ */

  function corrida(params) {
    var op = OPERACIONES[params.op];
    var f = op.f;
    var pasos = [];
    var c = { fUp: 0, fDown: 0, par: 0 };

    function paso(linea, nodo, hecho, detalle, marcas) {
      pasos.push({
        linea: linea, tramo: linea <= 3 ? "upsweep" : "downsweep",
        nodoId: nodo, nodo: ROTULO[nodo], hecho: hecho, detalle: detalle, marcas: marcas,
        fUp: c.fUp, fDown: c.fDown, par: c.par, f: c.fUp + c.fDown
      });
    }

    function upsweep(t) {
      if (t.tipo === "hoja") {
        paso(1, t.id, "HojaRed(" + t.valor + ", " + t.valor + ")",
          "La hoja no tiene dos valores que combinar, así que su anotación es su " +
            "propio valor, " + t.valor + ".",
          [{ id: t.id, campo: "reducido", valor: t.valor }]);
        return { id: t.id, hoja: true, valor: t.valor, reducido: t.valor };
      }
      c.par = c.par + 1;
      paso(2, t.id, "parallel(upsweep(l), upsweep(r))",
        "Las dos ramas suben al tiempo. El nodo queda esperando las dos anotaciones.",
        []);
      var la = upsweep(t.izq);
      var ra = upsweep(t.der);
      var r = f(la.reducido, ra.reducido);
      c.fUp = c.fUp + 1;
      paso(3, t.id, op.muestra(la.reducido, ra.reducido) + " = " + r,
        "Con las anotaciones de los dos hijos a la vista, el nodo guarda " + r +
          ": el reduce de todas sus hojas.",
        [{ id: t.id, campo: "reducido", valor: r }]);
      return { id: t.id, hoja: false, izq: la, der: ra, reducido: r };
    }

    function bajar(red, a0) {
      if (red.hoja) {
        var v = f(a0, red.valor);
        c.fDown = c.fDown + 1;
        paso(4, red.id, op.muestra(a0, red.valor) + " = " + v,
          "La hoja combina el prefijo que le llegó, " + a0 + ", con su valor, " +
            red.valor + ", y en ella queda " + v + ".",
          [{ id: red.id, campo: "final", valor: v }]);
        return;
      }
      c.par = c.par + 1;
      paso(5, red.id, "prefijo = " + a0,
        "El prefijo " + a0 + " llega a este nodo y se reparte entre sus dos hijos, " +
          "que bajan al tiempo.",
        [{ id: red.id, campo: "prefijo", valor: a0 }]);
      paso(6, red.izq.id, "prefijo = " + a0,
        "A la izquierda de esta rama no hay nada que no estuviera ya en el prefijo " +
          "del padre, de modo que hereda el mismo " + a0 + ".",
        [{ id: red.izq.id, campo: "prefijo", valor: a0 }]);
      var pd = f(a0, red.izq.reducido);
      c.fDown = c.fDown + 1;
      paso(7, red.der.id, op.muestra(a0, red.izq.reducido) + " = " + pd,
        "La rama derecha tiene a su izquierda el subárbol entero del hermano, y el " +
          "upsweep lo dejó anotado en " + red.izq.reducido + ". Su prefijo es " + pd + ".",
        [{ id: red.der.id, campo: "prefijo", valor: pd }]);
      bajar(red.izq, a0);
      bajar(red.der, pd);
    }

    var red = upsweep(ARBOL);
    bajar(red, params.a0);
    return { pasos: pasos, fUp: c.fUp, fDown: c.fDown, par: c.par, f: c.fUp + c.fDown };
  }

  function simular(params) {
    return corrida(params).pasos;
  }

  /* Estado del arbol tras los primeros `hasta` pasos: lo que cada nodo tiene
     anotado, el prefijo que ya recibio y el valor final de cada hoja. */
  function estado(pasos, hasta) {
    var e = { reducido: {}, prefijo: {}, final: {} };
    var i, j;
    for (i = 0; i < hasta && i < pasos.length; i = i + 1) {
      var marcas = pasos[i].marcas;
      for (j = 0; j < marcas.length; j = j + 1) {
        e[marcas[j].campo][marcas[j].id] = marcas[j].valor;
      }
    }
    return e;
  }

  function cerrada(params) {
    var r = corrida(params);
    var e = estado(r.pasos, r.pasos.length);
    e.fUp = r.fUp;
    e.fDown = r.fDown;
    e.par = r.par;
    e.f = r.f;
    e.pasos = r.pasos.length;
    e.hojas = EN_ORDEN.map(function (id) { return e.final[id]; });
    return e;
  }

  var SUMA0 = cerrada({ op: "suma", a0: 0 });
  var SUMA100 = cerrada({ op: "suma", a0: 100 });
  var MAX0 = cerrada({ op: "maximo", a0: 0 });

  /* --- Carta 1: lo que anota el upsweep ------------------------------ */

  function opcionesRaiz() {
    return [
      { valor: SUMA0.reducido.raiz, clave: "correcta",
        razon: "La raíz guarda el reduce de sus cuatro hojas, que con suma es " +
          SUMA0.reducido.raiz + ". Sale de combinar las dos anotaciones hijas, " +
          SUMA0.reducido.izq + " y " + SUMA0.reducido.der + "." },
      { valor: SUMA0.reducido.der, clave: "un-hijo",
        razon: "El subárbol derecho anota ese valor y solo abarca las hojas " +
          HOJAS[2] + " y " + HOJAS[3] + ". Arriba falta combinarlo con lo que " +
          "reporta el hermano izquierdo." },
      { valor: SUMA0.reducido.izq, clave: "solo-izquierda",
        razon: "Hasta ahí llega el subárbol izquierdo, " + HOJAS[0] + " con " + HOJAS[1] +
          ". El upsweep no se detiene en ese nivel: sube hasta la raíz, donde entran " +
          "también las otras dos hojas." },
      { valor: HOJAS[3], clave: "ultima-hoja",
        razon: "La última hoja vale " + HOJAS[3] + ", y ninguna hoja viaja sola hacia " +
          "arriba. Lo que sube en cada nivel es el reduce de un subárbol entero." }
    ];
  }

  function opcionesSubarbolDerecho() {
    return [
      { valor: SUMA0.reducido.izq, clave: "el-otro-hijo",
        razon: "Con " + HOJAS[0] + " y " + HOJAS[1] + " se anota el subárbol izquierdo. " +
          "El derecho tiene las hojas " + HOJAS[2] + " y " + HOJAS[3] +
          ", de modo que su reduce es otro." },
      { valor: HOJAS[3], clave: "hoja-mayor",
        razon: "Una sola de sus dos hojas vale eso. El nodo las combina con f antes de " +
          "anotar, igual que la raíz hace con sus dos hijos." },
      { valor: SUMA0.reducido.der, clave: "correcta",
        razon: "El subárbol derecho anota " + SUMA0.reducido.der + ", el reduce de " +
          HOJAS[2] + " y " + HOJAS[3] + ". Lo que hay a su izquierda en el árbol no " +
          "entra aquí: el upsweep solo mira hacia abajo." },
      { valor: SUMA0.reducido.raiz, clave: "la-raiz",
        razon: "El reduce de las cuatro hojas es lo que anota la raíz. Un nodo interno " +
          "anota únicamente las hojas que cuelgan de él." }
    ];
  }

  /* --- Carta 3: los prefijos que baja el downsweep ------------------- */

  function opcionesPrefijoHoja3() {
    return [
      { valor: 0, clave: "a0-pelado",
        razon: "a0 es el prefijo con que arranca la raíz, y por la rama izquierda baja " +
          "intacto. La derecha recibe f(a0, reducidoDe(l)), de modo que ahí ya entró " +
          "el subárbol izquierdo." },
      { valor: SUMA0.prefijo.h3, clave: "correcta",
        razon: "A la hoja " + HOJAS[2] + " le llega " + SUMA0.prefijo.h3 + ", que es a0 " +
          "combinado con la anotación del subárbol izquierdo, " + SUMA0.reducido.izq +
          ". Son las dos hojas que tiene a su izquierda." },
      { valor: SUMA0.final.h3, clave: "ya-con-la-hoja",
        razon: "En la hoja queda ese valor, con su propio " + HOJAS[2] + " ya combinado. " +
          "El prefijo es lo que recibe antes de aplicar f." },
      { valor: SUMA0.reducido.der, clave: "reducido-del-nodo",
        razon: "El subárbol donde vive la hoja anota el reduce de " + HOJAS[2] + " y " +
          HOJAS[3] + ". Un prefijo no lo da el nodo donde la hoja está: lo trae el " +
          "camino desde la raíz." }
    ];
  }

  function opcionesFinalHoja3() {
    return [
      { valor: SUMA0.prefijo.h3, clave: "solo-el-prefijo",
        razon: "Hasta ahí llega el prefijo. Falta la última aplicación de f, la de la " +
          "línea case HojaRed(v, _) => Hoja(f(a0, v))." },
      { valor: SUMA0.reducido.raiz, clave: "el-total",
        razon: "El reduce de las cuatro hojas vale eso, y es lo que termina en la " +
          "última. Una hoja intermedia acumula lo que queda a su izquierda y ella " +
          "misma." },
      { valor: SUMA0.prefijo.h3 + HOJAS[3], clave: "con-la-hermana",
        razon: "La cuenta combina el prefijo con el valor de la hermana derecha. Cada " +
          "hoja usa el suyo, y aquí es " + HOJAS[2] + "." },
      { valor: SUMA0.final.h3, clave: "correcta",
        razon: "En la hoja queda " + SUMA0.final.h3 + ", que es f(" +
          SUMA0.prefijo.h3 + ", " + HOJAS[2] + "): el prefijo que bajó por la rama " +
          "derecha y el valor de la hoja." }
    ];
  }

  function opcionesFinalHoja4() {
    return [
      { valor: SUMA0.reducido.der, clave: "reducido-del-nodo",
        razon: "El upsweep dejó esa anotación en el subárbol derecho. Le falta todo lo " +
          "que viene de la rama izquierda, y eso llegó en el prefijo." },
      { valor: HOJAS[3], clave: "solo-su-valor",
        razon: "Con ese valor entró la hoja. El downsweep le aplica f junto con su " +
          "prefijo, " + SUMA0.prefijo.h4 + ", y el valor cambia." },
      { valor: SUMA0.final.h4, clave: "correcta",
        razon: "La última hoja queda en " + SUMA0.final.h4 + ": su prefijo es " +
          SUMA0.prefijo.h4 + ", las otras tres hojas, y sobre eso entra su " +
          HOJAS[3] + "." },
      { valor: SUMA0.final.h3, clave: "el-de-la-hermana",
        razon: "En la hoja " + HOJAS[2] + " quedó ese valor. Las dos cuelgan del mismo " +
          "nodo, y aun así la derecha recibe además el reducido de la izquierda." }
    ];
  }

  function opcionesPrimeraHojaCon100() {
    return [
      { valor: SUMA100.final.h1, clave: "correcta",
        razon: "Queda " + SUMA100.final.h1 + ". El prefijo de la primera hoja es a0 " +
          "sin cambios, y la línea Hoja(f(a0, v)) aplica f: " + SUMA100.prefijo.h1 +
          " con " + HOJAS[0] + "." },
      { valor: SUMA0.final.h1, clave: "sin-a0",
        razon: "Con a0 = 0 el resultado sería ese. a0 no se queda en la raíz: baja por " +
          "todas las ramas y entra en las cuatro hojas." },
      { valor: SUMA100.prefijo.h1, clave: "a0-sin-combinar",
        razon: "La hoja recibe ese prefijo y ahí no termina. Queda una aplicación de f, " +
          "la que combina el prefijo con el valor de la hoja." },
      { valor: SUMA100.final.h4, clave: "a0-mas-el-total",
        razon: "La cuenta combina a0 con el reduce de las cuatro hojas, y así termina la " +
          "última. A la primera solo le llega a0 y su propio valor." }
    ];
  }

  function opcionesAplicacionesDeF() {
    return [
      { valor: SUMA0.fUp, clave: "solo-upsweep",
        razon: "El upsweep hace esas, una por nodo interno. El downsweep vuelve a " +
          "aplicar f: una vez por nodo para el prefijo de la derecha y una vez por " +
          "hoja al cerrar." },
      { valor: 2 * SUMA0.fUp, clave: "dos-por-nodo",
        razon: "La cuenta supone que cada pasada aplica f una vez por nodo interno. En " +
          "el downsweep cada hoja aplica f, además, con el prefijo que le llega." },
      { valor: 2 * HOJAS.length, clave: "dos-por-hoja",
        razon: "Cobrar dos aplicaciones por hoja deja fuera los nodos internos. Las " +
          "hojas aplican f una sola vez, al bajar." },
      { valor: SUMA0.f, clave: "correcta",
        razon: "Son " + SUMA0.f + ": " + SUMA0.fUp + " al subir, una por nodo " +
          "interno, y " + SUMA0.fDown + " al bajar, " +
          (SUMA0.fDown - HOJAS.length) + " para los prefijos de las ramas derechas y " +
          HOJAS.length + " al cerrar cada hoja." }
    ];
  }

  /* --- Carta 5: decidir sobre el algoritmo --------------------------- */

  var ITEMS = [
    {
      expr: "downsweep(r, f(a0, reducidoDe(l)), f)",
      pregunta: "¿Qué le pide el downsweep al árbol que devolvió el upsweep?",
      cierre: "El reducido de la rama izquierda, leído con reducidoDe. Ahí está la " +
        "reutilización que ahorra trabajo: la anotación ya está hecha, de modo que " +
        "el prefijo de la derecha sale con una sola aplicación de f.",
      opciones: [
        { txt: "los valores de las hojas de la rama izquierda, que vuelve a reducir en cada nodo por el que pasa",
          fallo: "Volver a reducir esa rama en cada nivel repite el trabajo que el upsweep ya hizo. Con la anotación a la vista, el prefijo de la derecha cuesta una aplicación de f y nada más.", larga: true },
        { txt: "el reducido de la rama izquierda, que ya está anotado y le da el prefijo del hermano derecho",
          correcta: true, larga: true },
        { txt: "el prefijo que el upsweep anotó en cada nodo interno, listo para repartir entre los hijos",
          fallo: "El upsweep anota el reduce de cada subárbol, nunca un prefijo. Los prefijos aparecen en la segunda pasada, cuando a0 empieza a bajar desde la raíz.", larga: true },
        { txt: "la forma del árbol, que es lo único que sobrevive de la primera pasada, y recalcula los valores al bajar",
          fallo: "El ArbolRed que devuelve upsweep lleva un reducido en cada nodo, y downsweep los lee. Sin ellos no habría de dónde sacar el prefijo de una rama derecha.", larga: true }
      ]
    },
    {
      expr: "prefijo del hijo izquierdo = a0        prefijo del hijo derecho = f(a0, reducidoDe(l))",
      pregunta: "¿Por qué el hijo derecho no recibe el mismo prefijo que el izquierdo?",
      cierre: "Porque a la derecha le queda un subárbol entero por delante. Todo lo " +
        "que hay en esas hojas tiene que estar en su prefijo, y el reducido del " +
        "hermano lo mete de una sola vez.",
      opciones: [
        { txt: "porque las dos ramas bajan al tiempo y cada una necesita su propia copia de a0 para no pisar la del hermano",
          fallo: "Lo que llega a cada hijo es un valor, y no hay estado compartido que se pueda pisar. El prefijo de la derecha es distinto por lo que tiene a su izquierda, no por el reparto.", larga: true },
        { txt: "porque el prefijo se acumula hoja por hoja y el derecho arranca con el valor final de la última hoja del lado izquierdo",
          fallo: "El valor final de esa hoja ya incluye a0, así que volver a combinarlo contaría a0 dos veces. Lo que baja es el reducido del subárbol, donde solo están sus hojas.", larga: true },
        { txt: "porque a su izquierda queda el subárbol del hermano, y el reducido que el upsweep anotó ahí entra en su prefijo",
          correcta: true, larga: true },
        { txt: "porque el hijo izquierdo todavía no termina y el derecho arranca con lo último que el padre alcanzó a combinar",
          fallo: "El reducido que usa la derecha lo dejó anotado el upsweep, de modo que está listo antes de que el downsweep empiece. Por eso las dos ramas pueden bajar a la vez.", larga: true }
      ]
    },
    {
      expr: "case HojaRed(v, _) => Hoja(f(a0, v))",
      pregunta: "¿Por qué la hoja de más a la izquierda queda en f(a0, su valor)?",
      cierre: "Porque a su izquierda no hay ninguna hoja. Su prefijo baja intacto " +
        "desde la raíz por toda la rama izquierda, y lo único que se combina con a0 " +
        "es su propio valor.",
      opciones: [
        { txt: "porque a su izquierda no hay hojas y el prefijo le llega intacto desde la raíz, con a0 como lo recibió",
          correcta: true, larga: true },
        { txt: "porque scanLeft arranca por a0 y la primera posición del resultado es a0, antes de tocar las hojas",
          fallo: "La definición pone a0 como primera salida de la lista, y el árbol de cuatro hojas devuelve cuatro resultados: en el primero ya entró la hoja. Con suma y a0 = 0 ahí queda " + SUMA0.final.h1 + ".", larga: true },
        { txt: "porque el upsweep ya la había anotado con HojaRed(1, 1) y el downsweep copia ese reducido en la salida",
          fallo: "El downsweep no copia nada: aplica f al prefijo y al valor de la hoja. Con a0 = 100 esa misma HojaRed termina en " + SUMA100.final.h1 + ".", larga: true },
        { txt: "porque su hermana derecha le pasa su reducido cuando las dos vuelven del parallel que las lanzó",
          fallo: "En el downsweep nada sube: el prefijo baja y cada hoja decide con lo que recibió. A la hermana derecha no se la consulta.", larga: true }
      ]
    },
    {
      expr: "scanPar(t, a0)(f)",
      pregunta: "¿Qué tiene que cumplir f para que las dos pasadas den el prefijo correcto?",
      cierre: "Ser asociativa, igual que en reducePar. El upsweep agrupa las hojas " +
        "por subárboles y el downsweep reparte esos grupos, de modo que el resultado " +
        "tiene que valer lo mismo que combinando de izquierda a derecha.",
      opciones: [
        { txt: "ser pura y de costo constante, porque se aplica dos veces por hoja entre las dos pasadas",
          fallo: "El costo de f entra en el trabajo total, no en la corrección. Una f costosa deja el scan lento; una f no asociativa lo deja falso.", larga: true },
        { txt: "tener un elemento neutro que sirva de a0, para que la primera hoja no quede alterada",
          fallo: "a0 es un parámetro y puede ser cualquier valor: con a0 = 100 la primera hoja queda en " + SUMA100.final.h1 + " y el scan sigue siendo el que pide la definición.", larga: true },
        { txt: "ser asociativa, porque el upsweep agrupa las hojas por subárboles en vez de recorrerlas en orden",
          correcta: true, larga: true },
        { txt: "ser conmutativa, porque las dos ramas del parallel terminan en cualquier orden",
          fallo: "El orden en que terminan no cambia dónde entra cada valor: f(reducidoDe(la), reducidoDe(ra)) pone siempre la izquierda primero. Concatenar cadenas no es conmutativo y el scan funciona igual.", larga: true }
      ]
    },
    {
      expr: "downsweep(upsweep(t)(f), a0, f)",
      pregunta: "¿Qué se paga por hacerlo en dos pasadas?",
      cierre: "El árbol se recorre dos veces y f se aplica más que en el scan " +
        "secuencial: la página cuenta " + SUMA0.f + " sobre cuatro hojas, contra las " +
        (HOJAS.length - 1) + " de la cadena. A cambio, cada pasada tiene profundidad " +
        "log n, y eso es lo que se gana cuando n crece o cuando f es costosa.",
      opciones: [
        { txt: "la profundidad, que al encadenar las dos pasadas pasa a 2 log n y deja de ser logarítmica",
          fallo: "Dos pasadas de profundidad log n dan 2 log n, que sigue siendo del orden de log n: la constante no cambia el orden. Lo que sube frente al scan secuencial es la cuenta de aplicaciones de f.", larga: true },
        { txt: "la memoria del ArbolRed, con una anotación por nodo, mientras el trabajo queda igual que en el scan secuencial",
          fallo: "El árbol anotado sí ocupa memoria, y el trabajo no queda igual: la página cuenta " + SUMA0.f + " aplicaciones de f en las dos pasadas, contra las " + (HOJAS.length - 1) + " de la cadena.", larga: true },
        { txt: "nada, porque las dos pasadas se reparten con parallel y entre varios núcleos cuestan lo mismo que una",
          fallo: "parallel reparte el trabajo, no lo hace desaparecer: sobre cuatro hojas son " + SUMA0.fUp + " aplicaciones de f al subir y " + SUMA0.fDown + " al bajar, se corran donde se corran.", larga: true },
        { txt: "dos recorridos del árbol en vez de uno, con más aplicaciones de f que en la cadena secuencial",
          correcta: true, larga: true }
      ]
    }
  ];

  function verificar() {
    return {
      pasos: SUMA0.pasos,
      upsweep: {
        h1: SUMA0.reducido.h1, h2: SUMA0.reducido.h2,
        izq: SUMA0.reducido.izq, der: SUMA0.reducido.der,
        raiz: SUMA0.reducido.raiz
      },
      prefijos: EN_ORDEN.map(function (id) { return SUMA0.prefijo[id]; }),
      hojas: {
        "suma a0 = 0": SUMA0.hojas,
        "suma a0 = 100": SUMA100.hojas,
        "maximo a0 = 0": MAX0.hojas
      },
      cuentas: "f al subir " + SUMA0.fUp + ", f al bajar " + SUMA0.fDown +
        ", f en total " + SUMA0.f + ", parallel " + SUMA0.par,
      esperadoDelDeck: [1, 3, 6, 10],
      items: ITEMS.length,
      numericas: 7
    };
  }

  var API = {
    HOJAS: HOJAS, ARBOL: ARBOL, CODIGO: CODIGO, PRESETS: PRESETS, ITEMS: ITEMS,
    SUMA0: SUMA0, SUMA100: SUMA100, MAX0: MAX0,
    corrida: corrida, simular: simular, estado: estado, cerrada: cerrada,
    opcionesRaiz: opcionesRaiz,
    opcionesSubarbolDerecho: opcionesSubarbolDerecho,
    opcionesPrefijoHoja3: opcionesPrefijoHoja3,
    opcionesFinalHoja3: opcionesFinalHoja3,
    opcionesFinalHoja4: opcionesFinalHoja4,
    opcionesPrimeraHojaCon100: opcionesPrimeraHojaCon100,
    opcionesAplicacionesDeF: opcionesAplicacionesDeF,
    verificar: verificar
  };
  if (typeof module !== "undefined") { module.exports = API; }
  if (typeof document === "undefined") { return; }

  /* ================ la pagina ================ */

  var NUMERICAS = ["raiz", "der", "pref3", "fin3", "fin4", "con100", "efes"];
  var acertadas = {};
  var resueltos = 0;
  var fallados = 0;

  var ANCHO = 134;
  var LAYOUT = {
    raiz: { cx: 300, cy: 34, alto: 46 },
    izq: { cx: 150, cy: 116, alto: 46 },
    der: { cx: 450, cy: 116, alto: 46 },
    h1: { cx: 75, cy: 206, alto: 74 },
    h2: { cx: 225, cy: 206, alto: 74 },
    h3: { cx: 375, cy: 206, alto: 74 },
    h4: { cx: 525, cy: 206, alto: 74 }
  };
  var ARISTAS = [["raiz", "izq"], ["raiz", "der"], ["izq", "h1"], ["izq", "h2"],
                 ["der", "h3"], ["der", "h4"]];
  var VALOR_HOJA = { h1: HOJAS[0], h2: HOJAS[1], h3: HOJAS[2], h4: HOJAS[3] };
  var ORDEN_CAJAS = ["raiz", "izq", "der", "h1", "h2", "h3", "h4"];

  function titulo(x, y, texto) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="11.5" ' +
      'font-weight="700" fill="#24292f">' + texto + '</text>';
  }

  function fila(x, y, rotulo, valor) {
    var hay = valor !== undefined && valor !== null;
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="11">' +
      '<tspan fill="#6b7280">' + rotulo + '</tspan>' +
      '<tspan dx="4" font-weight="700" fill="' + (hay ? "#1f5fa8" : "#b6bec8") + '">' +
      (hay ? valor : "·") + '</tspan></text>';
  }

  function caja(id, e, actualId) {
    var L = LAYOUT[id];
    var esHoja = VALOR_HOJA[id] !== undefined;
    var relleno = esHoja ? "#e7f2e8" : (id === "raiz" ? "#fbe9e7" : "#fdf1dc");
    var borde = esHoja ? "#2e7d32" : (id === "raiz" ? "#b3261e" : "#e8a13d");
    var activo = id === actualId;
    var s = '<rect x="' + (L.cx - ANCHO / 2) + '" y="' + (L.cy - L.alto / 2) +
      '" width="' + ANCHO + '" height="' + L.alto + '" rx="7" fill="' +
      (activo ? "#ffe9a8" : relleno) + '" stroke="' + borde + '" stroke-width="' +
      (activo ? 3 : 1.2) + '"/>';
    if (esHoja) {
      s = s + titulo(L.cx, L.cy - 20, "Hoja: " + VALOR_HOJA[id]);
      s = s + fila(L.cx, L.cy - 4, "reducido", e.reducido[id]);
      s = s + fila(L.cx, L.cy + 12, "prefijo", e.prefijo[id]);
      s = s + fila(L.cx, L.cy + 28, "queda", e.final[id]);
    } else {
      s = s + fila(L.cx, L.cy - 5, "reducido", e.reducido[id]);
      s = s + fila(L.cx, L.cy + 12, "prefijo", e.prefijo[id]);
    }
    return s;
  }

  function aristas() {
    return ARISTAS.map(function (ar) {
      var p = LAYOUT[ar[0]];
      var h = LAYOUT[ar[1]];
      return '<line x1="' + p.cx + '" y1="' + (p.cy + p.alto / 2) + '" x2="' + h.cx +
        '" y2="' + (h.cy - h.alto / 2) + '" stroke="#c7cfd9" stroke-width="2"/>';
    }).join("");
  }

  function pintarArbol(e, actualId) {
    document.getElementById("arbol").innerHTML =
      '<svg viewBox="0 0 600 252" width="100%" role="img" aria-label="' +
      'Árbol del scan con el reducido y el prefijo de cada nodo">' + aristas() +
      ORDEN_CAJAS.map(function (id) { return caja(id, e, actualId); }).join("") +
      '</svg>';
  }

  function lista(e) {
    return "[" + EN_ORDEN.map(function (id) {
      return e.final[id] === undefined ? "·" : e.final[id];
    }).join(", ") + "]";
  }

  function alPintar(e) {
    var est = estado(e.pasos, e.k);
    pintarArbol(est, e.actual ? e.actual.nodoId : null);
    var fUp = e.conteos[3] || 0;
    var fDown = (e.conteos[4] || 0) + (e.conteos[7] || 0);
    var par = (e.conteos[2] || 0) + (e.conteos[5] || 0);
    document.getElementById("cuenta-fup").textContent = fUp;
    document.getElementById("cuenta-fdown").textContent = fDown;
    document.getElementById("cuenta-f").textContent = fUp + fDown;
    document.getElementById("cuenta-par").textContent = par;
    document.getElementById("hojas-traza").textContent = lista(est);
    var pie = document.getElementById("pie-traza");
    var op = OPERACIONES[e.params.op].rotulo;
    if (!e.actual) {
      pie.textContent = "Con " + op + " y a0 = " + e.params.a0 +
        ". Primero suben las anotaciones de cada subárbol y después baja el prefijo " +
        "desde la raíz. Avance paso a paso y mire en qué nodo entra cada aplicación de f.";
      return;
    }
    if (e.terminado) {
      pie.textContent = "Con " + op + " y a0 = " + e.params.a0 + " las hojas quedan en " +
        lista(est) + ", y cada una trae combinado todo lo que está a su izquierda. " +
        "Las dos pasadas aplicaron f " + (fUp + fDown) + " veces y llamaron " +
        par + " veces a parallel.";
      return;
    }
    pie.textContent = (e.actual.tramo === "upsweep" ? "Sube el reduce. " :
      "Baja el prefijo. ") + e.actual.detalle;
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
        Motor.reiniciar({ op: p.op, a0: p.a0 });
      });
      caja.appendChild(b);
    });
    caja.children[0].className = caja.children[0].className + " primario";
  }

  function cuentaAcertadas() {
    var n = 0;
    var k;
    for (k in acertadas) {
      if (acertadas[k]) { n = n + 1; }
    }
    return n;
  }

  function marcar() {
    document.getElementById("marcador-numericas").textContent =
      "valores acertados: " + cuentaAcertadas() + " de " + NUMERICAS.length;
    document.getElementById("marcador-items").textContent =
      "resueltos: " + resueltos + " de " + ITEMS.length +
      "    ·    opciones falladas: " + fallados;
    if (cuentaAcertadas() === NUMERICAS.length && resueltos === ITEMS.length) {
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
      rotar(item.opciones, indice + 2).forEach(function (o) {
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
  Motor.iniciar({
    codigo: CODIGO,
    simular: simular,
    chips: [
      { campo: "nodo", rotulo: "nodo" },
      { campo: "hecho", rotulo: "cuenta" },
      { campo: "fUp", rotulo: "f al subir", clase: "cuenta" },
      { campo: "fDown", rotulo: "f al bajar", clase: "cuenta" },
      { campo: "par", rotulo: "parallel", clase: "cuenta" }
    ],
    paramsIniciales: { op: PRESETS[0].op, a0: PRESETS[0].a0 },
    alPintar: alPintar
  });
  Motor.opcionesNumericas("opciones-raiz", "veredicto-raiz", opcionesRaiz);
  Motor.opcionesNumericas("opciones-der", "veredicto-der", opcionesSubarbolDerecho);
  Motor.opcionesNumericas("opciones-pref3", "veredicto-pref3", opcionesPrefijoHoja3);
  Motor.opcionesNumericas("opciones-hoja3", "veredicto-hoja3", opcionesFinalHoja3);
  Motor.opcionesNumericas("opciones-fin4", "veredicto-fin4", opcionesFinalHoja4);
  Motor.opcionesNumericas("opciones-con100", "veredicto-con100", opcionesPrimeraHojaCon100);
  Motor.opcionesNumericas("opciones-efes", "veredicto-efes", opcionesAplicacionesDeF);
  vigilar("opciones-raiz", "veredicto-raiz", "raiz");
  vigilar("opciones-der", "veredicto-der", "der");
  vigilar("opciones-pref3", "veredicto-pref3", "pref3");
  vigilar("opciones-hoja3", "veredicto-hoja3", "fin3");
  vigilar("opciones-fin4", "veredicto-fin4", "fin4");
  vigilar("opciones-con100", "veredicto-con100", "con100");
  vigilar("opciones-efes", "veredicto-efes", "efes");
  marcar();
})();
