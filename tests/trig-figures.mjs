import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveFigure } from '../assets/js/trig-drawing.js';
import { validFigure } from '../assets/js/trig-practice-model.js';
import { certified, stamp } from '../assets/js/trig-credit.js';

const primitiveTypes = new Set(['line','dash','dot','circle','path','fillpath','polyline','text']);
let figures=0, rows=0;
for (const file of ['curriculum-practice','practice']) {
  const bank=JSON.parse(readFileSync(new URL('../trigonometry/'+file+'.json',import.meta.url)));
  for (const [id,q] of Object.entries(bank)) {
    assert.equal(q.layout,'claim-reason',id);
    assert.equal(q.figure.illustration,id);
    for(let i=1;i<q.steps.length;i+=2) assert.equal(q.steps[i].type,'choice',id);
    const f=resolveFigure(q.figure);
    assert(f,id);
    if(f.items) {
      assert(f.items.some(([tag])=>tag!=='text'),id);
      for (const [type,...args] of f.items) {
        assert(primitiveTypes.has(type),id+' '+type);
        if(type==='text') {
          const label=args[2];
          assert(typeof label==='string' ? label.trim() : label.he && label.en,id);
        }
        for(const value of args.flat(3)) if(typeof value==='number') assert(Number.isFinite(value),id);
        assert(!/NaN|Infinity/.test(JSON.stringify(args)),id);
      }
    } else assert(validFigure(f),id);
    const old={answers:[],solved:true,kernelProof:JSON.stringify(['trig-kernel-1',id,[]])};
    assert.equal(certified(id,old),!q.legacyParts && !q.followUp,id);
    assert(certified(id,{...old,kernelProof:stamp(id,[])}));
    figures++;rows+=q.steps.length/2;
  }
}
assert.equal(figures,340);
console.log(figures+' guided trigonometry drawings and '+rows+' claim/reason pairs checked.');
