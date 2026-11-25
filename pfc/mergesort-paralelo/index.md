# Ejercicios · PFC · mergeSort paralelo

Un ejercicio para recorrer en el navegador. Trae un número que hay que calcular
antes de verlo, el árbol de llamadas paso a paso con los contadores de cada
línea a la vista, y opciones con retroalimentación por cada distractor.

Las dos llamadas recursivas de `mergeSort` son independientes, así que se
prestan a `parallel(a, b)`. La mezcla no. `merge` necesita las dos mitades
ordenadas antes de comparar su primera pareja de cabezas, y por eso queda
secuencial en esta sesión. `mergeSortPar(profMax)(prof)(xs)` reparte mientras
`prof` siga por debajo de `profMax`, y en cuanto la alcanza entrega la lista a
`mergeSortSec`. Esa cota existe porque con `n` elementos hay `log2 n` niveles de
división, y lanzar una tarea por nodo es sobrecosto de hilos.

Las cifras se calculan en la página. La recursión corre sobre
`List(5, 3, 8, 1, 9, 2, 7, 4)` con `profMax = 0`, `1`, `2` y `3`, y las
comparaciones salen de correr `merge`.

## El reparto y su cota de profundidad

### [mergeSort](mergeSort.html){ target=_blank rel=noopener }

Ocho enteros ordenados con la mezcla en secuencial. El panel muestra `merge`,
`mergeSortSec` y `mergeSortPar`, y la traza enciende una línea a la vez con la
llamada, su `prof` y el segmento que recibió en los chips. Mover la cota lleva
el reparto de 0 a 7 llamadas a `parallel`, y el tamaño de la lista que cae a
`mergeSortSec` baja de 8 a 2; las comparaciones se quedan en 17 con los cuatro
valores. La mezcla de la raíz se lee fila por fila, y ahí se ve que juntar dos
listas de cuatro cuesta siete comparaciones y no ocho, porque el resto de la
última mitad sale sin comparar. Cierra con el análisis del deck:
`W(n) = O(n log n)`, el mismo trabajo que la versión secuencial, y
`D(n) = D(n/2) + O(n) = O(n)` porque la mezcla es lineal. De ahí sale un tope
de speedup `O(log n)` que no sube al agregar núcleos.
