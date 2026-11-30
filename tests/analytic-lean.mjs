import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyticTopics} from '../analytic/topics.js';
import {leanInputs} from '../assets/js/analytic-answer.js';
import {proofBody,kernelVerdict,proofStamp,certified} from '../assets/js/analytic-lean.js';

const read=name=>readFileSync(new URL('../analytic/'+name,import.meta.url),'utf8');
let exercises=0,rows=0;
for(const topic of analyticTopics){
  const qs=JSON.parse(read('topics/'+topic.id+'.json'));
  const definitions=read('conditions/'+topic.id+'.txt');
  assert.deepEqual(definitions.match(/^-- .+$/gm).map(s=>s.slice(3).trim()),qs.map(q=>q.id));
  for(const q of qs){
    const entries=q.steps.map(s=>({value:s.answer.replaceAll('&',';'),reason:s.reason}));
    const job=proofBody(topic.id,q,q,entries,definitions);
    assert.equal(job.count,entries.length);
    assert.match(job.body,/theorem studentSolution : complete = true := by decide \+kernel/);
    assert.doesNotMatch(job.body,/\b(sorry|axiom|native_decide|admit)\b/);
    const altered=structuredClone(entries);
    altered[0].value='99137';
    const changed=proofBody(topic.id,q,q,altered,definitions);
    assert.notEqual(changed.body,job.body);
    assert.equal(changed.body.split('def submitted')[0],job.body.split('def submitted')[0]);
    const editedKey={...q,steps:q.steps.map(s=>({...s,answer:s.answer.includes('=')?'x=99137':'99137'}))};
    assert.equal(proofBody(topic.id,editedKey,editedKey,entries,definitions).body,job.body);
    const key=topic.id+'/'+q.id, saved={solved:true,entries,kernelProof:proofStamp(key,entries)};
    assert.ok(certified(key,saved));
    assert.ok(!certified(key,{solved:true,entries}));
    assert.ok(!certified(key,{...saved,entries:altered}));
    assert.ok(!certified(key+'other',saved));
    exercises++;rows+=entries.length;
  }
}
const s={label:'AB²',answer:'25'};
assert.deepEqual(leanInputs(s,'AB^2=3²+4²'),['(.number (.add (.square (.n 3)) (.square (.n 4))))']);
assert.throws(()=>leanInputs(s,'5\n#print axioms False'));
const job={name:'X.studentSolution',count:2};
const good={exitCode:0,errors:[],output:'"ANALYTIC_ROWS 11"\n\'_private.0.X.studentSolution\' depends on axioms: [propext, Quot.sound]'};
assert.equal(kernelVerdict(good,job).state,'verified');
assert.equal(kernelVerdict({...good,output:good.output.replace('propext, Quot.sound','propext,\n  Quot.sound')},job).state,'verified');
for(const output of [good.output.replace('11','1'),good.output.replace('X.','Other.'),good.output.replace('Quot.sound','sorryAx'),good.output.replace('11','10'),'']){
  assert.equal(kernelVerdict({...good,output},job).state,'unavailable');
}
assert.equal(kernelVerdict({...good,errors:['error: missing file']},job).state,'unavailable');
const wrong={exitCode:1,errors:['error: decide failed for complete = true'],output:'"ANALYTIC_ROWS 10"'};
assert.deepEqual(kernelVerdict(wrong,job),{state:'rejected',rows:[true,false]});
assert.equal(kernelVerdict({...wrong,errors:['timeout']},job).state,'unavailable');
console.log(exercises+' analytic Lean specifications, '+rows+' submitted rows, archive aliases, certificate identity and fail-closed controls passed.');
