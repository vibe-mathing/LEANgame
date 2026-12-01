// The elaborator proposes point names and an order for the cited rows.
// Lean applies a universally quantified, fixed school rule to those rows.
// No student claim or citation is used to construct the rule's type.
const quote = JSON.stringify;
const tokens = text => text.match(/S△|S□|P_|[a-z]+(?:[A-Z][a-z]+)*|[A-Z]|[^A-Za-z]+/gu) || [];
const isPoint = token => /^[A-Z]$/.test(token);
const render = (text, env) => tokens(text).map(t => isPoint(t) ? env[t] : t).join('');

export function exactFact(geo, claim) {
  if (!claim) return null;
  if (!['eq','ineq'].includes(claim.type)) return geo.claimKey(claim) || null;
  // Keep coefficients at their parsed precision. The game's six-decimal
  // comparison key is suitable for hints, but not for a proof premise.
  const terms = [];
  function add(key,value) {
    if (!Number.isFinite(value)) throw new RangeError('Non-finite coefficient');
    const [mantissa, exp = '0'] = String(value).split('e');
    const fraction = (mantissa.split('.')[1] || '').length;
    terms.push([key, BigInt(mantissa.replace('.','')), Number(exp)-fraction]);
  }
  for (const [side,sign] of [[claim.L,1],[claim.R,-1]]) {
    if (!Number.isFinite(side.k) || side.terms.some(x=>!Number.isFinite(x.c))) return null;
    for (const {c,t} of side.terms) add(geo.termKey(t), sign*c);
    add('1',sign*side.k);
  }
  const scale = Math.min(...terms.map(t=>t[2]));
  const totals = new Map();
  for (const [key,n,power] of terms) totals.set(key,(totals.get(key)||0n)+n*10n**BigInt(power-scale));
  const entries = [...totals].filter(([,x]) => x !== 0n).sort(([a],[b]) => a < b ? -1 : 1);
  if (!entries.length) return claim.type==='eq' ? 'reflexive:'+JSON.stringify([...totals.keys()].sort()) : null;
  // Nonzero multiples express the same equation. For inequalities only a
  // positive multiple preserves the direction.
  let gcd=0n;
  for (const [,n] of entries) {
    let b=n<0n?-n:n;
    while(b) [gcd,b]=[b,gcd%b];
  }
  const reverse = claim.type === 'eq' ? entries[0][1]<0n : claim.op === '<';
  return JSON.stringify([claim.type,...entries.map(([k,x])=>[k,String((reverse?-x:x)/gcd)])]);
}

export function curriculumApplication(geo,problem,row,referenced) {
  const parse = text => geo.parseClaim(text,problem).claim;
  const claim = parse(row.text);
  if (!claim || referenced.some(r => !r.claim)) return null;
  const witness = geo.citationWitness(problem,row.reason,claim,referenced);
  if (!witness) return null;
  const {pattern,env,order} = witness;
  const premises = order.map(n => referenced.find(r => r.n === n));
  const fields = [...pattern.refs,pattern.goal];
  const dictionary = new Map();
  for (const field of fields) {
    const literal = render(field,env);
    const key = exactFact(geo,parse(literal));
    if (!key) return null;
    dictionary.set(literal,key);
  }
  const actual = exactFact(geo,claim);
  const cited = premises.map(r => exactFact(geo,r.claim));
  if (!actual || cited.some(k => !k)) return null;
  // Position and incidence have a separate predicate. Their witnesses come
  // from the authored problem's scoped diagram, never a metric observation.
  const positions = pattern.position;
  const roles = Object.keys(env).sort();
  const admissible = 'roles '+roles.join('');
  const locations = [admissible,...positions];
  // Represent literal symbols and point slots separately. Matching small
  // lists of naturals avoids reducing long UTF-8 string appends in WASM.
  const literals = new Map();
  function expression(text, substitution) {
    const items = tokens(text).map(t => {
      if (isPoint(t)) return substitution ? String(substitution[t].charCodeAt(0)-64) : 'pt '+(t.charCodeAt(0)-64);
      if (!literals.has(t)) literals.set(t,27+literals.size);
      return literals.get(t);
    });
    return '['+items.join(',')+']';
  }
  const law = [...locations.map(s => 'D '+expression(s)), ...fields.map(s => 'F '+expression(s))].join(' → ');
  const layout = locations.map(s => expression(s,env));
  const statute = '-- Curriculum rule: '+row.reason+'\nprivate def selectedSchoolRule (F D : List Nat → Prop) := ∀ (pt : Nat → Nat), '+law;
  const readings = new Map(fields.map(s => [expression(s,env), dictionary.get(render(s,env))]));
  const notation = 'private def notationKey : List Nat → String\n'+
    [...readings].map(([s,k]) => '  | '+s+' => '+quote(k)).join('\n')+'\n  | _ => "unparsed"';
  const binding = 'private def pointName : Nat → Nat\n'+roles.map(v =>
    '  | '+(v.charCodeAt(0)-64)+' => '+(env[v].charCodeAt(0)-64)).join('\n')+'\n  | s => s';
  const inputs = [...layout.map((s,i) => '(d'+i+' : D '+s+')'),
    ...cited.map((s,i) => '(h'+i+' : F '+quote(s)+')')];
  const args = [...layout.map((_,i) => 'd'+i), ...cited.map((_,i) => 'h'+i)];
  const proof = 'theorem examGoal (F : String → Prop) (D : List Nat → Prop) '+
    '(law : selectedSchoolRule (fun s => F (notationKey s)) D) '+inputs.join(' ')+
    ' : F '+quote(actual)+' :=\n  law pointName '+args.join(' ');
  return {source:[statute,notation,binding,proof,'#print axioms examGoal'].join('\n\n'), core:true,
    // Local assumptions h0... only become usable after their own proofs pass.
    dependencies:order.map(n => n-1)};
}
