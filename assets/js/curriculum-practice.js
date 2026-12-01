import { esc, L, t } from './i18n.js';
import { TOPICS } from './data.js';
import { practiceTopics } from '../../curriculum/catalog.js';

const home = '#/hs/practice';
const unitBooks = new Map();
const word = (he, en) => L({he, en});
const bankTitle = () => word('תרגול לפי תוכנית הלימודים', 'Curriculum practice');
const units = n => t('cur.units', {n});
const groupHref = group => home + '/' + group.id.replace('-', '/');
const questionHref = (group, n) => groupHref(group) + '/' + n;
const subjectTitle = id => id === 'mixed' ? word('שאלות קצרות משולבות', 'Mixed short questions') :
  L(TOPICS.find(topic => topic.id === id)?.name);
const subjectHref = id => ['geometry','analytic','mixed'].includes(id) ? home + '/' + id : '#/hs/' + id;
const link = (href, label) => `<a href="${esc(href)}">${esc(label)}</a>`;

function renderText(text) {
  return text.split('`').map((part, i) => i % 2
    ? `<bdi dir="ltr" class="wb-math">${esc(part)}</bdi>` : esc(part)).join('');
}

function breadcrumbs(links) {
  return `<nav class="crumbs" aria-label="${word('ניווט','Navigation')}">${links.join('<span aria-hidden="true">/</span>')}</nav>`;
}

function catalogPage(subject, unit, topics) {
  const base = subject ? subjectHref(subject) : home;
  const available = [...new Set(topics.map(group => group.unit))].sort();
  const visible = topics.filter(group => !unit || group.unit === unit);
  const title = subject ? subjectTitle(subject) : bankTitle();
  document.title = title + ' · LEANgame';
  const crumbs = [link('#/', t('nav.home'))];
  if (subject) crumbs.push(link(home, bankTitle()));
  return `<section class="wrap wb-page">${breadcrumbs(crumbs)}
    <h1>${esc(title)}</h1>
    <nav class="tabs wb-filters" aria-label="${t('cur.filter')}">${[null, ...available].map(n =>
      `<a class="tab" href="${base}${n ? '/' + n : ''}" aria-current="${n === unit ? 'page' : 'false'}">${n ? units(n) : t('cur.allLevels')}</a>`).join('')}</nav>
    ${available.filter(n => !unit || unit === n).map(n => `<section class="wb-level"><h2>${units(n)} <small>${t('tp.problems', {n: visible.filter(g => g.unit === n).reduce((count, g) => count + g.count, 0)})}</small></h2>
      <ul class="wb-grid">${visible.filter(g => g.unit === n).map(g => `<li><a class="paper wb-card" href="${groupHref(g)}">
        <strong>${esc(L(g.name))}</strong><span>${esc(word('שאלון ','Paper ') + g.paper)} · ${t('tp.problems', {n: g.count})}</span>
      </a></li>`).join('')}</ul></section>`).join('')}
  </section>`;
}

async function loadUnit(unit) {
  if (!unitBooks.has(unit)) {
    const response = await fetch(new URL('../../curriculum/' + unit + '.json', import.meta.url));
    if (!response.ok) throw new Error('Workbook could not be loaded');
    unitBooks.set(unit, await response.json());
  }
  return unitBooks.get(unit);
}

function references(group) {
  return `<details class="lean-peek wb-sources"><summary>${word('מקורות משרד החינוך', 'Ministry of Education sources')}</summary><ul>${L(group.sources).map(ref =>
    `<li><a href="${esc(ref.url)}" target="_blank" rel="noopener">${esc(ref.label)}</a></li>`).join('')}</ul></details>`;
}

function groupCrumbs(meta) {
  return [link(home, bankTitle()), link(subjectHref(meta.subject) + '/' + meta.unit, subjectTitle(meta.subject) + ' · ' + units(meta.unit))];
}

function groupPage(meta, group) {
  const title = L(meta.name);
  document.title = title + ' · LEANgame';
  return `<section class="wrap wb-page">${breadcrumbs(groupCrumbs(meta))}<h1>${esc(title)}</h1>
    <p class="wb-meta">${units(meta.unit)} · ${word('כיתה ', 'Grade ') + esc(L(meta.grade))} · ${word('שאלון ', 'Paper ') + esc(meta.paper)}</p>
    <ol class="wb-questions">${group.questions.map((q, i) =>
      `<li><a href="${questionHref(meta, i+1)}">${renderText(L(q.prompt))}</a></li>`).join('')}</ol>
    ${references(group)}</section>`;
}

function questionPage(host, meta, group, n) {
  const q = group.questions[n-1];
  const title = t('tp.problems', {n:meta.count});
  const heading = word('שאלה ' + n + ' מתוך ' + meta.count, 'Question ' + n + ' of ' + meta.count);
  document.title = heading + ' · ' + L(meta.name) + ' · LEANgame';
  const crumbs = [...groupCrumbs(meta), link(groupHref(meta), L(meta.name))];
  host.innerHTML = `<section class="wrap wb-page">${breadcrumbs(crumbs)}
    <article class="paper wb-sheet"><header><p class="wb-meta">${esc(L(meta.name))} · ${units(meta.unit)}</p><h1>${heading}</h1></header>
    ${group.note ? `<p class="wb-note">${renderText(L(group.note))}</p>` : ''}
    <p class="wb-prompt">${renderText(L(q.prompt))}</p>
    ${q.diagram ? `<img class="wb-graph" src="${new URL('../../curriculum/tank-volume.svg', import.meta.url)}" alt="${esc(L(q.diagram))}" width="540" height="270">` : ''}
    ${meta.id === '4-normal' ? zTable() : ''}
    <label class="wb-label" for="wbDraft">${word('טיוטת הפתרון שלי', 'My solution draft')}</label>
    <textarea id="wbDraft" rows="4" dir="auto" aria-describedby="wbMode"></textarea>
    <p class="wb-meta" id="wbMode">${word('תרגול בבדיקה עצמית. אפשר להשוות את הטיוטה לפתרון המוסבר.', 'Self-check practice. Compare your draft with the worked solution.')}</p>
    <details class="lean-peek wb-solution"><summary>${word('פתרון מוסבר','Worked solution')}</summary><p>${renderText(L(q.solution))}</p></details>
    </article>
    <nav class="wb-pager" aria-label="${word('מעבר בין שאלות','Question navigation')}">
    ${n > 1 ? link(questionHref(meta,n-1),word('השאלה הקודמת','Previous question')) : ''}
    ${link(groupHref(meta),title)}
    ${n < meta.count ? link(questionHref(meta,n+1),word('השאלה הבאה','Next question')) : ''}
    </nav>${references(group)}</section>`;
  const field = host.querySelector('#wbDraft');
  const key = 'lg.curriculum-draft.' + meta.id + '.' + n;
  try { field.value = localStorage.getItem(key) || ''; } catch { /* Storage may be unavailable. */ }
  field.oninput = () => {
    try {
      if (field.value) localStorage.setItem(key, field.value);
      else localStorage.removeItem(key);
    } catch { /* The answer remains editable in memory. */ }
  };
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

export async function mountPracticeBank(host, parts, active) {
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
  if (!active()) return;
  if (n) questionPage(host, group, book[group.id], n);
  else host.innerHTML = groupPage(group, book[group.id]);
}
