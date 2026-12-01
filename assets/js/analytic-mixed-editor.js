import {esc,L} from './i18n.js';
import {analyticTopics} from '../../analytic/topics.js?v=subject-exams-1';
import {author,blankPart,blankQuestion,blankRow,blankText,completed,drafts,href,localHref,problemError,reasons,saveDraft,word} from './analytic-mixed-model.js?v=subject-exams-1';
import {mountMixedPlayer} from './analytic-mixed-player.js?v=subject-exams-1';

const errors={
  question:['בחרו לפחות נושא אחד ומלאו כותרת ונתונים בשתי השפות.','Select a topic and enter the title and givens in both languages.'],
  diagram:['בדקו את כתיב הנקודות, הקטעים והמשוואות בשרטוט.','Check the notation for diagram points, segments and curves.'],
  parts:['לכל סעיף דרושים שאלה, פתרון בשתי השפות ושורת טענה אחת לפחות.','Each part needs a bilingual prompt and solution and at least one claim row.'],
  rows:['לכל שורה דרושים תיאור בשתי השפות, תשובה ונימוק.','Each row needs a bilingual label, an answer and a reason.'],
  choices:['הזינו בין שתיים לתשע אפשרויות שונות בשתי השפות.','Enter two to nine distinct choices in both languages.'],
  answer:['בדקו את כתיב התשובות ואת מספר הבחירה הנכונה.','Check answer notation and the correct choice number.']
};
const action=(name,label,idx='')=>'<button type="button" class="tool-btn" data-action="'+name+'" data-idx="'+idx+'">'+label+'</button>';
const reasonOptions=id=>'<option value="">'+word('בחירת נימוק','Choose a reason')+'</option>'+Object.entries(reasons).map(([k,name])=>'<option value="'+k+'" '+(k===id?'selected':'')+'>'+esc(word(...name))+'</option>').join('');
const editorTitle=()=>word('כתיבת שאלה משולבת בגיאומטריה אנליטית','Write a mixed analytic geometry question');

export function mountMixedEditor(host,bank,{question,id}={}){
  let q=structuredClone(question||blankQuestion()),localId=id||'',previewState={},previewQ;
  const get=path=>path.split('.').reduce((o,k)=>o[k],q);
  function set(path,value){const keys=path.split('.'),key=keys.pop();keys.reduce((o,k)=>o[k],q)[key]=value;}
  function field(path,label,{dir,area=false}={}){
    const attrs='data-path="'+path+'" '+(dir?'dir="'+dir+'"':'');
    return '<label>'+label+(area?'<textarea '+attrs+' rows="2">'+esc(get(path))+'</textarea>':'<input '+attrs+' value="'+esc(get(path))+'">')+'</label>';
  }
  function bilingual(path,label,long=false){
    return '<div class="ag-fields">'+field(path+'.he',label+' · עברית',{dir:'rtl',area:long})+field(path+'.en',label+' · English',{dir:'ltr',area:long})+'</div>';
  }
  function reasonSelect(path,label){return '<label>'+label+'<select data-path="'+path+'">'+reasonOptions(get(path))+'</select></label>';}
  function rowForm(r,i,j){
    const pos=i+'.'+j, p='parts.'+i+'.rows.'+j;
    const modes={math:word('תשובה מתמטית','Mathematical answer'),ordered:word('רשימה בסדר מחייב','Ordered list'),choice:word('בחירה בין טענות','Choice of claims')};
    return `<fieldset class="ag-workbook-row"><legend>${word('שורת טענה ','Claim row ')+(j+1)}</legend>
      ${bilingual(p+'.label',word('מה מזינים','What to enter'))}
      <label>${word('סוג התשובה','Answer type')}<select data-mode="${pos}">${Object.entries(modes).map(([k,v])=>'<option value="'+k+'" '+(r.mode===k?'selected':'')+'>'+v+'</option>').join('')}</select></label>
      ${r.mode==='choice'?r.choices.map((_,k)=>bilingual(p+'.choices.'+k,word('אפשרות ','Choice ')+(k+1))).join('')+'<div class="ag-actions">'+action('add-choice',word('הוספת אפשרות','Add choice'),pos)+(r.choices.length>2?action('remove-choice',word('הסרת האפשרות האחרונה','Remove last choice'),pos):'')+'</div>':''}
      ${field(p+'.answer',r.mode==='choice'?word('מספר האפשרות הנכונה','Number of the correct choice'):word('תשובה מתמטית מדויקת','Exact mathematical answer'),{dir:'ltr'})}
      ${reasonSelect(p+'.reason',word('נימוק','Reason'))}
      ${r.also.map((_,k)=>'<div class="ag-actions">'+reasonSelect(p+'.also.'+k,word('נימוק נוסף שמתקבל','Another accepted reason'))+action('remove-reason',word('הסרת הנימוק הנוסף','Remove alternative reason'),pos+'.'+k)+'</div>').join('')}
      <div class="ag-actions">${action('add-reason',word('הוספת נימוק חלופי','Add alternative reason'),pos)}
      ${q.parts[i].rows.length>1?action('remove-row',word('הסרת שורת הטענה','Remove claim row'),pos):''}</div></fieldset>`;
  }
  function partForm(p,i){
    const path='parts.'+i;
    return `<fieldset><legend>${word('סעיף ','Part ')+(i+1)}</legend>
      ${bilingual(path+'.prompt',word('נוסח הסעיף','Prompt'),true)}${bilingual(path+'.worked',word('פתרון מלא','Worked solution'),true)}
      ${p.rows.map((r,j)=>rowForm(r,i,j)).join('')}
      <div class="ag-actions">${action('add-row',word('הוספת שורת טענה','Add claim row'),i)}
      ${q.parts.length>1?action('remove-part',word('הסרת הסעיף','Remove part'),i):''}</div></fieldset>`;
  }
  host.innerHTML=`<section class="wrap ag-page ag-workbook"><nav class="crumbs"><a href="${href()}">${word('לשאלות המשולבות','Mixed questions')}</a> · <a href="#/author/analytic">${word('עורך האנך האמצעי','Perpendicular bisector editor')}</a></nav>
    <h1>${editorTitle()}</h1><div class="ag-actions"><a href="${author}">${word('שאלה חדשה','New question')}</a>
    <label>${word('עריכת עותק מהמאגר','Edit a copy from the collection')}<select data-template><option value="">—</option>${bank.map((b,i)=>'<option value="'+(i+1)+'">'+(i+1)+'. '+esc(L(b.title))+'</option>').join('')}</select></label>
    <label>${word('ייבוא שאלה מקובץ','Import a question file')}<input type="file" data-import accept=".json,application/json"></label></div>
    <details data-drafts><summary>${word('הטיוטות שלי במכשיר','My drafts on this device')}</summary><ul></ul></details>
    <form class="ag-panel ag-editor" data-edit><div data-fields></div><div class="ag-actions">
    ${action('save',word('שמירת טיוטה במכשיר','Save draft on this device'))}${action('preview',word('פתרון בתצוגה מקדימה','Play preview'))}
    ${action('export',word('ייצוא השאלה','Export question'))}</div><p data-message role="status"></p></form><div data-preview></div></section>`;
  const form=host.querySelector('[data-edit]'), fields=form.querySelector('[data-fields]'), preview=host.querySelector('[data-preview]'),message=form.querySelector('[data-message]');
  const exportButton=form.querySelector('[data-action="export"]');
  function clearPreview(){previewState={};previewQ=null;preview.replaceChildren();exportButton.disabled=true;}
  function renderDrafts(){
    host.querySelector('[data-drafts] ul').innerHTML=drafts().map(({id,q})=>'<li><a href="'+author+'/local/'+encodeURIComponent(id)+'">'+esc(L(q.title)||word('טיוטה ללא שם','Untitled draft'))+'</a></li>').join('');
  }
  function render(){
    fields.innerHTML=`${bilingual('title',word('כותרת','Title'))}<label>${word('יחידות לימוד','Study units')}
     <select data-path="units">${[3,4,5].map(n=>'<option '+(n===q.units?'selected':'')+'>'+n+'</option>').join('')}</select></label>
     <fieldset class="ag-tags"><legend>${word('נושאים משולבים בשאלה','Topics used in the question')}</legend>${analyticTopics.map(t=>'<label><input type="checkbox" data-topic="'+t.id+'" '+(q.topics.includes(t.id)?'checked':'')+'>'+esc(L(t.name))+'</label>').join('')}</fieldset>
     ${bilingual('given',word('נתוני השאלה','Givens'),true)}
     <fieldset><legend>${word('שרטוט הנתונים','Diagram of the givens')}</legend>
     ${field('diagram.points',word('נקודה בכל שורה, למשל A(3,-2)','One point per line, e.g. A(3,-2)'),{dir:'ltr',area:true})}
     ${field('diagram.curves',word('משוואת ישר או עקומה בכל שורה','One line or curve equation per line'),{dir:'ltr',area:true})}
     ${field('diagram.segments',word('קטעים בין הנקודות, למשל AB BC','Segments between points, e.g. AB BC'),{dir:'ltr'})}</fieldset>
     <p>${word('במלל אפשר לכתוב נוסחה בין סימני $. בתשובה מתמטית אפשר להשתמש ב־@Ax לשיעור x של A, לכתוב שורש בעזרת sqrt(2) ולהפריד בין כמה תשובות בנקודה־פסיק.','Wrap a formula in $ signs within text. In a mathematical answer, use @Ax for the x-coordinate of A, sqrt(2) for a square root and a semicolon between answers.')}</p>
     ${q.parts.map(partForm).join('')}${action('add-part',word('הוספת סעיף','Add part'))}`;
  }
  function changed(){message.textContent='';clearPreview();}
  function check(){const code=problemError(q);if(code)message.textContent=word(...errors[code]);return !code;}
  function saveLocal(){
    localId ||= crypto.randomUUID();
    saveDraft(localId,q);history.replaceState(history.state,'',author+'/local/'+encodeURIComponent(localId));
    renderDrafts();
  }
  host.querySelector('[data-template]').onchange=e=>{if(e.target.value)location.hash=author+'/'+e.target.value;};
  host.querySelector('[data-import]').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{if(f.size>1000000)throw Error();const imported=JSON.parse(await f.text());const code=problemError(imported);
      if(code){message.textContent=word(...errors[code]);return;}
      q=imported;localId='';changed();render();saveLocal();message.textContent=word('השאלה יובאה כטיוטה חדשה.','Imported as a new draft.');
    }catch{message.textContent=word('טעינת הקובץ נכשלה.','Could not load the file.');}
    finally{e.target.value='';}
  };
  form.onsubmit=e=>e.preventDefault();
  form.oninput=e=>{
    const el=e.target;
    if(el.dataset.path){set(el.dataset.path,el.dataset.path==='units'?Number(el.value):el.value);changed();}
    else if(el.dataset.topic){const t=el.dataset.topic;q.topics=q.topics.filter(k=>k!==t);if(el.checked)q.topics.push(t);changed();}
    else if(el.dataset.mode){
      const [i,j]=el.dataset.mode.split('.').map(Number),r=q.parts[i].rows[j],previous=r.mode;r.mode=el.value;
      if(r.mode==='choice'){r.choices=[blankText(),blankText()];r.answer='';}
      else if(previous==='choice'){delete r.choices;r.answer='';}
      changed();render();
    }
  };
  form.onclick=e=>{
    const b=e.target.closest('[data-action]');if(!b)return;
    const a=b.dataset.action,[i,j,k]=b.dataset.idx.split('.').map(Number),p=q.parts[i],r=p?.rows[j];
    if(a==='save'){
      saveLocal();message.textContent=word('הטיוטה נשמרה במכשיר.','Draft saved on this device.');return;
    }
    if(a==='preview'){
      if(!check())return;
      clearPreview();previewQ=structuredClone(q);
      mountMixedPlayer(preview,previewQ,{scope:'analytic-mixed-preview',preview:true,current:()=>previewState,persist:s=>{
        previewState=s;exportButton.disabled=!completed(previewQ,s);
      }});
      message.textContent=word('פתרו את כל הסעיפים בתצוגה המקדימה כדי לייצא את השאלה.','Solve every part in the preview to export the question.');
      preview.scrollIntoView({block:'start'});return;
    }
    if(a==='export'){
      if(!previewQ || !completed(q,previewState))return;
      saveLocal();const url=URL.createObjectURL(new Blob([JSON.stringify(q,null,2)+'\n'],{type:'application/json'}));
      const link=document.createElement('a');link.href=url;link.download='analytic-'+localId+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      message.innerHTML=word('השאלה יוצאה.','Question exported.')+' <a href="'+localHref(localId)+'">'+word('פתיחה במשחק','Open in the game')+'</a>';return;
    }
    if(a==='add-part' && q.parts.length<12)q.parts.push(blankPart());
    if(a==='remove-part' && q.parts.length>1)q.parts.splice(i,1);
    if(a==='add-row' && p.rows.length<20)p.rows.push(blankRow());
    if(a==='remove-row' && p.rows.length>1)p.rows.splice(j,1);
    if(a==='add-choice' && r.choices.length<9)r.choices.push(blankText());
    if(a==='remove-choice' && r.choices.length>2)r.choices.pop();
    if(a==='add-reason' && r.also.length<Object.keys(reasons).length-1)r.also.push('');
    if(a==='remove-reason')r.also.splice(k,1);
    changed();render();
  };
  render();renderDrafts();clearPreview();
  document.title=editorTitle()+' · LEANgame';
}
