import { esc, L, t } from './i18n.js';
import { studyPlan } from './study-plan.js';
import { glyph } from './icons.js';
import { TOPICS } from './data.js';
import { practiceTopics } from '../../curriculum/catalog.js?v=workbook-sequence-1';
import { journeyCompleted, progressKey, storageSlot } from './curriculum-credit.js?v=workbook-sequence-1';
import { writtenReview } from './curriculum-written.js?v=curriculum-review-2';

const word = (he, en) => L({he, en});
const level = n => t('cur.units', {n});
const home = '#/hs/practice';
const subjectHref = id => !id ? home : ['geometry','analytic','mixed'].includes(id) ? home + '/' + id : '#/hs/' + id;
const groupHref = (group, subject) => subjectHref(subject) + '/' + group.id.replace('-', '/');
const questionHref = (group, n, subject) => groupHref(group,subject) + '/' + n;
const draftKey = (group, n) => 'lg.curriculum-draft.' + group.id + '.' + storageSlot(group,n);
export const questionOrder = group => group.order || Array.from({length:group.count},(_,i)=>i+1);
export const selfCheckDraftKey = (group, n) => draftKey(group, n) + '.answers';
const subjectTitle = id => id === 'mixed' ? word('שאלות קצרות משולבות', 'Mixed short questions') :
  L(TOPICS.find(topic => topic.id === id)?.name);

function stagesFor(topics, unit) {
  // Preserve the catalogue order within each grade, with its mixed exam review last.
  return topics.filter(group => group.unit === unit).sort((a,b) =>
    parseInt(a.grade.en, 10) - parseInt(b.grade.en, 10) || Number(a.subject === 'mixed') - Number(b.subject === 'mixed'));
}

function stageCard(group, index, subject, records) {
  const name = L(group.name);
  const glyphName = TOPICS.find(topic => topic.id === group.subject)?.glyph || 'geometry';
  let firstDraft = 0, firstOpen = 0, finished = 0;
  const order=questionOrder(group);
  const pips = order.map((n,i) => {
    const position=i+1;
    const key=progressKey(group,n), record=records[key], verified=journeyCompleted(key,record);
    const review=writtenReview(selfCheckDraftKey(group,n));
    const done=verified || review.complete;
    let draft=Array.isArray(record?.entries) && record.entries.some(e=>e?.reason || (Array.isArray(e?.values)&&e.values.some(v=>typeof v==='string'&&v.trim())));
    try {
      draft ||= Boolean(review.text.trim() || localStorage.getItem(draftKey(group, n))?.trim() || localStorage.getItem(selfCheckDraftKey(group, n)));
    } catch { /* Drafts are optional. */ }
    if(done) finished++;
    else {
      if(!firstOpen) firstOpen=n;
      if(draft && !firstDraft) firstDraft=n;
    }
    const label = word('שאלה ' + position, 'Question ' + position) + ' · ' + name + (verified ? word(' · אומתה ב־Lean',' · Lean verified') : review.complete ? word(' · הושלמה בהשוואה עצמית',' · self-reviewed') : draft ? word(' · יש טיוטה', ' · saved draft') : '');
    return `<a class="pip${done?' done':draft?' has-draft':''}" href="${questionHref(group,n,subject)}" title="${esc(label)}" aria-label="${esc(label)}">${position}</a>`;
  }).join('');
  const count = word(`הושלמו ${finished} מתוך ${group.count}`,`${finished} of ${group.count} complete`);
  const grade = word('כיתה ', 'Grade ') + L(group.grade);
  return `<li class="stage is-open${finished===group.count?' is-done':''}" data-workbook-stage="${esc(group.id)}" style="--i:${index}">
    <span class="stage-node" aria-hidden="true">${index + 1}</span>
    <article class="stage-card"><div class="stage-glyph">${glyph(glyphName,'topic')}</div>
    <div class="stage-body" data-question-count="${esc(count)}"><span class="stage-label">${t('tp.stage',{n:index + 1})} · ${level(group.unit)}</span>
    <h3>${esc(name)}</h3>
    <p class="stage-blurb">${!subject ? esc(subjectTitle(group.subject)) + ' · ' : ''}${esc(grade)} · ${esc(word('שאלון ', 'Paper '))}<bdi>${esc(group.paper)}</bdi> · ${esc(count)}</p>
    <div class="stage-foot"><div class="pips">${pips}</div>
    <a class="btn btn-primary btn-small" href="${questionHref(group,firstDraft || firstOpen || order[0],subject)}">${firstDraft ? word('המשיכו מהטיוטה','Resume draft') : t(finished===group.count?'tp.review':finished?'tp.continue':'tp.start')}</a>
    <a class="wb-card" href="${groupHref(group,subject)}">${word('רשימת השאלות','Question list')}</a>
    ${group.examPracticeStart ? `<a href="${questionHref(group,group.examPracticeStart,subject)}">${word('שאלת הכנה','Warm-up')}</a>
    <a href="${questionHref(group,group.examPracticeStart+1,subject)}">${word('שאלה בסגנון הבגרות','Bagrut-style question')}</a>` : ''}</div>
    </div></article></li>`;
}

function unitJourneys(topics, unit, subject) {
  const levels = unit ? [unit] : [3,4,5];
  let records={};
  try { records=JSON.parse(localStorage.getItem('lg.progress'))||{}; } catch { /* Guests can still open every exercise. */ }
  return levels.map(n => {
    const groups = stagesFor(topics,n);
    if (!groups.length) return '';
    const count = groups.reduce((sum,group) => sum + group.count, 0);
    return `<section class="wb-level"><p class="wb-track-title">${level(n)} <small>${t('tp.problems',{n:count})}</small></p>
      ${subject ? '' : studyPlan(n)}
      <ol class="journey in wb-journey" aria-label="${esc(t('tp.journey') + ' · ' + level(n))}">${groups.map((group,index) => stageCard(group,index,subject,records)).join('')}</ol></section>`;
  }).join('');
}

function nextStage(group, subject) {
  const stages = stagesFor(practiceTopics.filter(g => !subject || g.subject === subject), group.unit);
  return stages[stages.findIndex(stage => stage.id === group.id) + 1];
}

export { home, subjectHref, subjectTitle, groupHref, questionHref, draftKey, unitJourneys, nextStage };
