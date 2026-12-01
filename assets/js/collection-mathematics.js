import {metricModels} from '../../mixed/metric-models.js';

const imports='import Mathlib.Analysis.Real.Sqrt\nimport Mathlib.Tactic.Linarith\nimport Mathlib.Tactic.Ring\nimport Mathlib.Tactic.NormNum\n';
export {imports as metricImports};
const formal=s=>s.replaceAll(' & ',' ∧ ').replace(/√(\d+)/g,'(Real.sqrt $1)');
const parts=s=>s?s.split(' & '):[];
const projection=r=>Array.isArray(r)?r[0]:r;
const indent=(s,n)=>s.split('\n').map(line=>' '.repeat(n)+line).join('\n');
// Each row lemma sees just the mathematical content of its own citations.
// The rule's geometric identities (the triangle sum, a midsegment relation,
// the Pythagorean identity, etc.) are explicit local school hypotheses.
export function metricBody(q){
  const spec=metricModels[q.n];
  if(!spec||spec.rows.length!==q.steps.length)throw Error('Missing mathematical model for '+q.n);
  const equations=[],proofs=[];
  for(const [i,row] of spec.rows.entries()){
    if(!Array.isArray(row))continue;
    const [goal,...basis]=row,custom=basis.find(b=>typeof b==='object')?.proof;
    const parents=q.steps[i][2].flatMap(n=>parts(projection(spec.rows[n-1])));
    const axioms=basis.filter(p=>typeof p==='string');
    const phrases=[...parents,...axioms,goal].join(' ');
    const free=phrase=>{
      const bound=phrase.match(/^∀ ([a-z ]+) : [ℤℝ],/u)?.[1].split(' ')||[];
      return (phrase.match(/[A-Za-z][A-Za-z0-9]*/g)||[]).filter(v=>!bound.includes(v));
    };
    const vars=[...new Set([...parents,...axioms,goal].flatMap(free))];
    const props=vars.filter(v=>v.startsWith('P')||v==='cyclic'),reals=vars.filter(v=>!props.includes(v));
    const positives=(spec.pos||'').split(' ').filter(v=>reals.includes(v));
    const params=[reals.length?'('+reals.join(' ')+' : ℝ)':'',props.length?'('+props.join(' ')+' : Prop)':'',
      ...positives.map(v=>'(positive_'+v+' : 0 < '+v+')'),
      ...parents.map((s,j)=>'(prior'+j+' : '+formal(s)+')'),...axioms.map((s,j)=>'(school'+j+' : '+formal(s)+')')].filter(Boolean).join(' ');
    const roots=[...new Set([...phrases.matchAll(/√(\d+)/g)].map(m=>m[1]))];
    const setup=roots.flatMap(n=>['have root'+n+' : (Real.sqrt '+n+')^2 = ('+n+' : ℝ) := Real.sq_sqrt (by norm_num)',
      'have positiveRoot'+n+' : 0 < Real.sqrt ('+n+' : ℝ) := Real.sqrt_pos.2 (by norm_num)']);
    for(const [j,p] of axioms.entries())if(p.includes('→')){
      setup.push('try have used'+j+' := school'+j+' (by first | assumption | (constructor <;> linarith) | linarith | nlinarith)');
    }
    const targets=parts(goal);
    const solve='first | assumption | (subst_vars <;> norm_num at * <;> done) | (simp_all <;> done) | (simp_all <;> linarith) | (apply (sq_eq_sq₀ (by positivity) (by positivity)).mp <;> subst_vars <;> nlinarith) | (subst_vars <;> nlinarith) | (simp_all <;> nlinarith) | (norm_num at * <;> nlinarith)';
    const script=custom?.replaceAll('\n  ·','\n·')||[...(targets.length>1?['refine ⟨'+targets.map(()=>'?_').join(', ' )+'⟩']:[]),'all_goals '+solve].join('\n');
    const name='row'+(i+1);
    equations.push('private theorem '+name+' '+params+' : '+formal(goal)+' := by\n  classical\n'+indent([...setup,script].join('\n'),2));
    proofs.push({name,type:(params?'∀ '+params+', ':'')+formal(goal)});
  }
  if(!proofs.length)throw Error('Empty mathematical certificate');
  const bool=proofs.map(p=>'('+p.type+')').join(' ∧\n  ');
  return 'set_option linter.unusedVariables false\nset_option maxHeartbeats 1500000\n'+equations.join('\n')+
    '\ntheorem examGoal : '+bool+' := '+(proofs.length===1?proofs[0].name:'⟨'+proofs.map(p=>p.name).join(',')+'⟩')+'\n#print axioms examGoal';
}
