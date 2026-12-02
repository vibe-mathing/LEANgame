import assert from 'node:assert/strict';
import { checkProof, prepareProblem } from '../assets/js/geo.js';
import { findTrigSubstitution } from '../assets/js/trig-substitution.js';
import { TRIG_QUESTIONS } from '../assets/js/trig-questions.js';

const kite = TRIG_QUESTIONS.find(q => q.key === 'trig-kite-string');
const right = '∢ACB = 90°';
const given = text => ({ text, reason: 'given', refs: [] });
const problem = (goal, claims, extra = {}) => prepareProblem({
  ...structuredClone(kite), goal, givens: claims.map(claim => ({ claim })), ...extra
}, 'L11');
const plan = (p, text, reason = null, before = [], refs = []) =>
  findTrigSubstitution(p, before, before.length, text, reason, refs);
function checked(p, text, reason, before = [], refs) {
  const result = plan(p, text, reason, before, refs);
  assert.ok(result, text);
  const proof = checkProof(p, [...before, ...result.rows]);
  assert.ok(proof.results.every(row => row.ok), text);
  return { ...result, proof };
}

for (const [fn, sides, numerator, denominator, reciprocal, rounded] of [
  ['cos', 'AC/AB', 'AC = 12', 'AB = 13', '13/12', '0.92'],
  ['tan', 'AC/BC', 'AC = 12', 'BC = 5', '5/12', '2.4']
]) {
  const angle = fn === 'cos' ? 'BAC' : 'ABC';
  const exact = fn === 'cos' ? '12/13' : '12/5';
  const goal = `${fn}(${angle}) = ${exact}`;
  const definition = `${fn} ${angle} = ${sides}`;
  const reason = fn + '_def';
  const p = problem(goal, [right, numerator, denominator]);
  for (const selected of [null, reason, 'algebra']) {
    const result = checked(p, goal, selected);
    assert.equal(result.proof.solvedAt, result.rows.length - 1);
    assert.deepEqual(result.rows.slice(-2).map(row => row.reason), [reason, 'algebra']);
  }
  assert.ok(checked(p, `${rounded} = ${fn}(${[...angle].reverse().join('')})`).proof.solvedAt >= 0);
  assert.equal(plan(p, `${fn} ${angle} = ${reciprocal}`), null);
  assert.equal(plan(p, `${fn} ${angle} = -0.5`), null);
  const [top, bottom] = sides.split('/');
  assert.equal(plan(p, `${fn}(${angle}) = ${bottom}/${top}`), null);
  assert.equal(plan(problem(goal, [numerator, denominator]), goal), null);
  assert.equal(plan(problem(goal, [right, numerator]), goal), null);
  assert.equal(plan(p, goal, fn === 'cos' ? 'tan_def' : 'cos_def'), null);
  assert.equal(plan(p, goal, reason, [given(right)], [2]), null);
  const symbolic = problem(goal, [right]);
  const steps = checked(symbolic, definition, null).rows;
  assert.deepEqual(steps.map(row => row.reason), ['given', reason]);
  assert.deepEqual(checked(symbolic, definition, reason, [given(right)], [1]).rows.at(-1).refs, [1]);
  const known = [given(right), steps[1]];
  const evidence = [...known, given(numerator), given(denominator)];
  const explicit = refs => findTrigSubstitution(p, evidence, evidence.length, goal, reason, refs, true);
  for (const refs of [[1], [1,3], [2,4], [3,4]]) assert.equal(explicit(refs), null);
  for (const refs of [[1,3,4], [2,3,4]]) {
    const result = explicit(refs);
    assert.ok(result && checkProof(p, [...evidence,...result.rows]).results.every(row => row.ok));
  }
  const sheet = 'sheet_'+reason;
  assert.ok(findTrigSubstitution(p,evidence,evidence.length,goal,sheet,[1,3,4],true));
  assert.equal(findTrigSubstitution(p,evidence,evidence.length,goal,sheet,[1,3],true),null);
  assert.deepEqual(checked(p, goal, null, known, [2]).rows.map(row => row.reason), ['given', 'given', 'algebra']);
  const locked = { ...p, allowed: p.allowed.filter(id => id !== reason) };
  assert.equal(plan(locked, definition), null);
  assert.equal(plan(locked, goal), null);
}

const proved = problem('tan(ABC) = 12/5', [right, 'BC = 5', 'AC = 2.4BC']);
const rows = [...proved.givens.map(g => given(g.claim)), { text: 'AC = 12', reason: 'algebra', refs: [2,3] }];
assert.equal(checked(proved, proved.goal, 'algebra', rows, [4]).rows.length, 2);
assert.equal(plan(proved, proved.goal, null, [...rows.slice(0,3), given('AC = 12')]), null);
const exactOnly = problem('cos(BAC) = 12/13', [right, 'AC = 12', 'AB = 13'], {rounding: null});
assert.equal(plan(exactOnly, 'cos BAC = 0.92'), null);
const area=prepareProblem(structuredClone(TRIG_QUESTIONS.find(q=>q.key==='trig-area-to-sine')),'L11');
const formula={text:'S△ABC=AB·AC·sin∢BAC/2',reason:'tri_area',refs:[]};
const partial={text:'S△ABC=60sin∢BAC',reason:'algebra',refs:[1,2,4]};
const start=[...area.givens.map(g=>given(g.claim)),formula];
const sineRule = {text:'BC/sin∢BAC=AB/sin∢ACB',reason:'sheet_law_sines',refs:[]};
assert(checkProof(area,[sineRule]).results[0].ok);
assert.equal(checkProof(area,[{...sineRule,reason:'sheet_law_cosines'}]).results[0].ok,false);
const cross = {...sineRule,text:'BC·sin∢ACB=AB·sin∢BAC'};
assert(checkProof(area,[cross]).results[0].ok);
assert.equal(checkProof(area,[{...cross,text:'BC·sin∢ABC=AB·sin∢BAC'}]).results[0].ok,false);
const special = problem('BC=7',['AB=5','AC=8','∢BAC=60°']);
const angleGivens = special.givens.map(g=>given(g.claim));
const cosine = {text:'cos∢BAC=1/2',reason:'algebra',refs:[3]};
assert(checkProof(special,[...angleGivens,cosine]).results.at(-1).ok);
assert.equal(checkProof(special,[...angleGivens,{...cosine,refs:[2]}]).results.at(-1).ok,false);
assert(checkProof(area,[...start,partial,{text:area.goal,reason:'algebra',refs:[3,5]}]).results.every(r=>r.ok));
for(const invalid of [{...partial,refs:[1,4]},{...partial,text:'S△ABC=59sin∢BAC'}])
  assert.equal(checkProof(area,[...start,invalid]).results.at(-1).ok,false);
console.log('Cosine and tangent: direct values and symbolic ratios, swapped sides, proof evidence, permissions, rounding and tangent above one passed.');
