import { esc,getLang } from './i18n.js';
import { currentUser } from './auth.js';
import * as bank from './qbank.js';
import { topics } from './trig-catalog.js';
import { types,validExercise,loadPractice } from './trig-practice-model.js';
import { label,w,practiceStyles } from './trig-practice-ui.js';

const blankText=()=>({he:'',en:''});
const newStep=()=>({type:'number',ask:blankText(),value:''});
const newExercise=()=>({kind:'trig-practice',topic:topics[0].id,title:blankText(),prompt:blankText(),worked:blankText(),steps:[newStep()]});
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
  let q=record ? JSON.parse(record.data) : template ? structuredClone((await loadPractice())[template]) : newExercise();
  if (!alive()) return;
  if (!q) { host.textContent=w('השאלה לא נמצאה','Exercise not found'); return; }
  let status=record?.status || 'draft';
  if(saved?.q && saved.base===(record?.updatedAt || null)) { q=saved.q;status=saved.status; }
  let lang=getLang(), busy=false;
  const keep=()=>{ try { sessionStorage.setItem(key,JSON.stringify({q,status,base:record?.updatedAt || null})); } catch { /* Storage unavailable. */ } };
  const options=(values,selected)=>values.map(([id,name])=>'<option value="'+esc(id)+'" '+(id===selected?'selected':'')+'>'+esc(name)+'</option>').join('');
  const textField=(name,target,field,multi=false)=>'<label class="au-field">'+name+(multi?
    '<textarea rows="3" dir="auto" data-text="'+field+'">'+esc(target[field][lang])+'</textarea>':
    '<input dir="auto" data-text="'+field+'" value="'+esc(target[field][lang])+'">')+'</label>';
  practiceStyles();
  function draw() {
    host.innerHTML='<div class="trig-work"><nav class="crumbs"><a href="#/bank">'+w('שאלות מורים','Teacher questions')+'</a> / <a href="#/author">'+w('עורך השאלות','Question editor')+'</a></nav>'+
      '<h1>'+w('עריכת תרגיל בטריגונומטריה','Trigonometry exercise editor')+'</h1>'+
      '<form class="paper trig-form" data-editor><label class="au-field">'+w('שפת התוכן לעריכה','Content language')+'<select data-lang>'+options([['he','עברית'],['en','English']],lang)+'</select></label>'+
      '<label class="au-field">'+w('נושא','Topic')+'<select data-topic>'+options(topics.map(t=>[t.id,label(t.title)]),q.topic)+'</select></label>'+
      textField(w('כותרת','Title'),q,'title')+textField(w('נוסח השאלה','Question'),q,'prompt',true)+
      '<p class="muted">'+w('אפשר לכתוב נוסחאות LaTeX בין שני סימני דולר.','Write LaTeX formulas between dollar signs.')+'</p>'+
      q.steps.map((s,i)=>'<fieldset data-index="'+i+'"><legend>'+w('סעיף','Part')+' '+(i+1)+'</legend>'+
        textField(w('מה התלמיד נדרש להזין?','What should the student enter?'),s,'ask')+
        '<label class="au-field">'+w('סוג התשובה','Answer type')+'<select data-type>'+options(types.map(t=>[t,w(...typeNames[t])]),s.type)+'</select></label>'+
        (s.type==='choice'?'<label class="au-field">'+w('אפשרות אחת בכל שורה, באותו סדר בשתי השפות','One option per line, in the same order in both languages')+
          '<textarea rows="3" data-options dir="auto">'+esc(s.options.map(o=>o[lang]).join('\n'))+'</textarea></label>'+
          '<label class="au-field">'+w('מספר האפשרות הנכונה','Correct option number')+'<input data-correct type="number" min="1" value="'+(s.correct+1)+'"></label>':
          '<label class="au-field">'+(s.type==='graph'?w('חמישה זוגות לפי הסדר x1;y1;x2;y2;…','Five pairs x1;y1;x2;y2;…'):
            s.type==='number'||s.type==='rounded'?w('ערך מדויק או ביטוי לחישוב','Exact value or expression'):
            w('ערכים מופרדים בנקודה־פסיק (;)','Values separated by semicolons (;)'))+
          '<input dir="ltr" data-value value="'+esc(s.value)+'"></label>')+
        (q.steps.length>1?'<button type="button" class="tool-btn" data-remove>'+w('הסרת סעיף','Remove part')+'</button>':'')+'</fieldset>').join('')+
      '<button type="button" class="tool-btn" data-add>'+w('הוספת סעיף','Add part')+'</button>'+
      textField(w('דרך פתרון','Worked solution'),q,'worked',true)+
      '<label class="au-field">'+w('שמירה במאגר','Bank visibility')+'<select data-status>'+options([['draft',w('טיוטה','Draft')],['published',w('פרסום לכולם','Publish for everyone')]],status)+'</select></label>'+
      '<div class="cta-row"><button type="button" class="btn btn-ghost" data-try>'+w('נסו לפתור','Try solving')+'</button><button class="btn btn-primary" type="submit">'+w('שמירה במאגר','Save to bank')+'</button></div>'+
      '<p role="status" data-message></p></form></div>';
    const form=host.querySelector('form');
    const msg=s=>{ form.querySelector('[data-message]').textContent=s; };
    function ready() {
      if(validExercise(q)) return true;
      msg(w('בדקו שיש כותרת, שאלה, דרך פתרון ושם לכל סעיף בעברית. ודאו שהערכים תקינים ושמסומנת אפשרות נכונה בכל שאלת בחירה.','Check the Hebrew title, prompt, solution and part labels, the numeric expressions and the correct option in each choice.'));
      return false;
    }
    form.oninput=e=>{
      const el=e.target, box=el.closest('[data-index]'), step=box && q.steps[Number(box.dataset.index)];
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
      if(el.hasAttribute('data-lang')) { lang=el.value;draw(); }
      if(el.hasAttribute('data-type')) {
        const i=Number(el.closest('[data-index]').dataset.index), step=q.steps[i];
        q.steps[i]=el.value==='choice'?{type:'choice',ask:step.ask,options:[blankText(),blankText()],correct:0}:
          {type:el.value,ask:step.ask,value:step.value || ''};
        keep();draw();
      }
    };
    form.onclick=e=>{
      if(e.target.closest('[data-add]')) { q.steps.push(newStep());keep();draw(); }
      if(e.target.closest('[data-remove]')) { q.steps.splice(Number(e.target.closest('[data-index]').dataset.index),1);keep();draw(); }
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
}
