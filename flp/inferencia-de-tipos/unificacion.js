/* Sustituciones y unificación en INFERRED (EOPL §7.4.1 y §7.4.2). Los
   resultados son los de apply-subst-to-type, extend-subst y unifier en
   Interpretes/Corte 2/4 InferenciaTipos. Donde el ítem no dice otra cosa,
   unifier parte de la sustitución vacía. */
var BLOQUES = (function () {
  "use strict";

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function cod(s) { return "<code>" + esc(s) + "</code>"; }
  function prog(s) { return '<code class="programa">' + esc(s) + "</code>"; }
  function par(a, b) { return cod(a) + " con " + cod(b); }

  var SUBST =
    "subst   t1 = (bool -> t2)\n" +
    "        t3 = int";

  var CASOS =
    "(define unifier\n" +
    "  (lambda (t1 t2 subst exp)\n" +
    "    (let ((ty1 (apply-subst-to-type t1 subst))\n" +
    "          (ty2 (apply-subst-to-type t2 subst)))\n" +
    "      (cond\n" +
    "        ((equal? ty1 ty2) subst)\n" +
    "        ((tvar-type? ty1) (unify-tvar ty1 ty2 subst exp))\n" +
    "        ((tvar-type? ty2) (unify-tvar ty2 ty1 subst exp))\n" +
    "        ((and (proc-type? ty1) (proc-type? ty2))\n" +
    "         (unify-proc-types ty1 ty2 subst exp))\n" +
    "        (else (report-unification-failure ty1 ty2 exp))))))";

  var PROCS =
    "(define unify-proc-types\n" +
    "  (lambda (ty1 ty2 subst exp)\n" +
    "    (let ((args1 (proc-type->arg-types ty1))\n" +
    "          (args2 (proc-type->arg-types ty2)))\n" +
    "      (if (= (length args1) (length args2))\n" +
    "          (unifier (proc-type->result-type ty1)\n" +
    "                   (proc-type->result-type ty2)\n" +
    "                   (unify-types args1 args2 subst exp)\n" +
    "                   exp)\n" +
    "          (report-wrong-number-of-arguments ty1 ty2 exp)))))";

  var TVAR =
    "(define unify-tvar\n" +
    "  (lambda (tvar ty subst exp)\n" +
    "    (if (no-occurrence? tvar ty)\n" +
    "        (extend-subst subst tvar ty)\n" +
    "        (report-no-occurrence-violation tvar ty exp))))";

  return [
    {
      id: "sustitucion",
      titulo: "1. Aplicar y extender una sustitución",
      definicion: esc(SUBST),
      explicacion:
        "La sustitución de arriba tiene dos parejas. " +
        cod("apply-subst-to-type") + " reemplaza en un tipo cada variable " +
        "ligada, y " + cod("extend-subst") + " agrega una pareja.",
      items: [
        { valor: cod("(apply-subst-to-type t3 subst)") + " entrega",
          opciones: [cod("t3") + ", porque un tipo no cambia al consultarlo",
                     cod("int"),
                     "la pareja " + cod("t3 = int")],
          correcta: 1,
          razon: "t3 está ligada, así que la función entrega el lado derecho de su pareja. Recibe un tipo y devuelve un tipo: la pareja completa solo se usa por dentro, para hallar el reemplazo." },
        { valor: "Aplicada a " + cod("(t1 * t3 -> t2)") + ", entrega",
          opciones: [cod("((bool -> t2) * int -> t2)"),
                     cod("((bool -> t2) * int -> int)") + ", con el resultado resuelto",
                     cod("(t1 * int -> t2)") + ", porque t1 trae una variable adentro"],
          correcta: 0,
          razon: "El recorrido entra en los argumentos y en el resultado, y reemplaza t1 y t3 donde aparecen. t2 no está ligada y se queda como está, en el resultado y también dentro del tipo que reemplazó a t1." },
        { valor: "En " + cod("(extend-subst subst t2 (int -> t4))") + ", la pareja de " + cod("t1") + " queda en",
          opciones: [cod("t1 = (bool -> t2)") + ", como estaba",
                     cod("t1 = (int -> t4)") + ", el tipo que se agrega",
                     cod("t1 = (bool -> (int -> t4))")],
          correcta: 2,
          razon: "Además de agregar t2 = (int -> t4), extend-subst recorre las parejas que ya estaban y reemplaza t2 en sus lados derechos. La de t1 mencionaba a t2 y cambia; la de t3 no la mencionaba y queda en int." },
        { valor: "Después de esa llamada, el valor de " + cod("subst") + " tiene",
          opciones: ["las mismas dos parejas de antes",
                     "tres parejas, con la de t2 al comienzo",
                     "dos parejas, con la de t1 ya reemplazada"],
          correcta: 0,
          razon: "extend-subst arma una lista nueva y la devuelve; la que recibió no se modifica. Quien quiera la versión de tres parejas tiene que usar el valor devuelto, y por eso el inferidor pasa la sustitución de una llamada a la siguiente." },
        { valor: "Que ninguna variable ligada aparezca a la derecha de una pareja sirve para que",
          opciones: ["dos variables no puedan quedar ligadas al mismo tipo",
                     "una sola pasada baste para aplicar la sustitución",
                     "todas las variables del programa terminen ligadas"],
          correcta: 1,
          razon: "Al reemplazar una variable, el tipo que entra ya no trae ninguna otra que haya que reemplazar. Dos variables sí pueden tener el mismo tipo a la derecha, y una que ninguna ecuación restringe se queda sin pareja." }
      ],
      cierre: "Aplicar una sustitución traduce un tipo a lo que se sabe hasta el momento. Extenderla agrega una pareja y pone al día las que la mencionaban."
    },
    {
      id: "unificacion-basicos",
      titulo: "2. Dos tipos atómicos, y una variable contra un tipo",
      definicion: esc(CASOS),
      explicacion:
        "Los casos se prueban en ese orden, y el primero que aplica decide. " +
        "Cada par parte de la sustitución vacía. Empiece por los que no " +
        "tienen nada que recorrer.",
      items: [
        { valor: par("bool", "bool"),
          opciones: ["éxito, y se agrega la pareja bool = bool",
                     "éxito, y la sustitución queda vacía",
                     "falla: la unificación exige que al menos un lado sea variable"],
          correcta: 1,
          razon: "La primera línea del cond compara los dos tipos con equal? y, si son iguales, devuelve la sustitución que recibió. Las parejas solo se agregan para variables, y aquí no hay ninguna." },
        { valor: par("t1", "bool"),
          opciones: ["éxito, y se agrega t1 = bool",
                     "éxito, y se agrega bool = t1",
                     "falla: de t1 no se sabe nada y no hay con qué comparar"],
          correcta: 0,
          razon: "El lado izquierdo es una variable, así que decide el segundo caso: unify-tvar comprueba que t1 no aparezca en bool y extiende la sustitución. La variable va siempre a la izquierda de la pareja y el tipo a la derecha." },
        { valor: par("int", "t1"),
          opciones: ["falla: la variable tiene que estar del lado izquierdo",
                     "éxito, y la sustitución queda vacía",
                     "éxito, y se agrega t1 = int"],
          correcta: 2,
          razon: "El tercer caso es el simétrico del segundo: cuando la variable es el lado derecho, unify-tvar recibe los dos tipos al revés, con ella primero. El orden en que se escriba el par no cambia la pareja que se agrega." },
        { valor: par("bool", "int"),
          opciones: ["éxito: los dos son tipos atómicos del lenguaje",
                     "falla con Type mismatch",
                     "falla con Can't unify, por el chequeo de ocurrencia"],
          correcta: 1,
          razon: "No son iguales, ninguno es variable y no son los dos de procedimiento, así que se llega al else. El mensaje es Type mismatch: bool doesn't match int. El chequeo de ocurrencia solo corre cuando se va a ligar una variable." },
        { valor: par("t1", "t1"),
          opciones: ["falla por ocurrencia: t1 aparece en el otro lado",
                     "éxito, y se agrega t1 = t1",
                     "éxito, y la sustitución queda vacía"],
          correcta: 2,
          razon: "La igualdad se prueba antes que cualquier otro caso, y una variable es igual a sí misma. No se llega a unify-tvar, que es donde vive el chequeo de ocurrencia." },
        { valor: par("int", "(int -> int)"),
          opciones: ["éxito: el int de la izquierda casa con el int del argumento",
                     "falla con Different numbers of arguments",
                     "falla con Type mismatch"],
          correcta: 2,
          razon: "Un atómico contra un tipo de procedimiento llega al else. El mensaje es Type mismatch: int doesn't match (int -> int). La cantidad de argumentos solo se cuenta cuando los dos lados son de procedimiento." }
      ],
      cierre: "Con dos tipos iguales la sustitución no cambia. Se agrega una pareja cuando uno de los lados es una variable, y siempre con la variable a la izquierda."
    },
    {
      id: "unificacion-procs",
      titulo: "3. Dos tipos de procedimiento, componente a componente",
      definicion: esc(PROCS),
      explicacion:
        "Primero se cuentan los argumentos. Después " + cod("unify-types") +
        " unifica el argumento k de un lado con el argumento k del otro, y al " +
        "final van los resultados. Cada comparación parte de la sustitución " +
        "que dejó la anterior.",
      items: [
        { valor: par("(bool -> t1)", "(bool -> int)"),
          opciones: ["éxito, con t1 = int",
                     "éxito, con t1 = bool, el argumento que los dos comparten",
                     "falla: un lado trae variable y el otro no"],
          correcta: 0,
          razon: "Los argumentos, bool contra bool, no agregan nada; los resultados, t1 contra int, agregan t1 = int. Son dos comparaciones separadas sobre dos posiciones distintas, y el argumento no interviene en la segunda." },
        { valor: par("(t1 * t2 -> int)", "(bool * bool -> t3)"),
          opciones: [cod("t1 = bool") + ", " + cod("t2 = bool") + ", y t3 sin ligar",
                     cod("t1 = bool") + ", " + cod("t2 = int") + ", " + cod("t3 = int"),
                     cod("t1 = bool") + ", " + cod("t2 = bool") + ", " + cod("t3 = int")],
          correcta: 2,
          razon: "Hay dos argumentos a cada lado: t1 va con bool y t2 con bool. Después se unifican los resultados, int contra t3. El emparejamiento es por posición, de modo que el segundo argumento de un lado va con el segundo del otro y nunca con el resultado." },
        { valor: par("(t1 * int -> t2)", "(bool * t3 -> t1)"),
          opciones: [cod("t1 = bool") + ", " + cod("t3 = int") + ", y t2 sin ligar porque el otro resultado también es variable",
                     cod("t1 = bool") + ", " + cod("t2 = bool") + ", " + cod("t3 = int"),
                     "falla: t1 aparece a los dos lados de la comparación"],
          correcta: 1,
          razon: "Los primeros argumentos agregan t1 = bool y los segundos, t3 = int. En los resultados, t2 contra t1, la sustitución se aplica antes de comparar: t1 ya es bool y se agrega t2 = bool. La misma variable puede aparecer a los dos lados mientras no quede dentro del tipo al que se liga." },
        { valor: par("(bool -> bool)", "(bool * int -> t1)"),
          opciones: ["falla con Different numbers of arguments",
                     "falla con Type mismatch, al comparar el segundo argumento",
                     "éxito, con t1 = bool, porque los resultados sí casan"],
          correcta: 0,
          razon: "Un argumento contra dos. La cantidad se compara antes de unificar cualquier componente, y los resultados no llegan a compararse. El mensaje es Different numbers of arguments (bool -> bool) and (bool * int -> tvar1)." },
        { valor: par("(t1 -> int)", "(bool -> bool)"),
          opciones: ["éxito, con t1 = bool",
                     "falla al comparar los argumentos, t1 contra bool",
                     "falla al comparar los resultados, int contra bool"],
          correcta: 2,
          razon: "Los argumentos sí unifican, con t1 = bool. Los resultados no, y el mensaje es Type mismatch: int doesn't match bool. unifier devuelve una sustitución solo cuando los dos tipos completos se igualan, así que la pareja de t1 no le llega a nadie." },
        { valor: par("(t1 -> t1)", "(int -> bool)"),
          opciones: ["éxito, con t1 = int en el argumento y t1 = bool en el resultado",
                     "falla: con t1 = int, los resultados quedan int contra bool",
                     "falla por el chequeo de ocurrencia, porque t1 aparece dos veces"],
          correcta: 1,
          razon: "Una sustitución tiene una sola pareja por variable. Los argumentos van primero y agregan t1 = int; al llegar a los resultados, aplicar la sustitución convierte t1 en int. El mensaje es Type mismatch: int doesn't match bool. El chequeo de ocurrencia no entra, porque t1 no está dentro de ningún tipo al que se la quiera ligar." }
      ],
      cierre: "Dos tipos de procedimiento se unifican contando primero los argumentos y después por posición. Lo que una posición deduce ya vale en la siguiente."
    },
    {
      id: "unificacion-ocurrencia",
      titulo: "4. El chequeo de ocurrencia",
      definicion: esc(TVAR),
      explicacion:
        "Antes de ligar una variable, " + cod("no-occurrence?") + " recorre el " +
        "tipo buscando esa misma variable. Los cuatro primeros pares se " +
        "distinguen solo en dónde aparece cada una.",
      items: [
        { valor: par("t1", "(t2 -> t3)"),
          opciones: ["falla por ocurrencia: el tipo de la derecha tiene variables dentro",
                     "éxito, pero t1 no se liga hasta que t2 y t3 se resuelvan",
                     "éxito, con " + cod("t1 = (t2 -> t3)")],
          correcta: 2,
          razon: "El recorrido busca una variable en particular, y t1 no está dentro de (t2 -> t3). Un tipo con variables libres puede ir a la derecha de una pareja; si después se deduce qué es t2, extend-subst lo reemplaza ahí." },
        { valor: par("t1", "(t2 -> t2)"),
          opciones: ["éxito, con " + cod("t1 = (t2 -> t2)"),
                     "falla por ocurrencia, porque t2 aparece dos veces en el tipo",
                     "éxito, con " + cod("t2 = t1") + ", la variable que se estaba unificando"],
          correcta: 0,
          razon: "La variable que se va a ligar es t1, y esa no aparece en el tipo. t2 repetida solo significa que el argumento y el resultado serán del mismo tipo, cualquiera que resulte." },
        { valor: par("t1", "(bool * t1 -> t2)"),
          opciones: ["éxito, con " + cod("t1 = (bool * t1 -> t2)") + ", un tipo que se contiene",
                     "falla por ocurrencia",
                     "falla con Type mismatch: una variable no casa con un procedimiento"],
          correcta: 1,
          razon: "El recorrido entra en (bool * t1 -> t2), encuentra t1 y no se liga nada. Si se ligara, al reemplazar t1 por su tipo volvería a aparecer t1, sin fin. El mensaje es Can't unify: tvar1 occurs in type (bool * tvar1 -> tvar2)." },
        { valor: par("t1", "(int -> (t1 * int -> bool))"),
          opciones: ["éxito: t1 está en un tipo anidado y no en el nivel de arriba",
                     "falla con Different numbers of arguments",
                     "falla por ocurrencia"],
          correcta: 2,
          razon: "El recorrido entra en los argumentos y en el resultado de cada tipo de procedimiento, tan hondo como haga falta. Aquí t1 está entre los argumentos del tipo que es resultado del de arriba. El mensaje es Can't unify: tvar1 occurs in type (int -> (tvar1 * int -> bool))." },
        { valor: "Con " + cod("t2 = (t1 -> bool)") + " en la sustitución, " + par("t1", "(t2 -> int)"),
          opciones: ["falla por ocurrencia",
                     "éxito, con " + cod("t1 = (t2 -> int)"),
                     "éxito, y la pareja de t2 se reemplaza por la de t1"],
          correcta: 0,
          razon: "t1 no se ve en (t2 -> int), pero unifier aplica la sustitución antes de buscarla, y el tipo que revisa es ((t1 -> bool) -> int). El mensaje es Can't unify: tvar1 occurs in type ((tvar1 -> bool) -> int)." },
        { valor: "El programa " + prog("proc (? x) (x x 3)") + " escribe una sola ecuación, que es",
          opciones: [cod("t1 = (t2 * int -> t3)") + ", y tipa",
                     cod("t1 = (t1 * int -> t2)") + ", y falla por ocurrencia",
                     cod("t1 = (int * int -> t2)") + ", y falla con Type mismatch"],
          correcta: 1,
          razon: "El operador es x, de tipo t1, y el primer operando también es x, así que la regla de la aplicación escribe t1 = (t1 * int -> t2), con t2 fresca para el resultado. La misma variable queda a la izquierda y dentro del tipo de la derecha. El mensaje es Can't unify: tvar1 occurs in type (tvar1 * int -> tvar2)." }
      ],
      cierre: "El chequeo de ocurrencia corre justo antes de ligar una variable y la busca dentro del tipo, a cualquier profundidad. Lo que impide es un tipo que se contenga a sí mismo."
    }
  ];
})();

if (typeof module !== "undefined") { module.exports = BLOQUES; }

if (typeof document !== "undefined") {
  MotorDecisiones.montar({ bloques: BLOQUES, destino: "bloques", cierre: "carta-cierre" });
}
