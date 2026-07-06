/* =================================================================
   MAIN — the conductor.
   State machine (space → travel → planet → orbit), DOM overlays,
   persistence, and the slow awakening of the universe.
   ================================================================= */
(() => {
"use strict";
const C = window.CONTENT, U = window.Universe, A = window.AudioEngine;
const $ = s => document.querySelector(s);
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- persistence ---------------------------------- */
const KEY = 'universe-curiosity-v1';
let saved = {};
try{ saved = JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){}
const state = {
  visited: new Set(saved.visited || []),
  secrets: Object.assign({eclipse:false,star:false,boat:false,galaxy:false,firefly:false}, saved.secrets),
  flowers: saved.flowers || [],
  planted: !!saved.planted
};
function persist(){
  try{
    localStorage.setItem(KEY, JSON.stringify({
      visited:[...state.visited], secrets:state.secrets,
      flowers:state.flowers, planted:state.planted
    }));
  }catch(e){}
}
function progress(){
  const s = Object.values(state.secrets).filter(Boolean).length;
  return Math.min(1, state.visited.size/6*0.65 + s/5*0.35);
}
function foundSecret(name){
  if(state.secrets[name]) return;
  state.secrets[name] = true; persist();
  A.setRichness(progress());
}

/* ---------------- canvas & pointer ------------------------------ */
const canvas = $('#stage'), ctx = canvas.getContext('2d');
let W=0, H=0, DPR=1;
function resize(){
  DPR = Math.min(window.devicePixelRatio||1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W*DPR; canvas.height = H*DPR;
  ctx.setTransform(DPR,0,0,DPR,0,0);
  U.resize(W,H);
}
window.addEventListener('resize', resize);

const pointer = { x:-9999, y:-9999, has:false, movedAt:-9 };
let mode = 'space';            // space | planet | galaxy
let scene = null;              // active planet scene
let currentProject = null;
let time = 0;

function scenePointer(){
  return { x:pointer.x, y:pointer.y, W, H, has:pointer.has,
           moved: time-pointer.movedAt < 0.15 };
}

canvas.addEventListener('pointermove', e => {
  const dx = e.clientX-pointer.x, dy = e.clientY-pointer.y;
  if(Math.hypot(dx,dy) > 1.5) pointer.movedAt = time;
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.has = true;
  if(anyOverlayOpen()) return;
  if(mode==='space' || mode==='galaxy') U.pointerMove(pointer.x, pointer.y);
});
canvas.addEventListener('pointerdown', e => {
  pointer.x = e.clientX; pointer.y = e.clientY; pointer.has = true;
  wake();                                     // first touch wakes the audio
  if(anyOverlayOpen()) return;
  hideNote();
  if(mode==='space' || mode==='galaxy') U.pointerDown(pointer.x, pointer.y);
  else if(scene && scene.pointerDown) scene.pointerDown(pointer.x, pointer.y, W, H);
});
window.addEventListener('pointerup', () => U.pointerUp());

/* ---------------- whispers -------------------------------------- */
const whisperEl = $('#whisper');
let whisperTimer = null;
function whisper(text, dur=5.5){
  clearTimeout(whisperTimer);
  whisperEl.textContent = text;
  whisperEl.classList.add('visible');
  whisperTimer = setTimeout(()=> whisperEl.classList.remove('visible'), dur*1000);
}

/* ---------------- hover label ------------------------------------ */
const hoverEl = $('#hoverlabel');
U.on('onHover', h => {
  if(!h){ hoverEl.classList.remove('visible'); canvas.style.cursor=''; return; }
  hoverEl.querySelector('b').textContent = h.label;
  hoverEl.querySelector('i').textContent = h.sub || '';
  const x = Math.min(h.x, W-260), y = Math.min(h.y, H-70);
  hoverEl.style.left = x+'px'; hoverEl.style.top = y+'px';
  hoverEl.classList.add('visible');
  canvas.style.cursor = h.pointer ? 'pointer' : '';
});

/* ---------------- thought bubble (about me) ---------------------- */
const thoughtEl = $('#thought');
let thoughtIdx = 0, thoughtTimer = null;
U.on('onPerson', (x,y) => {
  const text = C.THOUGHTS[thoughtIdx % C.THOUGHTS.length];
  thoughtIdx++;
  thoughtEl.querySelector('span').textContent = text;
  thoughtEl.style.left = Math.max(12, Math.min(x-120, W-290))+'px';
  thoughtEl.style.top  = Math.max(12, y-110)+'px';
  thoughtEl.classList.add('visible');
  A.chime(3, 0.04, 2);
  clearTimeout(thoughtTimer);
  thoughtTimer = setTimeout(()=> thoughtEl.classList.remove('visible'), 6500);
});

/* ---------------- eclipse ---------------------------------------- */
const noteEl = $('#note');
let noteTimer = null;
function hideNote(){ noteEl.classList.remove('visible'); }
function hideBubbles(){ hideNote(); thoughtEl.classList.remove('visible'); }
U.on('onEclipse', () => {
  foundSecret('eclipse');
  whisper('the dark remembers what the light forgets — look closely.', 6);
});
U.on('onEclipseNote', (i,x,y) => {
  noteEl.querySelector('span').innerText = C.ECLIPSE_NOTES[i];
  noteEl.style.left = Math.max(12, Math.min(x+14, W-270))+'px';
  noteEl.style.top  = Math.max(12, Math.min(y+10, H-160))+'px';
  noteEl.classList.add('visible');
  A.chime(1, 0.035, 2);
  clearTimeout(noteTimer);
  noteTimer = setTimeout(hideNote, 8000);
});

/* ---------------- firefly secret --------------------------------- */
U.on('onFireflySecret', () => {
  foundSecret('firefly');
  noteEl.querySelector('span').innerText = C.FIREFLY_SECRET;
  noteEl.style.left = Math.max(12, Math.min(pointer.x+14, W-270))+'px';
  noteEl.style.top  = Math.max(12, Math.min(pointer.y+10, H-160))+'px';
  noteEl.classList.add('visible');
  A.chime(5, 0.05, 2.5);
  clearTimeout(noteTimer);
  noteTimer = setTimeout(hideNote, 9000);
});

/* ---------------- overlays --------------------------------------- */
const overlays = ['#mapoverlay','#ideasoverlay','#sideoverlay','#resumeoverlay','#floweroverlay'].map(s=>$(s));
function anyOverlayOpen(){ return overlays.some(o=>o.classList.contains('visible')); }
function closeOverlays(){ overlays.forEach(o=>o.classList.remove('visible')); }
function open(el){ closeOverlays(); el.classList.add('visible'); }
document.querySelectorAll('.overlay .closer').forEach(b =>
  b.addEventListener('click', closeOverlays));
overlays.forEach(o => o.addEventListener('click', e => { if(e.target===o) closeOverlays(); }));

/* shooting star -> unfinished ideas */
U.on('onShootingStar', () => {
  foundSecret('star');
  const ul = $('#ideaslist');
  ul.innerHTML = C.IDEAS.map(i=>`<li>${i.t}<small>${i.s}</small></li>`).join('');
  open($('#ideasoverlay'));
  A.chime(6, 0.06, 2.5);
});

/* hidden galaxy side projects */
U.on('onSideProject', sp => {
  $('#side-title').textContent = sp.name;
  $('#side-kind').textContent = sp.kind;
  $('#side-body').textContent = sp.body;
  const link = $('#side-link');
  if(sp.link){ link.style.display=''; link.href = sp.link; }
  else link.style.display='none';
  open($('#sideoverlay'));
});

/* résumé */
function showResume(){
  foundSecret('boat');
  $('#resumebody').innerHTML = C.RESUME_HTML;
  open($('#resumeoverlay'));
}

/* ---------------- fade helper ------------------------------------ */
const fadeEl = $('#fade');
function fade(on, fast){
  fadeEl.classList.toggle('fast', !!fast);
  fadeEl.classList.toggle('on', on);
}

/* ---------------- travel: space -> planet ------------------------- */
const panel = $('#panel'), panelScroll = $('#panel-scroll'), panelInner = $('#panel-inner');
const orbitBtn = $('#orbitbtn'), galaxyBackBtn = $('#galaxybackbtn');

U.on('onTravel', id => {
  fade(true, true);
  setTimeout(()=> landOn(id), 520);
});

function landOn(id){
  const p = C.PROJECTS.find(q=>q.id===id);
  currentProject = p;
  mode = 'planet';
  scene = window.Planets.create(id, { onBoat: showResume });
  buildPanel(p);
  state.visited.add(id); persist();
  A.setScene(id); A.setRichness(progress()); A.thump();
  fade(false, true);
  hideBubbles();
  document.body.classList.add('on-planet');
  panel.classList.add('visible');
  orbitBtn.classList.add('visible');
  mapBtn.classList.add('visible');
  whisper(p.rule, 7);
  panelScroll.scrollTop = 0;
}

function buildPanel(p){
  const skillNames = p.skills.map(id => (C.SKILLS.find(s=>s.id===id)||{name:id}).name);
  const next = C.PROJECTS.find(q=>!state.visited.has(q.id) && q.id!==p.id)
            || C.PROJECTS[(C.PROJECTS.findIndex(q=>q.id===p.id)+1)%C.PROJECTS.length];
  panelInner.innerHTML = `
    <div class="p-world">${p.world}</div>
    <h1>${p.name}</h1>
    <div class="p-tag">${p.tagline}</div>
    <div class="p-role">${p.kind} · ${p.role}</div>
    <div class="p-rule">${p.rule}</div>
    <div class="p-skills">${skillNames.map(n=>`<span>${n}</span>`).join('')}</div>
    ${p.sections.map(([t,...paras]) =>
      `<section><h2>${t}</h2>${paras.map(x=>`<p>${x}</p>`).join('')}</section>`).join('')}
    ${p.rain ? `<section><h2>psst</h2><p><i>It's still raining out there. Rain can be guided, ponds can be filled, and paper boats sometimes carry letters.</i></p></section>` : ''}
    <div class="launchers">
      <button id="launch-next" type="button">discover another world → ${next.name}</button>
      <div class="next-label">${next.world} · ${next.tagline}</div>
      <button id="launch-orbit" type="button">return to orbit</button>
    </div>`;
  $('#launch-orbit').addEventListener('click', returnToOrbit);
  $('#launch-next').addEventListener('click', ()=> hopTo(next.id));
}

function returnToOrbit(){
  if(mode!=='planet') return;
  fade(true, true);
  panel.classList.remove('visible');
  orbitBtn.classList.remove('visible');
  setTimeout(()=>{
    if(scene){ scene.destroy(); scene=null; }
    mode = 'space';
    document.body.classList.remove('on-planet');
    A.setScene('space');
    fade(false, true);
    U.resetCam(false);          // slow pull back into orbit
    maybeInviteFlower();
  }, 500);
}

function hopTo(id){
  /* planet -> planet without the full orbit return */
  fade(true, true);
  panel.classList.remove('visible');
  setTimeout(()=>{
    if(scene){ scene.destroy(); scene=null; }
    landOn(id);
    const p = C.PROJECTS.find(q=>q.id===id);
    U.setCam(p.pos[0], p.pos[1], 6.5);   // so the later pull-back starts here
  }, 500);
}
orbitBtn.addEventListener('click', returnToOrbit);

/* ---------------- the hidden galaxy -------------------------------- */
function goGalaxy(){
  if(mode==='galaxy') return;
  foundSecret('galaxy');
  fade(true, true);
  const wasPlanet = mode==='planet';
  setTimeout(()=>{
    if(wasPlanet){
      if(scene){ scene.destroy(); scene=null; }
      panel.classList.remove('visible');
      orbitBtn.classList.remove('visible');
      U.resetCam(true);
    }
    mode='galaxy'; U.mode='galaxy';
    hideBubbles();
    document.body.classList.remove('on-planet');
    A.setScene('galaxy');
    galaxyBackBtn.classList.add('visible');
    fade(false, true);
    whisper('you turned the telescope around. behind you, all along: everything I make for no reason but love.', 8);
  }, 500);
}
U.on('onTelescope', goGalaxy);
galaxyBackBtn.addEventListener('click', () => {
  fade(true, true);
  galaxyBackBtn.classList.remove('visible');
  setTimeout(()=>{
    mode='space'; U.mode='sky';
    A.setScene('space');
    fade(false, true);
  }, 500);
});

/* ---------------- star map (recruiter path) ------------------------ */
const mapBtn = $('#mapbtn');
mapBtn.addEventListener('click', () => { buildMap(); open($('#mapoverlay')); });
function buildMap(){
  $('#maplist').innerHTML = C.PROJECTS.map(p=>`
    <li><button data-id="${p.id}">
      <span class="pname">${p.name}${state.visited.has(p.id)?'<span class="visited">✶ visited</span>':''}</span>
      <span class="pline">${p.kind} — ${p.tagline}</span>
      <span class="pskills">${p.skills.map(id=>(C.SKILLS.find(s=>s.id===id)||{name:id}).name).join(' · ')}</span>
    </button></li>`).join('');
  $('#maplist').querySelectorAll('button').forEach(b =>
    b.addEventListener('click', ()=>{ closeOverlays(); travelFromAnywhere(b.dataset.id); }));
}
function travelFromAnywhere(id){
  if(mode==='planet'){ hopTo(id); return; }
  if(mode==='galaxy'){
    mode='space'; U.mode='sky'; galaxyBackBtn.classList.remove('visible'); A.setScene('space');
  }
  U.travelToId(id);
}
$('#map-resume').addEventListener('click', ()=>{ showResume(); });
$('#map-galaxy').addEventListener('click', ()=>{ closeOverlays(); goGalaxy(); });
$('#map-flower').addEventListener('click', ()=> openFlowerMaker());

/* ---------------- artifacts travel --------------------------------- */
/* (handled inside universe.js via onTravel) */

/* ---------------- starflowers -------------------------------------- */
const PETAL_COLORS = ['#E8A9A0','#E8C87E','#B79FE8','#8FCBB7','#9FD68A','#7FB6E8'];
let petals = [], petalColor = PETAL_COLORS[0];
const fc = $('#flowercanvas'), fctx = fc.getContext('2d');

function openFlowerMaker(){
  petals = [];
  buildSwatches();
  drawFlowerMaker();
  open($('#floweroverlay'));
}
function buildSwatches(){
  const w = $('#petalswatches');
  w.innerHTML = '';
  PETAL_COLORS.forEach(c=>{
    const b=document.createElement('button');
    b.style.background=c; b.type='button';
    b.setAttribute('aria-label','petal colour '+c);
    if(c===petalColor) b.classList.add('sel');
    b.addEventListener('click',()=>{ petalColor=c; buildSwatches(); });
    w.appendChild(b);
  });
}
function drawFlowerMaker(){
  fctx.clearRect(0,0,fc.width,fc.height);
  const cx=fc.width/2, cy=fc.height/2;
  /* faint guide */
  fctx.strokeStyle='rgba(244,237,218,0.15)';
  fctx.setLineDash([3,6]);
  fctx.beginPath(); fctx.arc(cx,cy,60,0,Math.PI*2); fctx.stroke();
  fctx.setLineDash([]);
  for(const p of petals){
    fctx.save(); fctx.translate(cx,cy); fctx.rotate(p.a);
    fctx.fillStyle=p.c;
    fctx.beginPath(); fctx.ellipse(46,0,34,16,0,0,Math.PI*2); fctx.fill();
    fctx.restore();
  }
  fctx.fillStyle='#F6EBC8';
  fctx.beginPath(); fctx.arc(cx,cy,14,0,Math.PI*2); fctx.fill();
  if(petals.length===0){
    fctx.fillStyle='rgba(244,237,218,0.4)';
    fctx.font='italic 15px Cormorant Garamond, serif';
    fctx.textAlign='center';
    fctx.fillText('tap around the centre', cx, cy+90);
  }
  $('#flower-plant').disabled = petals.length < 3;
}
fc.addEventListener('pointerdown', e=>{
  const r = fc.getBoundingClientRect();
  const x = (e.clientX-r.left)*(fc.width/r.width) - fc.width/2;
  const y = (e.clientY-r.top)*(fc.height/r.height) - fc.height/2;
  if(petals.length>=12) return;
  petals.push({ a:Math.atan2(y,x), c:petalColor });
  A.chime(petals.length%6, 0.04, 1.6);
  drawFlowerMaker();
});
$('#flower-clear').addEventListener('click', ()=>{ petals=[]; drawFlowerMaker(); });
$('#flower-plant').addEventListener('click', ()=>{
  const f = {
    x: 0.06+Math.random()*0.88,
    y: Math.random()<0.7 ? 0.03+Math.random()*0.10 : 0.56+Math.random()*0.10,
    c: petals[petals.length-1].c,
    n: Math.min(9, Math.max(4, petals.length)),
    r: 6+Math.random()*2.5
  };
  state.flowers.push(f); state.planted = true; persist();
  U.addFlower(f);
  closeOverlays();
  A.chime(6,0.06,3);
  whisper('your starflower is planted. it will glow here for every traveller after you.', 7);
});
function maybeInviteFlower(){
  if(state.planted || state.visited.size < C.PROJECTS.length) return;
  setTimeout(()=>{
    if(mode==='space' && !anyOverlayOpen()){
      whisper('you have seen every world I\'ve made. before you go — would you leave a flower?', 8);
      setTimeout(()=>{ if(mode==='space' && !anyOverlayOpen()) openFlowerMaker(); }, 5000);
    }
  }, 2500);
}

/* ---------------- sound --------------------------------------------- */
const soundBtn = $('#soundbtn');
let woken = false;
function wake(){                       /* audio can only start on gesture */
  if(woken) return;
  woken = true;
}
soundBtn.addEventListener('click', ()=>{
  const on = !A.enabled;
  A.setEnabled(on);
  A.setRichness(progress());
  soundBtn.textContent = on ? 'sound is awake' : 'sound is sleeping';
  soundBtn.classList.toggle('active', on);
  soundBtn.setAttribute('aria-pressed', String(on));
});

/* ---------------- keyboard ------------------------------------------- */
window.addEventListener('keydown', e=>{
  if(e.key==='Escape'){
    if(anyOverlayOpen()){ closeOverlays(); return; }
    if(mode==='planet') returnToOrbit();
    else if(mode==='galaxy') galaxyBackBtn.click();
  }
  if(e.key==='m' || e.key==='M'){ buildMap(); open($('#mapoverlay')); }
});

/* ---------------- boot ------------------------------------------------ */
U.on('progress', progress);
U.on('isVisited', id => state.visited.has(id));
U.loadFlowers(state.flowers);
A.setRichness(progress());

resize();

/* welcome whispers */
setTimeout(()=> whisper(C.WELCOME[0], 5.5), 1800);
setTimeout(()=> whisper(C.WELCOME[1], 5.5), 9500);
/* the star map appears once curiosity has had first refusal */
setTimeout(()=> mapBtn.classList.add('visible'), 14000);

/* ---------------- the loop -------------------------------------------- */
let last = performance.now();
function frame(now){
  const dt = Math.max(0, Math.min(0.05,(now-last)/1000));
  last = now; time += dt;
  A.update(dt);
  if(mode==='planet' && scene){
    scene.update(dt, scenePointer());
    scene.draw(ctx, W, H);
  } else {
    U.update(dt, pointer);
    U.draw(ctx);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
