/* El ambiente que arma apply-method y por qué un set a un campo cambia el
   objeto. Los valores, los mensajes de error y el contenido de cada celda son
   los de Interpretes/Corte 2/6 ObjetosPlanos. */
var BLOQUES = (function () {
  "use strict";

  function programa(texto) { return '<code class="programa">' + texto + "</code>"; }

  var MARCO =
    "(define apply-method\n" +
    "  (lambda (m self args)\n" +
    "    (cases method m\n" +
    "      (a-method (vars body super-name field-names)\n" +
    "        (begin\n" +
    "          (check-args 'apply-method vars args)\n" +
    "          (eval-expression body\n" +
    "            (extend-env vars args\n" +
    "              (extend-env-with-self-and-super self super-name\n" +
    "                (extend-env-refs field-names (object->fields self)\n" +
    "                  (empty-env))))))))))\n\n" +
    "(define extend-env-with-self-and-super\n" +
    "  (lambda (self super-name env)\n" +
    "    (extend-env '(self %super) (list self super-name) env)))";

  var TERMO =
    "class termo extends object\n" +
    "  field grados\n" +
    "  method initialize (g) set grados = g\n" +
    "  method subir (d) begin set grados = +(grados, d); grados end\n" +
    "  method olvidar (d) begin set d = 0; set grados = d end\n" +
    "  method poner (grados) set grados = +(grados, 1)\n" +
    "  method leer () grados\n" +
    "  method igualar (otro) set grados = send otro leer()";

  var TRAZA =
    "let a = new termo(10)\n" +
    "in let b = new termo(4)\n" +
    "   in begin send a subir(5); send b igualar(a); send b leer() end";

  return [
    {
      id: "eslabones-del-envio",
      titulo: "1. Qué eslabones arma un envío",
      definicion: MARCO,
      explicacion:
        "Las dos funciones de arriba arman todo el ambiente de un método. " +
        "Responda sobre el envío " + programa("send a subir(5)") +
        " del diagrama.",
      items: [
        { valor: "El eslabón más cercano al cuerpo liga",
          opciones: ["<code>self</code>, <code>%super</code> y los parámetros",
                     "los parámetros, y nada más",
                     "los parámetros y los campos del objeto"],
          correcta: 1,
          razon: "La llamada de más afuera es (extend-env vars args …), y vars son los parámetros del método, aquí d. self y %super van en el eslabón siguiente y los campos, en el tercero." },
        { valor: "La cadena termina en",
          opciones: ["el ambiente donde se evaluó el envío",
                     "el ambiente donde se declaró la clase",
                     "el ambiente vacío"],
          correcta: 2,
          razon: "La llamada de más adentro extiende (empty-env), así que el cuerpo no ve nada de donde salió el envío. Un método que nombre la x de un let del programa aborta con No se encuentra la variable x." },
        { valor: "Las celdas nuevas que crea el envío son",
          opciones: ["1, la del parámetro", "3", "4, contando la del campo"],
          correcta: 1,
          razon: "extend-env reserva una celda por nombre: self, %super y d. La del campo ya existía desde new, y el eslabón de los campos no reserva ninguna. El almacén pasa de cinco celdas a ocho." },
        { valor: "El eslabón de los campos se arma con",
          opciones: ["<code>extend-env-refs</code>, con las celdas que ya tiene el objeto",
                     "<code>extend-env</code>, con los valores leídos del objeto",
                     "<code>extend-env-refs</code>, con celdas nuevas que copian el objeto"],
          correcta: 0,
          razon: "Son dos funciones distintas del TAD ambiente: extend-env reserva una celda por valor con newref, y extend-env-refs liga los nombres a celdas que ya existen. Los campos usan la segunda, así que el eslabón nombra las celdas del objeto en vez de copiarlas." },
        { valor: "En el envío " + programa("send a leer()") + ", que no tiene parámetros, la cadena tiene",
          opciones: ["dos eslabones, <code>self</code> con <code>%super</code> y los campos",
                     "un eslabón, el de los campos, porque no hay nada que ligar",
                     "tres eslabones, el primero sin ligaduras"],
          correcta: 2,
          razon: "extend-env se llama igual con dos listas vacías, y crea un eslabón que no liga nada. El envío reserva entonces dos celdas, las de self y %super." },
        { valor: programa("self") + " está en el ambiente para",
          opciones: ["que el método se mande un mensaje a sí mismo",
                     "que el método alcance los campos del objeto",
                     "que <code>super</code> sepa en qué clase seguir"],
          correcta: 0,
          razon: "Los campos llegan por su propio eslabón, y la clase donde sigue super es %super. self está para que el cuerpo pueda escribir send self otro-metodo, y para que super conserve el receptor." }
      ],
      cierre: "Un envío arma su ambiente desde el vacío: los campos del objeto por referencia, encima self con %super y encima los parámetros, estos dos en celdas nuevas."
    },
    {
      id: "set-y-objeto",
      titulo: "2. Por qué un set a un campo cambia el objeto",
      definicion: TERMO,
      explicacion:
        "Los cinco programas declaran esa clase. El campo de un termómetro " +
        "vive en una celda que nació con <code>new</code>, y los parámetros, " +
        "en celdas que nacen con cada envío.",
      items: [
        { valor: programa("let a = new termo(10) in send a subir(5)"),
          opciones: ["15", "5", "10"],
          correcta: 0,
          razon: "El begin suma sobre el campo y después lo entrega. La celda que escribe el set es la que creó new: el ambiente la nombra, no la copia, y el programa entrega 15." },
        { valor: programa("let x = 7 in let a = new termo(10) in begin send a olvidar(x); x end"),
          opciones: ["0, porque el método puso su parámetro en cero",
                     "7",
                     "la marca de campo sin inicializar"],
          correcta: 1,
          razon: "set d = 0 escribe la celda que extend-env reservó para el parámetro, que es nueva y solo se alcanza desde ese ambiente. La celda del let de afuera ni siquiera aparece en la cadena del método, así que x sigue en 7 cuando el envío termina." },
        { valor: programa("let x = 7 in let a = new termo(10) in begin send a olvidar(x); send a leer() end"),
          opciones: ["7, el valor que entró", "10, el del arranque", "0"],
          correcta: 2,
          razon: "El método escribe primero su parámetro y después el campo con ese valor. Al objeto llega el valor, y llega por el set sobre grados, que sí es una celda suya: el campo queda en 0." },
        { valor: programa("let a = new termo(10) in begin send a poner(99); send a leer() end"),
          opciones: ["10", "100, el parámetro más uno", "99, el valor que entró"],
          correcta: 0,
          razon: "El parámetro se llama igual que el campo y su eslabón está más cerca, de modo que las dos apariciones de grados en el cuerpo son el parámetro. El campo sigue en 10 y la celda del parámetro queda en 100." },
        { valor: programa("let a = new termo(10) in let b = a in begin send a subir(5); send b leer() end"),
          opciones: ["10, porque <code>b</code> es una copia del objeto",
                     "15",
                     "la marca de campo sin inicializar"],
          correcta: 1,
          razon: "El let reserva una celda nueva para b, y lo que pone en ella es el mismo objeto, con las mismas celdas de campos. Si b fuera un new termo(10) aparte, el programa entregaría 10." }
      ],
      cierre: "Un set escribe la celda que su nombre alcanza: la del objeto cuando es un campo, y una que nació con el envío cuando es un parámetro."
    },
    {
      id: "dos-envios",
      titulo: "3. Dos envíos sobre dos objetos",
      definicion: TRAZA,
      explicacion:
        "Cada objeto tiene su propia celda de campo: la de <code>a</code> es " +
        "la 0 y la de <code>b</code> es la 5. Siga la secuencia en ese orden.",
      items: [
        { valor: "Después de " + programa("send a subir(5)") + ", la celda de " + programa("a"),
          opciones: ["queda en 15",
                     "queda en 5, el argumento del envío",
                     "no cambia: el método trabajó sobre una copia"],
          correcta: 0,
          razon: "El ambiente de subir nombra la celda 0, que es la del objeto, y el set la escribe: pasa de 10 a 15." },
        { valor: programa("send b igualar(a)") + " entrega",
          opciones: ["15, el valor que copió", "1", "el objeto <code>b</code>, ya igualado"],
          correcta: 1,
          razon: "El cuerpo es un set, y un set entrega 1 en este interpretador. El 15 sí se escribió, pero en la celda del campo de b, y lo que vuelve del envío es 1." },
        { valor: "Dentro de ese envío, " + programa("send otro leer()") + " lee",
          opciones: ["la celda de <code>b</code>: en un método todo nombre es del receptor",
                     "la celda de <code>a</code>, que llegó como argumento",
                     "una celda nueva, con el valor copiado del argumento"],
          correcta: 1,
          razon: "otro está ligado al objeto a, y el envío arma otro ambiente cuyo eslabón de campos nombra las celdas de a. Los campos del receptor llegan por su propio eslabón y se llaman grados: el nombre otro no los alcanza." },
        { valor: "Al terminar la secuencia, " + programa("send a leer()") + " entrega",
          opciones: ["4, el valor con que nació <code>b</code>",
                     "19, la suma de los dos campos",
                     "15"],
          correcta: 2,
          razon: "igualar escribió la celda de b y no toca la de a. Las dos quedan en 15, y siguen siendo dos celdas distintas." }
      ],
      cierre: "Dos objetos de la misma clase no comparten celdas, y un método alcanza las del receptor por su eslabón de campos y las de un argumento solo por un envío."
    }
  ];
})();

if (typeof module !== "undefined") { module.exports = BLOQUES; }

if (typeof document !== "undefined") {
  MotorDecisiones.montar({ bloques: BLOQUES, destino: "bloques", cierre: "carta-cierre" });
}
