// node tests/collection-proof.mjs [path to an editor export]
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assess, checkDrawingGivens, drawingFor, modelRows, readCollection, renumberAfterRemoval, validateQuestion } from '../assets/js/collection-proof.js';
import { renderDiagram } from '../assets/js/diagram.js';

const input = process.argv[2] || new URL('../mixed/questions.json', import.meta.url);
const catalog = readCollection(JSON.parse(await readFile(input, 'utf8')));
assert.equal(catalog.title, 'שאלות משולבות');
assert.deepEqual(catalog.questions.map(q => q.n), Array.from({length:50}, (_,i) => i+1));
assert.equal(new Set(catalog.questions.map(q => q.title)).size, 50);
assert.throws(() => readCollection({...catalog, questions:[catalog.questions[0],catalog.questions[0]]}));

// The SVG renderer writes a full frame of markup. Capture both frames without a browser.
globalThis.document = {
  createElement() {
    return { firstElementChild:{ querySelector:() => null, classList:{remove(){}} } };
  },
};
const counts = {rows:0, references:0, goals:0, reorderings:0, reversedEqualities:0, drawings:0};

function assertDiagram(q) {
  const draw = drawingFor(q);
  const scene = renderDiagram(draw, {animate:false});
  const frame = scene.el.innerHTML;
  assert.doesNotMatch(frame, /NaN|Infinity|undefined/);
  assert.equal((frame.match(/class="dg-point"/g) || []).length, Object.keys(q.points).length);
  assert.equal((frame.match(/class="dg-line"/g) || []).length, q.segments.length);
  assert.equal((frame.match(/class="dg-line dg-circle"/g) || []).length, q.circles?.length || 0);
  assert.equal((frame.match(/class="dg-line dg-semicircle"/g) || []).length, q.arcs?.length || 0);
  for (const k of Object.keys(q.points)) assert.ok(frame.includes('>'+k+'</text>'), 'Missing label '+k);
  for (const arc of q.arcs || []) {
    const [x,y] = q.points[arc.center], a = q.points[arc.from], b = q.points[arc.to];
    assert.ok(Math.hypot((a[0]+b[0])/2-x,(a[1]+b[1])/2-y)<1e-8);
    assert.ok(Math.abs(a[1]-b[1])<1e-8);
  }
  assert.equal(scene.sync({...draw,consSig:'redraw'}), true);
  assert.equal(scene.el.innerHTML, frame);
  assert.throws(() => validateQuestion({...q, segments:[...q.segments,'A@']}));
  assert.throws(() => validateQuestion({...q, circles:[['A','A']]}));
  assert.throws(() => validateQuestion({...q, marks:[{type:'right',ang:'AB@'}]}));
  counts.drawings++;
}

// Choose the latest-numbered row whose evidence is available, then rewrite its citations.
function reorder(rows) {
  const newIndex = new Map();
  const result = [];
  while (result.length < rows.length) {
    const i = rows.findLastIndex((r,k) => !newIndex.has(k+1) && r.refs.every(ref => newIndex.has(ref)));
    assert.ok(i>=0, 'Circular proof dependencies');
    const r = rows[i];
    result.push({...r, refs:r.refs.map(ref => newIndex.get(ref))});
    newIndex.set(i+1,result.length);
  }
  return result;
}

for (const q of catalog.questions) {
  const rows = modelRows(q);
  const message = (i,kind) => 'Question '+q.n+', row '+(i+1)+': '+kind;
  assertDiagram(q);
  assert.deepEqual(checkDrawingGivens(q),[],'Drawing contradicts givens in Q'+q.n);
  if(q.en)assert.ok(assess(q,q.en.steps.map(([text,reason],i)=>({text,reason,refs:rows[i].refs}))).solved,'English proof Q'+q.n);
  assert.ok(!assess(q,[]).solved);
  assert.ok(assess(q,rows).solved, message(0,'full proof'));
  assert.ok(assess(JSON.parse(JSON.stringify(q)),JSON.parse(JSON.stringify(rows))).solved);
  const reordered = reorder(rows);
  if (reordered.some((r,i) => r.text!==rows[i].text)) counts.reorderings++;
  assert.ok(assess(q,reordered).solved, message(0,'valid alternative row order'));
  for (const goal of q.goals) {
    const partial = assess(q,renumberAfterRemoval(rows,goal));
    assert.ok(!partial.solved && !partial.reached.has(goal), message(goal-1,'missing required goal'));
    counts.goals++;
  }
  for (const [i,r] of rows.entries()) {
    const prefix = rows.slice(0,i);
    const check = (replacement) => assess(q,[...prefix,replacement]).results.at(-1);
    const correct = check(r);
    assert.ok(correct.ok && correct.ids.includes(i+1),message(i,'student cannot submit the model row'));
    assert.ok(!check({...r,text:'1 = 2'}).ok,message(i,'incorrect assertion accepted'));
    assert.ok(!check({...r,reason:'נימוק שאינו מוכיח את הטענה'}).ok,message(i,'incorrect reason accepted'));
    if (r.reason!=='נתון') {
      assert.ok(!check({...r,reason:'נתון',refs:[]}).ok,message(i,'derived claim accepted as a given'));
    }
    assert.ok(!check({...r,refs:[i+1]}).ok,message(i,'self-citation accepted'));
    for (const needed of r.refs) {
      assert.ok(!check({...r,refs:r.refs.filter(id => id!==needed)}).ok,message(i,'missing citation '+needed));
      const edited = prefix.map((earlier,j) => j+1===needed ? {...earlier,text:'1 = 2'} : earlier);
      const invalidated = assess(q,[...edited,r]);
      assert.ok(!invalidated.results.at(-1).ok,message(i,'still green after cited row was invalidated'));
      counts.references++;
    }
    // Exact side lengths, angles and pure sector equalities that the normal geometry parser handles.
    const eq = r.text.match(/^([A-Z]{2}|∠[A-Z]{3})\s*=\s*([A-Z]{2}|∠[A-Z]{3}|\d+°?)$/);
    if (eq && eq[1]!==eq[2]) {
      const replacement = check({...r,text:eq[2]+' = '+eq[1]});
      assert.ok(replacement.ok && replacement.ids.includes(i+1),message(i,'reversed equality'));
      counts.reversedEqualities++;
    }
    counts.rows++;
  }
  assert.ok(!assess(q,[...rows,{...rows[0],text:'1 = 2'}]).solved, message(0,'incorrect extra row earned completion'));
}
assert.ok(counts.reorderings>0 && counts.reversedEqualities>0);
const first=catalog.questions[0];
const baseAngleRows=[modelRows(first)[0],{text:'∢ABC = ∢BCA',reason:'זוויות הבסיס',refs:[1]}];
assert.ok(assess(first,baseAngleRows).results[1].ok,'A valid student-created intermediate step uses the normal geometry checker');
assert.ok(!assess(first,[baseAngleRows[0],{...baseAngleRows[1],text:'∢BAC = ∢BCA'}]).results[1].ok);
const twoPositions=structuredClone(catalog.questions[44]);
twoPositions.points.X[0]+=2;
assert.ok(checkDrawingGivens(twoPositions).includes('BC = 6'),'Both candidate placements must satisfy the givens');
const tunnel=structuredClone(catalog.questions[49]);
tunnel.points.O[1]+=1;
assert.throws(()=>validateQuestion(tunnel),'The tunnel must have its centre at the midpoint of its diameter');
console.log('Mixed geometry collection passed:',counts);
