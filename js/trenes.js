// Lógica de los trenes de cubos: repartos en grupos iguales y divisores.
// No toca la página: solo hace cuentas.
(function () {
  "use strict";

  var MIN_TRAIN = 2;
  var MAX_TRAIN = 40;

  function divisors(n) {
    var result = [];
    for (var d = 1; d <= n; d++) if (n % d === 0) result.push(d);
    return result;
  }

  function isPrime(n) {
    return n > 1 && divisors(n).length === 2;
  }

  /** Longitudes de los tramos seguidos del mismo color. */
  function segments(colors) {
    var lengths = [];
    var prev;
    colors.forEach(function (c) {
      if (c !== null && c === prev) lengths[lengths.length - 1] += 1;
      else lengths.push(1);
      prev = c;
    });
    return lengths;
  }

  /** Dice qué ha pintado el alumno: vacío, incompleto, válido, con resto o desigual. */
  function analyzeRow(colors) {
    var missing = colors.filter(function (c) { return c === null; }).length;
    if (missing === colors.length) return { kind: "empty" };
    if (missing > 0) return { kind: "incomplete", missing: missing };

    var sizes = segments(colors);
    var first = sizes[0];
    var same = function (s) { return s === first; };
    if (sizes.every(same)) return { kind: "valid", groups: sizes.length, size: first };

    var head = sizes.slice(0, -1);
    var last = sizes[sizes.length - 1];
    if (head.every(same) && last < first) {
      return { kind: "remainder", groups: head.length, size: first, leftover: last };
    }
    return { kind: "unequal", sizes: sizes };
  }

  function pluralGroups(groups, size) {
    var g = groups === 1 ? "1 grupo" : groups + " grupos";
    var v = size === 1 ? "1 vagón" : size + " vagones";
    return g + " de " + v;
  }

  /** Pista cada vez más concreta cuando el alumno cree que ya lo tiene todo. */
  function hintFor(n, foundSizes, level) {
    var missing = divisors(n).filter(function (d) { return foundSizes.indexOf(d) === -1; });
    if (missing.length === 0) return "";
    var count = missing.length === 1
      ? "Aún queda 1 forma escondida"
      : "Aún quedan " + missing.length + " formas escondidas";
    if (level <= 1) return count + ". ¡Sigue investigando!";
    if (level === 2) {
      return count + ". Pista: prueba grupos de 1, de 2, de 3, de 4… en orden, y mira en cuáles no sobra ningún vagón.";
    }
    var smallest = missing[0];
    return count + ". Pista: ¿has probado a hacer grupos de " + (smallest === 1 ? "1 vagón" : smallest + " vagones") + "?";
  }

  window.Trenes = {
    MIN_TRAIN: MIN_TRAIN,
    MAX_TRAIN: MAX_TRAIN,
    divisors: divisors,
    isPrime: isPrime,
    segments: segments,
    analyzeRow: analyzeRow,
    pluralGroups: pluralGroups,
    hintFor: hintFor
  };
})();
