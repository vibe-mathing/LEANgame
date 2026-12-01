import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {practiceTopics} from '../curriculum/catalog.js';
import {practiceReasons} from '../curriculum/reasons.js';
import {curriculumOf} from '../assets/js/curriculum.js';
import {blank,completed,jobFor,proofStamp,restored,symbolic} from '../assets/js/curriculum-lean.js';
import {numberValue} from '../assets/js/numeric-expression.js';

const bilingual=t=>typeof t==='string'?t.trim():t?.he.trim()&&t?.en.trim();
let count=0,rowCount=0;
for(const unit of [3,4,5]){
  const bank=JSON.parse(readFileSync(new URL('../curriculum/'+unit+'.json',import.meta.url),'utf8'));
  for(const meta of practiceTopics.filter(g=>g.unit===unit)){
    const group=bank[meta.id];
    assert.equal(group.questions.length,meta.count);
    for(const [i,q] of group.questions.entries()){
      const key=meta.id+'/'+(i+1),rows=q.proof;
      assert.ok(bilingual(q.prompt)&&bilingual(q.solution)&&rows.length,key);
      const entries=rows.map(row=>{
        rowCount++;
        assert.ok(bilingual(row.label),key);
        for(const id of [row.reason,...(row.also||[])]){
          assert.ok(practiceReasons[id] && curriculumOf(id).lv.includes(unit),id);
        }
        if(row.kind==='choice'){
          assert.ok(row.options.length>=2 && Number.isInteger(row.correct) && row.options[row.correct] && row.options.every(bilingual),key);
          for(const lang of ['he','en'])assert.equal(new Set(row.options.map(s=>s[lang]||s)).size,row.options.length);
        }
        if(row.targets)assert.ok(row.targets.length && row.targets.every(x=>Number.isFinite(numberValue(x))),key);
        const values=row.targets||[row.kind==='choice'?String(row.correct):row.target];
        assert.equal(blank(row).values.length,values.length);
        return {values,reason:row.reason};
      });
      const job=jobFor(rows,entries),marks=rows.map(()=>true);
      assert.equal(job.count,rows.length);
      assert.ok(!job.definition.includes('.bad')&&!job.definition.includes('&& (false)'),key);
      const state={entries,marks,solved:true,kernelProof:proofStamp(key,entries,marks)};
      assert.ok(completed(key,rows,state));
      assert.ok(!completed(key+'other',rows,state)&&!completed(key,rows,{solved:true}));
      assert.ok(!restored(key,rows,{...state,entries:entries.map(e=>({...e,reason:''}))}));
      count++;
    }
  }
}
assert.equal(count,408);
assert.throws(()=>symbolic('x + foo(x)',['x']));
assert.throws(()=>symbolic('x; #eval 0',['x']));
assert.throws(()=>symbolic('x^100',['x']));
assert.throws(()=>symbolic('x^2 trailing',['x']));
console.log(`${count} playable curriculum questions, ${rowCount} rows, bilingual prompts, reason scopes and progress identity passed.`);
