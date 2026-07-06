/* =================================================================
   PLANETS — six small worlds, each with one impossible rule.
   A scene = { update(dt,pointer), draw(ctx,W,H), pointerDown,
               setScroll(t), destroy() }
   ================================================================= */
window.Planets = (() => {
  const TAU = Math.PI*2;
  const rand = (a,b)=>a+Math.random()*(b-a);
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = () => window.AudioEngine;

  /* =========== BRICKWRIGHT — gravity pulls sideways ============= */
  function brickwright(){
    let t=0, scroll=0, bricks=[], piles=[], walker={x:0.7,y:0,dir:-1,step:0};
    const COLS = ['#E8B44A','#D9843B','#B8524A','#7A9E64','#5B7FA6'];
    for(let i=0;i<14;i++) spawn(true);
    function spawn(anywhere, px, py){
      bricks.push({
        x: anywhere? rand(0.2,1.05) : px,
        y: anywhere? rand(0.15,0.8) : py,
        w: rand(0.03,0.05), h: 0.022,
        c: COLS[(Math.random()*COLS.length)|0],
        vx: -rand(0.01,0.03), ph: rand(0,TAU), rot: rand(-0.15,0.15)
      });
    }
    return {
      setScroll(s){ scroll=s; },
      update(dt,p){
        t+=dt;
        for(let i=bricks.length-1;i>=0;i--){
          const b=bricks[i];
          b.x += b.vx*dt*(reduced?0.5:1);
          b.y += Math.sin(t*0.8+b.ph)*0.01*dt;   /* sideways gravity: fall is horizontal */
          if(p && p.has){
            const dx=b.x-p.x/p.W, dy=b.y-p.y/p.H;
            const d=Math.hypot(dx,dy);
            if(d<0.12 && d>0.001){ b.x+=dx/d*0.05*dt; b.y+=dy/d*0.05*dt; }
          }
          /* the left wall is this world's ground: bricks assemble there */
          const pileX = 0.06 + (piles.filter(q=>Math.abs(q.y-b.y)<0.03).length)*0.045;
          if(b.x < pileX){
            piles.push({x:pileX, y:b.y, w:b.w, h:b.h, c:b.c, born:t});
            if(piles.length>60) piles.shift();
            bricks.splice(i,1);
            A().tick(0.04);
            if(Math.random()<0.6) spawn(false, 1.05, rand(0.1,0.85));
          }
        }
        if(bricks.length<10 && Math.random()<dt*0.5) spawn(false, 1.05, rand(0.1,0.85));
        /* the wandering brick creature */
        walker.step+=dt;
        walker.x += walker.dir*0.012*dt*(reduced?0.4:1);
        if(walker.x<0.25){walker.dir=1;} if(walker.x>0.9){walker.dir=-1;}
      },
      pointerDown(px,py,W,H){ spawn(false, px/W, py/H); A().chime(2,0.05); },
      draw(ctx,W,H){
        const g=ctx.createLinearGradient(0,0,W,0);
        g.addColorStop(0,'#4A3620'); g.addColorStop(0.4,'#6B4E2A'); g.addColorStop(1,'#8A6435');
        ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
        /* warm workshop light shafts */
        for(let i=0;i<3;i++){
          const lx=W*(0.3+i*0.25);
          const lg=ctx.createLinearGradient(lx,0,lx-W*0.15,H);
          lg.addColorStop(0,'rgba(255,220,150,0.10)'); lg.addColorStop(1,'rgba(255,220,150,0)');
          ctx.fillStyle=lg;
          ctx.beginPath(); ctx.moveTo(lx-W*0.03,0); ctx.lineTo(lx+W*0.03,0);
          ctx.lineTo(lx-W*0.1,H); ctx.lineTo(lx-W*0.2,H); ctx.closePath(); ctx.fill();
        }
        /* the sideways ground (left wall) */
        const wg=ctx.createLinearGradient(0,0,W*0.06,0);
        wg.addColorStop(0,'#2E2113'); wg.addColorStop(1,'rgba(46,33,19,0)');
        ctx.fillStyle=wg; ctx.fillRect(0,0,W*0.08,H);
        for(const q of piles) brick(ctx,q.x*W,q.y*H,q.w*W,q.h*H,q.c, Math.min(1,(t-q.born)*2), 0);
        for(const b of bricks) brick(ctx,b.x*W,b.y*H,b.w*W,b.h*H,b.c,0.95,b.rot+Math.sin(t+b.ph)*0.08);
        /* walker: a small brick creature with legs */
        const wx=walker.x*W, wy=H*0.9+Math.abs(Math.sin(walker.step*6))*-4;
        brick(ctx,wx,wy,W*0.035,H*0.02,'#B8524A',1,0);
        ctx.fillStyle='rgba(255,240,200,0.9)';
        ctx.beginPath(); ctx.arc(wx+walker.dir*W*0.012, wy-H*0.004, 2.2,0,TAU); ctx.fill();
        ctx.strokeStyle='#732F2A'; ctx.lineWidth=2;
        for(const o of [-1,1]){
          ctx.beginPath(); ctx.moveTo(wx+o*W*0.008, wy+H*0.01);
          ctx.lineTo(wx+o*W*0.008+Math.sin(walker.step*6+o)*4, wy+H*0.022); ctx.stroke();
        }
        function brick(ctx,x,y,w,h,c,a,rot){
          ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.globalAlpha=a;
          ctx.fillStyle=c; ctx.fillRect(-w/2,-h/2,w,h);
          ctx.fillStyle='rgba(255,255,255,0.25)';
          const n=Math.max(1,Math.round(w/h*0.5));
          for(let i=0;i<n;i++) ctx.fillRect(-w/2+w*(i+0.25)/n, -h/2-h*0.3, w*0.5/n, h*0.3);
          ctx.restore(); ctx.globalAlpha=1;
        }
      },
      destroy(){}
    };
  }

  /* =========== RIPPLE — gestures leave rings ===================== */
  function ripple(){
    let t=0, rings=[], links=[], mv=0;
    const nodes=[];
    for(let i=0;i<46;i++) nodes.push({x:Math.random(),y:rand(0.08,0.92),lit:0,perm:false});
    return {
      setScroll(){},
      update(dt,p){
        t+=dt; mv+=dt;
        if(p && p.has && p.moved && mv>0.14){
          mv=0; rings.push({x:p.x/p.W,y:p.y/p.H,r:0,a:1});
        }
        for(let i=rings.length-1;i>=0;i--){
          const r=rings[i];
          r.r += dt*(reduced?0.06:0.11); r.a -= dt*0.5;
          if(r.a<=0){ rings.splice(i,1); continue; }
          for(const n of nodes){
            const d=Math.hypot((n.x-r.x),(n.y-r.y)*0.7);
            if(Math.abs(d-r.r)<0.012 && n.lit<0.4){
              n.lit=1;
              for(const m of nodes){
                if(m!==n && m.lit>0.5 && Math.hypot(m.x-n.x,m.y-n.y)<0.18){
                  links.push({a:n,b:m,life:1});
                  if(Math.random()<0.3) A().chime(undefined,0.03,1.6);
                }
              }
            }
          }
        }
        for(const n of nodes) n.lit=Math.max(n.perm?0.55:0, n.lit-dt*0.4);
        for(let i=links.length-1;i>=0;i--){ links[i].life-=dt*0.3; if(links[i].life<=0) links.splice(i,1); }
      },
      pointerDown(px,py,W,H){
        rings.push({x:px/W,y:py/H,r:0,a:1.2});
        let best=null,bd=1;
        for(const n of nodes){ const d=Math.hypot(n.x-px/W,n.y-py/H); if(d<bd){bd=d;best=n;} }
        if(best && bd<0.06){ best.perm=true; best.lit=1; A().chime(4,0.05); }
      },
      draw(ctx,W,H){
        const g=ctx.createLinearGradient(0,0,0,H);
        g.addColorStop(0,'#0A1430'); g.addColorStop(1,'#13224A');
        ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
        for(const r of rings){
          ctx.strokeStyle=`rgba(160,205,240,${r.a*0.4})`;
          ctx.lineWidth=1.4;
          ctx.beginPath(); ctx.ellipse(r.x*W,r.y*H,r.r*W,r.r*W*0.7,0,0,TAU); ctx.stroke();
        }
        for(const l of links){
          ctx.strokeStyle=`rgba(200,230,255,${l.life*0.35})`;
          ctx.lineWidth=0.8;
          ctx.beginPath(); ctx.moveTo(l.a.x*W,l.a.y*H); ctx.lineTo(l.b.x*W,l.b.y*H); ctx.stroke();
        }
        for(const n of nodes){
          const a=0.15+n.lit*0.85;
          ctx.fillStyle=`rgba(210,235,255,${a})`;
          ctx.beginPath(); ctx.arc(n.x*W,n.y*H,1.6+n.lit*2.2,0,TAU); ctx.fill();
          if(n.lit>0.1){
            const rg=ctx.createRadialGradient(n.x*W,n.y*H,0,n.x*W,n.y*H,14);
            rg.addColorStop(0,`rgba(160,210,250,${n.lit*0.3})`); rg.addColorStop(1,'rgba(160,210,250,0)');
            ctx.fillStyle=rg; ctx.fillRect(n.x*W-14,n.y*H-14,28,28);
          }
        }
      },
      destroy(){}
    };
  }

  /* =========== LUMEN FIELD — the world only answers ============== */
  function lumenfield(){
    let t=0, still=0, spirit={x:0.5,y:0.6};
    const lamps=[];
    for(let row=0;row<3;row++) for(let i=0;i<7;i++)
      lamps.push({ x:0.08+i*0.14+(row%2)*0.05, y:0.55+row*0.16, b:0, hum:rand(0,TAU) });
    return {
      setScroll(){},
      update(dt,p){
        t+=dt;
        if(p && p.has){
          const tx=p.x/p.W, ty=clamp(p.y/p.H,0.45,0.95);
          const moving = p.moved;
          still = moving? 0 : still+dt;
          spirit.x += (tx-spirit.x)*Math.min(1,dt*1.4);
          spirit.y += (ty-spirit.y)*Math.min(1,dt*1.4);
        } else still += dt;
        for(const l of lamps){
          const d=Math.hypot(l.x-spirit.x,(l.y-spirit.y)*1.4);
          let want = clamp(1-d*3.2,0,1);
          /* neighbours pass the glow along, politely */
          for(const m of lamps){
            if(m===l) continue;
            const dm=Math.hypot(l.x-m.x,l.y-m.y);
            if(dm<0.17) want=Math.max(want,m.b-0.3);
          }
          if(still>2.5) want=Math.min(want,0.12);   /* the stillness chord */
          l.b += (want-l.b)*Math.min(1,dt*(want>l.b?2.2:0.7));
        }
        if(still>2.5 && Math.random()<dt*0.4) A().chime(0,0.028,4);
      },
      pointerDown(){ A().chime(2,0.04,3); },
      draw(ctx,W,H){
        const stillAmt=clamp((still-2.5)/2,0,1);
        const g=ctx.createLinearGradient(0,0,0,H);
        g.addColorStop(0,`rgb(${14-stillAmt*8|0},${12-stillAmt*6|0},${30-stillAmt*10|0})`);
        g.addColorStop(1,'#070812');
        ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
        /* floor sheen */
        const fg=ctx.createLinearGradient(0,H*0.5,0,H);
        fg.addColorStop(0,'rgba(60,55,90,0.0)'); fg.addColorStop(1,'rgba(60,55,90,0.25)');
        ctx.fillStyle=fg; ctx.fillRect(0,H*0.5,W,H*0.5);
        const sorted=[...lamps].sort((a,b)=>a.y-b.y);
        for(const l of sorted){
          const x=l.x*W, y=l.y*H, s=0.6+l.y;   /* nearer = bigger */
          const glow=l.b+stillAmt*0.25*(0.5+0.5*Math.sin(t*0.8+l.hum));
          if(glow>0.02){
            const rg=ctx.createRadialGradient(x,y-28*s,0,x,y-28*s,90*s*glow+20);
            rg.addColorStop(0,`rgba(255,236,190,${glow*0.30})`);
            rg.addColorStop(1,'rgba(255,236,190,0)');
            ctx.fillStyle=rg; ctx.fillRect(x-120*s,y-140*s,240*s,240*s);
          }
          ctx.strokeStyle='rgba(140,120,90,0.8)'; ctx.lineWidth=2*s;
          ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-24*s); ctx.stroke();
          ctx.fillStyle=`rgba(${230+glow*25|0},${215+glow*25|0},${170+glow*30|0},${0.25+glow*0.75})`;
          ctx.beginPath();
          ctx.moveTo(x-8*s,y-24*s); ctx.lineTo(x+8*s,y-24*s);
          ctx.lineTo(x+5.5*s,y-42*s); ctx.lineTo(x-5.5*s,y-42*s);
          ctx.closePath(); ctx.fill();
          /* reflection */
          ctx.fillStyle=`rgba(255,236,190,${glow*0.08})`;
          ctx.beginPath(); ctx.ellipse(x,y+6*s,14*s*(0.3+glow),4*s,0,0,TAU); ctx.fill();
        }
        /* your spirit-light */
        const sx=spirit.x*W, sy=spirit.y*H;
        const rg=ctx.createRadialGradient(sx,sy,0,sx,sy,26);
        rg.addColorStop(0,'rgba(240,240,255,0.35)'); rg.addColorStop(1,'rgba(240,240,255,0)');
        ctx.fillStyle=rg; ctx.fillRect(sx-26,sy-26,52,52);
        if(stillAmt>0){
          ctx.fillStyle=`rgba(200,190,255,${stillAmt*0.10})`;
          ctx.fillRect(0,0,W,H);
        }
      },
      destroy(){}
    };
  }

  /* =========== WAYFINDER — the rainy city ======================== */
  function wayfinder(onBoat){
    let t=0, drops=[], pond=0, boat=null, roadShift=0, roadT=0;
    const buildings=[];
    let bx=0;
    while(bx<1.05){ const w=rand(0.05,0.11); buildings.push({x:bx,w,h:rand(0.10,0.28),lit:Math.random()<0.6}); bx+=w+0.012; }
    return {
      setScroll(){},
      update(dt,p){
        t+=dt; roadT+=dt;
        if(roadT>7){ roadT=0; roadShift=rand(-0.04,0.04); }  /* roads quietly redraw */
        if(drops.length<(reduced?40:110) && Math.random()<dt*60)
          drops.push({x:Math.random(),y:-0.02,vy:rand(0.25,0.42),vx:0});
        for(let i=drops.length-1;i>=0;i--){
          const d=drops[i];
          if(p && p.has){
            const dx=p.x/p.W-d.x;
            if(Math.abs(dx)<0.16 && p.y/p.H>d.y) d.vx += dx*dt*3.5;  /* you guide the rain */
          }
          d.vx*=0.98; d.x+=d.vx*dt; d.y+=d.vy*dt;
          if(d.y>0.94-pond*0.06){
            const inPond = d.x>0.33 && d.x<0.67;
            if(inPond && pond<1){ pond=Math.min(1,pond+0.004); if(Math.random()<0.1) A().tick(0.012); }
            drops.splice(i,1);
          }
        }
        if(pond>=1 && !boat){
          boat={x:0.36,ph:0}; A().thump(0.06);
        }
        if(boat){ boat.ph+=dt; boat.x=0.5+Math.sin(boat.ph*0.3)*0.1; }
      },
      pointerDown(px,py,W,H){
        if(boat){
          const bxp=boat.x*W, byp=(0.918-pond*0.05)*H;
          if(Math.hypot(px-bxp,py-byp)<40){ onBoat(); return; }
        }
        A().chime(1,0.035,2);
      },
      hasBoat(){ return !!boat; },
      draw(ctx,W,H){
        const g=ctx.createLinearGradient(0,0,0,H);
        g.addColorStop(0,'#232B45'); g.addColorStop(0.7,'#2E3A54'); g.addColorStop(1,'#37455E');
        ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
        /* skyline */
        for(const b of buildings){
          ctx.fillStyle='#1A2238';
          ctx.fillRect(b.x*W,(0.9-b.h)*H,b.w*W,b.h*H);
          if(b.lit){
            ctx.fillStyle='rgba(240,205,130,0.55)';
            for(let wy=0.88-b.h;wy<0.86;wy+=0.035)
              ctx.fillRect((b.x+b.w*0.25)*W,wy*H,3,4);
          }
        }
        /* roads reorganising themselves */
        ctx.strokeStyle='rgba(190,210,230,0.30)'; ctx.lineWidth=2;
        for(let i=0;i<3;i++){
          const y=0.905+i*0.028;
          ctx.beginPath(); ctx.moveTo(0,y*H);
          ctx.bezierCurveTo(W*0.3,(y+roadShift)*H,W*0.7,(y-roadShift)*H,W,y*H);
          ctx.stroke();
        }
        /* pond */
        if(pond>0.01){
          const pw=0.17*pond+0.02, py=0.93-pond*0.045;
          ctx.fillStyle='rgba(120,160,200,0.5)';
          ctx.beginPath(); ctx.ellipse(0.5*W,py*H+8,pw*W,(0.02+pond*0.02)*H,0,0,TAU); ctx.fill();
          ctx.strokeStyle='rgba(200,225,250,0.35)'; ctx.lineWidth=1;
          ctx.beginPath(); ctx.ellipse(0.5*W,py*H+8,pw*W*(0.6+0.3*Math.sin(t*2)),(0.012+pond*0.012)*H,0,0,TAU); ctx.stroke();
        }
        /* the paper boat, carrying a letter */
        if(boat){
          const bxp=boat.x*W, byp=(0.918-pond*0.05)*H+Math.sin(boat.ph*1.5)*2;
          ctx.save(); ctx.translate(bxp,byp); ctx.rotate(Math.sin(boat.ph)*0.06);
          ctx.fillStyle='#F2EAD6';
          ctx.beginPath(); ctx.moveTo(-16,0); ctx.lineTo(16,0); ctx.lineTo(8,8); ctx.lineTo(-8,8); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-6,0); ctx.lineTo(0,-11); ctx.lineTo(6,0); ctx.closePath(); ctx.fill();
          ctx.strokeStyle='rgba(90,80,60,0.4)'; ctx.lineWidth=1; ctx.stroke();
          const gl=0.5+0.4*Math.sin(t*2);
          const rg=ctx.createRadialGradient(0,0,0,0,0,30);
          rg.addColorStop(0,`rgba(255,235,180,${gl*0.25})`); rg.addColorStop(1,'rgba(255,235,180,0)');
          ctx.fillStyle=rg; ctx.fillRect(-30,-30,60,60);
          ctx.restore();
        }
        /* rain */
        ctx.strokeStyle='rgba(180,205,235,0.5)'; ctx.lineWidth=1;
        for(const d of drops){
          ctx.beginPath(); ctx.moveTo(d.x*W,d.y*H);
          ctx.lineTo(d.x*W-d.vx*W*0.03, d.y*H-d.vy*H*0.028); ctx.stroke();
        }
        /* someone waiting at the stop, dry under her umbrella */
        const ux=0.12*W, uy=0.9*H;
        ctx.strokeStyle='rgba(220,225,240,0.75)'; ctx.lineWidth=1.6;
        ctx.beginPath(); ctx.moveTo(ux,uy); ctx.lineTo(ux,uy-26); ctx.stroke();
        ctx.fillStyle='#C86E62';
        ctx.beginPath(); ctx.arc(ux,uy-26,14,Math.PI,0); ctx.closePath(); ctx.fill();
        ctx.fillStyle='rgba(220,225,240,0.75)';
        ctx.beginPath(); ctx.arc(ux,uy-14,3.4,0,TAU); ctx.fill();
        ctx.fillRect(ux-3,uy-11,6,11);
      },
      destroy(){}
    };
  }

  /* =========== SEEDLING — code grows like plants ================== */
  function seedling(){
    let t=0, vines=[], sparks=[], glyphs=[];
    const GLY = ['lean','branch','bloom','wait','curl','seek','rest'];
    function plant(x,y){
      vines.push({ x,y,a:-Math.PI/2+rand(-0.3,0.3), len:0, max:rand(0.15,0.35),
                   seg:[], curl:rand(-1.2,1.2), bloomed:false, hue:rand(80,140) });
    }
    for(let i=0;i<5;i++) plant(rand(0.1,0.9), rand(0.85,0.95));
    for(let i=0;i<6;i++) glyphs.push({x:Math.random(),y:rand(0.1,0.6),v:rand(0.004,0.012),w:GLY[(Math.random()*GLY.length)|0],ph:rand(0,TAU)});
    return {
      setScroll(){},
      update(dt,p){
        t+=dt;
        for(const v of vines){
          if(v.len<v.max){
            v.len+=dt*(reduced?0.008:0.02);
            v.a += v.curl*dt*0.4 + Math.sin(t+v.x*9)*dt*0.3;
            v.x += Math.cos(v.a)*dt*0.02; v.y += Math.sin(v.a)*dt*0.02;
            v.seg.push({x:v.x,y:v.y});
            if(v.seg.length>160) v.seg.shift();
          } else if(!v.bloomed){ v.bloomed=true; A().chime(5,0.035,2.5); }
        }
        if(vines.length>14) vines.shift();
        if(p && p.has && p.moved && Math.random()<0.5)
          sparks.push({x:p.x/p.W,y:p.y/p.H,vy:rand(0.02,0.06),life:1});
        for(let i=sparks.length-1;i>=0;i--){
          const s=sparks[i]; s.y+=s.vy*dt; s.life-=dt*0.5;
          if(s.y>0.9 && s.life>0){ if(Math.random()<0.06) plant(s.x,0.92); s.life=0; }
          if(s.life<=0) sparks.splice(i,1);
        }
        for(const g of glyphs){ g.y-=g.v*dt; if(g.y<-0.05){ g.y=1.05; g.x=Math.random(); } }
      },
      pointerDown(px,py,W,H){ plant(px/W, Math.max(py/H,0.4)); A().chime(3,0.05); },
      draw(ctx,W,H){
        const g=ctx.createLinearGradient(0,0,0,H);
        g.addColorStop(0,'#101E28'); g.addColorStop(1,'#1A3324');
        ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
        /* drifting word-seeds */
        ctx.textAlign='left';
        ctx.font=`italic ${Math.max(12,H*0.02)}px Caveat, cursive`;
        for(const gl of glyphs){
          ctx.fillStyle=`rgba(190,230,180,${0.25+0.15*Math.sin(t+gl.ph)})`;
          ctx.fillText(gl.w, gl.x*W, gl.y*H);
        }
        /* soil */
        ctx.fillStyle='#12251A';
        ctx.beginPath(); ctx.moveTo(0,H);
        for(let x=0;x<=W;x+=30) ctx.lineTo(x,H*0.92+Math.sin(x*0.01)*6);
        ctx.lineTo(W,H); ctx.closePath(); ctx.fill();
        /* vines */
        for(const v of vines){
          if(v.seg.length<2) continue;
          ctx.strokeStyle=`hsla(${v.hue},45%,62%,0.8)`;
          ctx.lineWidth=1.6;
          ctx.beginPath();
          v.seg.forEach((s,i)=> i?ctx.lineTo(s.x*W,s.y*H):ctx.moveTo(s.x*W,s.y*H));
          ctx.stroke();
          const tip=v.seg[v.seg.length-1];
          if(v.bloomed){
            const bl=0.6+0.4*Math.sin(t*1.5+v.x*10);
            ctx.fillStyle=`hsla(${v.hue+40},70%,75%,${bl})`;
            for(let i=0;i<5;i++){ const a=i/5*TAU+t*0.2;
              ctx.beginPath(); ctx.ellipse(tip.x*W+Math.cos(a)*5,tip.y*H+Math.sin(a)*5,4.5,2.2,a,0,TAU); ctx.fill(); }
            ctx.fillStyle='rgba(255,250,225,0.9)';
            ctx.beginPath(); ctx.arc(tip.x*W,tip.y*H,2.4,0,TAU); ctx.fill();
          } else {
            ctx.fillStyle=`hsla(${v.hue},60%,70%,0.9)`;
            ctx.beginPath(); ctx.arc(tip.x*W,tip.y*H,2,0,TAU); ctx.fill();
          }
        }
        /* falling cursor-sparks */
        for(const s of sparks){
          ctx.fillStyle=`rgba(220,255,200,${s.life*0.7})`;
          ctx.beginPath(); ctx.arc(s.x*W,s.y*H,1.6,0,TAU); ctx.fill();
        }
      },
      destroy(){}
    };
  }

  /* =========== TINKERBLOOM — circuits bloom ======================= */
  function tinkerbloom(){
    let t=0, pulses=[];
    const junctions=[], traces=[];
    for(let i=0;i<9;i++) junctions.push({
      x:0.1+i*0.1+rand(-0.02,0.02), y:rand(0.72,0.92), bloom:0, blooming:false, hue:rand(15,45)
    });
    for(let i=0;i<junctions.length-1;i++){
      const a=junctions[i], b=junctions[i+1];
      traces.push({a,b,mid:{x:(a.x+b.x)/2, y:Math.max(a.y,b.y)+0.03}});
      if(i<junctions.length-2 && Math.random()<0.5)
        traces.push({a, b:junctions[i+2], mid:{x:(a.x+junctions[i+2].x)/2, y:Math.min(a.y,junctions[i+2].y)-0.04}});
    }
    const bot={ i:0, x:junctions[0].x, y:junctions[0].y, tgt:1, work:0 };
    junctions[2].blooming=true;
    return {
      setScroll(){},
      update(dt){
        t+=dt;
        if(Math.random()<dt*1.2){
          const tr=traces[(Math.random()*traces.length)|0];
          pulses.push({tr, k:0});
        }
        for(let i=pulses.length-1;i>=0;i--){
          pulses[i].k+=dt*(reduced?0.25:0.5);
          if(pulses[i].k>=1) pulses.splice(i,1);
        }
        /* the little repair robot walks the garden */
        const tgt=junctions[bot.tgt];
        const dx=tgt.x-bot.x, dy=tgt.y-bot.y, d=Math.hypot(dx,dy);
        if(d<0.012){
          bot.work+=dt;
          if(bot.work>2.4){
            bot.work=0;
            if(!tgt.blooming){ tgt.blooming=true; A().chime(2,0.04,2.5); }
            bot.tgt=(bot.tgt+1+((Math.random()*3)|0))%junctions.length;
          }
        } else {
          bot.x+=dx/d*dt*(reduced?0.01:0.028);
          bot.y+=dy/d*dt*(reduced?0.01:0.028);
        }
        for(const j of junctions)
          if(j.blooming) j.bloom=Math.min(1,j.bloom+dt*(reduced?0.3:0.12));
      },
      pointerDown(px,py,W,H){
        for(const j of junctions){
          if(Math.hypot(px/W-j.x,py/H-j.y)<0.05 && !j.blooming){
            j.blooming=true; A().chime(4,0.05,2.5); return;
          }
        }
        A().tick(0.03);
      },
      draw(ctx,W,H){
        const g=ctx.createLinearGradient(0,0,0,H);
        g.addColorStop(0,'#170F0C'); g.addColorStop(0.65,'#241610'); g.addColorStop(1,'#2E1C12');
        ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
        /* a few stars — the meadow is outdoors at night */
        for(let i=0;i<40;i++){
          const sx=(i*97.3)%1, sy=((i*57.7)%1)*0.5;
          ctx.fillStyle=`rgba(240,230,210,${0.15+0.15*Math.sin(t+i)})`;
          ctx.fillRect(sx*W,sy*H,1.4,1.4);
        }
        /* buried traces */
        ctx.lineWidth=1.6;
        for(const tr of traces){
          ctx.strokeStyle='rgba(200,140,80,0.22)';
          ctx.beginPath(); ctx.moveTo(tr.a.x*W,tr.a.y*H);
          ctx.quadraticCurveTo(tr.mid.x*W,tr.mid.y*H,tr.b.x*W,tr.b.y*H); ctx.stroke();
        }
        /* light travelling underground */
        for(const p of pulses){
          const k=p.k, tr=p.tr;
          const x=(1-k)*(1-k)*tr.a.x+2*(1-k)*k*tr.mid.x+k*k*tr.b.x;
          const y=(1-k)*(1-k)*tr.a.y+2*(1-k)*k*tr.mid.y+k*k*tr.b.y;
          const rg=ctx.createRadialGradient(x*W,y*H,0,x*W,y*H,12);
          rg.addColorStop(0,'rgba(255,200,120,0.7)'); rg.addColorStop(1,'rgba(255,200,120,0)');
          ctx.fillStyle=rg; ctx.fillRect(x*W-12,y*H-12,24,24);
        }
        /* junction flowers */
        for(const j of junctions){
          const x=j.x*W, y=j.y*H;
          ctx.fillStyle='rgba(255,210,150,0.85)';
          ctx.beginPath(); ctx.arc(x,y,2.6,0,TAU); ctx.fill();
          if(j.bloom>0.01){
            const k=j.bloom, sway=reduced?0:Math.sin(t+j.x*10)*2;
            ctx.strokeStyle='rgba(180,130,80,0.9)'; ctx.lineWidth=1.8;
            ctx.beginPath(); ctx.moveTo(x,y);
            ctx.quadraticCurveTo(x+sway,y-18*k,x+sway,y-34*k); ctx.stroke();
            const hx=x+sway, hy=y-34*k;
            const open=k*Math.PI*0.5;
            ctx.fillStyle=`hsla(${j.hue},70%,60%,0.92)`;
            for(let i=0;i<6;i++){
              const a=-Math.PI/2+(i-2.5)/2.5*open;
              ctx.save(); ctx.translate(hx,hy); ctx.rotate(a);
              ctx.beginPath(); ctx.ellipse(0,-6*k,3*k,7*k,0,0,TAU); ctx.fill();
              ctx.restore();
            }
            ctx.fillStyle=`rgba(255,235,180,${0.5+0.4*Math.sin(t*2+j.x*10)})`;
            ctx.beginPath(); ctx.arc(hx,hy,2.6*k,0,TAU); ctx.fill();
          }
        }
        /* the repair bee-bot */
        const bx=bot.x*W, by=bot.y*H-6;
        ctx.fillStyle='#C9A15C';
        ctx.fillRect(bx-4,by-3,8,6);
        ctx.fillStyle='rgba(255,240,200,0.9)';
        ctx.beginPath(); ctx.arc(bx+3,by-1,1.4,0,TAU); ctx.fill();
        ctx.strokeStyle='rgba(200,170,110,0.8)'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(bx-2,by-3); ctx.lineTo(bx-5,by-7); ctx.moveTo(bx+2,by-3); ctx.lineTo(bx+5,by-7); ctx.stroke();
        if(bot.work>0.2){
          ctx.fillStyle=`rgba(255,230,140,${0.5+0.5*Math.sin(t*20)})`;
          ctx.beginPath(); ctx.arc(bx,by+5,2,0,TAU); ctx.fill();
        }
      },
      destroy(){}
    };
  }

  const factories = { brickwright, ripple, lumenfield, wayfinder, seedling, tinkerbloom };
  return {
    create(id, opts={}){
      const f = factories[id];
      return f ? f(opts.onBoat || (()=>{})) : ripple();
    }
  };
})();
