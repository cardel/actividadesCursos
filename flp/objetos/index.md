# Ejercicios · FLP · Objetos

Lenguajes orientados a objetos (EOPL §9.1, §9.2 y §9.4). Cada enlace abre una
actividad que se trabaja directo en el navegador, sin instalar nada. Las
secciones siguen las de la sesión y van en su mismo orden.

El lenguaje es CLASSES, el del intérprete `Corte 2 / 6 ObjetosPlanos`. Las
clases van antes de la expresión principal, con `class <id> extends <id>`,
luego `field <id>` por cada campo y `method <id> (<ids>) <expresión>` por cada
método, y las tres expresiones nuevas son `new c(args)`, `send e m(args)` y
`super m(args)`. Están también `let`, `letrec`, `proc`, `if e then e else e`,
`set id = e`, `begin e; e end` y la aplicación `(f 3)`, que va sin comas. Las
primitivas van antes del paréntesis y con comas: `+`, `-`, `*`, `add1`, `sub1`,
`zero?`, `list`, `cons`, `nil`, `car`, `cdr` y `null?`. Los booleanos se
imprimen `#t` y `#f`, y el ambiente inicial está vacío: `self` y `%super` solo
existen dentro del cuerpo de un método. Cualquier programa de estas páginas se
puede correr con `run`, que lo recibe como una cadena.

Un objeto es el nombre de su clase y una lista de referencias, una por campo.
Los métodos y los nombres de los campos están en la clase, que al declararse
reúne lo heredado con lo propio.

## El lenguaje CLASSES

### [Clases y mensajes](clases-y-mensajes.html){ target=_blank rel=noopener }

La gramática: qué declara `class` y qué declara `method`, qué entrega `new`
frente a lo que entrega `send`, y el valor que devuelve un método cuyo cuerpo
es un `begin`. Cierra prediciendo el valor de programas cortos.

## Herencia, self y super

### [Despacho dinámico: send y super](despacho-dinamico.html){ target=_blank rel=noopener }

`send` busca el método en la clase del objeto que recibe el mensaje y `super`,
en el padre de la clase que declara el método en curso. Cinco bloques, con una
cadena de tres clases que suma su parte en cada nivel, una tarifa con recargo
nocturno donde la hija cambia el total sin escribir `total`, y las dos
cláusulas del intérprete al final.

## El intérprete

### [Qué guarda un objeto](que-guarda-un-objeto.html){ target=_blank rel=noopener }

Qué celdas reserva `new` y en qué orden, qué campos ve un método según la clase
que lo declara, y qué pasa cuando dos clases de la cadena declaran un campo con
el mismo nombre.

### [Declarar una clase](declarar-una-clase.html){ target=_blank rel=noopener }

Cómo se arman la lista de campos y el ambiente de métodos de una clase a partir
de los del padre: el campo que se repite recibe otro nombre, el método
redefinido queda antes que el heredado, y por eso a `find-method` le basta
mirar una sola clase. El último bloque es el orden de las declaraciones.

### [El ambiente del método](ambiente-del-metodo.html){ target=_blank rel=noopener }

Los tres eslabones que arma `apply-method`: los parámetros, `self` con
`%super`, y los campos del objeto, que entran por referencia. El último nombra
las mismas celdas que guarda el objeto, y de ahí que un `set` dentro del método
cambie el objeto.
