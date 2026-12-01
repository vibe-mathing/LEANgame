// The elaborator proposes point names and an order for the cited rows.
// Lean applies a universally quantified, fixed school rule to those rows.
// No student claim or citation is used to construct the rule's type.
const quote = JSON.stringify;
const tokens = text => text.match(/S△|S□|P_|[a-z]+(?:[A-Z][a-z]+)*|[A-Z]|[^A-Za-z]+/gu) || [];
const isPoint = token => /^[A-Z]$/.test(token);
const render = (text, env) => tokens(text).map(t => isPoint(t) ? env[t] : t).join('');
const expression = text => '(' + tokens(text).map(t => isPoint(t) ? 'pt ' + quote(t) : quote(t)).join(' ++ ') + ')';

export function exactFact(geo, claim) {
  if (!claim) return null;
  if (!['eq','ineq'].includes(claim.type)) return geo.claimKey(claim) || null;
  // Keep coefficients at their parsed precision. The game's six-decimal
  // comparison key is suitable for hints, but not for a proof premise.
  const terms = new Map();
  function add(key, value) { terms.set(key,(terms.get(key) || 0) + value); }
  for (const [side,sign] of [[claim.L,1],[claim.R,-1]]) {
    for (const {c,t} of side.terms) add(geo.termKey(t), sign*c);
    add('1',sign*side.k);
  }
  const entries = [...terms].filter(([,x]) => x !== 0).sort(([a],[b]) => a < b ? -1 : 1);
  if (!entries.length || entries.some(([,x]) => !Number.isFinite(x))) return null;
  const direction = claim.type === 'eq' ? Math.sign(entries[0][1]) : claim.op === '<' ? -1 : 1;
  return JSON.stringify([claim.type, ...entries.map(([k,x]) => [k,x*direction])]);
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
  const law = [...locations.map(s => 'D '+expression(s)), ...fields.map(s => 'F '+expression(s))].join(' → ');
  const layout = locations.map(s => render(s,env));
  const statute = 'private def selectedSchoolRule (F D : String → Prop) := ∀ (pt : String → String), '+law;
  const notation = 'private def notationKey : String → String\n'+
    [...dictionary].map(([s,k]) => '  | '+quote(s)+' => '+quote(k)).join('\n')+'\n  | s => "literal:" ++ s';
  const binding = 'private def pointName : String → String\n'+roles.map(v =>
    '  | '+quote(v)+' => '+quote(env[v])).join('\n')+'\n  | s => s';
  const inputs = [...layout.map((s,i) => '(d'+i+' : D '+quote(s)+')'),
    ...cited.map((s,i) => '(h'+i+' : F '+quote(s)+')')];
  const args = [...layout.map((_,i) => 'd'+i), ...cited.map((_,i) => 'h'+i)];
  const proof = 'theorem examGoal (F D : String → Prop) '+
    '(law : selectedSchoolRule (fun s => F (notationKey s)) D) '+inputs.join(' ')+
    ' : F '+quote(actual)+' :=\n  law pointName '+args.join(' ');
  return {source:[statute,notation,binding,proof,'#print axioms examGoal'].join('\n\n'), core:true,
    // Local assumptions h0... only become usable after their own proofs pass.
    dependencies:order.map(n => n-1)};
}

