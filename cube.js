(() => {

  const cube = document.getElementById("soulkinCube1");

  if (!cube) return;

  const NS = "http://www.w3.org/2000/svg";
  const cellSize = 56;

  const grid = [
    ["0011", "0111",      "1111",  "1101",      "1001"],
    ["1011", "011 / 111", "11",    "001 / 101", "0001"],
    ["1010", "10",        "0 / 1", "01",        "0101"],
    ["1110", "010 / 110", "00",    "000 / 100", "0100"],
    ["0110", "0010",      "0000",  "1000",      "1100"]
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

  // Trigrammen en basiswerkvelden

  "001": -4,              // 10/11

  "110": -3,              // 11/11
  "01":  -3,
  "101": -3,

  "11":  -2,              // 12/11
  "000": -2,

  "011": -1,              // 13/11
  "10":  -1,
  "111": -1,

  "100": 0,               // 14/11
  "00":  0,
  "010": 0,

  // Buitenste werkvelden

  "0001": 1,              // 15/11
  "0011": 2,
  "0010": 3,
  "0000": 4,

  "0111": 6,              // 20/11
  "0110": 7,
  "0100": 8,
  "0101": 9,

  "1110": 11,             // 25/11
  "1100": 12,
  "1101": 13,
  "1111": 14,

  "1000": 16,             // 30/11
  "1001": 17,
  "1011": 18,
  "1010": 19              // 3/12
};

  function createElement(tag, attributes = {}) {

    const element = document.createElementNS(NS, tag);

    for(const [key, value] of Object.entries(attributes)){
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

  // ===== RASTER =====

  grid.forEach((row, r) => {

    row.forEach((value, c) => {

      const x = c * cellSize;
      const y = r * cellSize;

      const cx = x + cellSize / 2;
      const cy = y + cellSize / 2;

      positions.set(value, { x: cx, y: cy });

      const parts = value.split(" / ");
      const isCenter = r === 2 && c === 2;

      const colorCode = parts[0].slice(-2);

      const fill = isCenter
        ? "#00aa44"
        : colors[colorCode];

      const rect = createElement("rect", {
        x,
        y,
        width: cellSize,
        height: cellSize,
        fill,
        stroke: "#000000",
        "stroke-width": 1.5
      });

      const backgroundCell = createElement("g");
const labelCell = createElement("g");

backgroundCell.appendChild(rect);

cellsGroup.appendChild(backgroundCell);
labelsGroup.appendChild(labelCell);

const cell = {
  backgroundCell,
  labelCell,
  cx,
  cy,
  isCenter,
  labels: []
};

unfoldingCells.push(cell);

for(const group of [backgroundCell, labelCell]){

  group.style.transition =
    "transform 400ms ease, opacity 250ms ease";

  group.style.opacity = "0";

}

      const lines = isCenter ? [value] : parts;

      lines.forEach((line, index) => {

        const label = createElement("text", {
          x: cx,

          y: cy +
            (index - (lines.length - 1) / 2) * 17,

          "text-anchor": "middle",
          "dominant-baseline": "central",
          "font-size": lines.length > 1 ? 14 : 18,
          "font-weight": "bold",

          fill: colorCode === "10"
            ? "#ffffff"
            : "#000000",

          stroke: fill,
          "stroke-width": 3,
          "stroke-linejoin": "round",
          "paint-order": "stroke"
        });

        label.textContent = line;

        labelCell.appendChild(label);

label.style.transition =
  "transform 250ms ease, opacity 250ms ease";

cell.labels.push({
  code: line,
  element: label
});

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

window.updateSoulkinCube = function(currentSeal, elapsedDays) {

  if(!Number.isInteger(currentSeal)) return;
  if(!Number.isFinite(elapsedDays)) return;

  // ===== ONTVOUWING =====

  const centerX = cellSize * 2.5;
  const centerY = cellSize * 2.5;

  unfoldingCells.forEach(cell => {

    const visibleLabels = cell.labels.filter(item =>

      cell.isCenter ||
      elapsedDays >= revealDays[item.code]

    );

    const visible = visibleLabels.length > 0;

    // Een verborgen vak bevindt zich in het centrum.
    // Bij het verschijnen schuift het naar buiten.

    const dx = visible ? 0 : centerX - cell.cx;
    const dy = visible ? 0 : centerY - cell.cy;

    for(const group of [
      cell.backgroundCell,
      cell.labelCell
    ]){

      group.style.transform =
        `translate(${dx}px, ${dy}px)`;

      group.style.opacity = visible ? "1" : "0";

    }

    cell.labels.forEach(item => {

      const index = visibleLabels.indexOf(item);
      const labelVisible = index >= 0;

      item.element.style.opacity =
        labelVisible ? "1" : "0";

      if(labelVisible){

        // Eén trigram staat eerst in het midden.
        // Bij twee trigrammen schuiven ze uit elkaar.

        const offset =
          (index - (visibleLabels.length - 1) / 2) * 17;

        item.element.setAttribute("y", cell.cy);

        item.element.style.transform =
          `translateY(${offset}px)`;

      }

    });

  });

  // ===== SPOOR PAS VANAF 14/11 =====

  const routeVisible = elapsedDays >= 0;

  trailGroup.style.display =
    routeVisible ? "inline" : "none";

  markerGroup.style.display =
    routeVisible ? "inline" : "none";

  if(!routeVisible) return;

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

  for(const circle of [marker, markerOutline]){

    circle.setAttribute("cx", position.x);
    circle.setAttribute("cy", position.y);

  }

};

  // ===== ZICHTBAARHEID =====

  window.setSoulkinCubeVisible = function(visible) {

    // Bestaande historische laag normaal afsluiten.

    if(visible){

      document.querySelector(
        "#longCountLevels .longCountLevel.active"
      )?.click();

    }

    cube.style.display = visible ? "inline" : "none";

    document
      .getElementById("cube1Button")
      ?.setAttribute("aria-pressed", String(visible));

  };

  window.toggleSoulkinCube = function() {

    const visible = cube.style.display === "none";

    window.setSoulkinCubeVisible(visible);

    return visible;

  };

  // Actuele datum bij het laden van cube.js

  if(typeof seal === "number"){

  window.updateSoulkinCube(
    seal,
    dayOffset - ROOT_OFFSET
  );

}

})();