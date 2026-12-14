/* Mein Tag – Teil 11: Ruhige Ansicht – nur das Wichtigste auf „Heute“ */
(()=>{const tag=(el,id)=>{if(el&&!el.id)el.id=id};tag($('today').closest('.card'),'cDay');tag($('week').closest('.card'),'cWeek');tag($('brief').closest('.card'),'cBrief');
  const v=$('v-heute');const more=document.createElement('button');more.type='button';more.className='ghost';more.id='calmT';more.style.cssText='justify-self:center;min-height:40px;font-size:15px';v.append(more);
  more.onclick=()=>{S.full=!S.full;_save();applyCalm();if(S.full)setTimeout(()=>$('widgets').scrollIntoView({behavior:'smooth'}),50)};
  const ai=document.createElement('button');ai.type='button';ai.className='round';ai.id='aiBtn';ai.setAttribute('aria-label','Assistent');ai.innerHTML='<span class="sp4" style="font-size:17px">✦</span>';ai.style.cssText='position:absolute;left:0;top:12px';$('setBtn').after(ai);ai.onclick=()=>openChat()})();
var applyCalm=function(){document.body.classList.toggle('calm',!S.full);$('calmT').textContent=S.full?'Weniger anzeigen':'Mehr anzeigen'};
const _r11=renderExt2;renderExt2=function(B,ctx){_r11(B,ctx);applyCalm()};
render();
/* Ruhig auch in Geld & Fit: Nebensachen hinter „Mehr anzeigen“ */
(()=>{const X={'v-geld':['Rechnung scannen','Umsätze importieren','Schulden','Wofür das Geld','Trading'],'v-essen':['Einkaufsliste','So funktioniert','Diese Woche']};
  for(const[v,ts]of Object.entries(X)){const V=$(v);V.querySelectorAll('.card').forEach(c=>{const h=(c.querySelector('h2,h3')||{}).textContent||'';if(ts.some(t=>h.includes(t)))c.classList.add('xtra')});
    const b=document.createElement('button');b.type='button';b.className='ghost calmB';b.style.cssText='justify-self:center;min-height:40px;font-size:15px';V.append(b);b.onclick=()=>{S.full=!S.full;_save();applyCalm()}}})();
const _ac=applyCalm;applyCalm=function(){_ac();document.querySelectorAll('.calmB').forEach(b=>b.textContent=S.full?'Weniger anzeigen':'Mehr anzeigen')};
applyCalm();
