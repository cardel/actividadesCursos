/* Qué guarda un objeto en cada representación: la lista de partes de
   5 ObjetosSimples y el objeto plano de 6 ObjetosPlanos. Los conteos, el orden
   de las celdas y los mensajes de error de esta página se leyeron del almacén
   que dejan los dos interpretadores de interpretadores/Interpretes/Corte 2
   sobre los mismos cuatro programas. */
var BLOQUES = (function () {
  "use strict";

  function programa(texto) { return '<code class="programa">' + texto + "</code>"; }

  var PARTES =
    "(define-datatype part part?\n" +
    "  (a-part (class-name symbol?) (fields (list-of reference?))))\n\n" +
    "(define new-object\n" +
    "  (lambda (class-name)\n" +
    "    (if (eqv? class-name 'object)\n" +
    "      '()\n" +
    "      (let ((c-decl (lookup-class class-name)))\n" +
    "        (cons (make-first-part c-decl)\n" +
    "              (new-object (class-decl->super-name c-decl)))))))";

  var PLANA =
    "(define-datatype class class?\n" +
    "  (a-class (class-name symbol?) (super-name symbol?)\n" +
    "           (field-length integer?) (field-ids (list-of symbol?))\n" +
    "           (methods method-environment?)))\n\n" +
    "(define-datatype object object?\n" +
    "  (an-object (class-name symbol?) (fields (list-of reference?))))";

  var REPETIDO =
    "class base extends object\n" +
    "  field v\n" +
    "  method initialize () set v = 1\n" +
    "  method leer-base () v\n" +
    "class der extends base\n" +
    "  field v\n" +
    "  method initialize () begin super initialize(); set v = 2 end\n" +
    "  method leer-der () v\n" +
    "let o = new der()\n" +
    "in list(send o leer-der(), send o leer-base())";

  return [
    {
      id: "lista-de-partes",
      titulo: "1. El objeto como lista de partes",
      definicion: PARTES,
      explicacion:
        "En la representación simple un objeto es una lista de partes, una por " +
        "clase de la cadena, y cada parte guarda las referencias de los campos " +
        "que su clase declaró. Responda sobre " +
        programa("new cuadrado(7, 3)") + ".",
      items: [
        { valor: "El objeto tiene",
          opciones: ["4 partes", "3 partes", "1 parte con todo adentro"],
          correcta: 1,
          razon: "Una parte por clase declarada: cuadrado, rect y figura. object no agrega parte, porque new-object se detiene ahí y devuelve la lista vacía. El 4 sale de contar también a object, y el 1, de pensar que el objeto es un bloque único." },
        { valor: "Los campos heredados viven",
          opciones: ["en la parte de la clase que los declaró",
                     "en la parte de <code>cuadrado</code>, copiados al crear",
                     "en el ambiente de clases, uno por clase"],
          correcta: 0,
          razon: "make-first-part reserva una celda por campo declarado en esa clase y nada más, de modo que ancho y alto quedan en la parte de rect y color en la de figura. Nadie copia nada: la parte del padre es parte del objeto." },
        { valor: "Las celdas que reserva para campos son",
          opciones: ["1", "3", "4"],
          correcta: 2,
          razon: "Una por campo declarado en la cadena: color, ancho, alto y lado. El 3 cuenta las partes en vez de los campos y el 1, un bloque por objeto. Medido: las celdas 0 a 3 del almacén." },
        { valor: programa("view-object-as") + " sirve para",
          opciones: ["recortar la lista de partes hasta la clase del método",
                     "copiar la parte del padre antes de que el método la toque",
                     "ordenar las partes desde la hija hacia el padre"],
          correcta: 0,
          razon: "apply-method llama a view-object-as con la clase donde encontró el método, y el resultado tiene esa parte como cabeza. De ahí sale lo que el cuerpo puede nombrar: los campos de su clase y de las de arriba. El orden ya lo dejó new-object." },
        { valor: "El método " + programa("mirar-lado") + ", declarado en " + programa("rect") + ",",
          opciones: ["lee la celda de <code>lado</code>, porque el objeto es un cuadrado",
                     "aborta con <code>No binding for lado</code>",
                     "lee una celda sin inicializar que <code>rect</code> reservó"],
          correcta: 1,
          razon: "El marco del método se arma con las partes desde rect hacia arriba, así que la parte de cuadrado no aparece en la cadena y el nombre no se encuentra. Medido sobre send q mirar-lado(): apply-env-ref avisa No binding for lado, y la representación plana da el mismo error." }
      ],
      cierre: "Un objeto es una parte por clase de la cadena, y cada parte lleva solo las celdas que su clase declaró."
    },
    {
      id: "objeto-plano",
      titulo: "2. El objeto plano",
      definicion: PLANA,
      explicacion:
        "La representación plana elabora cada clase una vez antes de evaluar: " +
        "concatena los campos del padre con los propios y aplana los métodos " +
        "con <code>roll-up-method-decls</code>. Responda sobre el mismo " +
        programa("new cuadrado(7, 3)") + ".",
      items: [
        { valor: "El objeto guarda",
          opciones: ["una lista de cuatro celdas y el nombre de su clase",
                     "tres listas de celdas, una por clase de la cadena",
                     "una lista de cuatro celdas y la clase de cada campo"],
          correcta: 0,
          razon: "an-object tiene dos campos: el nombre de la clase real y la lista completa de las referencias. El tamaño lo precalculó la elaboración en field-length, que para cuadrado es 4." },
        { valor: "El orden de esas celdas es",
          opciones: ["<code>lado</code>, <code>alto</code>, <code>ancho</code>, <code>color</code>",
                     "<code>color</code>, <code>ancho</code>, <code>alto</code>, <code>lado</code>",
                     "<code>lado</code>, <code>color</code>, <code>ancho</code>, <code>alto</code>"],
          correcta: 1,
          razon: "elaborate-class-decl! concatena los campos del padre y después los propios, así que la lista va del ancestro a la clase real. Medido: las celdas 0 a 3 quedan en 7, 3, 3 y 3, con color primero. En la representación simple el almacén queda al revés, porque new-object reserva la parte de la clase real antes de subir." },
        { valor: "La elaboración de una clase precalcula",
          opciones: ["la celda donde vivirá cada objeto de la clase",
                     "el objeto vacío que <code>new</code> copia en cada creación",
                     "el tamaño de la lista de campos y sus nombres"],
          correcta: 2,
          razon: "a-class guarda field-length y la lista field-ids completa, y los métodos ya aplanados con su super-name y los campos visibles de cada uno. Esa pasada corre una vez por programa, no una vez por objeto." },
        { valor: "Si la hija se declara antes que el padre, el programa",
          opciones: ["corre igual en las dos representaciones",
                     "aborta en las dos al crear el primer objeto",
                     "aborta solo en la plana, con <code>Unknown class</code>"],
          correcta: 2,
          razon: "Medido con der declarada antes de base: la representación simple entrega (1 2) y la plana aborta con lookup-class: Unknown class base. Elaborar la hija pide los campos del padre ya elaborados, y la representación simple no elabora nada." },
        { valor: "Una clase que extiende una clase inexistente y que nadie instancia",
          opciones: ["no aborta en ninguna de las dos",
                     "aborta solo en la plana, al elaborar",
                     "aborta en las dos, al leer las declaraciones"],
          correcta: 1,
          razon: "Medido con class caja extends cosa y una expresión principal que solo entrega 7: la representación simple entrega 7 y la plana aborta con Unknown class cosa. La diferencia es cuándo se recorre la cadena: al elaborar en una, al crear el objeto en la otra." }
      ],
      cierre: "La clase elaborada guarda el tamaño y los nombres de todos los campos, y el objeto es una sola lista de celdas, del ancestro a la clase real."
    },
    {
      id: "campo-repetido",
      titulo: "3. Dos clases con un campo del mismo nombre",
      definicion: REPETIDO,
      explicacion:
        "Las dos clases de la cadena declaran un campo <code>v</code>. El " +
        "programa entrega la misma lista en los dos interpretadores.",
      items: [
        { valor: programa("new der()") + " tiene",
          opciones: ["dos celdas para <code>v</code>, una por declaración",
                     "una sola: la de la hija ocupa el sitio de la del padre",
                     "una celda y una marca de campo tapado"],
          correcta: 0,
          razon: "Cada declaración reserva su celda. En la representación simple quedan en partes distintas y en la plana, en dos posiciones de la misma lista. El almacén del programa muestra las dos, con 2 y 1." },
        { valor: programa("send o leer-der()") + " entrega",
          opciones: ["1", "las dos, en una lista", "2"],
          correcta: 2,
          razon: "El método de la hija alcanza su propia declaración, la que set v = 2 escribió, y el envío entrega 2." },
        { valor: programa("send o leer-base()") + " entrega",
          opciones: ["2, el valor que escribió la hija",
                     "1, el que escribió <code>super initialize()</code>",
                     "la marca de campo sin inicializar"],
          correcta: 1,
          razon: "El marco del método de base no alcanza la declaración de la hija, así que v es la celda del padre, y super initialize() la puso en 1. Medido: la lista del programa es (2 1)." },
        { valor: "La declaración de la hija gana porque",
          opciones: ["el interpretador quita del marco la ligadura repetida",
                     "la elaboración descarta el campo repetido del padre",
                     "su eslabón queda más cerca, y en la plana va de última"],
          correcta: 2,
          razon: "Son dos mecanismos para el mismo resultado. build-field-env pone la parte de la clase más derivada como eslabón más nuevo de la cadena, y en la plana rib-find-position usa list-find-last-position, que devuelve la última aparición del nombre en una lista que va del padre a la hija." }
      ],
      cierre: "Repetir el nombre no quita la celda del padre: quedan las dos, y cada método alcanza la que su clase puede ver."
    }
  ];
})();

if (typeof module !== "undefined") { module.exports = BLOQUES; }

if (typeof document !== "undefined") {
  MotorDecisiones.montar({ bloques: BLOQUES, destino: "bloques", cierre: "carta-cierre" });
}
