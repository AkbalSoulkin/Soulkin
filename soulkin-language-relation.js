/* Soulkin Language – Relation browser
 * Load AFTER soulkin-language.js and the existing Language add-ons.
 * Relation = System XOR (Yin + Yang). No calendar or decoder changes.
 */
(() => {
  "use strict";

  function createRelation(L) {
    if (!L || typeof L.decode !== "function" || typeof L.fromRank !== "function") {
      throw new Error("SoulkinLanguage is required");
    }
    const C = ["00", "01", "10", "11"];
    const xor = (a,b) => [...a].map((v,i)=>String(Number(v)^Number(b[i]))).join("");
    const valid = s => !!s && L.workfields.includes(s.w) &&
      Number.isInteger(s.t) && s.t>=1 && s.t<=13 &&
      Number.isInteger(s.g) && s.g>=1 && s.g<=9 &&
      /^[01]{6}$/.test(s.h) && s.h.startsWith(s.w.slice(-2));
    function describe(s) {
      if(!valid(s)) return null;
      const color=s.h.slice(0,2);
      const yin=s.g===1?"0"+color:L.nights[s.g-1];
      const yang=s.t===9?"1"+color:L.tones[s.t-1];
      if(!/^[01]{3}$/.test(yin)||!/^[01]{3}$/.test(yang)) return null;
      const yinyang=yin+yang;
      return {system:s.h,yin,yang,yinyang,relation:xor(s.h,yinyang)};
    }

    const byCode=new Map(), byState=new Map(), byLayer=new Map();
    const record = (s,d,r) => Object.freeze({
      state:Object.freeze({...s}), type:d.type, sound:d.sound, text:d.syllable, relation:r,
      key:d.type+":"+d.syllable
    });
    for(const a of C) for(let b=0;b<16;b++) byCode.set(a+b.toString(2).padStart(4,"0"),[]);
    for(const a of C) {
      for(let r=0;r<1872;r++) {
        const s=L.fromRank(a,r), d=L.decode(s), info=describe(s);
        if(!info) throw new Error("Incompatible Soulkin state");
        const k=s.t+":"+s.g+":"+info.relation;
        if(byState.has(k)) throw new Error("Duplicate Relation state");
        byState.set(k,Object.freeze({...s}));
        if(d.type!=="empty" && d.type!=="invalid") {
          const e=record(s,d,info.relation);
          // The Relation prefix is not always the absolute System colour.
          byCode.get(info.relation).push(e);
        }
      }
    }
    for (const a of C) {
      byLayer.set(a,Object.freeze([...byCode].filter(([r])=>r.startsWith(a)).flatMap(([,v])=>v)));
    }
    for(const [r,a] of byCode) byCode.set(r,Object.freeze(a));

    const entries = (prefix,mask=null) => mask
      ? (mask.startsWith(prefix)?byCode.get(mask)||[]:[])
      : byLayer.get(prefix)||[];
    const stateFor=(entry,currentField)=>{
      const s=entry.state, a=s.h.slice(0,2);
      // Retain the current four-bit workfield family when possible.
      const candidate=typeof currentField==="string"&&currentField.length===4?currentField.slice(0,2)+a:a;
      return {...s,w:L.workfields.includes(candidate)?candidate:a};
    };
    function selfTest() {
      const expected={syllable:335,pitch:156,vowel:112,consonant:68,feature:30,control:2};
      const layers=C.map(a=>{
        const list=entries(a), unique=new Set(list.map(e=>e.key)), counts={};
        for(const e of list) counts[e.type]=(counts[e.type]||0)+1;
        return {prefix:a,total:list.length,unique:unique.size,counts};
      });
      const ok=byState.size===7488 && layers.every(l=>l.total===703&&l.unique===703&&
        Object.entries(expected).every(([k,n])=>l.counts[k]===n));
      return {ok,states:byState.size,layers};
    }
    return Object.freeze({describe,entries,stateFor,selfTest,fromRelation:(t,g,r)=>byState.get(t+":"+g+":"+r)||null});
  }
  if(typeof module!=="undefined"&&module.exports) module.exports=createRelation;
  if(typeof window==="undefined"||typeof document==="undefined")return;

  // ===== Optional Language view =====
  const texts={
    en:["Relation","All codes","All types","Search IPA / code","outputs","Current","Before the hexagram stage","No matching outputs","System","Yin–Yang","Relation","Vowel","Consonant","Syllable","Pitch","Feature","Control"],
    nl:["Relatie","Alle codes","Alle typen","Zoek IPA / code","uitgangen","Huidig","Vóór de hexagramfase","Geen overeenkomende uitgangen","Systeem","Yin–Yang","Relatie","Klinker","Medeklinker","Lettergreep","Toonhoogte","Klankkenmerk","Besturing"],
    jp:["関係","すべてのコード","すべての種類","IPA・コードを検索","出力","現在","六十四卦の開始前","一致する出力なし","システム","陰陽","関係","母音","子音","音節","音高","音声特徴","制御"],
    tr:["İlişki","Tüm kodlar","Tüm türler","IPA / kod ara","çıktı","Güncel","Heksagram aşamasından önce","Eşleşen çıktı yok","Sistem","Yin–Yang","İlişki","Ünlü","Ünsüz","Hece","Perde","Ses özelliği","Kontrol"],
    ru:["Связь","Все коды","Все типы","Поиск МФА / кода","выходов","Текущий","До этапа гексаграмм","Нет совпадений","Система","Инь–ян","Связь","Гласная","Согласная","Слог","Высота","Признак","Управление"]
  };
  const types=["vowel","consonant","syllable","pitch","feature","control"];
  const colors={"00":"#ffe500","01":"#ff0000","10":"#0000ff","11":"#ffffff"};
  const letters={"00":"p","01":"b","10":"d","11":"q"};
  // Existing 4 × 4 hexagram letter layout, with J (0101), not B.
  const layout=["1110","1011","0011","0111","0110","1111","0101","1101","0010","1010","0000","1001","1000","1100","0100","0001"];
  const baseLayerOrder=["11","01","10","00"];
  const el=(tag,cls="",value="")=>{
    const n=document.createElement(tag);if(cls)n.className=cls;if(value)n.textContent=value;return n;
  };
  const button=(cls,label,fn)=>{
    const b=el("button",cls,label);b.type="button";b.onclick=fn;return b;
  };
  const press=(b,v)=>b.setAttribute("aria-pressed",String(v));
  let mounted=false;
  function mount() {
    if(mounted)return true;
    const L=window.SoulkinLanguage;
    const panel=document.getElementById("soulkinLanguagePanel");
    const toolbar=panel?.querySelector(".sl-toolbar");
    const readout=panel?.querySelector(".sl-readout");
    const select=toolbar?.querySelector("select");
    if(!L||!panel||!readout||!select||typeof L.setDisplay!=="function"||typeof L.setState!=="function")return false;
    if(window.SoulkinLanguageRelation)return true;
    const R=createRelation(L);
    const check=R.selfTest();
    if(!check.ok){console.error("Soulkin Relation: incompatible decoder",check);return false;}
    window.SoulkinLanguageRelation=R;mounted=true;
    const lang=()=>document.getElementById("languageSelect")?.value||"en";
    const words=()=>texts[lang()]||texts.en;
    const section=el("section","slr-section");section.id="soulkinRelationPanel";section.hidden=true;
    const current=el("div","slr-current");
    const layerBar=el("div","slr-prefixes");
    const grid=el("div","slr-grid");
    const controls=el("div","slr-controls");
    const all=button("slr-all","",()=>{mask=null;render();});
    const category=el("select","slr-type");category.onchange=render;
    const search=el("input","slr-search");search.type="search";search.autocomplete="off";search.oninput=renderResults;
    const count=el("div","slr-count");count.setAttribute("aria-live","polite");
    // Match the existing Composer's delegated selection handling.
    const results=el("div","sl-cell slr-results");
    controls.append(all,category,search);
    section.append(current,layerBar,grid,controls,count,results);
    const grids=panel.querySelector(".sl-grids");
    if(grids)grids.after(section);else readout.before(section);
    const style=el("style");style.textContent=`
#soulkinLanguagePanel.slr-mode .sl-grids{display:none!important}
#soulkinLanguagePanel .slr-section[hidden]{display:none!important}
#soulkinLanguagePanel .slr-section{padding:9px;background:#fff9;border:1px solid #573b28;border-radius:4px;box-sizing:border-box;font:14px Arial,sans-serif}
#soulkinLanguagePanel .slr-current{line-height:1.35;font-size:12px;min-height:20px;margin-bottom:7px;overflow-wrap:anywhere}
#soulkinLanguagePanel .slr-prefixes{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:7px}
#soulkinLanguagePanel .slr-prefixes button,#soulkinLanguagePanel .slr-grid button,#soulkinLanguagePanel .slr-controls button{border:1px solid #222;border-radius:3px;padding:4px;min-width:0}
#soulkinLanguagePanel .slr-prefixes button[aria-pressed=true],#soulkinLanguagePanel .slr-grid button[aria-pressed=true]{box-shadow:inset 0 0 0 2px white,inset 0 0 0 4px #111}
#soulkinLanguagePanel .slr-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
#soulkinLanguagePanel .slr-grid button{display:flex;flex-direction:column;align-items:center;gap:2px;background:#fff9;color:#111;line-height:1.1}
#soulkinLanguagePanel .slr-grid button.slr-live{border:2px solid #126538}
#soulkinLanguagePanel .slr-swatches{display:flex;width:100%;height:13px;border:1px solid #555;box-sizing:border-box}
#soulkinLanguagePanel .slr-swatches i{flex:1}
#soulkinLanguagePanel .slr-small{font:11px monospace}
#soulkinLanguagePanel .slr-controls{display:flex;gap:5px;margin-top:8px;align-items:center;flex-wrap:wrap}
#soulkinLanguagePanel .slr-controls select,#soulkinLanguagePanel .slr-controls input{font:inherit;min-width:0;padding:4px 5px;border:1px solid #777;border-radius:3px;background:#fff;color:#111}
#soulkinLanguagePanel .slr-controls input{flex:1 1 100px;width:100px}
#soulkinLanguagePanel .slr-controls button[aria-pressed=true]{background:#e8e1cd}
#soulkinLanguagePanel .slr-count{font-size:12px;margin:6px 0}
#soulkinLanguagePanel .slr-results.sl-cell{position:relative;display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));align-content:start;max-height:210px;overflow:auto;gap:4px;border:0;padding:1px}
#soulkinLanguagePanel .slr-results.sl-cell button{display:block;min-width:0;min-height:32px;overflow-wrap:anywhere;white-space:normal;line-height:1.1;border:1px solid #777;background:#fff;color:#111;border-radius:3px;padding:4px;font-size:16px}
#soulkinLanguagePanel .slr-results.sl-cell button+button{border-left:1px solid #777}
#soulkinLanguagePanel .slr-results.sl-cell button[aria-pressed=true]{background:#ffe500;box-shadow:none;border:2px solid #222}
#soulkinLanguagePanel .slr-results.sl-cell button:disabled{opacity:.5;cursor:default}
#soulkinLanguagePanel .slr-results.sl-cell .slr-tag{font-size:9px;display:block;margin-top:2px;color:#444}
`;document.head.append(style);
    let active=false,prefix="00",mask=null,lastKey=null,currentInfo=null,currentState=null;
    const ready=()=>!!readout.querySelector(".sl-code");
    function refreshCurrent(force=false) {
      const s=ready()?L.getState?.():null;
      const info=R.describe(s);
      const k=info?s.t+":"+s.g+":"+s.h+":"+s.w:null;
      if(force||k!==lastKey) {
        lastKey=k;currentInfo=info;currentState=s;
        if(info){prefix=info.relation.slice(0,2);if(mask)mask=info.relation;}
      }
      return info;
    }
    function localize() {
      const w=words(), value=category.value||"";
      category.replaceChildren();
      for(const [v,label] of [["",w[2]],...types.map((v,i)=>[v,w[11+i]])]) {
        const o=el("option","",label);o.value=v;category.append(o);
      }
      category.value=value;
      category.setAttribute("aria-label",w[2]);
      search.placeholder=w[3];search.setAttribute("aria-label",w[3]);
      all.textContent=w[1];
      ensureOption();
    }
    function ensureOption() {
      let opt=[...select.options].find(o=>o.value==="relation");
      if(!opt) {
        opt=el("option","",words()[0]);opt.value="relation";select.append(opt);
        const locale=lang()==="jp"?"ja":lang();
        const sorted=[...select.options].sort((a,b)=>a.textContent.localeCompare(b.textContent,locale));
        for(const o of sorted)select.append(o);
      }else if(opt.textContent!==words()[0])opt.textContent=words()[0];
      if(active&&select.value!=="relation")select.value="relation";
    }
    function renderResults() {
      if(!active)return;
      const w=words(), filter=category.value, q=search.value.trim().normalize("NFC").toLowerCase();
      const items=R.entries(prefix,mask).filter(e=>{
        if(filter&&e.type!==filter)return false;
        if(!q)return true;
        return [e.text,e.sound,e.relation,e.state.h,e.type,w[11+types.indexOf(e.type)]]
          .some(v=>(v||"").normalize("NFC").toLowerCase().includes(q));
      });
      const isReady=ready();
      results.replaceChildren();
      count.textContent=items.length+" / "+R.entries(prefix,mask).length+" "+w[4];
      if(!items.length){results.append(el("span","",w[7]));return;}
      for(const e of items) {
        const b=button("slr-token",e.text,()=>{
          if(!ready())return;
          const s=R.stateFor(e,L.getState?.()?.w);
          // Let the click bubble to Composer before refreshing the list.
          if(L.setState(s)&&typeof MutationObserver==="undefined")setTimeout(()=>{refreshCurrent();render();},0);
        });
        b.append(el("span","slr-tag",w[11+types.indexOf(e.type)]));
        b.title=e.relation+" · T"+e.state.t+" · G"+e.state.g+" · "+e.state.h+" · "+e.type;
        b.setAttribute("aria-label",e.text+" · "+b.title);
        b.disabled=!isReady;
        press(b,!!(currentState&&currentState.t===e.state.t&&currentState.g===e.state.g&&currentState.h===e.state.h));
        results.append(b);
      }
    }
    function render() {
      if(!active)return;
      const w=words();
      current.textContent=currentInfo?
        w[8]+" "+currentInfo.system+" · "+w[9]+" "+currentInfo.yinyang+" · "+w[10]+" "+currentInfo.relation:w[6];
      layerBar.replaceChildren();grid.replaceChildren();
      for(const a of baseLayerOrder) {
        const b=button("",letters[a]+" · "+a,()=>{prefix=a;mask=null;render();});
        b.style.background=colors[a];b.style.color=(a==="10"||a==="01")?"#fff":"#000";
        b.title=a+"xxxx · 16 "+w[10]+" · 703 "+w[4];press(b,a===prefix);layerBar.append(b);
      }
      for(const bc of layout) {
        const r=prefix+bc, b=button("","",()=>{mask=mask===r?null:r;render();});
        const sw=el("span","slr-swatches");
        for(let i=0;i<6;i+=2){const c=el("i");c.style.background=colors[r.slice(i,i+2)];sw.append(c);}
        b.append(sw,el("span","slr-small",r),el("span","slr-small",String(R.entries(prefix,r).length)));
        b.title=r+" · "+R.entries(prefix,r).length+" "+w[4];b.setAttribute("aria-label",b.title);
        b.classList.toggle("slr-live",currentInfo?.relation===r);press(b,mask===r);grid.append(b);
      }
      press(all,!mask);renderResults();
    }
    function show(value) {
      active=!!value;section.hidden=!active;panel.classList.toggle("slr-mode",active);
      if(active){mask=null;refreshCurrent(true);ensureOption();render();}
    }
    const baseDisplay=L.setDisplay;
    L.setDisplay=function(value,...args) {
      if(value==="relation"){show(true);return true;}
      const wasActive=active;
      if(wasActive)show(false);
      const ok=baseDisplay.call(this,value,...args);
      if(!ok&&wasActive)show(true);
      return ok;
    };
    document.getElementById("languageSelect")?.addEventListener("change",()=>{localize();if(active)render();});
    if(typeof MutationObserver!=="undefined") {
      new MutationObserver(ensureOption).observe(select,{childList:true});
      new MutationObserver(()=>{
        if(active){refreshCurrent();render();}
      }).observe(readout,{childList:true,subtree:true,characterData:true});
    }
    localize();
    return true;
  }
  function boot(){
    if(mount())return;
    if(typeof MutationObserver!=="undefined"){
      const o=new MutationObserver(()=>{if(mount())o.disconnect();});
      o.observe(document.body||document.documentElement,{childList:true,subtree:true});
    }
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
