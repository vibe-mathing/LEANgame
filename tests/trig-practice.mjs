import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { topics } from '../assets/js/trig-catalog.js';
import { validExercise,exampleAnswer,correct,mixedPracticeCount,readValues,proofAnswers } from '../assets/js/trig-practice-model.js';
import temml from '../assets/vendor/temml/temml.mjs';

const data=JSON.parse(readFileSync(new URL('../trigonometry/practice.json',import.meta.url)));
assert.equal(topics.length,16);
assert.equal(mixedPracticeCount,Object.keys(data).length);
assert.deepEqual(topics.flatMap(t=>t.items.map(q=>q.id)).sort(),Object.keys(data).sort());
let parts=0;
for(const topic of topics) {
  assert(topic.items.length>=10,topic.id);
  assert.equal(new Set(topic.items.map(q=>data[q.id].prompt.he)).size,topic.items.length);
  for(const {id,title} of topic.items) {
    const q=data[id];
    assert.equal(q.topic,topic.id);
    assert.deepEqual(q.title,title);
    assert(validExercise(q),id);
    for(const s of q.steps) {
      parts++;
      const answer=exampleAnswer(s);
      assert(correct(s,answer),id);
      assert(!correct(s,[]),id);
      if(s.type==='choice') assert(!correct(s,String((s.correct+1)%s.options.length)),id);
      else {
        assert(!correct(s,answer.map((v,i)=>i===0?'('+v+')+1/13':v)),id);
        if(s.type==='set') assert(correct(s,[...answer].reverse()),id);
        if(s.type==='any') for(const value of readValues(s)) assert(correct(s,[value]),id);
      }
    }
    const strings=[q.prompt,q.worked,...q.steps.flatMap(s=>[s.ask,...(s.options||[])])];
    for(const field of strings) for(const text of Object.values(field)) {
      for(const [,math] of text.matchAll(/\$([^$\n]+)\$/g)) {
        try { temml.renderToString(math,{throwOnError:true,trust:false}); }
        catch(e) {throw new Error(id+' '+math,{cause:e});}
      }
    }
  }
}
const tower=data['surveying-1'], height=tower.steps[2];
assert(correct(height,['16.60']));
assert(!correct(height,['16.6']));
assert(!correct(height,['16.62']));
assert.deepEqual(proofAnswers(tower,{answers:['1',['16.60'],'1']}),['1','',['16.60'],'']);
assert.deepEqual(proofAnswers(tower,{answers:['1','2',['16.60'],'0'],rowDraftVersion:2}),['1','2',['16.60'],'0']);
assert(correct(data['right-triangles-1'].steps[0],['12/15']));
assert(!correct(data['equations-1'].steps[0],['pi/3','pi/3','4pi/3','5pi/3']));
console.log(Object.keys(data).length+' mixed trigonometry exercises, '+parts+' graded parts and both language versions passed.');
