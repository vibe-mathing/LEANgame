import {L,getLang} from './i18n.js';
import {practiceReasons} from '../../curriculum/reasons.js';
import {progressKey,journeyCompleted} from './curriculum-credit.js?v=workbook-sequence-1';
import {draftKey,selfCheckDraftKey} from './curriculum-journey.js?v=workbook-sequence-1';
import {writtenReview} from './curriculum-written.js?v=curriculum-review-2';

const word=(he,en)=>L({he,en});
const label=s=>typeof s==='string' ? s : L(s);
let catalogue;

export function showPreviousWork(article,meta,n,progress) {
  const old={id:meta.id}, key=progressKey(old,n), record=progress(key);
  const answerKey=selfCheckDraftKey(old,n), review=writtenReview(answerKey);
  let scratch='',answers=[];
  try {
    scratch=localStorage.getItem(draftKey(old,n)) || '';
    const saved=JSON.parse(localStorage.getItem(answerKey));
    if(Array.isArray(saved))answers=saved;
  } catch { /* A signed-in student can still have a proof in their account. */ }
  const rows=Array.isArray(record?.entries) ? record.entries : [];
  if(!scratch && !review.text && !answers.some(Boolean) &&
     !rows.some(row=>row?.reason || row?.values?.some?.(Boolean)))return;
  const details=document.createElement('details');
  details.className='lean-peek wb-previous';
  const title=document.createElement('summary');
  title.textContent=word('העבודה ששמרתי בשאלה הקודמת במקום הזה','My saved work on the former question');
  details.append(title);
  article.append(details);
  const body=document.createElement('div');
  details.append(body);
  details.ontoggle=async()=>{
    if(!details.open || body.dataset.loaded)return;
    body.textContent=word('טוען…','Loading…');
    try {
      catalogue ??= fetch(new URL('../../curriculum/previous-work.json?v=workbook-sequence-1',import.meta.url))
        .then(r=>{if(!r.ok)throw Error('archive');return r.json();})
        .catch(e=>{catalogue=null;throw e;});
      const oldQuestion=(await catalogue)[meta.id][n];
      body.replaceChildren();
      function add(text) {
        const p=document.createElement('p');
        p.textContent=text;
        body.append(p);
      }
      add(L(oldQuestion.prompt).replaceAll('`',''));
      if(journeyCompleted(key,record))add(word('ההוכחה המקורית אומתה ב־Lean.','The former proof was verified by Lean.'));
      if(review.complete)add(word('הנימוק המקורי הושלם בהשוואה עצמית.','You self-reviewed the former explanation.'));
      answers.forEach((value,i)=>{
        if(!value)return;
        const captions=oldQuestion.fields[i];
        const name=captions?.[getLang()==='he'?0:1] || word('תשובה','Answer');
        add(name+' · '+(value==='yes'?word('כן','Yes'):value==='no'?word('לא','No'):value));
      });
      if(review.text)add(review.text);
      if(scratch)add(scratch);
      rows.forEach((entry,i)=>{
        const row=oldQuestion.rows[i];
        if(!row || (!entry?.reason && !entry?.values?.some?.(Boolean)))return;
        const values=(entry.values || []).map(v=>v!=='' && row.options?.[v] ? label(row.options[v]) : v);
        const reason=practiceReasons[entry.reason];
        add([String(i+1)+'. '+label(row.label),values.join(', '),reason && L(reason)].filter(Boolean).join(' · '));
      });
      body.dataset.loaded='true';
    } catch {
      body.textContent=word('לא ניתן לטעון את השאלה. סגרו ופתחו כדי לנסות שוב.','The question could not be loaded. Close and reopen to retry.');
    }
  };
}
