import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import temml from '../assets/vendor/temml/temml.mjs';
import {stages} from '../assets/js/trig-stages.js';
import {correct, mixedPracticeCount, practiceCount, stageList, validExercise} from '../assets/js/trig-practice-model.js';
import {trigList, trigRoute} from '../assets/js/trig-topic.js';

const bank=JSON.parse(readFileSync(new URL('../trigonometry/curriculum-practice.json',import.meta.url)));
const expected={
  ratios:[['7/25'],['7/24']], 'plane-measures':[['9/(3/5)'],['18+2*15']],
  sight:[['35'],['19.99']], slope:[['(8-3)/(13-1)'],['22.62']], area:[['sind(30)'],['11*16/4']],
  sines:[['180-105-30'],['10*sind(45)/sind(30)']], circumradius:[['12/sind(60)'],['6/sind(60)']],
  cosines:[['(7^2+8^2-13^2)/(2*7*8)'],['acosd(-1/2)']], circle:[['2*pi/3'],['cos(2*pi/3)','sin(2*pi/3)']],
  identities:[['sqrt(1-(12/13)^2)'],['5/12']], addition:[['sind(15)'],['sind(30)']],
  equations:[['-sqrt(3)/2'],['5*pi/3','4*pi/3']], period:[['2*pi/3'],['4-2','4+2']],
  derivatives:[['3*2'],['pi/4']], integration:[['4/(-2)'],['-2*cos(pi)+2*cos(0)']],
  space:[['sqrt(9^2+12^2)'],['atand(15/15)']], vectors:[['1'],['acosd(1/2)']], polar:[['sqrt(4+4)'],['pi+pi/4']]
};
const ids=stages.map(stage=>stage.id);
assert.deepEqual(Object.keys(bank),ids);
assert.deepEqual(Object.keys(expected).map(k=>'core-'+k),ids);
assert.equal(practiceCount,98);
assert.equal(mixedPracticeCount+trigList().length,92);
assert.deepEqual(stageList(3).map(s=>s.id),ids.slice(0,3));
assert.deepEqual(stageList(4).map(s=>s.id),['ratios','plane-measures','sight','slope','area','sines','circumradius','identities','vectors'].map(k=>'core-'+k));
assert.deepEqual(stageList(5).map(s=>s.id),ids);
assert(trigRoute(['hs','trigonometry','all','mixed']).mixed);
assert(trigRoute(['hs','trigonometry','4','topic','right-triangles']).mixed);
for(const {id,sources,question} of stages) {
  const q=bank[id];
  assert.equal(q.layout,'claim-reason');
  assert.equal(q.topic,id);
  assert.deepEqual(q.title,question);
  assert(validExercise(q),id);
  for(const src of sources) assert.match(src,/^(3xi|4x|4xi|4xii|5x|5xi|5xii):[1-9]\d*$/);
  assert.equal(q.steps.length,4);
  for(const [row,answer] of expected[id.slice(5)].entries()) {
    const [claim,reason]=q.steps.slice(2*row,2*row+2);
    assert(correct(claim,answer),id+' row '+row);
    assert(!correct(claim,answer.map(()=>'-98765')));
    assert.equal(reason.type,'choice');
    reason.options.forEach((_,i)=>assert.equal(correct(reason,String(i)),i===reason.correct));
  }
  for(const field of [q.title,q.prompt,q.worked,...q.steps.flatMap(s=>[s.ask,...(s.options||[])])]) {
    for(const lang of ['he','en']) {
      const text=field[lang];
      assert(text.trim());
      assert(!/[\u0000-\u001f]/.test(text),id);
      assert.equal(text.split('$').length%2,1,id);
      for(const [,math] of text.matchAll(/\$([^$\n]+)\$/g)) temml.renderToString(math,{throwOnError:true,trust:false});
    }
  }
}
assert(!validExercise({...bank['core-ratios'],steps:bank['core-ratios'].steps.slice(1)}));
console.log('18 curriculum stages, 36 independently checked claims, all reason choices, both languages and study-level filters passed.');
