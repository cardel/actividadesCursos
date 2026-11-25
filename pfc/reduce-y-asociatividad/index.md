# Ejercicios · PFC · reduce paralelo y operaciones asociativas

`reduce(xs)(f)` combina los elementos de `xs` con una operación binaria `f`. La
forma secuencial encadena las combinaciones, `f(... f(f(a1, a2), a3) ..., an)`,
y repartir el cálculo entre núcleos obliga a agrupar de otra manera:
`f(f(a, b), f(c, d))`. Lo que autoriza el cambio es la asociatividad. Si
`f(f(a, b), c) = f(a, f(b, c))` para todos los valores, el resultado de
`reduce` no depende del orden de combinación, y el árbol del reparto devuelve
lo que devolvería la cadena. Sin esa propiedad el valor que sale depende de
`umbralReduce`, y el deck llama a eso una implementación no determinista en
su valor.

La conmutatividad se confunde con ella y no hace falta. Las dos mitades llegan
a `f` en el orden de los índices, con la izquierda en el primer argumento, así
que la concatenación de listas se reparte igual de bien que la suma. Lo que no
se puede repartir es una operación como la media aritmética de dos valores:
conmutativa, y con dos agrupaciones que dan 2,25 y 1,75 sobre los valores 1, 2
y 3.

## El árbol del reparto y su precondición

### [reducePar](reducePar.html){ target=_blank rel=noopener }

El `reducePar` del deck sobre ocho valores, con el umbral y la operación en
botones. La traza enciende la línea que se evalúa y lleva dos contadores. Con
umbral 2 la recursión baja hasta las hojas de un elemento y hace siete llamadas
a `parallel`. Con el umbral justo en 8 hace una sola, porque la condición es
`j - i < umbralReduce` y el segmento completo no queda por debajo. Las
aplicaciones de `f` son siete en los dos casos, repartidas de otra forma entre
las hojas y los nodos.

La media de dos valores aparece como preset para que la diferencia se vea
medida. Sobre los mismos ocho datos el reparto devuelve 3,875 y la cadena
5,0625, y sobre las hojas 1, 2, 3 y 4 son 2,5 y 3,125. Ocho operaciones se
clasifican después según cumplan la asociatividad, cada una con la terna sobre
la que la página evalúa las dos agrupaciones, incluidas la resta y la división,
que no la cumplen, y las dos concatenaciones, que sí. La última carta suma 1024
copias de `0,1` por los dos caminos: en punto flotante cada suma redondea, los
resultados se separan en 2,46 · 10^-12 y de ahí viene la comparación con
tolerancia de `1e-6` que la clase escribe en lugar de una igualdad.
