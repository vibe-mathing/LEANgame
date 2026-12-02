import { L, esc, mathSpan, rich, t } from './i18n.js';
import { TRIG_QUESTIONS } from './trig-questions.js';
import { fmtClaim, parseClaim } from './geo.js';
import { topics } from './trig-catalog.js?v=subject-exams-1';
import { independentCertified as certified } from './trig-credit.js?v=subject-exams-1';
import { practiceHref, stageList, journeyItems } from './trig-practice-model.js?v=subject-exams-1';
import { glyph, icon } from './icons.js';
import { loadTrigReference } from '../../trigonometry/reference.js';

const word = (he, en) => L({ he, en });
const levels = [3, 4, 5];
export const trigRoot = '#/hs/trigonometry';
export const trigList = level => TRIG_QUESTIONS.filter(q => !level || q.units.includes(level));
export const trigMap = level => level ? `${trigRoot}/${level}` : trigRoot;
export const mixedHref = level => `${trigRoot}/${level || 'all'}/mixed`;
export const trigHref = (level, q) => `${trigRoot}/${level || 'all'}/${encodeURIComponent(q.key)}`;

export function trigRoute(parts) {
  const level = levels.includes(Number(parts[2])) ? Number(parts[2]) : null;
  if (parts[3] === 'practice' && parts[4]) return {name:'trigPractice',trig:true,level,id:parts[4],via:parts[5]};
  const problem = parts[3] && trigList(level).find(q => q.key === parts[3]);
  return problem ? { name: 'problem', trig: true, level, problem, stage: 'L11', n: problem.n }
    : { name: 'trigonometry', level, mixed:['topic','mixed'].includes(parts[3]), topic:parts[3] === 'topic' ? parts[4] : null };
}

const ministry='https://meyda.education.gov.il/files/';
const upper='Pop/0files/matmatika/Chativa-Elyona/';
const five='Mazkirut_Pedagogit/matematika/';
const documents={
  '3xi':[11,upper+'yud_alef_02.pdf'], '4x':[10,upper+'new-curriculum/10th-4-yachal-22.pdf'],
  '4xi':[11,upper+'new-curriculum/curriculum-4units.pdf'], '4xii':[12,upper+'new-curriculum/geo-vector-4y-12.pdf'],
  '5x':[10,five+'yod5.pdf'], '5xi':[11,five+'yodalef5.pdf'], '5xii':[12,five+'yodbet5.pdf'],
};
function sourceLinks(stage,level) {
  return stage.sources.filter(ref=>!level || Number(ref[0])===level).map(ref=>{
    const [key,page]=ref.split(':'), [grade,file]=documents[key];
    const gradeName={10:'י׳',11:'י״א',12:'י״ב'}[grade];
    return `<a href="${ministry+file}#page=${page}" target="_blank" rel="noopener">${t('cur.units',{n:key[0]})} · ${word('כיתה '+gradeName+', עמ׳ '+page,'grade '+grade+', p. '+page)}</a>`;
  }).join(' · ');
}
const stageGlyph = id => ({slope:'analytic',period:'trig',derivatives:'calculus',integration:'integral',space:'space',vectors:'space',polar:'complex',circle:'geometry'}[id.replace('core-','')] || 'trig');
function stageCard({title,number,done,total,body,foot,id}) {
  return `<li class="stage is-open${done===total?' is-done':''}" style="--i:${number-1}" data-trig-stage="${id}">
    <div class="stage-node" aria-hidden="true"><span>${number}</span></div><article class="stage-card">
    <div class="stage-glyph">${glyph(stageGlyph(id),'topic')}</div><div class="stage-body"><span class="stage-label">${t('tp.stage',{n:number})}</span>
    <h3>${esc(title)}</h3>${body}<div class="stage-foot">${foot}</div></div></article></li>`;
}
function levelTabs(level,to) {
  return `<nav class="tabs trig-levels" aria-label="${t('cur.filter')}">${[null,...levels].map(n=>`<a class="tab" aria-current="${level===n?'page':'false'}" href="${to(n)}">${n?t('cur.units',{n}):t('cur.allLevels')}</a>`).join('')}</nav>`;
}
function curriculumMap(level,isSolved,saved) {
  const stages=stageList(level);
  const mixed=topics.filter(t=>!level || t.units.includes(level)).flatMap(t=>t.items);
  const proofs=trigList(level);
  const count=mixed.length+proofs.length;
  const done=mixed.filter(q=>certified(q.id,saved['trig-'+q.id])).length+proofs.filter(q=>isSolved('L11',q.n)).length;
  const cards=stages.map((s,i)=>{
    const items=journeyItems(s,level), link=q=>practiceHref(q.id,level,q.via);
    const solved=q=>certified(q.id,saved['trig-'+q.id]);
    const completed=items.filter(solved).length;
    const next=items.find(q=>!solved(q)) || items[0];
    const links=items.map((q,index)=>{
      const title=esc(L(q.title)), done=solved(q);
      return `<a class="pip${done?' done':''}" href="${link(q)}" title="${title}" aria-label="${index+1}. ${title}">${done?icon('check'):index+1}</a>`;
    }).join('');
    return stageCard({id:s.id,number:i+1,title:L(s.title),done:completed,total:items.length,
      body:`<p class="stage-blurb">${word(`${completed} מתוך ${items.length} שאלות הושלמו`,`${completed} of ${items.length} exercises complete`)} · <a href="${link(next)}">${esc(L(next.title))}</a></p><details><summary>${word('מקור בתוכנית הלימודים','Curriculum source')}</summary>${sourceLinks(s,level)}</details>`,
      foot:`<div class="pips">${links}</div><a class="btn btn-primary btn-small" href="${link(next)}">${t(completed===items.length?'tp.review':completed?'tp.continue':'tp.start')}</a><a class="tool-btn" href="${link(items.at(-1))}">${word('שאלה בסגנון הבגרות','Bagrut-style problem')}</a>`});
  });
  const mixedTitle=word('שאלות משולבות','Mixed questions');
  cards.push(stageCard({id:'mixed',number:stages.length+1,title:mixedTitle,done,total:count,
    body:`<p class="stage-blurb">${word(`${done} מתוך ${count} שאלות הושלמו`,`${done} of ${count} exercises complete`)}</p>`,
    foot:`<a class="btn btn-primary btn-small" href="${mixedHref(level)}">${word('לשאלות המשולבות','Open mixed questions')}</a>`}));
  return `<section class="topic-hero"><div class="wrap"><nav class="crumbs"><a href="#/">${t('nav.home')}</a></nav><h1 class="display">${t('nav.trigonometry')}</h1>
    <p class="lead">${word('בחרו את מספר יחידות הלימוד, ואז בחרו שאלה ופתרו אותה בטבלת טענה ונימוק.','Choose your study level, then select an exercise and solve it in a claim-and-reason table.')}</p>
    ${levelTabs(level,trigMap)}</div></section><section class="section journey-section"><div class="wrap"><h2 class="h2">${t('tp.journey')}</h2>
    <ol class="journey in">${cards.join('')}</ol></div></section><section class="section"><div class="wrap"><h2 class="h2">${word('משפטים ונוסחאות','Theorems and formulas')}</h2>
    <div data-trig-theorems aria-busy="true"></div></div></section>`;
}
export function viewTrig(level, isSolved, saved = {}, selectedTopic, mixed=false) {
  if(!mixed) return curriculumMap(level,isSolved,saved);
  const questions = trigList(level);
  const units = n => t('cur.units', { n });
  return `<section class="topic-hero"><div class="wrap">
    <nav class="crumbs"><a href="${trigMap(level)}">${t('nav.trigonometry')}</a></nav>
    <h1 class="display">${word('שאלות משולבות','Mixed questions')}</h1>
  </div></section>
  <section class="section"><div class="wrap"><div class="section-head compact">
    <h2 class="h2">${word('תרגול לפי נושא', 'Practice by topic')}</h2>
    ${levelTabs(level,mixedHref)}
  </div><div class="catalog">${topics.filter(topic=>!level || topic.units.includes(level)).map(topic=>`<details class="reason-card" data-topic-id="${topic.id}" ${topic.id===selectedTopic?'open':''}>
    <summary>${esc(L(topic.title))} <small>${topic.items.filter(q=>certified(q.id,saved['trig-'+q.id])).length}/${topic.items.length}</small></summary>
    <ol>${topic.items.map((q,i)=>`<li><a href="${practiceHref(q.id,level)}">${esc(L(q.title))}${i===topic.items.length-1?' · '+word('שאלה בסגנון הבגרות','Bagrut-style problem'):''}${certified(q.id,saved['trig-'+q.id])?' ✓':''}</a></li>`).join('')}</ol></details>`).join('')}</div>
  </div></section><section class="section"><div class="wrap"><h2 class="h2">${word('תרגילים בטבלת הוכחה','Proof-table exercises')}</h2><div class="catalog">${questions.map(q => `<a class="reason-card" href="${trigHref(level, q)}">
    <h3>${esc(L(q.title))}</h3><p>${rich(L(q.intro))}</p><span>${units(q.units.join(' · '))}${isSolved('L11', q.n) ? ' · ✓ ' + t('tp.solved') : ''}</span>
  </a>`).join('')}</div></div></section>`;
}

let catalog;
export function bindTrig(root, level) {
  const host = root.querySelector('[data-trig-theorems]');
  if(!host) return;
  (catalog ||= loadTrigReference(async file => {
    const response = await fetch(new URL('../../trigonometry/' + file, import.meta.url));
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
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
      applications: word('שימושים', 'Applications'), circle: word('מעגל ועיגול', 'Circles'),
    };
    host.innerHTML = [...sections].map(([topic, entries]) => `<details class="lean-peek"><summary>${esc(names[topic] || topic)} (${entries.length})</summary>
      <div class="catalog">${entries.map(r => `<article class="reason-card" data-formula="${esc(r.id)}"><h3>${esc(L(r.title))}</h3><p>${mathSpan(r.formula)}</p>${r.equivalent ? `<p>${mathSpan(r.equivalent)}</p>` : ''}<p>${esc(L(r.condition))}</p>
        ${r.lean ? `<small>${r.status === 'schoolAxiom' ? word('אקסיומת בית ספר ב־Lean', 'School axiom in Lean') : word('הוכח ב־Lean', 'Proved in Lean')}</small><code dir="ltr">${esc(r.lean)}</code>` : ''}
        ${r.gameAxiom ? `<small>${word('בבודק השורות הנימוק רשום כאקסיומת בית ספר.', 'The proof editor registers this reason as a school axiom.')}</small>` : ''}
        <a href="${esc(r.source)}">${r.status === 'formulaSheet' ? word('נוסחאון 5 יח״ל, עמ׳ 2', '5-unit formula sheet, p. 2') : word('תוכנית הלימודים', 'Curriculum source')}</a></article>`).join('')}</div></details>`).join('')
      + `<p><a href="trigonometry/Theorems.lean">${word('קובץ הבדיקה ב־Lean', 'Lean verification source')}</a></p>`;
  }).catch(() => { host.textContent = word('טעינת המשפטים נכשלה. אפשר לנסות שוב בטעינה מחדש.', 'The theorem list could not load. Reload to try again.'); })
    .finally(() => host.removeAttribute('aria-busy'));
}

export function trigSolution(p, name) {
  return workedTable(p.solution, text => {
    const claim = parseClaim(text,p).claim;
    return mathSpan(claim?.type === 'quad' ? fmtClaim(claim) : text);
  }, name, esc(L(p.source)));
}

export function workedTable(rows, claimHTML, reasonName, noteHTML) {
  return `<details class="lean-peek" data-worked-proof><summary>${L({he:'פתרון לדוגמה',en:'Worked solution'})}</summary>
    <div class="trig-worked"><table><thead><tr><th scope="col">#</th><th scope="col">${t('pp.colClaim')}</th><th scope="col">${t('pp.colReason')}</th></tr></thead>
    <tbody>${rows.map((row,i) => `<tr><th scope="row">${i+1}</th><td dir="auto">${claimHTML(row.text)}</td>
      <td>${esc(reasonName(row.reason))}${row.refs.length ? ' <bdi dir="ltr">('+esc(row.refs.join(', '))+')</bdi>' : ''}</td></tr>`).join('')}</tbody></table>
    ${noteHTML ? '<p>'+noteHTML+'</p>' : ''}</div></details>`;
}
