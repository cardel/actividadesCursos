/* De la representación por partes a la plana. Las cifras, las listas de
   campos, los eslabones de cada ambiente y los mensajes de error se midieron
   sobre interpretadores/Interpretes/Corte 2/5 ObjetosSimples y
   6 ObjetosPlanos: los valores de un programa con eval-program, y las listas
   y los conteos llamando a elaborate-class-decls!, new-object, build-field-env
   y lookup-method sobre la cadena de tres clases de la página. */
var BLOQUES = (function () {
  "use strict";

  var ELABORAR =
    ";; 5 ObjetosSimples\n" +
    "(define elaborate-class-decls!\n" +
    "  (lambda (c-decls)\n" +
    "    (set! the-class-env c-decls)))\n\n" +
    ";; 6 ObjetosPlanos\n" +
    "(define elaborate-class-decl!\n" +
    "  (lambda (c-decl)\n" +
    "    (let ((super-name (class-decl->super-name c-decl)))\n" +
    "      (let ((field-ids (append\n" +
    "                         (class-name->field-ids super-name)\n" +
    "                         (class-decl->field-ids c-decl))))\n" +
    "        (add-to-class-env!\n" +
    "          (a-class\n" +
    "            (class-decl->class-name c-decl)\n" +
    "            super-name\n" +
    "            (length field-ids)\n" +
    "            field-ids\n" +
    "            (roll-up-method-decls c-decl super-name field-ids)))))))";

  var CAMPOS =
    ";; 5 ObjetosSimples: un eslabón por parte\n" +
    "(define build-field-env\n" +
    "  (lambda (parts)\n" +
    "    (if (null? parts)\n" +
    "      (empty-env)\n" +
    "      (extend-env-refs\n" +
    "        (part->field-ids (car parts))\n" +
    "        (part->fields    (car parts))\n" +
    "        (build-field-env (cdr parts))))))\n\n" +
    ";; 6 ObjetosPlanos: un eslabón con todos los campos\n" +
    "(extend-env-refs field-ids fields (empty-env))";

  var TADS =
    ";; 5 ObjetosSimples: el objeto es una lista de estas\n" +
    "(define-datatype part part?\n" +
    "  (a-part (class-name symbol?)\n" +
    "          (fields (list-of reference?))))\n\n" +
    ";; 6 ObjetosPlanos: el objeto es una de estas\n" +
    "(define-datatype object object?\n" +
    "  (an-object (class-name symbol?)\n" +
    "             (fields (list-of reference?))))\n\n" +
    "(define-datatype class class?\n" +
    "  (a-class (class-name symbol?) (super-name symbol?)\n" +
    "           (field-length integer?)\n" +
    "           (field-ids (list-of symbol?))\n" +
    "           (methods method-environment?)))";

  var CUATRO =
    "class a extends object\n" +
    "  field p\n" +
    "  method initialize () set p = 1\n" +
    "  method ver-a () p\n" +
    "class b extends a\n" +
    "  field q\n" +
    "  method initialize () begin super initialize(); set q = 2 end\n" +
    "  method ver-b () +(p, q)\n" +
    "class c extends b\n" +
    "  field r\n" +
    "  method initialize () begin super initialize(); set r = 3 end\n" +
    "  method ver-c () +(+(p, q), r)\n" +
    "let o = new c()\n" +
    "in list(send o ver-a(), send o ver-b(), send o ver-c())";

  return [
    {
      id: "elaboracion",
      titulo: "1. La pasada de elaboración",
      definicion: ELABORAR,
      explicacion:
        "Las dos reciben las mismas declaraciones y las guardan en " +
        "<code>the-class-env</code>. Una las deja como salieron del parser y " +
        "la otra arma por clase una estructura nueva. Responda sobre la " +
        "cadena de tres clases de la página.",
      items: [
        { valor: "Lo que hace <code>elaborate-class-decls!</code> por partes es",
          opciones: ["guardar la lista de declaraciones tal como salió del parser",
                     "numerar los campos de cada clase y guardar cada posición",
                     "recorrer la cadena de cada clase y copiar lo que hereda"],
          correcta: 0,
          razon: "Es un set! y nada más. Lo que falta se calcula mientras el programa corre: lookup-class busca la declaración por nombre y los campos se reservan cuando se construye el objeto." },
        { valor: "En la representación plana, <code>field-ids</code> de <code>c</code> queda en",
          opciones: ["<code>(r)</code>, solo el campo que <code>c</code> declara",
                     "<code>(r q p)</code>, de la clase de abajo hacia arriba",
                     "<code>(p q r)</code>, de la clase de arriba hacia abajo"],
          correcta: 2,
          razon: "El append pone primero los field-ids del padre, que ya venían completos, y después los propios. Medido: a queda en (p), b en (p q) y c en (p q r)." },
        { valor: "El <code>field-length</code> que la elaboración guarda para <code>b</code> es",
          opciones: ["<code>1</code>", "<code>2</code>", "<code>3</code>"],
          correcta: 1,
          razon: "Es el largo de la lista completa de campos, los heredados y los propios: b tiene el p del padre y su q. Medido: 1 para a, 2 para b y 3 para c." },
        { valor: "<code>roll-up-method-decls</code> guarda, por método declarado en la clase,",
          opciones: ["la declaración, el super-nombre de la clase y los campos visibles",
                     "la declaración y una copia de los métodos que hereda del padre",
                     "la declaración y la posición de cada campo que el cuerpo lee"],
          correcta: 0,
          razon: "Cada a-method lleva el method-decl, el super-name y los field-ids. Medido: el método ver-a guarda super-name object y field-ids (p), y ver-c guarda super-name b y field-ids (p q r). Las posiciones no se guardan: se buscan por nombre en esa lista." },
        { valor: "<code>mostrar</code>, que imprime el ambiente de clases, entrega",
          opciones: ["lo mismo en los dos, porque la gramática es la misma",
                     "las declaraciones tal cual en uno y las clases elaboradas en el otro",
                     "nada en el plano, donde la elaboración consume las declaraciones"],
          correcta: 1,
          razon: "Medido con dos clases: por partes salen structs a-class-decl, los que armó el parser; en el plano salen structs a-class con el field-length, la lista completa de campos y un a-method por método, y además en el orden inverso al de la declaración, porque add-to-class-env! hace cons." },
        { valor: "Con <code>class hija extends madre</code> escrita antes de <code>class madre</code>, el programa",
          opciones: ["falla en los dos: una clase no puede nombrar a una que no existe",
                     "corre en los dos, porque las clases se buscan mientras corre",
                     "corre por partes y falla en el plano, con <code>Unknown class madre</code>"],
          correcta: 2,
          razon: "Medido: 7 por partes y lookup-class: Unknown class madre en el plano. La elaboración plana necesita los field-ids del padre para armar los del hijo, de modo que exige que el padre ya esté elaborado; la otra no mira la cadena hasta que el programa corre." }
      ],
      cierre: "Por partes la elaboración guarda y ya; en el plano calcula la lista de campos, su largo y lo que cada método ve."
    },
    {
      id: "campo-en-metodo",
      titulo: "2. Encontrar un campo dentro de un método",
      definicion: CAMPOS,
      explicacion:
        "El marco de un método se arma con las celdas del objeto, no con " +
        "copias, en las dos representaciones. Lo que cambia es en cuántos " +
        "eslabones quedan repartidas y cómo se halla la posición de un " +
        "nombre. Responda sobre la cadena de tres clases.",
      items: [
        { valor: "Los eslabones del ambiente de un método declarado en <code>c</code>, por partes, son",
          opciones: ["<code>2</code>", "<code>3</code>", "<code>4</code>"],
          correcta: 2,
          razon: "Uno por cada parte que el método ve, más el que trae %super, self y los parámetros. Medido: ((%super self) (r) (q) (p))." },
        { valor: "Los eslabones de ese mismo método en la representación plana son",
          opciones: ["<code>2</code>", "<code>4</code>", "<code>1</code>"],
          correcta: 0,
          razon: "El marco de los campos es uno solo con la lista completa. Medido: ((%super self) (p q r)), y ese número no crece por mucho que crezca la cadena." },
        { valor: "Los eslabones de un método declarado en <code>a</code>, la clase de arriba, son",
          opciones: ["<code>4</code> por partes y <code>2</code> en el plano",
                     "<code>2</code> en las dos representaciones",
                     "<code>1</code> por partes y <code>2</code> en el plano"],
          correcta: 1,
          razon: "Medido: ((%super self) (p)) en las dos. Un método de la clase de arriba ve un solo campo y ahí las dos coinciden; la diferencia aparece al bajar por la cadena." },
        { valor: "El plano busca la posición de un campo con <code>list-find-last-position</code> porque",
          opciones: ["la lista de campos queda en orden inverso al de la declaración",
                     "el último campo de la lista es el que la hija acaba de escribir",
                     "un campo redeclarado por la hija aparece dos veces en una lista"],
          correcta: 2,
          razon: "El append deja los dos nombres, el del padre y el de la hija, en posiciones distintas de una sola lista, y el de la hija es el último. Por partes no hace falta: cada parte es un eslabón aparte y el de la hija queda más cerca, así que basta la primera posición." },
        { valor: "Con <code>uno</code> que declara <code>field v</code> y <code>dos extends uno</code> que vuelve a declarar <code>field v</code>, un método de cada clase lee",
          opciones: ["<code>(2 2)</code> en el plano y <code>(2 1)</code> por partes",
                     "<code>(2 1)</code> en las dos representaciones",
                     "<code>(2 1)</code> por partes y un error en el plano"],
          correcta: 1,
          razon: "Medido: (2 1) en las dos. El método de dos lee el campo de dos y el de uno lee el de uno, y cada representación llega ahí por su camino: un eslabón más cerca en una, la última posición de la lista en la otra." },
        { valor: "Un método declarado en la clase de arriba que nombra un campo de la hija",
          opciones: ["falla en las dos, con <code>No binding for</code> y el nombre del campo",
                     "lo lee, porque el objeto tiene todos los campos de la cadena",
                     "lo lee en el plano, donde la lista de campos está completa"],
          correcta: 0,
          razon: "Medido: apply-env-ref: No binding for b en las dos. Por partes, view-object-as recorta la lista hasta la parte de la clase donde está el método; en el plano, los field-ids que ese método guardó llegan solo hasta esa clase, aunque el objeto traiga más celdas." }
      ],
      cierre: "Las dos leen las mismas celdas del objeto: una las reparte por clase y la otra las deja en un eslabón con la lista completa."
    },
    {
      id: "tads",
      titulo: "3. Lo que desaparece y lo que aparece",
      definicion: TADS,
      explicacion:
        "La representación por partes tiene un TAD para la parte y ningún TAD " +
        "para el objeto, que es la lista. La plana tiene un TAD para el objeto " +
        "y otro para la clase elaborada. Responda sobre esos TAD.",
      items: [
        { valor: "Un objeto de la clase <code>c</code> de la cadena de tres reserva",
          opciones: ["<code>3</code> celdas por partes y <code>1</code> en el plano",
                     "<code>6</code> celdas por partes, una por campo y por clase",
                     "<code>3</code> celdas en las dos, agrupadas distinto"],
          correcta: 2,
          razon: "Medido: tres celdas en las dos. Por partes van en tres listas, una por parte, y en el plano en una sola lista de tres. Lo que cambia es el agrupamiento, no cuánto se reserva." },
        { valor: "<code>view-object-as</code>, que existe solo por partes, sirve para",
          opciones: ["dejar al frente la parte de la clase donde se halló el método",
                     "copiar los campos del padre en la parte de la clase de abajo",
                     "convertir el objeto por partes en uno plano antes de llamar"],
          correcta: 0,
          razon: "Recorta la lista de partes hasta que la cabeza sea la clase donde se encontró el método, y build-field-env arma los eslabones desde ahí. En el plano ese recorte ya está hecho: es la lista de field-ids que cada método guardó." },
        { valor: "Cuál es la clase real de un objeto se sabe",
          opciones: ["por la primera parte en una y por un campo del objeto en la otra",
                     "por el ambiente de clases, en las dos representaciones",
                     "solo en el plano: por partes hay que recorrer el ambiente"],
          correcta: 0,
          razon: "object->class-name lee la clase de la primera parte cuando el objeto es una lista, y lee el campo class-name del an-object cuando es un datatype. La clase object, que es el tope, se representa con la lista vacía de partes en una y no tiene entrada en el ambiente de clases en la otra." },
        { valor: "Buscar <code>ver-a</code>, declarado en <code>a</code>, entre los métodos de <code>c</code> ya elaborada",
          opciones: ["lo encuentra: la elaboración plana copió lo que <code>c</code> hereda",
                     "entrega el método del padre envuelto en un <code>a-method</code> de <code>c</code>",
                     "entrega <code>#f</code>: cada clase guarda lo que ella declara"],
          correcta: 2,
          razon: "Medido: lookup-method con ver-a sobre los métodos de c entrega #f, y los métodos de c son initialize y ver-c. Aplanar los campos no aplanó la tabla de métodos, así que la subida por la cadena sigue viviendo en find-method-and-apply, igual que en la otra." },
        { valor: "La clase que <code>super</code> usa como arranque sale",
          opciones: ["del ambiente de clases en las dos, con <code>class-name->super-name</code>",
                     "de la clase donde se halló el método en una y del propio método en la otra",
                     "de la primera parte del objeto en una y del <code>an-object</code> en la otra"],
          correcta: 1,
          razon: "Por partes, apply-method calcula el super-nombre de la clase donde encontró el método; en el plano lo lee del a-method, donde la elaboración ya lo había guardado. Las dos ligan %super a la misma clase, y de ahí que los valores coincidan." }
      ],
      cierre: "Desaparecen part y view-object-as; aparecen el TAD object, el TAD class con su largo y el TAD method con su super-nombre."
    },
    {
      id: "donde-se-separan",
      titulo: "4. Dónde se separan las dos",
      definicion: CUATRO,
      explicacion:
        "Este programa es el de la cadena de tres clases, con un método por " +
        "clase que lee los campos que ve. Sirve para cerrar la comparación: " +
        "qué entregan las dos, qué crece en cada una y qué cobra el " +
        "aplanamiento.",
      items: [
        { valor: "El valor de ese programa es",
          opciones: ["<code>(1 3 6)</code> en las dos representaciones",
                     "<code>(1 3 6)</code> por partes y <code>(1 2 3)</code> en el plano",
                     "<code>(1 3 6)</code> en el plano y un error por partes"],
          correcta: 0,
          razon: "Medido en las dos. Coinciden en todo programa que el curso escribe: lo que cambia es cuándo se calcula la información de cada clase y cuánto cuesta llegar a un campo." },
        { valor: "Lo que crece por partes cuando la cadena se hace más larga es",
          opciones: ["la cantidad de celdas que reserva cada objeto nuevo",
                     "la cantidad de eslabones del ambiente de cada método",
                     "la cantidad de clases que recorre la búsqueda del método"],
          correcta: 1,
          razon: "Medido: un método de la clase de abajo de una cadena de tres trabaja con cuatro eslabones, y con dos en el plano. Las celdas son las mismas en las dos, y la subida por las clases al buscar un método también, porque ninguna aplanó la tabla de métodos." },
        { valor: "El precio que cobra el plano por tener las posiciones listas es",
          opciones: ["un recorrido más por la cadena cada vez que se construye un objeto",
                     "una celda extra por clase, para guardar el <code>field-length</code>",
                     "que la elaboración del padre corra antes que la del hijo"],
          correcta: 2,
          razon: "elaborate-class-decl! pide los field-ids del padre con lookup-class, de modo que una clase declarada antes que su padre aborta con Unknown class. La otra acepta cualquier orden porque no mira la cadena hasta que el programa corre." },
        { valor: "Un <code>send 5 eco()</code>, con un número donde iría un objeto,",
          opciones: ["falla en las dos con el mismo mensaje, porque el despacho es el mismo",
                     "falla con mensajes distintos, porque el objeto se representa distinto",
                     "falla solo en el plano, que exige el datatype <code>object</code> ahí"],
          correcta: 1,
          razon: "Medido: car: contract violation, expected pair?, given 5 por partes, y cases: not a object: 5 en el plano. Ninguna de las dos chequea que el receptor sea un objeto antes de leerle la clase, así que el error sale de la operación que falla primero." },
        { valor: "La representación que deja saber en qué posición de la lista de campos cae un nombre sin correr el programa es",
          opciones: ["el plano: la posición es la del nombre en una lista ya armada",
                     "la de partes: cada parte tiene un campo por cada nombre suyo",
                     "ninguna: la posición se decide cuando se construye el objeto"],
          correcta: 0,
          razon: "La posición sale de buscar el nombre en los field-ids de la clase, que la elaboración dejó armados antes de la primera corrida. En la de partes no hay una lista única donde buscar: el campo se halla recorriendo eslabones, uno por clase." },
        { valor: "La frase que describe el paso de una representación a la otra es",
          opciones: ["los métodos se copian hacia abajo y la búsqueda se vuelve directa",
                     "el objeto deja de guardar sus campos y los pide al ambiente de clases",
                     "los campos se aplanan en una lista y las posiciones se calculan antes"],
          correcta: 2,
          razon: "Lo que la elaboración precalcula son los campos: la lista completa, su largo y, por método, cuáles se ven. Los métodos de cada clase siguen siendo los que ella declara, y el objeto sigue guardando las celdas de sus campos." }
      ],
      cierre: "Mismos valores, distinto momento de calcular: el plano paga una pasada de elaboración y cobra un ambiente de dos eslabones."
    }
  ];
})();

if (typeof module !== "undefined") { module.exports = BLOQUES; }

if (typeof document !== "undefined") {
  MotorDecisiones.montar({ bloques: BLOQUES, destino: "bloques", cierre: "carta-cierre" });
}
