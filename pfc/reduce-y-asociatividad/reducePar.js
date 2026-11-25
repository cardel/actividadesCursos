/* reducePar: el arbol del reparto y la asociatividad como precondicion.
   El codigo que la pagina muestra es el de la clase: reduceSegmentoSec y
   reducePar sobre un segmento de arreglo, con la comparacion j - i <
   umbralReduce. La simulacion lo corre de verdad sobre ocho valores y de ahi
   salen los pasos, los contadores por linea, el resultado y los totales.
   Nada esta escrito a mano: el contraejemplo de la media, los dos ordenes
   sobre las hojas 1, 2, 3, 4 y la diferencia entre el reparto y la cadena en
   punto flotante se calculan aqui.
   Los distractores son los errores que de verdad aparecen: leer el umbral como
   un tope inclusivo, contar una aplicacion de f por elemento, confundir la
   altura del arbol con el trabajo, cambiar una agrupacion por la otra y pedir
   conmutatividad donde lo que hace falta es asociatividad. */
(function () {

  var XS = [3, 1, 4, 1, 5, 9, 2, 6];
  var HOJAS4 = [1, 2, 3, 4];
  var TOLERANCIA = 1e-6;
  var REPETIDO = 0.1;
  var CUANTOS_REALES = 1024;
  var UMBRAL_CLASE = 1024;

  var OPS = {
    suma: {
      rotulo: "suma", sujeto: "La suma de enteros", simbolo: "(a, b) => a + b",
      aplicar: function (a, b) { return a + b; }
    },
    maximo: {
      rotulo: "máximo", sujeto: "El máximo", simbolo: "(a, b) => math.max(a, b)",
      aplicar: function (a, b) { return a > b ? a : b; }
    },
    media: {
      rotulo: "media de dos valores", sujeto: "La media de dos valores",
      simbolo: "(a, b) => (a + b) / 2",
      aplicar: function (a, b) { return (a + b) / 2; }
    }
  };

  var PRESETS = [
    { clave: "suma-2", op: "suma", umbral: 2 },
    { clave: "maximo-2", op: "maximo", umbral: 2 },
    { clave: "suma-8", op: "suma", umbral: 8 },
    { clave: "media-2", op: "media", umbral: 2 }
  ];

  var CODIGO = [
    { txt: "def reduceSegmentoSec[A](xs: Array[A], i: Int, j: Int,", num: null, bloque: 1 },
    { txt: "                         f: (A, A) => A): A = {", num: null, bloque: 1 },
    { txt: "  def aux(k: Int, acc: A): A =", num: null, bloque: 1 },
    { txt: "    if (k >= j) acc", num: null, bloque: 1 },
    { txt: "    else aux(k + 1, f(acc, xs(k)))", num: 1, bloque: 1 },
    { txt: "  aux(i + 1, xs(i))", num: 2, bloque: 1 },
    { txt: "}", num: null, bloque: 1 },
    { txt: "", num: null },
    { txt: "def reducePar[A](xs: Array[A], i: Int, j: Int,", num: null, bloque: 2 },
    { txt: "                 f: (A, A) => A): A = {", num: null, bloque: 2 },
    { txt: "  require(j > i)", num: null, bloque: 2 },
    { txt: "  if (j - i < umbralReduce) reduceSegmentoSec(xs, i, j, f)", num: 3, bloque: 2 },
    { txt: "  else {", num: null, bloque: 2 },
    { txt: "    val m = i + (j - i) / 2", num: null, bloque: 2 },
    { txt: "    val (r1, r2) = parallel(", num: 4, bloque: 2 },
    { txt: "      reducePar(xs, i, m, f),", num: null, bloque: 2 },
    { txt: "      reducePar(xs, m, j, f)", num: null, bloque: 2 },
    { txt: "    )", num: null, bloque: 2 },
    { txt: "    f(r1, r2)", num: 5, bloque: 2 },
    { txt: "  }", num: null, bloque: 2 },
    { txt: "}", num: null, bloque: 2 }
  ];

  var L_HOJA_F = 1, L_HOJA_ENTRA = 2, L_LLAMADA = 3, L_PARALLEL = 4, L_COMBINA = 5;

  /* --- numeros con coma decimal ------------------------------------- */

  function coma(x) {
    var s = Math.round(x * 1e9) / 1e9;
    return String(s).replace(".", ",");
  }

  /* El valor que sale del punto flotante, con todos sus digitos y con coma
     decimal: lo que se compara es justo esa cola. */
  function crudo(x) {
    return String(x).replace(".", ",");
  }

  function exponencial(x) {
    var s = x.toExponential(2);
    return s.replace(".", ",").replace("e", " · 10^");
  }

  function veces(n, singular, plural) {
    return n + " " + (n === 1 ? singular : plural);
  }

  function rango(i, j) {
    return "[" + i + ", " + j + ")";
  }

  /* --- el reparto, corriendo el codigo del panel -------------------- */

  /* Un recorrido del arbol que reducePar genera: en cada llamada se mide el
     segmento, y segun la comparacion con el umbral o se reduce en secuencia o
     se parte por la mitad y se combinan los dos resultados. */
  function correr(xs, umbral, op) {
    var f = OPS[op].aplicar;
    var pasos = [];
    var nf = 0;
    var npar = 0;
    var nhojas = 0;
    var nfHoja = 0;

    function anota(linea, accion, i, j, valor, nivel) {
      pasos.push({
        linea: linea, accion: accion, rango: rango(i, j),
        tam: j - i, valor: valor === null ? "–" : coma(valor),
        nivel: nivel, nf: nf, npar: npar
      });
    }

    function visita(i, j, nivel) {
      var tam = j - i;
      var hoja = tam < umbral;
      anota(L_LLAMADA, tam + (tam === 1 ? " elemento, " : " elementos, ") +
        (hoja ? "bajo el umbral" : "sobre el umbral"), i, j, null, nivel);
      if (hoja) {
        nhojas = nhojas + 1;
        var acc = xs[i];
        anota(L_HOJA_ENTRA, "arranca en xs(" + i + ")", i, j, acc, nivel);
        var k;
        for (k = i + 1; k < j; k = k + 1) {
          var antes = acc;
          acc = f(acc, xs[k]);
          nf = nf + 1;
          nfHoja = nfHoja + 1;
          anota(L_HOJA_F, "f(" + coma(antes) + ", " + coma(xs[k]) + ")",
            i, j, acc, nivel);
        }
        return acc;
      }
      var m = i + Math.floor(tam / 2);
      npar = npar + 1;
      anota(L_PARALLEL, "parallel de " + rango(i, m) + " y " + rango(m, j),
        i, j, null, nivel);
      var r1 = visita(i, m, nivel + 1);
      var r2 = visita(m, j, nivel + 1);
      var r = f(r1, r2);
      nf = nf + 1;
      anota(L_COMBINA, "f(" + coma(r1) + ", " + coma(r2) + ")", i, j, r, nivel);
      return r;
    }

    var total = visita(0, xs.length, 0);
    return {
      pasos: pasos, total: total, nf: nf, npar: npar,
      nhojas: nhojas, nfHoja: nfHoja, nfCombina: nf - nfHoja,
      umbral: umbral, op: op
    };
  }

  /* La cadena del reduce secuencial, que es la forma del deck:
     f(... f(f(a1, a2), a3) ..., an). */
  function encadenar(xs, op) {
    var f = OPS[op].aplicar;
    var acc = xs[0];
    var k;
    for (k = 1; k < xs.length; k = k + 1) { acc = f(acc, xs[k]); }
    return acc;
  }

  function medir(preset) {
    var r = correr(XS, preset.umbral, preset.op);
    return {
      clave: preset.clave, op: preset.op, umbral: preset.umbral,
      npar: r.npar, nf: r.nf, nfHoja: r.nfHoja, nfCombina: r.nfCombina,
      nhojas: r.nhojas, pasos: r.pasos.length,
      reparto: r.total, cadena: encadenar(XS, preset.op)
    };
  }

  var MEDIDAS = {};
  PRESETS.forEach(function (p) { MEDIDAS[p.clave] = medir(p); });

  function simular(params) {
    var preset = PRESETS[0];
    PRESETS.forEach(function (p) { if (p.clave === params.preset) { preset = p; } });
    return correr(XS, preset.umbral, preset.op).pasos;
  }

  /* --- las dos agrupaciones de la media ----------------------------- */

  var MEDIA = OPS.media.aplicar;
  var CONTRA = {
    a: 1, b: 2, c: 3,
    izquierda: MEDIA(MEDIA(1, 2), 3),
    derecha: MEDIA(1, MEDIA(2, 3)),
    dentroIzq: MEDIA(1, 2),
    dentroDer: MEDIA(2, 3)
  };
  CONTRA.brecha = Math.abs(CONTRA.izquierda - CONTRA.derecha);

  var CUATRO = {
    reparto: correr(HOJAS4, 2, "media").total,
    cadena: encadenar(HOJAS4, "media"),
    mitadIzq: MEDIA(1, 2),
    mitadDer: MEDIA(3, 4),
    hastaTres: MEDIA(MEDIA(1, 2), 3),
    porLaDerecha: MEDIA(1, MEDIA(2, MEDIA(3, 4))),
    promedio: (1 + 2 + 3 + 4) / 4
  };
  CUATRO.brecha = Math.abs(CUATRO.reparto - CUATRO.cadena);

  /* --- la suma de reales, que redondea en cada paso ------------------ */

  function reales(cuantos, umbral) {
    var ys = [];
    var i;
    for (i = 0; i < cuantos; i = i + 1) { ys.push(REPETIDO); }
    var r = correr(ys, umbral, "suma");
    var sec = encadenar(ys, "suma");
    return {
      cuantos: cuantos, umbral: umbral, reparto: r.total, cadena: sec,
      brecha: Math.abs(r.total - sec), pasa: Math.abs(r.total - sec) < TOLERANCIA
    };
  }

  var REALES = reales(CUANTOS_REALES, UMBRAL_CLASE);
  var REALES_CORTO = reales(8, 2);

  /* --- carta 1: las llamadas a parallel con el umbral justo ---------- */

  function opcionesParallel() {
    var m = MEDIDAS["suma-8"];
    return [
      { valor: m.npar, clave: "correcta",
        razon: "Una. El umbral entra en la condición con menor estricto: " +
          "<code>8 - 0 &lt; 8</code> es falso, de modo que el segmento de ocho " +
          "se parte en dos de cuatro. Cada mitad ya queda bajo el umbral y " +
          "<code>reduceSegmentoSec</code> la recorre." },
      { valor: 0, clave: "tope-inclusivo",
        razon: "Para que no hubiera ninguna llamada el umbral tendría que pasar " +
          "del tamaño, 9 o más. Con el umbral justo en 8 la comparación " +
          "<code>j - i &lt; umbralReduce</code> no se cumple y el primer " +
          "segmento todavía se parte." },
      { valor: MEDIDAS["suma-2"].npar, clave: "arbol-completo",
        razon: "Siete llamadas salen con umbral 2, donde la recursión baja hasta " +
          "las hojas de un elemento. Con umbral 8 se detiene en el primer nivel." },
      { valor: 2, clave: "una-por-mitad",
        razon: "Las mitades son dos y <code>parallel</code> recibe las dos " +
          "llamadas de una vez. El contador cuenta cuántas veces se evalúa esa " +
          "línea, no cuántas tareas salen de ella." }
    ];
  }

  /* --- carta 3: las aplicaciones de f -------------------------------- */

  function opcionesAplicaciones() {
    var m = MEDIDAS["suma-2"];
    return [
      { valor: XS.length, clave: "una-por-elemento",
        razon: "Ocho es el número de elementos. La primera aplicación ya junta dos " +
          "de ellos, así que las aplicaciones son una menos." },
      { valor: m.nf, clave: "correcta",
        razon: "Siete. Cada aplicación consume dos valores y deja uno, de modo " +
          "que llegar de ocho elementos a uno pide siete. Con umbral 2 las " +
          "siete son combinaciones de nodo: la hoja trae un solo elemento y " +
          "<code>aux</code> lo devuelve sin aplicar <code>f</code>." },
      { valor: XS.length / 2, clave: "primer-nivel",
        razon: "Cuatro son las parejas de elementos vecinos, las combinaciones de " +
          "abajo. Encima quedan dos más y la de la raíz." },
      { valor: 3, clave: "altura",
        razon: "Tres es la altura del árbol, <code>log2 8</code>, y mide la " +
          "profundidad del reparto. Las aplicaciones de <code>f</code> son el " +
          "trabajo, y suman 4 + 2 + 1." }
    ];
  }

  /* --- carta 4: el contraejemplo de la media ------------------------- */

  function opcionesIzquierda() {
    return [
      { valor: coma(CONTRA.derecha), clave: "la-otra-agrupacion",
        razon: "1,75 sale de la agrupación de la derecha, " +
          "<code>f(1, f(2, 3))</code>. Que las dos cuentas no coincidan es lo " +
          "que dice que la media de dos valores no es asociativa." },
      { valor: coma(CONTRA.dentroDer), clave: "parentesis-de-dentro",
        razon: "<code>f(2, 3)</code> vale 2,5 y es el paréntesis de dentro de " +
          "la otra agrupación. Aquí la primera media es <code>f(1, 2)</code>." },
      { valor: coma(CONTRA.izquierda), clave: "correcta",
        razon: "<code>f(1, 2)</code> da 1,5, y promediar 1,5 con el 3 da 2,25. " +
          "El 1 y el 2 pasan por dos medias, de modo que cada uno pesa un " +
          "cuarto del resultado, y el 3 pesa la mitad." },
      { valor: coma((1 + 2 + 3) / 3), clave: "promedio",
        razon: "2 es el promedio de los tres valores. La media de dos valores " +
          "aplicada en cadena no da el promedio: el valor que entra al final " +
          "pesa más que los primeros." }
    ];
  }

  function opcionesDerecha() {
    return [
      { valor: coma(CONTRA.dentroIzq), clave: "parentesis-de-dentro",
        razon: "<code>f(1, 2)</code> da 1,5 y es la primera media de la otra " +
          "agrupación. En esta el paréntesis de dentro es <code>f(2, 3)</code>." },
      { valor: coma((1 + 2 + 3) / 3), clave: "promedio",
        razon: "El promedio de los tres valores es 2, y ninguna de las dos " +
          "agrupaciones lo alcanza. Las dos reparten pesos desiguales." },
      { valor: coma(CONTRA.izquierda), clave: "la-otra-agrupacion",
        razon: "2,25 sale de la agrupación de la izquierda, " +
          "<code>f(f(1, 2), 3)</code>. Entre las dos hay " +
          coma(CONTRA.brecha) + " de diferencia, y ninguna licencia formal " +
          "permite descartarla." },
      { valor: coma(CONTRA.derecha), clave: "correcta",
        razon: "<code>f(2, 3)</code> da 2,5, y promediar el 1 con ese 2,5 da " +
          "1,75. Aquí el 1 pesa la mitad del resultado y el 2 y el 3 un cuarto " +
          "cada uno." }
    ];
  }

  /* --- carta 5: las hojas 1, 2, 3, 4 en los dos ordenes -------------- */

  function opcionesReparto() {
    return [
      { valor: coma(CUATRO.cadena), clave: "el-encadenado",
        razon: "3,125 es el valor de la cadena <code>f(f(f(1, 2), 3), 4)</code>. " +
          "El reparto no arrastra un acumulado de izquierda a derecha: combina " +
          "las dos mitades entre sí." },
      { valor: coma(CUATRO.porLaDerecha), clave: "cadena-por-la-derecha",
        razon: "La cadena agrupada por la derecha, <code>f(1, f(2, f(3, 4)))</code>, " +
          "da 1,875. El reparto parte el segmento por la mitad, así que su " +
          "árbol queda equilibrado y no en escalera." },
      { valor: coma(CUATRO.reparto), clave: "correcta",
        razon: "El reparto combina <code>f(1, 2)</code>, que da 1,5, con " +
          "<code>f(3, 4)</code>, que da 3,5, y la media de los dos da 2,5. Con " +
          "cuatro hojas el árbol queda equilibrado y el resultado coincide con " +
          "el promedio de los cuatro valores." },
      { valor: coma(CUATRO.mitadIzq), clave: "solo-la-izquierda",
        razon: "1,5 es lo que devuelve la mitad izquierda. Falta la combinación " +
          "de la raíz con lo que devuelve la derecha, " +
          coma(CUATRO.mitadDer) + "." }
    ];
  }

  function opcionesCadena() {
    return [
      { valor: coma(CUATRO.reparto), clave: "el-reparto",
        razon: "2,5 es el valor del reparto, que con cuatro hojas coincide con " +
          "el promedio. La cadena se separa de él en " + coma(CUATRO.brecha) +
          ", y esa separación es lo que desaparece cuando <code>f</code> es " +
          "asociativa." },
      { valor: coma(CUATRO.hastaTres), clave: "le-falta-una-hoja",
        razon: "Con 2,25 la cuenta se detiene en el 3, <code>f(f(1, 2), 3)</code>. " +
          "Queda la cuarta hoja por entrar, y entra promediándose con todo lo " +
          "acumulado." },
      { valor: coma(CUATRO.mitadDer), clave: "ultimas-dos",
        razon: "<code>f(3, 4)</code> da 3,5, una de las combinaciones del " +
          "reparto. La cadena llega al 4 arrastrando ya lo que lleva de 1, 2 y 3." },
      { valor: coma(CUATRO.cadena), clave: "correcta",
        razon: "La cadena aplica <code>f</code> de izquierda a derecha: 1,5, " +
          "después 2,25 con el 3, y 3,125 con el 4. El último valor se lleva la " +
          "mitad del resultado y el primero un octavo." }
    ];
  }

  /* --- carta 6: que operaciones son asociativas ---------------------- */

  /* Cada operacion trae su terna y la pagina evalua las dos agrupaciones, de
     modo que el contraejemplo aparece calculado y no afirmado. */
  function conjunto(xs) {
    var fuera = [];
    xs.forEach(function (x) { if (fuera.indexOf(x) < 0) { fuera.push(x); } });
    fuera.sort(function (a, b) { return a - b; });
    return fuera;
  }

  var DOMINIOS = {
    entero: function (x) { return coma(x); },
    lista: function (x) { return "List(" + x.join(", ") + ")"; },
    conjunto: function (x) { return "Set(" + x.join(", ") + ")"; },
    cadena: function (x) { return "\"" + x + "\""; }
  };

  var OPERACIONES = [
    {
      nombre: "suma de enteros", expr: "(a, b) => a + b", dominio: "entero",
      terna: [5, 3, 2], correcta: "si",
      f: function (a, b) { return a + b; },
      nota: "La suma de enteros es asociativa y conmutativa, y es el caso con " +
        "que la clase comprueba <code>reducePar</code> contra " +
        "<code>reduceSec</code> por igualdad."
    },
    {
      nombre: "resta de enteros", expr: "(a, b) => a - b", dominio: "entero",
      terna: [5, 3, 2], correcta: "no",
      f: function (a, b) { return a - b; },
      nota: "Mover el paréntesis cambia el signo con que entra el tercer valor, " +
        "y por eso un segmento reducido con resta depende de dónde se parta."
    },
    {
      nombre: "máximo", expr: "(a, b) => math.max(a, b)", dominio: "entero",
      terna: [4, 7, 2], correcta: "si",
      f: function (a, b) { return a > b ? a : b; },
      nota: "El máximo de un segmento es el mayor de los máximos de sus " +
        "mitades, cualquiera que sea el corte."
    },
    {
      nombre: "media de dos valores", expr: "(a, b) => (a + b) / 2", dominio: "entero",
      terna: [1, 2, 3], correcta: "no",
      f: function (a, b) { return (a + b) / 2; },
      nota: "Es conmutativa y aun así no se puede repartir: el valor que entra " +
        "al final pesa la mitad del resultado, de modo que el peso de cada " +
        "hoja depende de la forma del árbol."
    },
    {
      nombre: "concatenación de listas", expr: "(a, b) => a ++ b", dominio: "lista",
      terna: [[1], [2], [3]], correcta: "si",
      f: function (a, b) { return a.concat(b); },
      nota: "No es conmutativa, porque <code>List(1) ++ List(2)</code> no es " +
        "<code>List(2) ++ List(1)</code>, y <code>reducePar</code> la acepta " +
        "igual: las mitades se combinan siempre con la izquierda primero."
    },
    {
      nombre: "división de reales", expr: "(a, b) => a / b", dominio: "entero",
      terna: [16, 4, 2], correcta: "no",
      f: function (a, b) { return a / b; },
      nota: "En la segunda agrupación el divisor es un cociente, y dividir " +
        "por un cociente multiplica. De ahí la distancia entre las dos."
    },
    {
      nombre: "unión de conjuntos", expr: "(a, b) => a union b", dominio: "conjunto",
      terna: [[1, 2], [2, 3], [3, 4]], correcta: "si",
      f: function (a, b) { return conjunto(a.concat(b)); },
      nota: "Un elemento está en la unión cuando está en alguno de los tres " +
        "conjuntos, y eso no depende de cómo se agrupen."
    },
    {
      nombre: "concatenación de cadenas", expr: "(a, b) => a + b", dominio: "cadena",
      terna: ["re", "du", "ce"], correcta: "si",
      f: function (a, b) { return a + b; },
      nota: "Los caracteres quedan en el mismo orden con cualquier agrupación, " +
        "y por eso un texto largo se puede armar por segmentos en paralelo."
    }
  ];

  function evaluarOperacion(o) {
    var t = o.terna;
    var ver = DOMINIOS[o.dominio];
    var izq = o.f(o.f(t[0], t[1]), t[2]);
    var der = o.f(t[0], o.f(t[1], t[2]));
    var iguales = ver(izq) === ver(der);
    return {
      terna: t.map(ver).join(", "),
      izquierda: ver(izq), derecha: ver(der), iguales: iguales,
      cierre: "f(f(a, b), c) = " + ver(izq) + " y f(a, f(b, c)) = " + ver(der) +
        ". " + (iguales
          ? "Las dos agrupaciones coinciden. "
          : "Las dos agrupaciones difieren. ") + o.nota
    };
  }

  var CLASIFICACION = {
    opciones: ["sí, es asociativa", "no lo es"],
    items: OPERACIONES.map(function (o) {
      var e = evaluarOperacion(o);
      return {
        nombre: o.nombre, expr: o.expr, terna: e.terna,
        correcta: o.correcta, cierre: e.cierre,
        coherente: (o.correcta === "si") === e.iguales
      };
    })
  };

  /* --- carta 8: lo que la asociatividad garantiza -------------------- */

  var ITEMS = [
    {
      titulo: "Qué queda garantizado cuando f es asociativa",
      pregunta: "¿Qué autoriza la precondición de reducePar?",
      cierre: "El orden de combinación deja de importar, y de ahí la igualdad " +
        "del deck entre la agrupación del paralelo y la del secuencial.",
      opciones: [
        { txt: "que cualquier operación binaria se pueda repartir entre núcleos sin que cambie el valor que devuelve",
          fallo: "La asociatividad es una propiedad de <code>f</code>, no de " +
            "<code>reducePar</code>. La media de dos valores es binaria y no la " +
            "cumple: con ella el reparto sobre los ocho datos devuelve " +
            coma(MEDIDAS["media-2"].reparto) + " donde la cadena devuelve " +
            coma(MEDIDAS["media-2"].cadena) + "." },
        { txt: "que f se pueda aplicar a sus dos argumentos en cualquier orden, de modo que f(a, b) y f(b, a) den el mismo valor",
          fallo: "La conmutatividad es otra propiedad. La " +
            "concatenación de listas es asociativa y no conmutativa: " +
            "<code>List(1) ++ List(2)</code> no es " +
            "<code>List(2) ++ List(1)</code>." },
        { txt: "que el resultado no dependa del orden de combinación, así que el árbol del reparto da lo que da la cadena",
          correcta: true },
        { txt: "que el reparto termine antes que la cadena, porque las dos mitades se evalúan al mismo tiempo",
          fallo: "El tiempo es justo lo que la demostración de corrección deja " +
            "fuera. Lo que prueba es que las dos evaluaciones dan el mismo " +
            "valor, y cuánto tarda cada una depende del umbral, de los núcleos " +
            "y de lo que cueste lanzar una tarea." }
      ]
    },
    {
      titulo: "La otra propiedad que se suele pedir de más",
      pregunta: "¿Necesita reducePar que f sea además conmutativa?",
      cierre: "No la necesita. Las mitades llegan a f en el orden de los " +
        "índices, con la izquierda primero, y eso no cambia con el umbral ni " +
        "con cuál de las dos tareas termine antes.",
      opciones: [
        { txt: "no: las dos mitades se combinan siempre en el mismo orden, f(r1, r2), con la del segmento izquierdo primero",
          correcta: true },
        { txt: "sí: las dos llamadas de parallel pueden terminar en cualquier orden y el resultado no puede depender de cuál llegue antes",
          fallo: "Terminan en cualquier orden y cada una deja su valor en su " +
            "propia variable. <code>f(r1, r2)</code> recibe primero el del " +
            "segmento izquierdo sin importar cuál acabó antes." },
        { txt: "sí cuando el umbral es pequeño, porque entonces hay más combinaciones y alguna puede quedar invertida",
          fallo: "El umbral cambia cuántas combinaciones hay, no en qué orden " +
            "recibe cada una sus argumentos. Con umbral 2 sobre ocho elementos " +
            "son " + MEDIDAS["suma-2"].nfCombina + ", todas con la mitad " +
            "izquierda en el primer argumento." },
        { txt: "no, y tampoco hace falta que sea asociativa, porque el reparto respeta el orden de los índices del arreglo",
          fallo: "Respeta el orden y agrupa distinto, y agrupar distinto es " +
            "exactamente lo que pide asociatividad. Sobre las hojas 1, 2, 3, 4 " +
            "la media devuelve " + coma(CUATRO.reparto) + " repartida y " +
            coma(CUATRO.cadena) + " encadenada, con los índices intactos." }
      ]
    },
    {
      titulo: "La suma de reales y la comparación con tolerancia",
      pregunta: "¿Por qué la prueba de la clase no pide igualdad?",
      cierre: "Cada suma en punto flotante redondea, y cuánto redondea depende " +
        "de la agrupación. La diferencia que la página mide, " +
        exponencial(REALES.brecha) + ", cabe de sobra en la tolerancia de " +
        exponencial(TOLERANCIA) + ".",
      opciones: [
        { txt: "porque parallel puede entregar las mitades en distinto orden y la suma de reales no es conmutativa",
          fallo: "La suma en punto flotante sí es conmutativa: <code>a + b</code> " +
            "y <code>b + a</code> dan el mismo valor. Lo que mueve el resultado " +
            "es dónde caen los paréntesis." },
        { txt: "porque en punto flotante cada suma redondea, y el redondeo depende de cómo queden agrupados los sumandos",
          correcta: true },
        { txt: "porque un arreglo de 1024 copias de 0,1 es demasiado grande y el error de cada suma se acumula sin cota",
          fallo: "El tamaño agrava la diferencia y no la causa: con ocho copias " +
            "de 0,1 las dos cuentas ya se separan en " +
            exponencial(REALES_CORTO.brecha) + "." },
        { txt: "porque en un programa paralelo no se puede comparar un valor exacto, al no saberse qué hilo escribió el resultado",
          fallo: "Ningún hilo escribe sobre el resultado de otro: cada llamada " +
            "devuelve su valor y la combinación los junta. Sobre enteros el " +
            "mismo código se comprueba con igualdad y la comprobación pasa." }
      ]
    },
    {
      titulo: "El segmento vacío",
      pregunta: "¿Qué hace reducePar cuando j no es mayor que i?",
      cierre: "La precondición corta la ejecución. <code>reduce</code> recibe " +
        "la operación y nada más, de modo que sobre un segmento sin elementos " +
        "no hay ningún valor que devolver.",
      opciones: [
        { txt: "devuelve el elemento neutro de f, que reducePar deduce del tipo A cuando el segmento queda vacío",
          fallo: "La firma trae <code>f: (A, A) => A</code> y nada más, así que " +
            "no hay de dónde sacar un neutro. La operación que recibe un valor " +
            "inicial es <code>fold</code>, y por eso esa sí responde sobre una " +
            "lista vacía." },
        { txt: "devuelve cero, el neutro de la suma, que es lo que también serviría para el máximo y para la concatenación de listas",
          fallo: "El neutro depende de la operación: el del máximo sería el " +
            "menor valor del tipo y el de la concatenación la lista vacía. " +
            "<code>reducePar</code> no conoce la operación más allá de " +
            "<code>f</code>." },
        { txt: "la precondición nunca se dispara, porque partir un segmento por la mitad no produce segmentos vacíos",
          fallo: "Partir no los produce, y la primera llamada sí: " +
            "<code>reducePar(xs, 0, 0, f)</code> sobre un arreglo sin " +
            "elementos entra directo a la precondición." },
        { txt: "require(j > i) corta la ejecución: reduce no recibe valor inicial, de modo que sin elementos no tiene qué devolver",
          correcta: true }
      ]
    }
  ];

  /* --- lo que la pagina reporta en node ------------------------------ */

  function verificar() {
    return {
      datos: XS.join(", "),
      presets: PRESETS.map(function (p) {
        var m = MEDIDAS[p.clave];
        return "umbral " + m.umbral + ", " + OPS[m.op].rotulo + ": parallel " +
          m.npar + ", f " + m.nf + " (" + m.nfHoja + " en hojas, " +
          m.nfCombina + " combinando), hojas " + m.nhojas + ", pasos " +
          m.pasos + ", reparto " + coma(m.reparto) + ", cadena " +
          coma(m.cadena);
      }),
      contraejemplo: "f(f(1, 2), 3) = " + coma(CONTRA.izquierda) +
        ", f(1, f(2, 3)) = " + coma(CONTRA.derecha) +
        ", brecha " + coma(CONTRA.brecha),
      hojas1234: "reparto " + coma(CUATRO.reparto) + ", cadena " +
        coma(CUATRO.cadena) + ", por la derecha " + coma(CUATRO.porLaDerecha) +
        ", brecha " + coma(CUATRO.brecha),
      reales: "1024 copias de 0,1 con umbral 1024: reparto " +
        crudo(REALES.reparto) + ", cadena " + crudo(REALES.cadena) + ", brecha " +
        exponencial(REALES.brecha) + ", pasa la tolerancia " + REALES.pasa +
        "; con ocho copias la brecha es " + exponencial(REALES_CORTO.brecha),
      clasificacion: CLASIFICACION.items.map(function (it) {
        return it.nombre + ": " + it.correcta + " (izq " +
          evaluarOperacion(OPERACIONES[CLASIFICACION.items.indexOf(it)]).izquierda +
          ")";
      }),
      clasificacionCoherente: CLASIFICACION.items.every(function (it) {
        return it.coherente;
      }),
      reparto: {
        si: CLASIFICACION.items.filter(function (i) { return i.correcta === "si"; }).length,
        no: CLASIFICACION.items.filter(function (i) { return i.correcta === "no"; }).length
      },
      correctasPorIndice: ITEMS.map(function (it) {
        return it.opciones.findIndex(function (o) { return o.correcta === true; });
      }),
      items: ITEMS.length + CLASIFICACION.items.length
    };
  }

  var API = {
    XS: XS, HOJAS4: HOJAS4, CODIGO: CODIGO, PRESETS: PRESETS, OPS: OPS,
    MEDIDAS: MEDIDAS, CONTRA: CONTRA, CUATRO: CUATRO,
    REALES: REALES, REALES_CORTO: REALES_CORTO, TOLERANCIA: TOLERANCIA,
    CLASIFICACION: CLASIFICACION, ITEMS: ITEMS,
    crudo: crudo, correr: correr, encadenar: encadenar, simular: simular,
    opcionesParallel: opcionesParallel,
    opcionesAplicaciones: opcionesAplicaciones,
    opcionesIzquierda: opcionesIzquierda, opcionesDerecha: opcionesDerecha,
    opcionesReparto: opcionesReparto, opcionesCadena: opcionesCadena,
    verificar: verificar
  };
  if (typeof module !== "undefined") { module.exports = API; }
  if (typeof document === "undefined") { return; }

  /* ================ la pagina ================ */

  var NUMERICAS = ["parallel", "aplicaciones", "izquierda", "derecha",
                   "reparto", "cadena"];
  var acertadas = {};
  var resueltos = { clasificacion: 0, items: 0 };
  var fallados = 0;
  var presetActual = PRESETS[0].clave;

  function cuentaAcertadas() {
    var n = 0;
    var k;
    for (k in acertadas) { if (acertadas[k]) { n = n + 1; } }
    return n;
  }

  function marcar() {
    document.getElementById("marcador-clasificacion").textContent =
      "resueltas: " + resueltos.clasificacion + " de " +
      CLASIFICACION.items.length;
    document.getElementById("marcador-items").textContent =
      "resueltos: " + resueltos.items + " de " + ITEMS.length +
      "    ·    opciones falladas: " + fallados;
    if (cuentaAcertadas() === NUMERICAS.length &&
        resueltos.clasificacion === CLASIFICACION.items.length &&
        resueltos.items === ITEMS.length) {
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

  function rotuloPreset(p) {
    return "umbral " + p.umbral + ", " + OPS[p.op].rotulo;
  }

  function construirPresets() {
    var caja = document.getElementById("presets");
    PRESETS.forEach(function (p) {
      var b = document.createElement("button");
      b.textContent = rotuloPreset(p);
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(caja.children, function (x) {
          x.className = x.className.replace(" primario", "");
        });
        b.className = b.className + " primario";
        presetActual = p.clave;
        Motor.reiniciar({ preset: p.clave });
      });
      caja.appendChild(b);
    });
    caja.children[0].className = caja.children[0].className + " primario";
  }

  function pintarCuentas(e) {
    var m = MEDIDAS[presetActual];
    var actual = e.actual;
    document.getElementById("cuenta-f").textContent = actual ? actual.nf : 0;
    document.getElementById("cuenta-par").textContent = actual ? actual.npar : 0;
    var pie = document.getElementById("pie-traza");
    var comparacion = document.getElementById("comparacion");
    if (!actual) {
      pie.textContent = "Avance paso a paso. La línea 3 se enciende en cada " +
        "llamada y dice si el segmento cae bajo el umbral, la 4 cuenta las " +
        "llamadas a parallel y la 5 las combinaciones de dos resultados.";
    } else if (e.terminado) {
      pie.textContent = "Umbral " + m.umbral + " con " + OPS[m.op].rotulo +
        ": " + veces(m.npar, "llamada", "llamadas") + " a parallel y " +
        veces(m.nf, "aplicación", "aplicaciones") + " de f" +
        (m.nfHoja > 0
          ? ", " + m.nfHoja + " dentro de las hojas y " + m.nfCombina +
            " combinando mitades"
          : ", todas combinando mitades") +
        ". El reparto devuelve " + coma(m.reparto) + ".";
    } else {
      pie.textContent = "Segmento " + actual.rango + ", nivel " +
        actual.nivel + ": " + actual.accion +
        (actual.valor === "–" ? "." : ". Valor que lleva: " + actual.valor + ".");
    }
    if (m.op === "media") {
      comparacion.className = "lectura alerta";
      comparacion.innerHTML = "Con la media de dos valores el reparto devuelve " +
        "<b>" + coma(m.reparto) + "</b> y la cadena del reduce secuencial " +
        "<b>" + coma(m.cadena) + "</b> sobre esos mismos ocho datos, " +
        coma(Math.abs(m.reparto - m.cadena)) + " de diferencia. El valor " +
        "depende del umbral, y el deck llama a eso no determinista en su valor.";
    } else {
      comparacion.className = "lectura";
      comparacion.innerHTML = "El reparto devuelve <b>" + coma(m.reparto) +
        "</b> y la cadena del reduce secuencial <b>" + coma(m.cadena) +
        "</b>. " + OPS[m.op].sujeto + " es una operación asociativa, de modo " +
        "que las dos agrupaciones coinciden y el umbral solo mueve la forma " +
        "del árbol.";
    }
  }

  function pintarReales() {
    var caja = document.getElementById("tabla-reales");
    var filas = [
      ["reparto con parallel, umbral " + REALES.umbral, crudo(REALES.reparto)],
      ["cadena del reduce secuencial", crudo(REALES.cadena)],
      ["diferencia entre las dos", exponencial(REALES.brecha)],
      ["tolerancia de la prueba", exponencial(TOLERANCIA)]
    ];
    var html = "<table><thead><tr><th>cuenta</th><th>valor</th></tr></thead><tbody>";
    filas.forEach(function (f) {
      html = html + "<tr><td>" + f[0] + "</td><td>" + f[1] + "</td></tr>";
    });
    caja.innerHTML = html + "</tbody></table>";
    document.getElementById("lectura-reales").innerHTML =
      "Sumar " + REALES.cuantos + " copias de 0,1 por el árbol y en cadena da " +
      "valores distintos, separados por " + exponencial(REALES.brecha) +
      ". La prueba de la clase acepta esa separación porque pide " +
      "<code>math.abs(rPar - rSec) &lt; " + "1e-6" + "</code>, y con ocho " +
      "copias la diferencia es todavía más pequeña, " +
      exponencial(REALES_CORTO.brecha) + ".";
  }

  function construirClasificacion() {
    var caja = document.getElementById("clasificacion");
    CLASIFICACION.items.forEach(function (it) {
      var cont = document.createElement("div");
      var nombre = document.createElement("div");
      var datos = document.createElement("div");
      var ops = document.createElement("div");
      var ver = document.createElement("div");
      cont.className = "item";
      nombre.className = "expr";
      nombre.textContent = it.nombre + "   " + it.expr;
      datos.className = "datos";
      datos.textContent = "terna de prueba: " + it.terna;
      ops.className = "opciones";
      ver.className = "veredicto";
      CLASIFICACION.opciones.forEach(function (rotulo, idx) {
        var b = document.createElement("button");
        var clave = idx === 0 ? "si" : "no";
        b.textContent = rotulo;
        b.className = "larga";
        b.addEventListener("click", function () {
          if (clave === it.correcta) {
            b.className = b.className.replace(" errada", "") + " acertada";
            Array.prototype.forEach.call(ops.children, function (x) {
              x.disabled = true;
            });
            ver.className = "veredicto bien";
            ver.textContent = it.cierre;
            resueltos.clasificacion = resueltos.clasificacion + 1;
          } else {
            b.className = b.className + " errada";
            b.disabled = true;
            ver.className = "veredicto mal";
            ver.textContent = it.cierre;
            fallados = fallados + 1;
          }
          marcar();
        });
        ops.appendChild(b);
      });
      cont.appendChild(nombre);
      cont.appendChild(datos);
      cont.appendChild(ops);
      cont.appendChild(ver);
      caja.appendChild(cont);
    });
  }

  function rotar(lista, giro) {
    var corte = giro % lista.length;
    return lista.slice(corte).concat(lista.slice(0, corte));
  }

  function construirItems() {
    var caja = document.getElementById("items");
    ITEMS.forEach(function (item, indice) {
      var cont = document.createElement("div");
      var titulo = document.createElement("div");
      var preg = document.createElement("div");
      var ops = document.createElement("div");
      var ver = document.createElement("div");
      cont.className = "item";
      titulo.className = "expr";
      titulo.textContent = item.titulo;
      preg.className = "pregunta";
      preg.textContent = item.pregunta;
      ops.className = "opciones";
      ver.className = "veredicto";
      rotar(item.opciones, indice + 1).forEach(function (o) {
        var b = document.createElement("button");
        b.className = "larga";
        b.textContent = o.txt;
        b.addEventListener("click", function () {
          if (o.correcta) {
            b.className = b.className.replace(" errada", "") + " acertada";
            Array.prototype.forEach.call(ops.children, function (x) {
              x.disabled = true;
            });
            ver.className = "veredicto bien";
            ver.innerHTML = item.cierre;
            resueltos.items = resueltos.items + 1;
          } else {
            b.className = b.className + " errada";
            b.disabled = true;
            ver.className = "veredicto mal";
            ver.innerHTML = o.fallo;
            fallados = fallados + 1;
          }
          marcar();
        });
        ops.appendChild(b);
      });
      cont.appendChild(titulo);
      cont.appendChild(preg);
      cont.appendChild(ops);
      cont.appendChild(ver);
      caja.appendChild(cont);
    });
  }

  construirPresets();
  pintarReales();
  construirClasificacion();
  construirItems();
  Motor.iniciar({
    codigo: CODIGO,
    simular: simular,
    chips: [
      { campo: "rango", rotulo: "segmento" },
      { campo: "accion", rotulo: "qué hace" },
      { campo: "valor", rotulo: "valor" },
      { campo: "nf", rotulo: "f", clase: "cuenta" },
      { campo: "npar", rotulo: "parallel", clase: "cuenta" }
    ],
    paramsIniciales: { preset: PRESETS[0].clave },
    alPintar: pintarCuentas
  });
  Motor.opcionesNumericas("opciones-parallel", "veredicto-parallel", opcionesParallel);
  Motor.opcionesNumericas("opciones-aplicaciones", "veredicto-aplicaciones", opcionesAplicaciones);
  Motor.opcionesNumericas("opciones-izquierda", "veredicto-izquierda", opcionesIzquierda);
  Motor.opcionesNumericas("opciones-derecha", "veredicto-derecha", opcionesDerecha);
  Motor.opcionesNumericas("opciones-reparto", "veredicto-reparto", opcionesReparto);
  Motor.opcionesNumericas("opciones-cadena", "veredicto-cadena", opcionesCadena);
  NUMERICAS.forEach(function (n) {
    vigilar("opciones-" + n, "veredicto-" + n, n);
  });
  marcar();
})();
