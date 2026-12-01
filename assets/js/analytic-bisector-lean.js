import { leanInputs } from './analytic-answer.js';
import { parseBisectorClaim, pointNames, reasons } from './analytic-model.js?v=analytic-path-1';
import { loadEngine, loadAnalyticFile, kernelVerdict } from './analytic-lean.js?v=analytic-path-1';

export function bisectorStamp(scope,points,rows) {
  return JSON.stringify(['bisector-rows-1',scope,points,rows.map(r=>[r.claim,r.reason,r.refs])]);
}
export function bisectorCertified(scope,saved) {
  return !!saved?.solved && Array.isArray(saved.rows) && saved.rows.length>0 &&
    saved.rows.every(row=>row && typeof row.claim==='string' && Array.isArray(row.refs)) &&
    saved.kernelProof===bisectorStamp(scope,saved.points,saved.rows);
}
function encodeStep(row) {
  const claim=parseBisectorClaim(row.claim);
  if(!claim || !Object.hasOwn(reasons,row.reason) || !Array.isArray(row.refs) ||
    !row.refs.every(n=>Number.isSafeInteger(n) && n>=0))throw Error('Invalid proof row');
  const value=claim.coords?'('+claim.coords.join(',')+')':claim.value;
  let input='none';
  if(value!=null){
    const parsed=leanInputs({label:'',answer:'x=y'},value);
    if(parsed.length!==1)throw Error('Expected one claim');
    input='some '+parsed[0];
  }
  return `⟨.${claim.fact}, ${input}, "${row.reason}", [${row.refs.join(',')}]⟩`;
}
export function bisectorJob(q,rows,complete) {
  const points=pointNames.map(name=>{
    const coords=q.points[name];
    if(coords.length!==2 || !coords.every(n=>Number.isSafeInteger(n) && Math.abs(n)<=100))throw Error('Invalid point');
    return '(pt '+coords.map(n=>'('+n+')').join(' ')+')';
  });
  const body=`namespace BisectorSubmission
open AnalyticPractice BisectorRows
def rows := check ${points.join(' ')} [${rows.map(encodeStep).join(',\n')}]
#eval "ANALYTIC_ROWS " ++ String.ofList (rows.map fun r => if r.isSome then '1' else '0')
theorem checked : (!rows.isEmpty && rows.all Option.isSome${complete?' && allGoals rows':''}) = true := by decide +kernel
#print axioms checked
end BisectorSubmission`;
  return {body,name:'BisectorSubmission.checked',count:rows.length};
}
export async function verifyBisector(q,rows,complete) {
  const job=bisectorJob(q,rows,complete);
  const [base,rules,{runLean}]=await Promise.all([loadAnalyticFile('Guided.lean'),loadAnalyticFile('BisectorRows.lean'),loadEngine()]);
  return kernelVerdict(await runLean([base,rules,job.body].join('\n')),job);
}
