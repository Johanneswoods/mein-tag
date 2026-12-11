/* Mein Tag – Erweiterungen: Widgets, Wetter, Illustrationen, Wischen, Erinnerungen, Training, Sparziele */
S.goals=S.goals||[];S.train=S.train||{log:{},kg:{},next:'A'};S.loc=S.loc||{name:'Nürnberg',lat:49.4521,lon:11.0767};
const haptic=()=>{try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}};

/* ---------- Illustrationen (eigene SVGs) ---------- */
const ART={
 sun:'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="13" fill="#FFCC00"/><g stroke="#FFCC00" stroke-width="4" stroke-linecap="round"><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5"/></g></svg>',
 moon:'<svg viewBox="0 0 64 64"><path d="M40 10a22 22 0 1 0 14 34A18 18 0 0 1 40 10z" fill="#FFE27A"/></svg>',
 cloud:'<svg viewBox="0 0 64 64"><path d="M20 48h26a11 11 0 0 0 0-22 15 15 0 0 0-28 4 9 9 0 0 0 2 18z" fill="#fff"/><path d="M20 48h26a11 11 0 0 0 1-22" fill="none"/></svg>',
 pcloud:'<svg viewBox="0 0 64 64"><circle cx="24" cy="22" r="11" fill="#FFCC00"/><path d="M22 52h24a10 10 0 0 0 0-20 14 14 0 0 0-26 4 8 8 0 0 0 2 16z" fill="#fff"/></svg>',
 rain:'<svg viewBox="0 0 64 64"><path d="M18 40h28a10 10 0 0 0 0-20 14 14 0 0 0-26 4 8 8 0 0 0-2 16z" fill="#E6EEF7"/><g stroke="#5AC8FA" stroke-width="4" stroke-linecap="round"><path d="M22 47l-3 8M33 47l-3 8M44 47l-3 8"/></g></svg>',
 snow:'<svg viewBox="0 0 64 64"><path d="M18 38h28a10 10 0 0 0 0-20 14 14 0 0 0-26 4 8 8 0 0 0-2 16z" fill="#E6EEF7"/><g fill="#fff"><circle cx="22" cy="49" r="3"/><circle cx="33" cy="53" r="3"/><circle cx="44" cy="49" r="3"/></g></svg>',
 storm:'<svg viewBox="0 0 64 64"><path d="M18 38h28a10 10 0 0 0 0-20 14 14 0 0 0-26 4 8 8 0 0 0-2 16z" fill="#C7CEDA"/><path d="M34 40l-8 12h7l-4 10 12-15h-7l4-7z" fill="#FFCC00"/></svg>',
 fog:'<svg viewBox="0 0 64 64"><g stroke="#E6EEF7" stroke-width="5" stroke-linecap="round"><path d="M12 24h40M8 34h44M14 44h36"/></g></svg>'};
function wxKind(c,day){if(c===0||c===1)return day?'sun':'moon';if(c===2)return day?'pcloud':'cloud';if(c===3)return'cloud';if(c===45||c===48)return'fog';if(c>=71&&c<=77||c===85||c===86)return'snow';if(c>=95)return'storm';if(c>=51)return'rain';return'cloud'}
const wxText=c=>c<=1?'Klar':c===2?'Leicht bewölkt':c===3?'Bewölkt':c<=48?'Nebel':c<=57?'Niesel':c<=67?'Regen':c<=77?'Schnee':c<=82?'Schauer':c<=86?'Schneeschauer':'Gewitter';
// Gerichte: Illustration nach Art
function mealKind(n){n=n.toLowerCase();if(/shake|milch$|banane & milch/.test(n))return['shake','#FFE8D6'];if(/oats|müsli|skyr|quark|milchreis|porridge/.test(n))return['bowl','#FFF3D6'];if(/spaghetti|nudel|gnocchi|spätzle/.test(n))return['pasta','#FFE3E0'];if(/lachs|thunfisch/.test(n))return['fish','#DDF2FF'];if(/wrap/.test(n))return['wrap','#E8F7E0'];if(/rührei|ei/.test(n))return['egg','#FFF6CC'];if(/brot|reiswaffel/.test(n))return['bread','#F6E7D6'];if(/studentenfutter/.test(n))return['nuts','#F3E6DA'];if(/curry|chili|linsen/.test(n))return['curry','#FFE7CC'];return['plate','#EDE7FF']}
const MART={
 bowl:'<svg viewBox="0 0 64 64"><path d="M8 30h48a24 24 0 0 1-48 0z" fill="#FF9F0A"/><circle cx="22" cy="26" r="6" fill="#FFD60A"/><circle cx="34" cy="24" r="6" fill="#AF52DE"/><circle cx="45" cy="27" r="5" fill="#FF375F"/><rect x="20" y="52" width="24" height="4" rx="2" fill="#E38B00"/></svg>',
 shake:'<svg viewBox="0 0 64 64"><path d="M20 18h24l-4 40H24z" fill="#FFE27A"/><path d="M21 28h22l-1 8H22z" fill="#FFB340"/><rect x="18" y="12" width="28" height="7" rx="3" fill="#FF9F0A"/><path d="M36 12l6-9" stroke="#FF375F" stroke-width="4" stroke-linecap="round"/></svg>',
 pasta:'<svg viewBox="0 0 64 64"><ellipse cx="32" cy="40" rx="26" ry="14" fill="#fff"/><path d="M14 38c6-10 30-12 36 0" fill="#FFD60A"/><g stroke="#FFC300" stroke-width="3" fill="none"><path d="M18 38c4-6 10-6 14 0s10 6 14 0"/></g><circle cx="28" cy="32" r="5" fill="#FF3B30"/><circle cx="38" cy="34" r="4" fill="#FF3B30"/></svg>',
 fish:'<svg viewBox="0 0 64 64"><ellipse cx="32" cy="40" rx="26" ry="14" fill="#fff"/><path d="M14 38c8-10 22-10 30 0-8 10-22 10-30 0z" fill="#FF8A65"/><path d="M44 38l10-7v14z" fill="#FF8A65"/><circle cx="20" cy="36" r="2" fill="#1c1c1e"/><circle cx="40" cy="48" r="4" fill="#34C759"/></svg>',
 wrap:'<svg viewBox="0 0 64 64"><path d="M14 46 44 12l8 8-30 34z" fill="#F4D7A1"/><path d="M40 16l8 8-6 6-8-8z" fill="#34C759"/><path d="M34 22l8 8-5 5-8-8z" fill="#FF3B30"/></svg>',
 egg:'<svg viewBox="0 0 64 64"><ellipse cx="32" cy="38" rx="26" ry="16" fill="#fff"/><path d="M18 36c0-8 8-12 14-10s12 0 14 6-6 12-14 12-14-2-14-8z" fill="#FFF8E1"/><circle cx="32" cy="36" r="8" fill="#FFC300"/></svg>',
 bread:'<svg viewBox="0 0 64 64"><path d="M12 30c0-10 40-10 40 0v24H12z" fill="#D9A066"/><path d="M16 32c0-6 32-6 32 0v18H16z" fill="#F6DDB5"/><path d="M20 34h24v6H20z" fill="#B07A3E" opacity=".6"/></svg>',
 nuts:'<svg viewBox="0 0 64 64"><ellipse cx="32" cy="44" rx="24" ry="10" fill="#fff"/><g fill="#C08552"><ellipse cx="22" cy="38" rx="6" ry="4"/><ellipse cx="34" cy="36" rx="6" ry="4"/><ellipse cx="44" cy="40" rx="5" ry="3.5"/></g><g fill="#FF375F"><circle cx="28" cy="42" r="3"/><circle cx="40" cy="34" r="3"/></g></svg>',
 curry:'<svg viewBox="0 0 64 64"><path d="M8 30h48a24 24 0 0 1-48 0z" fill="#fff"/><path d="M12 32h40a20 18 0 0 1-40 0z" fill="#FF9F0A"/><ellipse cx="22" cy="30" rx="10" ry="5" fill="#fff"/><circle cx="40" cy="36" r="3" fill="#34C759"/><circle cx="34" cy="40" r="3" fill="#FF3B30"/></svg>',
 plate:'<svg viewBox="0 0 64 64"><ellipse cx="32" cy="40" rx="26" ry="14" fill="#fff"/><rect x="18" y="30" width="18" height="10" rx="4" fill="#FFB27A"/><circle cx="42" cy="36" r="6" fill="#34C759"/><path d="M24 44h20" stroke="#FFD60A" stroke-width="4" stroke-linecap="round"/></svg>'};
// Reise-Szenen
function tripScene(kind,i){const P={golf:['#7ED957','#2E9E4B','#BDE8FF','#74C3FF'],strand:['#FFD9A0','#2EC4FF','#FFE3B3','#FF9A62'],stadt:['#5E5CE6','#3A3A8C','#FFB3C7','#FF6F91'],rund:['#9AD0EC','#3D7EAA','#FFE7C2','#FFA552']}[kind]||['#7ED957','#2E9E4B','#BDE8FF','#74C3FF'];
  const sky=`<defs><linearGradient id="sk${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[3]}"/><stop offset="1" stop-color="${P[2]}"/></linearGradient></defs><rect width="400" height="220" fill="url(#sk${i})"/><circle cx="320" cy="62" r="30" fill="#FFF3B0"/>`;
  if(kind==='strand')return`<svg class="scene" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">${sky}<path d="M0 140h400v80H0z" fill="${P[1]}"/><path d="M0 150q50-10 100 0t100 0 100 0 100 0v70H0z" fill="#5ED8FF" opacity=".7"/><path d="M0 180q120-30 400 0v40H0z" fill="${P[0]}"/><path d="M70 182c4-40 2-70-6-90" stroke="#8B5A2B" stroke-width="6" fill="none"/><path d="M64 92c-30 0-40 14-44 20 16-10 30-12 44-20zm0 0c26-6 40 4 46 10-16-6-30-6-46-10zm0 0c-6-20-20-24-28-24 14 6 22 12 28 24z" fill="#34C759"/></svg>`;
  if(kind==='stadt')return`<svg class="scene" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">${sky}<g fill="${P[1]}" opacity=".55"><rect x="20" y="90" width="40" height="130"/><rect x="70" y="60" width="34" height="160"/><rect x="230" y="80" width="44" height="140"/><rect x="330" y="100" width="40" height="120"/></g><g fill="${P[0]}"><rect x="110" y="110" width="50" height="110"/><rect x="170" y="70" width="40" height="150"/><path d="M190 40l12 30h-24z"/><rect x="280" y="120" width="44" height="100"/></g><g fill="#FFE27A" opacity=".8"><rect x="120" y="125" width="8" height="10"/><rect x="140" y="145" width="8" height="10"/><rect x="180" y="95" width="8" height="10"/><rect x="292" y="135" width="8" height="10"/></g></svg>`;
  return`<svg class="scene" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">${sky}<path d="M0 150 70 70l50 50 60-80 80 90 50-40 90 70v60H0z" fill="${kind==='rund'?'#6C8EAD':'#8FB9A8'}" opacity=".7"/><path d="M0 170q100-50 200-10t200-10v70H0z" fill="${P[0]}"/><path d="M0 195q140-30 400-5v30H0z" fill="${P[1]}"/>${kind==='golf'?'<path d="M300 186v-58" stroke="#fff" stroke-width="3"/><path d="M300 128l26 9-26 9z" fill="#FF3B30"/><ellipse cx="300" cy="188" rx="16" ry="4" fill="#1b5e20"/>':'<path d="M60 200h300" stroke="#fff" stroke-width="4" stroke-dasharray="18 14" opacity=".8"/>'}</svg>`}

/* ---------- Wetter (Open-Meteo, ohne Konto) ---------- */
let WX=null;try{WX=JSON.parse(localStorage.getItem('meintag.wx')||'null')}catch(e){}
async function loadWx(force){if(!force&&WX&&WX.loc===S.loc.name&&Date.now()-WX.at<45*60e3)return;
  try{const u=`https://api.open-meteo.com/v1/forecast?latitude=${S.loc.lat}&longitude=${S.loc.lon}&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code,is_day,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,sunset&timezone=Europe%2FBerlin&forecast_days=8`;
    const r=await fetch(u);if(!r.ok)throw 0;WX={at:Date.now(),loc:S.loc.name,d:await r.json()};try{localStorage.setItem('meintag.wx',JSON.stringify(WX))}catch(e){}render()}catch(e){if(!WX)$('wxBody').innerHTML='<p class="empty">Wetter gerade nicht erreichbar.</p>'}}
function hourAt(ds,hh){if(!WX)return null;const H=WX.d.hourly,k=H.time.indexOf(ds+'T'+hh+':00');return k<0?null:{t:Math.round(H.temperature_2m[k]),p:H.precipitation_probability[k],c:H.weather_code[k],w:Math.round(H.wind_speed_10m[k])}}
function golfDays(){if(!WX)return[];const D=WX.d.daily;return D.time.map((t,i)=>({t,i,mx:D.temperature_2m_max[i],p:D.precipitation_probability_max[i],w:D.wind_speed_10m_max[i],c:D.weather_code[i]})).filter(x=>days(x.t)>=0).map(x=>{let s=100;s-=Math.max(0,x.p-10)*1.2;s-=Math.max(0,x.w-15)*2;s-=Math.max(0,12-x.mx)*4;s-=Math.max(0,x.mx-28)*4;const sh=S.shifts[x.t];if(sh&&sh!=='X')s-=sh==='S'?10:15;return Object.assign(x,{s:Math.round(s)})})}
function renderWx(){if(!WX){loadWx();return}const d=WX.d,c=d.current,H=d.hourly,D=d.daily;$('wxLoc').textContent=S.loc.name;
  const now=new Date(),k0=H.time.findIndex(t=>new Date(t)>=new Date(now.getTime()-36e5));let h='';
  for(let i=k0;i<k0+24&&i<H.time.length;i++){const dt=new Date(H.time[i]);h+=`<div class="${i===k0?'now':''}"><span>${i===k0?'Jetzt':pad(dt.getHours())}</span><small>${H.precipitation_probability[i]>=30?H.precipitation_probability[i]+'%':''}</small>${ART[wxKind(H.weather_code[i],H.is_day[i])]}<b>${Math.round(H.temperature_2m[i])}°</b></div>`}
  const lo=Math.min(...D.temperature_2m_min),hi=Math.max(...D.temperature_2m_max);
  const wd=D.time.slice(0,7).map((t,i)=>{const a=(D.temperature_2m_min[i]-lo)/(hi-lo||1)*100,b=(D.temperature_2m_max[i]-lo)/(hi-lo||1)*100;return`<div><b>${i===0?'Heute':WD2[pD(t).getDay()]}</b>${ART[wxKind(D.weather_code[i],1)]}<span style="position:relative;height:5px;background:var(--card2);border-radius:3px"><span class="rg" style="position:absolute;left:${a}%;right:${100-b}%;top:0;bottom:0"></span></span><span>${Math.round(D.temperature_2m_min[i])}° <b>${Math.round(D.temperature_2m_max[i])}°</b></span></div>`}).join('');
  const g=golfDays().sort((a,b)=>b.s-a.s)[0];
  const golf=g?`<div class="golf"><svg class="ic"><use href="#i-flag"/></svg><span>Bester Golftag: <b>${days(g.t)===0?'heute':days(g.t)===1?'morgen':fd(g.t,{weekday:'long'})}</b> – ${Math.round(g.mx)}°, ${g.p}% Regen, Wind ${Math.round(g.w)} km/h${S.shifts[g.t]&&S.shifts[g.t]!=='X'?' · nach/vor deiner '+SH[S.shifts[g.t]].n:''}</span></div>`:'';
  $('wxBody').innerHTML=`<div class="hours">${h}</div><div class="wdays">${wd}</div>${golf}`}

/* ---------- Widgets ---------- */
function ringSvg(p){return`<div class="mring"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="48"/><circle class="fg" cx="60" cy="60" r="48" stroke-dasharray="302" stroke-dashoffset="${302-302*Math.max(0,Math.min(100,p))/100}"/></svg></div>`}
function renderWidgets(ctx){const n=ctx.n,t0=ctx.t0,W=[];
  if(WX){const c=WX.d.current,k=wxKind(c.weather_code,c.is_day),D=WX.d.daily;W.push(`<div class="wg wx ${c.is_day?'':'night'} ${/rain|storm|snow/.test(k)?'rain':''}" data-go="wx">${ART[k].replace('<svg','<svg class="art"')}<span class="wt">${esc(S.loc.name)}</span><div><div class="wv">${Math.round(c.temperature_2m)}°</div><div class="ws">${wxText(c.weather_code)}<br>H:${Math.round(D.temperature_2m_max[0])}° T:${Math.round(D.temperature_2m_min[0])}°</div></div></div>`)}
  else W.push(`<div class="wg wx"><span class="wt">Wetter</span><div class="ws">wird geladen …</div></div>`);
  // Schicht
  const k=ymd(t0),c=S.shifts[k],tm=new Date(t0);tm.setDate(tm.getDate()+1);const cm=S.shifts[ymd(tm)];
  let st='',sv='',sc='none';if(c&&SH[c].s){const e=new Date(t0),[eh,em]=SH[c].e.split(':');e.setHours(+eh,+em);if(n<e){sc=c;sv=SH[c].k;st=SH[c].s+'–'+SH[c].e;const hw=hourAt(k,SH[c].s.slice(0,2));if(hw)st+=`<br>Arbeitsweg: ${hw.t}°${hw.p>=40?', Regen '+hw.p+'%':''}`}}
  if(!sv&&cm){sc=cm;sv=SH[cm].k;st='Morgen'+(SH[cm].s?' '+SH[cm].s+'–'+SH[cm].e:'');const hw=SH[cm].s?hourAt(ymd(tm),SH[cm].s.slice(0,2)):null;if(hw)st+=`<br>Arbeitsweg: ${hw.t}°${hw.p>=40?', Regen '+hw.p+'%':''}`}
  if(!sv){sv=c==='X'?'Frei':'–';sc=c==='X'?'X':'none';st=c==='X'?'Genieß den Tag':'Tippen zum Eintragen'}
  W.push(`<div class="wg sh ${sc}" data-go="sh"><span class="wt"><svg class="ic" style="width:15px;height:15px"><use href="#i-clock"/></svg>Schicht</span><div><div class="wv">${sv}</div><div class="ws">${st}</div></div></div>`);
  // Geld
  const ym=ymd(n).slice(0,7),m=S.money.filter(x=>(x.date||'').startsWith(ym)),out=m.filter(x=>x.type!=='in').reduce((s,x)=>s+x.amount,0),inc=m.filter(x=>x.type==='in').reduce((s,x)=>s+x.amount,0);
  const p=S.budget?out/S.budget*100:(inc?out/inc*100:0),rest=S.budget?S.budget-out:inc-out;
  W.push(`<div class="wg mo" data-go="geld">${ringSvg(p)}<span class="wt">Geld</span><div><div class="wv">${eur(rest)}</div><div class="ws" style="color:var(--mut)">${S.budget?'vom Budget übrig':'übrig im '+n.toLocaleDateString('de-DE',{month:'long'})}</div></div></div>`);
  // Fit
  const f=S.food;if(f){const cw=S.weights.length?S.weights[S.weights.length-1].kg:f.w0,pc=(cw-f.w0)/((f.g-f.w0)||1)*100;const nx=trainNext();
    W.push(`<div class="wg fi" data-go="essen">${ringSvg(pc)}<span class="wt">Fit</span><div><div class="wv">${cw.toLocaleString('de-DE')} kg</div><div class="ws" style="color:var(--mut)">Ziel ${(+f.g).toLocaleString('de-DE')} kg${nx?'<br>Training '+(days(nx.date)===0?'heute':WD2[pD(nx.date).getDay()])+' '+nx.time:''}</div></div></div>`)}
  else W.push(`<div class="wg fi" data-go="essen">${ringSvg(0)}<span class="wt">Fit</span><div><div class="wv">Start</div><div class="ws" style="color:var(--mut)">Plan zum Zunehmen erstellen</div></div></div>`);
  $('widgets').innerHTML=W.join('')}
$('widgets').onclick=e=>{const w=e.target.closest('[data-go]');if(!w)return;haptic();const g=w.dataset.go;if(g==='sh')openSh();else if(g==='wx')$('wxCard').scrollIntoView({behavior:'smooth',block:'start'});else location.hash=g};

/* ---------- Training ---------- */
const TP={A:[['Kniebeugen',3,'8',40],['Bankdrücken',3,'8',30],['Rudern (Langhantel)',3,'10',30],['Schulterdrücken',3,'10',15],['Bizepscurls',2,'12',8]],
          B:[['Kreuzheben',3,'5',50],['Schrägbankdrücken (KH)',3,'10',12],['Latzug',3,'8',35],['Ausfallschritte',3,'10',10],['Trizeps am Kabel',2,'12',15]]};
function trainSlots(){const t0=today(),out=[];let last=-9;const done=Object.keys(S.train.log).filter(d=>days(d)>-7&&days(d)<=0);
  for(let i=0;i<7&&out.length<3-Math.min(3,done.filter(d=>days(d)<0).length);i++){const d=new Date(t0);d.setDate(d.getDate()+i);const k=ymd(d),c=S.shifts[k]||'X';if(i-last<2)continue;if(S.train.log[k])continue;
    const time=c==='F'?'16:30':c==='T'?'17:30':c==='S'?'09:30':'11:00';if(i===0){const [h,mi]=time.split(':');const tt=new Date();tt.setHours(+h,+mi);if(tt<new Date())continue}
    out.push({date:k,time,why:c==='F'?'nach der Frühschicht':c==='T'?'nach der Tagschicht':c==='S'?'vor der Spätschicht':'freier Tag'});last=i}
  return out}
function trainNext(){return trainSlots()[0]||null}
function renderTrain(){const nx=trainNext(),w=S.train.next||'A',L=TP[w];
  $('trHero').innerHTML=`<span class="lbl">Nächstes Training</span><div class="nt">Ganzkörper ${w}</div><div class="nw">${nx?(days(nx.date)===0?'Heute':fd(nx.date,{weekday:'long',day:'numeric',month:'short'}))+', '+nx.time+' Uhr · '+nx.why:'Diese Woche geschafft – stark!'}</div><span class="cd">${L.length} Übungen · ca. 50 Min.</span>`;
  $('trH').textContent='Ganzkörper '+w;$('trSub').textContent='Sätze × Wdh. · kg';
  $('trList').innerHTML=L.map(([n,s,r,def],i)=>{const kg=S.train.kg[n]??def;return`<li><span class="no">${i+1}</span><span class="tx">${esc(n)}<small>${s} × ${r}${S.train.up&&S.train.up[n]?' · <span style="color:var(--grn)">+2,5 kg geschafft</span>':''}</small></span><input class="kg" type="number" step="0.5" inputmode="decimal" data-kg="${esc(n)}" value="${kg}" aria-label="Gewicht ${esc(n)}"></li>`}).join('');
  const sl=trainSlots(),past=Object.keys(S.train.log).filter(d=>days(d)>-7&&days(d)<=0).sort();
  $('trWk').textContent=past.length+' von 3';
  $('trPlan').innerHTML=[...past.map(d=>({date:d,done:1,w:S.train.log[d]})),...sl].slice(0,5).map((x,i)=>`<div class="tp ${x.done?'done':i===past.length?'next':''}"><b>${WD2[pD(x.date).getDay()]}</b><span>${x.done?'Ganzkörper '+x.w+' erledigt':x.time+' Uhr · '+x.why}</span><span class="tag">${x.done?'✓':SH[S.shifts[x.date]||'X'].k}</span></div>`).join('')||'<p class="empty">Trag deine Schichten ein, dann plane ich deine Trainingstage.</p>'}
$('trList').onchange=e=>{const n=e.target.dataset.kg;if(!n)return;S.train.kg[n]=parseFloat(e.target.value)||0;save()};
$('trDone').onclick=()=>{const w=S.train.next||'A';S.train.log[ymd(today())]=w;S.train.up={};TP[w].forEach(([n,,,def])=>{S.train.kg[n]=(S.train.kg[n]??def)+2.5;S.train.up[n]=1});S.train.next=w==='A'?'B':'A';haptic();save();toast('Training gespeichert – nächstes Mal +2,5 kg')};
document.querySelectorAll('#fitSeg button').forEach(b=>b.onclick=()=>{fitTab=b.dataset.fit;haptic();render()});
let fitTab='essen';

/* ---------- Sparziele ---------- */
function renderGoals(){$('goals').innerHTML=S.goals.length?S.goals.map(g=>{const p=Math.min(100,g.saved/g.target*100),left=g.target-g.saved,mo=g.monthly>0?Math.ceil(left/g.monthly):null;
  return`<div class="goal" data-gl="${esc(g.id)}"><span class="gi"><svg class="ic"><use href="#i-piggy"/></svg></span><span><b>${esc(g.name)}</b><small> ${eur(g.saved)} von ${eur(g.target)}${left>0&&mo?' · noch ca. '+mo+' Monat'+(mo>1?'e':''):left<=0?' · erreicht!':''}</small><div class="gb"><i style="width:${p}%"></i></div></span><span style="display:flex;gap:6px"><button type="button" class="ghost mini" data-gadd="${esc(g.id)}">+ €</button></span></div>`}).join(''):'<p class="empty">Noch kein Sparziel. Zum Beispiel: Urlaub Glasgow oder Eigenkapital.</p>'}
$('goalAdd').onclick=()=>{$('goalF').hidden=!$('goalF').hidden;if(!$('goalF').hidden)$('gN').focus()};
$('goalF').onsubmit=e=>{e.preventDefault();S.goals.push({id:uid(),name:$('gN').value.trim(),target:+$('gT').value,monthly:+$('gM').value||0,saved:0});e.target.reset();$('goalF').hidden=true;save();toast('Sparziel angelegt')};
$('goals').onclick=e=>{const b=e.target.closest('[data-gadd]');if(!b)return;const g=S.goals.find(x=>x.id===b.dataset.gadd);const row=b.closest('.goal');
  if(row.querySelector('form'))return;const f=document.createElement('form');f.className='quick';f.style.gridColumn='1/-1';f.innerHTML='<input type="number" step="0.01" inputmode="decimal" placeholder="Betrag einzahlen (minus = abheben)" required><button>OK</button>';row.append(f);f.querySelector('input').focus();
  f.onsubmit=ev=>{ev.preventDefault();const v=parseFloat(f.querySelector('input').value.replace(',','.'))||0;g.saved=Math.max(0,g.saved+v);haptic();save();toast(v>=0?eur(v)+' zu „'+g.name+'“':'Abgehoben')}};

/* ---------- Wischen zum Erledigen ---------- */
function swipable(root){root.addEventListener('pointerdown',e=>{const li=e.target.closest('li');if(!li||!li.querySelector('.chk')||e.target.closest('input,button,a'))return;
  const x0=e.clientX,y0=e.clientY;let dx=0,on=false,bg=null;
  const mv=ev=>{dx=ev.clientX-x0;if(!on&&Math.abs(ev.clientY-y0)>12&&Math.abs(dx)<12){end();return}if(!on&&dx>12){on=true;li.classList.add('swiping');bg=document.createElement('div');bg.className='swipe-bg';bg.textContent='✓ Erledigt';li.parentNode.insertBefore(bg,li);bg.style.top=li.offsetTop+'px';bg.style.height=li.offsetHeight+'px';bg.style.bottom='auto';li.style.transition='none'}
    if(on){li.style.transform=`translateX(${Math.max(0,dx)}px)`;if(dx>90&&!li.dataset.hz){li.dataset.hz=1;haptic()}}};
  const end=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);if(!on)return;li.style.transition='';
    if(dx>90){li.style.transform='translateX(110%)';const c=li.querySelector('.chk');setTimeout(()=>{bg&&bg.remove();if(!c.checked){c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}));c.dispatchEvent(new MouseEvent('click',{bubbles:true}))}},200)}else{li.style.transform='';setTimeout(()=>bg&&bg.remove(),250)}li.classList.remove('swiping');delete li.dataset.hz};
  addEventListener('pointermove',mv);addEventListener('pointerup',end);addEventListener('pointercancel',end)})}
['todo','bills','shop'].forEach(id=>swipable($(id)));

/* ---------- Erinnerungen ---------- */
const NOTI_KEY='meintag.sent';let sent={};try{sent=JSON.parse(localStorage.getItem(NOTI_KEY)||'{}')}catch(e){}
function notify(id,title,body){if(sent[id]||!('Notification' in window)||Notification.permission!=='granted')return;sent[id]=Date.now();try{localStorage.setItem(NOTI_KEY,JSON.stringify(sent))}catch(e){}
  (navigator.serviceWorker&&navigator.serviceWorker.ready?navigator.serviceWorker.ready.then(r=>r.showNotification(title,{body,icon:'icon-192.png',badge:'icon-192.png',tag:id})):Promise.reject()).catch(()=>{try{new Notification(title,{body,icon:'icon-192.png'})}catch(e){}})}
function checkNoti(ctx){const n=ctx.n;ctx.ev.forEach(e=>{if(!e.start)return;const s=evStart(e),m=(s-n)/6e4;const lead=e.shift?60:30;if(m>0&&m<=lead)notify('ev:'+e.id+e.date,e.shift?e.t+' in '+Math.round(m)+' Min.':e.t,e.shift?'Zeit loszufahren'+(hourAt(e.date,e.start.slice(0,2))?' · '+hourAt(e.date,e.start.slice(0,2)).t+'°':''):'Um '+e.start+' Uhr'+(e.loc?' · '+e.loc:'')+(e.note?' – '+e.note.split('\n')[0]:''))});
  if(S.food&&n.getDay()===+S.food.day&&n.getHours()>=9)notify('shop:'+ymd(n),'Heute ist Einkaufstag','Deine Einkaufsliste ist fertig.');
  const tn=trainNext();if(tn&&days(tn.date)===0){const[h,mi]=tn.time.split(':'),t=new Date();t.setHours(+h,+mi);const m=(t-n)/6e4;if(m>0&&m<=60)notify('tr:'+tn.date,'Training um '+tn.time,'Ganzkörper '+(S.train.next||'A')+' steht an.')}
  S.bills.filter(b=>!b.paid&&b.due&&days(b.due)===1).forEach(b=>{if(n.getHours()>=9)notify('bill:'+b.id,'Rechnung morgen fällig',b.firma+' – '+eur(b.amount))})}
function notiLabel(){const b=$('notiB');if(!('Notification' in window)){b.textContent='Nicht möglich';b.disabled=true;return}b.textContent=Notification.permission==='granted'?'Aktiv ✓':Notification.permission==='denied'?'Blockiert':'Aktivieren'}
$('notiB').onclick=async()=>{if(!('Notification' in window))return;try{await Notification.requestPermission()}catch(e){}notiLabel();if(Notification.permission==='granted')notify('test'+Date.now(),'Erinnerungen sind an','So sieht eine Erinnerung von Mein Tag aus.')};
$('shIcs').onclick=()=>{const ks=Object.keys(S.shifts).filter(k=>days(k)>=0&&SH[S.shifts[k]].s).sort();if(!ks.length){toast('Keine kommenden Schichten eingetragen');return}
  const f=s=>s.replace(/[-:]/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mein Tag//DE'];ks.forEach(k=>{const c=SH[S.shifts[k]];L.push('BEGIN:VEVENT','UID:shift-'+k+'@meintag','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;TZID=Europe/Berlin:'+f(k)+'T'+f(c.s)+'00','DTEND;TZID=Europe/Berlin:'+f(k)+'T'+f(c.e)+'00','SUMMARY:'+c.n,'BEGIN:VALARM','TRIGGER:-PT60M','ACTION:DISPLAY','DESCRIPTION:'+c.n+' in 1 Stunde','END:VALARM','END:VEVENT')});L.push('END:VCALENDAR');
  dl(new Blob([L.join('\r\n')],{type:'text/calendar'}),'schichten.ics');toast(ks.length+' Schichten exportiert – Datei öffnen, um sie in den Kalender zu übernehmen')};

/* ---------- Ort ---------- */
$('locB').onclick=async()=>{const q=$('loc').value.trim();if(!q)return;try{const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=de&name='+encodeURIComponent(q));const j=await r.json();const g=j.results&&j.results[0];if(!g){toast('Ort nicht gefunden');return}
  S.loc={name:g.name,lat:g.latitude,lon:g.longitude};save();WX=null;loadWx(true);toast('Wetter für '+g.name)}catch(e){toast('Ortssuche gerade nicht möglich')}};
$('setBtn').addEventListener('click',()=>{$('loc').value=S.loc.name;notiLabel()});

/* ---------- Hook in render() ---------- */
function renderExt(B,ctx){renderWidgets(ctx);renderWx();renderGoals();
  $('fitEssen').hidden=fitTab!=='essen';$('fitTraining').hidden=fitTab!=='training';document.querySelectorAll('#fitSeg button').forEach(b=>b.classList.toggle('on',b.dataset.fit===fitTab));renderTrain();
  // Illustrationen in Gerichte und Reisen
  document.querySelectorAll('#meals li').forEach(li=>{const tm=li.querySelector('.tm');if(!tm||li.querySelector('.art'))return;const r=RC[+li.dataset.ml],[k,bg]=mealKind(r[0]);const a=document.createElement('span');a.className='art';a.style.background=bg;a.innerHTML=MART[k];li.prepend(a);const tt=tm.textContent.match(/^(\d\d:\d\d)(.*)$/);const sm=li.querySelector('small');if(tt&&sm)sm.textContent=tt[1]+' · '+tt[2]+' · '+sm.textContent;tm.remove()});
  document.querySelectorAll('#trips .trip').forEach((el,i)=>{if(el.querySelector('svg.scene'))return;const t=S.trips.find(x=>x.id===el.dataset.trip);el.insertAdjacentHTML('afterbegin',tripScene(t&&t.kind||'golf',i))});
  // Briefing: Wetter & Training
  const tn=trainNext();if(S.food&&tn&&days(tn.date)===0)B.push(['b','dumbbell',`<b>Training heute ${tn.time}</b> – Ganzkörper ${S.train.next||'A'}`,'essen']);
  const g=golfDays().filter(x=>x.s>=75&&days(x.t)<=2)[0];if(g)B.push(['gr','flag',`<b>Golfwetter ${days(g.t)===0?'heute':days(g.t)===1?'morgen':fd(g.t,{weekday:'long'})}</b> – ${Math.round(g.mx)}°, kaum Regen`,'wx']);
  const k=ymd(ctx.t0),c=S.shifts[k];if(WX&&c&&SH[c].s){const hw=hourAt(k,SH[c].s.slice(0,2));if(hw&&hw.p>=50&&ctx.n.getHours()<+SH[c].s.slice(0,2))B.push(['a','umbrella',`Regen zur Schicht (${hw.p}%) – Jacke einpacken`,'wx'])}
  checkNoti(ctx);if(typeof renderExt2==='function')renderExt2(B,ctx)}
// Briefing-Link 'wx'
$('brief').addEventListener('click',e=>{const li=e.target.closest('[data-go="wx"]');if(li){e.stopImmediatePropagation();$('wxCard').scrollIntoView({behavior:'smooth'})}},true);
// Rubrik Essen-Tab: Training-Ansicht aus Briefing
addEventListener('hashchange',()=>{window.scrollTo(0,0)});

/* ---------- Start ---------- */
setInterval(render,20000);loadWx();setInterval(()=>loadWx(),30*60e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();loadWx()}});
