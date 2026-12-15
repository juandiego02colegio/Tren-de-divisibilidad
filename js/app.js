// Taller de trenes · la parte que se ve y se toca.
// Una sola página (index.html) con tres pantallas:
//   #/            inicio con los trenes
//   #/tren/12     taller para pintar un tren de 12 vagones
//   #/reflexion   preguntas de reflexión
(function () {
  "use strict";

  const T = window.Trenes;
  const QUESTIONS = window.Reflexion.QUESTIONS;
  const checkMulti = window.Reflexion.checkMulti;
  const app = document.getElementById("app");

  const COLORS = [
    ["rojo", "Rojo"], ["azul", "Azul"], ["amarillo", "Amarillo"], ["verde", "Verde"],
    ["naranja", "Naranja"], ["morado", "Morado"], ["lima", "Verde claro"], ["celeste", "Celeste"],
    ["rosa", "Rosa"], ["marron", "Marrón"], ["negro", "Negro"], ["blanco", "Blanco"]
  ];
  const MISSIONS = [
    { n: 12, groups: 3, size: 4 },
    { n: 18, groups: 2, size: 9 },
    { n: 24, groups: 4, size: 6 }
  ];

  /* ---------- Trabajo guardado en este dispositivo ---------- */

  const KEY = "taller-trenes-v1";
  let state = loadState();

  function loadState() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        return { trains: p.trains || {}, reflection: p.reflection || {} };
      }
    } catch (e) { /* sin almacenamiento: se trabaja en memoria */ }
    return { trains: {}, reflection: {} };
  }

  function save() {
    try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* lleno o bloqueado */ }
  }

  let idCounter = 0;
  function newRow(n) {
    idCounter += 1;
    return { id: Date.now().toString(36) + "-" + idCounter, colors: new Array(n).fill(null) };
  }
  function newTrain(n) {
    return { rows: [newRow(n)], failedSizes: [], hintLevel: 0 };
  }
  function foundSizes(t) {
    return (t ? t.rows : []).filter((r) => r.done).map((r) => r.done.size);
  }

  /* ---------- Ayudas para dibujar ---------- */

  function esc(text) {
    return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  const ICONS = {
    right: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    left: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    undo: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    eraser: '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
    star: '<path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3z"/>',
    pencil: '<path d="M21.2 6.8a1 1 0 0 0-4-4L3.8 16.2a2 2 0 0 0-.5.8L2 21.4a.5.5 0 0 0 .6.6l4.4-1.3a2 2 0 0 0 .8-.5z"/><path d="m15 5 4 4"/>',
    question: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>'
  };
  function icon(name, extra) {
    return '<svg class="icon' + (extra ? " " + extra : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + "</svg>";
  }

  function cube(color) {
    return '<span class="cube" style="--cube-color: var(--cube-' + color + ')"></span>';
  }

  /** Tren pequeño dibujado por grupos (solo para mostrar). */
  function miniTrain(groups, size, cls, colors) {
    let html = '<div class="mini-train ' + (cls || "") + '" aria-hidden="true">';
    for (let g = 0; g < groups; g++) {
      const color = colors ? colors[g] : COLORS[g % COLORS.length][0];
      html += '<div class="group">' + cube(color).repeat(size) + "</div>";
    }
    return html + "</div>";
  }

  /* ---------- Navegación ---------- */

  let view = { name: "home" };
  let ui = {}; // lo que no hace falta guardar: color elegido, avisos, pregunta actual…

  function parseHash() {
    const h = window.location.hash.replace(/^#\/?/, "");
    if (h === "") return { name: "home" };
    if (h === "reflexion") return { name: "reflexion" };
    const m = /^tren\/(\d+)$/.exec(h);
    if (m) {
      const n = Number(m[1]);
      if (n >= T.MIN_TRAIN && n <= T.MAX_TRAIN) return { name: "tren", n: n };
    }
    return { name: "404" };
  }

  function go() {
    view = parseHash();
    ui = {};
    if (view.name === "tren") {
      ui = { brush: "rojo", feedback: {}, hint: null };
      if (!state.trains[view.n]) { state.trains[view.n] = newTrain(view.n); save(); }
    }
    if (view.name === "reflexion") {
      // Continuar por la primera pregunta sin responder.
      const first = QUESTIONS.findIndex((q) => !state.reflection[q.id]);
      setStep(first === -1 ? 0 : first);
    }
    render();
    window.scrollTo(0, 0);
  }

  function render() {
    document.querySelectorAll("[data-nav]").forEach((a) => {
      const on = a.dataset.nav === "reflexion" ? view.name === "reflexion" : view.name === "home";
      a.classList.toggle("active", on);
    });
    if (view.name === "home") { document.title = "Taller de trenes · Divisibilidad para 5º de primaria"; app.innerHTML = homeView(); }
    else if (view.name === "tren") { document.title = "Tren de " + view.n + " vagones · Taller de trenes"; app.innerHTML = trainView(); }
    else if (view.name === "reflexion") { document.title = "¡Reflexionamos! · Taller de trenes"; app.innerHTML = reflectionView(); }
    else {
      document.title = "Página no encontrada · Taller de trenes";
      app.innerHTML = '<div class="not-found"><h1>Este tren no existe</h1><p class="muted">Los trenes tienen entre ' +
        T.MIN_TRAIN + " y " + T.MAX_TRAIN + ' vagones.</p><a class="btn" href="#/">Volver al inicio</a></div>';
    }
  }

  /* ---------- Inicio ---------- */

  function homeView() {
    const answered = Object.keys(state.reflection).length;

    const missions = MISSIONS.map((m) => {
      const t = state.trains[m.n];
      const found = foundSizes(t).length;
      const done = t && t.claimed && found === T.divisors(m.n).length;
      const badge = done
        ? '<span class="pill pill-success">' + icon("check") + " Completado</span>"
        : found > 0 ? '<span class="pill pill-soft">' + found + (found === 1 ? " reparto" : " repartos") + "</span>" : "";
      return '<a class="panel mission" href="#/tren/' + m.n + '">' +
        '<div class="top"><span class="big">' + m.n + "</span>" + badge + "</div>" +
        '<span class="label">vagones</span>' + miniTrain(m.groups, m.size, "w-m") +
        '<span class="go">' + (found > 0 ? "Seguir" : "Empezar") + " " + icon("right") + "</span></a>";
    }).join("");

    const steps = [
      ["search", "1. Investiga con los cubos", "Construye el tren y sepáralo en grupos iguales. ¿En cuántos grupos puedes partirlo?"],
      ["pencil", "2. Píntalo aquí", "Elige un color y arrastra el dedo por los vagones. Cada grupo, de un color distinto al de su vecino."],
      ["check", "3. Comprueba", "La app te dice si los grupos son iguales o si sobra algún vagón. ¡Busca todas las formas!"]
    ].map((s) => '<div class="step">' + icon(s[0]) + "<h3>" + s[1] + "</h3><p>" + s[2] + "</p></div>").join("");

    return '<div class="home">' +
      '<section class="hero"><div>' +
        '<span class="tag">Matemáticas · 5º de primaria</span>' +
        '<h1>¿De cuántas formas puedes <span class="mark">repartir</span> un tren?</h1>' +
        '<p class="lead">Construye el tren con tus cubos, sepáralo en grupos iguales y píntalo aquí. Investiga hasta encontrar todas las formas… ¡sin que sobre ningún vagón!</p>' +
        '<div class="row"><a class="btn btn-xl" href="#/tren/12">Empezar con 12 vagones ' + icon("right") + "</a>" +
        '<a class="btn btn-soft btn-xl" href="#/reflexion">¡Reflexionamos!</a></div>' +
      "</div>" +
      '<div class="panel demo"><p class="display small muted">Un tren de 12 vagones, repartido de 3 formas:</p><div class="examples">' +
        miniTrain(2, 6, "w-l chug") + miniTrain(3, 4, "w-l chug") + miniTrain(6, 2, "w-l chug") +
        '<div class="mini-train w-l" aria-hidden="true"><div class="group">' + cube("azul").repeat(5) + '</div><div class="group">' + cube("rojo").repeat(5) +
          '</div><div class="leftover">' + cube("negro").repeat(2) + "</div></div>" +
        '<p class="small muted">Con grupos de 5… <strong class="text-accent">¡sobran 2 vagones!</strong></p>' +
      "</div></div></section>" +

      '<section class="steps">' + steps + "</section>" +

      '<section><h2 class="section-title">Construimos trenes</h2><p class="muted">Empieza por los trenes de la ficha.</p>' +
      '<div class="missions">' + missions +
        '<div class="custom"><span class="title">¿Y si el tren tuviera…?</span>' +
        '<p class="small">Elige cuántos vagones tiene tu tren (' + T.MIN_TRAIN + " a " + T.MAX_TRAIN + ").</p>" +
        '<form data-form="custom"><input class="field" type="number" inputmode="numeric" min="' + T.MIN_TRAIN + '" max="' + T.MAX_TRAIN +
          '" placeholder="15" aria-label="Número de vagones" data-input="custom">' +
          '<button class="btn btn-ink" type="submit" disabled>Ir</button></form>' +
        '<div class="quick">' + [7, 11, 15, 20, 36].map((n) => '<a class="chip" href="#/tren/' + n + '">' + n + "</a>").join("") + "</div></div>" +
      "</div></section>" +

      '<section class="panel reflect-cta">' + icon("question") +
        '<div class="text"><h2>¡Reflexionamos!</h2><p class="muted">Cuando hayas investigado los trenes, responde a las preguntas y descubre qué son los divisores y los números primos.' +
        (answered > 0 ? " Llevas " + answered + " de " + QUESTIONS.length + " preguntas." : "") + "</p></div>" +
        '<a class="btn btn-xl" href="#/reflexion">' + (answered > 0 ? "Continuar" : "Empezar") + " " + icon("right") + "</a></section>" +

      '<div class="center"><button class="btn btn-ghost btn-sm" data-action="reset-all">' + icon("trash") + " Empezar de cero (para el siguiente alumno)</button></div>" +
    "</div>";
  }

  /* ---------- Taller: pintar un tren ---------- */

  function trainView() {
    const n = view.n;
    const train = state.trains[n];
    const all = T.divisors(n);
    const found = foundSizes(train);
    const sortedDone = train.rows.filter((r) => r.done).map((r) => r.done).sort((a, b) => b.groups - a.groups);
    const completed = !!train.claimed && found.length === all.length;

    const palette = COLORS.map((c) =>
      '<button type="button" class="swatch" role="radio" aria-checked="' + (ui.brush === c[0]) + '" aria-label="' + c[1] + '" title="' + c[1] +
      '" data-active="' + (ui.brush === c[0]) + '" data-action="brush" data-color="' + c[0] + '" style="--cube-color: var(--cube-' + c[0] + ')"></button>'
    ).join("") +
      '<button type="button" class="eraser" role="radio" aria-checked="' + (ui.brush === null) + '" data-active="' + (ui.brush === null) +
      '" data-action="brush" data-color="">' + icon("eraser") + " Goma</button>";

    const notebook = '<div class="panel"><h2>Mi cuaderno</h2>' +
      '<p class="sub text-success">Repartos en grupos iguales (' + sortedDone.length + ")</p>" +
      (sortedDone.length === 0
        ? '<p class="small muted">Todavía ninguno. ¡Pinta tu primer tren!</p>'
        : '<ul class="found-list">' + sortedDone.map((d) =>
            "<li><span>" + T.pluralGroups(d.groups, d.size) + "</span>" + miniTrain(d.groups, d.size, "tight " + (n > 24 ? "w-xs" : "w-s")) + "</li>").join("") + "</ul>") +
      '<p class="sub text-accent">Grupos que NO salen exactos</p>' +
      (train.failedSizes.length > 0
        ? '<div class="failed">' + train.failedSizes.slice().sort((a, b) => a - b).map((s) => "<span>de " + s + " (sobran " + (n % s) + ")</span>").join("") + "</div>"
        : '<p class="small muted">Si pruebas un tamaño y te sobran vagones, aparecerá aquí.</p>') +
      "</div>";

    const status = completed
      ? '<div class="panel celebrate">' + icon("star") + "<h3>¡Lo has conseguido!</h3>" +
        "<p>" + n + " vagones se pueden repartir en grupos iguales de <strong>" + (all.length === 2 ? "solo 2 formas" : all.length + " formas") +
        "</strong>. Los tamaños de grupo que funcionan son <strong>" + all.join(", ") + "</strong>.</p>" +
        "<p>A estos números los llamamos <strong>divisores de " + n + "</strong>." +
        (all.length === 2 ? " Como " + n + " solo tiene 2 divisores, es un número primo." : "") + "</p>" +
        '<div class="row"><a class="btn" href="#/reflexion">¡Reflexionamos! ' + icon("right") + '</a><a class="btn btn-soft" href="#/">Otro tren</a></div></div>'
      : '<div class="panel claim"><p class="display">¿Has encontrado todas las formas?</p>' +
        '<button class="btn btn-ink btn-full" data-action="claim"' + (found.length === 0 ? " disabled" : "") + ">" + icon("star") + " ¡Creo que ya las tengo todas!</button>" +
        (ui.hint ? '<p class="hint" role="status">' + icon("bulb") + "<span>" + esc(ui.hint) + "</span></p>" : "") + "</div>";

    return '<div class="workshop">' +
      '<div><a class="back" href="#/">' + icon("left") + " Todos los trenes</a>" +
        '<h1 class="page-title">Tren de <span class="mark">' + n + "</span> vagones</h1>" +
        '<p class="page-intro">Construye el tren con tus cubos y sepáralo en <strong>grupos iguales</strong> de todas las formas posibles. Después pinta cada reparto aquí: cada grupo de un color distinto al de su vecino.</p></div>' +
      '<div class="palette-bar"><span class="display">Elige color:</span><div class="palette" role="radiogroup" aria-label="Colores">' + palette + "</div></div>" +
      '<div class="work-grid"><div class="trains">' + train.rows.map(rowView).join("") +
        '<div class="row"><button class="btn btn-soft" data-action="add-row">' + icon("plus") + " Añadir otro tren</button>" +
        '<button class="btn btn-ghost" data-action="restart">' + icon("undo") + " Empezar este tren de nuevo</button></div></div>" +
      '<aside class="notebook">' + notebook + status + "</aside></div>" +
    "</div>";
  }

  function rowView(row, index) {
    const n = row.colors.length;

    if (row.done) {
      // Reparto conseguido: se muestran los grupos separados.
      const sizes = T.segments(row.colors);
      let start = 0;
      const groups = sizes.map((len) => {
        const cubes = row.colors.slice(start, start + len).map((c) => cube(c || "blanco")).join("");
        start += len;
        return '<div class="group" style="grid-template-columns: repeat(' + len + ", minmax(0, 1fr)); flex: " + len + " 1 0; min-width: " + (len * 1.1) + 'rem">' + cubes + "</div>";
      }).join("");
      return '<div class="train-row done panel"><div class="head"><span class="name">Tren ' + (index + 1) + "</span>" +
        '<span class="pill pill-success">' + icon("check") + " " + T.pluralGroups(row.done.groups, row.done.size) + "</span></div>" +
        '<div class="done-groups" style="max-width: min(100%, ' + (n * 3 + sizes.length) + 'rem)">' + groups + "</div></div>";
    }

    const fb = ui.feedback[row.id];
    const cubes = row.colors.map((c, i) =>
      '<button type="button" data-cube-index="' + i + '" aria-label="Vagón ' + (i + 1) + (c ? ", pintado" : ", sin pintar") + '">' +
      '<span class="cube" data-empty="' + (c === null) + '"' + (c ? ' style="--cube-color: var(--cube-' + c + ')"' : "") + "></span>" +
      '<span class="num">' + (i + 1) + "</span></button>").join("");

    return '<div class="train-row panel" data-row="' + row.id + '"><div class="head"><span class="name">Tren ' + (index + 1) + "</span>" +
      '<div class="row" style="gap: 0.5rem"><button class="btn btn-ghost btn-sm" data-action="clear-row" aria-label="Borrar este tren">' + icon("undo") + " Borrar</button>" +
      '<button class="btn btn-ink btn-sm" data-action="check-row">' + icon("check") + " Comprobar</button></div></div>" +
      '<div class="paint-grid" style="grid-template-columns: repeat(' + n + ", minmax(0, 1fr)); max-width: min(100%, " + (n * 3) + 'rem)">' + cubes + "</div>" +
      (fb ? '<p class="note ' + fb.tone + '" role="status">' + esc(fb.text) + "</p>" : "") +
      (ui.brush === null ? '<p class="using-eraser">' + icon("eraser") + " Estás usando la goma</p>" : "") +
      "</div>";
  }

  /** Pinta un vagón sin redibujar toda la página (así se puede arrastrar el dedo). */
  function paintCube(button) {
    const rowEl = button.closest("[data-row]");
    const row = state.trains[view.n].rows.find((r) => r.id === rowEl.dataset.row);
    const i = Number(button.dataset.cubeIndex);
    if (!row || row.done || row.colors[i] === ui.brush) return;
    row.colors[i] = ui.brush;
    save();

    const span = button.querySelector(".cube");
    span.dataset.empty = String(ui.brush === null);
    span.classList.remove("cube-pop");
    if (ui.brush) {
      span.style.setProperty("--cube-color", "var(--cube-" + ui.brush + ")");
      void span.offsetWidth; // reinicia la animación
      span.classList.add("cube-pop");
    } else {
      span.style.removeProperty("--cube-color");
    }
    button.setAttribute("aria-label", "Vagón " + (i + 1) + (ui.brush ? ", pintado" : ", sin pintar"));

    // Al cambiar el tren, el aviso anterior ya no vale.
    if (ui.feedback[row.id]) {
      delete ui.feedback[row.id];
      const note = rowEl.querySelector(".note");
      if (note) note.remove();
    }
  }

  let paintingGrid = null;
  function paintAt(x, y) {
    const el = document.elementFromPoint(x, y);
    const target = el && el.closest("[data-cube-index]");
    if (target && paintingGrid && paintingGrid.contains(target)) paintCube(target);
  }

  function checkRow(id) {
    const n = view.n;
    const train = state.trains[n];
    const row = train.rows.find((r) => r.id === id);
    if (!row) return;
    const a = T.analyzeRow(row.colors);
    const say = (tone, text) => { ui.feedback[id] = { tone: tone, text: text }; };

    if (a.kind === "empty") {
      say("info", "Elige un color y pinta los vagones. Puedes arrastrar el dedo.");
    } else if (a.kind === "incomplete") {
      say("info", "Te " + (a.missing === 1 ? "falta 1 vagón" : "faltan " + a.missing + " vagones") + " por pintar. ¡Hay que usar todos los vagones!");
    } else if (a.kind === "unequal") {
      say("error", "Los grupos no son iguales: tienen " + a.sizes.join(", ") + " vagones. Recuerda: pinta cada grupo de un color distinto al de su vecino.");
    } else if (a.kind === "remainder") {
      if (train.failedSizes.indexOf(a.size) === -1) train.failedSizes.push(a.size);
      say("warn", "Has hecho " + T.pluralGroups(a.groups, a.size) + ", pero ¡" + (a.leftover === 1 ? "sobra 1 vagón" : "sobran " + a.leftover + " vagones") +
        "! Con " + n + " vagones, los grupos de " + a.size + " no salen exactos. Lo apunto en tu cuaderno.");
    } else if (foundSizes(train).indexOf(a.size) !== -1) {
      say("info", "¡Este reparto (" + T.pluralGroups(a.groups, a.size) + ") ya lo tenías! Busca uno diferente.");
    } else {
      row.done = { groups: a.groups, size: a.size };
      delete ui.feedback[id];
      if (!train.rows.some((r) => !r.done)) train.rows.push(newRow(n)); // siempre queda un tren libre
      ui.hint = null;
    }
    save();
    render();
  }

  function claimAll() {
    const n = view.n;
    const train = state.trains[n];
    const found = foundSizes(train);
    if (found.length === T.divisors(n).length) {
      train.claimed = true;
      ui.hint = null;
    } else {
      train.hintLevel += 1;
      ui.hint = T.hintFor(n, found, train.hintLevel);
    }
    save();
    render();
  }

  /* ---------- Reflexión ---------- */

  function setStep(i) {
    ui.step = i;
    const q = QUESTIONS[i];
    const a = q ? state.reflection[q.id] : null;
    // Borrador de la pregunta en pantalla.
    ui.q = { selected: [], result: null, tries: 0, value: "", checked: null, text: "", saved: false };
    if (!q || !a) return;
    if (q.kind === "multi") {
      ui.q.selected = (a.value || []).slice();
      if (a.correct) ui.q.result = { correct: true, missing: 0, wrong: [] };
    } else if (q.kind === "number") {
      ui.q.value = a.value !== undefined ? String(a.value) : "";
      ui.q.checked = a.correct === undefined ? null : a.correct;
    } else {
      ui.q.text = (q.kind === "open" ? a.value : a.why) || "";
      ui.q.saved = !!ui.q.text;
    }
  }

  function saveAnswer(id, patch) {
    state.reflection[id] = Object.assign({}, state.reflection[id], patch);
    save();
  }

  function dotClass(a) {
    return a && a.correct ? " correct" : a ? " answered" : "";
  }

  function reflectionView() {
    const total = QUESTIONS.length;
    const step = ui.step;
    const q = QUESTIONS[step];

    const dots = QUESTIONS.map((x, i) =>
      '<button type="button" class="dot' + dotClass(state.reflection[x.id]) + (i === step ? " current" : "") + '" data-action="step" data-step="' + i +
      '" aria-label="Pregunta ' + (i + 1) + '"' + (i === step ? ' aria-current="true"' : "") + ">" + (i + 1) + "</button>").join("") +
      '<button type="button" class="dot summary' + (!q ? " current" : "") + '" data-action="step" data-step="' + total + '">Resumen</button>';

    let body;
    if (!q) {
      body = summaryView();
    } else {
      body = '<div class="panel question"><div class="meta"><span class="section">' + q.section + "</span>" +
        '<span class="small muted">Pregunta ' + (step + 1) + " de " + total + "</span></div>" +
        (q.intro ? '<p class="intro">' + q.intro + "</p>" : "") +
        "<h2>" + q.prompt + '</h2><div class="body">' + questionBody(q) + "</div>" +
        (q.explore ? '<a class="explore" href="#/tren/' + q.explore + '">' + icon("search") + " Investigar en el tren de " + q.explore + " vagones</a>" : "") +
        '<div class="nav"><button class="btn btn-soft" data-action="step" data-step="' + (step - 1) + '"' + (step === 0 ? " disabled" : "") + ">" + icon("left") + " Anterior</button>" +
        '<button class="btn" data-action="step" data-step="' + (step + 1) + '">' + (step === total - 1 ? "Ver resumen" : "Siguiente") + " " + icon("right") + "</button></div></div>";
    }

    return '<div class="reflection"><div><h1 class="page-title">¡Reflexionamos!</h1>' +
      '<p class="page-intro">Piensa con lo que has descubierto en los trenes. Si dudas, vuelve al taller e investiga con tus cubos.</p></div>' +
      '<div class="dots" aria-label="Preguntas">' + dots + "</div>" + body + "</div>";
  }

  function feedbackBox(ok, html) {
    return '<div class="fb' + (ok ? " ok" : "") + '" role="status">' + icon(ok ? "check" : "bulb") + "<div>" + html + "</div></div>";
  }

  function openBox(keyIdea) {
    return '<div class="open"><textarea rows="3" placeholder="Escribe aquí tu respuesta con tus palabras…" data-input="open">' + esc(ui.q.text) + "</textarea>" +
      '<button class="btn btn-ink" data-action="save-open"' + (ui.q.text.trim().length < 3 ? " disabled" : "") + ">" + icon("check") + " Guardar respuesta</button>" +
      (ui.q.saved ? '<div class="key-idea"><p class="display">Compara tu respuesta con esta idea:</p><p>' + keyIdea + "</p></div>" : "") + "</div>";
  }

  function questionBody(q) {
    const d = ui.q;
    const answer = state.reflection[q.id];

    if (q.kind === "multi") {
      let nums = "";
      for (let n = q.min; n <= q.max; n++) {
        const on = d.selected.indexOf(n) !== -1;
        const wrong = d.result && !d.result.correct && d.result.wrong.indexOf(n) !== -1;
        nums += '<button type="button" class="num-btn' + (wrong ? " wrong" : "") + '" aria-pressed="' + on + '" data-action="toggle" data-n="' + n + '">' + n + "</button>";
      }
      let fb = "";
      if (d.result && d.result.correct) fb = feedbackBox(true, q.success);
      else if (d.result) {
        fb = feedbackBox(false,
          (d.result.wrong.length ? "<p>" + q.wrongHint(d.result.wrong[0]) + "</p>" : "") +
          (d.result.missing > 0 ? "<p>" + (d.result.missing === 1 ? "Te falta 1 número." : "Te faltan " + d.result.missing + " números.") + " ¡Sigue investigando!</p>" : ""));
      }
      return '<div class="numbers">' + nums + '</div><div class="actions">' +
        '<button class="btn btn-ink" data-action="check-multi"' + (d.selected.length === 0 ? " disabled" : "") + ">" + icon("check") + " Comprobar</button>" +
        (d.tries >= 2 && d.result && !d.result.correct ? '<button class="btn btn-ghost" data-action="show-answer">Ver la respuesta</button>' : "") +
        "</div>" + fb;
    }

    if (q.kind === "number") {
      return '<form class="answer-form" data-form="number"><input class="field" type="number" inputmode="numeric" aria-label="Tu respuesta" data-input="number" value="' + esc(d.value) + '">' +
        '<button class="btn btn-ink" type="submit"' + (d.value === "" ? " disabled" : "") + ">" + icon("check") + " Comprobar</button></form>" +
        (d.checked === true ? feedbackBox(true, q.success) : d.checked === false ? feedbackBox(false, q.hint) : "");
    }

    if (q.kind === "choice") {
      const chosen = answer && typeof answer.value === "number" ? answer.value : null;
      const opt = chosen !== null ? q.options[chosen] : null;
      const options = q.options.map((o, i) => {
        const mine = chosen === i;
        return '<button type="button" class="option' + (mine ? (o.correct ? " right" : " wrong") : "") + '" data-action="choose" data-i="' + i + '">' +
          '<span class="letter">' + (mine ? icon(o.correct ? "check" : "x") : String.fromCharCode(65 + i)) + "</span>" + o.text + "</button>";
      }).join("");
      return '<div class="options">' + options + "</div>" +
        (opt ? feedbackBox(!!opt.correct, opt.feedback) : "") +
        (opt && opt.correct && q.why ? '<div class="why"><p class="ask">' + q.why.prompt + "</p>" + openBox(q.why.keyIdea) + "</div>" : "");
    }

    return openBox(q.keyIdea);
  }

  function summaryView() {
    const answered = QUESTIONS.filter((q) => state.reflection[q.id]).length;
    const correct = QUESTIONS.filter((q) => state.reflection[q.id] && state.reflection[q.id].correct).length;

    const show = (q, a) => {
      if (!a) return '<span class="muted">Sin responder</span>';
      if (q.kind === "choice") {
        const o = typeof a.value === "number" ? q.options[a.value] : null;
        return (o ? o.text : "") + (a.why ? "<em>«" + esc(a.why) + "»</em>" : "");
      }
      if (Array.isArray(a.value)) return a.value.join(", ");
      return q.kind === "open" ? "<em>«" + esc(a.value) + "»</em>" : esc(a.value);
    };

    return '<div class="panel question summary-panel">' + icon("star", "big") +
      "<h2>" + (answered === QUESTIONS.length ? "¡Misión cumplida!" : "Tu resumen") + "</h2>" +
      '<p class="muted">Has respondido ' + answered + " de " + QUESTIONS.length + " preguntas" +
      (correct > 0 ? " y has acertado " + correct + " a la primera o tras investigar" : "") + ".</p>" +
      '<ol class="summary-list">' + QUESTIONS.map((q, i) => {
        const a = state.reflection[q.id];
        return '<li><button type="button" class="summary-item" data-action="step" data-step="' + i + '"><span class="n' + dotClass(a) + '">' + (i + 1) + "</span>" +
          '<span><span class="q">' + q.prompt + '</span><span class="a">' + show(q, a) + "</span></span></button></li>";
      }).join("") + "</ol></div>";
  }

  /* ---------- Lo que pasa al tocar ---------- */

  const ACTIONS = {
    "reset-all": function () {
      if (!window.confirm("¿Borrar todo el trabajo guardado en este dispositivo?")) return;
      state = { trains: {}, reflection: {} };
      save();
      render();
    },
    brush: function (el) { ui.brush = el.dataset.color || null; render(); },
    "check-row": function (el) { checkRow(el.closest("[data-row]").dataset.row); },
    "clear-row": function (el) {
      const id = el.closest("[data-row]").dataset.row;
      const row = state.trains[view.n].rows.find((r) => r.id === id);
      row.colors = new Array(view.n).fill(null);
      delete ui.feedback[id];
      save();
      render();
    },
    "add-row": function () { state.trains[view.n].rows.push(newRow(view.n)); save(); render(); },
    restart: function () {
      if (!window.confirm("¿Borrar todos los trenes de " + view.n + " vagones y empezar otra vez?")) return;
      state.trains[view.n] = newTrain(view.n);
      ui.feedback = {};
      ui.hint = null;
      save();
      render();
    },
    claim: claimAll,
    step: function (el) {
      setStep(Math.max(0, Math.min(QUESTIONS.length, Number(el.dataset.step))));
      render();
    },
    toggle: function (el) {
      const n = Number(el.dataset.n);
      const s = ui.q.selected;
      ui.q.selected = s.indexOf(n) !== -1 ? s.filter((x) => x !== n) : s.concat(n);
      ui.q.result = null;
      render();
    },
    "check-multi": function () {
      const q = QUESTIONS[ui.step];
      const r = checkMulti(ui.q.selected, q.correct);
      ui.q.result = r;
      ui.q.tries += 1;
      saveAnswer(q.id, { value: ui.q.selected.slice().sort((a, b) => a - b), correct: r.correct });
      render();
    },
    "show-answer": function () {
      const q = QUESTIONS[ui.step];
      ui.q.selected = q.correct.slice();
      ui.q.result = { correct: true, missing: 0, wrong: [] };
      saveAnswer(q.id, { value: q.correct.slice(), correct: false }); // vista, no acertada
      render();
    },
    choose: function (el) {
      const q = QUESTIONS[ui.step];
      const i = Number(el.dataset.i);
      saveAnswer(q.id, { value: i, correct: !!q.options[i].correct });
      render();
    },
    "save-open": function () {
      const q = QUESTIONS[ui.step];
      const text = ui.q.text.trim();
      saveAnswer(q.id, q.kind === "open" ? { value: text } : { why: text });
      ui.q.saved = true;
      render();
    }
  };

  document.addEventListener("click", function (e) {
    const cubeBtn = e.target.closest("[data-cube-index]");
    if (cubeBtn) { paintCube(cubeBtn); return; } // también sirve para el teclado
    const el = e.target.closest("[data-action]");
    if (el && !el.disabled && ACTIONS[el.dataset.action]) ACTIONS[el.dataset.action](el);
  });

  // Pintar arrastrando el dedo, el lápiz o el ratón.
  document.addEventListener("pointerdown", function (e) {
    const grid = e.target.closest(".paint-grid");
    if (!grid) return;
    paintingGrid = grid;
    try { grid.setPointerCapture(e.pointerId); } catch (err) { /* no pasa nada */ }
    paintAt(e.clientX, e.clientY);
  });
  document.addEventListener("pointermove", function (e) { if (paintingGrid) paintAt(e.clientX, e.clientY); });
  document.addEventListener("pointerup", function () { paintingGrid = null; });
  document.addEventListener("pointercancel", function () { paintingGrid = null; });

  document.addEventListener("input", function (e) {
    const kind = e.target.dataset.input;
    if (kind === "custom") {
      const n = Number(e.target.value);
      const ok = e.target.value !== "" && Number.isInteger(n) && n >= T.MIN_TRAIN && n <= T.MAX_TRAIN;
      e.target.form.querySelector("button").disabled = !ok;
    } else if (kind === "number") {
      ui.q.value = e.target.value;
      ui.q.checked = null;
      e.target.form.querySelector("button").disabled = e.target.value === "";
      const fb = app.querySelector(".question .fb");
      if (fb) fb.remove();
    } else if (kind === "open") {
      ui.q.text = e.target.value;
      ui.q.saved = false;
      const box = e.target.closest(".open");
      box.querySelector("button").disabled = ui.q.text.trim().length < 3;
      const idea = box.querySelector(".key-idea");
      if (idea) idea.remove();
    }
  });

  document.addEventListener("submit", function (e) {
    const kind = e.target.dataset.form;
    if (!kind) return;
    e.preventDefault();
    if (kind === "custom") {
      const n = Number(e.target.querySelector("input").value);
      if (Number.isInteger(n) && n >= T.MIN_TRAIN && n <= T.MAX_TRAIN) window.location.hash = "#/tren/" + n;
    } else if (kind === "number" && ui.q.value !== "") {
      const q = QUESTIONS[ui.step];
      ui.q.checked = Number(ui.q.value) === q.correct;
      saveAnswer(q.id, { value: Number(ui.q.value), correct: ui.q.checked });
      render();
    }
  });

  window.addEventListener("hashchange", go);
  go();
})();
