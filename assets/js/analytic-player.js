import { esc, getLang, L } from './i18n.js';
import { reasons, goals, goalLabels, givenRows, replay, solved, checkRow } from './analytic-model.js';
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
export function mountPlayer(host,q,{saved=[],persist=()=>{},back='#/hs/analytic',preview=false,source,scope='analytic-bisector-1'}={}) {
  let proof=replay(q,Array.isArray(saved)?saved:[]);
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
    <p id="agFeedback" role="status"></p><div class="ag-actions"><button type="button" id="agUndo" class="tool-btn">${word('הסרת השורה האחרונה','Undo last row')}</button></div>
    <details><summary>${word('איך כותבים טענה?','How do I enter a claim?')}</summary><p>${word('לנקודה כותבים זוג שיעורים, למשל','Enter a point as a pair, for example')} ${math('M(x, y)')}.
      ${word('לשיפוע משתמשים בסימונים','For slopes use')} ${math('m_AB')} , ${math('m_ℓ')} ${word('(אפשר להקליד l). עבור שיפוע שאינו מוגדר כותבים undefined. לשייכות כותבים','(you can type l). For an undefined slope enter undefined. For incidence enter')} ${math('P ∈ ℓ')} ${word('או','or')} ${math('P on l')}.
      ${word('אפשר להזין משוואה בכל צורה ליניארית ולכתוב ריבוע של אורך, למשל','Enter any equivalent linear equation or a squared length, for example')} ${math('PA^2 = …')}.</p></details>
    <details id="agWorked"><summary>${word('הצגת פתרון מלא','View worked solution')}</summary>${table([...givenRows(q),...q.solution],word('פתרון לדוגמה','Worked proof'))}
    ${source ? '<p class="ag-source-worked">'+esc(L(source.record.worked))+'</p>' : ''}
    <a href="analytic/Bisector.lean">${word('משפט האנך האמצעי ב־Lean','Perpendicular bisector theorem in Lean')}</a></details></section></div>${source?.nav || ''}</section>`;
  const $=id=>host.querySelector('#'+id);
  let updateLabels;
  function refresh(save=false) {
    const complete=solved(proof);
    $('agDrawing').innerHTML=plot(q,proof,getLang()==='en');
    const points=plottedPoints(q,proof);
    if (updateLabels) updateLabels(points);
    else updateLabels=mountCoordinateVariables($('agDrawing'),points,{scope,signature:JSON.stringify(q.points),draft:preview});
    $('agProof').innerHTML=table(proof,word('טבלת טענה ונימוק','Claim and reason table'));
    $('agUndo').disabled=proof.length<=3;
    $('agForm').hidden=complete;
    $('agFeedback').textContent=complete?word('כל שלוש המטרות הוכחו. השאלה הושלמה!','All three goals proved. Question complete!'):'';
    host.querySelectorAll('.ag-goals li').forEach((el,i)=>el.classList.toggle('ag-done',proof.some(r=>r.fact===goals[i])));
    if(save) persist({rows:proof.slice(3).map(({claim,reason,refs})=>({claim,reason,refs})),solved:complete});
  }
  $('agForm').onsubmit=e=>{
    e.preventDefault();
    const row={claim:$('agClaim').value.trim(),reason:$('agReason').value,refs:refsFrom($('agRefs').value)};
    const check=checkRow(q,row,proof);
    if(check.error) { $('agFeedback').textContent=word(...messages[check.error]); return; }
    proof.push({...row,fact:check.fact}); $('agForm').reset(); refresh(true);
    if(!solved(proof)) { $('agFeedback').textContent=word('השורה התקבלה.','Row accepted.'); $('agClaim').focus(); }
  };
  $('agUndo').onclick=()=>{if(proof.length>3) {proof.pop();refresh(true);}};
  refresh();
}
