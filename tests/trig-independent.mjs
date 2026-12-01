import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {exerciseSpec} from '../assets/js/trig-free-spec.js';
import {prepareSpec,factText,readClaim,proofJob} from '../assets/js/trig-free-model.js';
import {independentCertified,independentStamp} from '../assets/js/trig-credit.js';

export const bank=Object.assign({},...['practice','curriculum-practice'].map(f=>JSON.parse(readFileSync(new URL('../trigonometry/'+f+'.json',import.meta.url)))));
export function sampleProof(raw,q,lang='en',reverse=false){
  const spec=prepareSpec(raw,q),cost=new Map(spec.givens.map(n=>[n,1])),route=new Map();
  for(let pass=0;pass<spec.facts.length;pass++) {
    let changes=0;
    for(const rule of spec.rules) {
      const sum=1+rule.needs.reduce((a,n)=>a+(cost.get(n)??Infinity),0);
      if(sum<(cost.get(rule.to)??Infinity)){cost.set(rule.to,sum);route.set(rule.to,rule);changes++;}
    }
    if(!changes)break;
  }
  const rows=[],positions=new Map();
  function prove(id){
    if(positions.has(id))return positions.get(id);
    const f=spec.facts[id-1],rule=route.get(id);
    assert(cost.has(id),'Unreachable '+f.key);
    const refs=(rule?.needs||[]).map(prove);
    const reason=rule ? rule.reason===2 ? 'algebra' : [...spec.reasons.values()].find(r=>r.id===rule.reason).key : 'given';
    rows.push({text:factText(f,lang),reason,refs});positions.set(id,rows.length);return rows.length;
  }
  for(const goal of reverse ? [...spec.goals].reverse() : spec.goals)prove(goal);
  return {spec,rows};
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
     assert(!proofJob(spec,rows).definition.includes('.bad'),'Unsupported input in '+id);
     const marks=Array(rows.length+1).fill(true), rec={solved:true,independentRows:rows,independentProof:independentStamp(id,rows,marks)};
     assert(independentCertified(id,rec));assert(!independentCertified(id,{...rec,independentRows:rows.slice(1)}));
   }
 }
 console.log(Object.keys(bank).length+' independent notebooks, '+goals+' goals and '+utf+' bilingual fact entries passed.');
}
