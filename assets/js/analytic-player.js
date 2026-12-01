import { esc, getLang, L } from './i18n.js';
import { copyAnswerAfter, fieldAnswer, proofLine } from './copy-answer.js';
import { reasons, goals, goalLabels, givenRows, replay, solved, checkRow } from './analytic-model.js?v=analytic-path-1';
import { verifyBisector, bisectorStamp } from './analytic-bisector-lean.js';
import { plot, plottedPoints } from './analytic-graph.js?v=diagram-symbols';
import { mountCoordinateVariables } from './analytic-variables.js';
import { sourceGoal, unitName } from './analytic-sources.js';

export const word=(he,en)=>getLang()==='en'?en:he;
export const reasonName=k=>k==='given'?word('נתון','Given'):word(...reasons[k]);
export const reasonOptions=()=>Object.keys(reasons).map(k=>`<option value="${k}">${esc(reasonName(k))}</option>`).join('');
export const refsFrom=s=>s.trim()?s.trim().split(/[,;\s]+/).map(Number):[];
export const refText=refs=>refs.join(', ');
const math=s=>`<bdi dir="ltr">${esc(s)}</bdi>`;
const messages={
  claim:['בדקו את הטענה ואת החישוב.','Check the claim and its calculation.'],
  reason:['בחרו נימוק שמבסס את הטענה הזאת.','Choose a reason that establishes this claim.'],
  refs:['ציינו את מספרי השורות הקודמות שמבססות את הנימוק.','Cite the earlier rows that establish this step.'],
};
function table(rows,caption) {
  return `<table class="ag-table"><caption>${caption}</caption><thead><tr><th>#</th><th>${word('טענה','Claim')}</th><th>${word('נימוק','Reason')}</th><th>${word('לפי שורות','From rows')}</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${math(r.claim)}</td><td>${esc(reasonName(r.reason))}</td><td dir="ltr">${refText(r.refs)}</td></tr>`).join('')}</tbody></table>`;
}
export function mountPlayer(host,q,{saved={},persist=()=>{},current,back='#/hs/analytic',preview=false,source,scope='analytic-bisector-1'}={}) {
  let proof=replay(q,Array.isArray(saved.rows)?saved.rows:[]);
  const points=JSON.stringify(q.points);
  let verified=proof.length>3 && saved.kernelProof===bisectorStamp(scope,points,proof.slice(3));
  let revision=0;
  const context = source ? unitName(source.unit) + ' · ' + word('שאלה ','Question ') + source.record.n
    : preview ? word('תצוגה מקדימה בעורך','Editor preview') : word('ישרים · 4 יח״ל · שאלה 1','Lines · 4 units · Question 1');
  host.innerHTML=`<section class="wrap ag-page"><nav class="crumbs"><a href="${source ? '#/hs/analytic' : esc(back)}">${word('גיאומטריה אנליטית','Analytic geometry')}</a>
    ${source ? ' · <a href="'+esc(back)+'">'+unitName(source.unit)+'</a>' : ''}</nav>
    <p class="kicker">${context}</p>
    <h1>${esc(L(q.title))}</h1>${source ? sourceGoal(source.record) : ''}<p>${word('נתונות הנקודות','The given points are')} ${givenRows(q).map(r=>math(r.claim)).join(', ')}. ${word('סמנו את אמצע הקטע AB באות M.','Denote the midpoint of AB by M.')}</p>
    <ol class="ag-goals">${goalLabels.map(p=>`<li>${word(...p)}</li>`).join('')}</ol>
    <div class="ag-layout"><section class="ag-panel"><div id="agDrawing"></div></section><section class="ag-panel">
    <div id="agProof"></div>
    <form id="agForm" class="ag-form"><label>${word('טענה','Claim')}<input id="agClaim" dir="ltr" maxlength="120" autocomplete="off" required></label>
    <label>${word('נימוק','Reason')}<select id="agReason" required><option value="">${word('בחרו נימוק','Choose a reason')}</option>${reasonOptions()}</select></label>
    <label>${word('לפי שורות','Supporting rows')}<input id="agRefs" dir="ltr" placeholder="1, 2" autocomplete="off"></label>
    <button class="btn btn-primary">${word('בדיקת שורה','Check row')}</button></form>
    <p id="agFeedback" role="status"></p><div class="ag-actions"><button type="button" id="agRecheck" class="btn btn-primary" hidden>${word('אימות השורות השמורות ב־Lean','Verify saved rows in Lean')}</button><button type="button" id="agUndo" class="tool-btn">${word('הסרת השורה האחרונה','Undo last row')}</button></div>
    <details><summary>${word('איך כותבים טענה?','How do I enter a claim?')}</summary><p>${word('לנקודה כותבים זוג שיעורים, למשל','Enter a point as a pair, for example')} ${math('M(x, y)')}.
      ${word('לשיפוע משתמשים בסימונים','For slopes use')} ${math('m_AB')} , ${math('m_ℓ')} ${word('(אפשר להקליד l). עבור שיפוע שאינו מוגדר כותבים undefined. לשייכות כותבים','(you can type l). For an undefined slope enter undefined. For incidence enter')} ${math('P ∈ ℓ')} ${word('או','or')} ${math('P on l')}.
      ${word('אפשר להזין משוואה בכל צורה ליניארית ולכתוב ריבוע של אורך, למשל','Enter any equivalent linear equation or a squared length, for example')} ${math('PA^2 = …')}.</p></details>
    <details id="agWorked"><summary>${word('הצגת פתרון מלא','View worked solution')}</summary>${table([...givenRows(q),...q.solution],word('פתרון לדוגמה','Worked proof'))}
    ${source ? '<p class="ag-source-worked">'+esc(L(source.record.worked))+'</p>' : ''}
    <a href="analytic/Bisector.lean">${word('משפט האנך האמצעי ב־Lean','Perpendicular bisector theorem in Lean')}</a></details></section></div>${source?.nav || ''}</section>`;
  const $=id=>host.querySelector('#'+id);
  let updateLabels;
  const form=$('agForm'),submit=form.querySelector('button');
  copyAnswerAfter($('agProof'), () => {
    const lines = proof.slice(3).map((r,i) => proofLine(i+4,r.claim,reasonName(r.reason),r.refs));
    if (!form.hidden) lines.push(proofLine(proof.length+1,fieldAnswer($('agClaim')),fieldAnswer($('agReason')),$('agRefs').value));
    return lines;
  });
  const read=()=>({claim:$('agClaim').value.trim(),reason:$('agReason').value,refs:refsFrom($('agRefs').value)});
  if(saved.draft){$('agClaim').value=saved.draft.claim||'';$('agReason').value=saved.draft.reason||'';$('agRefs').value=saved.draft.refsText||'';}
  function record() {
    const rows=proof.slice(3).map(({claim,reason,refs})=>({claim,reason,refs}));
    persist({rows,solved:verified && solved(proof),kernelProof:verified?bisectorStamp(scope,points,rows):null,
      draft:{claim:$('agClaim').value,reason:$('agReason').value,refsText:$('agRefs').value}});
  }
  function feedback(state,message) {
    $('agFeedback').dataset.state=state;
    $('agFeedback').textContent=message;
  }
  function refresh() {
    const complete=verified && solved(proof), checked=verified?proof:givenRows(q);
    $('agDrawing').innerHTML=plot(q,checked,getLang()==='en');
    const points=plottedPoints(q,checked);
    if (updateLabels) updateLabels(points);
    else updateLabels=mountCoordinateVariables($('agDrawing'),points,{scope,signature:JSON.stringify(q.points),draft:preview});
    $('agProof').innerHTML=table(proof,word('טבלת טענה ונימוק','Claim and reason table'));
    $('agUndo').disabled=proof.length<=3;
    form.hidden=solved(proof);
    $('agRecheck').hidden=verified || proof.length===3;
    submit.disabled=false;$('agRecheck').disabled=false;
    if(complete)feedback('verified',word('Lean אימת את כל שלוש המטרות. השאלה הושלמה!','Lean verified all three goals. Question complete!'));
    else if(!verified && proof.length>3)feedback('draft',word('השורות שמורות וממתינות לאימות ב־Lean.','Your saved rows are ready for Lean verification.'));
    else feedback(verified?'verified':'draft','');
    host.querySelectorAll('.ag-goals li').forEach((el,i)=>el.classList.toggle('ag-done',checked.some(r=>r.fact===goals[i])));
  }
  async function verify(row) {
    if(submit.disabled)return;
    let proposed=proof;
    if(row){
      const check=checkRow(q,row,proof);
      if(check.error){feedback('rejected',word(...messages[check.error]));return;}
      proposed=[...proof,{...row,fact:check.fact}];
    }
    const request=++revision,before=JSON.stringify(current?.());
    submit.disabled=true;$('agRecheck').disabled=true;
    feedback('checking',word('Lean בודק את הטענות, הנימוקים והשורות שציינתם במכשיר שלכם.','Lean is checking your claims, reasons and cited rows on this device.'));
    let result;
    try{result=await verifyBisector(q,proposed.slice(3),solved(proposed));}catch{result={state:'unavailable'};}
    if(request!==revision || !form.isConnected)return;
    submit.disabled=false;$('agRecheck').disabled=false;
    if(before!==JSON.stringify(current?.())){
      feedback('draft',word('השורות השמורות השתנו. טענו את השאלה מחדש כדי להמשיך.','The saved rows changed. Reload the question to continue.'));
      return;
    }
    if(result.state!=='verified'){
      feedback(result.state,result.state==='rejected'?word('Lean דחה את השורה. בדקו את הטענה ואת מקורותיה.','Lean rejected the row. Check its claim and citations.'):
        word('אימות Lean לא הסתיים. אפשר לנסות שוב.','Lean verification could not finish. Please retry.'));
      return;
    }
    proof=proposed;verified=true;
    if(row)form.reset();
    record();refresh();
    if(!solved(proof)){feedback('verified',word('Lean אימת את השורות.','Lean verified the rows.'));$('agClaim').focus();}
  }
  form.oninput=()=>{
    revision++;submit.disabled=false;$('agRecheck').disabled=false;feedback('draft','');record();
  };
  form.onsubmit=e=>{e.preventDefault();verify(read());};
  $('agRecheck').onclick=()=>verify(null);
  $('agUndo').onclick=()=>{if(proof.length>3){revision++;proof.pop();verified=false;record();refresh();}};
  refresh();
}
