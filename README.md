# Actividades interactivas

Las actividades que acompañan a los apuntes de los cursos: una página HTML por
actividad, con su JavaScript y su hoja de estilo, sin dependencias externas.

Viven aquí y no dentro de los apuntes porque el tema de una clase se repite cada
semestre y el número de clase no. La organización es por **curso y tema**:

```
ayg-puj/busqueda-binaria/buscar.html
estructuras-de-datos/lista-enlazada/insertar.html
comun/estilo.css        lo que comparten todos los cursos
flp/comun/mini-scheme.js   lo que comparte un curso
```

## Cómo se usan desde los apuntes

El repositorio de notas lo monta como submódulo en `docs/actividades/` y enlaza
cada actividad desde la página de ejercicios de la clase que toque ese semestre.
Una misma actividad la enlazan varios semestres.

## El enlace de vuelta

Cada actividad abre en una pestaña nueva y lleva arriba «Volver a los
ejercicios». Como no hay una página fija a la que volver, `comun/volver.js`
toma la del referente, que es la que enlazó la actividad. Si alguien entra
directo, quita el enlace.

Por eso las actividades se sirven desde el mismo origen que los apuntes: entre
dominios distintos el navegador recorta el referente y el enlace se pierde.

## El veredicto admite etiquetas

Las piezas compartidas de un curso, como `infra/comun/motor.js`, escriben la
caja de veredicto con `innerHTML`, de modo que un texto de retroalimentación
puede llevar `<code>` o `<b>`. Lo que cuesta encontrar es el caso contrario: un
signo menor que literal, como en `C(x) < C(y)`, se escribe `&lt;` o el
navegador se come lo que sigue.

## Cómo se nombra una actividad

El título dice el **tema**, nunca el curso ni el número de clase. Una actividad
sobre relajación de aristas se llama así y sirve igual en Árboles y Grafos este
semestre y el que viene; si el título dijera «AyG C13», el primer cambio de
cronograma la dejaría mintiendo. El curso ya está en la ruta, que es donde
corresponde.

Lo mismo vale por dentro: el texto de la actividad no menciona la sesión, ni
«lo que vimos en clase», ni el número del ejercicio.

## Al agregar una actividad, actualice la tabla

El catálogo de abajo es lo que permite reutilizar: antes de escribir una
actividad nueva se mira si el tema ya tiene una. **Toda actividad que entre al
repositorio se agrega a la tabla en el mismo commit.** Una que no está en la
tabla no existe para quien busca.

## Catálogo

Son 536 actividades. El enlace lleva al archivo; para verlas funcionando hay que
abrirlas desde el sitio de notas, porque el enlace de vuelta usa el referente.

### Árboles y Grafos — `ayg-puj`

| Tema | Actividad | Qué pide |
|---|---|---|
| `arboles-generalidades` | [`excentricidad`](ayg-puj/arboles-generalidades/excentricidad.html) | excentricidad de cada vértice, radio, diámetro y centro |
|  | [`propiedades`](ayg-puj/arboles-generalidades/propiedades.html) | decidir si un grafo es árbol y contar aristas, hojas y ciclos |
|  | [`raices`](ayg-puj/arboles-generalidades/raices.html) | el mismo árbol libre colgado de cada una de sus raíces |
|  | [`recorridos`](ayg-puj/arboles-generalidades/recorridos.html) | los cuatro recorridos y la reconstrucción con dos de ellos |
|  | [`recursion`](ayg-puj/arboles-generalidades/recursion.html) | contarNodos y altura con la pila de llamados a la vista |
|  | [`representaciones`](ayg-puj/arboles-generalidades/representaciones.html) | hijoIzq y hermanoDer: leerlos, llenarlos y ver el binario que forman |
| `bellman-ford-moore` | [`bellman`](ayg-puj/bellman-ford-moore/bellman.html) | Bellman-Ford |
|  | [`errores`](ayg-puj/bellman-ford-moore/errores.html) | Líneas cambiadas |
|  | [`moore`](ayg-puj/bellman-ford-moore/moore.html) | Moore |
|  | [`negativo`](ayg-puj/bellman-ford-moore/negativo.html) | Ciclo negativo |
|  | [`red`](ayg-puj/bellman-ford-moore/red.html) | La red |
| `busqueda-binaria` | [`biseccion`](ayg-puj/busqueda-binaria/biseccion.html) | el intervalo que encierra la respuesta |
|  | [`buscar`](ayg-puj/busqueda-binaria/buscar.html) | la ventana que se encoge |
|  | [`resolver`](ayg-puj/busqueda-binaria/resolver.html) | resolver un problema con bisección, paso a paso |
|  | [`turnos`](ayg-puj/busqueda-binaria/turnos.html) | plantear y correr la bisección sobre la respuesta, repartiendo textos entre empleados |
| `caminos-dag-dijkstra` | [`cual`](ayg-puj/caminos-dag-dijkstra/cual.html) | el algoritmo de caminos más cortos para cada escenario |
|  | [`dag`](ayg-puj/caminos-dag-dijkstra/dag.html) | topoSort y una pasada en orden topológico |
|  | [`dijkstra`](ayg-puj/caminos-dag-dijkstra/dijkstra.html) | Dijkstra con la cola de prioridad a la vista |
|  | [`negativos`](ayg-puj/caminos-dag-dijkstra/negativos.html) | dónde falla Dijkstra con pesos negativos |
| `caminos-minimos-generalidades` | [`amplitud`](ayg-puj/caminos-minimos-generalidades/amplitud.html) | Amplitud |
|  | [`distancias`](ayg-puj/caminos-minimos-generalidades/distancias.html) | Distancias |
|  | [`karistas`](ayg-puj/caminos-minimos-generalidades/karistas.html) | A lo sumo k aristas |
|  | [`problemas`](ayg-puj/caminos-minimos-generalidades/problemas.html) | Problemas |
|  | [`relajar`](ayg-puj/caminos-minimos-generalidades/relajar.html) | Relajación |
| `conectividad` | [`componentes`](ayg-puj/conectividad/componentes.html) | un recorrido por componente |
|  | [`conexo`](ayg-puj/conectividad/conexo.html) | conexo, débil o fuerte |
|  | [`cortes`](ayg-puj/conectividad/cortes.html) | puntos de articulación y puentes |
|  | [`errores`](ayg-puj/conectividad/errores.html) | tres fallas en Kosaraju |
|  | [`kosaraju`](ayg-puj/conectividad/kosaraju.html) | las dos pasadas |
|  | [`red`](ayg-puj/conectividad/red.html) | quince páginas y sus enlaces |
|  | [`tiempos`](ayg-puj/conectividad/tiempos.html) | los dos relojes y el orden por finalización |
|  | [`transpuesto`](ayg-puj/conectividad/transpuesto.html) | el grafo al revés y el grafo de componentes |
| `floyd-warshall` | [`camino`](ayg-puj/floyd-warshall/camino.html) | reconstruir el camino siguiendo nex |
|  | [`intermedios`](ayg-puj/floyd-warshall/intermedios.html) | qué parejas mejoran al permitir el vértice k |
|  | [`orden`](ayg-puj/floyd-warshall/orden.html) | seis órdenes de los tres ciclos |
|  | [`pasada`](ayg-puj/floyd-warshall/pasada.html) | el triple ciclo sobre la matriz |
| `grafos-de-estado` | [`capas`](ayg-puj/grafos-de-estado/capas.html) | los estados de cada capa del grafo |
|  | [`escenario`](ayg-puj/grafos-de-estado/escenario.html) | plantear un escenario nuevo como grafo de estado |
|  | [`estados`](ayg-puj/grafos-de-estado/estados.html) | la búsqueda en amplitud de The New Villa con máscaras |
|  | [`mario`](ayg-puj/grafos-de-estado/mario.html) | Super Mario con Dijkstra sobre los estados |
|  | [`mascaras`](ayg-puj/grafos-de-estado/mascaras.html) | operaciones con bits sobre las luces |
|  | [`transiciones`](ayg-puj/grafos-de-estado/transiciones.html) | qué transiciones son válidas y a qué estado llevan |
| `grafos-implicitos` | [`bosque`](ayg-puj/grafos-implicitos/bosque.html) | el peligro se calcula, no se lee |
|  | [`componentes`](ayg-puj/grafos-implicitos/componentes.html) | un recorrido por cada grupo |
|  | [`errores`](ayg-puj/grafos-implicitos/errores.html) | tres fallas sobre cuadrículas |
|  | [`estados`](ayg-puj/grafos-implicitos/estados.html) | cuando el vértice no es la celda |
|  | [`laberinto`](ayg-puj/grafos-implicitos/laberinto.html) | la cuadrícula como grafo |
|  | [`ruta`](ayg-puj/grafos-implicitos/ruta.html) | la ruta con menos saltos |
|  | [`zonas`](ayg-puj/grafos-implicitos/zonas.html) | plantear una rejilla con zonas prohibidas: marcar con la distancia y avanzar la cola |
| `invariantes` | [`burbuja`](ayg-puj/invariantes/burbuja.html) | un lema adentro, un teorema afuera |
|  | [`comprimir`](ayg-puj/invariantes/comprimir.html) | la lista que crece y el invariante que la sostiene |
|  | [`credito`](ayg-puj/invariantes/credito.html) | los invariantes de la mayor diferencia, UVa 11078 |
|  | [`mayores`](ayg-puj/invariantes/mayores.html) | dos variables que se sostienen entre sí |
|  | [`rotado`](ayg-puj/invariantes/rotado.html) | inventar el predicado |
|  | [`tramo`](ayg-puj/invariantes/tramo.html) | dos invariantes que se sostienen, UVa 507 |
| `logica` | [`equivalencias`](ayg-puj/logica/equivalencias.html) | decidir con la tabla de verdad si dos fórmulas son equivalentes |
|  | [`traducir`](ayg-puj/logica/traducir.html) | de la frase a la fórmula con cuantificadores |
| `orden-topologico-dfs-low` | [`cortesdfs`](ayg-puj/orden-topologico-dfs-low/cortesdfs.html) | puntos de articulación y puentes en una sola pasada |
|  | [`criterio`](ayg-puj/orden-topologico-dfs-low/criterio.html) | la comparación que decide |
|  | [`errores`](ayg-puj/orden-topologico-dfs-low/errores.html) | tres fallas en cortes y en Tarjan |
|  | [`low`](ayg-puj/orden-topologico-dfs-low/low.html) | el valor low de cada vértice |
|  | [`ordenes`](ayg-puj/orden-topologico-dfs-low/ordenes.html) | cuáles listas son órdenes topológicos |
|  | [`red`](ayg-puj/orden-topologico-dfs-low/red.html) | la fibra de un campus y sus puntos únicos de falla |
|  | [`tarjan`](ayg-puj/orden-topologico-dfs-low/tarjan.html) | una sola búsqueda, una pila |
|  | [`topodfs`](ayg-puj/orden-topologico-dfs-low/topodfs.html) | el orden topológico con la profundidad |
| `orden-topologico-kahn` | [`ciclo`](ayg-puj/orden-topologico-kahn/ciclo.html) | cuando la cola se vacía antes |
|  | [`errores`](ayg-puj/orden-topologico-kahn/errores.html) | tres fallas en Kahn |
|  | [`grados`](ayg-puj/orden-topologico-kahn/grados.html) | cuántas flechas llegan |
|  | [`grande`](ayg-puj/orden-topologico-kahn/grande.html) | catorce módulos |
|  | [`kahn`](ayg-puj/orden-topologico-kahn/kahn.html) | la cola de fuentes |
|  | [`marcas`](ayg-puj/orden-topologico-kahn/marcas.html) | los colores y los tiempos del DFS |
|  | [`ordenes`](ayg-puj/orden-topologico-kahn/ordenes.html) | cuáles listas sirven |
|  | [`tareas`](ayg-puj/orden-topologico-kahn/tareas.html) | de la entrada al grafo |
|  | [`variantes`](ayg-puj/orden-topologico-kahn/variantes.html) | cola, pila y la fuente menor |
| `puentes-y-articulaciones` | [`arbolpuentes`](ayg-puj/puentes-y-articulaciones/arbolpuentes.html) | el árbol de puentes paso a paso |
|  | [`atacar`](ayg-puj/puentes-y-articulaciones/atacar.html) | leer el enunciado y decidir por dónde se corta |
|  | [`capital`](ayg-puj/puentes-y-articulaciones/capital.html) | las candidatas a capital |
|  | [`errores`](ayg-puj/puentes-y-articulaciones/errores.html) | tres líneas cambiadas en los cortes |
|  | [`interplanetary`](ayg-puj/puentes-y-articulaciones/interplanetary.html) | el recorrido que sube de influencia |
|  | [`orientar`](ayg-puj/puentes-y-articulaciones/orientar.html) | las calles de una ciudad, UVa 610 |
|  | [`paloma`](ayg-puj/puentes-y-articulaciones/paloma.html) | el valor de cada estación, UVa 10765 |
|  | [`recuento`](ayg-puj/puentes-y-articulaciones/recuento.html) | low, puntos de articulación y puentes |
| `recurrencias` | [`arbol`](ayg-puj/recurrencias/arbol.html) | el costo de una recurrencia, nivel por nivel |
| `recursion` | [`factorial`](ayg-puj/recursion/factorial.html) | los invariantes son suyos |
|  | [`grey`](ayg-puj/recursion/grey.html) | el bit de cada nivel sin construir la lista |
|  | [`mezclar`](ayg-puj/recursion/mezclar.html) | dos tramos ordenados en uno |
|  | [`movil`](ayg-puj/recursion/movil.html) | leer el submóvil entero aunque ya diga NO |
|  | [`ordenar`](ayg-puj/recursion/ordenar.html) | bajar partiendo, subir mezclando |
|  | [`sumar`](ayg-puj/recursion/sumar.html) | descubra los invariantes |
| `representaciones-y-recorridos` | [`amplitud`](ayg-puj/representaciones-y-recorridos/amplitud.html) | el vértice más lejano |
|  | [`colores`](ayg-puj/representaciones-y-recorridos/colores.html) | plantear y correr el recorrido en profundidad con dos colores |
|  | [`construir`](ayg-puj/representaciones-y-recorridos/construir.html) | las cuatro representaciones, a mano |
|  | [`consultas`](ayg-puj/representaciones-y-recorridos/consultas.html) | la misma pregunta, cuatro costos |
|  | [`costo`](ayg-puj/representaciones-y-recorridos/costo.html) | V + E contra V² |
|  | [`errores`](ayg-puj/representaciones-y-recorridos/errores.html) | encuentre la falla |
|  | [`marcar`](ayg-puj/representaciones-y-recorridos/marcar.html) | por qué el recorrido necesita la marca |
|  | [`profundidad`](ayg-puj/representaciones-y-recorridos/profundidad.html) | el nivel en el árbol de la búsqueda |

### Estructuras de Datos — `estructuras-de-datos`

| Tema | Actividad | Qué pide |
|---|---|---|
| `abstraccion-tad` | [`caja`](estructuras-de-datos/abstraccion-tad/caja.html) | abstracción de datos |
|  | [`contrato`](estructuras-de-datos/abstraccion-tad/contrato.html) | precondiciones y this |
| `arbol-binario` | [`contener`](estructuras-de-datos/arbol-binario/contener.html) | datos que se contienen: un organigrama en una lista |
|  | [`terminologia`](estructuras-de-datos/arbol-binario/terminologia.html) | vocabulario del árbol con raíz; primer hijo y hermano siguiente |
|  | [`vacios`](estructuras-de-datos/arbol-binario/vacios.html) | nodos y vacíos de un árbol binario, crearNodo |
| `arbol-binario-busqueda` | [`arreglo`](estructuras-de-datos/arbol-binario-busqueda/arreglo.html) | la búsqueda binaria de un arreglo ordenado y el árbol de sus comparaciones |
|   | [`borrar`](estructuras-de-datos/arbol-binario-busqueda/borrar.html) | una hoja, un nodo con un hijo y dos con dos hijos; el olvido de `raiz =` |
|   | [`buscar`](estructuras-de-datos/arbol-binario-busqueda/buscar.html) | comparaciones, marcos de la recursiva y vueltas de `buscarIterativa` |
|   | [`esabb`](estructuras-de-datos/arbol-binario-busqueda/esabb.html) | cuatro árboles para decidir si son ABB y el inorden que delata al que falla |
|   | [`forma`](estructuras-de-datos/arbol-binario-busqueda/forma.html) | la altura según el orden de llegada y las cotas de h |
|   | [`insertar`](estructuras-de-datos/arbol-binario-busqueda/insertar.html) | el preorden y la altura que deja cada orden de inserción |
|   | [`preorden`](estructuras-de-datos/arbol-binario-busqueda/preorden.html) | del preorden al posorden, con el sucesor frente al predecesor |
|   | [`rango`](estructuras-de-datos/arbol-binario-busqueda/rango.html) | `esABBHijos` frente a `esABB` y el rango que hereda cada nodo |
|   | [`recorte`](estructuras-de-datos/arbol-binario-busqueda/recorte.html) | `contarRango` y `kEsimo`, y los subárboles que se saltan |
|   | [`reenganche`](estructuras-de-datos/arbol-binario-busqueda/reenganche.html) | qué asignación de `insertar` cambia de verdad un puntero |
|   | [`situaciones`](estructuras-de-datos/arbol-binario-busqueda/situaciones.html) | qué cobra el ABB en cada caso y cuándo le gana un arreglo ordenado |
| `ciclos-dependientes-sumatorias` | [`contar_incluida`](estructuras-de-datos/ciclos-dependientes-sumatorias/contar_incluida.html) | contador de pasos |
|  | [`feynman`](estructuras-de-datos/ciclos-dependientes-sumatorias/feynman.html) | cuántos cuadrados caben y cuántas vueltas da el triple ciclo |
|  | [`potencias`](estructuras-de-datos/ciclos-dependientes-sumatorias/potencias.html) | contador de pasos |
|  | [`suma_parejas`](estructuras-de-datos/ciclos-dependientes-sumatorias/suma_parejas.html) | contador de pasos |
|  | [`triangulo`](estructuras-de-datos/ciclos-dependientes-sumatorias/triangulo.html) | contador de pasos |
| `claves-compuestas` | [`comparador`](estructuras-de-datos/claves-compuestas/comparador.html) | un comparador para Persona |
|  | [`hash-persona`](estructuras-de-datos/claves-compuestas/hash-persona.html) | funciones hash para Persona |
| `cola-implementacion` | [`costoscola`](estructuras-de-datos/cola-implementacion/costoscola.html) | lo que cobra cada operación |
|  | [`dosextremos`](estructuras-de-datos/cola-implementacion/dosextremos.html) | la cola necesita los dos extremos |
|  | [`encolar`](estructuras-de-datos/cola-implementacion/encolar.html) | la cola sobre la lista enlazada |
|  | [`residuo`](estructuras-de-datos/cola-implementacion/residuo.html) | la cola que ya tienen |
|  | [`vaciar`](estructuras-de-datos/cola-implementacion/vaciar.html) | sin la lista de por medio |
| `cola-prioridad` | [`contrato`](estructuras-de-datos/cola-prioridad/contrato.html) | lo que promete el TAD: operaciones, precondición, eventos y los k mayores |
|  | [`priority-queue`](estructuras-de-datos/cola-prioridad/priority-queue.html) | push, top y pop, un comparador al revés y registros con desempate |
| `contenedor-map` | [`combinacion`](estructuras-de-datos/contenedor-map/combinacion.html) | una combinación como clave |
|  | [`consultar`](estructuras-de-datos/contenedor-map/consultar.html) | consultar y eliminar |
|  | [`corchetes`](estructuras-de-datos/contenedor-map/corchetes.html) | insertar con corchetes |
|  | [`elegir`](estructuras-de-datos/contenedor-map/elegir.html) | tabla hash o map |
|  | [`orden`](estructuras-de-datos/contenedor-map/orden.html) | orden de las claves |
|  | [`palabras`](estructuras-de-datos/contenedor-map/palabras.html) | contar palabras |
| `contenedor-set` | [`bordes`](estructuras-de-datos/contenedor-set/bordes.html) | `lower_bound`, `upper_bound`, el anterior y los intervalos |
|   | [`compuestas`](estructuras-de-datos/contenedor-set/compuestas.html) | un `set<string>` para palabras compuestas, UVa 10391 |
|   | [`elegir`](estructuras-de-datos/contenedor-set/elegir.html) | `set`, `map`, `unordered_map` o un `vector` ordenado |
|   | [`operaciones`](estructuras-de-datos/contenedor-set/operaciones.html) | `count`, `find`, `++it` y `erase` en un programa con `set<int>` |
| `contenedor-unordered-map` | [`cubetas`](estructuras-de-datos/contenedor-unordered-map/cubetas.html) | cubetas y recorrido |
|  | [`elegir`](estructuras-de-datos/contenedor-unordered-map/elegir.html) | map o unordered_map |
|  | [`rehash`](estructuras-de-datos/contenedor-unordered-map/rehash.html) | factor de carga y rehash |
| `contenedores-list-deque-stack-queue` | [`bloques`](estructuras-de-datos/contenedores-list-deque-stack-queue/bloques.html) | deque: bloques y mapa |
|  | [`debajo`](estructuras-de-datos/contenedores-list-deque-stack-queue/debajo.html) | stack y queue: lo que va debajo |
|  | [`dosclases`](estructuras-de-datos/contenedores-list-deque-stack-queue/dosclases.html) | Escoger por el costo: una fila o dos colas |
|  | [`empalmar`](estructuras-de-datos/contenedores-list-deque-stack-queue/empalmar.html) | list: splice y sort |
|  | [`escoger`](estructuras-de-datos/contenedores-list-deque-stack-queue/escoger.html) | Cuál escoger |
|  | [`invalidar`](estructuras-de-datos/contenedores-list-deque-stack-queue/invalidar.html) | deque: lo que sigue valiendo |
|  | [`iterador`](estructuras-de-datos/contenedores-list-deque-stack-queue/iterador.html) | list: un iterador que no se pierde |
|  | [`ladocorto`](estructuras-de-datos/contenedores-list-deque-stack-queue/ladocorto.html) | deque: el lado más corto |
|  | [`miembros`](estructuras-de-datos/contenedores-list-deque-stack-queue/miembros.html) | list: unique, remove, reverse y merge |
|  | [`mitad`](estructuras-de-datos/contenedores-list-deque-stack-queue/mitad.html) | Medir: insertar en la mitad |
|  | [`traducir`](estructuras-de-datos/contenedores-list-deque-stack-queue/traducir.html) | Lo que ya está construido: del TAD a la biblioteca |
|  | [`vaciar`](estructuras-de-datos/contenedores-list-deque-stack-queue/vaciar.html) | Medir: vaciar por el frente |
| `ejercicios-complejidad` | [`combinado`](estructuras-de-datos/ejercicios-complejidad/combinado.html) | ¿cuál bloque manda? |
|  | [`mitades`](estructuras-de-datos/ejercicios-complejidad/mitades.html) | contador de pasos |
|  | [`paso_grande`](estructuras-de-datos/ejercicios-complejidad/paso_grande.html) | contador de pasos |
|  | [`tamano`](estructuras-de-datos/ejercicios-complejidad/tamano.html) | ¿de qué depende? |
|  | [`todos_positivos`](estructuras-de-datos/ejercicios-complejidad/todos_positivos.html) | mejor y peor caso |
| `ejercicios-tad-lista-pila-cola` | [`cola`](estructuras-de-datos/ejercicios-tad-lista-pila-cola/cola.html) | ejercicios con los TAD |
|  | [`costos`](estructuras-de-datos/ejercicios-tad-lista-pila-cola/costos.html) | ejercicios con los TAD |
|  | [`dospilas`](estructuras-de-datos/ejercicios-tad-lista-pila-cola/dospilas.html) | ejercicios con los TAD |
|  | [`lista`](estructuras-de-datos/ejercicios-tad-lista-pila-cola/lista.html) | ejercicios con los TAD |
|  | [`pila`](estructuras-de-datos/ejercicios-tad-lista-pila-cola/pila.html) | ejercicios con los TAD |
| `heapsort` | [`construir`](estructuras-de-datos/heapsort/construir.html) | bajar desde n / 2 − 1 hasta la raíz, y por qué cuesta Θ(n) |
|  | [`ordenar`](estructuras-de-datos/heapsort/ordenar.html) | el máximo a a[fin], dos rondas a mano y las claves iguales |
| `implementaciones-y-quicksort` | [`caminar`](estructuras-de-datos/implementaciones-y-quicksort/caminar.html) | las tres implementaciones enlazadas |
|  | [`comparaciones`](estructuras-de-datos/implementaciones-y-quicksort/comparaciones.html) | lo que cuesta quicksort |
|  | [`concatenar`](estructuras-de-datos/implementaciones-y-quicksort/concatenar.html) | ejercicios sobre las implementaciones |
|  | [`libre`](estructuras-de-datos/implementaciones-y-quicksort/libre.html) | particionar su propio arreglo |
|  | [`particionar`](estructuras-de-datos/implementaciones-y-quicksort/particionar.html) | pagar al partir |
|  | [`peorcaso`](estructuras-de-datos/implementaciones-y-quicksort/peorcaso.html) | lo que cuesta quicksort |
|  | [`rotar`](estructuras-de-datos/implementaciones-y-quicksort/rotar.html) | ejercicios sobre las implementaciones |
|  | [`zonas`](estructuras-de-datos/implementaciones-y-quicksort/zonas.html) | las cuatro zonas de particionar |
| `introduccion-complejidad` | [`corte`](estructuras-de-datos/introduccion-complejidad/corte.html) | buscar el último cero: mejor y peor caso, y cuál se reporta |
|  | [`cortocircuito`](estructuras-de-datos/introduccion-complejidad/cortocircuito.html) | cuántas veces se evalúa cada lado de `&&` y de `\|\|` |
|  | [`cuadrados`](estructuras-de-datos/introduccion-complejidad/cuadrados.html) | un ciclo con `<=` desde 1, línea por línea, y T(m) |
|  | [`parejas`](estructuras-de-datos/introduccion-complejidad/parejas.html) | dos ciclos anidados de tamaños n y m |
|  | [`rango`](estructuras-de-datos/introduccion-complejidad/rango.html) | dos `if` dentro del ciclo: T en el mejor y el peor caso |
|  | [`reloj`](estructuras-de-datos/introduccion-complejidad/reloj.html) | lo que mide `time` y por qué no mide el algoritmo |
| `lenguajes-y-paradigmas` | [`bordes`](estructuras-de-datos/lenguajes-y-paradigmas/bordes.html) | los bordes de los enteros de C y el mismo cálculo en Python |
|  | [`paradigmas`](estructuras-de-datos/lenguajes-y-paradigmas/paradigmas.html) | una traza imperativa, una sustitución en Scheme y el estado de una clase |
|  | [`sintaxis`](estructuras-de-datos/lenguajes-y-paradigmas/sintaxis.html) | tokens, identificadores válidos y una regla en BNF |
|  | [`traduccion`](estructuras-de-datos/lenguajes-y-paradigmas/traduccion.html) | intérprete y compilador: cuándo aparece el error y cuánto cuesta |
| `lista-enlazada` | [`agregar`](estructuras-de-datos/lista-enlazada/agregar.html) | la lista enlazada |
|  | [`corrimientos`](estructuras-de-datos/lista-enlazada/corrimientos.html) | la lista enlazada |
|  | [`costos`](estructuras-de-datos/lista-enlazada/costos.html) | la lista enlazada |
|  | [`enlazada`](estructuras-de-datos/lista-enlazada/enlazada.html) | la lista enlazada |
|  | [`insertion`](estructuras-de-datos/lista-enlazada/insertion.html) | la lista enlazada |
|  | [`nodos`](estructuras-de-datos/lista-enlazada/nodos.html) | la lista enlazada |
| `lista-enlazada-variantes` | [`circular`](estructuras-de-datos/lista-enlazada-variantes/circular.html) | la cadena que se cierra |
|  | [`desenlazar`](estructuras-de-datos/lista-enlazada-variantes/desenlazar.html) | el nodo que mira atrás |
|  | [`ladocorto`](estructuras-de-datos/lista-enlazada-variantes/ladocorto.html) | la mitad del camino |
|  | [`mezclar`](estructuras-de-datos/lista-enlazada-variantes/mezclar.html) | ordenar partiendo y mezclando |
|  | [`variantes`](estructuras-de-datos/lista-enlazada-variantes/variantes.html) | lo que cobra cada implementación |
| `matrices` | [`acumulados`](estructuras-de-datos/matrices/acumulados.html) | la suma de un rectángulo con cuatro términos, UVa 108 |
| `memoria-en-c` | [`dos_punteros`](estructuras-de-datos/memoria-en-c/dos_punteros.html) | valores contra direcciones |
|  | [`errores`](estructuras-de-datos/memoria-en-c/errores.html) | el fragmento que compila y falla |
|  | [`punteros`](estructuras-de-datos/memoria-en-c/punteros.html) | la primera traza |
| `monticulo` | [`completo`](estructuras-de-datos/monticulo/completo.html) | el árbol completo en un arreglo, padre e hijos desde 0 |
|  | [`costos`](estructuras-de-datos/monticulo/costos.html) | la altura y cuántos intercambios hace cada operación |
|  | [`cuales`](estructuras-de-datos/monticulo/cuales.html) | forma y orden: cuáles arreglos son montículos de máximos |
|  | [`errores`](estructuras-de-datos/monticulo/errores.html) | bajar con el primer hijo mayor, el padre en `i / 2` y extraer con hueco |
|  | [`extraer`](estructuras-de-datos/monticulo/extraer.html) | extraer el máximo bajando, el empate y el error de un solo hijo |
|  | [`insertar`](estructuras-de-datos/monticulo/insertar.html) | insertar subiendo, con el árbol y el arreglo en cada intercambio |
|  | [`urgente`](estructuras-de-datos/monticulo/urgente.html) | atender al más urgente con un arreglo, uno ordenado o un `set` |
| `notacion-o` | [`escalera`](estructuras-de-datos/notacion-o/escalera.html) | clases de crecimiento |
|  | [`testigos`](estructuras-de-datos/notacion-o/testigos.html) | la notación O |
| `paso-por-referencia` | [`objetos`](estructuras-de-datos/paso-por-referencia/objetos.html) | repaso de POO |
|  | [`trazas`](estructuras-de-datos/paso-por-referencia/trazas.html) | paso de parámetros |
| `pila-implementacion` | [`apilar`](estructuras-de-datos/pila-implementacion/apilar.html) | la pila sobre la lista enlazada |
|  | [`cima`](estructuras-de-datos/pila-implementacion/cima.html) | sin la lista de por medio |
|  | [`costos`](estructuras-de-datos/pila-implementacion/costos.html) | lo que cobra cada operación |
|  | [`cuantas`](estructuras-de-datos/pila-implementacion/cuantas.html) | cuántas secuencias imprime UVa 732 |
|  | [`extremo`](estructuras-de-datos/pila-implementacion/extremo.html) | una pila es una lista por un solo extremo |
|  | [`jugadas`](estructuras-de-datos/pila-implementacion/jugadas.html) | qué jugadas se pueden en UVa 732 |
|  | [`retroceso`](estructuras-de-datos/pila-implementacion/retroceso.html) | el recorrido de UVa 732 estado por estado |
|  | [`tope`](estructuras-de-datos/pila-implementacion/tope.html) | la pila que ya tienen |
| `punteros-arreglos` | [`aritmetica`](estructuras-de-datos/punteros-arreglos/aritmetica.html) | punteros y arreglos |
|  | [`rowmajor`](estructuras-de-datos/punteros-arreglos/rowmajor.html) | la tabla en una sola calle |
| `proceso-de-compilacion` | [`etapas`](estructuras-de-datos/proceso-de-compilacion/etapas.html) | lo que deja cada etapa con `-E`, `-S` y `-c` |
|  | [`fases`](estructuras-de-datos/proceso-de-compilacion/fases.html) | en qué fase se detiene cada programa roto |
| `recorridos-arreglos` | [`maximo-acumulado`](estructuras-de-datos/recorridos-arreglos/maximo-acumulado.html) | la mayor diferencia en un solo recorrido, UVa 11078 |
|  | [`mejor-tramo`](estructuras-de-datos/recorridos-arreglos/mejor-tramo.html) | el mejor tramo: sigue o se reinicia, UVa 507 |
| `recorridos-arbol` | [`columnas`](estructuras-de-datos/recorridos-arbol/columnas.html) | un árbol en preorden con sus vacíos, UVa 699 |
|  | [`expresion`](estructuras-de-datos/recorridos-arbol/expresion.html) | el árbol de una expresión: prefija, postfija y evaluar |
|  | [`liberar`](estructuras-de-datos/recorridos-arbol/liberar.html) | el orden de los delete y las versiones que borran antes |
|  | [`pila`](estructuras-de-datos/recorridos-arbol/pila.html) | preordenPila, inordenPila y posordenPila vuelta por vuelta |
|  | [`predecir`](estructuras-de-datos/recorridos-arbol/predecir.html) | preorden, inorden y posorden |
|  | [`reconstruir`](estructuras-de-datos/recorridos-arbol/reconstruir.html) | reconstruir un árbol desde preorden e inorden |
| `recursion-arboles` | [`casobase`](estructuras-de-datos/recursion-arboles/casobase.html) | el caso base: el producto de un árbol en cuatro versiones |
|  | [`costos`](estructuras-de-datos/recursion-arboles/costos.html) | llamadas, altura y marcos; la pila de 1 MB |
|  | [`llamadas`](estructuras-de-datos/recursion-arboles/llamadas.html) | la pila de llamadas de una función recursiva sobre un árbol |
| `repaso-programacion` | [`advertencias`](estructuras-de-datos/repaso-programacion/advertencias.html) | una asignación dentro de un `if` y lo que dice `-Wall -Wextra` |
|  | [`archivo`](estructuras-de-datos/repaso-programacion/archivo.html) | entrada y salida con `<` y `>`, y el salto de línea que compara el juez |
|  | [`compilar`](estructuras-de-datos/repaso-programacion/compilar.html) | lo que deja `g++ -o` y por qué hace falta `./` |
|  | [`menor`](estructuras-de-datos/repaso-programacion/menor.html) | el menor de cuatro y lo que rompe encadenar con `else if` |
|  | [`reglas`](estructuras-de-datos/repaso-programacion/reglas.html) | buscar sin `break` y con un solo `return` |
|  | [`traza`](estructuras-de-datos/repaso-programacion/traza.html) | el mínimo y la suma de seis notas, vuelta por vuelta |
| `stl-contenedores` | [`algoritmos`](estructuras-de-datos/stl-contenedores/algoritmos.html) | la STL de C++ |
|  | [`cadena`](estructuras-de-datos/stl-contenedores/cadena.html) | la STL de C++ |
|  | [`contenedores`](estructuras-de-datos/stl-contenedores/contenedores.html) | la STL de C++ |
|  | [`costos`](estructuras-de-datos/stl-contenedores/costos.html) | la STL de C++ |
|  | [`vector`](estructuras-de-datos/stl-contenedores/vector.html) | la STL de C++ |
| `stl-iteradores-algoritmos` | [`borrar`](estructuras-de-datos/stl-iteradores-algoritmos/borrar.html) | iteradores y algoritmos de la STL |
|  | [`buscar`](estructuras-de-datos/stl-iteradores-algoritmos/buscar.html) | iteradores y algoritmos de la STL |
|  | [`costos`](estructuras-de-datos/stl-iteradores-algoritmos/costos.html) | iteradores y algoritmos de la STL |
|  | [`ejercicios`](estructuras-de-datos/stl-iteradores-algoritmos/ejercicios.html) | iteradores y algoritmos de la STL |
|  | [`iterador`](estructuras-de-datos/stl-iteradores-algoritmos/iterador.html) | iteradores y algoritmos de la STL |
| `tabla-direccionamiento-directo` | [`banderas`](estructuras-de-datos/tabla-direccionamiento-directo/banderas.html) | banderas para los repetidos |
|  | [`casillas`](estructuras-de-datos/tabla-direccionamiento-directo/casillas.html) | la clave dice la casilla |
|  | [`contar`](estructuras-de-datos/tabla-direccionamiento-directo/contar.html) | contadores en las casillas y lo que ocupa la tabla |
|  | [`costos`](estructuras-de-datos/tabla-direccionamiento-directo/costos.html) | lo que cobra la tabla directa y cuándo sirve |
| `tabla-hash` | [`buscar`](estructuras-de-datos/tabla-hash/buscar.html) | buscar y eliminar |
|  | [`cadenas`](estructuras-de-datos/tabla-hash/cadenas.html) | el valor hash de una cadena |
|  | [`carga`](estructuras-de-datos/tabla-hash/carga.html) | factor de carga y peor caso |
|  | [`casilla`](estructuras-de-datos/tabla-hash/casilla.html) | la casilla de cada clave |
|  | [`encadenar`](estructuras-de-datos/tabla-hash/encadenar.html) | insertar con encadenamiento |
|  | [`escoger`](estructuras-de-datos/tabla-hash/escoger.html) | escoger m |
|  | [`multiplicacion`](estructuras-de-datos/tabla-hash/multiplicacion.html) | el método de la multiplicación |
|  | [`negativos`](estructuras-de-datos/tabla-hash/negativos.html) | claves negativas |
|  | [`universo`](estructuras-de-datos/tabla-hash/universo.html) | pocas claves, universo enorme |
| `tad-lista-pila-cola` | [`cola`](estructuras-de-datos/tad-lista-pila-cola/cola.html) | TAD Lista, Pila y Cola |
|  | [`disciplinas`](estructuras-de-datos/tad-lista-pila-cola/disciplinas.html) | TAD Lista, Pila y Cola |
|  | [`juntos`](estructuras-de-datos/tad-lista-pila-cola/juntos.html) | TAD Lista, Pila y Cola |
|  | [`lista`](estructuras-de-datos/tad-lista-pila-cola/lista.html) | TAD Lista, Pila y Cola |
|  | [`pila`](estructuras-de-datos/tad-lista-pila-cola/pila.html) | TAD Lista, Pila y Cola |

### Fundamentos de Análisis y Diseño de Algoritmos — `fada`

| Tema | Actividad | Qué pide |
|---|---|---|
| `arbol-rojinegro` | [`alturanegra`](fada/arbol-rojinegro/alturanegra.html) | la altura negra, el camino largo frente al corto y la cota 2 log₂(n + 1) |
|   | [`casos`](fada/arbol-rojinegro/casos.html) | qué caso de la inserción toca según el padre, el tío y la forma |
|   | [`dentromap`](fada/arbol-rojinegro/dentromap.html) | el `map` como rojinegro: el recorrido en inorden y `++it` al sucesor |
|   | [`insertar`](fada/arbol-rojinegro/insertar.html) | nueve claves en un rojinegro vacío, caso por caso, contra el ABB |
|   | [`reconstruir`](fada/arbol-rojinegro/reconstruir.html) | claves en orden y lo que cobra reconstruir el árbol balanceado |
|   | [`reglas`](fada/arbol-rojinegro/reglas.html) | cinco árboles coloreados y la regla que rompe cada uno |
|   | [`rotar`](fada/arbol-rojinegro/rotar.html) | los tres enlaces de una rotación y el inorden que se conserva |

### Interpretación y Compilación de Lenguajes — `flp`

| Tema | Actividad | Qué pide |
|---|---|---|
| `asignacion-y-paso-por-referencia` | [`alias`](flp/asignacion-y-paso-por-referencia/alias.html) | Alias con paso por referencia |
|  | [`almacen`](flp/asignacion-y-paso-por-referencia/almacen.html) | El almacén |
|  | [`almacen-codigo`](flp/asignacion-y-paso-por-referencia/almacen-codigo.html) | El almacén en código |
|  | [`ambiente`](flp/asignacion-y-paso-por-referencia/ambiente.html) | El ambiente que liga nombres a referencias |
|  | [`cierre`](flp/asignacion-y-paso-por-referencia/cierre.html) | Cierre: un intérprete con almacén |
|  | [`compartir`](flp/asignacion-y-paso-por-referencia/compartir.html) | Clausuras que comparten estado |
|  | [`dibujar`](flp/asignacion-y-paso-por-referencia/dibujar.html) | Dibujar la cadena con celdas |
|  | [`dibujar-explicitas`](flp/asignacion-y-paso-por-referencia/dibujar-explicitas.html) | Dibujar la cadena con referencias explícitas |
|  | [`dibujar-referencia`](flp/asignacion-y-paso-por-referencia/dibujar-referencia.html) | Dibujar la cadena con paso por referencia |
|  | [`efecto`](flp/asignacion-y-paso-por-referencia/efecto.html) | Valor y efecto |
|  | [`explicitas`](flp/asignacion-y-paso-por-referencia/explicitas.html) | Referencias explícitas |
|  | [`gramatica`](flp/asignacion-y-paso-por-referencia/gramatica.html) | Las producciones de set y begin |
|  | [`letrec-celdas`](flp/asignacion-y-paso-por-referencia/letrec-celdas.html) | letrec con referencias |
|  | [`operando`](flp/asignacion-y-paso-por-referencia/operando.html) | El paso por referencia en código |
|  | [`orden`](flp/asignacion-y-paso-por-referencia/orden.html) | El orden de evaluación |
|  | [`politicas`](flp/asignacion-y-paso-por-referencia/politicas.html) | Por valor y por referencia |
|  | [`reglas`](flp/asignacion-y-paso-por-referencia/reglas.html) | Las cláusulas de la asignación |
|  | [`trazas`](flp/asignacion-y-paso-por-referencia/trazas.html) | Trazas con asignación |
| `datatypes-y-arboles-sintaxis-abstracta` | [`arboles`](flp/datatypes-y-arboles-sintaxis-abstracta/arboles.html) | ¿Cuál árbol es? |
|  | [`cases`](flp/datatypes-y-arboles-sintaxis-abstracta/cases.html) | Recorrer con cases |
|  | [`construir`](flp/datatypes-y-arboles-sintaxis-abstracta/construir.html) | Construir el árbol a mano |
|  | [`datatype`](flp/datatypes-y-arboles-sintaxis-abstracta/datatype.html) | ¿Compila este datatype? |
|  | [`declarar`](flp/datatypes-y-arboles-sintaxis-abstracta/declarar.html) | Escribir el datatype |
|  | [`desde-arbol`](flp/datatypes-y-arboles-sintaxis-abstracta/desde-arbol.html) | Del árbol a la gramática |
|  | [`evaluar`](flp/datatypes-y-arboles-sintaxis-abstracta/evaluar.html) | Evaluar y reescribir |
|  | [`gramatica`](flp/datatypes-y-arboles-sintaxis-abstracta/gramatica.html) | ¿Cuál datatype le corresponde? |
|  | [`lista`](flp/datatypes-y-arboles-sintaxis-abstracta/lista.html) | Leer el programa como lista |
|  | [`parsear`](flp/datatypes-y-arboles-sintaxis-abstracta/parsear.html) | Parser y unparser con sintaxis infija |
|  | [`parser`](flp/datatypes-y-arboles-sintaxis-abstracta/parser.html) | Parser y unparser de comandos |
| `induccion-y-recursion` | [`alcance`](flp/induccion-y-recursion/alcance.html) | Declaración, referencia y alcance |
|  | [`bnf`](flp/induccion-y-recursion/bnf.html) | Gramáticas BNF |
|  | [`condicionales`](flp/induccion-y-recursion/condicionales.html) | if y cond |
|  | [`induccion`](flp/induccion-y-recursion/induccion.html) | Especificación inductiva de datos |
|  | [`ligaduras`](flp/induccion-y-recursion/ligaduras.html) | let, let* y letrec |
|  | [`locales`](flp/induccion-y-recursion/locales.html) | Ligaduras locales al recorrer la gramática |
|  | [`prefija`](flp/induccion-y-recursion/prefija.html) | Notación prefija y definiciones |
|  | [`reconocedores`](flp/induccion-y-recursion/reconocedores.html) | De las reglas al reconocedor |
|  | [`recorridos`](flp/induccion-y-recursion/recorridos.html) | Recorrer siguiendo la gramática |
|  | [`recursion`](flp/induccion-y-recursion/recursion.html) | Recursión lineal y recursión de cola |
|  | [`repl`](flp/induccion-y-recursion/repl.html) | escribir y correr |
|  | [`simbolicas`](flp/induccion-y-recursion/simbolicas.html) | Listas simbólicas y procedimientos como valores |
| `procedimientos-recursivos-letrec` | [`cierre`](flp/procedimientos-recursivos-letrec/cierre.html) | Contar consultas y extender el lenguaje |
|  | [`dibujar`](flp/procedimientos-recursivos-letrec/dibujar.html) | Dibujar la cadena con un marco recursivo |
|  | [`diferida`](flp/procedimientos-recursivos-letrec/diferida.html) | Cuándo nace la clausura |
|  | [`encuentra`](flp/procedimientos-recursivos-letrec/encuentra.html) | El procedimiento que no se encuentra a sí mismo |
|  | [`gramatica`](flp/procedimientos-recursivos-letrec/gramatica.html) | La producción de letrec |
|  | [`listas`](flp/procedimientos-recursivos-letrec/listas.html) | El ambiente recursivo con listas etiquetadas |
|  | [`marco`](flp/procedimientos-recursivos-letrec/marco.html) | El ambiente extendido recursivo |
|  | [`mutua`](flp/procedimientos-recursivos-letrec/mutua.html) | Recursión mutua |
|  | [`trazas`](flp/procedimientos-recursivos-letrec/trazas.html) | La traza de una recursión |
| `procedimientos-y-alcance-estatico` | [`alcance`](flp/procedimientos-y-alcance-estatico/alcance.html) | Alcance estático y alcance dinámico |
|  | [`cadena`](flp/procedimientos-y-alcance-estatico/cadena.html) | La cadena de ambientes |
|  | [`clausuras`](flp/procedimientos-y-alcance-estatico/clausuras.html) | Procedimientos y clausuras |
|  | [`condicional`](flp/procedimientos-y-alcance-estatico/condicional.html) | El condicional y su regla |
|  | [`dibujar`](flp/procedimientos-y-alcance-estatico/dibujar.html) | Dibujar la cadena de ambientes |
|  | [`falta`](flp/procedimientos-y-alcance-estatico/falta.html) | Qué le falta al evaluador |
|  | [`ligaduras`](flp/procedimientos-y-alcance-estatico/ligaduras.html) | Varias ligaduras a la vez |
|  | [`procedimientos`](flp/procedimientos-y-alcance-estatico/procedimientos.html) | Procedimientos en acción |
| `proceso-del-interpretador` | [`ambientes`](flp/proceso-del-interpretador/ambientes.html) | La ligadura local |
|  | [`compilado`](flp/proceso-del-interpretador/compilado.html) | Interpretar o compilar |
|  | [`etapas`](flp/proceso-del-interpretador/etapas.html) | Del texto al resultado |
|  | [`simulador`](flp/proceso-del-interpretador/simulador.html) | El interpretador por dentro |
|  | [`sllgen`](flp/proceso-del-interpretador/sllgen.html) | Leer una especificación de SLLGEN |
|  | [`tokens`](flp/proceso-del-interpretador/tokens.html) | Lo que ve el scanner |
|  | [`traza`](flp/proceso-del-interpretador/traza.html) | El reparto del trabajo al evaluar |
|  | [`valores`](flp/proceso-del-interpretador/valores.html) | Los valores del lenguaje y el punto de entrada |
| `tad-y-ambientes` | [`ambiente`](flp/tad-y-ambientes/ambiente.html) | Predecir apply-env |
|  | [`arreglar`](flp/tad-y-ambientes/arreglar.html) | Arreglar el cliente |
|  | [`bignum`](flp/tad-y-ambientes/bignum.html) | Bignum en base 10 |
|  | [`cliente`](flp/tad-y-ambientes/cliente.html) | ¿Sobrevive el cliente? |
|  | [`cola`](flp/tad-y-ambientes/cola.html) | El cliente una sola vez |
|  | [`contrato`](flp/tad-y-ambientes/contrato.html) | ¿Cumple el contrato? |
|  | [`env-clientes`](flp/tad-y-ambientes/env-clientes.html) | Clientes del ambiente |
|  | [`valor`](flp/tad-y-ambientes/valor.html) | ¿Cuánto vale este dato? |

### Infraestructuras Paralelas y Distribuidas — `infra`

| Tema | Actividad | Qué pide |
|---|---|---|
| `docker-compose` | [`anatomia`](infra/docker-compose/anatomia.html) | las cuatro secciones de raíz y la referencia sin definición |
|  | [`de-run-a-compose`](infra/docker-compose/de-run-a-compose.html) | qué clave reemplaza a cada bandera y qué publica puerto |
|  | [`depends-on`](infra/docker-compose/depends-on.html) | las tres condiciones y lo que no espera por sí solo |
|  | [`escalado`](infra/docker-compose/escalado.html) | tres réplicas, el puerto que choca y nadie que reparta |
|  | [`operacion`](infra/docker-compose/operacion.html) | el ciclo del día a día y qué sobrevive a down |
|  | [`rolling`](infra/docker-compose/rolling.html) | seis réplicas, dos por lote, y el lote que no sirve |
|  | [`servicios-replicas`](infra/docker-compose/servicios-replicas.html) | el 3/3, el reparto entre nodos y el puerto del servicio |
|  | [`swarm-cluster`](infra/docker-compose/swarm-cluster.html) | manager y worker, y lo que informa un nodo solo |
| `docker-imagenes` | [`buenas-practicas`](infra/docker-imagenes/buenas-practicas.html) | seis problemas de un Dockerfile y el archivo corregido |
|  | [`capas-cache`](infra/docker-imagenes/capas-cache.html) | las capas y dónde se rompe la caché |
|  | [`ciclo-vida`](infra/docker-imagenes/ciclo-vida.html) | el ciclo de vida y la parada ordenada |
|  | [`dockerfile`](infra/docker-imagenes/dockerfile.html) | armar las ocho instrucciones, EXPOSE, CMD y ENTRYPOINT |
|  | [`imagen-contenedor`](infra/docker-imagenes/imagen-contenedor.html) | imagen, contenedor y lo que el proceso cree |
|  | [`namespaces`](infra/docker-imagenes/namespaces.html) | los cinco identificadores a los dos lados y lo que limita el cgroup |
|  | [`puertos`](infra/docker-imagenes/puertos.html) | el mapeo, el servicio que escucha en su loopback y quién hizo la petición |
|  | [`redes`](infra/docker-imagenes/redes.html) | siete pings, dos redes y los dos modos de fallar |
|  | [`registros`](infra/docker-imagenes/registros.html) | las partes del nombre de una imagen y el tag que se despliega |
|  | [`tamanos`](infra/docker-imagenes/tamanos.html) | dónde está el peso de una imagen |
|  | [`volumenes`](infra/docker-imagenes/volumenes.html) | la capa escribible, el volumen y lo que se lleva prune |
| `estrategias-de-paralelizacion` | [`balanceo`](infra/estrategias-de-paralelizacion/balanceo.html) | 64 tareas que no cuestan lo mismo |
|  | [`elegir`](infra/estrategias-de-paralelizacion/elegir.html) | qué estrategia pide cada problema |
|  | [`granularidad`](infra/estrategias-de-paralelizacion/granularidad.html) | cuándo repartir cuesta más que calcular |
|  | [`mergesort`](infra/estrategias-de-paralelizacion/mergesort.html) | un hilo por división |
|  | [`pipeline`](infra/estrategias-de-paralelizacion/pipeline.html) | la etapa lenta manda |
|  | [`prefijos`](infra/estrategias-de-paralelizacion/prefijos.html) | los desplazamientos los escribe usted |
|  | [`pregunta`](infra/estrategias-de-paralelizacion/pregunta.html) | cuatro hilos que estorban o ayudan |
|  | [`rango`](infra/estrategias-de-paralelizacion/rango.html) | el rango y el grano |
|  | [`reparto`](infra/estrategias-de-paralelizacion/reparto.html) | quién se lleva el residuo |
|  | [`tareas`](infra/estrategias-de-paralelizacion/tareas.html) | un hilo por trabajo |
| `hilos-y-procesos-python` | [`barrido`](infra/hilos-y-procesos-python/barrido.html) | sumar cien millones de enteros |
|  | [`carrera`](infra/hilos-y-procesos-python/carrera.html) | Dos hilos abonando sobre el mismo saldo |
|  | [`cola`](infra/hilos-y-procesos-python/cola.html) | put y get sobre una Queue con capacidad |
|  | [`gil`](infra/hilos-y-procesos-python/gil.html) | ocho tareas repartidas entre hilos |
|  | [`memoria`](infra/hilos-y-procesos-python/memoria.html) | qué ve el padre y qué ve el hijo |
|  | [`procesos`](infra/hilos-y-procesos-python/procesos.html) | núcleos ocupados y tamaño mínimo |
|  | [`sincronizacion`](infra/hilos-y-procesos-python/sincronizacion.html) | cuál pide cada situación |
|  | [`traspaso`](infra/hilos-y-procesos-python/traspaso.html) | lo que cuesta empaquetar un dato |
|  | [`unir`](infra/hilos-y-procesos-python/unir.html) | dos hilos, dos versiones |
| `introduccion-programacion-paralela` | [`amdahl`](infra/introduccion-programacion-paralela/amdahl.html) | el techo de una paralelización |
|  | [`dependencias`](infra/introduccion-programacion-paralela/dependencias.html) | cuándo dejan de servir los procesadores |
|  | [`falso`](infra/introduccion-programacion-paralela/falso.html) | la línea que va y viene |
|  | [`flynn`](infra/introduccion-programacion-paralela/flynn.html) | instrucciones distintas a la vez y sobre cuántos datos |
|  | [`localidad`](infra/introduccion-programacion-paralela/localidad.html) | la misma matriz, dos recorridos |
|  | [`walls`](infra/introduccion-programacion-paralela/walls.html) | por qué la frecuencia dejó de subir |
| `kubernetes` | [`actualizacion`](infra/kubernetes/actualizacion.html) | el techo, el piso y la traza de los ocho pasos |
|  | [`arquitectura`](infra/kubernetes/arquitectura.html) | los siete componentes y el camino de un apply |
|  | [`declarativo`](infra/kubernetes/declarativo.html) | el bucle de reconciliación y el manifiesto por secciones |
|  | [`deployment`](infra/kubernetes/deployment.html) | los tres objetos encadenados y lo que reserva cada réplica |
|  | [`entorno`](infra/kubernetes/entorno.html) | un contenedor, cinco puertos y un solo nodo |
|  | [`orquestador`](infra/kubernetes/orquestador.html) | quién repara cuando cae la réplica y cuando cae el host |
|  | [`pod`](infra/kubernetes/pod.html) | la unidad de despliegue y seis Pods donde dos atienden |
|  | [`servicios`](infra/kubernetes/servicios.html) | el selector término a término y el nombre estable |
| `openmp-cpp` | [`comprobar`](infra/openmp-cpp/comprobar.html) | Cómo saber si de verdad corrieron doce hilos |
|  | [`depurar`](infra/openmp-cpp/depurar.html) | Depurar un programa de OpenMP |
|  | [`enfoques`](infra/openmp-cpp/enfoques.html) | Tres formas de paralelizar el mismo ciclo |
|  | [`escalado`](infra/openmp-cpp/escalado.html) | aceleración y eficiencia |
|  | [`hilos`](infra/openmp-cpp/hilos.html) | Quién decide cuántos hilos abre la región |
|  | [`proteger`](infra/openmp-cpp/proteger.html) | critical, atomic o reduction |
|  | [`recorrido`](infra/openmp-cpp/recorrido.html) | El orden del recorrido y la línea de caché |
|  | [`reduccion`](infra/openmp-cpp/reduccion.html) | Tres escrituras de la misma reducción en OpenMP |
|  | [`reparto`](infra/openmp-cpp/reparto.html) | schedule y regiones anidadas |
|  | [`variables`](infra/openmp-cpp/variables.html) | shared, private y firstprivate |
| `paso-de-mensajes` | [`cruce`](infra/paso-de-mensajes/cruce.html) | dos envíos que se cruzan y el búfer que esconde el problema |
|  | [`enviar-recibir`](infra/paso-de-mensajes/enviar-recibir.html) | quién espera a quién en un envío |
|  | [`latidos`](infra/paso-de-mensajes/latidos.html) | el plazo de espera y el nodo que calla |
|  | [`maton`](infra/paso-de-mensajes/maton.html) | la elección mensaje por mensaje y la red partida |
|  | [`mayoria`](infra/paso-de-mensajes/mayoria.html) | cuántos nodos deciden y cuántos pueden caer |
|  | [`raft-registro`](infra/paso-de-mensajes/raft-registro.html) | qué escritura queda confirmada |
|  | [`raft-votos`](infra/paso-de-mensajes/raft-votos.html) | a quién se le da el voto en cada término |
|  | [`reparto`](infra/paso-de-mensajes/reparto.html) | qué tramo calcula cada proceso y cuánto cuesta enviarlo |
| `profiling-linux` | [`cache`](infra/profiling-linux/cache.html) | Contar los fallos de caché con Valgrind |
|  | [`contadores`](infra/profiling-linux/contadores.html) | Los contadores del procesador |
|  | [`dosprogramas`](infra/profiling-linux/dosprogramas.html) | Dos programas que hacen la misma cuenta |
|  | [`herramientas`](infra/profiling-linux/herramientas.html) | La misma diferencia, medida de cuatro formas |
|  | [`llamadas`](infra/profiling-linux/llamadas.html) | Contar llamadas al sistema |
|  | [`procesos`](infra/profiling-linux/procesos.html) | Un programa paralelo visto desde afuera |
| `profiling-python-avx` | [`carriles`](infra/profiling-python-avx/carriles.html) | cuatro double por instrucción |
|  | [`gpu`](infra/profiling-python-avx/gpu.html) | cuándo compensa la GPU |
|  | [`herramientas`](infra/profiling-python-avx/herramientas.html) | cuál contesta cada pregunta sobre ruta.py |
|  | [`llamadas`](infra/profiling-python-avx/llamadas.html) | lo que cuenta cProfile |
|  | [`muestreo`](infra/profiling-python-avx/muestreo.html) | qué ve un perfilador estadístico |
|  | [`relojes`](infra/profiling-python-avx/relojes.html) | un programa por tramos |
|  | [`repeticiones`](infra/profiling-python-avx/repeticiones.html) | la suma de las repeticiones y lo que el setup deja fuera |
|  | [`techo`](infra/profiling-python-avx/techo.html) | cuánto rinde acelerar una función |
| `sistemas-distribuidos` | [`cadena`](infra/sistemas-distribuidos/cadena.html) | tres piezas en serie, una copia y un nodo que no contesta |
|  | [`cap`](infra/sistemas-distribuidos/cap.html) | la partición entre dos nodos, momento por momento |
|  | [`escalabilidad`](infra/sistemas-distribuidos/escalabilidad.html) | escalar a lo alto o a lo ancho |
|  | [`estilos`](infra/sistemas-distribuidos/estilos.html) | los siete estilos sobre diez sistemas conocidos |
|  | [`fallos-latencia`](infra/sistemas-distribuidos/fallos-latencia.html) | disponibilidad, demora y throughput |
|  | [`particionar`](infra/sistemas-distribuidos/particionar.html) | cuántas claves se mueven al llegar un nodo |
|  | [`que-es`](infra/sistemas-distribuidos/que-es.html) | qué cuesta cruzar la red |
|  | [`quorum`](infra/sistemas-distribuidos/quorum.html) | R + W > N y qué lado de la partición escribe |
|  | [`relojes`](infra/sistemas-distribuidos/relojes.html) | el reloj lógico de Lamport, evento por evento |
|  | [`replicas`](infra/sistemas-distribuidos/replicas.html) | dos réplicas que divergen y la fusión que no pierde |

### Programación Funcional y Concurrente — `pfc`

| Tema | Actividad | Qué pide |
|---|---|---|
| `arboles-algebraicos-y-patrones` | [`compartir`](pfc/arboles-algebraicos-y-patrones/compartir.html) | qué construye una inserción |
|  | [`despacho`](pfc/arboles-algebraicos-y-patrones/despacho.html) | qué pertenece corre en cada nodo |
|  | [`evaluar`](pfc/arboles-algebraicos-y-patrones/evaluar.html) | elija el paso que sigue en eval |
|  | [`exhaustividad`](pfc/arboles-algebraicos-y-patrones/exhaustividad.html) | qué cambia sealed cuando falta un caso |
|  | [`mezclar`](pfc/arboles-algebraicos-y-patrones/mezclar.html) | qué le exige un trait a la clase |
|  | [`mismoConjunto`](pfc/arboles-algebraicos-y-patrones/mismoConjunto.html) | el mismo árbol con class y con case class |
|  | [`mismoTexto`](pfc/arboles-algebraicos-y-patrones/mismoTexto.html) | dos árboles, un solo texto |
|  | [`orden`](pfc/arboles-algebraicos-y-patrones/orden.html) | el primer caso que casa gana |
|  | [`recorrido`](pfc/arboles-algebraicos-y-patrones/recorrido.html) | en qué orden cierra cada nodo |
|  | [`simplificar`](pfc/arboles-algebraicos-y-patrones/simplificar.html) | qué devuelve cada llamada |
| `clases-y-abstraccion-de-datos` | [`claseRacional`](pfc/clases-y-abstraccion-de-datos/claseRacional.html) | prediga lo que responde el REPL |
|  | [`dosEnteros`](pfc/clases-y-abstraccion-de-datos/dosEnteros.html) | ¿por qué abstraer datos? |
|  | [`externasVsMetodos`](pfc/clases-y-abstraccion-de-datos/externasVsMetodos.html) | de funciones externas a métodos |
|  | [`mcdEnMemoria`](pfc/clases-y-abstraccion-de-datos/mcdEnMemoria.html) | cuántas veces corre el mcd |
|  | [`operadores`](pfc/clases-y-abstraccion-de-datos/operadores.html) | prediga las siete respuestas |
|  | [`privados`](pfc/clases-y-abstraccion-de-datos/privados.html) | qué alcanza el cliente de Racional |
|  | [`punto2d`](pfc/clases-y-abstraccion-de-datos/punto2d.html) | la tabla de Punto antes de correrla |
|  | [`sustitucion`](pfc/clases-y-abstraccion-de-datos/sustitucion.html) | produzca cada reescritura antes de verla |
| `colecciones-mapas-y-flujos` | [`consultasLibros`](pfc/colecciones-mapas-y-flujos/consultasLibros.html) | cuatro consultas con el mismo molde y la salida que se lee mal |
|  | [`criba`](pfc/colecciones-mapas-y-flujos/criba.html) | prediga cabeza, filtro y cola en cada paso |
|  | [`infinitos`](pfc/colecciones-mapas-y-flujos/infinitos.html) | qué se materializa al pedir un índice, y dónde sí compila fibs |
|  | [`mapas`](pfc/colecciones-mapas-y-flujos/mapas.html) | la clave ausente y el mapa que no respeta el orden escrito |
|  | [`parejas`](pfc/colecciones-mapas-y-flujos/parejas.html) | keys y values no devuelven lo mismo |
|  | [`perezoso`](pfc/colecciones-mapas-y-flujos/perezoso.html) | el flujo que se imprime sin calcular nada |
| `colecciones-secuencias-y-conjuntos` | [`conjuntos`](pfc/colecciones-secuencias-y-conjuntos/conjuntos.html) | sin orden, sin duplicados y con otro nombre al imprimirse |
|  | [`consultas`](pfc/colecciones-secuencias-y-conjuntos/consultas.html) | exists, forall, zip y los agregados |
|  | [`esPrimo`](pfc/colecciones-secuencias-y-conjuntos/esPrimo.html) | el rango sin elementos y la guarda que hace falta |
|  | [`flatmap`](pfc/colecciones-secuencias-y-conjuntos/flatmap.html) | por qué map deja el resultado anidado |
|  | [`forExpr`](pfc/colecciones-secuencias-y-conjuntos/forExpr.html) | empareje el for con su cadena de alto orden |
|  | [`jerarquia`](pfc/colecciones-secuencias-y-conjuntos/jerarquia.html) | qué colección resuelve cada necesidad |
|  | [`ordenGeneradores`](pfc/colecciones-secuencias-y-conjuntos/ordenGeneradores.html) | qué generador varía más rápido y qué pasa al invertirlos |
|  | [`rangos`](pfc/colecciones-secuencias-y-conjuntos/rangos.html) | to, until, by y lo que el rango no guarda |
|  | [`ternas`](pfc/colecciones-secuencias-y-conjuntos/ternas.html) | prediga las candidatas y véalas descartarse |
|  | [`traducir`](pfc/colecciones-secuencias-y-conjuntos/traducir.html) | derive la cadena, una reescritura por vez |
|  | [`vector`](pfc/colecciones-secuencias-y-conjuntos/vector.html) | los dos agregados y lo que ya sabía de List |
| `evaluacion-y-sustitucion` | [`evaluacion`](pfc/evaluacion-y-sustitucion/evaluacion.html) | por valor y por nombre |
|  | [`sustituir`](pfc/evaluacion-y-sustitucion/sustituir.html) | la expresión que se encoge |
| `funciones-de-alto-orden` | [`alReves`](pfc/funciones-de-alto-orden/alReves.html) | arme la llamada que delata el error |
|  | [`derivada`](pfc/funciones-de-alto-orden/derivada.html) | calcule con la fórmula |
|  | [`esqueleto`](pfc/funciones-de-alto-orden/esqueleto.html) | qué cambia entre tres sumas |
|  | [`literales`](pfc/funciones-de-alto-orden/literales.html) | qué hace cada literal dentro de suma |
|  | [`precedencia`](pfc/funciones-de-alto-orden/precedencia.html) | hasta dónde llega el cuerpo |
|  | [`reducirC`](pfc/funciones-de-alto-orden/reducirC.html) | lo que devuelve cada llamada |
|  | [`siguiente`](pfc/funciones-de-alto-orden/siguiente.html) | elija el paso que sigue |
|  | [`suma2`](pfc/funciones-de-alto-orden/suma2.html) | cuándo corre lo que devuelve |
|  | [`sumador`](pfc/funciones-de-alto-orden/sumador.html) | una función que fabrica funciones |
|  | [`tipos`](pfc/funciones-de-alto-orden/tipos.html) | qué tipo tiene cada expresión |
|  | [`traza`](pfc/funciones-de-alto-orden/traza.html) | la tabla de suma antes de correrla |
|  | [`trazaRota`](pfc/funciones-de-alto-orden/trazaRota.html) | encuentre el paso equivocado |
| `listas` | [`construir`](pfc/listas/construir.html) | Nil, :: y las tres operaciones básicas |
|  | [`insercion`](pfc/listas/insercion.html) | en qué posición queda el elemento que se inserta |
|  | [`patrones`](pfc/listas/patrones.html) | qué caso del match corresponde con la lista |
|  | [`reversa`](pfc/listas/reversa.html) | la concatenación que queda pendiente en cada marco |
| `ordenamiento-y-alto-orden` | [`codificar`](pfc/ordenamiento-y-alto-orden/codificar.html) | cuántos pares salen y cuáles |
|  | [`empaquetar`](pfc/ordenamiento-y-alto-orden/empaquetar.html) | la traza con span, paso a paso |
|  | [`mapFilter`](pfc/ordenamiento-y-alto-orden/mapFilter.html) | prediga las dos listas de salida |
|  | [`merge`](pfc/ordenamiento-y-alto-orden/merge.html) | prediga cuál cabeza sale en cada paso |
|  | [`msort`](pfc/ordenamiento-y-alto-orden/msort.html) | dividir, ordenar cada mitad y mezclar |
|  | [`polimorfico`](pfc/ordenamiento-y-alto-orden/polimorfico.html) | msort para cualquier tipo |
|  | [`reduceFold`](pfc/ordenamiento-y-alto-orden/reduceFold.html) | elija el valor de cada expresión |
|  | [`reversaFold`](pfc/ordenamiento-y-alto-orden/reversaFold.html) | el acumulador que crece por el frente |
|  | [`sumarVec`](pfc/ordenamiento-y-alto-orden/sumarVec.html) | la traza de la suma de vectores |
|  | [`tuplas`](pfc/ordenamiento-y-alto-orden/tuplas.html) | el valor, el tipo y lo que no compila |
|  | [`variaciones`](pfc/ordenamiento-y-alto-orden/variaciones.html) | qué sale y cuántas veces se pregunta |
| `recursion-de-cola-y-procesos` | [`acumulador`](pfc/recursion-de-cola-y-procesos/acumulador.html) | el resultado viaja en un parámetro |
|  | [`agotar`](pfc/recursion-de-cola-y-procesos/agotar.html) | qué se acaba primero |
|  | [`arbol`](pfc/recursion-de-cola-y-procesos/arbol.html) | partir el problema en dos |
|  | [`casobase`](pfc/recursion-de-cola-y-procesos/casobase.html) | cuál de estas cuatro |
|  | [`cola`](pfc/recursion-de-cola-y-procesos/cola.html) | cuál sigue siendo de cola |
|  | [`contar`](pfc/recursion-de-cola-y-procesos/contar.html) | la pila que crece y encoge |
|  | [`cuentas`](pfc/recursion-de-cola-y-procesos/cuentas.html) | tres procesos, una tabla |
|  | [`pendientes`](pfc/recursion-de-cola-y-procesos/pendientes.html) | lineal frente a cola |
|  | [`reducir`](pfc/recursion-de-cola-y-procesos/reducir.html) | la expresión que se reemplaza |

### Series temporales — `series-temporales`

| Tema | Actividad | Qué pide |
|---|---|---|
| `autocorrelacion` | [`ar1`](series-temporales/autocorrelacion/ar1.html) | El φ de un AR(1) |
|  | [`bandas`](series-temporales/autocorrelacion/bandas.html) | ¿Cuánto mide la banda? |
|  | [`correlogramas`](series-temporales/autocorrelacion/correlogramas.html) | ¿De cuál serie es este correlograma? |
|  | [`diferencias`](series-temporales/autocorrelacion/diferencias.html) | Diferenciar y mirar la ACF |
|  | [`rezago`](series-temporales/autocorrelacion/rezago.html) | El mes contra el de k meses atrás |
| `modelos-arma` | [`arma-w`](series-temporales/modelos-arma/arma-w.html) | Un ARMA para la serie diferenciada |
|  | [`emparejar`](series-temporales/modelos-arma/emparejar.html) | ¿De qué modelo son estos correlogramas? |
|  | [`firma`](series-temporales/modelos-arma/firma.html) | La firma de un AR, un MA y un ARMA |
| `sarima` | [`integrar`](series-temporales/sarima/integrar.html) | Del pronóstico de w a pasajeros |
|  | [`rejilla`](series-temporales/sarima/rejilla.html) | La rejilla SARIMA y sus residuos |
