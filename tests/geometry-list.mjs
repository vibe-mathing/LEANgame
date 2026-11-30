import assert from 'node:assert/strict';
import { geometryList, appendixAdditions, citableGeometry } from '../assets/js/geometry-list.js';
import { listedReasonId } from '../assets/js/listed-checker.js';
import { applications } from '../assets/js/listed-rules.js';
import { REASONS } from '../assets/js/data.js';
import { REASON_ALIASES, curriculumOf } from '../assets/js/curriculum.js';
import { prepareProblem, checkProof, parseClaim, restoreReasonRows } from '../assets/js/geo.js';

assert.deepEqual(
  [...new Set(geometryList.map((e) => e.n))],
  Array.from({ length: 109 }, (_, i) => i + 1),
);
assert.deepEqual(
  geometryList.filter((e) => e.n === 71).map((e) => e.part),
  [...'אבגדהוז'],
);
const expected = Array.from({length: 109}, (_, i) => String(i + 1))
  .flatMap(n => n === '71' ? [...'אבגדהוז'].map(part => n + part) : [n]);
assert.deepEqual(geometryList.map(e => e.n + e.part), expected);
assert.equal(new Set(geometryList.map(e => listedReasonId(e.id))).size, expected.length);
assert.deepEqual(Object.keys(REASONS).filter(id => REASONS[id].kind === 'theorem').sort(),
  citableGeometry.map(e => listedReasonId(e.id)).sort());
assert.deepEqual(appendixAdditions.map(e => REASONS[e.id].ministry.section), [57, 83]);
assert(appendixAdditions.every(e => curriculumOf(e.id) && !REASONS[e.id].listNumber));
for (const id of ['chords_product', 'secant_tangent']) assert(!REASONS[id]);
for (const name of ['HL', 'יתר-ניצב']) {
  assert(REASON_ALIASES.HL.includes(name));
  assert(!REASON_ALIASES.SSA.includes(name));
}
for (const e of geometryList) {
  const id = listedReasonId(e.id);
  assert(REASONS[id]?.playable && curriculumOf(id), e.id);
  assert(REASON_ALIASES[id].includes('משפט ' + e.n + e.part), e.id);
  assert(!['chords_product', 'secant_tangent'].includes(id));
}
const base = {
  A: [0, 0],
  B: [6, 0],
  C: [6, 6],
  D: [0, 6],
  E: [9, 8],
  F: [4, 10],
  G: [3, 3],
  H: [2, 3],
  K: [4, 3],
  M: [1, 2],
  N: [5, 2],
  O: [3, 3],
  P: [5, 7],
  V: [2, 5],
  W: [4, 5],
  X: [4, -2],
};
function test(rule, id, points, config = []) {
  const { goal, refs } = rule;
  const p = prepareProblem(
    { points, config, segments: [], givens: refs.map((claim) => ({ claim })), goal },
    'L11',
  );
  assert(p.goalParsed, id + ' goal ' + goal);
  assert(p.givensParsed.every(Boolean), id + ' premises ' + refs);
  const givens = refs.map((text) => ({ text, reason: 'given', refs: [] }));
  const row = { text: goal, reason: id, refs: givens.map((_, i) => i + 1) };
  const verdict = checkProof(p, [...givens, row]).results.at(-1);
  assert(verdict.ok, id + ' ' + goal + ' ' + JSON.stringify(verdict.msg));
  if (refs.length)
    assert(!checkProof(p, [...givens, { ...row, refs: [] }]).results.at(-1).ok, id + ' missing all premises');
}
// The diagram fixes incidence only. Lengths, perpendiculars, shape types and
// similar-triangle correspondences must be obtained from the entered rows.
function figure(rule) {
  const p = structuredClone(base),
    cs = [];
  for (const condition of rule.position) {
    const [kind, s] = condition.split(' '),
      [a, b, c, d] = s;
    if (kind === 'tangent') cs.push({ type: 'tangent', p: a, t: b, o: c });
    if (s === 'OT' || s === 'OTB') p.T = [3, 0];
    if (s === 'OTB') Object.assign(p, { A: [0, 0], B: [3, 6] });
    if (kind === 'circle') {
      const on = [...s.slice(1)];
      cs.push({ type: 'circle', o: a, on });
      if (s === 'OABCDVW')
        Object.assign(p, { O: [0, 0], A: [5, 0], B: [0, 5], C: [-5, 0], D: [0, -5], V: [-3, -4], W: [3, 4] });
      if (s === 'OABCD') Object.assign(p, { O: [3, 3], A: [0, 0], B: [6, 0], C: [6, 6], D: [0, 6] });
    }
    if (kind === 'between' || kind === 'line' || kind === 'ray') {
      const mid = (x, y) => x.map((n, i) => (n + y[i]) / 2);
      if (s === 'OHK') p[c] = p[b].map((v, i) => 2 * v - p[a][i]);
      else if (['ABH', 'ACK'].includes(s)) p[c] = mid(p[a], p[b]);
      else if (
        (kind === 'line' && ['BHC', 'EKF'].includes(s)) ||
        kind === 'between' ||
        kind === 'ray' ||
        ['AHB', 'CKD', 'ADB', 'AEC'].includes(s)
      )
        p[b] = mid(p[a], p[c]);
    }
    if (kind === 'insideTriangle') p[a] = [0, 1].map((i) => (p[b][i] + p[c][i] + p[d][i]) / 3);
    if (kind === 'insideAngle') p[c] = [0, 1].map((i) => (p[a][i] + p[b][i] + p[d][i]) / 3);
  }
  if (rule.position.includes('between BGE')) {
    p.H = [6, 3];
    p.E = [3, 3];
    p.G = [4, 2];
  }
  if (rule.position.includes('between AHB') && rule.position.includes('circle OAB'))
    Object.assign(p, { O: [3, 3], H: [3, 0] });
  if (rule.position.includes('circle OABK'))
    Object.assign(p, { A: [-4, 3], B: [4, 3], O: [0, 0], H: [0, 3], K: [0, 5] });
  if (rule.refs.includes('ABCD טרפז') && (rule.refs.includes('ABCD חסום במעגל') || rule.position.includes('circle OABCD')))
    Object.assign(p, { O: [0, 0], A: [-3, 4], B: [3, 4], C: [5, 0], D: [-5, 0] });
  if (rule.position.includes('circle OAB') && rule.goal === 'AB קוטר במעגל שמרכזו O')
    Object.assign(p, { O: [0, 0], A: [-4, 0], B: [4, 0], P: [-4, 3], Q: [4, 3] });
  return [p, cs];
}
const errors = [];
for (const [id, rules] of Object.entries(applications))
  for (const rule of rules) {
    try {
      test(rule, id, ...figure(rule));
    } catch (e) {
      errors.push(e.message);
    }
  }
for (const [id, goal, refs] of [
  ['polygon_angle_sum', '∢DAB+∢ABC+∢BCD+∢CDA=360', []],
  ['regular_incircle', 'אפשר לחסום מעגל במצולע ABCD', ['המצולע ABCD משוכלל']],
  ['regular_circumcircle', 'אפשר לחסום את המצולע ABCD במעגל', ['המצולע ABCD משוכלל']],
]) {
  try {
    test({ goal, refs }, id, base);
  } catch (e) {
    errors.push(e.message);
  }
}
assert.deepEqual(errors, []);
function checkCited(id, goal, premises, points, config = []) {
  const p = prepareProblem({ points, config, segments: [], goal, givens: premises.map(claim => ({claim})) }, 'L10');
  const rows = premises.map(text => ({text, reason: 'given', refs: []}));
  const result = checkProof(p, [...rows, {text: goal, reason: id, refs: rows.map((_, i) => i+1)}]);
  assert(result.results.slice(0, -1).every(row => row.ok));
  return result.results.at(-1).ok;
}
for (const [premises, ok] of [
  [['DC=AB', 'AB∥DC'], true], [['DA∥BC','AD=BC'], true],
  [['AB∥DC', 'AD=BC'], false], [['AB∥DC'], false], [['DC=AB'], false],
]) assert.equal(checkCited('par_eq_pg','ABCD מקבילית',premises,base), ok);
assert(!checkCited('cyclic_trap_iso', 'ABCD טרפז שווה שוקיים', ['ABCD חסום במעגל'], base));
assert(!checkCited('cyclic_trap_iso', 'ABCD טרפז שווה שוקיים', ['ABCD טרפז'], base));
const tangentPoints = { O: [0,0], M: [8,0], A: [-4,0], B: [4,0], C: [0,4], P: [-4,2], Q: [4,2] };
const tangentCircles = [{type:'circle', o:'O', on:['A','B','C']}, {type:'circle', o:'M', on:['B']}];
const tangencies = ['PA משיק למעגל שמרכזו O', 'QB משיק למעגל שמרכזו O'];
for (const [goal, premises, ok] of [
  ['AB', [...tangencies, 'PA∥QB'], true], ['AB', tangencies, false],
  ['AB', ['PA∥QB'], false], ['AC', [...tangencies, 'PA∥QB'], false],
  ['AB', [tangencies[0], 'QB משיק למעגל שמרכזו M', 'PA∥QB'], false],
]) assert.equal(checkCited('parallel_tangents_diameter', goal + ' קוטר במעגל שמרכזו O',
  premises, tangentPoints, tangentCircles), ok);
const cyclic = prepareProblem(
  {
    points: base,
    config: [],
    segments: [],
    givens: [{ claim: 'ABCD מרובע הניתן לחסימה במעגל' }],
    goal: 'D lies on the circumcircle of ABC',
  },
  'L10',
);
const given = { text: 'ABCD חסום במעגל', reason: 'given', refs: [] };
for (const text of ['המעגל החוסם את ABC חוסם גם את ABCD', 'D lies on the circumcircle of BCA']) {
  assert(checkProof(cyclic, [given, { text, reason: 'circle_3pts', refs: [1] }]).results.at(-1).ok);
}
assert(
  !checkProof(cyclic, [
    given,
    { text: 'X lies on the circumcircle of ABC', reason: 'circle_3pts', refs: [1] },
  ]).results.at(-1).ok,
);
const circles = [
  { type: 'circle', o: 'O', on: ['A', 'B', 'C'] },
  { type: 'circle', o: 'M', on: ['A', 'B', 'D'] },
];
const diameter = prepareProblem(
  { points: base, config: circles, segments: [], givens: [{ claim: '∢ACB=90' }], goal: 'AB=2OA' },
  'L10',
);
for (const [text, ok] of [
  ['AB is a diameter of circle O', true],
  ['AB קוטר במעגל שמרכזו M', false],
  ['AB=2OX', false],
  ['AB קוטר', false],
]) {
  const r = checkProof(diameter, [
    { text: '∢ACB=90', reason: 'given', refs: [] },
    { text, reason: 'right_inscribed_diameter', refs: [1] },
  ]);
  assert.equal(r.results.at(-1).ok, ok, text);
}
assert(!parseClaim('דרך ABC עובר מעגל יחיד', { ...cyclic, points: { ...base, C: [2, 0] } }).ok);
test({ goal: 'AB=BC', refs: ['∢AOB=∢BOC'] }, 'central_chords', base, [
  { type: 'circle', o: 'O', on: ['A', 'B', 'C'] },
]);
const supplementary = { text: '∢ABC+∢CDA=180', reason: 'given', refs: [] };
const quad = prepareProblem({points: base, config: [], givens: [{claim: supplementary.text}],
  goal: 'ABCD חסום במעגל'}, 'L10');
const old = [supplementary, {text: quad.goal, reason: 'quad_cyclic', refs: [1]}];
const restored = restoreReasonRows(old, [quad]);
assert.equal(restored[1].reason, 'cyclic_quad');
assert.equal(checkProof(quad, restored).solvedAt, 1);
assert(!checkProof(quad, [supplementary, {...restored[1], refs: []}]).results[1].ok);
for (const reason of ['secant_tangent', 'chords_product', 'par_trans']) {
  assert(!checkProof({...quad, allowed: [...quad.allowed, reason]}, [supplementary, {...old[1], reason}]).results[1].ok);
}
console.log('109 numbered entries, seven parts of 71, all new rule patterns and circle controls passed.');
