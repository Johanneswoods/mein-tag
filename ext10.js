/* Mein Tag – Teil 10: Umsätze importieren (Finanzguru-Export, Bank-CSV, Excel) */
let xlsxP=null;const loadXLSX=()=>xlsxP||(xlsxP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=ok;s.onerror=()=>{xlsxP=null;no()};document.head.append(s)}));
const pnum=v=>{if(typeof v==='number')return v;v=String(v||'').replace(/[€\s]/g,'');if(/,\d{1,2}$/.test(v))v=v.replace(/\./g,'').replace(',','.');return parseFloat(v)};
const pdate=v=>{if(v instanceof Date)return ymd(v);if(typeof v==='number'){const d=new Date(Math.round((v-25569)*864e5));return ymd(d)}v=String(v||'').trim();let m=v.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2,4})/);if(m){let y=+m[3];if(y<100)y+=2000;return ymd(new Date(y,m[2]-1,+m[1]))}m=v.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[0]:''};
function mapRows(rows){if(!rows.length)return[];const H=Object.keys(rows[0]),f=re=>H.find(h=>re.test(h));
  const cD=f(/buchung|datum|date|valuta/i),cA=f(/betrag|amount|umsatz|wert/i),cT=f(/empf|beg[uü]nst|auftrag|name|counterpart|zahlungs/i),cV=f(/verwendung|zweck|beschreibung|text|description|purpose/i),cK=f(/kategorie|category/i);
  if(!cD||!cA)throw new Error('Spalten für Datum/Betrag nicht gefunden');
  return rows.map(r=>{const a=pnum(r[cA]),d=pdate(r[cD]),t=[r[cT],r[cV]].filter(Boolean).map(String).join(' – ').replace(/\s+/g,' ').slice(0,70)||'Umsatz';return isNaN(a)||!d?null:{d,a,t,k:cK?String(r[cK]||''):''}}).filter(Boolean)}
const KMAP={'lebensmittel':'Essen','restaurant':'Essen','essen':'Essen','tank':'Mobilität','auto':'Mobilität','mobilit':'Mobilität','verkehr':'Mobilität','abo':'Abos','vertr':'Abos','handy':'Abos','shopping':'Shopping','einkauf':'Shopping','freizeit':'Freizeit','reise':'Freizeit','urlaub':'Freizeit','versicherung':'Rechnungen','wohnen':'Rechnungen','sport':'Golf','golf':'Golf'};
const kat=(k,t)=>{const l=(k||'').toLowerCase();for(const x in KMAP)if(l.includes(x))return KMAP[x];return catOf(t)};
$('csvF').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;const st=$('csvSt');st.hidden=false;st.textContent='Lese Datei …';
  try{let rows;if(/\.csv$|\.txt$/i.test(file.name)){let txt=await file.text();if(txt.includes('�'))txt=new TextDecoder('windows-1252').decode(await file.arrayBuffer());const lines=txt.split(/\r?\n/).filter(l=>l.trim());const hi=lines.findIndex(l=>/datum|date|buchung/i.test(l)&&/betrag|amount/i.test(l));const L=lines.slice(Math.max(0,hi));
      const sep=(L[0].match(/;/g)||[]).length>=(L[0].match(/,/g)||[]).length?';':',';const sp=l=>{const o=[];let c='',q=false;for(const ch of l){if(ch==='"'){q=!q;continue}if(ch===sep&&!q){o.push(c);c=''}else c+=ch}o.push(c);return o.map(x=>x.trim())};const H=sp(L[0]);rows=L.slice(1).map(l=>{const v=sp(l),o={};H.forEach((h,i)=>o[h]=v[i]);return o})}
    else{await loadXLSX();const wb=XLSX.read(await file.arrayBuffer(),{cellDates:true});const ws=wb.Sheets[wb.SheetNames[0]];const raw=XLSX.utils.sheet_to_json(ws,{header:1,raw:true});const hi=raw.findIndex(r=>r.some(c=>/datum|date|buchung/i.test(String(c)))&&r.some(c=>/betrag|amount/i.test(String(c))));const H=raw[Math.max(0,hi)].map(String);rows=raw.slice(hi+1).map(r=>{const o={};H.forEach((h,i)=>o[h]=r[i]);return o})}
    const T=mapRows(rows),seen=new Set(S.money.map(x=>x.date+'|'+(x.type==='in'?'':'-')+x.amount.toFixed(2)+'|'+x.text.slice(0,20)));let n=0,sk=0;
    T.forEach(x=>{const key=x.d+'|'+(x.a>=0?'':'-')+Math.abs(x.a).toFixed(2)+'|'+x.t.slice(0,20);if(seen.has(key)){sk++;return}seen.add(key);S.money.push({id:uid(),text:x.t,amount:Math.abs(x.a),type:x.a>=0?'in':'out',date:x.d,cat:x.a>=0?'':kat(x.k,x.t),created:Date.now(),src:'import'});n++});
    save();st.textContent=n+' Umsätze übernommen'+(sk?', '+sk+' schon vorhanden':'');toast(n+' Umsätze importiert')}
  catch(x){st.textContent='Konnte die Datei nicht lesen: '+(x.message||'unbekanntes Format')}};
$('csvB').onclick=()=>$('csvF').click();
render();
