/* Despacho dinámico: cómo se resuelve un send y en qué se diferencia de super.
   Todos los valores y mensajes de error de esta página se midieron con
   eval-program sobre interpretadores/Interpretes/Corte 2/5 ObjetosSimples y
   6 ObjetosPlanos. Las dos representaciones entregan los mismos valores en
   todos los programas de la página. */
var BLOQUES = (function () {
  "use strict";

  var DESPACHO =
    ";; send: la clase real del objeto entra como host-name\n" +
    "(method-app-exp (obj-exp method-name rands)\n" +
    "  (let ((args (eval-rands rands env))\n" +
    "        (obj  (eval-expression obj-exp env)))\n" +
    "    (find-method-and-apply\n" +
    "      method-name (object->class-name obj) obj args)))\n\n" +
    ";; super: self se conserva y la clase sale de %super\n" +
    "(super-call-exp (method-name rands)\n" +
    "  (let ((args (eval-rands rands env))\n" +
    "        (obj  (apply-env env 'self)))\n" +
    "    (find-method-and-apply\n" +
    "      method-name (apply-env env '%super) obj args)))\n\n" +
    "(define find-method-and-apply\n" +
    "  (lambda (m-name host-name self args)\n" +
    "    (if (eqv? host-name 'object)\n" +
    "        (eopl:error 'find-method-and-apply\n" +
    "          \"No method for name ~s\" m-name)\n" +
    "        (let ((m-decl (lookup-method-decl m-name\n" +
    "                        (class-name->method-decls host-name))))\n" +
    "          (if (method-decl? m-decl)\n" +
    "              (apply-method m-decl host-name self args)\n" +
    "              (find-method-and-apply m-name\n" +
    "                (class-name->super-name host-name) self args))))))";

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
      id: "arranque",
      titulo: "1. De dónde arranca la búsqueda",
      definicion: DESPACHO,
      explicacion:
        "Las dos llamadas terminan en el mismo buscador y le entregan una " +
        "clase de arranque distinta. Desde ahí <code>find-method-and-apply</code> " +
        "sube por la cadena hasta encontrar el método o llegar a " +
        "<code>object</code>. Responda sobre ese mecanismo.",
      items: [
        { valor: "La clase por donde " + llamada("send o m()") + " empieza a buscar <code>m</code> es",
          opciones: ["la clase donde está escrito el <code>send</code>",
                     "la clase real del objeto que quedó en <code>o</code>",
                     "la superclase de la clase de ese objeto"],
          correcta: 1,
          razon: "object->class-name lee la clase con que se construyó el objeto y esa es la que entra como host-name. Donde esté escrito el send no influye, y de ahí que una misma línea de código despache a cuerpos distintos según el receptor." },
        { valor: "La clase por donde " + llamada("super m()") + " empieza a buscar <code>m</code> es",
          opciones: ["la superclase de la clase real del objeto que recibe la llamada",
                     "la superclase de la clase donde está escrito el método que corre",
                     "la clase que declara el método donde está escrita la llamada"],
          correcta: 1,
          razon: "apply-method liga %super a la superclase de la clase donde encontró el método, y super-call-exp lee esa ligadura. La resolución queda fijada por el texto del programa y no cambia con el objeto." },
        { valor: "Durante un " + llamada("super m()") + ", el <code>self</code> del método llamado es",
          opciones: ["el mismo objeto receptor que traía el método que llamó",
                     "un objeto nuevo de la superclase, con los campos heredados",
                     "ese objeto recortado hasta la parte de la superclase"],
          correcta: 0,
          razon: "super-call-exp lee self del ambiente y lo vuelve a pasar sin tocarlo. Un send self escrito dentro del método de la superclase vuelve a bajar a la clase real del receptor." },
        { valor: llamada("new c(args)") + " despacha",
          opciones: ["el <code>initialize</code> que encuentre desde <code>c</code> hacia arriba",
                     "el <code>initialize</code> de <code>c</code>, y falla si <code>c</code> no lo declara",
                     "un <code>initialize</code> por cada clase, de <code>object</code> hacia <code>c</code>"],
          correcta: 0,
          razon: "new-object-exp arma el objeto y llama a find-method-and-apply con initialize y la clase nombrada, de modo que un initialize heredado sirve. Medido: una hija que solo redefine valor, construida con new hija(4), corre el initialize del padre y deja el campo en 8." },
        { valor: "Cuando la búsqueda llega a <code>object</code> sin encontrar el método",
          opciones: ["el interpretador entrega 0, que es el valor falso del lenguaje",
                     "la búsqueda vuelve a bajar por las subclases de la clase real",
                     "aborta con <code>No method for name</code> y el nombre pedido"],
          correcta: 2,
          razon: "Medido con send o dos() sobre una clase que solo declara uno: find-method-and-apply: No method for name dos. object es el tope de toda cadena y no tiene métodos, así que ahí se acaba la búsqueda." },
        { valor: "Un " + llamada("super m()") + " escrito en la expresión principal, fuera de un método,",
          opciones: ["no parsea, porque <code>super</code> se acepta solo dentro de un método",
                     "resuelve <code>m</code> desde la primera clase que declara el programa",
                     "parsea y falla al evaluar, porque nadie ligó <code>self</code>"],
          correcta: 2,
          razon: "La gramática pone super entre las expresiones sin exigir que esté dentro de un método, así que el programa pasa el parser. Medido: apply-env-ref: No binding for self. Las dos ligaduras las pone apply-method y el ambiente inicial está vacío." }
      ],
      cierre: "send mira el objeto y super mira el texto: el mismo buscador con una clase de arranque distinta."
    },
    {
      id: "send-a-self",
      titulo: "2. Un método del padre que le pide el dato a self",
      definicion: DOBLE,
      explicacion:
        "<code>doble</code> no calcula nada con el campo: le pide el valor a " +
        "<code>self</code>. La hija redefine <code>valor</code> y no toca " +
        "<code>doble</code>. Escoja el valor de cada llamada.",
      items: [
        { valor: llamada("send o valor()") + " con <code>o = new base(5)</code>",
          opciones: ["<code>5</code>", "<code>105</code>", "<code>10</code>"],
          correcta: 0,
          razon: "El objeto es de clase base, la búsqueda arranca en base y ahí está valor, que entrega el campo tal cual. La redefinición de la hija no participa." },
        { valor: llamada("send o valor()") + " con <code>o = new ajustada(5)</code>",
          opciones: ["<code>5</code>", "<code>100</code>", "<code>105</code>"],
          correcta: 2,
          razon: "La búsqueda arranca en ajustada y la encuentra de entrada: suma 100 al campo, que el initialize heredado dejó en 5. Quien responde 100 supone que super initialize(k) no alcanzó a correr y el campo entra en cero." },
        { valor: llamada("send o doble()") + " con <code>o = new base(5)</code>",
          opciones: ["<code>210</code>", "<code>10</code>", "<code>105</code>"],
          correcta: 1,
          razon: "doble pide send self valor() y self es de clase base, así que la búsqueda de valor arranca en base y entrega 5. El cuerpo lo multiplica por dos." },
        { valor: llamada("send o doble()") + " con <code>o = new ajustada(5)</code>",
          opciones: ["<code>10</code>", "<code>110</code>", "<code>210</code>"],
          correcta: 2,
          razon: "doble lo declara base y es el único que hay, pero su send self valor() se resuelve desde la clase real del receptor, que es ajustada: 5 más 100, por dos. Quien responde 110 duplica primero y suma después, y ese orden no está en ningún cuerpo." },
        { valor: "Si <code>ajustada</code> agrega <code>method doble () +(super doble(), 1)</code>, " + llamada("send o doble()") + " con <code>o = new ajustada(5)</code>",
          opciones: ["<code>11</code>", "<code>211</code>", "<code>106</code>"],
          correcta: 1,
          razon: "super doble() corre el cuerpo de base, que sigue pidiendo valor a self, y self sigue siendo el objeto de clase ajustada: 210, y uno más. Quien responde 11 cree que super fija la resolución de todo lo que ocurra adentro." }
      ],
      cierre: "Un send a self dentro de un método heredado se resuelve desde la clase del receptor, no desde la clase del cuerpo que corre."
    },
    {
      id: "cadena-super",
      titulo: "3. La cadena de super",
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
          razon: "Corre el cuerpo de b, cuyo super arranca en a y entrega 10, y le suma uno. El cuerpo de c no entra porque c está por debajo del receptor." },
        { valor: llamada("send o saludo()") + " con <code>o = new c()</code>",
          opciones: ["<code>101</code>", "<code>110</code>", "<code>111</code>"],
          correcta: 2,
          razon: "Pasó por los tres cuerpos: 10 de a, uno de b y cien de c. Quien responde 110 se salta el de b, y eso no ocurre porque el super escrito en c arranca justamente en b, donde saludo existe." },
        { valor: llamada("send o saludo()") + " con <code>o = new d()</code>",
          opciones: ["<code>111</code>", "<code>10</code>", "<code>error</code>: no hay <code>saludo</code> en <code>d</code>"],
          correcta: 0,
          razon: "d no declara saludo, de modo que la búsqueda sube a c y de ahí sigue el mismo camino. Que la clase real no tenga el método no es un error: el error aparece solo si la búsqueda llega a object." },
        { valor: "Si de <code>b</code> se borra <code>saludo</code>, " + llamada("send o saludo()") + " con <code>o = new c()</code>",
          opciones: ["<code>111</code>", "<code>110</code>", "<code>100</code>"],
          correcta: 1,
          razon: "El super escrito en c arranca en b, no lo encuentra y sube a a, que entrega 10. El salto no avisa: la misma línea de c corre otro cuerpo porque cambió la cadena, no porque cambiara el texto de c." }
      ],
      cierre: "El valor acumulado es el registro del camino: cada cuerpo que corrió dejó su sumando."
    },
    {
      id: "send-al-parametro",
      titulo: "4. Un send al objeto que llega como parámetro",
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
          razon: "El initialize de ajustada delega en el del padre y deja el campo en 4; su valor lo multiplica por diez. Medido: list(send x valor(), send y valor()) entrega (3 40)." },
        { valor: llamada("send x sumar-con(y)"),
          opciones: ["<code>43</code>", "<code>7</code>", "<code>70</code>"],
          correcta: 0,
          razon: "self es x, de clase base, y su valor entrega 3; el parámetro es y, y su send resuelve valor desde ajustada, que entrega 40. Cada send mira la clase de su propio objeto." },
        { valor: llamada("send y sumar-con(x)"),
          opciones: ["<code>80</code>", "<code>43</code>", "<code>7</code>"],
          correcta: 1,
          razon: "El cuerpo que corre es el mismo, porque ajustada no declara sumar-con y la búsqueda sube a base. Ahora self es y y entrega 40, y el parámetro es x y entrega 3. El resultado coincide con el de la llamada anterior por el orden de los sumandos, no porque el camino fuera el mismo." },
        { valor: llamada("send y sumar-con(y)"),
          opciones: ["<code>44</code>", "<code>8</code>", "<code>80</code>"],
          correcta: 2,
          razon: "Los dos send resuelven valor desde ajustada y cada uno entrega 40. Quien responde 44 supone que el send a self se resuelve en base, la clase del cuerpo que está corriendo." }
      ],
      cierre: "La clase del cuerpo que corre no decide nada: cada send arranca en la clase real del objeto al que va."
    },
    {
      id: "tarifa",
      titulo: "5. Una tarifa con recargo nocturno",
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
          razon: "El receptor es una tarifa, no una nocturna, así que el send self recargo() resuelve recargo en tarifa y entrega 5. Lo que declare la hija no alcanza a un objeto que no es de su clase." },
        { valor: "Con <code>method recargo () 20</code> en la hija, " + llamada("send o total()"),
          opciones: ["<code>55</code>", "<code>35</code>", "<code>50</code>"],
          correcta: 2,
          razon: "total está solo en tarifa y es ese cuerpo el que corre, pero su send self recargo() arranca en la clase real del receptor y encuentra el 20 de la hija. La hija cambió el total sin escribir total." },
        { valor: "Con <code>method recargo () *(super recargo(), 4)</code>, " + llamada("send o total()"),
          opciones: ["<code>50</code>", "<code>20</code>", "<code>120</code>"],
          correcta: 0,
          razon: "super recargo() entrega los 5 de la clase de arriba y el cuerpo los multiplica por cuatro, de modo que el recargo vuelve a ser 20 y el total vuelve a ser 50. El mismo número por otro camino: la hija reutiliza el dato del padre en vez de repetirlo." },
        { valor: "Con <code>method recargo () +(super recargo(), monto)</code>, " + llamada("send o total()"),
          opciones: ["<code>35</code>", "<code>65</code>", "<code>60</code>"],
          correcta: 1,
          razon: "El recargo queda en 35, porque un método de la hija lee los campos heredados, y el total le suma los 30 del monto. Quien responde 60 duplica el monto y deja fuera los 5 que aporta el super." },
        { valor: "Con <code>method recargo () 20</code> y <code>method total () +(monto, super recargo())</code>, " + llamada("send o total()"),
          opciones: ["<code>50</code>", "<code>55</code>", "<code>35</code>"],
          correcta: 2,
          razon: "El total de la hija pide el recargo con super, que arranca en tarifa, de modo que el 20 que ella misma declara no se usa. Es el caso que más sorprende: la clase se tapa su propia redefinición." },
        { valor: "Con <code>method recargo () 20</code> y <code>method total () *(super total(), 2)</code>, " + llamada("send o total()"),
          opciones: ["<code>100</code>", "<code>70</code>", "<code>60</code>"],
          correcta: 0,
          razon: "super total() corre el cuerpo de tarifa, cuyo send self recargo() vuelve a bajar a la hija y entrega 20, de modo que entrega 50, y el cuerpo de la hija lo duplica. Quien responde 70 resuelve el recargo en tarifa y pierde el viaje de vuelta." }
      ],
      cierre: "Heredar total y redefinir recargo cambia el total; pedir el recargo con super lo devuelve al valor del padre."
    }
  ];
})();

if (typeof module !== "undefined") { module.exports = BLOQUES; }

if (typeof document !== "undefined") {
  MotorDecisiones.montar({ bloques: BLOQUES, destino: "bloques", cierre: "carta-cierre" });
}
