/* splitter: reduceConSplitter corriendo sobre un arreglo pequeno.
   El codigo que la pagina muestra es el del deck de paralelismo de datos, con
   el umbral como preset en lugar de la cota 1024 de la clase. La simulacion
   recorre el mismo algoritmo y de ahi salen los pasos, el rango de cada
   splitter, cuantos elementos le quedan, los contadores por linea y los
   totales de split, next, aplicaciones de la operacion y parallel. Ninguna
   traza esta escrita a mano.
   Los distractores son confusiones que ocurren de verdad: leer la comparacion
   como si no fuera estricta, contar hojas donde se piden particiones, contar
   elementos donde se piden aplicaciones de la operacion, y dar por repartible
   un fold porque la operacion que recibe es asociativa. */
(function () {

  var PRESETS = [
    { n: 8, umbral: 2 },
    { n: 8, umbral: 8 },
    { n: 12, umbral: 4 }
  ];

  var CODIGO = [
    { txt: "trait Splitter[A] {", num: null },
    { txt: "  def hasNext: Boolean", num: null },
    { txt: "  def next(): A", num: null },
    { txt: "  def remaining: Int", num: null },
    { txt: "  def split: (Splitter[A], Splitter[A])", num: null },
    { txt: "}", num: null },
    { txt: "", num: null },
    { txt: "def reduceConSplitter[A](s: Splitter[A], f: (A, A) => A): A = {", num: null },
    { txt: "  require(s.hasNext)", num: 1, bloque: 1 },
    { txt: "  if (s.remaining < umbral) {", num: 2, bloque: 1 },
    { txt: "    def aux(acc: A): A =", num: null },
    { txt: "      if (!s.hasNext) acc else aux(f(acc, s.next()))", num: 3, bloque: 2 },
    { txt: "    aux(s.next())", num: 4, bloque: 2 },
    { txt: "  } else {", num: null },
    { txt: "    val (s1, s2) = s.split", num: 5, bloque: 3 },
    { txt: "    val (r1, r2) = parallel(", num: 6, bloque: 3 },
    { txt: "      reduceConSplitter(s1, f),", num: null },
    { txt: "      reduceConSplitter(s2, f)", num: null },
    { txt: "    )", num: null },
    { txt: "    f(r1, r2)", num: 7, bloque: 3 },
    { txt: "  }", num: null },
    { txt: "}", num: null }
  ];

  /* --- La corrida: el mismo reduceConSplitter, paso por paso -------- */

  function correr(n, umbral) {
    var xs = [];
    var i;
    for (i = 1; i <= n; i = i + 1) { xs.push(i); }

    var pasos = [];
    var c = {
      splits: 0, nexts: 0, ops: 0, pars: 0,
      llamadas: 0, hojas: 0, opsBase: 0, opsComb: 0, tamHojas: [], lineas: {}
    };

    function anotar(linea, desde, hasta, restantes, accion, valor, nivel) {
      c.lineas[linea] = (c.lineas[linea] || 0) + 1;
      pasos.push({
        linea: linea,
        rango: "[" + desde + ", " + hasta + ")",
        restantes: restantes,
        accion: accion,
        valor: valor === null ? "–" : valor,
        nivel: nivel,
        splits: c.splits, nexts: c.nexts, ops: c.ops, pars: c.pars
      });
    }

    function reducir(desde, hasta, nivel) {
      var quedan = hasta - desde;
      c.llamadas = c.llamadas + 1;
      anotar(1, desde, hasta, quedan, "el rango no está vacío", null, nivel);

      if (quedan < umbral) {
        anotar(2, desde, hasta, quedan, "recorre en secuencia", null, nivel);
        c.hojas = c.hojas + 1;
        c.tamHojas.push(quedan);
        c.nexts = c.nexts + 1;
        var acc = xs[desde];
        anotar(4, desde, hasta, quedan - 1, "arranca el acumulador en " + acc, acc, nivel);
        var k;
        for (k = desde + 1; k < hasta; k = k + 1) {
          var antes = acc;
          c.nexts = c.nexts + 1;
          c.ops = c.ops + 1;
          c.opsBase = c.opsBase + 1;
          acc = acc + xs[k];
          anotar(3, desde, hasta, hasta - k - 1,
            "junta " + antes + " con " + xs[k], acc, nivel);
        }
        anotar(3, desde, hasta, 0, "ya no hay elementos, devuelve " + acc, acc, nivel);
        return acc;
      }

      anotar(2, desde, hasta, quedan, "se parte", null, nivel);
      var m = desde + Math.floor((hasta - desde) / 2);
      c.splits = c.splits + 1;
      anotar(5, desde, hasta, quedan,
        "parte en [" + desde + ", " + m + ") y [" + m + ", " + hasta + ")", null, nivel);
      c.pars = c.pars + 1;
      anotar(6, desde, hasta, quedan, "lanza las dos ramas", null, nivel);
      var r1 = reducir(desde, m, nivel + 1);
      var r2 = reducir(m, hasta, nivel + 1);
      c.ops = c.ops + 1;
      c.opsComb = c.opsComb + 1;
      anotar(7, desde, hasta, 0, "combina " + r1 + " con " + r2, r1 + r2, nivel);
      return r1 + r2;
    }

    var res = reducir(0, n, 0);
    return {
      n: n, umbral: umbral, pasos: pasos, res: res,
      esperado: n * (n + 1) / 2,
      splits: c.splits, nexts: c.nexts, ops: c.ops, pars: c.pars,
      llamadas: c.llamadas, hojas: c.hojas,
      opsBase: c.opsBase, opsComb: c.opsComb,
      tamHojas: c.tamHojas, tamHoja: Math.min.apply(null, c.tamHojas),
      lineas: c.lineas,
      niveles: nivelesDe(n, umbral)
    };
  }

  /* Cuántas veces se parte un rango antes de caer en el caso base. */
  function nivelesDe(n, umbral) {
    var tam = n;
    var niveles = 0;
    while (!(tam < umbral)) {
      tam = Math.floor(tam / 2);
      niveles = niveles + 1;
    }
    return niveles;
  }

  function clave(p) { return p.n + "/" + p.umbral; }

  var CORRIDAS = {};
  PRESETS.forEach(function (p) { CORRIDAS[clave(p)] = correr(p.n, p.umbral); });

  var A = CORRIDAS["8/2"];
  var B = CORRIDAS["8/8"];
  var C = CORRIDAS["12/4"];

  /* El corte del primer split sobre doce elementos. */
  function derechaTrasPrimerSplit(n) {
    return n - Math.floor(n / 2);
  }

  function simular(params) {
    return CORRIDAS[clave(params)].pasos;
  }

  /* --- Carta 1: la cota, antes de ver la corrida -------------------- */

  function opcionesSplitsUmbralAlto() {
    return [
      { valor: B.splits, clave: "correcta",
        razon: "Una. La comparación es estricta, así que con <code>remaining = 8</code> " +
          "y el umbral en 8 la condición <code>8 &lt; 8</code> es falsa y el splitter " +
          "se parte. Las dos mitades de cuatro ya entran al recorrido en secuencia." },
      { valor: 0, clave: "no-estricta",
        razon: "Cero sale de leer la comparación como <code>remaining &lt;= umbral</code>. " +
          "El código de la clase compara con <code>&lt;</code>, de modo que un rango " +
          "del tamaño exacto del umbral todavía se parte una vez." },
      { valor: 2, clave: "cuenta-mitades",
        razon: "Dos son los splitters que salen de la partición. La pregunta cuenta las " +
          "llamadas, y cada llamada a <code>split</code> devuelve el par completo." },
      { valor: A.splits, clave: "la-del-umbral-bajo",
        razon: "Siete son las llamadas con el umbral en 2, donde la partición baja hasta " +
          "los elementos sueltos. Con el umbral en 8 las mitades de cuatro ya no se parten." }
    ];
  }

  /* --- Carta 3: lo que la corrida con umbral 2 deja contado --------- */

  function opcionesSplitsUmbralBajo() {
    return [
      { valor: 8, clave: "cuenta-hojas",
        razon: "Ocho son los recorridos base, que con este umbral coinciden con los ocho " +
          "elementos. En un árbol binario las particiones son una menos que las hojas, " +
          "porque cada una entrega dos splitters." },
      { valor: A.niveles, clave: "cuenta-niveles",
        razon: "Tres son los niveles de partición, de ocho a cuatro, a dos y a uno. En " +
          "cada nivel hay más de una llamada: 1, 2 y 4." },
      { valor: A.splits, clave: "correcta",
        razon: "Siete: una en el rango completo, dos en las mitades de cuatro y cuatro en " +
          "los rangos de dos. El panel las cuenta sobre la línea de " +
          "<code>s.split</code>." },
      { valor: 4, clave: "ultimo-nivel",
        razon: "Cuatro son las llamadas del último nivel, las que parten los rangos de dos " +
          "elementos. Antes de ellas ya habían ocurrido las de los niveles de arriba." }
    ];
  }

  function opcionesNextUmbralBajo() {
    return [
      { valor: 2 * A.n, clave: "doble-por-hoja",
        razon: "El doble sale de contar dos llamadas por hoja, una en <code>aux(s.next())</code> " +
          "y otra en el cuerpo de <code>aux</code>. Con un solo elemento el cuerpo " +
          "encuentra <code>hasNext</code> falso y devuelve el acumulador sin pedir nada." },
      { valor: A.nexts, clave: "correcta",
        razon: "Ocho, uno por elemento. Las dos ramas de cada partición cubren rangos " +
          "disjuntos, así que ningún <code>next</code> repite un elemento ni se salta " +
          "ninguno." },
      { valor: A.llamadas, clave: "cuenta-llamadas",
        razon: "Quince son las llamadas a <code>reduceConSplitter</code>: siete que parten " +
          "y ocho que recorren. <code>next</code> entrega elementos, no invocaciones." },
      { valor: A.ops, clave: "cuenta-operaciones",
        razon: "Siete son las aplicaciones de la operación, una por combinación. Con este " +
          "umbral las hojas no aplican ninguna, porque tienen un solo elemento." }
    ];
  }

  /* --- Carta 4: el reparto sobre doce elementos --------------------- */

  function opcionesDerecha() {
    return [
      { valor: C.n, clave: "antes-del-split",
        razon: "Doce es <code>remaining</code> antes de partir. Cada mitad se queda con un " +
          "rango disjunto, de modo que ninguna de las dos hereda la cuenta completa." },
      { valor: derechaTrasPrimerSplit(C.n) - 1, clave: "indice-corrido",
        razon: "La cuenta deja fuera uno de los extremos. El rango <code>[6, 12)</code> " +
          "incluye el 6 y excluye el 12, así que tiene seis elementos." },
      { valor: C.tamHoja, clave: "tamano-hoja",
        razon: "Tres es el tamaño de los rangos que recorren en secuencia con el umbral " +
          "en 4. El primer split entrega mitades de seis, que todavía se vuelven a partir " +
          "antes de llegar al caso base." },
      { valor: derechaTrasPrimerSplit(C.n), clave: "correcta",
        razon: "Seis. El corte sale de <code>m = desde + (hasta - desde) / 2</code>, que " +
          "con <code>[0, 12)</code> da 6, así que la rama derecha cubre " +
          "<code>[6, 12)</code>." }
    ];
  }

  function opcionesOpsBase() {
    return [
      { valor: C.hojas, clave: "cuenta-hojas",
        razon: "Cuatro son los recorridos base. Cada uno aplica la operación dos veces, " +
          "porque reduce tres elementos a uno." },
      { valor: C.opsBase, clave: "correcta",
        razon: "Ocho. Cada hoja cubre tres elementos y los junta con dos aplicaciones, de " +
          "modo que las cuatro hojas suman ocho." },
      { valor: C.n, clave: "uno-por-elemento",
        razon: "Doce es la cantidad de elementos, y de contarlos se encarga <code>next</code>. " +
          "La operación recibe dos valores y devuelve uno, así que en un rango de tres se " +
          "aplica dos veces." },
      { valor: C.ops, clave: "total-de-la-corrida",
        razon: "Once es el total, con las combinaciones incluidas. La pregunta separa las " +
          "que ocurren dentro de los recorridos base." }
    ];
  }

  function opcionesOpsComb() {
    return [
      { valor: C.ops, clave: "total-de-la-corrida",
        razon: "Once es el total de la corrida. Las combinaciones son solo las que cierran " +
          "una partición, al volver de <code>parallel</code>." },
      { valor: C.hojas, clave: "cuenta-hojas",
        razon: "Cuatro son las hojas. Las combinaciones son una menos, como los nodos " +
          "internos de un árbol binario frente a sus hojas." },
      { valor: C.opsBase, clave: "las-de-las-hojas",
        razon: "Ocho son las de los recorridos base. Las combinaciones ocurren en la línea " +
          "de <code>f(r1, r2)</code>, una por cada rango que se partió." },
      { valor: C.opsComb, clave: "correcta",
        razon: "Tres, una por partición. Con las ocho de las hojas dan once, que es " +
          "<code>n - 1</code> con doce elementos: las mismas aplicaciones que haría un " +
          "reduce secuencial, repartidas de otra forma." }
    ];
  }

  /* --- Carta 5: que operaciones respetan el contrato paralelo ------- */

  var CONTRATO = [
    {
      expr: "xs.par.sum",
      pregunta: "¿Respeta el contrato paralelo?",
      cierre: "Sí. La suma es asociativa, de modo que agrupar los parciales de otra forma " +
        "da el mismo total. El deck la lista entre las operaciones que se reparten.",
      opciones: [
        { txt: "sí: la suma es asociativa, así que cada rango suma aparte y los parciales se juntan", correcta: true, larga: true },
        { txt: "no: el total necesita recorrer los elementos en orden, del primero al último", larga: true,
          fallo: "La suma del rango izquierdo no mira nada del derecho. El contrato pide que " +
            "agrupar de otra forma dé el mismo resultado, y con la suma eso se cumple." },
        { txt: "sí: cada elemento se lee una vez, y con eso cualquier recorrido se puede repartir", larga: true,
          fallo: "También <code>foldLeft</code> lee cada elemento una vez, y no se reparte. " +
            "Lo que decide es si los parciales se pueden juntar." },
        { txt: "no: sumar en paralelo obliga a sincronizar un acumulador, y eso cuesta más que sumar", larga: true,
          fallo: "No hay acumulador compartido. Cada rango produce su parcial y los " +
            "parciales se combinan al volver, como en <code>reduceConSplitter</code>." }
      ]
    },
    {
      expr: "xs.par.foldLeft(0)(_ + _)",
      pregunta: "¿Se reparte ese recorrido?",
      cierre: "No. La firma <code>(B, A) => B</code> solo sabe meter un elemento en un " +
        "acumulador, y para dividir hace falta además juntar dos acumuladores.",
      opciones: [
        { txt: "sí: la operación que recibe es asociativa, y eso alcanza para partir el recorrido", larga: true,
          fallo: "El <code>+</code> es asociativo y aun así <code>foldLeft</code> no se " +
            "reparte: falta la función que junte dos acumuladores, que es la que pide " +
            "<code>aggregate</code>." },
        { txt: "no: la firma <code>(B, A) => B</code> no dice cómo juntar dos acumuladores de tipo B", correcta: true, larga: true },
        { txt: "no: <code>ParVector</code> no tiene <code>foldLeft</code>, de modo que la llamada no compila", larga: true,
          fallo: "La contraparte paralela expone la misma interfaz, así que compila. Lo que " +
            "no ocurre es el reparto." },
        { txt: "sí: el acumulador arranca en cero, y el cero es el elemento neutro de la suma", larga: true,
          fallo: "El neutro hace falta para partir y no basta. Sigue faltando la forma de " +
            "combinar dos acumuladores parciales en uno." }
      ]
    },
    {
      expr: "xs.par.max",
      pregunta: "¿Respeta el contrato paralelo?",
      cierre: "Sí. El máximo de los máximos de dos rangos es el máximo del total, así que " +
        "la combinación solo compara dos parciales.",
      opciones: [
        { txt: "no: hay que recorrer todo antes de saber cuál es el mayor, y ese recorrido es secuencial", larga: true,
          fallo: "Recorrer todo no obliga a recorrerlo en un solo sitio. Cada rango calcula " +
            "su mayor y la combinación se queda con el mayor de los dos." },
        { txt: "sí: el máximo de los máximos de dos rangos es el máximo del rango completo", correcta: true, larga: true },
        { txt: "sí: el mayor está en una de las dos mitades, así que con mirar una de ellas basta", larga: true,
          fallo: "Las dos mitades se miran. La combinación compara los dos parciales, y de " +
            "ahí sale el mayor del total." },
        { txt: "no: con valores repetidos el resultado cambia según cuál rama termine primero", larga: true,
          fallo: "Con valores repetidos el máximo sigue siendo el mismo número. El orden en " +
            "que terminen las ramas no lo mueve." }
      ]
    },
    {
      expr: "xs.par.toList",
      pregunta: "¿Respeta el contrato paralelo?",
      cierre: "No. El resultado tiene un orden observable, y el deck la deja fuera por eso: " +
        "en <code>toList</code> el orden importa.",
      opciones: [
        { txt: "sí: cada rango arma su trozo de lista, y concatenar es una operación asociativa", larga: true,
          fallo: "La concatenación es asociativa y aun así la operación queda fuera: el " +
            "resultado depende del orden en que se recorran los rangos." },
        { txt: "no: una lista es inmutable, de modo que dos ramas no pueden construir la misma", larga: true,
          fallo: "Cada rama construiría su propio trozo, sin tocar el de la otra. Lo que " +
            "la deja fuera es el orden del resultado." },
        { txt: "no: el orden de la lista depende de en qué orden se recorran los rangos", correcta: true, larga: true },
        { txt: "sí: el tipo de salida no cambia al repartir, y eso es lo que mira el contrato", larga: true,
          fallo: "El contrato mira si el resultado puede depender del reparto, no el tipo de " +
            "salida. Con <code>toList</code> depende." }
      ]
    },
    {
      expr: "xs.par.filter(p)",
      pregunta: "¿Respeta el contrato paralelo?",
      cierre: "Sí. El predicado de un elemento no depende de los demás, y los trozos de " +
        "salida se juntan con un <code>Combiner</code>.",
      opciones: [
        { txt: "no: el predicado se evalúa una vez por elemento, y ese es un recorrido en secuencia", larga: true,
          fallo: "Un recorrido por elemento es justamente lo que se parte en rangos " +
            "disjuntos. El deck lista <code>filter</code> entre las que se reparten." },
        { txt: "sí: cada elemento se decide solo, y los trozos de salida los junta un <code>Combiner</code>", correcta: true, larga: true },
        { txt: "no: el tamaño de la salida no se conoce de antemano, así que no hay cómo repartir", larga: true,
          fallo: "Para eso existe el <code>Combiner</code>: acumula sin saber el tamaño " +
            "final y se combina con otro, como el <code>Builder</code> secuencial cuando " +
            "no hay reparto." },
        { txt: "sí: <code>filter</code> no cambia el orden, y por eso el reparto no se nota", larga: true,
          fallo: "Lo que permite repartir es que el predicado de un elemento no dependa de " +
            "los demás. De juntar los trozos se encarga el <code>Combiner</code>." }
      ]
    },
    {
      expr: "xs.par.scanLeft(0)(_ + _)",
      pregunta: "¿Se reparte tal como está escrita?",
      cierre: "No sin reescritura. Cada prefijo incluye todo lo anterior, y con una " +
        "operación asociativa hay una versión paralela de los prefijos que no es esta.",
      opciones: [
        { txt: "no sin reescritura: cada prefijo necesita el resultado de todo lo anterior", correcta: true, larga: true },
        { txt: "sí: cada rango calcula sus prefijos aparte, sin mirar lo que hay en los otros", larga: true,
          fallo: "El prefijo que termina en la posición k incluye los elementos anteriores, " +
            "así que un rango no puede cerrar el suyo sin lo que acumuló la rama " +
            "izquierda." },
        { txt: "sí: la operación es asociativa, y el reparto sale directamente de esa propiedad", larga: true,
          fallo: "Con una operación asociativa existe una versión paralela de los prefijos, " +
            "y no es <code>scanLeft</code>: hay que reescribirla." },
        { txt: "no: devuelve una colección en vez de un valor, y eso la deja fuera del contrato", larga: true,
          fallo: "<code>map</code> y <code>filter</code> también devuelven colecciones y sí " +
            "se reparten. Lo que deja fuera a <code>scanLeft</code> es la cadena de " +
            "prefijos." }
      ]
    },
    {
      expr: "xs.par.foldRight(0)(_ + _)",
      pregunta: "¿Se reparte ese recorrido?",
      cierre: "No. Su firma <code>(A, B) => B</code> es asimétrica igual que la de " +
        "<code>foldLeft</code>, y tampoco sabe juntar dos acumuladores.",
      opciones: [
        { txt: "sí: recorre desde la derecha, y las dos mitades pueden recorrerse al tiempo", larga: true,
          fallo: "Las dos ramas podrían correr al tiempo. Lo que falta es cómo juntar lo " +
            "que cada una acumuló, y la firma no lo dice." },
        { txt: "no: recorrer de derecha a izquierda cuesta más sobre un arreglo que sobre una lista", larga: true,
          fallo: "El sentido del recorrido no decide nada aquí. Lo que la deja fuera es la " +
            "firma asimétrica, igual que en <code>foldLeft</code>." },
        { txt: "sí: da el mismo resultado que <code>foldLeft</code> cuando la operación es asociativa", larga: true,
          fallo: "Coincidir en el resultado no le da una forma de combinar parciales. Para " +
            "eso están <code>reduce</code> y <code>aggregate</code>." },
        { txt: "no: la firma <code>(A, B) => B</code> tampoco sabe juntar dos acumuladores parciales", correcta: true, larga: true }
      ]
    },
    {
      expr: "xs.par.exists(p)",
      pregunta: "¿Respeta el contrato paralelo?",
      cierre: "Sí. Lo que devuelve es si existe algún elemento que cumpla, y un acierto en " +
        "cualquier rango da esa respuesta.",
      opciones: [
        { txt: "no: hay que parar en el primer acierto, y en paralelo no se sabe cuál es el primero", larga: true,
          fallo: "El valor que devuelve es si existe alguno, no cuál ni dónde. Cualquier " +
            "acierto, en cualquier rango, da la misma respuesta." },
        { txt: "no: el resultado depende de cuántas ramas alcancen a evaluar el predicado", larga: true,
          fallo: "Depende de si existe un elemento que lo cumpla, y eso no cambia con el " +
            "reparto. La disyunción es asociativa." },
        { txt: "sí: si alguna rama encuentra un elemento que cumple, el resultado del total ya está", correcta: true, larga: true },
        { txt: "sí: el predicado se evalúa el mismo número de veces que en el recorrido secuencial", larga: true,
          fallo: "El número de evaluaciones puede cambiar, porque una rama alcanza a probar " +
            "elementos que el recorrido secuencial se habría ahorrado. El resultado es lo " +
            "que no cambia." }
      ]
    },
    {
      expr: "xs.par.aggregate(0)(_ + _, _ + _)",
      pregunta: "¿Respeta el contrato paralelo?",
      cierre: "Sí. Recibe las dos funciones que el reparto necesita: una acumula un " +
        "elemento y la otra junta dos acumuladores.",
      opciones: [
        { txt: "sí: recibe dos funciones, la que acumula un elemento y la que junta acumuladores", correcta: true, larga: true },
        { txt: "no: tiene un acumulador, igual que <code>foldLeft</code>, y por eso queda fuera", larga: true,
          fallo: "A <code>foldLeft</code> la dejaba fuera no tener cómo juntar dos " +
            "acumuladores. <code>aggregate</code> pide esa segunda función para poder " +
            "repartir." },
        { txt: "no: el valor inicial entraría una vez por rango, y el resultado saldría inflado", larga: true,
          fallo: "El valor inicial tiene que ser neutro para la combinación. Con eso, " +
            "repetirlo en cada rango no mueve el resultado." },
        { txt: "sí: las dos funciones que recibe son siempre la misma, así que equivale a <code>reduce</code>", larga: true,
          fallo: "Pueden ser distintas, y ahí está su utilidad: el acumulador puede ser de " +
            "otro tipo que los elementos. Lo que el contrato pide es que la segunda sea " +
            "asociativa." }
      ]
    }
  ];

  /* --- Carta 6: que hace cada pieza de la abstraccion --------------- */

  var PIEZAS = [
    {
      expr: "val v = Vector(1, 2, 3, 4); val p = v.par",
      pregunta: "¿Qué hace <code>.par</code> y qué no hace?",
      cierre: "Entrega la contraparte paralela con la misma interfaz, sin copiar cuando es " +
        "posible. La operación que se llame después sigue teniendo que respetar el contrato.",
      opciones: [
        { txt: "copia los datos a una estructura pensada para repartir, y de esa copia viene su costo", larga: true,
          fallo: "La conversión no copia cuando es posible: <code>ParVector</code> y " +
            "<code>Vector</code> comparten la estructura, y el splitter reparte rangos " +
            "sobre ella." },
        { txt: "entrega la contraparte paralela con la misma interfaz, sin copiar cuando se puede", correcta: true, larga: true },
        { txt: "cambia la interfaz de la colección, así que el código que la usaba hay que reescribirlo", larga: true,
          fallo: "La contraparte paralela expone la misma interfaz, y por eso el código " +
            "sigue compilando. Lo que cambia es cómo se ejecuta cada operación." },
        { txt: "reparte toda operación que se pida después, incluidas <code>foldLeft</code> y <code>scanLeft</code>", larga: true,
          fallo: "La conversión no vuelve repartible una operación que no respeta el " +
            "contrato. Esas dos siguen recorriendo en secuencia." }
      ]
    },
    {
      expr: "v.par.foldLeft(0)((acc, x) => acc + x)",
      pregunta: "¿Qué pasa al llamarla sobre la colección paralela?",
      cierre: "Compila y devuelve el resultado, y ese recorrido no se reparte. La firma " +
        "solo sabe meter un elemento en el acumulador.",
      opciones: [
        { txt: "no compila, porque la contraparte paralela no incluye las operaciones asimétricas", larga: true,
          fallo: "La interfaz es la misma, así que la llamada compila. La diferencia está en " +
            "que ese recorrido no se reparte." },
        { txt: "se reparte, y el resultado es correcto porque la suma que recibe es asociativa", larga: true,
          fallo: "La operación asociativa no le da una forma de combinar dos acumuladores " +
            "parciales. Para aprovechar la asociatividad hacen falta " +
            "<code>reduce</code> o <code>aggregate</code>." },
        { txt: "devuelve el resultado, y ese recorrido no se reparte: la firma no junta acumuladores", correcta: true, larga: true },
        { txt: "se reparte, y al no haber garantía de orden el resultado puede variar entre corridas", larga: true,
          fallo: "Lo que ocurre es más simple: el recorrido no se reparte. El riesgo del " +
            "orden aparece en otras operaciones, como <code>toList</code>." }
      ]
    },
    {
      expr: "val (s1, s2) = s.split",
      pregunta: "¿Qué tiene que garantizar para que las dos ramas no se estorben?",
      cierre: "Que los dos rangos sean disjuntos y que juntos cubran el original. Así cada " +
        "<code>next</code> entrega un elemento una sola vez.",
      opciones: [
        { txt: "que los dos rangos sean disjuntos y que entre los dos cubran el rango original", correcta: true, larga: true },
        { txt: "que las dos mitades queden del mismo tamaño, para que las ramas tarden lo mismo", larga: true,
          fallo: "Con un rango impar una mitad se queda con un elemento más, y el reparto " +
            "sigue siendo correcto. Lo que no puede ocurrir es que un elemento caiga en " +
            "las dos." },
        { txt: "que cada mitad copie su parte del arreglo, de modo que ninguna pise la de la otra", larga: true,
          fallo: "No hay copia. Cada mitad es un splitter nuevo sobre el mismo arreglo, con " +
            "sus propios índices de inicio y de fin." },
        { txt: "que <code>remaining</code> de cada mitad quede por debajo del umbral del algoritmo", larga: true,
          fallo: "Eso lo decide la recursión, que vuelve a partir mientras el rango siga " +
            "siendo grande. La partición solo responde por los rangos que entrega." }
      ]
    },
    {
      expr: "c1.combine(c2)",
      pregunta: "¿Para qué sirve el <code>Combiner</code> y en qué se diferencia de combinar dos resultados?",
      cierre: "Arma la colección de salida cuando el tamaño no se conoce, y su combinación " +
        "tiene que costar <code>O(log n)</code> o menos para no dominar el tiempo total.",
      opciones: [
        { txt: "hace lo mismo que la operación asociativa de <code>reduce</code>, con otro nombre", larga: true,
          fallo: "La operación de <code>reduce</code> junta dos valores del tipo de los " +
            "elementos. El <code>Combiner</code> construye una colección, que es lo que " +
            "<code>map</code> y <code>filter</code> necesitan." },
        { txt: "arma la colección de salida sin saber su tamaño, y se combina con otro <code>Combiner</code>", correcta: true, larga: true },
        { txt: "repite el trabajo del <code>Builder</code>, y solo sirve cuando el tamaño ya se conoce", larga: true,
          fallo: "El <code>Builder</code> secuencial se usa justamente cuando el tamaño de " +
            "salida no se conoce. El <code>Combiner</code> agrega a eso la combinación con " +
            "otro parcial." },
        { txt: "junta los parciales al final de la corrida, así que su costo no afecta el tiempo total", larga: true,
          fallo: "La combinación ocurre en cada nivel del reparto, no una vez. Si costara " +
            "lineal, esa fase dominaría el tiempo y se perdería la ganancia." }
      ]
    }
  ];

  /* Las seis preguntas numericas, en el orden en que la pagina las recorre. */
  var NUMERICAS = [
    { id: "alto", armar: opcionesSplitsUmbralAlto },
    { id: "bajo", armar: opcionesSplitsUmbralBajo },
    { id: "next", armar: opcionesNextUmbralBajo },
    { id: "derecha", armar: opcionesDerecha },
    { id: "base", armar: opcionesOpsBase },
    { id: "comb", armar: opcionesOpsComb }
  ];

  function verificar() {
    var filas = PRESETS.map(function (p) {
      var r = CORRIDAS[clave(p)];
      return "n = " + r.n + ", umbral = " + r.umbral +
        ": split " + r.splits + ", next " + r.nexts +
        ", operación " + r.ops + " (" + r.opsBase + " en los recorridos, " +
        r.opsComb + " en las combinaciones), parallel " + r.pars +
        ", llamadas " + r.llamadas + ", hojas " + r.hojas +
        ", pasos " + r.pasos.length +
        ", resultado " + r.res + " de " + r.esperado;
    });
    var sanas = PRESETS.every(function (p) {
      var r = CORRIDAS[clave(p)];
      return r.res === r.esperado && r.ops === r.n - 1 &&
        r.nexts === r.n && r.splits === r.pars &&
        r.splits === r.hojas - 1;
    });
    /* Una numerica con dos opciones del mismo valor no se puede responder, y la
       colision es facil de introducir: con el umbral en 2 las hojas y los
       elementos caen en el mismo numero. */
    var opcionesSanas = NUMERICAS.every(function (q) {
      var lista = q.armar();
      var valores = lista.map(function (o) { return o.valor; });
      var buenas = lista.filter(function (o) { return o.clave === "correcta"; });
      var distintos = valores.filter(function (v, i) { return valores.indexOf(v) === i; });
      return lista.length === 4 && buenas.length === 1 && distintos.length === 4;
    });
    return {
      corridas: filas,
      invariantes: sanas,
      opcionesSanas: opcionesSanas,
      derechaDoce: derechaTrasPrimerSplit(C.n),
      lineasDoce: C.lineas,
      items: CONTRATO.length + PIEZAS.length,
      numericas: NUMERICAS.length
    };
  }

  var API = {
    PRESETS: PRESETS, CODIGO: CODIGO, CORRIDAS: CORRIDAS,
    CONTRATO: CONTRATO, PIEZAS: PIEZAS, NUMERICAS: NUMERICAS,
    correr: correr, simular: simular, nivelesDe: nivelesDe,
    derechaTrasPrimerSplit: derechaTrasPrimerSplit,
    opcionesSplitsUmbralAlto: opcionesSplitsUmbralAlto,
    opcionesSplitsUmbralBajo: opcionesSplitsUmbralBajo,
    opcionesNextUmbralBajo: opcionesNextUmbralBajo,
    opcionesDerecha: opcionesDerecha,
    opcionesOpsBase: opcionesOpsBase,
    opcionesOpsComb: opcionesOpsComb,
    verificar: verificar
  };
  if (typeof module !== "undefined") { module.exports = API; }
  if (typeof document === "undefined") { return; }

  /* ================ la pagina ================ */

  var resueltos = { contrato: 0, piezas: 0 };
  var fallados = 0;
  var acertadas = {};
  var presetActual = PRESETS[0];

  function cuentaAcertadas() {
    var n = 0;
    var k;
    for (k in acertadas) {
      if (acertadas[k]) { n = n + 1; }
    }
    return n;
  }

  function marcar() {
    document.getElementById("marcador-contrato").textContent =
      "resueltas: " + resueltos.contrato + " de " + CONTRATO.length +
      "    ·    opciones falladas: " + fallados;
    document.getElementById("marcador-piezas").textContent =
      "resueltas: " + resueltos.piezas + " de " + PIEZAS.length;
    if (cuentaAcertadas() === NUMERICAS.length &&
        resueltos.contrato === CONTRATO.length &&
        resueltos.piezas === PIEZAS.length) {
      document.getElementById("carta-cierre").classList.remove("bloqueado");
    }
  }

  function vigilar(idOpciones, idVeredicto, clave2) {
    document.getElementById(idOpciones).addEventListener("click", function () {
      if (document.getElementById(idVeredicto).className.indexOf("bien") >= 0) {
        acertadas[clave2] = true;
        marcar();
      }
    });
  }

  function construirPresets() {
    var caja = document.getElementById("presets");
    PRESETS.forEach(function (p) {
      var b = document.createElement("button");
      b.textContent = p.n + " elementos, umbral " + p.umbral;
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(caja.children, function (x) {
          x.className = x.className.replace(" primario", "");
        });
        b.className = b.className + " primario";
        presetActual = p;
        Motor.reiniciar({ n: p.n, umbral: p.umbral });
      });
      caja.appendChild(b);
    });
    caja.children[0].className = caja.children[0].className + " primario";
  }

  function pintarCuentas(e) {
    var actual = e.actual;
    var r = CORRIDAS[clave(presetActual)];
    document.getElementById("cuenta-split").textContent = actual ? actual.splits : 0;
    document.getElementById("cuenta-next").textContent = actual ? actual.nexts : 0;
    document.getElementById("cuenta-ops").textContent = actual ? actual.ops : 0;
    document.getElementById("cuenta-par").textContent = actual ? actual.pars : 0;
    var pie = document.getElementById("pie-traza");
    if (!actual) {
      pie.textContent = "Avance paso a paso. El rango dice qué parte del arreglo " +
        "cubre el splitter en ese momento, y los contadores de la derecha suben " +
        "cuando la línea correspondiente se evalúa.";
      return;
    }
    if (e.terminado) {
      pie.innerHTML = "Con " + r.n + " elementos y umbral " + r.umbral +
        ": <b>" + r.splits + "</b> llamadas a <code>split</code>, <b>" + r.nexts +
        "</b> a <code>next</code>, <b>" + r.ops + "</b> aplicaciones de la " +
        "operación (" + r.opsBase + " dentro de los " + r.hojas + " recorridos en " +
        "secuencia y " + r.opsComb + " al combinar) y <b>" + r.pars +
        "</b> llamadas a <code>parallel</code>. El resultado es " + r.res + ".";
      return;
    }
    pie.innerHTML = "Rango <b>" + actual.rango + "</b>, nivel " + actual.nivel +
      ", le quedan <b>" + actual.restantes + "</b>: " + actual.accion + ".";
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
      var preg = document.createElement("div");
      var ops = document.createElement("div");
      var ver = document.createElement("div");
      contenedor.className = "item";
      expr.className = "expr";
      expr.textContent = item.expr;
      preg.className = "pregunta";
      preg.innerHTML = item.pregunta;
      ops.className = "opciones";
      ver.className = "veredicto";
      contenedor.appendChild(expr);
      rotar(item.opciones, indice + 1).forEach(function (o) {
        var b = document.createElement("button");
        b.innerHTML = o.txt;
        if (o.larga) { b.className = "larga"; }
        b.addEventListener("click", function () {
          if (o.correcta) {
            b.className = b.className.replace(" errada", "") + " acertada";
            Array.prototype.forEach.call(ops.children, function (x) { x.disabled = true; });
            ver.className = "veredicto bien";
            ver.innerHTML = item.cierre;
            resueltos[cuenta] = resueltos[cuenta] + 1;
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
      contenedor.appendChild(preg);
      contenedor.appendChild(ops);
      contenedor.appendChild(ver);
      caja.appendChild(contenedor);
    });
  }

  construirPresets();
  construirItems(CONTRATO, "contrato", "contrato");
  construirItems(PIEZAS, "piezas", "piezas");
  Motor.iniciar({
    codigo: CODIGO,
    simular: simular,
    chips: [
      { campo: "rango", rotulo: "rango" },
      { campo: "restantes", rotulo: "remaining", clase: "cuenta" },
      { campo: "nivel", rotulo: "nivel" },
      { campo: "valor", rotulo: "valor" }
    ],
    paramsIniciales: { n: PRESETS[0].n, umbral: PRESETS[0].umbral },
    alPintar: pintarCuentas
  });
  NUMERICAS.forEach(function (q) {
    Motor.opcionesNumericas("opciones-" + q.id, "veredicto-" + q.id, q.armar);
    vigilar("opciones-" + q.id, "veredicto-" + q.id, q.id);
  });
  marcar();
})();
