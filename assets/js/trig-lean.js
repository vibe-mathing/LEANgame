import { numberSyntax } from './numeric-expression.js?v=trig-kernel-1';
import { normalise, readValues } from './trig-practice-model.js?v=subject-exams-1';

import { release, proofRelease } from './trig-credit.js?v=subject-exams-1';
export { certified, stamp } from './trig-credit.js?v=subject-exams-1';
const list=xs=>'['+xs.join(', ')+']';
const funcs=new Set('sqrt abs ln exp sin cos tan asin acos atan sind cosd tand asind acosd atand rad deg'.split(' '));
const binary={'+':'add','*':'mul','/':'div','^':'pow'};
// Emit only trusted constructors, exact decimal literals and bounded indices.
export function term(ast){
  if(typeof ast==='string'){
    if(ast==='pi'||ast==='e')return '.'+ast;
    const m=/^(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/.exec(ast);
    if(!m)return '.bad';
    const shift=Number(m[3]||0)-(m[2]||'').length;
    if(Math.abs(shift)>310)return '.bad';
    const n=BigInt((m[1]||'0')+(m[2]||''))*(shift>0?10n**BigInt(shift):1n), d=shift<0?10n**BigInt(-shift):1n;
    return `(.num ${n} ${d})`;
  }
  if(!Array.isArray(ast))return '.bad';
  const [op,a,b]=ast;
  if(op==='var')return Number.isSafeInteger(a) && a>0 ? '(.var '+a+')' : '.bad';
  if(op==='neg')return `(.neg ${term(a)})`;
  if(op==='-')return `(.add ${term(a)} (.neg ${term(b)}))`;
  if(Object.hasOwn(binary,op))return `(.${binary[op]} ${term(a)} ${term(b)})`;
  return funcs.has(op)?`(.fn .${op} ${term(a)})`:'.bad';
}
export const expr=source=>term(numberSyntax(source));
export function guidedJob(q,answers){
  const parts=q.steps.map((s,i)=>{
    const answer=answers[i];
    if(s.type==='choice') {
      const selected=typeof answer==='string' && /^(0|[1-9]\d*)$/.test(answer) && Number(answer)<s.options.length ? `(some ${Number(answer)})`:'none';
      return `(.choice ${s.correct} ${selected})`;
    }
    const kind=({set:'unordered',any:'any',rounded:'rounded'})[s.type]||'ordered';
    const inputs=Array.isArray(answer)?answer.map(v=>normalise(v,s)):[];
    const digits=kind==='rounded' && /^[+-]?\d*[.,](\d{2,})$/.exec((inputs[0]||'').replace('−','-'));
    return `(.values .${kind} ${list(readValues(s).map(expr))} ${list(inputs.map(expr))} ${digits?digits[1].length:0})`;
  });
  return {definition:`def submitted : List Part := ${list(parts)}\ndef verdicts := submitted.map Part.check`,count:parts.length};
}
export function maskOf(rows){return rows.reduce((m,b,i)=>b ? m|(1n<<BigInt(i)) : m,0n);}
export function certificate(job,expected,name='StudentTrig'){
  if(!/^[A-Za-z][A-Za-z0-9_]*$/.test(name))throw Error('Invalid theorem name');
  return `namespace ${name}\nopen TrigPractice\n${job.definition}
def mask := (verdicts.foldr (fun b n => 2*n + (if b then 1 else 0)) 0 : Nat)
#eval "TRIG_MASK " ++ toString mask
theorem checked : mask = ${BigInt(expected)} ∧ verdicts.length = ${job.count} := by decide +kernel
#print axioms checked
end ${name}`;
}
export function readCertificate(result,job,name='StudentTrig'){
  const output=result?.output||'', match=output.match(/"TRIG_MASK (\d+)"/);
  if(!match)return {};
  const mask=BigInt(match[1]);
  if(mask >= (1n<<BigInt(job.count)))return {};
  const row=[...output.matchAll(/^'(?:_private\.\d+\.)?([^']+)' (does not depend on any axioms|depends on axioms:\s*\[([^\]]+)\])\s*$/gm)].find(m=>m[1]===name+'.checked');
  const clean=row && (!row[3] || row[3].split(/,\s*/).every(a=>['propext','Quot.sound','Classical.choice'].includes(a)));
  return {mask,clean:!!clean && result.exitCode===0 && Array.isArray(result.errors) && result.errors.every(e=>e.startsWith('warning:'))};
}
let runtime,attempt=0;
const libraries=new Map();
function fetchLibrary(file,version=release){
  const key=file+'.lean?v='+version;
  if(!libraries.has(key))libraries.set(key,fetch(new URL('../../trigonometry/'+key,import.meta.url)).then(r=>{if(!r.ok)throw Error('Missing Lean rules');return r.text();}).catch(e=>{libraries.delete(key);throw e;}));
  return libraries.get(key);
}
function loadRuntime(){
  const url=new URL('../../../bagrut/assets/js/browser-lean.js?v=android-in-app-2',import.meta.url);
  if(attempt)url.searchParams.set('retry',String(attempt));
  return runtime??=import(url.href).catch(e=>{runtime=null;attempt++;throw e;});
}
export async function verify(job,guess){
  const version=job.independent||job.table?proofRelease:release;
  const [core,proof,independent,{runLean}]=await Promise.all([fetchLibrary('Check',version),job.table||job.independent?fetchLibrary('Proof',version):'',job.independent?fetchLibrary('Independent',version):'',loadRuntime()]);
  const src=[core,proof,independent].join('\n');
  let expected=maskOf(guess);
  for(let attempt=0;attempt<2;attempt++){
    const result=readCertificate(await runLean(src+'\n'+certificate(job,expected)),job);
    if(result.clean && result.mask===expected)return Array.from({length:job.count},(_,i)=>!!(expected&(1n<<BigInt(i))));
    if(result.mask===undefined || result.mask===expected)break;
    expected=result.mask;
  }
  throw Error('Missing kernel certificate');
}
