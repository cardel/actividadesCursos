# Ejercicios · PFC · scan paralelo

Un ejercicio para recorrer en el navegador. Trae valores que hay que calcular
antes de verlos, la traza de las dos pasadas con los contadores de cada línea a
la vista, y opciones con retroalimentación por cada distractor.

`scanLeft([a1, …, an], a0)(f)` produce los prefijos parciales
`[a0, f(a0, a1), f(f(a0, a1), a2), …]`: cada posición recibe la combinación de
todo lo que viene a su izquierda, empezando por `a0`. Cada salida depende de
todas las anteriores, de modo que repartir el cálculo entre núcleos no sale de
frente. El scan paralelo lo consigue con dos pasadas sobre un árbol que
reutilizan resultados intermedios. En la primera el upsweep anota cada subárbol
con el `reduce` de sus hojas, de abajo hacia arriba. Después el downsweep baja
el prefijo desde la raíz leyendo esas anotaciones: a la izquierda baja `a0`, y a
la derecha, `f(a0, reducidoDe(l))`. Ahí está el corazón del algoritmo.

Las cifras se calculan en la página. La traza sale de correr `upsweep` y
`downsweep` tal como están escritos en el deck, con la operación y el `a0` que
escoge el preset, y de ahí también salen las aplicaciones de `f` de cada pasada
y las llamadas a `parallel`.

## Las dos pasadas sobre el árbol de la clase

### [scanPar](scanPar.html){ target=_blank rel=noopener }

El árbol `Nodo(Nodo(Hoja(1), Hoja(2)), Nodo(Hoja(3), Hoja(4)))`, con tres
presets: suma con `a0 = 0`, suma con `a0 = 100` y máximo con `a0 = 0`. El
recorrido va en dos tramos. En el primero cada caja del árbol recibe su
`reducido`, 1 y 2 en las hojas de la izquierda, 3 en su nodo, 7 en el de la
derecha y 10 en la raíz. Después los prefijos bajan y cada hoja queda en el
prefijo de todo lo que tiene a su izquierda combinado con su propio valor,
`[1, 3, 6, 10]` con suma y `a0 = 0`. Las preguntas van desde la anotación de un
subárbol hasta la cuenta de aplicaciones de `f` de las dos pasadas, que sobre
cuatro hojas son diez: tres al subir y siete al bajar. Cierra con cinco
decisiones sobre qué reutiliza el downsweep, qué baja por la rama derecha, qué
pide la operación y qué cuesta recorrer el árbol dos veces.
