import { esc, L } from './i18n.js';

const map = '#/hs/analytic';
const units = ['3', '4', '5'];
const banks = new Map();
const word = (he, en) => L({he, en});
export const unitName = unit => word(unit + ' יח״ל', unit + ' units');
export const sourceHref = (unit, n) => map + '/originals/' + unit + (n ? '/' + n : '');

export function sourceLinks(selected) {
  return `<nav class="ag-actions" aria-label="${word('שאלות המקור לפי יחידות לימוד', 'Original questions by study units')}">${units.map(unit =>
    `<a class="tool-btn" href="${sourceHref(unit)}" ${unit === selected ? 'aria-current="page"' : ''}>${unitName(unit)}</a>`
  ).join('')}</nav>`;
}

export function loadSources(unit) {
  if (!units.includes(unit)) throw Error('Unknown analytic study unit');
  if (!banks.has(unit)) {
    const url = new URL('../../analytic/originals/' + unit + '.json', import.meta.url);
    banks.set(unit, fetch(url).then(response => {
      if (!response.ok) throw Error('Source questions unavailable');
      return response.json();
    }).catch(error => {
      banks.delete(unit);
      throw error;
    }));
  }
  return banks.get(unit);
}

export function showSourceList(host, unit, questions, isSolved) {
  const heading = word('שאלות המקור', 'Original questions') + ' · ' + unitName(unit);
  document.title = heading + ' · LEANgame';
  host.innerHTML = `<section class="wrap ag-page">
    <nav class="crumbs"><a href="${map}">${word('גיאומטריה אנליטית','Analytic geometry')}</a></nav>
    <h1>${heading}</h1>${sourceLinks(unit)}
    <ol class="ag-source-list">${questions.map(q =>
      `<li><a href="${sourceHref(unit, q.n)}" class="${isSolved(q) ? 'ag-done' : ''}">${esc(L(q.title))}</a></li>`
    ).join('')}</ol></section>`;
}

export function sourceGoal(q) {
  return `<p class="ag-source-goal"><strong>${word('הוכיחו','Prove')}</strong> · ${esc(L(q.goal))}</p>`;
}

// Some source editions name the same point differently. The mathematical
// answers and the exercise's saved progress are shared across those editions.
export function sourcePractice(exercise, original, unit) {
  const q = {...exercise, units:Number(unit), title:original.title, given:original.given, note:original.note ?? exercise.note};
  const names = original.pointNames;
  if (!names) return q;
  const rename = text => text.replace(/\b[A-Z]\b/g, point => names[point] || point);
  q.steps = q.steps.map(step => ({...step, label:typeof step.label === 'string'
    ? rename(step.label) : {he:rename(step.label.he), en:rename(step.label.en)}}));
  if (q.figure?.points) q.figure = {...q.figure, points:Object.fromEntries(
    Object.entries(q.figure.points).map(([name, xy]) => [names[name] || name, xy])
  )};
  return q;
}

export function sourceNav(unit, questions, q) {
  const index = questions.indexOf(q);
  const link = (label, href) => `<a class="tool-btn" href="${href}">${label}</a>`;
  return `<nav class="ag-actions" aria-label="${word('ניווט בשאלות המקור', 'Original question navigation')}">
    ${index > 0 ? link(word('השאלה הקודמת','Previous question'), sourceHref(unit,questions[index-1].n)) : ''}
    ${link(word('כל השאלות','All questions') + ' · ' + unitName(unit), sourceHref(unit))}
    ${index+1 < questions.length ? link(word('השאלה הבאה','Next question'), sourceHref(unit,questions[index+1].n)) : ''}
  </nav>`;
}
