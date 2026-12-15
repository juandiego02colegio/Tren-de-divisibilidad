// Preguntas de "Actividad 2. ¡Reflexionamos!" y otras relacionadas.
// Para cambiar un texto, edita la pregunta correspondiente de esta lista.
//
// Tipos de pregunta (kind):
//   "multi"  -> marcar varios números      "number" -> escribir un número
//   "choice" -> elegir una opción          "open"   -> respuesta escrita
(function () {
  "use strict";

  var divisors = window.Trenes.divisors;
  var isPrime = window.Trenes.isPrime;

  function range(a, b) {
    var out = [];
    for (var i = a; i <= b; i++) out.push(i);
    return out;
  }

  var QUESTIONS = [
    {
      id: "a-grupos-24",
      section: "Actividad 2 · ¡Reflexionamos!",
      kind: "multi",
      prompt:
        "A. Mira las particiones que has hecho con el tren de 24 vagones. ¿En cuántos grupos iguales lo has dividido? Marca todas las cantidades de grupos que conseguiste.",
      min: 1,
      max: 24,
      correct: divisors(24),
      explore: 24,
      success: "¡Perfecto! El tren de 24 se puede partir en 1, 2, 3, 4, 6, 8, 12 o 24 grupos iguales.",
      wrongHint: function (n) { return `¿Seguro que puedes hacer ${n} grupos iguales con 24 vagones? Pruébalo en el taller.`; },
    },
    {
      id: "b-cada-grupo",
      section: "Actividad 2 · ¡Reflexionamos!",
      kind: "number",
      prompt: "B. Si repartes los 24 vagones en 4 grupos iguales, ¿cuántos vagones hay en cada grupo?",
      correct: 6,
      explore: 24,
      success: "¡Eso es! 4 grupos de 6 vagones: 4 × 6 = 24.",
      hint: "Pinta 4 grupos iguales en el tren de 24 y cuenta los vagones de uno de ellos.",
    },
    {
      id: "b-sobra",
      section: "Actividad 2 · ¡Reflexionamos!",
      kind: "choice",
      prompt: "B. Cuando consigues repartir el tren en grupos iguales, ¿te sobra algún vagón?",
      options: [
        {
          text: "Sí, siempre sobra alguno",
          feedback: "Mira tu cuaderno: en los repartos correctos todos los vagones están en algún grupo.",
        },
        {
          text: "No, no sobra ninguno",
          correct: true,
          feedback: "¡Exacto! Si sobrara alguno, los grupos no serían iguales. La división es exacta: el resto es 0.",
        },
        {
          text: "Depende de los colores",
          feedback: "El color solo nos ayuda a ver los grupos. Lo que importa es cuántos vagones tiene cada uno.",
        },
      ],
    },
    {
      id: "c-24",
      section: "Actividad 2 · ¡Reflexionamos!",
      kind: "open",
      prompt: "C. ¿Puedes repartir los 24 vagones en grupos iguales sin que sobre ninguno? ¿Por qué?",
      explore: 24,
      keyIdea:
        "Sí. 24 se puede repartir en grupos de 1, 2, 3, 4, 6, 8, 12 y 24 sin que sobre nada, porque al dividir 24 entre esos números la división es exacta (resto 0).",
    },
    ].concat([12, 18, 24].map(
      function (n) { return {
        id: `divisores-${n}`,
        section: "¡Descubrimos!",
        kind: "multi",
        intro:
          n === 12
            ? "Un divisor es un tamaño de grupo con el que el tren se reparte sin que sobre ningún vagón."
            : undefined,
        prompt: `Los divisores de ${n} son… Márcalos todos.`,
        min: 1,
        max: n,
        correct: divisors(n),
        explore: n,
        success: `¡Muy bien! Los divisores de ${n} son ${divisors(n).join(", ")}.`,
        wrongHint: function (w) { return `Con grupos de ${w}, ¿sobra algún vagón en el tren de ${n}? Compruébalo en el taller.`; },
      }; }
    ), [
    {
      id: "tren-11",
      section: "¿Y si el tren tuviera…?",
      kind: "choice",
      prompt: "11 vagones: ¿podrías repartirlos en grupos iguales sin que sobre ninguno?",
      explore: 11,
      options: [
        {
          text: "Sí, de muchas formas",
          feedback: "Pruébalo en el taller: intenta grupos de 2, de 3, de 4, de 5… ¿qué pasa?",
        },
        {
          text: "Solo en 1 grupo de 11 o en 11 grupos de 1",
          correct: true,
          feedback: "¡Muy bien! Con cualquier otro tamaño de grupo sobran vagones.",
        },
        {
          text: "No, de ninguna forma",
          feedback: "Casi. Hay dos repartos que funcionan con cualquier tren. ¿Cuáles serán?",
        },
      ],
      why: {
        prompt: "¿Por qué?",
        keyIdea:
          "Porque 11 solo se puede dividir exactamente entre 1 y entre 11. Con grupos de 2, 3, 4, 5… siempre sobra algún vagón.",
      },
    },
    {
      id: "tren-7",
      section: "¿Y si el tren tuviera…?",
      kind: "choice",
      prompt: "7 vagones: ¿podrías repartirlos en grupos iguales sin que sobre ninguno?",
      explore: 7,
      options: [
        {
          text: "Sí, en grupos de 2",
          feedback: "Cuenta: 2 + 2 + 2 = 6… ¡sobra 1 vagón! Pruébalo en el taller.",
        },
        {
          text: "Sí, en grupos de 3",
          feedback: "3 + 3 = 6 y sobra 1 vagón. ¡Compruébalo pintándolo!",
        },
        {
          text: "Solo en 1 grupo de 7 o en 7 grupos de 1",
          correct: true,
          feedback: "¡Exacto! El 7 solo tiene dos divisores: el 1 y el 7.",
        },
      ],
      why: {
        prompt: "Explica tu respuesta.",
        keyIdea:
          "Con grupos de 2, 3, 4, 5 o 6 siempre sobran vagones. El 7 solo se puede dividir exactamente entre 1 y entre 7.",
      },
    },
    {
      id: "cualquier-numero",
      section: "¿Y si el tren tuviera…?",
      kind: "choice",
      prompt: "¿Podemos hacer agrupaciones en partes iguales con cualquier número de cubos?",
      options: [
        {
          text: "Sí, todos los números se pueden repartir en varios grupos iguales",
          feedback: "Piensa en el 7 y en el 11: ¿pudiste hacer grupos de 2 o de 3?",
        },
        {
          text: "Siempre podemos hacer 1 grupo con todos o grupos de 1, pero algunos números no admiten más repartos",
          correct: true,
          feedback:
            "¡Eso es! Todo número se puede dividir entre 1 y entre sí mismo. Algunos, como el 7 o el 11, no tienen más divisores.",
        },
        {
          text: "No, los números impares nunca se pueden repartir",
          feedback: "Prueba con el 9 o el 15 en el taller: ¡son impares y sí se pueden repartir en grupos iguales!",
        },
      ],
      why: {
        prompt: "Pon un ejemplo.",
        keyIdea: "Por ejemplo, el 12 se reparte de 6 formas, pero el 7 solo de 2: 1 grupo de 7 o 7 grupos de 1.",
      },
    },
    {
      id: "otros-numeros",
      section: "¿Y si el tren tuviera…?",
      kind: "multi",
      prompt:
        "¿Qué otros números de vagones se te ocurren con los que NO se puedan formar grupos iguales (aparte de 1 grupo con todos o grupos de 1)? Marca todos los que haya entre 2 y 30.",
      min: 2,
      max: 30,
      correct: range(2, 30).filter(isPrime),
      success:
        "¡Genial! 2, 3, 5, 7, 11, 13, 17, 19, 23 y 29 se llaman números primos: solo tienen dos divisores, el 1 y ellos mismos.",
      wrongHint: function (n) {
        var d = divisors(n).filter(function (x) { return x !== 1 && x !== n; })[0];
        return `El ${n} sí se puede repartir: prueba grupos de ${d}.`;
      },
    },
    {
      id: "dos-partes",
      section: "Para pensar más",
      kind: "multi",
      intro: "Recuerda la misión del robot TRENCACUBS: solo se puede hacer una ruptura.",
      prompt: "¿Qué trenes se pueden romper en dos partes iguales?",
      min: 5,
      max: 12,
      correct: [6, 8, 10, 12],
      success: "¡Muy bien! 6, 8, 10 y 12 se parten en dos mitades iguales.",
      wrongHint: function (n) { return `Si rompes el tren de ${n} por la mitad, ¿quedan las dos partes iguales? Pruébalo.`; },
    },
    {
      id: "en-comun",
      section: "Para pensar más",
      kind: "open",
      prompt: "¿Qué tienen en común los números 6, 8, 10 y 12?",
      keyIdea:
        "Todos son números pares: se pueden dividir entre 2 sin que sobre nada. Decimos que son divisibles por 2.",
    },
    {
      id: "2y6",
      section: "Para pensar más",
      kind: "open",
      prompt: "En el tren de 12, ¿por qué 2 grupos de 6 y 6 grupos de 2 no son el mismo reparto?",
      explore: 12,
      keyIdea:
        "Porque en uno hay 2 grupos grandes de 6 vagones y en el otro 6 grupos pequeños de 2. Los dos números son divisores de 12 y van en pareja: 2 × 6 = 12.",
    },
    {
      id: "primo",
      section: "Para pensar más",
      kind: "choice",
      prompt:
        "Un número que solo se puede repartir en 1 grupo o en grupos de 1 (solo tiene 2 divisores) se llama…",
      options: [
        { text: "Número par", feedback: "Los pares se pueden partir en 2 grupos iguales, como el 12. ¡Y el 12 tiene muchos divisores!" },
        { text: "Número primo", correct: true, feedback: "¡Correcto! El 7, el 11 y el 13 son números primos." },
        {
          text: "Número compuesto",
          feedback: "Los compuestos son los que tienen MÁS de 2 divisores, como el 12 o el 18.",
        },
      ],
    },
  ]);

  /** Corrige una pregunta de marcar números. */
  function checkMulti(selected, correct) {
    var wrong = selected.filter(function (n) { return correct.indexOf(n) === -1; }).sort(function (a, b) { return a - b; });
    var missing = correct.filter(function (n) { return selected.indexOf(n) === -1; }).length;
    return { correct: wrong.length === 0 && missing === 0, missing: missing, wrong: wrong };
  }

  window.Reflexion = { QUESTIONS: QUESTIONS, checkMulti: checkMulti };
})();
