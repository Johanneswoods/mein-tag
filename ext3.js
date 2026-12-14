/* Mein Tag – Teil 3: Schulden (wer schuldet wem was) */
S.debts=S.debts||[];
let debtDir='in';
function renderDebts(){const open=S.debts.filter(d=>!d.paid),inS=open.filter(d=>d.dir==='in').reduce((s,d)=>s+d.amount,0),outS=open.filter(d=>d.dir==='out').reduce((s,d)=>s+d.amount,0),bal=inS-outS;
  $('dIn').textContent=eur(inS);$('dOut').textContent=eur(outS);$('dBal').textContent=(bal>0?'+':'')+eur(bal);$('dBal').style.color=bal>0?'var(--grn)':bal<0?'var(--red)':'';
  // nach Person zusammenfassen
  const by={};open.forEach(d=>{const k=d.person.trim().toLowerCase();(by[k]=by[k]||{name:d.person.trim(),items:[],sum:0}).items.push(d);by[k].sum+=d.dir==='in'?d.amount:-d.amount});
  const L=Object.values(by).sort((a,b)=>Math.abs(b.sum)-Math.abs(a.sum));
  $('debts').innerHTML=L.length?L.map(p=>{const ini=p.name.split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
    return`<div class="dp"><div class="dph"><span class="av" style="background:${p.sum>=0?'var(--grn)':'var(--red)'}">${esc(ini)}</span><span><b>${esc(p.name)}</b><small>${p.sum>0?'schuldet dir':p.sum<0?'du schuldest':'ausgeglichen'}</small></span><span class="amt ${p.sum>=0?'in':''}" style="${p.sum<0?'color:var(--red)':''}">${eur(Math.abs(p.sum))}</span></div>
    <ul class="list">${p.items.map(d=>{const dd=d.due?days(d.due):null;return`<li data-db="${esc(d.id)}"><input type="checkbox" class="chk" aria-label="beglichen"><span class="tx">${esc(d.note||(d.dir==='in'?'Geliehen':'Ausgelegt'))}<small>${d.dir==='in'?'bekommst du':'gibst du zurück'} · ${fd(d.date)}${d.due?` · <span style="color:${dd<0?'var(--red)':dd<=3?'var(--org)':'var(--mut)'}">${dd<0?'überfällig':'bis '+fd(d.due)}</span>`:''}</small></span><span class="amt">${eur(d.amount)}</span>${d.dir==='in'?`<button type="button" class="x" data-dmsg="${esc(d.id)}" aria-label="Erinnern" title="Freundlich erinnern">✉︎</button>`:''}</li>`}).join('')}</ul></div>`}).join(''):'<p class="empty">Keine offenen Schulden. Trag ein, wer dir was schuldet oder wem du was zurückgeben musst.</p>';
  const done=S.debts.filter(d=>d.paid).length;$('dDone').hidden=!done;$('dDone').textContent=done+' beglichen – aufräumen'}
document.querySelectorAll('#dSeg button').forEach(b=>b.onclick=()=>{debtDir=b.dataset.d;document.querySelectorAll('#dSeg button').forEach(x=>x.classList.toggle('on',x===b));$('dSave').textContent=debtDir==='in'?'Eintragen – bekomme ich':'Eintragen – gebe ich zurück'});
$('dAdd').onclick=()=>{$('dF').hidden=!$('dF').hidden;if(!$('dF').hidden)$('dP').focus()};
$('dF').onsubmit=e=>{e.preventDefault();const a=parseFloat(String($('dA').value).replace(',','.'));if(!$('dP').value.trim()||!(a>0)){toast('Name und Betrag eintragen');return}
  S.debts.push({id:uid(),person:$('dP').value.trim(),amount:a,dir:debtDir,note:$('dN').value.trim(),date:ymd(today()),due:$('dDue').value,paid:false});e.target.reset();$('dF').hidden=true;haptic();save();toast('Eingetragen')};
$('debts').addEventListener('change',e=>{const li=e.target.closest('[data-db]');if(!li)return;const d=S.debts.find(x=>x.id===li.dataset.db);li.classList.add('gone');
  setTimeout(()=>{d.paid=true;d.paidAt=ymd(today());const mid=uid();S.money.push({id:mid,text:(d.dir==='in'?'Zurück von ':'Zurück an ')+d.person+(d.note?' ('+d.note+')':''),amount:d.amount,type:d.dir==='in'?'in':'out',date:ymd(today()),cat:'Schulden',created:Date.now()});save();
    toast(d.dir==='in'?eur(d.amount)+' bekommen – gebucht':eur(d.amount)+' zurückgezahlt – gebucht',()=>{d.paid=false;S.money=S.money.filter(x=>x.id!==mid);save()})},380)});
$('debts').addEventListener('click',async e=>{const b=e.target.closest('[data-dmsg]');if(!b)return;const d=S.debts.find(x=>x.id===b.dataset.dmsg);
  const t=`Hey ${d.person.split(' ')[0]}, kleine Erinnerung: ich bekomme noch ${eur(d.amount)} von dir${d.note?' für '+d.note:''}. Passt das bis ${d.due?fd(d.due,{weekday:'long',day:'numeric',month:'long'}):'nächste Woche'}? Danke dir!`;
  try{if(navigator.share){await navigator.share({text:t});return}}catch(x){return}try{await navigator.clipboard.writeText(t);toast('Nachricht kopiert – in WhatsApp einfügen')}catch(x){toast(t)}});
$('dDone').onclick=()=>{S.debts=S.debts.filter(d=>!d.paid);save()};
swipable($('debts'));
const _r2=renderExt2;renderExt2=function(B,ctx){_r2(B,ctx);renderDebts();
  S.debts.filter(d=>!d.paid&&d.due&&days(d.due)<=2).forEach(d=>{const dd=days(d.due);B.push([dd<0?'r':'a','euro',d.dir==='in'?`<b>${esc(d.person)}</b> schuldet dir ${eur(d.amount)} – ${dd<0?'überfällig':dd===0?'heute fällig':'fällig '+fd(d.due,{weekday:'short'})}`:`Du schuldest <b>${esc(d.person)}</b> ${eur(d.amount)} – ${dd<0?'überfällig':dd===0?'heute zurückgeben':'bis '+fd(d.due,{weekday:'short'})}`,'geld'])})};
render();
