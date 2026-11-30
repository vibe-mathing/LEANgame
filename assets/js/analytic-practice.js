import { esc, L } from './i18n.js';
import { word } from './analytic-player.js';
import { sourceGoal, sourceHref, unitName } from './analytic-sources.js';
import { matchesAnswer } from './analytic-answer.js';
import { coordinatePlot } from './analytic-practice-graph.js';

const reasons={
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
const reason=k=>word(...reasons[k]);
const math=s=>'<bdi dir="ltr">'+esc(s)+'</bdi>';
const display=s=>s.split('&').map(math).join(' ; ');
export const practiceKey=(topic,id)=>'analytic-'+topic+'-'+id;
export function checkedStep(step,entry) {
  return !!entry && (entry.reason===step.reason || !!step.also?.includes(entry.reason)) && matchesAnswer(step,entry.value);
}
export function mountPractice(host,q,topic,index,{saved={},persist,next,back,source}) {
  const entries=q.steps.map((_,i)=>saved.entries?.[i] || {value:'',reason:''});
  const passed=q.steps.map((s,i)=>entries[i].accepted===true && checkedStep(s,entries[i]));
  const options=[...new Set([...q.steps.flatMap(s=>[s.reason,...(s.also||[])]),'substitute','distance','slope','midpoint'])].sort();
  const src=!source && q.source ? word('מבוסס על תרגיל '+q.source.split('.')[1]+' במאגר '+q.units+' יח״ל','Adapted from exercise '+q.source.split('.')[1]+' in the '+q.units+'-unit collection'):'';
  const picture=coordinatePlot(q.figure,word('הנתונים במערכת צירים','Givens on the coordinate plane'));
  host.innerHTML=`<section class="wrap ag-page"><nav class="crumbs"><a href="#/hs/analytic">${word('גיאומטריה אנליטית','Analytic geometry')}</a> · <a href="${back}">${source ? unitName(source.unit) : esc(L(topic.name))}</a></nav>
    <p class="kicker">${esc(word(q.units+' יח״ל · שאלה '+index,q.units+' units · Question '+index))}${src ? ' · <a href="'+sourceHref(...q.source.split('.'))+'">'+esc(src)+'</a>' : ''}</p><h1>${esc(L(q.title))}</h1>
    ${q.note?`<p><small>${esc(L(q.note))}</small></p>`:''}${source ? sourceGoal(source.record) : ''}<p class="ag-givens">${esc(L(q.given))}</p>
    <div class="${picture?'ag-layout':'ag-single'}">${picture?'<section class="ag-panel">'+picture+'</section>':''}
    <section class="ag-panel"><form id="agPractice"><div class="ag-practice-rows">${q.steps.map((s,i)=>`
      <fieldset data-step="${i}"><legend>${i+1}. ${esc(label(s.label))}</legend>
      <div class="ag-fields"><label>${word('טענה','Claim')}<input dir="ltr" maxlength="360" autocomplete="off" value="${esc(entries[i].value)}" name="claim-${i}"></label>
      <label>${word('נימוק','Reason')}<select name="reason-${i}"><option value="">${word('בחירת נימוק','Choose a reason')}</option>
      ${options.map(k=>`<option value="${k}" ${entries[i].reason===k?'selected':''}>${esc(reason(k))}</option>`).join('')}</select></label></div><span class="ag-row-result" aria-live="polite"></span></fieldset>`).join('')}</div>
      <p class="ag-entry-help">${word('לנקודה הקלידו (x,y). למספר תשובות באותה שורה הפרידו בנקודה־פסיק. אפשר להזין שברים ומשוואות שקולות.','Enter points as (x,y). Separate multiple answers on one row with a semicolon. Fractions and equivalent equations are accepted.')}</p>
      <button class="btn btn-primary" type="submit">${word('בדיקה','Check')}</button> <span id="agPracticeStatus" role="status"></span></form>
      <details id="agWorked"><summary>${word('הצגת פתרון','Show solution')}</summary><table class="ag-table"><thead><tr><th>${word('מבוקש','Find')}</th><th>${word('טענה','Claim')}</th><th>${word('נימוק','Reason')}</th></tr></thead><tbody>
      ${q.steps.map(s=>`<tr><td>${esc(label(s.label))}</td><td>${display(s.answer)}</td><td>${esc(reason(s.reason))}</td></tr>`).join('')}</tbody></table>
      ${source ? '<p class="ag-source-worked">'+esc(L(source.record.worked))+'</p>' : q.calculation?`<ul>${q.calculation.map(line=>`<li>${math(line)}</li>`).join('')}</ul>`:''}</details>
      </section></div>${source ? source.nav : `<nav class="ag-actions"><a class="btn btn-ghost" href="${back}">${word('לשאלות הנושא','Topic questions')}</a>
      ${next?`<a class="btn btn-ghost" href="${next}">${word('השאלה הבאה','Next question')}</a>`:''}</nav>`}</section>`;
  const form=host.querySelector('#agPractice'), fields=[...form.querySelectorAll('fieldset')];
  const status=host.querySelector('#agPracticeStatus');
  function rowState(i,text='',ok=false) {
    fields[i].classList.toggle('ag-correct',ok);
    fields[i].querySelector('.ag-row-result').textContent=text;
  }
  function showComplete(){
    status.textContent=passed.every(Boolean)?word('✓ השאלה הושלמה','✓ Question complete'):'';
  }
  passed.forEach((ok,i)=>{if(ok)rowState(i,word('✓ התקבל','✓ Accepted'),true);});
  showComplete();
  function read(i){return {value:fields[i].querySelector('input').value,reason:fields[i].querySelector('select').value};}
  function record(){persist({entries:fields.map((_,i)=>({...read(i),accepted:passed[i]})),solved:!!saved.solved || passed.every(Boolean)});}
  form.oninput=e=>{
    const i=Number(e.target.closest('fieldset').dataset.step);
    passed[i]=false;rowState(i);showComplete();record();
  };
  form.onsubmit=e=>{
    e.preventDefault();
    q.steps.forEach((s,i)=>{
      const entry=read(i);
      passed[i]=checkedStep(s,entry);
      if(passed[i])rowState(i,word('✓ התקבל','✓ Accepted'),true);
      else if(!entry.value.trim())rowState(i,word('השלימו את הטענה.','Enter the claim.'));
      else if(!matchesAnswer(s,entry.value))rowState(i,word('בדקו שוב את החישוב או המשוואה.','Check the calculation or equation.'));
      else rowState(i,word('בחרו נימוק המתאים לטענה.','Choose a reason that establishes the claim.'));
    });
    if(passed.every(Boolean))saved={...saved,solved:true};
    showComplete();record();
  };
}
