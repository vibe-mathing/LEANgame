import { esc, L, t } from './i18n.js';
import { copyAnswerAfter, fieldAnswer, namedAnswer, proofLine } from './copy-answer.js';
import { warmup, writtenGuidance } from './study-plan.js';
import { practiceTopics } from '../../curriculum/catalog.js?v=workbook-sequence-1';
import { home, groupHref, questionHref, questionOrder, draftKey, selfCheckDraftKey, subjectHref, subjectTitle, unitJourneys, nextStage } from './curriculum-journey.js?v=workbook-sequence-1';
import { mountSelfCheck } from './curriculum-self-check.js?v=workbook-sequence-1';
import { bindComparison, writtenReview } from './curriculum-written.js?v=curriculum-review-2';
import { completed, progressKey } from './curriculum-credit.js?v=workbook-sequence-1';
import { mountCurriculumPlayer } from './curriculum-player.js?v=workbook-sequence-1';

const unitBooks = new Map();
const word = (he, en) => L({he, en});
const bankTitle = () => word('תרגול לפי תוכנית הלימודים', 'Curriculum practice');
const units = n => t('cur.units', {n});
const link = (href, label) => `<a href="${esc(href)}">${esc(label)}</a>`;

function renderText(text) {
  return text.split('`').map((part, i) => i % 2
    ? `<bdi dir="ltr" class="wb-math">${esc(part)}</bdi>` : esc(part)).join('');
}

function workbookImage(image) {
  const url = new URL('../../curriculum/' + image.file, import.meta.url);
  return `<img class="wb-graph" src="${esc(url.href)}" alt="${esc(L(image.alt))}" width="540" height="270">`;
}

function cubePlan(rows) {
  const labels = rows.map((_,i)=>i===0 ? word('חזית','Front') : i===rows.length-1 ? word('עורף','Back') : word('שורה ','Row ')+(i+1));
  return `<div class="wb-table"><table dir="ltr"><caption>${word('גובהי הערמות, משמאל לימין','Stack heights, left to right')}</caption>
    <tbody>${rows.map((row,i) => `<tr><th scope="row">${labels[i]}</th>${row.map(h => `<td>${esc(h)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function breadcrumbs(links) {
  return `<nav class="crumbs" aria-label="${word('ניווט','Navigation')}">${links.join('<span aria-hidden="true">/</span>')}</nav>`;
}

function catalogPage(subject, unit, topics) {
  const base = subject ? subjectHref(subject) : home;
  const available = [...new Set(topics.map(group => group.unit))].sort();
  const title = subject ? subjectTitle(subject) : bankTitle();
  document.title = title + ' · LEANgame';
  const crumbs = [link('#/hs', t('nav.allSubjects'))];
  if (subject) crumbs.push(link(home, bankTitle()));
  return `<section class="wrap wb-page">${breadcrumbs(crumbs)}
    <h1>${esc(title)}</h1>
    <nav class="tabs wb-filters" aria-label="${t('cur.filter')}">${[null, ...available].map(n =>
      `<a class="tab" href="${base}${n ? '/' + n : ''}" aria-current="${n === unit ? 'page' : 'false'}">${n ? units(n) : t('cur.allLevels')}</a>`).join('')}</nav>
    <h2 class="h2 wb-journey-heading">${t('tp.journey')}</h2>${unitJourneys(topics, unit, subject)}
  </section>`;
}

async function loadUnit(unit) {
  if (!unitBooks.has(unit)) {
    const response = await fetch(new URL('../../curriculum/' + unit + '.json?v=workbook-sequence-1', import.meta.url));
    if (!response.ok) throw new Error('Workbook could not be loaded');
    unitBooks.set(unit, await response.json());
  }
  return unitBooks.get(unit);
}

function references(group) {
  return `<details class="lean-peek wb-sources"><summary>${word('מקורות משרד החינוך', 'Ministry of Education sources')}</summary><ul>${L(group.sources).map(ref =>
    `<li><a href="${esc(ref.url)}" target="_blank" rel="noopener">${esc(ref.label)}</a></li>`).join('')}</ul></details>`;
}

function groupCrumbs(meta, subject) {
  return [link('#/hs', t('nav.allSubjects')), link(subjectHref(subject) + '/' + meta.unit,
    (subject ? subjectTitle(subject) : t('tp.journey')) + ' · ' + units(meta.unit))];
}

function preparationLinks(meta, group, subject) {
  const prep = group.examPreparation;
  const numbers = [meta.examPracticeStart, ...prep.questions];
  return `<details class="lean-peek wb-preparation"><summary>${word('תרגילי הכנה לשאלה זו','Practice for this question')}</summary>
    <p>${esc(L(prep))}</p><ul>${numbers.map(n => {
      const position=questionOrder(meta).indexOf(n)+1;
      const label = word('שאלה ' + position, 'Question ' + position);
      return `<li><a href="${esc(questionHref(meta,n,subject))}">${label} · ${renderText(L(group.questions[n-1].prompt))}</a></li>`;
    }).join('')}</ul></details>`;
}

function groupPage(meta, group, subject, progress) {
  const title = L(meta.name);
  document.title = title + ' · LEANgame';
  return `<section class="wrap wb-page">${breadcrumbs(groupCrumbs(meta,subject))}<h1>${esc(title)}</h1>
    <p class="wb-meta">${units(meta.unit)} · ${word('כיתה ', 'Grade ') + esc(L(meta.grade))} · ${word('שאלון ', 'Paper ') + esc(meta.paper)}</p>
    <ol class="wb-questions">${questionOrder(meta).map(n => {
      const q=group.questions[n-1],key=progressKey(meta,n);
      const verified = completed(key, q.proof, progress(key));
      const reviewed = q.writtenReason && writtenReview(selfCheckDraftKey(meta, n)).complete;
      const mark = verified ? word('✓ אומת ב־Lean', '✓ Lean verified') : reviewed ? word('הושלם בהשוואה עצמית', 'Self-reviewed') : '';
      return `<li><a href="${questionHref(meta,n,subject)}">${renderText(L(q.prompt))}${mark ? ` <small class="wb-complete">(${mark})</small>` : ''}</a></li>`;
    }).join('')}</ol>
    ${references(group)}</section>`;
}

function questionPage(host, meta, group, n, subject, context) {
  const q = group.questions[n-1];
  const order=questionOrder(meta), index=order.indexOf(n), position=index+1;
  const next = position === meta.count ? nextStage(meta,subject) : null;
  const title = t('tp.problems', {n:meta.count});
  const heading = word('שאלה ' + position + ' מתוך ' + meta.count, 'Question ' + position + ' of ' + meta.count);
  const examPair = n >= meta.examPracticeStart && group.examExample;
  const examLabel = n === meta.examPracticeStart ? word('שאלת הכנה','Warm-up') : word('שאלה בסגנון הבגרות','Bagrut-style question');
  document.title = heading + ' · ' + L(meta.name) + ' · LEANgame';
  const crumbs = [...groupCrumbs(meta,subject), link(groupHref(meta,subject), L(meta.name))];
  host.innerHTML = `<section class="wrap wb-page">${breadcrumbs(crumbs)}
    <article class="paper wb-sheet"><header><p class="wb-meta">${esc(L(meta.name))} · ${units(meta.unit)}</p><h1>${heading}${examPair ? ' · ' + examLabel : ''}</h1></header>
    ${group.note && !q.cubePlan && !(examPair && meta.id === '4-normal') ? `<p class="wb-note">${renderText(L(group.note))}</p>` : ''}
    ${warmup(meta.id,n)}
    <p class="wb-prompt">${L(q.prompt).split('\n').map(renderText).join('<br>')}</p>
    ${q.cubePlan ? cubePlan(q.cubePlan) : ''}
    ${q.image ? workbookImage(q.image) : q.diagram ? workbookImage({file:'tank-volume.svg',alt:q.diagram}) : ''}
    ${!examPair && group.referenceImage ? workbookImage(group.referenceImage) : ''}
    ${meta.id === '4-normal' && !examPair ? zTable() : ''}
    ${n === meta.examPracticeStart + 1 && group.examPreparation ? preparationLinks(meta,group,subject) : ''}
    ${writtenGuidance(meta.id)}
    ${q.writtenReason ? `<section class="wb-self-check" aria-label="${word('תשובה סופית','Final answer')}"></section>
    <section class="wb-written">
      <label class="wb-label" for="wbReason">${word('הנימוק שלי','My reasoning')}</label>
      <p id="wbReasonHelp">${word('הסבירו במילים שלכם איך הגעתם לתשובה. אחר כך פתחו את הנימוק לדוגמה והשוו בעצמכם.', 'Explain in your own words how you reached your answer. Then open the example and compare it with yours.')}</p>
      <textarea id="wbReason" rows="4" dir="auto" aria-describedby="wbReasonHelp"></textarea>
      <div data-written-ai></div>
      <details class="lean-peek wb-solution wb-comparison"><summary>${word('הצגת נימוק לדוגמה להשוואה', 'Show example reasoning to compare')}</summary>
        <p>${renderText(L(q.writtenReason === true ? q.solution : q.writtenReason))}</p>
        ${q.solutionImage ? workbookImage(q.solutionImage) : ''}
        <button type="button" class="btn btn-ghost">${word('השוויתי את הנימוקים', 'I compared the explanations')}</button></details>
      <p class="wb-verdict" role="status" aria-live="polite"></p>
    </section>
    <details class="lean-peek wb-optional-proof"><summary>${word('תרגול נוסף · טבלת הוכחה ב־Lean', 'Optional practice · Lean proof table')}</summary><div id="wbProof"></div></details>` :
    `<details class="lean-peek wb-quick-check"><summary>${word('בדיקה עצמית של התשובה','Quick answer check')}</summary>
      <section class="wb-self-check" aria-label="${word('בדיקה עצמית','Self-check')}"></section>
    </details>
    <div id="wbProof"></div>`}
    <details class="lean-peek wb-scratch"><summary>${word('טיוטה חופשית','Scratch work')}</summary><label class="wb-label" for="wbDraft">${word('החישובים שלי','My working')}</label><textarea id="wbDraft" rows="4" dir="auto"></textarea></details>
    ${q.writtenReason ? '' : `<details class="lean-peek wb-solution"><summary>${word('פתרון מוסבר','Worked solution')}</summary><p>${renderText(L(q.solution))}</p></details>`}
    </article>
    <nav class="wb-pager" aria-label="${word('מעבר בין שאלות','Question navigation')}">
    ${index > 0 ? link(questionHref(meta,order[index-1],subject),word('השאלה הקודמת','Previous question')) : ''}
    ${link(groupHref(meta,subject),title)}
    ${position < meta.count ? link(questionHref(meta,order[index+1],subject),word('השאלה הבאה','Next question')) :
      next ? link(questionHref(next,questionOrder(next)[0],subject),word('לשלב הבא · ','Next stage · ') + L(next.name)) :
      link(subjectHref(subject) + '/' + meta.unit,t('tp.journey'))}
    </nav>${examPair ? examReference(examPair) : ''}${references(group)}</section>`;
  const field = host.querySelector('#wbDraft');
  copyAnswerAfter(field.closest('details'), () => {
    const lines = Array.from(host.querySelectorAll('.wb-self-check [data-answer], #wbOpenAnswer'), el =>
      namedAnswer(el.labels[0].textContent.trim(), fieldAnswer(el)));
    lines.push(namedAnswer(word('הנימוק שלי','My reasoning'), fieldAnswer(host.querySelector('#wbReason, .wb-review textarea'))));
    host.querySelectorAll('.wb-proof tbody tr').forEach((tr,i) => {
      const values = Array.from(tr.querySelectorAll('[data-value]'), fieldAnswer);
      const value = values.some(Boolean) ? values.map(v => v || '…').join(', ') : '';
      const reason = fieldAnswer(tr.querySelector('[data-reason]'));
      if (value || reason) lines.push(proofLine(i+1,
        namedAnswer(tr.querySelector('.wb-row-label bdi').textContent, value), reason, q.proof[i].from));
    });
    lines.push(namedAnswer(word('החישובים שלי','My working'), fieldAnswer(field)));
    return lines;
  });
  const key = draftKey(meta, n);
  const quickCheck = host.querySelector('.wb-quick-check');
  const answerKey = selfCheckDraftKey(meta, n);
  if (quickCheck) {
    try { quickCheck.open = !!localStorage.getItem(answerKey); } catch { /* Drafts are optional. */ }
  }
  const onFinalAnswer = q.writtenReason ? bindComparison(host.querySelector('.wb-written'), answerKey) : undefined;
  if (q.writtenReason) {
    const panel = host.querySelector('[data-written-ai]'), reason = host.querySelector('#wbReason');
    import('./ai-review.js').then(m => m.mountReviewAnswer(panel, meta.id, n, reason)).catch(() => {});
  }
  mountSelfCheck(host.querySelector('.wb-self-check'), meta.id, n, answerKey, onFinalAnswer);
  try { field.value = localStorage.getItem(key) || ''; } catch { /* Storage may be unavailable. */ }
  field.closest('details').open=!!field.value;
  field.oninput = () => {
    try {
      if (field.value) localStorage.setItem(key, field.value);
      else localStorage.removeItem(key);
    } catch { /* The answer remains editable in memory. */ }
  };
  mountCurriculumPlayer(host.querySelector('#wbProof'),meta,group,n,context);
  if(meta.revised?.includes(n)) {
    import('./curriculum-previous.js').then(m=>{
      if(context.active())m.showPreviousWork(field.closest('article'),meta,n,context.progress);
    });
  }
}

function examReference(ref) {
  const sitting = ref.sitting === 1 ? word('חורף','Winter') : word('קיץ מועד א׳','Summer A');
  const label = word('שאלה מבחינה באותו נושא', 'Past exam question on this topic');
  return `<p class="wb-sources"><a href="${esc(ref.url)}" target="_blank" rel="noopener">${label} · <bdi>${esc(ref.paper)}</bdi> · ${sitting} ${esc(ref.year)} · ${word('שאלה','Q')} <bdi>${esc(ref.question)}</bdi></a></p>`;
}

function zTable() {
  // Selected entries from page 4 of the Ministry's four-unit formula sheet.
  const samples = [
    ['−1.50','0.0670'], ['−1.40','0.0810'], ['−1.25','0.1060'], ['−1.00','0.1590'],
    ['−0.75','0.2270'], ['−0.50','0.3080'], ['0.00','0.5000'], ['0.50','0.6920'],
    ['0.75','0.7730'], ['1.00','0.8410'], ['1.25','0.8940'], ['1.40','0.9190'], ['1.50','0.9330'],
  ];
  return `<details class="lean-peek wb-table"><summary>${word('פתיחת טבלת Z לתרגיל', 'Open the Z table for this exercise')}</summary>
    <table dir="ltr"><thead><tr><th scope="col">z</th><th scope="col">Φ(z)</th></tr></thead>
    <tbody>${samples.map(([z,p]) => `<tr><th scope="row">${z}</th><td>${p}</td></tr>`).join('')}</tbody></table></details>`;
}

export async function mountPracticeBank(host, parts, context) {
  let subject = parts[1] === 'practice' ? null : parts[1];
  const path = parts.slice(2);
  if (!subject && ['geometry','analytic','mixed'].includes(path[0])) subject = path.shift();
  const topics = practiceTopics.filter(group => !subject || group.subject === subject);
  const unit = path.length && /^[345]$/.test(path[0]) ? Number(path.shift()) : null;
  if (!path.length && topics.some(g => !unit || g.unit === unit)) {
    host.innerHTML = catalogPage(subject, unit, topics);
    return;
  }
  const groupId = path[0];
  const group = topics.find(g => unit && g.id === unit + '-' + groupId);
  const n = path.length === 2 ? Number(path[1]) : null;
  if (!group || path.length > 2 || (path.length === 2 && (!Number.isInteger(n) || String(n) !== path[1] || n < 1 || n > group.count))) {
    host.innerHTML = `<section class="wrap wb-page"><h1>${word('עמוד התרגול לא נמצא','Practice page not found')}</h1>${link(home,bankTitle())}</section>`;
    return;
  }
  host.innerHTML = `<p class="wrap wb-page" role="status">${word('טוען שאלות…','Loading questions…')}</p>`;
  const book = await loadUnit(unit);
  if (!context.active()) return;
  if (n) questionPage(host, group, book[group.id], n, subject, context);
  else host.innerHTML = groupPage(group, book[group.id], subject, context.progress);
}
