import assert from 'node:assert/strict';
import {STAGES,PROBLEMS} from '../assets/js/data.js';
import {geometryStages,geometryQuestions,geometryHref} from '../assets/js/geometry-journey.js';
import {stageList} from '../assets/js/trig-practice-model.js';
const numbers = (stage,unit) => geometryQuestions(stage,unit).map(q=>q.n);
assert.deepEqual(geometryStages(null),STAGES);
assert.deepEqual(numbers('L09',3),[2,5,7,10]);
assert.deepEqual(numbers('L09',4),[2,4,5,7,8,10]);
assert(!numbers('L10',4).includes(6));
assert(numbers('L10',5).includes(6));
assert(!numbers('L11',4).includes(3));
assert(numbers('L11',5).includes(3));
for(const unit of [3,4,5]){
  const stages = geometryStages(unit);
  assert.equal(new Set(stages).size,stages.length);
  for(const stage of stages){
    const questions = geometryQuestions(stage.id,unit);
    assert(questions.length);
    assert.equal(new Set(questions).size,questions.length);
    for(const q of questions){
      assert(PROBLEMS[stage.id].includes(q));
      assert.equal(geometryHref(stage.id,q.n,unit),geometryHref(stage.id,q.n)+'/'+unit);
    }
  }
  const grades = stageList(unit).map(stage=>Math.min(...stage.sources.filter(s=>+s[0]===unit)
    .map(s=>s.split(':')[0].length)));
  assert.deepEqual(grades,grades.slice().sort());
}
console.log('Geometry selections and trigonometry grade order checked at 3, 4 and 5 units.');
