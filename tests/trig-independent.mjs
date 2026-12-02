import {workedProof} from '../assets/js/trig-worked.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {exerciseSpec} from '../assets/js/trig-free-spec.js';
import {prepareSpec,factText,readClaim,proofJob} from '../assets/js/trig-free-model.js';
import {independentCertified,independentStamp} from '../assets/js/trig-credit.js';

export const bank=Object.assign({},...['practice','curriculum-practice'].map(f=>JSON.parse(readFileSync(new URL('../trigonometry/'+f+'.json',import.meta.url)))));
export function sampleProof(raw,q,lang='en',reverse=false){
  const spec=prepareSpec(raw,q);
  const goals=reverse ? [...spec.goals].reverse() : spec.goals;
  return {spec,rows:workedProof(spec,lang,goals)};
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 let goals=0,utf=0;
 for(const [id,q] of Object.entries(bank)){
   const raw=exerciseSpec(id,q),spec=prepareSpec(raw,q); goals+=spec.goals.length;
   for(const lang of ['he','en']){
     for(const f of spec.facts){
       const text=factText(f,lang),reading=readClaim(spec,text);
       assert(reading.readings.some(r=>r.startsWith('⟨'+f.id+',')),id+' '+text+' '+f.key);utf++;
     }
     const {rows}=sampleProof(raw,q,lang,lang==='he');
     const model=proofJob(spec,rows);
     assert(model.mayFinish && !model.definition.includes('.bad'),'Incomplete worked proof in '+id);
     for(const [i,row] of rows.entries())assert(row.refs.every(n=>Number.isInteger(n)&&n>0&&n<=i),id+' citation');
     const marks=Array(rows.length+1).fill(true), rec={solved:true,independentRows:rows,independentProof:independentStamp(id,rows,marks)};
     assert(independentCertified(id,rec));assert(!independentCertified(id,{...rec,independentRows:rows.slice(1)}));
   }
 }
 const example=bank['core-ratios'];
 const model=sampleProof(exerciseSpec('core-ratios',example),example,'he').rows;
 for(const [fn,ratio,value] of [['sin','BC/AB','7/25'],['tan','BC/AC','7/24']]){
   const formula=model.findIndex(r=>r.text===fn+'(A)='+ratio);
   const result=model.find(r=>r.text===fn+'(A) = '+value);
   assert(formula>=0 && model[model[formula].refs[0]-1].text==='∠ACB = 90°');
   assert.equal(result.reason,'algebra');assert(result.refs.includes(formula+1));
 }
 console.log(Object.keys(bank).length+' independent notebooks, '+goals+' goals and '+utf+' bilingual fact entries passed.');
}
