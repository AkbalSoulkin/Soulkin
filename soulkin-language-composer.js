/* Soulkin Composer
 * Load after soulkin-language-history.js.
 */

(() => {

  "use strict";

  function createComposer(L) {

    const nfd = s => s.normalize("NFD");

    const speech = new Set([
      "consonant",
      "vowel",
      "syllable"
    ]);

    // ===== COMPOSITION CONTROLS =====

    const control = {
      " ":["|"],
      "͡":["‿","‿"],
      "‿":["‿","|","‿"],
      "|":["‿","|","|"]
    };

    const feature = {
      "ˈ":"+primaryStress",
      "ˌ":"+secondaryStress"
    };

    const maxInput = 512;
    const maxStates = 2048;

    // ===== REVERSE LOOKUP =====

    const tables = new Map();

    function table(w) {

      if (!L.workfields.includes(w)) {
        throw Error("Unknown workfield");
      }

      if (!tables.has(w)) {

        const map = new Map();

        for (let r=0;r<1872;r++) {

          const s = L.fromRank(w,r);

          const d = L.decode(s);

          if (d.type !== "empty") {

            map.set(
              d.type+":"+nfd(d.syllable),
              s
            );

          }

        }

        tables.set(w,map);

      }

      return tables.get(w);

    }

    const lookup = (w,type,s) =>
      table(w).get(type+":"+nfd(s));

    const tokens = [];

    for (const [k,s] of table("00")) {

      const d = L.decode(s);

      if (speech.has(d.type)) {

        tokens.push({

          type:d.type,

          text:nfd(d.syllable)

        });

      }

    }

    const initial = new Map();

    for (const t of tokens) {

      if (!initial.has(t.text[0])) {

        initial.set(t.text[0],[]);

      }

      initial.get(t.text[0]).push(t);

    }

    for (const a of initial.values()) {

      a.sort(

        (x,y) =>

          y.text.length-x.text.length ||

          x.text.localeCompare(y.text)

      );

    }

    // ===== IPA TO CUBE STATES =====

    function encode(input,w="00") {

      if (

        typeof input !== "string" ||

        !L.workfields.includes(w)

      ) return null;

      const a = nfd(input);

      if (a.length > maxInput) return null;

      const best =
        Array(a.length+1).fill(null);

      best[a.length] = {cost:0};

      for (let i=a.length-1;i>=0;i--) {

        const choices =

          (initial.get(a[i])||[])

          .filter(
            t => a.startsWith(t.text,i)
          )

          .map(t => ({

            length:t.text.length,

            parts:[[t.type,t.text]],

            display:t.text

          }));

        if (control[a[i]]) {

          choices.push({

            length:1,

            parts:control[a[i]].map(
              x => ["control",x]
            ),

            display:a[i]

          });

        }

        if (feature[a[i]]) {

          choices.push({

            length:1,

            parts:[
              ["feature",feature[a[i]]]
            ],

            display:a[i]

          });

        }

        for (const c of choices) {

          const rest =
            best[i+c.length];

          if (!rest) continue;

          const cost =
            c.parts.length+rest.cost;

          if (

            !best[i] ||

            cost < best[i].cost ||

            (
              cost === best[i].cost &&

              c.length >
                best[i].choice.length
            )

          ) {

            best[i] = {
              cost,
              choice:c
            };

          }

        }

      }

      if (
        !best[0] ||
        best[0].cost > maxStates
      ) return null;

      const states = [];
      const parts = [];

      for (let i=0;i<a.length;) {

        const c = best[i].choice;

        for (const [kind,value] of c.parts) {

          const state =
            lookup(w,kind,value);

          if (!state) return null;

          states.push({...state});

        }

        parts.push(c.display);

        i += c.length;

      }

      return {

        states,

        parts,

        cost:states.length

      };

    }

    // ===== CUBE STATES TO IPA =====

    function decode(states) {

      const a = states.map(
        s => L.decode(s)
      );

      let out = "";

      const ctl = i =>

        a[i]?.type === "control"

          ? a[i].syllable

          : null;

      for (let i=0;i<a.length;i++) {

        const d = a[i];

        if (speech.has(d.type)) {

          out += d.syllable;

        } else if (

          d.type === "feature" &&

          d.syllable === "+primaryStress"

        ) {

          out += "ˈ";

        } else if (

          d.type === "feature" &&

          d.syllable === "+secondaryStress"

        ) {

          out += "ˌ";

        } else if (d.type === "control") {

          if (d.syllable === "|") {

            out += " ";

          } else if (

            d.syllable === "‿" &&

            ctl(i+1) === "‿"

          ) {

            out += "͡";

            i++;

          } else if (

            d.syllable === "‿" &&

            ctl(i+1) === "|" &&

            ctl(i+2) === "‿"

          ) {

            out += "‿";

            i += 2;

          } else if (

            d.syllable === "‿" &&

            ctl(i+1) === "|" &&

            ctl(i+2) === "|"

          ) {

            out += "|";

            i += 2;

          } else {

            throw Error("Incomplete control");

          }

        } else {

          throw Error("Unsupported token");

        }

      }

      return out.normalize("NFC");

    }

    function accepts(s) {

      const d = L.decode(s);

      return speech.has(d.type) ||

        (
          d.type === "control" &&

          ["‿","|"].includes(d.syllable)
        ) ||

        (
          d.type === "feature" &&

          Object.values(feature)
            .includes(d.syllable)
        );

    }

    const alphabet = Array.from(

      new Set([

        ...tokens

          .filter(t=>t.type!=="syllable")

          .map(t=>t.text.normalize("NFC")),

        ...Object.keys(control)
          .filter(s=>s!==" "),

        ...Object.keys(feature)

      ])

    );

    return {

      encode,
      decode,
      accepts,
      alphabet,
      maxInput,
      maxStates

    };

  }

  if (
    typeof module !== "undefined" &&
    module.exports
  ) {
    module.exports = createComposer;
  }

  if (
    typeof window === "undefined" ||
    typeof document === "undefined"
  ) return;

  if (window.SoulkinComposer) return;

  const L = window.SoulkinLanguage;

  if (!L) return;

  const C = createComposer(L);

  window.SoulkinComposer = C;

  // ===== TRANSLATIONS =====

  const texts = {

    en:[
      "Composer",
      "IPA sequence",
      "IPA signs",
      "Workfield",
      "Encode",
      "Add",
      "Previous",
      "Next",
      "Play",
      "Pause",
      "Remove step",
      "Clear",
      "No steps",
      "Unsupported IPA or sequence too long",
      "Incomplete control sequence",
      "This state cannot be added",
      "Select a revealed state first",
      "Sequence too long"
    ],

    nl:[
      "Componist",
      "Fonetische reeks (IPA)",
      "IPA-tekens",
      "Werkveld",
      "Omzetten",
      "Toevoegen",
      "Vorige",
      "Volgende",
      "Afspelen",
      "Pauze",
      "Verwijder stap",
      "Wissen",
      "Geen stappen",
      "Onbekend IPA-teken of reeks te lang",
      "Onvolledige besturingsreeks",
      "Deze stand kan niet worden toegevoegd",
      "Selecteer eerst een onthulde stand",
      "Reeks te lang"
    ],

    jp:[
      "音声構成",
      "音声列（IPA）",
      "IPA記号",
      "作業領域",
      "変換",
      "追加",
      "前へ",
      "次へ",
      "再生",
      "一時停止",
      "ステップ削除",
      "消去",
      "ステップなし",
      "未対応のIPAまたは長すぎる入力",
      "制御列が不完全です",
      "この状態は追加できません",
      "先に表示された状態を選択してください",
      "音声列が長すぎます"
    ],

    tr:[
      "Birleştirici",
      "Fonetik dizi (IPA)",
      "IPA işaretleri",
      "Alan",
      "Dönüştür",
      "Ekle",
      "Önceki",
      "Sonraki",
      "Oynat",
      "Duraklat",
      "Adımı sil",
      "Temizle",
      "Adım yok",
      "Desteklenmeyen IPA veya çok uzun dizi",
      "Eksik kontrol dizisi",
      "Bu durum eklenemez",
      "Önce görünür bir durum seçin",
      "Dizi çok uzun"
    ],

    ru:[
      "Конструктор",
      "Фонетическая строка (МФА)",
      "Знаки МФА",
      "Рабочее поле",
      "Преобразовать",
      "Добавить",
      "Назад",
      "Далее",
      "Воспроизвести",
      "Пауза",
      "Удалить шаг",
      "Очистить",
      "Нет шагов",
      "Неизвестный знак МФА или слишком длинная строка",
      "Неполная управляющая последовательность",
      "Это состояние нельзя добавить",
      "Сначала выберите раскрытое состояние",
      "Слишком длинная последовательность"
    ]

  };

  // ===== STATE =====

  let route = [];

  let index = -1;

  let timer = null;

  let error = null;

C.getRoute = () => route.map(s => ({...s}));

C.showVoiceStep = i => {
  stop();
  return showStep(i);
};

C.stopPlayback = stop;

  let ui = null;

  let text = texts.en;

  let drawnRoute = null;

  let drawnLength = -1;

  const el = (tag,cls="",value="") => {

    const n =
      document.createElement(tag);

    if (cls) n.className = cls;

    if (value) n.textContent = value;

    return n;

  };

  const button = fn => {

    const b = el("button");

    b.type = "button";

    b.onclick = fn;

    return b;

  };

  // ===== PLAYBACK =====

  function stop() {

    if (timer !== null) {

      clearInterval(timer);

      timer = null;

    }

    if (ui) {

      ui.play.textContent = text[8];

    }

  }

  function showStep(i) {

    if (
      i < 0 ||
      i >= route.length
    ) return false;

    if (!L.setState({...route[i]})) {

      return false;

    }

    index = i;

    error = null;

    refresh();

    return true;

  }

  // ===== UPDATE COMPOSER =====

  function refresh() {

    if (!ui) return;

    const {

      steps,
      out,
      count,
      prev,
      next,
      play,
      remove,
      clear

    } = ui;

    if (

      drawnRoute !== route ||

      drawnLength !== route.length

    ) {

      steps.replaceChildren();

      route.forEach((s,i) => {

        const d = L.decode(s);

        const b = button(() => {

          stop();

          showStep(i);

        });

        b.textContent =

          d.type === "feature"

            ? ({
                "+primaryStress":"ˈ",
                "+secondaryStress":"ˌ"
              }[d.syllable]||d.syllable)

            : d.syllable;

        b.title =

          (i+1) +

          " · W "+s.w +

          " · T"+s.t +

          " · G"+s.g +

          " · H "+s.h;

        b.setAttribute(

          "aria-label",

          b.title+" · "+d.syllable

        );

        steps.append(b);

      });

      drawnRoute = route;

      drawnLength = route.length;

    }

    Array.from(steps.children).forEach(

      (b,i) => b.setAttribute(

        "aria-pressed",

        String(index === i)

      )

    );

    let decoded = "";

    try {

      decoded = C.decode(route);

    } catch(e) {

      if (error === null) {

        decoded = text[14];

      }

    }

    out.textContent =

      error !== null

        ? text[error]

        : route.length

          ? decoded

          : text[12];

    count.textContent =

      (index+1)+"/"+route.length;

    prev.disabled = index <= 0;

    next.disabled =
      index >= route.length-1;

    play.disabled = !route.length;

    play.textContent =
  window.SoulkinVoice?.isPlayingComposition?.()
    ? ({
        en:"Stop",
        nl:"Stop",
        jp:"停止",
        tr:"Durdur",
        ru:"Стоп"
      }[document.getElementById("languageSelect")?.value] || "Stop")
    : text[timer===null?8:9];

    remove.disabled = !route.length;

    clear.disabled = !route.length;

    const active = steps.children[index];

    if (active) {

      if (active.offsetLeft < steps.scrollLeft) {

        steps.scrollLeft =
          active.offsetLeft;

      } else if (

        active.offsetLeft +
        active.offsetWidth >

        steps.scrollLeft +
        steps.clientWidth

      ) {

        steps.scrollLeft =

          active.offsetLeft +

          active.offsetWidth -

          steps.clientWidth;

      }

    }

  }

  // ===== ENCODE INPUT =====

  function build() {

    stop();

    const result = C.encode(

      ui.input.value,

      ui.field.value

    );

    if (!result) {

      error = 13;

      refresh();

      return;

    }

    route = result.states;

    index = -1;

    error = null;

    if (route.length) {

      showStep(0);

    } else {

      refresh();

    }

  }

  // ===== ADD CURRENT CUBE STATE =====

  function add() {

    stop();

    // Before the six-bit phase there is
    // no actual calendar hexagram yet.

    if (

      ui.follow?.getAttribute(
        "aria-pressed"
      ) === "true" &&

      !ui.panel.querySelector(
        ".sl-readout .sl-code"
      )

    ) {

      error = 16;

      refresh();

      return;

    }

    const s = L.getState();

    if (!C.accepts(s)) {

      error = 15;

      refresh();

      return;

    }

    if (route.length >= C.maxStates) {

      error = 17;

      refresh();

      return;

    }

    route.push({...s});

    index = route.length-1;

    error = null;

    refresh();

  }

  // ===== CLEAR SEQUENCE =====

  function clear() {

    stop();

    route = [];

    index = -1;

    error = null;

    ui.input.value = "";

    refresh();

  }

  function remove() {

    if (!route.length) return;

    stop();

    route.splice(

      index < 0

        ? route.length-1

        : index,

      1

    );

    error = null;

    const i = Math.min(

      Math.max(0,index),

      route.length-1

    );

    index = -1;

    if (i >= 0) {

      showStep(i);

    } else {

      refresh();

    }

  }

  // ===== AUTOMATIC PLAYBACK =====

  function play(){

  const voice = window.SoulkinVoice;

  if(
    timer!==null ||
    voice?.isPlayingComposition?.()
  ){

    stop();
    refresh();
    return;

  }

  if(!route.length)return;

  // ===== AFSPELEN MET STEM =====

  if(voice?.isEnabled?.()){

    voice.playComposition(
      route.map(s=>({...s})),
      showStep,
      refresh
    );

    refresh();
    return;

  }

  // ===== AFSPELEN ZONDER STEM =====

  if(index<0||index>=route.length-1)index=0;

  showStep(index);

  if(index===route.length-1)return;

  timer=setInterval(()=>{

    if(
      ui.panel.hidden ||
      ui.box.hidden ||
      index>=route.length-1
    ){

      stop();
      refresh();
      return;

    }

    if(
      !showStep(index+1) ||
      index>=route.length-1
    ){

      stop();
      refresh();

    }

  },650);

  refresh();

}

  // ===== LANGUAGE =====

  function localized() {

    const lang =

      document.getElementById(
        "languageSelect"
      )?.value || "en";

    text = texts[lang] || texts.en;

    ui.toggle.textContent = text[0];

    ui.input.placeholder =
      text[1]+" — soʊlkin";

    ui.input.setAttribute(
      "aria-label",
      text[1]
    );

    ui.signs.options[0].textContent =
      text[2];

    ui.signs.setAttribute(
      "aria-label",
      text[2]
    );

    ui.field.setAttribute(
      "aria-label",
      text[3]
    );

    ui.fieldLabel.textContent = text[3];

    ui.build.textContent = text[4];

    ui.add.textContent = text[5];

    ui.prev.textContent = text[6];

    ui.next.textContent = text[7];

    ui.remove.textContent = text[10];

    ui.clear.textContent = text[11];

    refresh();

  }

  // ===== CREATE INTERFACE =====

  function mount() {

    if (ui) return;

    const panel =
      document.getElementById(
        "soulkinLanguagePanel"
      );

    const toolbar =
      panel?.querySelector(".sl-toolbar");

    if (!panel || !toolbar) return;

    const follow =
      toolbar.querySelector("button");

    // Composer toggle

    const toggle = button(() => {

      const visible = ui.box.hidden;

      ui.box.hidden = !visible;

      toggle.setAttribute(

        "aria-pressed",

        String(visible)

      );

      if (visible) {

        if (!route.length) {

          ui.field.value =
            L.getState().w;

        }

        refresh();

      } else {

        stop();

      }

    });

    toggle.id = "soulkinComposerButton";

    toggle.setAttribute(
      "aria-pressed",
      "false"
    );

    toolbar.append(toggle);

    // Composer panel

    const box =
      el("section","sl-composer");

    box.hidden = true;

    const input = el("textarea");

    input.rows = 2;

    input.maxLength = C.maxInput;

    const row = el("div","slc-row");

    // IPA character menu

    const signs = el("select");

    const initialOption =
      el("option","","IPA");

    initialOption.value = "";

    signs.append(initialOption);

    C.alphabet.forEach(s => {

      const o = el("option","",s);

      o.value = s;

      signs.append(o);

    });

    signs.onchange = () => {

      const v = signs.value;

      if (!v) return;

      input.setRangeText(

        v,

        input.selectionStart,

        input.selectionEnd,

        "end"

      );

      signs.value = "";

      input.focus();

    };

    // Workfield selection

    const field = el("select");

    const fieldLabel = el("label");

    field.id = "soulkinComposerField";

    fieldLabel.htmlFor = field.id;

    L.workfields.forEach(w => {

      const o = el("option","",w);

      o.value = w;

      field.append(o);

    });

    field.value = L.getState().w;

    const buildButton = button(build);

    const addButton = button(add);

    row.append(

      signs,

      fieldLabel,

      field,

      buildButton,

      addButton

    );

    // Sequence and output

    const steps =
      el("div","slc-steps");

    const out =
      el("div","slc-output");

    const count =
      el("span","slc-count");

    out.setAttribute(
      "aria-live",
      "polite"
    );

    const nav = el("div","slc-row");

    const prev = button(() => {

      stop();

      showStep(Math.max(0,index-1));

    });

    const next = button(() => {

      stop();

      showStep(index+1);

    });

    const playButton = button(play);

    const removeButton = button(remove);

    const clearButton = button(clear);

    nav.append(

      prev,

      playButton,

      next,

      removeButton,

      clearButton,

      count

    );

    box.append(

      input,

      row,

      steps,

      out,

      nav

    );

    panel.append(box);

    ui = {

      panel,
      follow,
      toggle,
      box,
      input,
      signs,
      field,
      fieldLabel,

      build:buildButton,

      add:addButton,

      steps,
      out,
      count,
      prev,
      next,

      play:playButton,

      remove:removeButton,

      clear:clearButton

    };

    // ===== CSS =====

    const style = el("style");

    style.textContent = `

#soulkinLanguagePanel .sl-composer{

  margin-top:8px;

  padding:8px;

  background:#fff9;

  border:1px solid #573b28;

  border-radius:4px;

  box-sizing:border-box;

  max-height:225px;

  overflow:auto;

  font-size:13px;

}

#soulkinLanguagePanel .sl-composer[hidden]{

  display:none!important;

}

#soulkinLanguagePanel .sl-composer textarea{

  width:100%;

  box-sizing:border-box;

  resize:vertical;

  font:16px Arial,sans-serif;

  padding:4px;

}

#soulkinLanguagePanel .slc-row{

  display:flex;

  flex-wrap:wrap;

  gap:4px;

  align-items:center;

  margin-top:5px;

}

#soulkinLanguagePanel .sl-composer button,
#soulkinLanguagePanel .sl-composer select{

  font:inherit;

  border:1px solid #555;

  border-radius:3px;

  background:#fff;

  color:#111;

  padding:3px 5px;

}

#soulkinLanguagePanel .sl-composer button:disabled{

  opacity:.45;

  cursor:default;

}

#soulkinLanguagePanel .slc-steps{

  position:relative;

  display:flex;

  gap:4px;

  overflow:auto;

  margin-top:5px;

  max-width:100%;

  min-height:25px;

  padding:1px;

}

#soulkinLanguagePanel .slc-steps button{

  flex:none;

  min-width:28px;

  font-size:15px;

}

#soulkinLanguagePanel .slc-steps button[aria-pressed="true"],
#soulkinComposerButton[aria-pressed="true"]{

  background:#ffe500;

}

#soulkinLanguagePanel .slc-output{

  margin-top:5px;

  min-height:20px;

  font-size:17px;

  white-space:pre-wrap;

  overflow-wrap:anywhere;

}

#soulkinLanguagePanel .slc-count{

  margin-left:auto;

  font-variant-numeric:tabular-nums;

}

`;

    document.head.append(style);

    // Language changes

    document.getElementById(

      "languageSelect"

    )?.addEventListener(

      "change",

      localized

    );

    // Stop playback when following the date.

    follow?.addEventListener(

      "click",

      () => {

        stop();

        index = -1;

        refresh();

      }

    );

    // Stop playback when manually exploring.

    panel.addEventListener(

      "click",

      event => {

        if (event.target.closest?.(

          ".sl-cell button,.sl-layers button"

        )) {

          stop();

          index = -1;

          error = null;

          refresh();

        }

      }

    );

    // Stop playback when closing Language.

    if (typeof MutationObserver !== "undefined") {

      new MutationObserver(() => {

        if (panel.hidden) {

          stop();

          refresh();

        }

      }).observe(panel,{

        attributes:true,

        attributeFilter:["hidden"]

      });

    }

    localized();

    // ===== COMPACTE MODUSWISSEL =====

    const followLabels = {
      en: "Follow date",
      nl: "Volg datum",
      jp: "日付に従う",
      tr: "Tarihi izle",
      ru: "Следовать дате"
    };

    follow.hidden = true;
    toolbar.insertBefore(toggle, follow);

    function syncMode() {

      const composing =
        follow.getAttribute("aria-pressed") === "false";

      if (ui.box.hidden === composing) {

        stop();

        index = -1;
        error = null;

        ui.box.hidden = !composing;

        if (composing && !route.length) {
          ui.field.value = L.getState().w;
        }

        refresh();

      }

      const lang =
        document.getElementById("languageSelect")?.value || "en";

      toggle.textContent = composing
        ? (followLabels[lang] || followLabels.en)
        : text[0];

      toggle.setAttribute(
        "aria-pressed",
        String(composing)
      );

    }

    toggle.onclick = () => {

      if (follow.getAttribute("aria-pressed") === "false") {

        L.followDate();

      } else {

        L.setState({...L.getState()});

      }

      syncMode();

    };

    new MutationObserver(syncMode).observe(follow, {
      attributes: true,
      attributeFilter: ["aria-pressed"]
    });

    document.getElementById("languageSelect")
      ?.addEventListener("change", syncMode);

    syncMode();


    // ===== EXTRA RUIMTE =====

    style.textContent += `
      #soulkinLanguagePanel .sl-toolbar button[hidden],
      #soulkinLanguagePanel .sl-layers {
        display: none !important;
      }

      #soulkinLanguagePanel .sl-readout {
        margin-top: 5px;
      }

      #soulkinLanguagePanel .sl-composer {
        margin-top: 4px;
      }
    `;

  }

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