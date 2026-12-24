/* Qué hace el intérprete al declarar una clase: une los campos y los métodos
   del padre con los propios, y renombra el campo que se repite. Las listas y
   los valores son los de Interpretes/Corte 2/6 ObjetosPlanos con las tres
   clases de la página. */
var BLOQUES = (function () {
  "use strict";

  function programa(texto) { return '<code class="programa">' + texto + "</code>"; }

  var CAMPOS =
    "(define append-field-names\n" +
    "  (lambda (super-fields new-fields)\n" +
    "    (cond\n" +
    "      ((null? super-fields) new-fields)\n" +
    "      ((memq (car super-fields) new-fields)\n" +
    "       (cons (fresh-identifier (car super-fields))\n" +
    "             (append-field-names (cdr super-fields) new-fields)))\n" +
    "      (else\n" +
    "       (cons (car super-fields)\n" +
    "             (append-field-names (cdr super-fields) new-fields))))))";

  var METODOS =
    "(define merge-method-envs\n" +
    "  (lambda (super-m-env new-m-env)\n" +
    "    (append new-m-env super-m-env)))";

  var BUSCAR =
    "(define find-method\n" +
    "  (lambda (class-name method-name)\n" +
    "    (let ((maybe-pair\n" +
    "            (assq method-name (class->method-env (lookup-class class-name)))))\n" +
    "      (if (pair? maybe-pair)\n" +
    "          (cadr maybe-pair)\n" +
    "          (eopl:error 'find-method\n" +
    "            \"La clase ~s no tiene el método ~s\" class-name method-name)))))";

  var DECLARAR =
    "(define initialize-class-env!\n" +
    "  (lambda (c-decls)\n" +
    "    (set! ultimo-numero 0)\n" +
    "    (set! the-class-env (list (list 'object (a-class #f '() '()))))\n" +
    "    (for-each initialize-class-decl! c-decls)))";

  return [
    {
      id: "unir-campos",
      titulo: "1. La lista de campos",
      definicion: CAMPOS,
      explicacion:
        "Al declarar una clase, <code>append-field-names</code> recibe los " +
        "campos del padre, ya completos, y los que la clase declara. Lo que " +
        "entrega es el <code>field-names</code> de la clase. Responda sobre " +
        "las tres clases de la página.",
      items: [
        { valor: "El <code>field-names</code> de <code>planta</code> es",
          opciones: ["<code>(luz agua)</code>",
                     "<code>(agua luz)</code>",
                     "<code>(object agua luz)</code>"],
          correcta: 1,
          razon: "El padre es object, que no tiene campos: super-fields es la lista vacía y sale new-fields tal como se declaró." },
        { valor: "El <code>field-names</code> de <code>cactus</code> es",
          opciones: ["<code>(agua luz espinas)</code>, con un solo <code>agua</code>",
                     "<code>(espinas agua agua%1 luz)</code>",
                     "<code>(agua%1 luz espinas agua)</code>"],
          correcta: 2,
          razon: "Se recorren los campos del padre. agua está entre los nuevos, así que en su lugar queda agua%1; luz no está y pasa igual. Al final van los propios, en el orden en que cactus los declara." },
        { valor: "El nombre nuevo lleva <code>%</code> para que",
          opciones: ["ningún programa pueda escribirlo",
                     "el almacén sepa cuál celda está tapada",
                     "el método del padre lo distinga del suyo"],
          correcta: 0,
          razon: "En este lenguaje % abre un comentario, de modo que un identificador del programa no puede llevarlo y agua%1 no choca con ningún otro campo. Los métodos de planta no se enteran: guardan (agua luz), los nombres de su propia clase." },
        { valor: "El <code>field-names</code> de <code>mini</code> es",
          opciones: ["<code>(agua%1 luz espinas maceta agua)</code>",
                     "<code>(agua%1 luz espinas agua%2 maceta agua)</code>",
                     "<code>(agua%1 luz espinas agua%1 maceta agua)</code>"],
          correcta: 1,
          razon: "Los campos del padre son (agua%1 luz espinas agua). agua%1 no está entre los nuevos y se queda; el agua de cactus sí, y recibe el número siguiente. Cada campo tapado conserva su posición y ninguno se pierde." },
        { valor: "Las celdas que reserva un <code>new mini(5, 8, 3, 2)</code> para sus campos son",
          opciones: ["<code>4</code>, una por nombre distinto en el programa",
                     "<code>2</code>, las que declara <code>mini</code>",
                     "<code>6</code>"],
          correcta: 2,
          razon: "new-object reserva una celda por nombre de la lista, y la de mini tiene seis. Tres de ellas son de campos que en el programa se llaman agua, uno por clase." }
      ],
      cierre: "La lista de campos lleva primero los heredados y después los propios. Un campo heredado que se vuelve a declarar conserva su posición con otro nombre."
    },
    {
      id: "unir-metodos",
      titulo: "2. El ambiente de métodos",
      definicion: METODOS,
      explicacion:
        "<code>merge-method-envs</code> recibe el ambiente de métodos del " +
        "padre, que ya trae lo que el padre heredó, y el de los métodos que " +
        "la clase declara. Cada método guarda además el padre de la clase que " +
        "lo declara y los campos que esa clase ve.",
      items: [
        { valor: "El ambiente de métodos de <code>cactus</code> tiene, en orden,",
          opciones: ["<code>initialize</code>, <code>estado</code>, <code>heredado</code>, <code>initialize</code>, <code>regar</code>, <code>estado</code>",
                     "<code>initialize</code>, <code>regar</code>, <code>estado</code>, <code>initialize</code>, <code>estado</code>, <code>heredado</code>",
                     "<code>initialize</code>, <code>estado</code>, <code>heredado</code>, <code>regar</code>"],
          correcta: 0,
          razon: "El append pone primero los tres que cactus declara y después los tres de planta. No se quita ninguno: los dos initialize y los dos estado quedan en la lista." },
        { valor: "<code>mini</code> declara un solo método. Su ambiente de métodos tiene",
          opciones: ["una entrada, la de <code>initialize</code>",
                     "siete entradas",
                     "cuatro entradas, una por nombre distinto"],
          correcta: 1,
          razon: "La suya más las seis de cactus, que ya incluían las tres de planta. La unión se hace una vez por clase, al declararla, y no por objeto ni por envío." },
        { valor: "El método <code>regar</code> que está en el ambiente de <code>mini</code> guarda como campos",
          opciones: ["<code>(agua%1 luz espinas agua%2 maceta agua)</code>",
                     "<code>(agua%1 luz)</code>",
                     "<code>(agua luz)</code>"],
          correcta: 2,
          razon: "El método se armó al declarar planta, con los campos que planta ve, y las hijas lo reciben sin tocarlo. Su agua se empareja con la primera referencia del objeto, la que para mini se llama agua%1." },
        { valor: "El método <code>heredado</code> guarda como <code>super-name</code>",
          opciones: ["<code>planta</code>",
                     "<code>cactus</code>, la clase que lo declara",
                     "<code>object</code>, el tope de la cadena"],
          correcta: 0,
          razon: "Es el padre de la clase que declara el método. En el ambiente de mini sigue diciendo planta, así que super estado() se resuelve igual para un objeto de mini que para uno de cactus." }
      ],
      cierre: "Cada clase tiene en un solo ambiente todos los métodos que entiende, los propios primero."
    },
    {
      id: "buscar-metodo",
      titulo: "3. Buscar un método",
      definicion: BUSCAR,
      explicacion:
        "<code>assq</code> entrega la primera pareja cuyo nombre coincide. " +
        "En todos los ítems <code>m</code> es " +
        programa("new mini(5, 8, 3, 2)") + ".",
      items: [
        { valor: "Para resolver " + programa("send m regar(4)") + ", <code>find-method</code> consulta",
          opciones: ["tres clases, de <code>mini</code> hasta <code>planta</code>",
                     "una clase, <code>mini</code>",
                     "una clase, <code>planta</code>, que es la que declara <code>regar</code>"],
          correcta: 1,
          razon: "Hay un solo lookup-class, con el nombre de la clase del objeto. El ambiente de métodos de mini ya tiene a regar, porque se copió al declarar cactus y otra vez al declarar mini." },
        { valor: programa("send m regar(4)") + " entrega",
          opciones: ["<code>9</code>",
                     "<code>4</code>, porque el <code>agua</code> de <code>mini</code> está en 0",
                     "<code>5</code>, porque el <code>agua</code> de <code>cactus</code> está en 1"],
          correcta: 0,
          razon: "regar es de planta y su agua es la celda 0, que el initialize de planta dejó en 5. Las celdas de los otros dos campos agua siguen en 1 y en 0." },
        { valor: programa("send m estado()") + " entrega",
          opciones: ["<code>(5 8)</code>",
                     "<code>(0 3)</code>",
                     "<code>(1 3)</code>"],
          correcta: 2,
          razon: "En el ambiente de mini el primer estado es el de cactus, que entrega agua y espinas. Su agua es el que declara cactus, en 1. El de mini, en 0, no lo ve ningún método que no sea de mini." },
        { valor: programa("send m heredado()") + " entrega",
          opciones: ["<code>(5 8)</code>",
                     "<code>(1 3)</code>",
                     "<code>(1 8)</code>"],
          correcta: 0,
          razon: "super estado() busca en planta, donde estado entrega agua y luz. Es el cuerpo de planta con los campos de planta: 5 y 8." },
        { valor: programa("send m podar()") + " aborta y el mensaje nombra a",
          opciones: ["<code>object</code>, donde termina la cadena",
                     "<code>mini</code>",
                     "<code>planta</code>, la última clase declarada que se revisa"],
          correcta: 1,
          razon: "El mensaje es La clase mini no tiene el método podar. Solo se miró el ambiente de esa clase, y si ahí no está, ningún ancestro lo tenía." }
      ],
      cierre: "Un envío consulta el ambiente de métodos de una sola clase, y la redefinición gana porque aparece antes."
    },
    {
      id: "momento",
      titulo: "4. Cuándo se declara cada clase",
      definicion: DECLARAR,
      explicacion:
        "<code>eval-program</code> llama a <code>initialize-class-env!</code> " +
        "antes de evaluar la expresión principal. Las clases se declaran una " +
        "por una, en el orden del programa.",
      items: [
        { valor: "La entrada de <code>object</code> en el ambiente de clases tiene",
          opciones: ["a <code>object</code> como padre de sí misma",
                     "un <code>initialize</code> que no hace nada",
                     "<code>#f</code> como padre, sin campos ni métodos"],
          correcta: 2,
          razon: "Se pone a mano con (a-class #f '() '()) antes de declarar la primera clase. Una clase que la extiende une sus campos y sus métodos con dos listas vacías." },
        { valor: "Con <code>class cactus extends planta</code> escrita antes que <code>class planta</code>, el programa",
          opciones: ["aborta: no existe la clase <code>planta</code>",
                     "corre, porque las dos están antes de la expresión principal",
                     "corre mientras nadie construya un <code>cactus</code>"],
          correcta: 0,
          razon: "Declarar cactus pide los campos y los métodos de planta con lookup-class, y planta todavía no está. El mensaje es No existe la clase planta, y sale aunque la expresión principal sea un 7." },
        { valor: "Con una clase que declara " + programa("method abrir () llave") + " y no tiene ese campo, y un " + programa("7") + " como expresión principal, el programa",
          opciones: ["aborta al declarar la clase: <code>llave</code> no está en <code>field-names</code>",
                     "entrega <code>7</code>",
                     "aborta antes, porque el analizador revisa los nombres"],
          correcta: 1,
          razon: "La declaración guarda el cuerpo sin evaluarlo ni revisar sus nombres. El error, No se encuentra la variable llave, aparece cuando alguien envía abrir." },
        { valor: programa("mostrar") + " entrega el ambiente de clases. Con las tres clases de la página, los nombres salen en el orden",
          opciones: ["<code>object</code>, <code>planta</code>, <code>cactus</code>, <code>mini</code>",
                     "<code>planta</code>, <code>cactus</code>, <code>mini</code>, sin <code>object</code>",
                     "<code>mini</code>, <code>cactus</code>, <code>planta</code>, <code>object</code>"],
          correcta: 2,
          razon: "add-to-class-env! agrega con cons, así que la última clase declarada queda de primera. object entró antes que todas y queda al final." }
      ],
      cierre: "Declarar una clase une lo del padre con lo propio, y por eso el padre va antes. Los cuerpos de los métodos se guardan sin evaluar."
    }
  ];
})();

if (typeof module !== "undefined") { module.exports = BLOQUES; }

if (typeof document !== "undefined") {
  MotorDecisiones.montar({ bloques: BLOQUES, destino: "bloques", cierre: "carta-cierre" });
}
