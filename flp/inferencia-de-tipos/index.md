# Ejercicios · FLP · Inferencia de tipos

Inferencia de tipos (EOPL §7.4). Cada enlace abre una actividad que se trabaja
directo en el navegador, sin instalar nada. Las secciones siguen las de la
sesión y en su mismo orden.

El lenguaje es INFERRED, el del intérprete `Corte 2 / 4 InferenciaTipos`. Tiene
las expresiones del lenguaje con tipos anotados y, donde ese pide el tipo de un
parámetro o de una declaración, aquí se puede escribir `?` y el intérprete lo
deduce. Las primitivas van antes del paréntesis y con comas, y la aplicación
lleva paréntesis y va sin comas, `(f 3)`. No existe `and`, y el ambiente
inicial está vacío, de modo que toda variable se liga con `let`, `letrec` o
`proc`. El tipo de cualquier programa de estas páginas se puede comprobar con
`infer`, que lo recibe como una cadena.

El número con que el intérprete imprime cada variable de tipo depende del orden
en que se pidieron y sigue corriendo de un programa al siguiente. Las páginas
escriben `t1`, `t2` y `t3`, y lo que preguntan es qué posiciones comparten
variable.

El peso está en el medio: generar el sistema de ecuaciones de un programa y
resolverlo. Esas dos actividades van paso a paso y son las más largas.

## Del chequeo a la inferencia

### [Del chequeo a la inferencia](del-chequeo.html){ target=_blank rel=noopener }

Qué pone el intérprete en cada `?` y qué le pasa al mismo programa escrito de
las dos formas. Dos procedimientos mutuamente recursivos, `suma` y `resta`,
aparecen anotados y con huecos: la versión con `?` no parsea en el intérprete
que exige anotaciones, y la anotada tipa igual en el que deduce. Cierra con las
reglas que las dos versiones comparten: una anotación equivocada rechaza el
programa y las ramas de un `if` tienen que coincidir.

## Variables de tipo y ecuaciones

### [Variables de tipo](variables.html){ target=_blank rel=noopener }

Qué guarda una variable de tipo, dónde queda lo que se deduce de ella y cuándo
dos partes del programa llevan la misma. El caso central es
`proc (? f, ? x) (f x)`, donde el parámetro de `f` y el tipo de `x` tienen que
ser la misma y el resultado es otra; y `proc (? f) proc (? x) (f (f x))`, donde
aplicar dos veces iguala la entrada con la salida. El último bloque liga un
procedimiento con `let` y lo usa con un entero y con un booleano.

### [Reglas de generación de ecuaciones](ecuaciones.html){ target=_blank rel=noopener }

Escribir el sistema de un programa, parte por parte: qué ecuación aporta una
primitiva, cuáles dos aporta un condicional, cuál sale de una aplicación entre
variables de tipo, y el sistema completo de un programa de cinco ecuaciones.

## Sustituciones y unificación

### [Sustituciones y unificación](unificacion.html){ target=_blank rel=noopener }

Resolver el sistema: qué entrega un tipo al aplicarle una sustitución, qué
cambia al extenderla, qué pareja agrega `unifier` con cada par de tipos y
cuándo el par no se puede igualar. El último bloque es el chequeo de
ocurrencia, que impide ligar una variable a un tipo que la contiene.

## Ejemplos de inferencia

### [Ejemplos de inferencia](inferir.html){ target=_blank rel=noopener }

Veinte programas y, para cada uno, qué tipo infiere el intérprete. Primero los
que quedan cerrados, donde las primitivas alcanzan a fijar todos los tipos;
después los que dejan variables libres, los dos `letrec` y los dos que no
tipan, uno por el chequeo de ocurrencia y otro porque el mismo parámetro
tendría que ser un procedimiento y un entero.
