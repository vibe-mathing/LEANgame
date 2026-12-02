// LEANgame website: hash router and the three views (home, topic, problem).

import { t, L, getLang, setLang, rich, mathSpan, esc } from './i18n.js';
import { TOPICS, STAGES, REASONS, PROBLEMS, stageNumber, problemList, UNI_SITE, progressKey } from './data.js';
import { MIXED_STAGE } from './mixed-stage.js';
import { analyticCount, workbookCount } from '../../analytic/topics.js?v=subject-exams-1';
import { practiceTopics } from '../../curriculum/catalog.js?v=workbook-sequence-1';
import { geometryStages, geometryQuestions, geometryMap, geometryHref } from './geometry-journey.js';
import { unitJourneys } from './curriculum-journey.js?v=workbook-sequence-1';
import { checkProof, prepareProblem, restoreReasonRows, fmtClaim, leanTheorem, parseClaim, parseProofRow, expressionWitness, leanClaim, autoReason, oppositeAngleRow, liveFormat, renamedAngles, syncConstructions, claimKey, findReason } from './geo.js?v=explicit-refs-1';
import * as geometryKernelInput from './geo.js?v=explicit-refs-1';
import { mountConclusion } from './proof-conclusion.js';
import { browserProofUrl, receivePhoneProof } from './android-proof.js';
import { copyAnswerAfter, namedAnswer, proofLine } from './copy-answer.js';
import { problemReasons } from './problem-reasons.js';
import { renderDiagram, claimToItems, provenMarks } from './diagram.js';
import { citeVariableGivens, mountDiagramVariables } from './diagram-variables.js?v=diagram-symbols';
import { leanEnabled, leanState, leanCheck, applyLean } from './lean-service.js';
import { leanPanel } from './lean-panel.js';
import { icon, glyph, LOGO } from './icons.js';
import { TOOLS, toolsReady, toolOpen, toolLockText, toolsAfter, fillGivens, findRefs, congConclusions, congCandidates, hintWait, hintSeconds, hintTryLeft, isAdmin, fullAccess,
  onToolsChange, realAdmin, viewAs, setViewAs, exerciseViewOptions, exerciseTrack, toolSettings, durationText, PROVED_IN, reasonEarned, provedInLabel } from './tools.js';
import { accountRoute, accountTitle, viewAccount, bindAccount, accountSlot, initAccounts } from './account.js?v=ai-review-1';
import { syncProgress, isStaff as isStaffUser, onAuthChange } from './auth.js';
import { appStrip, appFootLink } from './mobile-app.js?v=iphone';
import { trigRoot, trigMap, trigHref, mixedHref, trigList, trigRoute, viewTrig, bindTrig, trigSolution } from './trig-topic.js?v=worked-table-1';
import { earned } from './trig-credit.js?v=explicit-refs-1';
import { freeTrig, freeCertified, freeStamp, tableJob } from './trig-table-lean.js?v=explicit-refs-1';
import { verify as verifyTrig } from './trig-lean.js?v=trig-alternatives-2';
import { isPractice, isCurriculum, stageList, journeyItems, loadPractice, practiceHref, practiceCount, validExercise } from './trig-practice-model.js?v=subject-exams-1';
import { topics as trigTopics } from './trig-catalog.js?v=subject-exams-1';
import { mountConstructions } from './constructions-ui.js';
import { building, addBuildPoint, buildSaid, dropBuild, backspace, findAddition, findTheoremAddition, findCalcBridge, findStraightSum } from './play-extras.js';
import { findTrigSubstitution } from './trig-substitution.js?v=explicit-refs-1';
import { curriculumOf, inLevel, REASON_ALIASES, AAS_NAMES, STAGE_CURRICULUM, EXAM, TOPIC_LEVELS, LEVELS, MINISTRY } from './curriculum.js';
import { appendixLabel } from './geometry-list.js';
import { PX, DEV_SKIP, insertPick, newReasons, findSkip } from './play-extras.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const store = {
  get(k, d) { try { const v = localStorage.getItem('lg.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('lg.' + k, JSON.stringify(v)); } catch { /* ignore */ } },
};

const REPO_URL = document.querySelector('meta[name="lg-repo"]')?.content || '';

// Prepare all problems once.
for (const s of STAGES) for (const p of PROBLEMS[s.id] || []) prepareProblem(p, s.id);

const progress = () => store.get('progress', {});
const pkey = progressKey; // "<stage>-<n>", or a moved problem's own key (data.js)
const isSolved = (stage, n) => {
  const key=pkey(stage,n), saved=progress()[key];
  return earned(key,saved);
};
// `key`: a teacher bank question keeps its progress under "tq-<id>", apart from the stages.
function saveProgress(stage, n, data, key = pkey(stage, n)) {
  const all = progress();
  all[key] = { ...(all[key] || {}), ...data };
  store.set('progress', all);
  syncProgress(all);
}

// ---------------------------------------------------------------- chrome

const app = $('#app');
const appInstall = document.createElement('div');
app.before(appInstall);
let cleanup = null;
let pendingScroll = null;

function renderChrome() {
  const route = currentRoute();
  appInstall.innerHTML = appStrip(route.name === 'home');
  $('#topbar').innerHTML = `
    <a class="skip" href="#app">${t('nav.skip')}</a>
    <div class="wrap topbar-in">
      <a class="brand" href="#/" aria-label="LEANgame">${LOGO}<span class="wordmark"><b>LEAN</b>game</span><span class="brand-tag">${t('brand.tag')}</span></a>
      <a class="subjects-link" href="#/hs" ${route.name === 'subjects' ? 'aria-current="page"' : ''}>${t('nav.allSubjects')}</a>
      <nav class="mainnav" aria-label="${t('nav.home')}">
        <a href="#/" ${route.name === 'home' ? 'aria-current="page"' : ''}>${t('nav.home')}</a>
        <a href="#/bank" ${route.name === 'author' || route.name === 'tq' ? 'aria-current="page"' : ''}>${t('nav.bank')}</a>
        <button type="button" class="navlink" data-scroll="how">${t('nav.how')}</button>
      </nav>
      <div class="tools">
        ${bankLink(route)}
        <span class="addq-slot" id="addQSlot">${addQuestionLink()}</span>
        ${accountSlot()}
        <button type="button" class="tool lang" id="langBtn" aria-label="${t('nav.langLabel')}" title="${t('nav.langLabel')}">${icon('globe')}<span>${t('nav.langShort')}</span></button>
        <button type="button" class="tool" id="themeBtn" aria-label="${t('nav.theme')}" title="${t('nav.theme')}">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>
      </div>
    </div>`;
  $('#footer').innerHTML = `
    <div class="wrap footer-in">
      <div class="foot-brand">
        <a class="brand" href="#/">${LOGO}<span class="wordmark"><b>LEAN</b>game</span></a>
        <p>${t('footer.tag')}</p>
      </div>
      <div class="foot-col">
        <h4>${t('footer.game')}</h4>
        <a href="#/hs">${t('nav.allSubjects')}</a>
        <a href="#/hs/geometry">${t('footer.map')}</a>
        <a href="#/hs/geometry/L01/1">${t('footer.first')}</a>
        <a href="#/hs/geometry" data-scroll="toolbox">${t('footer.toolbox')}</a>
        <a href="#/bank">${t('nav.bank')}</a>
        ${appFootLink()}
      </div>
      <div class="foot-col">
        <h4>${t('footer.lean')}</h4>
        <a href="https://lean-lang.org" target="_blank" rel="noopener">${t('footer.leanSite')}</a>
        <a href="https://leanprover-community.github.io/mathlib4_docs/" target="_blank" rel="noopener">${t('footer.mathlib')}</a>
        <a href="https://adam.math.hhu.de/#/g/leanprover-community/nng4" target="_blank" rel="noopener">${t('footer.nng')}</a>
        ${REPO_URL ? `<a href="${REPO_URL}" target="_blank" rel="noopener">${icon('github')} GitHub</a>` : ''}
      </div>
      <p class="foot-base">${t('footer.proto')}</p>
    </div>`;

  $('#langBtn').onclick = () => { setLang(getLang() === 'he' ? 'en' : 'he'); render(); };
  $('#themeBtn').onclick = () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    store.set('theme', next);
    $('#themeBtn').innerHTML = icon(next === 'dark' ? 'sun' : 'moon');
  };
  $$('[data-scroll]').forEach((b) => b.addEventListener('click', (e) => {
    const id = b.dataset.scroll;
    const target = document.getElementById(id);
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    e.preventDefault();
    pendingScroll = id;
    location.hash = id === 'toolbox' ? '#/hs/geometry' : '#/';
  }));
}

// Teachers and admins get an "add a question" button in the top bar, at every screen width, so the
// question bank's editor (#/author) is one tap away. The bank itself is for everyone (bankLink below).
function addQuestionLink() {
  if (!isStaffUser()) return '';
  return `<a class="tool addq" href="#/author" title="${esc(t('nav.addQTitle'))}" aria-label="${esc(t('nav.addQTitle'))}"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg></span><span class="addq-t">${t('nav.addQ')}</span></a>`;
}
onAuthChange(() => { const el = document.getElementById('addQSlot'); if (el) el.innerHTML = addQuestionLink(); });

// Everyone, signed in or not, gets the teacher question bank (#/bank) in the top bar where the menu
// is folded away (phones and the app), so it is never only in the footer. Wide screens have the
// menu link instead (styles.css shows this button only below 860px).
function bankLink(route) {
  const here = route.name === 'author' || route.name === 'tq';
  return `<a class="tool bankq" href="#/bank" title="${esc(t('nav.bank'))}" aria-label="${esc(t('nav.bank'))}"${here ? ' aria-current="page"' : ''}><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="8" y="3.5" width="12" height="14" rx="2"/><path d="M5 7.5v11a2 2 0 0 0 2 2h9"/><path d="M11.5 8.5h5M11.5 12h5"/></svg></span><span class="bankq-t">${t('nav.bank')}</span></a>`;
}

// ---------------------------------------------------------------- router

function currentRoute() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'hs' && parts.length === 1) return { name: 'subjects' };
  if (['hs','author'].includes(parts[0]) && parts[1]==='analytic') return {name:'analytic',parts};
  if (parts[0] === 'hs' && parts[1] === 'trigonometry') return trigRoute(parts);
  if (parts[0] === 'hs' && parts[1] === 'geometry') {
    if (parts[2]==='mixed') return {name:'collection',n:Number(parts[3])};
    if (parts.length >= 4) {
      const stage = parts[2].toUpperCase();
      const n = parseInt(parts[3], 10);
      const p = (PROBLEMS[stage] || []).find((x) => x.n === n);
      if (p) {
        const unit = LEVELS.includes(+parts[4]) ? +parts[4] : null;
        if (unit && !geometryQuestions(stage,unit).includes(p)) return {name:'topic',unit};
        return { name: 'problem', stage, n, problem: p, unit };
      }
    }
    return { name: 'topic', unit: LEVELS.includes(+parts[2]) ? +parts[2] : null };
  }
  if (parts[0] === 'hs' && (parts[1] === 'practice' || practiceTopics.some(group => group.subject === parts[1]))) {
    return { name: 'curriculumPractice', parts };
  }
  // teacher question bank: #/bank, #/author[/<id>] (author.js) and #/tq/<id> to solve one (qbank.js)
  if (parts[0] === 'tq' && parts[1]) return { name: 'tq', id: decodeURIComponent(parts[1]) };
  if (parts[0] === 'bank' || parts[0] === 'author') return { name: 'author', parts };
  const acct = accountRoute(parts);
  if (acct) return acct;
  return { name: 'home' };
}

function render() {
  if (cleanup) { cleanup(); cleanup = null; }
  receivePhoneProof(REASONS);
  renderChrome();
  if (history.state?.phoneProofError && history.state.path === location.hash) {
    app.textContent = L({he:'פתיחת עותק ההוכחה נכשלה. חזרו לטבלה באפליקציה ופתחו אותה שוב בדפדפן.',en:'Could not open the proof copy. Return to the app and open the proof in the browser again.'});
    return;
  }
  const route = currentRoute();
  let after = null;
  if (route.name === 'home') { app.innerHTML = viewHome(); after = bindHome; document.title = 'LEANgame · ' + t('brand.tag'); }
  else if (route.name === 'subjects') { app.innerHTML = schoolSubjects('h1'); document.title = t('nav.schoolSubjects') + ' · LEANgame'; }
  else if (route.name === 'curriculumPractice') {
    app.innerHTML = '';
    document.title = L({he:'תרגול לפי תוכנית הלימודים',en:'Curriculum practice'}) + ' · LEANgame';
    after = root => {
      let active = true;
      import('./curriculum-practice.js?v=workbook-sequence-1').then(module => {
        if (active) return module.mountPracticeBank(root, route.parts, {
          active:()=>active, progress:key=>progress()[key]||{}, save:(key,data)=>saveProgress(null,null,data,key),
        });
      }).catch(() => {
        if (active) root.innerHTML = `<p class="wrap" role="alert">${L({he:'טעינת התרגול נכשלה. אפשר לרענן ולנסות שוב.',en:'Practice could not be loaded. Refresh to try again.'})}</p>`;
      });
      return () => { active = false; };
    };
  }
  else if (route.name === 'topic') { app.innerHTML = viewTopic(route.unit); after = bindTopic; document.title = `${t('nav.geometry')} · LEANgame`; }
  else if (route.name === 'analytic') {
    app.innerHTML='';
    document.title=L({he:'גיאומטריה אנליטית',en:'Analytic geometry'})+' · LEANgame';
    after=root=>{
      let active=true;
      import('./analytic-topic.js?v=subject-exams-1').then(m=>{if(active)return m.mountAnalytic(root,route.parts,{
        alive:()=>active,progress:key=>progress()[key]||{},save:(key,data)=>saveProgress(null,null,data,key),
      });}).catch(()=>{if(active)root.textContent=L({he:'טעינת המסלול נכשלה.',en:'The topic could not be loaded.'});});
      return ()=>{active=false;};
    };
  }
  else if (route.name === 'collection') {
    app.innerHTML='';
    after=root=>{
      let alive=true,off;
      import('./collection-player.js').then(m=>{if(alive)off=m.mountCollectionRoute(root,route.n,{
        progress:n=>progress()['mixed-'+n]||{},save:(n,v)=>saveProgress('mixed',n,v,'mixed-'+n),isSolved,
      });}).catch(e=>console.error('[mixed]',e));
      return ()=>{alive=false;off?.();};
    };
  }
  else if (route.name === 'trigonometry') { app.innerHTML = viewTrig(route.level, isSolved, progress(), route.topic,route.mixed); after = root => bindTrig(root, route.level); document.title = `${t('nav.trigonometry')} · LEANgame`; }
  else if (route.name === 'trigPractice') { app.innerHTML=''; after=root=>mountTopicPractice(root,route); }
  else if (route.name === 'acct') { app.innerHTML = viewAccount(route); after = (root) => bindAccount(root, route); document.title = accountTitle(route); }
  else if (route.name === 'author') { app.innerHTML = ''; after = (root) => mountAuthor(root, route); } // teacher question bank
  else if (route.name === 'tq') { app.innerHTML = '<div class="wrap" style="padding-block:48px"><div class="acct-wait" aria-busy="true"></div></div>'; after = (root) => mountBankProblem(root, route); }
  else { app.innerHTML = viewProblem(route); after = (root) => bindProblem(root, route); document.title = `${L(route.problem.title)} · LEANgame`; }
  cleanup = after ? after(app) || null : null;
  if (pendingScroll) {
    const el = document.getElementById(pendingScroll);
    pendingScroll = null;
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    else window.scrollTo(0, 0);
  } else {
    window.scrollTo(0, 0);
  }
}

window.addEventListener('hashchange', render);

function mountTopicPractice(root,route) {
  let alive=true;
  Promise.all([loadPractice(route.id),import('./trig-practice-ui.js?v=worked-table-1')]).then(([all,ui])=>{
    if(!alive) return;
    const core=isCurriculum(route.id) || !!route.via;
    const groups=core ? stageList(route.level) : trigTopics.filter(t=>!route.level || t.units.includes(route.level));
    const list=groups.flatMap(group=>journeyItems(group,route.level));
    const matches=q=>q.id===route.id && q.via===route.via;
    const link=q=>practiceHref(q.id,route.level,q.via);
    const index=list.findIndex(matches);
    if(index<0 || !validExercise(all[route.id])) throw new Error();
    const key='trig-'+route.id, next=list[index+1];
    const back=core ? trigMap(route.level) : trigRoot+'/'+(route.level || 'all')+'/topic/'+all[route.id].topic;
    const nextHref=next ? link(next) : core ? mixedHref(route.level) : trigHref(route.level,trigList(route.level)[0]);
    const group = groups.find(g=>journeyItems(g,route.level).some(matches));
    const items=journeyItems(group,route.level);
    ui.mountPractice(root,all[route.id],{back,builtin:route.id,next:nextHref,nextMixed:core && !next,
      prev:index>0 ? link(list[index-1]) : null,
      position:{n:items.findIndex(matches)+1,m:items.length,group:group.id,
        levels:route.level?[route.level]:group.units||[...new Set(group.sources.map(s=>Number(s[0])))]},
      saved:progress()[key],persist:data=>saveProgress(null,null,data,key)});
  }).catch(()=>{if(alive) root.innerHTML=`<div class="wrap"><p>${L({he:'לא ניתן לפתוח את התרגיל.',en:'The exercise could not be loaded.'})}</p><a href="${trigMap(route.level)}">${t('nav.trigonometry')}</a></div>`;});
  return ()=>{alive=false;};
}

// ---------------------------------------------------------------- teacher question bank
// The editor and the bank page live in author.js; a bank question plays in the normal problem
// view, in "bank mode": no pager, breadcrumbs back to the bank, progress under "tq-<id>".

function mountAuthor(root, route) {
  let alive = true;
  let off = null;
  import('./author.js?v=independent-1')
    .then((m) => { if (alive) off = m.bindAuthor(root, route.parts); })
    .catch((e) => console.error('[bank] editor not loaded', e));
  return () => { alive = false; if (off) off(); };
}

function mountBankProblem(root, route) {
  let alive = true;
  let off = null;
  import('./qbank.js').then(async (m) => {
    const r = await m.loadPlayable(route.id);
    if (!alive) return;
    if (!r) {
      root.innerHTML = `<div class="wrap" style="padding-block:48px"><p>${esc(m.bankWord('notFound'))}</p><p style="margin-top:16px"><a class="btn btn-ghost" href="#/bank">${esc(m.bankWord('toBank'))}</a></p></div>`;
      return;
    }
    if (r.collectionProof) {
      const [{mountCollectionQuestion},{validateQuestion}]=await Promise.all([import('./collection-player.js'),import('./collection-proof.js')]);
      if(!alive)return;
      const q=validateQuestion(r.collectionProof),key='tq-'+r.meta.id;
      document.title=q.title+' · LEANgame';
      off=mountCollectionQuestion(root,q,{saved:r.meta.draft?[]:progress()[key]?.rows,back:r.meta.back,preview:r.meta.draft,isSolved,
        onSave:(rows,solved)=>{if(r.meta.draft){if(solved)m.markDraftSolved(rows);}else saveProgress('L12',r.meta.id,{rows,solved},key);}});
      return;
    }
    if (isPractice(r.problem)) {
      const ui=await import('./trig-practice-ui.js?v=worked-table-1');
      if (!alive) return;
      if (!validExercise(r.problem)) throw new Error('Invalid exercise');
      const key='tq-'+route.id, preview=!!r.meta.draft;
      ui.mountPractice(root,r.problem,{back:preview?r.meta.back:'#/bank',preview,
        saved:preview?{}:progress()[key],persist:preview?null:data=>saveProgress(null,null,data,key),
        onSolved:preview?answers=>m.markDraftSolved(answers):null});
      return;
    }
    prepareProblem(r.problem, r.stage);
    const draft = !!r.meta.draft;
    const bank = {
      id: r.meta.id, draft,
      backHref: draft ? r.meta.back : '#/bank',
      nextHref: r.meta.bagrut?.next,
      bagrut: r.meta.bagrut,
      backLabel: draft ? m.bankWord('back') : m.bankWord('crumb'),
      badge: draft ? m.bankWord('preview') : m.bankWord('badge'),
    };
    const pr = { name: 'problem', stage: r.stage, n: r.problem.n, problem: r.problem, bank };
    root.innerHTML = viewProblem(pr);
    document.title = `${r.problem.titleRaw || ''} · LEANgame`;
    off = bindProblem(root, pr) || null;
  }).catch((e) => {
    console.error('[bank]', e);
    if (alive) root.innerHTML = `<div class="wrap" style="padding-block:48px"><p>${esc(String(e && e.code ? e.code : e))}</p></div>`;
  });
  return () => { alive = false; if (off) off(); };
}

// The level map shows which tools each stage opens; redraw it when that changes
// (tool settings arriving, logging in, an admin viewing as a student).
const toolSig = () => STAGES.map((s) => toolsAfter(s.id).map((id) => id + (toolOpen(id, isSolved) ? 1 : 0)).join(',')).join('|');
let lastToolSig = '';
onToolsChange(() => { if (currentRoute().name === 'topic' && toolSig() !== lastToolSig) render(); });

// ---------------------------------------------------------------- helpers

// A reason as a label: its full name, or, when that is longer than four words (names in the
// Ministry's wording are whole sentences), its short name, else the first three words and "…";
// pointing at it shows the full name and the full statement.
const plainMath = (s) => String(s || '').replace(/\$([^$]*)\$/g, '$1');
const reasonLabel = (id) => {
  const r = REASONS[id];
  if (!r) return '';
  const name = L(r.name);
  const words = name.trim().split(/\s+/);
  const shown = words.length > 4 ? (r.short && L(r.short)) || `${words.slice(0, 3).join(' ')}…` : name;
  const full = plainMath(r.statement && L(r.statement));
  return `<span class="rname" title="${esc(full ? `${name}: ${full}` : name)}">${esc(shown)}</span>`;
};
const reasonShort = reasonLabel;
// inside a sentence (an error message) the name is never cut short
const reasonFull = (id) => esc(L(REASONS[id]?.name));
const reasonsOfStage = (stageId) => Object.entries(REASONS)
  .filter(([, r]) => r.stage === stageId && (r.listNumber || r.ministry))
  .sort((a, b) => (a[1].listNumber ?? Infinity) - (b[1].listNumber ?? Infinity));

// ---------------------------------------------------------------- the curriculum (curriculum.js)
// Level chips "3 · 4 · 5": a level that studies it is lit.
const levelChips = (lv) => `<span class="lv-chips" aria-label="${esc(t('cur.levelsAria', { lv: lv.join(', ') || '—' }))}">${LEVELS.map((n) => `<span class="lv${lv.includes(n) ? ' on' : ''}">${n}</span>`).join('')}</span>`;
// What the curriculum says about a reason, for its toolbox card.
function reasonCurriculum(id) {
  const c = curriculumOf(id);
  if (!c) return '';
  const lvText = (ls) => ls.map((n) => t('cur.units', { n })).join(', ');
  const notes = [];
  if (c.ms) notes.push(`<span class="cur-tag ms">${t('cur.ms')}</span>`);
  if (c.out) notes.push(`<span class="cur-tag out">${t('cur.out', { lv: lvText(c.out) })}</span>`);
  if (c.practice) notes.push(`<span class="cur-tag aux">${t('cur.practice', { lv: lvText(c.practice) })}</span>`);
  if (c.aux) notes.push(`<span class="cur-tag aux">${t('cur.aux', { lv: lvText(c.aux) })}</span>`);
  if (c.opt) notes.push(`<span class="cur-tag opt">${t('cur.opt')}</span>`);
  return `<div class="rc-cur">${levelChips(c.lv)}${notes.join('')}</div>`;
}
// Where a stage is taught, level by level.
function stageWhere(stageId, unit) {
  const w = STAGE_CURRICULUM[stageId];
  if (!w) return '';
  const parts = LEVELS.filter((n) => w[n] && (!unit || n === unit)).map((n) => `<li><b>${t('cur.units', { n })}</b> ${w[n] === 'ms' ? t('cur.msShort') : esc(L(w[n]))}</li>`);
  return `<div class="stage-where"><span class="unlocks-label">${t('cur.where')}</span><ul>${parts.join('')}</ul></div>`;
}
// The level a reader sees the toolbox for: their track, or what they picked (this tab only).
const toolboxLevel = () => {
  let v = null;
  try { v = sessionStorage.getItem('lg.curLevel'); } catch { /* ignore */ }
  if (v === 'all' || LEVELS.includes(+v)) return v;
  const tr = exerciseTrack();
  return LEVELS.includes(+tr) ? String(tr) : 'all';
};
// "a, b and c" / "a, b ו-c"
const joinList = (items) => (items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + t('pp.and') + items[items.length - 1]);
const refsText = (refs) => (refs && refs.length ? ` <span class="refs" dir="ltr">(${[...refs].sort((a, b) => a - b).join(', ')})</span>` : '');

function msgHTML(msg) {
  if (!msg) return '';
  const vars = { ...(msg.vars || {}) };
  if (vars.rid) vars.r = reasonFull(vars.rid);
  return rich(t('err.' + msg.key, vars));
}

// Very small Lean highlighter for display.
function leanHTML(code) {
  const KW = new Set(['theorem', 'example', 'have', 'by', 'exact', 'sorry', 'fun', 'import', 'namespace', 'end', 'open']);
  return code.split('\n').map((line) => {
    let comment = '';
    const ci = line.indexOf('--');
    if (ci >= 0) { comment = line.slice(ci); line = line.slice(0, ci); }
    const out = esc(line).replace(/([A-Za-z_][A-Za-z0-9_.']*|ℝ|:=|\d+)/g, (m) => {
      if (KW.has(m)) return `<span class="lk">${m}</span>`;
      if (m === ':=') return `<span class="lo">${m}</span>`;
      if (/^\d+$/.test(m)) return `<span class="ln">${m}</span>`;
      if (/^(len|ang|Cong|Sbtw|Point|ℝ)$/.test(m)) return `<span class="lt">${m}</span>`;
      if (/^(cong_|vert_|adj_|rfl|linarith|bisector|midpoint)/.test(m)) return `<span class="lf">${m}</span>`;
      if (/^(s|g|cfg|pic|ray|nd)\d+$/.test(m)) return `<span class="lr">${m}</span>`;
      if (/^geo_/.test(m)) return `<span class="lf">${m}</span>`;
      return m;
    });
    return out + (comment ? `<span class="lc">${esc(comment)}</span>` : '');
  }).join('\n');
}

// ---------------------------------------------------------------- home

function schoolSubjects(heading) {
  const subjects = TOPICS.filter(topic => topic.track === 'hs' && topic.status === 'open');
  return `<nav class="wrap school-subjects" aria-labelledby="schoolSubjectsHeading">
    <${heading} id="schoolSubjectsHeading">${t('nav.schoolSubjects')}</${heading}>
    <ul>${subjects.map(topic => `<li><a href="#/hs/${topic.id}">${glyph(topic.glyph, 'topic')}<span>${esc(L(topic.name))}</span></a></li>`).join('')}</ul>
    <a class="subjects-workbook" href="#/hs/practice">${L({he:'מסע השלבים לפי יחידות לימוד',en:'Curriculum journeys by study level'})} ${icon('arrow','dir')}</a>
  </nav>`;
}

function viewHome() {
  const featured = TOPICS.find((x) => x.id === 'geometry');
  const topicCard = (tp) => {
    const open = tp.status === 'open';
    const tag = open ? 'a' : 'div';
    const attrs = open ? `href="#/hs/${tp.id}"` : 'aria-disabled="true"';
    const units = tp.practiceUnits || TOPIC_LEVELS[tp.id];
    const countLabel = tp.id === 'analytic' ? t('tp.problems', {n: analyticCount+workbookCount}) : tp.id === 'trigonometry' ?
      t('tp.problems', {n: practiceCount + trigList().length}) : tp.levels ? t('topic.levels', {n: tp.levels}) :
      t('tp.problems', {n: practiceTopics.filter(group => group.subject === tp.id).reduce((n, group) => n + group.count, 0)});
    return `<${tag} class="topic-card st-${tp.status}${tp === featured ? ' featured' : ''}" ${attrs}>
      <div class="tc-top"><span class="tc-glyph">${glyph(tp.glyph, 'topic')}</span><span class="badge b-${tp.status}">${t('status.' + tp.status)}</span></div>
      <h3>${L(tp.name)}</h3>
      ${units ? `<p class="tc-levels">${levelChips(units)}<span>${t('cur.unitsWord')}</span></p>` : ''}
      <p>${rich(L(tp.blurb))}</p>
      ${open ? `<div class="tc-foot"><span>${countLabel}</span><span class="tc-go">${t('topic.enter')} ${icon('arrow', 'dir')}</span></div>` : ''}
      ${tp === featured ? featuredArt() : ''}
    </${tag}>`;
  };

  return `
  ${schoolSubjects('h2')}
  <section class="hero">
    <div class="wrap hero-in">
      <div class="hero-copy">
        <p class="eyebrow">${t('hero.eyebrow')}</p>
        <h1 class="display">${t('hero.title1')}<br>${t('hero.title2')}</h1>
        <p class="lead">${rich(t('hero.lead'))}</p>
        <div class="cta-row">
          <a class="btn btn-primary" href="#/hs/geometry/L01/1">${t('hero.cta1')} ${icon('arrow', 'dir')}</a>
          <a class="btn btn-ghost" href="#/hs/geometry">${icon('map')} ${t('hero.cta2')}</a>
        </div>
        <p class="hero-note">${icon('check')} <span>${t('hero.note')}</span></p>
      </div>
      <div class="hero-demo">
        <div class="demo-card paper" role="img" aria-label="${t('demo.aria')}">
          <div class="demo-head"><span class="dots"><i></i><i></i><i></i></span><span>${t('demo.head')}</span></div>
          <div class="demo-body">
            <div class="demo-diagram"></div>
            <div class="demo-facts">
              <div><b>${t('pp.goal')}:</b> ${mathSpan('BD = CD')}</div>
              <div><b>${t('pp.given')}:</b> ${mathSpan('AB = AC')}, ${mathSpan('∢BAD = ∢CAD')}</div>
            </div>
          </div>
          <div class="demo-table">
            <div class="dt-head"><span>#</span><span>${t('pp.colClaim')}</span><span>${t('pp.colReason')}</span><span></span></div>
            <ol class="dt-rows"></ol>
          </div>
          <div class="demo-lean" dir="ltr"><span class="demo-lean-tag">Lean</span><code class="demo-lean-code"></code></div>
          <div class="stamp demo-stamp"><span>${t('pp.solved.stamp')}</span></div>
        </div>
        <span class="margin-note">${t('hero.margin')}</span>
      </div>
    </div>
  </section>

  <section class="section" id="how">
    <div class="wrap">
      <p class="kicker">${t('how.kicker')}</p>
      <h2 class="h2">${t('how.title')}</h2>
      <ol class="steps">
        ${[1, 2, 3].map((i) => `
          <li class="step">
            <span class="step-n">${i}</span>
            <h3>${t(`how.s${i}.t`)}</h3>
            <p>${rich(t(`how.s${i}.p`))}</p>
          </li>`).join('')}
      </ol>
      <div class="mapping">
        <div class="mapping-copy">
          <h3>${t('map.title')}</h3>
          <p>${t('map.text')}</p>
          <ul class="legend">
            <li class="tone-claim">${t('map.claim')}</li>
            <li class="tone-reason">${t('map.reason')}</li>
            <li class="tone-refs">${t('map.refs')}</li>
          </ul>
        </div>
        <div class="mapping-visual">
          <div class="map-row">
            <span class="mr-n">4</span>
            <span class="mr-claim tone-claim">${mathSpan('△ABD ≅ △ACD')}</span>
            <span class="mr-reason"><span class="tone-reason">${reasonShort('SAS')}</span> <span class="tone-refs" dir="ltr">(1, 2, 3)</span></span>
          </div>
          <div class="map-arrow" aria-hidden="true"><svg viewBox="0 0 24 40"><path d="M12 2v34M5 29l7 7 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
          <pre class="map-code" dir="ltr"><span class="lk">have</span> <span class="lr">s4</span> : <span class="tone-claim">Cong A B D A C D</span> <span class="lo">:=</span> <span class="tone-reason">cong_SAS</span> <span class="tone-refs">s1 s2 s3</span></pre>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="topics">
    <div class="wrap">
      <div class="section-head">
        <div>
          <p class="kicker">${t('topics.kicker')}</p>
          <h2 class="h2">${t('topics.title')}</h2>
            <p class="section-lead"><a href="#/hs/practice">${L({he:'כל שאלות התרגול לפי תוכנית הלימודים',en:'Browse all curriculum practice questions'})}</a></p>
        </div>
        <div class="tabs" role="tablist">
          <button type="button" role="tab" class="tab" aria-selected="true" data-track="hs">${L({ he: 'תיכון', en: 'High school' })}</button>
          <button type="button" role="tab" class="tab" aria-selected="false" data-track="uni">${L({ he: 'אוניברסיטה', en: 'University' })}</button>
        </div>
      </div>
      <div class="topic-grid" data-panel="hs">${TOPICS.filter((x) => x.track === 'hs').map(topicCard).join('')}</div>
      <div class="topic-grid" data-panel="uni" hidden>
        <p class="uni-note">${icon('info')} <span>${t('topics.uniNote')} <a href="${UNI_SITE}">vibe-mathing.github.io/uni ↗</a></span></p>
      </div>
    </div>
  </section>

  <section class="band">
    <div class="wrap">
      <p class="kicker">${t('why.kicker')}</p>
      <h2 class="h2">${t('why.title')}</h2>
      <div class="why-grid">
        ${[1, 2, 3].map((i) => `
          <div class="why">
            <span class="why-ic">${icon(['check', 'globe', 'spark'][i - 1])}</span>
            <h3>${t(`why.${i}.t`)}</h3>
            <p>${rich(t(`why.${i}.p`))}</p>
          </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <p class="kicker">${t('road.kicker')}</p>
      <h2 class="h2">${t('road.title')}</h2>
      <ol class="road">
        ${[[1, 'now'], [2, 'now'], [3, 'now'], [4, 'later']].map(([i, s]) => `
          <li class="road-item r-${s}">
            <span class="road-dot"></span>
            <span class="road-when">${t('road.' + s)}</span>
            <h3>${t(`road.${i}.t`)}</h3>
            <p>${t(`road.${i}.p`)}</p>
          </li>`).join('')}
      </ol>
    </div>
  </section>

  <section class="section cta-section">
    <div class="wrap">
      <div class="cta-card paper">
        <div>
          <h2 class="h2">${t('cta.title')}</h2>
          <p>${t('cta.text')}</p>
        </div>
        <a class="btn btn-primary btn-lg" href="#/hs/geometry/L01/1">${t('cta.btn')} ${icon('arrow', 'dir')}</a>
      </div>
    </div>
  </section>`;
}

function featuredArt() {
  return `<svg class="tc-art" viewBox="0 0 220 160" aria-hidden="true">
    <circle cx="132" cy="70" r="52" class="art-c"/>
    <path d="M40 140L104 26 196 140z" class="art-t"/>
    <path d="M104 26L118 140" class="art-l"/>
    <path d="M58 108l9 5M159 104l-9 5" class="art-k"/>
    <circle cx="104" cy="26" r="3.5" class="art-p"/><circle cx="40" cy="140" r="3.5" class="art-p"/><circle cx="196" cy="140" r="3.5" class="art-p"/><circle cx="118" cy="140" r="3.5" class="art-p"/>
  </svg>`;
}

function bindHome(root) {
  // track tabs
  $$('.tab', root).forEach((tab) => tab.addEventListener('click', () => {
    $$('.tab', root).forEach((x) => x.setAttribute('aria-selected', String(x === tab)));
    $$('[data-panel]', root).forEach((p) => { p.hidden = p.dataset.panel !== tab.dataset.track; });
  }));
  return runHeroDemo(root);
}

function runHeroDemo(root) {
  const card = $('.demo-card', root);
  if (!card) return null;
  const p = PROBLEMS.L02[0];
  const dg = renderDiagram(p, { animate: true, label: L(p.title) });
  $('.demo-diagram', card).append(dg.el);
  const script = [
    { text: 'AB = AC', reason: 'given', refs: [] },
    { text: '∢BAD = ∢CAD', reason: 'given', refs: [] },
    { text: 'AD = AD', reason: 'common_side', refs: [] },
    { text: '△ABD ≅ △ACD', reason: 'SAS', refs: [1, 2, 3] },
    { text: 'BD = CD', reason: 'cpct_side', refs: [4] },
  ];
  const { results } = checkProof(p, script);
  const list = $('.dt-rows', card);
  const code = $('.demo-lean-code', card);
  const stamp = $('.demo-stamp', card);
  let alive = true;
  const timers = [];
  const wait = (ms) => new Promise((r) => timers.push(setTimeout(r, ms)));

  const rowEl = (i, full) => {
    const li = document.createElement('li');
    li.className = 'dt-row' + (full ? ' in ok has-reason' : '');
    li.innerHTML = `<span class="dt-n">${i + 1}</span><span class="dt-claim">${full ? mathSpan(fmtClaim(results[i].parsed.claim)) : ''}</span>
      <span class="dt-reason">${full ? reasonShort(script[i].reason) + refsText(script[i].refs) : ''}</span><span class="dt-st">${full ? icon('check') : ''}</span>`;
    return li;
  };

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    script.forEach((_, i) => list.append(rowEl(i, true)));
    code.innerHTML = leanHTML(results[4].lean);
    stamp.classList.add('on');
    return () => {};
  }

  async function loop() {
    while (alive) {
      list.innerHTML = '';
      code.innerHTML = '<span class="lc">-- …</span>';
      stamp.classList.remove('on');
      dg.clear();
      await wait(900);
      for (let i = 0; i < script.length; i++) {
        const li = rowEl(i, false);
        list.append(li);
        void li.offsetWidth;
        li.classList.add('in');
        const text = fmtClaim(results[i].parsed.claim);
        const cl = $('.dt-claim', li);
        for (let k = 1; k <= text.length; k++) { cl.innerHTML = mathSpan(text.slice(0, k)) + '<i class="caret"></i>'; await wait(42); }
        cl.innerHTML = mathSpan(text);
        dg.highlight(claimToItems(results[i].parsed.claim));
        await wait(320);
        $('.dt-reason', li).innerHTML = reasonShort(script[i].reason) + refsText(script[i].refs);
        li.classList.add('has-reason');
        await wait(420);
        code.innerHTML = leanHTML(results[i].lean);
        code.classList.remove('flash'); void code.offsetWidth; code.classList.add('flash');
        await wait(450);
        $('.dt-st', li).innerHTML = icon('check');
        li.classList.add('ok');
        await wait(1000);
      }
      dg.clear();
      stamp.classList.add('on');
      await wait(3800);
      card.classList.add('fade');
      await wait(450);
      card.classList.remove('fade');
    }
  }
  loop();
  return () => { alive = false; timers.forEach(clearTimeout); };
}

// ---------------------------------------------------------------- topic

function stageCard(s, idx, probs, saved, unit) {
  const done = p => earned(pkey(s.id,p.n),saved[pkey(s.id,p.n)]);
  const open = s.status === 'open' && probs.length;
  const nSolved = probs.filter(done).length;
  const firstOpen = probs.find(p => !done(p)) || probs[0];
  const reasons = reasonsOfStage(s.id).filter(([id]) => !unit || (inLevel(id, String(unit)) && !curriculumOf(id)?.out?.includes(unit)));
  const cta = !open ? '' : nSolved === 0 ? t('tp.start') : nSolved < probs.length ? t('tp.continue') : t('tp.review');
  return `<li class="stage ${open ? 'is-open' : 'is-soon'}${open && nSolved === probs.length ? ' is-done' : ''}" style="--i:${idx}">
      <div class="stage-node" aria-hidden="true"><span>${String(idx + 1).padStart(2, '0')}</span></div>
      <article class="stage-card">
        <div class="stage-glyph">${glyph(s.glyph, s.glyphKind)}</div>
        <div class="stage-body">
          <div class="stage-top"><span class="stage-label">${t('tp.stage', { n: idx + 1 })}</span><span class="badge b-${open ? 'open' : 'soon'}">${open ? t('status.open') : t('status.soon')}</span></div>
          <h3>${L(s.name)}</h3>
          <p class="stage-blurb">${unit ? probs.slice(0,3).map(p => esc(L(p.title))).join(' · ') : s.href ? `<a href="${s.href}">${rich(L(s.blurb))}</a>` : rich(L(s.blurb))}</p>
          ${stageWhere(s.id, unit)}
          ${reasons.length ? `<div class="unlocks"><span class="unlocks-label">${t('tp.unlocks')}</span>${reasons.map(([id]) => `<span class="chip">${reasonLabel(id)}</span>`).join('')}</div>` : ''}
          ${toolsAfter(s.id).length ? `<div class="unlocks"><span class="unlocks-label">${t('tool.onFinish')}</span>${toolsAfter(s.id).map((id) => `<span class="chip chip-tool" title="${esc(t('tool.' + id + '.title') + ' ' + toolLockText(id))}">${icon(toolOpen(id, isSolved) ? TOOLS[id].icon : 'lock')}${esc(t('tool.' + id))}</span>`).join('')}</div>` : ''}
          ${open ? `<div class="stage-foot">
            <div class="pips" aria-label="${probs.length === 1 ? t('tp.problem1') : t('tp.problems', { n: probs.length })}">
              ${probs.map((p) => `<a class="pip${done(p) ? ' done' : ''}" href="${geometryHref(s.id,p.n,unit)}" aria-label="${p.n}. ${esc(L(p.title))}" title="${esc(L(p.title))}${done(p) ? ' · ' + t('tp.solved') : ''}">${done(p) ? icon('check') : p.n}</a>`).join('')}
            </div>
            <a class="btn btn-small btn-primary" href="${geometryHref(s.id,firstOpen.n,unit)}">${cta} ${icon('arrow', 'dir')}</a>
          </div>` : `<div class="stage-foot muted">${icon('lock')} ${t('status.soon')}</div>`}
        </div>
      </article>
    </li>`;
}

function viewTopic(unit) {
  lastToolSig = toolSig();
  const stages = geometryStages(unit);
  const all = stages.flatMap(s => geometryQuestions(s.id,unit).map(p => ({stage:s.id,n:p.n})));
  const saved = progress();
  const solved = all.filter(x => earned(pkey(x.stage,x.n),saved[pkey(x.stage,x.n)])).length;
  const pct = all.length ? solved / all.length : 0;
  const R = 34;
  const C = 2 * Math.PI * R;

  const groups = STAGES.filter(s => reasonsOfStage(s.id).length).map(s => ({ id: s.id, title: L(s.name) }));

  return `
  <section class="topic-hero">
    <div class="wrap topic-hero-in">
      <div>
        <nav class="crumbs" aria-label="breadcrumbs"><a href="#/">${t('nav.home')}</a><span>/</span><span>${L({ he: 'תיכון', en: 'High school' })}</span></nav>
        <h1 class="display">${t('nav.geometry')}</h1>
        <p class="lead">${t('tp.lead')}</p>
        <nav class="tabs" aria-label="${t('cur.filter')}">${[null,...LEVELS].map(n => `<a class="tab" href="${geometryMap(n)}" aria-current="${n === unit ? 'page' : 'false'}">${n ? t('cur.units',{n}) : t('cur.allLevels')}</a>`).join('')}</nav>
          <a class="btn btn-ghost" href="#/hs/practice/geometry${unit ? '/'+unit : ''}">${L({he:'תרגול נוסף בגאומטריה לפי יחידות לימוד',en:'More geometry practice by study level'})}</a>
      </div>
      <div class="progress-card paper">
        <svg class="ring" viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r="${R}" class="ring-bg"/>
          <circle cx="40" cy="40" r="${R}" class="ring-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/>
        </svg>
        <div class="progress-num"><b>${solved}</b><span>${t('tp.of', { n: all.length })}</span></div>
        <p>${t('tp.progress')}</p>
      </div>
    </div>
  </section>

  <section class="section journey-section">
    <div class="wrap">
      <div class="section-head compact">
        <h2 class="h2">${t('tp.journey')}</h2>
        <p class="note">${icon('info')} ${unit ? esc(L(EXAM[unit].journey)) : t('tp.order')}</p>
      </div>
      <ol class="journey">${stages.map((s, i) => stageCard(s, i, geometryQuestions(s.id,unit), saved, unit)).join('')}
        ${unit ? '' : `<li id="mixedStage"><a href="${MIXED_STAGE.href}">${L(MIXED_STAGE.name)}</a></li>`}
      </ol>
    </div>
  </section>
  <section class="section"><div class="wrap">
      <h2 class="h2 wb-journey-heading">${L({he:'שלבי תרגול לפי יחידות לימוד',en:'Practice stages by study level'})}</h2>
      ${unitJourneys(practiceTopics.filter(group => group.subject === 'geometry'), unit, 'geometry')}
  </div></section>

  <section class="section" id="bagrut">
    <div class="wrap">
      <h2 class="h2">${t('cur.examTitle')}</h2>
      <p class="section-lead">${t('cur.examLead')}</p>
      <div class="exam-grid">
        ${(unit ? [unit] : LEVELS).map((n) => `
          <article class="exam-card paper">
            <h3>${t('cur.units', { n })}</h3>
            <p><b>${t('cur.papers')}</b> ${esc(L(EXAM[n].papers))}</p>
            <p><b>${t('cur.geoPart')}</b> ${esc(L(EXAM[n].geometry))}</p>
            <p class="exam-out"><b>${t('cur.notIn')}</b> ${esc(L(EXAM[n].out))}</p>
          </article>`).join('')}
      </div>
      <p class="note exam-rules">${icon('info')} <span>${t('cur.rules')} <a href="${MINISTRY.page}" target="_blank" rel="noopener">${t('cur.srcPage')} ↗</a> · <a href="${MINISTRY.examRules}" target="_blank" rel="noopener">${L({he:'חוקי המענה לתשפ״ז',en:'2026–27 answer rules'})} ↗</a> · <a href="${MINISTRY.notTaught}" target="_blank" rel="noopener">${t('cur.srcOut')} ↗</a> · <a href="${MINISTRY.grading}" target="_blank" rel="noopener">${t('cur.srcGrading')} ↗</a></span></p>
    </div>
  </section>

  <section class="section" id="toolbox">
    <div class="wrap">
      <h2 class="h2">${t('tp.toolbox')}</h2>
      <p><a href="geometry/theorems.html?lang=${getLang()}">${getLang()==='he'?'רשימת המשפטים בגיאומטריה ל־5 יח״ל':'Five-unit geometry theorem list'}</a></p>
      <p class="section-lead">${t('tp.toolboxText')}</p>
      <label class="cur-filter">${t('cur.filter')}
        <select class="adm-select small" data-cur-level>
          ${['all', ...LEVELS.map(String)].map((v) => `<option value="${v}"${v === toolboxLevel() ? ' selected' : ''}>${v === 'all' ? t('cur.allLevels') : t('cur.units', { n: v })}</option>`).join('')}
        </select>
      </label>
      ${groups.map((g) => `
        <h3 class="catalog-title">${g.title}</h3>
        <div class="catalog">
          ${reasonsOfStage(g.id).map(([rid, r]) => `
            <article class="reason-card k-${r.kind}${toolboxLevel() !== 'all' && !inLevel(rid, toolboxLevel()) ? ' lv-dim' : ''}" data-rid="${rid}">
              <div class="rc-top"><span class="rc-kind">${r.listNumber ? t('kind.theorem') + ' ' + r.listNumbers[0] : appendixLabel(r.ministry.section, getLang())}</span>${r.playable ? `<span class="rc-demo">${icon('check')} ${t('tp.demoTag')}</span>` : ''}</div>
              ${reasonCurriculum(rid)}
              ${PROVED_IN[rid] ? `<p class="rc-proved${reasonEarned(rid, isSolved) ? ' is-done' : ''}">${icon(reasonEarned(rid, isSolved) ? 'check' : 'lock')} ${t(reasonEarned(rid, isSolved) ? 'tool.provedDone' : 'tool.provedIn', { q: provedInLabel(rid) })}</p>` : ''}
              <h4>${esc(L(r.name))}</h4>
              <p class="rc-alt">${esc(getLang() === 'he' ? r.name.en : r.name.he)}</p>
              <p>${rich(L(r.statement))}</p>
              <code dir="ltr">${r.lean}</code>
            </article>`).join('')}
        </div>`).join('')}
    </div>
  </section>`;
}

function bindTopic(root) {
  const j = root.querySelector('.journey');
  if (j) { void j.offsetWidth; j.classList.add('in'); }
  const slot = root.querySelector('#mixedStage');
  if (slot) import('./collection-player.js').then(m => m.catalogData()).then(({questions}) => {
    if (!slot.isConnected) return;
    const saved = progress();
    const probs = questions.map(q => ({n: q.n, title: {he: q.title, en: q.en?.title || q.title}}));
    slot.outerHTML = stageCard(MIXED_STAGE, STAGES.length, probs, saved);
    const additional = probs.filter(q => earned(pkey(MIXED_STAGE.id,q.n),saved[pkey(MIXED_STAGE.id,q.n)])).length;
    const list = problemList(), total = list.length + probs.length;
    const done = additional + list.filter(x => earned(pkey(x.stage,x.n),saved[pkey(x.stage,x.n)])).length;
    $('.progress-num b',root).textContent=String(done);
    $('.progress-num span',root).textContent=t('tp.of',{n:total});
    $('.ring-fg',root).setAttribute('stroke-dashoffset',2*Math.PI*34*(1-done/total));
  }).catch(e=>console.warn('[geometry] collection count',e));
  // Toolbox by level: reasons outside the chosen level's curriculum are dimmed, not hidden.
  const lvSel = root.querySelector('[data-cur-level]');
  if (lvSel) lvSel.addEventListener('change', () => {
    try { sessionStorage.setItem('lg.curLevel', lvSel.value); } catch { /* ignore */ }
    $$('.reason-card[data-rid]', root).forEach((card) => card.classList.toggle('lv-dim', lvSel.value !== 'all' && !inLevel(card.dataset.rid, lvSel.value)));
  });
  return null;
}

// ---------------------------------------------------------------- problem

function viewProblem({ stage, n, problem: p, bank, trig, level, unit }) {
  const list = bank ? [p] : trig ? trigList(level) : geometryQuestions(stage,unit);
  const index = list.indexOf(p);
  const href = q => trig ? trigHref(level, q) : geometryHref(stage,q.n,unit);
  const sNum = unit ? geometryStages(unit).findIndex(s => s.id === stage) + 1 : stageNumber(stage);
  const st = STAGES.find((s) => s.id === stage);
  const prev = list[index - 1];
  const next = list[index + 1];
  const renamed = renamedAngles(p);
  // "How to write a proof" shows only in the game's first question (stage 1, question 1).
  const firstQuestion = !bank && stage === STAGES[0].id && n === 1;
  const expressionGoal = bank?.bagrut && (p.conclusion?.expressionAnswer ||
    /הביעו|בטאו|כביטוי|כפונקציה/.test(p.intro?.he || ''));

  return `
  <div class="pp">
    <div class="wrap">
      <div class="pp-bar">
        <nav class="crumbs" aria-label="breadcrumbs"><a href="#/">${t('nav.home')}</a><span>/</span>${bank ? `<a href="${esc(bank.backHref)}">${esc(bank.backLabel)}</a>` : trig ? `<a href="${mixedHref(level)}">${L({he:'שאלות משולבות',en:'Mixed questions'})}</a>` : `<a href="${geometryMap(unit)}">${t('nav.geometry')}${unit ? ' · '+t('cur.units',{n:unit}) : ''}</a>`}<span>/</span><span>${trig ? L(p.title) : t('tp.stage', { n: sNum }) + ' · ' + L(st.name)}</span></nav>
        ${bank ? `<span class="badge">${esc(bank.badge)}</span>` : ''}
        <div class="pager"${bank ? ' hidden' : ''}>
          ${prev ? `<a class="pager-btn" href="${href(prev)}" aria-label="${t('pp.prev')}">${icon('chevron', 'dir back')}</a>` : '<span class="pager-btn" aria-hidden="true"></span>'}
          <span>${t('pp.problemOf', { n: trig || unit ? index + 1 : n, m: list.length })}</span>
          ${next ? `<a class="pager-btn" href="${href(next)}" aria-label="${t('pp.next')}">${icon('chevron', 'dir')}</a>` : '<span class="pager-btn" aria-hidden="true"></span>'}
        </div>
        <span class="proto-badge" id="protoBadge">${icon('info')} ${t('pp.proto')}</span>
      </div>

      <div class="pp-grid">
        <section class="pp-problem">
          <header class="pp-head">
            <p class="kicker">${trig ? t('nav.trigonometry') + ' · ' + t('cur.units', { n: p.units.join(' · ') }) : t('tp.stage', { n: sNum }) + ' · ' + L(st.name)}</p>
            <h1>${L(p.title)}</h1>
            ${unit ? `<details class="lean-peek"><summary>${L({he:'איך לכתוב את הפתרון בבחינה',en:'Writing up your exam solution'})}</summary><p>${unit === 3 ? L({he:'הציגו את ההצבה, החישוב והיחידות. אם השתמשתם בדמיון, ציינו אילו זוויות שוות ומדוע.',en:'Show your substitution, calculation and units. If you used similarity, identify the equal angles and explain why they are equal.'}) : L({he:'ציינו את המשפט ואת הנתונים שמקיימים את תנאיו. שרטטו כל בניית עזר והראו כיצד החישוב נובע מן ההוכחה.',en:'Name the theorem and the givens that satisfy its conditions. Draw any auxiliary construction and show how your calculation follows from the proof.'})} <a href="${MINISTRY.grading}">${t('cur.srcGrading')}</a></p></details>` : ''}
            ${expressionGoal ? '' : '<p class="intro">'+rich(L(p.intro))+'</p>'}
          </header>
          <div class="diagram-card paper" id="diagram">
            <button type="button" class="dg-angle" id="dgAngle" aria-pressed="false" title="${esc(PX('angleTitle'))}"><b aria-hidden="true">∢</b><span>${esc(PX('angleBtn'))}</span></button>
            <button type="button" class="dg-pin" id="dgPin" aria-pressed="true" title="${esc(PX('pin'))}" aria-label="${esc(PX('pin'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7"/></svg></button>
          </div>
          <p class="dg-tip">${esc(PX('tip'))}</p>
          <dl class="facts">
            <div class="fact-group goal">
              <dt>${expressionGoal ? L({he:'צריך להביע',en:'Express'}) : t('pp.goal')}</dt>
              <dd>${expressionGoal ? rich(L(p.intro) || p.intro.he) : '<ul>'+[p.goal, ...(p.additionalGoals || [])].map((goal, i) => `<li data-claim="${esc(goal)}"><button type="button" class="fact-action" disabled>${mathSpan(fmtClaim(i ? p.otherGoalsParsed[i - 1] : p.goalParsed))}</button></li>`).join('')+'</ul>'}</dd>
            </div>
            <div class="fact-group">
              <dt>${t('pp.given')}</dt>
              <dd><ul>${p.givens.map((g, i) => `<li data-claim="${esc(g.claim)}" data-g="${i}"><button type="button" class="fact-action" disabled>${g.text ? `${rich(L(g.text))} <small>${t('pp.meaning')} ${mathSpan(fmtClaim(p.givensParsed[i]))}</small>` : mathSpan(fmtClaim(p.givensParsed[i]))}</button></li>`).join('')}</ul></dd>
              <dd class="sr" id="factStatus" role="status"></dd>
            </div>
            ${p.config.length || renamed.length ? `<div class="fact-group diag">
              <dt>${t('pp.fromDiagram')}</dt>
              <dd><ul>${p.config.map((c) => `<li>${rich(L(c.text))}</li>`).join('')}${renamed.map((names) => `<li data-claim="${esc(`∢${names[0].join('')} = ∢${names[1].join('')}`)}" tabindex="0">${t('pp.sameAngle', { names: joinList(names.map((x) => mathSpan('∢' + x.join('')))) })}</li>`).join('')}</ul><p class="fact-note">${t('pp.fromDiagramNote')}</p></dd>
            </div>` : ''}
          </dl>
          <details class="lean-peek">
            <summary>${icon('code')} ${t('pp.inLean')}</summary>
            ${leanPanel(p, (pic) => leanHTML(leanTheorem(p, undefined, undefined, pic)))}
          </details>
          ${p.source && p.solution && !bank ? trigSolution(p, id => L(REASONS[id].short)) : ''}
        </section>

        <section class="pp-proof" aria-labelledby="proofTitle">
          <div class="notebook paper">
            <div class="nb-head">
              <h2 id="proofTitle">${t('pp.proof')}</h2>
              <div class="nb-tools">
                <label class="view-as" id="viewAsWrap" hidden><span>${t('tool.viewAs')}</span><select id="viewAs" class="view-as-sel">
                  ${exerciseViewOptions()}
                </select></label>
                <span class="lean-status" id="leanStatus" role="status" hidden></span>
                <label class="switch" title="${t('pp.showLeanLabel')}"><input type="checkbox" id="leanToggle"><span class="switch-ui" aria-hidden="true"></span><span>${icon('code')} ${t('pp.showLean')}</span></label>
                <button type="button" class="tool-btn" id="givensBtn"></button>
                <button type="button" class="tool-btn" id="hintBtn">${icon('bulb')} <span>${t('pp.hint')}</span></button>
                <button type="button" class="tool-btn" id="resetBtn">${icon('reset')} <span>${t('pp.reset')}</span></button>
              </div>
            </div>
            <div class="hint-box" id="hintBox" hidden></div>
            <div class="ptable">
              <div class="prow phead" aria-hidden="true"><span>#</span><span>${t('pp.colClaim')}</span><span>${t('pp.colReason')}</span><span></span></div>
              <ol class="prows" id="rows"></ol>
              ${firstQuestion ? `<div class="pempty" id="empty">
                <p class="pempty-t">${t('pp.empty.t')}</p>
                <ol>${[1, 2, 3].map((i) => `<li>${rich(t('pp.empty.' + i))}</li>`).join('')}</ol>
              </div>` : ''}
            </div>
            <div class="cpct-panel" id="cpctPanel" hidden></div>
            <div class="blocked" id="blocked" hidden>${icon('info')} ${t('pp.blocked')}</div>
            ${p.conclusion ? '<div id="proof-conclusion"></div>' : ''}
            <div class="solved" id="solved" hidden></div>
            <form class="composer" id="composer" autocomplete="off" novalidate>
              <div class="cmp-head"><span class="cmp-row" id="cmpRow"></span><span class="live-lean" id="liveLean" dir="ltr" hidden></span></div>
              <label class="cmp-label" for="claimInput">${t('pp.claim')}</label>
              <div class="claim-field">
                <input id="claimInput" class="claim-input" dir="ltr" spellcheck="false" autocapitalize="off" placeholder="${t('pp.claimPh')}">
                <div class="symkeys" role="group" aria-label="symbols">
                  ${['∢', '△', 'S△', 'S□', '≅', '⊥', '∥', '∼', '<', '>', '=', '+', '−', '²', '/', '°'].filter((s) => sNum >= ({ '∥': 4, '<': 5, '>': 5, '²': 6, '∼': 9, '/': 9, 'S△': 6, 'S□': 6 }[s] || 1)).map((s) => `<button type="button" class="symkey" data-sym="${s}">${s}</button>`).join('')}<button type="button" class="symkey symkey-del" data-sym="⌫" title="${esc(PX('backspace'))}" aria-label="${esc(PX('backspace'))}">⌫</button>
                </div>
                <div class="symkeys numkeys" role="group" aria-label="${esc(PX('digits'))}">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.'].map((d) => `<button type="button" class="symkey numkey" data-sym="${d}">${d}</button>`).join('')}</div>
              </div>
              <div class="claim-preview" id="preview" aria-live="polite"></div>
              <span class="cmp-label" id="reasonLabel">${t('pp.reason')}</span>
              <div class="reason-field" id="reasonField">
                <div class="reason-row">
                  <div class="quick-reasons" role="group" aria-labelledby="reasonLabel">
                    ${['given', 'algebra'].map((id) => `<button type="button" class="qchip" data-r="${id}" aria-pressed="false">${reasonShort(id)}</button>`).join('')}
                  </div>
                  <div class="reason-combo" id="reasonCombo">
                    <span class="rc-chosen" id="reasonChosen" hidden></span>
                    <input id="reasonInput" class="reason-input" dir="auto" autocorrect="off" autocapitalize="none" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="reasonSugg"
                      aria-labelledby="reasonLabel" placeholder="${t('pp.reasonType')}" autocomplete="off" spellcheck="false">
                    <ul class="reason-sugg" id="reasonSugg" role="listbox" aria-labelledby="reasonLabel" hidden></ul>
                  </div>
                  <button type="button" class="mini-tool ask-reason" id="askReasonBtn" hidden>${icon(TOOLS.askReason.icon)} ${t('tool.askReason.btn')}</button>
                </div>
                <p class="auto-line" id="autoLine" hidden></p>
              </div>
              <p class="rinfo" id="rinfo"></p>
              <div class="refs-field" id="refsField" hidden>
                <span class="cmp-label">${t('pp.refs')} <small id="refsHint"></small><button type="button" class="mini-tool" id="autoRefsBtn" hidden>${icon(TOOLS.autoRefs.icon)} ${t('tool.autoRefs.btn')}</button></span>
                <div class="ref-chips" id="refChips"></div>
              </div>
              <p class="cmp-msg" id="cmpMsg" role="alert" hidden></p>
              <div class="cmp-actions">
                <button type="button" class="btn btn-ghost btn-small" id="cancelEdit" hidden>${t('pp.cancel')}</button>
                <button type="submit" class="btn btn-primary" id="addBtn">${icon('enter')} <span id="addLabel">${t('pp.add')}</span></button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  </div>`;
}

// Reasons are not listed: the student types a name and gets completions.
// Matching ignores dots, quotes and spaces, so "צזצ" finds "צ.ז.צ".
const squash = (s) => String(s).toLowerCase().replace(/[.\s"'״׳\-–־°,:()]/g, '');

// usable(id): false for a reason the checker can't take here (area of a triangle: claims have no
// areas yet; a definition only a given cites), so it isn't offered.
function matchReasons(query, allowed, usable = () => true) {
  const q = squash(query);
  if (!q) return [];
  const scored = [];
  for (const [id, r] of Object.entries(REASONS)) {
    if (!usable(id)) continue;
    const names = [r.short.he, r.short.en, r.name.he, r.name.en, r.lean, ...(REASON_ALIASES[id] || [])];
    let score = 0;
    for (const nm of names) {
      const whole = squash(nm);
      if (whole.startsWith(q)) score = Math.max(score, 3);
      else if (String(nm).toLowerCase().split(/[\s\-]+/).some((w) => squash(w).startsWith(q))) score = Math.max(score, 2);
      else if (q.length >= 2 && whole.includes(q)) score = Math.max(score, 1);
    }
    if (score) scored.push({ id, r, score, locked: !allowed.includes(id) });
  }
  scored.sort((a, b) => a.locked - b.locked || b.score - a.score);
  return [...scored.filter((x) => !x.locked).slice(0, 6), ...scored.filter((x) => x.locked).slice(0, 2)];
}

function exactReason(query, allowed) {
  const q = squash(query);
  return Object.keys(REASONS).find((id) => allowed.includes(id)
    && [REASONS[id].short.he, REASONS[id].short.en, REASONS[id].name.he, REASONS[id].name.en, ...(REASON_ALIASES[id] || [])].some((nm) => squash(nm) === q));
}

function bindProblem(root, { stage, n, problem: p, bank, trig, level, unit }) {
  // A theorem the student proves in its own problem stays out of their toolbox until then (tools.js).
  // Admins and teachers (fullAccess) get every reason of every stage, not only this stage's.
  if (bank?.bagrut) p.examMode = true;
  const examContext = bank?.bagrut ? { ...p } : null;
  const schoolContext = !bank ? p : null;
  if (schoolContext) schoolContext.schoolGeometry = true;
  p.allowedAll = p.allowedAll || p.allowed;
  const earnReasons = () => {
    p.allowed = problemReasons(p, id => reasonEarned(id, isSolved), fullAccess() || !!bank?.bagrut);
  };
  earnReasons();
  // teacher question bank: progress under "tq-<id>"; the editor's preview saves nothing
  const pk = bank ? `tq-${bank.id}` : pkey(stage, n);
  const transfer = history.state?.path === location.hash ? history.state : null;
  const browserDraft = transfer?.phoneProof;
  const copied = browserDraft ? JSON.parse(sessionStorage.getItem(browserDraft) || '{}') : null;
  const hintKey = bank?.bagrut && `bagrut.hints.${bank.bagrut.id}/${bank.bagrut.part}`;
  const trigTable=!bank && freeTrig(pk);
  const solvedHere = () => copied ? !!copied.solved : trigTable?freeCertified(pk,progress()[pk]):!!progress()[pk]?.solved;
  const formulaDraft = bank?.bagrut && p.conclusion?.expressionAnswer?.formula &&
    `bagrut.formulaDraft.${bank.bagrut.id}/${bank.bagrut.part}`;
  const save = (data) => {
    if (copied) {
      Object.assign(copied,data);
      sessionStorage.setItem(browserDraft,JSON.stringify(copied));
      // Keep an existing, different browser proof even when the phone copy finishes.
      const existing = progress()[pk];
      if (data.solved && (!existing?.rows?.length || JSON.stringify(existing.rows) === JSON.stringify(data.rows))) saveProgress(stage,n,data,pk);
      return;
    }
    // the editor's preview saves no progress, but a solved proof unlocks publishing (qbank.js)
    if (bank && bank.draft) {
      if (hintKey && data.hints) store.set(hintKey, Math.max(store.get(hintKey, 0), data.hints));
      if (data.solved && data.rows) import('./qbank.js').then((m) => m.markDraftSolved(data.rows)).catch(() => {});
      return;
    }
    saveProgress(stage, n, data, pk);
  };
  const saved = copied || (formulaDraft ? store.get(formulaDraft,null) : bank && bank.draft ? null : progress()[pk]);
  const state = {
    rows: restoreReasonRows(saved?.rows || [], [p]),
    reason: null,
    refs: new Set(),
    editing: null,
    showLean: store.get('showLean', false),
    hints: Math.min((hintKey && store.get(hintKey, 0)) || saved?.hints || 0, p.hints.length),
  };

  syncConstructions(p, state.rows); // construction rows add points and lines (geo.js)
  const dg = renderDiagram(p, { animate: true, label: t('pp.diagramAria') });
  $('#diagram', root).append(dg.el);
  const variables = mountDiagramVariables($('#diagram', root), dg, p, {
    scope: pk, draft: !!bank?.draft, onChange() { renderRows(); updatePreview(); },
  });
  const proofInput = () => variables.expand(input.value.trim());
  const formulaInput=!!bank?.bagrut || p.allowed.some(id=>REASONS[id]?.kind==='formula');
  const formatInput = value => liveFormat(value, formulaInput || variables.active || !!Object.keys(p.names || {}).length);
  const parseInput = text => parseProofRow({ text, reason:state.reason || 'algebra', refs:[...state.refs] },
    p, result.results.slice(0, upto()));
  // the construction tool (constructions-ui.js) adds its row at the end of the proof
  mountConstructions({ root, p, dg, addRow: (row) => { state.rows.push(row); renderRows(); } });

  // Two columns (a computer screen): the whole question, down to its goal and givens, fits the window
  // with the page at the top. The diagram gets the height the rest leaves (--dg-max, styles.css), from
  // 160px up to its own size. The column is as tall as the window below where it starts, and what is
  // below the givens (the facts from the diagram, the Lean box) scrolls inside it.
  const fitAbort = new AbortController();
  const fitProblem = () => {
    const col = $('.pp-problem', root);
    const svg = col && col.querySelector('#diagram svg.dg');
    const givens = col && [...col.querySelectorAll('.fact-group:not(.diag)')].pop();
    if (!svg || !givens) return;
    if (!matchMedia('(min-width: 1041px)').matches) { col.style.removeProperty('--dg-max'); col.style.maxHeight = ''; return; }
    const h = svg.getBoundingClientRect().height;
    const toGivens = givens.getBoundingClientRect().bottom - col.getBoundingClientRect().top + col.scrollTop;
    const top = $('.pp-grid', root).getBoundingClientRect().top + scrollY + (parseFloat(getComputedStyle(col).marginTop) || 0);
    const room = innerHeight - 14 - top;
    col.style.setProperty('--dg-max', `${Math.max(160, Math.floor(room - (toGivens - h)))}px`);
    col.style.maxHeight = `${Math.floor(room)}px`;
  };
  const fitWatch = new ResizeObserver(() => fitProblem());
  for (const sel of ['.pp-head', '.facts', '.dg-tip']) { const el = $(sel, root); if (el) fitWatch.observe(el); }
  addEventListener('resize', fitProblem, { signal: fitAbort.signal });
  fitProblem();

  // Tap or click a point, segment or angle in the diagram: it goes into the claim (play-extras.js).
  // With a finger the claim field is not focused, so the phone keyboard stays closed.
  const ppEl = $('.pp', root);
  let lastPointer = 'mouse';
  ppEl.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType || 'mouse'; }, true);
  dg.el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') dg.markPick(dg.pick(e.clientX, e.clientY)); });
  dg.el.addEventListener('pointerleave', () => dg.markPick(null));
  // A tap inside a triangle gives the smallest drawn triangle there (diagram.js). The next tap, if it is
  // again inside the same triangles while that name is still just before the caret, swaps it for the
  // next bigger one (△ABD, then △ABC, then back): the name goes out here and the tap inserts the next.
  // Same triangles, not the same pixel: focusing the claim may scroll the page under the pointer.
  let triTap = null;
  function nextTriangle(hit) {
    if (!hit || hit.kind !== 'tri') { triTap = null; return hit; }
    const caret = input.selectionStart ?? input.value.length;
    const key = hit.list.map((t) => t.join('')).join();
    const again = triTap && triTap.key === key && input.value.slice(0, caret).endsWith(triTap.text);
    if (!again) { triTap = { key, i: 0, text: hit.text }; return hit; }
    const i = (triTap.i + 1) % hit.list.length;
    const replaceLength = triTap.text.length;
    const p = hit.list[i];
    triTap = { ...triTap, i, text: '△' + p.join('') };
    return { ...hit, p, text: triTap.text, replaceLength };
  }
  dg.el.addEventListener('click', (e) => {
    const touch = lastPointer !== 'mouse';
    const hit = nextTriangle(dg.pick(e.clientX, e.clientY, touch));
    if (!hit) return;
    const caret = input.selectionStart ?? input.value.length;
    const at = caret - (hit.replaceLength || 0);
    const value = input.value.slice(0, at) + input.value.slice(input.selectionEnd ?? caret);
    const pick = insertPick(value, at, hit);
    const r = ppEl.composePhonePick?.(hit, caret, pick) ?? pick;
    input.value = formatInput(r.value);
    showMsg('');
    updatePreview();
    dg.markPick(hit, true);
    if (hit.kind === 'tri' && hit.list.length > 1) {
      const next = hit.list[(hit.list.findIndex((t) => t.join('') === hit.p.join('')) + 1) % hit.list.length];
      const say = esc(PX('triMore', { next: '\u0000' })).replace('\u0000', `<b dir="ltr">△${esc(next.join(''))}</b>`);
      showMsg(`${icon('info')} <span>${say}</span>`);
    }
    if (!touch) input.focus();
    try { input.setSelectionRange(r.caret, r.caret); } catch { /* ignore */ }
  });
  // On a phone the diagram stays on top of the screen while the student writes, unless they let it go.
  const pinBtn = $('#dgPin', root);
  const setPin = (on) => {
    ppEl.classList.toggle('dg-free', !on);
    pinBtn.setAttribute('aria-pressed', String(on));
    pinBtn.title = PX(on ? 'pin' : 'unpin');
    pinBtn.setAttribute('aria-label', pinBtn.title);
    store.set('dgPin', on);
  };
  setPin(store.get('dgPin', true));
  pinBtn.addEventListener('click', () => setPin(pinBtn.getAttribute('aria-pressed') !== 'true'));

  const rowsEl = $('#rows', root);
  const input = $('#claimInput', root);
  const preview = $('#preview', root);
  const leanToggle = $('#leanToggle', root);
  const liveLean = $('#liveLean', root);
  leanToggle.checked = state.showLean;

  // Naming an angle (or a triangle) by its points (play-extras.js building). The "∢ angle" button on the
  // diagram starts "∢" in the claim; while the claim ends in ∢ or △ and fewer than three letters, a tap
  // anywhere near a point adds that point, and the diagram rings the points chosen so far. This runs
  // before the tap-to-insert handler above (capture) and stops it only in that state; the button then
  // says what to tap next, and pressing it again takes the half-written name out.
  const angleBtn = $('#dgAngle', root);
  const caretAt = () => input.selectionStart ?? input.value.length;
  let buildHover = null; // the point under the mouse while naming
  function syncBuild() {
    const b = building(input.value, caretAt());
    dg.el.classList.toggle('is-building', !!b);
    angleBtn.setAttribute('aria-pressed', String(!!b));
    angleBtn.title = b ? PX('buildCancel') : PX('angleTitle');
    angleBtn.innerHTML = b
      ? `<b dir="ltr">${esc(b.sym + b.letters)}</b><span>${esc(buildSaid(b))}</span>${icon('x')}`
      : `<b aria-hidden="true">∢</b><span>${esc(PX('angleBtn'))}</span>`;
    const pts = b ? [...b.letters, ...(buildHover && !b.letters.includes(buildHover) ? [buildHover] : [])] : [];
    dg.markPick({ kind: 'build', p: pts, hover: pts.length > (b ? b.letters.length : 0) });
  }
  const nudge = () => { angleBtn.classList.remove('is-nudge'); void angleBtn.offsetWidth; angleBtn.classList.add('is-nudge'); };
  dg.el.addEventListener('click', (e) => {
    const b = building(input.value, caretAt());
    if (!b) return;
    const touch = lastPointer !== 'mouse';
    // a lone "∢" and a tap inside an angle: tap-to-insert puts that angle in the ∢'s place
    if (b.sym === '∢' && !b.letters) {
      const hit = dg.pick(e.clientX, e.clientY, touch);
      if (hit && hit.kind === 'ang') return;
    }
    // and a lone "△" (or "S△") and a tap inside a triangle: that triangle takes its place
    if (b.sym === '△' && !b.letters) {
      const hit = dg.pick(e.clientX, e.clientY, touch);
      if (hit && hit.kind === 'tri') return;
    }
    e.stopImmediatePropagation();
    const hit = dg.pick(e.clientX, e.clientY, touch, { snap: true });
    const r = hit && addBuildPoint(input.value, caretAt(), b, hit.p[0]);
    if (!r) { nudge(); return; }
    input.value = r.value;
    if (!touch) input.focus();
    try { input.setSelectionRange(r.caret, r.caret); } catch { /* ignore */ }
    buildHover = null;
    showMsg('');
    updatePreview();
    if (r.done) dg.markPick({ kind: b.sym === '∢' ? 'ang' : 'tri', p: [...b.letters, hit.p[0]] }, true);
  }, true);
  dg.el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const b = building(input.value, caretAt());
    if (!b) return;
    dg.markPick(null); // no side or angle outline while naming by points
    const h = dg.pick(e.clientX, e.clientY, false, { snap: true });
    const X = h ? h.p[0] : null;
    if (X !== buildHover) { buildHover = X; syncBuild(); }
  });
  dg.el.addEventListener('pointerleave', () => { if (buildHover) { buildHover = null; syncBuild(); } });
  angleBtn.addEventListener('click', () => {
    const b = building(input.value, caretAt());
    const r = b ? dropBuild(input.value, caretAt(), b) : insertPick(input.value, caretAt(), { kind: 'ang', text: '∢' });
    input.value = r.value;
    if (lastPointer === 'mouse') input.focus();
    try { input.setSelectionRange(r.caret, r.caret); } catch { /* ignore */ }
    buildHover = null;
    showMsg('');
    updatePreview();
  });
  // the caret moved inside the claim (a tap or an arrow key): the naming state follows it
  for (const ev of ['keyup', 'pointerup']) input.addEventListener(ev, () => syncBuild());
  let result = checkProof(p, state.rows);
  const conclusion = mountConclusion($('#proof-conclusion', root), p.conclusion, () => renderRows());
  if (conclusion && saved?.conclusion) conclusion.write(saved.conclusion);
  if (conclusion && !conclusion.check(result.solvedAt >= 0, expressionWitness(p,result.results,state.rows))) result.solvedAt = -1;
  let wasSolved = result.solvedAt >= 0;

  // Lean is the judge when the checking service runs (lean-service.js): its verdicts replace the
  // browser's, row by row. Without the service, the browser's check stands.
  let lean = null; // { key, res }: Lean's answer for the rows serialized as `key`
  let leanTimer = 0;
  const leanStatusEl = $('#leanStatus', root);
  const rowsKey = () => JSON.stringify(state.rows.map((r) => [r.text, r.reason || null, r.refs || [], r.cons || null]));
  let examJudge, examKey, examDone = false, citationStates = [];
  let trigKey=null,trigMarks=null,trigTimer=0,trigGeneration=0,trigState='draft';
  const browserContext = examContext || schoolContext;
  // Corresponding sides is a definition in the school picker. Its application
  // still needs the certified congruence from the student's cited row.
  const proofGeometry = schoolContext ? {
    ...geometryKernelInput,
    isCurriculumReason: id => id === 'cpct_side' || geometryKernelInput.isCurriculumReason(id),
  } : geometryKernelInput;
  const useBrowserLean = () => !leanEnabled() || ['offline','unsupported'].includes(leanState());
  const examStatus = browserContext && document.createElement('div');
  let androidProofLink, androidProofKey;
  if (schoolContext && !trigTable) {
    examStatus.dataset.proofVerification = '';
    $('#solved', root).before(examStatus);
    if (/\bLEANgameApp\/\d/.test(navigator.userAgent)) {
      const link = document.createElement('a');
      link.className = 'btn btn-small';
      link.dataset.androidProof = '';
      link.textContent = L({he:'המשך עם ההוכחה שלי בדפדפן',en:'Continue with my proof in the browser'});
      androidProofLink = link;
      examStatus.append(link);
    }
    if (copied) {
      const note = document.createElement('p');
      note.textContent = L({he:'השורות הועתקו מהאפליקציה. Lean בודק אותן בדפדפן הזה.',en:'Your rows were copied from the app. Lean checks them in this browser.'});
      $('#rows',root).closest('.ptable').before(note);
    }
  }
  else if (examStatus) leanStatusEl.after(examStatus);
  const checkOnDevice = schoolContext && document.createElement('button');
  if (checkOnDevice) {
    checkOnDevice.type = 'button';
    checkOnDevice.className = 'btn btn-small';
    checkOnDevice.textContent = L({he:'בדיקה ב־Lean במכשיר',en:'Check with Lean on this device'});
    leanStatusEl.after(checkOnDevice);
    checkOnDevice.onclick = () => trigTable ? scheduleTrig(rowsKey(),checkProof(p,state.rows),true) : scheduleExam(rowsKey(), checkProof(p, state.rows), true);
  }

  function scheduleTrig(key, local, retry=false) {
    if(key===trigKey && !retry)return;
    trigKey=key; trigMarks=null; clearTimeout(trigTimer);
    const generation=++trigGeneration;
    trigState=state.rows.length?'checking':'draft';
    examStatus.dataset.leanState=trigState;
    examStatus.textContent=state.rows.length?L({he:'Lean בודק את השורות במכשיר…',en:'Lean is checking the rows on this device…'}):'';
    if(!state.rows.length)return;
    const snapshot=structuredClone(state.rows);
    const guess=[...local.results.map(r=>r.ok),local.solvedAt>=0];
    const current=()=>generation===trigGeneration && examStatus.isConnected && rowsKey()===key;
    trigTimer=setTimeout(async()=>{
      if(!current())return;
      try {
        const marks=await verifyTrig(tableJob(p,snapshot),guess);
        if(!current())return;
        trigMarks=marks;
        trigState=marks.slice(0,-1).every(Boolean)?'verified':'rejected';
        examStatus.textContent=trigState==='verified'?L({he:'Lean אישר את השורות במכשיר.',en:'Lean verified the rows on this device.'}):
          L({he:'Lean לא אישר את כל השורות. בדקו את הטענה, הנימוק והאסמכתאות.',en:'Lean did not verify every row. Check the claim, reason and citations.'});
      } catch {
        if(!current())return;
        trigState='unavailable';
        examStatus.textContent=L({he:'Lean לא השלים את הבדיקה. אפשר ללחוץ על בדיקה במכשיר כדי לנסות שוב.',en:'Lean could not finish. Select the on-device check to retry.'});
      }
      examStatus.dataset.leanState=trigState;renderRows();
    },retry?0:300);
  }

  function scheduleExam(key, local, force = false) {
    if (androidProofLink && androidProofKey !== key) {
      if (state.rows.length) androidProofLink.href = browserProofUrl(stage,n,unit,state.rows);
      else androidProofLink.removeAttribute('href');
      androidProofKey = key;
    }
    if (examKey === key && !force) return;
    examKey = key;
    examDone = false;
    citationStates = [];
    if (!state.rows.length || (schoolContext && local.solvedAt < 0 && !force && !state.rows.some(r => proofGeometry.isCurriculumReason(r.reason)))) {
      examJudge?.then(judge => { if (rowsKey() === key) judge.reset(); }).catch(() => {});
      return;
    }
    const snapshot = state.rows.map(row => ({ ...row, refs: [...(row.refs || [])] }));
    const evidence = { proved: [local.solvedAt >= 0], checks: [local.results] };
    const route = new URL('../../../bagrut/assets/js/exam-lean.js?v=android-proof-1', import.meta.url);
    examJudge ??= import(route).then(m => m.examLean(proofGeometry, [browserContext], examStatus));
    examJudge.then(judge => {
      if (!examStatus.isConnected || rowsKey() !== key) return;
      return judge.check(snapshot, evidence, true, 0, ([done], states = []) => {
        if (!examStatus.isConnected || rowsKey() !== key || (done === examDone && JSON.stringify(states) === JSON.stringify(citationStates))) return;
        examDone = done;
        citationStates = states;
        queueMicrotask(() => { if (examStatus.isConnected && rowsKey() === key) renderRows(); });
      });
    }).catch(() => {
      if (!examStatus.isConnected || rowsKey() !== key) return;
      examStatus.textContent = L({ he: 'בודק Lean לא נטען. אפשר לנסות שוב.', en: 'The Lean checker could not load. Try again.' });
      const retry = document.createElement('button');
      retry.textContent = L({he:'בדיקה חוזרת',en:'Retry check'});
      retry.onclick = () => {
        examJudge = examKey = null;
        examStatus.replaceChildren();
        if (androidProofLink) examStatus.append(androidProofLink);
        scheduleExam(rowsKey(), checkProof(p, state.rows), true);
      };
      examStatus.append(retry);
      if (androidProofLink) examStatus.append(androidProofLink);
    });
  }

  function showLeanStatus() {
    if (trigTable || examContext || (schoolContext && useBrowserLean())) { leanStatusEl.hidden = true; $('#protoBadge', root).hidden = true; return; }
    leanStatusEl.hidden = !leanEnabled();
    // "checking is simulated in the browser" is only true while Lean isn't answering
    $('#protoBadge', root).hidden = leanEnabled() && leanState() === 'online';
    if (leanStatusEl.hidden) return;
    const s = leanState();
    leanStatusEl.className = 'lean-status is-' + s;
    leanStatusEl.innerHTML = `${icon(s === 'online' ? 'check' : 'info')} <span>${t('lean.status.' + s)}</span>`;
  }

  function scheduleLean() {
    if (!leanEnabled()) return;
    const key = rowsKey();
    clearTimeout(leanTimer);
    leanTimer = setTimeout(async () => {
      const res = await leanCheck(p, state.rows, result.results);
      if (!leanStatusEl.isConnected) return;
      showLeanStatus();
      if (res && rowsKey() === key) {
        lean = { key, res };
        renderRows();
      } else if (schoolContext && useBrowserLean() && rowsKey() === key && root.isConnected) {
        renderRows();
      }
    }, 250);
  }
  showLeanStatus();

  // hover any [data-claim] fact to highlight it
  $$('[data-claim]', root).forEach((el) => {
    const c = parseClaim(el.dataset.claim, p);
    const on = () => dg.highlight(claimToItems(c.claim));
    const off = () => syncPreviewHighlight();
    el.addEventListener('mouseenter', on); el.addEventListener('focusin', on);
    el.addEventListener('mouseleave', off); el.addEventListener('focusout', off);
  });

  function syncPreviewHighlight() {
    const r = input.value.trim() ? parseInput(proofInput()) : null;
    dg.highlight(r && r.ok ? claimToItems(r.claim) : []);
  }

  function persist() {
    if(trigTable){
      const solved=result.solvedAt>=0 && trigMarks?.at(-1)===true;
      save({rows:state.rows,solved,kernelProof:solved?freeStamp(pk,state.rows):null});
      return;
    }
    if (formulaDraft) store.set(formulaDraft,{rows:state.rows,conclusion:conclusion.read()});
    save({ rows: state.rows, solved: result.solvedAt >= 0 || (!copied && !examContext && solvedHere()) });
  }

  function renderRows() {
    syncConstructions(p, state.rows);
    dg.sync(p);
    result = checkProof(p, state.rows);
    if (checkOnDevice) checkOnDevice.disabled = !state.rows.length;
    if (trigTable) {
      scheduleTrig(rowsKey(),result);
      if(!trigMarks?.at(-1))result.solvedAt=-1;
    } else if (examContext) {
      scheduleExam(rowsKey(), result);
      result.solvedAt = examDone ? (result.solvedAt >= 0 ? result.solvedAt : state.rows.length - 1) : -1;
    } else if (lean && lean.key === rowsKey()) applyLean(result, lean.res, state.rows, p);
    else if (schoolContext && useBrowserLean()) {
      scheduleExam(rowsKey(), result);
      if (!examDone) result.solvedAt = -1;
    }
    else {
      scheduleLean();
      if (schoolContext && result.solvedAt >= 0) result.solvedAt = -1;
    }
    if (conclusion && !conclusion.check(result.solvedAt >= 0, expressionWitness(p,result.results,state.rows))) result.solvedAt = -1;
    const { results } = result;
    const supported=trigTable ? results.map((r,i)=>({...r,ok:r.ok && trigMarks?.[i]===true})) : results;
    dg.setProven(provenMarks(p, supported));
    variables.update(p, supported);
    const openGroups = new Set([...rowsEl.querySelectorAll('details[data-straight-group][open]')].map(el => el.dataset.straightGroup));
    rowsEl.innerHTML = results.map((r, i) => {
      const row = state.rows[i];
      const citation = !trigTable && (examContext || (schoolContext && useBrowserLean())) && (citationStates[i] || (proofGeometry.isCurriculumReason(row.reason) && 'pending'));
      const waiting = r.ok && citation && !['verified','local'].includes(citation);
      const pending=(waiting && citation === 'pending') || (trigTable && !trigMarks);
      const citationMessage = !waiting || pending ? '' : citation === 'unsupported'
        ? L({he:'אין עדיין תעודת Lean לצורת הכתיבה הזאת או לאחת האסמכתאות שלה.',en:'A Lean certificate is unavailable for this notation or one of its citations.'})
        : L({he:'האסמכתאות שנבחרו אינן מוכיחות את השורה.',en:'The cited rows do not establish this claim.'});
      const rowOK=r.ok && !waiting && (!trigTable || trigMarks?.[i]===true);
      const cls = pending?'is-pending':rowOK?'ok':'bad';
      const claimHTML = r.parsed.ok ? mathSpan(variables.display(row, r.parsed.notation || fmtClaim(r.parsed.claim))) : `<span class="raw" dir="ltr">${esc(row.text)}</span>`;
      return `<li class="prow ${cls}${r.goal && rowOK ? ' is-goal' : ''}${r.byLean || (trigTable && rowOK) ? ' by-lean' : ''}${state.editing === i ? ' is-editing' : ''}" data-i="${i}" tabindex="0">
        <span class="pnum">${i + 1}</span>
        <span class="pclaim">${claimHTML}${r.goal && rowOK ? `<span class="goal-tag">${t('pp.goalRow')}</span>` : ''}</span>
        <span class="preason">${row.reason ? reasonShort(row.reason) : '—'}${refsText(row.refs)}${row.auto ? `<span class="auto-tag" title="${t('pp.autoTitle')}">${icon('spark')}${t('pp.autoTag')}</span>` : ''}${row.skip ? `<span class="auto-tag skip-tag" title="${esc(PX('skipTagTitle'))}">${icon('spark')}${esc(PX('skipTag'))}</span>` : ''}</span>
        <span class="pstat" title="${pending?'Lean':rowOK ? t('pp.ok') : t('pp.bad')}">${pending?'…':icon(rowOK ? 'check' : 'x')}<span class="sr">${pending?'Lean':rowOK ? t('pp.ok') : t('pp.bad')}</span></span>
        <span class="pactions">
          <button type="button" class="mini mv-up" data-act="up" aria-label="${t('pp.moveUp', { n: i + 1 })}" title="${t('pp.moveUp', { n: i + 1 })}"${i === 0 ? ' disabled' : ''}>${icon('chevron')}</button>
          <button type="button" class="mini mv-down" data-act="down" aria-label="${t('pp.moveDown', { n: i + 1 })}" title="${t('pp.moveDown', { n: i + 1 })}"${i === results.length - 1 ? ' disabled' : ''}>${icon('chevron')}</button>
          <button type="button" class="mini" data-act="edit" aria-label="${t('pp.edit', { n: i + 1 })}">${icon('edit')}</button>
          <button type="button" class="mini" data-act="del" aria-label="${t('pp.delete', { n: i + 1 })}">${icon('trash')}</button>
        </span>
        ${!r.ok ? `<p class="pmsg">${msgHTML(r.msg)}</p>` : citationMessage ? `<p class="pmsg">${esc(citationMessage)}</p>` : ''}
        ${state.showLean && r.lean ? `<code class="plean${r.ok ? '' : ' is-err'}" dir="ltr">${leanHTML(r.lean)}</code>` : ''}
      </li>`;
    }).join('');
    // Keep the student's claim on one line. The numbered intermediate rows
    // remain available for inspection, editing, citations and Lean checking.
    const items = [...rowsEl.children];
    state.rows.forEach((row, last) => {
      if (!row.straightEnd || !row.straightGroup || !results[last].ok) return;
      let first = last;
      while (first > 0 && state.rows[first - 1].straightGroup === row.straightGroup && results[first - 1].ok) first--;
      if (first === last) return;
      const details = document.createElement('details');
      details.className = 'straight-steps';
      details.dataset.straightGroup = String(row.straightGroup);
      const label = document.createElement('summary');
      label.textContent = PX('straightDetails');
      const list = document.createElement('ol');
      list.className = 'prows';
      list.append(...items.slice(first, last));
      details.append(label, list);
      items[last].append(details);
      details.open = openGroups.has(details.dataset.straightGroup) || (state.editing != null && state.editing >= first && state.editing < last);
      const number = items[last].querySelector('.pnum');
      number.dir = 'ltr';
      const numberRows = () => { number.textContent = details.open ? String(last + 1) : `${first + 1}–${last + 1}`; };
      details.addEventListener('toggle', numberRows);
      numberRows();
    });
    const empty = $('#empty', root);
    if (empty) empty.hidden = state.rows.length > 0;
    $('#blocked', root).hidden = !result.blocked;
    // a given already in the proof is marked, and clicking it again adds nothing
    $$('.facts li[data-g]', root).forEach((li) => li.classList.toggle('is-used', givenRow(li) >= 0));
    renderSolved();
    renderComposerMeta();
    persist();
    toolsAfterRows(); // the hint lock and the conclusions list follow the rows (tools.js)
  }

  function renderSolved() {
    const box = $('#solved', root);
    const solved = result.solvedAt >= 0;
    box.hidden = !solved;
    $('#composer', root).classList.toggle('is-dim', solved);
    if (!solved) { box.innerHTML = ''; wasSolved = false; return; }
    if (!wasSolved) { toolNews = toolsOpenedNow(); theoremNews = !!p.proves && !solvedHere() && !fullAccess(); syncTools(); }
    const all = unit ? geometryStages(unit).flatMap(s => geometryQuestions(s.id,unit).map(q => ({stage:s.id,n:q.n}))) : problemList();
    const idx = all.findIndex((x) => x.stage === stage && x.n === n);
    const scoped = trig ? trigList(level) : [];
    const nextTrig = trig && scoped[scoped.indexOf(p) + 1];
    const nxt = bank || trig ? null : all[idx + 1] || (!unit && idx === all.length - 1 ? {stage: MIXED_STAGE.id, n: 1} : null);
    const nextHref = bank?.nextHref || (nextTrig ? trigHref(level, nextTrig) : nxt ? geometryHref(nxt.stage,nxt.n,unit) : '');
    box.innerHTML = `
      <div class="stamp${wasSolved ? ' on still' : ''}"><span>${t('pp.solved.stamp')}</span></div>
      <div class="solved-copy">
        <h3>${t('pp.solved.t')}</h3>
        <p>${t('pp.solved.p')}</p>
        ${nextHref || bank || trig ? '' : `<p class="muted">${t('pp.solved.last')}</p>`}
        ${theoremNews ? `<p class="tool-news">${icon('spark')}<span><b>${t('tool.theoremNew', { name: reasonShort(p.proves) })}</b> ${t('tool.theoremNewP')}</span></p>` : ''}
        ${toolNews.map((id) => `<p class="tool-news">${icon(TOOLS[id].icon)}<span><b>${t('tool.new', { name: t('tool.' + id) })}</b> ${t('tool.' + id + '.new')}</span></p>`).join('')}
        <div class="cta-row">
          ${nextHref ? `<a class="btn btn-primary" href="${esc(nextHref)}">${t('pp.solved.next')} ${icon('arrow', 'dir')}</a>` : ''}
          ${bank ? `<a class="btn btn-ghost" href="${esc(bank.backHref)}">${icon('map')} ${esc(bank.backLabel)}</a>` : `<a class="btn btn-ghost" href="${trig ? mixedHref(level) : geometryMap(unit)}">${icon('map')} ${trig ? L({he:'שאלות משולבות',en:'Mixed questions'}) : t('pp.solved.map')}</a>`}
        </div>
        <details class="lean-peek">
          <summary>${icon('code')} ${t('pp.solved.code')}</summary>
          ${leanPanel(p, (pic) => leanHTML(leanTheorem(p, result.results, result.solvedAt, pic)))}
        </details>
      </div>`;
    if (!wasSolved) {
      const stampEl = box.querySelector('.stamp');
      void stampEl.offsetWidth;
      stampEl.classList.add('on');
    }
    wasSolved = true;
  }

  function renderComposerMeta() {
    const nextN = state.editing != null ? state.editing + 1 : state.rows.length + 1;
    $('#cmpRow', root).textContent = state.editing != null ? t('pp.editing', { n: nextN }) : t('pp.row', { n: nextN });
    $('#addLabel', root).textContent = state.editing != null ? t('pp.update') : t('pp.add');
    $('#cancelEdit', root).hidden = state.editing == null;
    renderReasonField();
    const r = state.reason ? REASONS[state.reason] : null;
    $('#rinfo', root).innerHTML = r ? `<b>${esc(L(r.name))}.</b> ${rich(L(r.statement))}` : '';
    renderReferences();
    updateLiveLean();
  }

  function inferredAngleRow() {
    if (state.reason !== 'iso_converse' || state.refs.size) return null;
    return oppositeAngleRow(p, result.results, parseInput(proofInput()).claim, upto());
  }

  function selectedRefs(inferred = inferredAngleRow()) {
    return inferred ? [inferred] : [...state.refs].sort((a, b) => a - b);
  }

  function renderReferences() {
    const diameterEvidence = state.reason === 'semicircle' && p.pendingCollinear?.length;
    const needs = diameterEvidence ? 1 : REASONS[state.reason]?.refs;
    const field = $('#refsField', root);
    field.hidden = !needs;
    if (needs) {
      const maxRow = state.editing != null ? state.editing : state.rows.length;
      const inferred = inferredAngleRow();
      $('#refsHint', root).textContent = inferred ? t('pp.refsOppositeAngles', { n: inferred }) : diameterEvidence ? t('pp.refsDiameter') : needs === 'many' ? t('pp.refsPickMany') : needs === 1 ? t('pp.refsPick1') : t('pp.refsPick', { n: needs });
      $('#refChips', root).innerHTML = maxRow === 0
        ? `<span class="muted">${t('pp.refsNone')}</span>`
        : Array.from({ length: maxRow }, (_, i) => i + 1).map((k) => {
          const res = result.results[k - 1];
          const claim = res && res.parsed.ok ? variables.display(state.rows[k - 1], fmtClaim(res.parsed.claim)) : state.rows[k - 1].text;
          return `<button type="button" class="refchip${res && res.ok ? '' : ' is-bad'}" aria-pressed="${k === inferred || state.refs.has(k)}" data-k="${k}" title="${esc(claim)}"><b>${k}</b><span>${mathSpan(claim)}</span></button>`;
        }).join('');
    }
  }

  function updateLiveLean() {
    liveLean.hidden = !state.showLean;
    if (!state.showLean) return;
    const r = input.value.trim() ? parseInput(proofInput()) : null;
    const nn = state.editing != null ? state.editing + 1 : state.rows.length + 1;
    const claim = r && r.ok ? leanClaim(r.claim) : '…';
    const auto = currentAuto();
    const rid = state.reason || (auto && auto.reason);
    const reason = rid ? REASONS[rid].lean : '…';
    const refs = (state.reason ? selectedRefs() : auto ? auto.refs : []).sort((a, b) => a - b).map((k) => 's' + k).join(' ');
    liveLean.innerHTML = `<span class="ll-tag">${t('pp.livePrefix')}</span> ${leanHTML(`have s${nn} : ${claim} := ${reason}${refs ? ' ' + refs : ''}`)}`;
  }

  function updatePreview() {
    const v = proofInput();
    if (!v) {
      preview.innerHTML = `<span class="muted">${t('pp.previewEmpty')}</span>`;
      preview.className = 'claim-preview';
    } else if (chainParts(v)) {
      const parts = chainParts(v);
      preview.className = 'claim-preview is-ok';
      preview.innerHTML = `${esc(t('pp.chainSplit', { n: parts.length }))} ${parts.map((s) => mathSpan(fmtClaim(parseClaim(s, p).claim))).join(' · ')}`;
    } else {
      const r = parseInput(v);
      preview.className = 'claim-preview ' + (r.ok ? 'is-ok' : 'is-err');
      preview.innerHTML = r.ok ? mathSpan(v === input.value.trim() ? r.notation || fmtClaim(r.claim) : input.value.trim()) : msgHTML(r.error);
      // half-way through naming an angle by its points: what to tap next, not an error
      const bd = !r.ok && building(input.value, caretAt());
      if (bd) { preview.className = 'claim-preview'; preview.innerHTML = `<span class="muted">${esc(buildSaid(bd))}</span>`; }
    }
    syncPreviewHighlight();
    renderReasonField();
    if (state.reason === 'iso_converse') renderReferences();
    updateLiveLean();
    syncBuild();
  }

  const upto = () => (state.editing != null ? state.editing : state.rows.length);
  const citesUncheckedRow = () => [...state.refs].some(n => n > upto() || !result.results[n - 1]?.ok);

  // "AB = BC = CA": one row for each neighbouring pair (AB = BC, BC = CA), or null.
  function chainParts(text) {
    const parts = String(text).split('=').map((s) => s.trim());
    if (parts.length < 3 || parts.some((s) => !s)) return null;
    const out = parts.slice(1).map((s, i) => `${parts[i]} = ${s}`);
    return out.every((s) => parseClaim(variables.expand(s), p).ok) ? out : null;
  }
  // The rows of a chain go in where the claim was going, like skipped steps. A part that is a
  // given, an identity or a calculation gets its own reason; the others get the chosen reason.
  function addChain(parts) {
    if (!state.reason && reasonInput.value.trim()) {
      const exact = exactReason(reasonInput.value, p.allowed);
      if (!exact) { showMsg(`${icon('info')} ${t('pp.pickFromList')}`); reasonInput.focus(); openSugg(); return; }
      state.reason = exact;
    }
    const at = upto();
    let prefix = state.rows.slice(0, at);
    const keepInvalidCitation = citesUncheckedRow();
    for (const part of parts) {
      const entry = variables.proofRow({ text: part });
      const text = entry.text;
      const done = checkProof(p, prefix).results;
      const claim = parseClaim(text, p).claim;
      const a = autoReason(p, done, claim, prefix.length);
      const inferred = state.reason === 'iso_converse' && !state.refs.size && oppositeAngleRow(p, done, claim, prefix.length);
      const chosen = state.reason ? { reason: state.reason, refs: selectedRefs(inferred) } : null;
      const auto = a && p.allowed.includes(a.reason) ? { ...a, auto: true } : null;
      const withReason = reason => citeVariableGivens(p, [...prefix, { ...entry, ...reason }], prefix.length);
      const fits = reason => reason && checkProof(p, withReason(reason)).results.at(-1).ok;
      const pick = keepInvalidCitation || (trigTable && chosen) ? chosen : ([chosen, auto].find(fits) || chosen || auto);
      if (!pick) { showMsg(`${icon('info')} ${t('pp.needReason')}`); reasonInput.focus(); return; }
      prefix = withReason(pick);
    }
    const editing = state.editing != null;
    const extra = prefix.length - at - (editing ? 1 : 0);
    const later = state.rows.slice(editing ? at + 1 : at).map((r) => ({ ...r, refs: (r.refs || []).map((k) => (k > at ? k + extra : k)) }));
    state.rows = [...prefix, ...later];
    resetComposer();
    renderRows();
    refocus();
  }

  // A calculation (or an identity such as AB = AB) fills in its own reason.
  function currentAuto() {
    if (state.reason || citesUncheckedRow()) return null;
    const v = proofInput();
    if (!v) return null;
    const r = parseInput(v);
    if (!r.ok) return null;
    const a = autoReason(p, result.results, r.claim, upto());
    return a && p.allowed.includes(a.reason) ? a : null;
  }

  function showMsg(html) {
    const m = $('#cmpMsg', root);
    m.classList.remove('is-skip');
    m.hidden = !html;
    m.innerHTML = html || '';
  }

  function resetComposer() {
    input.value = '';
    state.reason = null;
    state.refs = new Set();
    state.editing = null;
    showMsg('');
    reasonInput.value = '';
    closeSugg();
    updatePreview();
  }

  // --- reason field: "given" and "algebra" as buttons, everything else typed with completion
  const reasonInput = $('#reasonInput', root);
  if (!bank?.bagrut) copyAnswerAfter($('.nb-head', root), () => {
    const lines = state.rows.map((row, i) =>
      proofLine(i + 1, variables.display(row), L(REASONS[row.reason]?.name), row.refs));
    const index = state.editing ?? lines.length;
    const claim = input.value.trim();
    const existing = state.rows[index];
    const sameAutoRow = existing?.auto && claim === variables.display(existing) && !state.reason && !reasonInput.value.trim();
    if (!sameAutoRow) lines[index] = proofLine(index + 1, claim,
      L(REASONS[state.reason]?.name) || reasonInput.value.trim(), selectedRefs());
    conclusion?.read().forEach((value, i) => {
      lines.push(namedAnswer(p.conclusion.fields?.[i] || p.conclusion.prompt, value.trim()));
    });
    return lines;
  });
  let composingReason = false;
  const sugg = $('#reasonSugg', root);
  const chosen = $('#reasonChosen', root);
  let active = -1;
  let options = [];

  // "given", "algebra", and the theorems the student has not used yet in a solved problem (play-extras.js)
  const quickWrap = $('.quick-reasons', root);
  let quickIds = ['given', 'algebra'];
  function renderQuick() {
    const fresh = newReasons(p, stage, progress(), pk);
    quickIds = ['given', 'algebra', ...fresh];
    quickWrap.classList.toggle('has-new', fresh.length > 0);
    const chip = (id) => {
      const isNew = fresh.includes(id);
      return `<button type="button" class="qchip${isNew ? ' is-new' : ''}" data-r="${id}" aria-pressed="${state.reason === id}"${isNew ? ` title="${esc(PX('newTitle'))}"` : ''}>${reasonShort(id)}${isNew ? `<span class="qnew">${esc(PX('newTag'))}</span>` : ''}</button>`;
    };
    // the new ones in a row of their own, which scrolls sideways on a phone (styles.css)
    quickWrap.innerHTML = ['given', 'algebra'].map(chip).join('') + (fresh.length ? `<span class="qnew-row">${fresh.map(chip).join('')}</span>` : '');
  }

  // Skip steps (a tool the admin opens): the rows the game would add for the claim being written.
  const skipOn = () => DEV_SKIP || toolOpen('skipSteps', solvedNow);
  let skipMemo = { key: null, val: null };
  function currentSkip() {
    if (!skipOn() || state.reason || reasonInput.value.trim() || citesUncheckedRow()) return null;
    const v = proofInput();
    if (!v || currentAuto()) return null;
    const key = `${v}|${upto()}|${rowsKey()}|${p.allowed.join()}`;
    if (skipMemo.key !== key) {
      let val = null;
      try { val = findSkip(p, state.rows, upto(), v); } catch (e) { console.warn('[skip]', e); }
      skipMemo = { key, val };
    }
    return skipMemo.val;
  }
  // A calculation that also needs an angle or segment addition read off the diagram (for every
  // student, play-extras.js findAddition): with "algebra" chosen, or with no reason at all. With a
  // theorem chosen whose statement the claim splits (∢AOC + ∢COD + ∢DOB = 180° by adjacent angles),
  // findTheoremAddition: the facts, the theorem's own statement, then the claim as a calculation.
  let addMemo = { key: null, val: null };
  function currentAddition() {
    if (citesUncheckedRow()) return null;
    if (!state.reason && reasonInput.value.trim()) return null;
    const v = proofInput();
    if (!v || (!state.reason && currentAuto())) return null;
    const theorem = state.reason && state.reason !== 'algebra' ? state.reason : null;
    const refs = selectedRefs();
    const key = `${v}|${upto()}|${rowsKey()}|${p.allowed.join()}|${state.reason || ''}|${refs.join()}`;
    if (addMemo.key !== key) {
      let val = null;
      // or a theorem that cites one row, from cited rows that give it by calculation (findCalcBridge),
      // or angles that fill a straight angle, with no reason or "straight angle" (findStraightSum)
      try {
        const explicit = trigTable && refs.length > 0;
        val = findTrigSubstitution(p, state.rows, upto(), v, state.reason, refs, explicit);
        if (!val && explicit) {
          if (theorem) val = findCalcBridge(p, state.rows, upto(), v, theorem, refs);
        } else if (!val) {
          val = findStraightSum(p, state.rows, upto(), v, state.reason)
            || (theorem ? findTheoremAddition(p, state.rows, upto(), v, theorem, refs) || findCalcBridge(p, state.rows, upto(), v, theorem, refs) : findAddition(p, state.rows, upto(), v));
        }
      } catch (e) { console.warn('[addition]', e); }
      addMemo = { key, val };
    }
    return addMemo.val;
  }
  // The fact rows go in first; the claim cites them (filled in by itself only when no reason was chosen).
  function additionRows(ad) {
    if (ad.theorem) return ad; // the theorem row already carries the student's reason and rows
    const n = ad.rows.length;
    const at = upto();
    let last = ad.rows[n - 1];
    if (!state.reason) last = { ...last, auto: true };
    else if (state.refs.size) {
      // the rows the student cited, with the added facts, when they are enough
      const mine = { ...last, refs: [...new Set([...state.refs, ...ad.rows.slice(0, -1).map((_, i) => at + 1 + i)])].sort((a, b) => a - b) };
      const trial = [...state.rows.slice(0, at), ...ad.rows.slice(0, -1), mine];
      if (checkProof(p, trial).results[trial.length - 1].ok) last = mine;
    }
    return { rows: [...ad.rows.slice(0, -1), last] };
  }
  const applyAddition = (ad) => applySkip(additionRows(ad), ad.done || 'addDone');
  // "row 2: ∢AOC + ∢COB = 180° (adjacent angles), then row 3: algebra (1, 2)"
  function skipStepsHTML(sk, first) {
    return sk.rows.map((r, i) => {
      const c = parseClaim(r.text, p);
      const last = i === sk.rows.length - 1;
      return `${last && i ? PX('then') : i ? ', ' : ''}${PX('rowN', { n: first + i })} ${last ? PX('yours') : mathSpan(c.ok ? fmtClaim(c.claim) : r.text)} (<b>${reasonShort(r.reason)}</b>${refsText(r.refs)})`;
    }).join('');
  }

  function renderReasonField() {
    const rid = state.reason;
    const quick = quickIds.includes(rid);
    $$('.qchip', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.r === rid)));
    chosen.hidden = !rid || quick;
    reasonInput.hidden = !!rid && !quick;
    if (rid && !quick) chosen.innerHTML = `<b>${reasonShort(rid)}</b><button type="button" class="mini" data-clear aria-label="${t('pp.reasonClear')}">${icon('x')}</button>`;
    renderAutoLine();
  }

  function renderAutoLine() {
    const auto = currentAuto();
    const line = $('#autoLine', root);
    const ad = auto ? null : currentAddition();
    const sk = auto || ad ? null : currentSkip();
    line.hidden = (!auto && !sk && !ad) || !!reasonInput.value.trim();
    line.classList.toggle('is-skip', !!(sk || ad));
    if (auto) line.innerHTML = `${icon('spark')} ${t('pp.autoNote', { r: `<b>${reasonShort(auto.reason)}</b>${refsText(auto.refs)}` })}`;
    else if (ad) line.innerHTML = `${icon('spark')} <span>${PX(ad.line || 'addLine', { steps: skipStepsHTML(additionRows(ad), upto() + 1) })}</span>`;
    else if (sk) line.innerHTML = `${icon('spark')} <span>${PX('skipLine', { steps: skipStepsHTML(sk, upto() + 1) })}</span>`;
  }

  function openSugg() {
    options = matchReasons(reasonInput.value, p.allowed, (id) => REASONS[id].playable || p.givens.some((g) => (g.also || []).includes(id)));
    active = options.findIndex((o) => !o.locked);
    // "צ.ז.ז" is not a congruence theorem in the Bagrut: say what to write instead.
    const aas = AAS_NAMES.includes(squash(reasonInput.value));
    sugg.innerHTML = (aas ? `<li class="sugg is-empty is-note" aria-disabled="true">${t('cur.aas')}</li>` : '') + (options.length
      ? options.map((o, i) => `<li role="option" id="rs-${i}" class="sugg${o.locked ? ' is-locked' : ''}${i === active ? ' is-active' : ''}" data-i="${i}" aria-disabled="${o.locked}">
          <span class="sg-name">${esc(L(o.r.name))}</span>
          <span class="sg-text">${o.locked ? `${icon('lock')} ${p.allowedAll && p.allowedAll.includes(o.id) ? t('tool.proveFirst', { q: provedInLabel(o.id) }) : t('pp.lockedAt', { n: stageNumber(o.r.stage) })}` : rich(L(o.r.statement))}</span>
        </li>`).join('')
      : aas ? '' : `<li class="sugg is-empty" aria-disabled="true">${t('pp.reasonNone')}</li>`);
    sugg.hidden = !reasonInput.value.trim();
    reasonInput.setAttribute('aria-expanded', String(!sugg.hidden));
    if (!composingReason && active >= 0) reasonInput.setAttribute('aria-activedescendant', `rs-${active}`);
    else reasonInput.removeAttribute('aria-activedescendant');
  }
  function closeSugg() {
    sugg.hidden = true;
    reasonInput.setAttribute('aria-expanded', 'false');
    reasonInput.removeAttribute('aria-activedescendant');
  }
  function moveActive(d) {
    const open = options.map((o, i) => (o.locked ? -1 : i)).filter((i) => i >= 0);
    if (!open.length) return;
    const pos = open.indexOf(active);
    active = open[(pos + d + open.length) % open.length];
    $$('.sugg', sugg).forEach((li) => li.classList.toggle('is-active', +li.dataset.i === active));
    reasonInput.setAttribute('aria-activedescendant', `rs-${active}`);
  }
  function pickReason(id) {
    state.reason = id;
    if (!(trigTable && state.refs.size && REASONS[id]?.refs)) {
      state.refs = new Set();
      if (id === 'algebra' || id === 'equi_angles') {
        const auto = autoFor(id);
        if (auto) state.refs = new Set(auto.refs);
      }
    }
    reasonInput.value = '';
    closeSugg();
    showMsg('');
    renderComposerMeta();
    updatePreview();
  }
  // The calculation rows for a claim, used to pre-mark rows when "algebra" is picked by hand.
  function autoFor(rid) {
    const v = proofInput();
    if (!v) return null;
    const r = parseInput(v);
    if (!r.ok) return null;
    const a = autoReason(p, result.results, r.claim, upto());
    return a && a.reason === rid ? a : null;
  }

  quickWrap.addEventListener('click', (e) => {
    const b = e.target.closest('.qchip');
    if (!b) return;
    if (state.reason === b.dataset.r) { clearReason(); return; }
    pickReason(b.dataset.r);
  });
  renderQuick();
  function clearReason() {
    state.reason = null;
    if (!trigTable) state.refs = new Set();
    renderComposerMeta();
    updatePreview();
  }
  chosen.addEventListener('click', (e) => {
    if (!e.target.closest('[data-clear]')) return;
    clearReason();
    reasonInput.focus();
  });
  reasonInput.addEventListener('compositionstart', () => { composingReason = true; });
  reasonInput.addEventListener('compositionend', () => {
    composingReason = false;
    if (document.activeElement === reasonInput) openSugg();
  });
  reasonInput.addEventListener('input', () => { showMsg(''); openSugg(); renderAutoLine(); });
  reasonInput.addEventListener('focus', () => { if (reasonInput.value.trim()) openSugg(); });
  reasonInput.addEventListener('keydown', (e) => {
    if (composingReason || e.isComposing || e.keyCode === 229) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); if (sugg.hidden) openSugg(); else moveActive(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveActive(-1); }
    else if (e.key === 'Escape') { closeSugg(); }
    else if (e.key === 'Enter' && !sugg.hidden && active >= 0) { e.preventDefault(); pickReason(options[active].id); }
  });
  sugg.addEventListener('pointerdown', e => e.preventDefault());
  sugg.addEventListener('click', (e) => {
    const li = e.target.closest('.sugg');
    if (!li?.hasAttribute('data-i') || li.getAttribute('aria-disabled') === 'true') return;
    pickReason(options[+li.dataset.i].id);
  });
  const outside = (e) => { if (!sugg.hidden && !e.target.closest('#reasonCombo')) closeSugg(); };
  document.addEventListener('pointerdown', outside);

  // --- events
  function formatClaimInput() {
    const v = formatInput(input.value);
    if (v !== input.value) {
      const a = input.selectionStart; const b = input.selectionEnd; const direction = input.selectionDirection;
      input.value = v;
      input.setSelectionRange(a, b, direction);
    }
    showMsg('');
    updatePreview();
  }
  input.addEventListener('compositionend', formatClaimInput);
  input.addEventListener('input', (e) => {
    if (!e.isComposing) formatClaimInput();
  });
  $$('.symkey', root).forEach((b) => b.addEventListener('click', () => {
    const s = b.dataset.sym;
    const a = input.selectionStart ?? input.value.length;
    const e = input.selectionEnd ?? input.value.length;
    if (s === '⌫') {
      const r = backspace(input.value, a, e);
      input.value = r.value;
      if (lastPointer === 'mouse' || document.activeElement === input) input.focus();
      input.setSelectionRange(r.caret, r.caret);
      showMsg('');
      updatePreview();
      return;
    }
    const ins = ['=', '≅', '∼', '⊥', '∥', '<', '>', '+', '−'].includes(s) ? ` ${s} ` : s;
    input.value = input.value.slice(0, a) + ins + input.value.slice(e);
    // On a phone, keep the keyboard closed while the student builds the claim from keys and taps.
    if (lastPointer === 'mouse' || document.activeElement === input) input.focus();
    input.setSelectionRange(a + ins.length, a + ins.length);
    updatePreview();
  }));
  $('#refChips', root).addEventListener('click', (e) => {
    const b = e.target.closest('.refchip');
    if (!b) return;
    const k = +b.dataset.k;
    if (state.refs.has(k)) state.refs.delete(k); else state.refs.add(k);
    renderComposerMeta();
  });
  $('#composer', root).addEventListener('submit', (e) => {
    e.preventDefault();
    if (composingReason) return;
    const text = input.value.trim();
    if (!text) { refocus(); preview.className = 'claim-preview is-err'; preview.innerHTML = msgHTML({ key: 'empty' }); return; }
    const chain = chainParts(text);
    if (chain) { addChain(chain); return; }
    if (!parseInput(proofInput()).ok) { refocus(); updatePreview(); return; }
    let row;
    if (!state.reason && reasonInput.value.trim()) {
      const exact = exactReason(reasonInput.value, p.allowed);
      if (!exact) { showMsg(`${icon('info')} ${t('pp.pickFromList')}`); reasonInput.focus(); openSugg(); return; }
      state.reason = exact;
    }
    const ad = currentAddition();
    if (ad) { applyAddition(ad); return; }
    if (state.reason) {
      if (state.reason === 'equi_angles' && !state.refs.size) state.refs = new Set(autoFor(state.reason)?.refs);
      row = { text, reason: state.reason, refs: selectedRefs() };
    } else {
      const auto = currentAuto();
      const sk = auto ? null : currentSkip();
      if (sk) { applySkip(sk); return; }
      if (!auto) { showMsg(`${icon('info')} ${t('pp.needReason')}`); reasonInput.focus(); return; }
      row = { text, reason: auto.reason, refs: auto.refs, auto: true };
    }
    const index = state.editing ?? state.rows.length;
    state.rows[index] = variables.proofRow(row);
    state.rows = citeVariableGivens(p, state.rows, index);
    resetComposer();
    renderRows();
    refocus();
  });
  // After a row goes in, the claim field takes the focus again, but on a phone only when the keyboard
  // was already open: a claim built from taps and keys leaves it closed.
  function refocus() {
    if (lastPointer === 'mouse' || typingNow) input.focus();
  }
  let typingNow = false; // the claim or reason field had the focus when the row was sent (Enter)
  $('#composer', root).addEventListener('submit', () => { typingNow = [input, reasonInput].includes(document.activeElement); }, true);
  // A sign key or the angle button doesn't take the focus from the claim, so an open keyboard stays open.
  for (const el of [...$$('.symkeys', root), angleBtn]) el.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
  $('#cancelEdit', root).addEventListener('click', () => { resetComposer(); renderRows(); });

  // Enter on a solved proof goes to the next question (the solved box's button), unless the key
  // belongs to something else: a button, a link, another field, or a claim or reason being written.
  const enterAbort = new AbortController();
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || e.repeat || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
    const next = result.solvedAt >= 0 && !$('#solved', root).hidden ? $('#solved .cta-row a.btn-primary', root) : null;
    if (!next) return;
    const el = e.target instanceof Element ? e.target : null;
    if (el && el.closest('button, a, summary, select, textarea, [contenteditable="true"]')) return;
    if (el === input || el === reasonInput) { if (input.value.trim() || reasonInput.value.trim()) return; }
    else if (el && el.tagName === 'INPUT') return;
    e.preventDefault();
    e.stopPropagation();
    next.click();
  }, { capture: true, signal: enterAbort.signal });

  // Skip steps: the rows go in where the claim was going; later rows move down, and their references
  // to the edited row or after it move with them. The student is told which rows the game wrote.
  function applySkip(sk, done = 'skipDone') {
    const at = upto();
    const editing = state.editing != null;
    const extra = sk.rows.length - (editing ? 1 : 0);
    const later = state.rows.slice(editing ? at + 1 : at).map((r) => ({ ...r, refs: (r.refs || []).map((k) => (k > at ? k + extra : k)) }));
    const added = sk.rows.map(r => ({ ...r }));
    if (sk.straightGroup || sk.foldSteps) {
      const group = 1 + state.rows.reduce((max, row) => Math.max(max, row.straightGroup || 0), 0);
      added.forEach(r => { r.straightGroup = group; });
      added[added.length - 1] = variables.proofRow({ ...added.at(-1), text: input.value.trim(), straightEnd: true });
    }
    state.rows = [...state.rows.slice(0, at), ...added, ...later];
    const note = `${icon('spark')} <span>${PX(done, { steps: skipStepsHTML(sk, at + 1) })}</span>`;
    resetComposer();
    renderRows();
    showMsg(note);
    $('#cmpMsg', root).classList.add('is-skip');
    if (lastPointer === 'mouse') input.focus();
  }

  rowsEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const i = +b.closest('.prow').dataset.i;
    if (b.dataset.act === 'up' || b.dataset.act === 'down') {
      moveRow(i, b.dataset.act === 'up' ? -1 : 1);
    } else if (b.dataset.act === 'del') {
      state.rows.splice(i, 1);
      state.rows.forEach((r) => { r.refs = r.refs.filter((k) => k !== i + 1).map((k) => (k > i + 1 ? k - 1 : k)); });
      if (state.editing != null) resetComposer();
      renderRows();
    } else {
      const row = state.rows[i];
      state.editing = i;
      input.value = variables.display(row);
      const suggestAgain = row.auto && !trigTable;
      state.reason = suggestAgain ? null : row.reason;
      state.refs = new Set(suggestAgain ? [] : row.refs);
      updatePreview();
      renderRows();
      // on a phone the composer comes into view with the keyboard still closed
      if (lastPointer === 'mouse') input.focus(); else $('#composer', root).scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  });
  // Swap a row with the one above or below it. References follow the rows, so a row that cited
  // row 3 still cites the same claim; a row moved above a row it cites turns red until fixed.
  function moveRow(i, d) {
    const j = i + d;
    if (j < 0 || j >= state.rows.length) return;
    const a = i + 1, b = j + 1;
    [state.rows[i], state.rows[j]] = [state.rows[j], state.rows[i]];
    state.rows.forEach((r) => { r.refs = (r.refs || []).map((k) => (k === a ? b : k === b ? a : k)).sort((x, y) => x - y); });
    if (state.editing === i) state.editing = j; else if (state.editing === j) state.editing = i;
    if (state.editing == null) state.refs = new Set([...state.refs].map((k) => (k === a ? b : k === b ? a : k)));
    renderRows();
    const btn = rowsEl.querySelector(`.prow[data-i="${j}"] [data-act="${d < 0 ? 'up' : 'down'}"]`);
    (btn && !btn.disabled ? btn : rowsEl.querySelector(`.prow[data-i="${j}"]`)).focus();
  }

  const rowHover = (e) => {
    const li = e.target.closest('.prow');
    if (!li) return;
    const r = result.results[+li.dataset.i];
    dg.highlight(r && r.parsed.ok ? claimToItems(r.parsed.claim) : []);
  };
  rowsEl.addEventListener('mouseover', rowHover);
  rowsEl.addEventListener('focusin', rowHover);
  rowsEl.addEventListener('mouseleave', syncPreviewHighlight);
  rowsEl.addEventListener('focusout', syncPreviewHighlight);

  leanToggle.addEventListener('change', () => { state.showLean = leanToggle.checked; store.set('showLean', state.showLean); renderRows(); });

  // --- tools that open with progress (tools.js)
  const hintBtn = $('#hintBtn', root);
  const givensBtn = $('#givensBtn', root);
  const autoRefsBtn = $('#autoRefsBtn', root);
  const askReasonBtn = $('#askReasonBtn', root);
  const cpctPanel = $('#cpctPanel', root);
  const toolsAbort = new AbortController(); // ends a hint wait when the student leaves the page
  let hintWaiting = false;
  let toolNews = []; // tools this solve opened, announced in the "solved" box
  let theoremNews = false; // this solve proved a theorem that now joins the toolbox
  const openedAt = Date.now();
  let tryTimer = 0; // re-checks the hint when its "try first" time runs out
  const factsEl = $('.facts', root);
  const viewAsWrap = $('#viewAsWrap', root);
  const viewAsSel = $('#viewAs', root);

  // This problem counts as solved as soon as the proof is complete, even before persist() saves it.
  const solvedNow = (s, k) => (s === stage && k === n && result.solvedAt >= 0) || isSolved(s, k);
  const toolsOpenedNow = () => (fullAccess() ? [] : Object.keys(TOOLS).filter((id) => toolOpen(id, solvedNow) && !toolOpen(id, isSolved)));

  function syncTools() {
    const open = toolOpen('fillGivens', solvedNow);
    givensBtn.classList.toggle('is-locked', !open);
    givensBtn.setAttribute('aria-disabled', String(!open));
    givensBtn.title = open ? t('tool.fillGivens.title') : toolLockText('fillGivens');
    givensBtn.innerHTML = `${icon(open ? TOOLS.fillGivens.icon : 'lock')} <span>${t('tool.fillGivens')}</span>`;
    autoRefsBtn.hidden = !toolOpen('autoRefs', solvedNow);
    autoRefsBtn.title = t('tool.autoRefs.title');
    askReasonBtn.hidden = !toolOpen('askReason', solvedNow);
    askReasonBtn.title = t('tool.askReason.title');
    const click = toolOpen('clickFacts', solvedNow);
    factsEl.classList.toggle('facts-click', click);
    $$('.fact-action', factsEl).forEach((button) => {
      button.disabled = !click;
      button.title = click ? t(button.closest('[data-g]') ? 'tool.clickFacts.titleGiven' : 'tool.clickFacts.title') : '';
    });
    viewAsWrap.hidden = !realAdmin();
    viewAsSel.value = viewAs() || '';
    syncHint();
  }

  function toolsAfterRows() {
    syncHint();
    renderConclusions();
  }

  // Under the proof: congruences the rows already give every condition for (tools.js congCandidates),
  // and the corresponding sides and angles of each congruence row, ready to add.
  let conclusions = [];
  let congs = [];
  function renderConclusions() {
    const open = toolOpen('cpctList', solvedNow) && result.solvedAt < 0;
    conclusions = open ? congConclusions(p, result.results) : [];
    congs = open ? congCandidates(p, result.results, state.rows) : [];
    cpctPanel.hidden = !conclusions.length && !congs.length;
    cpctPanel.innerHTML = (congs.length ? `
      <div class="cpct-group">
        <p class="cpct-head">${icon(TOOLS.cpctList.icon)} <span>${t('tool.cpctList.congHead')}</span></p>
        <div class="cpct-chips">${congs.map((c, ci) => `<button type="button" class="cpct-chip" data-c="${ci}" title="${esc(t('tool.cpctList.congHint'))}">${mathSpan(c.text)} <small>(${reasonShort(c.reason)})</small></button>`).join('')}</div>
      </div>` : '') + conclusions.map((g, gi) => `
      <div class="cpct-group">
        <p class="cpct-head">${icon(TOOLS.cpctList.icon)} <span>${t('tool.cpctList.head', { n: g.n })}</span> ${mathSpan(fmtClaim(g.claim))}</p>
        <div class="cpct-chips">${g.items.map((it, ii) => `<button type="button" class="cpct-chip" data-g="${gi}" data-i="${ii}" title="${esc(t('tool.cpctList.hint'))}">${mathSpan(it.text)}</button>`).join('')}</div>
      </div>`).join('');
  }

  // Seconds until the hint opens: first the student tries, then each hint costs a longer wait.
  const hintLeft = () => hintTryLeft({
    ownRows: state.rows.filter((r) => !r.filled).length,
    earned: !!bank?.bagrut || state.hints > 0 || solvedHere(),
    since: openedAt,
  });

  function syncHint() {
    const done = state.hints >= p.hints.length;
    const closed = !toolOpen('hint', solvedNow); // the settings can close hints for a track
    const left = closed ? 0 : hintLeft();
    const locked = !done && (closed || left > 0);
    hintBtn.classList.toggle('is-locked', locked);
    hintBtn.setAttribute('aria-disabled', String(locked));
    hintBtn.innerHTML = `${icon(locked ? 'lock' : TOOLS.hint.icon)} <span>${t('pp.hint')}</span>`;
    hintBtn.title = closed ? toolLockText('hint')
      : left > 0 ? t('tool.hint.tryFirstTitle', { time: durationText(toolSettings().tryFirst) })
        : fullAccess() || done ? '' : t('tool.hint.title', { s: hintSeconds(state.hints) });
    clearTimeout(tryTimer);
    if (!done && !closed && left > 0) tryTimer = setTimeout(syncHint, left * 1000 + 100);
  }

  function renderHints() {
    const box = $('#hintBox', root);
    box.hidden = !state.hints;
    box.innerHTML = p.hints.slice(0, state.hints).map((h, i) => `<p><span class="hint-n">${t('pp.hintN', { n: i + 1, m: p.hints.length })}</span>${rich(L(h))}</p>`).join('');
    hintBtn.disabled = state.hints >= p.hints.length;
  }

  hintBtn.addEventListener('click', async () => {
    if (hintWaiting || state.hints >= p.hints.length) return;
    if (bank?.bagrut) {
      hintWaiting = true;
      await toolsReady;
      hintWaiting = false;
      if (toolsAbort.signal.aborted) return;
    }
    if (!toolOpen('hint', solvedNow)) { showMsg(`${icon('lock')} ${toolLockText('hint')}`); return; }
    const left = hintLeft();
    if (left > 0) { showMsg(`${icon('lock')} ${t('tool.hint.tryFirst', { s: left })}`); return; }
    hintWaiting = true;
    const ok = await hintWait({ seconds: hintSeconds(state.hints), signal: toolsAbort.signal });
    hintWaiting = false;
    if (!ok) return;
    state.hints = Math.min(state.hints + 1, p.hints.length);
    save({ hints: state.hints });
    renderHints();
    syncHint();
  });

  givensBtn.addEventListener('click', () => {
    if (!toolOpen('fillGivens', solvedNow)) { showMsg(`${icon('lock')} ${toolLockText('fillGivens')}`); return; }
    const filled = fillGivens(p, state.rows);
    if (!filled) { showMsg(`${icon('info')} ${t('tool.fillGivens.none')}`); return; }
    // The rows move down, so a row being edited and the rows picked as references move with them.
    state.rows = filled.rows;
    if (state.editing != null) state.editing += filled.add;
    state.refs = new Set([...state.refs].map((k) => k + filled.add));
    showMsg('');
    renderRows();
  });

  autoRefsBtn.addEventListener('click', () => {
    if (!toolOpen('autoRefs', solvedNow) || !state.reason) return;
    const found = findRefs(p, state.rows, upto(), proofInput(), state.reason);
    if (!found || found.error) {
      showMsg(`${icon('info')} ${t(found ? 'tool.autoRefs.noClaim' : 'tool.autoRefs.none')}`);
      if (found) input.focus();
      return;
    }
    state.refs = new Set(found.refs);
    showMsg('');
    renderComposerMeta();
  });

  // "Ask for a reason": the reason and its rows go into the composer; the student adds the row.
  askReasonBtn.addEventListener('click', () => {
    if (!toolOpen('askReason', solvedNow)) return;
    // In a chain, the theorem for the parts that are not identities or calculations.
    const parts = chainParts(proofInput()) || [proofInput()];
    const finds = parts[0] ? parts.map((s) => findReason(p, state.rows, upto(), s)) : [{ error: 'noClaim' }];
    const plain = ['given', 'algebra', 'common_side', 'common_angle'];
    const found = finds.find((f) => f && !f.error && !plain.includes(f.reason)) || finds.find((f) => f && !f.error) || finds[0];
    if (!found || found.error) {
      showMsg(`${icon('info')} ${t(found ? 'tool.autoRefs.noClaim' : 'tool.askReason.none')}`);
      if (found) input.focus();
      return;
    }
    state.reason = found.reason;
    state.refs = new Set(found.refs);
    reasonInput.value = '';
    closeSugg();
    renderComposerMeta();
    updatePreview();
    showMsg(`${icon('spark')} ${t('tool.askReason.found', { r: `<b>${reasonShort(found.reason)}</b>${refsText(found.refs)}` })}`);
  });

  cpctPanel.addEventListener('click', (e) => {
    const b = e.target.closest('.cpct-chip');
    if (!b) return;
    if (b.dataset.c != null) {
      // a congruence: its shared side or angle first (if any), then the congruence row citing it
      const c = congs[+b.dataset.c];
      if (!c) return;
      for (const x of c.extra) state.rows.push({ ...x, filled: true });
      state.rows.push({ text: c.text, reason: c.reason, refs: c.refs, filled: true });
      renderRows();
      return;
    }
    const it = conclusions[+b.dataset.g] && conclusions[+b.dataset.g].items[+b.dataset.i];
    if (!it) return;
    state.rows.push({ text: it.text, reason: it.reason, refs: it.refs, filled: true });
    renderRows();
  });

  // The row that already states this given, or -1.
  function givenRow(li) {
    const g = p.givensParsed[+li.dataset.g];
    if (!g) return -1;
    const k = claimKey(g);
    return result.results.findIndex((x) => x.ok && x.parsed.ok && claimKey(x.parsed.claim) === k);
  }
  // A given is a proof row. A goal starts a claim whose justification the student chooses.
  function copyFact(li) {
    if (li.dataset.g != null && p.givensParsed[+li.dataset.g]) {
      const at = givenRow(li);
      if (at >= 0) {
        const message = t('tool.clickFacts.already', { n: at + 1 });
        $('#factStatus', root).textContent = message;
        showMsg(`${icon('info')} ${message}`);
        const row = rowsEl.querySelector(`.prow[data-i="${at}"]`);
        const details = row?.closest('details.straight-steps');
        if (details) details.open = true;
        if (row) { row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash'); }
        return;
      }
      state.rows.push({ text: fmtClaim(p.givensParsed[+li.dataset.g]), reason: 'given', refs: [] });
      showMsg('');
      renderRows();
      $('#factStatus', root).textContent = t('tool.clickFacts.added', { n: state.rows.length });
      return;
    }
    const r = parseClaim(li.dataset.claim, p);
    input.value = r.ok ? fmtClaim(r.claim) : li.dataset.claim;
    pickReason(null);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.setSelectionRange(input.value.length, input.value.length);
    reasonInput.focus();
  }
  factsEl.addEventListener('click', (e) => {
    const button = e.target.closest('.fact-action:enabled');
    if (button && toolOpen('clickFacts', solvedNow)) copyFact(button.closest('li'));
  });

  viewAsSel.addEventListener('change', () => setViewAs(viewAsSel.value));
  // Settings, the user, or the admin's student view changed: redraw everything the tools touch.
  // (renderRows re-checks the proof, since an admin's view can change which theorems are earned.)
  const offTools = onToolsChange(() => { earnReasons(); renderQuick(); syncTools(); renderHints(); renderRows(); });

  syncTools();
  renderHints();

  let resetArmed = null;
  $('#resetBtn', root).addEventListener('click', (e) => {
    const btn = e.currentTarget;
    if (!resetArmed) {
      btn.classList.add('armed');
      btn.querySelector('span:last-child').textContent = t('pp.resetConfirm');
      resetArmed = setTimeout(() => { resetArmed = null; btn.classList.remove('armed'); btn.querySelector('span:last-child').textContent = t('pp.reset'); }, 3000);
      return;
    }
    clearTimeout(resetArmed); resetArmed = null;
    btn.classList.remove('armed');
    btn.querySelector('span:last-child').textContent = t('pp.reset');
    state.rows = [];
    conclusion?.write();
    resetComposer();
    wasSolved = false;
    renderRows();
  });

  updatePreview();
  renderRows();
  return () => {
    fitAbort.abort();
    ++trigGeneration; clearTimeout(trigTimer);
    fitWatch.disconnect();
    if (resetArmed) clearTimeout(resetArmed);
    document.removeEventListener('pointerdown', outside);
    enterAbort.abort();
    toolsAbort.abort();
    clearTimeout(leanTimer);
    clearTimeout(tryTimer);
    offTools();
  };
}

// ---------------------------------------------------------------- start

initAccounts({ rerender: render, routeName: () => currentRoute().name });
render();
