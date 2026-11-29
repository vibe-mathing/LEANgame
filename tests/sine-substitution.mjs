import assert from 'node:assert/strict';
import { checkProof, prepareProblem } from '../assets/js/geo.js';
import { findSineSubstitution } from '../assets/js/sine-substitution.js';
import { TRIG_QUESTIONS } from '../assets/js/trig-questions.js';

const kite = TRIG_QUESTIONS.find(q => q.key === 'trig-kite-string');
const question = (givens = kite.givens.map(g => g.claim), overrides = {}) => prepareProblem({
  ...structuredClone(kite), givens: givens.map(claim => ({ claim })), ...overrides
}, 'L11');
const p = question();
function accepts(p, text, before = [], reason = null, refs = []) {
  const plan = findSineSubstitution(p, before, before.length, text, reason, refs);
  assert.ok(plan, text);
  const checked = checkProof(p, [...before, ...plan.rows]);
  assert.ok(checked.results.every(r => r.ok), text);
  return { ...plan, checked };
}
const given = text => ({ text, reason: 'given', refs: [] });
for (const reason of [null, 'sin_def', 'algebra']) {
  const { checked, rows } = accepts(p, 'sin(BAC) = 5/13', [], reason);
  assert.equal(checked.solvedAt, rows.length-1);
  assert.deepEqual(rows.slice(-2).map(r => r.reason), ['sin_def','algebra']);
}
for (const t of ['0.38 = sin CAB', 'sin∠BAC = 0.385', 'sin(BAC) = 10/26']) {
  assert.ok(accepts(p,t).checked.solvedAt >= 0);
}
const before = p.givens.map(g => given(g.claim));
assert.equal(accepts(p,'sin BAC = 5/13',before,'sin_def',[1]).rows.length,2);
assert.ok(checkProof(p,[...before, {text:'sin BAC = BC/AB', reason:'sin_def', refs:[1]}]).results.at(-1).ok);
for (const t of ['sin BAC = 13/5', 'sin BAC = 12/13', 'sin BAC = 0.4', 'sin BAC = 0.381', 'sin ACB = 5/13']) {
  assert.equal(findSineSubstitution(p,[],0,t),null,t);
}
const q = question(['∢ACB = 90°','BC = 5','AB = 2BC']);
const rows = [...q.givens.map(g => given(g.claim)),{text:'AB = 10',reason:'algebra',refs:[2,3]}];
assert.ok(accepts(q,'sin BAC = 0.5',rows).rows.length === 2);
assert.equal(findSineSubstitution(q,rows,3,'sin BAC = 0.5'),null);
assert.equal(findSineSubstitution(q,[...rows.slice(0,3),given('AB = 10')],4,'sin BAC = 0.5'),null);
assert.equal(findSineSubstitution(question(['BC = 5','AB = 13']),[],0,'sin BAC = 5/13'),null);
assert.equal(findSineSubstitution(question(['∢ACB = 90°','AB = 13']),[],0,'sin BAC = 5/13'),null);
assert.equal(findSineSubstitution(p,before,3,'sin BAC = 5/13','cos_def'),null);
assert.equal(findSineSubstitution(p,before,3,'sin BAC = 5/13','sin_def',[9]),null);
const alias = question(undefined,{points:{...kite.points,D:[24,0]},segments:[...kite.segments,'AD']});
assert.ok(accepts(alias,'sin BAD = 5/13').checked.solvedAt >= 0);
assert.equal(findSineSubstitution(question(undefined,{rounding:null}),[],0,'sin BAC = 0.38'),null);
console.log('Direct sine: exact, rounded, symbolic, checked lengths, ray aliases, wrong or missing evidence passed.');
