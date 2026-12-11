const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pD=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,b-1,c)};
const now=()=>new Date();
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const days=s=>Math.round((pD(s)-today())/864e5);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const eur=n=>(+n||0).toLocaleString('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:(n%1?2:0)});
const fd=(s,o)=>pD(s).toLocaleDateString('de-DE',o||{day:'numeric',month:'short'});

/* Speicher */
const KEY='meintag.v1';
let S={name:'',events:[],todos:[],money:[],bills:[],trips:[],budget:0,food:null,weights:[],shifts:{}};
const SH={F:{n:'Frühschicht',k:'Früh',s:'06:00',e:'14:45'},T:{n:'Tagschicht',k:'Tag',s:'07:30',e:'16:15'},S:{n:'Spätschicht',k:'Spät',s:'13:15',e:'22:00'},X:{n:'Frei',k:'Frei'}};
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
S.shifts=S.shifts||{};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Speichern nicht möglich (privater Modus?)')}render()};

let tT;function toast(m,undo){clearTimeout(tT);document.querySelector('.toast')?.remove();const t=document.createElement('div');t.className='toast';const sp=document.createElement('span');sp.textContent=m;t.append(sp);
  if(undo){const b=document.createElement('button');b.textContent='Rückgängig';b.onclick=()=>{undo();t.remove()};t.append(b)}document.body.append(t);tT=setTimeout(()=>t.remove(),4500)}

/* Termine */
const evStart=e=>{const d=pD(e.date);if(e.start){const[h,m]=e.start.split(':');d.setHours(+h,+m)}return d};
const evEnd=e=>{const d=pD(e.date);if(e.end){const[h,m]=e.end.split(':');d.setHours(+h,+m)}else d.setHours(23,59);return d};
function rel(d){const m=Math.round((d-now())/6e4);if(m<=0)return'läuft gerade';if(m<60)return'in '+m+' Min.';const h=Math.floor(m/60);if(h<24)return'in '+h+' Std.'+(m%60?' '+m%60+' Min.':'');const dd=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-today())/864e5);return dd===1?'morgen':'in '+dd+' Tagen'}

/* Kategorien */
const CATS=[['Essen',/essen|lebensmittel|rewe|edeka|aldi|lidl|netto|kaufland|penny|restaurant|döner|pizza|mcdonald|burger|imbiss|bäcker|café|kaffee|lieferando/i],['Golf',/golf|range|greenfee|turnier|schläger|bälle/i],['Mobilität',/tank|sprit|benzin|bahn|ticket|auto|parken|uber|flix|werkstatt|tüv|kfz/i],['Abos',/abo|netflix|spotify|claude|anthropic|apple|google|telekom|vodafone|o2|handy|vertrag|sky|prime/i],['Shopping',/temu|amazon|zalando|kleidung|suitsupply|vinted|schuhe|hose|hemd|ikea/i],['Freizeit',/kino|bar|club|party|event|konzert|ausgehen|urlaub|hotel|flug|reise/i],['Rechnungen',/rechnung|versicherung|gebühr|steuer|arzt|apotheke/i]];
const catOf=t=>(CATS.find(c=>c[1].test(t))||['Sonstiges'])[0];

/* Render */
function render(){
  const n=now(),t0=today(),ym=ymd(n).slice(0,7);
  const h=n.getHours();$('clock').textContent=pad(h)+':'+pad(n.getMinutes());$('greet').textContent=(h<11?'Guten Morgen':h<18?'Hallo':'Guten Abend')+(S.name?', '+S.name:'');
  $('date').textContent=n.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
  const shEv=[];for(let i=-1;i<9;i++){const d=new Date(t0);d.setDate(d.getDate()+i);const k=ymd(d),c=S.shifts[k];if(c&&SH[c].s)shEv.push({id:'sh:'+k,t:SH[c].n,date:k,start:SH[c].s,end:SH[c].e,shift:c})}
  const ev=[...S.events,...shEv].sort((a,b)=>evStart(a)-evStart(b));
  const nx=ev.find(e=>evEnd(e)>n);
  $('nextT').textContent=nx?nx.t:'Nichts geplant';
  $('nextW').textContent=nx?(fd(nx.date,{weekday:'short',day:'numeric',month:'short'})+(nx.start?', '+nx.start+' Uhr':'')+(nx.loc?' · '+nx.loc:'')):'Tippe auf + und trag deinen nächsten Termin ein.';
  $('nextC').hidden=!nx;if(nx)$('nextC').textContent=rel(evStart(nx));
  $('hero').dataset.id=nx&&!nx.shift?nx.id:'';$('hero').dataset.sh=nx&&nx.shift?1:'';
  // Tag
  const td=ev.filter(e=>e.date===ymd(t0));
  $('today').innerHTML=td.length?td.map(e=>`<li class="${evEnd(e)<n?'past':e===nx?'now':''}${e.shift?' shift':''}" ${e.shift?'data-shopen="1"':'data-ev="'+esc(e.id)+'"'}><span class="t">${e.start?esc(e.start):'ganztg.'}</span><span class="dot"></span><span><span class="ti">${esc(e.t)}</span><br><span class="sub">${e.start?esc(e.start)+(e.end?'–'+esc(e.end):''):'ganztägig'}${e.loc?' · '+esc(e.loc):''}</span></span></li>`).join(''):'<li class="empty">Heute ist nichts eingetragen. Freie Fahrt.</li>';
  let w='';for(let i=1;i<8;i++){const d=new Date(t0);d.setDate(d.getDate()+i);const k=ymd(d);const l=ev.filter(e=>e.date===k);
    w+=`<div class="day"><b>${d.toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'})}</b><div>${l.length?l.map(e=>`<div class="ev${e.shift?' shift':''}" ${e.shift?'data-shopen="1"':'data-ev="'+esc(e.id)+'"'}><span>${e.start?esc(e.start):'—'}</span><span>${esc(e.t)}</span></div>`).join(''):'<span class="mut">frei</span>'}</div></div>`}
  $('week').innerHTML=w;
  // Geld
  const m=S.money.filter(x=>(x.date||'').startsWith(ym));
  const inc=m.filter(x=>x.type==='in').reduce((s,x)=>s+x.amount,0),out=m.filter(x=>x.type!=='in').reduce((s,x)=>s+x.amount,0);
  const open=S.bills.filter(b=>!b.paid),openSum=open.reduce((s,b)=>s+(+b.amount||0),0);
  $('mon').textContent=n.toLocaleDateString('de-DE',{month:'long',year:'numeric'});
  $('kIn').textContent=eur(inc);$('kOut').textContent=eur(out);$('kOpen').textContent=eur(openSum);
  const rest=S.budget?S.budget-out:inc-out;$('kRest').textContent=eur(rest);$('kRest').style.color=rest<0?'#ff8a80':'';
  $('kRestL').textContent=S.budget?'vom Budget übrig':'übrig diesen Monat';
  const p=S.budget?Math.min(100,out/S.budget*100):0;$('bBar').style.width=p+'%';const rp=S.budget?p:(inc?Math.min(100,out/inc*100):0);$('ringFg').style.strokeDashoffset=327-327*rp/100;$('ringFg').style.stroke=rp>90?'#ff4d5e':'';$('ringP').textContent=(S.budget||inc)?Math.round(rp)+' %':'–';$('ringL').textContent=S.budget?'vom Budget':'ausgegeben';$('bBar').style.background=p>90?'var(--red)':p>70?'var(--amb)':'var(--grn)';
  const dm=new Date(n.getFullYear(),n.getMonth()+1,0).getDate(),left=dm-n.getDate()+1;
  $('bLbl').textContent=S.budget?Math.round(p)+' % verbraucht · noch '+eur(Math.max(0,Math.floor(rest/left)))+' pro Tag für '+left+' Tage':'Leg ein Budget fest, dann siehst du, was pro Tag drin ist.';
  const bl=[...open].sort((a,b)=>(a.due||'9')>(b.due||'9')?1:-1);
  $('bills').innerHTML=bl.length?bl.map(b=>{const d=b.due?days(b.due):null;const c=d==null?'n':d<0?'r':d<=5?'a':'n';
    return`<li data-bill="${esc(b.id)}"><input type="checkbox" class="chk" aria-label="bezahlt"><span class="tx">${esc(b.firma)}<small>${b.due?(d<0?'überfällig seit '+(-d)+' T.':d===0?'heute fällig':'fällig '+fd(b.due)):'ohne Frist'}</small></span><span class="due ${c}">${eur(b.amount)}</span></li>`}).join(''):'<li class="empty">Keine offenen Rechnungen.</li>';
  const tx=[...m].sort((a,b)=>(b.created||0)-(a.created||0)).slice(0,15);
  $('tx').innerHTML=tx.length?tx.map(x=>`<li><span class="tx">${esc(x.text)}<small>${fd(x.date)} · ${esc(x.type==='in'?'Einnahme':x.cat||catOf(x.text))}</small></span><span class="amt ${x.type==='in'?'in':''}">${x.type==='in'?'+':'−'}${eur(x.amount)}</span><button class="x" data-mx="${esc(x.id)}" aria-label="Löschen">✕</button></li>`).join(''):'<li class="empty">Noch nichts gebucht diesen Monat.</li>';
  const by={};m.filter(x=>x.type!=='in').forEach(x=>{const c=x.cat||catOf(x.text);by[c]=(by[c]||0)+x.amount});
  const cl=Object.entries(by).sort((a,b)=>b[1]-a[1]),mx=cl.length?cl[0][1]:1;
  $('cats').innerHTML=cl.length?cl.map(([c,v])=>`<div class="cat"><span>${esc(c)}</span><span class="bar" style="width:${Math.max(4,v/mx*100)}%"></span><b>${eur(v)}</b></div>`).join(''):'<p class="empty" style="margin:0">Sobald du Ausgaben buchst, siehst du hier, wohin das Geld geht.</p>';
  // Reisen
  const tr=[...S.trips].sort((a,b)=>(a.from||'9')>(b.from||'9')?1:-1);
  $('trips').innerHTML=tr.length?tr.map(t=>{const d=t.from?days(t.from):null,pk=t.pack||[],pd=pk.filter(x=>x.d).length;
    return`<div class="trip" data-trip="${esc(t.id)}"><span class="cd">${d==null?'Datum offen':d>1?'noch '+d+' Tage':d===1?'morgen!':d===0?'heute!':t.to&&days(t.to)>=0?'unterwegs ✈︎':'vorbei'}</span><h3>${esc(t.name)}</h3><span>${t.from?fd(t.from,{day:'numeric',month:'short',year:'numeric'})+(t.to?' – '+fd(t.to):''):''}${t.budget?' · '+eur(+t.budget):''}</span>${pk.length?`<span style="font-size:13px;opacity:.9">Gepackt ${pd}/${pk.length}</span><div class="pk"><i style="width:${pd/pk.length*100}%"></i></div>`:''}</div>`}).join(''):'<div class="card es"><span class="esi"><svg class="ic"><use href="#i-plane"/></svg></span><b>Noch keine Reise geplant</b><span class="mut">Leg eine Reise an – Packliste und To-dos mit Fristen werden automatisch erstellt.</span><button type="button" onclick="document.getElementById(\'tripAdd\').click()">Erste Reise anlegen</button></div>';
  // Liste
  const all=[...S.todos].sort((a,b)=>(a.done-b.done)||((a.due||'9')>(b.due||'9')?1:-1)||(a.created-b.created));
  const nd=all.filter(x=>x.done).length,tl=showDone?all:all.filter(x=>!x.done);
  $('doneT').hidden=!nd;$('doneT').textContent=showDone?'Erledigte ausblenden':nd+' erledigt – anzeigen';
  $('todo').innerHTML=tl.length?tl.map(x=>{const d=x.due?days(x.due):null;return`<li data-td="${esc(x.id)}"><input type="checkbox" class="chk" ${x.done?'checked':''} aria-label="erledigt"><span class="tx" style="${x.done?'text-decoration:line-through;color:var(--mut)':''}">${esc(x.text)}${x.due?`<small style="color:${d<0?'var(--red)':d<=2?'#a86b00':'var(--mut)'}">${d<0?'überfällig':d===0?'heute':d===1?'morgen':'bis '+fd(x.due)}</small>`:''}</span><button class="x" data-tx="${esc(x.id)}" aria-label="Löschen">✕</button></li>`}).join(''):'<li class="empty">Alles erledigt. Stark.</li>';
  // Badges + Briefing
  const openT=S.todos.filter(x=>!x.done),urgB=open.filter(b=>b.due&&days(b.due)<=3);
  $('bdL').hidden=!openT.length;$('bdL').textContent=openT.length;$('bdG').hidden=!urgB.length;$('bdG').textContent=urgB.length;
  const B=[];
  open.filter(b=>b.due&&days(b.due)<0).forEach(b=>B.push(['r','alert',`<b>${esc(b.firma)}</b> ist überfällig – ${eur(b.amount)} heute bezahlen`,'geld']));
  open.filter(b=>b.due&&days(b.due)>=0&&days(b.due)<=5).forEach(b=>{const d=days(b.due);B.push(['a','euro',`<b>${esc(b.firma)}</b> ${d===0?'heute':d===1?'morgen':'in '+d+' Tagen'} fällig (${eur(b.amount)})`,'geld'])});
  const od=openT.filter(x=>x.due&&days(x.due)<=0);if(od.length)B.push(['r','pin',`<b>${od.length} Punkt${od.length>1?'e':''}</b> heute fällig oder überfällig`,'liste']);
  if(nx&&!nx.shift){const notes=(nx.note||'').trim();B.push(['b','cal',`<b>${esc(nx.t)}</b> ${esc(rel(evStart(nx)))}${notes?' – denk an: '+esc(notes.split('\n')[0]):''}`,'ev:'+nx.id])}
  if(S.budget&&p>=80)B.push([p>=100?'r':'a','trend',`Budget zu <b>${Math.round(p)} %</b> verbraucht – noch ${eur(Math.max(0,rest))}`,'geld']);
  const nt=tr.find(t=>t.from&&days(t.from)>=0);if(nt){const d=days(nt.from),pk=nt.pack||[],pd=pk.filter(x=>x.d).length;B.push(['gr','plane',`<b>${esc(nt.name)}</b> in ${d} Tagen`+(d<=14&&pk.length&&pd<pk.length?` – noch ${pk.length-pd} Sachen packen`:''),'trip:'+nt.id])}
  if(typeof foodBrief==='function')foodBrief(B);
  if(openT.length&&!od.length)B.push(['b','check',`${openT.length} offene${openT.length>1?'':'r'} Punkt${openT.length>1?'e':''} auf deiner Liste`,'liste']);
  renderShifts(t0,n,ev,B);
  if(typeof renderFood==='function')renderFood();
  if(typeof renderExt==='function')renderExt(B,{n,t0,ev,nx,open,openT});
  $('brief').innerHTML=B.length?B.map(b=>`<li class="${b[0]}" data-go="${esc(b[3])}"><i><svg class="ic"><use href="#i-${b[1]}"/></svg></i><span>${b[2]}</span></li>`).join(''):'<li class="gr"><i><svg class="ic"><use href="#i-sun"/></svg></i><span>Alles im Griff. Nichts Dringendes heute.</span></li>';
}
let showDone=false;

/* Routing */
function route(){const v=(location.hash||'#heute').slice(1);const ok=['heute','geld','reisen','essen','liste'].includes(v)?v:'heute';
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+ok));
  document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===ok));$('fab').hidden=ok!=='heute';window.scrollTo(0,0)}
addEventListener('hashchange',route);
const open_=id=>$(id).classList.add('on'),close_=el=>el.classList.remove('on');
document.querySelectorAll('.sheet').forEach(s=>{s.onclick=e=>{if(e.target===s||e.target.closest('[data-close]'))close_(s)}});
addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.sheet.on').forEach(close_)});

/* Natürliche Eingabe */
const WD=['sonntag','montag','dienstag','mittwoch','donnerstag','freitag','samstag'];
function parseQ(q){let s=' '+q.toLowerCase()+' ',d=null,st=null,en=null;const t0=today();
  if(/\bübermorgen\b/.test(s)){d=new Date(t0);d.setDate(d.getDate()+2)}else if(/\bmorgen\b/.test(s)){d=new Date(t0);d.setDate(d.getDate()+1)}else if(/\bheute\b/.test(s))d=new Date(t0);
  const wm=s.match(/\b(nächsten |kommenden )?(so|mo|di|mi|do|fr|sa)(nntag|ntag|enstag|ttwoch|nnerstag|eitag|mstag)?\b\.?/);
  if(!d&&wm){const i=['so','mo','di','mi','do','fr','sa'].indexOf(wm[2]);d=new Date(t0);let k=(i-d.getDay()+7)%7;if(k===0||wm[1])k+=k===0?7:0;d.setDate(d.getDate()+k)}
  const dm=s.match(/\b(\d{1,2})\.(\d{1,2})\.(\d{2,4})?/);if(dm){let y=dm[3]?+dm[3]:t0.getFullYear();if(y<100)y+=2000;d=new Date(y,dm[2]-1,+dm[1]);if(!dm[3]&&d<t0)d.setFullYear(y+1)}
  const rg=s.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(?:-|–|bis)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(?:uhr)?\b/);
  const tm=s.match(/\b(?:um\s*)?(\d{1,2})(?:[:.](\d{2}))?\s*uhr\b/)||s.match(/\bum\s*(\d{1,2})(?:[:.](\d{2}))?\b/)||s.match(/\b(\d{1,2}):(\d{2})\b/);
  if(rg&&+rg[1]<24&&+rg[3]<24&&!dm?.[0]?.includes(rg[0])){st=pad(rg[1])+':'+(rg[2]||'00');en=pad(rg[3])+':'+(rg[4]||'00')}else if(tm&&+tm[1]<24){st=pad(tm[1])+':'+(tm[2]||'00')}
  if(st&&!en){const[h,m]=st.split(':').map(Number);en=pad(Math.min(23,h+1))+':'+pad(m)}
  let title=q.replace(/\b(heute|morgen|übermorgen|(nächsten|kommenden)\s+\w+|(am\s+)?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|mo|di|mi|do|fr|sa|so)\.?|am\s+\d{1,2}\.\d{1,2}\.(\d{2,4})?|\d{1,2}\.\d{1,2}\.(\d{2,4})?|um\s+\d{1,2}([:.]\d{2})?(\s*uhr)?|\d{1,2}([:.]\d{2})?\s*(-|–|bis)\s*\d{1,2}([:.]\d{2})?(\s*uhr)?|\d{1,2}([:.]\d{2})?\s*uhr|\d{1,2}:\d{2})\b/gi,' ');
  let loc='';const lm=title.match(/\s(?:in|im|bei)\s+(.+)$/i);if(lm){loc=lm[1].trim();title=title.slice(0,lm.index)}
  return{d,st,en,title:title.replace(/\s+/g,' ').trim(),loc}}

/* Termin-Sheet */
let evId=null;
function openEv(id){const e=S.events.find(x=>x.id===id);evId=e?e.id:null;$('evH').textContent=e?'Termin':'Neuer Termin';
  $('q').value='';$('q').closest('label').hidden=!!e;$('qHint').hidden=!!e;
  $('fT').value=e?e.t:'';$('fD').value=e?e.date:ymd(today());$('fS').value=e?e.start||'':'10:00';$('fE').value=e?e.end||'':'11:00';$('fL').value=e?e.loc||'':'';$('fN').value=e?e.note||'':'';
  $('evMore').hidden=!e;$('evSave').textContent=e?'Änderungen speichern':'Speichern';open_('shEv');if(!e)setTimeout(()=>$('q').focus(),60)}
$('q').oninput=()=>{const r=parseQ($('q').value);$('fT').value=r.title;if(r.d)$('fD').value=ymd(r.d);if(r.st)$('fS').value=r.st;if(r.en)$('fE').value=r.en;if(r.loc)$('fL').value=r.loc;
  $('qHint').textContent=r.d||r.st?'Erkannt: '+(r.d?r.d.toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'}):'')+(r.st?' um '+r.st+' Uhr':''):'Datum und Uhrzeit werden automatisch erkannt.'};
$('evF').onsubmit=e=>{e.preventDefault();const o={id:evId||uid(),t:$('fT').value.trim(),date:$('fD').value,start:$('fS').value,end:$('fE').value,loc:$('fL').value.trim(),note:$('fN').value.trim()};
  if(o.start&&o.end&&o.end<=o.start)o.end='';
  S.events=S.events.filter(x=>x.id!==o.id).concat(o);save();close_($('shEv'));toast(evId?'Termin geändert':'Termin gespeichert')};
$('evDel').onclick=()=>{const e=S.events.find(x=>x.id===evId);S.events=S.events.filter(x=>x.id!==evId);save();close_($('shEv'));toast('Termin gelöscht',()=>{S.events.push(e);save()})};
$('evIcs').onclick=ev=>{ev.preventDefault();const e=S.events.find(x=>x.id===evId);if(!e)return;const f=s=>s.replace(/[-:]/g,'');
  const st=e.start?f(e.date)+'T'+f(e.start)+'00':f(e.date),en=e.start?f(e.date)+'T'+f(e.end||e.start)+'00':f(ymd(new Date(pD(e.date).getTime()+864e5)));
  const x=s=>String(s||'').replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mein Tag//DE','BEGIN:VEVENT','UID:'+e.id+'@meintag','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',(e.start?'DTSTART;TZID=Europe/Berlin:':'DTSTART;VALUE=DATE:')+st,(e.start?'DTEND;TZID=Europe/Berlin:':'DTEND;VALUE=DATE:')+en,'SUMMARY:'+x(e.t),e.loc?'LOCATION:'+x(e.loc):'',e.note?'DESCRIPTION:'+x(e.note):'','BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:'+x(e.t),'END:VALARM','END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n');
  dl(new Blob([ics],{type:'text/calendar'}),(e.t.replace(/[^\wäöüß -]/gi,'')||'termin')+'.ics')};
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
$('fab').onclick=()=>openEv(null);
$('hero').onclick=()=>{if($('hero').dataset.sh)openSh();else if($('hero').dataset.id)openEv($('hero').dataset.id);else openEv(null)};
document.addEventListener('click',e=>{const x=e.target.closest('[data-ev]');if(x)openEv(x.dataset.ev)});
$('brief').onclick=e=>{const li=e.target.closest('[data-go]');if(!li)return;const g=li.dataset.go;if(g==='sh')openSh();else if(g.startsWith('ev:'))openEv(g.slice(3));else if(g.startsWith('trip:'))openTrip(g.slice(5));else location.hash=g};

/* Geld */
$('mf').onsubmit=e=>{e.preventDefault();const raw=$('mI').value.trim(),mm=raw.match(/([+-]?)\s*(\d+(?:[.,]\d{1,2})?)\s*(?:€|eur|euro)?/i);if(!mm){toast('Bitte einen Betrag dazuschreiben, z. B. „Tanken 45“');return}
  const amount=parseFloat(mm[2].replace(',','.')),type=mm[1]==='+'?'in':'out',text=raw.replace(mm[0],' ').replace(/\s+/g,' ').trim()||(type==='in'?'Einnahme':'Ausgabe');
  S.money.push({id:uid(),text,amount,type,date:ymd(now()),cat:type==='in'?'':catOf(text),created:Date.now()});$('mI').value='';save()};
$('tx').onclick=e=>{const b=e.target.closest('[data-mx]');if(!b)return;const x=S.money.find(y=>y.id===b.dataset.mx);S.money=S.money.filter(y=>y!==x);save();toast('Buchung gelöscht',()=>{S.money.push(x);save()})};
$('bSet').onclick=()=>{$('bf').hidden=!$('bf').hidden;$('bI').value=S.budget||'';$('bI').focus()};
$('bf').onsubmit=e=>{e.preventDefault();S.budget=Math.max(0,parseFloat($('bI').value)||0);$('bf').hidden=true;save()};
$('bills').onchange=e=>{const li=e.target.closest('[data-bill]');if(!li)return;const b=S.bills.find(x=>x.id===li.dataset.bill);li.classList.add('gone');
  setTimeout(()=>{b.paid=true;const mid=uid();S.money.push({id:mid,text:b.firma,amount:+b.amount||0,type:'out',date:ymd(now()),cat:catOf(b.firma+' rechnung'),created:Date.now()});save();
    toast('Bezahlt ✓ und als Ausgabe gebucht',()=>{b.paid=false;S.money=S.money.filter(x=>x.id!==mid);save()})},420)};

/* Scan (OCR auf dem Gerät) */
let tess=null;
function loadTess(){return tess||(tess=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=()=>ok(window.Tesseract);s.onerror=()=>{tess=null;no()};document.head.append(s)}))}
$('scanB').onclick=()=>$('scanF').click();
const num=s=>parseFloat(s.replace(/\.(?=\d{3}\b)/g,'').replace(',','.'));
function parseBill(txt){const L=txt.split('\n').map(x=>x.trim()).filter(Boolean);
  const firma=(L.find(l=>/[a-zäöü]{3}/i.test(l)&&!/rechnung|invoice|seite|datum/i.test(l))||'').replace(/[^\wäöüß&.,\- ]/gi,'').slice(0,40);
  const re=/(\d{1,3}(?:\.\d{3})*,\d{2}|\d+\.\d{2})(?=\s*(?:€|eur)?)/gi;let amt=null;
  for(const l of L)if(/gesamt|summe|total|zu zahlen|rechnungsbetrag|endbetrag|offener betrag|zahlbetrag/i.test(l)){const m=l.match(re);if(m){amt=num(m[m.length-1])}}
  if(amt==null){const all=(txt.match(re)||[]).map(num).filter(x=>x<100000);if(all.length)amt=Math.max(...all)}
  const dre=/(\d{1,2})\.(\d{1,2})\.(\d{2,4})/;const toD=m=>{let y=+m[3];if(y<100)y+=2000;return ymd(new Date(y,m[2]-1,+m[1]))};
  let date='',due='';for(const l of L){const m=l.match(dre);if(!m)continue;if(/fällig|zahlbar|bis zum|spätestens|zahlungsziel/i.test(l))due=toD(m);else if(!date)date=toD(m)}
  const tg=txt.match(/innerhalb\s+(?:von\s+)?(\d{1,2})\s+tag/i);if(!due&&tg){const b=date?pD(date):today();b.setDate(b.getDate()+(+tg[1]));due=ymd(b)}
  return{firma,amt,date,due}}
$('scanF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const msg=$('scanMsg'),pr=$('prog');
  msg.hidden=false;msg.textContent='Texterkennung wird geladen …';pr.hidden=false;$('progI').style.width='5%';
  try{const T=await loadTess();msg.textContent='Lese Rechnung … (beim ersten Mal etwas länger)';
    const r=await T.recognize(f,'deu',{logger:m=>{if(m.status==='recognizing text')$('progI').style.width=Math.round(10+m.progress*90)+'%'}});
    const b=parseBill(r.data.text);$('sF').value=b.firma;$('sA').value=b.amt!=null?String(b.amt).replace('.',','):'';$('sD').value=b.date||ymd(today());$('sDue').value=b.due||'';
    msg.textContent=b.amt!=null?'Erkannt – bitte kurz prüfen.':'Betrag nicht sicher erkannt – bitte eintragen.';open_('shSc')}
  catch(x){msg.textContent='Texterkennung nicht möglich (offline?). Du kannst die Rechnung trotzdem eintragen.';$('sF').value='';$('sA').value='';$('sD').value=ymd(today());$('sDue').value='';open_('shSc')}
  finally{pr.hidden=true}};
const scVal=()=>{const a=num(($('sA').value||'').trim());if(!$('sF').value.trim()||!(a>0)){toast('Firma und Betrag eintragen');return null}return{firma:$('sF').value.trim(),amount:a,date:$('sD').value||ymd(today()),due:$('sDue').value}};
$('sOpen').onclick=()=>{const v=scVal();if(!v)return;S.bills.push(Object.assign({id:uid(),paid:false,created:Date.now()},v));save();close_($('shSc'));$('scanMsg').hidden=true;toast('Rechnung gemerkt – abhaken, wenn bezahlt')};
$('sPaid').onclick=()=>{const v=scVal();if(!v)return;S.money.push({id:uid(),text:v.firma,amount:v.amount,type:'out',date:v.date,cat:catOf(v.firma+' rechnung'),created:Date.now()});save();close_($('shSc'));$('scanMsg').hidden=true;toast('Als Ausgabe gebucht')};

/* Reisen */
const PACK={basis:['Ausweis / Reisepass','Krankenversicherungskarte','Kreditkarte & etwas Bargeld','Handy-Ladekabel & Powerbank','Kopfhörer','Medikamente','Zahnbürste & Kulturbeutel','Sonnenbrille','Unterwäsche & Socken','Schlafsachen'],
  golf:['Golfbag & Schläger','Bälle & Tees','Golfschuhe','Handschuh','Regenjacke','Golf-Outfit (Polo, Hose)','Ballmarker & Pitchgabel','Sonnencreme','Cap'],
  strand:['Badehose','Sonnencreme','Strandtuch','Flip-Flops','Leichte Kleidung','After-Sun'],stadt:['Bequeme Schuhe','Tagesrucksack','Regenschirm','Schickes Outfit für abends'],
  rund:['Führerschein','Mietwagen-Bestätigung','Handyhalterung & Auto-Ladekabel','Offline-Karten laden','Snacks & Wasserflasche','Regenjacke']};
const TODO=[['Flug / Anreise buchen',90],['Unterkunft buchen',90],['Reiseversicherung prüfen',30],['Ausweis-Gültigkeit prüfen',30],['Mietwagen / Transfer klären',30],['Startzeiten / Aktivitäten reservieren',21],['Online einchecken',1]];
let trId=null;
function openTrip(id){const t=S.trips.find(x=>x.id===id);trId=t?t.id:null;$('trH').textContent=t?t.name:'Neue Reise';
  $('tN').value=t?t.name:'';$('tA').value=t?t.from||'':'';$('tB').value=t?t.to||'':'';$('tM').value=t?t.budget||'':'';$('tK').value=t?t.kind||'golf':'golf';$('tW').value=t?t.note||'':'';
  $('trSave').textContent=t?'Änderungen speichern':'Reise anlegen';$('trDet').hidden=!t;if(t)renderTrip(t);open_('shTr')}
function renderTrip(t){const pk=t.pack||[];$('pkC').textContent=pk.filter(x=>x.d).length+'/'+pk.length;
  $('pk').innerHTML=pk.map((x,i)=>`<li><input type="checkbox" class="chk" data-pk="${i}" ${x.d?'checked':''}><span class="tx" style="${x.d?'text-decoration:line-through;color:var(--mut)':''}">${esc(x.t)}</span><button class="x" data-pkx="${i}" aria-label="Entfernen">✕</button></li>`).join('');
  $('tt').innerHTML=(t.todo||[]).map((x,i)=>{const due=t.from?(()=>{const d=pD(t.from);d.setDate(d.getDate()-x.before);return ymd(d)})():'';
    return`<li><input type="checkbox" class="chk" data-tt="${i}" ${x.d?'checked':''}><span class="tx" style="${x.d?'text-decoration:line-through;color:var(--mut)':''}">${esc(x.t)}${due?`<small>bis ${fd(due)}</small>`:''}</span></li>`}).join('')}
$('tripAdd').onclick=()=>openTrip(null);
$('trips').onclick=e=>{const c=e.target.closest('[data-trip]');if(c)openTrip(c.dataset.trip)};
$('trF').onsubmit=e=>{e.preventDefault();let t=S.trips.find(x=>x.id===trId);const isNew=!t;
  if(isNew){const k=$('tK').value;t={id:uid(),pack:[...PACK.basis,...(PACK[k]||[])].map(x=>({t:x,d:false})),todo:TODO.map(([x,b])=>({t:x,before:b,d:false}))};S.trips.push(t)}
  Object.assign(t,{name:$('tN').value.trim(),from:$('tA').value,to:$('tB').value,budget:$('tM').value,kind:$('tK').value,note:$('tW').value.trim()});trId=t.id;save();
  if(isNew){$('trDet').hidden=false;$('trH').textContent=t.name;$('trSave').textContent='Änderungen speichern';toast('Reise angelegt – Packliste ist fertig')}else toast('Gespeichert');renderTrip(t)};
$('pk').onclick=e=>{const t=S.trips.find(x=>x.id===trId);if(!t)return;const c=e.target.dataset;
  if(c.pk!=null&&e.target.type==='checkbox'){t.pack[+c.pk].d=e.target.checked;save();renderTrip(t)}
  if(c.pkx!=null){t.pack.splice(+c.pkx,1);save();renderTrip(t)}};
$('tt').onclick=e=>{const t=S.trips.find(x=>x.id===trId);if(!t||e.target.dataset.tt==null)return;t.todo[+e.target.dataset.tt].d=e.target.checked;save();renderTrip(t)};
$('pkF').onsubmit=e=>{e.preventDefault();const t=S.trips.find(x=>x.id===trId);const v=$('pkI').value.trim();if(!t||!v)return;t.pack.push({t:v,d:false});$('pkI').value='';save();renderTrip(t)};
$('trDel').onclick=()=>{const t=S.trips.find(x=>x.id===trId);if(!t)return;S.trips=S.trips.filter(x=>x!==t);save();close_($('shTr'));toast('Reise gelöscht',()=>{S.trips.push(t);save()})};

/* Liste */
$('tdf').onsubmit=e=>{e.preventDefault();let v=$('tdI').value.trim();if(!v)return;let due='';const r=parseQ(v);
  if(r.d&&/\b(bis|am|heute|morgen|übermorgen|\d{1,2}\.\d{1,2}\.)/i.test(v)){due=ymd(r.d);v=v.replace(/\s*(bis|am)?\s*(zum\s+)?(heute|morgen|übermorgen|\d{1,2}\.\d{1,2}\.(\d{2,4})?)\s*$/i,'').trim()||v}
  S.todos.push({id:uid(),text:v,done:false,due,created:Date.now()});$('tdI').value='';save()};
$('todo').onclick=e=>{const li=e.target.closest('[data-td]');if(!li)return;const x=S.todos.find(y=>y.id===li.dataset.td);
  if(e.target.classList.contains('chk')){const v=e.target.checked;if(v&&!showDone){li.classList.add('gone');setTimeout(()=>{x.done=true;save();toast('Erledigt ✓',()=>{x.done=false;save()})},420)}else{x.done=v;save()}}
  if(e.target.closest('[data-tx]')){S.todos=S.todos.filter(y=>y!==x);save();toast('Gelöscht',()=>{S.todos.push(x);save()})}};
$('doneT').onclick=()=>{showDone=!showDone;render()};

/* Einstellungen & Sicherung */
$('setBtn').onclick=()=>{$('nm').value=S.name||'';open_('shSet')};
$('nm').onchange=()=>{S.name=$('nm').value.trim();save()};
$('exp').onclick=()=>dl(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),'mein-tag-sicherung-'+ymd(now())+'.json');
$('impF').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const d=JSON.parse(await f.text());if(!d||!Array.isArray(d.events))throw 0;const old=S;S=Object.assign({name:'',events:[],todos:[],money:[],bills:[],trips:[],budget:0,food:null,weights:[],shifts:{}},d);save();close_($('shSet'));toast('Sicherung geladen',()=>{S=old;save()})}catch(x){toast('Diese Datei ist keine gültige Sicherung')}};


/* Schichten */
function renderShifts(t0,n,ev,B){let h='';for(let i=0;i<7;i++){const d=new Date(t0);d.setDate(d.getDate()+i);const c=S.shifts[ymd(d)];h+=`<div class="sd ${i===0?'on':''}" data-shopen="1"><small>${i===0?'Heute':WD2[d.getDay()]}</small><span class="sb ${c||''}">${c?SH[c].k[0]:'·'}</span></div>`}$('strip').innerHTML=h;
  const tc=S.shifts[ymd(t0)],tm=new Date(t0);tm.setDate(tm.getDate()+1);const mc=S.shifts[ymd(tm)];
  if(tc&&SH[tc].s){const e=new Date(t0),[eh,em]=SH[tc].e.split(':');e.setHours(+eh,+em);const st=new Date(t0),[sh,sm]=SH[tc].s.split(':');st.setHours(+sh,+sm);
    if(n<st)B.push(['b','clock',`Heute <b>${SH[tc].n}</b> ${SH[tc].s}–${SH[tc].e} · ${esc(rel(st))}`,'sh']);else if(n<e)B.push(['b','clock',`<b>${SH[tc].n}</b> läuft – Feierabend ${esc(rel(e)).replace('in ','in ')}`,'sh'])}
  if(n.getHours()>=17&&mc==='F')B.push(['a','clock','<b>Morgen Frühschicht ab 6:00</b> – Frühstück heute vorbereiten, früh schlafen','sh']);
  if(n.getHours()>=17&&mc==='S')B.push(['b','clock','<b>Morgen Spätschicht</b> – Abendessen in eine Box für die Pause packen','sh']);
  const real=ev.filter(e=>!e.shift&&e.start&&days(e.date)>=0&&days(e.date)<8);real.forEach(e=>{const c=S.shifts[e.date];if(!c||!SH[c].s)return;const a=e.start,b=e.end||e.start;if(a<SH[c].e&&b>SH[c].s)B.unshift(['r','alert',`<b>${esc(e.t)}</b> (${fd(e.date,{weekday:'short'})} ${esc(e.start)}) kollidiert mit deiner ${SH[c].n}`,'ev:'+e.id])});
  if(!Object.keys(S.shifts).some(k=>days(k)>=0))B.push(['b','clock','Trag deine Schichten ein – dann plant die App drumherum','sh'])}
const WD2=['So','Mo','Di','Mi','Do','Fr','Sa'];
function openSh(){renderShRows();open_('shSh')}
function renderShRows(){const t0=today();let h='';for(let i=0;i<21;i++){const d=new Date(t0);d.setDate(d.getDate()+i);const k=ymd(d),c=S.shifts[k];
  h+=`<div class="shr ${d.getDay()===1?'wk':''}"><b>${d.toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'})}</b><div class="seg">${['F','T','S','X'].map(x=>`<button type="button" class="${x}${c===x?' on':''}" data-sk="${k}" data-sv="${x}">${SH[x].k}</button>`).join('')}</div></div>`}$('shRows').innerHTML=h}
$('shRows').onclick=e=>{const b=e.target.closest('[data-sk]');if(!b)return;const k=b.dataset.sk,v=b.dataset.sv;if(S.shifts[k]===v)delete S.shifts[k];else S.shifts[k]=v;save();renderShRows()};
$('shCopy').onclick=()=>{const t0=today(),mon=new Date(t0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));let c=0;for(let i=0;i<7;i++){const a=new Date(mon);a.setDate(a.getDate()+i);const b=new Date(a);b.setDate(b.getDate()+7);const v=S.shifts[ymd(a)];if(v){S.shifts[ymd(b)]=v;c++}}save();renderShRows();toast(c?'Diese Woche in die nächste übernommen':'Diese Woche hat noch keine Schichten')};
$('shDone').onclick=()=>close_($('shSh'));$('shEdit').onclick=openSh;
document.addEventListener('click',e=>{if(e.target.closest('[data-shopen]'))openSh()});

/* ===== Essen ===== */
// [Name, Typ b/m/s, kcal, Eiweiß, Tags, Zutaten [Name, Menge, Einheit, Kategorie], Zubereitung]
const RC=[
['Overnight Oats Erdnuss-Banane','b',760,28,'nuss laktose gluten',[['Haferflocken',80,'g','Trocken'],['Milch',250,'ml','Kühlregal'],['Erdnussbutter',30,'g','Trocken'],['Bananen',1,'Stk','Obst & Gemüse']],'Abends alles verrühren, Banane rein, über Nacht in den Kühlschrank.'],
['Rührei mit Vollkornbrot & Käse','b',720,42,'laktose gluten',[['Eier',4,'Stk','Kühlregal'],['Vollkornbrot',100,'g','Brot'],['Butter',10,'g','Kühlregal'],['Gouda',30,'g','Kühlregal']],'Eier mit etwas Salz verquirlen, in Butter stocken lassen, mit Brot und Käse essen.'],
['Skyr-Bowl mit Müsli & Beeren','b',650,40,'laktose gluten',[['Skyr',300,'g','Kühlregal'],['Müsli',80,'g','Trocken'],['Honig',20,'g','Trocken'],['TK-Beeren',100,'g','Tiefkühl']],'Skyr in die Schüssel, Müsli, Beeren und Honig drüber.'],
['Masse-Shake Banane-Hafer','b',850,32,'nuss laktose gluten',[['Milch',400,'ml','Kühlregal'],['Haferflocken',60,'g','Trocken'],['Bananen',1,'Stk','Obst & Gemüse'],['Erdnussbutter',30,'g','Trocken']],'Alles in den Mixer, 30 Sekunden mixen. Geht auch unterwegs.'],
['Milchreis mit Apfel & Zimt','b',620,18,'laktose',[['Milchreis',100,'g','Trocken'],['Milch',400,'ml','Kühlregal'],['Äpfel',1,'Stk','Obst & Gemüse'],['Honig',15,'g','Trocken']],'Milchreis 20 Min. köcheln, Apfel schnippeln, mit Zimt und Honig.'],
['Hähnchen-Teriyaki-Bowl','m',880,55,'fleisch',[['Hähnchenbrust',200,'g','Fleisch & Fisch'],['Reis',120,'g','Trocken'],['Paprika',1,'Stk','Obst & Gemüse'],['Olivenöl',15,'ml','Trocken'],['Teriyakisauce',30,'ml','Trocken']],'Reis kochen. Hähnchen in Stücken scharf anbraten, Paprika dazu, mit Teriyaki ablöschen.'],
['Spaghetti Bolognese','m',1050,55,'fleisch gluten laktose',[['Rinderhack',180,'g','Fleisch & Fisch'],['Spaghetti',140,'g','Trocken'],['Passierte Tomaten',250,'g','Trocken'],['Zwiebeln',1,'Stk','Obst & Gemüse'],['Parmesan',20,'g','Kühlregal']],'Zwiebel und Hack anbraten, Tomaten dazu, 15 Min. köcheln. Mit Nudeln und Parmesan.'],
['Chili con Carne mit Reis','m',950,50,'fleisch',[['Rinderhack',150,'g','Fleisch & Fisch'],['Kidneybohnen',120,'g','Trocken'],['Mais',80,'g','Trocken'],['Gehackte Tomaten',200,'g','Trocken'],['Reis',100,'g','Trocken']],'Hack anbraten, Bohnen, Mais, Tomaten und Gewürze rein, 20 Min. köcheln. Perfekt zum Vorkochen.'],
['Lachs, Kartoffeln & Brokkoli','m',900,45,'fisch laktose',[['Lachsfilet',180,'g','Fleisch & Fisch'],['Kartoffeln',350,'g','Obst & Gemüse'],['Brokkoli',200,'g','Obst & Gemüse'],['Butter',15,'g','Kühlregal']],'Kartoffeln kochen, Lachs 12 Min. bei 200 °C in den Ofen, Brokkoli dämpfen, Butter drüber.'],
['Hähnchen-Wraps mit Avocado','m',1000,60,'fleisch gluten laktose',[['Tortilla-Wraps',3,'Stk','Brot'],['Hähnchenbrust',180,'g','Fleisch & Fisch'],['Avocados',0.5,'Stk','Obst & Gemüse'],['Gouda',40,'g','Kühlregal'],['Salat',50,'g','Obst & Gemüse']],'Hähnchen anbraten, Wraps kurz erwärmen, alles einrollen.'],
['Linsen-Kokos-Curry mit Reis','m',1000,35,'',[['Rote Linsen',100,'g','Trocken'],['Kokosmilch',200,'ml','Trocken'],['Reis',100,'g','Trocken'],['Spinat',100,'g','Tiefkühl']],'Linsen mit Kokosmilch, Currypaste und Wasser 15 Min. köcheln, Spinat rein, mit Reis.'],
['Thunfisch-Sahne-Nudeln','m',1050,55,'fisch gluten laktose',[['Nudeln',140,'g','Trocken'],['Thunfisch (Dose)',150,'g','Trocken'],['Sahne',100,'ml','Kühlregal'],['TK-Erbsen',100,'g','Tiefkühl']],'Nudeln kochen, Thunfisch, Sahne und Erbsen in der Pfanne erhitzen, vermengen.'],
['Gnocchi Tomate-Mozzarella','m',900,32,'laktose gluten',[['Gnocchi',400,'g','Kühlregal'],['Mozzarella',125,'g','Kühlregal'],['Passierte Tomaten',200,'g','Trocken']],'Gnocchi in der Pfanne anbraten, Tomaten dazu, Mozzarella drauf schmelzen lassen.'],
['Putengeschnetzeltes mit Spätzle','m',980,58,'fleisch gluten laktose',[['Putenbrust',200,'g','Fleisch & Fisch'],['Spätzle',200,'g','Kühlregal'],['Champignons',150,'g','Obst & Gemüse'],['Kochsahne',100,'ml','Kühlregal']],'Pute anbraten, Pilze dazu, mit Sahne ablöschen. Spätzle in der Pfanne erwärmen.'],
['Studentenfutter','s',320,9,'nuss',[['Studentenfutter',60,'g','Trocken']],'Für unterwegs, z. B. auf der Golfrunde.'],
['Quark mit Honig','s',260,32,'laktose',[['Magerquark',250,'g','Kühlregal'],['Honig',20,'g','Trocken']],'Verrühren, fertig. Gut vor dem Schlafen.'],
['Brot mit Erdnussbutter','s',420,15,'nuss gluten',[['Vollkornbrot',100,'g','Brot'],['Erdnussbutter',30,'g','Trocken']],'Dick bestreichen.'],
['Banane & Milch','s',290,11,'laktose',[['Bananen',1,'Stk','Obst & Gemüse'],['Milch',300,'ml','Kühlregal']],'Schnell, günstig, kalorienreich.'],
['Reiswaffeln mit Hummus','s',300,9,'',[['Reiswaffeln',4,'Stk','Trocken'],['Hummus',80,'g','Kühlregal']],'Bestreichen und los.']
];
const SLOT=['Frühstück','Mittag','Snack','Abend','Spät-Snack'];
const MT={F:['05:15','10:30','15:30','18:30','21:00'],T:['06:30','12:00','16:45','19:00','21:30'],S:['09:30','12:30','17:30','19:30','22:30'],X:['09:00','13:00','16:00','19:00','21:30']};
const MTip={F:['vor der Schicht','Pause – Box mitnehmen','nach Feierabend','',''],T:['vor der Schicht','Pause – Box mitnehmen','nach Feierabend','',''],S:['','vor der Schicht','Pause – Box mitnehmen','Pause – Box mitnehmen','nach Feierabend'],X:['','','','','']};
const WDN=['So','Mo','Di','Mi','Do','Fr','Sa'];
function foodTargets(f){const w=S.weights.length?S.weights[S.weights.length-1].kg:f.w,bmr=10*w+6.25*f.h-5*f.a+(f.x==='w'?-161:5),tdee=bmr*f.act,kcal=Math.round((tdee+(+f.rate))/50)*50,p=Math.round(w*2),fat=Math.round(kcal*.27/9),c=Math.round((kcal-p*4-fat*9)/4);return{kcal,p,fat,c}}
function allowed(f){const ex=f.ex||[],no=(f.no||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
  return RC.map((r,i)=>i).filter(i=>{const r=RC[i],tg=r[4].split(' ');if(ex.some(e=>tg.includes(e)))return false;return!no.some(n=>r[0].toLowerCase().includes(n)||r[5].some(z=>z[0].toLowerCase().includes(n)))})}
function rnd(seed){let x=seed%2147483647;if(x<=0)x+=2147483646;return()=>(x=x*16807%2147483647)/2147483647}
function weekStart(f){const d=today(),k=(d.getDay()-(+f.day)+7)%7;d.setDate(d.getDate()-k);return ymd(d)}
function makePlan(f,seed){const ok=allowed(f),R=rnd(seed),pick=t=>{const a=ok.filter(i=>RC[i][1]===t);for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const B=pick('b'),M=pick('m'),Sn=pick('s');if(!B.length||M.length<2||!Sn.length)return null;
  const t=foodTargets(f),days=[];
  for(let d=0;d<7;d++){const din=M[(d+1)%M.length],lun=d>0?days[d-1].ids[3]:M[0];// Mittag = Rest vom Vorabend
    const ids=[B[d%B.length],lun,Sn[d%Sn.length],din,Sn[(d+1)%Sn.length]];const base=ids.reduce((s,i)=>s+RC[i][2],0);days.push({ids,sc:Math.min(1.8,Math.max(.7,t.kcal/base))})}
  return{start:weekStart(f),days,checked:{}}}
function fmtQ(q,u){if(u==='Stk'){const v=Math.ceil(q*2)/2;return v.toLocaleString('de-DE')+' Stk'}const v=q>=1000?Math.ceil(q/100)*100:Math.ceil(q/25)*25;return v>=1000?(v/1000).toLocaleString('de-DE')+(u==='g'?' kg':' l'):v+' '+u}
function shopping(pl){const m={},add=(id,sc,mult)=>RC[id][5].forEach(([n,q,u,c])=>{const k=n+'|'+u;(m[k]=m[k]||{n,u,c,q:0}).q+=q*sc*mult});
  pl.days.forEach((d,i)=>{add(d.ids[0],d.sc,1);add(d.ids[2],d.sc,1);add(d.ids[4],d.sc,1);add(d.ids[3],d.sc,i<6?2:1);if(i===0)add(d.ids[1],d.sc,1)});
  const g={};Object.values(m).forEach(x=>(g[x.c]=g[x.c]||[]).push(x));return g}
function ensurePlan(){const f=S.food;if(!f)return;if(!f.plan||f.plan.start!==weekStart(f)){const p=makePlan(f,Date.now());if(p){f.plan=p;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}}}
function renderFood(){const f=S.food;$('fdOn').hidden=!!f&&!editing;$('fdMain').hidden=!f||editing;$('fdEdit').hidden=!f||editing;if(!f)return;ensurePlan();const pl=f.plan;
  const t=foodTargets(f),cw=S.weights.length?S.weights[S.weights.length-1].kg:f.w0;
  $('fKcal').textContent=t.kcal.toLocaleString('de-DE')+' kcal';$('fMac').textContent=t.p+' g Eiweiß · '+t.c+' g Kohlenhydrate · '+t.fat+' g Fett';
  const tot=f.g-f.w0,pc=tot>0?Math.max(0,Math.min(100,(cw-f.w0)/tot*100)):0;$('wRing').style.strokeDashoffset=327-327*pc/100;$('wP').textContent=Math.round(pc)+' %';
  $('fNow').textContent=cw.toLocaleString('de-DE')+' → '+(+f.g).toLocaleString('de-DE')+' kg';const left=f.g-cw;$('fEta').textContent=left>0?'≈ '+Math.ceil(left/(+f.rate===300?.25:.5))+' Wochen':'Ziel erreicht';
  if(!pl){$('meals').innerHTML='<li class="empty">Mit deinen Einschränkungen bleiben zu wenige Gerichte übrig – ändere dein Profil.</li>';return}
  const di=Math.max(0,Math.min(6,Math.round((today()-pD(pl.start))/864e5))),dd=pl.days[di];
  $('tdH').textContent='Heute · '+WDN[today().getDay()];$('tdK').textContent=Math.round(dd.ids.reduce((s,i)=>s+RC[i][2],0)*dd.sc).toLocaleString('de-DE')+' kcal';
  const sc_=S.shifts[ymd(today())]||'X';$('meals').innerHTML=dd.ids.map((id,k)=>`<li data-ml="${id}" data-sc="${dd.sc}"><span class="tm"><span style="font:700 15px var(--fd);color:var(--ink);letter-spacing:0;display:block">${MT[sc_][k]}</span>${SLOT[k]}</span><span><b>${esc(RC[id][0])}</b><small>${MTip[sc_][k]?MTip[sc_][k]+' · ':''}${k===1&&di>0?'Rest von gestern · ':''}${Math.round(RC[id][3]*dd.sc)} g Eiweiß</small></span><span class="kc">${Math.round(RC[id][2]*dd.sc)} kcal</span></li>`).join('');
  const g=shopping(pl),order=['Obst & Gemüse','Fleisch & Fisch','Kühlregal','Tiefkühl','Brot','Trocken'];let n=0,c=0;
  $('shop').innerHTML=order.filter(k=>g[k]).map(k=>`<div class="shg"><h3>${esc(k)}</h3><ul class="list">${g[k].sort((a,b)=>a.n.localeCompare(b.n)).map(x=>{n++;const key=x.n+'|'+x.u,ck=!!pl.checked[key];if(ck)c++;return`<li><input type="checkbox" class="chk" data-sh="${esc(key)}" ${ck?'checked':''} aria-label="im Wagen"><span class="tx" style="${ck?'text-decoration:line-through;color:var(--dim)':''}">${esc(x.n)}</span><span class="q">${fmtQ(x.q,x.u)}</span></li>`}).join('')}</ul></div>`).join('');
  $('shC').textContent=c+'/'+n+' · '+WDN[+f.day]+' '+fd(pl.start);
  $('wk').innerHTML=pl.days.map((d,k)=>{const dt=pD(pl.start);dt.setDate(dt.getDate()+k);return`<div class="wd ${k===di?'on':''}"><b>${WDN[dt.getDay()]}</b><div><span data-ml="${d.ids[3]}" data-sc="${d.sc}">${esc(RC[d.ids[3]][0])}</span><br><small class="mut">mittags: <span data-ml="${d.ids[1]}" data-sc="${d.sc}">${esc(RC[d.ids[1]][0])}</span></small></div></div>`}).join('');
  const W=[{date:f.start,kg:f.w0},...S.weights.filter(x=>x.date>=f.start)];$('wLast').textContent=S.weights.length?'zuletzt '+fd(S.weights[S.weights.length-1].date):'noch kein Eintrag';
  const ws=W.map(x=>x.kg),mn=Math.min(...ws,f.g)-1,mx=Math.max(...ws,f.g)+1,X=i=>W.length>1?i/(W.length-1)*100:0,Y=v=>100-(v-mn)/(mx-mn)*100;
  const pts=W.map((w,i)=>X(i)+','+Y(w.kg)).join(' ')+(W.length===1?' 100,'+Y(W[0].kg):'');
  $('spark').innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="sg" x1="0" x2="1"><stop offset="0" stop-color="#2ee6d6"/><stop offset="1" stop-color="#ff5ca8"/></linearGradient></defs><line x1="0" x2="100" y1="${Y(f.g)}" y2="${Y(f.g)}" stroke="#3ddc84" stroke-dasharray="3 3" stroke-width="1" vector-effect="non-scaling-stroke"/><polyline fill="none" stroke="url(#sg)" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" points="${pts}"/></svg><span class="sm" style="position:absolute;right:0;top:calc(${Y(f.g)}% - 20px);color:var(--grn)">Ziel ${(+f.g).toLocaleString('de-DE')} kg</span>`}
function foodBrief(B){const f=S.food;if(!f||!f.plan)return;const t=foodTargets(f);
  if(today().getDay()===+f.day){const n=Object.values(shopping(f.plan)).flat().length,c=Object.keys(f.plan.checked).length;if(c<n)B.unshift(['a','cart',`<b>Heute ist Einkaufstag</b> – ${n-c} Sachen auf der Liste`,'essen'])}
  B.push(['b','food',`Heute <b>${t.kcal.toLocaleString('de-DE')} kcal</b> und ${t.p} g Eiweiß – dein Essensplan steht`,'essen']);
  const lw=S.weights.length?S.weights[S.weights.length-1].date:f.start;if(days(lw)<=-7)B.push(['a','scale','Zeit zum Wiegen – trag dein Gewicht ein','essen'])}
let editing=false;
$('fdF').onsubmit=e=>{e.preventDefault();const old=S.food||{};
  const f={w:+$('fW').value,g:+$('fG').value,h:+$('fH').value,a:+$('fA').value,x:$('fX').value,day:+$('fDay').value,act:+$('fAct').value,rate:+$('fRate').value,ex:[...document.querySelectorAll('#fEx input:checked')].map(x=>x.value),no:$('fNo').value.trim()};
  if(f.g<=f.w){toast('Das Zielgewicht sollte über deinem jetzigen Gewicht liegen');return}
  f.w0=old.w0||f.w;f.start=old.start||ymd(today());if(old.w0&&f.w!==(S.weights.length?S.weights[S.weights.length-1].kg:old.w0)){S.weights=S.weights.filter(x=>x.date!==ymd(today()));S.weights.push({date:ymd(today()),kg:f.w})}
  f.plan=makePlan(f,Date.now());if(!f.plan){toast('Zu viele Ausschlüsse – es bleiben keine Gerichte übrig');return}
  S.food=f;editing=false;save();window.scrollTo(0,0);toast('Dein Plan ist fertig')};
$('fdEdit').onclick=()=>{const f=S.food;$('fW').value=S.weights.length?S.weights[S.weights.length-1].kg:f.w0;$('fG').value=f.g;$('fH').value=f.h;$('fA').value=f.a;$('fX').value=f.x;$('fDay').value=f.day;$('fAct').value=f.act;$('fRate').value=f.rate;$('fNo').value=f.no||'';
  document.querySelectorAll('#fEx input').forEach(x=>x.checked=(f.ex||[]).includes(x.value));editing=true;render()};
$('reroll').onclick=()=>{const p=makePlan(S.food,Date.now());if(p){S.food.plan=p;save();toast('Neue Gerichte für diese Woche')}};
$('shop').onchange=e=>{const k=e.target.dataset.sh;if(!k)return;const pl=S.food.plan;if(e.target.checked)pl.checked[k]=1;else delete pl.checked[k];save()};
$('wF').onsubmit=e=>{e.preventDefault();const v=parseFloat(String($('wI').value).replace(',','.'));if(!(v>30&&v<300))return;S.weights=S.weights.filter(x=>x.date!==ymd(today()));S.weights.push({date:ymd(today()),kg:v});$('wI').value='';save();toast('Gewicht gespeichert')};
document.addEventListener('click',e=>{const m=e.target.closest('[data-ml]');if(!m)return;e.stopPropagation();const r=RC[+m.dataset.ml],sc=+m.dataset.sc;$('mlH').textContent=r[0];$('mlK').textContent=Math.round(r[2]*sc)+' kcal · '+Math.round(r[3]*sc)+' g Eiweiß · 1 Portion';
  $('mlI').innerHTML=r[5].map(([n,q,u])=>`<li><span class="tx">${esc(n)}</span><span class="q">${fmtQ(q*sc,u)}</span></li>`).join('');$('mlS').textContent=r[6];open_('shMeal')});


addEventListener('storage',e=>{if(e.key===KEY){try{S=Object.assign(S,JSON.parse(e.newValue))}catch(x){}render()}});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});