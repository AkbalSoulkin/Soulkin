/* Soulkin — Language / Taal.
 * Load AFTER cube-display.js.
 * Standalone experimental sound model.
 */
(() => {
  "use strict";

  const W = ["00","0001","0011","0010","0000","01","0111","0110","0100","0101","11","1110","1100","1101","1111","10","1000","1001","1011","1010"];

  const Wnames = ["ahau","imix","ik","akbal","kan","chicchan","cimi","manik","lamat","muluc","oc","chuen","eb","ben","ix","men","cib","caban","etznab","cauac"];

  const letters = {
    "00":"P","01":"B","10":"D","11":"Q",
    "0000":"H","0001":"M","0010":"N","0011":"T",
    "0100":"Ş","0101":"J","0110":"Y","0111":"R",
    "1000":"F","1001":"V","1010":"G","1011":"L",
    "1100":"S","1101":"Z","1110":"C","1111":"Ç"
  };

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
  const Q = ["10","11","00","01"];

  const colors = {
    "00":"#ffe500",
    "01":"#ff0000",
    "10":"#0000ff",
    "11":"#ffffff"
  };

  const vowelLetters = {
    "00":"O","01":"U","10":"E","11":"I"
  };

  const cv = {
    1:"o",2:"e",3:"u",4:"i",
    5:"a",6:"a",7:"",8:"",
    10:"o",11:"e",12:"u",13:"i"
  };

  const mod = (n,m) => ((n%m)+m)%m;

  const suffix = code => code.slice(-2);

  const hexAt = n =>
    P[mod(n,4)] +
    P[Math.floor(mod(n,64)/4)%4] +
    P[Math.floor(mod(n,64)/16)];

  const hexIndex = h =>
    P.indexOf(h.slice(0,2)) +
    4*P.indexOf(h.slice(2,4)) +
    16*P.indexOf(h.slice(4,6));

  // ===== PHONETIC MODEL =====

  const places = {
    bilabial:"1001",
    labiodental:"1000",
    dental:"1010",
    alveolar:"1100",
    postalveolar:"0100",
    retroflex:"0101",
    palatal:"0111",
    velar:"0110",
    uvular:"0011",
    pharyngeal:"0001",
    glottal:"0000",
    alveolopalatal:"1101",
    labialvelar:"1111",
    labialpalatal:"1011",
    epiglottal:"0010"
  };

  const manners = {
    approx:"000",
    latapprox:"001",
    fric:"010",
    latfric:"011",
    stop:"100",
    nasal:"101",
    tap:"110",
    trill:"111"
  };

  const rows = {
    stop: "bilabial:p,b alveolar:t,d retroflex:ʈ,ɖ palatal:c,ɟ velar:k,ɡ uvular:q,ɢ glottal:ʔ,- epiglottal:ʡ,-",

    nasal: "bilabial:-,m labiodental:-,ɱ alveolar:-,n retroflex:-,ɳ palatal:-,ɲ velar:-,ŋ uvular:-,ɴ",

    trill: "bilabial:-,ʙ alveolar:-,r uvular:-,ʀ",

    tap: "labiodental:-,ⱱ alveolar:-,ɾ retroflex:-,ɽ",

    fric: "bilabial:ɸ,β labiodental:f,v dental:θ,ð alveolar:s,z postalveolar:ʃ,ʒ retroflex:ʂ,ʐ palatal:ç,ʝ velar:x,ɣ uvular:χ,ʁ pharyngeal:ħ,ʕ glottal:h,ɦ alveolopalatal:ɕ,ʑ labialvelar:ʍ,- epiglottal:ʜ,ʢ",

    latfric: "alveolar:ɬ,ɮ",

    approx: "labiodental:-,ʋ alveolar:-,ɹ retroflex:-,ɻ palatal:-,j velar:-,ɰ labialvelar:-,w labialpalatal:-,ɥ",

    latapprox: "alveolar:-,l retroflex:-,ɭ palatal:-,ʎ velar:-,ʟ"
  };

  const consonants = new Map();

  for (const [manner, row] of Object.entries(rows)) {

    for (const entry of row.split(" ")) {

      const [place, pair] = entry.split(":");

      pair.split(",").forEach((value,i) => {

        if (value !== "-") {

          consonants.set(
            places[place] + ":" +
            manners[manner] + ":" + i,
            value
          );

        }

      });

    }

  }

  const vowelLayers = {

    "00":{
      "0":"a",
      "010":"i",
      "011":"y",
      "110":"ɯ",
      "111":"u",
      "000":"e",
      "001":"ø",
      "100":"ɤ",
      "101":"o"
    },

    "01":{
      "010":"ɛ",
      "011":"œ",
      "110":"ʌ",
      "111":"ɔ",
      "001":"ɶ",
      "100":"ɑ",
      "101":"ɒ"
    },

    "10":{
      "010":"ɪ",
      "011":"ʏ",
      "111":"ʊ",
      "000":"æ",
      "0":"ɐ"
    },

    "11":{
      "010":"ɨ",
      "011":"ʉ",
      "000":"ɘ",
      "001":"ɵ",
      "100":"ɜ",
      "101":"ɞ",
      "0":"ə"
    }

  };

  const modifiers = {
    "00":"",
    "01":"̃",
    "10":"ː",
    "11":"̃ː"
  };

  const features = [
    "link",
    "length",
    "secondaryStress",
    "primaryStress",
    "aspiration",
    "breathy",
    "ejective",
    "creaky",
    "nasalization",
    "syllabic",
    "rhotic",
    "implosive",
    "labialization",
    "palatalization",
    "pharyngealization",
    "velarization"
  ];

  const pitchLevel = {
    e:1,o:2,a:3,i:4,u:5
  };

  const valid = s =>
    s &&
    W.includes(s.w) &&
    Number.isInteger(s.t) &&
    s.t >= 1 &&
    s.t <= 13 &&
    Number.isInteger(s.g) &&
    s.g >= 1 &&
    s.g <= 9 &&
    /^[01]{6}$/.test(s.h) &&
    s.h.startsWith(suffix(s.w));

  const result = (
    type,
    sound = "",
    syllable = sound
  ) => ({
    type,
    sound,
    syllable
  });

  function decode(s) {

    if (!valid(s)) return result("invalid");

    const {t,g,h} = s;

    const tc = T[t-1];
    const gc = G[g-1];

    const b = h.slice(2,4);
    const c = h.slice(4);
    const bc = b+c;

    // ===== VOWELS =====

    if (t === 9) {

      const v = vowelLayers[c][gc];

      return v
        ? result("vowel",v+modifiers[b])
        : result("empty");

    }

    // ===== G1: PITCH AND FEATURES =====

    if (g === 1) {

      if (t === 7 || t === 8) {

        const n = parseInt(bc,2);

        return n === 0

          ? result(
              "control",
              t === 7 ? "‿" : "|"
            )

          : result(
              "feature",
              (t === 7 ? "+" : "−") +
              features[n]
            );

      }

      const start = pitchLevel[cv[t]];

      const r =
        16*Number(tc[0]) +
        parseInt(bc,2);

      if (r === 31) {

        return start === 3
          ? result("pitch","neutral")
          : result("empty");

      }

      const contour = r === 0

        ? ""

        : r <= 5

          ? String(r)

          : String(
              1+Math.floor((r-6)/5)
            ) +

            String(
              1+(r-6)%5
            );

      return result(

        "pitch",

        [start,...contour]
          .map(x => "˩˨˧˦˥"[Number(x)-1])
          .join("")

      );

    }

    // ===== CONSONANTS AND SYLLABLES =====

    if (
      t === 7 &&
      gc === "101" &&
      bc === "1110"
    ) {
      return result("consonant","N");
    }

    const consonant = consonants.get(
      bc+":"+gc+":"+tc[0]
    );

    if (!consonant) return result("empty");

    const v = cv[t];

    return v

      ? result(
          "syllable",
          consonant,
          consonant+v
        )

      : result(
          "consonant",
          consonant
        );

  }

  // ===== MATHEMATICAL TESTS =====

  function fromRank(w,rank) {

    if (
      !W.includes(w) ||
      !Number.isInteger(rank) ||
      rank < 0 ||
      rank >= 1872
    ) {
      throw new RangeError(
        "Invalid workfield or rank"
      );
    }

    return {

      w,

      t: 1+Math.floor(rank/144),

      g: 1+Math.floor(rank/16)%9,

      h:
        suffix(w) +
        P[rank%4] +
        P[Math.floor(rank/4)%4]

    };

  }

  function rank(s) {

    if (!valid(s)) return -1;

    return (
      (s.t-1)*9+s.g-1
    )*16 +

      P.indexOf(s.h.slice(2,4)) +

      4*P.indexOf(s.h.slice(4));

  }

  function selfTest() {

    const counts = {};
    const unique = new Set();

    let errors = 0;
    let total = 0;

    for (const w of W) {

      const seen = new Set();

      for (let r=0;r<1872;r++) {

        const s = fromRank(w,r);
        const d = decode(s);

        if (!valid(s) || rank(s)!==r) {
          errors++;
        }

        counts[d.type] =
          (counts[d.type]||0)+1;

        if (d.type !== "empty") {

          const key =
            d.type+":"+d.syllable;

          if (seen.has(key)) errors++;

          seen.add(key);
          unique.add(key);

        }

        total++;

      }

      if (seen.size !== 703) errors++;

    }

    for (let i=0;i<64;i++) {

      if (hexIndex(hexAt(i))!==i) {
        errors++;
      }

    }

    return {
      total,
      errors,
      unique:unique.size,
      counts
    };

  }

  const api = {

    decode,
    fromRank,
    rank,
    hexAt,
    hexIndex,
    selfTest,

    workfields:W.slice(),
    tones:T.slice(),
    nights:G.slice()

  };

  if (
    typeof module !== "undefined" &&
    module.exports
  ) {
    module.exports = api;
  }

  if (
    typeof window === "undefined" ||
    typeof document === "undefined"
  ) return;

  if (window.SoulkinLanguage) return;

  window.SoulkinLanguage = api;

  // ===== DISPLAY MODES =====

  const modes = [
    "binary",
    "fractals",
    "letters",
    "numbers",
    "phonetic",
    "syllables",
    "symbols"
  ];

  // ===== TRANSLATIONS =====

  const translations = {

    en:[
      "Language",
      "Binary",
      "Fractals",
      "Letters",
      "Numbers",
      "Phonetic",
      "Syllables",
      "Symbols",
      "Tones",
      "Night Lords",
      "Workfields",
      "Hexagrams",
      "Follow date",
      "Explore",
      "No sound assigned",
      "Before hexagram stage",
      "Sound",
      "Syllable",
      "Status"
    ],

    nl:[
      "Taal",
      "Binair",
      "Fractalen",
      "Letters",
      "Getallen",
      "Fonetisch",
      "Lettergrepen",
      "Symbolen",
      "Tonen",
      "G-lus",
      "Werkvelden",
      "Hexagrammen",
      "Volg datum",
      "Verkennen",
      "Geen klank toegewezen",
      "Vóór de hexagramfase",
      "Klank",
      "Lettergreep",
      "Status"
    ],

    jp:[
      "言語",
      "二進数",
      "フラクタル",
      "文字",
      "数字",
      "音声",
      "音節",
      "記号",
      "トーン",
      "夜の神々",
      "作業領域",
      "六十四卦",
      "日付に従う",
      "探索",
      "音未設定",
      "六十四卦の開始前",
      "音",
      "音節",
      "状態"
    ],

    tr:[
      "Dil",
      "İkili kod",
      "Fraktallar",
      "Harfler",
      "Sayılar",
      "Fonetik",
      "Heceler",
      "Semboller",
      "Tonlar",
      "Gece döngüsü",
      "Alanlar",
      "Heksagramlar",
      "Tarihi izle",
      "Keşfet",
      "Ses atanmamış",
      "Heksagramlardan önce",
      "Ses",
      "Hece",
      "Durum"
    ],

    ru:[
      "Язык",
      "Двоичный код",
      "Фракталы",
      "Буквы",
      "Числа",
      "Фонетика",
      "Слоги",
      "Символы",
      "Тоны",
      "Ночной цикл",
      "Рабочие поля",
      "Гексаграммы",
      "Следовать дате",
      "Исследовать",
      "Звук не задан",
      "До этапа гексаграмм",
      "Звук",
      "Слог",
      "Статус"
    ]

  };

  const typeNames = {

    en:{
      vowel:"Vowel",
      consonant:"Consonant",
      syllable:"Syllable",
      pitch:"Pitch",
      feature:"Feature",
      control:"Control"
    },

    nl:{
      vowel:"Klinker",
      consonant:"Medeklinker",
      syllable:"Lettergreep",
      pitch:"Toonhoogte",
      feature:"Klankkenmerk",
      control:"Besturing"
    },

    jp:{
      vowel:"母音",
      consonant:"子音",
      syllable:"音節",
      pitch:"音高",
      feature:"音声特徴",
      control:"制御"
    },

    tr:{
      vowel:"Ünlü",
      consonant:"Ünsüz",
      syllable:"Hece",
      pitch:"Perde",
      feature:"Ses özelliği",
      control:"Kontrol"
    },

    ru:{
      vowel:"Гласная",
      consonant:"Согласная",
      syllable:"Слог",
      pitch:"Высота",
      feature:"Признак",
      control:"Управление"
    }

  };

  // ===== GRID POSITIONS =====

  const toneGrid = [

    ["110","111","011"],
    ["010","1",  "101"],
    ["100","000","001"]

  ];

  const gGrid = [

    ["010","011","111"],
    ["110","0",  "001"],
    ["000","100","101"]

  ];

  const fieldGrid = [

    ["1010","1011","0011","0111","1111"],

    ["1110",null,null,null,"1101"],

    ["0110",null,null,null,"1001"],

    ["0010",null,null,null,"0001"],

    ["0000","1000","1100","0100","0101"]

  ];

  // ===== CSS =====

  const css = `

#soulkinLanguagePanel{

  --language-left:1305px;
  --language-top:160px;
  --language-width:550px;

  position:absolute;

  left:var(--language-left);
  top:var(--language-top);

  width:var(--language-width);

  z-index:950;

  box-sizing:border-box;

  font:17px Arial,sans-serif;

  text-align:left;

  color:#111;

  pointer-events:auto;

}

#soulkinLanguagePanel[hidden]{

  display:none!important;

}

#languageCubeButton{

  position:relative;

  top:-8px;

  margin-bottom:5px;

  font:inherit;

  text-align:left;

  background:transparent;

  color:inherit;

}

#languageCubeButton[aria-pressed="true"]{

  background:#fff;

  box-shadow:0 0 8px white;

}

#soulkinLanguagePanel .sl-toolbar{

  display:flex;

  gap:8px;

  align-items:center;

  margin-bottom:12px;

}

#soulkinLanguagePanel button,
#soulkinLanguagePanel select{

  font:inherit;

  color:inherit;

  cursor:pointer;

}

#soulkinLanguagePanel .sl-toolbar button,
#soulkinLanguagePanel select{

  background:#fff;

  border:1px solid #444;

  border-radius:4px;

  padding:4px 8px;

}

#soulkinLanguagePanel .sl-toolbar select{

  flex:1;

  min-width:0;

}

#soulkinLanguagePanel .sl-grids{

  display:grid;

  grid-template-columns:1fr 1fr;

  gap:12px 18px;

  align-items:start;

}

#soulkinLanguagePanel .sl-section{

  min-width:0;

}

#soulkinLanguagePanel .sl-heading{

  margin:0 0 5px;

  text-align:center;

  font-weight:bold;

  text-shadow:0 0 5px #fff;

}

#soulkinLanguagePanel .sl-grid{

  position:relative;

  width:100%;

  aspect-ratio:1;

  isolation:isolate;

  border:1px solid #000;

  box-sizing:border-box;

}

#soulkinLanguagePanel .sl-small{

  width:75%;

  margin:auto;

}

#soulkinLanguagePanel .sl-cell{

  position:absolute;

  box-sizing:border-box;

  display:flex;

  align-items:stretch;

  justify-content:center;

  border:1px solid #111;

  padding:0;

  overflow:hidden;

}

#soulkinLanguagePanel .sl-cell button{

  position:relative;

  display:flex;

  align-items:center;

  justify-content:center;

  flex:1;

  min-width:0;

  border:0;

  background:transparent;

  font-size:16px;

  line-height:1;

  white-space:nowrap;

  padding:1px;

}

#soulkinLanguagePanel .sl-cell button+button{

  border-left:1px solid #1118;

}

#soulkinLanguagePanel .sl-cell button[aria-pressed="true"]{

  box-shadow:

    inset 0 0 0 4px #fff,

    inset 0 0 0 7px #141414;

  z-index:2;

}

#soulkinLanguagePanel button:focus-visible{

  outline:3px solid #ffb000;

  outline-offset:-3px;

  z-index:4;

}

#soulkinLanguagePanel .sl-cell img{

  width:82%;

  height:82%;

  object-fit:contain;

  pointer-events:none;

}

#soulkinLanguagePanel .sl-cell svg{

  width:76%;

  height:76%;

  pointer-events:none;

}

#soulkinLanguagePanel .sl-hex .sl-cell button{

  font-size:13px;

  text-shadow:

    0 0 2px #fff,

    0 0 4px #fff;

  background:#ffffff20;

}

#soulkinLanguagePanel .sl-layers{

  display:flex;

  gap:4px;

  margin-top:5px;

}

#soulkinLanguagePanel .sl-layers button{

  flex:1;

  border:1px solid black;

  padding:3px 0;

}

#soulkinLanguagePanel .sl-layers button[aria-pressed="true"]{

  box-shadow:

    inset 0 0 0 2px white,

    inset 0 0 0 4px black;

}

#soulkinLanguagePanel .sl-readout{

  margin-top:12px;

  background:#fff9;

  border:1px solid #573b28;

  padding:8px 10px;

  border-radius:4px;

  line-height:1.35;

}

#soulkinLanguagePanel .sl-code{

  font-family:monospace;

  font-size:15px;

  overflow-wrap:anywhere;

}

#soulkinLanguagePanel .sl-output{

  display:flex;

  gap:12px;

  align-items:center;

  justify-content:space-between;

}

#soulkinLanguagePanel .sl-output strong{

  font-size:26px;

  overflow-wrap:anywhere;

}

#soulkinLanguagePanel .sl-meta{

  font-size:14px;

}

`;

  // ===== STATE =====

  let state = {
    w:"00",
    t:9,
    g:1,
    h:"000000"
  };

  let live = null;

  let following = true;
  let mode = "binary";
  let open = false;

  let panel;
  let toggle;
  let select;
  let follow;
  let grids;
  let layerBar;
  let readout;
  let headings;

  let languageKey = "en";
  let lex = translations.en;
  let wired = false;

  const el = (tag,cls="",txt="") => {

    const n = document.createElement(tag);

    if (cls) n.className = cls;

    if (txt) n.textContent = txt;

    return n;

  };

  const isLight = code =>
    code.length === 1 ||
    suffix(code) !== "10";

  const color = code =>
    code.length === 1
      ? "#00aa44"
      : colors[suffix(code)];

  const pressed = (button,on) =>
    button.setAttribute(
      "aria-pressed",
      String(on)
    );

  const soundText = s => {

    const d = decode(s);

    return (
      mode === "syllables"
        ? d.syllable
        : d.sound
    ) || "·";

  };

  const withLayer = (s,a) => ({

    ...s,

    w:
      s.w.length === 2
        ? a
        : s.w.slice(0,2)+a,

    h:a+s.h.slice(2)

  });

  function setState(next) {

    if (!valid(next)) return false;

    state = {...next};

    following = false;

    render();

    return true;

  }

  api.setState = setState;

  api.getState = () => ({...state});

  api.setDisplay = next => {

    if (!modes.includes(next)) return false;

    mode = next;

    if (select) select.value = mode;

    render();

    return true;

  };

  api.update = input => {

    if (
      !input ||
      !W.includes(input.w) ||
      !Number.isInteger(input.t) ||
      !Number.isInteger(input.g) ||
      input.t < 1 ||
      input.t > 13 ||
      input.g < 1 ||
      input.g > 9
    ) {

      live = null;

      render();

      return false;

    }

    live = {
      w:input.w,
      t:input.t,
      g:input.g,
      h:input.h??null
    };

    if (following && valid(live)) {

      state = {...live};

    } else if (
      following &&
      live.h === null
    ) {

      state = {
        ...live,
        h:suffix(live.w)+"0000"
      };

    }

    render();

    return valid(live);

  };

  api.followDate = () => {

    following = true;

    if (valid(live)) {

      state = {...live};

    } else if (live?.h === null) {

      state = {
        ...live,
        h:suffix(live.w)+"0000"
      };

    }

    render();

  };

  // ===== CALENDAR CONNECTION =====

  function readCalendar(sealArg,elapsedArg) {

    const s = Number.isInteger(sealArg)

      ? sealArg

      : (
        typeof seal === "number"
          ? seal
          : NaN
      );

    const t = typeof tone === "number"
      ? tone
      : NaN;

    const g = typeof night === "number"
      ? night
      : NaN;

    let elapsed = elapsedArg;

    if (
      !Number.isFinite(elapsed) &&
      typeof dayOffset === "number" &&
      typeof daysFromCivil === "function"
    ) {

      elapsed = dayOffset-Number(

        daysFromCivil(-17264374702,11,14) -

        daysFromCivil(1982,8,22)

      );

    }

    const w = Number.isInteger(s)
      ? W[mod(s+1,20)]
      : undefined;

    const h =
      Number.isFinite(elapsed) &&
      elapsed >= 37

        ? hexAt(elapsed-37)

        : null;

	window.SoulkinLanguageHistory?.setDay(elapsed);

    api.update({w,t,g,h});

  }

  // ===== LOCALIZATION =====

  function localized() {

    const raw =
      document.getElementById(
        "languageSelect"
      )?.value || "en";

    languageKey =
      translations[raw] ? raw : "en";

    lex = translations[languageKey];

    toggle.textContent = lex[0];

    const options = modes.map(

      (value,i) => ({
        value,
        label:lex[i+1]
      })

    ).sort(

      (a,b) => a.label.localeCompare(

        b.label,

        languageKey === "jp"
          ? "ja"
          : languageKey

      )

    );

    select.replaceChildren();

    for (const {value,label} of options) {

      const o = el("option","",label);

      o.value = value;

      select.append(o);

    }

    select.value = mode;

    select.setAttribute(
      "aria-label",
      lex[0]
    );

    headings.forEach(
      (head,i) => head.textContent = lex[8+i]
    );

  }

  // ===== BINARY GLYPHS =====

  function binaryGlyph(code) {

    const ns = "http://www.w3.org/2000/svg";

    const svg =
      document.createElementNS(ns,"svg");

    svg.setAttribute(
      "viewBox",
      "0 0 60 "+(code.length*10+4)
    );

    [...code].forEach((bit,i) => {

      const boxes = bit === "1"

        ? [[3,54]]

        : [[3,24],[33,24]];

      for (const [x,w] of boxes) {

        const r =
          document.createElementNS(ns,"rect");

        for (

          const [k,v] of Object.entries({

            x,
            y:2+i*10,
            width:w,
            height:7,
            fill:"currentColor"

          })

        ) {

          r.setAttribute(k,v);

        }

        svg.append(r);

      }

    });

    return svg;

  }

  // ===== IMAGE PATHS =====

  function imageFor(kind,code,n) {

    if (mode === "symbols") {

      if (kind === "w") {

        return "animals/q" +
          Wnames[W.indexOf(code)] +
          ".svg";

      }

      if (kind === "h") {

        return "hexagrams/h" +
          (hexIndex(code)+1) +
          ".svg";

      }

      return "tones/tone"+n+".svg";

    }

    if (kind === "w") {

      const base = {
        "00":"13Ahau.svg",
        "01":"13Chicchan.svg",
        "10":"13Men.svg",
        "11":"13Oc.svg"
      };

      const ix =
        mod(W.indexOf(code)-1,20);

      return "animals/" + (

        base[code] ||

        (
          typeof animalFiles !== "undefined"
            ? animalFiles[ix]
            : null
        ) ||

        Wnames[W.indexOf(code)]+".svg"

      );

    }

    if (kind === "h") {

      return "hexagrams/h" +
        (hexIndex(code)+1) +
        ".svg";

    }

    return code === "0"

      ? "other/yin.svg"

      : code === "1"

        ? "other/yang.svg"

        : "trigrams/"+code+".svg";

  }

  // ===== CELL VALUES =====

  function displayValue(
    kind,
    code,
    n,
    candidate
  ) {

    if (
      mode === "phonetic" ||
      mode === "syllables"
    ) {

      if (kind === "w") {
        return letters[code];
      }

      return soundText(candidate);

    }

    if (mode === "numbers") {

      return String(

        kind === "w"

          ? mod(W.indexOf(code)-1,20)+1

          : kind === "h"

            ? hexIndex(code)+1

            : n

      );

    }

    if (mode === "letters") {

      if (kind === "w") {
        return letters[code];
      }

      if (kind === "h") {
        return letters[code.slice(2)];
      }

      if (code.length === 1) {
        return "A";
      }

      const v = {

        ...vowelLetters,

        ...window.SoulkinCubeVowels

      };

      return v[suffix(code)] +

        (
          code[0] !== code[2]
            ? "′"
            : ""
        );

    }

    return code;

  }

  function putValue(
    button,
    kind,
    code,
    n,
    candidate
  ) {

    if (
      mode === "fractals" ||
      mode === "symbols"
    ) {

      const img = el("img");

      img.alt = code;

      img.addEventListener(

        "error",

        () => {
          img.replaceWith(binaryGlyph(code));
        },

        {once:true}

      );

      img.src = imageFor(kind,code,n);

      button.append(img);

    } else {

      const value = displayValue(
        kind,
        code,
        n,
        candidate
      );

      button.textContent = value;

      if (value.length > 6) {
        button.style.fontSize = "10px";
      }

    }

  }

function hexBackground(code) {

  const a = code.slice(0, 2);
  const b = code.slice(2, 4);
  const c = code.slice(4, 6);

  const three = (top, mid, bottom) =>
    `linear-gradient(180deg,
      ${top} 0% 33.333%,
      ${mid} 33.333% 66.667%,
      ${bottom} 66.667% 100%
    )`;

  // Normale binaire kleurverdeling.
  if (mode !== "symbols") {
    return three(colors[c], colors[b], colors[a]);
  }

  // De kleuren van het oorspronkelijke mechanisme.
  const mainColors = {
    "01": "rgba(255,0,0,0.7)",
    "11": "rgba(255,255,255,0.7)",
    "10": "rgba(0,0,255,0.7)",
    "00": "rgba(255,255,0,0.7)"
  };

  const relative =
    typeof dayOffset === "number" &&
    typeof daysFromCivil === "function"
      ? dayOffset - Number(
          daysFromCivil(-17264374702, 12, 21) -
          daysFromCivil(1982, 8, 22)
        )
      : Infinity;

  // De eerste 64 dagen behouden drie kleurvelden.
  if (relative >= 0 && relative < 64) {
    return three(
      mainColors[c],
      mainColors[b],
      mainColors[a]
    );
  }

  // Daarna dezelfde 16-dagencyclus als het mechanisme.
  const lowerOrder = [
    2, 2, 3, 3,
    1, 1, 0, 0,
    1, 1, 0, 0,
    2, 2, 3, 3
  ];

  const lower =
    mainColors[P[lowerOrder[hexIndex(code) % 16]]];

  return `linear-gradient(180deg,
    ${mainColors[c]} 0% 50%,
    ${lower} 50% 100%
  )`;
}

  // ===== CREATE CELLS =====

  function cell(grid,{

    kind,
    code,
    x,
    y,
    size,
    ordinals,
    make

  }) {

    const box = el("div","sl-cell");

    Object.assign(box.style, {
  left: x + "%",
  top: y + "%",
  width: size + "%",
  height: size + "%",
  background: kind === "h"
    ? hexBackground(code)
    : color(code),
  color: kind === "h" || isLight(code)
    ? "#111"
    : "#fff"
});

    for (const n of ordinals) {

      const candidate = make(n);

      const button = el("button");

      button.type = "button";

      const selected =

        kind === "w"

          ? state.w === code

          : kind === "t"

            ? state.t === n

            : kind === "g"

              ? state.g === n

              : state.h === code;

      pressed(button,selected);

      button.title =

        kind === "t"

          ? "T"+n+" · "+code

          : kind === "g"

            ? "G"+n+" · "+code

            : kind === "w"

              ? Wnames[W.indexOf(code)] +
                " · "+code

              : code;

      if (
        mode === "phonetic" ||
        mode === "syllables"
      ) {

        button.title +=
          " · "+soundText(candidate);

      }

      button.setAttribute(
        "aria-label",
        button.title
      );

      putValue(
        button,
        kind,
        code,
        n,
        candidate
      );

if (kind === "h" && mode === "symbols") {
  button.style.background = "transparent";
}

      button.onclick = () =>
        setState(candidate);

      box.append(button);

    }

    grid.append(box);

  }

  // ===== TONE AND G CUBES =====

  function drawTri(
    grid,
    kind,
    matrix,
    route
  ) {

    matrix.forEach((row,r) => {

      row.forEach((code,c) => {

        const ordinals = route.flatMap(

          (v,i) =>
            v === code ? [i+1] : []

        );

        cell(grid,{

          kind,
          code,

          x:c*100/3,

          y:r*100/3,

          size:100/3,

          ordinals,

          make:n => ({
            ...state,
            [kind]:n
          })

        });

      });

    });

  }

  // ===== WORKFIELD CUBE =====

  function drawFields(grid) {

    fieldGrid.forEach((row,r) => {

      row.forEach((code,c) => {

        if (code) {

          cell(grid,{

            kind:"w",

            code,

            x:c*20,

            y:r*20,

            size:20,

            ordinals:[0],

            make:() => ({

              ...state,

              w:code,

              h:
                suffix(code) +
                state.h.slice(2)

            })

          });

        }

      });

    });

    ["11","01","10","00"].forEach((code,i) => {

      cell(grid,{

        kind:"w",

        code,

        x:20+(i%2)*30,

        y:20+Math.floor(i/2)*30,

        size:30,

        ordinals:[0],

        make:() => ({

          ...state,

          w:code,

          h:code+state.h.slice(2)

        })

      });

    });

  }

  // ===== HEXAGRAM CUBE =====

  function drawHex(grid) {

    const a = state.h.slice(0,2);

    const layout = ["11", "01", "10", "00"];

const hexGrid = [
  ["1110", "1011", "0011", "0111"],
  ["0110", "1111", "0101", "1101"],
  ["0010", "1010", "0000", "1001"],
  ["1000", "1100", "0100", "0001"]
];

hexGrid.forEach((row, r) => {

  row.forEach((bc, c) => {

    const code = a + bc;

    cell(grid, {
      kind: "h",
      code,
      x: c * 25,
      y: r * 25,
      size: 25,
      ordinals: [0],
      make: () => ({ ...state, h: code })
    });

  });

});

    layerBar.replaceChildren();

    Q.forEach(a => {

      const b = el("button","",a);

      b.type = "button";

      b.style.background = colors[a];

      b.style.color =
        a === "10" ? "white" : "black";

      pressed(
        b,
        state.h.startsWith(a)
      );

      b.onclick = () =>
        setState(withLayer(state,a));

      layerBar.append(b);

    });

  }

  // ===== RENDER =====

  function render() {

    if (!panel || !open) return;

    const ready = following

      ? valid(live)

      : valid(state);

    grids.forEach(g => {

      g.replaceChildren();

      g.style.opacity = ready ? "1" : ".45";

    });

    drawTri(
      grids[0],
      "t",
      toneGrid,
      T
    );

    drawTri(
      grids[1],
      "g",
      gGrid,
      G
    );

    drawFields(grids[2]);

    drawHex(grids[3]);

window.SoulkinLanguageHistory?.render({
  grids,
  layerBar,
  state,
  following
});

    follow.textContent = following

      ? lex[12]+" ✓"

      : lex[12];

    pressed(follow,following);

    readout.replaceChildren();

    if (!ready) {

      const msg = live?.h

        ? lex[18] +
          ": W/H color mismatch (" +
          live.w+" / "+live.h+")"

        : lex[15];

      readout.append(
        el("div","",msg)
      );

      return;

    }

    const d = decode(state);

    readout.append(

      el(

        "div",

        "sl-code",

        "W "+state.w +

        " · T"+state.t+" "+T[state.t-1] +

        " · G"+state.g+" "+G[state.g-1] +

        " · H "+state.h

      )

    );

    const out = el("div","sl-output");

    out.append(

      el(

        "span",

        "",

        d.type === "empty"

          ? lex[14]

          : (
              typeNames[languageKey]?.[d.type]
              || d.type
            )

      ),

      el(

        "strong",

        "",

        mode === "phonetic"

          ? d.sound||"—"

          : d.syllable||"—"

      )

    );

    readout.append(out);

    if (d.type === "syllable") {

      readout.append(

        el(

          "div",

          "sl-meta",

          lex[16] + ": /"+d.sound+"/" +

          " · " +

          lex[17] +": /"+d.syllable+"/"

        )

      );

    }

    if (!following) {

      readout.append(
        el("div","sl-meta",lex[13])
      );

    }

  }

  // ===== VISIBILITY =====

  function setVisible(visible) {

    if (!panel) return false;

    if (visible) {

      document.querySelector(

        "#longCountLevels .longCountLevel.active:not(#languageCubeButton)"

      )?.click();

    }

    open = !!visible;

    panel.hidden = !open;

    pressed(toggle,open);

    if (open) {

      localized();

      render();

    }

    return open;

  }

  api.setVisible = setVisible;

window.setSoulkinCubeVisible = setVisible;

window.toggleSoulkinCube = () => {
  return setVisible(!open);
};

  // ===== INITIALIZATION =====

  function mount() {

    const app =
      document.getElementById("app");

    const levels =
      document.getElementById("longCountLevels");

    if (!app || !levels || wired) return;

    wired = true;

    const style = el("style");

    style.textContent = css;

    document.head.append(style);

    // Language button

    toggle = el("button","longCountLevel");

    toggle.type = "button";

    toggle.id = "languageCubeButton";

    pressed(toggle,false);

    const oldCube =
      document.getElementById("cube1Button");

    if (
      oldCube &&
      oldCube.parentElement === levels
    ) {

      levels.insertBefore(

        toggle,

        oldCube.nextSibling

      );

    } else {

      levels.prepend(toggle);

    }

    toggle.onclick = () =>
      setVisible(!open);

    // Separate panel

    panel = el("section");

    panel.id = "soulkinLanguagePanel";

    panel.hidden = true;

    // Menu

    const tools = el("div","sl-toolbar");

    select = el("select");

    follow = el("button");

    follow.type = "button";

    select.onchange = () =>
      api.setDisplay(select.value);

    follow.onclick = api.followDate;

    tools.append(select,follow);

    // Four cubes

    const matrix = el("div","sl-grids");

    grids = [];

    headings = [];

    [0,1,2,3].forEach(i => {

      const section =
        el("section","sl-section");

      const head =
        el("div","sl-heading");

      const grid = el(

        "div",

        "sl-grid" +

        (
          i < 2

            ? " sl-small"

            : i === 3

              ? " sl-hex"

              : ""
        )

      );

      grids.push(grid);

      headings.push(head);

      section.append(head,grid);

      if (i === 3) {

        layerBar =
          el("div","sl-layers");

        section.append(layerBar);

      }

      matrix.append(section);

    });

    readout = el("div","sl-readout");

    panel.append(
      tools,
      matrix,
      readout
    );

    app.append(panel);

    localized();

    // Language change

    document.getElementById(
      "languageSelect"
    )?.addEventListener(

      "change",

      () => {

        localized();

        render();

      }

    );

    // Close Language when opening an existing layer

    document.addEventListener(

      "click",

      event => {

        const node = event.target.closest?.(

          "#cube1Button,#longCountLevels .longCountLevel"

        );

        if (
          node &&
          node !== toggle &&
          open
        ) {

          setVisible(false);

        }

      },

      true

    );

    window.updateSoulkinCube = function(
  currentSeal,
  elapsedDays
) {

  readCalendar(
    currentSeal,
    elapsedDays
  );

};

    readCalendar();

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