# Ejercicios · PFC · map paralelo

Un ejercicio para recorrer en el navegador. Trae un número que hay que calcular
antes de verlo, el reparto paso a paso con los contadores de cada línea a la
vista, y opciones con retroalimentación por cada distractor.

`map` es el prototipo del paralelismo de tareas. La operación `f` se aplica a
cada elemento de forma independiente, de modo que ningún elemento depende del
resultado de otro y el reparto no le pide nada a `f`. La asociatividad es la
precondición de `reduce`, donde cada paso combina dos resultados parciales y el
agrupamiento se ve en el valor final. Aquí no hay valor final que combinar: al
volver de las dos ramas cada una escribió en posiciones que la otra no toca, y
la regla del modelo de memoria que lo justifica dice que escrituras en
posiciones distintas no requieren sincronización.

Las cifras se calculan en la página. El reparto corre sobre un arreglo con el
umbral del preset, registrando cada llamada con su rango `[i, j)` y las
posiciones que deja escritas, y corre también sobre dos árboles de cuatro hojas
con el mismo `mapArbolPar`.

## Las dos representaciones del mismo reparto

### [mapPar](mapPar.html){ target=_blank rel=noopener }

Tres presets sobre el arreglo: ocho posiciones con umbral 2, dieciséis con
umbral 4 y ocho con el umbral igual al tamaño. El panel muestra
`mapSegmentoSec` y `mapSegmentoPar`, y la traza enciende una línea a la vez con
el rango que recibió la llamada, lo que hizo con él y el nivel en los chips.
Con umbral 2 el reparto baja hasta segmentos de una posición: siete llamadas a
`parallel`, ocho segmentos base y tres niveles anidados. Con el umbral en 8
queda un solo reparto, porque la comparación `j - i < umbralMap` es estricta y
8 - 0 no es menor que 8. Los dos últimos presets llevan el árbol de la sesión,
`Nodo(Nodo(Hoja(1), Hoja(2)), Nodo(Hoja(3), Hoja(4)))`, y otro desbalanceado
con esas mismas cuatro hojas: los dos hacen tres llamadas a `parallel` y cuatro
aplicaciones de `f`, y la altura pasa de 2 a 3. Las cinco decisiones del cierre
van sobre lo que el reparto necesita y lo que no, desde la asociatividad que
pide `reduce` hasta el umbral en 1, que no termina. El ejercicio abierto pide
la versión que combina dos arreglos de entrada posición a posición.
