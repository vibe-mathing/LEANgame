import { leanInputs } from './analytic-answer.js?v=analytic-kernel-1';
import { revisedAnalytic } from '../../analytic/revised.js';

const release='analytic-kernel-1';
const urls=new Map();
let enginePromise,loadAttempt=0;
export function loadEngine(){
  if(!enginePromise){
    const url=new URL('../../../bagrut/assets/js/browser-lean.js?v=android-in-app-2',import.meta.url);
    if(loadAttempt)url.searchParams.set('retry',String(loadAttempt));
    enginePromise=import(url.href).catch(error=>{enginePromise=null;loadAttempt++;throw error;});
  }
  return enginePromise;
}
export function loadAnalyticFile(file) {
  if(!urls.has(file)){
    const url=new URL('../../analytic/'+file,import.meta.url);
    url.searchParams.set('v','analytic-exam-1');
    urls.set(file,fetch(url).then(r=>{
      if(!r.ok)throw Error('Missing analytic proof definition');
      return r.text();
    }).catch(error=>{urls.delete(file);throw error;}));
  }
  return urls.get(file);
}
export function proofStamp(key,entries) {
  return JSON.stringify([revisedAnalytic.has(key)?'analytic-exam-1':release,key,entries.map(e=>[e.value,e.reason])]);
}
export function certified(key,saved) {
  return !!saved?.solved && Array.isArray(saved.entries) && saved.entries.length>0 &&
    saved.entries.every(e=>e && typeof e.value==='string' && typeof e.reason==='string') &&
    saved.kernelProof===proofStamp(key,saved.entries);
}
const list=items=>'['+items.join(', ')+']';
function reasonLiteral(s) {
  if(!/^[a-zA-Z]+$/.test(s))throw Error('Invalid reason');
  return '"'+s+'"';
}
function coordinate(n) {
  if(!Number.isFinite(n))throw Error('Invalid given');
  const s=String(n);
  // Givens are authored rational decimal coordinates. Preserve them exactly.
  if(!/^-?\d+(\.\d+)?$/.test(s))throw Error('Invalid coordinate');
  const d=10n**BigInt(s.split('.')[1]?.length||0);
  return '('+BigInt(s.replace('.',''))+'/'+d+')';
}
export function proofBody(topic,question,edition,entries,definitions) {
  const id=question.id;
  if(!/^[a-z]+$/.test(topic)||!/^([a-z]+|[0-9]+)-[0-9]+$/.test(id))throw Error('Invalid exercise ID');
  const block=definitions.replaceAll('\r','').split(/^-- /m).find(b=>b.startsWith(id+'\n'));
  if(!block || question.steps.length!==entries.length || edition.steps.length!==entries.length)throw Error('Missing formal exercise');
  const goals=block.slice(id.length+1).trim();
  const name='Analytic_'+topic+'_'+id.replaceAll('-','_');
  const givens=[];
  for(const [p,[x,y]] of Object.entries(question.figure?.points||{})){
    if(!/^[A-Z][₁₂′']?$/.test(p))throw Error('Invalid point name');
    givens.push('let '+p+' := pt '+coordinate(x)+' '+coordinate(y));
  }
  for(const [i,c] of (question.figure?.curves||[]).entries()){
    const [eq]=leanInputs({label:'',answer:'x=y'},c);
    givens.push(`let g${i+1} ← givenCurve ${eq}`);
  }
  const rows=entries.map((entry,i)=>{
    const selected=reasonLiteral(entry.reason);
    const allowed=list([question.steps[i].reason,...(question.steps[i].also||[])].map(reasonLiteral));
    const input=list(leanInputs(edition.steps[i],entry.value));
    return `(${input}, (${allowed} : List String).contains ${selected})`;
  });
  const body=`namespace ${name}
open AnalyticPractice
def targetOptions : Option (List (List Target)) := do
${[...givens,goals].join('\n').split('\n').map(line=>'  '+line).join('\n')}
def targets := targetOptions.getD []
def submitted : List (List Input × Bool) := ${list(rows)}
def verdicts := targets.zipWith (fun goal (row : List Input × Bool) => row.2 && satisfies goal row.1) submitted
def complete := targets.length == submitted.length && !submitted.isEmpty && verdicts.all id
#eval "ANALYTIC_ROWS " ++ String.ofList (verdicts.map fun b => if b then '1' else '0')
theorem studentSolution : complete = true := by decide +kernel
#print axioms studentSolution
end ${name}`;
  return {body,name:name+'.studentSolution',count:entries.length};
}
export function kernelVerdict(result,job) {
  const text=result?.output||'';
  const match=text.match(/"?ANALYTIC_ROWS ([01]+)"?/);
  const rows=match && match[1].length===job.count ? [...match[1]].map(b=>b==='1') : null;
  const errors=result?.errors?.filter(e=>!e.startsWith('warning:'));
  const declarations=text.matchAll(/^'(?:_private\.\d+\.)?([^']+)' (does not depend on any axioms|depends on axioms:\s*\[([^\]]+)\])\s*$/gm);
  const audit=Array.from(declarations).find(m=>m[1]===job.name);
  const deps=audit?.[3]?.split(',').map(s=>s.trim());
  const clean=audit?.[2]==='does not depend on any axioms' || deps?.every(a=>['propext','Classical.choice','Quot.sound'].includes(a));
  if(result?.exitCode===0 && errors?.length===0 && clean && rows?.every(Boolean))return {state:'verified',rows};
  if(result?.exitCode!==0 && rows?.some(ok=>!ok) && errors?.length===1 && /decide|false/.test(errors[0]))return {state:'rejected',rows};
  return {state:'unavailable'};
}
export async function verifyExercise(topic,q,edition,entries) {
  const [library,definitions,{runLean}]=await Promise.all([loadAnalyticFile('Guided.lean'),loadAnalyticFile('conditions/'+topic+'.txt'),loadEngine()]);
  const job=proofBody(topic,q,edition,entries,definitions);
  const result=await runLean(library+'\n'+job.body);
  return kernelVerdict(result,job);
}
