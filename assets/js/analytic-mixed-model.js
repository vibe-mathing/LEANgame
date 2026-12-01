import { analyticTopics } from '../../analytic/topics.js?v=subject-exams-1';
import { practiceReasons } from './analytic-practice.js?v=subject-exams-1';
import { graphCoefficients, leanInputs } from './analytic-answer.js?v=analytic-workbook-1';
import { kernelVerdict, loadAnalyticFile, loadEngine } from './analytic-lean.js?v=subject-exams-1';
import { esc, L, mathSpan } from './i18n.js';

export const reasons = {...practiceReasons,
  diagonals:['תכונות האלכסונים במרובע','Diagonal properties of a quadrilateral'],
  equidistant:['תכונת האנך האמצעי','Perpendicular bisector theorem'],
  pythagoras:['משפט פיתגורס','Pythagorean theorem'],
  symmetry:['סימטריה','Symmetry'],
  quadrilateral:['הגדרת המרובע ותכונות צלעותיו','Quadrilateral definition and side properties'],
  nonnegative:['מרחקים הם אי־שליליים','Distances are nonnegative'],
  discriminant:['שורש כפול במשוואת החיתוך','Repeated root of the intersection equation'],
  restriction:['תחום ההגדרה ותנאי השאלה','Domain and problem restrictions'],
  algebra:['חישוב אלגברי','Algebraic calculation']
};
export const word=(he,en)=>L({he,en});
export const showText=text=>L(text).split('$').map((s,i)=>i%2?mathSpan(s):esc(s)).join('');
export const mixedTitle=()=>word('שאלות משולבות','Mixed questions');
const release='analytic-workbook-1';
export const root='#/hs/analytic';
export const author='#/author/analytic/mixed';
export const href=(unit,n)=>root+(unit?'/'+unit:'')+'/workbook'+(n?'/'+n:'');
export const progressKey=n=>'analytic-workbook-'+n;
export const blankText=()=>({he:'',en:''});
export const blankRow=()=>({label:blankText(),answer:'',reason:'',also:[],mode:'math'});
export const blankPart=()=>({prompt:blankText(),worked:blankText(),rows:[blankRow()]});
export const blankQuestion=()=>({version:1,type:'analytic-mixed',units:3,topics:[],title:blankText(),given:blankText(),
  diagram:{points:'',curves:'',segments:''},parts:[blankPart(),blankPart()]});
const lines=s=>s.trim()?s.trim().split(/\r?\n/).map(v=>v.trim()).filter(Boolean):[];
export function figure(q){
  const pts=lines(q.diagram.points),curves=lines(q.diagram.curves),segments=q.diagram.segments.trim().split(/[\s,]+/).filter(Boolean);
  if(!pts.length && !curves.length && !segments.length)return null;
  if(pts.length>24 || curves.length>8 || segments.length>48)throw Error('diagram');
  const points={};
  for(const line of pts){
    const match=/^([A-Z][₁₂′']?)\s*\(\s*([-−]?\d+(?:\.\d+)?)\s*,\s*([-−]?\d+(?:\.\d+)?)\s*\)$/.exec(line);
    if(!match || Object.hasOwn(points,match[1]))throw Error('points');
    const xy=match.slice(2).map(n=>Number(n.replace('−','-')));
    if(xy.some(n=>!Number.isFinite(n)||Math.abs(n)>10000))throw Error('points');
    points[match[1]]=xy;
  }
  for(const c of curves)if(!graphCoefficients(c).every(Number.isFinite))throw Error('curves');
  for(const s of segments)if(!/^[A-Z]{2}$/.test(s)||s[0]===s[1]||!points[s[0]]||!points[s[1]])throw Error('segments');
  return {points,curves,segments};
}
const bilingual=v=>['he','en'].every(l=>typeof v?.[l]==='string' && v[l].trim() && v[l].length<=3500 && v[l].split('$').length%2===1);
function withCoordinates(value,points){
  return value.replace(/@([A-Z][₁₂′']?)([xy])/g,(_,name,axis)=>{
    if(!points[name])throw Error('unknown point');
    return '('+points[name][axis==='x'?0:1]+')';
  });
}
function mathItems(row,value){
  const input=leanInputs({label:row.label.he===row.label.en?row.label.he:'',answer:row.answer},value);
  if(input.length>8)throw Error('too many values');
  return input;
}
export function rowInputs(row,value){
  if(row.mode!=='choice')return mathItems(row,value);
  if(!/^[1-9]$/.test(value)||Number(value)>row.choices.length)throw Error('choice');
  return ['(.number (.n '+value+'))'];
}
export function problemError(q){
  if(q?.version!==1 || q.type!=='analytic-mixed' || ![3,4,5].includes(q.units) || !Array.isArray(q.topics) || !q.topics.length ||
    !q.topics.every(id=>analyticTopics.some(t=>t.id===id)) || new Set(q.topics).size!==q.topics.length || !bilingual(q.title)||!bilingual(q.given))return 'question';
  let points;
  try{points=figure(q)?.points||{};}catch{return 'diagram';}
  if(!Array.isArray(q.parts)||!q.parts.length||q.parts.length>12)return 'parts';
  for(const part of q.parts){
    if(!bilingual(part?.prompt)||!bilingual(part.worked)||!Array.isArray(part.rows)||!part.rows.length||part.rows.length>20)return 'parts';
    for(const row of part.rows){
      if(!bilingual(row?.label)||!Object.hasOwn(reasons,row.reason)||!Array.isArray(row.also)||!row.also.every(k=>Object.hasOwn(reasons,k)) ||
        new Set([row.reason,...row.also]).size!==row.also.length+1)return 'rows';
      if(!['math','ordered','choice'].includes(row.mode)||typeof row.answer!=='string'||!row.answer.trim()||row.answer.length>360)return 'rows';
      if(row.mode==='choice' && (!Array.isArray(row.choices)||row.choices.length<2||row.choices.length>9||!row.choices.every(bilingual)||
        ['he','en'].some(l=>new Set(row.choices.map(c=>c[l].trim())).size!==row.choices.length)))return 'choices';
      try{rowInputs(row,withCoordinates(row.answer,points));}catch{return 'answer';}
    }
  }
  return '';
}
let bank;
export function loadMixed(){
  return bank ||= fetch(new URL('../../analytic/workbook.json?v=subject-exams-1',import.meta.url)).then(async r=>{
    if(!r.ok)throw Error('missing workbook');
    const list=await r.json();
    if(!Array.isArray(list)||list.some(q=>problemError(q)))throw Error('invalid workbook');
    return list;
  }).catch(e=>{bank=null;throw e;});
}
const prefix='lg.analytic.mixed.';
export const localHref=id=>root+'/workbook-local/'+encodeURIComponent(id);
export function localDraft(id){try{return JSON.parse(localStorage.getItem(prefix+id));}catch{return null;}}
export function saveDraft(id,q){localStorage.setItem(prefix+id,JSON.stringify(q));}
export function drafts(){return Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length)).map(id=>({id,q:localDraft(id)})).filter(d=>d.q?.type==='analytic-mixed');}
export const signature=q=>JSON.stringify([release,q.units,q.topics,q.title,q.given,q.diagram,q.parts]);
export const stamp=entries=>JSON.stringify(entries.map(e=>[e.value,e.reason]));
export const partDone=(part,state)=>Array.isArray(state?.entries) && state.entries.length===part.rows.length &&
  state.entries.every(e=>e && typeof e.value==='string' && typeof e.reason==='string') && state.proof===stamp(state.entries);
export const completed=(q,saved)=>saved?.signature===signature(q) && q.parts.every((p,i)=>partDone(p,saved.parts?.[i]));
const list=items=>'['+items.join(', ')+']';
export function mixedJob(q,i,entries,name='WorkbookSubmission'){
  const part=q.parts[i],points=figure(q)?.points||{};
  if(!/^[A-Za-z][A-Za-z0-9_]*$/.test(name)||entries.length!==part.rows.length||!entries.length)throw Error('invalid submission');
  const verdicts=part.rows.map((s,j)=>{
    const entry=entries[j];
    if(!Object.hasOwn(reasons,entry.reason))throw Error('reason');
    const allowed=[s.reason,...s.also];
    if(!allowed.every(r=>Object.hasOwn(reasons,r)))throw Error('reason');
    const given=rowInputs(s,withCoordinates(s.answer,points)),submitted=rowInputs(s,entry.value);
    return '(('+list(allowed.map(r=>JSON.stringify(r)))+' : List String).contains '+JSON.stringify(entry.reason)+' && AnalyticMixed.check '+(s.mode==='ordered')+' '+list(given)+' '+list(submitted)+')';
  });
  const body='namespace '+name+'\nopen AnalyticPractice AnalyticMixed\ndef rows : List Bool := '+list(verdicts)+'\n'+
    '#eval "ANALYTIC_ROWS " ++ String.ofList (rows.map fun b => if b then \'1\' else \'0\')\n'+
    'theorem checked : rows.all id = true := by decide +kernel\n#print axioms checked\nend '+name;
  return {body,name:name+'.checked',count:verdicts.length};
}
export async function verifyPart(q,i,entries){
  const job=mixedJob(q,i,entries);
  const [base,extra,{runLean}]=await Promise.all([loadAnalyticFile('Guided.lean'),loadAnalyticFile('Mixed.lean'),loadEngine()]);
  return kernelVerdict(await runLean([base,extra,job.body].join('\n')),job);
}
