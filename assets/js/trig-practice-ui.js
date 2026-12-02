import temml from '../vendor/temml/temml.mjs';
import { getLang, esc, t, mathSpan } from './i18n.js';
import { icon } from './icons.js';
import { copyAnswerAfter, namedAnswer, proofLine } from './copy-answer.js';
import { numberValue } from './numeric-expression.js';
import { correct, width, editorHref, proofAnswers, exampleAnswer } from './trig-practice-model.js?v=subject-exams-1';
import { guidedJob, verify } from './trig-lean.js?v=trig-alternatives-2';
import { certified, stamp } from './trig-credit.js?v=subject-exams-1';
import { isStaff } from './auth.js';
import { showFigure } from './trig-drawing.js';
import { exerciseSpec } from './trig-free-spec.js?v=subject-exams-1';
import { prepareSpec } from './trig-free-model.js?v=trig-alternatives-2';
import { mountIndependent } from './trig-free-ui.js?v=worked-table-1';
import { workedTable } from './trig-topic.js?v=worked-table-1';
import { examExample } from './school-exam-examples.js';

export const w = (he,en) => getLang() === 'he' ? he : en;
export const label = value => value?.[getLang()] || value?.he || '';
export function practiceStyles() {
  for (const file of ['../css/trig-practice.css?v=independent-1','../vendor/temml/Temml-Local.css']) {
    const href = new URL(file,import.meta.url).href;
    if ([...document.styleSheets].some(s => s.href === href) || [...document.querySelectorAll('link')].some(l => l.href === href)) continue;
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = href; document.head.append(link);
  }
}
export function mathText(s) {
  return String(s).split(/(\$[^$\n]+\$)/g).map(part => part.startsWith('$') && part.endsWith('$') && part.length > 2
    ? '<bdi dir="ltr">' + temml.renderToString(part.slice(1,-1),{ trust:false, throwOnError:false, maxExpand:200, maxSize:[20,10] }) + '</bdi>'
    : esc(part)).join('');
}
function graph(values) {
  const nums = Array.from({length:10},(_,i) => numberValue(values[i] || ''));
  if (!nums.every(Number.isFinite)) return '';
  const pts = Array.from({length:5},(_,i) => [nums[2*i],nums[2*i+1]]);
  if (pts.some(([x],i) => i && x <= pts[i-1][0])) return '';
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const lo = Math.min(...ys,0), hi = Math.max(...ys,0), span = hi-lo || 1;
  const px = x => 40 + 330 * (x-xs[0])/(xs[4]-xs[0]);
  const py = y => 130 - 100 * (y-lo)/span;
  // Quarter-wave segments: pass through the entered points, with horizontal tangents at peaks.
  const curve = [];
  for (let i=0;i<4;i++) for (let j=0;j<=24;j++) {
    const u=j/24, mid=(ys[0]+ys[4])/2, startHigh=Math.abs(ys[i]-mid)>Math.abs(ys[i+1]-mid);
    const mix=startHigh ? 1-Math.cos(u*Math.PI/2) : Math.sin(u*Math.PI/2);
    curve.push(px(xs[i]+u*(xs[i+1]-xs[i]))+','+py(ys[i]+mix*(ys[i+1]-ys[i])));
  }
  return '<svg viewBox="0 0 410 160" role="img" aria-label="'+w('הגרף לפי הנקודות שהוזנו','Graph through your points')+'">'+
    '<path d="M30 '+py(0)+' H382 M36 15 V138" fill="none" stroke="currentColor"/>'+
    '<polyline points="'+curve.join(' ')+'" fill="none" stroke="currentColor" stroke-width="2.5"/>'+
    pts.map(([x,y])=>'<circle cx="'+px(x)+'" cy="'+py(y)+'" r="4" fill="currentColor"/><text x="'+px(x)+'" y="153" text-anchor="middle">'+Number(x.toFixed(2))+'</text>').join('')+
    '<text x="12" y="'+py(hi)+'">'+Number(hi.toFixed(2))+'</text></svg>';
}
function stepHTML(s,i,answer,numbered) {
  const ask = mathText(label(s.ask));
  let controls;
  if (s.type === 'choice') {
    controls=s.options.map((o,j)=>'<label class="trig-option"><input type="radio" name="part-'+i+'" data-part="'+i+'" value="'+j+'" '+(answer===String(j)?'checked':'')+'><span>'+mathText(label(o))+'</span></label>').join('');
  } else {
    const count = width(s), graphStep = s.type==='graph';
    const hint = s.type==='rounded' ? w('ערך מדויק או לפחות שתי ספרות אחרי הנקודה','Exact or at least two decimal places') :
      s.type==='set' ? w('בכל סדר','In any order') : '';
    const fields=Array.from({length:count},(_,j)=>{
      const name=graphStep ? (j%2?'y':'x')+(1+Math.floor(j/2)) : count>1 ? String(j+1) : w('תשובה','Answer');
      return '<label class="trig-number">'+esc(name)+'<input dir="ltr" autocomplete="off" spellcheck="false" data-part="'+i+'" data-cell="'+j+'" value="'+esc(answer?.[j] || '')+'"></label>';
    });
    controls=(hint?'<small>'+hint+'</small>':'')+'<div class="trig-values'+(graphStep?' trig-points':'')+'" dir="ltr">'+fields.join('')+'</div>'+(graphStep?'<div class="trig-graph" dir="ltr" data-graph="'+i+'">'+graph(answer || [])+'</div>':'');
  }
  return '<fieldset class="trig-step" data-step="'+i+'"><legend>'+(numbered?String(i+1)+'. ':'')+ask+'</legend>'+controls+'<small data-verdict></small></fieldset>';
}
export function mountPractice(root, q, options) {
  practiceStyles();
  document.title=label(q.title)+' · LEANgame';
  if (q.layout === 'claim-reason') return mountProofTable(root, q, options);
  // Teacher questions saved with the older, unpaired format keep their original rubric.
  const { back, next, nextMixed=false, builtin, saved={}, persist, onSolved, preview=false } = options;
  const answers=q.steps.map((s,i)=>{
    const previous=saved.answers?.[i];
    if(s.type==='choice') return typeof previous==='string' && s.options[Number(previous)] ? previous : '';
    return Array.from({length:width(s)},(_,j)=>Array.isArray(previous) && typeof previous[j]==='string' ? previous[j] : '');
  });
  const proofKey=builtin || JSON.stringify([q.topic,q.prompt,q.steps]);
  let verdict=certified(proofKey,saved) && saved.answers.length===q.steps.length ? q.steps.map(()=>true) : null;
  let state=verdict?'verified':'draft', revision=0;
  root.innerHTML='<section class="section"><div class="wrap trig-work"><nav class="crumbs"><a href="'+esc(back)+'">‹ '+(preview?w('חזרה לעריכה','Back to editing'):w('חזרה למאגר','Back to catalogue'))+'</a></nav>'+
    '<h1>'+esc(label(q.title))+'</h1><p class="lead">'+mathText(label(q.prompt))+'</p>'+
    (q.figure?'<div class="trig-figure" data-figure></div>':'')+
    '<form class="paper trig-form"><details><summary>'+w('סימונים וכתיבת תשובות','Notation and answer entry')+'</summary><p>'+
    w('במשולש ABC הצלעות a, b, c נמצאות מול A, B, C בהתאמה.','In triangle ABC, sides a, b and c are opposite A, B and C respectively.')+'</p><p>'+
    w('אפשר להזין שברים, π ושורשים. פונקציות כמו sin משתמשות ברדיאנים. לחישוב במעלות אפשר לכתוב','Enter fractions, π and square roots. Functions such as sin use radians. For degrees you can enter')+
    ' <bdi dir="ltr">sin(30°)</bdi>, <bdi dir="ltr">atand(1/2)</bdi>.</p><p><bdi dir="ltr">3/5 · sqrt(3) · pi/6</bdi></p></details>'+
    q.steps.map((s,i)=>stepHTML(s,i,answers[i],true)).join('')+
    '<button class="btn btn-primary" type="submit">'+w('בדקו פתרון','Check answers')+'</button> <span role="status" data-score></span></form>'+
    '<details class="lean-peek"><summary>'+w('דרך פתרון','Worked solution')+'</summary><p>'+mathText(label(q.worked))+'</p></details>'+
    '<div class="cta-row">'+(next?'<a class="btn btn-ghost" href="'+esc(next)+'">'+(nextMixed?w('לשאלות המשולבות','Open mixed questions'):w('לשאלה הבאה','Next exercise'))+'</a>':'')+
    (builtin && isStaff()?'<a class="btn btn-ghost" href="'+editorHref(builtin)+'">'+w('פתחו עותק בעורך השאלות','Open a copy in the question editor')+'</a>':'')+'</div></div></section>';
  if(q.figure) {
    showFigure(root.querySelector('[data-figure]'),q,{scope:'trig-practice-'+(builtin||q.topic),draft:preview});
  }
  function feedback() {
    root.querySelectorAll('[data-step]').forEach((el,i)=>{
      const rowOK=q.layout==='claim-reason' ? verdict?.[i-i%2] && verdict?.[i-i%2+1] :
        verdict?.[i] && (q.methodStep==null || verdict[q.methodStep]);
      el.dataset.result=!verdict?'':rowOK?'yes':!verdict[i]?'no':'';
      el.querySelector('[data-verdict]').textContent=rowOK?w('✓ נבדק ב־Lean','✓ Checked by Lean'):
        verdict && !verdict[i]?w('נדרשת תשובה נוספת או תיקון','Incomplete or incorrect'):'';
    });
    const score=root.querySelector('[data-score]');
    score.dataset.leanState=state;
    score.textContent=state==='checking'?w('Lean בודק במכשיר… בבדיקה הראשונה נטען הבודק.','Lean is checking on this device… The checker downloads on first use.'):
      state==='unavailable'?w('Lean לא השלים את הבדיקה. התשובות נשמרו. אפשר ללחוץ שוב על בדיקת הפתרון.','Lean could not finish. Your answers are kept. Check again to retry.'):
      state==='verified'?w('✓ התרגיל הושלם ב־Lean','✓ Exercise verified by Lean'):
      state==='rejected'?w('Lean מצא סעיפים לתיקון.','Lean found parts to revise.'):'';
    form.querySelector('[type=submit]').disabled=state==='checking';
  }
  const form=root.querySelector('form.trig-form');
  copyAnswerAfter(form, () => q.steps.map((step,i) =>
    proofLine(i+1, namedAnswer(label(step.ask), answerText(step,answers[i])), '')));
  form.oninput=e=>{
    const input=e.target;
    if (!input.hasAttribute('data-part')) return;
    const i=Number(input.dataset.part);
    if(input.type==='radio') answers[i]=input.value;
    else answers[i][Number(input.dataset.cell)]=input.value;
    const g=root.querySelector('[data-graph="'+i+'"]');
    if(g) g.innerHTML=graph(answers[i]);
    revision++; verdict=null; state='draft'; feedback();
    persist?.({answers,checked:false,solved:false,kernelProof:null});
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    const version=++revision, submission=structuredClone(answers);
    state='checking'; verdict=null; feedback();
    persist?.({answers:submission,checked:false,solved:false,kernelProof:null});
    try {
      const rows=await verify(guidedJob(q,submission),q.steps.map((s,i)=>correct(s,submission[i])));
      if(version!==revision || !form.isConnected)return;
      verdict=rows;
      const done=rows.every(Boolean);
      state=done?'verified':'rejected';
      persist?.({answers:submission,checked:true,solved:done,kernelProof:done?stamp(proofKey,submission):null});
      if(done)onSolved?.(submission);
    } catch {
      if(version!==revision || !form.isConnected)return;
      state='unavailable';
    }
    feedback();
  };
  feedback();
}

function answerText(step, answer) {
  if (step.type === 'choice') return answer === '' ? '' : label(step.options[Number(answer)]);
  if (!answer.some(value => value.trim())) return '';
  const values = answer.map(value => value.trim() || '…');
  if (step.type === 'graph') return values.filter((_,i) => i%2 === 0)
    .map((x,i) => '(' + x + ', ' + values[2*i+1] + ')').join(', ');
  return values.join(', ');
}

function proofClaimHTML(text) {
  const symbols = part => part.replace(/(?<![a-z])pi(?![a-z])/gi,'π').replace(/\bsqrt(?=\()/g,'√').replace(/\*/g,'·');
  if (text.includes('$')) return text.split(/(\$[^$\n]+\$)/g)
    .map(part => part.startsWith('$') ? mathText(part) : esc(symbols(part))).join('');
  return text.split('=').map(part => {
    const plain = symbols(part.trim());
    return /[א-ת]|[a-z]{4,}/i.test(plain)
      ? `<bdi dir="auto">${esc(plain)}</bdi>` : mathSpan(plain);
  }).join(' = ');
}

function questionFacts(q) {
  const prompt = label(q.prompt);
  // Split only at a sentence boundary. A one-sentence problem keeps all of
  // its qualifications and domain conditions together in the goal box.
  const boundary = /[.!?]\s+(?=(?:מצאו|חשבו|פתרו|קבעו|הוכיחו|כתבו|השתמשו|המירו|בטאו|באיזה|מה(?:ו|י|\s)|איזה|כמה|Find\b|Calculate\b|Determine\b|Solve\b|Write\b|Use\b|What\b|How\b|At what\b|Compute\b|Give\b))/i.exec(prompt);
  const opening = boundary ? prompt.slice(0,boundary.index).replace(/\$[^$]*\$/g,'') : '';
  const alreadyAsks = /(?:^|[\s,])(?:מצאו|חשבו|פתרו|קבעו|הוכיחו|כתבו|השתמשו|המירו|בטאו|פשטו|ציינו|תנו|הראו|הסבירו|שרטטו|Find\b|Calculate\b|Determine\b|Solve\b|Write\b|Use\b|Convert\b|Simplify\b|Show\b|Sketch\b|Give\b|Prove\b|What\b|How\b)/i.test(opening);
  const cut = boundary && !alreadyAsks ? boundary.index + 1 : 0;
  const goal = mathText(prompt.slice(cut).trim());
  const givens = cut ? mathText(prompt.slice(0,cut)) : '';
  return `<dl class="facts"><div class="fact-group goal"><dt>${w('צ״ל','Goal')}</dt><dd>${goal}</dd></div>
    ${givens ? `<div class="fact-group"><dt>${t('pp.given')}</dt><dd>${givens}</dd></div>` : ''}</dl>`;
}

function mountProofTable(root, q, {back, next, prev, position, nextMixed=false, builtin, saved={}, persist, onSolved, preview=false}) {
  const answers = proofAnswers(q,saved);
  const key = builtin || JSON.stringify([q.topic,q.prompt,q.steps,...(q.independent?[q.independent]:[])]);
  const count = q.steps.length / 2;
  const independent = builtin || q.independent;
  const workedNote = mathText(label(q.worked));
  // Paired questions created without an independent rubric have authored
  // reasons, but no supporting row numbers in their saved format.
  const guidedSolution = independent ? '' : workedTable(
    q.steps.filter((_,i) => i%2 === 0).map((step,i) => {
      const reason = q.steps[2*i+1];
      return {text:label(step.ask)+' = '+answerText(step,exampleAnswer(step)),reason:label(reason.options[reason.correct]),refs:[]};
    }),proofClaimHTML,name => name,workedNote);
  const complete = certified(key,saved) && saved.answers.length === q.steps.length;
  const partial = saved.rowCount;
  let checked = complete ? count : Number.isInteger(partial) && partial > 0 && partial < count &&
    saved.rowProof === stamp(key,answers.slice(0,partial*2)) ? partial : 0;
  let editing = checked, revision = 0, state = checked === count ? 'verified' : 'draft';
  const nextLabel = nextMixed ? w('לשאלות המשולבות','Open mixed questions') : t('pp.next');
  const backLabel = preview ? w('חזרה לעריכה','Back to editing') : builtin ? t('nav.trigonometry') : w('מאגר שאלות','Question bank');
  const pagerLink = (url,label,backward) => url
    ? `<a class="pager-btn" href="${esc(url)}" aria-label="${esc(label)}">${icon('chevron','dir'+(backward?' back':''))}</a>`
    : '<span class="pager-btn" aria-hidden="true"></span>';
  root.innerHTML = `<div class="pp trig-player"><div class="wrap">
    <div class="pp-bar"><nav class="crumbs"><a href="#/">${t('nav.home')}</a><span>/</span><a href="${esc(back)}">${backLabel}</a></nav>
      ${position ? `<div class="pager">${pagerLink(prev,t('pp.prev'),true)}<span>${t('pp.problemOf',position)}</span>${pagerLink(next,nextLabel,false)}</div>` : ''}</div>
    <div class="pp-grid">
      <section class="pp-problem"><header class="pp-head">${position?.group && position.n===position.m?`<p class="kicker">${w('שאלה בסגנון הבגרות','Bagrut-style problem')}</p>`:''}<h1>${esc(label(q.title))}</h1></header>
        ${q.figure ? `<div class="diagram-card paper" id="diagram" data-figure><button type="button" class="dg-pin" aria-label="${w('הצמדת הסרטוט','Pin diagram')}" aria-pressed="true">${icon('pin')}</button></div>` : ''}
        ${questionFacts(q)}
        ${position?.group && position.n===position.m?`<p>${position.levels.map(u=>examExample('trig',position.group,u)).join(' · ')}</p>`:''}
        ${independent ? '<div data-worked-slot></div>' : guidedSolution}
        ${builtin && isStaff()?`<a href="${editorHref(builtin)}">${w('פתחו עותק בעורך השאלות','Open a copy in the question editor')}</a>`:''}
      </section>
      <section class="pp-proof"><div class="notebook paper">
        <div class="nb-head"><h2>${t('pp.proof')}</h2></div>
        <div class="ptable"><table class="trig-proof"><caption class="sr">${w('טבלת טענה ונימוק','Claim-and-reason table')}</caption>
        <thead><tr><th scope="col">#</th><th scope="col">${t('pp.colClaim')}</th><th scope="col">${t('pp.colReason')}</th><th scope="col"><span class="sr">${w('עריכה','Edit')}</span></th></tr></thead><tbody id="rows"></tbody></table></div>
        <div id="solved" class="solved" hidden></div>
        <form class="composer trig-form" id="composer" autocomplete="off">
          <div data-controls></div>
          <details class="trig-notation"><summary>${w('איך מזינים ביטוי?','How do I enter an expression?')}</summary>
            <p>${w('אפשר להזין שברים, שורשים וזוויות. לדוגמה','Enter fractions, roots and angles. For example')} <bdi dir="ltr">3/5, sqrt(3), pi/6, sin(30°)</bdi>.</p>
            <p>${w('במשולש ABC הצלעות a, b, c נמצאות מול A, B, C בהתאמה.','In triangle ABC, sides a, b and c are opposite A, B and C respectively.')}</p></details>
          <div class="cmp-actions"><button type="button" class="btn btn-ghost btn-small" data-cancel hidden>${t('pp.cancel')}</button>
          <button type="submit" class="btn btn-primary">${icon('enter')} ${w('בדיקת שורה והוספה לטבלה','Check and add row')}</button></div>
        </form><p class="trig-feedback" role="status" data-score></p>
      </div></section></div></div></div>`;
  const $ = selector => root.querySelector(selector);
  const form = $('#composer'), rows = $('#rows'), score = $('[data-score]'), solved = $('#solved');
  if(!builtin && !q.independent)copyAnswerAfter($('.nb-head'), () => Array.from({length:count}, (_,row) => {
    const i = row*2;
    return proofLine(row+1, namedAnswer(label(q.steps[i].ask), answerText(q.steps[i],answers[i])),
      answerText(q.steps[i+1],answers[i+1]));
  }));
  if (q.figure) {
    const host = $('[data-figure]');
    showFigure(host,q,{scope:'trig-practice-'+(builtin || key),draft:preview});
    host.querySelector('.dg-pin').onclick = e => {
      const free = $('.pp').classList.toggle('dg-free');
      e.currentTarget.setAttribute('aria-pressed',String(!free));
    };
  }
  if(independent) {
    const spec=prepareSpec(builtin ? exerciseSpec(builtin,q) : q.independent,q);
    return mountIndependent(root,q,spec,{key,saved,persist,onSolved,next,format:mathText,formatClaim:proofClaimHTML,workedNote,translate:w});
  }
  function save() {
    persist?.({answers, rowDraftVersion:2, rowCount:checked, rowProof:checked > 0 ? stamp(key,answers.slice(0,checked*2)) : null,
      checked:checked===count, solved:checked===count, kernelProof:checked===count ? stamp(key,answers) : null});
  }
  function summary(step,answer) {
    if (step.type==='choice') return mathText(label(step.options[Number(answer)]));
    if (step.type==='graph') return `<div class="trig-graph" dir="ltr">${graph(answer)}</div>`;
    return `<bdi dir="ltr">${answer.map(esc).join(', ')}</bdi>`;
  }
  function drawRows() {
    rows.innerHTML = Array.from({length:checked},(_,row)=>{
      const i = row*2;
      return `<tr><th scope="row">${row+1}</th><td>${mathText(label(q.steps[i].ask))}<div>${summary(q.steps[i],answers[i])}</div></td>
        <td>${summary(q.steps[i+1],answers[i+1])}</td><td><button class="tool-btn" type="button" data-edit="${row}" aria-label="${w('עריכת שורה','Edit row')} ${row+1}">${icon('edit')}</button></td></tr>`;
    }).join('');
    solved.hidden = checked !== count;
    solved.innerHTML = solved.hidden ? '' : `${icon('check')} ${w('התרגיל הושלם ב־Lean','Exercise verified by Lean')} ${next ? `<a class="btn btn-ghost" href="${esc(next)}">${nextLabel}</a>` : ''}`;
  }
  function feedback(failed=[]) {
    score.dataset.leanState = state;
    const messages = {
      checking:w('Lean בודק את השורה במכשיר…','Lean is checking this row on your device…'),
      unavailable:w('Lean לא השלים את הבדיקה. השורה נשמרה ואפשר לנסות שוב.','Lean could not finish. Your row is saved. You can check it again.'),
      rejected:failed.length===2 ? w('בדקו את הטענה ואת הנימוק.','Check the claim and the reason.') :
        failed[0]===1 ? w('הנימוק שנבחר אינו מצדיק את הטענה.','The selected reason does not justify the claim.') :
        w('בדקו את התשובה בשדה הטענה.','Check the answer in the claim field.'),
      accepted:w('השורה נבדקה ב־Lean ונוספה לטבלה.','Lean verified the row and added it to the table.')
    };
    score.textContent = messages[state] || '';
    form.querySelector('[type=submit]').disabled = state==='checking';
    for (const [index,field] of [...form.querySelectorAll('[data-step]')].entries()) {
      field.dataset.result = state==='rejected' && failed.includes(index) ? 'no' : '';
    }
  }
  function showEditor(focus=false) {
    form.hidden = editing === count;
    if (!form.hidden) {
      const i = editing*2;
      $('[data-controls]').innerHTML = `<div class="cmp-head"><span class="cmp-row">${w('שורה','Row')} ${editing+1} / ${count}</span></div>
        <span class="cmp-label">${t('pp.colClaim')}</span>${stepHTML(q.steps[i],i,answers[i],false)}
        ${stepHTML(q.steps[i+1],i+1,answers[i+1],false)}`;
      $('[data-cancel]').hidden = editing >= checked;
      if (focus) form.querySelector('input')?.focus({preventScroll:true});
    } else if (focus) solved.querySelector('a')?.focus({preventScroll:true});
    feedback();
  }
  rows.onclick = event => {
    const button = event.target.closest('[data-edit]');
    if (!button) return;
    revision++; editing=Number(button.dataset.edit); state='draft'; showEditor(true);
  };
  $('[data-cancel]').onclick = () => {
    revision++; editing=checked; state=checked===count?'verified':'draft'; showEditor(true);
  };
  form.oninput = event => {
    const input = event.target;
    if (!input.hasAttribute('data-part')) return;
    const i = Number(input.dataset.part);
    if (input.type==='radio') answers[i] = input.value;
    else answers[i][Number(input.dataset.cell)] = input.value;
    const plot = form.querySelector('[data-graph]');
    if (plot) plot.innerHTML = graph(answers[Number(plot.dataset.graph)]);
    revision++; state='draft';
    if (checked > editing) { checked=editing; drawRows(); $('[data-cancel]').hidden=true; }
    save(); feedback();
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (editing >= count || state==='checking') return;
    const version = ++revision, upto=(editing+1)*2;
    const submission=structuredClone(answers.slice(0,upto)), steps=q.steps.slice(0,upto);
    state='checking'; feedback();
    try {
      const verdict = await verify(guidedJob({steps},submission),steps.map((s,i)=>correct(s,submission[i])));
      if (version !== revision || !form.isConnected) return;
      const firstWrong = verdict.indexOf(false);
      if (firstWrong >= 0) {
        editing=Math.floor(firstWrong/2); checked=Math.min(checked,editing); state='rejected'; save(); drawRows(); showEditor();
        feedback([0,1].filter(offset=>!verdict[editing*2+offset]));
        return;
      }
      checked=Math.max(checked,editing+1); editing=checked;
      state=checked===count?'verified':'accepted'; save(); drawRows(); showEditor(true);
      if (checked===count) onSolved?.(structuredClone(answers));
    } catch {
      if (version !== revision || !form.isConnected) return;
      state='unavailable'; feedback();
    }
  };
  drawRows(); showEditor();
}
