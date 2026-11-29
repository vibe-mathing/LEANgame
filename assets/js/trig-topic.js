import { L, esc, mathSpan, rich, t } from './i18n.js';
import { TRIG_QUESTIONS } from './trig-questions.js';
import { fmtClaim, parseClaim } from './geo.js';
import { topics } from './trig-catalog.js';
import { practiceHref } from './trig-practice-model.js';

const word = (he, en) => L({ he, en });
const levels = [3, 4, 5];
export const trigRoot = '#/hs/trigonometry';
export const trigList = level => TRIG_QUESTIONS.filter(q => !level || q.units.includes(level));
export const trigMap = level => level ? `${trigRoot}/${level}` : trigRoot;
export const trigHref = (level, q) => `${trigRoot}/${level || 'all'}/${encodeURIComponent(q.key)}`;

export function trigRoute(parts) {
  const level = levels.includes(Number(parts[2])) ? Number(parts[2]) : null;
  if (parts[3] === 'practice' && parts[4]) return {name:'trigPractice',trig:true,level,id:parts[4]};
  const problem = parts[3] && trigList(level).find(q => q.key === parts[3]);
  return problem ? { name: 'problem', trig: true, level, problem, stage: 'L11', n: problem.n }
    : { name: 'trigonometry', level, topic:parts[3] === 'topic' ? parts[4] : null };
}

export function viewTrig(level, isSolved, saved = {}, selectedTopic) {
  const questions = trigList(level);
  const units = n => t('cur.units', { n });
  const bagrut = (location.pathname.startsWith('/website/') ? '../bagrut/' : 'https://vibe-mathing.github.io/bagrut/') + '#/trigonometry';
  return `<section class="topic-hero"><div class="wrap">
    <nav class="crumbs"><a href="#/">${t('nav.home')}</a><span>/</span>${word('תיכון', 'High school')}</nav>
    <h1 class="display">${t('nav.trigonometry')}</h1>
    <p class="lead">${word('בחרו נושא ופתרו תרגילים. אפשר גם לתרגל הוכחות בטבלת טענה ונימוק.', 'Choose a topic to solve exercises, or practise proofs in a claim-and-reason table.')}</p>
    <a class="btn btn-ghost" href="${bagrut}">${word('לשאלות הטריגונומטריה בבגרויות', 'Trigonometry in Bagrut exams')}</a>
  </div></section>
  <section class="section"><div class="wrap"><div class="section-head compact">
    <h2 class="h2">${word('תרגול לפי נושא', 'Practice by topic')}</h2>
    <nav class="tabs trig-levels" aria-label="${t('cur.filter')}">${[null, ...levels].map(n => `<a class="tab" aria-current="${level === n ? 'page' : 'false'}" href="${trigMap(n)}">${n ? units(n) : t('cur.allLevels')}</a>`).join('')}</nav>
  </div><div class="catalog">${topics.filter(topic=>!level || topic.units.includes(level)).map(topic=>`<details class="reason-card" data-topic-id="${topic.id}" ${topic.id===selectedTopic?'open':''}>
    <summary>${esc(L(topic.title))} <small>${topic.items.filter(q=>saved['trig-'+q.id]?.solved).length}/${topic.items.length}</small></summary>
    <ol>${topic.items.map(q=>`<li><a href="${practiceHref(q.id,level)}">${esc(L(q.title))}${saved['trig-'+q.id]?.solved?' ✓':''}</a></li>`).join('')}</ol></details>`).join('')}</div>
  </div></section><section class="section"><div class="wrap"><h2 class="h2">${word('תרגילים בטבלת הוכחה','Proof-table exercises')}</h2><div class="catalog">${questions.map(q => `<a class="reason-card" href="${trigHref(level, q)}">
    <h3>${esc(L(q.title))}</h3><p>${rich(L(q.intro))}</p><span>${units(q.units.join(' · '))}${isSolved('L11', q.n) ? ' · ✓ ' + t('tp.solved') : ''}</span>
  </a>`).join('')}</div></div></section>
  <section class="section"><div class="wrap"><h2 class="h2">${word('משפטים ונוסחאות', 'Theorems and formulas')}</h2>
    <div data-trig-theorems aria-busy="true"></div></div></section>`;
}

let catalog;
export function bindTrig(root, level) {
  const host = root.querySelector('[data-trig-theorems]');
  (catalog ||= fetch(new URL('../../trigonometry/theorems.json', import.meta.url)).then(r => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  }).catch(error => { catalog = null; throw error; })).then(rows => {
    const sections = new Map();
    for (const row of rows.filter(r => !level || r.units.includes(level))) {
      if (!sections.has(row.topic)) sections.set(row.topic, []);
      sections.get(row.topic).push(row);
    }
    const names = {
      triangle: word('משולשים', 'Triangles'), identities: word('זהויות', 'Identities'),
      values: word('ערכים מיוחדים', 'Special angles'), equations: word('משוואות', 'Equations'),
      functions: word('פונקציות', 'Functions'), calculus: word('נגזרות ואינטגרלים', 'Derivatives and integrals'),
      applications: word('שימושים', 'Applications'),
    };
    host.innerHTML = [...sections].map(([topic, entries]) => `<details class="lean-peek"><summary>${esc(names[topic] || topic)} (${entries.length})</summary>
      <div class="catalog">${entries.map(r => `<article class="reason-card"><h3>${esc(L(r.title))}</h3><p>${mathSpan(r.formula)}</p><p>${esc(L(r.condition))}</p>
        <small>${r.status === 'schoolAxiom' ? word('אקסיומת בית ספר ב־Lean', 'School axiom in Lean') : word('הוכח ב־Lean', 'Proved in Lean')}</small><code dir="ltr">${esc(r.lean)}</code>
        ${r.gameAxiom ? `<small>${word('בבודק השורות הנימוק רשום כאקסיומת בית ספר.', 'The proof editor registers this reason as a school axiom.')}</small>` : ''}
        <a href="${esc(r.source)}">${word('תוכנית הלימודים', 'Curriculum source')}</a></article>`).join('')}</div></details>`).join('')
      + `<p><a href="trigonometry/Theorems.lean">${word('קובץ הבדיקה ב־Lean', 'Lean verification source')}</a></p>`;
  }).catch(() => { host.textContent = word('טעינת המשפטים נכשלה. אפשר לנסות שוב בטעינה מחדש.', 'The theorem list could not load. Reload to try again.'); })
    .finally(() => host.removeAttribute('aria-busy'));
}

export function trigSolution(p, name) {
  return `<details class="lean-peek"><summary>${word('פתרון לדוגמה', 'Worked solution')}</summary>
    <div class="trig-worked"><table><thead><tr><th>#</th><th>${t('pp.colClaim')}</th><th>${t('pp.colReason')}</th></tr></thead>
      <tbody>${p.solution.map((row, i) => {
        const claim = parseClaim(row.text, p).claim;
        return `<tr><th scope="row">${i + 1}</th><td>${mathSpan(claim?.type === 'quad' ? fmtClaim(claim) : row.text)}</td>
          <td>${esc(name(row.reason))}${row.refs.length ? ` <bdi>(${row.refs.join(', ')})</bdi>` : ''}</td></tr>`;
      }).join('')}</tbody></table><p>${esc(L(p.source))}</p></div></details>`;
}
