import temml from '../vendor/temml/temml.mjs';
import { getLang, esc } from './i18n.js';
import { numberValue } from './numeric-expression.js';
import { correct, width, editorHref } from './trig-practice-model.js?v=trig-kernel-1';
import { certified, guidedJob, stamp, verify } from './trig-lean.js';
import { isStaff } from './auth.js';
import { renderDiagram } from './diagram.js';
import { drawingFor } from './collection-proof.js';
import { diagramProblem, mountDiagramVariables } from './diagram-variables.js?v=diagram-symbols';

export const w = (he,en) => getLang() === 'he' ? he : en;
export const label = value => value?.[getLang()] || value?.he || '';
export function practiceStyles() {
  for (const file of ['../css/trig-practice.css','../vendor/temml/Temml-Local.css']) {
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
function practiceSteps(q,answers) {
  const fields=q.steps.map((s,i)=>stepHTML(s,i,answers[i],q.layout!=='claim-reason'));
  if(q.layout!=='claim-reason') return fields.join('');
  const rows=[];
  for(let i=0;i<fields.length;i+=2) rows.push(`<tr><th scope="row">${i/2+1}</th><td>${fields[i]}</td><td>${fields[i+1]}</td></tr>`);
  return `<table class="trig-proof"><caption>${w('טבלת טענה ונימוק','Claim-and-reason table')}</caption><thead><tr><th>#</th><th>${w('טענה','Claim')}</th><th>${w('נימוק','Reason')}</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}
export function mountPractice(root, q, { back, next, nextMixed=false, builtin, saved={}, persist, onSolved, preview=false }) {
  practiceStyles();
  document.title=label(q.title)+' · LEANgame';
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
    practiceSteps(q,answers)+
    '<button class="btn btn-primary" type="submit">'+w('בדקו פתרון','Check answers')+'</button> <span role="status" data-score></span></form>'+
    '<details class="lean-peek"><summary>'+w('דרך פתרון','Worked solution')+'</summary><p>'+mathText(label(q.worked))+'</p></details>'+
    '<div class="cta-row">'+(next?'<a class="btn btn-ghost" href="'+esc(next)+'">'+(nextMixed?w('לשאלות המשולבות','Open mixed questions'):w('לשאלה הבאה','Next exercise'))+'</a>':'')+
    (builtin && isStaff()?'<a class="btn btn-ghost" href="'+editorHref(builtin)+'">'+w('פתחו עותק בעורך השאלות','Open a copy in the question editor')+'</a>':'')+'</div></div></section>';
  if(q.figure) {
    const host=root.querySelector('[data-figure]'), drawing=drawingFor(q.figure);
    const diagram=renderDiagram(drawing,{label:esc(label(q.title)),animate:false,width:420,height:240});
    host.append(diagram.el);
    const givens=Array.isArray(q.figure.givens)?q.figure.givens.filter(s=>typeof s==='string'):[];
    const problem=diagramProblem(drawing,givens,q.prompt.he);
    mountDiagramVariables(host,diagram,problem,{scope:'trig-practice-'+(builtin||q.topic),draft:preview,proof:false});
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
