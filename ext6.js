/* Mein Tag – Teil 6: Leben (Freunde, Nachrichten, Rezepte, Reisen) */
S.friends=S.friends||[];let lifeTab='reisen',newsCat='nbg';
/* ---------- Unterbereiche im Tab „Leben“ ---------- */
function renderLife(){document.querySelectorAll('#lifeSeg button').forEach(b=>b.classList.toggle('on',b.dataset.l===lifeTab));
  ['reisen','freunde','news','rezepte'].forEach(x=>{const el=$('l-'+x);if(el)el.hidden=x!==lifeTab});$('tripAdd').hidden=lifeTab!=='reisen';$('frAdd').hidden=lifeTab!=='freunde'}
document.querySelectorAll('#lifeSeg button').forEach(b=>b.onclick=()=>{lifeTab=b.dataset.l;haptic();renderLife();if(lifeTab==='news')loadNews()});

/* ---------- Freunde ---------- */
const nextBday=f=>{if(!f.bday)return null;const[m,d]=f.bday.slice(-5).split('-').map(Number),t=today();let n=new Date(t.getFullYear(),m-1,d);if(n<t)n.setFullYear(t.getFullYear()+1);return n};
const ageAt=(f,n)=>f.bday&&f.bday.length===10?n.getFullYear()-+f.bday.slice(0,4):null;
function renderFriends(){const L=[...S.friends].sort((a,b)=>(nextBday(a)||9e15)-(nextBday(b)||9e15));
  $('friends').innerHTML=L.length?L.map(f=>{const n=nextBday(f),dd=n?Math.round((n-today())/864e5):null,ag=n?ageAt(f,n):null,since=f.last?-days(f.last):null;
    const debt=(S.debts||[]).filter(d=>!d.paid&&d.person.toLowerCase().includes(f.name.toLowerCase().split(' ')[0])).reduce((s,d)=>s+(d.dir==='in'?d.amount:-d.amount),0);
    const ini=f.name.split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
    return`<div class="fr" data-fr="${esc(f.id)}"><span class="av" style="background:hsl(${[...f.name].reduce((s,c)=>s+c.charCodeAt(0),0)%360} 70% 52%)">${esc(ini)}</span><span><b>${esc(f.name)}</b><small>${n?(dd===0?'🎂 Heute Geburtstag'+(ag?' ('+ag+')':'')+'!':dd<=14?'🎂 in '+dd+' Tag'+(dd>1?'en':'')+(ag?' – wird '+ag:''):'Geburtstag '+n.toLocaleDateString('de-DE',{day:'numeric',month:'short'})):'Kein Geburtstag eingetragen'}${since!=null?' · gemeldet vor '+since+' T.':''}${debt?` · <span style="color:${debt>0?'var(--grn)':'var(--red)'}">${debt>0?'schuldet dir '+eur(debt):'du schuldest '+eur(-debt)}</span>`:''}</small>${f.gift?`<small>🎁 ${esc(f.gift)}</small>`:''}</span><span class="frb"><button type="button" class="ghost mini" data-frmsg="${esc(f.id)}">Melden</button></span></div>`}).join(''):'<div class="es" style="padding:24px 10px"><span class="esi">👋</span><b>Deine Leute</b><span class="mut">Trag Freunde und Familie ein – mit Geburtstag, Geschenkideen und wann du dich zuletzt gemeldet hast.</span></div>'}
$('frAdd').onclick=()=>{frEdit=null;$('frH').textContent='Neue Person';['frN','frB','frP','frG','frNo'].forEach(i=>$(i).value='');$('frDel').hidden=true;open_('shFr')};
let frEdit=null;
$('friends').addEventListener('click',async e=>{const m=e.target.closest('[data-frmsg]');if(m){e.stopPropagation();const f=S.friends.find(x=>x.id===m.dataset.frmsg);f.last=ymd(today());save();
    const n=nextBday(f),dd=n?Math.round((n-today())/864e5):99,t=dd===0?`Alles Gute zum Geburtstag, ${f.name.split(' ')[0]}! 🎉`:`Hey ${f.name.split(' ')[0]}, wie geht's dir? Lange nichts gehört – Lust die Tage mal was zu machen?`;
    const ph=(f.phone||'').replace(/[^\d+]/g,'').replace(/^0/,'+49').replace(/^\+/,'');if(ph){location.href='https://wa.me/'+ph+'?text='+encodeURIComponent(t);return}
    try{if(navigator.share){await navigator.share({text:t});return}}catch(x){return}try{await navigator.clipboard.writeText(t);toast('Nachricht kopiert')}catch(x){}return}
  const r=e.target.closest('[data-fr]');if(!r)return;const f=S.friends.find(x=>x.id===r.dataset.fr);frEdit=f.id;$('frH').textContent=f.name;$('frN').value=f.name;$('frB').value=f.bday&&f.bday.length===10?f.bday:(f.bday?'2000-'+f.bday:'');$('frP').value=f.phone||'';$('frG').value=f.gift||'';$('frNo').value=f.note||'';$('frDel').hidden=false;open_('shFr')});
$('frF').onsubmit=e=>{e.preventDefault();const o={name:$('frN').value.trim(),bday:$('frB').value,phone:$('frP').value.trim(),gift:$('frG').value.trim(),note:$('frNo').value.trim()};if(!o.name)return;
  if(frEdit)Object.assign(S.friends.find(x=>x.id===frEdit),o);else S.friends.push(Object.assign({id:uid(),last:''},o));save();close_($('shFr'));toast('Gespeichert')};
$('frDel').onclick=()=>{const f=S.friends.find(x=>x.id===frEdit);S.friends=S.friends.filter(x=>x!==f);save();close_($('shFr'));toast('Gelöscht',()=>{S.friends.push(f);save()})};

/* ---------- Nachrichten (Google News über rss2json) ---------- */
const NEWS={nbg:['Nürnberg','Nürnberg'],de:['Deutschland','Deutschland Nachrichten'],boerse:['Börse','Börse Aktien DAX'],golf:['Golf','Golf Turnier'],tech:['KI & Tech','Künstliche Intelligenz']};
let NW={};try{NW=JSON.parse(localStorage.getItem('meintag.news')||'{}')}catch(e){}
async function loadNews(force){const c=newsCat;if(!force&&NW[c]&&Date.now()-NW[c].at<30*60e3){renderNews();return}$('news').innerHTML='<p class="empty">Lade Nachrichten …</p>';
  try{const rss='https://news.google.com/rss/search?q='+encodeURIComponent(NEWS[c][1])+'&hl=de&gl=DE&ceid=DE:de';const r=await fetch('https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(rss));const j=await r.json();if(j.status!=='ok')throw 0;
    NW[c]={at:Date.now(),items:j.items.slice(0,15).map(x=>({t:x.title,l:x.link,d:x.pubDate,s:(x.author||'')}))};try{localStorage.setItem('meintag.news',JSON.stringify(NW))}catch(e){}renderNews()}catch(e){$('news').innerHTML='<p class="empty">Nachrichten gerade nicht erreichbar.</p>'}}
function renderNews(){document.querySelectorAll('#newsSeg button').forEach(b=>b.classList.toggle('on',b.dataset.n===newsCat));const N=NW[newsCat];if(!N)return;
  $('news').innerHTML=N.items.map(x=>{const m=x.t.match(/^(.*) - ([^-]+)$/),title=m?m[1]:x.t,src=m?m[2]:x.s,dt=new Date(x.d.replace(' ','T')+'Z'),h=Math.round((Date.now()-dt)/36e5);
    return`<a class="nw" href="${/^https:\/\//.test(x.l)?esc(x.l):'#'}" target="_blank" rel="noopener"><b>${esc(title)}</b><small>${esc(src)} · ${isNaN(h)?'':h<1?'gerade eben':h<24?'vor '+h+' Std.':'vor '+Math.round(h/24)+' T.'}</small></a>`}).join('')}
document.querySelectorAll('#newsSeg button').forEach(b=>b.onclick=()=>{newsCat=b.dataset.n;loadNews()});

/* ---------- Rezeptbuch ---------- */
let rcType='m',rcQ='';
function renderRecipes(){document.querySelectorAll('#rcSeg button').forEach(b=>b.classList.toggle('on',b.dataset.t===rcType));const q=rcQ.toLowerCase();
  const L=RC.map((r,i)=>({r,i})).filter(x=>x.r[1]===rcType&&(!q||x.r[0].toLowerCase().includes(q)||x.r[5].some(z=>z[0].toLowerCase().includes(q))));
  $('recipes').innerHTML=L.length?L.map(({r,i})=>{const[k,bg]=mealKind(r[0]);return`<div class="rc" data-ml="${i}" data-sc="1"><span class="art" style="background:${bg}">${MART[k]}</span><span><b>${esc(r[0])}</b><small>${r[2]} kcal · ${r[3]} g Eiweiß${r[7]?' · aus dem Netz':''}</small></span><button type="button" class="ghost mini" data-rcadd="${i}" aria-label="Zutaten auf Einkaufszettel">+ 🛒</button></div>`}).join(''):'<p class="empty">Nichts gefunden.</p>'}
document.querySelectorAll('#rcSeg button').forEach(b=>b.onclick=()=>{rcType=b.dataset.t;renderRecipes()});
$('rcQ').oninput=()=>{rcQ=$('rcQ').value;renderRecipes()};
$('recipes').addEventListener('click',e=>{const b=e.target.closest('[data-rcadd]');if(!b)return;e.stopPropagation();const r=RC[+b.dataset.rcadd];r[5].forEach(([n,q,u])=>S.shopX.push({id:uid(),t:n+' ('+fmtQ(q,u)+')',d:false}));haptic();save();toast(r[5].length+' Zutaten auf dem Einkaufszettel')},true);

/* ---------- Hook ---------- */
const _r6=renderExt2;renderExt2=function(B,ctx){_r6(B,ctx);renderLife();renderFriends();renderRecipes();
  S.friends.forEach(f=>{const n=nextBday(f);if(!n)return;const dd=Math.round((n-today())/864e5);if(dd<=3)B.unshift([dd===0?'r':'a','cal',dd===0?`<b>${esc(f.name)}</b> hat heute Geburtstag 🎂`:`<b>${esc(f.name)}</b> hat ${dd===1?'morgen':'in '+dd+' Tagen'} Geburtstag${f.gift?' – Idee: '+esc(f.gift):''}`,'reisen'])});
  const quiet=S.friends.filter(f=>f.last&&-days(f.last)>=30).sort((a,b)=>a.last>b.last?1:-1)[0];if(quiet)B.push(['b','check',`Lange nichts von <b>${esc(quiet.name)}</b> gehört – melde dich mal`,'reisen'])};
// Assistent kennt Freunde
if(typeof ctxSummary==='function'){const _c=ctxSummary;ctxSummary=function(){const o=JSON.parse(_c());o.freunde=S.friends.map(f=>f.name+(f.bday?' Geb. '+f.bday:'')+(f.gift?' Geschenkidee '+f.gift:'')+(f.last?' zuletzt gemeldet '+f.last:''));return JSON.stringify(o)}}
render();
