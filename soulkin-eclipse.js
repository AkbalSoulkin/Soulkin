/*
 * Soulkin — Eclipse / Eclipsen
 * Load after script.js, soulkin-language.js and soulkin-cycles.js.
 * In render(): window.updateSoulkinEclipse?.(dayOffset);
 *
 * Eclipse Predictions by Fred Espenak and Jean Meeus (NASA's GSFC).
 * Five Millennium Catalogs of Solar and Lunar Eclipses, 1901–2200:
 * https://eclipse.gsfc.nasa.gov/solar.html
 * https://eclipse.gsfc.nasa.gov/lunar.html
 * Catalog dates at greatest eclipse (dynamical time), not local visibility.
 */
(() => {
  "use strict";
  if (window.SoulkinEclipse) return;

  // Base-36 day gaps from 22/8/1982; each record is 2 digits + type.
  const packed = {"solar":[-29681,"00T4xA44P0tP4xP45A4wT4yA4wT4yA4xT4xP44P0uP43T4xA4xT4xA4yH4wH4yP44T4xP4xT4xA4yH4wT4yP43P0uP44A4xT4xA4xA4xT4yA43P0uP43P0uP44A4wT4yA4xT4xA4yP4wP45A4wT4yA4xT4xA4xT4xP44P0uP43T4xA4yT4wA4yA4xT4yP43T0tP44P4yT4wA4yH4wT4zP43P0tP44A4xT4xA4yA4xT4xA44P0tP43P0uP44A4xT4xA4xT4xA4yT4wP45A4wT4yA4xT4xA4yT4wP45P0tP43T4yA4xT4xA4yA4wT4yP43P0uP43P4yT4wA4zA4wT4yP4wP44A4yT4wA4yA4xT4xA4yP43P0tP45A4wT4yA4xT4xA4xT4xP45A4wT4yA4wT4yA4xT4xP4xP44T4xA4yT4wA4yA4wT4yP44P0tP44P4xT4xA4yA4wT4yP4xT43P4yT4xA4xA4xT4xA4yP43P0tP45A4wT4yA4xT4xA4yT4wP45P4wP4yA4xT4xA4xT4xP4yP43T4xA4yT4wA4yA4xT4yP43P0tP44P4yT4wA4yA4wT4yP4xT44P4xH4xH4yA4xT4xA4xP4xP44A4xT4xA4xT4xA4yT4xP44P4wP4yA4xT4xA4yT4wP4yP44T4xP4xT4xA4yA4wT4yP43P0uP43P4yT4wA4yA4xT4yA4wT44P4yP4wH4yA4xT4xA4yP4wP45A4wT4yA4xT4xA4xT4xP44P0uP43P4xA4xT4yA4xH4xA4xP44T4xP4yT4wA4yA4wT4yP44P0tP44P4xT4xA4yA4wT4yA4xT43P4yP4xH4xA4xT4xA4yP4wP45A4wT4yA4xT4xA4yT4wP45P0tP43P4yA4xT4xA4xH4xA4yP43T4xP4yT4wA4yA4xT4yP43P0tP44P4yT4wA4yA4xT4xA4xT44P4xP4xT4yA4xT4xA4xT4xA44A4xT4xA4xT4xA4yT4xP44P0tP43P4yA4xT4xA4yH4wH4yP44P4wP4yT4wA4zA4wT4yP43P0uP43P4yT4wA4yA4xT4xA4yT43P0uP44P4wT4yA4xT4xA4yT4wA45P4wP4yA4xT4xA4xT4xP44P0uP43P4xA4yT4wA4yH4xT4xP44P0tP44P4yT4wA4yA4wT4yP4xT44P4xT4xA4yA4wT4yA4xT43P0uP44P4xT4xA4xT4xA4yT4wA45P4wP4yA4xT4xA4yT4wP45P0tP43P4yA4xT4xA4xA4xT4yP43P0uP43P4yT4wA4yA4xT4yP4wT44P4yT4wA4yA4xT4xA4xT44P0tP44P4xT4yA4xT4xA4xT4xA44P4xP0tP44A4xT4xA4yT4xA4xP44P4xA4xT4xA4yA4wT4yA44P0tP43P4yT4wA4zA4wT4yP4xT43P4yP4wA4yA4xT4xA4yT43P0tP45P4wT4yA4xT4xA4yT4wA45P4wP0tP45A4xT4xA4xT4xA4yP43P4xA4yT4wA4yA4xT4xA44P0tP44P4yT4wA4yA4wT4yA4xT44P4xP4xA4xA4xT4yA4xT4xP44P4xT4xA4xT4xA4yT4wA45P0tP43P0uP44A4xT4xA4yT4wA4yP43P4xP4yT4wA4zA4wT4yA43P0tP44P4yT4wA4yA4xT4yA4wT44P4xP0uP43A4yA4xT4xA4xT4xP44P4xT4yA4xT4xA4xT4xA44P0uP43P0tP44A4xT4xA4yT4xA4xA44P4xP4xT4xA4yA4wT4yA44P0tP43P4yT4wA4zA4wT4yA4xT43P4yP0tP44H4xA4xT4xA4yT4wA45P4wT4yA4xT4xA4yT4wA45P0tP43P0tP45A4xT4xA4xH4xA4yA43P0tP44P4yT4wA4yA4wT4yA44P0tP44P4yT4wA4yA4wT4yA4xT44P0tP44P0uP43H4xA4xT4xA4yT4wA45P4wT4yA4xT4xA4yT4wA45P0tP43P0uP44A4xT4xA4yH4wA4yA43P0uP43P4yT4wA4zA4wT4yA43P0tT44P4yT4wA4yA4xT4xA4xT44P0tP44P0uP43T4yA"],"lunar":[-29696,"00N4xP4xT4yT4xP4xP44N0tN4xN44P4xP4yT4wT4yP4xP4xN44N0tN43N4zT4wT4yT4xT4xN4xN43P4yP4xT4xT4yP4wP45N0tN43N0tN45P4xP4xT4xT4xT4yP4wN45N4wP4yT4xT4xT4xP44N0tN4yN44P4wP4yT4wT4yP4xP4xN44N0uN43N4yT4wT4yT4xT4xN4yN43P4xP4xT4xT4yP4wP45N0uN42N0uN44P4xP4xT4yT4wT4yP4xN44N4xP4xT4xT4xT4yP43N0uN4xN44P4wP4zT4wT4yP4wP4yN44N0tN43N4yP4xT4xT4xT4xP4yN43P4yN4xT4xT4xT4xT4yN43N0tN45P4wP4xT4yT4xT4yP4wN44N4xP4xP4yT4wT4yT44N0tP4xN44P4xN4yT4wT4yP4xP4xN44N0tN43N4yP4xT4yT4xT4xP4xN43N4yN4xT4xT4yT4wT4yN43N0tN45P4xP4xT4xT4xT4yP4wN44N0uN44P4wP4yT4xT4xT4xP4xN45P4wN4yT4wT4yP4xT4xN44N0uN43N4yP4wT4yT4xT4xP4yN43N0tN44N4xT4xT4yT4wT4zN4wN44N4xP4xT4yT4wT4yP4xN44N0tN44P4xP4xT4xT4yT4xP4xN44P4wN4zT4wT4yP4wT4yN44N0tN43N4yP4xT4xT4xT4xP4yN43N0tN45N4xT4xT4xT4xT4yN4wP44N4xP4xT4yT4xT4xP4xN44N0uN43P4xP4yT4wT4yT4xP4xN44P0uN42N4zT4wT4yT4xT4xN4xN44N4xP4xT4xT4yT4wP4yN43N0uN44N4xT4xP4yT4wT4yN4wP45N4xP4xT4xT4xT4yP4wN44N0uN44P4wP4yT4xT4xT4xP4xN45N0tN43N4yT4wT4yT4xT4xN4yP43N4yP4wT4yT4xT4xP4yN43N0tN44N4xP4xP4yT4wT4zP4wP44N4xN4xT4yT4wT4yT4xN4xN44P4xP4yT4wT4yT4xP4xN44N0tN43N4yT4xT4yT4wT4yN4xP43N4yN4xT4xT4xT4xP4yN43N0tN45N4xP4xP4xT4xT4yP4wP44N4xN0uN43T4yT4xT4xT4xP4xN44P4xP4yT4wT4yT4xP4xN44N0uN43N4yP4wT4yT4xT4xN4xP44N4xN4xT4xT4yT4wT4yN43N0uN44N4xP4xP4yT4wT4yP4wP45N4xN0tN44P4xT4xT4yT4xP4xN44P4wN4yT4xT4xT4xP4xN45N0tN43N4yP4wP4yT4xT4xP4yP43N4xN4xT4xT4yT4xT4yN43N0tN44N4xP4xP4yT4wT4yP4xP44N0uN43N0tN44P4yT4wT4yT4xP4xN44N4wN4zT4wT4yT4xT4xN44N0tN43N4yP4xP4xT4xT4xP4yP43N0uN44N4xT4xP4yT4wT4yN4wP45N4xP4xP4xT4xT4yP4wP44N0uN43N0uN43P4yP4xT4xT4xP4xP44N4xN4yT4wT4yT4xT4xN44N0uN43N4yP4wP4yT4xT4xP4xP44N0tN44N4xT4xP4yT4wT4yN4xP44N4xP4xP4yT4wT4yP4wP45N0tN44N0tN44P4xP4xT4yT4xP4xP44N0tN43N4yT4wT4yT4xT4xN45N0tN43N4yP4wP4yT4xT4xP4yP43N0tN44N4yT4wP4yT4wT4zP4wP44N4xP0tN44P4yT4wT4yP4xP44N0tN44N0tN44P4yP4wT4yT4xP4xP44N0uN42N0uN45T4wT4yT4wT4yP4xP43N4yP4xP4xT4xT4xP4yP43N0uN44N4xP4xP4yT4wT4yP4wP45N4wN0uN44P4xT4xT4yT4wP4yN43N0uN43P4yP4xT4xT4xP4xP45N0tN43N0tN45P4wP4yT4xT4xP4xP44N4xP4xP4yT4xT4xP4xP44N0tN44N4xP4xP4yT4wT4yP4wP45N4xN0tN44P4xT4xT4yT4xP4xN44N0tN43P4yP4xT4yT4wP4xP45N0tN43N0uN44P4wP4yT4xT4xP4yP43N4yN4xP4xT4xT4xP4yP43N0tN44N4xP4xP4yT4wT4zP4wP"]};
  function unpack(key) {
    let d = packed[key][0], out = [];
    const s = packed[key][1];
    for (let i = 0; i < s.length; i += 3) {
      d += parseInt(s.slice(i,i+2),36);
      out.push({day:d, kind:key, type:s[i+2]});
    }
    return out;
  }
  const events = [...unpack("solar"),...unpack("lunar")].sort((a,b)=>a.day-b.day);
  const MS = 86400000;
  const base = Date.UTC(1982,7,22)/MS;
  const minDay = Date.UTC(1901,0,1)/MS-base;
  const maxDay = Date.UTC(2200,11,31)/MS-base;
  const reference = Date.UTC(2050,6,1)/MS-base;
  // Three empirical band centers: 36.44, 123.10 and 209.77 (1-based Kin)
  // near 2050; mean nodal-season drift, no extrapolated eclipse events.
  const season = 173.31004;
  const drift = (season - 520/3)/season;
  const colors = ["#ff2020","#ffffff","#2527d8","#ffe500"];
  const castleColors = [...colors,"#13b649"];
  const bits = ["01","11","10","00"];
  const words = {
    en:["Eclipse","Both","Solar","Lunar","Selected date","Castle","System hexagram","Approx. eclipse seasons","Catalog: 1901–2200","Outside catalog range","Previous","Next","No eclipse on this date","Solar eclipse","Lunar eclipse","Day(s)","Before the mechanism","Catalog dates, not local visibility","Total","Partial","Annular","Hybrid","Penumbral","Nearest season center"],
    nl:["Eclipsen","Beide","Zon","Maan","Gekozen datum","Kasteel","Systeemhexagram","Geschatte eclipsgebieden","Catalogus: 1901–2200","Buiten catalogusbereik","Vorige","Volgende","Geen eclips op deze datum","Zonsverduistering","Maansverduistering","Dag(en)","Vóór het mechanisme","Catalogusdatums, geen lokale zichtbaarheid","Totaal","Gedeeltelijk","Ringvormig","Hybride","Bijschaduw","Dichtstbijzijnde seizoen"],
    tr:["Tutulma","İkisi","Güneş","Ay","Seçilen tarih","Kale","Sistem heksagramı","Yaklaşık tutulma dönemleri","Katalog: 1901–2200","Katalog dışında","Önceki","Sonraki","Bu tarihte tutulma yok","Güneş tutulması","Ay tutulması","Gün","Mekanizmadan önce","Katalog tarihleri, yerel görünürlük değil","Tam","Parçalı","Halkalı","Hibrit","Yarı gölgeli","En yakın dönem merkezi"],
    jp:["食","両方","日食","月食","選択した日付","城","システムの六十四卦","概略の食の季節","カタログ: 1901–2200","カタログ範囲外","前回","次回","この日に食はありません","日食","月食","日","機構の開始前","カタログの日付（現地での可視性ではありません）","皆既","部分","金環","金環皆既","半影","最も近い食の季節の中心"],
    ru:["Затмения","Оба","Солнце","Луна","Выбранная дата","Замок","Гексаграмма системы","Приблизительные сезоны затмений","Каталог: 1901–2200","Вне каталога","Предыдущее","Следующее","В эту дату затмения нет","Солнечное затмение","Лунное затмение","Дн.","До начала механизма","Даты каталога, не местная видимость","Полное","Частное","Кольцеобразное","Гибридное","Полутеневое","Ближайший центр сезона"]
  };
  words.ja=words.jp;
  const byId = id=>document.getElementById(id);
  const lex = ()=>words[byId("languageSelect")?.value] || words.en;
  const mod=(a,n)=>((a%n)+n)%n;
  const el=(tag,cls,text)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const svgEl=(tag,attrs={},text)=>{
    const node=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const btn=(cls,text,fn)=>{
    const b=el("button",cls,text);b.type="button";b.onclick=fn;return b;
  };
  const anchor=()=>typeof LOWER_HEXAGRAM_START_DAY==="number" ?
    LOWER_HEXAGRAM_START_DAY : -6305684100820;
  let current=null, filter="both", open=false, panel, toggle, toolbar, chart, info, matrix, note, footer;
  function getState(offset) {
    if(!Number.isSafeInteger(offset))return null;
    const d=offset-anchor(), i=mod(d,64);
    // 10/11 through 14/11: the actual tone/seal landings of the original mechanism.
    // 23/2 is d=0, so 10/11 is d=-105 and 14/11 is d=-101.
    const stage=d+105;
    const formation=d<0;
    const earlyKins=[259,104,209,54,159]; // 1-based: 260,105,210,55,160
    const revealOrder=[0,2,4,1,3];      // red, blue, green, white, yellow
    const kin=stage>=0&&stage<5?earlyKins[stage]:mod(d,260);
    const castle=stage===0?0:Math.floor(kin/52);
    const revealed=formation?revealOrder.slice(0,Math.max(0,Math.min(5,stage+1))):[0,1,2,3,4];
    const marker=stage===0?0:kin+.5;
    const code=bits[i%4]+bits[Math.floor(i/4)%4]+bits[Math.floor(i/16)];
    const range=offset>=minDay&&offset<=maxDay;
    const cycleStart=offset-kin;
    const center=mod(35.437628+(offset-reference)*drift,260/3);
    return {offset,d,kin,castle,upper:formation?null:Math.floor(i/16),
      code:formation?null:code,range,cycleStart,stage,formation,revealed,marker,
      centers:range?[0,1,2].map(j=>center+j*260/3):[]};
  }
  function fmt(offset) {
    if(typeof civilFromDays==="function"&&typeof daysFromCivil==="function"){
      const d=civilFromDays(daysFromCivil(1982,8,22)+BigInt(offset));
      return d.day+"/"+d.month+"/"+d.year;
    }
    const d=new Date((base+offset)*MS);
    if(!Number.isFinite(d.getTime()))return String(offset);
    return d.getUTCDate()+"/"+(d.getUTCMonth()+1)+"/"+d.getUTCFullYear();
  }
  function readOffset() {
    if(typeof dayOffset==="number"&&Number.isSafeInteger(dayOffset))return dayOffset;
    const y=Number(byId("yearInput")?.value),m=Number(byId("monthInput")?.value),d=Number(byId("dayInput")?.value);
    if(typeof daysFromCivil==="function"&&Number.isSafeInteger(y)&&m>=1&&m<=12&&d>=1&&d<=31){
      return Number(daysFromCivil(y,m,d)-daysFromCivil(1982,8,22));
    }
    return null;
  }
  function jump(offset) {
    if(!Number.isSafeInteger(offset)||typeof goToDate!=="function")return;
    if(typeof daysFromCivil!=="function"||typeof civilFromDays!=="function")return;
    const d=civilFromDays(daysFromCivil(1982,8,22)+BigInt(offset));
    byId("dayInput").value=d.day;byId("monthInput").value=d.month;byId("yearInput").value=d.year;
    goToDate();
    update(offset);
  }
  const filtered=()=>events.filter(e=>filter==="both"||e.kind===filter);
  const label=e=>lex()[e.kind==="solar"?13:14]+" · "+lex()[({T:18,P:19,A:20,H:21,N:22})[e.type]];
  const xy=(k,r)=>{
    const a=2*Math.PI*k/260-Math.PI/2;
    return [180+r*Math.cos(a),180+r*Math.sin(a)];
  };
  function arc(start,end,r){
    const p=xy(start,r),q=xy(end,r);
    return "M "+p.join(" ")+" A "+r+" "+r+" 0 "+(end-start>130?1:0)+" 1 "+q.join(" ");
  }
  function circle(parent,p,r,attrs={}){
    const n=svgEl("circle",{cx:p[0],cy:p[1],r,...attrs});parent.append(n);return n;
  }
  function drawRing(s,list){
    chart.replaceChildren();
    const svg=svgEl("svg",{viewBox:"0 0 360 360",role:"group","aria-label":lex()[7]});
    chart.append(svg);
    if(s.revealed.length===5)
      circle(svg,[180,180],145,{fill:"none",stroke:"#403b32","stroke-width":32});
    for(let i=0;i<5;i++){
      if(!s.revealed.includes(i))continue;
      if(s.revealed.length<5)
        svg.append(svgEl("path",{d:arc(i*52+.2,(i+1)*52-.2,145),fill:"none",stroke:"#403b32","stroke-width":32}));
      svg.append(svgEl("path",{d:arc(i*52+.2,(i+1)*52-.2,145),fill:"none",stroke:castleColors[i],"stroke-width":29}));
      const p=xy(i*52+26,145);
      svg.append(svgEl("text",{x:p[0],y:p[1],fill:i===2?"#fff":"#111","font-size":15,"font-weight":"bold","text-anchor":"middle","dominant-baseline":"central"},i+1));
    }
    for(let k=0;k<260;k+=13){
      if(!s.revealed.includes(Math.floor(k/52)))continue;
      const p=xy(k,161),q=xy(k,k%52===0?169:165);
      svg.append(svgEl("line",{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:"#36332c","stroke-width":k%52===0?2:1}));
    }
    // Approximate ±20-day band; only displayed in the verified catalog range.
    if(s.range){
      circle(svg,[180,180],117,{fill:"none",stroke:"#524737","stroke-opacity":.18,"stroke-width":15});
      for(const k of s.centers){
        svg.append(svgEl("path",{d:arc(k-20,k+20,117),fill:"none",stroke:"#c28c2d","stroke-width":15,"stroke-opacity":.85}));
        const p=xy(k,117),q=xy(k,82);
        svg.append(svgEl("line",{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:"#946423","stroke-width":1,"stroke-dasharray":"3 3"}));
      }
      for(const e of list){
        if(e.day<s.cycleStart||e.day>=s.cycleStart+260)continue;
        const p=xy(e.day-s.cycleStart+.5,e.kind==="solar"?99:86);
        const dot=circle(svg,p,e.day===s.offset?6:4.5,{fill:e.kind==="solar"?"#171717":"#fff",stroke:e.kind==="solar"?"#f6c344":"#171717","stroke-width":1.8,tabindex:0,role:"button","aria-label":label(e)+" "+fmt(e.day),style:"cursor:pointer"});
        dot.append(svgEl("title",{},label(e)+" · "+fmt(e.day)));
        dot.addEventListener("click",()=>jump(e.day));
        dot.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();jump(e.day);}});
      }
    }
    const p=xy(s.marker,145);
    circle(svg,p,11,{fill:"none",stroke:"#fff","stroke-width":6,"pointer-events":"none"});
    circle(svg,p,11,{fill:"none",stroke:"#171717","stroke-width":3,"pointer-events":"none"});
    svg.append(svgEl("text",{x:180,y:170,"text-anchor":"middle","font-size":24,"font-weight":"bold",fill:"#171717"},"Kin "+(s.kin+1)));
    svg.append(svgEl("text",{x:180,y:193,"text-anchor":"middle","font-size":13,fill:"#353027"},lex()[5]+" "+(s.castle+1)));
    const legend=svgEl("g");
    circle(legend,[121,216],4.5,{fill:"#171717",stroke:"#ba8528","stroke-width":1.8});
    legend.append(svgEl("text",{x:131,y:220,"font-size":12,fill:"#171717"},lex()[2]));
    circle(legend,[201,216],4.5,{fill:"#fff",stroke:"#171717","stroke-width":1.5});
    legend.append(svgEl("text",{x:211,y:220,"font-size":12,fill:"#171717"},lex()[3]));
    if(s.range)svg.append(legend);
  }
  function drawMatrix(s){
    matrix.replaceChildren();
    const grid=el("div","se-grid");
    grid.append(el("span","",lex()[5]));
    for(let q=0;q<4;q++){
      const header=el("span","se-bit",bits[q]);
      if(s.formation)header.style.visibility="hidden";
      grid.append(header);
    }
    for(let c=0;c<5;c++){
      const n=el("span","se-castle",String(c+1));n.style.background=castleColors[c];n.style.color=c===2?"white":"#111";
      if(!s.revealed.includes(c))n.style.visibility="hidden";
      if(s.formation&&c===s.castle)n.classList.add("se-current");
      grid.append(n);
      for(let q=0;q<4;q++){
        const cell=el("span","se-cell",c===s.castle&&q===s.upper?"●":"");
        cell.style.background=colors[q];cell.style.color=q===2?"white":"#111";
        cell.title=lex()[5]+" "+(c+1)+" · "+bits[q];
        if(s.formation)cell.style.visibility="hidden";
        if(c===s.castle&&q===s.upper)cell.classList.add("se-current");
        grid.append(cell);
      }
    }
    matrix.append(grid);
  }
  function render() {
    if(!panel)return;
    const l=lex();toggle.textContent=l[0];
    if(!open)return;
    const s=getState(current);
    toolbar.replaceChildren(...["both","solar","lunar"].map((k,i)=>{
      const b=btn("se-filter",l[i+1],()=>{filter=k;render();});b.setAttribute("aria-pressed",String(k===filter));return b;
    }));
    info.replaceChildren();note.replaceChildren();footer.replaceChildren();
    chart.replaceChildren();matrix.replaceChildren();
    if(!s||s.stage<0){info.append(el("p","",l[16]));return;}
    const list=filtered();
    drawRing(s,list);drawMatrix(s);
    info.append(el("strong","",fmt(s.offset)));
    // Before 23/2, only the castles exist in this view. Do not invent
    // a system hexagram or extrapolate eclipse data to this era.
    if(s.formation)return;
    info.append(el("span","se-code",l[6]+" · "+s.code));
    if(!s.range){
      info.append(el("div","se-status",l[9]));
    }else{
      const today=list.find(e=>e.day===s.offset);
      info.append(el("div","se-status",today?label(today):l[12]));
      const nav=el("div","se-nav");
      const prev=list.findLast(e=>e.day<s.offset),next=list.find(e=>e.day>s.offset);
      for(const [item,word] of [[prev,l[10]],[next,l[11]]]){
        const b=btn("se-nav-button",word+": "+(item?fmt(item.day):"—"),()=>item&&jump(item.day));
        if(item)b.title=label(item);else b.disabled=true;
        nav.append(b);
      }
      info.append(nav);
      note.append(el("div","",l[7]+" (±20) · "+l[8]));
    }
    footer.append(el("span","",l[17]),el("span","","NASA GSFC · Fred Espenak & Jean Meeus"));
  }
  function update(offset=readOffset()){
    if(!Number.isSafeInteger(offset))return;
    current=offset;render();
  }
  function setVisible(visible){
    if(!panel)return false;
    visible=!!visible;
    if(visible){
      document.querySelector("#longCountLevels .longCountLevel.active:not(#eclipseButton)")?.click();
      if(typeof window.SoulkinLanguage?.setVisible==="function")window.SoulkinLanguage.setVisible(false);
      else if(byId("languageCubeButton")?.getAttribute("aria-pressed")==="true")byId("languageCubeButton").click();
      if(typeof window.SoulkinCycles?.setVisible==="function")window.SoulkinCycles.setVisible(false);
      else if(byId("cyclesButton")?.getAttribute("aria-pressed")==="true")byId("cyclesButton").click();
      window.setSoulkinCubeVisible?.(false);
    }
    open=visible;panel.hidden=!open;toggle.setAttribute("aria-pressed",String(open));
    if(open){const d=readOffset();if(Number.isSafeInteger(d))current=d;render();}
    return open;
  }
  function mount(){
    const app=byId("app"),menu=byId("longCountLevels");
    if(!app||!menu||panel)return;
    const css=el("style");css.textContent=`
#eclipseButton{font:inherit;text-align:left;background:transparent;color:inherit;margin-bottom:8px;white-space:nowrap}
#eclipseButton[aria-pressed="true"]{background:#fff;box-shadow:0 0 8px white}
#soulkinEclipsePanel{--eclipse-right:80px;--eclipse-top:150px;--eclipse-width:540px;position:absolute;right:var(--eclipse-right);top:var(--eclipse-top);width:var(--eclipse-width);max-height:880px;overflow:auto;z-index:950;box-sizing:border-box;padding:12px;background:rgba(255,249,230,.9);border:1px solid #584b3d;border-radius:4px;color:#161616;font:16px Arial,sans-serif;text-align:left}
#soulkinEclipsePanel[hidden]{display:none!important}
#soulkinEclipsePanel *{box-sizing:border-box}
#soulkinEclipsePanel button{font:inherit;color:inherit;cursor:pointer;background:#fff9;border:1px solid #807263;border-radius:3px;padding:5px 8px}
#soulkinEclipsePanel button:focus-visible,#soulkinEclipsePanel svg [tabindex]:focus-visible{outline:2px solid #161616;outline-offset:2px}
#soulkinEclipsePanel button[aria-pressed="true"]{background:#fff;box-shadow:inset 0 0 0 1px #171717;font-weight:bold}
#soulkinEclipsePanel button:disabled{opacity:.5;cursor:default}
#soulkinEclipsePanel .se-tools{display:flex;gap:6px}
#soulkinEclipsePanel .se-tools button{flex:1}
#soulkinEclipsePanel .se-chart{max-width:390px;margin:2px auto}
#soulkinEclipsePanel .se-chart svg{display:block;width:100%;height:auto}
#soulkinEclipsePanel .se-info{display:flex;flex-direction:column;gap:5px;padding:8px 0}
#soulkinEclipsePanel .se-code{font-family:monospace;font-size:15px}
#soulkinEclipsePanel .se-status{font-size:14px}
#soulkinEclipsePanel .se-nav{display:flex;gap:6px;margin-top:3px}
#soulkinEclipsePanel .se-nav button{flex:1;font-size:14px}
#soulkinEclipsePanel .se-grid{display:grid;grid-template-columns:90px repeat(4,minmax(0,1fr));gap:3px;align-items:center;text-align:center;font-size:14px}
#soulkinEclipsePanel .se-castle,#soulkinEclipsePanel .se-cell{height:23px;border:1px solid #777;line-height:21px;font-weight:bold}
#soulkinEclipsePanel .se-current{outline:2px solid #111;outline-offset:1px;box-shadow:inset 0 0 0 2px #fff}
#soulkinEclipsePanel .se-note,#soulkinEclipsePanel .se-footer{font-size:12px;color:#51483b;line-height:1.35;margin-top:8px}
#soulkinEclipsePanel .se-footer{display:flex;flex-direction:column;border-top:1px solid #b9a98b;padding-top:6px}
`;
    document.head.append(css);
    toggle=btn("longCountLevel",lex()[0],()=>setVisible(!open));toggle.id="eclipseButton";toggle.setAttribute("aria-pressed","false");
    const near=byId("cyclesButton")||byId("languageCubeButton");
    if(near?.parentElement===menu)near.after(toggle);else menu.prepend(toggle);
    panel=el("section");panel.id="soulkinEclipsePanel";panel.hidden=true;
    toolbar=el("div","se-tools");chart=el("div","se-chart");info=el("div","se-info");
    matrix=el("div","se-matrix");note=el("div","se-note");footer=el("div","se-footer");
    panel.append(toolbar,chart,note,info,matrix,footer);app.append(panel);
    document.addEventListener("click",e=>{
      const target=e.target.closest?.("#longCountLevels .longCountLevel,#cube1Button");
      if(target&&target!==toggle&&open)setVisible(false);
    },true);
    byId("languageSelect")?.addEventListener("change",render);
    update();
  }
  window.SoulkinEclipse={getState,update,setVisible,getEvents:()=>events.map(e=>({...e}))};
  window.updateSoulkinEclipse=update;
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
