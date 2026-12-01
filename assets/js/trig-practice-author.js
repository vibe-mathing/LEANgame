import { esc,getLang } from './i18n.js';
import { currentUser } from './auth.js';
import * as bank from './qbank.js';
import { topics } from './trig-catalog.js?v=subject-exams-1';
import { stages } from './trig-stages.js?v=subject-exams-1';
import { types,validExercise,validFigure,loadPractice } from './trig-practice-model.js?v=subject-exams-1';
import { editCollectionDrawing } from './author.js';
import { showFigure, resolveFigure } from './trig-drawing.js';
import { exerciseSpec } from './trig-free-spec.js?v=subject-exams-1';
import { prepareSpec } from './trig-free-model.js?v=trig-alternatives-2';
import { label,w,practiceStyles } from './trig-practice-ui.js?v=subject-exams-1';

const blankText=()=>({he:'',en:''});
const newStep=()=>({type:'number',ask:blankText(),value:''});
const newReason=()=>({type:'choice',ask:{he:'נימוק',en:'Reason'},options:[blankText(),blankText()],correct:0});
const newExercise=()=>({kind:'trig-practice',layout:'claim-reason',topic:topics[0].id,title:blankText(),prompt:blankText(),worked:blankText(),steps:[newStep(),newReason()]});
const typeNames={
  number:['מספר מדויק','Exact number'],rounded:['מספר עם עיגול','Rounded number'],tuple:['רכיבים לפי סדר','Ordered components'],
  set:['קבוצת ערכים בכל סדר','Unordered set'],any:['אחת מכמה תשובות מספריות','Any one numeric answer'],choice:['בחירה בין אפשרויות','Multiple choice'],
  graph:['שרטוט מחזור בחמש נקודות','Five-point cycle sketch'],
};
export async function practiceAuthor(host,{template,record,alive}) {
  const route=location.hash;
  const key='lg.trigAuthor.'+currentUser().uid+'.'+(record?.id || template || 'new');
  let saved=null;
  try { saved=JSON.parse(sessionStorage.getItem(key)); } catch { /* No draft. */ }
  let q=record ? JSON.parse(record.data) : template ? structuredClone((await loadPractice(template))[template]) : newExercise();
  if (!alive()) return;
  if (!q) { host.textContent=w('השאלה לא נמצאה','Exercise not found'); return; }
  if(template && !record) q.independent=exerciseSpec(template,q);
  let status=record?.status || 'draft';
  if(saved?.q && saved.base===(record?.updatedAt || null)) { q=saved.q;status=saved.status; }
  let lang=getLang(), busy=false, closeDrawing;
  const keep=()=>{ try { sessionStorage.setItem(key,JSON.stringify({q,status,base:record?.updatedAt || null})); } catch { /* Storage unavailable. */ } };
  const options=(values,selected)=>values.map(([id,name])=>'<option value="'+esc(id)+'" '+(id===selected?'selected':'')+'>'+esc(name)+'</option>').join('');
  const textField=(name,target,field,multi=false)=>'<label class="au-field">'+name+(multi?
    '<textarea rows="3" dir="auto" data-text="'+field+'">'+esc(target[field][lang])+'</textarea>':
    '<input dir="auto" data-text="'+field+'" value="'+esc(target[field][lang])+'">')+'</label>';
  practiceStyles();
  function draw() {
    closeDrawing?.();
    closeDrawing=null;
    const paired=q.layout==='claim-reason';
    host.innerHTML='<div class="trig-work"><nav class="crumbs"><a href="#/bank">'+w('שאלות מורים','Teacher questions')+'</a> / <a href="#/author">'+w('עורך השאלות','Question editor')+'</a></nav>'+
      '<h1>'+w('עריכת תרגיל בטריגונומטריה','Trigonometry exercise editor')+'</h1>'+
      '<form class="paper trig-form" data-editor><label class="au-field">'+w('שפת התוכן לעריכה','Content language')+'<select data-lang>'+options([['he','עברית'],['en','English']],lang)+'</select></label>'+
      '<label class="au-field">'+w('נושא','Topic')+'<select data-topic>'+
      [[w('מסלול הלימוד','Learning path'),stages],[w('שאלות משולבות','Mixed questions'),topics]].map(([name,list])=>
        '<optgroup label="'+name+'">'+options(list.map(t=>[t.id,label(t.title)]),q.topic)+'</optgroup>').join('')+'</select></label>'+
      textField(w('כותרת','Title'),q,'title')+textField(w('נוסח השאלה','Question'),q,'prompt',true)+
      '<p class="muted">'+w('אפשר לכתוב נוסחאות LaTeX בין שני סימני דולר.','Write LaTeX formulas between dollar signs.')+'</p>'+
      '<label class="au-field">'+w('סרטוט ממאגר הטריגונומטריה','Trigonometry diagram library')+'<select data-illustration><option value="">'+w('בחירת סרטוט','Choose a diagram')+'</option>'+
      [...stages,...topics].map(group=>'<optgroup label="'+esc(label(group.title))+'">'+options(group.items.map(item=>[item.id,label(item.title)]),q.figure?.illustration)+'</optgroup>').join('')+'</select></label>'+
      (q.figure?'<div class="trig-template-preview" data-figure-preview></div>':'')+
      '<div><button type="button" class="tool-btn" data-open-figure>'+ (resolveFigure(q.figure)?.items?w('החלפה בסרטוט גיאומטרי','Replace with a geometric drawing'):q.figure?w('עריכת שרטוט','Edit diagram'):w('הוספת שרטוט','Add diagram'))+'</button> '+
      (q.figure?'<button type="button" class="tool-btn" data-remove-figure>'+w('הסרת שרטוט','Remove diagram')+'</button>':'')+'</div>'+
      '<label class="au-field">'+w('מבנה השאלה','Exercise format')+'<select data-layout>'+options([['parts',w('סעיפים','Parts')],['claim-reason',w('טבלת טענה ונימוק','Claim-and-reason table')]],paired?'claim-reason':'parts')+'</select></label>'+
      q.steps.map((s,i)=>'<fieldset data-index="'+i+'"><legend>'+(paired?(i%2?w('נימוק','Reason'):w('טענה','Claim'))+' '+(1+Math.floor(i/2)):w('סעיף','Part')+' '+(i+1))+'</legend>'+
        textField(w('מה התלמיד נדרש להזין?','What should the student enter?'),s,'ask')+
        '<label class="au-field">'+w('סוג התשובה','Answer type')+'<select data-type '+(paired && i%2?'disabled':'')+'>'+options(types.map(t=>[t,w(...typeNames[t])]),s.type)+'</select></label>'+
        (s.type==='choice'?'<label class="au-field">'+w('אפשרות אחת בכל שורה, באותו סדר בשתי השפות','One option per line, in the same order in both languages')+
          '<textarea rows="3" data-options dir="auto">'+esc(s.options.map(o=>o[lang]).join('\n'))+'</textarea></label>'+
          '<label class="au-field">'+w('מספר האפשרות הנכונה','Correct option number')+'<input data-correct type="number" min="1" value="'+(s.correct+1)+'"></label>':
          '<label class="au-field">'+(s.type==='graph'?w('חמישה זוגות לפי הסדר x1;y1;x2;y2;…','Five pairs x1;y1;x2;y2;…'):
            s.type==='number'||s.type==='rounded'?w('ערך מדויק או ביטוי לחישוב','Exact value or expression'):
            w('ערכים מופרדים בנקודה־פסיק (;)','Values separated by semicolons (;)'))+
          '<input dir="ltr" data-value value="'+esc(s.value)+'"></label>')+
        ((paired?q.steps.length>2 && i%2===0:q.steps.length>1)?'<button type="button" class="tool-btn" data-remove>'+(paired?w('הסרת שורה','Remove row'):w('הסרת סעיף','Remove part'))+'</button>':'')+'</fieldset>').join('')+
      '<button type="button" class="tool-btn" data-add '+(q.steps.length+(paired?2:1)>40?'disabled':'')+'>'+(paired?w('הוספת שורת טענה ונימוק','Add claim and reason'):w('הוספת סעיף','Add part'))+'</button>'+
      (paired?'<details class="lean-peek"><summary>'+w('כללי ההוכחה העצמאית','Independent proof rules')+'</summary><p>'+
        w('הגדירו נתונים, מסקנות ונימוקים לכל היסק. אפשר לערוך את הכללים בעותק של שאלת מאגר.','Define givens, goals and the premises for each inference. A copy of a catalogue question includes its editable rules.')+
        '</p><label class="au-field">JSON<textarea dir="ltr" rows="7" data-proof-spec>'+esc(q.independent?JSON.stringify(q.independent,null,2):'')+'</textarea></label></details>':'')+
      textField(w('דרך פתרון','Worked solution'),q,'worked',true)+
      '<label class="au-field">'+w('שמירה במאגר','Bank visibility')+'<select data-status>'+options([['draft',w('טיוטה','Draft')],['published',w('פרסום לכולם','Publish for everyone')]],status)+'</select></label>'+
      '<div class="cta-row"><button type="button" class="btn btn-ghost" data-try>'+w('נסו לפתור','Try solving')+'</button><button class="btn btn-primary" type="submit">'+w('שמירה במאגר','Save to bank')+'</button></div>'+
      '<p role="status" data-message></p></form><div data-drawing-tools></div></div>';
    const form=host.querySelector('form');
    if(q.figure) showFigure(form.querySelector('[data-figure-preview]'),q);
    const msg=s=>{ form.querySelector('[data-message]').textContent=s; };
    function ready() {
      if(q.independent) {
        try { prepareSpec(q.independent,q); } catch { msg(w('בדקו את הנתונים, המטרות וכללי ההוכחה העצמאית.','Check the givens, goals and independent proof rules.'));return false; }
      }
      if(validExercise(q)) return true;
      msg(w('בדקו שיש כותרת, שאלה, דרך פתרון ושם לכל סעיף בעברית. ודאו שהערכים תקינים ושמסומנת אפשרות נכונה בכל שאלת בחירה.','Check the Hebrew title, prompt, solution and part labels, the numeric expressions and the correct option in each choice.'));
      return false;
    }
    form.oninput=e=>{
      const el=e.target, box=el.closest('[data-index]'), step=box && q.steps[Number(box.dataset.index)];
      if(el.hasAttribute('data-proof-spec')) {
        if(!el.value.trim()) delete q.independent;
        else { try { q.independent=JSON.parse(el.value); } catch { q.independent=el.value; } }
      }
      if(el.hasAttribute('data-text')) (step||q)[el.dataset.text][lang]=el.value;
      if(el.hasAttribute('data-value')) step.value=el.value;
      if(el.hasAttribute('data-correct')) step.correct=Number(el.value)-1;
      if(el.hasAttribute('data-options')){
        const lines=el.value.split('\n');
        const other=lang==='he'?'en':'he';
        const len=lang==='he'?lines.length:Math.max(step.options.length, lines.length);
        step.options=Array.from({length:len},(_,i)=>({[lang]:lines[i] || '',[other]:step.options[i]?.[other] || ''}));
      }
      if(el.hasAttribute('data-status')) status=el.value;
      if(el.hasAttribute('data-topic')) q.topic=el.value;
      keep();
    };
    form.onchange=e=>{
      const el=e.target;
      if(el.hasAttribute('data-illustration') && el.value) { q.figure={illustration:el.value};keep();draw(); }
      if(el.hasAttribute('data-lang')) { lang=el.value;draw(); }
      if(el.hasAttribute('data-layout')) {
        if(el.value==='claim-reason') {
          delete q.methodStep;
          const alreadyPaired=q.steps.length%2===0 && q.steps.every((s,i)=>i%2===0 || s.type==='choice');
          if(!alreadyPaired && q.steps.length>20) {
            el.value='parts';msg(w('בטבלה אפשר להוסיף עד 20 שורות.','A table supports up to 20 rows.'));return;
          }
          q.layout='claim-reason';
          if(!alreadyPaired) q.steps=q.steps.flatMap(s=>[s,newReason()]);
        } else delete q.layout;
        keep();draw();
      }
      if(el.hasAttribute('data-type')) {
        const i=Number(el.closest('[data-index]').dataset.index), step=q.steps[i];
        if(i===q.methodStep && el.value!=='choice')delete q.methodStep;
        q.steps[i]=el.value==='choice'?{type:'choice',ask:step.ask,options:[blankText(),blankText()],correct:0}:
          {type:el.value,ask:step.ask,value:step.value || ''};
        keep();draw();
      }
    };
    form.onclick=e=>{
      if(e.target.closest('[data-open-figure]')) {
        const panel=host.querySelector('[data-drawing-tools]');
        panel.innerHTML='<button type="button" class="tool-btn" data-cancel>'+w('חזרה ללא שמירה','Cancel drawing edits')+'</button><p role="status"></p><div data-canvas></div>';
        form.hidden=true;
        panel.querySelector('[data-cancel]').onclick=draw;
        const previous=resolveFigure(q.figure);
        const figure=previous?.points ? previous : {points:{A:[0,0],B:[4,0],C:[0,3]},segments:['AB','BC','CA'],circles:[]};
        closeDrawing=editCollectionDrawing(panel.querySelector('[data-canvas]'),{...figure,statement:q.prompt[lang]},({points,segments,circles,statement})=>{
          const result={points,segments,circles};
          if(previous?.points && JSON.stringify([points,segments,circles])===JSON.stringify([previous.points,previous.segments,previous.circles])) Object.assign(result,previous);
          if(!validFigure(result)) {panel.querySelector('[role=status]').textContent=w('נדרשות לפחות שתי נקודות וקטע אחד.','Include at least two points and one segment.');return;}
          q.figure=result;q.prompt[lang]=statement;keep();draw();
        },{requireText:false});
      }
      if(e.target.closest('[data-remove-figure]')) { delete q.figure;keep();draw(); }
      if(e.target.closest('[data-add]')) { q.steps.push(newStep());if(paired) q.steps.push(newReason());keep();draw(); }
      if(e.target.closest('[data-remove]')) {
        const i=Number(e.target.closest('[data-index]').dataset.index);
        if(i===q.methodStep)delete q.methodStep;
        else if(i<q.methodStep)q.methodStep--;
        q.steps.splice(i,paired?2:1);keep();draw();
      }
      if(e.target.closest('[data-try]') && ready()) { keep();bank.setTryDraft('L11',q,route);location.hash='#/tq/draft'; }
    };
    form.onsubmit=async e=>{
      e.preventDefault();
      if (busy || !ready()) return;
      const solution=bank.solvedFor(q,record);
      if(status==='published' && !solution) {msg(w('לפני הפרסום יש לפתור את הגרסה הזאת דרך ״נסו לפתור״.','Solve this version using Try solving before publishing.'));return;}
      busy=true;
      form.querySelector('[type=submit]').disabled=true;
      try {
        await bank.saveQuestion({id:record?.id,title:label(q.title),stage:'L11',status,data:q,source:{kind:q.kind},solution});
        sessionStorage.removeItem(key);
        if(alive()) location.hash='#/bank';
      } catch(e) {msg(w('השמירה נכשלה','Save failed')+' ('+(e.code || e.message)+')');}
      finally {busy=false;form.querySelector('[type=submit]').disabled=false;}
    };
  }
  draw();
  return ()=>closeDrawing?.();
}
