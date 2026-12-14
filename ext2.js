/* Mein Tag – Teil 2: Sync, Trading-Gewinn, Einkaufszettel, Rezepte aus dem Netz, App-Installation */
S.shopX=S.shopX||[];S.sync=S.sync||{url:'',token:''};

/* ---------- Rezepte aus dem Netz (Quelle verlinkt, Mengen pro Portion) ---------- */
[
['Asiatische Hähnchen-Nudelpfanne','m',778,63,'fleisch gluten nuss',[['Mie-Nudeln',100,'g','Trocken'],['Paprika',0.5,'Stk','Obst & Gemüse'],['Frühlingszwiebeln',1,'Stk','Obst & Gemüse'],['Karotten',1,'Stk','Obst & Gemüse'],['Hähnchenbrust',180,'g','Fleisch & Fisch'],['Sojasoße',25,'ml','Trocken'],['Erdnüsse geröstet',10,'g','Trocken'],['Rapsöl',15,'ml','Trocken']],'Nudeln 3–5 Min. kochen. Hähnchen in Streifen scharf anbraten, Paprika, Karotte und Frühlingszwiebel kurz mitbraten, Nudeln und Sojasoße dazu, mit Erdnüssen bestreuen.','https://sporteve.de/fileadmin/images/clubs/sporteve/user_upload/FS_Druckvorlage_Asiatische_Haehnchen_Nudelpfanne.pdf'],
['Reis-Bowl mit Hähnchen & Ei','m',780,70,'fleisch',[['Naturreis',75,'g','Trocken'],['Hähnchenbrust',190,'g','Fleisch & Fisch'],['Eier',1.5,'Stk','Kühlregal'],['Karotten',1,'Stk','Obst & Gemüse'],['Frühlingszwiebeln',0.5,'Stk','Obst & Gemüse'],['Kürbiskerne',20,'g','Trocken'],['Rapsöl',10,'ml','Trocken']],'Reis kochen, Eier hart kochen, Hähnchen anbraten. Möhren raspeln, alles in Boxen schichten, mit Kürbiskernen toppen. Ideal zum Vorkochen. (Portion für dein Ziel vergrößert, kcal geschätzt.)','https://www.lecker.de/reis-bowl-mit-haehnchen-und-ei-132958.html'],
['Pasta-Veggie-Pfanne mit Feta','m',738,28,'laktose gluten nuss',[['Vollkornnudeln',120,'g','Trocken'],['Kirschtomaten',100,'g','Obst & Gemüse'],['Feta',50,'g','Kühlregal'],['Rucola',30,'g','Obst & Gemüse'],['Zwiebeln',0.5,'Stk','Obst & Gemüse'],['Pinienkerne',10,'g','Trocken'],['Olivenöl',5,'ml','Trocken']],'Nudeln kochen. Zwiebel und Tomaten in Öl anbraten, Nudeln mit etwas Nudelwasser dazu, Feta zerbröseln, Rucola und Pinienkerne drüber.','https://professional.auto-motor-und-sport.de/static-download/news/8861976/mh_erfolgreich_abnehmen_ep_woche_06.pdf'],
['Reis mit Hähnchen, Tomatensoße & Mais','m',575,45,'fleisch',[['Reis',100,'g','Trocken'],['Hähnchenbrust',150,'g','Fleisch & Fisch'],['Passierte Tomaten',200,'g','Trocken'],['Mais',80,'g','Trocken']],'Tomatensoße mit Salz und Pfeffer 20 Min. köcheln, Hähnchen und Mais dazu, kurz braten, mit Reis servieren.','https://foodiary.app/rezepte/reis-mit-haehnchen-tomatensosse-und-mais-271'],
['Kresse-Spiegelei auf Brot','b',563,30,'gluten',[['Eier',3,'Stk','Kühlregal'],['Vollkornbrot',100,'g','Brot'],['Tomaten',1,'Stk','Obst & Gemüse'],['Zwiebeln',0.5,'Stk','Obst & Gemüse'],['Kresse',1,'Stk','Obst & Gemüse']],'Zwiebel kurz anbraten, Spiegeleier darauf braten, auf Brot mit Tomate legen und mit Kresse bestreuen.','https://professional.auto-motor-und-sport.de/static-download/news/8861976/mh_erfolgreich_abnehmen_ep_woche_06.pdf']
].forEach(r=>RC.push(r));

// Quelle im Gericht-Fenster anzeigen
document.addEventListener('click',e=>{const m=e.target.closest('[data-ml]');if(!m)return;setTimeout(()=>{const r=RC[+m.dataset.ml];let a=$('mlSrc');if(!a){a=document.createElement('a');a.id='mlSrc';a.className='btn ghost';a.target='_blank';a.rel='noopener';a.style.marginTop='12px';a.style.width='100%';$('mlS').after(a)}
  if(r[7]){a.hidden=false;a.href=r[7];a.textContent='Original-Rezept öffnen ('+new URL(r[7]).hostname.replace('www.','')+')'}else a.hidden=true;
  const [k,bg]=mealKind(r[0]);let h=$('mlArt');if(!h){h=document.createElement('div');h.id='mlArt';h.className='art-h';$('mlH').closest('h2').after(h)}h.style.background=bg;h.innerHTML=MART[k]},0)});

/* ---------- Einkaufszettel (eigene Sachen + Wocheneinkauf) ---------- */
function shopText(){const L=[];if(S.shopX.filter(x=>!x.d).length)L.push(...S.shopX.filter(x=>!x.d).map(x=>'• '+x.t));
  if(S.food&&S.food.plan){const g=shopping(S.food.plan);Object.keys(g).forEach(k=>g[k].forEach(x=>{if(!S.food.plan.checked[x.n+'|'+x.u])L.push('• '+x.n+' – '+fmtQ(x.q,x.u))}))}return'Einkaufszettel\n'+L.join('\n')}
function renderZettel(){const open=S.shopX.filter(x=>!x.d),done=S.shopX.filter(x=>x.d);
  let plan='';if(S.food&&S.food.plan){const g=shopping(S.food.plan),all=Object.values(g).flat(),left=all.filter(x=>!S.food.plan.checked[x.n+'|'+x.u]).length;plan=`<a class="zlink" href="#essen" id="zPlan"><span class="gi" style="background:linear-gradient(135deg,var(--org),var(--pink))"><svg class="ic"><use href="#i-cart"/></svg></span><span><b>Wocheneinkauf aus deinem Essensplan</b><small>${left} von ${all.length} noch offen · Einkauf ${WD2[+S.food.day]}</small></span><span class="chev">›</span></a>`}
  $('zettel').innerHTML=(open.length?`<ul class="list">${open.map(x=>`<li data-zx="${esc(x.id)}"><input type="checkbox" class="chk" aria-label="gekauft"><span class="tx">${esc(x.t)}</span><button class="x" data-zdel="${esc(x.id)}" aria-label="Entfernen">✕</button></li>`).join('')}</ul>`:'<p class="empty">Nichts drauf. Schreib oben, was du brauchst.</p>')+(done.length?`<button type="button" class="ghost mini" id="zClr" style="margin-top:8px">${done.length} gekauft – entfernen</button>`:'')+plan}
$('zf').onsubmit=e=>{e.preventDefault();$('zI').value.split(/,|\n/).map(x=>x.trim()).filter(Boolean).forEach(t=>S.shopX.push({id:uid(),t,d:false}));$('zI').value='';haptic();save()};
$('zettel').addEventListener('change',e=>{const li=e.target.closest('[data-zx]');if(!li)return;const x=S.shopX.find(y=>y.id===li.dataset.zx);li.classList.add('gone');setTimeout(()=>{x.d=true;save()},350)});
$('zettel').addEventListener('click',e=>{const d=e.target.closest('[data-zdel]');if(d){S.shopX=S.shopX.filter(y=>y.id!==d.dataset.zdel);save()}if(e.target.id==='zClr'){S.shopX=S.shopX.filter(y=>!y.d);save()}if(e.target.closest('#zPlan')){fitTab='essen';setTimeout(()=>$('shop').scrollIntoView({behavior:'smooth'}),80)}});
$('zShare').onclick=async()=>{const t=shopText();try{if(navigator.share){await navigator.share({title:'Einkaufszettel',text:t});return}}catch(e){return}try{await navigator.clipboard.writeText(t);toast('Einkaufszettel kopiert')}catch(e){toast('Kopieren nicht möglich')}};
swipable($('zettel'));

/* ---------- Sync über eigenen Cloudflare Worker ---------- */
let syncT=null,syncing=false,lastPush=0;
const syncOn=()=>S.sync&&/^https:\/\//.test(S.sync.url)&&S.sync.token.length>=20;
function syncState(t){const el=$('syncSt');if(el)el.textContent=t}
async function pull(){if(!syncOn())return;try{const r=await fetch(S.sync.url.replace(/\/$/,'')+'/data',{headers:{Authorization:'Bearer '+S.sync.token}});if(!r.ok)throw r.status;const o=await r.json();
  const lt=+(localStorage.getItem('meintag.ts')||0);if(o.data&&o.ts>lt){const keep=S.sync;S=Object.assign(S,o.data);S.sync=keep;try{localStorage.setItem(KEY,JSON.stringify(S));localStorage.setItem('meintag.ts',o.ts)}catch(e){}render()}syncState('Synchronisiert '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}))}catch(e){syncState(e===401?'Code falsch':'Server nicht erreichbar')}}
async function push(){if(!syncOn()||syncing)return;syncing=true;const ts=Date.now();try{const data=Object.assign({},S);delete data.sync;
  const r=await fetch(S.sync.url.replace(/\/$/,'')+'/data',{method:'PUT',headers:{Authorization:'Bearer '+S.sync.token,'Content-Type':'application/json'},body:JSON.stringify({ts,data})});
  if(r.status===409){await pull()}else if(r.ok){localStorage.setItem('meintag.ts',ts);syncState('Synchronisiert '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}))}else syncState(r.status===401?'Code falsch':'Fehler '+r.status)}catch(e){syncState('Server nicht erreichbar')}finally{syncing=false}}
// jedes Speichern löst verzögert einen Upload aus
const _save=save;save=function(){try{localStorage.setItem('meintag.ts',Date.now())}catch(e){}_save();clearTimeout(syncT);syncT=setTimeout(push,1500)};
$('syU').value=S.sync.url||'https://mein-tag.johannnes-seidel.workers.dev';$('syT').value=S.sync.token||'';
$('syGen').onclick=()=>{const a=new Uint8Array(24);crypto.getRandomValues(a);$('syT').value=[...a].map(x=>x.toString(16).padStart(2,'0')).join('');toast('Code erstellt – genau diesen Code bei Cloudflare als APP_TOKEN eintragen')};
$('syCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('syT').value);toast('Code kopiert')}catch(e){}};
$('sySave').onclick=async()=>{let tk=$('syT').value.trim();if(tk.length<20){const a=new Uint8Array(24);crypto.getRandomValues(a);tk=[...a].map(x=>x.toString(16).padStart(2,'0')).join('');$('syT').value=tk}
  S.sync={url:($('syU').value.trim()||'https://mein-tag.johannnes-seidel.workers.dev').replace(/\/$/,''),token:tk};$('syU').value=S.sync.url;_save();syncState('Verbinde …');
  try{const r=await fetch(S.sync.url+'/pair',{method:'POST',headers:{Authorization:'Bearer '+tk}});const j=await r.json().catch(()=>({}));if(r.status===409&&!j.ok){syncState('Server ist schon mit einem anderen Gerät gekoppelt – dort unter ⚙︎ „Kopieren“ und hier einfügen.');return}}catch(e){syncState('Server nicht erreichbar');return}
  await pull();await push();loadTrade(true);if(typeof syncState==='function')syncState('Verbunden ✓');toast('Verbunden ✓')};

/* ---------- Trading-Bot: Tagesgewinn ---------- */
let TR=null;try{TR=JSON.parse(localStorage.getItem('meintag.tr')||'null')}catch(e){}
async function loadTrade(force){if(!syncOn())return;if(!force&&TR&&Date.now()-TR.at<5*60e3)return;try{const r=await fetch(S.sync.url.replace(/\/$/,'')+'/alpaca',{headers:{Authorization:'Bearer '+S.sync.token}});if(!r.ok){TR={err:r.status,at:Date.now()};}else TR=await r.json();try{localStorage.setItem('meintag.tr',JSON.stringify(TR))}catch(e){}render()}catch(e){}}
function tradeWidget(){const up=TR&&!TR.err&&TR.dayPL>=0;
  if(!syncOn())return`<div class="wg trd none" data-tr="set"><span class="wt">Trading-Bot</span><div class="ws">Tagesgewinn anzeigen: einmal den Server einrichten (⚙︎)</div></div>`;
  if(!TR||TR.err)return`<div class="wg trd none" data-tr="set"><span class="wt">Trading-Bot</span><div class="ws">${TR&&TR.err===404?'Alpaca-Schlüssel im Worker noch nicht eingetragen':'Wird geladen …'}</div></div>`;
  const best=[...(TR.positions||[])].sort((a,b)=>b.pl-a.pl).slice(0,3).map(p=>`<span class="tp2 ${p.pl>=0?'up':'dn'}">${esc(p.s)} ${p.pl>=0?'+':''}${p.pl.toFixed(2)} $</span>`).join('');
  return`<div class="wg trd ${up?'up':'dn'}" data-tr="1"><span class="wt">Trading-Bot · heute${TR.paper?' · Spielgeld':''}</span><div><div class="wv">${up?'+':''}${TR.dayPL.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})} $</div><div class="ws">${up?'▲':'▼'} ${Math.abs(TR.dayPct).toFixed(2).replace('.',',')} % · Depot ${TR.equity.toLocaleString('de-DE',{maximumFractionDigits:0})} $</div><div class="tps">${best}</div></div></div>`}
$('widgets').addEventListener('click',e=>{const t=e.target.closest('[data-tr]');if(!t)return;e.stopImmediatePropagation();if(t.dataset.tr==='set'){$('setBtn').click();setTimeout(()=>$('syU').scrollIntoView({behavior:'smooth'}),200)}else loadTrade(true)},true);

/* ---------- Als App installieren ---------- */
let deferredPrompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;render()});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function installCard(){if(standalone()||localStorage.getItem('meintag.noinst'))return'';const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  return`<div class="card inst"><img src="icon-192.png" alt="" width="52" height="52"><div><b>Mein Tag als App</b><small>${deferredPrompt?'Direkt auf dem Home-Bildschirm, mit eigenem Icon und ohne Browserleiste.':ios?'In Safari unten auf <b>Teilen</b> <svg class="ic" style="width:15px;height:15px;vertical-align:-2px"><use href="#i-share"/></svg> und dann <b>„Zum Home-Bildschirm“</b> tippen.':'Im Browser-Menü „App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen.'}</small></div>${deferredPrompt?'<button type="button" class="mini" id="instB">Installieren</button>':''}<button type="button" class="x" id="instX" aria-label="Ausblenden">✕</button></div>`}
document.addEventListener('click',async e=>{if(e.target.closest('#instX')){localStorage.setItem('meintag.noinst',1);render()}if(e.target.closest('#instB')&&deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice.catch(()=>{});deferredPrompt=null;render()}});

/* ---------- Hook ---------- */
function renderExt2(B,ctx){renderZettel();
  const w=$('widgets');w.insertAdjacentHTML('beforeend',tradeWidget());
  const ic=$('instSlot');if(ic)ic.innerHTML=installCard();
  if(TR&&!TR.err&&Math.abs(TR.dayPL)>=1)B.push([TR.dayPL>=0?'gr':'a','trend',`Trading-Bot heute <b>${TR.dayPL>=0?'+':''}${TR.dayPL.toFixed(2).replace('.',',')} $</b>`,'']);
  const zo=S.shopX.filter(x=>!x.d).length;if(zo)B.push(['b','cart',`${zo} Sache${zo>1?'n':''} auf dem Einkaufszettel`,'liste'])}


/* ---------- Import per Link (#import=…) ---------- */
(function(){const h=location.hash;if(!h.startsWith('#import='))return;try{const b=h.slice(8).replace(/-/g,'+').replace(/_/g,'/');const j=JSON.parse(decodeURIComponent(escape(atob(b))));let n=0;
  if(j.settings){Object.assign(S,j.settings.root||{});S.plan=Object.assign(S.plan||{},j.settings.plan||{})}
  if(j.food){const f=j.food;f.w0=f.w0||f.w;f.start=f.start||ymd(today());S.food=f;S.food.plan=makePlan(f,Date.now());n++}
  (j.goals||[]).forEach(g=>{if(!S.goals.some(x=>x.name===g.name)){S.goals.push(Object.assign({id:uid(),saved:0},g));n++}});
  if(j.settings||j.food)n=n||1;
  (j.trips||[]).forEach(t=>{if(S.trips.some(x=>x.name===t.name&&x.from===t.from))return;const k=t.kind||'golf';
    S.trips.push({id:uid(),name:t.name,from:t.from||'',to:t.to||'',budget:t.budget||'',kind:k,note:t.note||'',pack:[...PACK.basis,...(PACK[k]||[])].map(x=>({t:x,d:false})),todo:TODO.map(([x,b])=>({t:x,before:b,d:(t.done||[]).some(d=>x.toLowerCase().includes(d))}))});n++});
  save();history.replaceState(null,'',j.food||j.settings?'#heute':'#reisen');setTimeout(()=>toast(n?'Übernommen ✓':'War schon alles da'),400)}catch(e){history.replaceState(null,'','#reisen');setTimeout(()=>toast('Import-Link ungültig'),400)}})();
route();render();pull().then(()=>loadTrade());setInterval(()=>loadTrade(),5*60e3);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){pull();loadTrade()}});
