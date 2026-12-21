
(() => {
  "use strict";

  // ===== KLINKERS =====

  const vowels = {
    i:[280,2300,3000], y:[280,1850,2600],
    ɨ:[320,1550,2600], ʉ:[320,1400,2400],
    ɯ:[320,1100,2500], u:[300,870,2200],
    ɪ:[400,2050,2800], ʏ:[400,1650,2500],
    ʊ:[400,1050,2300], e:[430,2200,2900],
    ø:[430,1750,2500], ɘ:[430,1700,2600],
    ɵ:[440,1400,2400], ɤ:[450,1100,2500],
    o:[430,850,2300], ə:[500,1500,2500],
    ɛ:[570,1950,2700], œ:[570,1600,2400],
    ɜ:[580,1550,2500], ɞ:[580,1250,2400],
    ʌ:[630,1250,2450], ɔ:[580,850,2300],
    æ:[700,1850,2700], ɐ:[680,1450,2500],
    a:[790,1550,2600], ɶ:[780,1400,2350],
    ɑ:[790,1100,2500], ɒ:[770,850,2300]
  };

  // ===== ARTICULATIEPLAATS =====

  const places = [
    ["p b m ʙ ɸ β", [320,950,2300], 1300],
    ["f v ɱ ʋ ⱱ", [320,1400,2450], 2600],
    ["θ ð", [350,1650,2600], 4200],
    ["t d n s z l ɬ ɮ r ɾ ɹ", [360,1750,2750], 5100],
    ["ʃ ʒ", [380,1650,2300], 3000],
    ["ʈ ɖ ɳ ʂ ʐ ɽ ɻ ɭ", [370,1550,1900], 2600],
    ["c ɟ ɲ ç ʝ j ʎ", [300,2350,3000], 3400],
    ["ɕ ʑ", [320,2100,2850], 3900],
    ["k ɡ g ŋ N x ɣ ɰ ʟ", [330,1250,2550], 1900],
    ["q ɢ ɴ χ ʁ ʀ", [440,1000,2200], 1300],
    ["ħ ʕ", [650,1050,2400], 1000],
    ["ʡ ʜ ʢ", [750,1050,2100], 900],
    ["ʔ h ɦ", [500,1500,2500], 1600],
    ["w ʍ", [270,750,2250], 1000],
    ["ɥ", [270,1700,2450], 1600]
  ];

  const consonants = {};

  const kinds = [
    ["stop", "p b t d ʈ ɖ c ɟ k ɡ g q ɢ ʔ ʡ"],
    ["nasal", "m ɱ n ɳ ɲ ŋ ɴ N"],
    ["fric", "ɸ β f v θ ð s z ʃ ʒ ʂ ʐ ç ʝ x ɣ χ ʁ ħ ʕ h ɦ ɕ ʑ ʍ ʜ ʢ ɬ ɮ"],
    ["approx", "ʋ ɹ ɻ j ɰ w ɥ l ɭ ʎ ʟ"],
    ["tap", "ⱱ ɾ ɽ"],
    ["trill", "ʙ r ʀ"]
  ];

  const unvoiced = new Set(
    "p t ʈ c k q ʔ ʡ ɸ f θ s ʃ ʂ ç x χ ħ h ɕ ʍ ʜ ɬ".split(" ")
  );

  for (const [letters, f, noise] of places) {
    for (const c of letters.split(" ")) {

      consonants[c] = {
        f,
        noise,
        kind: kinds.find(
          ([,s]) => s.split(" ").includes(c)
        )[0],
        voiced: !unvoiced.has(c)
      };

    }
  }

  consonants.l.f = [330,1250,2800];
  consonants.ɹ.f = [350,1350,1650];
  consonants.ɻ.f = [380,1450,1550];
  consonants.ɭ.f = [390,1150,2100];

  consonants.ɬ.noise = 4100;
  consonants.ɮ.noise = 4100;

  consonants.ʎ.f = [300,1950,2800];
  consonants.ʟ.f = [320,950,2450];
  consonants.N.f = [310,1050,2400];

  consonants.ʔ.noise = 800;
  consonants.f.noise = 3500;
  consonants.v.noise = 3500;
  consonants.ɸ.noise = 1750;
  consonants.β.noise = 1750;
  consonants.ʍ.noise = 1150;

  const levels = {
    "˩":95,
    "˨":110,
    "˧":125,
    "˦":145,
    "˥":170
  };

  const rate = 24000;
  const maxSeconds = 120;

  // ===== IPA NAAR KLANKSEGMENTEN =====

  function segments(ipa) {

    if (typeof ipa !== "string") {
      throw Error("Expected IPA");
    }

    const result = [];
    let stress = 0;

    for (const c of ipa.normalize("NFD").replace(/c\u0327/g,"ç")) {

      const prev = result.at(-1);

      if (c === "ˈ" || c === "ˌ") {
        stress = c === "ˈ" ? 2 : 1;
        continue;
      }

      if (c === "͡" || c === "‿") continue;

      if (c === "̃" || c === "ː") {

        if (prev?.kind !== "vowel") {
          throw Error("Unsupported modifier");
        }

        if (c === "̃") prev.nasal = true;
        else prev.ms *= 1.65;

        continue;
      }

      if (/\s/.test(c) || c === "|") {

        result.push({
          kind:"pause",
          ms:c === "|" ? 240 : 110
        });

        stress = 0;
        continue;
      }

      if (vowels[c]) {

        result.push({
          kind:"vowel",
          f:vowels[c],
          ms:stress === 2 ? 195 : stress === 1 ? 165 : 145,
          pitch:stress === 2 ? 146 : stress === 1 ? 135 : 123
        });

        stress = 0;
        continue;
      }

      const d = consonants[c];

      if (!d) throw Error("Unsupported IPA: " + c);

      const ms = {
        stop:94,
        nasal:100,
        fric:120,
        approx:80,
        tap:52,
        trill:130
      }[d.kind];

      result.push({...d,ms});

    }

    return result;

  }

  // ===== STEMGENERATOR =====

  function render(parts) {

    const length = parts.reduce(
      (n,p) => n + Math.ceil(p.ms * rate / 1000),
      0
    );

    if (!length || length > maxSeconds * rate) {
      throw Error("Unsupported audio length");
    }

    const out = new Float32Array(length);

    let at = 0;
    let phase = 0;
    let seed = 54321;

    const random = () => {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return seed / 2147483648 - 1;
    };

    const mix = (a,b,t) => a + (b-a)*t;

    for (let j = 0; j < parts.length; j++) {

      const p = parts[j];
      const n = Math.ceil(p.ms * rate / 1000);

      if (p.kind === "pause") {
        at += n;
        continue;
      }

      const before = parts[j-1]?.f;
      const after = parts[j+1]?.f;
      const isVowel = p.kind === "vowel";
      const centers = p.f;

      const bank = [100,130,180,210].map(bw => ({
        r:Math.exp(-Math.PI*bw/rate),
        y1:0,
        y2:0,
        a:0,
        b:0
      }));

      let noiseY1 = 0;
      let noiseY2 = 0;
      let noisePrev = 0;

      const nr = Math.exp(-Math.PI*1800/rate);

      const na = 2*nr*Math.cos(
        2*Math.PI*(p.noise || 2200)/rate
      );

      const nv = 1-nr;

      for (let i = 0; i < n; i++) {

        const u = i / Math.max(1,n-1);
        const sec = i / rate;

        const edge = Math.min(
          1,
          i/(rate*.009),
          (n-1-i)/(rate*.012)
        );

        if ((i & 15) === 0) {

          for (let k = 0; k < 4; k++) {

            let f = k === 3
              ? 340 + 15*(p.nasal ? 1 : 0)
              : centers[k];

            if (k < 3 && isVowel) {

              if (before && u < .24) {
                f = mix(
                  before[k],
                  f,
                  .45 + .55*u/.24
                );
              }

              if (after && u > .77) {
                f = mix(
                  f,
                  after[k],
                  .38*(u-.77)/.23
                );
              }

            }

            const b = bank[k];

            b.a = 2*b.r*Math.cos(
              2*Math.PI*f/rate
            );

            b.b = (1-b.r)*Math.sin(
              2*Math.PI*f/rate
            );

          }

        }

        // ===== TOONHOOGTE =====

        let pitch = p.pitch || 122;

        if (p.contour) {

          const x = u*(p.contour.length-1);
          const a = Math.floor(x);

          pitch = mix(
            p.contour[a],
            p.contour[Math.min(a+1,p.contour.length-1)],
            x-a
          );

        } else {

          pitch *= 1-.065*u+.012*Math.sin(sec*27);

        }

        phase = (phase + pitch/rate) % 1;

        const buzz = phase < .68
          ? Math.sin(2*Math.PI*phase/.68)*.85
          : 0;

        const rand = random();

        const noise =
          nv*(rand-noisePrev) +
          na*noiseY1 -
          nr*nr*noiseY2;

        noisePrev = rand;
        noiseY2 = noiseY1;
        noiseY1 = noise;

        let vg = 0;
        let ng = 0;

        if (isVowel) {

          vg = .95;

        } else if (p.kind === "nasal") {

          vg = .48;

        } else if (p.kind === "approx") {

          vg = .62;

        } else if (p.kind === "fric") {

          vg = p.voiced ? .26 : 0;
          ng = .85;

        } else if (p.kind === "stop") {

          const release = p.voiced ? .65 : .56;

          vg = p.voiced && u < release ? .15 : 0;

          ng = u >= release
            ? Math.exp(-(u-release)*12)*.95
            : 0;

          if (p.noise === 800) ng *= .25;

        } else if (p.kind === "tap") {

          vg = .5*(1-.88*Math.exp(
            -((u-.48)**2)/.018
          ));

        } else if (p.kind === "trill") {

          vg = .5*(.27+.73*Math.pow(
            Math.sin(sec*2*Math.PI*24),2
          ));

        }

        if (
          p.kind === "nasal" ||
          p.kind === "stop"
        ) vg *= .7;

        let v = 0;

        for (let k = 0; k < 4; k++) {

          const b = bank[k];

          const y =
            b.b*buzz +
            b.a*b.y1 -
            b.r*b.r*b.y2;

          b.y2 = b.y1;
          b.y1 = y;

          const weight = k === 3
            ? (p.nasal || p.kind === "nasal" ? .45 : .025)
            : [1,.74,.38][k];

          v += y*weight*(
            p.kind === "nasal" && k < 3 ? .45 : 1
          );

        }

        out[at++] = Math.tanh(
          (vg*v + ng*noise*2.7)*1.8
        ) * Math.max(0,edge);

      }

    }

    // ===== NORMALISATIE =====

    let peak = 0;

    for (const x of out) {
      peak = Math.max(peak,Math.abs(x));
    }

    if (peak > 0) {

      for (let i = 0; i < out.length; i++) {
        out[i] *= .78 / peak;
      }

    }

    return out;

  }

  // ===== SOULKIN NAAR STEM =====

  function stateParts(state,L) {

    const d = L.decode(state);

    if (["syllable","consonant","vowel"].includes(d.type)) {
      return segments(d.syllable);
    }

    if (d.type === "pitch") {

      const contour = d.sound === "neutral"
        ? [125]
        : Array.from(d.sound,c => levels[c]);

      if (
        contour.length &&
        contour.every(Number.isFinite)
      ) {

        return [{
          kind:"nasal",
          f:[300,1400,2400],
          ms:450 + 100*(contour.length-1),
          contour
        }];

      }

    }

    return [];

  }

  // ===== AUDIO =====

  let ctx;
  let source;
  let generation = 0;

  function stop() {

window.SoulkinVoice?.stopComposition?.();

    generation++;

    if (source) {

      try {
        source.stop();
      } catch {}

      source = null;

    }

  }

  async function play(parts,onEnd = () => {}) {

    stop();

    const id = generation;

    const AC =
      window.AudioContext ||
      window.webkitAudioContext;

    if (!AC) throw Error("Web Audio unavailable");

    ctx ||= new AC();

    await ctx.resume();

    if (id !== generation) return;

    const pcm = render(parts);

    const buffer = ctx.createBuffer(
      1,
      pcm.length,
      rate
    );

    buffer.getChannelData(0).set(pcm);

    source = ctx.createBufferSource();

    source.buffer = buffer;
    source.connect(ctx.destination);

    source.onended = () => {

      if (id === generation) {

        source = null;
        onEnd();

      }

    };

    source.start();

  }

  // ===== KOKORO =====

  const neuralAlphabet = new Set(
    Array.from(
      "$;:,.!?—…\"()“” ̃ʣʥʦʨᵝꭧAIOQSTWYᵊabcdefhijklmnopqrstuvwxyzɑɐɒæβɔɕçɖðʤəɚɛɜɟɡɥɨɪʝɯɰŋɳɲɴøɸθœɹɾɻʁɽʂʃʈʧʊʋʌɣɤχʎʒʔˈˌːʰʲ↓→↗↘ᵻ"
    )
  );

  function neuralIPA(ipa) {

    const text = ipa.normalize("NFD")
      .replace(/c\u0327/g,"ç")
      .replace(/t͡ʃ/g,"ʧ")
      .replace(/d͡ʒ/g,"ʤ")
      .replace(/t͡s/g,"ʦ")
      .replace(/d͡z/g,"ʣ")
      .replace(/t͡ɕ/g,"ʨ")
      .replace(/d͡ʑ/g,"ʥ")
      .replace(/‿/g,"")
      .replace(/\|/g,", ")
      .replace(/\s+/g," ")
      .trim();

    const bad = [...new Set(
      Array.from(text).filter(
        c => !neuralAlphabet.has(c)
      )
    )];

    if (bad.length) {
      throw Error(
        "Kokoro — unsupported IPA: " + bad.join(" ")
      );
    }

    if (Array.from(text).length > 510) {
      throw Error("Kokoro — maximum 510 IPA tokens");
    }

    return text;

  }

  let neuralLoad = null;
  let neuralQueue = Promise.resolve();

  function loadKokoro() {

    if (window.soulkinNeuralModel) {
      return Promise.resolve(window.soulkinNeuralModel);
    }

    if (!neuralLoad) {

      neuralLoad = import(
        "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js"
      ).then(({KokoroTTS}) =>

        KokoroTTS.from_pretrained(
          "onnx-community/Kokoro-82M-v1.0-ONNX",
          {
            dtype:"q8",
            device:"wasm"
          }
        )

      ).then(model => {

        window.soulkinNeuralModel = model;

        return model;

      }).catch(e => {

        neuralLoad = null;
        throw e;

      });

    }

    return neuralLoad;

  }

  
  // ===== KUBUSSEN EN STEM SYNCHRONISEREN =====

  function routePlan(route,L,text){

    let tokens=[];

    const values=route.map(s=>L.decode(s));

    const ctl=i=>values[i]?.type==="control"
      ? values[i].syllable
      : null;

    const add=(value,owners)=>{
      for(const char of value.normalize("NFD")){
        tokens.push({char,owners});
      }
    };

    for(let i=0;i<values.length;i++){

      const d=values[i];

      if(["syllable","consonant","vowel"].includes(d.type)){

        add(d.syllable,[i]);

      }else if(d.type==="feature"&&d.syllable==="+primaryStress"){

        add("ˈ",[i]);

      }else if(d.type==="feature"&&d.syllable==="+secondaryStress"){

        add("ˌ",[i]);

      }else if(d.type==="control"){

        if(d.syllable==="|"){

          add(" ",[i]);

        }else if(d.syllable==="‿"&&ctl(i+1)==="‿"){

          add("͡",[i,i+1]);
          i++;

        }else if(d.syllable==="‿"&&ctl(i+1)==="|"&&ctl(i+2)==="‿"){

          add("‿",[i,i+1,i+2]);
          i+=2;

        }else if(d.syllable==="‿"&&ctl(i+1)==="|"&&ctl(i+2)==="|"){

          add("|",[i,i+1,i+2]);
          i+=2;

        }else{

          throw Error("Incomplete control");

        }

      }else{

        throw Error("Unsupported route state");

      }

    }

    function replace(from,to){

      const needle=Array.from(from);
      const out=[];

      for(let i=0;i<tokens.length;){

        if(needle.every((c,j)=>tokens[i+j]?.char===c)){

          const owners=[...new Set(
            tokens.slice(i,i+needle.length)
              .flatMap(t=>t.owners)
          )];

          for(const char of to){
            out.push({char,owners});
          }

          i+=needle.length;

        }else{

          out.push(tokens[i++]);

        }

      }

      tokens=out;

    }

    for(const [a,b] of [
      ["c\u0327","ç"],
      ["t͡ʃ","ʧ"],
      ["d͡ʒ","ʤ"],
      ["t͡s","ʦ"],
      ["d͡z","ʣ"],
      ["t͡ɕ","ʨ"],
      ["d͡ʑ","ʥ"],
      ["‿",""],
      ["|",", "]
    ]) replace(a,b);

    const normalized=[];

    for(const t of tokens){

      const last=normalized.at(-1);

      if(/\s/.test(t.char)){

        if(last?.char===" "){

          last.owners=[...new Set([
            ...last.owners,
            ...t.owners
          ])];

        }else{

          normalized.push({
            char:" ",
            owners:t.owners
          });

        }

      }else{

        normalized.push(t);

      }

    }

    while(normalized[0]?.char===" ") normalized.shift();
    while(normalized.at(-1)?.char===" ") normalized.pop();

    if(normalized.map(t=>t.char).join("")!==text){

      throw Error("Kokoro — route alignment mismatch");

    }

    return {
      tokens:normalized,
      count:route.length
    };

  }

  // ===== TIJD PER KUBUSSTAND =====

  function timingPlan(plan,frames,seconds){

    const count=plan.tokens.length;

    const predicted=frames
      ? Array.from(frames,Number)
      : [];

    const sum=predicted.reduce((a,b)=>a+b,0);

    const valid=
      predicted.length===count+2 &&
      predicted.every(n=>Number.isFinite(n)&&n>=0) &&
      sum>0 &&
      Math.abs(sum*.025-seconds)<Math.max(.15,seconds*.12);

    const weights=valid ? predicted : [

      .065,

      ...plan.tokens.map(({char:c})=>{

        if(vowels[c])return .145;
        if(c==="ː")return .095;
        if(/[ˈˌ̃]/.test(c))return .015;
        if(c===" ")return .1;
        if(/[,.!?;:]/.test(c))return .18;

        return consonants[c]?.kind==="fric"
          ? .11
          : .08;

      }),

      .10

    ];

    const scale=
      seconds/weights.reduce((a,b)=>a+b,0);

    const duration=new Float64Array(plan.count);

    plan.tokens.forEach((t,i)=>{

      const share=
        weights[i+1]*scale/t.owners.length;

      for(const index of t.owners){
        duration[index]+=share;
      }

    });

    let cursor=weights[0]*scale;

    const starts=Array.from(duration,d=>{

      const at=cursor;

      cursor+=d;

      return at;

    });

    return {
      starts,
      predicted:valid
    };

  }

  // ===== KOKORO MET TIMING =====

  const useModelTiming=true;

  let timedLoad=null;
  let timedUnavailable=false;

  function loadTimedKokoro(){

    if(window.soulkinTimedNeuralModel){

      return Promise.resolve(
        window.soulkinTimedNeuralModel
      );

    }

    if(!timedLoad){

      timedLoad=import(
        "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js"
      ).then(({KokoroTTS})=>

        KokoroTTS.from_pretrained(
          "shawnahmed/Kokoro-82M-v1.0-ONNX-timestamped",
          {
            dtype:"q8",
            device:"wasm"
          }
        )

      ).then(model=>{

        window.soulkinTimedNeuralModel=model;

        return model;

      }).catch(e=>{

        timedLoad=null;
        throw e;

      });

    }

    return timedLoad;

  }

  async function inferTimed(model,text,capture=true){

    const {input_ids}=model.tokenizer(text,{
      truncation:false
    });

    if(
      input_ids.dims.at(-1)!==Array.from(text).length+2 ||
      input_ids.dims.at(-1)>512
    ){

      throw Error(
        "Kokoro — tokenizer rejected part of the IPA"
      );

    }

    const original=model.model;

    let frames=null;

    const canCapture=capture&&typeof original==="function";

    if(canCapture){

      model.model=async(...args)=>{

        const result=await Reflect.apply(original,model,args);

        if(result.pred_dur?.data){

          frames=Array.from(
            result.pred_dur.data,
            Number
          );

        }

        return result;

      };

    }

    try{

      const audio=await model.generate_from_ids(
        input_ids,
        {
          voice:"af_heart",
          speed:0.9
        }
      );

      return {audio,frames};

    }finally{

      if(canCapture)model.model=original;

    }

  }

  // ===== GELUID EN BEWEGING =====

  async function playKokoro(
    ipa,
    onReady=()=>{},
    onEnd=()=>{},
    sync=null
  ){

    const text=neuralIPA(ipa);

    if(
      !text ||
      !Array.from(text).some(
        c=>!/[\s,.;:!?]/.test(c)
      )
    ){

      throw Error("Kokoro — no speech");

    }

    const plan=sync
      ? routePlan(sync.route,sync.L,text)
      : null;

    stop();

    const id=generation;

    const AC=
      window.AudioContext ||
      window.webkitAudioContext;

    if(!AC)throw Error("Web Audio unavailable");

    ctx ||= new AC();

    await ctx.resume();

    if(id!==generation)return;

    const job=neuralQueue.then(async()=>{

      if(id!==generation)return null;

      if(
        useModelTiming &&
        !timedUnavailable &&
        (plan||window.soulkinTimedNeuralModel)
      ){

        try{

          const model=await loadTimedKokoro();

          if(id!==generation)return null;

          return await inferTimed(model,text);

        }catch(e){

          timedUnavailable=true;

          console.warn(
            "Kokoro timing model unavailable; using original voice.",
            e
          );

        }

      }

      if(id!==generation)return null;

      const model=await loadKokoro();

      if(id!==generation)return null;

      return inferTimed(model,text,false);

    });

    neuralQueue=job.catch(()=>{});

    const result=await job;

    if(id!==generation||!result)return;

    const {audio,frames}=result;

    const pcm=audio.audio??audio.data;

    const sampleRate=
      audio.sampling_rate??24000;

    if(!pcm?.length||!Number.isFinite(sampleRate)){

      throw Error("Kokoro — invalid audio");

    }

    const buffer=ctx.createBuffer(
      1,
      pcm.length,
      sampleRate
    );

    buffer.getChannelData(0).set(pcm);

    const timeline=plan
      ? timingPlan(
          plan,
          frames,
          pcm.length/sampleRate
        )
      : null;

    let last=-1;
    let next=0;

    function select(i){

      if(i!==last){

        last=i;

        sync.onStep(i);

      }

    }

    source=ctx.createBufferSource();

    source.buffer=buffer;
    source.connect(ctx.destination);

    const startAt=ctx.currentTime+.035;

    function tick(){

      if(id!==generation||!source)return;

      const output=
        ctx.getOutputTimestamp?.().contextTime;

      const clock=
        Number.isFinite(output)&&output>0
          ? output
          : ctx.currentTime;

      const elapsed=clock-startAt;

      let target=-1;

      while(
        next<timeline.starts.length &&
        timeline.starts[next]<=elapsed
      ){

        target=next++;

      }

      if(target>=0)select(target);

      requestAnimationFrame(tick);

    }

    source.onended=()=>{

      if(id!==generation)return;

      source=null;

      if(timeline)select(plan.count-1);

      onEnd();

    };

    if(timeline){

      select(0);

      console.info(
        "Soulkin voice sync:",
        timeline.predicted
          ? "Kokoro token durations"
          : "estimated durations"
      );

    }

    if(id!==generation||!source)return;

    source.start(startAt);

    if(timeline)requestAnimationFrame(tick);

    onReady(timeline?.predicted);

  }

  const api={
    segments,
    render,
    stateParts,
    play,
    stop,
    rate,
    neuralIPA,
    playKokoro,
    routePlan,
    timingPlan
  };

  if(typeof module!=="undefined"&&module.exports){

    module.exports=api;

  }

  if(
    typeof window==="undefined" ||
    typeof document==="undefined"
  )return;

  if(window.SoulkinVoice)return;

  window.SoulkinVoice=api;

  // ===== INTERFACE =====

  
  function mount(){

    const L=window.SoulkinLanguage;
    const C=window.SoulkinComposer;

    const panel=document.getElementById(
      "soulkinLanguagePanel"
    );

    const toolbar=panel?.querySelector(".sl-toolbar");
    const composer=panel?.querySelector(".sl-composer");
    const readout=panel?.querySelector(".sl-readout");

    if(
      !L ||
      !toolbar ||
      document.getElementById("soulkinVoiceButton")
    )return;

    const labels={

      en:[
        "Voice",
        "Voice on",
        "Voice off",
        "Loading voice…",
        "No sound for this selection"
      ],

      nl:[
        "Stem",
        "Stem aan",
        "Stem uit",
        "Stem laden…",
        "Geen klank voor deze selectie"
      ],

      jp:[
        "音声",
        "音声オン",
        "音声オフ",
        "音声読み込み中…",
        "この選択には音声がありません"
      ],

      tr:[
        "Ses",
        "Ses açık",
        "Ses kapalı",
        "Ses yükleniyor…",
        "Bu seçim için ses yok"
      ],

      ru:[
        "Голос",
        "Голос включён",
        "Голос выключен",
        "Загрузка голоса…",
        "Для этого выбора нет звука"
      ]

    };

    const b=document.createElement("button");

    b.id="soulkinVoiceButton";
    b.type="button";

    toolbar.append(b);

    let enabled=false;
    let active=null;
    let lastDay=null;
    let message=null;

    const words=()=>
      labels[
        document.getElementById("languageSelect")?.value
      ]||labels.en;

    const code=()=>
      panel.querySelector(".sl-readout .sl-code")
        ?.textContent??null;

    const inDateMode=()=>
      !panel.hidden &&
      (!composer||composer.hidden);

    // ===== VOICE AAN / UIT =====

    function update(){

      b.textContent=
        words()[0]+(enabled?" ✓":"");

      b.setAttribute(
        "aria-pressed",
        String(enabled)
      );

      b.title=message||words()[enabled?1:2];

    }

    function finish(s,reason=null){

      if(active!==s)return;

      active=null;

      message=reason;

      update();

      s.onEnd?.();

    }

    function cancel(){

      const s=active;

      active=null;

      stop();

      message=null;

      update();

      s?.onEnd?.();

    }

    function fail(s,e){

      if(active!==s)return;

      stop();

      finish(s,e.message||String(e));

      console.warn("Soulkin Voice:",e);

    }

    function begin(kind,onEnd){

      cancel();

      const s={
        kind,
        onEnd,
        expected:code()
      };

      active=s;

      message=words()[3];

      update();

      return s;

    }

    function ready(s,predicted){

      if(active!==s)return;

      message=predicted===undefined

        ? null

        : predicted

          ? "Kokoro: token timing"

          : "Kokoro: estimated timing";

      update();

    }

    // ===== STEM IN DATUMMODUS =====

    async function speakDay(){

      if(
        !enabled ||
        !inDateMode() ||
        !code()
      )return;

      const s=begin("day");

      try{

        const state=L.getState();
        const d=L.decode(state);

        if(d.type==="pitch"){

          const parts=stateParts(state,L);

          if(!parts.length){

            finish(s,words()[4]);
            return;

          }

          ready(s);

          await play(
            parts,
            ()=>finish(s)
          );

        }else if(
          ["syllable","consonant","vowel"].includes(d.type) &&
          d.syllable
        ){

          await playKokoro(
            d.syllable,
            p=>ready(s,p),
            ()=>finish(s)
          );

        }else{

          finish(s,words()[4]);

        }

      }catch(e){

        fail(s,e);

      }

    }

    // ===== KOPPELING MET COMPOSER =====

    api.isEnabled=()=>enabled;

    api.isPlayingComposition=()=>
      active?.kind==="composition";

    api.stopComposition=()=>{

      if(active?.kind==="composition"){

        cancel();

      }

    };

    api.playComposition=async(
      route,
      onStep,
      onEnd
    )=>{

      if(
        !enabled ||
        !composer ||
        composer.hidden ||
        panel.hidden ||
        !route.length
      )return false;

      const s=begin(
        "composition",
        onEnd
      );

      try{

        const ipa=C.decode(route);

        await playKokoro(

          ipa,

          p=>ready(s,p),

          ()=>finish(s),

          {

            route,

            L,

            onStep(i){

              if(active!==s)return;

              if(onStep(i)===false){

                cancel();
                return;

              }

              s.expected=code();

            }

          }

        );

        return true;

      }catch(e){

        fail(s,e);

        return false;

      }

    };

    // ===== AUTOMATISCHE DATUMKLANKEN =====

    function evaluate(){

      if(!enabled||panel.hidden){

        if(active)cancel();

        lastDay=null;

        return;

      }

      if(inDateMode()){

        if(active?.kind==="composition")cancel();

        const current=code();

        if(current!==lastDay){

          lastDay=current;

          if(current){

            speakDay();

          }else if(active?.kind==="day"){

            cancel();

          }

        }

      }else{

        lastDay=null;

        if(active?.kind==="day")cancel();

        if(
          active?.kind==="composition" &&
          code()!==active.expected
        ){

          cancel();

        }

      }

    }

    // ===== VOICE KNOP =====

    b.onclick=()=>{

      enabled=!enabled;

      message=null;

      lastDay=null;

      if(!enabled){

        cancel();

      }else if(!inDateMode()){

        C?.stopPlayback?.();

      }

      update();

      evaluate();

    };

    // ===== MODUS EN DATUM BEWAKEN =====

    const observer=new MutationObserver(evaluate);

    observer.observe(panel,{

      attributes:true,

      attributeFilter:["hidden"]

    });

    if(composer){

      observer.observe(composer,{

        attributes:true,

        attributeFilter:["hidden"]

      });

    }

    if(readout){

      observer.observe(readout,{

        childList:true,

        subtree:true,

        characterData:true

      });

    }

    document.getElementById("languageSelect")
      ?.addEventListener("change",update);

    update();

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
