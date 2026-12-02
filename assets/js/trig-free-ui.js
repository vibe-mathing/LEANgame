import { esc } from './i18n.js';
import { icon } from './icons.js';
import { copyAnswerAfter, proofLine } from './copy-answer.js';
import { proofAnswers } from './trig-practice-model.js?v=subject-exams-1';
import { factName, factText, proofJob } from './trig-free-model.js?v=trig-alternatives-2';
import { independentStamp } from './trig-credit.js?v=subject-exams-1';
import { verify } from './trig-lean.js?v=trig-alternatives-2';
import { workedProof } from './trig-worked.js';
import { workedTable } from './trig-topic.js?v=worked-table-1';

export function mountIndependent(root,q,spec,{key,saved={},persist,onSolved,next,format,formatClaim,workedNote,translate}) {
  const w=translate, lang=()=>document.documentElement.lang==='en'?'en':'he';
  const $=selector=>root.querySelector(selector);
  const form=$('#composer'), body=$('#rows'), score=$('[data-score]'), solved=$('#solved');
  const cols=$('.trig-proof thead tr');
  cols.lastElementChild.innerHTML=`<span class="sr">${w('פעולות','Actions')}</span>`;
  const help=$('[data-worked-slot]');
  const givenBox=document.createElement('details');
  givenBox.className='lean-peek trig-given-bank';
  givenBox.innerHTML=`<summary>${w('נתונים להוספה לטבלה','Add givens to the table')}</summary><div class="trig-given-buttons">
    ${spec.givens.map(id=>`<button type="button" class="tool-btn" data-given="${id}">${esc(factText(spec.facts[id-1],lang()))}</button>`).join('')}
    <button type="button" class="tool-btn" data-all-givens>${w('הוספת כל הנתונים','Add all givens')}</button></div>`;
  help.before(givenBox);
  const reasons=[{key:'given',he:'נתון',en:'Given'},{key:'algebra',he:'חשבון והצבה',en:'Calculation and substitution'},
    {key:'define',he:'הגדרת גודל עזר',en:'Define an auxiliary quantity'},
    ...[...spec.reasons.values()].filter(r=>r.id!==2).sort((a,b)=>a[lang()].localeCompare(b[lang()],lang()))];
  const reasonName=key=>reasons.find(r=>r.key===key)?.[lang()]||key;
  const model = workedProof(spec,lang());
  help.innerHTML = model.length ? workedTable(model,formatClaim,reasonName,workedNote)
    : `<details class="lean-peek"><summary>${w('פתרון לדוגמה','Worked solution')}</summary><p>${workedNote}</p></details>`;
  const options=reasons.map(r=>`<option value="${esc(r.key)}">${esc(r[lang()])}</option>`).join('');
  const quantities=spec.facts.filter(f=>f.step && f.step.type!=='choice').map(f=>factName(f,lang())).filter(n=>!n.includes('='));
  form.innerHTML=`<div class="cmp-head"><span class="cmp-row" data-row-label></span></div>
    <label class="cmp-label" for="claimInput">${w('טענה','Claim')}</label>
    <input id="claimInput" class="claim-input" dir="auto" autocomplete="off" spellcheck="false" placeholder="${w('כתבו טענה מתמטית','Write a mathematical claim')}">
    <label class="cmp-label" for="independent-reason">${w('נימוק','Reason')}</label>
    <select id="independent-reason"><option value="">${w('בחרו נימוק','Choose a reason')}</option>${options}</select>
    <fieldset class="trig-citations"><legend>${w('שורות שעליהן מסתמכים','Supporting rows')}</legend><div data-refs></div></fieldset>
    <details class="trig-notation"><summary>${w('סימונים וכתיבת טענה','Notation and claim entry')}</summary>
      <p>${w('כתבו שוויון או טענה במילים. אפשר להשתמש בשברים, בשורשים ובסימון מעלות. הפרידו ערכים בקבוצה או ברשימה בנקודה־פסיק.','Enter an equation or a statement. Fractions, roots and degree notation are supported. Separate entries in a set or list with semicolons.')}</p>
      <bdi dir="ltr">sin(30°), sqrt(3), pi/6</bdi>
      <p>${w('להגדרת גודל עזר חדש השתמשו בשם כמו u_1 ובחרו ״הגדרת גודל עזר״. צטטו את השורות שקובעות את ערכו.','To define an auxiliary quantity, use a name such as u_1, choose “Define an auxiliary quantity” and cite the rows that determine its value.')}</p>
      <div class="trig-symbols">${[...new Set(quantities)].map(n=>`<button type="button" class="tool-btn" data-symbol="${esc(n)}">${esc(n)}</button>`).join('')}</div></details>
    <div class="cmp-actions"><button type="button" class="btn btn-ghost" data-cancel hidden>${w('ביטול עריכה','Cancel edit')}</button>
    <button type="submit" class="btn btn-primary">${w('בדיקת הטענה','Check claim')}</button></div>`;
  if(Array.isArray(saved.answers) && saved.answers.some(a=>Array.isArray(a)?a.some(Boolean):a!=='')) {
    const legacy=document.createElement('details');
    legacy.className='lean-peek';
    const answers=proofAnswers(q,saved);
    legacy.innerHTML=`<summary>${w('הטיוטה מהטבלה המודרכת','Previous guided draft')}</summary><ul>${
      q.steps.flatMap((s,i)=>{
        const a=answers[i], text=s.type==='choice' ? (a!=='' && s.options[Number(a)]?.[lang()]) : a.filter(Boolean).join(', ');
        return text?[`<li>${format(s.ask[lang()]||s.ask.he)} · ${format(text)}</li>`]:[];
      }).join('')}</ul>`;
    help.after(legacy);
  }
  const input=$('#claimInput'), select=$('#independent-reason'), refsBox=$('[data-refs]');
  const blank=()=>({text:'',reason:'',refs:[]});
  const safeRow=r=>({text:typeof r?.text==='string'?r.text:'',reason:typeof r?.reason==='string'?r.reason:'',
    refs:Array.isArray(r?.refs)?[...r.refs].filter(Number.isSafeInteger):[]});
  let rows=Array.isArray(saved.independentRows)?saved.independentRows.map(safeRow):[];
  let draft=safeRow(saved.independentDraft), editing=saved.independentEdit;
  if(!Number.isInteger(editing)||editing<0||editing>=rows.length)editing=null;
  copyAnswerAfter($('.nb-head'),()=>{
    const current=rows.slice();
    if(editing!==null || draft.text || draft.reason || draft.refs.length)current[editing??rows.length]=draft;
    return current.map((r,i)=>proofLine(i+1,r.text,reasonName(r.reason),r.refs.map(n=>n||'?')));
  });
  let marks=Array.isArray(saved.independentMarks)&&saved.independentMarks.length===rows.length+1 &&
    saved.independentCheck===independentStamp(key,rows,saved.independentMarks)?saved.independentMarks.slice():[];
  let busy=false, serial=0;
  function changedEdit() {return editing!==null && JSON.stringify(draft)!==JSON.stringify(rows[editing]);}
  function complete(){return rows.length>0 && marks.length===rows.length+1 && marks.every(Boolean) && !changedEdit();}
  function save(){
    const done=complete();
    persist?.({independentRows:rows,independentDraft:draft,independentEdit:editing,independentMarks:marks,
      independentCheck:independentStamp(key,rows,marks),solved:done,independentProof:done?independentStamp(key,rows,marks):null});
  }
  function message(state,text='') {score.dataset.leanState=state;score.textContent=text;}
  function drawRows() {
    body.innerHTML=rows.map((r,i)=>{
      const confirmed=marks[i] && !(changedEdit() && i>=editing);
      return `<tr data-proof-row="${i+1}" data-mark="${confirmed?'yes':marks[i]===false?'no':''}">
        <th scope="row">${i+1}</th><td dir="auto">${formatClaim(r.text)}</td>
        <td>${esc(reasonName(r.reason))} ${r.refs.length?`<bdi>(${r.refs.map(n=>n||'?').join(', ')})</bdi>`:''}
          ${confirmed?`<span class="trig-checked" aria-label="Lean">✓</span>`:''}</td>
        <td><button type="button" class="tool-btn" data-edit="${i}" aria-label="${w('עריכת שורה','Edit row')} ${i+1}">${icon('edit')}</button>
          <button type="button" class="tool-btn" data-delete="${i}" aria-label="${w('מחיקת שורה','Delete row')} ${i+1}">${icon('trash')}</button></td></tr>`;
    }).join('');
    solved.hidden=!complete();
    solved.innerHTML=solved.hidden?'':`${icon('check')} ${w('כל מטרות השאלה הוכחו ב־Lean','All goals verified by Lean')} ${next?`<a class="btn btn-ghost" href="${esc(next)}">${w('לשאלה הבאה','Next question')}</a>`:''}`;
    // An unsubmitted edit suspends credit but never destroys a previous proof.
    const check=root.querySelector('[data-recheck]');
    check.hidden=!rows.length;
  }
  function drawEditor(focus=false) {
    input.value=draft.text;select.value=draft.reason;
    const limit=editing??rows.length;
    $('[data-row-label]').textContent=w('שורה ','Row ')+(limit+1);
    $('[data-cancel]').hidden=editing===null;
    refsBox.innerHTML=rows.slice(0,limit).map((r,i)=>`<label class="refchip" title="${esc(r.text)}"><input type="checkbox" value="${i+1}" ${draft.refs.includes(i+1)?'checked':''}><b>${i+1}</b><span>${formatClaim(r.text)}</span></label>`).join('')||
      `<small>${w('אפשר לצטט שורות אחרי הוספתן לטבלה.','Rows become available to cite once added to the table.')}</small>`;
    if(draft.refs.includes(0))refsBox.insertAdjacentHTML('beforeend',`<button class="tool-btn" type="button" data-clear-missing>${w('הסרת הפניות לשורות שנמחקו','Remove citations to deleted rows')}</button>`);
    if(focus)input.focus({preventScroll:true});
  }
  function idle(){serial++;busy=false;form.querySelector('[type=submit]').disabled=false;}
  function newDraft(){editing=null;draft=blank();}
  const tools=document.createElement('div');
  tools.className='nb-tools';
  tools.innerHTML=`<button type="button" class="tool-btn" data-recheck>${w('בדיקת הטבלה','Recheck table')}</button>`;
  $('.nb-head').append(tools);
  async function submit(candidate,mode) {
    if(busy)return;
    const turn=++serial;
    busy=true;form.querySelector('[type=submit]').disabled=true;
    message('checking',w('Lean בודק את הטענות ואת ההפניות…','Lean is checking the claims and citations…'));
    try {
      const job=proofJob(spec,candidate);
      const result=await verify(job,[...candidate.map(()=>true),job.mayFinish]);
      if(turn!==serial || !form.isConnected)return;
      const index=editing??candidate.length-1;
      if(mode==='entry' && !result[index]) {
        message('rejected',w('הטענה לא הוכחה בעזרת הנימוק והשורות שנבחרו. בדקו את הטענה ואת ההפניות.','The selected reason and cited rows do not establish this claim. Check the statement and its citations.'));
        return;
      }
      rows=candidate;marks=result;
      if(mode!=='recheck')newDraft();
      save();drawRows();drawEditor(mode==='entry');
      const invalid=rows.flatMap((_,i)=>marks[i]?[]:[i+1]);
      if(invalid.length)message('rejected',w('יש לתקן את השורות ','Revise rows ')+invalid.join(', '));
      else if(complete()){message('verified');onSolved?.(structuredClone(rows));}
      else message('accepted',w('Lean אישר את השורות. אפשר להמשיך בהוכחה.','Lean verified the rows. Continue your proof.'));
    } catch(error) {
      if(turn===serial && form.isConnected)message('unavailable',w('הבדיקה לא הושלמה. הטיוטה נשמרה ואפשר לנסות שוב.','The check did not finish. Your draft is saved. Try again.'));
    } finally {
      if(turn===serial){busy=false;form.querySelector('[type=submit]').disabled=false;}
    }
  }
  form.oninput=e=>{
    idle();
    if(e.target===input)draft.text=input.value;
    if(e.target===select)draft.reason=select.value;
    if(refsBox.contains(e.target))draft.refs=[...refsBox.querySelectorAll(':checked')].map(el=>Number(el.value));
    save();drawRows();message('draft');
  };
  form.onsubmit=e=>{
    e.preventDefault();if(!draft.text.trim()||!draft.reason){message('missing',w('כתבו טענה ובחרו נימוק.','Enter a claim and choose a reason.'));return;}
    if(draft.refs.includes(0)){message('missing',w('אחת השורות נמחקה. בחרו מחדש את ההפניות.','A cited row was deleted. Select the supporting rows again.'));return;}
    const candidate=structuredClone(rows);candidate[editing??rows.length]={...structuredClone(draft),text:draft.text.trim()};
    void submit(candidate,'entry');
  };
  body.onclick=e=>{
    const btn=e.target.closest('[data-edit],[data-delete]');if(!btn)return;
    idle();
    if(btn.hasAttribute('data-edit')) {
      editing=Number(btn.dataset.edit);draft=structuredClone(rows[editing]);save();drawEditor(true);drawRows();message('draft');return;
    }
    const index=Number(btn.dataset.delete),removed=index+1;
    const adjust=r=>({...r,refs:r.refs.map(n=>n===removed?0:n>removed?n-1:n)});
    rows=rows.filter((_,i)=>i!==index).map(adjust);
    if(editing===index)newDraft();else{if(editing!==null && editing>index)editing--;draft=adjust(draft);}
    marks=[];save();drawRows();drawEditor();
    if(rows.length)void submit(structuredClone(rows),'recheck');else message('draft');
  };
  $('[data-cancel]').onclick=()=>{idle();newDraft();save();drawEditor(true);drawRows();message('draft');};
  tools.onclick=()=>{if(!busy)void submit(structuredClone(rows),'recheck');};
  givenBox.onclick=e=>{
    const btn=e.target.closest('button');if(!btn || busy)return;
    if(btn.hasAttribute('data-all-givens')){
      const givens=spec.givens.map(id=>({text:factText(spec.facts[id-1],lang()),reason:'given',refs:[]}))
        .filter(r=>!rows.some(old=>old.reason==='given' && old.text===r.text));
      if(givens.length && !draft.text && editing===null)void submit([...structuredClone(rows),...givens],'givens');
      else if(givens.length)message('missing',w('סיימו את השורה שבעריכה לפני הוספת כל הנתונים.','Finish the current row before adding all givens.'));
      return;
    }
    draft={text:factText(spec.facts[Number(btn.dataset.given)-1],lang()),reason:'given',refs:[]};save();drawEditor(true);drawRows();
  };
  form.onclick=e=>{
    if(e.target.closest('[data-clear-missing]')){
      idle();draft.refs=draft.refs.filter(n=>n>0);save();drawEditor();drawRows();message('draft');return;
    }
    const b=e.target.closest('[data-symbol]');if(!b)return;
    input.setRangeText(b.dataset.symbol,input.selectionStart,input.selectionEnd,'end');
    input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();
  };
  drawRows();drawEditor();message(complete()?'verified':'draft');
}
