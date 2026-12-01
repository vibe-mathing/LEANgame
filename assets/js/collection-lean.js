import * as geo from './geo.js';
import {assess,collectionText,rulesFor,schoolInference} from './collection-proof.js';
import {loadEngine} from './analytic-lean.js';
import {publishedMixed} from './collection-versions.js';
import {metricBody,metricImports} from './collection-mathematics.js';

const uniq=xs=>[...new Set(xs)];
const bookCache=new WeakMap(), libraries=new Map();
function add(map,key,id){map.set(key,uniq([...(map.get(key)||[]),id]));}

// The lexicon is built from the exercise before seeing the student's table.
// Hebrew and English readings name the same propositions and reasons.
export function collectionBook(q){
  if(bookCache.has(q))return bookCache.get(q);
  const comp=rulesFor(q), claims=new Map(), reasons=new Map(), rules=[];
  const reasonId=reason=>reasons.get(collectionText(reason))?.[0]??reasons.size+1;
  const addRule=(id,claim,why,needs,en)=>{
    const reason=reasonId(why);
    add(claims,comp.key(claim),id);add(reasons,collectionText(why),reason);
    if(en){add(claims,comp.key(en[0]),id);add(reasons,collectionText(en[1]),reason);}
    rules.push({conclusion:id,reason,premises:needs});
  };
  q.steps.forEach(([claim,why,refs],i)=>addRule(i+1,claim,why,refs,q.en?.steps[i]));
  for(const a of q.alternatives||[])addRule(a.row,a.claim,a.reason,a.needs);
  const book={comp,claims,reasons,rules,goals:q.goals};
  bookCache.set(q,book);return book;
}

export const questionContent=q=>JSON.stringify([q.n,q.statement,q.en?.statement,q.steps,q.en?.steps,
  q.alternatives||[],q.goals,q.points,q.segments,q.pointCases||{},q.circles||[],q.arcs||[],q.marks||[],
  metricImports+metricBody(q)]);
const fingerprints=new WeakMap();
async function published(q){
  if(!fingerprints.has(q)){
    const hash=crypto.subtle.digest('SHA-256',new TextEncoder().encode(questionContent(q)))
      .then(buffer=>Array.from(new Uint8Array(buffer),v=>v.toString(16).padStart(2,'0')).join(''));
    fingerprints.set(q,hash);
  }
  return (await fingerprints.get(q))===publishedMixed[q.n];
}

const list=xs=>'['+xs.join(',')+']';
const law=r=>'⟨'+r.conclusion+','+r.reason+','+list(r.premises)+'⟩';
export const bookLiteral=b=>'('+list(b.rules.map(law))+','+list(b.goals)+')';
const safeRefs=(refs,i)=>Array.isArray(refs)&&new Set(refs).size===refs.length&&refs.every(n=>Number.isSafeInteger(n)&&n>0&&n<=i);

// Student strings never enter generated Lean code. Unknown vocabulary has its
// own fresh name. A school theorem outside the book has to provide a separate
// kernel proof of its precise conclusion from the cited metric premises.
export function submission(q,rows){
  const book=collectionBook(q),{comp}=book;
  const suggested=assess(q,rows);
  const extraClaims=new Map(),extraReasons=new Map(),school=[],entries=[];
  function fresh(map,key,base){if(!map.has(key))map.set(key,base+map.size+1);return map.get(key);}
  for(const [i,r] of rows.entries()){
    const key=comp.key(r.text),readings=book.claims.get(key)||[fresh(extraClaims,key,q.steps.length)];
    const why=collectionText(r.reason),reasons=book.reasons.get(why)||[fresh(extraReasons,why,book.reasons.size)];
    const valid=safeRefs(r.refs,i);
    const entry={readings,reasons,refs:valid?r.refs:[0]}; entries.push(entry);
    if(!valid || !r.text.trim() || !why)continue;
    const parents=r.refs.map(n=>entries[n-1].readings);
    if(book.rules.some(rule=>readings.includes(rule.conclusion)&&reasons.includes(rule.reason)&&
      (!rule.premises.length===!parents.length)&&rule.premises.every(p=>parents.some(ids=>ids.includes(p)))))continue;
    // Use the canonical mathematical wording of translated workbook facts.
    function mathRow(row){
      const ids=book.claims.get(comp.key(row.text));
      return ids?.length===1?{...row,text:q.steps[ids[0]-1][0]}:row;
    }
    const info=schoolInference(comp,mathRow(r),r.refs.map(n=>mathRow(rows[n-1])));
    if(info){
      // One geometric fact can have several names in the workbook. Select the
      // reading established at the cited row. Lean independently checks that
      // this exact premise has evidence before the new rule can be applied.
      const premises=parents.map((ids,j)=>ids.find(id=>suggested.results[r.refs[j]-1].ids.includes(id))??ids[0]);
      school.push({i,info,rules:readings.map(conclusion=>({conclusion,reason:reasons[0],premises}))});
    }
  }
  return {book,entries,school,suggested};
}

function library(file){
  if(!libraries.has(file))libraries.set(file,fetch(new URL('../../mixed/'+file+'.lean',import.meta.url))
    .then(r=>{if(!r.ok)throw Error('Missing geometry library');return r.text();})
    .catch(e=>{libraries.delete(file);throw e;}));
  return libraries.get(file);
}
export function traceSource(exercise,entries,additional,marks){
  const submitted=list(entries.map(r=>'⟨'+list(r.readings)+','+list(r.reasons)+','+list(r.refs)+'⟩'));
  const conclusion=marks.at(-1)?`theorem examGoal : ∀ p ∈ exercise.2, Proven rules p :=
  conclusions (rows := submitted) (by decide +kernel : covers rules exercise.2 submitted = true)`:
    'theorem examGoal : verdicts = '+list(marks)+' := rowVerdicts';
  return `open MixedGeometry
private def exercise : List Rule × List Nat := ${exercise}
private def rules := exercise.1 ++ ${list(additional.map(law))}
private def submitted : List Row := ${submitted}
private def verdicts := check rules exercise.2 submitted
#eval "MIXED_ROWS " ++ String.ofList (verdicts.map fun b => if b then '1' else '0')
private theorem rowVerdicts : verdicts = ${list(marks)} := by decide +kernel
${conclusion}
#print axioms examGoal`;
}
let schoolModules;
const peer=file=>new URL('../../../bagrut/assets/js/'+file+'.js',import.meta.url).href;
const peerModules=new Map(), attempts=new Map();
function loadPeer(name){
  if(!peerModules.has(name)){
    const url=new URL(peer(name));
    if(attempts.has(name))url.searchParams.set('retry',String(attempts.get(name)));
    peerModules.set(name,import(url.href).catch(error=>{
      peerModules.delete(name);attempts.set(name,(attempts.get(name)||0)+1);throw error;
    }));
  }
  return peerModules.get(name);
}
async function modules(){
  return schoolModules??=Promise.all(['plane-proof','exam-lean','cited-algebra'].map(loadPeer))
    .then(([plane,exam,algebra])=>({...plane,...exam,...algebra})).catch(e=>{schoolModules=null;throw e;});
}
const geometrySources=new Map();
async function geometrySource(core){
  const name=core?'Incidence':'Geometry';
  if(!geometrySources.has(name))geometrySources.set(name,fetch(new URL('../../../bagrut/lean/'+name+'.lean',import.meta.url))
    .then(r=>{if(!r.ok)throw Error('Missing school library');return r.text();})
    .catch(e=>{geometrySources.delete(name);throw e;}));
  return geometrySources.get(name);
}
export function schoolJob({problem,rows},engine){
  const i=rows.length-1,row=rows[i],refs=rows.slice(0,i).map((r,j)=>({n:j+1,text:r.text,claim:geo.parseClaim(r.text,problem).claim}));
  return geo.curriculumApplication(geo,problem,row,refs)||engine.citedAlgebra(geo,problem,row,refs)||engine.planRow(geo,problem,rows,i);
}

// The mathematics is a theorem about arbitrary quantities. It is shared
// between attempts, while the proof of the actual submitted table is fresh.
const mathematics=new Map();
async function verifyMathematics(q,runLean,accepted){
  const key=publishedMixed[q.n];
  if(!mathematics.has(key)){
    mathematics.set(key,runLean(metricImports+metricBody(q)).then(result=>{
      if(!accepted(result))throw Error('Missing mathematical proof');
    }).catch(error=>{mathematics.delete(key);throw error;}));
  }
  return mathematics.get(key);
}

export function mixedVerifier(){
  const proved=new Set();
  return async (q,rows,{official=true,current=()=>true}={})=>{
    if(official && !await published(q))throw Error('Changed exercise');
    const {book,entries,school,suggested}=submission(q,rows);
    const [core,rules,{runLean},plane]=await Promise.all([library('Derivation'),official?library('Rules'):'',loadEngine(),loadPeer('plane-proof')]);
    if(!current())return null;
    if(official && (entries.some(e=>e.readings.some(p=>book.goals.includes(p))) ||
        rows.some(r=>!['נתון','given'].includes(collectionText(r.reason).toLowerCase())))){
      await verifyMathematics(q,runLean,plane.accepted);
    }
    const additional=[];
    for(const candidate of school){
      if(!current())return null;
      const engine=await modules(),job=schoolJob(candidate.info,engine);
      if(!job?.source)continue;
      if(!proved.has(job.source)){
        const lib=await geometrySource(job.core);
        const result=await runLean(job.core?lib+'\n'+job.source:engine.moduleFor(lib,job.source));
        if(!plane.accepted(result)){
          if(result.exitCode!==0 && !result.errors?.some(e=>e.startsWith('error:')))throw Error('School verifier unavailable');
          continue;
        }
        proved.add(job.source);
      }
      additional.push(...candidate.rules);
    }
    // Predict the vector to avoid compiling an intentionally failing theorem
    // for a common edit. The kernel independently proves every returned bit.
    let guess=[...suggested.results.map(r=>r.ok),suggested.solved];
    const exercise=official?'MixedGeometry.question'+q.n:bookLiteral(book);
    for(let round=0;round<2;round++){
      if(!current())return null;
      const code=core+'\n'+rules+'\n'+traceSource(exercise,entries,additional,guess);
      const result=await runLean(code),bits=result.output?.match(/"MIXED_ROWS ([01]+)"/)?.[1];
      if(!bits||bits.length!==guess.length)throw Error('Missing kernel output');
      const marks=[...bits].map(b=>b==='1');
      if(guess.every((b,i)=>b===marks[i])){
        if(!plane.accepted(result))throw Error('Missing kernel proof');
        return marks;
      }
      guess=marks;
    }
    throw Error('Missing kernel proof');
  };
}
