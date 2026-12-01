import { esc, L } from './i18n.js';
import { copyAnswerAfter, fieldAnswer, namedAnswer, proofLine } from './copy-answer.js';
import { word } from './analytic-player.js';
import { sourceGoal, sourceHref, unitName } from './analytic-sources.js';
import { matchesAnswer, leanInputs, pointCoordinates } from './analytic-answer.js?v=diagram-symbols';
import { certified, proofStamp, verifyExercise } from './analytic-lean.js?v=analytic-kernel-1';
import { coordinatePlot } from './analytic-practice-graph.js?v=diagram-symbols';
import { mountCoordinateVariables } from './analytic-variables.js';

export const practiceReasons={
  delta:['הפרש שיעורים','Difference of coordinates'],
  distance:['נוסחת המרחק','Distance formula'],
  scale:['המרת יחידות','Unit conversion'],
  midpoint:['נוסחת אמצע קטע','Midpoint formula'],
  section:['חלוקת קטע ביחס נתון','Section formula'],
  slope:['נוסחת השיפוע','Slope formula'],
  line:['משוואת ישר לפי הנתונים','Line equation from the given data'],
  intersection:['פתרון משוואות החיתוך','Solve the intersection equations'],
  parallel:['שיפועים של ישרים מקבילים','Slopes of parallel lines'],
  perpendicular:['כיוונים של ישרים מאונכים','Perpendicular directions'],
  product:['מכפלת שיפועים','Product of slopes'],
  area:['נוסחת שטח','Area formula'],
  substitute:['הצבה במשוואה','Substitution'],
  reflection:['תכונת השיקוף','Reflection across a line'],
  locus:['תרגום תנאי המקום למשוואה','Express the locus condition as an equation'],
  circle:['משוואת המעגל','Circle equation'],
  chord:['אמצע מיתר, אנך מהמרכז ואורך המיתר','Chord midpoint, perpendicular and length'],
  tangent:['תנאי השקה','Tangency condition'],
  focus:['הקשר בין מוקדים, צירים ומדריך','Foci, axes and directrix relationships'],
  conic:['המשוואה הקנונית של חתך חרוט','Standard conic equation'],
  asymptote:['נוסחת האסימפטוטות של היפרבולה','Hyperbola asymptote formula']
};
const label=s=>typeof s==='string'?s:L(s);
const reason=k=>word(...practiceReasons[k]);
const math=s=>'<bdi dir="ltr">'+esc(s)+'</bdi>';
const display=s=>s.split('&').map(math).join(' ; ');
export const practiceKey=(topic,id)=>'analytic-'+topic+'-'+id;
export function checkedStep(step,entry) {
  return !!entry && (entry.reason===step.reason || !!step.also?.includes(entry.reason)) && matchesAnswer(step,entry.value);
}
export function mountPractice(host,q,topic,index,{saved={},persist,next,back,source,map='#/hs/analytic',canonical=q,alive=()=>true,current=()=>saved}) {
  const key=practiceKey(topic.id,canonical.id);
  const entries=q.steps.map((_,i)=>saved.entries?.[i] || {value:'',reason:''});
  const restored=certified(key,saved) && saved.entries.length===q.steps.length;
  let revision=0;
  const options=[...new Set([...q.steps.flatMap(s=>[s.reason,...(s.also||[])]),'substitute','distance','slope','midpoint'])].sort();
  const src=!source && q.source ? word('מבוסס על תרגיל '+q.source.split('.')[1]+' במאגר '+q.units+' יח״ל','Adapted from exercise '+q.source.split('.')[1]+' in the '+q.units+'-unit collection'):'';
  const picture=coordinatePlot(q.figure,word('הנתונים במערכת צירים','Givens on the coordinate plane'));
  host.innerHTML=`<section class="wrap ag-page"><nav class="crumbs"><a href="${map}">${word('גיאומטריה אנליטית','Analytic geometry')}</a> · <a href="${back}">${source ? unitName(source.unit) : esc(L(topic.name))}</a></nav>
    <p class="kicker">${esc(word(q.units+' יח״ל · שאלה '+index,q.units+' units · Question '+index))}${src ? ' · <a href="'+sourceHref(...q.source.split('.'))+'">'+esc(src)+'</a>' : ''}</p><h1>${esc(L(q.title))}</h1>
    ${q.note?`<p><small>${esc(L(q.note))}</small></p>`:''}${source ? sourceGoal(source.record) : ''}<p class="ag-givens">${esc(L(q.given))}</p>
    <div class="${picture?'ag-layout':'ag-single'}">${picture?'<section class="ag-panel"><div class="ag-drawing">'+picture+'</div></section>':''}
    <section class="ag-panel"><form id="agPractice"><div class="ag-practice-rows">${q.steps.map((s,i)=>`
      <fieldset data-step="${i}"><legend>${i+1}. ${esc(label(s.label))}</legend>
      <div class="ag-fields"><label>${word('טענה','Claim')}<input dir="ltr" maxlength="360" autocomplete="off" value="${esc(entries[i].value)}" name="claim-${i}"></label>
      <label>${word('נימוק','Reason')}<select name="reason-${i}"><option value="">${word('בחירת נימוק','Choose a reason')}</option>
      ${options.map(k=>`<option value="${k}" ${entries[i].reason===k?'selected':''}>${esc(reason(k))}</option>`).join('')}</select></label></div><span class="ag-row-result" aria-live="polite"></span></fieldset>`).join('')}</div>
      <p class="ag-entry-help">${word('לנקודה הקלידו (x,y). למספר תשובות באותה שורה הפרידו בנקודה־פסיק. אפשר להזין שברים ומשוואות שקולות.','Enter points as (x,y). Separate multiple answers on one row with a semicolon. Fractions and equivalent equations are accepted.')}</p>
      <button class="btn btn-primary" type="submit">${word('בדיקה','Check')}</button> <span id="agPracticeStatus" class="exam-lean-status" role="status"></span></form>
      <details id="agWorked"><summary>${word('הצגת פתרון','Show solution')}</summary><table class="ag-table"><thead><tr><th>${word('מבוקש','Find')}</th><th>${word('טענה','Claim')}</th><th>${word('נימוק','Reason')}</th></tr></thead><tbody>
      ${q.steps.map(s=>`<tr><td>${esc(label(s.label))}</td><td>${display(s.answer)}</td><td>${esc(reason(s.reason))}</td></tr>`).join('')}</tbody></table>
      ${source ? '<p class="ag-source-worked">'+esc(L(source.record.worked))+'</p>' : q.calculation?`<ul>${q.calculation.map(line=>`<li>${math(line)}</li>`).join('')}</ul>`:''}</details>
      </section></div>${source ? source.nav : `<nav class="ag-actions"><a class="btn btn-ghost" href="${back}">${word('לשאלות הנושא','Topic questions')}</a>
      ${next?`<a class="btn btn-ghost" href="${next}">${word('השאלה הבאה','Next question')}</a>`:''}</nav>`}</section>`;
  const form=host.querySelector('#agPractice'), fields=[...form.querySelectorAll('fieldset')];
  copyAnswerAfter(form, () => fields.map((f,i) => proofLine(i+1,
    namedAnswer(label(q.steps[i].label), fieldAnswer(f.querySelector('input'))), fieldAnswer(f.querySelector('select')))));
  const status=host.querySelector('#agPracticeStatus');
  const drawing = host.querySelector('.ag-drawing');
  let updateLabels, drawn;
  function refreshDrawing(verifiedRows) {
    if (!drawing) return;
    const points = {...q.figure.points};
    const plotPoints = {...points};
    // Add only named points whose coordinate row the student has checked.
    // Retain the exact fractions for ratios while plotting at screen precision.
    verifiedRows?.forEach((row,i) => {
      const s=q.steps[i];
      if (typeof s.label !== 'string' || !/^[A-Z][₁₂′']?$/.test(s.label) || points[s.label]) return;
      const pair = pointCoordinates(s,row.value);
      if (!pair) return;
      points[s.label] = pair;
      plotPoints[s.label] = points[s.label].map(value => { const [n,d=1] = value.split('/'); return Number(n)/Number(d); });
    });
    const signature = JSON.stringify(points);
    if (drawn === signature) return;
    if (drawn || Object.keys(points).length !== Object.keys(q.figure.points).length) {
      drawing.innerHTML = coordinatePlot({...q.figure,points:plotPoints},word('הנתונים במערכת צירים','Givens on the coordinate plane'));
    }
    drawn = signature;
    if (updateLabels) updateLabels(points);
    else if (Object.keys(points).length >= 2) updateLabels = mountCoordinateVariables(drawing,points,{
      scope:practiceKey(topic.id,q.id), signature:JSON.stringify(q.figure.points),
    });
  }
  refreshDrawing(restored ? entries : null);
  function rowState(i,text='',ok=false) {
    fields[i].classList.toggle('ag-correct',ok);
    fields[i].querySelector('.ag-row-result').textContent=text;
  }
  const button=form.querySelector('button[type="submit"]');
  function showStatus(state,message){
    status.dataset.state=state;
    status.textContent=message;
  }
  const doneText=word('✓ Lean אימת את הפתרון. השאלה הושלמה.','✓ Lean verified your solution. Question complete.');
  if(restored){
    fields.forEach((_,i)=>rowState(i,word('✓ התקבל','✓ Accepted'),true));
    showStatus('verified',doneText);
  }else if(saved.solved){
    showStatus('draft',word('הפתרון שלך שמור. לחצו על בדיקה כדי לאמת אותו ב־Lean.','Your solution is saved. Press Check to verify it in Lean.'));
  }
  function read(i){return {value:fields[i].querySelector('input').value,reason:fields[i].querySelector('select').value};}
  const readAll=()=>fields.map((_,i)=>read(i));
  function record(rows,verified){
    saved={entries:rows.map(r=>({...r,accepted:verified})),solved:verified,kernelProof:verified?proofStamp(key,rows):null};
    persist(saved);
    refreshDrawing(verified ? rows : null);
  }
  form.oninput=e=>{
    if(!e.target.closest('fieldset'))return;
    revision++;
    button.disabled=false;
    fields.forEach((_,i)=>rowState(i));
    showStatus('draft','');record(readAll(),false);
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    if(button.disabled)return;
    const rows=readAll(),stamp=proofStamp(key,rows),request=++revision;
    if(certified(key,current()) && current().kernelProof===stamp){
      refreshDrawing(rows);
      showStatus('verified',doneText);
      return;
    }
    let ready=true;
    q.steps.forEach((s,i)=>{
      const row=rows[i];
      let message='';
      if(!row.value.trim())message=word('השלימו את הטענה.','Enter the claim.');
      else if(!row.reason)message=word('בחרו נימוק.','Choose a reason.');
      else try{leanInputs(s,row.value);}catch{message=word('בדקו את סימון הנקודה, המספר או המשוואה.','Check the notation for the point, number or equation.');}
      if(message)ready=false;
      rowState(i,message);
    });
    record(rows,false);
    if(!ready){showStatus('incomplete',word('יש להשלים את השורות המסומנות.','Complete the indicated rows.'));return;}
    button.disabled=true;
    showStatus('checking',word('Lean בודק את הפתרון במכשיר. בפתיחה הראשונה המנוע יורד לדפדפן.','Lean is checking on your device. The first check downloads the engine.'));
    let result;
    try{result=await verifyExercise(topic.id,canonical,q,rows);}catch{result={state:'unavailable'};}
    if(!alive() || !form.isConnected || request!==revision)return;
    button.disabled=false;
    const latest=current()?.entries;
    if(proofStamp(key,readAll())!==stamp || (latest && proofStamp(key,latest)!==stamp)){
      showStatus('draft',word('הפתרון השתנה בזמן הבדיקה. לחצו על בדיקה מחדש.','The draft changed during verification. Press Check again.'));
      return;
    }
    if(result.state==='verified'){
      fields.forEach((_,i)=>rowState(i,word('✓ התקבל','✓ Accepted'),true));
      record(rows,true);
      showStatus('verified',doneText);
    }else if(result.state==='rejected'){
      result.rows.forEach((ok,i)=>{
        if(ok)return;
        const s=q.steps[i],r=rows[i].reason;
        rowState(i,r!==s.reason && !s.also?.includes(r)?word('בדקו את הנימוק שבחרתם.','Check the selected reason.'):word('בדקו שוב את החישוב או המשוואה.','Check the calculation or equation.'));
      });
      showStatus('rejected',word('Lean דחה את הפתרון. אפשר לתקן את השורות המסומנות ולבדוק שוב.','Lean rejected the solution. Correct the indicated rows and check again.'));
    }else{
      showStatus('unavailable',word('אימות Lean לא הסתיים. הפתרון שמור ואפשר ללחוץ שוב על בדיקה.','Lean verification could not finish. Your draft is saved. Press Check to retry.'));
    }
  };
}
