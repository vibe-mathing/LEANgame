// node tests/trig-questions.mjs [--lean]
import assert from 'node:assert/strict';
import { TRIG_QUESTIONS } from '../assets/js/trig-questions.js';
import { prepareProblem, checkProof } from '../assets/js/geo.js';
import { leanRequest } from '../assets/js/lean-service.js';
import { fullAccess, reasonEarned } from '../assets/js/tools.js';

const withLean = process.argv.includes('--lean');
const keys = new Set();
let rowCount = 0;
assert.equal(fullAccess(), false, 'Run with ordinary student permissions');
for (const source of TRIG_QUESTIONS) {
  assert(!keys.has(source.key), `Duplicate progress key ${source.key}`);
  keys.add(source.key);
  const p = prepareProblem(structuredClone(source), 'L11');
  p.allowed = p.allowed.filter((id) => reasonEarned(id, () => false));
  const proof = checkProof(p, p.solution);
  proof.results.forEach((r, i) => assert(r.ok, `${p.key} row ${i + 1}: ${r.msg}`));
  assert.equal(proof.solvedAt, p.solution.length - 1, p.key);

  // Each worked solution ends with a numeric equality. A one-unit change must fail.
  const changed = p.solution.map((r, i) => i === proof.solvedAt ? { ...r, text: r.text + ' + 1' } : r);
  const wrong = checkProof(p, changed);
  assert(wrong.results.at(-1).parsed.ok, `${p.key}: wrong value must still parse`);
  assert(!wrong.results.at(-1).ok && wrong.solvedAt < 0, `${p.key}: accepted wrong value`);

  if (withLean) {
    // Check both conclusions in a single request. The extra row is submitted after the
    // correct final row and cites the same premises.
    const rows = [...p.solution, changed.at(-1)];
    const results = [...proof.results, wrong.results.at(-1)];
    const response = await fetch('http://localhost:8790/check', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(leanRequest(p, rows, results)), signal: AbortSignal.timeout(90000),
    });
    assert(response.ok, `Lean: HTTP ${response.status} for ${p.key}`);
    const lean = await response.json();
    assert(lean.ok, `Lean: ${JSON.stringify(lean)}`);
    assert.equal(lean.rows.length, rows.length, p.key);
    lean.rows.slice(0, -1).forEach((r, i) => assert(r.ok, `Lean: ${p.key} row ${i + 1}: ${JSON.stringify(r)}`));
    assert.equal(lean.rows.at(-1).ok, false, `Lean: ${p.key} accepted wrong answer`);
    assert.equal(lean.rows.findIndex((r) => r.goal), proof.solvedAt, p.key);
    console.log(`Lean verified ${p.key}`);
  }
  rowCount += p.solution.length;
}
console.log(`${TRIG_QUESTIONS.length} trigonometry questions, ${rowCount} worked rows, and ${keys.size} wrong-answer controls passed.`);
