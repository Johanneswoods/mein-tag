/* Mein Tag – Teil 11: Ruhige Ansicht – nur das Wichtigste auf „Heute“ */
(()=>{const tag=(el,id)=>{if(el&&!el.id)el.id=id};tag($('today').closest('.card'),'cDay');tag($('week').closest('.card'),'cWeek');tag($('brief').closest('.card'),'cBrief');
  const v=$('v-heute');const more=document.createElement('button');more.type='button';more.className='ghost';more.id='calmT';more.style.cssText='justify-self:center;min-height:40px;font-size:15px';v.append(more);
  more.onclick=()=>{S.full=!S.full;_save();applyCalm();if(S.full)setTimeout(()=>$('widgets').scrollIntoView({behavior:'smooth'}),50)};
  const ai=document.createElement('button');ai.type='button';ai.className='round';ai.id='aiBtn';ai.setAttribute('aria-label','Assistent');ai.innerHTML='<span class="sp4" style="font-size:17px">✦</span>';ai.style.cssText='position:absolute;left:0;top:12px';$('setBtn').after(ai);ai.onclick=()=>openChat()})();
function applyCalm(){document.body.classList.toggle('calm',!S.full);$('calmT').textContent=S.full?'Weniger anzeigen':'Mehr anzeigen'}
const _r11=renderExt2;renderExt2=function(B,ctx){_r11(B,ctx);applyCalm()};
render();
