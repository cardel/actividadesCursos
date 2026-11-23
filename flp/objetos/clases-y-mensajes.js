/* Clases y mensajes: la gramática nueva, qué entregan new y send, y el valor
   de cinco programas cortos. Todo lo que aquí se afirma se corrió en los dos
   interpretadores de la sesión, interpretadores/Interpretes/Corte 2/
   5 ObjetosSimples y 6 ObjetosPlanos, que comparten gramática y entregan el
   mismo valor en los dieciséis programas de esta página. */
var BLOQUES = (function () {
  "use strict";

  function programa(texto) { return '<code class="programa">' + texto + "</code>"; }

  var GRAMATICA =
    "programa    ::= {class-decl}* expresión\n" +
    "class-decl  ::= class &lt;id&gt; extends &lt;id&gt; {field &lt;id&gt;}* {method-decl}*\n" +
    "method-decl ::= method &lt;id&gt; ( {&lt;id&gt;}*(,) ) expresión\n\n" +
    "expresión   ::= new &lt;id&gt; ( {expresión}*(,) )\n" +
    "            ::= send expresión &lt;id&gt; ( {expresión}*(,) )\n" +
    "            ::= super &lt;id&gt; ( {expresión}*(,) )\n" +
    "            ::= set &lt;id&gt; = expresión\n" +
    "            ::= begin expresión {; expresión}* end";

  var BOLSA =
    "class bolsa extends object\n" +
    "  field total\n" +
    "  method initialize () set total = 0\n" +
    "  method meter (v) begin set total = +(total, v); total end\n" +
    "  method vaciar () set total = 0\n" +
    "  method leer () total";

  var CONTADOR =
    "class contador extends object\n" +
    "  field n\n" +
    "  method initialize () set n = 0\n" +
    "  method subir () set n = add1(n)\n" +
    "  method subir-dos () begin set n = add1(n); set n = add1(n) end\n" +
    "  method vacio? () zero?(n)\n" +
    "  method doble () *(2, send self leer())\n" +
    "  method leer () n";

  return [
    {
      id: "formas-nuevas",
      titulo: "1. Qué declara cada forma",
      definicion: GRAMATICA,
      explicacion:
        "Las dos producciones de arriba se leen antes de evaluar nada: " +
        "<code>eval-program</code> recibe la lista de declaraciones y una " +
        "expresión. Responda sobre lo que declara cada pieza.",
      items: [
        { valor: programa("class bolsa extends object field total method initialize () set total = 0") + " declara",
          opciones: ["una clase, y ningún objeto todavía",
                     "un objeto <code>bolsa</code> con su campo en cero",
                     "un procedimiento que entrega bolsas al aplicarlo"],
          correcta: 0,
          razon: "Una declaración de clase solo entra al ambiente global de clases, que eval-program arma antes de evaluar la expresión principal. El primer objeto aparece cuando el programa evalúa new bolsa(), y es ahí donde se reservan las celdas de los campos." },
        { valor: "Las declaraciones de clase de un programa van",
          opciones: ["en cualquier punto, con tal de que ninguna se use antes",
                     "dentro de un <code>let</code>, como una ligadura más",
                     "todas antes de la expresión principal"],
          correcta: 2,
          razon: "La producción del programa es una secuencia de declaraciones de clase seguida de una sola expresión. Una clase escrita después de la expresión principal no llega a evaluarse: el analizador avisa de símbolos sobrantes en class." },
        { valor: programa("field total") + " reserva",
          opciones: ["una celda con una marca de campo sin inicializar",
                     "una celda en cero, el arranque de un entero",
                     "un nombre que se busca en el ambiente del envío"],
          correcta: 0,
          razon: "La celda nace con la marca campo-sin-inicializar. Un método que la lea antes de que alguien la escriba entrega esa marca en vez de abortar: con un initialize que no toca el campo, send c leer() imprime campo-sin-inicializar." },
        { valor: "El cuerpo de un método es",
          opciones: ["varias expresiones, que se evalúan en orden",
                     "una sola expresión, y <code>begin</code> encadena varias",
                     "una sola expresión, y para encadenar va un <code>let</code>"],
          correcta: 1,
          razon: "La producción del método lleva el nombre, la lista de parámetros y una expresión. begin evalúa sus expresiones en orden y entrega la última, que es como un método hace dos cosas seguidas." },
        { valor: programa("extends object") + " significa que",
          opciones: ["la clase hereda los métodos básicos del lenguaje",
                     "la cadena de herencia termina en esa clase",
                     "ninguna otra clase puede declararse como hija suya"],
          correcta: 1,
          razon: "object no es una clase declarada: no tiene campos ni métodos, y la búsqueda de un método se detiene al llegar a ella. Un mensaje que ninguna clase de la cadena declara aborta con No method for name." },
        { valor: "Frente a los demás métodos, " + programa("initialize") + " solo se distingue en que",
          opciones: ["el lenguaje lo declara solo cuando la clase no lo trae",
                     "no admite <code>send</code>: solo <code>new</code> lo llama",
                     "<code>new</code> lo busca por su nombre al crear el objeto"],
          correcta: 2,
          razon: "Se declara, se hereda y se busca como cualquier otro. Una clase sin initialize en toda su cadena hace fallar a new con No method for name initialize, y una clase que no lo declara usa el de su padre: con initialize solo en base, new der(5) entrega 5." }
      ],
      cierre: "Una clase declara campos y métodos. El objeto y sus celdas aparecen en new, y el cuerpo de un método es una sola expresión."
    },
    {
      id: "new-y-send",
      titulo: "2. Qué entrega new y qué entrega send",
      definicion: BOLSA,
      explicacion:
        "Con esas declaraciones delante, cada expresión principal se evalúa " +
        "sobre <code>let b = new bolsa() in …</code>. Escoja qué entrega.",
      items: [
        { valor: programa("new bolsa()") + " entrega",
          opciones: ["lo que devuelve <code>initialize</code>",
                     "el objeto recién creado",
                     "el nombre de la clase, que <code>send</code> resuelve"],
          correcta: 1,
          razon: "new reserva las celdas de los campos, dispara initialize por su efecto y entrega el objeto. Con un initialize cuyo cuerpo es 7 y un leer que entrega 99, el envío sobre el objeto nuevo da 99: el 7 se descarta." },
        { valor: programa("send b vaciar()") + " entrega",
          opciones: ["0, el valor que quedó en el campo",
                     "el objeto, para encadenar otro envío",
                     "1, con que <code>set</code> reporta la escritura"],
          correcta: 2,
          razon: "El cuerpo es un set, y setref! devuelve 1 en este interpretador. El valor de un envío es el valor del cuerpo del método, no el del campo que escribió." },
        { valor: programa("send b meter(4)") + " entrega",
          opciones: ["4, la última expresión del <code>begin</code>",
                     "1, porque el cuerpo arranca con un <code>set</code>",
                     "0, el valor que el campo tenía antes"],
          correcta: 0,
          razon: "El begin evalúa el set y después total, y entrega el valor de su última expresión. Medido: 4. Con dos envíos seguidos, meter(4) y meter(10), el segundo entrega 14." },
        { valor: programa("send b total()") + " entrega",
          opciones: ["el valor del campo, que es la forma corta de leerlo",
                     "la celda del campo, que hay que leer con otro envío",
                     "nada: aborta con <code>No method for name total</code>"],
          correcta: 2,
          razon: "Un campo no es un mensaje. Los nombres de los campos solo viven en el ambiente que arma apply-method, de modo que fuera del cuerpo de un método no hay forma de nombrarlos: total suelto en la expresión principal aborta con No binding for total." },
        { valor: programa("send new bolsa() leer()"),
          opciones: ["no parsea: el receptor tiene que ser un identificador",
                     "entrega 0: el receptor es una expresión cualquiera",
                     "crea dos objetos, uno por <code>new</code> y otro por el envío"],
          correcta: 1,
          razon: "En la gramática el receptor de send es una expresión, así que un new puede ir ahí mismo. Medido: entrega 0, el total que dejó initialize." },
        { valor: programa("send b meter()") + ", sin argumentos,",
          opciones: ["aborta al buscar el parámetro que nadie ligó",
                     "evalúa el cuerpo con <code>v</code> sin inicializar",
                     "no parsea: el analizador cuenta los argumentos"],
          correcta: 0,
          razon: "La gramática admite cualquier cantidad de argumentos y nadie los compara con la declaración. El marco del método queda con el nombre v y sin celda para él, de modo que la búsqueda muere con list-ref: index too large for list." }
      ],
      cierre: "new entrega el objeto y send entrega el valor del cuerpo del método, que con un set es 1 y con un begin es su última expresión."
    },
    {
      id: "predecir",
      titulo: "3. Predecir el valor",
      definicion: CONTADOR,
      explicacion:
        "Cada programa declara esa clase y evalúa la expresión que se " +
        "muestra. Escoja el valor que entrega.",
      items: [
        { valor: programa("let c = new contador() in begin send c subir(); send c leer() end"),
          opciones: ["0", "1", "2"],
          correcta: 1,
          razon: "initialize deja el campo en 0, subir lo lleva a 1 y leer lo entrega. El begin de la expresión principal entrega el valor del último envío." },
        { valor: programa("let c = new contador() in send c subir-dos()"),
          opciones: ["2, el campo después de las dos subidas",
                     "1, el valor del último <code>set</code>",
                     "0, porque el <code>begin</code> no entrega nada"],
          correcta: 1,
          razon: "El cuerpo es un begin cuya última expresión es un set, y un set entrega 1. El campo sí queda en 2, y verlo pide otro envío. Medido: 1." },
        { valor: programa("let c = new contador() in begin send c subir-dos(); send c leer() end"),
          opciones: ["2", "1", "3"],
          correcta: 0,
          razon: "Los dos add1 del begin escriben la misma celda, una después de la otra, así que el campo queda en 2. El 1 sale de contar un solo add1 y el 3 de contar también el 0 que puso initialize." },
        { valor: programa("let c = new contador() in begin send c subir(); send c vacio?() end"),
          opciones: ["0", "1", "sin valor: <code>vacio?</code> no es un nombre válido"],
          correcta: 0,
          razon: "En este lenguaje 1 es verdadero y 0 es falso, y zero? entrega uno de los dos. Con el campo en 1, zero?(n) da 0. El signo de pregunta es parte del identificador y el analizador léxico lo admite." },
        { valor: programa("let c = new contador() in begin send c subir-dos(); send c doble() end"),
          opciones: ["2, porque el campo no cambió",
                     "8, el doble de las dos subidas sumadas",
                     "4"],
          correcta: 2,
          razon: "doble evalúa send self leer() dentro de su propio cuerpo: self está ligado al mismo objeto que recibió el mensaje, así que lee el campo en 2 y el producto da 4. Medido: 4." }
      ],
      cierre: "Un envío entrega el valor del cuerpo, y self deja que un método se mande un mensaje a sí mismo."
    }
  ];
})();

if (typeof module !== "undefined") { module.exports = BLOQUES; }

if (typeof document !== "undefined") {
  MotorDecisiones.montar({ bloques: BLOQUES, destino: "bloques", cierre: "carta-cierre" });
}
