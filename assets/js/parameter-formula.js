// Symbolic rational arithmetic. Functions of equivalent arguments share an atom.
// No parameter is assigned a sample value. A new divisor must be nonzero on the
// reference domain, including factors that cancel out of the final expression.
const one = new Map([['', 1n]]);
const constant = n => n ? new Map([['', n]]) : new Map();
const scalar = n => ({ n: constant(n), d: one });
const invalid = () => { throw new RangeError('Unsupported expression'); };
function addTerm(poly, key, coefficient) {
  const c = (poly.get(key) || 0n) + coefficient;
  if (key.length > 220 || poly.size > 160 || c.toString().length > 240) invalid();
  if (c) poly.set(key, c); else poly.delete(key);
}
function plus(a, b, sign = 1n) {
  const r = new Map(a);
  for (const [key, c] of b) addTerm(r, key, sign * c);
  return r;
}
function times(a, b) {
  if (a.size * b.size > 1600) invalid();
  const r = new Map();
  for (const [k, c] of a) for (const [l, d] of b) {
    const key = [k, l].filter(Boolean).join('*').split('*').sort().join('*');
    addTerm(r, key, c*d);
  }
  return r;
}
function gcd(a,b) {
  while (b) [a,b] = [b,a%b];
  return a < 0n ? -a : a;
}
// A polynomial's zero set is unchanged by a nonzero scalar.
function signature(p) {
  const terms = [...p].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0);
  if (!terms.length) return '0';
  const g = terms.reduce((d,[,c]) => gcd(d,c),0n) * (terms[0][1] < 0n ? -1n : 1n);
  return JSON.stringify(terms.map(([k,c])=>[k,String(c/g)]));
}
const mul = (a,b) => ({ n:times(a.n,b.n), d:times(a.d,b.d) });
const add = (a,b,sign=1n) => ({ n:plus(times(a.n,b.d),times(b.n,a.d),sign), d:times(a.d,b.d) });
const same = (a,b) => !plus(times(a.n,b.d),times(b.n,a.d),-1n).size;
function positiveMultiple(a,b) {
  const p=times(a.n,b.d), q=times(b.n,a.d);
  if (!p.size || signature(p)!==signature(q)) return false;
  const [k,c]=p.entries().next().value;
  return c*q.get(k)>0n;
}
function numeric(x) {
  if ([x.n,x.d].some(p => p.size > 1 || (p.size && !p.has('')))) return NaN;
  return Number(x.n.get('') || 0n) / Number(x.d.get(''));
}
function integer(x) {
  if (!x.d.has('') || x.d.size!==1 || x.n.size>1 || (x.n.size && !x.n.has(''))) return null;
  const n=x.n.get('') || 0n, d=x.d.get('');
  return n%d===0n ? n/d : null;
}
function decimal(s) {
  const [whole, digits=''] = s.split('.');
  return { n:constant(BigInt((whole || '0')+digits)), d:constant(10n**BigInt(digits.length)) };
}
function notation(text) {
  return text.replace(/alpha|beta|gamma|theta|pi/gi, x=>({alpha:'α',beta:'β',gamma:'γ',theta:'θ',pi:'π'})[x.toLowerCase()])
    .replace(/[−–]/g,'-').replace(/[×·⋅]/g,'*').replace(/÷/g,'/').replace(/√/g,'sqrt').replace(/(\d),(?=\d)/g,'$1.')
    .replace(/\[/g,'(').replace(/\]/g,')').replace(/½/g,'(1/2)').replace(/¾/g,'(3/4)')
    .replace(/[²³⁴⁵]/g,s=>'^'+('²³⁴⁵'.indexOf(s)+2)).replace(/[º]/g,'°')
    .replace(/\|([a-z])\|/g,'abs($1)');
}

function context(spec, expandAngles=false) {
  const atoms = [], positive = new Set(), nonzero = new Set(), restrictions = new Set();
  let author = true;
  function atom(name, arg) {
    let i = atoms.findIndex(item => item.name===name && (arg ? item.arg && same(arg,item.arg) : !item.arg));
    if (i < 0) { i=atoms.length; atoms.push({name,arg}); }
    const key = 'v'+i;
    if (spec.positive?.includes(name) || name==='π') positive.add(key);
    return {n:new Map([[key,1n]]),d:one};
  }
  function requireNonzero(p) {
    if (!p.size) invalid();
    if (p.size===1) {
      const [key] = p.keys();
      for (const factor of key.split('*').filter(Boolean)) {
        if (positive.has(factor)) continue;
        if (author) nonzero.add(factor);
        else if (!nonzero.has(factor)) invalid();
      }
    } else {
      const key=signature(p);
      if (author) nonzero.add(key);
      else if (!nonzero.has(key) && !definite(p)) invalid();
    }
  }
  function definite(p) {
    // Every monomial has the same strict sign if all its factors are positive.
    return [1n,-1n].some(sign => [...p].every(([k,c]) => c*sign>0n &&
      k.split('*').filter(Boolean).every(v=>positive.has(v))));
  }
  function divide(a,b) {
    if (vector(b)) invalid();
    requireNonzero(b.n);
    return mul(a,{n:b.d,d:b.n});
  }
  function power(x,k) {
    if (!Number.isSafeInteger(k) || Math.abs(k)>12) invalid();
    if (vector(x) && k!==1) invalid();
    if (k<0) return divide(scalar(1n),power(x,-k));
    let r=scalar(1n);
    for (let i=0;i<k;i++) r=mul(r,x);
    return r;
  }
  function fn(name,x) {
    const v=numeric(x);
    if (name!=='abs' && vector(x)) invalid();
    if (['sin','cos','cis'].includes(name) && x.d.size===1 && x.d.has('')) {
      // Reduce an integral number of quarter turns before comparing trig atoms.
      const degrees=spec.unit==='deg', key=degrees?'':[...atom('π').n.keys()][0];
      const numerator=(x.n.get(key)||0n)*(degrees?1n:2n), denominator=x.d.get('')*(degrees?90n:1n);
      if (numerator && numerator%denominator===0n) {
        const quarter=Number(((numerator/denominator)%4n+4n)%4n);
        const n=new Map(x.n); n.delete(key);
        const rest={n,d:x.d};
        if(name==='cis') {
          const rotation=[scalar(1n),atom('i'),scalar(-1n),mul(scalar(-1n),atom('i'))][quarter];
          if(!spec.complex) invalid();
          return mul(rotation,fn('cis',rest));
        }
        const index=(quarter+(name==='cos'?1:0))%4;
        return mul(scalar(index>=2?-1n:1n),fn(index%2?'cos':'sin',rest));
      }
      if(!x.n.size) return scalar(name==='sin'?0n:1n);
      const first=[...x.n].sort(([a],[b])=>a<b?-1:a>b?1:0)[0][1];
      if(name!=='cis' && first*x.d.get('')<0n) return mul(scalar(name==='sin'?-1n:1n),fn(name,mul(scalar(-1n),x)));
    }
    if (name==='sqrt' && Number.isFinite(v) && v>=0) {
      if (!x.n.size) return scalar(0n);
      if (x.n.get('')*x.d.get('')<0n) invalid();
      const divisor=gcd(x.n.get(''),x.d.get(''));
      const d=x.d.get('')/divisor, product=x.n.get('')/divisor*d;
      if(product<=1000000n) {
        // √(n/d) = √(nd)/|d|. Prime radicals give √6 and √2·√3 the same factors.
        let rest=Number(product), result=divide(scalar(1n),scalar(d<0n?-d:d));
        function prime(p,count) {
          result=mul(result,scalar(BigInt(p)**BigInt(Math.floor(count/2))));
          if(count%2) {
            const a=atom('sqrt',scalar(BigInt(p)));
            positive.add([...a.n.keys()][0]); result=mul(result,a);
          }
        }
        for(let k=2;k*k<=rest;k++) {
          let count=0; while(rest%k===0) {rest/=k;count++;}
          if(count) prime(k,count);
        }
        if(rest>1) prime(rest,1);
        return result;
      }
    }
    if (name==='tan') return divide(fn('sin',x),fn('cos',x));
    if (expandAngles && ['sin','cos'].includes(name) && x.d.size===1 && x.d.has('')) {
      const terms=[...x.n], den=x.d.get('');
      const sumAngle=(a,b)=>name==='sin'
        ? add(mul(fn('sin',a),fn('cos',b)),mul(fn('cos',a),fn('sin',b)))
        : add(mul(fn('cos',a),fn('cos',b)),mul(fn('sin',a),fn('sin',b)),-1n);
      if(terms.length===2 && terms.every(([k])=>!k.includes('*'))) {
        return sumAngle({n:new Map([terms[0]]),d:x.d},{n:new Map([terms[1]]),d:x.d});
      }
      if(terms.length===1 && terms[0][0] && !terms[0][0].includes('*')) {
        const [key,c]=terms[0];
        if(c*den<0n) return mul(scalar(name==='sin'?-1n:1n),fn(name,mul(scalar(-1n),x)));
        if(den!==0n && c%den===0n && c/den>=2n && c/den<=4n) {
          const base={n:new Map([[key,1n]]),d:one};
          return sumAngle(base,add(x,base,-1n));
        }
      }
    }
    if (name==='sqrt') {
      if (v<0) invalid();
      if (!Number.isFinite(v) && !(definitePositive(x))) {
        if (author) restrictions.add(x);
        else if (![...restrictions].some(other=>positiveMultiple(x,other))) invalid();
      }
    }
    if (name==='abs' && definitePositive(x)) return x;
    if (name==='cis' && !spec.complex) invalid();
    const a=atom(name,x);
    if (name==='sqrt' && definitePositive(x)) positive.add([...a.n.keys()][0]);
    if (Number.isFinite(v) && spec.unit==='deg' && ['sin','cos'].includes(name)) {
      // Exact quarter turns were handled above with integer arithmetic.
      nonzero.add([...a.n.keys()][0]);
    }
    return a;
  }
  function vector(x) {
    if(!spec.vectors) return false;
    return [...x.n.keys()].some(k=>k.split('*').some(id=>id && spec.vectors.includes(atoms[Number(id.slice(1))].name)));
  }
  function definitePositive(x) {
    const pos=p=>p.size && [...p].every(([k,c])=>c>0n && k.split('*').filter(Boolean).every(v=>positive.has(v)));
    return pos(x.n) && pos(x.d);
  }
  function parse(raw) {
    if (typeof raw!=='string' || raw.length>240 || !raw.trim()) invalid();
    const s=notation(raw).trim().replace(/([A-Za-z])([0-9])/g,(token,letter,digit)=>{
      const name=letter+'₀₁₂₃₄₅₆₇₈₉'[Number(digit)];
      return spec.parameters.includes(name)?name:token;
    });
    const tokens=s.match(/sqrt|abs|cis|sin|cos|tan|[0-9]+(?:[.][0-9]+)?|[.][0-9]+|[a-zA-Zα-ω][₀-₉]?|[^\s]/gu) || [];
    const variables=spec.parameters;
    let i=0;
    const eat=t=>tokens[i]===t && (++i,true);
    const starts=t=> t==='(' || variables.includes(t) || t==='π' || (spec.complex && t==='i') || spec.functions?.includes(t) || /^(sqrt|abs|cis|sin|cos|tan)$/.test(t);
    function primary() {
      const t=tokens[i++];
      if (t==='(') {const x=sum(); if(!eat(')'))invalid(); return x;}
      if (/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(t)) return decimal(t);
      if (variables.includes(t) || t==='π' || (t==='i' && spec.complex)) return atom(t);
      if (!/^(sqrt|abs|cis|sin|cos|tan)$/.test(t) && !spec.functions?.includes(t)) invalid();
      let exponent=1;
      if(eat('^')) exponent=Number(tokens[i++]);
      const bare=tokens[i]!=='(';
      let arg=primary();
      // Standard written notation sin 2α and cos 3x.
      if (bare && t!=='sqrt' && Number.isFinite(numeric(arg)) && variables.includes(tokens[i])) arg=mul(arg,primary());
      return power(fn(t,arg),exponent);
    }
    function raised() {
      let x=primary();
      if(eat('°') && spec.unit!=='deg') x=divide(mul(x,atom('π')),scalar(180n));
      if(eat('^')) {
        const negative=eat('-'), t=tokens[i++];
        if(!/^\d+$/.test(t)) invalid();
        x=power(x,Number(t)*(negative?-1:1));
      }
      return x;
    }
    function unary() {return eat('-') ? mul(scalar(-1n),unary()) : eat('+') ? unary() : raised();}
    function product() {
      let x=unary();
      for (;;) {
        if(eat('/')) x=divide(x,unary());
        else if(eat('*') || starts(tokens[i])) {
          const y=unary();
          if(vector(x) && vector(y)) invalid();
          x=mul(x,y);
        }
        else return x;
      }
    }
    function sum() {
      let x=product();
      while(tokens[i]==='+' || tokens[i]==='-') {
        const sign=tokens[i++]==='+'?1n:-1n, y=product();
        if(x.n.size && y.n.size && vector(x)!==vector(y)) invalid();
        x=add(x,y,sign);
      }
      return x;
    }
    const out=sum(); if(i!==tokens.length)invalid(); return out;
  }
  // Reduce even powers of radicals and i after cross multiplication.
  function reduce(p) {
    let result=new Map();
    for(const [key,coeff] of p) {
      let term=constant(coeff);
      const factors=key.split('*').filter(Boolean);
      for(let i=0;i<factors.length;i++) {
        const id=factors[i], a=atoms[Number(id.slice(1))];
        const square=a.name==='i'?-1n:a.name==='sqrt'?integer(a.arg):null;
        if(id===factors[i+1] && square!==null) {
          term=times(term,constant(square)); i++;
        } else if(expandAngles && id===factors[i+1] && a.name==='sin') {
          const cos=atom('cos',a.arg).n;
          term=times(term,plus(one,times(cos,cos),-1n)); i++;
        } else term=times(term,new Map([[id,1n]]));
      }
      result=plus(result,term);
    }
    return result;
  }
  // On a rounded length or area only its scalar coefficient is approximate.
  // Keep the power of the free parameter symbolic throughout the comparison.
  function coefficients(p, parameter) {
    const result=new Map();
    for(const [key,c] of p) {
      let degree=0, value=Number(c);
      for(const factor of key.split('*').filter(Boolean)) {
        const a=atoms[Number(factor.slice(1))];
        if(a.name===parameter) { degree++; continue; }
        if(a.name==='π') { value*=Math.PI; continue; }
        if(!a.arg) invalid();
        const argument=coefficient(a.arg,parameter,0);
        const radians=spec.unit==='deg'?argument*Math.PI/180:argument;
        const constants={sin:()=>Math.sin(radians),cos:()=>Math.cos(radians),sqrt:()=>Math.sqrt(argument),abs:()=>Math.abs(argument)};
        if(!Object.hasOwn(constants,a.name)) invalid();
        value*=constants[a.name]();
      }
      if(!Number.isFinite(value)) invalid();
      result.set(degree,(result.get(degree)||0)+value);
    }
    return new Map([...result].filter(([,v])=>v!==0));
  }
  function coefficient(x,parameter,power) {
    const n=coefficients(x.n,parameter), d=coefficients(x.d,parameter);
    if(!n.size && d.size && power===0) return 0;
    if(n.size!==1 || d.size!==1) invalid();
    const [[nd,nv]]=n, [[dd,dv]]=d;
    if(nd-dd!==power || !Number.isFinite(nv/dv)) invalid();
    return nv/dv;
  }
  function rootReduced(p) {
    p=reduce(p);
    // A square root can itself contain earlier radicals. Process outer roots
    // first and clear their known denominators across the whole polynomial.
    for(let i=atoms.length-1;i>=0 && p.size;i--) {
      if(atoms[i].name!=='sqrt') continue;
      const id='v'+i, arg=atoms[i].arg;
      const terms=[...p].map(([key,c])=>{
        const factors=key.split('*').filter(Boolean), count=factors.filter(f=>f===id).length;
        const rest=factors.filter(f=>f!==id);
        if(count%2) rest.push(id);
        return {key:rest.sort().join('*'),c,pairs:Math.floor(count/2)};
      });
      const max=Math.max(...terms.map(t=>t.pairs));
      if(!max) continue;
      p=new Map();
      for(const t of terms) {
        let term=new Map([[t.key,t.c]]);
        for(let j=0;j<max;j++) term=times(term,j<t.pairs?arg.n:arg.d);
        p=plus(p,term);
      }
    }
    return p;
  }
  const nonnegative=p=>[...p].every(([k,c])=>{
    if(c<0n)return false;
    const odd=new Set();
    for(const id of k.split('*').filter(Boolean)) {
      const a=atoms[Number(id.slice(1))];
      if(positive.has(id) || a.name==='sqrt' || a.name==='abs') continue;
      if(odd.has(id))odd.delete(id);else odd.add(id);
    }
    return !odd.size;
  });
  function equal(a,b) {
    const left=times(a.n,b.d),right=times(b.n,a.d);
    if(!rootReduced(plus(left,right,-1n)).size) return true;
    return !spec.complex && [a.n,a.d,b.n,b.d].every(nonnegative) &&
      !rootReduced(plus(times(left,left),times(right,right),-1n)).size;
  }
  function proportional(a,b) {
    const left=reduce(times(a.n,b.d)),right=reduce(times(a.d,b.n));
    return left.size>0 && right.size>0 && signature(left)===signature(right);
  }
  return { parse, coefficient, equal, proportional, student(){author=false;} };
}

export function formulaCoefficient(spec, answer) {
  if (!spec?.rounding || typeof answer!=='string') return null;
  try {
    const c=context(spec), parameter=spec.parameters[0], power=spec.power || 1;
    const reference=c.coefficient(c.parse(spec.formula),parameter,power);
    c.student();
    const value=c.coefficient(c.parse(answer),parameter,power);
    // Preserve the precision of a decimal multiplying the requested monomial.
    const decimals=notation(answer).match(/(?:\d*\.\d+)/g) || [];
    const literal=decimals.length===1 && Number(decimals[0])===value ? decimals[0] : '';
    const places=/^\d*\.(\d+)$/.exec(literal)?.[1].length;
    const exact=Math.abs(reference-value)<=32*Number.EPSILON*Math.max(1,Math.abs(reference));
    if (exact) return String(value);
    return places>=spec.rounding.min && Math.abs(value-reference)<=10**-places+1e-14 ? literal : null;
  } catch {return null;}
}

export function equivalentExpression(spec, answer) {
  try {
    if (!Array.isArray(spec.parameters) || !spec.parameters.length || typeof answer!=='string') return false;
    const sides=answer.trim().split('=');
    if (spec.equation) {
      const model=spec.formula.split('=');
      if(sides.length!==2 || model.length!==2) return false;
      const c=context(spec), difference=pair=>add(c.parse(pair[0]),c.parse(pair[1]),-1n);
      const expected=difference(model);
      c.student();
      return c.proportional(expected,difference(sides));
    }
    if (sides.length>2 || (sides.length===2 && (!spec.quantity || sides[0].trim()!==spec.quantity))) return false;
    if (spec.rounding) return formulaCoefficient(spec,sides.at(-1))!==null;
    return [false,true].some(expand=>{
      try {
        const c=context(spec,expand);
        const targets=[spec.formula,...(spec.equivalents || [])].map(x=>c.parse(x));
        c.student();
        const entered=c.parse(sides.at(-1));
        return targets.some(x=>c.equal(x,entered));
      } catch {return false;}
    });
  } catch { return false; }
}
