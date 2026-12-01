import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unitJourney,stageUnits} from '../analytic/journeys.js';
import {analyticStages} from '../analytic/topics.js';
import {stageList,journeyItems,practiceHref} from '../assets/js/trig-practice-model.js';
import {trigRoute,viewTrig} from '../assets/js/trig-topic.js';
import {topics} from '../assets/js/trig-catalog.js';

const json=file=>JSON.parse(readFileSync(new URL('../'+file,import.meta.url),'utf8'));
const workbook=json('analytic/workbook.json'),mixed=json('trigonometry/practice.json');
for(const t of analyticStages){
  const questions=json('analytic/topics/'+t.id+'.json');
  if(t.id==='relations')questions.push({id:'bisector',units:4});
  for(const q of questions)assert(unitJourney(t.id,q.units)?.ids.includes(q.id),t.id+'/'+q.id);
  for(const u of stageUnits(t.id)){
    const {ids,final}=unitJourney(t.id,u),q=workbook[final-1];
    assert.equal(new Set(ids).size,ids.length);
    assert(ids.every(id=>questions.some(q=>q.id===id)));
    assert.equal(q.units,Number(u));
    assert(q.parts.length>=2 && (t.id==='mixed'||q.topics.includes(t.id)),t.id+'/'+final);
  }
}
for(const u of [3,4,5]){
  const analytic=analyticStages.map(t=>unitJourney(t.id,u)).filter(Boolean);
  assert.equal(new Set(analytic.map(s=>s.final)).size,analytic.length,'Each stage has its own final at '+u+' units');
  const map=viewTrig(u,()=>false);
  for(const stage of stageList(u)){
    const items=journeyItems(stage,u),last=items.at(-1);
    assert.deepEqual(items.slice(0,stage.items.length),stage.items);
    const url=practiceHref(last.id,u,last.via);
    assert(map.includes('href="'+url+'"'));
    assert.equal(trigRoute(url.slice(2).split('/')).via,last.via);
    if(last.via){
      assert.equal(last.via,stage.id);
      assert(topics.find(t=>t.id===mixed[last.id].topic).units.includes(u));
    }
  }
}
console.log('Stage coverage, shared-exercise routes and distinct analytic finals verified for all three levels.');
