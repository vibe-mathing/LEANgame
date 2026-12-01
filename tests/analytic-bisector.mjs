import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkRow,givenRows,modelRows,problemError,replay,solved} from '../assets/js/analytic-model.js';
import {sameLine} from '../assets/js/analytic-math.js';
import {bisectorJob,bisectorStamp,bisectorCertified} from '../assets/js/analytic-bisector-lean.js';

const q=JSON.parse(readFileSync(new URL('../analytic/bisector.json',import.meta.url)));
assert.equal(problemError(q),'');
assert.ok(solved(replay(q,q.solution)));
const row=(claim,reason,refs)=>({claim,reason,refs});
for(const claim of ['x+2y=14','y-5=-(x-4)/2','14=2y+x','y=−½x+7','4-y=(x-6)/2']) {
  assert.ok(sameLine(claim,[1,2,-14]),claim);
}
for(const claim of ['x+2y=14.00000000001','x+2y=13','0=0','y=7-x/0','x*x=4','x/y=1']) {
  assert.equal(sameLine(claim,[1,2,-14]),false,claim);
}
const beforeLine=replay(q,modelRows(q).slice(0,3));
assert.equal(checkRow(q,row('x+2y=14','pointSlope',[4,5]),beforeLine).error,'refs');
assert.equal(checkRow(q,row('x+2y=14','slope',[4,6]),beforeLine).error,'reason');
const alternate=[row('AP^2=65','distance',[1,3]),row('PB²=65','distance',[2,3]),row('BP=PA','compare',[4,5])];
assert.equal(replay(q,alternate).at(-1).fact,'equal');
assert.equal(solved(replay(q,alternate)),false);
assert.equal(checkRow(q,row('PA=PB','bisector',[1]),givenRows(q)).error,'refs');
const direct=row('AP=BP','distance',[1,2,3]);
assert.equal(replay(q,[direct]).at(-1).fact,'equal');
for(const points of [
  {A:[0,0],B:[4,0],P:[2,1]}, {A:[0,0],B:[0,3],P:[1,1.5]},
  {A:[0,0],B:[0,4],P:[3,2]}, {A:[-3,-2],B:[1,2],P:[1,-2]},
  {A:[0,0],B:[4,2],P:[1,3]},
]) {
  const v={...q,points};
  if(!Number.isInteger(points.P[1])){assert.equal(problemError(v,false),'points');continue;}
  v.solution=modelRows(v);assert.equal(problemError(v),'');
}
assert.equal(problemError({...q,points:{...q.points,P:[0,0]}},false),'equidistant');
const scope='analytic-bisector-1', points=JSON.stringify(q.points);
const kernelProof=bisectorStamp(scope,points,q.solution);
const saved={solved:true,points,rows:q.solution,kernelProof};
assert.ok(bisectorCertified(scope,saved));
assert.equal(bisectorCertified(scope,{...saved,kernelProof:null}),false);
for(const delta of [{claim:'M(4,6)'},{reason:'slope'},{refs:[1]}]){
  const rows=q.solution.map((r,i)=>i===0?{...r,...delta}:r);
  assert.equal(bisectorCertified(scope,{...saved,rows}),false);
  assert.notEqual(bisectorJob(q,rows,true).body,bisectorJob(q,q.solution,true).body);
}
assert.equal(bisectorCertified(scope,{...saved,points:'{}'}),false);
assert.equal(bisectorCertified('other',saved),false);
console.log('Bisector: editor export, equivalent equations, citations, alternate proofs and horizontal/vertical cases passed.');
