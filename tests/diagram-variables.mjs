import assert from 'node:assert/strict';
import { parseClaim, prepareProblem } from '../assets/js/geo.js';
import { variableLabels } from '../assets/js/diagram-variables.js';

const problem = prepareProblem({
  points: { A: [0, 0], B: [1, 0], C: [2, 0], D: [0, 2], E: [2, 2] },
  segments: ['AC', 'AD', 'DE', 'CE', 'DB', 'BE'], config: [], goal: 'CE=DE',
  givens: ['DE = 3AD', '2AB = AD', 'BE/AB = 1/2', '∢DAB + ∢ABD = 90°'].map(claim => ({ claim })),
}, 'L11');
const names = (bindings, rows = []) => Object.fromEntries(variableLabels(problem, bindings, rows)
  .map(({ term, label }) => [(term.kind === 'ang' ? '∢' : '') + term.p.join(''), label]));
const xy = [['BA', 'X'], ['CAD', 'α']];
const row = { parsed: parseClaim('CE = DE + AB', problem), ok: true };
const baseline = { BA: 'X', '∢CAD': 'α', AD: '2X', DE: '6X', BE: 'X/2', '∢ABD': '90−α' };
assert.deepEqual(names(xy), baseline);
assert.deepEqual(names(xy, [row]), { ...baseline, CE: '7X' });
assert.deepEqual(names(xy, [{ ...row, ok: false }]), baseline);
assert.deepEqual(names(xy, [{ ...row, rounded: true }]), baseline);
assert.deepEqual(names([]), {});
assert.deepEqual(names([['AB','<svg>'], ['AZ','X']]), {});
assert.equal(names([['AD', 'y']]).AB, 'y/2');
assert.equal(names([['AB','x'],['CE','y']], [{ parsed: parseClaim('AE = CE + AB',problem), ok:true }]).AE, 'x+y');
problem.names = { r: 'AB' };
assert.equal(names([]).AD, '2r');
console.log('Diagram variables: side ratios, angle rays, chained equations, independent symbols and revoked rows passed.');
