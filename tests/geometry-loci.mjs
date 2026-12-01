import assert from 'node:assert/strict';
import { solveLocus } from '../tools/geometry-loci.mjs';

const solve = (family, data) => {
  const r = solveLocus({ family, ...data });
  assert.equal(r.verification, 'pending-lean');
  assert.match(r.source, /theorem examGoal/);
  assert.match(r.source, /#print axioms examGoal$/);
  return r.answer;
};
assert.equal(solve('crossedLadders', { leftHeight: 12, rightHeight: 6 }).height, '4');
assert.equal(solve('crossedLadders', { leftHeight: 9, rightHeight: 9 }).height, '(9 / 2)');
assert.equal(solve('equalDiagonalRectangles', { diagonal: 10, perimeter: 28 }).area, '48');
assert.deepEqual(solve('parallelChords', { longChord: 16, shortChord: 12, offset: 6 }).distances, [2, 14]);
assert.deepEqual(solve('semicircleOpening', { diameter: 26, area: 120 }).widthHeight, [[24, 5], [10, 12]]);
assert.equal(solve('shortestBrokenPath', { separation: 15, nearHeight: 3, farHeight: 5 }).minimum, 17);
assert.equal(solve('rectangleDistances', { distances: [5, 7, 8, 6] }).measurementsPossible, false);
assert.deepEqual(solve('isoscelesIntegerMidsegment', { perimeter: 34 }).integerLengths, [5, 6, 7, 8]);
assert.deepEqual(solve('isoscelesIntegerMidsegment', { perimeter: 24 }).integerLengths, [4, 5]);
assert.equal(solveLocus({ family: 'rectangleDistances', distances: [5, 5, 5, 5] }).status, 'unsupported');
assert.equal(solveLocus({ family: 'semicircleOpening', diameter: 8, area: 20 }).status, 'unsupported');
console.log('Parameterized geometry models, changed inputs and domain checks passed.');
