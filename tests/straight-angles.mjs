import assert from 'node:assert/strict';
import { PROBLEMS } from '../assets/js/data.js';
import { prepareProblem, checkProof } from '../assets/js/geo.js';

globalThis.location = new URL('https://example.test/');
const { findStraightSum } = await import('../assets/js/play-extras.js');
const source = PROBLEMS.L01.find(q => q.n === 5);
const sum = '∢AOC + ∢COD + ∢DOB = 180°';
const target = '∢COD = 70°';
const row = (text, reason, refs = []) => ({ text, reason, refs });
function problem(givens, change = {}) {
  const copy = structuredClone(source);
  if (givens) copy.givens = givens.map(claim => ({ claim }));
  return prepareProblem(Object.assign(copy, change), 'L01');
}
function complete(p, text, before = [], reason = null) {
  const plan = findStraightSum(p, before, before.length, text, reason);
  assert.ok(plan, text);
  const proof = checkProof(p, [...before, ...plan.rows]);
  assert.ok(proof.results.every(r => r.ok && !r.rounded), text);
  assert.equal(plan.rows.at(-1).text, text);
  if (text === p.goal) assert.equal(proof.solvedAt, proof.results.length - 1);
  return plan.rows;
}

const p = problem();
for (const reason of [null, 'straight_angle', 'adj_angles', 'algebra']) {
  assert.deepEqual(complete(p, sum, [], reason).map(r => r.reason), ['angle_add', 'adj_angles', 'algebra']);
}
complete(p, '180° = ∢BOD + ∢COA + ∢DOC');
complete(p, '∢AOC + ∢COB = 180°');
complete(p, target);
complete(p, '∢DOC = 180° - 50° - 60°');
complete(problem([target, '∢BOD = 60°']), '∢COA = 50°');
complete(problem(['∢AOC = 50°', target]), '∢DOB = 60°');
const withAlias = problem(undefined, { points: { ...source.points, E: [-8, 0] }, segments: [...source.segments, 'OE'] });
complete(withAlias, '∢COE + ∢DOC + ∢DOB = 180°');

const givens = p.givens.map(g => row(g.claim, 'given'));
const earlier = [...givens, ...complete(p, sum, givens)];
assert.deepEqual(complete(p, target, earlier).map(r => r.refs), [[1, 2, 5]]);
const derived = problem(['∢AOC = 50°', '∢DOB = ∢AOC + 10°']);
const known = [...derived.givens.map(g => row(g.claim, 'given')), row('∢DOB = 60°', 'algebra', [1, 2])];
complete(derived, target, known);
assert.equal(findStraightSum(derived, known, 2, target), null);
assert.equal(findStraightSum(derived, [row('∢DOB = 60°', 'given')], 1, target), null);
assert.equal(findStraightSum(problem(['∢AOC = 50°']), [], 0, target), null);
assert.equal(findStraightSum(p, [], 0, '∢COD = 71°'), null);
assert.equal(findStraightSum(p, [], 0, '∢AOC + ∢AOD + ∢DOB = 180°'), null);
assert.equal(findStraightSum(p, [], 0, '∢AOC + ∢COD + ∢ODB = 180°'), null);
const overlap = problem(['∢AOD = 50°', '∢DOB = 60°']);
assert.equal(findStraightSum(overlap, [], 0, target), null);
const locked = problem(undefined, { allowed: p.allowed.filter(r => r !== 'angle_add') });
assert.equal(findStraightSum(locked, [], 0, target), null);
console.log('Straight-angle sums and missing measures passed.');
