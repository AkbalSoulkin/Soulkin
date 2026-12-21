(() => {

  "use strict";

  const W = [
    "00","0001","0011","0010","0000",
    "01","0111","0110","0100","0101",
    "11","1110","1100","1101","1111",
    "10","1000","1001","1011","1010"
  ];

  const T = [
    "101","000","111","010",
    "101","000","111","010",
    "1","001","100","011","110"
  ];

  const G = [
    "0","001","101","011","111",
    "110","010","100","000"
  ];

  const P = ["01","11","10","00"];

  // ===== HISTORISCHE ONTVOUWING =====
  // Dagen relatief aan 14/11.

  const revealDays = {

    w: {

      "01": -3,
      "11": -2,
      "10": -1,
      "00": 0,

      "0001": 1,
      "0011": 2,
      "0010": 3,
      "0000": 4,

      "0111": 6,
      "0110": 7,
      "0100": 8,
      "0101": 9,

      "1110": 11,
      "1100": 12,
      "1101": 13,
      "1111": 14,

      "1000": 16,
      "1001": 17,
      "1011": 18,
      "1010": 19

    },

    t: {

      "101": -3,
      "000": -2,
      "111": -1,
      "010": 0,

      "1": 5,

      "001": 6,
      "100": 7,
      "011": 8,
      "110": 9

    },

    g: {

      "001": -4,
      "110": -3,
      "0": -2,
      "011": -1,
      "100": 0,

      "101": 3,
      "111": 5,
      "010": 7,
      "000": 9

    }

  };

  const HEX_START = 37;        // 21/12

  const TRAIL_START = 10;      // 24/11

  const HEX_TRAIL_START =
    HEX_START + 64;            // 23/2

  // ===== HEXAGRAM INDEX =====

  const hexIndex = h =>

    P.indexOf(h.slice(0,2)) +

    4*P.indexOf(h.slice(2,4)) +

    16*P.indexOf(h.slice(4,6));

  const hexAt = i =>

    P[i%4] +

    P[Math.floor(i/4)%4] +

    P[Math.floor(i/16)];

  function revealDay(kind,code) {

    if (kind === "h") {

      return /^[01]{6}$/.test(code)

        ? HEX_START + hexIndex(code)

        : Infinity;

    }

    return revealDays[kind]?.[code] ?? Infinity;

  }

  // ===== ROUTES =====

  function pathCodes(kind,state) {

    if (kind === "w") {

      return W.slice(
        0,
        W.indexOf(state.w)+1
      );

    }

    if (kind === "t") {

      return T.slice(0,state.t);

    }

    if (kind === "g") {

      return G.slice(0,state.g);

    }

    if (kind === "h") {

      return Array.from(

        {length:hexIndex(state.h)+1},

        (_,i) => hexAt(i)

      ).filter(

        h => h.startsWith(
          state.h.slice(0,2)
        )

      );

    }

    return [];

  }

  if (
    typeof module !== "undefined" &&
    module.exports
  ) {

    module.exports = {
      revealDay,
      pathCodes,
      hexAt,
      hexIndex
    };

  }

  if (
    typeof window === "undefined" ||
    typeof document === "undefined"
  ) return;

  if (window.SoulkinLanguageHistory) return;

  // ===== STATE =====

  let elapsed = NaN;

  let showTrail = false;

  let lastContext = null;

  let trailButton = null;

  let previousDay = NaN;

  let previousFollowing = null;

  const NS = "http://www.w3.org/2000/svg";

  const kinds = ["t","g","w","h"];

  const labels = {

    en:"Trail",

    nl:"Spoor",

    jp:"軌跡",

    tr:"İz",

    ru:"След"

  };

  function svg(tag,attrs) {

    const node =
      document.createElementNS(NS,tag);

    Object.entries(attrs).forEach(
      ([k,v]) => node.setAttribute(k,v)
    );

    return node;

  }

  function setDay(day) {

    elapsed = Number.isFinite(day)

      ? day

      : NaN;

  }

  function initialDay() {

    if (

      typeof dayOffset === "number" &&

      typeof daysFromCivil === "function"

    ) {

      setDay(

        dayOffset - Number(

          daysFromCivil(-17264374702,11,14) -

          daysFromCivil(1982,8,22)

        )

      );

    }

  }

  // ===== SPOORKNOP =====

  function updateButton() {

    if (!trailButton) return;

    const lang =
      document.getElementById(
        "languageSelect"
      )?.value || "en";

    trailButton.textContent =
      labels[lang] || labels.en;

    trailButton.setAttribute(

      "aria-pressed",

      String(showTrail)

    );

  }

  function mount() {

    // Oude Cube definitief verwijderen.

    document.getElementById(
      "cube1Button"
    )?.remove();

    document.getElementById(
      "soulkinCube1"
    )?.remove();

    const toolbar =
      document.querySelector(

        "#soulkinLanguagePanel .sl-toolbar"

      );

    if (!toolbar || trailButton) return;

    // ===== CSS =====

    const style =
      document.createElement("style");

    style.textContent = `

#soulkinLanguagePanel .sl-grid{

  border:0;

}

#soulkinLanguagePanel .sl-toolbar button[aria-pressed="true"]{

  box-shadow:inset 0 0 0 2px #333;

}

#soulkinLanguagePanel .sl-path{

  position:absolute!important;

  inset:0!important;

  width:100%!important;

  height:100%!important;

  pointer-events:none!important;

  z-index:5;

  overflow:visible;

}

@keyframes soulkinHistoryUnfold{

  from{

    transform:translate(
      var(--sl-dx),
      var(--sl-dy)
    );

    opacity:0;

  }

  to{

    transform:translate(0,0);

    opacity:1;

  }

}

@media(prefers-reduced-motion:reduce){

  #soulkinLanguagePanel .sl-cell{

    animation:none!important;

  }

}

`;

    document.head.append(style);

    trailButton =
      document.createElement("button");

    trailButton.type = "button";

    trailButton.id =
      "soulkinLanguageTrailButton";

    trailButton.onclick = () => {

      showTrail = !showTrail;

      updateButton();

      if (lastContext) {

        render(lastContext);

      }

    };

    toolbar.append(trailButton);

    updateButton();

    document.getElementById(

      "languageSelect"

    )?.addEventListener(

      "change",

      updateButton

    );

  }

  // ===== BINAIRE CODE VAN VAK =====

  function cellCode(cell) {

    const title =

      cell.querySelector("button")?.title ||

      "";

    return title.split(" · ").find(

      part => /^[01]{1,6}$/.test(part)

    );

  }

  // ===== SVG SPOOR EN MARKER =====

  function drawTrail(grid,points) {

    if (!points.length) return;

    const layer = svg("svg",{

      viewBox:"0 0 100 100",

      "aria-hidden":"true",

      class:"sl-path"

    });

    const data = points.map(

      p => p.x+","+p.y

    ).join(" ");

    for (

      const [stroke,width] of [

        ["white",2.5],

        ["black",1.1]

      ]

    ) {

      if (points.length > 1) {

        layer.append(

          svg("polyline",{

            points:data,

            fill:"none",

            stroke,

            "stroke-width":width,

            "stroke-linecap":"round",

            "stroke-linejoin":"round"

          })

        );

      }

    }

    // Cirkel op de huidige positie.

    const last = points.at(-1);

    for (

      const [stroke,width] of [

        ["white",2.5],

        ["black",1.1]

      ]

    ) {

      layer.append(

        svg("circle",{

          cx:last.x,

          cy:last.y,

          r:last.r,

          fill:"none",

          stroke,

          "stroke-width":width

        })

      );

    }

    grid.append(layer);

  }

  // ===== HISTORISCHE RENDER =====

  function render(context) {

    lastContext = context;

    mount();

    const {

      grids,

      layerBar,

      state,

      following

    } = context;

    const historical =

      following &&

      Number.isFinite(elapsed);

    const movingForward =

      historical &&

      previousFollowing === true &&

      Number.isFinite(previousDay) &&

      elapsed > previousDay;

    kinds.forEach((kind,i) => {

      const grid = grids[i];

      if (!grid) return;

      // Ook vóór de hexagramfase
      // normale kleuren behouden.

      grid.style.opacity = "1";

      grid.querySelector(
        ".sl-path"
      )?.remove();

      const positions = new Map();

      grid.querySelectorAll(

        ".sl-cell"

      ).forEach(cell => {

        const code = cellCode(cell);

        const day = revealDay(kind,code);

        const visible =

          !historical ||

          elapsed >= day;

        cell.style.visibility =

          visible

            ? "visible"

            : "hidden";

        cell.style.pointerEvents =

          visible ? "" : "none";

        cell.querySelectorAll(

          "button"

        ).forEach(

          b => b.disabled = !visible

        );

        if (!visible) return;

        const size =
          parseFloat(cell.style.width);

        const x =

          parseFloat(cell.style.left) +

          size/2;

        const y =

          parseFloat(cell.style.top) +

          size/2;

        positions.set(code,{

          x,

          y,

          r:size*.42

        });

        // Nieuw vak schuift vanuit het centrum.

        if (

          movingForward &&

          day > previousDay &&

          day <= elapsed

        ) {

          cell.style.setProperty(

            "--sl-dx",

            ((50-x)/size*100)+"%"

          );

          cell.style.setProperty(

            "--sl-dy",

            ((50-y)/size*100)+"%"

          );

          cell.style.animation =

            "soulkinHistoryUnfold 400ms ease both";

        }

      });

      // ===== SPOOR =====

      const threshold =

  kind === "h"

    ? HEX_TRAIL_START

    : kind === "w"

      ? 20  // 4/12

      : TRAIL_START;

      if (

        showTrail &&

        (
          !historical ||

          elapsed >= threshold
        )

      ) {

        const route = pathCodes(kind,state);

        const points = route

          .filter(
            code => positions.has(code)
          )

          .map(
            code => positions.get(code)
          );

        if (positions.has(route.at(-1))) {

          drawTrail(grid,points);

        }

      }

    });

    // ===== HEXAGRAMLAGEN =====

    layerBar?.querySelectorAll(

      "button"

    ).forEach(b => {

      const a = b.textContent.trim();

      const available =

        !historical ||

        elapsed >= HEX_START+P.indexOf(a);

      b.style.visibility =

        available

          ? "visible"

          : "hidden";

      b.disabled = !available;

    });

    previousDay = elapsed;

    previousFollowing = following;

    updateButton();

  }

  // ===== PUBLIC API =====

  window.SoulkinLanguageHistory = {

    setDay,

    render,

    setTrail(value) {

      showTrail = !!value;

      updateButton();

      if (lastContext) {

        render(lastContext);

      }

    }

  };

  // ===== INITIALISATIE =====

  initialDay();

  if (document.readyState === "loading") {

    document.addEventListener(

      "DOMContentLoaded",

      mount,

      {once:true}

    );

  } else {

    mount();

  }

})();