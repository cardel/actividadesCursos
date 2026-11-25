# Ejercicios · PFC · colecciones paralelas

Un ejercicio para recorrer en el navegador. Hay un número que se calcula antes
de ver la traza, una corrida que avanza paso a paso con el contador de cada
línea a la vista, y opciones con retroalimentación por cada distractor.

El tema es qué deja hecho `.par` y qué no. Cada colección secuencial tiene una
contraparte paralela con la misma interfaz, y la conversión no copia cuando es
posible, así que lo que decide si una operación se reparte no es el tipo de la
colección sino su firma. Diez operaciones respetan el contrato paralelo;
`foldLeft`, `foldRight`, `scanLeft` sin reescritura y `toList` quedan fuera.
Debajo está el `Splitter`, que sabe cuántos elementos le quedan y sabe partirse
en dos recorridos sobre rangos disjuntos. Con eso basta para escribir `reduce`
como divide y vencerás sin mencionar un índice.

Las cifras se calculan en la página. La corrida es `reduceConSplitter` sobre un
arreglo pequeño, con el umbral como preset en lugar de la cota 1024 de la
clase. De ella salen el rango de cada splitter y cuántos elementos le quedan,
los contadores de `split`, `next`, la operación y `parallel`, y el reparto de
las aplicaciones de la operación entre los recorridos en secuencia y las
combinaciones.

## El contrato detrás de `.par`

### [splitter](splitter.html){ target=_blank rel=noopener }

`reduceConSplitter` sobre ocho y doce enteros, con tres presets de umbral que
la página recorre a pie. El panel muestra el `trait Splitter` y el reduce del
deck, y la traza enciende una línea a la vez con el rango que cubre el
splitter, lo que le queda y el valor que devuelve. Con el umbral en 8 hay una
sola partición y las dos mitades de cuatro se recorren en secuencia; con el
umbral en 2 hay siete particiones, y las siete aplicaciones de la operación
ocurren todas al combinar. Siguen nueve operaciones del deck para clasificar, y
cada razón dice qué las deja dentro o fuera: la firma que no sabe juntar dos
acumuladores, el orden que no se puede garantizar, o la operación asociativa
que sí deja reorganizar. Cierra con el `Combiner` frente al `Builder`, y con el
mínimo y el máximo en una sola pasada.
