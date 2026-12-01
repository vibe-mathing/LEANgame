import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import temml from '../assets/vendor/temml/temml.mjs';
import {stages} from '../assets/js/trig-stages.js';
import {correct, exampleAnswer, isCurriculum, mixedPracticeCount, practiceCount, stageList, validExercise} from '../assets/js/trig-practice-model.js';
import {trigRoute, viewTrig} from '../assets/js/trig-topic.js';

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
// Independent solutions for the final, applied problem in each stage.
const applied={
  ratios:[['5/12'],['9/15']], 'plane-measures':[['4*tand(35)'],['16*tand(35)']],
  sight:[['40'],['30']], slope:[['14'],['33.69']], area:[['sind(130)'],['0']],
  sines:[['1.25'],['0']], circumradius:[['12'],['sqrt(72)']], cosines:[['acosd(11/21)'],['12*sqrt(5)']],
  circle:[['330*pi/180'],['-0.5']], identities:[['1'],['0.75']], addition:[['-0.6'],['-0.96']],
  equations:[['0'],['60','0']], period:[['6'],['2*pi/6']], derivatives:[['6'],['-6']],
  integration:[['0'],['4']], space:[['5'],['13']], vectors:[['0'],['90']], polar:[['5'],['-4']]
};
const entries=stages.flatMap(s=>s.items);
const closingAnswers={
  ratios:'asind(3/5)-atand(5/12)', 'plane-measures':'100*16*tand(35)/(24+16*tand(35))',
  sight:'atand(3/2)', slope:'sqrt(12^2+8^2)', area:'30*(1-sind(130))', sines:'8',
  circumradius:'sqrt(18)', cosines:'3*sqrt(5)', circle:'pi/6', identities:'4/3', addition:'-7/25',
  equations:'120', period:'5', derivatives:'-6*pi', integration:'2/pi', space:'atand(5/12)', vectors:'13', polar:'12.5'
};
for(const [topic,value] of Object.entries(closingAnswers)) applied[topic].push([value]);
assert.deepEqual(entries.map(q=>q.id).sort(),Object.keys(bank).sort());
assert.deepEqual(Object.keys(expected).map(k=>'core-'+k),ids);
assert.equal(practiceCount,mixedPracticeCount+entries.length);
assert.deepEqual(stageList(3).map(s=>s.id),ids.slice(0,3));
assert.deepEqual(stageList(4).map(s=>s.id),['ratios','plane-measures','sight','slope','area','identities','sines','circumradius','vectors'].map(k=>'core-'+k));
assert.deepEqual(stageList(5).map(s=>s.id),['ratios','plane-measures','sight','slope','area','sines','circumradius','cosines','circle','identities','equations','period','addition','derivatives','integration','space','vectors','polar'].map(k=>'core-'+k));
assert(trigRoute(['hs','trigonometry','all','mixed']).mixed);
assert(trigRoute(['hs','trigonometry','4','topic','right-triangles']).mixed);
for(const {id:stageId,sources,items} of stages) {
  assert(items.length>=10,stageId);
  assert.equal(items[0].id,stageId,'Existing exercise keeps its progress key');
  assert.equal(new Set(items.map(q=>bank[q.id].prompt.he)).size,items.length);
  for(const src of sources) assert.match(src,/^(3xi|4x|4xi|4xii|5x|5xi|5xii):[1-9]\d*$/);
  for(const {id,title} of items) {
    const q=bank[id];
    assert(isCurriculum(id),id);
    assert.equal(q.layout,'claim-reason');
    assert.equal(q.topic,stageId);
    assert.deepEqual(q.title,title);
    assert(validExercise(q),id);
    const claims=q.steps.filter((_,i)=>i%2===0);
    if(id===stageId) assert.equal(claims.length,expected[id.slice(5)].length);
    for(const [row,step] of claims.entries()) {
      const independent=id===stageId ? expected[stageId.slice(5)] : id===stageId+'-10' ? applied[stageId.slice(5)] : undefined;
      const answer=independent ? independent[row] : exampleAnswer(step);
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
}
for(const level of [3,4,5]) {
  const html=viewTrig(level,()=>false);
  for(const stage of stages) for(const q of stage.items)
    assert.equal(html.includes('href="#/hs/trigonometry/'+level+'/practice/'+q.id+'"'),stageList(level).some(s=>s.id===stage.id),q.id);
}
assert(!validExercise({...bank['core-ratios'],steps:bank['core-ratios'].steps.slice(1)}));
console.log(entries.length+' curriculum exercises passed: claims, reason choices, both languages and study-level links.');
