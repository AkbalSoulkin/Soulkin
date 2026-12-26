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
  top: 160px;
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

      languageButton.after(toggle);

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