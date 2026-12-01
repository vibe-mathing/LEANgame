import assert from 'node:assert/strict';
import { PROBLEMS } from '../assets/js/data.js';
import * as geo from '../assets/js/geo.js';
import { solveGeometry } from '../assets/js/geometry-solver.js';

let questions = 0,
  missingValues = 0,
  constructions = 0;
for (const [stage, bank] of Object.entries(PROBLEMS))
  for (const q of bank) {
    const source = geo.prepareProblem({ ...q }, stage);
    const numeric =
      source.goalParsed.type === 'eq' &&
      source.goalParsed.L.terms.length &&
      !source.goalParsed.R.terms.length;
    const problem = {
      points: q.points,
      segments: q.segments,
      config: q.config,
      givens: q.givens,
      stage,
      goal: numeric ? q.goal.split('=')[0] + ' = ?' : q.goal,
      proves: q.proves,
      requiredReasons: q.requiredReasons,
    };
    // The proof engine may not consult any authored solution or numerical markings.
    for (const k of ['solution', 'hints', 'steps', 'marks'])
      Object.defineProperty(problem, k, {
        enumerable: true,
        get() {
          throw Error('Accessed ' + k);
        },
      });
    const r = solveGeometry(problem, { maxMs: 10000 });
    assert.equal(r.status, 'solved', stage + '/' + q.n + ' ' + r.status);
    const check = geo.checkProof(source, r.rows);
    assert(
      check.solvedAt >= 0 && check.results.every((row) => row.ok && !row.numeric && !row.rounded),
      stage + '/' + q.n,
    );
    assert(r.rows.every((row) => !q.proves || row.reason !== q.proves));
    assert(r.rows.every((row, i) => row.refs.every((n) => n >= 1 && n <= i)));
    if (numeric) {
      assert(Math.abs(geo.parseClaim(r.goals[0], source).claim.R.k - source.goalParsed.R.k) < 1e-11);
      missingValues++;
    }
    if (r.rows.some((x) => x.cons)) constructions++;
    questions++;
  }
const triangle = {
  points: { A: [0, 0], B: [3, 0], C: [0, 4] },
  segments: ['AB', 'AC', 'BC'],
  givens: [],
  stage: 'L11',
};
const search = (givens, goal, extra = {}) =>
  solveGeometry({ ...triangle, givens, goal, ...extra }, { maxMs: 3500 });
assert.equal(search(['AB=1', 'AB=2'], 'AC=8').status, 'inconsistent-givens');
assert.equal(search(['7AB=1'], 'AB=?').goals[0], 'AB = 1/7');
assert.equal(search(['AC=2', 'BC=3', '∢ACB=90'], 'AB=?').goals[0], 'AB = √13');
assert.equal(search(['∢ABC=90','∢BAC=53','AC=8'], 'BC=?').goals[0], 'BC = 8*sin53°');
const adjacent = search(['∢ABC=90', '∢BAC=53', 'AC=8'], 'AB=?');
const operation = /\*(sin|cos|tan)/.exec(adjacent.goals[0])[1];
const ratioRefs = adjacent.rows.at(-1).refs.map(n => adjacent.rows[n - 1]);
assert.equal(ratioRefs.length, 3);
assert(ratioRefs.some(row => row.reason === operation + '_def'));
const parametric = search(['BC-AB=7'], 'BC=?', { parameters: ['AB'] });
assert.equal(parametric.goals[0], 'BC = AB+7');
assert.equal(parametric.rows.at(-1).reason, 'algebra');
assert.equal(search(['BC-AB=11'], 'BC=?', { parameters: ['AB'] }).goals[0], 'BC = AB+11');
assert.notEqual(search(['BC-AB=7'], 'BC=?', { parameters: ['AC'] }).status, 'solved');
assert.equal(search(['AB=10','AC=3'], 'π*AB²+AC²=?').goals[0], 'π*AB²+AC² = 9+100π');
const trigArea = search(['∢ABC=90','∢BAC=53','AC=8'], 'S△ABC=?');
assert(!/ = \d+\/\d+$/.test(trigArea.goals?.[0] || ''));
for (const goal of ['∢BAC=90', 'BC=5', 'AB=AC', 'AC=?']) {
  assert.notEqual(search([], goal).status, 'solved', goal);
}
assert.notEqual(search(['AB=1'], 'AB=1.0000000001').status, 'solved');
assert.notEqual(search(['∢ACB=90', 'AC=3', 'BC=4'], 'AB=5.00000001').status, 'solved');
assert.notEqual(search(['AB=AC'], '∢ABC=∢ACB', { allowed: ['given'] }).status, 'solved');
assert.equal(search(['AB=3', 'BC=4'], 'AB=?', { additionalGoals: ['BC=?'] }).goals.length, 2);
assert.notEqual(search(['AB=3'], 'AB=?', { additionalGoals: ['BC=?'] }).status, 'solved');
assert.equal(solveGeometry({ ...triangle, goal: 'AB=?' }, { maxWork: 1 }).status, 'limit');
assert.equal(search([], 'not a claim').status, 'unsupported');
console.log(
  questions +
    ' core questions, ' +
    missingValues +
    ' hidden numerical answers, ' +
    constructions +
    ' proofs with auxiliary constructions, and independent controls passed.',
);
