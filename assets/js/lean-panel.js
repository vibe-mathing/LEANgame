// The proof screen's Lean panels: "כך השאלה נראית ב-Lean", and the full code once the proof is done.
//
// geo.js leanTheorem writes the question as a Lean theorem. Some questions are true only with a
// fact the picture shows (which side of a line a point is on, that three points make a triangle):
// without it the theorem as written is false, as in L04/4 (AB ∥ CD from ∢AGE = 120°, ∢GHD = 60°).
// leanconv.js pictureFacts finds those facts by searching for counterexamples, the same search
// the teacher editor's export uses. That can take seconds (L04/4: about ten), so for the built-in
// questions the answer is in a table (lean-pictures.js, written by tests/leanconv.mjs
// --write-pictures). Any other question (a teacher's) is searched in a worker
// (lean-panel-worker.js) when its panel is first opened, and the answer is kept; until then the
// panel shows one wait line. The Lean checker is not involved: it derives its own facts.

import { t, esc } from './i18n.js';
import { PICTURES } from './lean-pictures.js';

const known = new Map(); // question key → facts (null when the search failed)
const pending = new Map(); // question key → Promise of facts
const panels = new Map(); // panel id → { key, question, render }, until its <details> is opened
const calls = new Map(); // worker message id → { resolve, reject, here }
let nextId = 1;
let worker; // undefined: not started yet; null: not available, search on this thread

// The question as the student got it. Construction rows don't change it (geo.js keeps p.base).
export function questionOf(p) {
  const b = p.base || p;
  return {
    points: b.points, segments: b.segments || [], config: b.config || [],
    givens: (p.givens || []).map((g) => ({ claim: g.claim })), goal: p.goal,
    ...(p.diagramTriangles && { diagramTriangles: p.diagramTriangles }),
  };
}

// A short name for a question (its key in lean-pictures.js): cyrb53 of JSON.stringify(question).
export function questionHash(question) {
  const str = typeof question === 'string' ? question : JSON.stringify(question);
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

// The facts, when known without a search: found before, or a built-in question's.
function knownFacts(key) {
  if (known.has(key)) return known.get(key);
  const props = PICTURES[questionHash(key)];
  if (!props) return undefined;
  const facts = { props, open: false };
  known.set(key, facts);
  return facts;
}

// On this thread, after the wait line has been drawn: when there is no worker.
const here = (question) => new Promise((ok) => setTimeout(ok, 30))
  .then(() => import('./leanconv.js'))
  .then((m) => m.pictureFacts(question));

function startWorker() {
  if (worker !== undefined) return worker;
  try {
    worker = new Worker(new URL('./lean-panel-worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => {
      const call = calls.get(data.id);
      if (!call) return;
      calls.delete(data.id);
      if (data.error) call.reject(new Error(data.error));
      else call.resolve(data.facts);
    };
    // the worker did not load (no module workers): what it was asked is searched here
    worker.onerror = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      worker = null;
      const left = [...calls.values()];
      calls.clear();
      for (const call of left) call.here();
    };
  } catch {
    worker = null;
  }
  return worker;
}

function factsFor(key, question) {
  const now = knownFacts(key);
  if (now !== undefined) return Promise.resolve(now);
  if (!pending.has(key)) {
    const w = startWorker();
    const job = !w ? here(question) : new Promise((resolve, reject) => {
      const id = nextId++;
      const call = { resolve, reject, here: () => here(question).then(resolve, reject) };
      calls.set(id, call);
      try { w.postMessage({ id, question }); } catch { calls.delete(id); call.here(); }
    });
    pending.set(key, job
      .catch((e) => { console.warn('[lean-panel]', e); return null; })
      .then((facts) => { known.set(key, facts); pending.delete(key); return facts; }));
  }
  return pending.get(key);
}

function fill(render, facts) {
  const warn = !facts || facts.open ? `<span class="lc">-- ${esc(t('pp.leanOpen'))}</span>\n` : '';
  return warn + render(facts ? facts.props : []);
}

// A Lean panel's <pre>. render(picture) gives its HTML for the picture's Lean facts (the list
// leanTheorem takes). Filled at once when the facts are known, else when its <details> opens.
export function leanPanel(p, render) {
  const question = questionOf(p);
  const key = JSON.stringify(question);
  const now = knownFacts(key);
  if (now !== undefined) return `<pre class="lean" dir="ltr">${fill(render, now)}</pre>`;
  // forget the panels that left the page (the page re-renders the solved box often)
  if (panels.size > 20 && typeof document !== 'undefined') {
    for (const old of [...panels.keys()]) if (!document.querySelector(`pre[data-lean-panel="${old}"]`)) panels.delete(old);
  }
  const id = nextId++;
  panels.set(id, { key, question, render });
  return `<pre class="lean" dir="ltr" data-lean-panel="${id}" aria-busy="true"><span class="lc">-- ${esc(t('pp.leanWait'))}</span></pre>`;
}

// toggle doesn't bubble, so listen while it travels down
if (typeof document !== 'undefined') {
  document.addEventListener('toggle', (e) => {
    const d = e.target;
    if (!d || d.tagName !== 'DETAILS' || !d.open) return;
    for (const pre of d.querySelectorAll('pre[data-lean-panel]')) {
      const id = Number(pre.dataset.leanPanel);
      const job = panels.get(id);
      if (!job) continue;
      pre.removeAttribute('data-lean-panel');
      panels.delete(id);
      factsFor(job.key, job.question).then((facts) => {
        pre.innerHTML = fill(job.render, facts);
        pre.removeAttribute('aria-busy');
      });
    }
  }, true);
}
