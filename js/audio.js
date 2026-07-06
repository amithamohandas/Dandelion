/* =================================================================
   AUDIO — a small generative music box.
   Soft pads, occasional chimes, per-world moods.
   Everything is synthesised; no samples, no downloads.
   ================================================================= */
window.AudioEngine = (() => {
  let ctx = null, master = null, padGain = null, texGain = null;
  let enabled = false, richness = 0, scene = 'space';
  let padTimer = 0, chimeTimer = 4, texNode = null, texFilter = null;

  /* per-scene musical moods: root, scale intervals, texture type */
  const MOODS = {
    space:       { root:196.00, scale:[0,3,5,7,10,12],  tex:'air',   padVol:0.045, pace:7.5 },
    brickwright: { root:261.63, scale:[0,2,4,7,9,12],   tex:'ticks', padVol:0.05,  pace:5.5 },
    ripple:      { root:220.00, scale:[0,2,5,7,9,12],   tex:'air',   padVol:0.05,  pace:6.5 },
    lumenfield:  { root:174.61, scale:[0,3,7,10,12],    tex:'hum',   padVol:0.055, pace:9 },
    wayfinder:   { root:233.08, scale:[0,2,3,7,8,12],   tex:'rain',  padVol:0.045, pace:7 },
    seedling:    { root:293.66, scale:[0,2,4,7,9,12],   tex:'air',   padVol:0.05,  pace:5 },
    tinkerbloom: { root:207.65, scale:[0,3,5,7,10,12],  tex:'ticks', padVol:0.05,  pace:8 },
    galaxy:      { root:164.81, scale:[0,5,7,12],       tex:'air',   padVol:0.04,  pace:10 }
  };

  function ensure(){
    if(ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    padGain = ctx.createGain(); padGain.gain.value = 1; padGain.connect(master);
    texGain = ctx.createGain(); texGain.gain.value = 0; texGain.connect(master);
    buildTexture();
  }

  /* one shared looping noise buffer, recoloured per scene */
  function buildTexture(){
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for(let i=0;i<len;i++){
      const w = Math.random()*2-1;
      last = last*0.97 + w*0.03;          // brownish base
      d[i] = last*3 + w*0.06;
    }
    texNode = ctx.createBufferSource();
    texNode.buffer = buf; texNode.loop = true;
    texFilter = ctx.createBiquadFilter();
    texFilter.type = 'lowpass'; texFilter.frequency.value = 400;
    texNode.connect(texFilter); texFilter.connect(texGain);
    texNode.start();
  }

  function applyScene(){
    if(!ctx) return;
    const m = MOODS[scene] || MOODS.space;
    const t = ctx.currentTime;
    if(m.tex === 'rain'){
      texFilter.frequency.setTargetAtTime(2600, t, 1.5);
      texGain.gain.setTargetAtTime(0.028 + richness*0.008, t, 2);
    } else if(m.tex === 'hum'){
      texFilter.frequency.setTargetAtTime(180, t, 1.5);
      texGain.gain.setTargetAtTime(0.035, t, 2);
    } else if(m.tex === 'ticks'){
      texFilter.frequency.setTargetAtTime(900, t, 1.5);
      texGain.gain.setTargetAtTime(0.012, t, 2);
    } else {
      texFilter.frequency.setTargetAtTime(420, t, 1.5);
      texGain.gain.setTargetAtTime(0.014 + richness*0.014, t, 2);
    }
  }

  function freqOf(step, oct=0){
    const m = MOODS[scene] || MOODS.space;
    const semis = m.scale[((step % m.scale.length) + m.scale.length) % m.scale.length] + 12*oct;
    return m.root * Math.pow(2, semis/12);
  }

  /* a soft two-oscillator voice with slow envelope */
  function voice(freq, vol, dur, type='sine', detune=3){
    if(!ctx || !enabled) return;
    const t0 = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + dur*0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const o1 = ctx.createOscillator(); o1.type = type; o1.frequency.value = freq;
    const o2 = ctx.createOscillator(); o2.type = type; o2.frequency.value = freq; o2.detune.value = detune;
    o1.connect(g); o2.connect(g); g.connect(padGain);
    o1.start(t0); o2.start(t0);
    o1.stop(t0 + dur + 0.1); o2.stop(t0 + dur + 0.1);
  }

  /* public one-shots ------------------------------------------------ */
  function chime(step, vol=0.05, dur=2.2){
    if(step === undefined) step = (Math.random()*6)|0;
    voice(freqOf(step, 1 + ((Math.random()*2)|0)), vol, dur, 'sine', 4);
  }
  function thump(vol=0.05){                       /* soft low landing note */
    voice(freqOf(0, -1), vol, 3.5, 'sine', 1);
    voice(freqOf(2, 0), vol*0.6, 3.0, 'triangle', 2);
  }
  function tick(vol=0.03){                        /* tiny mechanical click */
    if(!ctx || !enabled) return;
    const t0 = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type='square'; o.frequency.value = 700 + Math.random()*900;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0+0.06);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0+0.08);
  }

  /* continuous update ------------------------------------------------ */
  function update(dt){
    if(!ctx || !enabled) return;
    const m = MOODS[scene] || MOODS.space;
    padTimer -= dt;
    if(padTimer <= 0){
      padTimer = m.pace * (0.7 + Math.random()*0.6) * (1.25 - richness*0.45);
      const step = (Math.random() * m.scale.length) | 0;
      voice(freqOf(step, 0), m.padVol, m.pace*1.4, 'sine');
      if(Math.random() < 0.4 + richness*0.4)
        voice(freqOf(step+2, 0), m.padVol*0.55, m.pace*1.2, 'triangle');
      if(richness > 0.45 && Math.random() < 0.5)
        voice(freqOf(step, -1), m.padVol*0.5, m.pace*1.6, 'sine');
    }
    chimeTimer -= dt;
    if(chimeTimer <= 0){
      chimeTimer = 6 + Math.random()*14 - richness*4;
      if(Math.random() < 0.25 + richness*0.5) chime(undefined, 0.028, 3);
      if((MOODS[scene]||{}).tex === 'ticks' && Math.random()<0.5) tick(0.015);
    }
  }

  return {
    get enabled(){ return enabled; },
    setEnabled(on){
      enabled = on;
      if(on){ ensure(); if(ctx.state==='suspended') ctx.resume(); applyScene(); }
      if(ctx) master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.8);
    },
    setScene(id){ scene = MOODS[id] ? id : 'space'; padTimer = Math.min(padTimer, 1.2); applyScene(); },
    setRichness(r){ richness = Math.max(0, Math.min(1, r)); applyScene(); },
    update, chime, thump, tick
  };
})();
