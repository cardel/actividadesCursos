# Ejercicios · Infra · Kubernetes

De un servidor que se cae sin que nadie lo reponga a un clúster que mantiene el
estado deseado mientras esté vivo. Los apartados van en el orden de la sesión y
todos se resuelven en el navegador. Las cifras y las trazas son las de la
sesión: el contenedor y los cinco puertos que deja `minikube start`, los ocho
momentos de una actualización progresiva con seis réplicas, las seis filas de
`kubectl get pods` donde solo dos atienden, los milicores que reserva un
Deployment y los cuatro Pods sobre los que se evalúa un selector. Antes de ver
un número hay que escoger uno, y cada respuesta equivocada dice por qué no.

## Por qué un orquestador

### [El clúster que deja `minikube start`](entorno.html){ target=_blank rel=noopener }

Cuántos contenedores aparecen en la máquina después de arrancar el clúster y
qué corre dentro de ellos. El centro del ejercicio es la tabla de los cinco
puertos publicados: cuál atiende las órdenes de `kubectl`, por cuál sale el
tráfico de los Services y cuáles tres son andamio del nodo. Cierra con lo que
este montaje de un solo nodo no puede mostrar y con cuál de las dos órdenes de
cierre conserva los objetos aplicados.

### [Tres réplicas y un servidor que se cae](orquestador.html){ target=_blank rel=noopener }

La traza de las tres pruebas, momento a momento, diciendo quién repara en cada
uno: compose en el mismo host, el manager desde fuera o nadie. Hay que contar
cuántas réplicas atienden con el host apagado y cuántas de las cuatro filas de
`docker service ps` son tareas vivas. Termina repartiendo ocho capacidades
entre las que Swarm ya resolvía y las que piden un orquestador de clúster, con
el caso de la réplica que sigue viva y contesta errores.

## El modelo declarativo

### [Estado deseado, reconciliación y el manifiesto](declarativo.html){ target=_blank rel=noopener }

Dos controles para el estado deseado y el real, y la pregunta de cuántos Pods
toca el controlador en la pasada siguiente. Después se arma el manifiesto del
Pod sección por sección, diciendo bajo qué clave de raíz cuelga cada dato, y se
separa lo que escribe el usuario de lo que añade el clúster: de las cinco
claves que devuelve `kubectl get pod -o yaml`, cuántas se escriben a mano y de
dónde salió la dirección del Pod. Cierra con las dos órdenes que se
contradicen, un `scale` el martes y el manifiesto el miércoles.

## Arquitectura del clúster

### [Plano de control y nodos](arquitectura.html){ target=_blank rel=noopener }

Los siete componentes repartidos entre el plano de control y el nodo, y el
camino de un `kubectl apply` hasta el contenedor corriendo, paso por paso. Con
eso se contesta qué mira el scheduler para elegir nodo y quién no pudo hacer su
trabajo cuando un Pod se queda en `Pending`. La parte del costo es `etcd`:
cuántos miembros sostienen el quórum de tres y qué queda del clúster cuando se
pierde la única base de datos con los nodos encendidos.

## Pod y Deployment

### [El Pod y lo que dice `kubectl get pods`](pod.html){ target=_blank rel=noopener }

Un control para el número de contenedores del Pod y dos cifras que no cambian
con él: la dirección sigue siendo una y el log que la app pasa al sidecar no
sale del Pod. Después la salida de seis Pods, donde hay que decir cuál atiende,
cuál atiende en segundos y cuál no arranca sola, leer el `0/1` y el `1 (3m
ago)`, e identificar la causa de un `ImagePullBackOff` por el mensaje del
evento. Termina con los cinco estados y con dónde está el mensaje que explica
una caída, que no es el mismo sitio en un `CrashLoopBackOff` que en una imagen
que nunca bajó.

### [Deployment, ReplicaSet y Pods](deployment.html){ target=_blank rel=noopener }

Cuántos objetos deja el manifiesto en el clúster y qué le pide al nodo, con el
control de réplicas moviendo las tres cifras: los milicores que reserva el
`requests`, el techo de memoria del `limits` y cuántas réplicas caben en los
dos núcleos del clúster local. Después los nombres, qué nombra el tramo del
medio y cuál cambia cuando se borra un Pod, la traza del borrado con cinco
réplicas y la orden que apaga el servicio sin perder el historial.

### [La actualización progresiva y la vuelta atrás](actualizacion.html){ target=_blank rel=noopener }

`maxSurge` y `maxUnavailable` como controles, con el techo de Pods vivos y el
piso de disponibles recalculándose, incluido el caso en que los dos quedan en
cero y la banda se cierra. El centro es la traza de los ocho pasos del cambio,
y después lo que pasa cuando la versión nueva no pasa readiness: cuántos Pods
vivos y cuántos disponibles quedan, qué hace `rollout status` mientras tanto y
qué contaría el clúster como disponible sin esa sonda. Con la sonda cada tres
segundos, cuántas preguntas falla una réplica que tarda en arrancar.

## Servicios

### [Labels, selectors y el Service](servicios.html){ target=_blank rel=noopener }

El selector se arma término a término sobre los cuatro Pods de los dos
namespaces, y la cuenta de los que devuelve cambia al encender cada uno,
incluido el término que no cumple nadie. Con eso se pasa al Service: por qué la
dirección de un Pod no sirve como destino, cuántas direcciones necesita el
cliente y qué cambia para él cuando un Pod se recrea. La salida de cinco
Services deja las dos cosas que hay que saber leer, la columna externa que se
queda pendiente para siempre y el puerto que el clúster asigna igual, y el
cierre empareja cada tipo con la orden que lo alcanza desde el equipo.
