/* aggregate: el recorrido que si se parte, y un combinador que no cumple.
   El codigo es el de la sesion: aggregatePar sobre un segmento de arreglo, con
   su umbral, su seqop y su combop, y el conteo de palabras con Conteo y
   combinar. Nada esta escrito a mano. La pagina corre aggregatePar sobre
   1..8 con los tres presets y de ahi salen los pasos, los contadores por linea
   y los totales; para el conteo de palabras corre contarPar sobre la frase de
   la sesion, la parte en dos en los 49 cortes posibles y compara cada
   resultado con el recorrido secuencial. El contraejemplo de la
   compatibilidad y la comprobacion de que z es neutro tambien se calculan.
   Los distractores son confusiones que ocurren: creer que la asociatividad de
   f alcanza para partir un foldLeft, leer el umbral como el tamano del tramo,
   cruzar el conteo de seqop con el de combop, y dar por neutro a z sin
   mirar combop. */
(function () {

  var NUMEROS = [1, 2, 3, 4, 5, 6, 7, 8];
  var FRASE = "el lenguaje funcional Scala combina datos y tareas";
  var UMBRAL_CLASE = 256;

  var CODIGO = [
    { txt: "def aggregatePar[A, B](xs: Array[A], i: Int, j: Int)(z: B)", num: null },
    { txt: "                      (seqop: (B, A) => B)", num: null },
    { txt: "                      (combop: (B, B) => B): B =", num: null },
    { txt: "  if (j - i < umbralAgg) {", num: 1 },
    { txt: "    def aux(k: Int, acc: B): B =", num: null, bloque: 1 },
    { txt: "      if (k >= j) acc", num: 2, bloque: 1 },
    { txt: "      else aux(k + 1, seqop(acc, xs(k)))", num: 3, bloque: 1 },
    { txt: "    aux(i, z)", num: null, bloque: 1 },
    { txt: "  } else {", num: null },
    { txt: "    val m = i + (j - i) / 2", num: 4, bloque: 2 },
    { txt: "    val (r1, r2) = parallel(", num: 5, bloque: 2 },
    { txt: "      aggregatePar(xs, i, m)(z)(seqop)(combop),", num: 6, bloque: 2 },
    { txt: "      aggregatePar(xs, m, j)(z)(seqop)(combop)", num: 7, bloque: 2 },
    { txt: "    )", num: null, bloque: 2 },
    { txt: "    combop(r1, r2)", num: 8, bloque: 3 },
    { txt: "  }", num: null }
  ];

  /* --- Las dos operaciones de cada preset --------------------------- */

  var OPS = {
    suma: {
      z: 0,
      seqop: function (b, a) { return b + a; },
      combop: function (b1, b2) { return b1 + b2; },
      rotulo: "suma",
      seqtxt: "(b, a) => b + a",
      combtxt: "(b1, b2) => b1 + b2"
    },
    pares: {
      z: 0,
      seqop: function (b, a) { return a % 2 === 0 ? b + 1 : b; },
      combop: function (b1, b2) { return b1 + b2; },
      rotulo: "cuenta los pares",
      seqtxt: "(b, a) => if (a % 2 == 0) b + 1 else b",
      combtxt: "(b1, b2) => b1 + b2"
    }
  };

  var PRESETS = [
    { clave: "u2suma", umbral: 2, op: "suma", rotulo: "1..8, umbral 2, suma" },
    { clave: "u8suma", umbral: 8, op: "suma", rotulo: "1..8, umbral 8, suma" },
    { clave: "u2pares", umbral: 2, op: "pares", rotulo: "1..8, umbral 2, pares" }
  ];

  /* --- aggregatePar, con la traza de cada llamada -------------------- */

  function correr(xs, umbral, nombreOp) {
    var op = OPS[nombreOp];
    var pasos = [];
    var cuenta = { seqop: 0, combop: 0, parallel: 0, tramos: 0, partes: 0 };

    function marca(linea, i, j, etiqueta, accion, acc) {
      pasos.push({
        linea: linea,
        rango: "[" + i + ", " + j + ")",
        etiqueta: etiqueta,
        accion: accion,
        acc: acc === null ? "–" : String(acc)
      });
    }

    function agg(i, j) {
      var ancho = j - i;
      var corto = ancho < umbral;
      marca(1, i, j,
        corto ? "acumula en secuencia" : "parte en dos",
        corto
          ? "j - i = " + ancho + ", menor que " + umbral
          : "j - i = " + ancho + ", que no es menor que " + umbral, null);
      if (corto) {
        cuenta.tramos = cuenta.tramos + 1;
        var acc = op.z;
        var k;
        for (k = i; k < j; k = k + 1) {
          acc = op.seqop(acc, xs[k]);
          cuenta.seqop = cuenta.seqop + 1;
          marca(3, i, j, "seqop",
            "seqop(acc, xs(" + k + ")), con xs(" + k + ") = " + xs[k], acc);
        }
        marca(2, i, j, "devuelve el tramo",
          "k llegó a " + j + ", así que devuelve el acumulador del tramo", acc);
        return acc;
      }
      cuenta.partes = cuenta.partes + 1;
      var m = i + Math.floor(ancho / 2);
      marca(4, i, j, "escoge m", "m = " + m, null);
      cuenta.parallel = cuenta.parallel + 1;
      marca(5, i, j, "parallel", "lanza las dos mitades a la vez", null);
      marca(6, i, j, "mitad izquierda",
        "entra a la mitad izquierda, [" + i + ", " + m + ")", null);
      var r1 = agg(i, m);
      marca(7, i, j, "mitad derecha",
        "entra a la mitad derecha, [" + m + ", " + j + ")", null);
      var r2 = agg(m, j);
      var r = op.combop(r1, r2);
      cuenta.combop = cuenta.combop + 1;
      marca(8, i, j, "combop",
        "combop(" + r1 + ", " + r2 + ") junta los dos tramos", r);
      return r;
    }

    var res = agg(0, xs.length);
    return {
      pasos: pasos, cuenta: cuenta, res: res,
      umbral: umbral, op: nombreOp, rotuloOp: op.rotulo
    };
  }

  var CORRIDAS = {};
  PRESETS.forEach(function (p) {
    CORRIDAS[p.clave] = correr(NUMEROS, p.umbral, p.op);
  });

  var U2 = CORRIDAS.u2suma;
  var U8 = CORRIDAS.u8suma;
  var PARES = CORRIDAS.u2pares;

  function simular(params) {
    return correr(NUMEROS, params.umbral, params.op).pasos;
  }

  /* --- El conteo de palabras de la sesion ---------------------------- */

  var LETRAS = FRASE.split("");

  function esEspacio(c) { return c === " " || c === "\t" || c === "\n"; }

  var CERO = { nc: 0, np: 0, ultimoEsEspacio: true };

  function de(c) {
    var esp = esEspacio(c);
    return { nc: 1, np: esp ? 0 : 1, ultimoEsEspacio: esp };
  }

  function combinar(a, b) {
    var nuevas = (!a.ultimoEsEspacio && b.np > 0)
      ? a.np + b.np - 1
      : a.np + b.np;
    return {
      nc: a.nc + b.nc,
      np: nuevas,
      ultimoEsEspacio: b.nc === 0 ? a.ultimoEsEspacio : b.ultimoEsEspacio
    };
  }

  function seqPalabras(acc, c) { return combinar(acc, de(c)); }

  /* El recorrido secuencial del mismo rango: es el aux de aggregatePar
     cuando el tramo cabe bajo el umbral. */
  function bloque(i, j) {
    var acc = CERO;
    var k;
    for (k = i; k < j; k = k + 1) { acc = seqPalabras(acc, LETRAS[k]); }
    return acc;
  }

  var SECUENCIAL = bloque(0, LETRAS.length);

  /* contarPar con un umbral cualquiera, para ver cuantas veces corre
     combinar sobre bloques de verdad. */
  function contarPar(umbral) {
    var combop = 0;
    function agg(i, j) {
      if (j - i < umbral) { return bloque(i, j); }
      var m = i + Math.floor((j - i) / 2);
      var r1 = agg(i, m);
      var r2 = agg(m, j);
      combop = combop + 1;
      return combinar(r1, r2);
    }
    var r = agg(0, LETRAS.length);
    return { conteo: r, combop: combop, umbral: umbral };
  }

  var CON_UMBRAL_CLASE = contarPar(UMBRAL_CLASE);
  var CON_UMBRAL_OCHO = contarPar(8);

  /* Los 49 cortes posibles: cada uno parte la frase en dos bloques, los
     cuenta por separado y los junta con combinar. */
  function cortes() {
    var fuera = [];
    var p;
    for (p = 1; p < LETRAS.length; p = p + 1) {
      var izq = bloque(0, p);
      var der = bloque(p, LETRAS.length);
      var total = combinar(izq, der);
      fuera.push({
        p: p,
        finIzq: LETRAS[p - 1], inicioDer: LETRAS[p],
        izq: izq, der: der, total: total,
        coincide: total.np === SECUENCIAL.np && total.nc === SECUENCIAL.nc
      });
    }
    return fuera;
  }

  var CORTES = cortes();
  var FALLAN = CORTES.filter(function (c) { return !c.coincide; });
  var COINCIDEN = CORTES.length - FALLAN.length;

  /* Valores que toma el conteo al partir, sin repetir: dice de cuantas
     formas distintas puede salir el total. */
  function valoresDeLosCortes() {
    var vistos = [];
    CORTES.forEach(function (c) {
      if (vistos.indexOf(c.total.np) < 0) { vistos.push(c.total.np); }
    });
    return vistos.sort(function (a, b) { return a - b; });
  }

  var VALORES_CORTE = valoresDeLosCortes();

  /* --- Las tres precondiciones, comprobadas ------------------------- */

  function igual(a, b) {
    return a.nc === b.nc && a.np === b.np &&
      a.ultimoEsEspacio === b.ultimoEsEspacio;
  }

  /* z neutro de combop: combop(z, b) = combop(b, z) = b, sobre todos los
     bloques que la frase admite. */
  function neutro() {
    var probados = 0;
    var fallos = 0;
    var i, j;
    for (i = 0; i < LETRAS.length; i = i + 1) {
      for (j = i; j <= LETRAS.length; j = j + 1) {
        var b = bloque(i, j);
        probados = probados + 1;
        if (!igual(combinar(CERO, b), b) || !igual(combinar(b, CERO), b)) {
          fallos = fallos + 1;
        }
      }
    }
    return { probados: probados, fallos: fallos };
  }

  var NEUTRO = neutro();

  /* Compatibilidad: seqop(combop(b1, b2), a) = combop(b1, seqop(b2, a)).
     Se busca el primer par de bloques y el primer caracter que la rompen. */
  function contraejemplo() {
    var p, q;
    for (q = 2; q < LETRAS.length; q = q + 1) {
      for (p = 1; p < q; p = p + 1) {
        var b1 = bloque(0, p);
        var b2 = bloque(p, q);
        var a = LETRAS[q];
        var izq = seqPalabras(combinar(b1, b2), a);
        var der = combinar(b1, seqPalabras(b2, a));
        if (!igual(izq, der)) {
          return {
            txt1: FRASE.slice(0, p), txt2: FRASE.slice(p, q), a: a,
            b1: b1, b2: b2,
            lado1: izq, lado2: der
          };
        }
      }
    }
    return null;
  }

  var CONTRA = contraejemplo();

  function rotuloCaracter(c) { return esEspacio(c) ? "espacio" : c; }

  function rotuloTexto(s) {
    if (s.length === 0) { return "un bloque vacío"; }
    if (s.replace(/ /g, "").length === 0) {
      return s.length === 1 ? "un espacio" : s.length + " espacios";
    }
    return s;
  }

  function rotuloChar(c) {
    return esEspacio(c) ? "un espacio" : "la letra " + c;
  }

  /* --- Opciones numericas ------------------------------------------- */

  function opcionesCombopU8() {
    return [
      { valor: U8.cuenta.combop, clave: "correcta",
        razon: "combop corre una vez. El rango completo mide 8 y la guarda es " +
          "j - i < umbralAgg, que con 8 y 8 no se cumple, así que el recorrido " +
          "parte una vez en [0, 4) y [4, 8). Cada mitad cabe bajo el umbral y " +
          "el único combop junta los dos tramos." },
      { valor: 0, clave: "sin-partir",
        razon: "Sería 0 si la guarda admitiera el rango completo, pero la " +
          "comparación es estricta: 8 < 8 es falso. Un rango que mide justo el " +
          "umbral todavía se parte, y por eso hay un combop." },
      { valor: U2.cuenta.combop, clave: "la-de-umbral-dos",
        razon: "Con umbral 2 el recorrido baja hasta tramos de un elemento y " +
          "combop corre " + U2.cuenta.combop + " veces. Con umbral 8 parte una " +
          "sola vez." },
      { valor: NUMEROS.length, clave: "uno-por-elemento",
        razon: "Los elementos son " + NUMEROS.length + ", y esas son también " +
          "las aplicaciones de seqop. combop se aplica una vez por cada par de " +
          "tramos que hay que juntar, y aquí los tramos son " +
          U8.cuenta.tramos + "." }
    ];
  }

  function opcionesSeqopU2() {
    return [
      { valor: U2.cuenta.seqop, clave: "correcta",
        razon: "seqop corre 8 veces, una por elemento. Con umbral 2 el " +
          "recorrido baja hasta " + U2.cuenta.tramos + " tramos de un " +
          "elemento, y cada uno aplica seqop una vez sobre z." },
      { valor: U2.cuenta.combop, clave: "la-de-combop",
        razon: "Las uniones con combop son " + U2.cuenta.combop + ", una por " +
          "cada par de los " + U2.cuenta.tramos + " tramos. seqop trabaja " +
          "dentro de un tramo, elemento por elemento." },
      { valor: NUMEROS.length / 2, clave: "una-por-tramo",
        razon: "Si el umbral fijara el tamaño del tramo quedarían cuatro, y " +
          "aun así seqop correría dos veces en cada uno. Una aplicación por " +
          "elemento: ocho elementos, ocho aplicaciones, con cualquier " +
          "umbral." },
      { valor: U2.cuenta.seqop + U2.cuenta.combop, clave: "las-dos-juntas",
        razon: "Sumar las dos operaciones da ese número, " + U2.cuenta.seqop +
          " de seqop y " + U2.cuenta.combop + " de combop. La pregunta pide " +
          "solo las de seqop, el contador de la línea 3." }
    ];
  }

  function opcionesCombopU2() {
    return [
      { valor: U2.cuenta.combop, clave: "correcta",
        razon: "combop corre " + U2.cuenta.combop + " veces. Hay " +
          U2.cuenta.tramos + " tramos y cada combop junta dos en uno, de modo " +
          "que para llegar a un solo valor hacen falta " + U2.cuenta.combop +
          " uniones. Es el mismo contador que la línea 5, parallel." },
      { valor: U2.cuenta.seqop, clave: "la-de-seqop",
        razon: "seqop corre una vez por elemento, y eso da " + U2.cuenta.seqop +
          ". combop se aplica entre tramos, y las uniones son una menos que " +
          "los tramos." },
      { valor: 3, clave: "umbral-como-tamano",
        razon: "Leer el umbral como el tamaño del tramo da esa cuenta: cuatro " +
          "tramos de dos elementos pedirían tres uniones. La guarda estricta " +
          "deja los tramos en un elemento." },
      { valor: NUMEROS.length / 2, clave: "las-del-primer-nivel",
        razon: "Las uniones del nivel de abajo son cuatro, las que juntan los " +
          "ocho tramos por parejas. Los cuatro resultados todavía hay que " +
          "juntarlos, y eso pide " + (U2.cuenta.combop - NUMEROS.length / 2) +
          " combop más." }
    ];
  }

  function opcionesResultadoU2() {
    return [
      { valor: U2.res, clave: "correcta",
        razon: "Da " + U2.res + ", la suma de 1 a 8. Partir el recorrido no " +
          "cambia el resultado porque la suma cumple las tres " +
          "precondiciones: es asociativa, 0 es su neutro y seqop y combop son " +
          "compatibles." },
      { valor: U2.res + U2.cuenta.tramos, clave: "z-no-neutro",
        razon: "Con z en 1 en vez de 0 el total daría eso: z entra una vez en " +
          "cada uno de los " + U2.cuenta.tramos + " tramos y suma " +
          U2.cuenta.tramos + " de más. La segunda precondición es la que lo " +
          "evita, y sin ella el total depende de cómo se parta la entrada." },
      { valor: 28, clave: "sin-el-ultimo",
        razon: "Sumar de 1 a 7 da eso. El rango [0, 8) incluye el índice 7, y " +
          "el aux para cuando k llega a j." },
      { valor: 26, clave: "solo-la-mitad",
        razon: "Ese es el acumulador de la mitad derecha, 5 + 6 + 7 + 8. " +
          "Falta el último combop, que lo junta con el 10 de la mitad " +
          "izquierda." }
    ];
  }

  function opcionesPares() {
    return [
      { valor: PARES.res, clave: "correcta",
        razon: "Da " + PARES.res + ": los pares entre 1 y 8 son 2, 4, 6 y 8. " +
          "seqop suma 1 cuando el elemento es par y deja el acumulador igual " +
          "cuando no, y combop sigue siendo la suma." },
      { valor: 20, clave: "suma-de-los-pares",
        razon: "La suma de los pares da ese número, 2 + 4 + 6 + 8. seqop " +
          "acumula un 1 por cada elemento que cumple, de modo que lo que sale " +
          "es cuántos son." },
      { valor: NUMEROS.length, clave: "uno-por-elemento",
        razon: "Los elementos son ocho, y ocho son las veces que corre seqop. " +
          "En la mitad de ellas el elemento es impar y el acumulador no " +
          "cambia." },
      { valor: U2.res, clave: "la-corrida-que-suma",
        razon: "Ese es el resultado del preset que suma. Cambiar seqop cambia " +
          "lo que se acumula, aunque combop y el umbral sean los mismos." }
    ];
  }

  function opcionesPalabrasSecuencial() {
    return [
      { valor: SECUENCIAL.np, clave: "correcta",
        razon: "La frase tiene " + SECUENCIAL.np + " palabras. El recorrido " +
          "secuencial aplica seqop carácter por carácter, y cada letra que " +
          "sigue a un espacio abre una palabra nueva." },
      { valor: SECUENCIAL.nc, clave: "los-caracteres",
        razon: "Ese es numCaracteres, el otro campo del Conteo. Cuenta los " +
          "espacios también, y por eso es el largo de la frase." },
      { valor: SECUENCIAL.nc - (SECUENCIAL.np - 1), clave: "sin-espacios",
        razon: "Quitando los espacios quedan esos caracteres. El campo " +
          "numPalabras no cuenta letras: sube cuando empieza una palabra." },
      { valor: FALLAN[0].total.np, clave: "la-del-corte-malo",
        razon: "Ese es el conteo que devuelven los " + FALLAN.length +
          " cortes donde el combinador descuenta una palabra que nadie contó " +
          "dos veces. El recorrido secuencial no parte nada y no descuenta." }
    ];
  }

  function opcionesPalabrasCorte() {
    var p = FALLAN[0].p;
    return [
      { valor: FALLAN[0].total.np, clave: "correcta",
        razon: "Da " + FALLAN[0].total.np + ". El bloque izquierdo termina en " +
          "una letra y el derecho registró palabras, así que combinar descuenta " +
          "una. El bloque derecho empieza con espacio y ninguna palabra quedó " +
          "partida, de modo que el descuento sobra." },
      { valor: SECUENCIAL.np, clave: "el-correcto",
        razon: "El recorrido secuencial da ese conteo, y es el que el corte no " +
          "reproduce. En el corte " + p + " el combinador se queda uno por " +
          "debajo, y eso es lo que la compatibilidad tenía que evitar." },
      { valor: FALLAN[0].total.np - 1, clave: "dos-descuentos",
        razon: "Eso pediría dos descuentos. Aquí hay un solo combop, el que " +
          "junta los dos bloques, y descuenta una palabra como máximo." },
      { valor: FALLAN[0].izq.np, clave: "solo-el-izquierdo",
        razon: "El bloque izquierdo trae esas palabras. El total las junta con " +
          "las " + FALLAN[0].der.np + " del derecho, y de esa suma sale el " +
          "descuento." }
    ];
  }

  /* --- Items de opciones -------------------------------------------- */

  var ITEMS_FOLD = [
    {
      expr: "foldLeft([a1, a2, ..., an])(z)(f) = f(... f(f(z, a1), a2) ..., an)",
      datos: "f: (B, A) => B,  con A y B tipos en general distintos",
      pregunta: "¿Qué hace falta para partir ese recorrido en dos mitades y juntar lo que devuelve cada una?",
      cierre: "foldLeft sobre la mitad izquierda produce un B y sobre la derecha otro B. La firma de f es (B, A) => B: solo sabe combinar un B con un A, no dos B. Falta una operación, y esa es la que aggregate pide aparte.",
      opciones: [
        { txt: "que f sea asociativa, con lo que las dos mitades se pueden juntar en cualquier orden",
          fallo: "La asociatividad por sí sola no alcanza cuando los tipos son asimétricos. Juntar dos acumuladores no es un caso de f: f pide un elemento de tipo A en su segundo argumento, y lo que hay es otro B." },
        { txt: "una segunda operación, de tipo (B, B) => B, que sepa combinar los dos acumuladores",
          correcta: true },
        { txt: "que la lista se parta en segmentos del mismo tamaño, para que las mitades dejen acumuladores comparables",
          fallo: "El tamaño de los segmentos no toca el problema. Con mitades iguales siguen quedando dos valores de tipo B y ninguna operación definida sobre ellos." },
        { txt: "núcleos de sobra, porque el recorrido ya se puede partir y lo que falta es dónde correr cada mitad",
          fallo: "Partir el recorrido no depende de la máquina. Lo que falta es una operación, y un núcleo más no la escribe." }
      ]
    }
  ];

  var ITEMS_AGG = [
    {
      expr: "aggregatePar(xs, 0, 8)(z)(seqop)(combop)",
      datos: "con umbral 2 el recorrido abre " + U2.cuenta.tramos +
        " tramos, y cada uno arranca en z",
      pregunta: "¿Qué papel hace z, y qué cambia si no es neutro de combop?",
      cierre: "z es el valor con que arranca cada tramo que se acumula en secuencia, así que entra tantas veces como tramos haya. La segunda precondición pide combop(z, b) = combop(b, z) = b; sin ella el total depende del umbral y del número de tramos, y los dos los fija la máquina.",
      opciones: [
        { txt: "z es el valor inicial de todo el recorrido y entra una sola vez, de modo que su valor no depende de cómo se parta la entrada",
          fallo: "Con umbral 2 la traza abre " + U2.cuenta.tramos + " tramos y cada uno parte de z. Si z fuera 1 en la suma de 1 a 8, el total daría " + (U2.res + U2.cuenta.tramos) + " en vez de " + U2.res + "." },
        { txt: "z fija el tipo del acumulador y nada más; la neutralidad solo hace falta para que el compilador acepte combop",
          fallo: "El tipo lo fija la firma. La neutralidad es una condición sobre los valores, y lo que se cae sin ella es el resultado, no la compilación." },
        { txt: "z es el elemento neutro de seqop, y lo que importa es que seqop(z, a) devuelva a sin cambios",
          fallo: "La precondición habla de combop. seqop no tiene por qué dejar el elemento intacto: en el conteo de pares seqop(0, 2) da 1 y no 2." },
        { txt: "z es el valor con que arranca cada tramo, y si no es neutro de combop el total cambia con el número de tramos",
          correcta: true }
      ]
    }
  ];

  var ITEMS_PALABRAS = [
    {
      expr: "combinar(a, b) descuenta una palabra cuando !a.ultimoEsEspacio && b.numPalabras > 0",
      datos: CONTRA === null ? "sin contraejemplo" :
        "b1 cuenta " + rotuloTexto(CONTRA.txt1) + ", b2 es " +
        rotuloTexto(CONTRA.txt2) + " y a es " + rotuloChar(CONTRA.a) +
        ": los dos lados de la ecuación dan " + CONTRA.lado1.np + " y " +
        CONTRA.lado2.np + " palabras",
      pregunta: "¿Cuál de las tres precondiciones queda sin cumplir?",
      cierre: "La compatibilidad. El combinador decide el descuento con lo que trae el bloque izquierdo en ultimoEsEspacio, sin saber qué hay al principio del derecho, y los dos lados de la ecuación se separan cuando el bloque de la mitad empieza con espacio. Como seqop está escrita con combinar, lo mismo rompe la asociatividad.",
      opciones: [
        { txt: "la compatibilidad: seqop(combop(b1, b2), a) y combop(b1, seqop(b2, a)) dan conteos distintos cuando b2 empieza con espacio",
          correcta: true },
        { txt: "la neutralidad de z: cero lleva ultimoEsEspacio en true, de modo que combinar(cero, b) adelanta una palabra que b todavía no contó",
          fallo: "La página prueba combinar(cero, b) y combinar(b, cero) sobre los " + NEUTRO.probados + " bloques de la frase y los dos devuelven b, sin un solo fallo. Ese campo en true es lo que evita el descuento en el primer bloque." },
        { txt: "la asociatividad, y solo esa, porque la compatibilidad se cumple al estar seqop escrita con combinar",
          fallo: "Escribir seqop con combinar es justamente lo que vuelve la compatibilidad un caso de la asociatividad, con de(a) como tercer bloque. Las dos quedan sin cumplir." },
        { txt: "ninguna de las tres: el combinador cumple y lo que falla es el orden en que aggregatePar junta los tramos",
          fallo: "El recorrido junta cada par con combop(r1, r2), izquierdo y luego derecho, y la traza lo muestra. Lo que falla se ve en el conteo: " + FALLAN.length + " de los " + CORTES.length + " cortes devuelven " + FALLAN[0].total.np + " palabras donde el recorrido secuencial devuelve " + SECUENCIAL.np + "." }
      ]
    },
    {
      expr: "case class Conteo(numCaracteres: Int, numPalabras: Int, ultimoEsEspacio: Boolean)",
      datos: "combinar tiene que decidir si las dos partes contaron la misma palabra",
      pregunta: "¿Qué dato le falta al Conteo para que esa decisión no sea una apuesta?",
      cierre: "Si el bloque también guarda si su primer carácter es espacio, el descuento se aplica cuando el izquierdo termina en no-espacio y el derecho empieza en no-espacio, que es la regla de la sesión. Un campo booleano alcanza, y el acumulador sigue siendo del mismo tamaño para un bloque de cualquier largo.",
      opciones: [
        { txt: "el número de espacios del bloque, con el que se reconstruye dónde empieza y dónde termina cada palabra",
          fallo: "El total de espacios no dice dónde están. Dos bloques con los mismos espacios pueden empezar uno con espacio y el otro con letra, y el descuento depende de eso." },
        { txt: "el índice del bloque dentro del texto, para que combinar sepa cuál de los dos va primero",
          fallo: "combinar ya recibe los bloques en orden: a es el izquierdo y b el derecho. Con el índice sigue sin saber qué carácter hay en el borde." },
        { txt: "si el primer carácter del bloque es espacio, que es lo que decide si el descuento corresponde",
          correcta: true },
        { txt: "el texto del bloque, porque con tres contadores no hay forma de recuperar qué se contó",
          fallo: "Guardar el texto deja el acumulador del tamaño de la entrada, y entonces juntar dos bloques cuesta lo que contarlos de nuevo." }
      ]
    },
    {
      expr: "assert(r.numPalabras == 8)",
      datos: "umbralAgg = " + UMBRAL_CLASE + ", la frase mide " +
        SECUENCIAL.nc + " caracteres, y combinar corre " +
        CON_UMBRAL_CLASE.combop + " veces",
      pregunta: "¿Por qué pasa el assert de la sesión si el combinador no cumple la precondición?",
      cierre: "Con un texto de " + SECUENCIAL.nc + " caracteres y el umbral en " + UMBRAL_CLASE + ", la guarda j - i < umbralAgg se cumple de entrada: el recorrido entero cae en el aux secuencial y combinar nunca se aplica entre dos bloques. Una prueba que no parte la entrada no mira la precondición que el recorrido paralelo necesita.",
      opciones: [
        { txt: "porque el combinador es correcto mientras los dos bloques vengan de un mismo texto, y el assert usa un solo texto",
          fallo: "La página parte ese mismo texto en los " + CORTES.length + " cortes posibles y " + FALLAN.length + " de ellos devuelven " + FALLAN[0].total.np + ". Que el texto sea uno no hace correcto al combinador." },
        { txt: "porque la frase mide menos que el umbral, de modo que el recorrido no se parte y combinar no corre",
          correcta: true },
        { txt: "porque el descuento de más y el conteo de más se compensan, y el total vuelve a dar " + SECUENCIAL.np,
          fallo: "No hay dos errores que se cancelen. En los cortes que fallan el total queda en " + FALLAN[0].total.np + ", uno por debajo, sin nada que lo reponga." },
        { txt: "porque numPalabras se calcula con seqop, y seqop no pasa por combinar en ningún momento",
          fallo: "seqop está escrita como combinar(acc, de(c)), de modo que lo usa en cada carácter. Con un bloque de un solo carácter el descuento acierta, y ahí está la diferencia con un bloque que empieza por espacio." }
      ]
    }
  ];

  function verificar() {
    return {
      corridas: PRESETS.map(function (p) {
        var r = CORRIDAS[p.clave];
        return p.rotulo + " -> seqop " + r.cuenta.seqop + ", combop " +
          r.cuenta.combop + ", parallel " + r.cuenta.parallel + ", tramos " +
          r.cuenta.tramos + ", resultado " + r.res + ", pasos " + r.pasos.length;
      }),
      palabras: {
        frase: FRASE,
        caracteres: SECUENCIAL.nc,
        secuencial: SECUENCIAL.np,
        cortes: CORTES.length,
        coinciden: COINCIDEN,
        fallan: FALLAN.length,
        posicionesQueFallan: FALLAN.map(function (c) { return c.p; }),
        valoresQueTomaElConteo: VALORES_CORTE,
        conUmbralDeLaSesion: CON_UMBRAL_CLASE.conteo.np +
          " palabras, combinar entre bloques " + CON_UMBRAL_CLASE.combop + " veces",
        conUmbralOcho: CON_UMBRAL_OCHO.conteo.np +
          " palabras, combinar entre bloques " + CON_UMBRAL_OCHO.combop + " veces"
      },
      precondiciones: {
        zNeutro: NEUTRO.probados + " bloques probados, " + NEUTRO.fallos + " fallos",
        contraejemplo: CONTRA === null ? "no se encontró" :
          "b1 = '" + CONTRA.txt1 + "', b2 = '" + CONTRA.txt2 + "', a = '" +
          CONTRA.a + "': " + CONTRA.lado1.np + " contra " + CONTRA.lado2.np
      },
      items: ITEMS_FOLD.length + ITEMS_AGG.length + ITEMS_PALABRAS.length,
      indiceDeLaCorrecta: ITEMS_FOLD.concat(ITEMS_AGG, ITEMS_PALABRAS)
        .map(function (it) {
          var idx = -1;
          it.opciones.forEach(function (o, i) { if (o.correcta) { idx = i; } });
          return idx;
        })
    };
  }

  var API = {
    NUMEROS: NUMEROS, FRASE: FRASE, CODIGO: CODIGO, PRESETS: PRESETS,
    CORRIDAS: CORRIDAS, CORTES: CORTES, FALLAN: FALLAN,
    SECUENCIAL: SECUENCIAL, NEUTRO: NEUTRO, CONTRA: CONTRA,
    ITEMS_FOLD: ITEMS_FOLD, ITEMS_AGG: ITEMS_AGG, ITEMS_PALABRAS: ITEMS_PALABRAS,
    correr: correr, simular: simular, contarPar: contarPar,
    combinar: combinar, bloque: bloque,
    verificar: verificar
  };
  if (typeof module !== "undefined") { module.exports = API; }
  if (typeof document === "undefined") { return; }

  /* ================ la pagina ================ */

  var resueltos = { fold: 0, agg: 0, palabras: 0 };
  var fallados = 0;
  var acertadas = {};
  var presetActual = PRESETS[0];

  function cuentaAcertadas() {
    var n = 0;
    var k;
    for (k in acertadas) { if (acertadas[k]) { n = n + 1; } }
    return n;
  }

  function marcar() {
    document.getElementById("marcador-items").textContent =
      "resueltos: " + (resueltos.fold + resueltos.agg + resueltos.palabras) +
      " de " + (ITEMS_FOLD.length + ITEMS_AGG.length + ITEMS_PALABRAS.length) +
      "    ·    opciones falladas: " + fallados;
    if (cuentaAcertadas() === 7 &&
        resueltos.fold === ITEMS_FOLD.length &&
        resueltos.agg === ITEMS_AGG.length &&
        resueltos.palabras === ITEMS_PALABRAS.length) {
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
        presetActual = p;
        pintarOperaciones();
        Motor.reiniciar({ umbral: p.umbral, op: p.op });
      });
      caja.appendChild(b);
    });
    caja.children[0].className = caja.children[0].className + " primario";
  }

  function pintarOperaciones() {
    var op = OPS[presetActual.op];
    document.getElementById("ver-ops").innerHTML =
      "umbralAgg = <b>" + presetActual.umbral + "</b>  ·  z = <b>" + op.z +
      "</b>  ·  seqop = <b>" + op.seqtxt + "</b>  ·  combop = <b>" +
      op.combtxt + "</b>";
  }

  function pintarCuentas(e) {
    var c = e.conteos;
    var seq = c[3] || 0;
    var comb = c[8] || 0;
    var par = c[5] || 0;
    document.getElementById("cuenta-seqop").textContent = seq;
    document.getElementById("cuenta-combop").textContent = comb;
    document.getElementById("cuenta-parallel").textContent = par;
    var pie = document.getElementById("pie-traza");
    var actual = e.actual;
    if (!actual) {
      pie.textContent = "Cada llamada decide una sola cosa: si el rango cabe " +
        "bajo el umbral, lo acumula con seqop, y si no, lo parte y junta las " +
        "dos mitades con combop. Avance paso a paso y mire el rango de cada " +
        "llamada.";
      return;
    }
    if (e.terminado) {
      var r = correr(NUMEROS, presetActual.umbral, presetActual.op);
      pie.textContent = "Con umbral " + presetActual.umbral + " y " +
        OPS[presetActual.op].rotulo + ": " + r.cuenta.tramos +
        " tramos acumulados con seqop, " + r.cuenta.combop +
        " uniones con combop y " + r.cuenta.parallel +
        " llamadas a parallel. El recorrido devuelve " + r.res + ".";
      return;
    }
    pie.textContent = "Rango " + actual.rango + ": " + actual.accion +
      (actual.acc === "–" ? "." : ", y el acumulador va en " + actual.acc + ".");
  }

  function pintarCortes() {
    var caja = document.getElementById("tabla-cortes");
    var filas = FALLAN.map(function (c) {
      return "<tr><td>" + c.p + "</td><td>" + rotuloCaracter(c.finIzq) +
        "</td><td>" + rotuloCaracter(c.inicioDer) + "</td><td>" + c.izq.np +
        "</td><td>" + c.der.np + "</td><td>" + c.total.np + "</td><td>" +
        SECUENCIAL.np + "</td></tr>";
    }).join("");
    caja.innerHTML =
      "<table><thead><tr><th>corte</th><th>último del izquierdo</th>" +
      "<th>primero del derecho</th><th>palabras del izquierdo</th>" +
      "<th>palabras del derecho</th><th>total con combinar</th>" +
      "<th>secuencial</th></tr></thead><tbody>" + filas + "</tbody></table>";
    document.getElementById("lectura-cortes").innerHTML =
      "La frase admite <b>" + CORTES.length + "</b> cortes. En <b>" +
      COINCIDEN + "</b> el conteo coincide con el recorrido secuencial y en <b>" +
      FALLAN.length + "</b> queda en " + FALLAN[0].total.np +
      ". Los " + FALLAN.length + " que fallan son los que caen justo " +
      "después de una palabra: el bloque izquierdo termina en una letra, el " +
      "derecho empieza con espacio, y combinar descuenta una palabra que " +
      "nadie contó dos veces.";
    document.getElementById("lectura-precondiciones").innerHTML =
      "z sí es neutro, y eso se puede comprobar: sobre los <b>" +
      NEUTRO.probados + "</b> bloques que la frase admite, combinar(cero, b) y " +
      "combinar(b, cero) devuelven b, con <b>" + NEUTRO.fallos +
      "</b> fallos. La compatibilidad es otra cosa. Tome b1 que cuenta " +
      rotuloTexto(CONTRA.txt1) + ", b2 que es " + rotuloTexto(CONTRA.txt2) +
      " y a igual a " + rotuloChar(CONTRA.a) + ": el lado izquierdo de la " +
      "ecuación da <b>" + CONTRA.lado1.np + "</b> palabras y el derecho <b>" +
      CONTRA.lado2.np + "</b>.";
    document.getElementById("lectura-assert").innerHTML =
      "Con el umbral de la sesión, " + UMBRAL_CLASE + ", la frase de " +
      SECUENCIAL.nc + " caracteres cabe entera en un tramo: combinar se " +
      "aplica entre bloques <b>" + CON_UMBRAL_CLASE.combop +
      "</b> veces y el conteo da <b>" + CON_UMBRAL_CLASE.conteo.np +
      "</b>. Bajando el umbral a 8, el mismo texto se parte y devuelve <b>" +
      CON_UMBRAL_OCHO.conteo.np + "</b> palabras con <b>" +
      CON_UMBRAL_OCHO.combop + "</b> aplicaciones de combinar.";
  }

  function rotar(lista, giro) {
    var corte = giro % lista.length;
    return lista.slice(corte).concat(lista.slice(0, corte));
  }

  function construirItems(lista, idCaja, cuenta) {
    var caja = document.getElementById(idCaja);
    lista.forEach(function (item, indice) {
      var contenedor = document.createElement("div");
      var expr = document.createElement("div");
      var datos = document.createElement("div");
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
      if (item.datos) {
        datos.className = "datos";
        datos.textContent = item.datos;
        contenedor.appendChild(datos);
      }
      rotar(item.opciones, indice + 1).forEach(function (o) {
        var b = document.createElement("button");
        b.textContent = o.txt;
        b.className = "larga";
        b.addEventListener("click", function () {
          if (o.correcta) {
            b.className = b.className.replace(" errada", "") + " acertada";
            Array.prototype.forEach.call(ops.children, function (x) { x.disabled = true; });
            ver.className = "veredicto bien";
            ver.textContent = item.cierre;
            resueltos[cuenta] = resueltos[cuenta] + 1;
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
      contenedor.appendChild(preg);
      contenedor.appendChild(ops);
      contenedor.appendChild(ver);
      caja.appendChild(contenedor);
    });
  }

  construirPresets();
  pintarOperaciones();
  pintarCortes();
  construirItems(ITEMS_FOLD, "items-fold", "fold");
  construirItems(ITEMS_AGG, "items-agg", "agg");
  construirItems(ITEMS_PALABRAS, "items-palabras", "palabras");
  Motor.iniciar({
    codigo: CODIGO,
    simular: simular,
    chips: [
      { campo: "rango", rotulo: "rango" },
      { campo: "etiqueta", rotulo: "qué hace" },
      { campo: "acc", rotulo: "acumulador", clase: "cuenta" }
    ],
    paramsIniciales: { umbral: PRESETS[0].umbral, op: PRESETS[0].op },
    alPintar: pintarCuentas
  });
  Motor.opcionesNumericas("opciones-combop-u8", "veredicto-combop-u8", opcionesCombopU8);
  Motor.opcionesNumericas("opciones-seqop-u2", "veredicto-seqop-u2", opcionesSeqopU2);
  Motor.opcionesNumericas("opciones-combop-u2", "veredicto-combop-u2", opcionesCombopU2);
  Motor.opcionesNumericas("opciones-resultado-u2", "veredicto-resultado-u2", opcionesResultadoU2);
  Motor.opcionesNumericas("opciones-pares", "veredicto-pares", opcionesPares);
  Motor.opcionesNumericas("opciones-palabras", "veredicto-palabras", opcionesPalabrasSecuencial);
  Motor.opcionesNumericas("opciones-corte", "veredicto-corte", opcionesPalabrasCorte);
  vigilar("opciones-combop-u8", "veredicto-combop-u8", "combopU8");
  vigilar("opciones-seqop-u2", "veredicto-seqop-u2", "seqopU2");
  vigilar("opciones-combop-u2", "veredicto-combop-u2", "combopU2");
  vigilar("opciones-resultado-u2", "veredicto-resultado-u2", "resultadoU2");
  vigilar("opciones-pares", "veredicto-pares", "pares");
  vigilar("opciones-palabras", "veredicto-palabras", "palabras");
  vigilar("opciones-corte", "veredicto-corte", "corte");
  marcar();
})();
