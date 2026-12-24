/* Despacho dinámico: cómo se resuelve un send y en qué se diferencia de super.
   Los valores y los mensajes de error son los de Interpretes/Corte 2/
   6 ObjetosPlanos. */
var BLOQUES = (function () {
  "use strict";

  var DESPACHO =
    "(method-app-exp (obj-exp method-name rands)\n" +
    "  (let* ((args (eval-rands rands env))\n" +
    "         (obj (eval-expression obj-exp env)))\n" +
    "    (apply-method\n" +
    "      (find-method (object->class-name obj) method-name)\n" +
    "      obj\n" +
    "      args)))\n\n" +
    "(super-call-exp (method-name rands)\n" +
    "  (let* ((args (eval-rands rands env))\n" +
    "         (obj (apply-env env 'self)))\n" +
    "    (apply-method\n" +
    "      (find-method (apply-env env '%super) method-name)\n" +
    "      obj\n" +
    "      args)))";

  var DOBLE =
    "class base extends object\n" +
    "  field n\n" +
    "  method initialize (k) set n = k\n" +
    "  method valor () n\n" +
    "  method doble () *(send self valor(), 2)\n" +
    "class ajustada extends base\n" +
    "  method initialize (k) super initialize(k)\n" +
    "  method valor () +(n, 100)";

  var CADENA =
    "class a extends object\n" +
    "  method initialize () 0\n" +
    "  method saludo () 10\n" +
    "class b extends a\n" +
    "  method initialize () 0\n" +
    "  method saludo () +(super saludo(), 1)\n" +
    "class c extends b\n" +
    "  method initialize () 0\n" +
    "  method saludo () +(super saludo(), 100)\n" +
    "class d extends c\n" +
    "  method initialize () 0";

  var SUMAR =
    "class base extends object\n" +
    "  field n\n" +
    "  method initialize (k) set n = k\n" +
    "  method valor () n\n" +
    "  method sumar-con (otro) +(send self valor(), send otro valor())\n" +
    "class ajustada extends base\n" +
    "  method initialize (k) super initialize(k)\n" +
    "  method valor () *(n, 10)";

  var TARIFA =
    "class tarifa extends object\n" +
    "  field monto\n" +
    "  method initialize (k) set monto = k\n" +
    "  method recargo () 5\n" +
    "  method total () +(monto, send self recargo())\n" +
    "class tarifa-nocturna extends tarifa\n" +
    "  method initialize (k) super initialize(k)\n" +
    "  % cada tarjeta dice qué métodos agrega aquí";

  function llamada(texto) { return '<code class="programa">' + texto + "</code>"; }

  return [
    {
      id: "send-a-self",
      titulo: "1. Un método del padre que le pide el dato a self",
      definicion: DOBLE,
      explicacion:
        "<code>doble</code> no calcula nada con el campo: le pide el valor a " +
        "<code>self</code>. La hija redefine <code>valor</code> y no toca " +
        "<code>doble</code>. Escoja el valor de cada llamada.",
      items: [
        { valor: llamada("send o valor()") + " con <code>o = new base(5)</code>",
          opciones: ["<code>5</code>", "<code>105</code>", "<code>10</code>"],
          correcta: 0,
          razon: "El objeto es de clase base, y su valor entrega el campo tal cual. La redefinición de la hija no participa." },
        { valor: llamada("send o valor()") + " con <code>o = new ajustada(5)</code>",
          opciones: ["<code>5</code>", "<code>100</code>", "<code>105</code>"],
          correcta: 2,
          razon: "La búsqueda se hace en ajustada, donde el primer valor es el suyo: suma 100 al campo, que super initialize(k) dejó en 5. Quien responde 100 supone que el campo entra en cero." },
        { valor: llamada("send o doble()") + " con <code>o = new base(5)</code>",
          opciones: ["<code>210</code>", "<code>10</code>", "<code>105</code>"],
          correcta: 1,
          razon: "doble pide send self valor() y self es de clase base, así que valor se busca en base y entrega 5. El cuerpo lo multiplica por dos." },
        { valor: llamada("send o doble()") + " con <code>o = new ajustada(5)</code>",
          opciones: ["<code>10</code>", "<code>110</code>", "<code>210</code>"],
          correcta: 2,
          razon: "doble lo declara base y es el único que hay, pero su send self valor() se busca en la clase del receptor, que es ajustada: 5 más 100, por dos. Quien responde 110 duplica primero y suma después, y ese orden no está en ningún cuerpo." },
        { valor: "Si <code>ajustada</code> agrega <code>method doble () +(super doble(), 1)</code>, " + llamada("send o doble()") + " con <code>o = new ajustada(5)</code>",
          opciones: ["<code>11</code>", "<code>211</code>", "<code>106</code>"],
          correcta: 1,
          razon: "super doble() corre el cuerpo de base, que sigue pidiendo valor a self, y self sigue siendo el objeto de clase ajustada: 210, y uno más. Quien responde 11 cree que super fija la resolución de todo lo que ocurra adentro." }
      ],
      cierre: "Un send a self dentro de un método heredado se busca en la clase del receptor, no en la del cuerpo que corre."
    },
    {
      id: "cadena-super",
      titulo: "2. La cadena de super",
      definicion: CADENA,
      explicacion:
        "Cada clase suma su parte sobre lo que entrega la de arriba, de modo " +
        "que el valor dice exactamente por cuáles cuerpos pasó la llamada. " +
        "Escoja el de cada receptor.",
      items: [
        { valor: llamada("send o saludo()") + " con <code>o = new a()</code>",
          opciones: ["<code>0</code>", "<code>10</code>", "<code>111</code>"],
          correcta: 1,
          razon: "El objeto es de clase a y ahí está saludo, sin ningún super que seguir. Los cuerpos de b y de c no corren: son de clases que están por debajo de a en la cadena." },
        { valor: llamada("send o saludo()") + " con <code>o = new b()</code>",
          opciones: ["<code>11</code>", "<code>10</code>", "<code>110</code>"],
          correcta: 0,
          razon: "Corre el cuerpo de b, cuyo super busca en a y entrega 10, y le suma uno. El cuerpo de c no entra porque c está por debajo del receptor." },
        { valor: llamada("send o saludo()") + " con <code>o = new c()</code>",
          opciones: ["<code>101</code>", "<code>110</code>", "<code>111</code>"],
          correcta: 2,
          razon: "Pasó por los tres cuerpos: 10 de a, uno de b y cien de c. Quien responde 110 se salta el de b, y el super escrito en c busca en b, que tiene su propio saludo." },
        { valor: llamada("send o saludo()") + " con <code>o = new d()</code>",
          opciones: ["<code>111</code>", "<code>10</code>", "<code>error</code>: no hay <code>saludo</code> en <code>d</code>"],
          correcta: 0,
          razon: "d no declara saludo, pero su ambiente de métodos trae los heredados, con el de c antes que los otros dos. De ahí en adelante el camino es el mismo del receptor de clase c." },
        { valor: "Si de <code>b</code> se borra <code>saludo</code>, " + llamada("send o saludo()") + " con <code>o = new c()</code>",
          opciones: ["<code>111</code>", "<code>110</code>", "<code>100</code>"],
          correcta: 1,
          razon: "El super escrito en c busca en b, que ahora tiene el saludo heredado de a y entrega 10. La misma línea de c corre otro cuerpo porque cambió la cadena, y el texto de c sigue igual." }
      ],
      cierre: "El valor acumulado es el registro del camino: cada cuerpo que corrió dejó su sumando."
    },
    {
      id: "send-al-parametro",
      titulo: "3. Un send al objeto que llega como parámetro",
      definicion: SUMAR,
      explicacion:
        "Un solo cuerpo de <code>sumar-con</code>, con dos <code>send</code> " +
        "adentro: uno al receptor y otro al objeto que llega como parámetro. " +
        "Con <code>x = new base(3)</code> y <code>y = new ajustada(4)</code>, " +
        "escoja el valor de cada llamada.",
      items: [
        { valor: llamada("send y valor()"),
          opciones: ["<code>4</code>", "<code>14</code>", "<code>40</code>"],
          correcta: 2,
          razon: "El initialize de ajustada delega en el del padre y deja el campo en 4; su valor lo multiplica por diez. Con x, de clase base, el mismo mensaje entrega 3." },
        { valor: llamada("send x sumar-con(y)"),
          opciones: ["<code>43</code>", "<code>7</code>", "<code>70</code>"],
          correcta: 0,
          razon: "self es x, de clase base, y su valor entrega 3; el parámetro es y, y su send busca valor en ajustada, que entrega 40. Cada send mira la clase de su propio objeto." },
        { valor: llamada("send y sumar-con(x)"),
          opciones: ["<code>80</code>", "<code>43</code>", "<code>7</code>"],
          correcta: 1,
          razon: "El cuerpo que corre es el mismo, porque ajustada no declara sumar-con y tiene el de base. Ahora self es y y entrega 40, y el parámetro es x y entrega 3. El resultado coincide con el de la llamada anterior por el orden de los sumandos, no porque el camino fuera el mismo." },
        { valor: llamada("send y sumar-con(y)"),
          opciones: ["<code>44</code>", "<code>8</code>", "<code>80</code>"],
          correcta: 2,
          razon: "Los dos send buscan valor en ajustada y cada uno entrega 40. Quien responde 44 supone que el send a self se busca en base, la clase del cuerpo que está corriendo." }
      ],
      cierre: "La clase del cuerpo que corre no decide nada: cada send busca en la clase del objeto al que va."
    },
    {
      id: "tarifa",
      titulo: "4. Una tarifa con recargo nocturno",
      definicion: TARIFA,
      explicacion:
        "La tarifa cobra el monto del viaje más un recargo que le pide a " +
        "<code>self</code>, y la nocturna hereda <code>total</code> y decide " +
        "qué agrega. En todas las tarjetas <code>o = new tarifa-nocturna(30)</code>, " +
        "salvo donde se diga otra cosa.",
      items: [
        { valor: "Con <code>method recargo () 20</code> en la hija, " + llamada("send o total()") + " con <code>o = new tarifa(30)</code>",
          opciones: ["<code>35</code>", "<code>50</code>", "<code>30</code>"],
          correcta: 0,
          razon: "El receptor es una tarifa, no una nocturna, así que el send self recargo() busca en tarifa y entrega 5. Lo que declare la hija no alcanza a un objeto que no es de su clase." },
        { valor: "Con <code>method recargo () 20</code> en la hija, " + llamada("send o total()"),
          opciones: ["<code>55</code>", "<code>35</code>", "<code>50</code>"],
          correcta: 2,
          razon: "total está solo en tarifa y es ese cuerpo el que corre, pero su send self recargo() busca en la clase del receptor y encuentra el 20 de la hija. La hija cambió el total sin escribir total." },
        { valor: "Con <code>method recargo () *(super recargo(), 4)</code>, " + llamada("send o total()"),
          opciones: ["<code>50</code>", "<code>20</code>", "<code>120</code>"],
          correcta: 0,
          razon: "super recargo() entrega los 5 del padre y el cuerpo los multiplica por cuatro, de modo que el recargo vuelve a ser 20 y el total vuelve a ser 50. El mismo número por otro camino: la hija reutiliza el dato del padre en vez de repetirlo." },
        { valor: "Con <code>method recargo () +(super recargo(), monto)</code>, " + llamada("send o total()"),
          opciones: ["<code>35</code>", "<code>65</code>", "<code>60</code>"],
          correcta: 1,
          razon: "El recargo queda en 35, porque un método de la hija lee los campos heredados, y el total le suma los 30 del monto. Quien responde 60 duplica el monto y deja fuera los 5 que aporta el super." },
        { valor: "Con <code>method recargo () 20</code> y <code>method total () +(monto, super recargo())</code>, " + llamada("send o total()"),
          opciones: ["<code>50</code>", "<code>55</code>", "<code>35</code>"],
          correcta: 2,
          razon: "El total de la hija pide el recargo con super, que busca en tarifa, de modo que el 20 que ella misma declara no se usa. Es el caso que más sorprende: la clase se tapa su propia redefinición." },
        { valor: "Con <code>method recargo () 20</code> y <code>method total () *(super total(), 2)</code>, " + llamada("send o total()"),
          opciones: ["<code>100</code>", "<code>70</code>", "<code>60</code>"],
          correcta: 0,
          razon: "super total() corre el cuerpo de tarifa, cuyo send self recargo() busca en la hija y encuentra el 20. El total del padre es 50, y el cuerpo de la hija lo duplica. Quien responde 70 busca el recargo en tarifa." }
      ],
      cierre: "Heredar total y redefinir recargo cambia el total; pedir el recargo con super lo devuelve al valor del padre."
    },
    {
      id: "arranque",
      titulo: "5. Las dos cláusulas del intérprete",
      definicion: DESPACHO,
      explicacion:
        "Las dos cláusulas evalúan los argumentos, buscan el método con " +
        "<code>find-method</code> y lo aplican. Responda sobre lo que las " +
        "distingue y sobre lo que comparten.",
      items: [
        { valor: "La clase donde " + llamada("send o m()") + " busca <code>m</code> es",
          opciones: ["la clase donde está escrito el <code>send</code>",
                     "la clase con que se construyó el objeto de <code>o</code>",
                     "el padre de la clase de ese objeto"],
          correcta: 1,
          razon: "object->class-name lee el nombre que el objeto guarda desde new, y ese es el que recibe find-method. Donde esté escrito el send no influye, y de ahí que una misma línea de código ejecute cuerpos distintos según el receptor." },
        { valor: "La clase donde " + llamada("super m()") + " busca <code>m</code> es",
          opciones: ["el padre de la clase con que se construyó el receptor",
                     "la clase que declara el método donde está escrita la llamada",
                     "el padre de la clase que declara el método en curso"],
          correcta: 2,
          razon: "apply-method liga %super al super-name que guarda el método, y super-call-exp lee esa ligadura. Queda fijada al declarar la clase y no cambia con el objeto." },
        { valor: "Durante un " + llamada("super m()") + ", el <code>self</code> del método llamado es",
          opciones: ["el mismo objeto receptor que traía el método que llamó",
                     "un objeto nuevo de la clase padre, con los campos heredados",
                     "ese objeto, recortado a los campos de la clase padre"],
          correcta: 0,
          razon: "super-call-exp lee self del ambiente y lo vuelve a pasar sin tocarlo. Un send self escrito dentro del método del padre vuelve a buscar en la clase del receptor." },
        { valor: llamada("new c(args)") + " aplica",
          opciones: ["el primer <code>initialize</code> del ambiente de métodos de <code>c</code>",
                     "el <code>initialize</code> de <code>c</code>, y falla si <code>c</code> no lo declara",
                     "un <code>initialize</code> por cada clase, de <code>object</code> hacia <code>c</code>"],
          correcta: 0,
          razon: "new también usa find-method, con el nombre initialize y la clase nombrada, y el ambiente de métodos de esa clase trae los heredados. Los initialize de más arriba corren solo si el primero los llama con super." },
        { valor: "Si ni la clase del objeto ni sus ancestros declaran el método,",
          opciones: ["el envío entrega <code>#f</code>, que es lo que entrega <code>assq</code>",
                     "la búsqueda pasa a las clases hijas de la clase del objeto",
                     "el envío aborta: esa clase no tiene el método"],
          correcta: 2,
          razon: "assq entrega #f y find-method lo convierte en un error. Con send o dos() sobre un objeto de clase c que solo tiene uno, el mensaje es La clase c no tiene el método dos." },
        { valor: "Un " + llamada("super m()") + " escrito en la expresión principal, fuera de un método,",
          opciones: ["no parsea, porque <code>super</code> se acepta solo dentro de un método",
                     "parsea y falla al evaluar, porque nadie ligó <code>self</code>",
                     "busca <code>m</code> en la primera clase que declara el programa"],
          correcta: 1,
          razon: "La gramática pone super entre las expresiones sin exigir que esté dentro de un método. Al evaluarla sale No se encuentra la variable self: las dos ligaduras las pone apply-method, y el ambiente inicial está vacío." }
      ],
      cierre: "send busca en la clase del objeto y super, en el padre de la clase que declara el método en curso. Lo demás es igual en las dos."
    }
  ];
})();

if (typeof module !== "undefined") { module.exports = BLOQUES; }

if (typeof document !== "undefined") {
  MotorDecisiones.montar({ bloques: BLOQUES, destino: "bloques", cierre: "carta-cierre" });
}
