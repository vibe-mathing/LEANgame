import { modelRows, pointNames, problemError } from './analytic-model.js';
import { word,reasonOptions,refsFrom,refText,mountPlayer } from './analytic-player.js?v=analytic-path-1';

const prefix='lg.analytic.question.';
export function localQuestions() {
  const all=[];
  for(let i=0;i<localStorage.length;i++) {
    const key=localStorage.key(i);
    if(!key?.startsWith(prefix)) continue;
    const id=key.slice(prefix.length),q=loadLocal(id);
    if(q) all.push({id,q});
  }
  return all;
}
export function loadLocal(id) {
  try {
    const q=JSON.parse(localStorage.getItem(prefix+id));
    return q&&!problemError(q)?q:null;
  } catch {return null;}
}
const errors={
  title:['הזינו כותרת בעברית ובאנגלית.','Enter both the Hebrew and English titles.'],
  points:['הזינו לכל נקודה שני מספרים שלמים בין ‎−100 ל־100.','Enter two integers from −100 to 100 for each point.'],
  segment:['קצות הקטע חייבים להיות שונים.','The segment endpoints must be distinct.'],
  equidistant:['בחרו נקודה P ששווה במרחקיה מ־A ומ־B, כדי שאפשר יהיה להוכיח את השייכות לאנך.','Choose P equidistant from A and B so that incidence can be proved.'],
  proof:['בדקו את הטענות, הנימוקים ומספרי השורות. הפתרון צריך להוכיח את כל שלוש המטרות.','Check claims, reasons and citations. The solution must prove all three goals.'],
};
export function mountEditor(host,{question=null,id=''}={}) {
  host.innerHTML=`<section class="wrap ag-page"><nav class="crumbs"><a href="#/hs/analytic">${word('גיאומטריה אנליטית','Analytic geometry')}</a></nav>
    <h1>${word('עורך שאלות בגיאומטריה אנליטית','Analytic geometry question editor')}</h1>
    <a class="btn btn-ghost" href="#/author/analytic/mixed">${word('כתיבת שאלה משולבת','Write a mixed question')}</a>
    <p>${word('האנך האמצעי · הגדירו את קצות הקטע AB ונקודה P הנמצאת במרחק שווה משני הקצוות.','Perpendicular bisector · Define the endpoints of AB and a point P equidistant from them.')}</p>
    <form class="ag-panel ag-editor" id="aeForm"><div class="ag-fields">
      <label>${word('כותרת בעברית','Hebrew title')}<input id="aeHe" maxlength="120" dir="rtl"></label>
      <label>${word('כותרת באנגלית','English title')}<input id="aeEn" maxlength="120" dir="ltr"></label></div>
      <fieldset><legend>${word('נתונים במערכת הצירים','Coordinate givens')}</legend>
      ${pointNames.map(k=>`<div class="ag-pair" dir="ltr"><b>${k}</b>${['x','y'].map(c=>`<label>${c}<input id="ae${k}${c}" aria-label="${k} ${c}" type="number" min="-100" max="100" step="1"></label>`).join('')}</div>`).join('')}</fieldset>
      <h2>${word('פתרון בטבלת טענה ונימוק','Claim and reason solution')}</h2><p>${word('שורות 1–3 הן הנתונים A, B, P, בסדר הזה. שורות הפתרון מתחילות ב־4.','Rows 1–3 are the givens A, B, P in that order. Solution rows start at 4.')}</p>
      <div id="aeRows"></div><div class="ag-actions"><button type="button" id="aeAdd" class="tool-btn">${word('הוספת שורה','Add row')}</button>
      <button type="button" id="aeGenerate" class="tool-btn">${word('בניית פתרון לפי הנתונים','Build solution from coordinates')}</button></div>
      <div class="ag-actions"><button type="button" id="aePreview" class="btn btn-ghost">${word('פתרון בתצוגה מקדימה','Play preview')}</button>
      <button type="button" id="aeSave" class="btn btn-primary">${word('שמירה במכשיר','Save on this device')}</button>
      <button type="button" id="aeExport" class="tool-btn">${word('ייצוא שאלה','Export question')}</button></div>
      <p id="aeMessage" role="status"></p></form><div id="aePlayer"></div></section>`;
  const $=id=>host.querySelector('#'+id);
  const rows=$('aeRows'), msg=$('aeMessage');
  const editRows=()=>[...rows.querySelectorAll('.ag-edit-row')];
  function addRow(row={claim:'',reason:'',refs:[]}) {
    const el=document.createElement('div');el.className='ag-edit-row';
    el.innerHTML=`<b></b><label>${word('טענה','Claim')}<input data-claim dir="ltr" maxlength="120"></label>
      <label>${word('נימוק','Reason')}<select data-reason><option></option>${reasonOptions()}</select></label>
      <label>${word('לפי שורות','From rows')}<input data-refs dir="ltr"></label>`;
    el.querySelector('b').textContent=String(editRows().length+4);
    el.querySelector('[data-claim]').value=row.claim;el.querySelector('select').value=row.reason;
    el.querySelector('[data-refs]').value=refText(row.refs);
    rows.append(el);
  }
  const remove=document.createElement('button');
  remove.type='button';remove.className='tool-btn';remove.textContent=word('הסרת שורה אחרונה','Remove last row');
  $('aeAdd').after(remove);remove.onclick=()=>rows.lastElementChild?.remove();
  function read() {
    return {version:1,type:'bisector',title:{he:$('aeHe').value.trim(),en:$('aeEn').value.trim()},
      points:Object.fromEntries(pointNames.map(k=>[k,['x','y'].map(c=>$('ae'+k+c).valueAsNumber)])),
      solution:editRows().map(el=>({claim:el.querySelector('[data-claim]').value.trim(),reason:el.querySelector('select').value,refs:refsFrom(el.querySelector('[data-refs]').value)}))};
  }
  function valid(withProof=true) {
    const q=read(),err=problemError(q,withProof);
    if(err)msg.textContent=word(...errors[err]);
    return err?null:q;
  }
  $('aeForm').onsubmit=e=>e.preventDefault();
  $('aeForm').oninput=()=>{$('aePlayer').replaceChildren();msg.textContent='';};
  $('aeAdd').onclick=()=>addRow();
  $('aeGenerate').onclick=()=>{const q=valid(false);if(q){rows.replaceChildren();modelRows(q).forEach(addRow);$('aePlayer').replaceChildren();}};
  $('aePreview').onclick=()=>{const q=valid();if(q){mountPlayer($('aePlayer'),q,{preview:true});$('aePlayer').scrollIntoView();}};
  $('aeSave').onclick=()=>{
    const q=valid();if(!q)return;
    const key=id||crypto.randomUUID();
    try {localStorage.setItem(prefix+key,JSON.stringify(q));}
    catch {msg.textContent=word('השמירה במכשיר נכשלה. אפשר לייצא את השאלה לקובץ.','Device storage failed. You can export the question to a file.');return;}
    id=key;history.replaceState(null,'','#/author/analytic/'+id);
    msg.innerHTML=`<a href="#/hs/analytic/local/${encodeURIComponent(id)}">${word('השאלה נשמרה. פתיחה במשחק','Question saved. Open in the game')}</a>`;
  };
  $('aeExport').onclick=()=>{
    const q=valid();if(!q)return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(q,null,2)+'\n'],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='analytic-bisector.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  if(question){
    $('aeHe').value=question.title.he;$('aeEn').value=question.title.en;
    for(const k of pointNames) ['x','y'].forEach((c,i)=>{$('ae'+k+c).value=question.points[k][i];});
    question.solution.forEach(addRow);
  }
}
