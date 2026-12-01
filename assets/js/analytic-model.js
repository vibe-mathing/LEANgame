import { fraction, normalize, sameLine, scalarEquals } from './analytic-math.js';

export const reasons = {
  midpoint: ['נוסחת אמצע קטע','Midpoint formula'],
  slope: ['שיפוע לפי שתי נקודות','Slope through two points'],
  perpendicular: ['שיפועים של ישרים מאונכים','Slopes of perpendicular lines'],
  pointSlope: ['ישר לפי נקודה וכיוון','Line from a point and direction'],
  substitute: ['הצבת נקודה במשוואת ישר','Substitution in the line equation'],
  bisector: ['נקודה על האנך האמצעי שווה במרחקיה מקצות הקטע','Perpendicular bisector theorem'],
  distance: ['נוסחת המרחק','Distance formula'],
  compare: ['השוואת אורכים לפי ריבועיהם','Equal squared distances'],
};
export const goals = ['line','on','equal'];
export const goalLabels = [
  ['מצאו את משוואת האנך האמצעי ℓ לקטע AB.','Find the equation of the perpendicular bisector ℓ of AB.'],
  ['הוכיחו שהנקודה P נמצאת על ℓ.','Show that P lies on ℓ.'],
  ['הוכיחו שמתקיים PA = PB.','Prove that PA = PB.'],
];
export const pointNames=['A','B','P'];
export function givenRows(q) {
  return pointNames.map(k=>({claim:k+'('+q.points[k].join(', ')+')',reason:'given',refs:[],fact:k}));
}
export function geometry({points:{A,B,P}}) {
  const dx=B[0]-A[0], dy=B[1]-A[1], sx=A[0]+B[0], sy=A[1]+B[1];
  const distance2=Q=>(P[0]-Q[0])**2+(P[1]-Q[1])**2;
  return {dx,dy,sx,sy,line:[2*dx,2*dy,-dx*sx-dy*sy], da:distance2(A),db:distance2(B)};
}
export function parseBisectorClaim(input) {
  const s=normalize(input);
  let m=s.match(/^m=?\(([^,;]+)[,;]([^,;]+)\)$/);
  if(m)return {fact:'mid',coords:m.slice(1)};
  m=s.match(/^m_?(ab|ba|l)=(.+)$/);
  if(m)return {fact:m[1]==='l'?'perpSlope':'slope',value:['undefined','לאמוגדר','בלתימוגדר','אינומוגדר'].includes(m[2])?null:m[2]};
  if (['p∈l','ponl','pעלl','pנמצאתעלl'].includes(s)) return {fact:'on'};
  m=s.match(/^(pa|ap|pb|bp)=(pa|ap|pb|bp)$/);
  if (m && m[1].includes('a')!==m[2].includes('a')) return {fact:'equal'};
  m=s.match(/^(pa|ap|pb|bp)(?:²|\^2)=(.+)$/);
  if(m)return {fact:m[1].includes('a')?'pa2':'pb2',value:m[2]};
  return s.includes('=')?{fact:'line',value:s.replace(/^l:/,'')}:null;
}
function claimFact(q,input) {
  const claim=parseBisectorClaim(input);
  if(!claim)return null;
  const {fact,value,coords}=claim,g=geometry(q);
  switch(fact) {
    case 'mid': return scalarEquals(coords[0],g.sx,2) && scalarEquals(coords[1],g.sy,2) && fact;
    case 'slope': return (g.dx?scalarEquals(value,g.dy,g.dx):value===null) && fact;
    case 'perpSlope': return (g.dy?scalarEquals(value,-g.dx,g.dy):value===null) && fact;
    case 'pa2': case 'pb2': return scalarEquals(value,fact==='pa2'?g.da:g.db) && fact;
    case 'line': return sameLine(value,g.line) && fact;
    default: return fact;
  }
}
const rules = {
  mid:{midpoint:['A','B']}, slope:{slope:['A','B']}, perpSlope:{perpendicular:['slope']},
  line:{pointSlope:['mid','perpSlope']}, on:{substitute:['P','line']},
  equal:{bisector:['on'],compare:['pa2','pb2'],distance:['A','B','P']},
  pa2:{distance:['P','A']}, pb2:{distance:['P','B']},
};
export function checkRow(q,row,previous) {
  const fact=claimFact(q,row.claim);
  if (!fact) return {error:'claim'};
  const needs=rules[fact]?.[row.reason];
  if (!Array.isArray(needs)) return {error:'reason'};
  const refs=row.refs;
  if (!Array.isArray(refs) || refs.some(n=>!Number.isInteger(n)||n<1||n>previous.length)) return {error:'refs'};
  const sources=refs.map(n=>previous[n-1].fact);
  if (!needs.every(k=>sources.includes(k))) return {error:'refs'};
  return {fact};
}
export function replay(q,rows) {
  const proof=givenRows(q);
  for (const row of rows) {
    if(!row || typeof row.claim!=='string' || row.claim.length>120) break;
    const result=checkRow(q,row,proof);
    if (result.error) break;
    proof.push({claim:row.claim,reason:row.reason,refs:row.refs,fact:result.fact});
  }
  return proof;
}
export const solved = proof => goals.every(g=>proof.some(r=>r.fact===g));
export function modelRows(q) {
  const {dx,dy,sx,sy,line}=geometry(q);
  const slope=(n,d)=>d ? fraction(n,d) : 'undefined';
  const b=line[1], c=-line[2];
  const equation = dy ? 'y = '+(dx ? fraction(-dx,dy)+'x' : '0')+
    (c ? (c/b<0?' - ':' + ')+fraction(Math.abs(c),Math.abs(b)) : '') : 'x = '+fraction(sx,2);
  return [
    ['M('+fraction(sx,2)+', '+fraction(sy,2)+')','midpoint',[1,2]],
    ['m_AB = '+slope(dy,dx),'slope',[1,2]],
    ['m_ℓ = '+slope(-dx,dy),'perpendicular',[5]],
    [equation,'pointSlope',[4,6]],
    ['P ∈ ℓ','substitute',[3,7]],
    ['PA = PB','bisector',[8]],
  ].map(([claim,reason,refs])=>({claim,reason,refs}));
}
export function problemError(q,withProof=true) {
  if (!q || q.type!=='bisector' || q.version!==1 ||
    !['he','en'].every(l=>typeof q.title?.[l]==='string' && q.title[l].trim().length>0 && q.title[l].length<=120)) return 'title';
  if (!pointNames.every(k=>Array.isArray(q.points?.[k]) && q.points[k].length===2 &&
    q.points[k].every(n=>Number.isSafeInteger(n)&&Math.abs(n)<=100))) return 'points';
  const g=geometry(q);
  if (!g.dx && !g.dy) return 'segment';
  if (g.da!==g.db) return 'equidistant';
  if (withProof && (!Array.isArray(q.solution) || q.solution.length>50 ||
    !q.solution.every(r=>r && typeof r.claim==='string' && r.claim.length<=120) )) return 'proof';
  if (withProof) {
    const proof=replay(q,q.solution);
    if (proof.length!==3+q.solution.length || !solved(proof)) return 'proof';
  }
  return '';
}
