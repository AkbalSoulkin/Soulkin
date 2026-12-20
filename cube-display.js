(() => {
  "use strict";

  const parent =
    document.getElementById("soulkinCube1");

  if (!parent ||
      document.getElementById("soulkinCubeDisplayControls")) return;

  const NS = "http://www.w3.org/2000/svg";
  const HTML = "http://www.w3.org/1999/xhtml";

  const svg = (tag, attrs = {}) => {
    const node = document.createElementNS(NS, tag);

    for (const [key, val] of Object.entries(attrs)) {
      node.setAttribute(key, val);
    }

    return node;
  };

  // ===== VERTALINGEN =====

  const translations = {

    en: {
      label: "Cube display",
      binary: "Binary",
      fractals: "Fractals",
      letters: "Letters",
      numbers: "Numbers",
      symbols: "Symbols"
    },

    nl: {
      label: "Kubusweergave",
      binary: "Binair",
      fractals: "Fractalen",
      letters: "Letters",
      numbers: "Getallen",
      symbols: "Symbolen"
    },

    jp: {
      label: "キューブ表示",
      binary: "二進数",
      fractals: "フラクタル",
      letters: "文字",
      numbers: "数字",
      symbols: "記号"
    },

    ru: {
      label: "Вид куба",
      binary: "Двоичный код",
      fractals: "Фракталы",
      letters: "Буквы",
      numbers: "Числа",
      symbols: "Символы"
    },

    tr: {
      label: "Küp görünümü",
      binary: "İkili kod",
      fractals: "Fraktallar",
      letters: "Harfler",
      numbers: "Sayılar",
      symbols: "Semboller"
    }

  };

  const modes = [
    "binary",
    "fractals",
    "letters",
    "numbers",
    "symbols"
  ];

  // ===== WERKVELDEN =====

  const workfieldCodes = [
    "0001", "0011", "0010", "0000", "01",
    "0111", "0110", "0100", "0101", "11",
    "1110", "1100", "1101", "1111", "10",
    "1000", "1001", "1011", "1010", "00"
  ];

  const workfieldNames = [
    "imix", "ik", "akbal", "kan", "chicchan",
    "cimi", "manik", "lamat", "muluc", "oc",
    "chuen", "eb", "ben", "ix", "men",
    "cib", "caban", "etznab", "cauac", "ahau"
  ];

  const workfieldLetters = {
    
    "00": "P",
    "01": "B",
    "10": "D",
    "11": "Q",

    "0000": "H",
    "0001": "M",
    "0010": "N",
    "0011": "T",

    "0100": "Ş",
    "0101": "J",
    "0110": "Y",
    "0111": "R",

    "1000": "F",
    "1001": "V",
    "1010": "G",
    "1011": "L",

    "1100": "S",
    "1101": "Z",
    "1110": "C",
    "1111": "Ç"
  };

  const gRoute = [
    "0", "001", "101", "011", "111",
    "110", "010", "100", "000"
  ];

  const toneRoute = [
    "101", "000", "111", "010",
    "101", "000", "111", "010",
    "1",
    "001", "100", "011", "110"
  ];

  // ===== VOORLOPIGE KLINKERS =====

  const vowels = {
    "00": "O",
    "01": "U",
    "10": "E",
    "11": "I",
    ...window.SoulkinCubeVowels
  };

  const fieldOrder = [
    "1010", "1011", "0011", "0111", "1111",
    "1110", "1101", "0110", "1001",
    "0010", "0001", "0000",
    "1000", "1100", "0100", "0101",

    "11", "01", "10", "00"
  ];

  const gOrder = [
    "010", "011", "111",
    "110", "0", "001",
    "000", "100", "101"
  ];

  const crossOrder = [
    "110", "111", "011",
    "010", "1", "101",
    "100", "000", "001"
  ];

  let mode = "binary";

  let lastTone =
    typeof tone === "number" ? tone : 0;

  const cells = [];

  const imageMode = () =>
    mode === "fractals" || mode === "symbols";

  // ===== BESTAANDE CELLEN OPZOEKEN =====

  function addCells(id, kind, expected) {

    const cube = document.getElementById(id);

    if (!cube) return;

    const groups = Array.from(cube.children)
      .filter(n => n.localName === "g");

    const cellsGroup = groups.find(g =>
      Array.from(g.children).some(n =>
        n.localName === "g" &&
        n.querySelector("rect")
      )
    );

    const labelsGroup = groups.find(g =>
      Array.from(g.children).some(n =>
        n.localName === "g" &&
        n.querySelector("text")
      )
    );

    if (!cellsGroup || !labelsGroup) return;

    const backgroundCells =
      Array.from(cellsGroup.children);

    const labelCells =
      Array.from(labelsGroup.children);

    if (
      backgroundCells.length !== expected.length ||
      labelCells.length !== expected.length
    ) {
      console.warn(
        "Soulkin cube-display: unexpected grid:",
        id
      );

      return;
    }

    const records = labelCells.map((group, i) => {

      const label = group.querySelector("text");

      const rect =
        backgroundCells[i].querySelector("rect");

      if (!label || !rect) return null;

      const raw =
        group.dataset.soulkinCode ||
        label.textContent.trim();

      const code =
        expected.includes(raw) ? raw : expected[i];

      return {
        kind,
        code,
        group,
        label,
        rect,

        originalFont:
          label.getAttribute("font-size") || "18"
      };

    });

    if (
      records.some(cell => !cell) ||
      new Set(records.map(cell => cell.code)).size
        !== expected.length
    ) {
      console.warn(
        "Soulkin cube-display: codes could not be resolved:",
        id
      );

      return;
    }

    records.forEach(cell => {

      const {
        group,
        rect,
        label,
        code
      } = cell;

      group.dataset.soulkinCode = code;

      const x = Number(rect.getAttribute("x"));
      const y = Number(rect.getAttribute("y"));

      const w = Number(rect.getAttribute("width"));
      const h = Number(rect.getAttribute("height"));

      const inset = Math.min(w, h) * 0.10;

      const image = svg("image", {
        x: x + inset,
        y: y + inset,

        width: w - 2 * inset,
        height: h - 2 * inset,

        preserveAspectRatio: "xMidYMid meet",
        "pointer-events": "none"
      });

      image.style.display = "none";

      group.insertBefore(image, label);

      cell.image = image;
      cell.asset = "";
      cell.failed = false;

      image.addEventListener("error", () => {

        cell.failed = true;

        image.style.display = "none";

        if (imageMode()) {
          label.style.display = "";
        }

      });

      image.addEventListener("load", () => {

        if (imageMode() && !cell.failed) {

          image.style.display = "";
          label.style.display = "none";

        }

      });

      cells.push(cell);

    });

  }

  // ===== NUMMERS =====

  function indicesFor(cell) {

    if (cell.kind === "field") {
      return [
        workfieldCodes.indexOf(cell.code) + 1
      ];
    }

    const route =
      cell.kind === "g" ? gRoute : toneRoute;

    return route.flatMap((code, i) =>
      code === cell.code ? [i + 1] : []
    );

  }

  // ===== LETTERS =====

  function lettersFor(cell) {

    if (cell.kind === "field") {
      return workfieldLetters[cell.code];
    }

    if (cell.code.length === 1) {
      return "A";
    }

    return vowels[cell.code.slice(-2)] +
      (
        cell.code[0] !== cell.code[2]
          ? "′"
          : ""
      );

  }

  // ===== FRACTALS EN SYMBOLEN =====

  function symbolFor(cell) {

    const { code, kind } = cell;

    // ===== WERKVELDEN =====

    if (kind === "field") {

      const i = workfieldCodes.indexOf(code);

      // Maya-glyfen:
      // qimix.svg, qik.svg, qahau.svg, enz.

      if (mode === "symbols") {

        return "animals/q" +
          workfieldNames[i] +
          ".svg";

      }

      // Bestaande fractals.

      const base = {
        "00": "13Ahau.svg",
        "01": "13Chicchan.svg",
        "11": "13Oc.svg",
        "10": "13Men.svg"
      };

      const existing =
        typeof animalFiles !== "undefined"
          ? animalFiles?.[i]
          : undefined;

      const filename =
        base[code] ||
        existing ||
        workfieldNames[i] + ".svg";

      return "animals/" + filename;

    }

    // ===== TONEN EN G-LUS: FRACTALS =====

    if (mode === "fractals") {

      if (code === "0") {
        return "other/yin.svg";
      }

      if (code === "1") {
        return "other/yang.svg";
      }

      return "trigrams/" + code + ".svg";

    }

    // ===== TONEN EN G-LUS: MAYAGETALLEN =====

    const choices = indicesFor(cell);

    const n =
      kind === "tone" &&
      choices.length === 2 &&
      lastTone >= 5 &&
      lastTone <= 8

        ? choices[1]
        : choices[0];

    return "tones/tone" + n + ".svg";

  }

  // ===== WEERGAVE =====

  function render() {

    for (const cell of cells) {

      const { label, image } = cell;

      const indices = indicesFor(cell);

      let value = cell.code;

      if (mode === "letters") {
        value = lettersFor(cell) || cell.code;
      }

      if (mode === "numbers") {

        value =
          cell.kind === "tone" &&
          indices.includes(lastTone)

            ? String(lastTone)
            : indices.join("/");

      }

      label.textContent = value;

      label.setAttribute(
        "font-size",
        value.length >= 5
          ? "14"
          : cell.originalFont
      );

      label.style.display = "";
      image.style.display = "none";

      if (imageMode()) {

        const path = symbolFor(cell);

        if (path !== cell.asset) {

          cell.asset = path;
          cell.failed = false;

          image.setAttribute("href", path);

        }

        if (!cell.failed) {

          image.style.display = "";
          label.style.display = "none";

        }

      }

    }

  }

  addCells("soulkinCube1", "field", fieldOrder);
  addCells("soulkinCube2", "g", gOrder);
  addCells("soulkinCube3", "tone", crossOrder);

  if (!cells.length) return;

  // ===== KEUZELIJST BOVEN DE TONEN =====

  const toneCube =
    document.getElementById("soulkinCube3");

  const width = 280;

  const top = toneCube
    ? Number(toneCube.getAttribute("y"))
    : 0;

  const controls = svg("foreignObject", {

    id: "soulkinCubeDisplayControls",

    x: 0,
    y: top - 34,

    width,
    height: 30

  });

  controls.style.pointerEvents = "all";

  const box =
    document.createElementNS(HTML, "div");

  box.style.cssText = `
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    pointer-events: auto;
  `;

  const select =
    document.createElementNS(HTML, "select");

  select.style.cssText = `
    width: 168px;
    height: 26px;
    font: 15px Arial, sans-serif;
    color: #111;
    background: #fff;
    border: 1px solid #444;
    border-radius: 4px;
    padding: 2px 6px;
    pointer-events: auto;
  `;

  // ===== AUTOMATISCHE TAAL EN SORTERING =====

  const languageControl =
    document.getElementById("languageSelect");

  let displayedLanguage = null;

  function updateMenu() {

    const langCode =
      languageControl?.value || "en";

    const key =
      translations[langCode]
        ? langCode
        : "en";

    if (displayedLanguage === key) return;

    displayedLanguage = key;

    const t = translations[key];

    const locale = key === "jp" ? "ja" : key;

    select.setAttribute(
      "aria-label",
      t.label
    );

    select.replaceChildren();

    const sorted = [...modes].sort((a, b) =>
      t[a].localeCompare(t[b], locale)
    );

    for (const value of sorted) {

      const option =
        document.createElementNS(HTML, "option");

      option.value = value;
      option.textContent = t[value];

      select.appendChild(option);

    }

    // Behoud de gekozen weergave bij een taalwissel.

    select.value = mode;

  }

  languageControl?.addEventListener(
    "change",
    updateMenu
  );

  updateMenu();

  select.addEventListener("change", () => {

    window.setSoulkinCubeDisplay(
      select.value
    );

  });

  for (const event of ["click", "pointerdown"]) {

    box.addEventListener(event, e =>
      e.stopPropagation()
    );

  }

  box.appendChild(select);
  controls.appendChild(box);
  parent.appendChild(controls);

  parent.style.overflow = "visible";

  // ===== WEERGAVE WISSELEN =====

  window.setSoulkinCubeDisplay = function(next) {

    if (!modes.includes(next)) return false;

    mode = next;

    select.value = next;

    render();

    return true;

  };

  // ===== KOPPELING BESTAANDE DATUMUPDATE =====

  const originalUpdate =
    window.updateSoulkinCube;

  window.updateSoulkinCube = function(...args) {

    const result =
      originalUpdate?.apply(this, args);

    lastTone =
      typeof tone === "number"
        ? tone
        : lastTone;

    updateMenu();

    if (
      mode === "symbols" ||
      mode === "numbers"
    ) {
      render();
    }

    return result;

  };

  render();

})();