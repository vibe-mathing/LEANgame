// The published formula and its premises are fixed before the student picks
// variables. Bound variables stay bound. Only atomic names may replace slots.
// Geometric quantities use the triangle, radius and ratio they belong to.
const rules = new Map();
function rule(id, variables, goal, ...premises) {
  if (!rules.has(id)) rules.set(id,[]);
  rules.get(id).push({variables:[...variables],goal,premises});
}
for (const [fn,numerator,denominator] of [['sin','BC','AB'],['cos','AC','AB'],['tan','BC','AC']]) {
  rule(fn+'_def','ABC',fn+'(∢BAC)='+numerator+'/'+denominator,'∢ACB=90°');
  rule(fn+'_def','ABCα',fn+'(α)='+numerator+'/'+denominator,'∢ACB=90°','α=∢BAC');
}
rule('law_sines','ABC','BC*sin(∢ABC)=AC*sin(∢BAC)','△ABC');
rule('law_sines','ABC','BC/sin(∢BAC)=AC/sin(∢ABC)','△ABC');
rule('area_pg_sine','ABCD','S□ABCD=AB*AD*sin(∢BAD)','ABCD מקבילית');
rule('slope','mrα','m=tan(α)','m=Δy/Δx','Δx=r*cos(α)','Δy=r*sin(α)','r>0','Δx≠0');
rule('slope','rα','Δy/Δx=tan(α)','Δx=r*cos(α)','Δy=r*sin(α)','r>0','Δx≠0');
const values = {0:['0','1','0'],30:['1/2','√3/2','1/√3'],45:['√2/2','√2/2','1'],60:['√3/2','1/2','√3'],90:['1','0']};
for (const [degrees,vs] of Object.entries(values)) {
  const equalities=vs.map((v,i)=>['sin','cos','tan'][i]+'('+degrees+'°)='+v);
  for (const goal of [...equalities,equalities.join(',')]) rule('values_'+degrees,'',goal);
}
rule('pythag_identity','α','sin²(α)+cos²(α)=1');
rule('tan_identity','α','tan(α)=sin(α)/cos(α)','cos(α)≠0');
for (const [id,fn,goal,last] of [
  ['sine_increases','sin','sin(α)<sin(β)','β≤90°'],
  ['cosine_decreases','cos','cos(β)<cos(α)','β≤90°'],
  ['tangent_increases','tan','tan(α)<tan(β)','β<90°'],
]) {
  const chain='0°≤α<'+last;
  rule(id,'αβ',goal,'0°≤α','α<β',last);
  rule(id,'αβ',goal,chain);
  rule(id,'αβ',chain+'⇒'+goal);
}
rule('unit_circle','x','unitPoint(x)=(cos(x),sin(x))');
rule('unit_circle','Px','P=(cos(x),sin(x))','P=unitPoint(x)');
rule('unit_circle','Px','‖P‖=1','P=unitPoint(x)');
rule('degree_conversion','x','x°=(π*x/180)rad');
for(const fn of ['sin','cos','tan']) rule('degree_conversion','x',fn+'(x°)='+fn+'(π*x/180)',...(fn==='tan'?['cos(x°)≠0']:[]));
rule('tan_neg','x','tan(-x)=-tan(x)','cos(x)≠0');
for(const fn of ['sin','cos','tan']) rule(fn+(fn==='tan'?'_add_pi':'_add_two_pi'),'x',
  fn+'(x+'+(fn==='tan'?'π':'2π')+')='+fn+'(x)',...(fn==='tan'?['cos(x)≠0']:[]));
function iff(id,vars,left,right,...domain) {
  rule(id,vars,left+'⇔'+right,...domain);
  rule(id,vars,left,...domain,right);
  rule(id,vars,right,...domain,left);
}
for(const fn of ['sin','cos']) iff('range_'+fn,'t','(∃x∈ℝ,'+fn+'(x)=t)','-1≤t≤1');
iff('cos_ne_zero_iff','x','cos(x)≠0','∀k∈ℤ,x≠(2k+1)π/2');
for(const [fn,rhs] of [['sin','x=2kπ+α∨x=(2k+1)π-α'],['cos','x=2kπ+α∨x=2kπ-α'],['tan','x=α+kπ']])
  iff(fn+'_equation','xα',fn+'(x)='+fn+'(α)','∃k∈ℤ,'+rhs,...(fn==='tan'?['cos(α)≠0','cos(x)≠0']:[]));
for(const fn of ['sin','cos']){
  const goal=fn+'(arc'+fn+'(t))=t';
  for(const lower of ['≤','<'])for(const upper of ['≤','<']){
    rule('arc'+fn,'t',goal,'-1'+lower+'t','t'+upper+'1');
    rule('arc'+fn,'t',goal,'-1'+lower+'t'+upper+'1');
  }
}
rule('arctan','t','tan(arctan(t))=t');
rule('arctan','t','cos(arctan(t))≠0');
rule('sinc_limit','','lim(x→0)sin(x)/x=1');
for(const [fn,result] of [['sin','cos(x)'],['cos','-sin(x)'],['tan','1/cos²(x)']])
  rule('derivative_'+fn,'x','('+fn+'(x))′='+result,...(fn==='tan'?['cos(x)≠0']:[]));
for(const [fn,result] of [['sin','cos(a)-cos(b)'],['cos','sin(b)-sin(a)']])
  rule('integral_'+fn,'ab','∫[a,b]'+fn+'(x)dx='+result);
rule('vector_cos','αuv','cos(α)=(u*v)/(‖u‖*‖v‖)','α=angle(u,v)','‖u‖≠0','‖v‖≠0');
rule('polar_form','zrθ','z=r(cos(θ)+i*sin(θ))','r=|z|','z≠0','θ=arg(z)');
rule('polar_form','zrθ','z=r(cos(θ)+i*sin(θ))','z=0','r=0');
rule('de_moivre','xn','(cos(x)+i*sin(x))^n=cos(n*x)+i*sin(n*x)','n∈ℕ');
for(const [id,quantity,power] of [['similar_polygon_perimeters','perimeter',''],['similar_polygon_areas','area','²']])
  rule(id,'UVk',quantity+'(U)/'+quantity+'(V)=k'+power,'U∼V','scale(U,V)=k');
rule('perpendicular_diagonals_area','ABCD','S□ABCD=AC*BD/2','AC⊥BD','convex(ABCD)');
const capitals='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
for(let count=3;count<=13;count++){
  const p=capitals.slice(0,count), q=capitals.slice(count,2*count);
  const prefix=count===3?'△':'', similar=prefix+p+'∼'+prefix+q;
  for(let i=0;i<count;i++){
    const j=(i+1)%count, a=p[i]+p[j],b=q[i]+q[j];
    rule('similar_polygon_perimeters',p+q,'P_'+p+'/P_'+q+'='+a+'/'+b,similar);
    const area=count===3?'S△':'S□';
    rule('similar_polygon_areas',p+q,area+p+'/'+area+q+'='+a+'²/'+b+'²',similar);
  }
}

// Keep exponents and angle units, and distinguish multiplication from adjacent
// letters naming a segment. Whitespace is never used to split an identifier.
const operators = /arcsin|arccos|arctan|unitPoint|perimeter|convex|angle|scale|area|lim|arg|rad|sin|cos|tan|dx|Δx|Δy|P_|S[□△]|מקבילית|\d+(?:\.\d+)?|[^\s]/gu;
export function formulaTokens(text) {
  if(typeof text!=='string' || text.length>360)return [];
  const clean=text.replace(/∫ₐᵇ/g,'∫[a,b]').replace(/[−–]/g,'-').replace(/[·×]/g,'*')
    .replace(/∠/g,'∢').replace(/ⁿ/g,'^n').replace(/²/g,'^2').replace(/'/g,'′')
    .replace(/<=>/g,'⇔').replace(/<=/g,'≤').replace(/>=/g,'≥').replace(/!=/g,'≠')
    .replace(/(∢[A-Z]{3}\s*=\s*90)(?![°\d.])/g,'$1°')
    .replace(/\bn\s*(?=[a-zα-ω]\))/gu,'n*').replace(/\bi\s+(?=(?:sin|cos)\b)/g,'i*');
  const result=clean.match(operators)||[];
  // Add the implicit parentheses of ordinary function notation. A degree
  // sign inside a function argument must stay on that side of the bracket.
  for(let i=0;i<result.length;i++){
    if(!/^(?:arc)?(?:sin|cos|tan)$/.test(result[i]))continue;
    const j=result[i+1]==='^' && result[i+2]==='2'?i+3:i+1;
    if(atom(result[j])){
      const count=result[j+1]==='°'?2:1;
      result.splice(j,count,'(',...result.slice(j,j+count),')');
    }
  }
  // Reverse a single comparison, or a descending chain as a whole, while
  // leaving the order inside each operand and each quantified formula intact.
  if(result.some(t=>t==='≥'||t==='>') && !result.some(t=>['<','≤','=','⇔','⇒','∈',',','∨'].includes(t))){
    const operands=[[]], relations=[];
    for(const t of result){
      if(t==='≥'||t==='>'){relations.push(t==='≥'?'≤':'<');operands.push([]);}
      else operands.at(-1).push(t);
    }
    if(operands.every(s=>s.length))return operands.reverse().flatMap((s,i)=>i?[relations[relations.length-i],...s]:s);
  }
  return result;
}
const atom=t=>/^(?:[a-zA-Zα-ω]|\d+(?:\.\d+)?)$/u.test(t||'');
function match(pattern,input,schema,env) {
  if(pattern.length!==input.length)return null;
  const next=new Map(env);
  for(let i=0;i<pattern.length;i++){
    const v=pattern[i], t=input[i];
    if(!schema.variables.includes(v)){if(t!==v)return null;continue;}
    if(!atom(t) || (next.has(v) && next.get(v)!==t))return null;
    if(/[A-Z]/.test(v) && !/^[A-Z]$/.test(t))return null;
    if(!/[A-Z]/.test(v) && /^[A-Z]$/.test(t))return null;
    if(schema.goal.includes('′') && (!/^[a-zα-ω]$/u.test(t) || t==='π'))return null;
    // A free replacement must not become the integral/quantifier's binder.
    if((schema.goal+schema.premises.join('')).includes('∈ℤ') && t==='k' ||
       (schema.goal+schema.premises.join('')).match(/∫|∃x∈ℝ/) && t==='x')return null;
    if(t==='i')return null;
    next.set(v,t);
  }
  return next;
}
export function referenceRules(id){return rules.get(id) || [];}
export function referenceWitness(id,text,citations,problem) {
  const actual=formulaTokens(text), cited=citations.map(formulaTokens);
  for(const schema of referenceRules(id)){
    const goal=formulaTokens(schema.goal), equality=goal.indexOf('=');
    const goals=[goal];
    if(equality>0 && goal.lastIndexOf('=')===equality && !goal.some(t=>['∈','⇔','⇒',',','∨'].includes(t)))
      goals.push([...goal.slice(equality+1),'=',...goal.slice(0,equality)]);
    for(const orientation of goals){
      const start=match(orientation,actual,schema,new Map());
      if(!start)continue;
      const premises=schema.premises.map(formulaTokens);
      function resolve(i,env,order,positions,numbers) {
        if(i===premises.length)return order.length===cited.length?{schema,goal:orientation,premises,env,order,positions,numbers,actual,cited}:null;
        const condition=premises[i], pos=condition[0]==='△'||condition[0]==='convex';
        if(pos){
          const vars=condition.filter(t=>/^[A-Z]$/.test(t)).map(v=>env.get(v));
          if(vars.every(v=>problem?.points?.[v]) && new Set(vars).size===vars.length && validFigure(vars,problem))
            return resolve(i+1,env,order,[...positions,i],numbers);
        }
        for(const [j,input] of cited.entries()){
          if(order.includes(j))continue;
          const next=match(condition,input,schema,env);
          if(next){const answer=resolve(i+1,next,[...order,j],positions,numbers);if(answer)return answer;}
        }
        const decidable=numericCondition(condition.map(t=>env.get(t)??t));
        if(decidable)return resolve(i+1,env,order,positions,new Map([...numbers,[i,decidable]]));
        return null;
      }
      const w=resolve(0,start,[],[],new Map());
      if(w)return w;
    }
  }
  return null;
}
function numericCondition(tokens){
  const input=tokens.filter(t=>t!=='°').join('');
  if(/^\d{1,10}∈ℕ$/.test(input))return '(0 : Int) ≤ '+input.split('∈')[0];
  const m=/^(-?\d{1,10}(?:\.\d{1,8})?)(≤|<|≠|>)(-?\d{1,10}(?:\.\d{1,8})?)$/.exec(input);
  if(!m)return null;
  const places=Math.max(...[m[1],m[3]].map(s=>(s.split('.')[1]||'').length));
  const integer=s=>{const [whole,frac='']=s.split('.');return BigInt(whole+frac.padEnd(places,'0'));};
  const a=integer(m[1]),b=integer(m[3]);
  if(!({'≤':a<=b,'<':a<b,'>':a>b,'≠':a!==b}[m[2]]))return null;
  return '('+a+' : Int) '+m[2]+' ('+b+' : Int)';
}
function validFigure(names,p){
  if(p.pendingCollinear?.some(s=>[...s].every(x=>names.includes(x))))return false;
  const pts=names.map(k=>p.points[k]);
  const turns=pts.map(([x,y],i)=>{const [u,v]=pts[(i+1)%pts.length],[a,b]=pts[(i+2)%pts.length];return (u-x)*(b-y)-(v-y)*(a-x);});
  return turns.every(n=>n>1e-6) || turns.every(n=>n< -1e-6);
}
export function referenceCertificate(w) {
  const {schema,goal,premises,env,order,positions,numbers,actual,cited}=w;
  const symbols=new Map();
  const code=t=>{if(!symbols.has(t))symbols.set(t,1+symbols.size);return symbols.get(t);};
  const list=(terms,abstract=false)=>'['+terms.map(t=>abstract&&schema.variables.includes(t)?'v '+code(t):code(t)).join(',')+']';
  const bind= t=>env.get(t)??t;
  const law=[...premises,goal].map(s=>'F '+list(s,true)).join(' → ');
  const inputs=cited.map((s,i)=>'(h'+i+' : F '+list(s)+')');
  const args=[];let j=0;
  premises.forEach((s,i)=>{
    if(positions.includes(i)){inputs.push('(d'+i+' : F '+list(s.map(bind))+')');args.push('d'+i);}
    else if(numbers.has(i)){
      inputs.push('(read'+i+' : ('+numbers.get(i)+') → F '+list(s.map(bind))+')');
      args.push('(read'+i+' (by decide))');
    }else args.push('h'+order[j++]);
  });
  const sub=env.size?'(fun t => match t with '+[...env].map(([v,t])=>'| '+code(v)+' => '+code(t)).join(' ')+' | x => x)':'id';
  return {core:true,source:'theorem examGoal (F : List Nat → Prop) (law : ∀ (v : Nat → Nat), '+law+') '+inputs.join(' ')+
    ' : F '+list(actual)+' :=\n  law '+sub+' '+args.join(' ')+'\n#print axioms examGoal'};
}
