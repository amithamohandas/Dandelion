/* =================================================================
   UNIVERSE — the floating observatory and the sky around it.
   Planets, skill constellations, a draggable moon, shooting stars,
   orbiting artifacts, fireflies, and a hidden galaxy behind you.
   ================================================================= */
window.Universe = (() => {
  const C = window.CONTENT;
  const TAU = Math.PI * 2;
  const rand = (a,b) => a + Math.random()*(b-a);
  const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
  const ease = t => t<0.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W=0, H=0, time=0;
  let mode = 'sky';                    // 'sky' | 'galaxy'
  let inputLocked = false;

  /* camera: cx,cy = world point (normalised) at screen centre */
  const cam = { x:0.5, y:0.5, z:1 };
  let flight = null;                   // {to:{x,y,z}, from:{...}, t, dur, cb}
  let drift = { x:0, y:0 };            // pointer parallax

  /* callbacks wired by main.js */
  const cb = {
    onTravel:()=>{}, onTelescope:()=>{}, onPerson:()=>{},
    onShootingStar:()=>{}, onFireflySecret:()=>{}, onEclipseNote:()=>{},
    onEclipse:()=>{}, onSideProject:()=>{}, onHover:()=>{},
    progress:()=>0, isVisited:()=>false
  };

  /* ------------- world furniture -------------------------------- */
  const OBS = { x:0.5, y:0.80 };                 // observatory island centre
  const LANTERN = { x:0.5, y:0.20 };             // the bright lantern star
  const MOON_HOME = { x:0.92, y:0.21 };
  const moon = { x:MOON_HOME.x, y:MOON_HOME.y, held:false, eclipse:0 };
  let eclipseNoted = false;

  let stars=[], clouds=[], fireflies=[], flowers=[], satellites=[];
  let shooting = null, shootTimer = 12;
  let goldenFly = null;

  /* planets get live references to their content entries */
  const planets = C.PROJECTS.map(p => ({ ...p, bob: rand(0,TAU), spin: rand(0,TAU), pulse:-99 }));

  /* skills -> which planets they light up */
  const skillLinks = {};
  for(const s of C.SKILLS) skillLinks[s.id] = C.PROJECTS.filter(p => p.skills.includes(s.id)).map(p => p.id);
  const skills = C.SKILLS.map(s => ({ ...s, hot:0 }));

  /* artifacts orbit the observatory */
  const artifacts = C.ARTIFACTS.map((a,i) => ({
    ...a, ang: i/C.ARTIFACTS.length*TAU, spd: 0.05 + i*0.004, bob: rand(0,TAU)
  }));

  /* hidden galaxy furniture */
  const gal = {
    stars: [], swirls: C.SIDE_PROJECTS.map((sp,i) => ({
      ...sp, x: 0.18 + i*0.21, y: 0.30 + (i%2)*0.22, rot: rand(0,TAU), hot:0
    }))
  };

  /* ------------- setup ------------------------------------------ */
  function resize(w,h){
    W=w; H=h;
    stars = [];
    const n = Math.round(W*H/9000);
    for(let i=0;i<n;i++) stars.push({
      x:Math.random(), y:Math.random()*0.75, r:rand(0.4,1.7),
      tw:rand(0,TAU), spd:rand(0.5,1.6), deep:Math.random()<0.4
    });
    clouds = [];
    for(let i=0;i<6;i++) clouds.push({
      x:Math.random(), y:rand(0.08,0.55), w:rand(0.10,0.22), h:rand(0.02,0.045),
      v:rand(0.0016,0.0045)*(Math.random()<0.5?-1:1), a:rand(0.05,0.12)
    });
    if(gal.stars.length===0){
      for(let i=0;i<260;i++){
        const t = rand(0,TAU), r = Math.pow(Math.random(),0.6);
        gal.stars.push({
          a:t, r, sz:rand(0.4,1.5), tw:rand(0,TAU),
          band: Math.random()<0.6
        });
      }
    }
  }

  function loadFlowers(stored){
    flowers = C.FLOWER_SEEDS.concat(stored||[]).map(f => ({...f, sway:rand(0,TAU)}));
  }
  function addFlower(f){ flowers.push({...f, sway:rand(0,TAU), fresh:time}); }

  /* ------------- coordinates ------------------------------------ */
  function w2s(nx, ny){
    return [ (nx - cam.x - drift.x)*W*cam.z + W/2,
             (ny - cam.y - drift.y)*H*cam.z + H/2 ];
  }
  function s2w(px, py){
    return [ (px - W/2)/(W*cam.z) + cam.x + drift.x,
             (py - H/2)/(H*cam.z) + cam.y + drift.y ];
  }
  function planetR(){ return Math.min(W,H)*0.052; }

  /* ------------- flight ------------------------------------------ */
  function flyTo(target, dur, onArrive){
    flight = { from:{...cam}, to:target, t:0, dur: reduced? dur*0.4 : dur, cb:onArrive };
    inputLocked = true;
  }
  function resetCam(instant){
    if(instant){ cam.x=0.5; cam.y=0.5; cam.z=1; flight=null; inputLocked=false; }
    else flyTo({x:0.5,y:0.5,z:1}, 1.8, ()=>{ inputLocked=false; });
  }

  /* ------------- update ------------------------------------------ */
  function update(dt, pointer){
    time += dt;
    const prog = cb.progress();

    if(flight){
      flight.t += dt/flight.dur;
      const k = ease(clamp(flight.t,0,1));
      cam.x = flight.from.x + (flight.to.x-flight.from.x)*k;
      cam.y = flight.from.y + (flight.to.y-flight.from.y)*k;
      cam.z = flight.from.z + (flight.to.z-flight.from.z)*k;
      if(flight.t>=1){ const f=flight; flight=null; if(f.cb) f.cb(); }
    } else if(!reduced && pointer.has){
      const tx = clamp(pointer.x/W - 0.5,-0.5,0.5)*0.012, ty = clamp(pointer.y/H - 0.5,-0.5,0.5)*0.008;
      drift.x += (tx-drift.x)*Math.min(1,dt*0.8);
      drift.y += (ty-drift.y)*Math.min(1,dt*0.8);
    }

    for(const c of clouds){
      c.x += c.v*dt;
      if(c.x < -0.3) c.x = 1.3; if(c.x > 1.3) c.x = -0.3;
    }

    /* moon: hold, or drift home */
    if(!moon.held && mode==='sky'){
      moon.x += (MOON_HOME.x-moon.x)*Math.min(1,dt*0.4);
      moon.y += (MOON_HOME.y-moon.y)*Math.min(1,dt*0.4);
    }
    const dl = Math.hypot(moon.x-LANTERN.x, (moon.y-LANTERN.y)*(H/W));
    const target = dl < 0.055 ? 1 : 0;
    moon.eclipse += (target-moon.eclipse)*Math.min(1,dt*1.6);
    if(moon.eclipse > 0.75 && !eclipseNoted){ eclipseNoted = true; cb.onEclipse(); }

    /* shooting stars */
    if(mode==='sky' && !shooting){
      shootTimer -= dt;
      if(shootTimer<=0){
        shootTimer = rand(16,38);
        const fromLeft = Math.random()<0.5;
        shooting = {
          x: fromLeft? -0.05:1.05, y: rand(0.05,0.3),
          vx: (fromLeft?1:-1)*rand(0.16,0.24), vy: rand(0.03,0.07),
          life: 0, caught:false
        };
      }
    }
    if(shooting){
      shooting.life += dt;
      shooting.x += shooting.vx*dt; shooting.y += shooting.vy*dt;
      if(shooting.caught || shooting.x<-0.1 || shooting.x>1.1 || shooting.life>8) shooting=null;
    }

    /* fireflies wake with progress */
    const wantFlies = prog>0.25 ? Math.round(6+prog*10) : 0;
    while(fireflies.length < wantFlies){
      const f = { x:rand(0.2,0.8), y:rand(0.72,0.95), vx:0, vy:0,
                  ph:rand(0,TAU), bl:rand(0.7,1.7), golden:false };
      fireflies.push(f);
    }
    if(!goldenFly && fireflies.length>5){
      goldenFly = fireflies[2]; goldenFly.golden = true;
    }
    for(const f of fireflies){
      f.vx += Math.sin(time*0.6*f.bl+f.ph)*0.010*dt;
      f.vy += Math.cos(time*0.5*f.bl+f.ph*1.6)*0.007*dt;
      f.vx*=0.98; f.vy*=0.98;
      f.x+=f.vx*dt*(reduced?0.3:1); f.y+=f.vy*dt*(reduced?0.3:1);
      f.x = clamp(f.x, 0.05, 0.95);
      f.y = clamp(f.y, 0.66, 0.97);
    }

    /* satellites cross when the universe is quite awake */
    if(prog>0.5 && satellites.length<1 && Math.random()<dt*0.02){
      satellites.push({ x:-0.05, y:rand(0.1,0.4), v:rand(0.02,0.035), tilt:rand(-0.2,0.2) });
    }
    for(let i=satellites.length-1;i>=0;i--){
      satellites[i].x += satellites[i].v*dt;
      if(satellites[i].x>1.1) satellites.splice(i,1);
    }

    for(const a of artifacts) a.ang += a.spd*dt*(reduced?0.4:1);
    for(const s of skills) s.hot = Math.max(0, s.hot - dt*1.6);
    for(const s of gal.swirls) s.hot = Math.max(0, s.hot - dt*1.6);
  }

  /* ================================================================
     DRAWING
     ================================================================ */
  function draw(ctx){
    if(mode==='galaxy'){ drawGalaxy(ctx); return; }
    const prog = cb.progress();
    const dark = moon.eclipse;

    /* sky */
    const g = ctx.createLinearGradient(0,0,0,H);
    const dim = 1 - dark*0.55;
    g.addColorStop(0, `rgb(${9*dim|0},${14*dim|0},${40*dim|0})`);
    g.addColorStop(0.55, `rgb(${17*dim|0},${24*dim|0},${58*dim|0})`);
    g.addColorStop(1, `rgb(${30*dim|0},${34*dim|0},${72*dim|0})`);
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

    /* soft nebulae, warmer as the universe wakes */
    nebula(ctx, 0.22, 0.28, 0.34, `rgba(120,90,180,${0.05+prog*0.04})`);
    nebula(ctx, 0.75, 0.18, 0.30, `rgba(220,160,110,${0.04+prog*0.05})`);
    nebula(ctx, 0.52, 0.55, 0.4, `rgba(90,140,190,${0.03+prog*0.03})`);

    /* stars */
    for(const s of stars){
      const par = s.deep? 0.4 : 1;                       // depth parallax
      const [x,y] = w2s(0.5+(s.x-0.5)*par + drift.x*(1-par), 0.5+(s.y-0.5)*par + drift.y*(1-par));
      if(x<-8||x>W+8||y<-8||y>H+8) continue;
      const tw = reduced? 0.8 : 0.55+0.45*Math.sin(time*s.spd+s.tw);
      const a = (0.28+prog*0.5)*tw + dark*0.3;
      ctx.fillStyle = `rgba(244,240,222,${clamp(a,0,1)})`;
      ctx.beginPath(); ctx.arc(x,y,s.r*(0.8+prog*0.35),0,TAU); ctx.fill();
    }

    drawFlowersLayer(ctx);
    drawSkills(ctx);
    drawLantern(ctx, dark);
    if(dark>0.35) drawEclipseNotes(ctx, dark);
    for(const p of planets) drawPlanet(ctx,p);
    drawMoon(ctx);
    if(shooting) drawShooting(ctx);
    for(const sat of satellites) drawSatellite(ctx,sat);
    drawClouds(ctx, dark);
    drawObservatory(ctx, prog);
    drawArtifacts(ctx);
    drawFireflies(ctx, prog);

    if(dark>0.02){                                       // eclipse dusk veil
      ctx.fillStyle = `rgba(3,5,16,${dark*0.28})`;
      ctx.fillRect(0,0,W,H);
    }
  }

  function nebula(ctx,nx,ny,nr,color){
    const [x,y]=w2s(nx,ny); const r=nr*Math.min(W,H)*cam.z;
    const rg=ctx.createRadialGradient(x,y,0,x,y,r);
    rg.addColorStop(0,color); rg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=rg; ctx.fillRect(x-r,y-r,r*2,r*2);
  }

  function drawClouds(ctx, dark){
    for(const c of clouds){
      const [x,y]=w2s(c.x,c.y);
      const rw=c.w*W*cam.z, rh=c.h*H*cam.z;
      const rg=ctx.createRadialGradient(x,y,0,x,y,rw);
      rg.addColorStop(0,`rgba(190,200,235,${c.a*(1-dark*0.7)})`);
      rg.addColorStop(1,'rgba(190,200,235,0)');
      ctx.save(); ctx.translate(x,y); ctx.scale(1,rh/rw); ctx.translate(-x,-y);
      ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(x,y,rw,0,TAU); ctx.fill();
      ctx.restore();
    }
  }

  /* ---- the lantern star (eclipse target) ------------------------ */
  function drawLantern(ctx, dark){
    const [x,y]=w2s(LANTERN.x,LANTERN.y);
    const r = 5*cam.z, glow = 1-dark*0.85;
    const rg=ctx.createRadialGradient(x,y,0,x,y,r*14);
    rg.addColorStop(0,`rgba(240,214,150,${0.5*glow})`);
    rg.addColorStop(0.35,`rgba(240,214,150,${0.12*glow})`);
    rg.addColorStop(1,'rgba(240,214,150,0)');
    ctx.fillStyle=rg; ctx.fillRect(x-r*14,y-r*14,r*28,r*28);
    ctx.fillStyle=`rgba(248,236,200,${0.5+0.5*glow})`;
    ctx.beginPath(); ctx.arc(x,y,r*(0.9+glow*0.35),0,TAU); ctx.fill();
    ctx.strokeStyle=`rgba(248,236,200,${0.6*glow})`; ctx.lineWidth=0.9;
    const L=r*4.4*glow + r;
    ctx.beginPath();
    ctx.moveTo(x-L,y); ctx.lineTo(x+L,y); ctx.moveTo(x,y-L); ctx.lineTo(x,y+L);
    ctx.stroke();
  }

  function drawMoon(ctx){
    const [x,y]=w2s(moon.x,moon.y);
    const r = Math.min(W,H)*0.032*cam.z;
    const rg=ctx.createRadialGradient(x,y,0,x,y,r*3);
    rg.addColorStop(0,'rgba(235,230,215,0.28)'); rg.addColorStop(1,'rgba(235,230,215,0)');
    ctx.fillStyle=rg; ctx.fillRect(x-r*3,y-r*3,r*6,r*6);
    ctx.fillStyle='#E9E2CE';
    ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.fill();
    ctx.fillStyle='rgba(150,145,130,0.35)';
    for(const [cx,cy,cr] of [[-0.3,-0.2,0.2],[0.25,0.15,0.16],[-0.05,0.4,0.12],[0.35,-0.35,0.1]]){
      ctx.beginPath(); ctx.arc(x+cx*r,y+cy*r,cr*r,0,TAU); ctx.fill();
    }
    if(moon.held){
      ctx.strokeStyle='rgba(244,237,218,0.35)'; ctx.setLineDash([2,5]);
      ctx.beginPath(); ctx.arc(x,y,r+6,0,TAU); ctx.stroke(); ctx.setLineDash([]);
    }
  }

  function drawEclipseNotes(ctx, dark){
    const a = (dark-0.35)/0.65;
    C.ECLIPSE_NOTES.forEach((n,i) => {
      const ang = -Math.PI*0.85 + i/(C.ECLIPSE_NOTES.length-1)*Math.PI*0.7;
      const [x,y]=w2s(LANTERN.x+Math.cos(ang)*0.20, LANTERN.y+Math.sin(ang)*0.30+0.12);
      ctx.strokeStyle=`rgba(232,200,126,${a*0.8})`;
      ctx.lineWidth=1; ctx.setLineDash([2,3]);
      ctx.beginPath(); ctx.arc(x,y,7,0,TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=`rgba(232,200,126,${a*(0.5+0.4*Math.sin(time*2+i))})`;
      ctx.beginPath(); ctx.arc(x,y,2.4,0,TAU); ctx.fill();
    });
  }
  function eclipseNotePos(i){
    const ang = -Math.PI*0.85 + i/(C.ECLIPSE_NOTES.length-1)*Math.PI*0.7;
    return w2s(LANTERN.x+Math.cos(ang)*0.20, LANTERN.y+Math.sin(ang)*0.30+0.12);
  }

  function drawShooting(ctx){
    const [x,y]=w2s(shooting.x,shooting.y);
    const dx=-shooting.vx*W*0.5, dy=-shooting.vy*H*0.5;
    const grad=ctx.createLinearGradient(x,y,x+dx,y+dy);
    grad.addColorStop(0,'rgba(255,240,200,0.95)'); grad.addColorStop(1,'rgba(255,240,200,0)');
    ctx.strokeStyle=grad; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+dx,y+dy); ctx.stroke();
    ctx.fillStyle='rgba(255,246,220,1)';
    ctx.beginPath(); ctx.arc(x,y,3,0,TAU); ctx.fill();
  }

  function drawSatellite(ctx,s){
    const [x,y]=w2s(s.x,s.y);
    ctx.save(); ctx.translate(x,y); ctx.rotate(s.tilt);
    ctx.fillStyle='rgba(210,215,235,0.8)';
    ctx.fillRect(-2,-2,4,4);
    ctx.fillStyle='rgba(140,170,230,0.7)';
    ctx.fillRect(-9,-1.2,5,2.4); ctx.fillRect(4,-1.2,5,2.4);
    ctx.restore();
  }

  /* ---- skill constellations ------------------------------------- */
  function drawSkills(ctx){
    const prog = cb.progress();
    const u = Math.min(W,H)*0.022;
    for(const s of skills){
      const base = 0.10 + prog*0.08 + s.hot*0.55;
      const pts = s.pts.map(([px,py]) => w2s(s.pos[0]+px*u/W, s.pos[1]+py*u/H));
      ctx.strokeStyle=`rgba(244,237,218,${base})`;
      ctx.lineWidth=0.8;
      ctx.beginPath();
      pts.forEach(([x,y],i)=> i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.stroke();
      for(const [x,y] of pts){
        ctx.fillStyle=`rgba(244,237,218,${base+0.25})`;
        ctx.beginPath(); ctx.arc(x,y,1.5+s.hot*1.2,0,TAU); ctx.fill();
      }
      /* when hot, reach toward the planets this skill built */
      if(s.hot>0.05){
        for(const pid of skillLinks[s.id]){
          const p = planets.find(q=>q.id===pid);
          const [x1,y1]=pts[0], [x2,y2]=w2s(p.pos[0],p.pos[1]);
          ctx.strokeStyle=`rgba(232,200,126,${s.hot*0.4})`;
          ctx.lineWidth=0.8; ctx.setLineDash([1,5]);
          ctx.beginPath(); ctx.moveTo(x1,y1);
          ctx.quadraticCurveTo((x1+x2)/2+(y1-y2)*0.15,(y1+y2)/2+(x2-x1)*0.15,x2,y2);
          ctx.stroke(); ctx.setLineDash([]);
          p.pulse = time;
        }
      }
    }
  }

  /* ---- planets ---------------------------------------------------- */
  function drawPlanet(ctx,p){
    const R = planetR()*cam.z;
    const bob = reduced? 0 : Math.sin(time*0.5+p.bob)*3;
    const [x0,y] = w2s(p.pos[0],p.pos[1]);
    const x = x0, yy = y+bob;
    const pulse = Math.max(0, 1-(time-p.pulse)*1.2);
    const visited = cb.isVisited(p.id);

    /* atmosphere glow */
    const rg=ctx.createRadialGradient(x,yy,R*0.6,x,yy,R*2.4);
    rg.addColorStop(0, hexA(p.hue, 0.20+pulse*0.25));
    rg.addColorStop(1, hexA(p.hue, 0));
    ctx.fillStyle=rg; ctx.fillRect(x-R*2.4,yy-R*2.4,R*4.8,R*4.8);

    ctx.save();
    ctx.translate(x,yy);
    ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.clip();
    const body=ctx.createLinearGradient(-R,-R,R,R);
    body.addColorStop(0, shade(p.hue, 0.45));
    body.addColorStop(0.55, shade(p.hue, -0.15));
    body.addColorStop(1, shade(p.hue, -0.55));
    ctx.fillStyle=body; ctx.fillRect(-R,-R,R*2,R*2);
    planetDetail(ctx, p, R);
    /* soft terminator shadow */
    const sh=ctx.createRadialGradient(R*0.5,-R*0.4,R*0.2,0,0,R*1.4);
    sh.addColorStop(0,'rgba(255,255,255,0.10)'); sh.addColorStop(0.55,'rgba(0,0,0,0)');
    sh.addColorStop(1,'rgba(5,8,24,0.55)');
    ctx.fillStyle=sh; ctx.fillRect(-R,-R,R*2,R*2);
    ctx.restore();

    planetAround(ctx, p, x, yy, R);

    if(visited){
      ctx.fillStyle='rgba(232,200,126,0.9)';
      star5(ctx, x+R*0.85, yy-R*0.85, 3.4);
    }
  }

  /* details painted inside the planet disc */
  function planetDetail(ctx,p,R){
    ctx.lineWidth = Math.max(1, R*0.05);
    if(p.id==='brickwright'){
      ctx.strokeStyle='rgba(90,60,20,0.35)';
      for(let i=-2;i<=2;i++){
        const yy=i*R*0.4;
        ctx.beginPath(); ctx.moveTo(-R,yy); ctx.lineTo(R,yy); ctx.stroke();
        for(let xx=-R;xx<R;xx+=R*0.5){
          ctx.beginPath(); ctx.moveTo(xx+(i%2?R*0.25:0),yy); ctx.lineTo(xx+(i%2?R*0.25:0),yy-R*0.4); ctx.stroke();
        }
      }
      ctx.fillStyle='rgba(255,235,180,0.5)';
      for(let i=-1;i<=1;i++){ ctx.beginPath(); ctx.arc(i*R*0.42,-R*0.72,R*0.08,0,TAU); ctx.fill(); }
    }
    else if(p.id==='ripple'){
      const ph=(time*0.5)%1;
      for(let i=0;i<3;i++){
        const rr=(((ph+i/3)%1+1)%1)*R*1.1;
        ctx.strokeStyle=`rgba(230,245,255,${0.4*(1-rr/(R*1.1))})`;
        ctx.beginPath(); ctx.arc(-R*0.15,R*0.1,rr,0,TAU); ctx.stroke();
      }
      ctx.fillStyle='rgba(240,250,255,0.8)';
      ctx.beginPath(); ctx.arc(-R*0.15,R*0.1,R*0.06,0,TAU); ctx.fill();
    }
    else if(p.id==='lumenfield'){
      const a1=time*0.4, spread=0.5;
      for(const base of [a1, a1+2.4]){
        ctx.fillStyle='rgba(240,230,200,0.14)';
        ctx.beginPath(); ctx.moveTo(0,R*0.25);
        ctx.arc(0,R*0.25,R*1.15,base,base+spread); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle='rgba(255,244,210,0.85)';
      for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc((i-1)*R*0.4,R*0.35,R*0.05,0,TAU); ctx.fill(); }
    }
    else if(p.id==='wayfinder'){
      ctx.strokeStyle='rgba(255,255,255,0.28)';
      ctx.beginPath(); ctx.moveTo(-R,R*0.3); ctx.bezierCurveTo(-R*0.3,R*0.1,R*0.2,R*0.55,R,R*0.25); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-R*0.7,R); ctx.bezierCurveTo(-R*0.4,R*0.2,R*0.3,-R*0.1,R*0.5,-R); ctx.stroke();
      ctx.setLineDash([2,3]);
      ctx.beginPath(); ctx.moveTo(-R,-R*0.25); ctx.bezierCurveTo(0,-R*0.4,R*0.2,0,R,-R*0.15); ctx.stroke();
      ctx.setLineDash([]);
    }
    else if(p.id==='seedling'){
      ctx.strokeStyle='rgba(240,255,225,0.5)';
      ctx.lineWidth=Math.max(1,R*0.06);
      for(let i=0;i<3;i++){
        const bx=(i-1)*R*0.5, sw=Math.sin(time+i*2)*R*0.08;
        ctx.beginPath(); ctx.moveTo(bx,R);
        ctx.quadraticCurveTo(bx+sw,R*0.2,bx+sw*2,-R*0.2-i*R*0.15);
        ctx.stroke();
        ctx.fillStyle='rgba(250,255,235,0.6)';
        ctx.beginPath(); ctx.arc(bx+sw*2,-R*0.2-i*R*0.15,R*0.07,0,TAU); ctx.fill();
      }
    }
    else if(p.id==='tinkerbloom'){
      const gl = 0.3+0.25*Math.sin(time*1.5);
      ctx.strokeStyle=`rgba(255,200,130,${gl+0.25})`;
      ctx.lineWidth=Math.max(1,R*0.045);
      ctx.beginPath(); ctx.moveTo(-R,0); ctx.lineTo(-R*0.3,0); ctx.lineTo(-R*0.1,R*0.3); ctx.lineTo(R*0.4,R*0.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-R*0.5,-R); ctx.lineTo(-R*0.5,-R*0.3); ctx.lineTo(R*0.1,-R*0.3); ctx.lineTo(R*0.1,R*0.05); ctx.lineTo(R,R*0.05); ctx.stroke();
      ctx.fillStyle=`rgba(255,220,150,${gl+0.4})`;
      for(const [jx,jy] of [[-0.3,0],[0.1,-0.3],[0.1,0.05],[-0.1,0.3]]){
        ctx.beginPath(); ctx.arc(jx*R,jy*R,R*0.06,0,TAU); ctx.fill();
      }
    }
  }

  /* details floating around the planet */
  function planetAround(ctx,p,x,y,R){
    if(p.id==='brickwright'){
      for(let i=0;i<3;i++){
        const a=time*0.3+i*2.1, rr=R*1.5+i*R*0.25;
        const bx=x+Math.cos(a)*rr, by=y+Math.sin(a)*rr*0.35;
        ctx.save(); ctx.translate(bx,by); ctx.rotate(a+i);
        ctx.fillStyle=hexA(p.hue,0.85);
        ctx.fillRect(-3.5,-2.2,7,4.4);
        ctx.fillRect(-2,-3.6,1.8,1.6); ctx.fillRect(0.6,-3.6,1.8,1.6);
        ctx.restore();
      }
    } else if(p.id==='wayfinder'){
      const cx=x-R*0.5, cy=y-R*1.55;
      ctx.fillStyle='rgba(200,210,230,0.65)';
      for(const [ox,or_] of [[-8,7],[0,9],[9,6.5]]){
        ctx.beginPath(); ctx.arc(cx+ox,cy,or_,0,TAU); ctx.fill();
      }
      ctx.strokeStyle='rgba(180,210,240,0.6)'; ctx.lineWidth=1;
      for(let i=0;i<4;i++){
        const rx=cx-10+i*7, ry=cy+8+((time*40+i*13)%16);
        ctx.beginPath(); ctx.moveTo(rx,ry); ctx.lineTo(rx-1.5,ry+5); ctx.stroke();
      }
    } else if(p.id==='ripple'){
      const rr=R*(1.35+0.12*Math.sin(time*0.8));
      ctx.strokeStyle=hexA(p.hue,0.3); ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(x,y,rr,0,TAU); ctx.stroke();
    } else if(p.id==='tinkerbloom'){
      const a=time*0.5, bx=x+Math.cos(a)*R*1.5, by=y+Math.sin(a)*R*0.5-R*0.2;
      ctx.fillStyle='rgba(255,190,120,0.9)';
      ctx.beginPath(); ctx.arc(bx,by,2,0,TAU); ctx.fill();  /* the bee */
    }
  }

  /* ---- starflowers ------------------------------------------------ */
  function drawFlowersLayer(ctx){
    for(const f of flowers){
      const [x,y]=w2s(f.x,f.y);
      if(x<-20||x>W+20||y<-20||y>H+20) continue;
      const sway = reduced?0:Math.sin(time*0.7+f.sway)*1.5;
      const born = f.fresh? clamp((time-f.fresh)/2,0,1) : 1;
      drawStarflower(ctx, x+sway, y, f, born*(0.55+0.25*Math.sin(time+f.sway)));
    }
  }
  function drawStarflower(ctx,x,y,f,alpha){
    ctx.save(); ctx.translate(x,y); ctx.globalAlpha=clamp(alpha,0,1);
    const rg=ctx.createRadialGradient(0,0,0,0,0,f.r*2.6);
    rg.addColorStop(0,hexA(f.c,0.35)); rg.addColorStop(1,hexA(f.c,0));
    ctx.fillStyle=rg; ctx.fillRect(-f.r*2.6,-f.r*2.6,f.r*5.2,f.r*5.2);
    ctx.fillStyle=hexA(f.c,0.9);
    for(let i=0;i<f.n;i++){
      const a=i/f.n*TAU;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a)*f.r*0.62,Math.sin(a)*f.r*0.62,f.r*0.5,f.r*0.26,a,0,TAU);
      ctx.fill();
    }
    ctx.fillStyle='rgba(255,248,225,0.95)';
    ctx.beginPath(); ctx.arc(0,0,f.r*0.28,0,TAU); ctx.fill();
    ctx.restore(); ctx.globalAlpha=1;
  }

  /* ---- the observatory -------------------------------------------- */
  function drawObservatory(ctx, prog){
    const [x,y]=w2s(OBS.x,OBS.y);
    const S=Math.min(W,H)*0.0016*cam.z;   /* master scale */
    ctx.save(); ctx.translate(x,y); ctx.scale(S,S);
    const bobY = reduced?0:Math.sin(time*0.4)*4;
    ctx.translate(0,bobY);

    /* the floating island */
    ctx.fillStyle='#232B4E';
    ctx.beginPath();
    ctx.moveTo(-150,10);
    ctx.bezierCurveTo(-120,80,-40,120,0,124);
    ctx.bezierCurveTo(50,118,120,70,150,10);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle='#2E3A63';
    ctx.beginPath(); ctx.ellipse(0,8,152,26,0,0,TAU); ctx.fill();
    ctx.fillStyle='#3A4A72';
    ctx.beginPath(); ctx.ellipse(0,2,148,20,0,0,TAU); ctx.fill();

    /* dangling roots + a hanging lantern */
    ctx.strokeStyle='rgba(160,170,205,0.4)'; ctx.lineWidth=1.6;
    for(const rx of [-70,-20,45,95]){
      ctx.beginPath(); ctx.moveTo(rx,60+Math.abs(rx)*0.2*-0.5+40);
      ctx.quadraticCurveTo(rx+6,110,rx+2,128+Math.sin(time+rx)*3);
      ctx.stroke();
    }
    ctx.strokeStyle='rgba(200,190,150,0.5)';
    ctx.beginPath(); ctx.moveTo(120,30); ctx.lineTo(120,58); ctx.stroke();
    ctx.fillStyle=`rgba(240,210,140,${0.35+prog*0.5})`;
    ctx.beginPath(); ctx.arc(120,64,5,0,TAU); ctx.fill();

    /* the dome */
    ctx.fillStyle='#2A3358';
    ctx.fillRect(-52,-58,104,60);
    ctx.fillStyle='#33406B';
    ctx.beginPath(); ctx.arc(0,-58,52,Math.PI,0); ctx.closePath(); ctx.fill();
    /* dome slit */
    ctx.fillStyle='#1A2244';
    ctx.beginPath();
    ctx.moveTo(-8,-108); ctx.arc(0,-58,50,-Math.PI/2-0.16,-Math.PI/2+0.16); ctx.lineTo(8,-58); ctx.lineTo(-8,-58);
    ctx.closePath(); ctx.fill();

    /* the telescope, peeking from the slit toward the planets */
    ctx.save();
    ctx.translate(0,-70); ctx.rotate(-0.62 + Math.sin(time*0.15)*0.03);
    ctx.fillStyle='#B89B62';
    ctx.fillRect(-5,-46,10,48);
    ctx.fillStyle='#8F7440'; ctx.fillRect(-6.5,-52,13,8);
    ctx.restore();

    /* windows: they light up as the universe wakes */
    const win = 0.15+prog*0.8;
    ctx.fillStyle=`rgba(240,205,130,${win})`;
    for(const [wx,wy] of [[-32,-30],[0,-26],[32,-30]]){
      ctx.beginPath(); ctx.arc(wx,wy,7,0,TAU); ctx.fill();
    }
    /* door */
    ctx.fillStyle='#1E2648';
    ctx.beginPath(); ctx.arc(0,2,11,Math.PI,0); ctx.rect(-11,2,22,10); ctx.fill();

    /* the tiny astronomer on the balcony, at her own small telescope */
    ctx.save(); ctx.translate(74,-16);
    ctx.strokeStyle='#3A4A72'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(-14,14); ctx.lineTo(14,14); ctx.stroke();  /* railing */
    /* small telescope on tripod */
    ctx.strokeStyle='#B89B62'; ctx.lineWidth=3;
    ctx.save(); ctx.translate(9,-2); ctx.rotate(-0.5);
    ctx.beginPath(); ctx.moveTo(-7,0); ctx.lineTo(9,0); ctx.stroke(); ctx.restore();
    ctx.strokeStyle='#6E6046'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.moveTo(9,-2); ctx.lineTo(5,12); ctx.moveTo(9,-2); ctx.lineTo(13,12); ctx.stroke();
    /* her: dress, head, little bun, scarf in the wind */
    ctx.fillStyle='#D9A8A0';
    ctx.beginPath(); ctx.moveTo(-6,12); ctx.quadraticCurveTo(-4,-2,-1,-4); ctx.quadraticCurveTo(2,-2,3,12); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#E8C4A8';
    ctx.beginPath(); ctx.arc(0,-8,4.4,0,TAU); ctx.fill();
    ctx.fillStyle='#4A3A55';
    ctx.beginPath(); ctx.arc(-3,-11,2.6,0,TAU); ctx.fill();
    ctx.strokeStyle='#C86E62'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(-1,-2);
    ctx.quadraticCurveTo(-8+Math.sin(time*2)*2,-1,-13,-4+Math.sin(time*2.3)*2);
    ctx.stroke();
    ctx.restore();

    /* windmill: starts turning as the universe wakes */
    ctx.save(); ctx.translate(-98,-4);
    ctx.strokeStyle='#3E4C77'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(0,10); ctx.lineTo(0,-34); ctx.stroke();
    ctx.save(); ctx.translate(0,-34);
    ctx.rotate(reduced? 0.6 : time*prog*1.4);
    ctx.strokeStyle='#C8B98C'; ctx.lineWidth=2.5;
    for(let i=0;i<4;i++){ ctx.rotate(Math.PI/2);
      ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-20); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0,-13,4,9,0,0,TAU); ctx.stroke();
    }
    ctx.restore(); ctx.restore();

    ctx.restore();
  }

  /* screen-space anchors for DOM bubbles */
  function personScreen(){ const [x,y]=w2s(OBS.x,OBS.y); const S=Math.min(W,H)*0.0016*cam.z; return [x+74*S, y-30*S]; }
  function telescopeScreen(){ const [x,y]=w2s(OBS.x,OBS.y); const S=Math.min(W,H)*0.0016*cam.z; return [x-10*S, y-95*S]; }

  /* ---- artifacts --------------------------------------------------- */
  function artifactPos(a){
    const [ox,oy]=w2s(OBS.x,OBS.y);
    const rx=Math.min(W,H)*0.26, ry=Math.min(W,H)*0.075;
    return [ox+Math.cos(a.ang)*rx, oy-Math.min(W,H)*0.045+Math.sin(a.ang)*ry + Math.sin(time+a.bob)*3];
  }
  function drawArtifacts(ctx){
    for(const a of artifacts){
      const [x,y]=artifactPos(a);
      const behind = Math.sin(a.ang)<0;
      ctx.save(); ctx.translate(x,y); ctx.globalAlpha = behind?0.5:0.95;
      ctx.rotate(Math.sin(time*0.5+a.bob)*0.2);
      drawArtifactIcon(ctx, a.id);
      ctx.restore(); ctx.globalAlpha=1;
    }
  }
  function drawArtifactIcon(ctx,id){
    if(id==='brick'){
      ctx.fillStyle='#E8B44A'; ctx.fillRect(-6,-4,12,8);
      ctx.fillRect(-4,-6.5,3,2.5); ctx.fillRect(1,-6.5,3,2.5);
    } else if(id==='node'){
      ctx.strokeStyle='rgba(160,200,240,0.9)'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(0,0,6,0,TAU); ctx.stroke();
      ctx.fillStyle='#CFE6F8'; ctx.beginPath(); ctx.arc(0,0,2,0,TAU); ctx.fill();
    } else if(id==='crystal'){
      ctx.fillStyle='rgba(196,170,235,0.9)';
      ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(5,0); ctx.lineTo(0,8); ctx.lineTo(-5,0); ctx.closePath(); ctx.fill();
      ctx.fillStyle='rgba(240,230,255,0.5)';
      ctx.beginPath(); ctx.moveTo(0,-8); ctx.lineTo(5,0); ctx.lineTo(0,0); ctx.closePath(); ctx.fill();
    } else if(id==='ticket'){
      ctx.fillStyle='#EFE6C8'; ctx.fillRect(-8,-5,16,10);
      ctx.fillStyle='#8FCBB7'; ctx.fillRect(-8,-5,3,10);
      ctx.strokeStyle='rgba(90,90,110,0.7)'; ctx.lineWidth=0.8;
      ctx.beginPath(); ctx.moveTo(-2,-2.5); ctx.lineTo(6,-2.5); ctx.moveTo(-2,0.5); ctx.lineTo(6,0.5); ctx.stroke();
    } else if(id==='flower'){
      ctx.fillStyle='#9FD68A';
      for(let i=0;i<5;i++){ const a=i/5*TAU;
        ctx.beginPath(); ctx.ellipse(Math.cos(a)*4,Math.sin(a)*4,3.4,1.8,a,0,TAU); ctx.fill(); }
      ctx.fillStyle='#F6EBC8'; ctx.beginPath(); ctx.arc(0,0,2,0,TAU); ctx.fill();
    } else if(id==='circuit'){
      ctx.fillStyle='#2F6B4F'; ctx.fillRect(-7,-7,14,14);
      ctx.strokeStyle='rgba(230,190,120,0.9)'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(-7,-2); ctx.lineTo(-1,-2); ctx.lineTo(-1,4); ctx.lineTo(7,4);
      ctx.moveTo(-3,-7); ctx.lineTo(-3,-4); ctx.moveTo(3,-7); ctx.lineTo(3,0); ctx.lineTo(7,0); ctx.stroke();
      ctx.fillStyle='rgba(255,220,150,0.9)'; ctx.beginPath(); ctx.arc(-1,-2,1.4,0,TAU); ctx.fill();
    }
  }

  function drawFireflies(ctx, prog){
    for(const f of fireflies){
      const [x,y]=w2s(f.x,f.y);
      const blink = reduced?0.6 : 0.2+0.8*Math.max(0,Math.sin(time*f.bl+f.ph));
      const col = f.golden? '255,215,120' : '255,240,170';
      const rg=ctx.createRadialGradient(x,y,0,x,y,f.golden?12:8);
      rg.addColorStop(0,`rgba(${col},${blink*0.5})`); rg.addColorStop(1,`rgba(${col},0)`);
      ctx.fillStyle=rg; ctx.fillRect(x-12,y-12,24,24);
      ctx.fillStyle=`rgba(${col},${blink})`;
      ctx.beginPath(); ctx.arc(x,y,f.golden?2.2:1.5,0,TAU); ctx.fill();
    }
  }

  /* ---- the hidden galaxy (behind the telescope) -------------------- */
  function drawGalaxy(ctx){
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#05081E'); g.addColorStop(1,'#0E1233');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    /* a river of stars */
    for(const s of gal.stars){
      const spiral = s.a + s.r*4 + time*0.02;
      const x = W*0.5 + Math.cos(spiral)*s.r*W*0.42*(s.band?1:1.3);
      const y = H*0.44 + Math.sin(spiral)*s.r*H*0.20*(s.band?1:1.6);
      const tw = 0.4+0.6*Math.sin(time*1.2+s.tw);
      ctx.fillStyle=`rgba(220,225,245,${(s.band?0.5:0.22)*tw})`;
      ctx.beginPath(); ctx.arc(x,y,s.sz,0,TAU); ctx.fill();
    }
    /* side projects as little glowing swirls */
    for(const s of gal.swirls){
      const [x,y]=[s.x*W, s.y*H];
      const R=Math.min(W,H)*0.045*(1+s.hot*0.15);
      ctx.save(); ctx.translate(x,y); ctx.rotate(s.rot+time*0.1);
      ctx.strokeStyle=`rgba(232,200,126,${0.4+s.hot*0.5})`;
      ctx.lineWidth=1.4;
      for(const off of [0,Math.PI]){
        ctx.beginPath();
        for(let t=0;t<2.4;t+=0.1){
          const rr=R*0.15+t*R*0.34, a=t*1.8+off;
          const px=Math.cos(a)*rr, py=Math.sin(a)*rr*0.7;
          t===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
        }
        ctx.stroke();
      }
      ctx.fillStyle=`rgba(255,240,200,${0.8+s.hot*0.2})`;
      ctx.beginPath(); ctx.arc(0,0,3,0,TAU); ctx.fill();
      ctx.restore();
      ctx.fillStyle=`rgba(244,237,218,${0.55+s.hot*0.45})`;
      ctx.font='italic 15px Cormorant Garamond, serif';
      ctx.textAlign='center';
      ctx.fillText(s.name, x, y+R+22);
    }
  }

  /* ================================================================
     POINTER
     ================================================================ */
  function hitTest(px,py){
    if(mode==='galaxy'){
      for(const s of gal.swirls){
        if(Math.hypot(px-s.x*W, py-s.y*H) < Math.min(W,H)*0.06)
          return { kind:'swirl', obj:s, label:s.name, sub:s.kind };
      }
      return null;
    }
    if(shooting && !shooting.caught){
      const [x,y]=w2s(shooting.x,shooting.y);
      if(Math.hypot(px-x,py-y)<26) return { kind:'shooting', label:'a shooting star!', sub:'catch it' };
    }
    { const [x,y]=w2s(moon.x,moon.y);
      if(Math.hypot(px-x,py-y)<Math.min(W,H)*0.04+8)
        return { kind:'moon', label:'the moon', sub:'it looks... movable' }; }
    if(moon.eclipse>0.5){
      for(let i=0;i<C.ECLIPSE_NOTES.length;i++){
        const [x,y]=eclipseNotePos(i);
        if(Math.hypot(px-x,py-y)<16) return { kind:'eclipsenote', idx:i, label:'a hidden note', sub:'from my notebooks' };
      }
    }
    for(const p of planets){
      const [x,y]=w2s(p.pos[0],p.pos[1]);
      if(Math.hypot(px-x,py-y)<planetR()*cam.z+10)
        return { kind:'planet', obj:p, label:p.name, sub:`${p.world} · ${p.tagline}` };
    }
    for(const a of artifacts){
      const [x,y]=artifactPos(a);
      if(Math.hypot(px-x,py-y)<14) return { kind:'artifact', obj:a, label:a.label, sub:a.line };
    }
    { const [x,y]=personScreen();
      if(Math.hypot(px-x,py-y)<Math.min(W,H)*0.035)
        return { kind:'person', label:'the astronomer', sub:'she seems lost in thought' }; }
    { const [x,y]=telescopeScreen();
      if(Math.hypot(px-x,py-y)<Math.min(W,H)*0.045)
        return { kind:'telescope', label:'the great telescope', sub:'…what is it looking at?' }; }
    if(goldenFly){
      const [x,y]=w2s(goldenFly.x,goldenFly.y);
      if(Math.hypot(px-x,py-y)<16) return { kind:'goldenfly', label:'a golden firefly', sub:'it wants to be followed' };
    }
    for(const s of skills){
      const [x,y]=w2s(s.pos[0],s.pos[1]);
      if(Math.hypot(px-x,py-y)<Math.min(W,H)*0.07){
        return { kind:'skill', obj:s, label:s.name,
                 sub:`lights up ${skillLinks[s.id].length} world${skillLinks[s.id].length>1?'s':''}` };
      }
    }
    for(const f of flowers){
      const [x,y]=w2s(f.x,f.y);
      if(Math.hypot(px-x,py-y)<f.r+6)
        return { kind:'flower', label:'a starflower', sub:'left here by an earlier traveller' };
    }
    return null;
  }

  function pointerMove(px,py){
    if(inputLocked) return;
    if(moon.held){ const [wx,wy]=s2w(px,py); moon.x=clamp(wx,0.03,0.97); moon.y=clamp(wy,0.03,0.7); cb.onHover(null); return; }
    const hit = hitTest(px,py);
    if(hit && hit.kind==='skill') hit.obj.hot = Math.min(1.2, hit.obj.hot+0.5);
    if(hit && hit.kind==='swirl') hit.obj.hot = Math.min(1.2, hit.obj.hot+0.5);
    cb.onHover(hit ? { label:hit.label, sub:hit.sub, x:px, y:py, pointer:['planet','moon','person','telescope','artifact','shooting','eclipsenote','goldenfly','swirl'].includes(hit.kind) } : null);
  }

  function pointerDown(px,py){
    if(inputLocked) return;
    const hit = hitTest(px,py);
    if(!hit) return;
    if(hit.kind==='moon'){ moon.held=true; return; }
    if(hit.kind==='shooting'){ shooting.caught=true; cb.onShootingStar(); return; }
    if(hit.kind==='planet'){ planetTravel(hit.obj); return; }
    if(hit.kind==='artifact'){ const p=planets.find(q=>q.id===hit.obj.project); if(p) planetTravel(p); return; }
    if(hit.kind==='person'){ const [x,y]=personScreen(); cb.onPerson(x,y); return; }
    if(hit.kind==='telescope'){ cb.onTelescope(); return; }
    if(hit.kind==='goldenfly'){ cb.onFireflySecret(); return; }
    if(hit.kind==='eclipsenote'){ const [x,y]=eclipseNotePos(hit.idx); cb.onEclipseNote(hit.idx,x,y); return; }
    if(hit.kind==='swirl'){ cb.onSideProject(hit.obj); return; }
  }

  function pointerUp(){ moon.held=false; }

  function planetTravel(p){
    p.pulse = time;
    cb.onHover(null);
    flyTo({ x:p.pos[0], y:p.pos[1], z:6.5 }, 2.6, ()=> cb.onTravel(p.id));
  }
  function travelToId(id){
    const p = planets.find(q=>q.id===id);
    if(p) planetTravel(p);
  }

  function setCam(x,y,z){ cam.x=x; cam.y=y; cam.z=z; flight=null; inputLocked=true; }

  return {
    resize, update, draw, pointerMove, pointerDown, pointerUp,
    flyTo, resetCam, setCam, travelToId, loadFlowers, addFlower,
    set mode(m){ mode=m; }, get mode(){ return mode; },
    get inputLocked(){ return inputLocked; },
    on(name,fn){ cb[name]=fn; }
  };

  /* ---- tiny colour helpers (hoisted above by function decls) ---- */
  function hexA(hex,a){
    const n=parseInt(hex.slice(1),16);
    return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;
  }
  function shade(hex,k){
    const n=parseInt(hex.slice(1),16);
    let r=n>>16&255,g=n>>8&255,b=n&255;
    if(k>=0){ r+= (255-r)*k; g+=(255-g)*k; b+=(255-b)*k; }
    else { r*=1+k; g*=1+k; b*=1+k; }
    return `rgb(${r|0},${g|0},${b|0})`;
  }
  function star5(ctx,x,y,r){
    ctx.beginPath();
    for(let i=0;i<10;i++){
      const a=-Math.PI/2 + i*Math.PI/5, rr=i%2?r*0.45:r;
      const px=x+Math.cos(a)*rr, py=y+Math.sin(a)*rr;
      i?ctx.lineTo(px,py):ctx.moveTo(px,py);
    }
    ctx.closePath(); ctx.fill();
  }
})();
