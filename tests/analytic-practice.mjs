import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analyticStages, analyticCount } from '../analytic/topics.js';
import { topicReference } from '../analytic/reference.js';
import { matchesAnswer, graphCoefficients } from '../assets/js/analytic-answer.js';
import { checkedStep, practiceKey } from '../assets/js/analytic-practice.js';
import { coordinatePlot } from '../assets/js/analytic-practice-graph.js';

const read = p => JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const same = (answer,value,label='') => matchesAnswer({answer,label},value);
const mixed=read('../analytic/topics/mixed.json');
assert.equal(analyticStages.at(-1).id,'mixed');
assert.deepEqual(mixed.map(q=>q.id),Array.from({length:50},(_,i)=>'mix-'+(i+1)));
for(const lang of ['he','en'])assert.equal(new Set(mixed.map(q=>q.title[lang])).size,50);
for(const q of mixed){
  assert.ok(q.steps.length>=2 && new Set(q.steps.map(s=>s.reason)).size>=2,q.id);
  assert.ok(q.calculation?.length,q.id);
}
const keys = new Set(), sources = new Set();
let rows=0, measurements=0;
for (const t of analyticStages) {
  for(const key of ['he','en','formula'])assert.ok(topicReference[t.id]?.[key],t.id+' '+key);
  const list=read('../analytic/topics/'+t.id+'.json');
  assert.equal(list.length+Number(t.id==='relations'),t.count);
  assert.ok(t.count>=10,t.id);
  for (const q of list) {
    const key=practiceKey(t.id,q.id);
    assert.ok(!keys.has(key),key); keys.add(key);
    if(q.source){assert.ok(!sources.has(q.source));sources.add(q.source);}
    assert.ok(q.given.he && q.given.en && q.title.en && q.title.he && q.steps.length);
    const points={...q.figure?.points};
    for(const step of q.steps){
      rows++;
      assert.ok(checkedStep(step,{value:step.answer.replaceAll('&',';'),reason:step.reason}),key+' '+step.answer);
      assert.equal(checkedStep(step,{value:'0=0',reason:step.reason}),false);
      assert.equal(checkedStep(step,{value:step.answer,reason:''}),false);
      for(const reason of step.also||[])assert.ok(checkedStep(step,{value:step.answer,reason}));
      const text=typeof step.label==='string'?step.label:step.label.en;
      const side=text.match(/^(m_)?([A-Z])([A-Z])(²)?$/);
      if(side && points[side[2]] && points[side[3]]) {
        const [ax,ay]=points[side[2]], [bx,by]=points[side[3]];
        const squared=(bx-ax)**2+(by-ay)**2;
        const n=side[1]?(by-ay)/(bx-ax):side[4]?squared:Math.sqrt(squared);
        const [num,den='1']=step.answer.split('/');
        assert.ok(Math.abs(n-Number(num)/Number(den))<1e-8,key+' '+text); measurements++;
      }
      if(/^[A-Z]$/.test(text) && /^\([-\d/]+,[-\d/]+\)$/.test(step.answer)){
        points[text]=step.answer.slice(1,-1).split(',').map(v=>{const [a,b=1]=v.split('/');return a/b;});
      }
      const polygon=text.match(/^Area of ([A-Z]{3})$/);
      if(polygon && [...polygon[1]].every(p=>points[p])){
        const [[a,b],[c,d],[e,f]]=[...polygon[1]].map(k=>points[k]);
        assert.ok(same(step.answer,String(Math.abs((c-a)*(f-b)-(e-a)*(d-b))/2)),key+' area');measurements++;
      }
    }
    if(q.figure){
      const svg=coordinatePlot(q.figure,'coordinate plot');
      assert.ok(!/NaN|Infinity/.test(svg),key);
      for (const curve of q.figure.curves)assert.ok(graphCoefficients(curve).every(Number.isFinite));
      assert.equal((svg.match(/class="ag-trace /g)||[]).length,q.figure.curves.length);
      assert.ok(!svg.includes(' d=""'),key+' empty curve');
    }
  }
}
assert.ok(analyticStages.length>=12 && sources.size>=88 && measurements>0);
assert.equal(analyticCount,keys.size+1);
for(const [expected, equivalent] of [
 ['(x-2)^2+(y+3)^2=25','2x²+2y²-8x+12y-24=0'],
 ['(x-1)^2=12(y+2)','12y=x²−2x−23'],
 ['x^2/25+y^2/9=1','9x²+25y²=225'],['y+1=-4(x-2)/3','4x+3y=5'],
 ['(-4,9/5)&(4,-9/5)','(4,-1.8);(-4,1.8)'],['3/2','√9/2'],
 ['x=0&y=1','2y=2;3x=0']
]) assert.ok(same(expected,equivalent),equivalent);
for(const [expected, wrong] of [
 ['x²+y²=25','x²-y²=25'],['x=2','0=0'],['x=1','x/y=1/y'],['(3,4)&(4,3)','(3,4);(3,4)'],
 ['(3,4)&(4,3)','(3,4)'],['1/3','0.3'],['0','0/0'],['0.36','1.2.3'],['0','()'],['2','x']
]) assert.equal(same(expected,wrong),false,wrong);
assert.ok(same('20','AB^2=20','AB²'));
assert.ok(same('(1,2)','M(1,2)','M'));
console.log(`${analyticCount} exercises, ${rows} guided rows and ${measurements} independently calculated measurements passed.`);
