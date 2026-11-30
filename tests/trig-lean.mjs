import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {exampleAnswer} from '../assets/js/trig-practice-model.js';
import {certified,expr,guidedJob,readCertificate,stamp} from '../assets/js/trig-lean.js';
import {freeCertified,freeStamp,tableJob} from '../assets/js/trig-table-lean.js';
import {prepareProblem} from '../assets/js/geo.js';
import {TRIG_QUESTIONS} from '../assets/js/trig-questions.js';
import {PROBLEMS,progressKey} from '../assets/js/data.js';
import {earned} from '../assets/js/trig-credit.js';

const read=f=>JSON.parse(readFileSync(new URL('../trigonometry/'+f+'.json',import.meta.url)));
const banks={...read('practice'),...read('curriculum-practice')};
for(const [key,q] of Object.entries(banks)){
  const answers=q.steps.map(exampleAnswer),job=guidedJob(q,answers);
  assert.equal(job.count,q.steps.length,key);
  assert(!job.definition.includes('.bad'),key);
  if(q.layout!=='claim-reason') {
    assert.equal(q.methodStep,q.steps.length-1,key);
    assert.equal(q.steps[q.methodStep].type,'choice',key);
  }
  assert(!certified(key,{answers,solved:true}));
  const record={answers,solved:true,kernelProof:stamp(key,answers)};
  assert(certified(key,record));
  assert(!certified(key,{...record,answers:answers.slice(1)}));
}
const fake={count:2};
const raw={exitCode:0,errors:[],output:`"TRIG_MASK 3"\n'_private.0.StudentTrig.checked' depends on axioms: [propext]`};
assert(readCertificate(raw,fake).clean);
for(const broken of [{...raw,exitCode:1},{...raw,errors:['error']},{...raw,output:raw.output.replace('propext','sorryAx')},{...raw,output:raw.output.replace('StudentTrig','Other')},{...raw,output:'"TRIG_MASK 3"'}])assert(!readCertificate(broken,fake).clean);
assert.equal(expr('1); #eval true'),'.bad');
assert.equal(expr('1e-2'),'(.num 1 100)');
for(const q of TRIG_QUESTIONS){
  prepareProblem(q,'L11');
  const job=tableJob(q,q.solution);
  assert(!job.definition.includes('.invalid'),q.key);
  assert.equal(job.count,q.solution.length+1);
  const record={rows:q.solution,solved:true,kernelProof:freeStamp(q.key,q.solution)};
  assert(freeCertified(q.key,record));
  assert(!freeCertified(q.key,{...record,rows:q.solution.slice(1)}));
}
for(const q of PROBLEMS.L11.slice(0,10)){
  prepareProblem(q,'L11');
  const rows=q.givens.map(g=>({text:g.claim,reason:'given',refs:[]}));
  const key=progressKey('L11',q.n);
  assert(!tableJob(q,rows).definition.includes('.invalid'),key);
  assert(!earned(key,{rows,solved:true}),key);
}
console.log(Object.keys(banks).length+' guided rubrics and '+PROBLEMS.L11.length+' free proof tables checked; stale or incomplete certificates refused.');
