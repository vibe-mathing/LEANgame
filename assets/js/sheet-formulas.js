import catalog from '../../trigonometry/theorems.json' with {type:'json'};
import sheet from '../../trigonometry/formula-sheet.json' with {type:'json'};
import {geometryFormulas} from './geometry-formulas.js';
import {formulaTokens,referenceRules,referenceWitness,referenceCertificate} from './reference-applications.js';

// Formula sheet, five units, p. 2. x and y are expression slots, not point names.
const identities = {
  sin_neg:'sin(-x)=-sin(x)', cos_neg:'cos(-x)=cos(x)',
  supp_sin:'sin(π-x)=sin(x)', supp_cos:'cos(π-x)=-cos(x)',
  cofunction_sin:'sin(π/2-x)=cos(x)', cofunction_cos:'cos(π/2-x)=sin(x)',
  sin_two_mul:'sin(2*x)=2*sin(x)*cos(x)',
  cos_two_mul_difference:'cos(2*x)=cos(x)^2-sin(x)^2',
  cos_two_mul:'cos(2*x)=2*cos(x)^2-1', cos_two_mul_eq_one_sub:'cos(2*x)=1-2*sin(x)^2',
  sin_add:'sin(x+y)=sin(x)*cos(y)+cos(x)*sin(y)', sin_sub:'sin(x-y)=sin(x)*cos(y)-cos(x)*sin(y)',
  cos_add:'cos(x+y)=cos(x)*cos(y)-sin(x)*sin(y)', cos_sub:'cos(x-y)=cos(x)*cos(y)+sin(x)*sin(y)',
  sin_add_sin:'sin(x)+sin(y)=2*sin((x+y)/2)*cos((x-y)/2)',
  sin_sub_sin:'sin(x)-sin(y)=2*sin((x-y)/2)*cos((x+y)/2)',
  cos_add_cos:'cos(x)+cos(y)=2*cos((x+y)/2)*cos((x-y)/2)',
  cos_sub_cos:'cos(x)-cos(y)=-2*sin((x+y)/2)*sin((x-y)/2)',
};
const figures = ['law_sines_2r','law_cosines','area_sine','triangle_area_two_angles','circle_area','circle_circumference','arc_length_radians','sector_area_radians'];
export const sheetRows = [...catalog,...sheet.formulas].filter(r => Object.hasOwn(identities,r.id) || figures.includes(r.id));
export const sheetReasonId = id => id === 'triangle_area_two_angles' ? id : 'sheet_'+id;
export const sheetByReason = new Map([...catalog,...sheet.formulas,...geometryFormulas].map(r => [sheetReasonId(r.id),r]));
export const sheetReasons = Object.fromEntries([...sheetByReason].map(([id,r]) => [id,{
  stage:'L11',kind:'formula',refs:'many',playable:true,short:r.title,name:r.title,
  statement:{he:r.formula+' · '+r.condition.he,en:r.formula+' · '+r.condition.en},lean:r.lean || '',
}]));

const node = (op,...args) => ({op,args});
const sorted = s => [...s].sort().join('');
const angle = s => [s[0],s[2]].sort()[0]+s[1]+[s[0],s[2]].sort()[1];
function expression(text, points) {
  const input = text.replace(/\s+/g,'').replace(/[−–]/g,'-').replace(/[·×]/g,'*').replace(/²/g,'^2')
    .replace(/180°/g,'(π)').replace(/90°/g,'(π/2)').replace(/(\d+(?:\.\d+)?)°/g,'($1*π/180)')
    .replace(/∠/g,'∢').replace(/(sin|cos)\^2(?:\(([^()]+)\)|(∢[A-Z]{3}|[αβγθxyt]))/g,(_,fn,a,b)=>'('+fn+'('+(a||b)+'))^2')
    .replace(/(sin|cos)2(∢[A-Z]{3}|[αβγθxyt])/g,'$1(2*$2)');
  const tokens = input.match(/S△[A-Z]{3}|(?:sector|rad)\([∢]?[A-Z]{3}\)|[SP]\([A-Z]{1,2}\)|⌒[A-Z]{2}|∢[A-Z]{3}|[A-Z]{2}|sin|cos|\d+(?:\.\d+)?|./gu) || [];
  if (!tokens.length || tokens.length>110) throw Error();
  let i=0;
  const isAtom = t => t && !['+','-','*','/','^',')','='].includes(t);
  function atom() {
    const t=tokens[i++];
    if(t==='(') { const a=sum(); if(tokens[i++]!==')') throw Error(); return a; }
    if(t==='sin' || t==='cos') return node(t,atom());
    if(t==='√'){
      const value=atom();
      if(!/^\d+(?:\.\d+)?$/.test(value.op))throw Error();
      return node('sqrt',value);
    }
    if(t==='-') return node('neg',power());
    if(/^(?:\d+(?:\.\d+)?|[αβγθπxyt])$/.test(t || '')) return node(t);
    const m=/^(S△|∢|⌒|[SP]\(|sector\(|rad\(∢?)?([A-Z]{1,3})\)?$/.exec(t || '');
    if(!m || ![...m[2]].every(p=>Object.hasOwn(points,p)) || new Set(m[2]).size!==m[2].length) throw Error();
    const [prefix,letters]=[m[1] || '',m[2]];
    if(!prefix && letters.length!==2) throw Error();
    const name=prefix==='∢' || prefix==='sector(' || prefix.startsWith('rad(') ? angle(letters)
      : ['', 'S△','⌒'].includes(prefix) ? sorted(letters) : letters;
    return node((prefix.startsWith('rad(')?'rad(':prefix)+name+(prefix.includes('(')?')':''));
  }
  function power(){let a=atom(); if(tokens[i]==='^'){i++;if(tokens[i++]!=='2')throw Error();a=node('square',a);} return a;}
  function product(){let a=power();while(tokens[i]==='/' || tokens[i]==='*' || isAtom(tokens[i])){const op=['/','*'].includes(tokens[i])?tokens[i++]:'*';a=node(op,a,power());}return a;}
  function sum(){let a=product();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++];a=node(op,a,product());}return a;}
  const result=sum(); if(i!==tokens.length)throw Error();return result;
}
function equation(text,points) {
  const halves=text.split('=');
  if(halves.length!==2)throw Error();
  return halves.map(side=>expression(side,points));
}
export const metricEquation=equation;
function key(n,bindings={}) {
  if(!n.args.length) return bindings[n.op] || n.op;
  if(n.op==='*' || n.op==='+'){
    const terms=[];
    const collect=t=>{if(t.op===n.op)t.args.forEach(collect);else terms.push(key(t,bindings));};
    collect(n);return n.op+'['+terms.sort().join(',')+']';
  }
  return n.op+'('+n.args.map(t=>key(t,bindings)).join(',')+')';
}
const eqKey=(pair,bindings)=>pair.map(n=>key(n,bindings)).sort().join('=');
const patterns=Object.fromEntries(Object.entries(identities).map(([id,s])=>[id,equation(s,{})]));
function identityMatches(id,pair) {
  const nodes = new Map();
  const visit=n=>{nodes.set(key(n),n);n.args.forEach(visit);};
  pair.forEach(visit);
  // Deducing slots from the submitted expression also permits compound angles.
  const target=eqKey(pair), pattern=patterns[id];
  for(const x of nodes.values()) for(const y of identities[id].includes('y')?nodes.values():[null]){
    const substitute=n=>n.op==='x'?x:n.op==='y'?y:node(n.op,...n.args.map(substitute));
    if(eqKey(pattern.map(substitute))===target)return {pattern,slots:{x,y}};
  }
  return false;
}
// A previously justified equality can be rewritten at one occurrence. Everything
// outside that occurrence must agree, including the other side of the equation.
function rewritesIdentity(id,previous,current) {
  function rewrite(a,b) {
    if(key(a)===key(b))return false;
    const witness=identityMatches(id,[a,b]);
    if(witness)return witness;
    if(a.op!==b.op || a.args.length!==b.args.length)return false;
    const changed=a.args.map((t,i)=>key(t)!==key(b.args[i])?i:-1).filter(i=>i>=0);
    return changed.length===1 && rewrite(a.args[changed[0]],b.args[changed[0]]);
  }
  for(const [a,b] of [current,[current[1],current[0]]]){
    if(key(previous[0])===key(a)){const w=rewrite(previous[1],b);if(w)return w;}
    if(key(previous[1])===key(b)){const w=rewrite(previous[0],a);if(w)return w;}
  }
  return false;
}
function defined(n,points) {
  if(n.op==='/'){
    const d=n.args[1];
    const nonzero=t=>/^\d+(\.\d+)?$/.test(t.op)?Number(t.op)>0
      : t.op==='π' || (t.op==='square' && nonzero(t.args[0])) ||
        (t.op==='*' && t.args.every(nonzero)) ||
        (/^[A-Z]{2}$/.test(t.op) && points[t.op[0]].some((x,i)=>x!==points[t.op[1]][i]));
    if(!nonzero(d))return false;
  }
  return n.args.every(a=>defined(a,points));
}
function* geometricForms(id,problem,text) {
  const points=problem.points, circles=(problem.config || []).filter(c=>c.type==='circle');
  if(['circle_area','circle_circumference','arc_length_radians','sector_area_radians'].includes(id)){
    for(const c of circles){
      const o=c.o;
      for(const v of c.on){
        const r=o+v;
        for(const suffix of [r,...(circles.filter(k=>k.o===o).length===1?[o]:[])]){
          if(id==='circle_area')yield 'S('+suffix+')=π*'+r+'^2';
          if(id==='circle_circumference')yield 'P('+suffix+')=2*π*'+r;
        }
        for(const a of c.on)for(const b of c.on)if(a<b){
          const theta='rad(∢'+a+o+b+')';
          if(id==='arc_length_radians' && circles.filter(k=>k.on.includes(a)&&k.on.includes(b)).length===1)yield '⌒'+a+b+'='+r+'*'+theta;
          if(id==='sector_area_radians')yield 'sector('+a+o+b+')='+r+'^2*'+theta+'/2';
        }
      }
    }
    return;
  }
  const area=/S△([A-Z]{3})/.exec(text)?.[1];
  const candidates=area?[area]:[...text.matchAll(/[∠∢]([A-Z]{3})/g)].map(m=>m[1]);
  for(const tri of new Set(candidates.map(sorted))){
    if(new Set(tri).size!==3 || ![...tri].every(v=>points[v]) || problem.pendingCollinear?.some(t=>sorted(t)===tri))continue;
    const [u,v,w]=[...tri].map(k=>points[k]);
    if(Math.abs((v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]))<1e-6)continue;
    for(let i=0;i<3;i++){
      const a=tri[i], b=tri[(i+1)%3], c=tri[(i+2)%3], A='∢'+b+a+c, B='∢'+a+b+c, C='∢'+a+c+b;
      const side=b+c;
      if(id==='triangle_area_two_angles'){
        const top='S△'+tri+'='+side+'^2*sin('+B+')*sin('+C+')/(2*';
        yield top+'sin('+A+'))';yield top+'sin('+B+'+'+C+'))';
      }
      if(id==='area_sine')yield 'S△'+tri+'='+a+b+'*'+a+c+'*sin('+A+')/2';
      if(id==='law_cosines')yield side+'^2='+a+b+'^2+'+a+c+'^2-2*'+a+b+'*'+a+c+'*cos('+A+')';
      if(id==='law_sines_2r'){
        yield side+'/sin('+A+')='+a+c+'/sin('+B+')';
        for(const k of circles.filter(k=>[...tri].every(p=>k.on.includes(p))))for(const p of k.on){
          yield side+'/sin('+A+')=2*'+k.o+p;
          yield side+'=2*'+k.o+p+'*sin('+A+')';
        }
      }
    }
  }
}
// Only exact, already checked equalities from the selected citations can replace
// an angle or length in a geometric instance.
function sheetWitness(reason,text,problem,citations) {
  const row=sheetByReason.get(reason);
  if(!row || typeof text!=='string' || text.length>260)return false;
  const ref=referenceWitness(row.id,text,citations,problem);
  if(ref)return {ref};
  try {
    const pair=equation(text,problem.points), target=eqKey(pair);
    if(patterns[row.id]){
      if(!pair.every(n=>defined(n,problem.points)))return false;
      const cited=citations.map(s=>equation(s,problem.points));
      const witness=!cited.length?identityMatches(row.id,pair):cited.length===1 && rewritesIdentity(row.id,cited[0],pair);
      return witness && {...witness,pair,cited};
    }
    const bindings=new Map();
    for(const cited of citations){
      const sides=equation(cited,problem.points);
      const index=sides.findIndex(s=>!s.args.length && /^(?:∢[A-Z]{3}|[A-Z]{2})$/.test(s.op));
      if(index<0 || bindings.has(sides[index].op))return false;
      bindings.set(sides[index].op,sides[1-index]);
    }
    for(const form of geometricForms(row.id,problem,text+' '+citations.join(' '))){
      const used=new Set();
      const subst=n=>{
        if(bindings.has(n.op)){used.add(n.op);return bindings.get(n.op);}
        return node(n.op,...n.args.map(subst));
      };
      const candidate=equation(form,problem.points).map(subst);
      if(used.size===bindings.size && eqKey(candidate)===target)
        return {pattern:equation(form,problem.points),slots:{},pair,cited:citations.map(s=>equation(s,problem.points))};
    }
  }catch { /* Incomplete or out-of-scope mathematical notation. */ }
  return false;
}

export const checkSheetFormula=(reason,text,problem,citations=[])=>!!sheetWitness(reason,text,problem,citations);

// Quantify over the values, functions and commutative operations. Thus Lean
// can only use the selected identity, equality congruence and actual citations.
// A geometric pattern is instantiated from the separately checked diagram.
export function sheetCertificate(reason,text,problem,citations=[]) {
  const w=sheetWitness(reason,text,problem,citations);
  if(!w)return null;
  if(w.ref)return referenceCertificate(w.ref);
  const ops=new Map(), atoms=new Map();
  function index(map,key){if(!map.has(key))map.set(key,map.size);return map.get(key);}
  function expr(n,slots=false){
    if(!n.args.length)return slots && w.slots[n.op]?'s'+n.op:'(v '+index(atoms,n.op)+')';
    const args=n.args.map(s=>expr(s,slots));
    if(n.op==='+' || n.op==='*')return '('+(n.op==='+'?'add':'mul')+' '+args.join(' ')+')';
    return '(f '+index(ops,n.op)+' ['+args.join(',')+'])';
  }
  const eq=(p,slots=false)=>p.map(n=>expr(n,slots)).join(' = ');
  const vars=Object.keys(w.slots).filter(k=>w.slots[k]);
  const law=(vars.length?'∀ ('+vars.map(k=>'s'+k).join(' ')+' : V), ':'')+eq(w.pattern,true);
  const assumptions=['(V : Type) (v : Nat → V) (f : Nat → List V → V) (add mul : V → V → V)'];
  const simp=[];
  for(const op of ['add','mul']){
    assumptions.push('('+op+'A : ∀ a b c, '+op+' ('+op+' a b) c = '+op+' a ('+op+' b c))',
      '('+op+'C : ∀ a b, '+op+' a b = '+op+' b a)',
      '('+op+'L : ∀ a b c, '+op+' a ('+op+' b c) = '+op+' b ('+op+' a c))');
    simp.push(op+'A',op+'L',op+'C');
  }
  assumptions.push('(law : '+law+')',...w.cited.map((p,i)=>'(h'+i+' : '+eq(p)+')'));
  const use='law '+vars.map(k=>expr(w.slots[k])).join(' ');
  const refs=w.cited.map((_,i)=>'h'+i);
  const proof=['  have inst := '+use,'  try simp only ['+simp.join(', ')+'] at inst '+refs.join(' ')+' ⊢',
    '  first','  | exact inst','  | exact inst.symm'];
  if(refs.length){
    const variants=w.cited.map(([a,b],i)=>!a.args.length && /^(?:∢[A-Z]{3}|[A-Z]{2})$/.test(a.op)?'h'+i:
      !b.args.length && /^(?:∢[A-Z]{3}|[A-Z]{2})$/.test(b.op)?'← h'+i:'h'+i);
    const rewrites=[...variants,...simp].join(', ');
    proof.push('  | simpa only ['+rewrites+'] using inst','  | simpa only ['+rewrites+'] using inst.symm');
    for(const orientation of ['inst','← inst'])for(const h of ['h0','h0.symm'])
      proof.push('  | simpa only ['+[orientation,...simp].join(', ')+'] using '+h);
  }
  return {core:true,source:'theorem examGoal '+assumptions.join(' ')+' : '+eq(w.pair)+' := by\n'+proof.join('\n')+'\n#print axioms examGoal'};
}

export function referenceClaim(text) {
  if(typeof text!=='string' || !/(?:sin|cos|tan|√|π|[≤≥≠∈⇔⇒∫′‖Δ]|unitPoint|scale\(|area\(|perimeter\(|angle\(|arg\(|rad\b|[a-zα-ω]\s*[=<>]|^[A-Z]+\s*∼\s*[A-Z]+$|P_|S□)/u.test(text))return null;
  const tokens=formulaTokens(text);
  if(!tokens.length || !tokens.some(t=>['=','<','>','≤','≥','≠','∈','⇔','⇒','∼'].includes(t)))return null;
  return {type:'formula',extKey:'formula:'+JSON.stringify(tokens),extStr:text};
}

export function sheetExample(reason,problem) {
  const row=sheetByReason.get(reason);
  if(!row)return '';
  if(identities[row.id])return identities[row.id];
  const rule=referenceRules(row.id)[0];
  if(rule)return rule.goal;
  const triangle=problem.goal?.match(/S△[A-Z]{3}/)?.[0] || '';
  const angles=Object.keys(problem.points).filter(x=>/^[A-Z]$/.test(x));
  const text=triangle || angles.slice(0,3).join('');
  const first=geometricForms(row.id,problem,triangle || '∢'+text+' S△'+text).next().value;
  return first || row.formula;
}

export function sheetPremises(reason){
  return referenceRules(sheetByReason.get(reason)?.id)[0]?.premises.filter(s=>!s.startsWith('△') && !s.startsWith('convex(')) || [];
}
