# Ejercicios · PFC · paralelismo de datos

Un ejercicio para recorrer en el navegador. Trae cuentas que se responden antes
de ver la traza, el reparto avanzando paso a paso con los contadores de cada
línea a la vista, y opciones con retroalimentación por cada distractor.

En el paralelismo de datos una misma operación se aplica en paralelo a
diferentes pedazos de los datos, y quien programa solo da la operación. El
curso lo escribe sin colecciones paralelas: `rangoPar(i, j)(accion)` aplica la
acción a cada índice del rango y parte por la mitad mientras el tramo pase del
umbral. Con esa pieza, lo que decide si un recorrido se puede repartir es una
pregunta sola: si alguna iteración usa lo que otra escribió. `llenarPar` no la
usa. `llenarIncrementalPar` pone `xs(i) = xs(i - 1) + 1`, y ahí el arreglo que
queda cambia con el orden en que corran las ramas.

Las cifras salen de correr el reparto en la página. Los tramos base, las
llamadas a `parallel` y las escrituras de cada preset se cuentan sobre la
traza, y los cuatro arreglos del caso incorrecto vienen de ejecutar el mismo
reparto atendiendo los tramos en otro orden.

## El for paralelo y la dependencia entre iteraciones

### [rangoPar](rangoPar.html){ target=_blank rel=noopener }

`rangoPar(0, n)` con tres presets: ocho posiciones con umbral 2, las mismas
ocho con umbral 8 y diez con umbral 4. La traza marca cada llamada con su
rango, con la mitad en que parte o con los índices del tramo base que recorre,
y el arreglo de abajo se llena con las escrituras de la acción. Después viene
`llenarIncrementalPar(b, 3)` sobre diez posiciones, corrido con cuatro órdenes
de los tramos: la posición 5 queda en 8, en 1 y en 3 según cuál rama corrió
primero, y la corrida que registra la clase deja un quinto arreglo. Cierra con
un recorrido paralelo que cuenta sin contador compartido.
