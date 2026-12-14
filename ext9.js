/* Mein Tag – Teil 9: Einrichtung beim ersten Start + bessere leere Zustände */
const WDL=['Mo','Di','Mi','Do','Fr','Sa','So'];let obStep=0,obShift={};
function obOpen(){obStep=0;const mon=new Date(today());mon.setDate(mon.getDate()-((mon.getDay()+6)%7));obShift={};for(let i=0;i<14;i++){const d=new Date(mon);d.setDate(d.getDate()+i);obShift[ymd(d)]=S.shifts[ymd(d)]||''}obRender();open_('shOb')}
function obRender(){const st=$('obBody'),mon=new Date(today());mon.setDate(mon.getDate()-((mon.getDay()+6)%7));$('obDots').innerHTML=[0,1,2,3].map(i=>`<i class="${i===obStep?'on':''}"></i>`).join('');
  if(obStep===0)st.innerHTML=`<div class="obh"><span class="obi">👋</span><h3>Willkommen bei Mein Tag</h3><p class="mut">Dein persönlicher Assistent für Schichten, Geld, Essen und alles dazwischen. 4 kurze Fragen, dann plant die App deinen Alltag.</p></div><label>Wie heißt du?<input id="obN" value="${esc(S.name||'')}" placeholder="Johannes"></label>`;
  if(obStep===1){let h='<div class="obh"><h3>Deine Schichten</h3><p class="mut">Tippe pro Tag: Früh · Tag · Spät · Frei. Die zweite Woche kannst du kopieren.</p></div>';
    [0,1].forEach(w=>{h+=`<div class="obw"><b>${w?'Nächste Woche':'Diese Woche'}</b>${w?'<button type="button" class="ghost mini" id="obCopy">wie diese Woche</button>':''}</div><div class="obg">`;for(let i=0;i<7;i++){const d=new Date(mon);d.setDate(d.getDate()+w*7+i);const k=ymd(d),c=obShift[k];h+=`<button type="button" class="obd ${c||''}" data-k="${k}"><small>${WDL[i]} ${d.getDate()}.</small><span>${c?SH[c].k:'–'}</span></button>`}h+='</div>'});st.innerHTML=h}
  if(obStep===2)st.innerHTML=`<div class="obh"><span class="obi">💶</span><h3>Dein Geld</h3><p class="mut">Wie viel willst du im Monat höchstens ausgeben (ohne Sparen)? Dann zeigt dir die App jeden Tag, was noch drin ist.</p></div><label>Monatsbudget €<input id="obB" type="number" inputmode="numeric" value="${S.budget||''}" placeholder="z. B. 800"></label><label>Arbeitsweg (Minuten)<input id="obC" type="number" inputmode="numeric" value="${S.plan.commute}"></label>`;
  if(obStep===3)st.innerHTML=`<div class="obh"><span class="obi">✨</span><h3>Fertig!</h3><p class="mut">Dein Tagesplan steht. Tipp: Unter <b>Fit</b> legst du dein Zielgewicht fest, unter <b>Leben</b> deine Freunde und Reisen. Und oben fragst du einfach deinen Assistenten.</p></div>`;
  $('obBack').hidden=obStep===0;$('obNext').textContent=obStep===3?'Los geht’s':'Weiter'}
$('obBody').addEventListener('click',e=>{const b=e.target.closest('.obd');if(b){const o=['','F','T','S','X'],c=obShift[b.dataset.k]||'';obShift[b.dataset.k]=o[(o.indexOf(c)+1)%5];haptic();obRender();return}
  if(e.target.id==='obCopy'){const mon=new Date(today());mon.setDate(mon.getDate()-((mon.getDay()+6)%7));for(let i=0;i<7;i++){const a=new Date(mon);a.setDate(a.getDate()+i);const b2=new Date(a);b2.setDate(b2.getDate()+7);obShift[ymd(b2)]=obShift[ymd(a)]}obRender()}});
$('obNext').onclick=()=>{if(obStep===0)S.name=($('obN').value||'').trim();if(obStep===1)Object.entries(obShift).forEach(([k,v])=>{if(v)S.shifts[k]=v;else delete S.shifts[k]});if(obStep===2){S.budget=Math.max(0,+$('obB').value||0);S.plan.commute=Math.max(0,+$('obC').value||30)}
  if(obStep===3){S.onboarded=true;save();close_($('shOb'));toast('Willkommen'+(S.name?', '+S.name:'')+'!');return}obStep++;_save();obRender()};
$('obBack').onclick=()=>{obStep=Math.max(0,obStep-1);obRender()};
/* Leere Zustände edler */
const _r9=renderExt2;renderExt2=function(B,ctx){_r9(B,ctx);
  // Hero: wenn nichts ansteht, Wetter groß zeigen
  const nt=$('nextT');if(nt&&nt.textContent==='Nichts geplant'){$('hero').querySelector('.lbl').textContent=S.loc.name;
    if(WX){const c=WX.d.current,D=WX.d.daily;$('nextC').hidden=false;$('nextC').textContent=Math.round(c.temperature_2m)+'°';nt.textContent=wxText(c.weather_code);$('nextW').textContent='H: '+Math.round(D.temperature_2m_max[0])+'°  T: '+Math.round(D.temperature_2m_min[0])+'° · Heute nichts geplant'}else{nt.textContent='Freier Tag';$('nextW').textContent='Nichts im Kalender'}}
  else{const l=$('hero').querySelector('.lbl');if(l)l.textContent='Als Nächstes'}
  // Ringe ohne Daten: Einrichten-Hinweis
  const rb=$('ringBody');if(rb&&!S.budget&&!S.money.length&&!S.food){rb.querySelectorAll('.lg small').forEach((s,i)=>{s.textContent=['Budget festlegen','Ziel unter Fit','Aufgaben anlegen'][i]})}
  // Installieren-Hinweis am PC ausblenden
  if(matchMedia('(min-width:900px)').matches){const ic=$('instSlot');if(ic)ic.innerHTML=''}};
$('obRedo').onclick=()=>{close_($('shSet'));obOpen()};
render();if(!S.onboarded)setTimeout(obOpen,600);
