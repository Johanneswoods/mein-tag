/* Mein Tag – Teil 12: Premium-Ebene – lebendiger 3D-Himmel, Glas mit Tiefe, Orb, Bewegung */
(()=>{const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* 1 · Himmel: weiche Lichtwolken + 3D-Sternenfeld (Perspektive) */
  const cv=document.createElement('canvas');cv.id='aurora';document.body.prepend(cv);const g=cv.getContext('2d');let W,H,D=Math.min(devicePixelRatio||1,2);
  const size=()=>{W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;g.setTransform(D,0,0,D,0,0)};size();addEventListener('resize',size);
  const PAL={dawn:['#ff9a76','#b06ab3','#4a6fd1'],day:['#6ec3ff','#a6e3ff','#3a7bd5'],dusk:['#ff7a59','#9b4dca','#3b2f8f'],night:['#3a5bd9','#7b3fe4','#1fb6c9'],rain:['#7d93a8','#a9b8c6','#4d6275']};
  const B=[0,1,2,3].map(i=>({x:Math.random(),y:Math.random()*.6,r:.45+Math.random()*.35,s:.00004+Math.random()*.00006,p:Math.random()*6,c:i%3}));
  const ST=Array.from({length:140},()=>({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()}));
  let px=0,py=0,tx=0,ty=0;addEventListener('pointermove',e=>{tx=e.clientX/W-.5;ty=e.clientY/H-.5},{passive:true});
  addEventListener('deviceorientation',e=>{if(e.gamma!=null){tx=Math.max(-.5,Math.min(.5,e.gamma/60));ty=Math.max(-.5,Math.min(.5,(e.beta-45)/90))}},{passive:true});
  let last=0;const frame=t=>{if(!RM)requestAnimationFrame(frame);if(t-last<33)return;last=t;px+=(tx-px)*.05;py+=(ty-py)*.05;
    const sky=document.body.dataset.sky||'night',P=PAL[sky]||PAL.night;g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
    for(const b of B){const x=(b.x+Math.sin(t*b.s+b.p)*.18-px*.15)*W,y=(b.y+Math.cos(t*b.s*1.3+b.p)*.1-py*.1)*H,R=b.r*Math.max(W,H)*.6;
      const gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,P[b.c]+'38');gr.addColorStop(1,P[b.c]+'00');g.fillStyle=gr;g.fillRect(0,0,W,H)}
    if(sky==='night'||sky==='dusk'){g.fillStyle='#fff';for(const s of ST){s.z-=.0006;if(s.z<=.02){s.z=1;s.x=Math.random()*2-1;s.y=Math.random()*2-1}
      const k=.5/s.z,x=W/2+(s.x-px*.3)*k*W*.5,y=H*.35+(s.y-py*.3)*k*H*.35;if(x<0||x>W||y<0||y>H)continue;g.globalAlpha=Math.min(1,(1-s.z)*1.2)*.8;const r=(1-s.z)*1.6;g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.globalAlpha=1}
    g.globalCompositeOperation='source-over';
    document.documentElement.style.setProperty('--px',px.toFixed(3));document.documentElement.style.setProperty('--py',py.toFixed(3))};requestAnimationFrame(frame);
  /* 2 · 3D-Orb über dem Countdown */
  const hero=$('hero');if(hero&&!$('orb')){const o=document.createElement('div');o.id='orb';o.innerHTML='<i class="ob"></i><i class="og"></i><b class="or r1"></b><b class="or r2"></b>';hero.prepend(o)}
  /* 3 · Glas-Karten mit Tiefe: Neigung + Lichtreflex (Maus), Drück-Effekt (Touch) */
  document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const c=e.target.closest('.card');document.querySelectorAll('.card.tilt').forEach(x=>{if(x!==c){x.classList.remove('tilt');x.style.removeProperty('--rx');x.style.removeProperty('--ry')}});
    if(!c||RM)return;const r=c.getBoundingClientRect(),mx=(e.clientX-r.left)/r.width,my=(e.clientY-r.top)/r.height;c.classList.add('tilt');c.style.setProperty('--rx',((.5-my)*5).toFixed(2)+'deg');c.style.setProperty('--ry',((mx-.5)*6).toFixed(2)+'deg');c.style.setProperty('--mx',(mx*100).toFixed(1)+'%');c.style.setProperty('--my',(my*100).toFixed(1)+'%')},{passive:true});
  /* 4 · Karten gleiten beim Tab-Wechsel gestaffelt herein */
  const enter=()=>{if(RM)return;const v=document.querySelector('main>section:not([hidden]),section.view:not([hidden])')||document;[...v.querySelectorAll('.card,#hero')].filter(c=>c.offsetParent).forEach((c,i)=>{c.classList.remove('in');void c.offsetWidth;c.style.animationDelay=Math.min(i,8)*55+'ms';c.classList.add('in')})};
  addEventListener('hashchange',()=>setTimeout(enter,10));setTimeout(enter,30)})();
