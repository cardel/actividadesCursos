# Ejercicios · PFC · fold y aggregate

Un `foldLeft` arrastra un acumulador de tipo `B` con una función de tipo
`(B, A) => B`. Al partir la entrada en dos quedan dos acumuladores, y esa
función no sirve para juntarlos: pide un elemento de tipo `A` en su segundo
argumento. La asociatividad por sí sola no alcanza cuando los tipos son
asimétricos. `aggregate` agrega la operación que falta y cobra tres condiciones
a cambio:

1. `combop` es asociativa.
2. `z` es neutro de `combop`: `combop(z, b) = combop(b, z) = b`.
3. Compatibilidad: `seqop(combop(b1, b2), a) = combop(b1, seqop(b2, a))`.

Cuando se cumplen las tres, `aggregate` produce el mismo resultado que la
versión secuencial, sin importar cómo se particione la entrada.

La tercera es la que se olvida. El conteo de palabras la pone a prueba: el
`Conteo` de la sesión guarda cuántos caracteres y cuántas palabras lleva el
bloque, y si su último carácter era espacio, y con eso el combinador descuenta
una palabra cuando el bloque izquierdo termina en no-espacio y el derecho trae
palabras. Del derecho no sabe con qué carácter empieza. Ahí está el hueco.

Las cifras se calculan en la página. La traza sale de correr `aggregatePar`
sobre `1..8` con tres presets; el conteo de palabras, de partir la frase de la
sesión en los 49 cortes posibles y comparar cada resultado con el recorrido
secuencial.

## Las dos operaciones y el combinador que no cumple

### [aggregate](aggregate.html){ target=_blank rel=noopener }

Con umbral 2 el recorrido sobre `1..8` baja hasta ocho tramos de un elemento:
ocho aplicaciones de `seqop` y siete de `combop`. Subir el umbral a 8 no lo
deja sin partir. La guarda `j - i < umbralAgg` es estricta, así que un rango
que mide justo el umbral se parte una vez y queda un solo `combop`. El tercer
preset cambia `seqop` por el conteo de pares y devuelve 4 sobre el mismo
arreglo, con los mismos contadores de `combop` y de `parallel`.

Después entra la frase `el lenguaje funcional Scala combina datos y tareas`,
que tiene 50 caracteres y 8 palabras. De los 49 cortes posibles, 42 reproducen
ese conteo y 7 devuelven 7 palabras: son los que caen justo después de una
palabra, donde el bloque derecho empieza con espacio y el descuento sobra. Con
el umbral de la sesión, 256, la frase cabe entera en un tramo y `combinar` no
corre entre bloques. Por eso pasa el `assert` de clase. Bajando el umbral a 8,
el mismo texto devuelve 7 palabras con 7 aplicaciones de `combinar`.

La página también comprueba lo que sí se cumple: sobre los 1325 bloques que la
frase admite, `combinar(cero, b)` y `combinar(b, cero)` devuelven `b` sin un
solo fallo. El contraejemplo de la compatibilidad lo busca por fuerza bruta y
lo muestra con sus números. Cierra pidiendo el campo que falta en el `Conteo`,
el combinador correcto y la comprobación en los cortes donde el de la sesión
falla.
