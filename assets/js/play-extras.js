// Helpers for the proof screen (app.js):
//   - insertPick: a point, segment or angle tapped in the diagram goes into the claim being written;
//   - newReasons: theorems and definitions the student has not used yet in a solved problem, shown as
//     buttons next to "given" and "algebra" until they have used them (then they are typed like the rest);
//   - findSkip: "skip steps", a tool that is closed unless the admin opens it (tools.js, skipSteps).
//     The student writes a conclusion in one row; the game finds the theorem row in between and the
//     calculation, adds them as rows of their own and says so.
//   - findCalcBridge: a theorem that cites one row (∢EGB = ∢GHD for AB ∥ CD), when the student cited
//     rows that give it by calculation (∢GHD = 60°, ∢EGB = 60°): the game writes that row first.
//   - findStraightSum: angles at one vertex that fill a straight angle (∢BAD + ∢BAC + ∢CAE = 180°),
//     taken in one go with no reason or "straight angle"; the game writes the rows Lean checks.
// Its words are kept here, in Hebrew and English, apart from i18n.js.

import { REASONS } from './data.js';
import { parseClaim, checkProof, autoReason, claimKey, eqVec, fmtClaim, termKey } from './geo.js';
import { PROVED_IN } from './tools.js';
import { getLang } from './i18n.js';

const TXT = {
  he: {
    tip: 'לחצו על נקודה, צלע, זווית או משולש (בתוכו) בשרטוט, והם ייכנסו לטענה.',
    pin: 'השרטוט נשאר למעלה בזמן הכתיבה. לחיצה משחררת אותו.',
    unpin: 'הצמדת השרטוט למעלה בזמן הכתיבה',
    newTag: 'חדש',
    newTitle: 'משפט חדש. אחרי שתשתמשו בו בשאלה שפתרתם, מקלידים את שמו כמו את שאר המשפטים.',
    skipLine: 'דילוג שלבים: התוכנה תוסיף לבד {steps}.',
    skipDone: 'דילגתם על שלבים, והתוכנה הוסיפה לבד: {steps}.',
    skipTag: 'דילוג',
    skipTagTitle: 'השורה נוספה בדילוג שלבים',
    rowN: 'שורה {n}',
    then: ', ואז ',
    yours: 'הטענה שלכם',
    angleBtn: 'זווית',
    angleTitle: 'זווית לפי שלוש נקודות: לחצו כאן, ואז על נקודה על שוק אחת, על הקודקוד ועל נקודה על השוק השנייה.',
    ang0: 'לחצו על נקודה על שוק אחת',
    ang1: 'עכשיו על הקודקוד',
    ang2: 'ועכשיו על נקודה על השוק השנייה',
    tri0: 'לחצו על קודקודי המשולש',
    tri1: 'עוד שני קודקודים',
    tri2: 'ועוד קודקוד אחד',
    triMore: 'לחיצה נוספת באותו מקום תחליף אותו ב-{next}.',
    buildCancel: 'ביטול',
    backspace: 'מחיקת התו האחרון',
    digits: 'ספרות',
    addLine: 'צריך גם עובדה מהשרטוט, והתוכנה תוסיף אותה: {steps}.',
    addDone: 'התוכנה הוסיפה את העובדה מהשרטוט: {steps}.',
    bridgeLine: 'המשפט מצטט שורה אחת שאומרת את זה, והתוכנה תכתוב אותה כחשבון מהשורות שסימנתם: {steps}.',
    bridgeDone: 'התוכנה כתבה את השורה שהמשפט צריך, כחשבון מהשורות שסימנתם: {steps}.',
    straightLine: 'הזוויות ממלאות יחד זווית שטוחה. התוכנה תכתוב את זה בשורות ש-Lean בודק: {steps}.',
    straightDone: 'הזוויות ממלאות יחד זווית שטוחה. התוכנה כתבה את זה בשורות ש-Lean בודק: {steps}.',
    threeAngleLine: 'שלוש הזוויות מרכיבות זווית שטוחה. לחצו Enter כדי להוסיף את הטענה.',
    threeAngleDone: 'הטענה נוספה לפי סכום הזוויות על ישר.',
    straightDetails: 'פירוט ההשלמה',
    trigRatioLine: 'אפשר לכתוב ישירות את יחס הצלעות או להציב את האורכים הידועים.',
    trigRatioDone: 'היחס נבדק לפי הגדרת הפונקציה במשולש ישר הזווית.',
  },
  en: {
    tip: 'Tap a point, side, angle or triangle (inside it) in the diagram to add it to the claim.',
    pin: 'The diagram stays on top while you write. Tap to let it scroll.',
    unpin: 'Keep the diagram on top while you write',
    newTag: 'new',
    newTitle: 'A new theorem. Once you have used it in a solved problem, you type its name like the others.',
    skipLine: 'Skip steps: the game adds {steps} by itself.',
    skipDone: 'You skipped steps, so the game added: {steps}.',
    skipTag: 'skipped',
    skipTagTitle: 'Added by skip steps',
    rowN: 'row {n}',
    then: ', then ',
    yours: 'your claim',
    angleBtn: 'Angle',
    angleTitle: 'An angle by three points: tap here, then a point on one arm, the vertex and a point on the other arm.',
    ang0: 'Tap a point on one arm',
    ang1: 'Now the vertex',
    ang2: 'Now a point on the other arm',
    tri0: 'Tap the triangle’s vertices',
    tri1: 'Two more vertices',
    tri2: 'One more vertex',
    triMore: 'Tap the same spot again to swap it for {next}.',
    buildCancel: 'Cancel',
    backspace: 'Delete the last character',
    digits: 'Digits',
    addLine: 'This also needs a fact from the diagram, which the game adds: {steps}.',
    addDone: 'The game added the fact from the diagram: {steps}.',
    bridgeLine: 'The theorem cites one row that says this, so the game writes it as a calculation from the rows you marked: {steps}.',
    bridgeDone: 'The game wrote the row the theorem needs, as a calculation from the rows you marked: {steps}.',
    straightLine: 'Together the angles fill a straight angle. The game writes this in rows Lean checks: {steps}.',
    straightDone: 'Together the angles fill a straight angle. The game wrote this in rows Lean checks: {steps}.',
    threeAngleLine: 'These three angles form a straight angle. Press Enter to add the claim.',
    threeAngleDone: 'Claim added using the angle sum on a straight line.',
    straightDetails: 'Show supporting steps',
    trigRatioLine: 'Enter the ratio of the sides or substitute their known lengths directly.',
    trigRatioDone: 'The ratio was checked using the right-triangle definition.',
  },
};

export function PX(key, vars) {
  let s = TXT[getLang()]?.[key] ?? TXT.he[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

// On localhost, "?skipsteps" opens the skip-steps tool for testing without an account.
export const DEV_SKIP = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  && new URLSearchParams(location.search).has('skipsteps');

// ---------------------------------------------------------------- tap to insert

const OP_END = /[=+\-−<>≅∼∥⊥*/(]$/;
const SPACED_OP = /[=<>≅∼∥⊥+\-−]$/;

// The claim text after inserting a tapped item at `caret`: { value, caret }.
// A point joins the name being written (∢A → ∢AB, △AB → △ABC). An angle right after a lone ∢
// replaces it. A segment or angle right after another term gets " = " in between.
export function insertPick(value, caret, hit) {
  const at = Math.max(0, Math.min(caret ?? value.length, value.length));
  const before = value.slice(0, at);
  const after = value.slice(at);
  const b = before.replace(/\s+$/, '');
  let head;
  if (hit.kind === 'pt') head = before;
  else if (hit.kind === 'ang' && /∢$/.test(b)) head = b.slice(0, -1);
  else if (hit.kind === 'tri' && /△$/.test(b)) head = b.slice(0, -1); // "△" or "S△" then a tap inside a triangle
  else if (hit.kind === 'tri' && /△[A-Z]{3}$/.test(b)) head = b + ' ≅ ';
  else if (!b) head = '';
  else if (/[△(]$/.test(b)) head = b;
  else if (OP_END.test(b)) head = b + (SPACED_OP.test(b) ? ' ' : '');
  else head = b + ' = ';
  const tail = after && !/^\s/.test(after) && hit.kind !== 'pt' ? ' ' + after : after;
  return { value: head + hit.text + tail, caret: (head + hit.text).length };
}

// ---------------------------------------------------------------- new theorems as buttons

const QUICK_KINDS = new Set(['theorem', 'definition']);
const MAX_NEW = 8;

// The reasons of this stage (and theorems the student proved themselves) that they have not used in
// any solved problem. `all`: the saved progress; `ownKey`: this problem's key, left out.
export function newReasons(p, stageId, all, ownKey) {
  const used = new Set();
  for (const [k, v] of Object.entries(all || {})) {
    if (k === ownKey || !v || !v.solved || !Array.isArray(v.rows)) continue;
    for (const r of v.rows) if (r && r.reason && !r.auto) used.add(r.reason);
  }
  return (p.allowed || [])
    .filter((id) => {
      const R = REASONS[id];
      return R && QUICK_KINDS.has(R.kind) && !used.has(id) && (R.stage === stageId || !!PROVED_IN[id]);
    })
    .slice(0, MAX_NEW);
}

// ---------------------------------------------------------------- skip steps

// Reasons a skipped row may use: theorems, definitions and the basic facts (not "given", "algebra",
// constructions, or "the same segment/angle").
const BRIDGE_KINDS = new Set(['theorem', 'definition', 'basic']);
const NO_BRIDGE = new Set(['common_side', 'common_angle']);
const MAX_ATOMS = 9;

const termText = (t) => (t.kind === 'ang' ? '∢' + t.p.join('') : t.p.join(''));

function atomsOf(claim, out) {
  if (!claim || (claim.type !== 'eq' && claim.type !== 'ineq')) return;
  for (const side of [claim.L, claim.R]) {
    for (const { t } of side.terms) {
      if (t.kind === 'ang' || t.kind === 'seg') out.set(termKey(t), t);
    }
  }
}

function* pairs(a) { for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) yield [a[i], a[j]]; }
function* triples(a) {
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) for (let k = j + 1; k < a.length; k++) yield [a[i], a[j], a[k]];
}

// The rows in between that the game may write itself, cheapest first.
function* bridgeTexts(angs, segs) {
  const A = angs.map(termText);
  const S = segs.map(termText);
  for (const [x, y] of pairs(A)) { yield `${x} + ${y} = 180°`; yield `${x} = ${y}`; }
  for (const [x, y] of pairs(S)) yield `${x} = ${y}`;
  for (const x of A) yield `${x} = 90°`;
  for (const [x, y, z] of triples(A)) {
    yield `${x} + ${y} + ${z} = 180°`;
    yield `${x} = ${y} + ${z}`; yield `${y} = ${x} + ${z}`; yield `${z} = ${x} + ${y}`;
  }
  for (const [x, y, z] of triples(S)) { yield `${x} + ${y} = ${z}`; yield `${x} + ${z} = ${y}`; yield `${y} + ${z} = ${x}`; }
}

const fake = (claim, n) => ({ n, ok: true, parsed: { ok: true, claim } });

// For a claim the student wrote without a reason (and that is not a plain calculation): the rows that
// get there, ending with the claim itself as a calculation. Rows: givens the proof has not written yet,
// one theorem row, and the claim. A claim that is itself a given or a theorem's statement (in any
// order) is one row with that reason. null when nothing that short works.
//   p: the prepared problem; rows: the proof; upto: where the claim goes (index); text: the claim.
// Returns { rows: [{ text, reason, refs, skip: true }, ...] }; every row checks out in checkProof.
export function findSkip(p, rows, upto, text) {
  const parsed = parseClaim(text, p);
  if (!parsed.ok || (parsed.claim.type !== 'eq' && parsed.claim.type !== 'ineq')) return null;
  const target = parsed.claim;
  const before = rows.slice(0, upto);
  const res = checkProof(p, before).results;
  const okRes = res.filter((r) => r.ok && r.parsed.ok);
  const have = new Set(okRes.map((r) => claimKey(r.parsed.claim)));
  const missing = (p.givensParsed || []).filter((g) => !have.has(claimKey(g)));
  const givenRows = missing.map((g) => ({ text: fmtClaim(g), reason: 'given', refs: [] }));
  const nG = missing.length;
  const base = [...res, ...missing.map((g, i) => fake(g, upto + 1 + i))];
  const bridgeN = upto + nG + 1;

  // Does the claim follow by calculation from the rows, the missing givens and `extra` (row bridgeN)?
  const follows = (extra) => {
    const list = extra ? [...base, fake(extra, bridgeN)] : base;
    const a = autoReason(p, list, target, list.length);
    return a && a.reason === 'algebra' && a.refs.length ? a : null;
  };

  const okNums = res.map((r, i) => (r.ok ? i + 1 : 0)).filter(Boolean);
  const refPool = [...okNums.slice(-10), ...missing.map((_, i) => upto + 1 + i)];
  const pre = [...before, ...givenRows];
  const reasonFor = (candText) => {
    for (const rid of p.allowed) {
      const R = REASONS[rid];
      if (!R || !BRIDGE_KINDS.has(R.kind) || NO_BRIDGE.has(rid)) continue;
      const opts = R.refs === 0 ? [[]] : R.refs === 1 ? refPool.map((k) => [k]) : R.refs === 2 ? [...pairs(refPool)] : [];
      for (const refs of opts) {
        const trial = [...pre, { text: candText, reason: rid, refs }];
        if (checkProof(p, trial).results[trial.length - 1].ok) return { reason: rid, refs };
      }
    }
    return null;
  };

  // Keep only the givens that a row cites, and number the rows again. The claim's own row is a
  // calculation, or (finalReason) the given or theorem it is.
  const assemble = (bridge, algRefs, finalReason = 'algebra') => {
    const usedG = missing.map((_, i) => upto + 1 + i).filter((k) => algRefs.includes(k) || (bridge && bridge.refs.includes(k)));
    const map = new Map();
    usedG.forEach((k, j) => map.set(k, upto + 1 + j));
    if (bridge) map.set(bridgeN, upto + usedG.length + 1);
    const re = (refs) => refs.map((k) => map.get(k) ?? k).sort((a, b) => a - b);
    const out = [
      ...usedG.map((k) => ({ ...givenRows[k - upto - 1], skip: true })),
      ...(bridge ? [{ text: bridge.text, reason: bridge.reason, refs: re(bridge.refs), skip: true }] : []),
      { text, reason: finalReason, refs: re(algRefs), skip: true },
    ];
    const check = checkProof(p, [...before, ...out]).results.slice(upto);
    return check.every((r) => r.ok) ? { rows: out } : null;
  };

  // The claim is itself a given, or a theorem's statement with its terms in any order: one row with
  // that reason, not the theorem in its own words plus a calculation that only reorders it.
  const asGiven = assemble(null, [], 'given');
  if (asGiven) return asGiven;
  const asIs = reasonFor(text);
  const one = asIs && assemble(null, asIs.refs, asIs.reason);
  if (one) return one;

  // Only givens were missing.
  const direct = follows(null);
  if (direct) return assemble(null, direct.refs);

  // One theorem row in between.
  const angs = new Map();
  const segs = new Map();
  for (const c of [...okRes.map((r) => r.parsed.claim), ...missing, target]) {
    const m = new Map();
    atomsOf(c, m);
    for (const [k, t] of m) (t.kind === 'ang' ? angs : segs).set(k, t);
  }
  const tried = new Set();
  for (const candText of bridgeTexts([...angs.values()].slice(0, MAX_ATOMS), [...segs.values()].slice(0, MAX_ATOMS))) {
    const c = parseClaim(candText, p);
    if (!c.ok) continue;
    const key = claimKey(c.claim);
    if (tried.has(key) || have.has(key)) continue;
    tried.add(key);
    if (c.claim.type === 'eq' && !eqVec(c.claim).size) continue; // the same thing twice
    const a = follows(c.claim);
    if (!a || !a.refs.includes(bridgeN)) continue;
    const r = reasonFor(candText);
    if (!r) continue;
    const done = assemble({ text: candText, ...r }, a.refs);
    if (done) return done;
  }
  return null;
}

// ---------------------------------------------------------------- naming an angle or a triangle by its points
// While the claim ends (at the caret) in "∢" or "△" and fewer than three letters, a tap near a point
// adds that point to the name: ∢, a point on one arm, the vertex, a point on the other arm gives ∢XYZ.
// app.js snaps every tap to the nearest point in this state, so a point is easy to hit with a finger,
// and the diagram shows the points chosen so far (diagram.js markPick, kind 'build').

const BUILD = /(∢|△)([A-Z]{0,2})$/;

// { sym, letters, at } when the text before the caret is naming an angle or a triangle, else null.
// `at` is where the "∢" or "△" starts.
export function building(value, caret) {
  const before = String(value).slice(0, caret ?? String(value).length);
  const m = BUILD.exec(before);
  return m ? { sym: m[1], letters: m[2], at: before.length - m[0].length } : null;
}

// The claim after point X joins the name being built: { value, caret, done, name }, or null when X
// can't go next (the same point again; for an angle, the vertex can't also be an arm's end).
export function addBuildPoint(value, caret, b, X) {
  const L = b.letters;
  if (L.includes(X)) return null;
  const at = caret ?? value.length;
  const next = value.slice(0, at) + X + value.slice(at);
  const letters = L + X;
  return { value: next, caret: at + 1, done: letters.length === 3, name: b.sym + letters };
}

// The step's words for the chip on the diagram: "∢B · Now the vertex".
export function buildSaid(b) {
  return PX((b.sym === '∢' ? 'ang' : 'tri') + b.letters.length);
}

// The claim with the name being built taken out (the "∢" or "△" too), for the chip's cancel.
export function dropBuild(value, caret, b) {
  const at = caret ?? value.length;
  return { value: value.slice(0, b.at) + value.slice(at), caret: b.at };
}

// ⌫ under the claim (the phone keyboard can stay closed): deletes the selection, or before the caret a
// spaced sign (" = ") or "S△" as one key, else one character.
export function backspace(value, start, end) {
  const a = Math.max(0, Math.min(start ?? value.length, value.length));
  const z = Math.max(a, Math.min(end ?? a, value.length));
  if (z > a) return { value: value.slice(0, a) + value.slice(z), caret: a };
  if (!a) return { value, caret: 0 };
  const before = value.slice(0, a);
  const m = /\s*[=+\-−<>≅∼∥⊥]\s*$|S[△□]$|\s+$/u.exec(before);
  const cut = m ? m[0].length : [...before].pop().length;
  const head = before.slice(0, before.length - cut);
  return { value: head + value.slice(a), caret: head.length };
}

// ---------------------------------------------------------------- a calculation through angle or segment addition
// "∢COD + ∢DOB = 80°" by calculation from ∢COB = 80° needs ∢COD + ∢DOB = ∢COB, a fact read off the
// diagram (angle addition), and so does "∢DOB = 40°" from ∢COD = ∢DOB. When a calculation follows only
// with such facts, the game writes them as rows of their own first (angle or segment addition, filled
// in by itself) and the calculation cites them, so every step stays in the proof and Lean checks each
// row. Each added fact passes the checker's own addition check, and the rows are checked again at the
// end, so nothing false gets in.

const ADD_REASONS = new Set(['angle_add', 'segment_add']);
const MAX_FACTS = 16;

// The addition facts the diagram gives that share an angle or a segment with `claim`.
function additionFacts(p, claim, results, upto) {
  const want = new Map();
  atomsOf(claim, want);
  const names = p.pointNames || Object.keys(p.points);
  const texts = [];
  const verts = new Set([...want.values()].filter((t) => t.kind === 'ang').map((t) => t.p[1]));
  for (const V of verts) {
    const others = names.filter((x) => x !== V);
    for (const [X, Z] of pairs(others)) {
      for (const Y of others) if (Y !== X && Y !== Z) texts.push(`∢${X}${V}${Y} + ∢${Y}${V}${Z} = ∢${X}${V}${Z}`);
    }
  }
  if ([...want.values()].some((t) => t.kind === 'seg')) {
    for (const [X, Z] of pairs(names)) {
      for (const Y of names) if (Y !== X && Y !== Z) texts.push(`${X}${Y} + ${Y}${Z} = ${X}${Z}`);
    }
  }
  const out = [];
  const seen = new Set();
  for (const text of texts) {
    const c = parseClaim(text, p);
    if (!c.ok) continue;
    const key = claimKey(c.claim);
    if (seen.has(key)) continue;
    seen.add(key);
    const has = new Map();
    atomsOf(c.claim, has);
    if (![...has.keys()].some((k) => want.has(k))) continue;
    const a = autoReason(p, results, c.claim, upto);
    if (a && ADD_REASONS.has(a.reason)) out.push({ text, claim: c.claim, reason: a.reason });
    if (out.length >= MAX_FACTS) break;
  }
  return out;
}

// For a claim that is not a calculation from the rows before it (`upto`) but is one with one or two
// addition facts from the diagram: { rows: [fact rows (auto), the claim (algebra)] }, else null.
export function findAddition(p, rows, upto, text) {
  const parsed = parseClaim(text, p);
  if (!parsed.ok || (parsed.claim.type !== 'eq' && parsed.claim.type !== 'ineq')) return null;
  const target = parsed.claim;
  const before = rows.slice(0, upto);
  const res = checkProof(p, before).results;
  if (autoReason(p, res, target, upto)) return null; // a plain calculation, a given or a fact itself
  const facts = additionFacts(p, target, res, upto);
  if (!facts.length) return null;
  // a fact is written with the names the student already uses (∢COD, not ∢DOC)
  const spell = new Map();
  for (const c of [target, ...res.filter((r) => r.ok && r.parsed.ok).map((r) => r.parsed.claim)]) {
    const m = new Map();
    atomsOf(c, m);
    for (const [k, t] of m) if (!spell.has(k)) spell.set(k, termText(t));
  }
  const order = [...spell.keys()];
  const rank = (t) => (order.includes(termKey(t)) ? order.indexOf(termKey(t)) : order.length);
  const factText = (f) => {
    const side = (s) => [...s.terms].sort((a, b) => rank(a.t) - rank(b.t)).map(({ t }) => spell.get(termKey(t)) || termText(t)).join(' + ');
    const named = `${side(f.claim.L)} = ${side(f.claim.R)}`;
    const c = parseClaim(named, p);
    return c.ok && claimKey(c.claim) === claimKey(f.claim) ? named : f.text;
  };
  const tryFacts = (list) => {
    const extra = list.map((f, i) => fake(f.claim, upto + 1 + i));
    const a = autoReason(p, [...res, ...extra], target, upto + list.length);
    if (!a || a.reason !== 'algebra' || !extra.every((x) => a.refs.includes(x.n))) return null;
    const out = [
      ...list.map((f) => ({ text: factText(f), reason: f.reason, refs: [], auto: true })),
      { text, reason: 'algebra', refs: a.refs },
    ];
    const check = checkProof(p, [...before, ...out]).results.slice(upto);
    return check.every((r) => r.ok) ? { rows: out } : null;
  };
  for (const f of facts) {
    const done = tryFacts([f]);
    if (done) return done;
  }
  for (const pair of pairs(facts)) {
    const done = tryFacts(pair);
    if (done) return done;
  }
  return null;
}

// A theorem row whose claim is the theorem's statement with an angle (or a segment) written as its
// parts. ∢AOC + ∢COD + ∢DOB = 180° by adjacent angles is ∢AOC + ∢COB = 180° with ∢COB split into
// ∢COD + ∢DOB. The game writes the addition facts (auto), then the theorem's own statement with the
// reason and rows the student chose, then the claim as a calculation from them. Every row passes
// checkProof, so the checker and Lean are unchanged and nothing false gets in.
//   rid, refs: the student's reason and cited rows. { rows, theorem: true }, or null when the row
//   passes as written or no merge of one or two addition facts makes it pass.
const NO_MERGE = new Set(['given', 'algebra', ...ADD_REASONS, ...NO_BRIDGE]);
const MAX_MERGES = 2;

// The claim with X + Y on one side replaced by Z, for the addition fact X + Y = Z; else null.
function mergeFact(claim, fact) {
  if (fact.L.terms.length !== 2 || fact.R.terms.length !== 1 || fact.L.k || fact.R.k) return null;
  const [kx, ky] = fact.L.terms.map(({ t }) => termKey(t));
  for (const side of ['L', 'R']) {
    const terms = claim[side].terms;
    const ix = terms.findIndex(({ t }) => termKey(t) === kx);
    const iy = terms.findIndex(({ t }) => termKey(t) === ky);
    if (ix < 0 || iy < 0 || (terms[ix].c ?? 1) !== (terms[iy].c ?? 1)) continue;
    const kept = terms.filter((_, i) => i !== ix && i !== iy);
    kept.splice(Math.min(ix, iy), 0, { ...terms[ix], t: fact.R.terms[0].t });
    return { type: 'eq', of: claim.of, L: claim.L, R: claim.R, [side]: { ...claim[side], terms: kept } };
  }
  return null;
}

export function findTheoremAddition(p, rows, upto, text, rid, refs = []) {
  if (!rid || NO_MERGE.has(rid) || rid.startsWith('cons_') || !REASONS[rid]) return null;
  const parsed = parseClaim(text, p);
  if (!parsed.ok || parsed.claim.type !== 'eq' || !parsed.claim.L || !parsed.claim.R) return null;
  const before = rows.slice(0, upto);
  const mine = { text, reason: rid, refs: [...refs].sort((a, b) => a - b) };
  if (checkProof(p, [...before, mine]).results[upto].ok) return null;
  const res = checkProof(p, before).results;
  // the rows: facts (n = upto+1…), the theorem's statement, the claim citing all of them
  const build = (facts, merged) => {
    const thm = fmtClaim(merged);
    const c = parseClaim(thm, p);
    if (!c.ok || claimKey(c.claim) !== claimKey(merged)) return null;
    const out = [
      ...facts.map((f) => ({ text: f.text, reason: f.reason, refs: [], auto: true })),
      { ...mine, text: thm },
    ];
    out.push({ text, reason: 'algebra', refs: out.map((_, i) => upto + 1 + i) });
    const check = checkProof(p, [...before, ...out]).results.slice(upto);
    return check.every((r) => r.ok) ? { rows: out, theorem: true } : null;
  };
  const search = (claim, facts) => {
    if (facts.length >= MAX_MERGES) return null;
    for (const f of additionFacts(p, claim, res, upto)) {
      const merged = mergeFact(claim, f.claim);
      if (!merged) continue;
      const done = build([...facts, f], merged) || search(merged, [...facts, f]);
      if (done) return done;
    }
    return null;
  };
  return search(parsed.claim, []);
}

// ---------------------------------------------------------------- a theorem's one row, given in two
// The test for parallels cites one row with two angles: AB ∥ CD from ∢EGB = ∢GHD. A student who cites
// ∢GHD = 60° and ∢EGB = 60° instead has said the same thing in two rows. The game writes the row the
// theorem needs as a calculation from the rows they cited, and the theorem row cites it. Both rows
// pass checkProof, so the checker and Lean are unchanged and nothing false gets in.
//   rid, refs: the student's reason and cited rows. { rows, theorem: true, line, done }, or null when
//   the row passes as written, the theorem doesn't cite one row, or no such row makes it pass.
export function findCalcBridge(p, rows, upto, text, rid, refs = []) {
  const R = REASONS[rid];
  if (!R || R.refs !== 1 || !refs.length || NO_MERGE.has(rid) || rid.startsWith('cons_')) return null;
  if (!parseClaim(text, p).ok) return null;
  const before = rows.slice(0, upto);
  const mine = { text, reason: rid, refs: [...refs].sort((a, b) => a - b) };
  if (checkProof(p, [...before, mine]).results[upto].ok) return null;
  const res = checkProof(p, before).results;
  const cited = mine.refs.map((k) => res[k - 1]);
  if (!cited.every((r) => r && r.ok && r.parsed.ok)) return null;
  const angs = new Map();
  const segs = new Map();
  for (const r of cited) {
    const m = new Map();
    atomsOf(r.parsed.claim, m);
    for (const [k, t] of m) (t.kind === 'ang' ? angs : segs).set(k, t);
  }
  const A = [...angs.values()].slice(0, MAX_ATOMS).map(termText);
  const S = [...segs.values()].slice(0, MAX_ATOMS).map(termText);
  const cands = [];
  for (const [x, y] of pairs(A)) cands.push(`${x} = ${y}`, `${x} + ${y} = 180°`);
  for (const [x, y] of pairs(S)) cands.push(`${x} = ${y}`);
  for (const cand of cands) {
    const c = parseClaim(cand, p);
    if (!c.ok || !eqVec(c.claim).size) continue; // the same thing twice
    // a calculation from the cited rows only
    const a = autoReason(p, cited, c.claim, cited.length);
    if (!a || a.reason !== 'algebra' || !a.refs.length) continue;
    const out = [{ text: cand, reason: 'algebra', refs: a.refs, auto: true }, { ...mine, refs: [upto + 1] }];
    const check = checkProof(p, [...before, ...out]).results.slice(upto);
    if (check.every((r) => r.ok)) return { rows: out, theorem: true, line: 'bridgeLine', done: 'bridgeDone' };
  }
  return null;
}

// ---------------------------------------------------------------- angles that fill a straight angle
// A straight-angle sum, or the remaining measure when two of its three angles
// are known. Record the ordinary proof rows so they can also be checked by Lean.
const STRAIGHT_FROM = new Set([null, 'algebra', 'straight_angle', 'adj_angles']);

// An exact equation that determines one angle, in either order (including 180−50−60).
function angleMeasure(claim) {
  if (claim?.type !== 'eq' || claim.of !== 'ang') return null;
  const v = eqVec(claim);
  const atoms = new Map();
  atomsOf(claim, atoms);
  const angles = [...atoms].filter(([k]) => v.has(k));
  if (angles.length !== 1 || v.size !== 1 + Number(v.has('1'))) return null;
  const [key, term] = angles[0];
  return { term, key, value: -(v.get('1') || 0) / v.get(key) };
}

// Join just the rays in the student's three angles. The ordinary angle-addition
// and adjacent-angle checks establish their order and the two opposite outer arms.
function threeAngleProof(p, before, checked, angles, text, measures = []) {
  const vertex = angles[0].p[1];
  if (!angles.every(a => a.p[1] === vertex) || new Set(angles.map(termKey)).size !== 3) return null;
  const ray = x => p.rays[vertex][x];
  const sum = angles.map(termText).join(' + ') + ' = 180°';
  for (const [a, b] of pairs(angles)) {
    const [u, v] = [a, b].map(t => [t.p[0], t.p[2]]);
    const shared = u.find(x => v.some(y => ray(x) === ray(y)));
    if (!shared) continue;
    const x = u.find(t => ray(t) !== ray(shared)), z = v.find(t => ray(t) !== ray(shared));
    if (!x || !z || ray(x) === ray(z)) continue;
    const merged = '∢' + x + vertex + z, third = angles.find(t => t !== a && t !== b);
    const addition = termText(a) + ' + ' + termText(b) + ' = ' + merged;
    const adjacent = merged + ' + ' + termText(third) + ' = 180°';
    const geometry = [{ text: addition, reason: 'angle_add', refs: [] }, { text: adjacent, reason: 'adj_angles', refs: [] }];
    if (!checkProof(p, [...before, ...geometry]).results.slice(before.length).every(r => r.ok)) continue;
    const out = [];
    const known = new Map(checked.filter(r => r.ok && !r.rounded && r.parsed.ok).map(r => [claimKey(r.parsed.claim), r.n]));
    const support = (statement, reason, refs = []) => {
      const key = claimKey(parseClaim(statement, p).claim);
      if (known.has(key)) return known.get(key);
      out.push({ text: statement, reason, refs, auto: true });
      const n = before.length + out.length;
      known.set(key, n);
      return n;
    };
    let refs = measures.map(m => m.n || support(m.text, 'given'));
    const existingSum = known.get(claimKey(parseClaim(sum, p).claim));
    if (measures.length && existingSum) refs.push(existingSum);
    else {
      const split = support(addition, 'angle_add');
      const straight = support(adjacent, 'adj_angles');
      if (measures.length) refs.push(support(sum, 'algebra', [split, straight]));
      else refs = [split, straight];
    }
    out.push({ text, reason: 'algebra', refs: refs.sort((a, b) => a - b), auto: true });
    if (checkProof(p, [...before, ...out]).results.slice(before.length).every(r => r.ok && !r.rounded)) {
      return { rows: out, theorem: true, straightGroup: true, line: 'threeAngleLine', done: 'threeAngleDone' };
    }
  }
  return null;
}

export function findStraightSum(p, rows, upto, text, rid = null) {
  if (!STRAIGHT_FROM.has(rid || null) || !p.allowed.includes('adj_angles')) return null;
  const parsed = parseClaim(text, p);
  if (!parsed.ok || parsed.claim.type !== 'eq' || parsed.claim.of !== 'ang') return null;
  const before = rows.slice(0, upto);
  const target = angleMeasure(parsed.claim);
  if (target) {
    if (!(target.value > 0 && target.value < 180)) return null;
    const checked = checkProof(p, before).results;
    const known = new Map();
    const remember = (claim, source) => {
      const m = angleMeasure(claim);
      if (m && m.key !== target.key && m.term.p[1] === target.term.p[1] && m.value > 0 && m.value < 180) {
        known.set(m.key, { ...m, ...source });
      }
    };
    p.givensParsed.forEach((g, i) => remember(g, { text: p.givens[i].claim }));
    for (const r of checked) if (r.ok && !r.rounded && r.parsed.ok) remember(r.parsed.claim, { n: r.n });
    for (const [a, b] of pairs([...known.values()])) {
      if (Math.abs(target.value + a.value + b.value - 180) > 1e-8) continue;
      const proof = threeAngleProof(p, before, checked, [a.term, b.term, target.term], text, [a, b]);
      if (proof) return proof;
    }
    return null;
  }
  const v = eqVec(parsed.claim);
  const angs = [...v.keys()].filter((k) => k.startsWith('a:'));
  const c = v.get(angs[0]);
  if (angs.length < 2 || v.size !== angs.length + 1 || angs.some((k) => Math.abs(v.get(k) - c) > 1e-9)
    || Math.abs((v.get('1') || 0) + 180 * c) > 1e-6) return null;
  if (angs.length === 3) {
    const atoms = new Map();
    atomsOf(parsed.claim, atoms);
    return threeAngleProof(p, before, checkProof(p, before).results, angs.map(k => atoms.get(k)), text);
  }
  const say = { theorem: true, line: 'straightLine', done: 'straightDone' };
  const one = { text, reason: 'adj_angles', refs: [], auto: true };
  if (checkProof(p, [...rows.slice(0, upto), one]).results[upto].ok) return { rows: [one], ...say };
  const r = findTheoremAddition(p, rows, upto, text, 'adj_angles', []);
  return r ? { rows: r.rows.map((x) => (x.reason === 'adj_angles' ? { ...x, auto: true } : x)), ...say } : null;
}
