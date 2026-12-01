// Emit a standalone Lean regression file: node tests/trig-alternative-proofs.mjs | lean --stdin
import {readFileSync} from 'node:fs';
import {bank} from './trig-independent.mjs';
import {prepareProblem} from '../assets/js/geo.js';
import {TRIG_QUESTIONS} from '../assets/js/trig-questions.js';
import {tableJob} from '../assets/js/trig-table-lean.js';
import {prepareSpec,proofJob} from '../assets/js/trig-free-model.js';
import {exerciseSpec} from '../assets/js/trig-free-spec.js';

const row=(text,reason,...refs)=>({text,reason,refs});
const id='right-triangles-1', spec=prepareSpec(exerciseSpec(id,bank[id]),bank[id]);
const factored=[
  row('C=90°','given'),row('AB=15','given'),row('AC=9','given'),
  row('2*BC²=2*(AB-AC)*(AB+AC)','Pythagorean theorem',1),
  row('AB-AC=6','algebra',2,3),row('AB+AC=24','algebra',2,3),
  row('BC²=144','algebra',4,5,6),row('BC=12','algebra',7),
  row('tan(A)=4/3','Tangent in a right triangle',1,3,8),
  row('5*sin(A)=4','Sine in a right triangle',1,2,8),
  row('cos(A)=3/5','Cosine in a right triangle',1,2,3)
];
const ramp=prepareProblem(structuredClone(TRIG_QUESTIONS.find(q=>q.key==='trig-ramp-rise')),'L11');
const rescaled=[...ramp.givens.map(g=>row(g.claim,'given')),
  row('tan∢BAC=BC/AC','tan_def',1),row('5BC=AC','algebra',3,4),row('BC=9/5','algebra',2,5)];
const source=['Check','Proof','Independent'].map(n=>readFileSync(new URL('../trigonometry/'+n+'.lean',import.meta.url),'utf8'));
function check(name,job,invalid){
  const assertion=invalid===undefined?'verdicts = List.replicate '+job.count+' true':
    'verdicts['+invalid+']? = some false ∧ verdicts.getLast? = some false';
  source.push('namespace '+name+'\nopen TrigPractice\n'+job.definition+'\ntheorem checked : '+assertion+' := by decide +kernel\n#print axioms checked\nend '+name);
}
check('Factored',proofJob(spec,factored));
check('ClearedPositiveLength',tableJob(ramp,rescaled));
for(const [name,index,change] of [
  ['WrongFactor',3,{text:'2*BC²=3*(AB-AC)*(AB+AC)'}],
  ['ZeroFactor',3,{text:'0*BC²=0*(AB-AC)*(AB+AC)'}],
  ['MissingAddend',6,{refs:[4,5]}],
  ['WrongReason',3,{reason:'Sine in a right triangle'}],
  ['MissingSide',9,{refs:[1,2]}]
]){
  const attempt=factored.map((r,i)=>i===index?{...r,...change}:r);
  check(name,proofJob(spec,attempt),index);
}
check('MissingTangent',tableJob(ramp,rescaled.map((r,i)=>i===4?{...r,refs:[4]}:r)),4);
const legs='right-triangles-2', triangle=prepareSpec(exerciseSpec(legs,bank[legs]),bank[legs]);
const elimination=[
  row('C=90°','given'),row('tan(A)=5/12','given'),row('leg difference = 7','given'),
  row('12*BC=5*AC','Tangent in a right triangle',1,2),row('7*BC=35','algebra',3,4),
  row('BC=5','algebra',5),row('AC=12','Segment addition or subtraction',3,6),
  row('AB=13','Pythagorean theorem',1,6,7),row('P=30','Perimeter is the sum of the side lengths',6,7,8)
];
check('EliminateLeg',proofJob(triangle,elimination));
check('EliminateWithoutDifference',proofJob(triangle,elimination.map((r,i)=>i===4?{...r,refs:[4]}:r)),4);
console.log(source.join('\n'));
