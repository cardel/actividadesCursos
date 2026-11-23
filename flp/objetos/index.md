# Ejercicios · FLP · Objetos

Lenguajes orientados a objetos (EOPL §9.2, §9.3 y §9.4). Cada enlace abre una
actividad que se trabaja directo en el navegador, sin instalar nada. Las
secciones siguen las de la sesión y van en su mismo orden.

La sesión tiene dos interpretadores, `Corte 2 / 5 ObjetosSimples` y `Corte 2 /
6 ObjetosPlanos`, y los dos leen la misma gramática: las clases van antes de
la expresión principal, con `class <id> extends <id>`, luego `field <id>` por
cada campo y `method <id> (<ids>) <expresión>` por cada método, y las tres
expresiones nuevas son `new c(args)`, `send e m(args)` y `super m(args)`.
Siguen estando `let`, `letrec`, `proc`, `if e then e else e`, `set id = e`,
`begin e; e end` y la aplicación `(f 3)`, que va sin comas. Las primitivas van
antes del paréntesis y con comas: `+`, `-`, `*`, `add1`, `sub1`, `zero?`,
`list`, `cons`, `nil`, `car`, `cdr` y `null?`. Los booleanos son los números 1
y 0, y el ambiente inicial está vacío: `self` y `%super` solo existen dentro
del cuerpo de un método.

Lo que las dos representaciones cambian es cómo se guarda el objeto. En la
primera es una lista de partes, una por clase de la cadena de herencia; en la
segunda, un encabezado con la clase real y una sola lista de celdas con todos
los campos. Los valores que un programa entrega son los mismos en las dos, y
donde se separan son dos casos que la última actividad mide. Los programas no
son los de clase: mismo lenguaje, ronda nueva. Los valores, los conteos y los
mensajes de error que aquí se afirman se midieron corriendo `eval-program` en
los dos interpretadores.

El peso de la sesión está en los dos últimos temas: de dónde arranca cada
búsqueda de método y qué gana la representación plana. Esas dos actividades
son las más largas.

## Clases y mensajes

### [Clases y mensajes](clases-y-mensajes.html){ target=_blank rel=noopener }

La gramática nueva: qué declara `class` y qué declara `method`, qué entrega
`new` frente a lo que entrega `send`, y el valor que devuelve un método cuyo
cuerpo es un `begin`. Cierra prediciendo el valor de programas cortos.

## Qué guarda un objeto

### [Qué guarda un objeto](que-guarda-un-objeto.html){ target=_blank rel=noopener }

Qué queda en memoria al construir un objeto en cada representación: la lista
de partes con una por clase de la cadena, y el encabezado con la clase real y
la lista única de celdas. Qué campos trae cada una y en qué orden.

## El ambiente del método

### [El ambiente del método](ambiente-del-metodo.html){ target=_blank rel=noopener }

El marco que arma `apply-method`: por un lado las ligaduras de `%super` y de
`self` junto con los parámetros, y por otro los campos del objeto, que entran
por referencia. El eslabón nombra las mismas celdas que guarda el objeto, y de
ahí que un `set` dentro del método cambie el objeto.

## Despacho dinámico

### [Despacho dinámico: send y super](despacho-dinamico.html){ target=_blank rel=noopener }

Las dos llamadas usan el mismo buscador con una clase de arranque distinta:
`send` la toma del objeto que recibe y `super` del sitio donde está escrito el
método que corre. Cinco bloques, con una cadena de tres clases que suma su
parte en cada nivel y una tarifa con recargo nocturno donde la hija cambia el
total sin escribir `total`.

## De simples a planos

### [De simples a planos: qué cambia](de-simples-a-planos.html){ target=_blank rel=noopener }

Qué hace la pasada de elaboración de la representación plana, cuántos
eslabones tiene el ambiente de un método en cada una, qué TAD desaparece y
cuáles aparecen, y los dos sitios donde las dos dejan de coincidir: el orden
en que se declaran las clases y el mensaje de error de un `send` a un número.
