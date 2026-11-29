import * as bank from './qbank.js';
import { currentUser } from './auth.js';
import { esc } from './i18n.js';
import { MIXED_STAGE } from './mixed-stage.js';
import { renderDiagram } from './diagram.js';
import { assess, checkDrawingGivens, drawingFor, format, readCollection, validateQuestion } from './collection-proof.js';
import { catalogData, collectionCSS } from './collection-player.js';

const packed=q=>({title:{he:q.title},collectionProof:q});
const editorHref=id=>id?'#/author/'+encodeURIComponent(id):'#/author/collection';

// The editor stores each accepted preview using the normal bank, then exports the stored
// versions. Editing either the drawing or the proof invalidates the earlier preview.
export function mountCollectionEditor(host,{question=null,id=null}={}) {
  collectionCSS();
  const key='lg.authorCollection.'+currentUser().uid+(id?'.'+id:'');
  let state={bundle:null,ids:{},selected:0}, live=true,closeDrawing=null;
  try {const s=JSON.parse(sessionStorage.getItem(key));if(s?.bundle){readCollection(s.bundle);state=s;}} catch { /* no saved draft */ }
  if(question && !state.bundle)state={bundle:{format,title:MIXED_STAGE.name.he,questions:[question]},ids:{[question.n]:id},selected:0};
  const persist=()=>sessionStorage.setItem(key,JSON.stringify(state));
  host.innerHTML=`<header class="au-head"><a href="#/author">עורך השאלות</a><h1 class="acct-h">עריכת אסופת שאלות</h1></header>
    <div class="paper mx-work"><label>ייבוא אסופה מקובץ JSON <input id="mcFile" type="file" accept=".json,application/json"></label>
    <button type="button" class="tool-btn" id="mcPublished">פתיחת האסופה מהמשחק</button>
    <div id="mcBody"></div><p id="mcNotice" role="status"></p></div>`;
  const $=s=>host.querySelector(s), notice=$('#mcNotice');
  const note=e=>{notice.textContent=String(e?.message||e);};
  function load(bundle){readCollection(bundle);state={bundle,ids:{},selected:0};persist();draw();}
  $('#mcFile').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>5e6)throw Error('הקובץ גדול מדי');const b=JSON.parse(await f.text());if(live)load(b);}catch(err){note(err);}};
  $('#mcPublished').onclick=async()=>{try{const b=await catalogData();if(live)load(structuredClone(b));}catch(err){note(err);}};
  function draw(){
    closeDrawing?.();closeDrawing=null;
    if(!state.bundle)return;
    const {questions}=state.bundle,q=questions[state.selected];
    $('#mcBody').innerHTML=`<hr><label>שאלה <select id="mcQuestion">${questions.map((p,i)=>`<option value="${i}" ${i===state.selected?'selected':''}>${p.n}. ${esc(p.title)}</option>`).join('')}</select></label>
      <label>כותרת<input id="mcTitle" value="${esc(q.title)}" maxlength="120"></label>
      <label>נוסח השאלה<textarea id="mcStatement" rows="4">${esc(q.statement)}</textarea></label>
      <div id="mcDiagram" class="mx-diagram"></div><button type="button" class="tool-btn" id="mcDraw">עריכה בכלי השרטוט</button>
      <details><summary>עריכת נקודות, קטעים, מעגלים וסימונים בשרטוט</summary><textarea dir="ltr" rows="8" id="mcGeometry"></textarea></details>
      <details><summary>נוסח השאלה והפתרון באנגלית</summary><textarea dir="ltr" rows="7" id="mcEnglish"></textarea></details>
      <h2>פתרון המורה</h2><div class="mx-table-wrap"><table class="mx-table"><thead><tr><th>#</th><th>טענה</th><th>נימוק</th><th>שורות מקור</th><th>מסקנת חובה</th></tr></thead><tbody id="mcSteps"></tbody></table></div>
      <div class="mx-actions"><button type="button" class="tool-btn" id="mcAdd">הוספת שורה</button><button type="button" class="tool-btn" id="mcApply">עדכון הטיוטה</button></div>
      <div class="mx-actions"><button type="button" class="btn btn-primary btn-small" id="mcPreview">ניסיון פתרון במשחק</button><button type="button" class="tool-btn" id="mcSave">שמירת השאלה הפתורה בבנק</button>
      <button type="button" class="tool-btn" id="mcExport">ייצוא האסופה הפתורה</button></div>`;
    const geomKeys=['points','segments','circles','arcs','marks','labelOffset','pointCases'];
    $('#mcEnglish').value=q.en?JSON.stringify(q.en,null,2):'';
    $('#mcGeometry').value=JSON.stringify(Object.fromEntries(geomKeys.filter(k=>q[k]!=null).map(k=>[k,q[k]])),null,2);
    $('#mcDiagram').append(renderDiagram(drawingFor(q),{animate:false,label:esc(q.title)}).el);
    const addRow=([c='',r='',refs=[]]=[],goal=false)=>{
      const tr=$('#mcSteps').insertRow(),n=tr.rowIndex;
      tr.innerHTML=`<th>${n}</th><td><textarea aria-label="טענה ${n}" rows="2">${esc(c)}</textarea></td><td><textarea aria-label="נימוק ${n}" rows="2">${esc(r)}</textarea></td><td><input aria-label="מקורות ${n}" dir="ltr" value="${refs.join(',')}" size="6"></td><td><input aria-label="מסקנת חובה ${n}" type="checkbox" ${goal?'checked':''}></td>`;
    };
    q.steps.forEach((r,i)=>addRow(r,q.goals.includes(i+1)));
    function apply(){
      const geom=JSON.parse($('#mcGeometry').value),next={...q,title:$('#mcTitle').value.trim(),statement:$('#mcStatement').value.trim(),steps:[],goals:[]};
      if($('#mcEnglish').value.trim())next.en=JSON.parse($('#mcEnglish').value);else delete next.en;
      for(const k of geomKeys){if(geom[k]!==undefined)next[k]=geom[k];else delete next[k];}
      for(const tr of $('#mcSteps').rows){
        const [c,r]=tr.querySelectorAll('textarea'),[refs,goal]=tr.querySelectorAll('input');
        if(!c.value.trim()&&!r.value.trim()&&!refs.value.trim()&&!goal.checked&&tr===tr.parentElement.lastElementChild)continue;
        next.steps.push([c.value.trim(),r.value.trim(),refs.value.trim()?refs.value.trim().split(/[ ,]+/).map(Number):[]]);
        if(goal.checked)next.goals.push(next.steps.length);
      }
      validateQuestion(next);questions[state.selected]=next;persist();return next;
    }
    $('#mcAdd').onclick=()=>addRow();
    $('#mcDraw').onclick=async()=>{
      try {
        const v=apply(),{editCollectionDrawing}=await import('./author.js');
        if(!live)return;
        $('#mcBody').innerHTML='<button type="button" class="tool-btn" id="mcBack">ביטול וחזרה</button><div id="mcCanvas"></div>';
        $('#mcBack').onclick=draw;
        closeDrawing=editCollectionDrawing($('#mcCanvas'),v,next=>{
          try {validateQuestion(next);questions[state.selected]=next;persist();draw();}
          catch(e){note(e);}
        });
      } catch(e){note(e);}
    };
    $('#mcApply').onclick=()=>{try{apply();draw();note('הטיוטה עודכנה.');}catch(e){note(e);}};
    $('#mcQuestion').onchange=e=>{try{apply();state.selected=Number(e.target.value);persist();draw();notice.textContent='';}catch(err){e.target.value=state.selected;note(err);}};
    $('#mcPreview').onclick=()=>{try{
      const v=apply(),mismatches=checkDrawingGivens(v);
      if(mismatches.length)throw Error('בדקו את הנתונים האלה בשרטוט: '+mismatches.join(', '));
      bank.setTryDraft('L12',packed(v),editorHref(id));location.hash='#/tq/draft';
    }catch(e){note(e);}};
    $('#mcSave').onclick=async e=>{
      const btn=e.currentTarget;btn.disabled=true;
      try{
        const v=apply(),data=packed(v),old=state.ids[v.n]?await bank.getQuestion(state.ids[v.n]):null;
        const rows=bank.solvedFor(data,old);
        if(!rows?.length||!assess(v,rows).solved)throw Error('השלימו את כל המסקנות בניסיון הפתרון של הגרסה הנוכחית.');
        const saved=await bank.saveQuestion({id:old?.id,title:v.title,status:'published',stage:'L12',data,source:{collectionProof:v},solution:rows});
        state.ids[v.n]=saved;persist();notice.dataset.saved=String(v.n);note(`שאלה ${v.n} נשמרה בבנק השאלות.`);
      }catch(err){note(err);}finally{btn.disabled=false;}
    };
    $('#mcExport').onclick=async e=>{
      const btn=e.currentTarget;btn.disabled=true;
      try{
        apply();const list=[];
        for(const v of questions){
          const stored=state.ids[v.n]&&await bank.getQuestion(state.ids[v.n]);
          if(!stored||stored.status!=='published'||stored.data!==JSON.stringify(packed(v)))throw Error(`יש לפתור ולשמור את שאלה ${v.n} בגרסתה הנוכחית לפני הייצוא.`);
          const record=JSON.parse(stored.data).collectionProof,rows=JSON.parse(stored.solution);
          if(!assess(record,rows).solved)throw Error(`הפתרון לשאלה ${v.n} חסר.`);
          list.push(record);
        }
        const file=URL.createObjectURL(new Blob([JSON.stringify({format,title:state.bundle.title,questions:list},null,2)+'\n'],{type:'application/json'}));
        const a=document.createElement('a');a.href=file;a.download='questions.json';a.click();setTimeout(()=>URL.revokeObjectURL(file),5000);
        note(`יוצאו ${list.length} שאלות פתורות.`);
      }catch(err){note(err);}finally{btn.disabled=false;}
    };
  }
  draw();return ()=>{live=false;closeDrawing?.();};
}
