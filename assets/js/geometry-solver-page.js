import * as geo from './geo.js';
import { PROBLEMS, REASONS } from './data.js';
import { renderDiagram } from './diagram.js';
import { setLang } from './i18n.js';

const params = new URLSearchParams(location.search);
const en = params.get('lang') === 'en',
  lang = en ? 'en' : 'he';
setLang(lang);
const say = (he, english) => (en ? english : he);
const el = (id) => document.getElementById(id);
el('back').textContent = say('חזרה לגיאומטריה', 'Back to geometry');
el('language').textContent = say('English', 'עברית');
el('title').textContent = say('פותר גיאומטריה', 'Geometry solver');
document.title = el('title').textContent + ' · LEANgame';
el('question-label').textContent = say('שאלה', 'Question');
el('import-label').textContent = say('טעינת שאלה מקובץ JSON', 'Load a question from a JSON file');
el('givens-label').textContent = say('נתונים, אחד בכל שורה', 'Givens, one per line');
el('goals-label').textContent = say('מה להוכיח או לחשב?', 'What should the solver prove or calculate?');
el('help').textContent = say(
  'אפשר לכתוב AB = ? כדי לחשב אורך. לכל יעד יש להקדיש שורה.',
  'Write AB = ? to find a length. Put each goal on its own line.',
);
el('solve').textContent = say('חיפוש הוכחה', 'Find a proof');
el('lean').textContent = say('בדיקה ב־Lean במכשיר', 'Check with Lean on this device');

const items = new Map();
for (const [stage, bank] of Object.entries(PROBLEMS))
  for (const q of bank) {
    const key = stage + '/' + q.n;
    items.set(key, { stage, q });
    el('question').add(new Option(stage.slice(1) + '.' + q.n + ' · ' + q.title[lang], key));
  }
let worker,
  check,
  request,
  result,
  diagram,
  initialFigure,
  generation = 0;
function clear() {
  generation++;
  worker?.terminate();
  worker = null;
  check?.reset();
  check = null;
  result = null;
  el('solve').disabled = false;
  el('lean').hidden = true;
  el('lean').disabled = false;
  el('proof').replaceChildren();
  el('kernel').replaceChildren();
  el('status').textContent = '';
  if (diagram && initialFigure) diagram.sync(initialFigure);
}
function load() {
  clear();
  const key = el('question').value,
    { stage, q } = items.get(key);
  const placeholder = (s) => s.replace(/=\s*\?\s*$/, '=0');
  const p = geo.prepareProblem(
    { ...q, goal: placeholder(q.goal), additionalGoals: q.additionalGoals?.map(placeholder) },
    stage,
  );
  el('givens').value = q.givens.map((g) => g.claim).join('\n');
  el('goals').value = [q.goal, ...(q.additionalGoals || [])]
    .map((text) => {
      if (text.includes('?')) return text;
      const c = geo.parseClaim(text, p).claim;
      if (c?.type === 'eq' && c.L.terms.length && !c.R.terms.length)
        return text.split('=')[0].trim() + ' = ?';
      return text;
    })
    .join('\n');
  initialFigure = { ...p, marks: [] };
  diagram = renderDiagram(initialFigure, { animate: false, label: say('שרטוט השאלה', 'Question diagram') });
  el('figure').replaceChildren(diagram.el);
  el('conditions').textContent = (q.config || [])
    .map(
      (c) =>
        c.text?.[lang]?.replaceAll('$', '') ||
        (c.type === 'between'
          ? say(c.o + ' בין ' + c.a + ' ל־' + c.b, c.o + ' lies between ' + c.a + ' and ' + c.b)
          : c.type === 'circle'
            ? say('מעגל שמרכזו ', 'Circle centered at ') + c.o + ' (' + c.on.join(', ') + ')'
            : c.type === 'tangent'
              ? c.p + c.t + ' ⊥ ' + c.o + c.t
              : ''),
    )
    .filter(Boolean)
    .join(' · ');
  params.set('q', key);
  history.replaceState(null, '', '?' + params);
  const other = new URLSearchParams(params);
  other.set('lang', en ? 'he' : 'en');
  el('language').href = '?' + other;
}
el('question').value = items.has(params.get('q')) ? params.get('q') : 'L08/1';
el('question').onchange = load;
for (const id of ['goals', 'givens']) el(id).oninput = clear;
load();
el('import').onchange = async (event) => {
  clear();
  const version = generation,
    file = event.target.files[0];
  if (!file) return;
  try {
    if (file.size > 256000) throw Error();
    const draft = JSON.parse(await file.text());
    if (version !== generation) return;
    const data = draft.data || draft;
    const names = Object.keys(data.points);
    const point = (v) => typeof v === 'string' && names.includes(v);
    if (
      names.length < 2 ||
      !names.every(
        (k) =>
          /^[A-Z]$/.test(k) &&
          Array.isArray(data.points[k]) &&
          data.points[k].length === 2 &&
          data.points[k].every(Number.isFinite),
      ) ||
      new Set(Object.values(data.points).map((v) => JSON.stringify(v))).size !== names.length ||
      !Array.isArray(data.givens) ||
      !data.givens.every((g) => typeof (g?.claim ?? g) === 'string') ||
      typeof data.goal !== 'string' ||
      (data.parameters !== undefined && (!Array.isArray(data.parameters) || !data.parameters.every(name => typeof name === 'string'))) ||
      !(data.additionalGoals || []).every((s) => typeof s === 'string') ||
      !(data.segments || []).every((s) => typeof s === 'string' && s.length === 2 && [...s].every(point)) ||
      data.pendingCollinear?.length ||
      data.conclusion ||
      data.appliedPrice
    )
      throw Error();
    const config = (data.config || []).map((c) => {
      if (c.type === 'between' && [c.a, c.o, c.b].every(point))
        return { type: c.type, a: c.a, o: c.o, b: c.b };
      if (c.type === 'circle' && point(c.o) && c.on?.length && c.on.every(point))
        return { type: c.type, o: c.o, on: c.on };
      if (c.type === 'tangent' && [c.p, c.t, c.o].every(point))
        return { type: c.type, p: c.p, t: c.t, o: c.o };
      throw Error();
    });
    const q = {
      points: data.points,
      segments: data.segments || [],
      config,
      givens: data.givens.map((g) => ({ claim: g?.claim ?? g })),
      goal: data.goal,
      additionalGoals: data.additionalGoals || [],
      parameters: data.parameters,
      proves: data.proves,
      allowed: data.allowed,
      requiredReasons: data.requiredReasons,
    };
    if (
      [q.allowed, q.requiredReasons].some(
        (ids) => ids !== undefined && (!Array.isArray(ids) || !ids.every((id) => Object.hasOwn(REASONS, id))),
      )
    )
      throw Error();
    const stage = data.stage || 'L11';
    if (!Object.hasOwn(PROBLEMS, stage)) throw Error();
    items.set('custom', { stage, q });
    let opt = el('question').querySelector('option[value="custom"]');
    if (!opt) {
      opt = new Option('', 'custom');
      el('question').add(opt);
    }
    opt.textContent = file.name;
    el('question').value = 'custom';
    load();
  } catch {
    if (version === generation)
      el('status').textContent = say(
        'הקובץ אינו שאלה בפורמט הגיאומטריה הנתמך.',
        'This file is not a supported geometry question.',
      );
  }
  event.target.value = '';
};
function lines(id) {
  return el(id)
    .value.split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}
el('solve').onclick = () => {
  clear();
  const { stage, q } = items.get(el('question').value);
  const [goal, ...additionalGoals] = lines('goals');
  request = {
    points: q.points,
    segments: q.segments,
    config: q.config,
    givens: lines('givens').map((claim) => ({ claim })),
    parameters: q.parameters,
    goal,
    additionalGoals,
    stage,
    proves: q.proves,
    allowed: q.allowed,
    requiredReasons: q.requiredReasons,
    pendingCollinear: q.pendingCollinear,
  };
  el('solve').disabled = true;
  el('status').textContent = say('מחפש הוכחה…', 'Searching for a proof…');
  const version = generation;
  function done(r) {
    if (version !== generation) return;
    worker?.terminate();
    worker = null;
    el('solve').disabled = false;
    if (r.status !== 'solved') {
      el('status').textContent =
        r.status === 'limit'
          ? say('החיפוש הגיע למגבלה.', 'Search limit reached.')
          : r.status === 'unsupported'
            ? say('יש נתון או יעד שהפותר אינו מזהה.', 'A given or goal uses unsupported notation.')
            : r.status === 'inconsistent-givens'
              ? say('יש סתירה בין הנתונים.', 'The givens contradict each other.')
              : say(
                  'לא נמצאה הוכחה בעזרת הכללים שנבדקו.',
                  'The search found no proof with the rules it tried.',
                );
      return;
    }
    result = r;
    if (r.rows.some((row) => row.cons)) diagram.sync(geo.withConstructions(initialFigure, r.rows));
    el('status').textContent =
      say('הוכחה שנבדקה בבודק המשחק', 'Proof checked by the game') + ' · ' + r.goals.join(' · ');
    const table = document.createElement('table'),
      head = table.createTHead().insertRow();
    for (const t of ['#', say('טענה', 'Claim'), say('נימוק', 'Reason'), say('שורות', 'Rows')]) {
      const th = document.createElement('th');
      th.textContent = t;
      head.append(th);
    }
    const body = table.createTBody();
    r.rows.forEach((row, i) => {
      const tr = body.insertRow();
      for (const item of [
        i + 1,
        row.text,
        REASONS[row.reason]?.name[lang] || row.reason,
        row.refs.join(', '),
      ])
        tr.insertCell().textContent = item;
    });
    el('proof').append(table);
    el('lean').hidden = false;
  }
  worker = new Worker(new URL('./geometry-solver-worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => done(data);
  worker.onerror = () => done({ status: 'unsupported' });
  worker.postMessage(request);
};
el('lean').onclick = async () => {
  const current = generation;
  el('lean').disabled = true;
  const panel = document.createElement('div');
  el('kernel').replaceChildren(panel);
  try {
    const { examLean } = await import(new URL('../../../bagrut/assets/js/exam-lean.js', import.meta.url));
    if (current !== generation) return;
    const p = geo.prepareProblem(
      { ...request, goal: result.goals[0], additionalGoals: result.goals.slice(1), schoolGeometry: true },
      request.stage,
    );
    p.allowed = [...new Set([...p.allowed, ...(request.requiredReasons || [])])].filter(
      (id) => id !== request.proves,
    );
    const view = geo.withConstructions(p, result.rows);
    const local = geo.checkProof(p, result.rows);
    check = examLean(geo, [view], panel);
    await check.check(
      result.rows,
      { proved: [local.solvedAt >= 0], checks: [local.results] },
      true,
      0,
      () => {},
    );
  } catch {
    if (current === generation)
      panel.textContent = say('לא ניתן לטעון את בודק Lean.', 'The Lean checker could not be loaded.');
  } finally {
    if (current === generation) el('lean').disabled = false;
  }
};
