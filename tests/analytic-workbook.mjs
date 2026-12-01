import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyticTopics,workbookCount} from '../analytic/topics.js';
import {blankQuestion,completed,figure,mixedJob,partDone,problemError,progressKey,rowInputs,signature,stamp} from '../assets/js/analytic-mixed-model.js';

const bank=JSON.parse(readFileSync(new URL('../analytic/workbook.json',import.meta.url),'utf8'));
assert.equal(bank.length,workbookCount);
assert.deepEqual([...new Set(bank.flatMap(q=>q.topics))].sort(),analyticTopics.map(t=>t.id).sort());
assert.ok(problemError(blankQuestion()));
for(const level of [3,4,5])assert.equal(bank.filter(q=>q.units===level).length,level===5?13:10);
let rows=0;
for(const [i,q] of bank.entries()){
  assert.equal(problemError(q),'','question '+(i+1));
  assert.equal(q.parts.length,2);
  assert.ok(figure(q));
  const state={signature:signature(q),parts:{}};
  q.parts.forEach((part,k)=>{
    const entries=part.rows.map(r=>({value:r.mode==='choice'?'1':'0',reason:r.reason}));
    assert.equal(mixedJob(q,k,entries).count,part.rows.length);
    state.parts[k]={entries,proof:stamp(entries)};
    rows+=entries.length;
  });
  assert.ok(completed(q,state));
  const changed=structuredClone(q);changed.given.he+='!';
  assert.equal(completed(changed,state),false);
  state.parts[0].entries[0].value='12345';
  assert.equal(partDone(q.parts[0],state.parts[0]),false);
}
const r={label:{he:'M',en:'M'},answer:'(2,2)',mode:'math'};
assert.equal(rowInputs(r,'((1+1),(4/2))').length,1);
assert.equal(rowInputs(r,'((1+1),(4/2)),(0,0)').length,2);
assert.throws(()=>rowInputs(r,'#eval 1'));
const unknown=structuredClone(bank[0]);
unknown.parts[0].rows[0].answer='@Zx';assert.equal(problemError(unknown),'answer');
assert.notEqual(progressKey(1),progressKey('local-1'));
console.log(bank.length+' mixed questions, '+rows+' bilingual claim-and-reason rows, topic coverage and draft invalidation passed.');
