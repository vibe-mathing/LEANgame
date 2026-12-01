import { esc, getLang, mathSpan, t } from './i18n.js';
import { copyAnswerAfter, proofLine } from './copy-answer.js';
import { MIXED_STAGE } from './mixed-stage.js';
import { renderDiagram } from './diagram.js';
import { diagramProblem, mountDiagramVariables } from './diagram-variables.js?v=diagram-symbols';
import { parseClaim } from './geo.js';
import { assess, assistedCollectionRows, caseCaption, drawingFor, modelRows, readCollection, renumberAfterRemoval, schoolReasons } from './collection-proof.js';
import {mixedVerifier} from './collection-lean.js';
import {mixedCertified,mixedStamp} from './collection-credit.js';
import {onToolsChange,toolOpen,toolsReady} from './tools.js';

const tr = (he,en) => getLang()==='en'?en:he;
export const collectionHref=MIXED_STAGE.href;
let catalog;
export function catalogData() {
  return catalog ||= fetch(new URL('../../mixed/questions.json',import.meta.url)).then(r=>{
    if (!r.ok) throw Error(String(r.status));
    return r.json();
  }).then(readCollection).catch(e=>{catalog=null; throw e;});
}
export function collectionCSS() {
  if (document.querySelector('link[data-collection]')) return;
  const el=document.createElement('link'); el.rel='stylesheet'; el.dataset.collection='';
  el.href=new URL('../css/collection.css',import.meta.url).href; document.head.append(el);
}
const math = s=> s.replace(/\\angle/g,'∠').replace(/\^\\circ/g,'°').replace(/\\tfrac(\d)(\d)/g,'$1/$2')
  .replace(/\\(parallel|perp|cdot|sin|cos|tan|sqrt)/g,(_,k)=>({parallel:'∥',perp:'⊥',cdot:'·',sin:'sin ',cos:'cos ',tan:'tan ',sqrt:'√'}[k]))
  .replace(/\{([^{}]+)\}/g,'$1');
export const statementHTML = s => s.split(/(\$[^$]+\$)/g).map((p,i)=>i%2?mathSpan(math(p.slice(1,-1))):esc(p).replace(/\n/g,'<br>')).join('');
const cellText = s=>s.split(/([A-Za-z0-9∠∢∥∼△≅√][A-Za-z0-9∠∢∥⊥∼△≅√·°²³+*/=<>≤≥×:()−., \-]*[A-Za-z0-9°²³)]|[A-Z])/g)
  .map((part,i)=>i%2?`<bdi dir="ltr">${esc(part)}</bdi>`:esc(part)).join('');
const values=(arr)=>[...new Set(arr)].sort((a,b)=>a.localeCompare(b,'he',{numeric:true}));
const options=arr=>values(arr).map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('');
const copy = {empty:['כתבו טענה ובחרו נימוק.','Enter a claim and a reason.'],refs:['בדקו אילו שורות קודמות מבססות את הטענה.','Check the supporting row numbers.'],reason:['הנימוק שנבחר אינו מוכיח את הטענה הזאת.','This reason does not establish the claim.'],claim:['הטענה טרם הוכחה. בדקו את הניסוח, הנימוק ושורות המקור.','Check the claim, reason and supporting rows.']};
const button=(id,label)=>`<button type="button" class="tool-btn" id="${id}">${label}</button>`;
function safeRows(rows) {
  return Array.isArray(rows)?rows.map(r=>r && typeof r.text==='string' && typeof r.reason==='string' && Array.isArray(r.refs)?
    r:{text:'',reason:'',refs:[]}):[];
}

export function mountCollectionQuestion(root,q,{saved=[],onSave=()=>{},back=collectionHref,next='',preview=false,official=false,isSolved=()=>false}={}) {
  collectionCSS();
  const rows=safeRows(saved).map(r=>({...r,refs:[...r.refs]}));
  let editing=-1;
  const en=getLang()==='en'&&q.en, lang=en?'en':'he', view=en||q;
  const label=back==='#/bank'?tr('מאגר השאלות','Question bank'):tr(MIXED_STAGE.name.he,MIXED_STAGE.name.en);
  const worked=modelRows(q).map((r,i)=>en?{...r,text:en.steps[i][0],reason:en.steps[i][1]}:r);
  const known=(s,col)=>{
    const j=q.steps.findIndex((r,i)=>s===r[col]||s===q.en?.steps[i]?.[col]);
    return j<0?s:view.steps[j][col];
  };
  root.innerHTML=`<section class="wrap mx-question" lang="${lang}" dir="${en?'ltr':'rtl'}"><nav class="crumbs"><a href="${esc(back)}">${preview?tr('חזרה לעורך','Return to editor'):label}</a></nav>
    <h1 class="h2">${q.n}. ${esc(view.title)}</h1>
    <div class="mx-grid"><article class="paper mx-problem"><div class="mx-statement">${statementHTML(view.statement)}</div><div class="mx-diagram"></div>${q.pointCases?`<p>${esc(caseCaption(q,en))}</p>`:''}</article>
    <section class="paper mx-work"><h2>${tr('טבלת טענה ונימוק','Claim–reason table')}</h2>
    <div class="mx-table-wrap"><table class="mx-table"><thead><tr><th>#</th><th>${tr('טענה','Claim')}</th><th>${tr('נימוק ושורות מקור','Reason and supporting rows')}</th><th></th></tr></thead><tbody id="mxRows"></tbody></table></div>
    <form id="mxForm"><label>${tr('טענה','Claim')}<input id="mxClaim" dir="auto" list="mxClaims" autocomplete="off" required maxlength="1200"></label>
    <datalist id="mxClaims">${options([...worked.map(r=>r.text),...(q.alternatives||[]).map(a=>a.claim)])}</datalist>
    <label>${tr('נימוק','Reason')}<input id="mxReason" dir="auto" list="mxReasons" autocomplete="off" maxlength="1200"></label>
    <datalist id="mxReasons">${options([...worked.map(r=>r.reason),...(q.alternatives||[]).map(a=>a.reason),...Object.keys(schoolReasons).filter(s=>/[א-ת]/.test(s)!==!!en)])}</datalist>
    <label>${tr('מספרי שורות שעליהן מסתמכים','Supporting row numbers')}<input id="mxRefs" dir="ltr" autocomplete="off" placeholder="1, 3"></label>
    <details><summary>${tr('בחירת ניסוח מתוך רשימה','Choose wording from a list')}</summary>
      <label>${tr('ניסוחים לטענה','Claim wording')}<select id="mxPickClaim"><option value=""></option>${options(worked.map(r=>r.text))}</select></label>
      <label>${tr('ניסוחים לנימוק','Reason wording')}<select id="mxPickReason"><option value=""></option>${options(worked.map(r=>r.reason))}</select></label></details>
    <div class="mx-actions"><button class="btn btn-primary btn-small" id="mxSubmit">${tr('בדיקת שורה','Check row')}</button>${button('mxAuto',tr('השלמת נימוק ושורות מקור','Complete reason and citations'))}${button('mxSkip',tr('דילוג על שלב','Skip a step'))}${button('mxCancel',tr('ביטול עריכה','Cancel edit'))}</div></form>
    <p role="status" id="mxStatus"></p><p role="status" id="mxLean" class="exam-lean-status"></p>${button('mxRetry',tr('בדיקה חוזרת ב־Lean','Retry Lean verification'))}<div id="mxComplete"></div></section></div>
    <details class="paper mx-model"><summary>${tr('הצגת פתרון בטבלת טענה ונימוק','View worked proof table')}</summary><div class="mx-table-wrap"></div></details></section>`;
  const $=s=>root.querySelector(s), form=$('#mxForm'), claim=$('#mxClaim'),reason=$('#mxReason'),refs=$('#mxRefs'),message=$('#mxStatus');
  copyAnswerAfter($('.mx-work h2'), () => {
    const lines = rows.map((r, i) => proofLine(i+1, known(r.text,0), known(r.reason,1), r.refs));
    const i = editing < 0 ? lines.length : editing;
    lines[i] = proofLine(i+1, claim.value.trim(), reason.value.trim(), refs.value);
    return lines;
  });
  $('#mxPickClaim').onchange=e=>{if(e.target.value)claim.value=e.target.value;};
  $('#mxPickReason').onchange=e=>{if(e.target.value)reason.value=e.target.value;};
  const drawing=drawingFor(q), diagram=renderDiagram(drawing,{label:esc(view.title),animate:false,width:480,height:330,pad:42});
  $('.mx-diagram').append(diagram.el);
  const givens=q.steps.filter(([,why])=>why==='נתון').map(([text])=>text);
  const problem=diagramProblem(drawing,givens,q.statement);
  const variables=mountDiagramVariables($('.mx-diagram'),diagram,problem,{scope:'mixed-'+q.n,draft:preview,proof:false});
  const model=$('.mx-model');
  model.ontoggle=()=>{
    if (model.open && !model.querySelector('table')) model.querySelector('div').innerHTML=`<table class="mx-table"><thead><tr><th>#</th><th>${tr('טענה','Claim')}</th><th>${tr('נימוק','Reason')}</th></tr></thead><tbody>${worked.map((r,i)=>`<tr><th>${i+1}</th><td>${cellText(r.text)}</td><td>${cellText(r.reason)} ${r.refs.length?`<bdi>(${esc(r.refs.join(', '))})</bdi>`:''}</td></tr>`).join('')}</tbody></table>`;
  };
  function reset(){editing=-1;form.reset();$('#mxCancel').hidden=true;$('#mxSubmit').textContent=tr('בדיקת שורה','Check row');}
  const verify=mixedVerifier();
  let marks=null,revision=0,running=false,timer,phase='draft',active=true;
  const skipOpen=()=>(['localhost','127.0.0.1','[::1]'].includes(location.hostname) && new URLSearchParams(location.search).has('skipsteps')) || toolOpen('skipSteps',isSolved);
  function updateTools(){
    $('#mxAuto').hidden=!toolOpen('askReason',isSolved)&&!toolOpen('autoRefs',isSolved);
    $('#mxSkip').hidden=editing>=0||!skipOpen();
  }
  const offTools=onToolsChange(updateTools);
  toolsReady.then(()=>{if(active && form.isConnected)updateTools();});
  function save(){
    const solved=editing<0 && marks?.at(-1)===true;
    onSave(rows.map(r=>({...r,refs:[...r.refs]})),solved,solved && official?mixedStamp(q.n,rows):null);
  }
  function render() {
    const result=assess(q,rows);
    variables.update(problem,result.results.map((checked,i) =>
      marks?.[i] ? {ok:true,parsed:parseClaim(rows[i].text,problem)} : {ok:false}));
    $('#mxRows').innerHTML=rows.map((r,i)=>{
      const status=marks?.[i]===true?'is-ok':marks?.[i]===false||!result.results[i].ok?'is-error':'is-pending';
      const help=r.skip?tr('דילוג','Skipped step'):r.auto?tr('הושלם לבד','Completed automatically'):'';
      const note=status==='is-ok'?tr('✓ אומת ב־Lean','✓ Verified by Lean'):status==='is-pending'?tr('ממתין לאימות','Awaiting verification'):
        result.results[i].error?tr(...copy[result.results[i].error]):tr('Lean לא אישר את הנימוק והאסמכתאות לשורה זו.','Lean did not verify this reason and its supporting rows.');
      return `<tr data-row="${i+1}" class="${status}"><th>${i+1}</th><td>${cellText(known(r.text,0))}</td><td>${cellText(known(r.reason,1))} ${r.refs.length?`<bdi>(${esc(r.refs.join(', '))})</bdi>`:''}${help?` <span class="auto-tag">${help}</span>`:''}<small>${note}</small></td><td><button type="button" data-edit="${i}" aria-label="${tr('עריכת שורה','Edit row')} ${i+1}">✎</button><button type="button" data-remove="${i}" aria-label="${tr('מחיקת שורה','Remove row')} ${i+1}">×</button></td></tr>`;
    }).join('');
    $('#mxLean').dataset.state=phase;
    $('#mxLean').textContent=phase==='checking'?tr('Lean בודק במכשיר את הטענות, הנימוקים ושורות המקור.','Lean is checking the claims, reasons and citations on this device.'):
      phase==='unavailable'?tr('האימות לא הסתיים. הטבלה נשמרה ואפשר לנסות שוב.','Verification could not finish. The table is saved and you can retry.'):
      phase==='partial'?tr(`אומתו ${marks.slice(0,-1).filter(Boolean).length} מתוך ${rows.length} שורות. מש״ל יופיע כשכל המסקנות יוכחו.`,`Verified ${marks.slice(0,-1).filter(Boolean).length} of ${rows.length} rows. Q.E.D. appears when every goal is proved.`):'';
    $('#mxRetry').hidden=phase!=='unavailable';
    $('#mxComplete').innerHTML=editing<0 && marks?.at(-1)===true?`<div class="solved" role="status" data-solved="true">
      <div class="stamp on still"><span>${t('pp.solved.stamp')}</span></div>
      <div class="solved-copy"><h3>${t('pp.solved.t')}</h3>
        <p>${tr('Lean אימת במכשיר את הגזירה של כל המסקנות לפי כללי השאלה והשורות שציטטת.','Lean verified the derivation of every goal on this device using the exercise rules and your cited rows.')}</p>
        ${next?`<a class="btn btn-primary btn-small" href="${esc(next)}">${tr('לשאלה הבאה','Next question')}</a>`:''}
      </div></div>`:'';
    updateTools();
  }
  async function run(){
    if(running||editing>=0||!rows.length||!active||!form.isConnected)return;
    running=true;
    const version=revision,current=()=>active && form.isConnected && editing<0 && version===revision;
    try{
      const checked=await verify(q,rows.map(r=>({...r,refs:[...r.refs]})),{official,current});
      if(current() && checked){marks=checked;phase=marks.at(-1)?'verified':'partial';render();save();}
    }catch{if(current()){phase='unavailable';render();}}
    finally{
      running=false;
      if(active && version!==revision && form.isConnected && editing<0 && rows.length){clearTimeout(timer);timer=setTimeout(run,0);}
    }
  }
  function changed(persist=true){
    revision++;marks=null;clearTimeout(timer);
    phase=rows.length && editing<0?'checking':'draft';render();
    if(persist)save();
    if(phase==='checking')timer=setTimeout(run,180);
  }
  $('#mxRetry').onclick=()=>changed(false);
  $('#mxRows').onclick=e=>{
    const b=e.target.closest('button'); if (!b) return;
    if (b.dataset.remove!==undefined) {
      const replacement=renumberAfterRemoval(rows,+b.dataset.remove+1);rows.splice(0,rows.length,...replacement);reset();message.textContent='';changed();return;
    }
    editing=+b.dataset.edit;const r=rows[editing];claim.value=known(r.text,0);reason.value=known(r.reason,1);refs.value=r.refs.join(', ');$('#mxCancel').hidden=false;$('#mxSubmit').textContent=tr('עדכון שורה','Update row');changed();claim.focus();
  };
  $('#mxCancel').onclick=()=>{reset();message.textContent='';changed();};
  function submit(mode){
    const raw=refs.value.trim(), split=raw?raw.split(/[ ,;،]+/):[];
    if (split.some(n=>!/^\d+$/.test(n))) {message.textContent=tr(...copy.refs);return;}
    const row={text:claim.value.trim(),reason:reason.value.trim(),refs:split.map(Number)};
    const i=editing<0?rows.length:editing;
    if(row.refs.some(n=>!Number.isSafeInteger(n)||n<1||n>i)){message.textContent=tr(...copy.refs);return;}
    if(mode || !row.reason){
      const permitted=mode==='skip'?editing<0 && skipOpen():row.reason?toolOpen('autoRefs',isSolved):toolOpen('askReason',isSolved);
      const proposed=permitted && assistedCollectionRows(q,rows.slice(0,i),row,{skip:mode==='skip',english:!!en});
      if(!proposed){message.textContent=tr('לא נמצאה השלמה. בדקו את הטענה ובחרו נימוק ושורות מקור.','No completion was found. Check the claim and choose a reason and supporting rows.');return;}
      rows.splice(i,editing<0?0:1,...proposed);reset();message.textContent='';changed();claim.focus({preventScroll:true});return;
    }
    const attempted=rows.slice();attempted[i]=row;
    const checked=assess(q,attempted).results[i];
    if (!checked.ok && editing<0){message.textContent=tr(...copy[checked.error]);message.dataset.result='error';return;}
    rows[i]=row;reset();message.textContent='';changed();claim.focus({preventScroll:true});
  }
  form.onsubmit=e=>{e.preventDefault();submit();};
  $('#mxAuto').onclick=()=>submit('auto');
  $('#mxSkip').onclick=()=>submit('skip');
  // Reopening starts a fresh check on screen. An unchanged, certified draft
  // keeps its earned progress if the student leaves before the check returns.
  reset();changed(false);
  return ()=>{active=false;clearTimeout(timer);offTools();};
}

export function mountCollectionRoute(root,n,{progress,save,isSolved}) {
  collectionCSS();
  let alive=true,dispose;root.innerHTML='<div class="wrap acct-wait" aria-busy="true"></div>';
  catalogData().then(data=>{
    if (!alive) return;
    const q=data.questions.find(q=>q.n===n), label=tr(MIXED_STAGE.name.he,MIXED_STAGE.name.en);
    const title=q=>tr(q.title,q.en?.title||q.title);
    document.title=`${q?title(q):label} · LEANgame`;
    if (q) {
      try { sessionStorage.setItem('lg.phone.question',collectionHref+'/'+q.n); } catch { /* private browsing */ }
      const next=data.questions[data.questions.indexOf(q)+1];
      dispose=mountCollectionQuestion(root,q,{official:true,isSolved,saved:progress(q.n).rows,next:next?collectionHref+'/'+next.n:'',onSave:(rows,solved,kernelProof)=>save(q.n,{rows,solved,kernelProof})});
    } else {
      const certified=q=>mixedCertified(q.n,progress(q.n));
      root.innerHTML=`<section class="wrap mx-index"><nav class="crumbs"><a href="#/hs/geometry">${tr('גיאומטריה','Geometry')}</a></nav><h1 class="h2">${esc(label)}</h1><p>${data.questions.filter(certified).length} / ${data.questions.length} ${tr('שאלות הושלמו','questions complete')}</p><p>${tr('האורכים בסנטימטרים אלא אם צוינה יחידה אחרת. המרובעים קמורים והקודקודים נקובים לפי סדרם.','Lengths are in centimetres unless stated otherwise. Quadrilaterals are convex and their vertices are named in order.')}</p><ol>${data.questions.map(q=>`<li><a href="${collectionHref}/${q.n}">${esc(title(q))}${certified(q)?' ✓':''}</a></li>`).join('')}</ol></section>`;
    }
  }).catch(()=>{if(alive)root.textContent=tr('טעינת השאלות נכשלה. רעננו את הדף.','Could not load the questions. Reload the page.');});
  return ()=>{alive=false;dispose?.();};
}
