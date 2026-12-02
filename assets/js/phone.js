import { insertPick } from './play-extras.js';
import { earned } from './trig-credit.js?v=explicit-refs-1';
import { MIXED_STAGE } from './mixed-stage.js';

// Loaded by the live geometry site for installed phone apps. Keep the site's diagram, editor,
// account and checker instances mounted while switching between phone views.
(() => {
  const root = document.getElementById('app');
  if (!root) return;
  const phone = matchMedia('(max-width: 1040px)');
  const tr = (he, en) => document.documentElement.lang === 'en' ? en : he;
  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const button = (cls, text) => {
    const el = node('button', cls, text);
    el.type = 'button';
    return el;
  };
  const link = (href, cls, text) => {
    const el = node('a', cls, text);
    el.href = href;
    return el;
  };
  const at = name => new URL('assets/js/' + name + '.js', document.baseURI).href;
  const readProgress = () => {
    try { return JSON.parse(localStorage.getItem('lg.progress')) || {}; } catch { return {}; }
  };

  async function home(hero) {
    if (hero.dataset.phoneHome) return;
    hero.dataset.phoneHome = 'loading';
    try {
      const [data, diagrams, { icon }] = await Promise.all([import(at('data')), import(at('diagram')), import(at('icons'))]);
      if (!hero.isConnected) return;
      const { catalogData } = await import(at('collection-player'));
      const mixed = await catalogData().catch(() => ({questions: []}));
      if (!hero.isConnected) return;
      const list = data.problemList().concat(mixed.questions.map(problem => ({stage: MIXED_STAGE.id, n: problem.n, problem})));
      const progress = readProgress();
      const saved = item => {
        const key=data.progressKey(item.stage,item.n), record=progress[key];
        return {...record,solved:earned(key,record)};
      };
      const last = sessionStorage.getItem('lg.phone.question');
      const pending = list.filter(item => !saved(item).solved);
      const href = item => '#/hs/geometry/' + item.stage + '/' + item.n;
      const next = pending.find(item => href(item) === last) || pending.find(item => saved(item).rows?.length) || pending[0] || list[0];
      if (!next) return;
      const isMixed = next.stage === MIXED_STAGE.id;
      const stage = isMixed ? MIXED_STAGE : data.stageById(next.stage);
      const drawing = isMixed ? (await import(at('collection-proof'))).drawingFor(next.problem) : next.problem;
      if (!hero.isConnected) return;
      const localized = obj => tr(obj.he, obj.en);
      const complete = list.length - pending.length;
      const section = node('div', 'phone-home wrap');
      section.append(node('h1', '', tr('תרגול בגאומטריה', 'Geometry practice')));
      const card = link(href(next), 'phone-next');
      const meta = node('div', 'phone-meta');
      meta.append(node('span', '', localized(stage.name)), node('span', '', tr('שאלה ', 'Question ') + next.n));
      const art = node('div', 'phone-art');
      art.setAttribute('aria-hidden', 'true');
      art.append(diagrams.renderDiagram(drawing, { width: 360, height: 174, pad: 32, animate: false }).el);
      const action = node('span', 'phone-primary');
      action.append(node('span', '', saved(next).solved ? tr('תרגול חוזר', 'Practise again') :
        (saved(next).rows?.length || href(next) === last) ? tr('המשך תרגול', 'Continue practice') : tr('לפתיחת השאלה', 'Open question')));
      action.insertAdjacentHTML('beforeend', icon('arrow', 'dir'));
      const title = isMixed ? tr(next.problem.title, next.problem.en?.title || next.problem.title) : localized(next.problem.title);
      card.append(meta, node('h2', '', title), art, action);
      section.append(card);
      const routes = node('nav', 'phone-routes');
      routes.setAttribute('aria-label', tr('מסלולי תרגול', 'Practice routes'));
      for (const [url, glyph, label, detail] of [
        ['#/hs/geometry', 'map', tr('כל שלבי הגאומטריה', 'Geometry stages'), tr(complete+' מתוך '+list.length+' שאלות הושלמו', complete+' of '+list.length+' questions complete')],
        ['#/bank', 'edit', tr('מאגר שאלות המורים', 'Teacher question bank')],
        [data.UNI_SITE, 'globe', tr('קורסים באוניברסיטה', 'University courses')]
      ]) {
        const a = link(url, 'phone-route');
        a.insertAdjacentHTML('afterbegin', icon(glyph));
        const name = node('span', 'phone-route-name', label);
        if (detail) name.append(node('small', '', detail));
        a.append(name);
        a.insertAdjacentHTML('beforeend', icon('chevron', 'dir'));
        routes.append(a);
      }
      section.append(routes);
      const accounts = node('div', 'phone-accounts');
      accounts.append(link('#/login', '', tr('כניסה לחשבון', 'Log in')), link('#/join', '', tr('הרשמה', 'Sign up')));
      section.append(accounts);
      // Keep the site's information and its scroll links available from the app.
      const about = node('details', 'phone-about');
      about.append(node('summary', '', tr('על המשחק והנושאים', 'About the game and topics')));
      for (const part of [...root.children]) {
        if (part.matches('.section, .band')) about.append(part);
      }
      section.append(about);
      hero.prepend(section);
      hero.dataset.phoneHome = 'ready';
    } catch (e) {
      delete hero.dataset.phoneHome;
      console.warn('Phone practice home:', e);
    }
  }

  function stages(journey) {
    if (journey.classList.contains('phone-stages')) return;
    function addDetails(body) {
      const title = body.querySelector('h3'), level = body.querySelector('.stage-label');
      const pips = [...body.querySelectorAll('.pip')];
      if (!title || !level || !pips.length) return;
      const details = node('details'), summary = node('summary');
      const count = body.dataset.questionCount;
      const progress = pips.filter(a => a.classList.contains('done')).length + ' / ' + pips.length;
      const badge = node('span', 'phone-stage-count', count || progress);
      if (!count) badge.setAttribute('aria-label', tr('שאלות שהושלמו', 'Questions completed') + ' ' + progress);
      summary.append(level, title, badge);
      details.append(summary);
      for (const child of [...body.children]) details.append(child);
      for (const pip of count ? [] : pips) {
        const name = node('span', 'phone-question-name', pip.title);
        pip.append(name);
      }
      body.append(details);
    }
    journey.querySelectorAll('.stage.is-open .stage-body').forEach(addDetails);
    // The editor-backed stage arrives after the built-in stage cards.
    const additions = new MutationObserver(records => {
      for (const record of records) for (const item of record.addedNodes) {
        if (item.nodeType !== 1 || !item.matches('.stage.is-open')) continue;
        addDetails(item.querySelector('.stage-body'));
      }
    });
    additions.observe(journey, {childList: true});
    journey.classList.add('phone-stages');
  }

  let active = null;
  function prepareProof(pp) {
    const q = sel => pp.querySelector(sel);
    const input = q('#claimInput'), rows = q('#rows'), composer = q('#composer');
    const diagram = q('#diagram'), solved = q('#solved');
    if ((!input && !pp.classList.contains('trig-player')) || !rows || !composer || !diagram || !solved) return null;
    const verification = q('[data-proof-verification]');
    function placeVerification() {
      if (!verification) return;
      if (phone.matches) composer.after(verification);
      else solved.before(verification);
    }
    placeVerification();
    phone.addEventListener('change', placeVerification);
    const question = location.hash;
    if (/^#\/hs\/geometry\/L\d+\/\d+$/.test(question)) sessionStorage.setItem('lg.phone.question', question);
    const source = q('.pp-bar .crumbs a:last-of-type');
    if (source) {
      const up = link(source.getAttribute('href'), 'phone-up', source.hash === '#/hs/geometry' ? tr('כל השלבים', 'All stages') : source.textContent);
      q('.pp-bar').prepend(up);
    }
    const dock = node('nav', 'phone-dock');
    dock.setAttribute('aria-label', tr('סביבת ההוכחה', 'Proof workspace'));
    const questionButton = button('', tr('השאלה', 'Question'));
    const solutionButton = button('', tr('פתרון', 'Solution'));
    questionButton.dataset.phoneView = 'question';
    solutionButton.dataset.phoneView = 'solution';
    questionButton.onclick = () => select('question');
    solutionButton.onclick = () => select('solution');
    dock.append(questionButton, solutionButton);
    pp.append(dock);
    const showDiagram = button('phone-diagram-toggle');
    showDiagram.setAttribute('aria-controls', 'diagram');
    showDiagram.onclick = () => select(view === 'diagram' ? 'solution' : 'diagram');
    diagram.append(showDiagram);

    // Consecutive taps build one type of expression at the original insertion point.
    let run, interrupted;
    input?.addEventListener('input', () => { run = null; });
    input?.addEventListener('pointerdown', () => { run = null; });
    composer.addEventListener('click', e => { if (e.target.closest('[data-sym]')) run = null; });
    composer.addEventListener('submit', () => { run = null; });
    pp.composePhonePick = (hit, caret, pick) => {
      if (!phone.matches || !['ang', 'seg', 'tri'].includes(hit.kind)) {
        run = null;
        return pick;
      }
      if (!run || input.value !== run.value || caret !== run.caret || input.selectionEnd !== caret) {
        const at = caret - (hit.replaceLength || 0);
        run = { base: input.value.slice(0, at) + input.value.slice(input.selectionEnd), at };
        interrupted = null;
      }
      if (hit.kind !== run.kind) {
        if (interrupted?.kind === hit.kind) {
          // Angle, stray side, angle: compare the two intended angles.
          run = interrupted;
          interrupted = null;
          pick = insertPick(run.value, run.caret, hit);
        } else {
          interrupted = run.kind ? run : null;
          pick = insertPick(run.base, run.at, hit);
          run = { base: run.base, at: run.at, kind: hit.kind, angles: [],
            prefix: pick.value.slice(0, pick.caret - hit.text.length) };
        }
      } else if (!hit.replaceLength) {
        interrupted = null;
      }
      if (hit.kind === 'ang') {
        run.angles.push(hit.text);
        if (run.angles.length >= 3) {
          const head = run.prefix + run.angles.join(' + ');
          pick = { value: head + pick.value.slice(pick.caret), caret: head.length };
        }
      }
      run.value = pick.value;
      run.caret = pick.caret;
      return pick;
    };
    const status = node('p', 'phone-feedback');
    status.setAttribute('role', 'status');
    composer.prepend(status);
    const numbers = q('.numkeys'), symbols = q('.symkeys:not(.numkeys)');
    const label = q('label[for="claimInput"]');
    if (numbers && symbols && label) {
      const mode = node('div', 'phone-key-modes');
      const signs = button('', tr('סימנים', 'Symbols'));
      const digits = button('', tr('מספרים', 'Numbers'));
      const showNumbers = on => {
        composer.dataset.phoneKeys = on ? 'numbers' : 'symbols';
        signs.setAttribute('aria-pressed', String(!on));
        digits.setAttribute('aria-pressed', String(on));
      };
      signs.onclick = () => showNumbers(false);
      digits.onclick = () => showNumbers(true);
      mode.append(signs, digits);
      const heading = node('div', 'phone-input-heading');
      label.before(heading);
      heading.append(label, mode);
      const erase = symbols.querySelector('.symkey-del');
      if (erase) {
        const backspace = button('symkey phone-number-delete', erase.textContent);
        backspace.setAttribute('aria-label', erase.getAttribute('aria-label'));
        backspace.onclick = () => erase.click();
        numbers.append(backspace);
      }
      showNumbers(false);
    }
    const empty = node('p', 'phone-proof-empty', tr('השורות שייכתבו יופיעו כאן.', 'Your proof rows will appear here.'));
    if (!q('#empty')) q('.ptable').append(empty);

    let view = 'question';
    function select(next, scroll = true) {
      view = next;
      pp.dataset.phonePane = next;
      questionButton.setAttribute('aria-pressed', String(next === 'question'));
      solutionButton.setAttribute('aria-pressed', String(next !== 'question'));
      showDiagram.textContent = next === 'diagram' ? tr('חזרה לטבלה', 'Back to table') : tr('הגדלת השרטוט', 'Enlarge diagram');
      showDiagram.setAttribute('aria-expanded', String(next === 'diagram'));
      if (scroll && phone.matches) window.scrollTo({top:0, behavior:'instant'});
    }
    select(view, false);
    // Reveal the editor before the game's own edit/fact handler tries to focus it.
    pp.addEventListener('click', e => {
      if (!phone.matches) return;
      if (e.target.closest('[data-act="edit"]') ||
          (view === 'question' && e.target.closest('.facts-click .goal li[data-claim]'))) select('solution', false);
    }, true);
    let wasSolved = !solved.hidden;
    let firstBeforeSubmit;
    composer.addEventListener('submit', () => { firstBeforeSubmit = rows.firstElementChild; }, true);
    composer.addEventListener('submit', () => {
      // The game replaces the row elements only when it accepts an entry for checking.
      if (!phone.matches || firstBeforeSubmit === rows.firstElementChild) return;
      const bad = rows.querySelector('.bad');
      if (bad) {
        select('solution', false);
        bad.focus({preventScroll:true});
        bad.scrollIntoView({block:'center', behavior:'instant'});
      } else if (rows.querySelector('.is-pending')) {
        status.textContent = '';
      } else {
        status.textContent = tr('השורה נבדקה ונשמרה בהוכחה.', 'Row checked and saved in your proof.');
      }
    });
    composer.addEventListener('input', () => { status.textContent = ''; });
    function sync() {
      const count = rows.childElementCount;
      empty.hidden = count > 0;
      if (!solved.hidden && !wasSolved && phone.matches) {
        status.textContent = '';
        select('solution', false);
        solved.scrollIntoView({block:'center', behavior:'instant'});
      }
      wasSolved = !solved.hidden;
    }
    const watcher = new MutationObserver(sync);
    watcher.observe(rows, {childList:true});
    watcher.observe(solved, {attributes:true, attributeFilter:['hidden']});
    sync();
    return { pp, question, select, view:() => view, dispose() {
      watcher.disconnect();
      phone.removeEventListener('change', placeVerification);
    } };
  }

  function mount() {
    const pp = root.querySelector('.pp');
    if (active?.pp !== pp) {
      const restore = active && active.question === location.hash ? active.view() : 'question';
      active?.dispose();
      active = pp ? prepareProof(pp) : null;
      active?.select(restore, false);
    }
    const hero = root.querySelector('.hero');
    if (hero) home(hero);
    root.querySelectorAll('.journey').forEach(stages);
  }
  document.addEventListener('click', e => {
    const id = e.target.closest('[data-scroll]')?.dataset.scroll;
    const about = id && document.getElementById(id)?.closest('.phone-about');
    if (about) about.open = true;
  }, true);
  window.leanPhoneBack = () => {
    if (!active || !phone.matches || active.view() === 'question') return false;
    const collapse = active.view() === 'diagram';
    active.select(collapse ? 'solution' : 'question');
    active.pp.querySelector(collapse ? '.phone-diagram-toggle' : '[data-phone-view="question"]').focus({preventScroll:true});
    return true;
  };
  new MutationObserver(mount).observe(root, {childList:true});
  mount();
})();
