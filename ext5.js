/* Mein Tag – Teil 5: Automatischer Tagesplan (Schlaf, Schicht, Essen, Training, Aufgaben, Termine) */
S.plan=S.plan||{commute:30,sleep:8};let planDay=0;
const tm=s=>{const[h,m]=s.split(':').map(Number);return h*60+m},ts=n=>{n=((n%1440)+1440)%1440;return pad(Math.floor(n/60))+':'+pad(n%60)};
const SHT={F:{s:'06:00',e:'14:45'},T:{s:'07:30',e:'16:15'},S:{s:'13:15',e:'22:00'}};
function wakeFor(c){const cm=S.plan.commute;if(c==='F'||c==='T')return tm(SHT[c].s)-(S.plan.wakeBefore||cm+45);return tm('08:30')}
function buildPlan(off){const d=new Date(today());d.setDate(d.getDate()+off);const k=ymd(d),c=S.shifts[k]||'X',d2=new Date(d);d2.setDate(d2.getDate()+1);const cn=S.shifts[ymd(d2)]||'X';
  const cm=S.plan.commute,B=[],add=(t,ic,l,sub,cls)=>B.push({t:typeof t==='number'?t:tm(t),ic,l,sub:sub||'',cls:cls||''});
  const MTc=(typeof MT!=='undefined'&&MT[c])||['09:00','13:00','16:00','19:00','21:30'];
  const wake=wakeFor(c);add(wake,'sun','Aufstehen',c==='F'?'Früh raus – Frühstück steht bereit':'');
  // Essen
  const meals=S.food&&S.food.plan?(()=>{const di=Math.round((d-pD(S.food.plan.start))/864e5);const dd=S.food.plan.days[Math.max(0,Math.min(6,di))];return dd?dd.ids.map(i=>RC[i][0]):null})():null;
  const ml=['Frühstück','Mittagessen','Snack','Abendessen','Spät-Snack'];
  [0,1,2,3,4].forEach(i=>{if(!S.food&&(i===2||i===4))return;let t=tm(MTc[i]);if(i===0&&t<wake){t=SHT[c]?tm(SHT[c].s)+150:wake+10}add(t,'food',ml[i]+(i===0&&SHT[c]&&t>tm(SHT[c].s)?' (Pause)':''),meals?meals[i]:'',i===1||i===3?'':'dim')});
  // Schicht
  if(SHT[c]){const st=tm(SHT[c].s),en=tm(SHT[c].e);const hw=typeof hourAt==='function'?hourAt(k,SHT[c].s.slice(0,2)):null;
    add(Math.max(st-cm,wake+(S.plan.wakeBefore&&S.plan.wakeBefore<=cm?0:10)),'car','Losfahren zur '+SH[c].n,hw?hw.t+'°'+(hw.p>=40?' · Regen '+hw.p+'% – Jacke!':''):'');add(st,'clock',SH[c].n,SHT[c].s+'–'+SHT[c].e,'shift');add(en+cm,'home','Feierabend – zuhause','')}
  // Training
  const tr=typeof trainSlots==='function'?trainSlots().find(x=>x.date===k):null;if(tr){let tt=tm(tr.time);S.events.filter(e=>e.date===k&&e.start).forEach(e=>{const es=tm(e.start),ee=e.end?tm(e.end):es+60;if(tt<ee&&tt+60>es)tt=ee+30});add(tt,'dumbbell','Training: Ganzkörper '+(S.train.next||'A'),'ca. 50 Min.'+(tt!==tm(tr.time)?' · wegen Termin verschoben':''),'hl')}
  // Golf bei gutem Wetter an freien Tagen
  if(c==='X'&&typeof golfDays==='function'){const g=golfDays().find(x=>x.t===k);if(g&&g.s>=70)add('14:00','flag','Golfen gehen','Gutes Wetter: '+Math.round(g.mx)+'°, '+g.p+'% Regen','hl')}
  // Termine
  S.events.filter(e=>e.date===k).forEach(e=>add(e.start||'09:00','cal',e.t,(e.start?e.start+(e.end?'–'+e.end:''):'ganztägig')+(e.loc?' · '+e.loc:'')+(e.note?' · '+e.note:''),'ev'));
  // Aufgaben in freie Zeit
  const todo=S.todos.filter(t=>!t.done&&(!t.due||t.due<=ymd(d2))).sort((a,b)=>(a.due||'9')>(b.due||'9')?1:-1).slice(0,3);
  const bills=S.bills.filter(b=>!b.paid&&b.due&&b.due<=ymd(d2));const dbt=S.debts?S.debts.filter(x=>!x.paid&&x.due&&x.due<=ymd(d2)):[];
  if(todo.length||bills.length||dbt.length){const slot=c==='F'?'16:00':c==='T'?'18:15':c==='S'?'10:30':'11:00';add(slot,'check','Erledigen',[...bills.map(b=>b.firma+' bezahlen'),...dbt.map(x=>x.dir==='in'?x.person+' an '+eur(x.amount)+' erinnern':eur(x.amount)+' an '+x.person),...todo.map(t=>t.text)].join(' · '),'hl')}
  // Einkauf
  if(S.food&&d.getDay()===+S.food.day){const left=Object.values(shopping(S.food.plan)).flat().filter(x=>!S.food.plan.checked[x.n+'|'+x.u]).length;if(left)add(c==='S'?'10:00':c==='X'?'10:30':ts(tm(SHT[c]?SHT[c].e:'15:00')+cm+20),'cart','Wocheneinkauf',left+' Sachen auf der Liste','hl')}
  // Abend vorbereiten + Schlafen (nach morgiger Schicht)
  const wakeN=wakeFor(cn);let sleep=wakeN-S.plan.sleep*60;if(c==='S')sleep=Math.max(sleep,tm('22:00')+cm+60);
  if(cn==='F'||cn==='T')add(sleep-45,'moon','Für morgen vorbereiten','Arbeitssachen, Essen für die Pause einpacken');
  add(sleep,'bed','Schlafen',S.plan.sleep+' Std. bis '+ts(wakeN)+(cn!=='X'?' ('+SH[cn].n+')':''),'');
  B.forEach(b=>{if(b.t<wake-30)b.t+=1440});B.sort((a,b)=>a.t-b.t);
  // Dopplungen Essen vs. Schicht kennzeichnen
  if(SHT[c]){const st=tm(SHT[c].s),en=tm(SHT[c].e);B.forEach(b=>{if(b.ic==='food'&&b.t>st&&b.t<en)b.sub=(b.sub?b.sub+' · ':'')+'in der Pause, Box mitnehmen'})}
  return{k,c,B}}
const PIC={sun:'☀️',food:'🍽️',car:'🚗',clock:'🏭',home:'🏠',dumbbell:'🏋️',flag:'⛳',cal:'📅',check:'✅',cart:'🛒',moon:'🎒',bed:'😴'};
function renderPlan(){const el=$('dayPlan');if(!el)return;const p=buildPlan(planDay),nowM=now().getHours()*60+now().getMinutes();let cur=-1;
  if(planDay===0)p.B.forEach((b,i)=>{if(b.t<=nowM)cur=i});
  $('dpT').textContent=(planDay===0?'Heute':'Morgen')+' · '+(p.c==='X'?'frei':SH[p.c].n);
  el.innerHTML=p.B.map((b,i)=>`<li class="${b.cls}${i<cur?' past':''}${i===cur?' now':''}"><span class="t">${ts(b.t)}</span><span class="pi">${PIC[b.ic]||'•'}</span><span><b>${esc(b.l)}</b>${b.sub?`<small>${esc(b.sub)}</small>`:''}</span></li>`).join('');
  document.querySelectorAll('#dpSeg button').forEach(x=>x.classList.toggle('on',+x.dataset.d===planDay))}
document.querySelectorAll('#dpSeg button').forEach(b=>b.onclick=()=>{planDay=+b.dataset.d;haptic();renderPlan()});
$('dpSet').onclick=()=>{$('dpF').hidden=!$('dpF').hidden;$('dpC').value=S.plan.commute;$('dpS').value=S.plan.sleep};
$('dpF').onsubmit=e=>{e.preventDefault();S.plan.commute=Math.max(0,Math.min(120,+$('dpC').value||30));S.plan.sleep=Math.max(5,Math.min(10,+$('dpS').value||8));$('dpF').hidden=true;save();toast('Plan angepasst')};
const _r5=renderExt2;renderExt2=function(B,ctx){_r5(B,ctx);renderPlan()};
render();
