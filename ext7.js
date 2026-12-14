/* Mein Tag – Teil 7: Himmel je Tageszeit, Aktivitätsringe, Icons statt Emojis, Plan-Details */
function setSky(){const h=now().getHours();let s=h>=22||h<5?'night':h<8?'dawn':h<17?'day':h<20?'dusk':'night';
  if(typeof WX!=='undefined'&&WX&&WX.d.current){const c=WX.d.current.weather_code;if(c>=51&&s!=='night')s='rain'}document.body.dataset.sky=s}
/* Icons statt Emojis im Plan */
const PIC2={sun:'sun',food:'food',car:'car',clock:'clock',home:'home',dumbbell:'dumbbell',flag:'flag',cal:'cal',check:'check',cart:'cart',moon:'bag',bed:'bed'};
const _bp=buildPlan;let lastPlan=null;buildPlan=function(o){const p=_bp(o);lastPlan=p;return p};
function iconizePlan(){const el=$('dayPlan');if(!el||!lastPlan)return;[...el.children].forEach((li,i)=>{const b=lastPlan.B[i];if(!b)return;const pi=li.querySelector('.pi');if(pi)pi.innerHTML=`<svg class="ic"><use href="#i-${PIC2[b.ic]||'check'}"/></svg>`;li.dataset.i=i});
  const cur=el.querySelector('.now')||el.children[0];if(cur&&!el.dataset.scrolled){el.scrollLeft=Math.max(0,cur.offsetLeft-12);el.dataset.scrolled=1}
  const d=$('dpDetail'),i=+(el.dataset.sel??(cur?cur.dataset.i:0)),b=lastPlan.B[i];if(d&&b){d.innerHTML=`<b>${ts(b.t)} · ${esc(b.l)}</b>${b.sub?`<small>${esc(b.sub)}</small>`:''}`}}
$('dayPlan').addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;$('dayPlan').dataset.sel=li.dataset.i;haptic();iconizePlan()});
document.querySelectorAll('#dpSeg button').forEach(b=>b.addEventListener('click',()=>{delete $('dayPlan').dataset.sel;delete $('dayPlan').dataset.scrolled}));
/* Aktivitätsringe: Geld, Fit, Erledigt */
function ringsHTML(){const n=now(),ym=ymd(n).slice(0,7),m=S.money.filter(x=>(x.date||'').startsWith(ym)),out=m.filter(x=>x.type!=='in').reduce((s,x)=>s+x.amount,0),inc=m.filter(x=>x.type==='in').reduce((s,x)=>s+x.amount,0);
  const g=S.budget?Math.max(0,1-out/S.budget):(inc?Math.max(0,1-out/inc):0),gl=S.budget?eur(Math.max(0,S.budget-out)):eur(inc-out);
  let f=0,fl='Plan starten';if(S.food){const cw=S.weights.length?S.weights[S.weights.length-1].kg:S.food.w0;f=Math.max(0,Math.min(1,(cw-S.food.w0)/((S.food.g-S.food.w0)||1)));fl=cw.toLocaleString('de-DE')+' / '+(+S.food.g).toLocaleString('de-DE')+' kg'}
  const td=ymd(today()),done=S.todos.filter(t=>t.done&&t.doneAt&&ymd(new Date(t.doneAt))===td).length,open=S.todos.filter(t=>!t.done).length,e=done+open?done/(done+open):1;
  const R=[[60,'#fa114f',g],[44,'#a6ff00',f],[28,'#00d4ff',e]];
  return`<div class="rings"><svg viewBox="0 0 140 140">${R.map(([r,c,v])=>{const C=2*Math.PI*r;return`<circle cx="70" cy="70" r="${r}" stroke="${c}" stroke-opacity=".22"/><circle cx="70" cy="70" r="${r}" stroke="${c}" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-Math.min(1,v))}" style="transition:stroke-dashoffset 1.2s cubic-bezier(.2,.9,.3,1)"/>`}).join('')}</svg>
   <div class="lg"><div><span style="color:#fa114f">Geld übrig</span><b>${gl}</b><small>${Math.round(g*100)} % ${S.budget?'vom Budget':'der Einnahmen'}</small></div><div><span style="color:#a6ff00">Fit</span><b>${Math.round(f*100)} %</b><small>${fl}</small></div><div><span style="color:#00d4ff">Erledigt</span><b>${done}/${done+open}</b><small>Aufgaben heute</small></div></div></div>`}
const _r7=renderExt2;renderExt2=function(B,ctx){_r7(B,ctx);setSky();iconizePlan();
  let rc=$('ringCard');if(!rc){rc=document.createElement('div');rc.className='card';rc.id='ringCard';rc.innerHTML='<h2>Dein Tag in Ringen</h2><div id="ringBody"></div>';{const pc=$('dayPlan').closest('.card');pc.before(rc)}}$('ringBody').innerHTML=ringsHTML();
  // Briefing kompakt mit „Mehr“
  const br=$('brief');let mb=$('briefMore');if(!mb){mb=document.createElement('button');mb.id='briefMore';mb.type='button';mb.className='ghost mini';br.after(mb);mb.onclick=()=>{br.classList.toggle('all');render()}}
  const n=B.length;mb.hidden=n<=4;mb.textContent=br.classList.contains('all')?'Weniger':'+ '+(n-4)+' weitere';
  // Countdown groß
  const c=$('nextC');if(c&&!c.hidden){const tx=c.textContent;const m=tx.match(/in (\d+) Std\.(?: (\d+) Min\.)?|in (\d+) Min\./);if(m){c.textContent=m[3]?m[3]+' min':(m[1]+':'+pad(m[2]||0)+' h')}}};
// Doneat für Ring „Erledigt“
$('todo').addEventListener('click',e=>{const li=e.target.closest('[data-td]');if(!li||!e.target.classList.contains('chk'))return;const x=S.todos.find(y=>y.id===li.dataset.td);if(x&&e.target.checked)x.doneAt=Date.now()},true);
// Detailzeile unter dem Plan
(()=>{const el=$('dayPlan');if(el&&!$('dpDetail')){const d=document.createElement('div');d.id='dpDetail';el.after(d)}})();
render();setInterval(setSky,5*60e3);
