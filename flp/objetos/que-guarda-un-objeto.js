/* Qué guarda un objeto: el nombre de su clase y una referencia por campo. Las
   celdas, los nombres y los valores son los de Interpretes/Corte 2/
   6 ObjetosPlanos con las clases de la página. */
var BLOQUES = (function () {
  "use strict";

  function programa(texto) { return '<code class="programa">' + texto + "</code>"; }

  var OBJETO =
    "(define-datatype object object?\n" +
    "  (an-object\n" +
    "    (class-name symbol?)\n" +
    "    (fields (list-of reference?))))\n\n" +
    "(define new-object\n" +
    "  (lambda (class-name)\n" +
    "    (an-object\n" +
    "      class-name\n" +
    "      (map (lambda (field-name)\n" +
    "             (newref (list 'campo-sin-inicializar field-name)))\n" +
    "           (class->field-names (lookup-class class-name))))))";

  var METODO =
    "(define-datatype method method?\n" +
    "  (a-method\n" +
    "    (vars (list-of symbol?))\n" +
    "    (body expression?)\n" +
    "    (super-name symbol?)\n" +
    "    (field-names (list-of symbol?))))";

  var REPETIDO =
    "class sala extends object\n" +
    "  field cupo\n" +
    "  field piso\n" +
    "  method initialize (c, p) begin set cupo = c; set piso = p end\n" +
    "  method cupo-sala () cupo\n" +
    "class taller extends sala\n" +
    "  field cupo\n" +
    "  method initialize (c, p, k) begin super initialize(c, p); set cupo = k end\n" +
    "  method cupo-taller () cupo\n" +
    "  method donde () piso\n" +
    "let t = new taller(40, 3, 15)\n" +
    "in list(send t cupo-taller(), send t cupo-sala(), send t donde())";

  return [
    {
      id: "objeto-y-celdas",
      titulo: "1. El objeto y sus celdas",
      definicion: OBJETO,
      explicacion:
        "<code>new-object</code> reserva las celdas y arma el objeto; " +
        "<code>initialize</code> corre después y las llena. Responda sobre " +
        programa("new programada(50, 2, 90)") + ".",
      items: [
        { valor: "El objeto guarda",
          opciones: ["los cuatro valores, cada uno con el nombre de su campo",
                     "el nombre de su clase y una lista con cuatro referencias",
                     "tres listas de referencias, una por cada clase de la cadena"],
          correcta: 1,
          razon: "an-object tiene dos partes: class-name, que aquí es programada, y fields, una sola lista con las referencias de los campos heredados y del propio. Los valores están en el almacén y los nombres, en la clase." },
        { valor: "Las celdas que reserva <code>new-object</code> para ese objeto son",
          opciones: ["1, la del campo que declara <code>programada</code>",
                     "3, una por cada clase de la cadena",
                     "4, una por cada campo de la cadena"],
          correcta: 2,
          razon: "El map recorre class->field-names de programada, que ya trae los heredados: saldo, tasa, meses y meta. Son las celdas 0 a 3 del almacén." },
        { valor: "El orden de los campos en esa lista es",
          opciones: ["<code>saldo</code>, <code>tasa</code>, <code>meses</code>, <code>meta</code>",
                     "<code>meta</code>, <code>tasa</code>, <code>meses</code>, <code>saldo</code>",
                     "<code>meta</code>, <code>saldo</code>, <code>tasa</code>, <code>meses</code>"],
          correcta: 0,
          razon: "Primero van los heredados y después los propios, y cada clase de la cadena sigue la misma regla: el campo de cuenta, los dos de ahorro y el de programada. Dentro de una clase se respeta el orden en que se declararon." },
        { valor: "Antes de que corra <code>initialize</code>, la celda de <code>meta</code> tiene",
          opciones: ["<code>0</code>, el valor inicial de un campo",
                     "<code>(campo-sin-inicializar meta)</code>",
                     "<code>90</code>, el argumento que llegó en <code>new</code>"],
          correcta: 1,
          razon: "newref pone en cada celda una lista con la marca y el nombre del campo. El 90 llega cuando initialize evalúa set meta = g, y los otros tres valores los escriben los initialize de arriba en la cadena." },
        { valor: "Un segundo " + programa("new programada(70, 3, 80)") + " en el mismo programa",
          opciones: ["escribe las mismas celdas, porque la clase es la misma",
                     "reserva una celda, la del campo propio, y comparte las heredadas",
                     "reserva otras cuatro celdas, y los dos objetos no comparten ninguna"],
          correcta: 2,
          razon: "Cada llamada a new-object hace su propio newref por campo. Los dos objetos comparten los métodos, que están en la clase, y cada uno tiene su estado: send p falta() entrega 40 y send q falta() entrega 10." }
      ],
      cierre: "Un objeto es el nombre de su clase y una referencia por campo, los heredados primero."
    },
    {
      id: "campos-que-ve",
      titulo: "2. Los campos que ve cada método",
      definicion: METODO,
      explicacion:
        "Cada método guarda en <code>field-names</code> los campos que ve la " +
        "clase que lo declara. Al aplicarlo, esos nombres se emparejan por " +
        "posición con las referencias del objeto. Aquí " +
        "<code>p</code> es " + programa("new programada(50, 2, 90)") + ".",
      items: [
        { valor: programa("send p leer-saldo()") + " entrega",
          opciones: ["<code>50</code>",
                     "<code>90</code>",
                     "un error, porque <code>programada</code> no declara <code>saldo</code>"],
          correcta: 0,
          razon: "saldo es el primer campo de la lista y la celda 0 guarda 50. El campo lo declaró cuenta y el método también, y un objeto de programada tiene los dos por herencia." },
        { valor: "El método <code>leer-saldo</code> guarda en <code>field-names</code>",
          opciones: ["<code>(saldo tasa meses meta)</code>",
                     "<code>(saldo)</code>",
                     "<code>()</code>, porque los nombres los tiene el objeto"],
          correcta: 1,
          razon: "Son los campos de cuenta, la clase que lo declara. El objeto trae cuatro referencias y el método solo tiene un nombre, que se empareja con la primera; las otras tres quedan sin nombre y el cuerpo no las alcanza." },
        { valor: programa("send p interes()") + " entrega",
          opciones: ["<code>100</code>, con <code>saldo</code> y <code>tasa</code>",
                     "<code>9000</code>, con <code>meta</code> en el lugar de <code>meses</code>",
                     "<code>1200</code>"],
          correcta: 2,
          razon: "interes lo declara ahorro, que ve (saldo tasa meses): las celdas 0, 1 y 2, con 50, 2 y 12. El 12 lo puso el initialize de programada al llamar a super initialize(s, t, 12)." },
        { valor: programa("send p falta()") + " entrega",
          opciones: ["<code>40</code>",
                     "<code>90</code>, porque el <code>saldo</code> del padre no se ve",
                     "un error, porque resta campos de dos clases distintas"],
          correcta: 0,
          razon: "programada ve los cuatro campos, los heredados y el suyo. meta está en la celda 3 con 90 y saldo en la 0 con 50." },
        { valor: programa("send p mirar-meta()") + ", con el método declarado en <code>ahorro</code>,",
          opciones: ["entrega <code>90</code>, porque <code>p</code> tiene el campo",
                     "aborta: no se encuentra la variable <code>meta</code>",
                     "entrega <code>(campo-sin-inicializar meta)</code>"],
          correcta: 1,
          razon: "El método guarda (saldo tasa meses), los campos que ve ahorro. La celda de meta está en el objeto, pero ningún nombre del ambiente la señala. El mensaje es No se encuentra la variable meta." },
        { valor: "Un método de <code>cuenta</code> sirve sin cambios para un objeto de <code>programada</code> porque",
          opciones: ["los campos heredados ocupan las mismas posiciones en los dos",
                     "<code>new</code> vuelve a escribir los métodos con la lista completa",
                     "el objeto guarda aparte las celdas que reservó cada clase"],
          correcta: 0,
          razon: "saldo es el primer campo en cuenta, en ahorro y en programada, porque cada hija pone lo suyo después de lo que hereda. Así el nombre que el método guardó cae sobre la celda correcta en cualquier objeto de la cadena." }
      ],
      cierre: "Un método nombra los campos de la clase que lo declara. Las referencias que sobran en el objeto son de clases que están más abajo, y el método no las ve."
    },
    {
      id: "campo-repetido",
      titulo: "3. Dos clases con un campo del mismo nombre",
      definicion: REPETIDO,
      explicacion:
        "Las dos clases de la cadena declaran un campo <code>cupo</code>. " +
        "Responda sobre el objeto <code>t</code> y sobre lo que entrega el " +
        "programa.",
      items: [
        { valor: "El objeto <code>t</code> tiene",
          opciones: ["dos celdas, porque <code>cupo</code> se repite",
                     "tres celdas",
                     "cuatro celdas, dos por cada clase"],
          correcta: 1,
          razon: "Hay una celda por campo declarado: cupo y piso en sala, y cupo en taller. Volver a declarar un nombre agrega una celda y no quita la del padre." },
        { valor: programa("send t cupo-taller()") + " entrega",
          opciones: ["<code>40</code>",
                     "<code>(40 15)</code>, los dos valores del campo",
                     "<code>15</code>"],
          correcta: 2,
          razon: "Un método de taller que nombra cupo alcanza el que declaró taller, la celda 2, donde set cupo = k escribió 15." },
        { valor: programa("send t cupo-sala()") + " entrega",
          opciones: ["<code>40</code>",
                     "<code>15</code>, porque el objeto es un taller",
                     "<code>(campo-sin-inicializar cupo)</code>"],
          correcta: 0,
          razon: "El método es de sala y su cupo es la celda 0, que super initialize(c, p) dejó en 40. La clase del objeto decide qué método corre; qué campo nombra el cuerpo lo decide la clase que declara ese método." },
        { valor: "En la lista de campos de <code>taller</code>, el <code>cupo</code> heredado aparece",
          opciones: ["con el mismo nombre, y se usa el último",
                     "borrado, y su posición la toma el nuevo",
                     "con otro nombre, <code>cupo%1</code>"],
          correcta: 2,
          razon: "La lista es (cupo%1 piso cupo). El heredado conserva su posición, que es la que esperan los métodos de sala, y cambia de nombre para que dentro de taller cupo sea uno solo." }
      ],
      cierre: "Repetir el nombre no quita la celda del padre: quedan las dos, y cada método alcanza la de la clase que lo declara."
    }
  ];
})();

if (typeof module !== "undefined") { module.exports = BLOQUES; }

if (typeof document !== "undefined") {
  MotorDecisiones.montar({ bloques: BLOQUES, destino: "bloques", cierre: "carta-cierre" });
}
