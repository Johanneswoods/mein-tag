/* Mein Tag – Teil 4: persönlicher Assistent (Claude über eigenen Server) + Trading-Bereich */
S.chat=S.chat||[];S.brief=S.brief||{};
const API=p=>S.sync.url.replace(/\/$/,'')+p;

/* ---------- Kontext für den Assistenten ---------- */
function ctxSummary(){const n=now(),t0=today(),D=k=>{const d=new Date(t0);d.setDate(d.getDate()+k);return ymd(d)};
  const ym=ymd(n).slice(0,7),m=S.money.filter(x=>(x.date||'').startsWith(ym)),out=m.filter(x=>x.type!=='in').reduce((s,x)=>s+x.amount,0),inc=m.filter(x=>x.type==='in').reduce((s,x)=>s+x.amount,0);
  const sh=[];for(let i=-1;i<14;i++){const k=D(i),c=S.shifts[k];if(c)sh.push(k+' '+SH[c].n+(SH[c].s?' '+SH[c].s+'-'+SH[c].e:''))}
  const o={jetzt:n.toLocaleString('de-DE',{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}),heute:ymd(t0),name:S.name||'Johannes',ort:S.loc.name,
    schichten:sh,termine:S.events.filter(e=>days(e.date)>=-1&&days(e.date)<=21).sort((a,b)=>a.date>b.date?1:-1).map(e=>e.date+' '+(e.start||'ganztägig')+' '+e.t+(e.loc?' @'+e.loc:'')+(e.note?' ('+e.note+')':'')),
    todos:S.todos.filter(t=>!t.done).map(t=>t.text+(t.due?' bis '+t.due:'')),einkaufszettel:S.shopX.filter(x=>!x.d).map(x=>x.t),
    geld:{monat:ym,einnahmen:inc,ausgaben:out,budget:S.budget||null,letzte:m.slice(-12).map(x=>x.date+' '+(x.type==='in'?'+':'-')+x.amount+' '+x.text)},
    offeneRechnungen:S.bills.filter(b=>!b.paid).map(b=>b.firma+' '+b.amount+'€'+(b.due?' fällig '+b.due:'')),
    schulden:S.debts.filter(d=>!d.paid).map(d=>(d.dir==='in'?d.person+' schuldet mir ':'Ich schulde '+d.person+' ')+d.amount+'€'+(d.note?' für '+d.note:'')+(d.due?' bis '+d.due:'')),
    sparziele:S.goals.map(g=>g.name+' '+g.saved+'/'+g.target+'€'),reisen:S.trips.map(t=>t.name+' '+(t.from||'')+'–'+(t.to||'')),
    fit:S.food?{tagesziel_kcal:foodTargets(S.food).kcal,protein_g:foodTargets(S.food).p,gewicht:S.weights.length?S.weights[S.weights.length-1].kg:S.food.w0,ziel:S.food.g,naechstesTraining:trainNext()}:null,
    wetter:WX?{jetzt:Math.round(WX.d.current.temperature_2m)+'° '+wxText(WX.d.current.weather_code),heute_max:WX.d.daily.temperature_2m_max[0],regen_max:WX.d.daily.precipitation_probability_max[0]}:null,
    trading:TR&&!TR.err?{heute_usd:+TR.dayPL.toFixed(2),heute_pct:+TR.dayPct.toFixed(2),depot:TR.equity,woche_usd:tradeStats().week,monat_usd:tradeStats().month,positionen:(TR.positions||[]).map(p=>p.s+' '+p.pl.toFixed(2)+'$')}:null};
  return JSON.stringify(o)}
const SYS=()=>`Du bist der persönliche Assistent von ${S.name||'Johannes'} (22, Nürnberg, Schichtarbeit: Früh 6:00–14:45, Tag 7:30–16:15, Spät 13:15–22:00; spielt Golf, will zunehmen, hat einen Trading-Bot mit Spielgeld). Du lebst in seiner App „Mein Tag“.
Antworte auf Deutsch, locker, kurz (meist 1–4 Sätze, Listen nur wenn nötig), konkret und ehrlich. Erfinde nichts: nutze nur die Daten unten. Wenn etwas fehlt, sag es.
Wenn er etwas eintragen will (Termin, Aufgabe, Einkauf, Ausgabe/Einnahme, Schulden, Schicht, Rechnung), nutze sofort das passende Werkzeug – ohne Rückfrage, wenn die Angaben reichen. Relative Daten („morgen“, „Dienstag“) rechnest du vom heutigen Datum aus. Bestätige danach kurz, was du eingetragen hast.
Zu Trading: nur Zahlen nennen und einordnen, keine Kauf-/Verkaufsempfehlungen.
Daten (JSON): ${ctxSummary()}`;
const TOOLS=[
 {name:'add_event',description:'Termin eintragen',input_schema:{type:'object',properties:{title:{type:'string'},date:{type:'string',description:'YYYY-MM-DD'},start:{type:'string',description:'HH:MM, leer = ganztägig'},end:{type:'string'},location:{type:'string'},note:{type:'string',description:'Was vorbereiten/mitnehmen'}},required:['title','date']}},
 {name:'add_todo',description:'Aufgabe auf die Liste',input_schema:{type:'object',properties:{text:{type:'string'},due:{type:'string',description:'YYYY-MM-DD optional'}},required:['text']}},
 {name:'add_shopping',description:'Sachen auf den Einkaufszettel',input_schema:{type:'object',properties:{items:{type:'array',items:{type:'string'}}},required:['items']}},
 {name:'add_money',description:'Ausgabe oder Einnahme buchen',input_schema:{type:'object',properties:{text:{type:'string'},amount:{type:'number'},income:{type:'boolean'},date:{type:'string'}},required:['text','amount']}},
 {name:'add_debt',description:'Schulden eintragen',input_schema:{type:'object',properties:{person:{type:'string'},amount:{type:'number'},direction:{type:'string',enum:['owes_me','i_owe']},note:{type:'string'},due:{type:'string'}},required:['person','amount','direction']}},
 {name:'settle_debt',description:'Offene Schulden einer Person als beglichen markieren',input_schema:{type:'object',properties:{person:{type:'string'}},required:['person']}},
 {name:'set_shift',description:'Schicht für einen Tag setzen',input_schema:{type:'object',properties:{date:{type:'string'},shift:{type:'string',enum:['F','T','S','X'],description:'F Früh, T Tag, S Spät, X frei'}},required:['date','shift']}},
 {name:'add_bill',description:'Offene Rechnung merken',input_schema:{type:'object',properties:{company:{type:'string'},amount:{type:'number'},due:{type:'string'}},required:['company','amount']}}];
function runTool(n,a){try{switch(n){
  case'add_event':S.events.push({id:uid(),t:a.title,date:a.date,start:a.start||'',end:a.end||(a.start?pad(Math.min(23,+a.start.slice(0,2)+1))+a.start.slice(2):''),loc:a.location||'',note:a.note||''});return`Termin: ${a.title}, ${fd(a.date,{weekday:'short',day:'numeric',month:'short'})}${a.start?' '+a.start:''}`;
  case'add_todo':S.todos.push({id:uid(),text:a.text,done:false,due:a.due||'',created:Date.now()});return'Aufgabe: '+a.text;
  case'add_shopping':(a.items||[]).forEach(t=>S.shopX.push({id:uid(),t,d:false}));return'Einkaufszettel: '+(a.items||[]).join(', ');
  case'add_money':S.money.push({id:uid(),text:a.text,amount:+a.amount,type:a.income?'in':'out',date:a.date||ymd(today()),cat:a.income?'':catOf(a.text),created:Date.now()});return(a.income?'Einnahme':'Ausgabe')+': '+a.text+' '+eur(+a.amount);
  case'add_debt':S.debts.push({id:uid(),person:a.person,amount:+a.amount,dir:a.direction==='owes_me'?'in':'out',note:a.note||'',date:ymd(today()),due:a.due||'',paid:false});return(a.direction==='owes_me'?a.person+' schuldet dir ':'Du schuldest '+a.person+' ')+eur(+a.amount);
  case'settle_debt':{const L=S.debts.filter(d=>!d.paid&&d.person.toLowerCase().includes(String(a.person).toLowerCase()));L.forEach(d=>{d.paid=true;S.money.push({id:uid(),text:(d.dir==='in'?'Zurück von ':'Zurück an ')+d.person,amount:d.amount,type:d.dir==='in'?'in':'out',date:ymd(today()),cat:'Schulden',created:Date.now()})});return L.length?'Beglichen: '+a.person:'Keine offenen Schulden bei '+a.person}
  case'set_shift':S.shifts[a.date]=a.shift;return'Schicht '+fd(a.date,{weekday:'short',day:'numeric',month:'short'})+': '+SH[a.shift].k;
  case'add_bill':S.bills.push({id:uid(),firma:a.company,amount:+a.amount,due:a.due||'',paid:false,created:Date.now()});return'Rechnung: '+a.company+' '+eur(+a.amount)}}catch(e){return'Fehler: '+e.message}return'Unbekannt'}

/* ---------- Chat ---------- */
async function callClaude(messages,maxT){const r=await fetch(API('/chat'),{method:'POST',headers:{Authorization:'Bearer '+S.sync.token,'Content-Type':'application/json'},body:JSON.stringify({system:SYS(),messages,tools:TOOLS,max_tokens:maxT||900})});
  if(r.status===404)throw new Error('Assistent noch nicht eingerichtet (ANTHROPIC_API_KEY fehlt im Server).');if(r.status===401)throw new Error('Server-Code stimmt nicht.');if(r.status===429)throw new Error('Tageslimit erreicht.');const j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||'Fehler '+r.status);return j}
let busy=false;
async function ask(text){if(busy||!text.trim())return;if(!syncOn()){toast('Erst unter ⚙︎ den Server verbinden');return}busy=true;
  S.chat.push({role:'user',content:text});S.chat=S.chat.slice(-30);renderChat(true);
  let msgs=S.chat.filter(m=>typeof m.content==='string'&&!m.err).slice(-16).map(m=>({role:m.role,content:m.content}));while(msgs.length&&msgs[0].role!=='user')msgs.shift();msgs=msgs.filter((m,i)=>!(i>0&&m.role===msgs[i-1].role&&m.role==='user'&&i<msgs.length-1));const done=[];
  try{for(let i=0;i<4;i++){const j=await callClaude(msgs);msgs.push({role:'assistant',content:j.content});const uses=j.content.filter(c=>c.type==='tool_use');
      if(!uses.length||j.stop_reason!=='tool_use'){const t=j.content.filter(c=>c.type==='text').map(c=>c.text).join('\n').trim();S.chat.push({role:'assistant',content:t||'Erledigt.',acts:done});break}
      msgs.push({role:'user',content:uses.map(u=>{const r=runTool(u.name,u.input||{});done.push(r);return{type:'tool_result',tool_use_id:u.id,content:r}})})}
    haptic();save()}catch(e){S.chat.push({role:'assistant',content:'⚠︎ '+e.message,err:1});_save()}finally{busy=false;renderChat()}}
function renderChat(typing){const L=S.chat.filter(m=>typeof m.content==='string');
  $('chatLog').innerHTML=(L.length?L:[{role:'assistant',content:`Hey ${S.name||'Johannes'}! Ich kenne deine Schichten, Termine, Geld, Schulden, Reisen und deinen Bot. Sag mir einfach, was ich eintragen soll – oder frag mich was.`}]).map(m=>`<div class="msg ${m.role==='user'?'me':'ai'}${m.err?' err':''}">${esc(m.content).replace(/\n/g,'<br>')}${m.acts&&m.acts.length?`<div class="acts">${m.acts.map(a=>`<span>✓ ${esc(a)}</span>`).join('')}</div>`:''}</div>`).join('')+(typing?'<div class="msg ai typing"><i></i><i></i><i></i></div>':'');
  const c=$('chatLog');c.scrollTop=c.scrollHeight}
function openChat(q){open_('shChat');renderChat();if(q){$('chatI').value=q}setTimeout(()=>$('chatI').focus(),80)}
$('askBar').onclick=e=>{const s=e.target.closest('[data-q]');openChat(s?'':'');if(s)ask(s.dataset.q)};
$('chatF').onsubmit=e=>{e.preventDefault();const t=$('chatI').value;$('chatI').value='';ask(t)};
$('chatClr').onclick=()=>{S.chat=[];_save();renderChat()};

/* ---------- Proaktives Briefing morgens/abends ---------- */
async function autoBrief(){if(!syncOn()||busy)return;const h=now().getHours(),slot=h>=5&&h<12?'morgen':h>=17&&h<23?'abend':null;if(!slot)return;const key=ymd(today())+':'+slot;if(S.brief.key===key)return;
  S.brief={key,text:'',at:Date.now()};_save();
  try{const j=await callClaude([{role:'user',content:slot==='morgen'?'Gib mir mein Morgen-Briefing: 3–5 kurze Punkte mit dem Wichtigsten für heute (Schicht/Termine, Fälliges, Wetter, Essen/Training) und einem konkreten Tipp. Keine Werkzeuge benutzen.':'Gib mir mein Abend-Briefing: was morgen ansteht (Schicht, Termine, Wetter), was ich heute Abend vorbereiten sollte, offene Punkte, und kurz wie der Trading-Bot heute lief, falls Daten da sind. 3–5 kurze Punkte. Keine Werkzeuge benutzen.'}],500);
    S.brief.text=j.content.filter(c=>c.type==='text').map(c=>c.text).join('\n').trim();_save();render();if(typeof notify==='function')notify('brief:'+key,slot==='morgen'?'Guten Morgen ☀️':'Dein Abend-Briefing',S.brief.text.split('\n')[0].replace(/^[-•*]\s*/,''))}catch(e){S.brief={};_save()}}

/* ---------- Trading-Bereich ---------- */
function tradeStats(){const h=TR&&TR.history;if(!h||!h.pl)return{week:0,month:0,days:[],win:0,loss:0};const days=h.t.map((t,i)=>({d:new Date(t*1000),pl:+h.pl[i]||0,eq:+h.eq[i]||0})).filter(x=>x.eq>0);
  const sum=n=>days.slice(-n).reduce((s,x)=>s+x.pl,0);return{week:+sum(5).toFixed(2),month:+sum(days.length).toFixed(2),days,win:days.filter(x=>x.pl>0).length,loss:days.filter(x=>x.pl<0).length}}
function renderTrading(){const el=$('trCard');if(!el)return;if(!TR||TR.err){el.innerHTML=`<h2>Trading-Bot</h2><p class="empty">${!syncOn()?'Verbinde unter ⚙︎ deinen Server, dann siehst du hier Gewinne und Verluste deines Bots.':TR&&TR.err===404?'Alpaca-Schlüssel fehlen noch im Server.':'Lade Daten …'}</p>`;return}
  const st=tradeStats(),f=v=>(v>=0?'+':'')+v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' $',c=v=>v>=0?'var(--grn)':'var(--red)';
  const D=st.days.slice(-22),mx=Math.max(1,...D.map(x=>Math.abs(x.pl)));
  const bars=D.map(x=>`<div class="tb" title="${x.d.toLocaleDateString('de-DE')}: ${f(x.pl)}"><i style="height:${Math.abs(x.pl)/mx*50}%;background:${c(x.pl)};${x.pl>=0?'bottom:50%':'top:50%'}"></i></div>`).join('');
  const E=st.days.map(x=>x.eq),emn=Math.min(...E),emx=Math.max(...E),pts=E.map((v,i)=>(i/(E.length-1||1)*100).toFixed(1)+','+(100-(v-emn)/((emx-emn)||1)*100).toFixed(1)).join(' ');
  const fills=(TR.fills||[]).slice(0,6).map(x=>`<li><span class="tx">${esc(x.s)}<small>${new Date(x.t).toLocaleString('de-DE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</small></span><span class="tag" style="color:${x.side==='buy'?'var(--tint)':'var(--org)'}">${x.side==='buy'?'Kauf':'Verkauf'}</span><span class="amt">${x.q} × ${x.px.toFixed(2)} $</span></li>`).join('');
  el.innerHTML=`<h2>Trading-Bot <span class="sm">${TR.paper?'Spielgeld · ':''}${new Date(TR.at).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})}</span></h2>
   <div class="dsum"><div><span>Heute</span><b style="color:${c(TR.dayPL)}">${f(TR.dayPL)}</b></div><div><span>Woche</span><b style="color:${c(st.week)}">${f(st.week)}</b></div><div><span>Monat</span><b style="color:${c(st.month)}">${f(st.month)}</b></div></div>
   <div class="eq"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline fill="none" stroke="${c(st.month)}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" points="${pts}"/></svg><span class="sm">Depot ${TR.equity.toLocaleString('de-DE',{maximumFractionDigits:2})} $</span></div>
   <div class="tbars">${bars}</div><p class="sm" style="margin:6px 0 0">${st.win} Gewinntage · ${st.loss} Verlusttage (30 Tage)</p>
   ${(TR.positions||[]).length?`<h3 style="margin-top:14px">Offene Positionen heute</h3><ul class="list">${TR.positions.map(p=>`<li><span class="tx">${esc(p.s)}</span><span class="amt" style="color:${c(p.pl)}">${f(p.pl)} · ${p.pct.toFixed(2).replace('.',',')} %</span></li>`).join('')}</ul>`:''}
   ${fills?`<h3 style="margin-top:14px">Letzte Trades</h3><ul class="list">${fills}</ul>`:''}`}

/* ---------- Hook ---------- */
const _r3=renderExt2;renderExt2=function(B,ctx){_r3(B,ctx);renderTrading();
  const bc=$('aiBrief');if(S.brief&&S.brief.text){bc.hidden=false;$('aiBriefT').innerHTML=esc(S.brief.text).replace(/\n/g,'<br>');$('aiBriefH').textContent=S.brief.key&&S.brief.key.endsWith('abend')?'Dein Abend-Briefing':'Dein Morgen-Briefing'}else bc.hidden=true;
  if(TR&&!TR.err){const st=tradeStats();if(Math.abs(st.week)>=1)B.push([st.week>=0?'gr':'a','trend',`Trading diese Woche <b>${st.week>=0?'+':''}${st.week.toFixed(2).replace('.',',')} $</b>`,'geld'])}};
render();setTimeout(autoBrief,2500);setInterval(autoBrief,10*60e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(autoBrief,1500)});
