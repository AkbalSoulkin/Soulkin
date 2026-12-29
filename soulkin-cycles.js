(() => {
  "use strict";

  if (window.SoulkinCycles) return;

  const levels = [
    ["Hablatun",   460800000000n],
    ["Alautun",     23040000000n],
    ["Kinchiltun",   1152000000n],
    ["Kalabtun",       57600000n],
    ["Piktun",          2880000n],
    ["Baktun",           144000n],
    ["Katun",              7200n],
    ["Tun",                 360n]
  ];

  const colors = [
    "#ee4242", "#f6db38", "#fafafa", "#507bea",
    "#ee4242", "#f6db38", "#fafafa", "#507bea",
    "#37bd76",
    "#ee4242", "#f6db38", "#fafafa", "#507bea"
  ];

  const words = {
    en: [
      "Cycles", "Beginning", "Today", "Selected date",
      "Period", "Half", "Before the beginning",
      "Paired periods",
      "Actualize,Acknowledge,Distinguish,Position,Select,Refine,Attune,Transform,Integrate,Comprehend,Anchor,Unfold,Release"
    ],

    nl: [
      "Cycli", "Begin", "Vandaag", "Gekozen datum",
      "Periode", "Helft", "Voor het begin",
      "Dubbele perioden",
      "Actualiseren,Erkennen,Onderscheiden,Plaatsen,Selecteren,Verfijnen,Afstemmen,Transformeren,Integreren,Doorgronden,Verankeren,Ontsluiten,Vrijmaken"
    ],

    jp: [
      "周期", "始まり", "今日", "選択した日付",
      "期間", "半分", "始まり以前",
      "二重周期",
      "実現,認識,識別,位置づけ,選択,洗練,調和,変容,統合,理解,定着,展開,解放"
    ],

    ru: [
      "Циклы", "Начало", "Сегодня", "Выбранная дата",
      "Период", "Половина", "До начала",
      "Двойные периоды",
      "Актуализация,Признание,Различение,Размещение,Выбор,Уточнение,Со-настройка,Преобразование,Интеграция,Постижение,Закрепление,Раскрытие,Освобождение"
    ],

    tr: [
      "Döngüler", "Başlangıç", "Bugün", "Seçilen tarih",
      "Dönem", "Yarı", "Başlangıçtan önce",
      "Çift dönemler",
      "Gerçekleştirmek,Tanımak,Ayırt etmek,Konumlandırmak,Seçmek,Arındırmak,Uyumlamak,Dönüştürmek,Bütünleştirmek,Kavramak,Sabitlemek,Açığa çıkarmak,Serbest bırakmak"
    ]
  };

  const root = daysFromCivil(-17264374702, 11, 14);

  let elapsed = null;
  let open = false;
  let focusLevel = 5;

  let panel, toggle, toolbar, table, detail, note;

  const byId = id => document.getElementById(id);

  function el(tag, cls, label) {

    const node = document.createElement(tag);

    if (cls) node.className = cls;

    if (label !== undefined) {
      node.textContent = label;
    }

    return node;
  }

  function button(cls, label, action) {

    const node = el("button", cls, label);

    node.type = "button";
    node.onclick = action;

    return node;
  }

  const locale = () =>
    byId("languageSelect")?.value || "en";

  const lex = () =>
    words[locale()] || words.en;

  const operators = () =>
    lex()[8].split(",");

  function fmt(offset) {

    const d = civilFromDays(root + offset);

    return `${d.day}/${d.month}/${d.year}`;
  }

  // ===== BEREKENING DUBBELE PERIODEN =====

  function getState(days, unit) {

    if (typeof days !== "bigint") {

      if (!Number.isSafeInteger(days)) return null;

      days = BigInt(days);
    }

    if (days < 0n) return null;

    const pair = 2n * unit;
    const index = days / pair;
    const position = days % pair;

    const cycleStart =
      (index / 13n) * 13n * pair;

    return {
      operator: Number(index % 13n) + 1,
      half: position < unit ? 1 : 2,

      progress:
        Number(position) / Number(pair),

      cycleStart,

      start: index * pair,

      middle: index * pair + unit,

      end: (index + 1n) * pair
    };
  }

  // ===== DATUMNAVIGATIE =====

  function jump(offset) {

    if (offset < 0n) return;

    const d = civilFromDays(root + offset);

    byId("dayInput").value = d.day;
    byId("monthInput").value = d.month;
    byId("yearInput").value = d.year;

    goToDate();
  }

  function readDate() {

    if (
      typeof dayOffset === "number" &&
      typeof ROOT_OFFSET === "number"
    ) {
      return dayOffset - ROOT_OFFSET;
    }

    const y = Number(byId("yearInput")?.value);
    const m = Number(byId("monthInput")?.value);
    const d = Number(byId("dayInput")?.value);

    if (!Number.isSafeInteger(y) || !m || !d) {
      return null;
    }

    return daysFromCivil(y, m, d) - root;
  }

  // ===== DETAILS GESELECTEERDE LAAG =====

  function showDetail() {

    detail.replaceChildren();

    const [name, unit] = levels[focusLevel];

    const state = elapsed === null
      ? null
      : getState(elapsed, unit);

    if (!state) return;

    const l = lex();

    const header = el(
      "strong",
      "",
      name + " · " +
      state.operator + " " +
      operators()[state.operator - 1]
    );

    const percent =
      (state.progress * 100).toLocaleString(
        locale() === "jp" ? "ja" : locale(),
        { maximumFractionDigits: 2 }
      );

    const status = el(
      "span",
      "sc-status",
      l[5] + " " + state.half + "/2 · " +
      percent + "%"
    );

    const bar = el("div", "sc-progress");
    const fill = el("div");

    fill.style.width =
      (state.progress * 100) + "%";

    fill.style.background =
      colors[state.operator - 1];

    bar.append(fill, el("i"));

    const dates = el("div", "sc-dates");

    dates.append(
      button("", fmt(state.start),
        () => jump(state.start)),

      button("", fmt(state.middle),
        () => jump(state.middle)),

      button("", fmt(state.end),
        () => jump(state.end))
    );

    detail.append(header, status, bar, dates);
  }

  // ===== RENDER =====

  function render() {

    if (!panel) return;

    const l = lex();
    const ops = operators();

    toggle.textContent = l[0];

    if (!open) return;

    toolbar.replaceChildren(

      el(
        "strong",
        "",
        elapsed === null
          ? "—"
          : l[3] + ": " + fmt(elapsed)
      ),

      button("", l[1], () => jump(0n)),

      button("", l[2], () => {

        const d = new Date();

        jump(
          daysFromCivil(
            d.getFullYear(),
            d.getMonth() + 1,
            d.getDate()
          ) - root
        );
      })
    );

    table.replaceChildren();
    detail.replaceChildren();

    if (elapsed === null || elapsed < 0n) {

      table.append(
        el("p", "sc-empty", l[6])
      );

      return;
    }

    // Operatornummers boven het veld.

    const headings = el(
      "div",
      "sc-row sc-head"
    );

    headings.append(el("span", ""));

    ops.forEach((op, i) => {

      const h = el("span", "", String(i + 1));

      h.title = op;

      headings.append(h);
    });

    table.append(headings);

    // Acht lagen met elk dertien dubbele perioden.

    levels.forEach(([name, unit], row) => {

      const state = getState(elapsed, unit);

      const line = el("div", "sc-row");

      const label = button(
        "sc-label",
        name,
        () => {

          focusLevel = row;

          showDetail();
        }
      );

      label.title =
        name + " · " +
        ops[state.operator - 1];

      line.append(label);

      for (let col = 0; col < 13; col++) {

        const cell = el("div", "sc-pair");

        cell.style.setProperty(
          "--tone",
          colors[col]
        );

        if (col + 1 === state.operator) {

          cell.classList.add("sc-current");
        }

        for (let half = 0; half < 2; half++) {

          const start =
            state.cycleStart +
            BigInt(2 * col + half) * unit;

          const part = button(
            "sc-half",
            "",
            () => {

              focusLevel = row;

              jump(start);
            }
          );

          part.title =
            `${name} · ${ops[col]} · ${l[5]} ${half + 1}\n` +
            `${fmt(start)} – ${fmt(start + unit - 1n)}`;

          part.setAttribute(
            "aria-label",
            part.title
          );

          if (elapsed >= start + unit) {

            part.classList.add("sc-past");

          } else if (elapsed >= start) {

            part.classList.add("sc-active");

            part.setAttribute(
              "aria-current",
              "true"
            );

            const mark = el("span", "sc-mark");

            mark.style.left =
              (
                Number(elapsed - start) /
                Number(unit) * 100
              ) + "%";

            part.append(mark);
          }

          cell.append(part);
        }

        line.append(cell);
      }

      table.append(line);
    });

    showDetail();
  }

  // ===== UPDATE =====

  function update(days = readDate()) {

    if (typeof days === "bigint") {

      elapsed = days;

    } else if (Number.isSafeInteger(days)) {

      elapsed = BigInt(days);

    } else {

      return;
    }

    render();
  }

  // ===== ZICHTBAARHEID =====

  function setVisible(visible) {

    if (!panel) return false;

    if (visible) {

      document.querySelector(
        "#longCountLevels .longCountLevel.active:not(#cyclesButton)"
      )?.click();

      if (
        typeof window.SoulkinLanguage?.setVisible
          === "function"
      ) {

        window.SoulkinLanguage.setVisible(false);

      } else if (
        byId("languageCubeButton")
          ?.getAttribute("aria-pressed") === "true"
      ) {

        byId("languageCubeButton").click();
      }

      window.setSoulkinCubeVisible?.(false);
    }

    open = !!visible;

    panel.hidden = !open;

    toggle.setAttribute(
      "aria-pressed",
      String(open)
    );

    if (open) update();

    return open;
  }

  // ===== INITIALISATIE =====

  function mount() {

    const app = byId("app");

    const menu = byId("longCountLevels");

    if (!app || !menu || panel) return;

    const css = el("style");

    css.textContent = `

#cyclesButton {
  font: inherit;
  text-align: left;
  background: transparent;
  color: inherit;
  margin-bottom: 8px;
}

#cyclesButton[aria-pressed="true"] {
  background: white;
  box-shadow: 0 0 8px white;
}

#soulkinCyclesPanel {
  position: absolute;

  right:70px;
  top: 80px;
  width: 540px;

  z-index: 950;

  box-sizing: border-box;

  font: 16px Arial, sans-serif;
  color: #161616;
  text-align: left;

  background: rgba(255,249,230,.86);
  border: 1px solid #584b3d;
  border-radius: 4px;
  padding: 12px;
}

#soulkinCyclesPanel[hidden] {
  display: none !important;
}

#soulkinCyclesPanel button {
  cursor: pointer;
  font: inherit;
  color: inherit;
  box-sizing: border-box;
}

#soulkinCyclesPanel button:focus-visible {
  outline: 2px solid #161616;
  outline-offset: 2px;
}

#soulkinCyclesPanel .sc-note {
  font-size: 13px;
  margin: 0 0 13px;
  color: #4e453c;
}

#soulkinCyclesPanel .sc-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  margin-bottom: 12px;
}

#soulkinCyclesPanel .sc-toolbar strong {
  flex: 1;
  min-width: 100%;
  font-size: 18px;
}

#soulkinCyclesPanel .sc-toolbar button,
#soulkinCyclesPanel .sc-dates button {
  background: #fff9;
  border: 1px solid #807263;
  border-radius: 3px;
  padding: 4px 7px;
  font-size: 13px;
}

#soulkinCyclesPanel .sc-row {
  display: grid;

  grid-template-columns:
    94px repeat(13, minmax(0, 1fr));

  gap: 2px;

  align-items: stretch;
  margin-bottom: 8px;
}

#soulkinCyclesPanel .sc-head {
  margin-bottom: 5px;
  text-align: center;
  font-size: 12px;
}

#soulkinCyclesPanel .sc-label {
  font-size: 15px;
  text-align: left;
  background: none;
  border: 0;
  padding: 0;
}

#soulkinCyclesPanel .sc-pair {
  display: flex;
  height: 42px;

  border: 1px solid #292929;

  box-sizing: border-box;

  background: var(--tone);
}

#soulkinCyclesPanel .sc-half {
  min-width: 0;
  flex: 1;

  position: relative;

  border: 0;
  padding: 0;

  background: #ffffffa8;
}

#soulkinCyclesPanel .sc-half + button {
  border-left: 1px solid #2226;
}

#soulkinCyclesPanel .sc-half.sc-past {
  background: #00000013;
}

#soulkinCyclesPanel .sc-half.sc-active {
  background: transparent;
}

#soulkinCyclesPanel .sc-pair.sc-current {
  outline: 2px solid #111;
  outline-offset: 1px;

  z-index: 1;

  box-shadow: 0 0 5px white;
}

#soulkinCyclesPanel .sc-mark {
  position: absolute;

  top: 0;
  bottom: 0;

  width: 2px;

  background: #111;

  box-shadow: 0 0 0 1px white;

  pointer-events: none;

  transform: translateX(-1px);
}

#soulkinCyclesPanel .sc-detail {
  border-top: 1px solid #807263;
  margin-top: 12px;
  padding-top: 12px;
}

#soulkinCyclesPanel .sc-status {
  display: block;
  font-size: 14px;
  margin: 6px 0;
}

#soulkinCyclesPanel .sc-progress {
  position: relative;
  height: 12px;
  background: #ffffffb8;
  border: 1px solid #777;
  overflow: hidden;
}

#soulkinCyclesPanel .sc-progress div {
  height: 100%;
}

#soulkinCyclesPanel .sc-progress i {
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  border-left: 1px solid #111;
}

#soulkinCyclesPanel .sc-dates {
  display: flex;
  justify-content: space-between;
  gap: 5px;
  margin-top: 7px;
  flex-wrap: wrap;
}

`;

    document.head.append(css);

    // Knop onder Languages.

    toggle = button(
      "longCountLevel",
      lex()[0],
      () => setVisible(!open)
    );

    toggle.id = "cyclesButton";

    toggle.setAttribute(
      "aria-pressed",
      "false"
    );

    const languageButton =
      byId("languageCubeButton");

    if (languageButton?.parentElement === menu) {

      languageButton.before(toggle);

    } else {

      menu.prepend(toggle);
    }

    // Nieuw veld.

    panel = el("section");

    panel.id = "soulkinCyclesPanel";
    panel.hidden = true;

    toolbar = el("div", "sc-toolbar");

    note = el("p", "sc-note", lex()[7]);

    table = el("div");

    detail = el("div", "sc-detail");

    panel.append(
      toolbar,
      note,
      table,
      detail
    );

    app.append(panel);

    // Sluiten wanneer een ander veld wordt geopend.

    document.addEventListener(
      "click",
      event => {

        const target = event.target.closest?.(
          "#longCountLevels .longCountLevel,#cube1Button"
        );

        if (target && target !== toggle && open) {

          setVisible(false);
        }
      },
      true
    );

    byId("languageSelect")?.addEventListener(
      "change",
      () => {

        note.textContent = lex()[7];

        render();
      }
    );

    update();
  }

  window.SoulkinCycles = {
    getState,
    update,
    setVisible,
    levels
  };

  window.updateSoulkinCycles = update;

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      mount,
      { once: true }
    );

  } else {

    mount();
  }

})();

(() => {
  "use strict";

  const api = window.SoulkinCycles;

  if (!api || api.oracle) return;

  // ===== UINAL TOEVOEGEN =====

  if (!api.levels.some(([name]) => name === "Uinal"))
    api.levels.push(["Uinal", 18n]);

  const root = daysFromCivil(-17264374702, 11, 14);

  const baseOffset =
    root - daysFromCivil(1982, 8, 22);

  const mod = (a,b) => ((a%b)+b)%b;

  const P = ["01","11","10","00"];

  const W = [
    "0001","0011","0010","0000","01",
    "0111","0110","0100","0101","11",
    "1110","1100","1101","1111","10",
    "1000","1001","1011","1010","00"
  ];

  const names = [
    "Imix","Ik","Akbal","Kan","Chicchan",
    "Cimi","Manik","Lamat","Muluc","Oc",
    "Chuen","Eb","Ben","Ix","Men",
    "Cib","Caban","Etznab","Cauac","Ahau"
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

  const colors = {
    "00":"#ffe500",
    "01":"#ed3434",
    "10":"#3159d7",
    "11":"#ffffff"
  };

  const words = {

    en:[
      "Guide","Analog","Antipode","Occult",
      "Current","Date","Daily Kin",
      "Hex 1","Hex 2",
      "No smaller 20-unit layer"
    ],

    nl:[
      "Gids","Analoog","Antipode","Occult",
      "Huidig","Datum","Dag-Kin",
      "Hex 1","Hex 2",
      "Geen kleinere 20-eenhedenlaag"
    ],

    jp:[
      "ガイド","類似","反対","神秘",
      "現在","日付","日キン",
      "卦 1","卦 2",
      "次の20単位の層なし"
    ],

    ru:[
      "Гид","Аналог","Антипод","Оккульт",
      "Сейчас","Дата","Кин дня",
      "Гекс. 1","Гекс. 2",
      "Нет меньшего слоя из 20 единиц"
    ],

    tr:[
      "Rehber","Analog","Karşıt","Gizli",
      "Şimdi","Tarih","Günlük Kin",
      "Heks. 1","Heks. 2",
      "Daha küçük 20 birimli katman yok"
    ]
  };

  const id = name =>
    document.getElementById(name);

  const lex = () =>
    words[id("languageSelect")?.value] ||
    words.en;

  const el = (tag, cls, text) => {

    const n = document.createElement(tag);

    if (cls) n.className = cls;

    if (text !== undefined) {
      n.textContent = text;
    }

    return n;
  };

  const kinInfo = q => ({
    kin: q+1,
    tone: q%13+1,
    sign: names[q%20],
    code: W[q%20]
  });

  const crt = (t,s) => {

    for(let q=0;q<260;q++){

      if(q%13===t && q%20===s){
        return q;
      }
    }
  };

  // ===== ORAKEL =====

  function relations(q) {

    const t=q%13;
    const s=q%20;

    return {
      guide: mod(q+52*(t%5),260),

      analog: crt(t,mod(17-s,20)),

      antipode: mod(q+130,260),

      occult: 259-q
    };
  }

  // ===== TIJDSPRONGEN =====

  function targetFor(t,row,relation) {

    t=BigInt(t);

    if(
      t<0n ||
      row<0 ||
      row>=api.levels.length-1
    ) return null;

    const unit=api.levels[row][1];

    const child=api.levels[row+1][1];

    if(unit!==20n*child) return null;

    const cycle=26n*unit;

    const block=2n*child;

    const start=t/cycle*cycle;

    const q=Number((t-start)/block);

    if(relation==="current"){

      return {q, date:t};
    }

    const target=relations(q)[relation];

    if(target===undefined) return null;

    return {

      q:target,

      date:relation==="occult"

        // Occult: spiegel de volledige cyclus.
        ? start+cycle-1n-(t-start)

        // Overige: behoud de relatieve positie.
        : t+BigInt(target-q)*block
    };
  }

  // ===== DAGELIJKSE MECHANISMEN =====

  function daily(t) {

    t=BigInt(t);

    const k=Number(mod(baseOffset+t,260n));

    const g=t===0n
      ? 8
      : Number(mod(baseOffset+t+8n,9n))+1;

    const color=P[k%4];

    const a=G[g-1];

    const b=T[k%13];

    const n=Number(mod(t-37n,64n));

    return {

      kin:k+1,

      g,

      h1:t>=37n

        ? P[n%4] +
          P[Math.floor(n/4)%4] +
          P[Math.floor(n/16)]

        : null,

      h2:t>=10n

        ? (a==="0"?"0"+color:a) +
          (b==="1"?"1"+color:b)

        : null
    };
  }

  api.oracle={
    relations,
    targetFor,
    daily
  };

  // ===== DATUMFUNCTIES =====

  function readDate() {

    if(
      typeof dayOffset==="number" &&
      Number.isSafeInteger(dayOffset)
    ){

      return BigInt(dayOffset)-baseOffset;
    }

    return daysFromCivil(
      +id("yearInput").value,
      +id("monthInput").value,
      +id("dayInput").value
    )-root;
  }

  function fmt(t) {

    const d=civilFromDays(root+t);

    return `${d.day}/${d.month}/${d.year}`;
  }

  function jump(t) {

    const d=civilFromDays(root+t);

    // De bestaande datumfunctie accepteert geen jaar 0.
    if(d.year===0) return;

    id("dayInput").value=d.day;
    id("monthInput").value=d.month;
    id("yearInput").value=d.year;

    goToDate();
  }

  // ===== INTERFACE =====

  function mount() {

    const panel=id("soulkinCyclesPanel");

    const detail=panel?.querySelector(".sc-detail");

    if(
      !detail ||
      id("soulkinCycleOracle")
    ) return;

    const style=el("style");

    style.textContent=`

#soulkinCycleOracle {
  border-top: 1px solid #807263;

  margin-top: 12px;
  padding-top: 10px;

  display: grid;

  grid-template-columns:
    minmax(0,1fr) 175px;

  gap: 12px;

  font: 13px Arial,sans-serif;
}

#soulkinCycleOracle[hidden] {
  display: none !important;
}

#soulkinCycleOracle .sco-title {
  grid-column: 1/-1;
  font-weight: bold;
  font-size: 15px;
}

#soulkinCycleOracle .sco-cross {
  display: grid;

  grid-template-columns:
    repeat(3,minmax(0,1fr));

  grid-template-rows:
    repeat(3,minmax(43px,auto));

  gap: 4px;
}

#soulkinCycleOracle .sco-cell {
  display: flex;
  flex-direction: column;

  justify-content: center;
  align-items: center;
  text-align: center;

  border: 1px solid #333;
  border-radius: 3px;

  padding: 2px;

  box-sizing: border-box;

  font: 12px Arial,sans-serif;

  line-height: 1.15;
  min-width: 0;
}

#soulkinCycleOracle button.sco-cell:hover,
#soulkinCycleOracle button.sco-cell:focus-visible {
  outline: 2px solid #222;
  outline-offset: 1px;
}

#soulkinCycleOracle .sco-cell strong {
  font-size: 13px;
}

#soulkinCycleOracle .sco-current {
  box-shadow: inset 0 0 0 2px #24954d;
}

#soulkinCycleOracle .sco-readout {
  display: flex;
  flex-direction: column;

  gap: 6px;

  min-width: 0;
  align-self: start;
}

#soulkinCycleOracle .sco-line {
  display: flex;

  justify-content: space-between;

  gap: 3px;

  flex-wrap: wrap;

  font-size: 12px;
}

#soulkinCycleOracle .sco-line strong {
  font-family: monospace;
  font-size: 12px;
  white-space: nowrap;
}

#soulkinCycleOracle .sco-same {
  color: #176037;
}

#soulkinCycleOracle .sco-date {
  font-size: 12px;
  line-height: 1.3;

  overflow-wrap: anywhere;

  border-bottom: 1px solid #807263;
  padding-bottom: 5px;
}

`;

    document.head.append(style);

    const box=el("section");

    box.id="soulkinCycleOracle";

    box.hidden=true;

    panel.append(box);

    // ===== RENDER ORAKEL =====

    function render() {

      const t=readDate();

      const header=
        detail.querySelector("strong")
          ?.textContent || "";

      const row=api.levels.findIndex(
        ([name])=>header.startsWith(name+" · ")
      );

      box.hidden=t<0n || row<0;

      box.replaceChildren();

      if(box.hidden) return;

      const l=lex();

      if(row===api.levels.length-1){

        box.append(
          el("div","sco-title",l[9])
        );

        return;
      }

      const current=targetFor(t,row,"current");

      if(!current){

        box.hidden=true;
        return;
      }

      box.append(

        el(
          "div",
          "sco-title",

          api.levels[row][0] +
          " → " +
          api.levels[row+1][0]
        )
      );

      const cross=el("div","sco-cross");

      const readout=el("div","sco-readout");

      // ===== VERGELIJKING DAGWAARDEN =====

      function inspect(target) {

        const a=daily(t);

        const b=daily(target.date);

        readout.replaceChildren(

          el(
            "div",
            "sco-date",

            l[5]+": "+fmt(target.date)
          )
        );

        [
          [l[6],a.kin,b.kin],

          ["G","G"+a.g,"G"+b.g],

          [l[7],a.h1,b.h1],

          [l[8],a.h2,b.h2]

        ].forEach(([label,x,y])=>{

          const same=x!==null && x===y;

          const line=el(
            "div",
            "sco-line"+(same?" sco-same":"")
          );

          line.append(

            el("span","",label),

            el(
              "strong",
              "",

              same

                ? String(y)+" ="

                : (x??"—")+" → "+(y??"—")
            )
          );

          readout.append(line);
        });
      }

      // ===== POSITIES ORAKELKRUIS =====

      const cells=[

        ["guide",l[0],2,1],

        ["antipode",l[2],1,2],

        ["current",l[4],2,2],

        ["analog",l[1],3,2],

        ["occult",l[3],2,3]
      ];

      for(const [rel,label,x,y] of cells){

        const target=targetFor(t,row,rel);

        const k=kinInfo(target.q);

        const b=el(

          rel==="current"?"div":"button",

          "sco-cell"+(
            rel==="current"?" sco-current":""
          )
        );

        b.style.gridColumn=x;

        b.style.gridRow=y;

        const color=k.code.slice(-2);

        b.style.background=colors[color];

        b.style.color=

          color==="10"||color==="01"

            ? "white"

            : "#111";

        b.append(

          el(
            "span",
            "",
            label+" · "+k.kin
          ),

          el(
            "strong",
            "",
            k.tone+" "+k.sign
          ),

          el(
            "span",
            "",
            k.code
          )
        );

        b.title=label+" · "+fmt(target.date);

        if(rel!=="current"){

          b.type="button";

          b.disabled=
            civilFromDays(root+target.date).year===0;

          b.onclick=()=>jump(target.date);

          b.onpointerenter=b.onfocus=
            ()=>inspect(target);

          b.onpointerleave=b.onblur=
            ()=>inspect(current);
        }

        cross.append(b);
      }

      box.append(cross,readout);

      inspect(current);
    }

    // Automatisch bijwerken zodra de originele
    // Cycles-details veranderen.

    const observer=new MutationObserver(render);

    observer.observe(detail,{
      childList:true
    });

    render();

    api.update();
  }

  if(document.readyState==="loading"){

    document.addEventListener(
      "DOMContentLoaded",
      mount,
      {once:true}
    );

  }else{

    mount();
  }

})();


(() => {
  "use strict";
  const api=window.SoulkinCycles;
  if(!api?.oracle || api.searchTools) return;
  const root=daysFromCivil(-17264374702,11,14);
  const base=root-daysFromCivil(1982,8,22);
  const zero=daysFromCivil(0,1,1)-root;
  const one=daysFromCivil(1,1,1)-root;
  const mod=(a,b)=>((a%b)+b)%b;
  function gcd(a,b){while(b)[a,b]=[b,a%b];return a}
  const lcm=(a,b)=>a/gcd(a,b)*b;
  const P=["01","11","10","00"];
  const W=["0001","0011","0010","0000","01","0111","0110","0100","0101","11",
    "1110","1100","1101","1111","10","1000","1001","1011","1010","00"];
  const names=["Imix","Ik","Akbal","Kan","Chicchan","Cimi","Manik","Lamat","Muluc","Oc",
    "Chuen","Eb","Ben","Ix","Men","Cib","Caban","Etznab","Cauac","Ahau"];
  const colors={"00":"#ffe500","01":"#ed3434","10":"#3159d7","11":"#fff"};
  const fields=["kin","tone","g","color","h1","h2"];
  const periods={kin:260n,tone:13n,g:9n,color:4n,h1:64n};
  const info=q=>({tone:(q-1)%13+1,sign:names[(q-1)%20],code:W[(q-1)%20]});
  const daily=t=>{
    const d=api.oracle.daily(t);
    return {...d,tone:(d.kin-1)%13+1,color:P[(d.kin-1)%4]};
  };

  // ===== EXACT SEARCH =====

  function floorSum(n,m,a,b){
    let s=0n;
    for(;;){
      if(a>=m){s+=(n-1n)*n*(a/m)/2n;a%=m}
      if(b>=m){s+=n*(b/m);b%=m}
      const y=a*n+b;
      if(y<m)return s;
      n=y/m;b=y%m;[m,a]=[a,m];
    }
  }

  function count(n,m,a,b,lo,hi){
    a=mod(a,m);b=mod(b,m);
    return floorSum(n,m,a,b+m-lo)-floorSum(n,m,a,b+m-hi);
  }

  function classes(t,locks){
    const value=daily(t);
    if(t<1n || fields.some(k=>locks[k]&&value[k]===null)) return null;
    let step=1n;
    for(const k of fields)if(locks[k]&&periods[k])step=lcm(step,periods[k]);
    const min=locks.h1?37n:locks.h2?10n:1n;

    if(!locks.h2)return {step,anchors:[mod(t,step)],min};

    // Hex 2 compares its actual visible code.
    const period=lcm(step,468n),anchors=[];

    for(let i=0n;i<period/step;i++){
      const a=t+i*step;
      if(daily(a).h2===value.h2)anchors.push(mod(a,period));
    }

    return {step:period,anchors,min};
  }

  function side(t,step,a,C,lo,hi,dir,min){
    let first=dir>0n?t+mod(a-t,step):t-mod(t-a,step);
    if(first===t)first+=dir*step;
    if(dir<0n&&first<min)return null;
    if(dir>0n&&first<min)first+=((min-first+step-1n)/step)*step;

    let N=C/gcd(C,step);

    if(dir<0n){
      const max=(first-min)/step+1n;
      if(max<N)N=max;
    }

    if(N<=0n||!count(N,C,dir*step,first,lo,hi))return null;

    let l=1n,h=N;

    while(l<h){
      const m=(l+h)/2n;
      if(count(m,C,dir*step,first,lo,hi)>0n)h=m;
      else l=m+1n;
    }

    return first+dir*step*(l-1n);
  }

  function bounds(row,kin){
    if(!Number.isInteger(row)||row<0||row>=api.levels.length-1||
       !Number.isInteger(kin)||kin<1||kin>260)return null;

    const u=api.levels[row][1],c=api.levels[row+1][1];

    if(u!==20n*c)return null;

    return {
      C:26n*u,
      lo:2n*c*BigInt(kin-1),
      hi:2n*c*BigInt(kin)
    };
  }

  function reachable(row,kin,s){
    const b=bounds(row,kin);
    if(!b||!s)return false;
    const g=gcd(b.C,s.step);
    return s.anchors.some(a=>b.lo+mod(a-b.lo,g)<b.hi);
  }

  function solve(t,row,kin,s){
    const b=bounds(row,kin);

    if(!b||!s)return {previous:null,next:null};

    let previous=null,next=null;

    for(const a of s.anchors){
      for(const dir of [-1n,1n]){
        let x=side(t,s.step,a,b.C,b.lo,b.hi,dir,s.min);

        // Skip year zero, which the date picker rejects.
        if(x!==null&&x>=zero&&x<one)
          x=side(dir<0n?zero:one-1n,s.step,a,b.C,b.lo,b.hi,dir,s.min);

        if(x===null)continue;

        if(dir<0n&&(previous===null||x>previous))previous=x;
        if(dir>0n&&(next===null||x<next))next=x;
      }
    }

    return {previous,next};
  }

  // ===== 4 × 5 × 4 MATRIX =====

  function matrix(anchor,r,c,z){
    return anchor+mod(
      2340n*BigInt(r)+
      7488n*BigInt(c)+
      9360n*BigInt(z),
      37440n
    );
  }

  const uinal=t=>Number(mod(t/36n,260n))+1;

  api.searchTools={classes,reachable,solve,matrix,daily,uinal};

  // ===== TRANSLATIONS =====

  const words={
    en:["Oracle","Search","Matrix","Daily Kin","Tone","G","Color","Hex 1","Hex 2","Scale Kin","Reachable","Previous","Next","No matching date","Not unfolded","Select a larger layer","Layer","Use date","Reference","Same day","Hexagrams not yet unfolded"],
    nl:["Orakel","Zoeken","Matrix","Dag-Kin","Toon","G-lus","Kleur","Hex 1","Hex 2","Schaal-Kin","Bereikbaar","Vorige","Volgende","Geen passende datum","Nog niet ontvouwd","Selecteer een grotere laag","Laag","Gebruik datum","Referentie","Huidige dag","Hexagrammen nog niet ontvouwd"],
    jp:["オラクル","検索","マトリックス","日キン","トーン","G","色","卦 1","卦 2","尺度キン","到達可能","前へ","次へ","該当する日付なし","未展開","上位層を選択","層","日付を使用","基準","現在の日","六十四卦は未展開"],
    ru:["Оракул","Поиск","Матрица","Кин дня","Тон","G","Цвет","Гекс. 1","Гекс. 2","Кин масштаба","Доступно","Назад","Вперёд","Нет подходящей даты","Не раскрыто","Выберите больший слой","Слой","Текущая дата","Отсчёт","Текущий день","Гексаграммы ещё не раскрыты"],
    tr:["Kehanet","Ara","Matris","Günlük Kin","Ton","G","Renk","Heks. 1","Heks. 2","Ölçek Kin","Ulaşılabilir","Önceki","Sonraki","Uygun tarih yok","Henüz açılmadı","Daha büyük bir katman seç","Katman","Tarihi kullan","Referans","Bugünkü konum","Heksagramlar henüz açılmadı"]
  };

  const id=x=>document.getElementById(x);
  const lex=()=>words[id("languageSelect")?.value]||words.en;

  const el=(tag,cls,text)=>{
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text!==undefined)n.textContent=text;
    return n;
  };

  const btn=(text,action)=>{
    const b=el("button","",text);
    b.type="button";
    b.onclick=action;
    return b;
  };

  const opt=(value,text)=>{
    const o=el("option","",text);
    o.value=String(value);
    return o;
  };

  function date(){
    if(typeof dayOffset==="number"&&Number.isSafeInteger(dayOffset))
      return BigInt(dayOffset)-base;

    return daysFromCivil(
      +id("yearInput").value,
      +id("monthInput").value,
      +id("dayInput").value
    )-root;
  }

  function fmt(t){
    if(t===null)return "—";
    const d=civilFromDays(root+t);
    return `${d.day}/${d.month}/${d.year}`;
  }

  function jump(t){
    if(t===null)return;

    const d=civilFromDays(root+t);
    if(!d.year)return;

    id("dayInput").value=d.day;
    id("monthInput").value=d.month;
    id("yearInput").value=d.year;
    goToDate();
  }

  function mount(){

    const panel=id("soulkinCyclesPanel"),
          detail=panel?.querySelector(".sc-detail"),
          oracle=id("soulkinCycleOracle");

    if(!detail||!oracle||id("soulkinCycleTools"))return;

    const style=el("style");

    style.textContent=`
#soulkinCyclesPanel[data-scs-mode="search"] #soulkinCycleOracle,
#soulkinCyclesPanel[data-scs-mode="matrix"] #soulkinCycleOracle{
  display:none!important
}

#soulkinCycleTools{
  font:13px Arial,sans-serif;
  margin-top:8px
}

#soulkinCycleTools[hidden],
#soulkinCycleTools [hidden]{
  display:none!important
}

#soulkinCycleTools select,
#soulkinCycleTools button{
  font:13px Arial,sans-serif;
  cursor:pointer;
  background:#fff9;
  border:1px solid #807263;
  border-radius:3px;
  padding:4px 6px
}

#soulkinCycleTools .scs-bar{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:6px;
  margin-bottom:6px
}

#soulkinCycleTools .scs-view{
  border-top:1px solid #807263;
  padding-top:8px
}

#soulkinCycleTools .scs-locks{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:5px;
  margin-bottom:8px
}

#soulkinCycleTools label{
  display:flex;
  align-items:center;
  gap:3px;
  white-space:nowrap;
  min-width:0;
  font-size:12px
}

#soulkinCycleTools label input{
  margin:0;
  accent-color:#28794a
}

#soulkinCycleTools select.scs-target{
  max-width:100%;
  flex:1
}

#soulkinCycleTools .scs-buttons{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:5px;
  margin-top:6px
}

#soulkinCycleTools .scs-buttons button{
  min-width:0;
  overflow-wrap:anywhere
}

#soulkinCycleTools button:disabled{
  opacity:.45;
  cursor:default
}

#soulkinCycleTools .scs-grid{
  display:grid;
  grid-template-columns:61px repeat(5,minmax(0,1fr));
  gap:3px;
  align-items:center;
  text-align:center;
  font-size:11px
}

#soulkinCycleTools .scs-grid button{
  min-height:37px;
  padding:2px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  line-height:1.05;
  border:1px solid #292929
}

#soulkinCycleTools .scs-grid button strong{
  font-size:13px
}

#soulkinCycleTools .scs-grid button[aria-current="true"]{
  outline:2px solid #111;
  outline-offset:1px;
  box-shadow:0 0 5px white
}

#soulkinCycleTools .scs-status{
  font-size:12px;
  margin:5px 0
}
`;

    document.head.append(style);

    const tools=el("section");
    tools.id="soulkinCycleTools";

    const bar=el("div","scs-bar"),
          modeSelect=el("select"),
          heading=el("strong");

    bar.append(heading,modeSelect);

    const view=el("div","scs-view");
    tools.append(bar,view);

    panel.insertBefore(tools,oracle);

    let mode="oracle",row=-1,target=1,anchor=null,z=0;

    const locks={
      kin:true,
      tone:false,
      g:true,
      color:false,
      h1:true,
      h2:true
    };

    modeSelect.onchange=()=>{
      mode=modeSelect.value;

      if(mode==="matrix"&&anchor===null){
        anchor=date();
        z=0;
      }

      render(false);
    };

    // ===== SEARCH VIEW =====

    function renderSearch(t,l){

      if(row<0||row>=api.levels.length-1){
        view.append(el("div","",l[15]));
        return;
      }

      const d=daily(t),lockBox=el("div","scs-locks");

      fields.forEach((f,i)=>{
        const label=el("label"),input=el("input");

        input.type="checkbox";
        input.checked=!!locks[f];

        input.onchange=()=>{
          locks[f]=input.checked;
          render(false);
        };

        label.append(
          input,
          el("span","",l[i+3]+" "+(d[f]??"—"))
        );

        lockBox.append(label);
      });

      view.append(lockBox);

      const s=classes(t,locks),
            selector=el("select","scs-target");

      let available=0;

      for(let q=1;q<=260;q++){

        const ok=reachable(row,q,s),k=info(q);

        if(ok)available++;

        selector.append(opt(
          q,
          (ok?"✓ ":"· ")+q+" · "+k.tone+" "+k.sign
        ));
      }

      selector.value=String(target);
      selector.setAttribute("aria-label",l[9]);

      selector.onchange=()=>{
        target=+selector.value;
        render(false);
      };

      const line=el("div","scs-bar");

      line.append(
        selector,
        el("span","",l[10]+": "+available+"/260")
      );

      view.append(line);

      const result=solve(t,row,target,s);

      if(!s)
        view.append(el("div","scs-status",l[14]));
      else if(result.previous===null&&result.next===null)
        view.append(el("div","scs-status",l[13]));

      const nav=el("div","scs-buttons");

      for(const [label,x] of [
        [l[11],result.previous],
        [l[12],result.next]
      ]){

        const b=btn(label+" · "+fmt(x),()=>jump(x));
        b.disabled=x===null;
        nav.append(b);
      }

      view.append(nav);
    }

    // ===== MATRIX VIEW =====

    function renderMatrix(t,l,sync){

      if(anchor===null)anchor=t;

      if(anchor<37n){

        view.append(
          btn(l[17],()=>{
            anchor=t;
            z=0;
            render(false);
          }),
          el("div","scs-status",l[20])
        );

        return;
      }

      if(sync){

        for(let layer=0;layer<4;layer++)
          for(let r=0;r<4;r++)
            for(let c=0;c<5;c++)

              if(mod(t-matrix(anchor,r,c,layer),37440n)===0n)
                z=layer;
      }

      const top=el("div","scs-bar"),
            select=el("select");

      for(let layer=0;layer<4;layer++)
        select.append(opt(layer,l[16]+" "+(layer+1)));

      select.value=String(z);

      select.onchange=()=>{
        z=+select.value;
        render(false);
      };

      top.append(
        el("span","",l[18]+": "+fmt(anchor)),
        select,
        btn(l[17],()=>{
          anchor=t;
          z=0;
          render(false);
        })
      );

      const grid=el("div","scs-grid");

      grid.append(el("span","","Hex 1"));

      for(let c=0;c<5;c++)
        grid.append(
          el("span","",l[3]+" "+daily(matrix(anchor,0,c,z)).kin)
        );

      for(let r=0;r<4;r++){

        grid.append(
          el("span","",daily(matrix(anchor,r,0,z)).h1)
        );

        for(let c=0;c<5;c++){

          const x=matrix(anchor,r,c,z),
                q=uinal(x),
                k=info(q),
                b=btn("",()=>jump(x));

          b.append(
            el("strong","",String(q)),
            el("span","",k.sign)
          );

          const color=k.code.slice(-2);

          b.style.background=colors[color];
          b.style.color=color==="01"||color==="10"?"#fff":"#111";

          b.title=fmt(x)+" · "+k.tone+" "+k.sign+" · "+k.code;

          b.setAttribute("aria-label",b.title);

          if(mod(t-x,37440n)===0n)
            b.setAttribute("aria-current","true");

          b.disabled=x>=zero&&x<one;

          grid.append(b);
        }
      }

      view.append(top,grid);
    }

    // ===== UPDATE =====

    function render(sync=true){

      const t=date(),l=lex(),
            header=detail.querySelector("strong")?.textContent||"";

      const r=api.levels.findIndex(
        ([name])=>header.startsWith(name+" · ")
      );

      if(r!==row){

        row=r;

        if(row>=0&&row<api.levels.length-1)
          target=api.oracle.targetFor(t,row,"current")?.q+1||1;
      }

      tools.hidden=t<0n||row<0;

      panel.dataset.scsMode=mode;
      view.hidden=mode==="oracle";

      if(tools.hidden)return;

      heading.textContent=
        mode==="search"&&row<api.levels.length-1
          ?api.levels[row][0]+" → "+api.levels[row+1][0]
          :mode==="matrix"?"Tun → Uinal · 4 × 5 × 4":"";

      modeSelect.replaceChildren(
        opt("oracle",l[0]),
        opt("search",l[1]),
        opt("matrix",l[2])
      );

      modeSelect.value=mode;
      view.replaceChildren();

      if(mode==="search")renderSearch(t,l);
      if(mode==="matrix")renderMatrix(t,l,sync);
    }

    new MutationObserver(()=>render(true))
      .observe(detail,{childList:true});

    render(true);
  }

  if(document.readyState==="loading")
    document.addEventListener("DOMContentLoaded",mount,{once:true});
  else mount();

})();


(() => {
  "use strict";

  const api=window.SoulkinCycles,
        S=api?.searchTools;

  if(!S||S.hierarchy)return;

  const PERIOD=37440n;
  const mod=(a,b)=>((a%b)+b)%b;

  const root=daysFromCivil(-17264374702,11,14);
  const base=root-daysFromCivil(1982,8,22);

  const P=["01","11","10","00"];

  const colors={
    "01":"#ed3434",
    "11":"#fff",
    "10":"#3159d7",
    "00":"#ffe500"
  };

  const names=[
    "Imix","Ik","Akbal","Kan","Chicchan",
    "Cimi","Manik","Lamat","Muluc","Oc",
    "Chuen","Eb","Ben","Ix","Men",
    "Cib","Caban","Etznab","Cauac","Ahau"
  ];

  // ===== EXACT HIERARCHY =====

  function state(t){

    t=BigInt(t);

    if(t<0n)return null;

    const r=Number(mod(t,PERIOD));

    return {
      start:t-BigInt(r),
      a:Math.floor(r/2880),
      b:Math.floor(r/720)%4,
      c:Math.floor(r/36)%20,
      d:r%36
    };
  }

  function phaseTones(a){

    return Array.from(
      {length:5},
      (_,k)=>(8*a+Math.floor(13*k/5))%13+1
    ).sort((x,y)=>x-y);

  }

  function scaleKins(a,b){

    return Array.from(
      {length:5},
      (_,k)=>4*a+b+1+52*k
    );

  }

  function compose(start,a,b,c,d){

    return start+BigInt(
      2880*a+
      720*b+
      36*c+
      d
    );

  }

  S.hierarchy={
    state,
    phaseTones,
    scaleKins,
    compose
  };

  // ===== TRANSLATIONS =====

  const words={

    en:[
      "Hierarchy","Phase","Tones","Group",
      "Scale Kin","Uinal","Color / G",
      "Previous cycle","Next cycle",
      "Nearest matching date",
      "Hexagrams not yet unfolded","Cycle"
    ],

    nl:[
      "Hiërarchie","Fase","Tonen","Groep",
      "Schaal-Kin","Uinal","Kleur / G",
      "Vorige cyclus","Volgende cyclus",
      "Dichtstbijzijnde overeenkomst",
      "Hexagrammen nog niet ontvouwd","Cyclus"
    ],

    jp:[
      "階層","位相","トーン","グループ",
      "尺度キン","ウィナル","色 / G",
      "前の周期","次の周期",
      "最も近い該当日",
      "六十四卦は未展開","周期"
    ],

    ru:[
      "Иерархия","Фаза","Тоны","Группа",
      "Кин масштаба","Уиналь","Цвет / G",
      "Предыдущий цикл","Следующий цикл",
      "Ближайшая совпадающая дата",
      "Гексаграммы ещё не раскрыты","Цикл"
    ],

    tr:[
      "Hiyerarşi","Faz","Tonlar","Grup",
      "Ölçek Kin","Uinal","Renk / G",
      "Önceki döngü","Sonraki döngü",
      "En yakın eşleşen tarih",
      "Heksagramlar henüz açılmadı","Döngü"
    ]

  };

  const id=x=>document.getElementById(x);

  const lex=()=>
    words[id("languageSelect")?.value]||words.en;

  const el=(tag,cls,text)=>{

    const n=document.createElement(tag);

    if(cls)n.className=cls;
    if(text!==undefined)n.textContent=text;

    return n;

  };

  const fmt=t=>{

    const d=civilFromDays(root+t);

    return `${d.day}/${d.month}/${d.year}`;

  };

  function date(){

    if(typeof dayOffset==="number"&&
       Number.isSafeInteger(dayOffset))

      return BigInt(dayOffset)-base;

    return daysFromCivil(
      +id("yearInput").value,
      +id("monthInput").value,
      +id("dayInput").value
    )-root;

  }

  function valid(t){

    return t!==null&&
      t>=37n&&
      civilFromDays(root+t).year!==0;

  }

  function jump(t){

    if(!valid(t))return;

    const d=civilFromDays(root+t);

    id("dayInput").value=d.day;
    id("monthInput").value=d.month;
    id("yearInput").value=d.year;

    goToDate();

  }

  function mount(){

    const panel=id("soulkinCyclesPanel");

    const tools=id("soulkinCycleTools");

    const detail=panel?.querySelector(".sc-detail");

    const menu=tools
      ?.querySelector(".scs-bar")
      ?.querySelector("select");

    if(!panel||!detail||!menu||
       id("soulkinHierarchy"))return;

    // ===== STYLING =====

    const style=el("style");

    style.textContent=`

#soulkinCyclesPanel[data-sch-active="true"] #soulkinCycleOracle,
#soulkinCyclesPanel[data-sch-active="true"] #soulkinCycleTools .scs-view,
#soulkinCyclesPanel[data-sch-active="true"] #soulkinCycleTools > .scs-bar > strong{
  display:none!important
}

#soulkinCyclesPanel[data-sch-active="true"]{
  max-height:910px;
  overflow-y:auto
}

#soulkinHierarchy[hidden]{
  display:none!important
}

#soulkinHierarchy{
  border-top:1px solid #807263;
  padding-top:6px;
  max-height:335px;
  overflow-y:auto;
  font:12px Arial,sans-serif
}

#soulkinHierarchy .sch-line{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:4px;
  margin:4px 0
}

#soulkinHierarchy .sch-grid{
  display:grid;
  grid-template-columns:
    repeat(var(--cols),minmax(0,1fr));
  gap:3px;
  margin:3px 0
}

#soulkinHierarchy .sch-grid button{
  min-width:0;
  padding:2px;
  min-height:23px;
  border:1px solid #54483d;
  border-radius:2px;
  line-height:1.04;
  font-size:12px;
  cursor:pointer
}

#soulkinHierarchy button[aria-current="true"]{
  outline:2px solid #161616;
  outline-offset:1px;
  box-shadow:0 0 4px #fff;
  font-weight:bold
}

#soulkinHierarchy button:disabled{
  opacity:.42;
  cursor:default
}

#soulkinHierarchy .sch-small{
  font-size:10px;
  display:block
}

#soulkinHierarchy .sch-g{
  display:grid;
  grid-template-columns:
    35px repeat(9,minmax(0,1fr));
  gap:3px;
  align-items:center;
  text-align:center;
  margin:3px 0
}

#soulkinHierarchy .sch-g button{
  font-size:11px;
  padding:2px;
  min-height:19px;
  border:1px solid #54483d;
  border-radius:2px;
  cursor:pointer
}

#soulkinHierarchy .sch-nav{
  display:flex;
  align-items:center;
  gap:4px;
  margin-top:3px
}

#soulkinHierarchy .sch-nav button{
  padding:1px 5px
}

#soulkinHierarchy .sch-readout{
  font-family:monospace;
  font-size:11px;
  overflow-wrap:anywhere
}

`;

    document.head.append(style);

    const view=el("section");

    view.id="soulkinHierarchy";
    view.hidden=true;

    tools.append(view);

    let active=false;

    const tone=q=>(q-1)%13+1;
    const sign=q=>names[(q-1)%20];
    const color=q=>P[(q-1)%4];

    function button(label,x,current,col,sub){

      const b=el("button","",String(label));

      b.type="button";

      if(sub!==undefined)

        b.append(
          el("span","sch-small",String(sub))
        );

      if(col){

        b.style.background=colors[col];

        b.style.color=
          col==="01"||col==="10"?"#fff":"#111";

      }

      if(current)
        b.setAttribute("aria-current","true");

      b.disabled=!valid(x);

      if(x!==null){

        b.title=fmt(x);

        b.setAttribute(
          "aria-label",
          String(label)+" · "+fmt(x)
        );

      }

      b.onclick=()=>jump(x);

      return b;

    }

    function grid(n){

      const g=el("div","sch-grid");

      g.style.setProperty("--cols",String(n));

      return g;

    }

    function line(label,readout){

      const div=el("div","sch-line");

      div.append(
        el("strong","",label),
        el("span","",readout)
      );

      view.append(div);

      return div;

    }

    function nearest(t,q){

      if(api.oracle.targetFor(t,6,"current")?.q===q-1)
        return t;

      const match=S.solve(
        t,
        6,
        q,
        S.classes(t,{
          kin:true,
          g:true,
          h1:true
        })
      );

      if(match.previous===null)return match.next;
      if(match.next===null)return match.previous;

      return t-match.previous<=match.next-t
        ?match.previous
        :match.next;

    }

    // ===== RENDER HIERARCHY =====

    function render(){

      view.replaceChildren();

      if(!active)return;

      const t=date(),
            l=lex(),
            s=state(t);

      if(!s||t<37n){

        view.append(el("div","",l[10]));

        return;

      }

      const {start,a,b,c,d}=s;

      const at=(aa=a,bb=b,cc=c,dd=d)=>
        compose(start,aa,bb,cc,dd);

      const q=api.oracle.targetFor(
        t,6,"current"
      )?.q+1;

      const phases=phaseTones(a);

      // ===== 13 PHASES =====

      line(
        "Baktun → Katun · 100/260",
        l[2]+": "+phases.join(" · ")
      );

      const phaseGrid=grid(13);

      for(let aa=0;aa<13;aa++)

        phaseGrid.append(
          button(
            aa+1,
            at(aa),
            aa===a,
            null
          )
        );

      view.append(phaseGrid);

      // ===== FOUR GROUPS =====

      line(
        "Katun → Tun · 5/260",
        l[1]+" "+(a+1)+" · "+
        l[3]+" "+(b+1)+"/4"
      );

      const groups=grid(4);

      for(let bb=0;bb<4;bb++){

        const first=4*a+bb+1;

        groups.append(
          button(
            bb+1,
            at(a,bb),
            bb===b,
            color(first),
            l[2]+" "+tone(first)
          )
        );

      }

      view.append(groups);

      // ===== FIVE SCALE KIN =====

      const kins=grid(5);

      for(const kin of scaleKins(a,b)){

        const x=nearest(t,kin);

        const cell=button(
          kin,
          x,
          kin===q,
          color(kin),
          sign(kin)
        );

        if(x!==null)
          cell.title=l[9]+": "+fmt(x);

        kins.append(cell);

      }

      view.append(kins);

      // ===== TWENTY UINAL KIN =====

      line(
        "Tun → Uinal · 1/260",
        l[4]+" "+S.uinal(t)
      );

      const uinals=grid(10);

      for(let cc=0;cc<20;cc++){

        const x=at(a,b,cc),
              kin=S.uinal(x);

        const cell=button(
          kin,
          x,
          cc===c,
          color(kin)
        );

        cell.title=sign(kin)+" · "+fmt(x);

        uinals.append(cell);

      }

      view.append(uinals);

      // ===== 36 COLOR / G COMBINATIONS =====

      const current=S.daily(t),
            pairs=new Map();

      for(let dd=0;dd<36;dd++){

        const x=at(a,b,c,dd);

        const value=S.daily(x+PERIOD);

        pairs.set(
          value.color+"/"+value.g,
          x
        );

      }

      line(
        l[6],
        l[1]+" "+(d+1)+"/36"
      );

      const gg=el("div","sch-g");

      gg.append(el("span"));

      for(let g=1;g<=9;g++)

        gg.append(
          el("span","","G"+g)
        );

      for(const col of P){

        gg.append(el("span","",col));

        for(let g=1;g<=9;g++){

          const x=pairs.get(col+"/"+g);

          const cell=button(
            "·",
            x,
            x===t,
            col
          );

          cell.title=
            col+" · G"+g+" · "+fmt(x);

          cell.setAttribute(
            "aria-label",
            cell.title
          );

          gg.append(cell);

        }

      }

      view.append(gg);

      view.append(

        el(
          "div",
          "sch-readout",
          "Kin "+current.kin+
          " · G"+current.g+
          " · "+current.h1+
          " / "+current.h2
        )

      );

      // ===== CYCLE NAVIGATION =====

      const nav=el("div","sch-nav");

      const prev=button(
        "◀",
        t-PERIOD,
        false,
        null
      );

      const next=button(
        "▶",
        t+PERIOD,
        false,
        null
      );

      prev.setAttribute("aria-label",l[7]);
      next.setAttribute("aria-label",l[8]);

      nav.append(

        prev,

        el(
          "span",
          "",
          l[11]+": "+
          fmt(start)+" – "+
          fmt(start+PERIOD-1n)
        ),

        next

      );

      view.append(nav);

    }

    // ===== EXISTING MENU INTEGRATION =====

    function syncMenu(){

      const l=lex();

      let option=Array.from(menu.options)
        .find(o=>o.value==="hierarchy");

      if(!option){

        option=el("option");
        option.value="hierarchy";

        menu.append(option);

      }

      if(option.textContent!==l[0])
        option.textContent=l[0];

      if(active)
        menu.value="hierarchy";

    }

    menu.addEventListener("change",event=>{

      if(menu.value==="hierarchy"){

        event.stopImmediatePropagation();

        active=true;

        panel.dataset.schActive="true";

        view.hidden=false;

        render();

      }else if(active){

        active=false;

        panel.dataset.schActive="false";

        view.hidden=true;

      }

    },true);

    new MutationObserver(syncMenu)
      .observe(menu,{childList:true});

    new MutationObserver(()=>{

      syncMenu();

      if(active)render();

    }).observe(detail,{childList:true});

    syncMenu();

  }

  if(document.readyState==="loading")

    document.addEventListener(
      "DOMContentLoaded",
      mount,
      {once:true}
    );

  else mount();

})();
