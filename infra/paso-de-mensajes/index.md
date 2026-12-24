# Ejercicios · Infra · Paso de mensajes y consenso

De dos procesos que se escriben a cinco nodos que se ponen de acuerdo con la red
partida. Los apartados siguen el orden de los temas y todos se resuelven en el
navegador. Las trazas y los tiempos son los de los programas del tema:
`enviar.cpp`, `cruce.cpp`, `suma.cpp`, `latidos.py`, `maton.py` y `raft.py`.
Antes de ver un número hay que escoger uno, y cada respuesta equivocada dice por
qué no.

## Paso de mensajes con MPI

### [Enviar, recibir y esperar](enviar-recibir.html){ target=_blank rel=noopener }

Siga línea por línea una corrida de dos procesos y diga cuánto vale el dato en
cada memoria. Después calcule en qué segundo sale el receptor de `MPI_Recv` según
quién llegue tarde, vea qué pasa cuando la etiqueta no coincide y recoja tres
resultados en un orden que deja esperando a dos que ya estaban listos.

### [Dos envíos que se cruzan](cruce.html){ target=_blank rel=noopener }

Tres órdenes de las mismas dos llamadas y cuatro tamaños de mensaje: prediga
cuáles de las doce combinaciones terminan. Con 1000 enteros una de ellas pasa la
prueba y con 1100 se cuelga. Sigue con cuatro procesos en anillo y las rondas que
cuesta cada forma de romper el ciclo.

### [Quién calcula qué parte y cuánto cuesta enviarla](reparto.html){ target=_blank rel=noopener }

El tramo de cada proceso sale de su rango. Calcule dónde termina, prediga la suma
que junta `MPI_Reduce` y encuentre los números que nadie suma con cinco procesos.
Después ponga el vector a viajar por una red de 1, 10 o 100 Gbit/s y decida, en
cinco trabajos, cuáles conviene repartir entre cuatro equipos.

## Cuando el otro no contesta

### [El plazo de espera y el nodo que calla](latidos.html){ target=_blank rel=noopener }

Un nodo muere, otro se pausa y el monitor ve el mismo silencio. Prediga cuándo
sospecha con cada plazo, busque el más corto que no acusa al que estaba vivo y
vea cuánto se demora en encontrar al muerto. Después decida cuándo repartir el
trabajo de nuevo lo hace dos veces y qué se averigua preguntándoles a los demás.

## Ponerse de acuerdo

### [Decidir por mayoría](mayoria.html){ target=_blank rel=noopener }

Un solo cupo se vende dos veces sin que ninguna réplica falle. Complete la tabla
de cuántos nodos pueden caer, calcule cuántos hacen falta para tolerar una, tres o
cuatro caídas y diga qué lado de un Swarm partido sigue aceptando cambios. Incluye
el caso en que cuatro nodos vivos no logran decidir.

## Elección de líder

### [Elegir líder con el algoritmo del matón](maton.html){ target=_blank rel=noopener }

La elección completa, mensaje por mensaje, cuando cae el 5 y lo nota el 2. Cuente
los mensajes según quién empiece, vea qué hace un nodo que se cae y vuelve seis
veces en una hora y parta la red de tres maneras: sin una regla de mayoría quedan
dos líderes.

## Raft

### [Términos y votos](raft-votos.html){ target=_blank rel=noopener }

Siete peticiones de voto para resolver con la función `conceder` a la vista: cuál
se concede y qué línea niega las otras. Después, la primera elección, dos
candidatos que empatan y los votos que junta cada nodo cuando vuelve la red.

### [Qué escritura queda confirmada](raft-registro.html){ target=_blank rel=noopener }

Los cinco registros en cada momento de la corrida: `x=3` confirmada, `x=5` en el
lado que perdió la mayoría y `x=8` en el otro. Decida seis casos de confirmación,
calcule cuánto espera el cliente cuando hay seguidores lentos y diga qué contesta
un líder que ya no lo es.
