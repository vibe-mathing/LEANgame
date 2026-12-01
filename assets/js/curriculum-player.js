import {esc,L,t} from './i18n.js';
import {practiceReasons} from '../../curriculum/reasons.js';
import {blank,progressKey,restored,rowStamp,proofStamp,verifyRows} from './curriculum-lean.js?v=curriculum-rows-1';

const word=(he,en)=>L({he,en});
const label=value=>typeof value==='string'?value:L(value);
const unique=xs=>[...new Set(xs)];
function reasonOptions(group,row,i){
  const relevant=unique(group.questions.flatMap(q=>q.proof.map(r=>r.reason)));
  const start=i%relevant.length;
  const options=unique([row.reason,...(row.also||[]),...relevant.slice(start),...relevant.slice(0,start),
    'practice-sub','practice-ratio','practice-equation','practice-area','practice-mean']).slice(0,6);
  return options.sort((a,b)=>L(practiceReasons[a]).localeCompare(L(practiceReasons[b])));
}
function claimFields(row,index,values){
  const title=label(row.label);
  const dir=typeof row.label==='string'?'ltr':'auto';
  const head=`<span class="wb-row-label"><span class="wb-row-number">${index+1}.</span> <bdi dir="${dir}">${esc(title)}</bdi></span>`;
  if(row.kind==='choice'){
    return head+`<select data-value="0" aria-label="${esc(title)}"><option value="">${word('בחירת טענה','Choose a claim')}</option>
      ${row.options.map((s,k)=>`<option value="${k}" ${values[0]===String(k)?'selected':''}>${esc(label(s))}</option>`).join('')}</select>`;
  }
  const fields=values.map((v,k)=>{
    const fieldName=row.kind==='sample'?[word('נתון ראשון','First value'),word('נתון שני','Second value'),word('נתון שלישי','Third value'),word('ערך להוספה','Value to add')][k]:
      row.kind==='medians'?[word('לפני','Before'),word('אחרי','After')][k]:'';
    const name=fieldName|| (values.length===1?title:title+' · '+(k+1));
    if(fieldName)return `<label><small>${esc(fieldName)}</small><input aria-label="${esc(name)}" data-value="${k}" dir="ltr" autocomplete="off" maxlength="170" value="${esc(v)}"></label>`;
    return `<input aria-label="${esc(name)}" data-value="${k}" dir="ltr" autocomplete="off" maxlength="170" value="${esc(v)}">`;
  }).join('');
  return head+`<span class="wb-inputs" dir="ltr">${fields}</span>`;
}

export function mountCurriculumPlayer(host,meta,group,n,{active,progress,save}){
  const rows=group.questions[n-1].proof,key=progressKey(meta.id,n),saved=progress(key);
  const entries=rows.map((row,i)=>{
    const entry=saved?.entries?.[i],empty=blank(row);
    if(Array.isArray(entry?.values)&&entry.values.length===empty.values.length&&entry.values.every(v=>typeof v==='string')&&typeof entry.reason==='string')return entry;
    return empty;
  });
  host.innerHTML=`<form class="wb-proof"><table><thead><tr><th scope="col">${word('טענה','Claim')}</th><th scope="col">${word('נימוק','Reason')}</th></tr></thead><tbody>
    ${rows.map((row,i)=>`<tr><td>${claimFields(row,i,entries[i].values)}</td><td><select data-reason aria-label="${esc(word('נימוק עבור ','Reason for ')+label(row.label))}">
      <option value="">${word('בחירת נימוק','Choose a reason')}</option>${reasonOptions(group,row,n+i).map(id=>`<option value="${id}" ${entries[i].reason===id?'selected':''}>${esc(L(practiceReasons[id]))}</option>`).join('')}</select>
      ${row.from?.length?`<small class="wb-cites">${row.from.length===1?word('לפי שורה','Using row'):word('לפי שורות','Using rows')} ${row.from.join(', ')}</small>`:''}
      <span class="wb-row-result"></span></td></tr>`).join('')}</tbody></table>
    ${rows.some(r=>r.kind!=='choice')?`<p class="wb-entry-help">${word('אפשר להזין שברים וביטויים כמו ‎3/4, ‎√2 ו־x^2. כשיש כמה שדות באותה שורה, ממלאים אותם לפי הסדר משמאל לימין.','Enter fractions and expressions such as 3/4, √2 and x^2. Fill multiple fields in a row from left to right.')}</p>`:''}
    <button type="submit" class="btn btn-primary">${word('בדיקה ב־Lean','Check with Lean')}</button>
    <div role="status" class="wb-verdict" aria-live="polite"></div></form>`;
  const form=host.querySelector('form'), trs=[...form.querySelectorAll('tbody tr')];
  const button=form.querySelector('button'),status=form.querySelector('[role=status]');
  let revision=0;
  function read(){return trs.map(tr=>({values:[...tr.querySelectorAll('[data-value]')].map(el=>el.value),reason:tr.querySelector('[data-reason]').value}));}
  function note(state,message){
    status.dataset.state=state;
    if(state==='verified' && meta.subject==='geometry'){
      status.innerHTML=`<div class="solved"><div class="stamp on still"><span>${t('pp.solved.stamp')}</span></div>
        <div class="solved-copy"><h3>${t('pp.solved.t')}</h3><p>${esc(message)}</p></div></div>`;
    }else status.textContent=message;
  }
  function mark(marks,current){
    trs.forEach((tr,i)=>{
      const entry=current[i],incomplete=!entry.reason||entry.values.some(s=>!s.trim());
      const state=!marks?'draft':marks[i]?'verified':incomplete?'empty':'rejected';
      tr.dataset.state=state;
      const missing=rows[i].from?.filter(n=>!marks?.[n-1]);
      const wrongReason=entry.reason!==rows[i].reason&&!rows[i].also?.includes(entry.reason);
      tr.querySelector('.wb-row-result').textContent=state==='verified'?word('✓ אומת','✓ Verified'):
        state==='rejected'?(missing?.length?(missing.length===1?word('תחילה אמתו את שורה ','First verify row '):word('תחילה אמתו את השורות ','First verify rows '))+missing.join(', '):
          wrongReason?word('בדקו את הנימוק.','Check the reason.'):word('בדקו את הטענה.','Check the claim.')):
        state==='empty'?word('השלימו טענה ונימוק.','Enter a claim and reason.'):'';
    });
    if(marks){
      const count=marks.filter(Boolean).length;
      note(count===rows.length?'verified':'partial',count===rows.length?
        word('✓ כל השורות אומתו ב־Lean. השאלה הושלמה.','✓ Lean verified every row. Question complete.'):
        word(`אומתו ${count} מתוך ${rows.length} שורות.`,`Lean verified ${count} of ${rows.length} rows.`));
    }
  }
  const draft=current=>({entries:current,marks:null,kernelProof:null,solved:false});
  if(restored(key,rows,saved))mark(saved.marks,entries);
  form.oninput=()=>{
    revision++;button.disabled=false;
    const current=read();mark(null,current);note('draft','');save(key,draft(current));
  };
  form.onsubmit=async event=>{
    event.preventDefault();if(button.disabled)return;
    const current=read(),stamp=rowStamp(current),request=++revision;
    if(!current.some(e=>e.reason&&e.values.every(v=>v.trim()))){
      note('incomplete',word('כדי לבדוק, השלימו טענה ונימוק באחת השורות.','Complete a claim and its reason in at least one row.'));return;
    }
    save(key,draft(current));mark(null,current);button.disabled=true;
    note('checking',word('Lean בודק במכשיר. בבדיקה הראשונה מנוע הבדיקה יורד לדפדפן.','Lean is checking on your device. The first check downloads the engine.'));
    let marks;
    try{marks=await verifyRows(rows,current);}catch{marks=null;}
    if(request!==revision||!active()||!form.isConnected)return;
    button.disabled=false;
    const latest=progress(key);
    if(rowStamp(read())!==stamp || (latest?.entries && rowStamp(latest.entries)!==stamp)){
      note('draft',word('הטיוטה השתנתה במהלך הבדיקה. בדקו שוב.','The draft changed during the check. Check again.'));return;
    }
    if(!marks){
      note('unavailable',word('האימות לא הסתיים. הטיוטה נשמרה ואפשר לנסות שוב.','Verification could not finish. Your draft is saved. You can retry.'));return;
    }
    save(key,{entries:current,marks,kernelProof:proofStamp(key,current,marks),solved:marks.every(Boolean)});
    mark(marks,current);
  };
}
