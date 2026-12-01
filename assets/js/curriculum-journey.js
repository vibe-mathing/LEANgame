import { esc, L, t } from './i18n.js';
import { glyph } from './icons.js';
import { TOPICS } from './data.js';
import { practiceTopics } from '../../curriculum/catalog.js';

const word = (he, en) => L({he, en});
const level = n => t('cur.units', {n});
const home = '#/hs/practice';
const subjectHref = id => !id ? home : ['geometry','analytic','mixed'].includes(id) ? home + '/' + id : '#/hs/' + id;
const groupHref = (group, subject) => subjectHref(subject) + '/' + group.id.replace('-', '/');
const questionHref = (group, n, subject) => groupHref(group,subject) + '/' + n;
const draftKey = (group, n) => 'lg.curriculum-draft.' + group.id + '.' + n;
const subjectTitle = id => id === 'mixed' ? word('שאלות קצרות משולבות', 'Mixed short questions') :
  L(TOPICS.find(topic => topic.id === id)?.name);

function stagesFor(topics, unit) {
  // Preserve the catalogue order within each grade, with its mixed exam review last.
  return topics.filter(group => group.unit === unit).sort((a,b) =>
    parseInt(a.grade.en, 10) - parseInt(b.grade.en, 10) || Number(a.subject === 'mixed') - Number(b.subject === 'mixed'));
}

function stageCard(group, index, subject) {
  const name = L(group.name);
  const glyphName = TOPICS.find(topic => topic.id === group.subject)?.glyph || 'geometry';
  let firstDraft = 0;
  const pips = Array.from({length: group.count}, (_, i) => {
    const n = i + 1;
    let draft = false;
    try { draft = Boolean(localStorage.getItem(draftKey(group, n))?.trim()); } catch { /* Drafts are optional. */ }
    if (draft && !firstDraft) firstDraft = n;
    const label = word('שאלה ' + n, 'Question ' + n) + ' · ' + name + (draft ? word(' · יש טיוטה', ' · saved draft') : '');
    return `<a class="pip${draft ? ' has-draft' : ''}" href="${questionHref(group,n,subject)}" title="${esc(label)}" aria-label="${esc(label)}">${n}</a>`;
  }).join('');
  const count = t('tp.problems', {n: group.count});
  const grade = word('כיתה ', 'Grade ') + L(group.grade);
  return `<li class="stage is-open" data-workbook-stage="${esc(group.id)}" style="--i:${index}">
    <span class="stage-node" aria-hidden="true">${index + 1}</span>
    <article class="stage-card"><div class="stage-glyph">${glyph(glyphName,'topic')}</div>
    <div class="stage-body" data-question-count="${esc(count)}"><span class="stage-label">${t('tp.stage',{n:index + 1})} · ${level(group.unit)}</span>
    <h3>${esc(name)}</h3>
    <p class="stage-blurb">${!subject ? esc(subjectTitle(group.subject)) + ' · ' : ''}${esc(grade)} · ${esc(word('שאלון ', 'Paper '))}<bdi>${esc(group.paper)}</bdi></p>
    <div class="stage-foot"><div class="pips">${pips}</div>
    <a class="btn btn-primary btn-small" href="${questionHref(group,firstDraft || 1,subject)}">${firstDraft ? word('המשיכו מהטיוטה','Resume draft') : t('tp.start')}</a>
    <a class="wb-card" href="${groupHref(group,subject)}">${word('רשימת השאלות','Question list')}</a></div>
    </div></article></li>`;
}

function unitJourneys(topics, unit, subject) {
  const levels = unit ? [unit] : [3,4,5];
  return levels.map(n => {
    const groups = stagesFor(topics,n);
    if (!groups.length) return '';
    const count = groups.reduce((sum,group) => sum + group.count, 0);
    return `<section class="wb-level"><p class="wb-track-title">${level(n)} <small>${t('tp.problems',{n:count})}</small></p>
      <ol class="journey in wb-journey" aria-label="${esc(t('tp.journey') + ' · ' + level(n))}">${groups.map((group,index) => stageCard(group,index,subject)).join('')}</ol></section>`;
  }).join('');
}

function nextStage(group, subject) {
  const stages = stagesFor(practiceTopics.filter(g => !subject || g.subject === subject), group.unit);
  return stages[stages.findIndex(stage => stage.id === group.id) + 1];
}

export { home, subjectHref, subjectTitle, groupHref, questionHref, draftKey, unitJourneys, nextStage };
