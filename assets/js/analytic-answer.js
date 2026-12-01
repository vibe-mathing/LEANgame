import { normalize, rational, add, mul } from './analytic-math.js?v=analytic-bank-1';

// Coefficients of 1, x, y, x², xy and y². All grading uses rational arithmetic.
const exponents = [[0,0],[1,0],[0,1],[2,0],[1,1],[0,2]];
const empty = () => exponents.map(() => rational(0n));
function term(index, value) {
  const p = empty();
  p[index] = value;
  return p;
}
const scale = (p,k) => p.map(c => mul(c,k));
const plus = (a,b) => a.map((c,i) => add(c,b[i]));
const isScalar = p => p.slice(1).every(([n]) => n === 0n);
function product(a,b) {
  const result = empty();
  a.forEach(([n,d],i) => {
    if (!n) return;
    b.forEach(([m,e],j) => {
      if (!m) return;
      const x=exponents[i][0]+exponents[j][0], y=exponents[i][1]+exponents[j][1];
      const k=exponents.findIndex(([u,v]) => u===x && v===y);
      if (k < 0) throw Error('degree');
      result[k]=add(result[k],rational(n*m,d*e));
    });
  });
  return result;
}
export function exactSquareRoot(n) {
  if (n < 0n) return null;
  if (n < 2n) return n;
  let a=n, b=(n+1n)/2n;
  while (b<a) { a=b; b=(a+n/a)/2n; }
  return a*a===n ? a : null;
}
const coefficients = {
  number: (n,d) => term(0,rational(n,d)),
  variable: t => term(t==='x'?1:2,rational(1n)),
  sqrt(p) {
    if (!isScalar(p)) throw Error('variable radicand');
    const [n,d]=p[0].map(exactSquareRoot);
    if (n===null || d===null) throw Error('non-rational square root');
    return term(0,rational(n,d));
  },
  divide(p,b) {
    if (!isScalar(b)) throw Error('variable divisor');
    return scale(p,rational(b[0][1],b[0][0]));
  },
  square:p=>product(p,p), negate:p=>scale(p,rational(-1n)), plus, product
};
// Emit the parsed expression before doing any algebra. Only decimal integer
// tokens reach Lean literals; none of the student's source is Lean code.
const leanSyntax = {
  number:(n,d)=>d===1n?`(.n ${n})`:`(.n (${n}/${d}))`,
  variable:t=>t==='x'?'.x':'.y',
  sqrt:a=>`(.root ${a})`, square:a=>`(.square ${a})`, negate:a=>`(.neg ${a})`,
  divide:(a,b)=>`(.div ${a} ${b})`, product:(a,b)=>`(.mul ${a} ${b})`, plus:(a,b)=>`(.add ${a} ${b})`
};
function polynomial(source,ops=coefficients) {
  const s=normalize(source).replaceAll('²','^2').replaceAll('√','sqrt').replaceAll('⅔','(2/3)').replaceAll('¾','(3/4)').replaceAll('÷','/');
  if (!s || s.length>160) throw Error('length');
  const tokens=s.match(/\d+(?:\.\d+)?|\.\d+|sqrt|[()+*/^xy-]/g) || [];
  if (tokens.join('')!==s) throw Error('token');
  let i=0;
  function atom() {
    const t=tokens[i++];
    if (t==='(') {
      const p=sum();
      if (tokens[i++]!==')') throw Error('parenthesis');
      return p;
    }
    if (t==='sqrt') {
      return ops.sqrt(atom());
    }
    if (t==='x' || t==='y') return ops.variable(t);
    if (!t || !/^[\d.]/.test(t)) throw Error('number');
    return ops.number(BigInt(t.replace('.','')),10n**BigInt(t.split('.')[1]?.length || 0));
  }
  function signed() {
    if (tokens[i]==='+') { i++; return signed(); }
    if (tokens[i]==='-') { i++; return ops.negate(signed()); }
    let p=atom();
    if (tokens[i]==='^') {
      if (tokens[++i]!=='2') throw Error('power');
      i++; p=ops.square(p);
    }
    return p;
  }
  function factors() {
    let p=signed();
    while (i<tokens.length && !['+', '-', ')'].includes(tokens[i])) {
      const op=tokens[i];
      if (/^[\d.]/.test(op) && /^[\d.]/.test(tokens[i-1])) throw Error('adjacent numerals');
      if (op==='/' || op==='*') i++;
      const b=signed();
      p=op==='/' ? ops.divide(p,b) : ops.product(p,b);
    }
    return p;
  }
  function sum() {
    let p=factors();
    while (tokens[i]==='+' || tokens[i]==='-') {
      const op=tokens[i++], b=factors();
      p=ops.plus(p,op==='+'?b:ops.negate(b));
    }
    return p;
  }
  const p=sum();
  if(i!==tokens.length) throw Error('trailing input');
  return p;
}
function equation(s) {
  const halves=s.split('=');
  if (halves.length!==2) throw Error('equation');
  const p=plus(polynomial(halves[0]),scale(polynomial(halves[1]),rational(-1n)));
  const leading=p.slice(1).find(([n])=>n!==0n);
  if (!leading) throw Error('constant equation');
  return scale(p,rational(leading[1],leading[0]));
}
export function graphCoefficients(s) {
  return equation(s).map(([n,d])=>Number(n)/Number(d));
}
// Orient every inequality as a residual that is positive or zero on the allowed side.
export function inequalityParts(text) {
  const parts=text.trim().replace(/≤/g,'<=').replace(/≥/g,'>=').split(/(<=|>=|<|>)/);
  if(parts.length!==3 || !parts[0].trim() || !parts[2].trim()) throw Error('inequality');
  const [left,op,right]=parts;
  return {residual:op[0]==='>' ? '('+left+')-('+right+')' : '('+right+')-('+left+')',strict:op.length===1};
}
export function matchesLinearInequality(target,input) {
  const a=inequalityParts(target), b=inequalityParts(input);
  if(a.strict!==b.strict)return false;
  const p=polynomial(a.residual), q=polynomial(b.residual);
  const pivot=p.findIndex(([n],i)=>i>0 && n!==0n);
  if(pivot<0 || p.slice(3).some(([n])=>n!==0n) || p[pivot][0]*q[pivot][0]<=0n)return false;
  return p.every((v,i)=>{
    const [x,xd]=mul(v,q[pivot]), [y,yd]=mul(q[i],p[pivot]);
    return x===y && xd===yd;
  });
}
function scalarKey(s) {
  const p=polynomial(s);
  if (!isScalar(p)) throw Error('scalar');
  return p[0].join('/');
}
function itemKey(s) {
  if (s.includes('=')) return 'e:'+equation(s).map(k=>k.join('/')).join(',');
  const point=s.match(/^\((.+),(.+)\)$/);
  if (point) return 'p:'+scalarKey(point[1])+','+scalarKey(point[2]);
  return 'n:'+scalarKey(s);
}
function parts(s) {
  let depth=0, start=0;
  const items=[];
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(c==='(')depth++;
    if(c===')')depth--;
    if(c===';' || c==='&' || c==='\n' || (c===',' && depth===0)){
      items.push(s.slice(start,i).trim());
      start=i+1;
    }
  }
  return [...items,s.slice(start).trim()];
}
function answerParts(step,input) {
    if (typeof input!=='string' || input.length>360) throw Error('length');
    let s=input.trim();
    // The named quantity is printed beside the input. Accept it again in the answer.
    if (typeof step.label==='string' && !step.answer.includes('=')) {
      const quantity=text=>normalize(text).replaceAll('_','').replaceAll('²','^2');
      const name=quantity(step.label);
      const expr=quantity(s);
      if (expr.startsWith(name+'=')) s=expr.slice(name.length+1);
      else if (step.answer.startsWith('(') && expr.startsWith(name+'(')) s=expr.slice(name.length);
    }
    return parts(s);
}
export function pointCoordinates(step,input) {
  try {
    const values=answerParts(step,input);
    const pair=values.length === 1 && /^\((.+),(.+)\)$/.exec(values[0]);
    return pair ? [scalarKey(pair[1]),scalarKey(pair[2])] : null;
  } catch { return null; }
}
export function leanInputs(step,input) {
  const expr=s=>polynomial(s,leanSyntax);
  return answerParts(step,input).map(s=>{
    if(s.includes('=')){
      const sides=s.split('=');
      if(sides.length!==2)throw Error('equation');
      return `(.equation ${expr(sides[0])} ${expr(sides[1])})`;
    }
    const point=s.match(/^\((.+),(.+)\)$/);
    return point?`(.point ${expr(point[1])} ${expr(point[2])})`:`(.number ${expr(s)})`;
  });
}
export function matchesAnswer(step, input) {
  try {
    const wanted=parts(step.answer).map(itemKey).sort(), got=answerParts(step,input).map(itemKey).sort();
    return got.length===wanted.length && got.every((v,i)=>v===wanted[i]);
  } catch { return false; }
}
