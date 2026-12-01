import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import * as geo from '../assets/js/geo.js';
import {citableGeometry} from '../assets/js/geometry-list.js';
import {listedReasonId} from '../assets/js/listed-checker.js';
import {curriculumPatterns} from '../assets/js/curriculum-patterns.js';
import {figure} from './geometry-figure.mjs';

const cases=[], failures=[];
function problem(id,rule) {
  const [points,config] = figure(rule);
  if(id==='adj_angles'||id==='vert_angles') config.push({type:'between',a:'A',o:'V',b:'B'});
  if(id==='vert_angles') config.push({type:'between',a:'C',o:'V',b:'D'});
  if(id==='para_diag') delete points.G;
  if(id==='vert_angles') Object.assign(points,{A:[-2,0],B:[2,0],V:[0,0],C:[0,-2],D:[0,2]});
  if(id==='alt_angles'||id==='alt_par') Object.assign(points,{A:[-2,0],B:[0,0],C:[0,2],D:[2,2]});
  if(id==='corr_angles'||id==='corr_par') Object.assign(points,{A:[2,0],B:[0,0],C:[0,2],D:[2,2],E:[0,4]});
  if(id==='ext_angle') Object.assign(points,{B:[-2,0],C:[0,0],D:[2,0],A:[0,3]});
  if(id==='inscribed_same') Object.assign(points,{A:[-5,0],B:[5,0],C:[0,5],D:[3,4],O:[0,0]});
  if(id==='inscribed_central') Object.assign(points,{A:[-3,-4],B:[3,-4],C:[0,5],O:[0,0]});
  if(id==='tangent_chord') Object.assign(points,{P:[5,5],T:[5,0],X:[0,5],Y:[-5,0],O:[0,0]});
  if(id==='tangent_radius') Object.assign(points,{P:[5,5],T:[5,0],O:[0,0]});
  if(id==='tri_30'||id==='pythagoras'||id==='pyth_conv'||id==='median_hyp') Object.assign(points,{A:[-2,0],B:[2,0],C:[0,2],H:[0,0]});
  if(id==='SSA') Object.assign(points,{A:[-5,0],B:[0,0],C:[0,2],D:[0,7],E:[5,7],F:[5,9]});
  if(id==='tangents_eq') {points.P=[3,-3];}
  return geo.prepareProblem({points,config,segments:[],givens:rule.refs.map(claim=>({claim})),goal:rule.goal},'L11');
}
for(const entry of citableGeometry) {
  const id=listedReasonId(entry.id), errors=[];
  assert(curriculumPatterns[id]?.length,id+' absent');
  for(const r of curriculumPatterns[id]) {
    if(r.position.some(s=>s.startsWith('polygon ') && s!=='polygon ABCD')) continue;
    try {
      const p=problem(id,r);
      const given=r.refs.map((text,i)=>({n:i+1,claim:geo.parseClaim(text,p).claim}));
      const row={reason:id,text:r.goal,refs:given.map(g=>g.n)};
      const rows=r.refs.map(text=>({text,reason:'given',refs:[]})).concat(row);
      const local=geo.checkProof(p,rows).results.at(-1);
      assert(local.ok,JSON.stringify(local.msg));
      const cert=geo.curriculumApplication(geo,p,row,given);
      assert(cert?.source,'no matching rule instance');
      if(given.length) {
        const wrong = {...given[0],claim:geo.parseClaim('AB=19',p).claim};
        assert(!geo.curriculumApplication(geo,p,row,[wrong,...given.slice(1)]),'wrong citation accepted');
      }
      cases.push({id,source:cert.source,example:{points:p.points,config:p.config,segments:[],
        givens:r.refs.map(claim=>({claim})),goal:r.goal}});
      break;
    } catch(e) {errors.push(String(e.message));}
  }
  if(cases.at(-1)?.id!==id) failures.push([id,errors.slice(0,2)]);
}
if(process.env.CITATION_CASES) writeFileSync(process.env.CITATION_CASES,JSON.stringify(cases));
console.log(cases.length+' of '+citableGeometry.length+' named rules',JSON.stringify(failures));
assert.deepEqual(failures,[]);
