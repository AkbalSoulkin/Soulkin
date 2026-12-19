const cubeShowLetters = true;

const cubeLetterLabels = {

  // Basiswerkvelden

  "00": "P",
  "01": "B",
  "10": "D",
  "11": "Q",

  // Yin en Yang

  "0": "A",
  "1": "Ā",

  // Klinkerfamilies

  "000": "O",
  "100": "Ō",

  "001": "U",
  "101": "Ū",

  "010": "E",
  "110": "Ē",

  "011": "I",
  "111": "Ī",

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
"1111": "Ç",

};


(() => {

  const cube = document.getElementById("soulkinCube1");

  if (!cube) return;

  const NS = "http://www.w3.org/2000/svg";
  const cellSize = 56;
  const innerSize = cellSize * 1.5;

  // ===== BUITENRAND =====
  // Twee posities met de klok mee gedraaid.

  const grid = [
    ["1010", "1011", "0011", "0111", "1111"],
    ["1110", null,   null,   null,   "1101"],
    ["0110", null,   null,   null,   "1001"],
    ["0010", null,   null,   null,   "0001"],
    ["0000", "1000", "1100", "0100", "0101"]
  ];

  // ===== CENTRALE VIER VAKKEN =====

  const centerGrid = [
    ["10", "11"],
    ["00", "01"]
  ];

  const colors = {
    "00": "#ffe500",
    "01": "#ff0000",
    "10": "#0000ff",
    "11": "#ffffff"
  };

  const route = [
    "00",                 // Ahau
    "0001",               // Imix
    "0011",               // Ik
    "0010",               // Akbal
    "0000",               // Kan
    "01",                 // Chicchan
    "0111",               // Cimi
    "0110",               // Manik
    "0100",               // Lamat
    "0101",               // Muluc
    "11",                 // Oc
    "1110",               // Chuen
    "1100",               // Eb
    "1101",               // Ben
    "1111",               // Ix
    "10",                 // Men
    "1000",               // Cib
    "1001",               // Caban
    "1011",               // Etznab
    "1010"                // Cauac
  ];

  const positions = new Map();
  const unfoldingCells = [];

  // Dagen relatief aan 14/11.

  const revealDays = {

    // Basiswerkvelden

    "01": -3,             // 11/11 Chicchan
    "11": -2,             // 12/11 Oc
    "10": -1,             // 13/11 Men
    "00":  0,             // 14/11 Ahau

    // Buitenste werkvelden

    "0001": 1,            // 15/11
    "0011": 2,
    "0010": 3,
    "0000": 4,

    "0111": 6,            // 20/11
    "0110": 7,
    "0100": 8,
    "0101": 9,

    "1110": 11,           // 25/11
    "1100": 12,
    "1101": 13,
    "1111": 14,

    "1000": 16,           // 30/11
    "1001": 17,
    "1011": 18,
    "1010": 19            // 3/12
  };

  function createElement(tag, attributes = {}) {

    const element = document.createElementNS(NS, tag);

    for (const [key, value] of Object.entries(attributes)) {

      element.setAttribute(key, value);

    }

    return element;

  }

  cube.replaceChildren();

  // ===== SVG GROEPEN =====

  const cellsGroup = createElement("g");
  const trailGroup = createElement("g");
  const labelsGroup = createElement("g");
  const markerGroup = createElement("g");

  cube.append(
    cellsGroup,
    trailGroup,
    labelsGroup,
    markerGroup
  );

  // ===== CEL MAKEN =====

  function addCell(code, x, y, size) {

    const cx = x + size / 2;
    const cy = y + size / 2;

    positions.set(code, { x: cx, y: cy });

    const colorCode = code.slice(-2);
    const fill = colors[colorCode];

    const rect = createElement("rect", {
      x,
      y,
      width: size,
      height: size,
      fill,
      stroke: "#000000",
      "stroke-width": 1.5
    });

    const backgroundCell = createElement("g");
    const labelCell = createElement("g");

    backgroundCell.appendChild(rect);

    const label = createElement("text", {
      x: cx,
      y: cy,

      "text-anchor": "middle",
      "dominant-baseline": "central",
      "font-size": 18,
      "font-weight": "bold",

      fill: colorCode === "10"
        ? "#ffffff"
        : "#000000",

      stroke: fill,
      "stroke-width": 3,
      "stroke-linejoin": "round",
      "paint-order": "stroke"
    });

    label.textContent = cubeShowLetters
  ? (cubeLetterLabels[code] ?? code)
  : code;

    labelCell.appendChild(label);

    for (const group of [
      backgroundCell,
      labelCell
    ]) {

      group.style.transition =
        "transform 400ms ease, opacity 250ms ease";

      group.style.opacity = "0";

      group.style.transform =
        `translate(${cellSize * 2.5 - cx}px, ${cellSize * 2.5 - cy}px)`;

    }

    cellsGroup.appendChild(backgroundCell);
    labelsGroup.appendChild(labelCell);

    unfoldingCells.push({
      code,
      backgroundCell,
      labelCell,
      cx,
      cy
    });

  }

  // ===== BUITENSTE 16 VAKKEN =====

  grid.forEach((row, r) => {

    row.forEach((code, c) => {

      if (code === null) return;

      addCell(
        code,
        c * cellSize,
        r * cellSize,
        cellSize
      );

    });

  });

  // ===== CENTRALE 4 VAKKEN =====

  centerGrid.forEach((row, r) => {

    row.forEach((code, c) => {

      addCell(
        code,
        cellSize + c * innerSize,
        cellSize + r * innerSize,
        innerSize
      );

    });

  });

  // ===== SPOOR =====

  const trailOutline = createElement("polyline", {
    fill: "none",
    stroke: "white",
    "stroke-width": 6,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  });

  const trail = createElement("polyline", {
    fill: "none",
    stroke: "black",
    "stroke-width": 2.5,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  });

  trailGroup.append(trailOutline, trail);

  // ===== BEWEGENDE CIRKEL =====

  const markerOutline = createElement("circle", {
    r: 24,
    fill: "none",
    stroke: "white",
    "stroke-width": 6
  });

  const marker = createElement("circle", {
    r: 24,
    fill: "none",
    stroke: "black",
    "stroke-width": 3
  });

  markerGroup.append(markerOutline, marker);

  // ===== DATUMGESTUURDE UPDATE =====

  window.updateSoulkinCube = function(currentSeal, elapsedDays) {

    if (!Number.isInteger(currentSeal)) return;
    if (!Number.isFinite(elapsedDays)) return;

    const centerX = cellSize * 2.5;
    const centerY = cellSize * 2.5;

    // ===== ONTVOUWING =====

    unfoldingCells.forEach(cell => {

      const visible =
        elapsedDays >= revealDays[cell.code];

      const dx = visible
        ? 0
        : centerX - cell.cx;

      const dy = visible
        ? 0
        : centerY - cell.cy;

      for (const group of [
        cell.backgroundCell,
        cell.labelCell
      ]) {

        group.style.transform =
          `translate(${dx}px, ${dy}px)`;

        group.style.opacity =
          visible ? "1" : "0";

      }

    });

    // ===== SPOOR PAS VANAF 14/11 =====

    const routeVisible = elapsedDays >= 0;

    trailGroup.style.display =
      routeVisible ? "inline" : "none";

    markerGroup.style.display =
      routeVisible ? "inline" : "none";

    if (!routeVisible) return;

    // ===== NORMALE TZOLKIN-BEWEGING =====

    const index =
      ((currentSeal + 1) % 20 + 20) % 20;

    const points = route
      .slice(0, index + 1)
      .map(code => {

        const position = positions.get(code);

        return `${position.x},${position.y}`;

      })
      .join(" ");

    trail.setAttribute("points", points);
    trailOutline.setAttribute("points", points);

    const position = positions.get(route[index]);

    for (const circle of [
      marker,
      markerOutline
    ]) {

      circle.setAttribute("cx", position.x);
      circle.setAttribute("cy", position.y);

    }

  };

  // ===== ZICHTBAARHEID =====

  window.setSoulkinCubeVisible = function(visible) {

    // Bestaande historische laag afsluiten.

    if (visible) {

      document.querySelector(
        "#longCountLevels .longCountLevel.active"
      )?.click();

    }

    cube.style.display =
      visible ? "inline" : "none";

    document
      .getElementById("cube1Button")
      ?.setAttribute("aria-pressed", String(visible));

  };

  window.toggleSoulkinCube = function() {

    const visible =
      cube.style.display === "none";

    window.setSoulkinCubeVisible(visible);

    return visible;

  };

  // Actuele datum bij het laden van cube.js

  if (typeof seal === "number") {

    window.updateSoulkinCube(
      seal,
      dayOffset - ROOT_OFFSET
    );

  }

})();


(() => {

  const parentCube =
    document.getElementById("soulkinCube1");

  if (!parentCube) return;

  const NS = "http://www.w3.org/2000/svg";
  const cellSize = 56;
  const gap = 24;
  const parentSize = 280;
  const size = cellSize * 3;

  const grid = [
    ["010", "011", "111"],
    ["110", "0",   "001"],
    ["000", "100", "101"]
  ];

  const colors = {
    "00": "#ffe500",
    "01": "#ff0000",
    "10": "#0000ff",
    "11": "#ffffff"
  };

  const route = [
    "0",   // G1
    "001", // G2
    "101", // G3
    "011", // G4
    "111", // G5
    "110", // G6
    "010", // G7
    "100", // G8
    "000"  // G9
  ];

  // Dagen relatief aan 14/11.

  const revealDays = {
  "001": -4, // 10/11
  "110": -3, // 11/11
  "0":   -2, // 12/11
  "011": -1, // 13/11
  "100":  0, // 14/11

  // Normale G-cyclus vanaf 15/11

  "101":  3, // 17/11
  "111":  5, // 19/11
  "010":  7, // 21/11
  "000":  9  // 23/11
};

  function createElement(tag, attributes = {}) {

    const element = document.createElementNS(NS, tag);

    for (const [key, value] of Object.entries(attributes)) {

      element.setAttribute(key, value);

    }

    return element;

  }

  // ===== TWEEDE CUBE =====

  const cube = createElement("svg", {

    id: "soulkinCube2",

    x: (parentSize - size) / 2,
    y: parentSize + gap,

    width: size,
    height: size,

    viewBox: `0 0 ${size} ${size}`,
    overflow: "visible"

  });

  cube.style.position = "static";
  cube.style.overflow = "visible";
  cube.style.pointerEvents = "none";

  parentCube.style.overflow = "visible";

  document.getElementById("soulkinCube2")?.remove();

  parentCube.appendChild(cube);

  // ===== SVG GROEPEN =====

  const cellsGroup = createElement("g");
  const trailGroup = createElement("g");
  const labelsGroup = createElement("g");
  const markerGroup = createElement("g");

  cube.append(
    cellsGroup,
    trailGroup,
    labelsGroup,
    markerGroup
  );

  const positions = new Map();
  const unfoldingCells = [];
  const center = size / 2;

  // ===== RASTER =====

  grid.forEach((row, r) => {

    row.forEach((code, c) => {

      const x = c * cellSize;
      const y = r * cellSize;

      const cx = x + cellSize / 2;
      const cy = y + cellSize / 2;

      const colorCode = code.slice(-2);
      const isCenter = code === "0";

      const fill = isCenter
        ? "#00aa44"
        : colors[colorCode];

      positions.set(code, { x: cx, y: cy });

      const backgroundCell = createElement("g");
      const labelCell = createElement("g");

      backgroundCell.appendChild(

        createElement("rect", {
          x,
          y,
          width: cellSize,
          height: cellSize,
          fill,
          stroke: "#000000",
          "stroke-width": 1.5
        })

      );

      const label = createElement("text", {
        x: cx,
        y: cy,

        "text-anchor": "middle",
        "dominant-baseline": "central",
        "font-size": 18,
        "font-weight": "bold",

        fill: colorCode === "10"
          ? "#ffffff"
          : "#000000",

        stroke: fill,
        "stroke-width": 3,
        "stroke-linejoin": "round",
        "paint-order": "stroke"
      });

      label.textContent = cubeShowLetters
  ? (cubeLetterLabels[code] ?? code)
  : code;

      labelCell.appendChild(label);

      for (const group of [
        backgroundCell,
        labelCell
      ]) {

        group.style.transition =
          "transform 400ms ease, opacity 250ms ease";

        group.style.opacity = "0";

        group.style.transform =
          `translate(${center - cx}px, ${center - cy}px)`;

      }

      cellsGroup.appendChild(backgroundCell);
      labelsGroup.appendChild(labelCell);

      unfoldingCells.push({
        code,
        cx,
        cy,
        backgroundCell,
        labelCell
      });

    });

  });

  // ===== SPOOR =====

  const trailOutline = createElement("polyline", {
    fill: "none",
    stroke: "white",
    "stroke-width": 6,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  });

  const trail = createElement("polyline", {
    fill: "none",
    stroke: "black",
    "stroke-width": 2.5,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  });

  trailGroup.append(trailOutline, trail);

  // ===== BEWEGENDE CIRKEL =====

  const markerOutline = createElement("circle", {
    r: 24,
    fill: "none",
    stroke: "white",
    "stroke-width": 6
  });

  const marker = createElement("circle", {
    r: 24,
    fill: "none",
    stroke: "black",
    "stroke-width": 3
  });

  markerGroup.append(markerOutline, marker);

  // ===== DATUMGESTUURDE UPDATE =====

  window.updateSoulkinGCube = function(
    currentNight,
    elapsedDays
  ) {

    if (!Number.isFinite(elapsedDays)) return;

    // ===== ONTVOUWING =====

    unfoldingCells.forEach(cell => {

      const visible =
  elapsedDays >= revealDays[cell.code];

      const dx = visible
        ? 0
        : center - cell.cx;

      const dy = visible
        ? 0
        : center - cell.cy;

      for (const group of [
        cell.backgroundCell,
        cell.labelCell
      ]) {

        group.style.transform =
          `translate(${dx}px, ${dy}px)`;

        group.style.opacity =
          visible ? "1" : "0";

      }

    });

    // ===== HUIDIGE G-POSITIE =====

    const validNight =
      Number.isInteger(currentNight) &&
      currentNight >= 1 &&
      currentNight <= 9;

    const code = validNight
      ? route[currentNight - 1]
      : null;

    const markerVisible =
  validNight &&
  elapsedDays >= revealDays[code];
      (
        code === "0" ||
        elapsedDays >= revealDays[code]
      );

    // Spoor zodra alle negen vakken zichtbaar zijn.

    const trailVisible =
      validNight && elapsedDays >= 10;

    markerGroup.style.display =
      markerVisible ? "inline" : "none";

    trailGroup.style.display =
      trailVisible ? "inline" : "none";

    if (markerVisible) {

      const position = positions.get(code);

      for (const circle of [
        marker,
        markerOutline
      ]) {

        circle.setAttribute("cx", position.x);
        circle.setAttribute("cy", position.y);

      }

    }

    // ===== G1 T/M G9 =====

    if (trailVisible) {

      const points = route
        .slice(0, currentNight)
        .map(code => {

          const position = positions.get(code);

          return `${position.x},${position.y}`;

        })
        .join(" ");

      trail.setAttribute("points", points);
      trailOutline.setAttribute("points", points);

    }

  };

  // ===== KOPPELING AAN DE EERSTE CUBE =====

  const updateTzolkinCube =
    window.updateSoulkinCube;

  window.updateSoulkinCube = function(
    currentSeal,
    elapsedDays
  ) {

    updateTzolkinCube?.call(
      this,
      currentSeal,
      elapsedDays
    );

    window.updateSoulkinGCube(
      typeof night === "number" ? night : 0,
      elapsedDays
    );

  };

  // ===== INITIALISATIE =====

  if (
    typeof dayOffset === "number" &&
    typeof ROOT_OFFSET === "number"
  ) {

    window.updateSoulkinGCube(
      typeof night === "number" ? night : 0,
      dayOffset - ROOT_OFFSET
    );

  } else {

    window.updateSoulkinGCube(0, -5);

    trailGroup.style.display = "none";
    markerGroup.style.display = "none";

  }

})();


(() => {

  const parentCube =
    document.getElementById("soulkinCube1");

  if (!parentCube) return;

  const NS = "http://www.w3.org/2000/svg";
  const cellSize = 56;
  const gap = 24;
  const parentSize = 280;
  const size = cellSize * 3;

  const grid = [
    ["010", "011", "111"],
    ["110", "1",   "001"],
    ["000", "100", "101"]
  ];

  const colors = {
    "00": "#ffe500",
    "01": "#ff0000",
    "10": "#0000ff",
    "11": "#ffffff"
  };

  const route = [
    "101", // Toon 1
    "000", // Toon 2
    "111", // Toon 3
    "010", // Toon 4

    "101", // Toon 5
    "000", // Toon 6
    "111", // Toon 7
    "010", // Toon 8

    "1",   // Toon 9

    "001", // Toon 10
    "100", // Toon 11
    "011", // Toon 12
    "110"  // Toon 13
  ];

  // Dagen relatief aan 14/11.

  const revealDays = {
    "101": -3, // 11/11
    "000": -2, // 12/11
    "111": -1, // 13/11
    "010":  0, // 14/11

    // 15/11 t/m 18/11:
    // Herhaling van de vier hoekposities.

    "1":    5, // 19/11
    "001":  6, // 20/11
    "100":  7, // 21/11
    "011":  8, // 22/11
    "110":  9  // 23/11
  };

  function createElement(tag, attributes = {}) {

    const element = document.createElementNS(NS, tag);

    for (const [key, value] of Object.entries(attributes)) {

      element.setAttribute(key, value);

    }

    return element;

  }

  // ===== TONEN-CUBE =====

  const cube = createElement("svg", {

    id: "soulkinCube3",

    x: (parentSize - size) / 2,
    y: -size - gap,

    width: size,
    height: size,

    viewBox: `0 0 ${size} ${size}`,
    overflow: "visible"

  });

  cube.style.position = "static";
  cube.style.overflow = "visible";
  cube.style.pointerEvents = "none";

  parentCube.style.overflow = "visible";

  document.getElementById("soulkinCube3")?.remove();

  parentCube.appendChild(cube);

  // ===== SVG GROEPEN =====

  const cellsGroup = createElement("g");
  const trailGroup = createElement("g");
  const labelsGroup = createElement("g");
  const markerGroup = createElement("g");

  cube.append(
    cellsGroup,
    trailGroup,
    labelsGroup,
    markerGroup
  );

  const positions = new Map();
  const unfoldingCells = [];
  const center = size / 2;

  // ===== RASTER =====

  grid.forEach((row, r) => {

    row.forEach((code, c) => {

      const x = c * cellSize;
      const y = r * cellSize;

      const cx = x + cellSize / 2;
      const cy = y + cellSize / 2;

      const colorCode = code.slice(-2);
      const isCenter = code === "1";

      const fill = isCenter
        ? "#00aa44"
        : colors[colorCode];

      positions.set(code, { x: cx, y: cy });

      const backgroundCell = createElement("g");
      const labelCell = createElement("g");

      backgroundCell.appendChild(

        createElement("rect", {
          x,
          y,
          width: cellSize,
          height: cellSize,
          fill,
          stroke: "#000000",
          "stroke-width": 1.5
        })

      );

      const label = createElement("text", {
        x: cx,
        y: cy,

        "text-anchor": "middle",
        "dominant-baseline": "central",
        "font-size": 18,
        "font-weight": "bold",

        fill: colorCode === "10"
          ? "#ffffff"
          : "#000000",

        stroke: fill,
        "stroke-width": 3,
        "stroke-linejoin": "round",
        "paint-order": "stroke"
      });

      label.textContent = cubeShowLetters
  ? (cubeLetterLabels[code] ?? code)
  : code;

      labelCell.appendChild(label);

      for (const group of [
        backgroundCell,
        labelCell
      ]) {

        group.style.transition =
          "transform 400ms ease, opacity 250ms ease";

        group.style.opacity = "0";

        group.style.transform =
          `translate(${center - cx}px, ${center - cy}px)`;

      }

      cellsGroup.appendChild(backgroundCell);
      labelsGroup.appendChild(labelCell);

      unfoldingCells.push({
        code,
        cx,
        cy,
        backgroundCell,
        labelCell
      });

    });

  });

  // ===== SPOOR =====

  const trailOutline = createElement("polyline", {
    fill: "none",
    stroke: "white",
    "stroke-width": 6,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  });

  const trail = createElement("polyline", {
    fill: "none",
    stroke: "black",
    "stroke-width": 2.5,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  });

  trailGroup.append(trailOutline, trail);

  // ===== BEWEGENDE CIRKEL =====

  const markerOutline = createElement("circle", {
    r: 24,
    fill: "none",
    stroke: "white",
    "stroke-width": 6
  });

  const marker = createElement("circle", {
    r: 24,
    fill: "none",
    stroke: "black",
    "stroke-width": 3
  });

  markerGroup.append(markerOutline, marker);

  // ===== DATUMGESTUURDE UPDATE =====

  window.updateSoulkinToneCube = function(
    currentTone,
    elapsedDays
  ) {

    if (!Number.isFinite(elapsedDays)) return;

    // ===== ONTVOUWING =====

    unfoldingCells.forEach(cell => {

      const visible =
        elapsedDays >= revealDays[cell.code];

      const dx = visible
        ? 0
        : center - cell.cx;

      const dy = visible
        ? 0
        : center - cell.cy;

      for (const group of [
        cell.backgroundCell,
        cell.labelCell
      ]) {

        group.style.transform =
          `translate(${dx}px, ${dy}px)`;

        group.style.opacity =
          visible ? "1" : "0";

      }

    });

    // ===== HUIDIGE TOON =====

    const validTone =
      Number.isInteger(currentTone) &&
      currentTone >= 1 &&
      currentTone <= 13;

    const code = validTone
      ? route[currentTone - 1]
      : null;

    const markerVisible =
      validTone &&
      elapsedDays >= revealDays[code];

    // Spoor vanaf 24/11.

    const trailVisible =
      validTone &&
      elapsedDays >= 10;

    markerGroup.style.display =
      markerVisible ? "inline" : "none";

    trailGroup.style.display =
      trailVisible ? "inline" : "none";

    if (markerVisible) {

      const position = positions.get(code);

      for (const circle of [
        marker,
        markerOutline
      ]) {

        circle.setAttribute("cx", position.x);
        circle.setAttribute("cy", position.y);

      }

    }

    // ===== TONEN 1 T/M 13 =====

    if (trailVisible) {

      const points = route
        .slice(0, currentTone)
        .map(code => {

          const position = positions.get(code);

          return `${position.x},${position.y}`;

        })
        .join(" ");

      trail.setAttribute("points", points);
      trailOutline.setAttribute("points", points);

    }

  };

  // ===== KOPPELING AAN DE ANDERE CUBES =====

  const updateExistingCubes =
    window.updateSoulkinCube;

  window.updateSoulkinCube = function(
    currentSeal,
    elapsedDays
  ) {

    updateExistingCubes?.call(
      this,
      currentSeal,
      elapsedDays
    );

    window.updateSoulkinToneCube(
      typeof tone === "number" ? tone : 0,
      elapsedDays
    );

  };

  // ===== INITIALISATIE =====

  if (
    typeof dayOffset === "number" &&
    typeof ROOT_OFFSET === "number"
  ) {

    window.updateSoulkinToneCube(
      typeof tone === "number" ? tone : 0,
      dayOffset - ROOT_OFFSET
    );

  } else {

    window.updateSoulkinToneCube(0, -5);

    trailGroup.style.display = "none";
    markerGroup.style.display = "none";

  }

})();

