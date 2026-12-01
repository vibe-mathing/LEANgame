import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {collectionBook,questionContent,submission} from '../assets/js/collection-lean.js';
import {mixedCertified,mixedStamp} from '../assets/js/collection-credit.js';
import {assistedCollectionRows,modelRows,readCollection} from '../assets/js/collection-proof.js';
import {publishedMixed} from '../assets/js/collection-versions.js';
import {earned} from '../assets/js/trig-credit.js';

const data=readCollection(JSON.parse(await readFile(new URL('../mixed/questions.json',import.meta.url),'utf8')));
let automatic=0,skips=0;
for(const q of data.questions){
  assert.equal(createHash('sha256').update(questionContent(q)).digest('hex'),publishedMixed[q.n]);
  const model=modelRows(q),rows=[];
  for(const row of model){
    const added=assistedCollectionRows(q,rows,{text:row.text,reason:'',refs:[]});
    assert(added && added.at(-1).auto,'automatic row in '+q.n);
    rows.push(...added);automatic++;
  }
  const book=collectionBook(q),trace=submission(q,rows);
  assert(trace.entries.every((r,i)=>r.readings.includes(i+1) && r.reasons.includes(book.rules[i].reason)));
  assert.deepEqual(trace.school,[]);
  for(const [i,r] of model.entries()){
    if(!r.refs.includes(i))continue;
    const proposal=assistedCollectionRows(q,model.slice(0,i-1),{text:r.text,reason:'',refs:[]},{skip:true});
    if(proposal?.length>1){assert(proposal.every(r=>r.skip));skips++;}
  }
  const record={rows,solved:true,kernelProof:mixedStamp(q.n,rows)};
  assert(earned('mixed-'+q.n,record));
  assert(!earned('mixed-'+q.n,{solved:true,rows}));
  for(const patch of [{text:'1=2'},{reason:'?'},{refs:[0]}]){
    assert(!mixedCertified(q.n,{...record,rows:[{...rows[0],...patch},...rows.slice(1)]}));
  }
}
const first=data.questions[0],book=collectionBook(first);
assert.notEqual(book.comp.key('∢ACB=68°'),book.comp.key('∢ACB=68.000000001°'));
assert.equal(book.comp.key('∢ACB=68°'),book.comp.key('68° = ∢BCA'));
assert.equal(submission(first,[modelRows(first)[0],{text:'∢ABC = ∢BCA',reason:'זוויות הבסיס',refs:[1]}]).school.length,1);
const firstRows=modelRows(first);
const student=[firstRows[0],{text:'∢ABC = ∢BCA',reason:'זוויות הבסיס',refs:[1]},firstRows[1],
  {...firstRows[3],refs:[3]},{text:firstRows[4].text,reason:'חשבון',refs:[2,4]}];
const alternative=submission(first,student);
assert.deepEqual(alternative.school.map(r=>r.i),[1,4]);
assert.deepEqual(alternative.school[1].rules[0].premises,[first.steps.length+1,4]);
assert.equal(automatic,410);
assert(skips>50);
console.log('Mixed geometry exercises:',data.questions.length,'automatic rows:',automatic,'skips with visible dependencies:',skips);
