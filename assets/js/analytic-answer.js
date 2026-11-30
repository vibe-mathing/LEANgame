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
function root(n) {
  if (n < 0n) throw Error('negative square root');
  if (n < 2n) return n;
  let a=n, b=(n+1n)/2n;
  while (b<a) { a=b; b=(a+n/a)/2n; }
  if (a*a!==n) throw Error('irrational root');
  return a;
}
function polynomial(source) {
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
      const p=atom();
      if (!isScalar(p)) throw Error('variable radicand');
      return term(0,rational(root(p[0][0]),root(p[0][1])));
    }
    if (t==='x' || t==='y') return term(t==='x'?1:2,rational(1n));
    if (!t || !/^[\d.]/.test(t)) throw Error('number');
    return term(0,rational(BigInt(t.replace('.','')),10n**BigInt(t.split('.')[1]?.length || 0)));
  }
  function signed() {
    if (tokens[i]==='+') { i++; return signed(); }
    if (tokens[i]==='-') { i++; return scale(signed(),rational(-1n)); }
    let p=atom();
    if (tokens[i]==='^') {
      if (tokens[++i]!=='2') throw Error('power');
      i++; p=product(p,p);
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
      if (op==='/') {
        if (!isScalar(b)) throw Error('variable divisor');
        p=scale(p,rational(b[0][1],b[0][0]));
      } else p=product(p,b);
    }
    return p;
  }
  function sum() {
    let p=factors();
    while (tokens[i]==='+' || tokens[i]==='-') {
      const op=tokens[i++], b=factors();
      p=plus(p,op==='+'?b:scale(b,rational(-1n)));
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
  return s.replace(/\)\s*,\s*\(/g,');(').split(/[;&\n]/).map(x=>x.trim());
}
export function matchesAnswer(step, input) {
  try {
    if (typeof input!=='string' || input.length>360) return false;
    let s=input.trim();
    // The named quantity is printed beside the input. Accept it again in the answer.
    if (typeof step.label==='string' && !step.answer.includes('=')) {
      const quantity=text=>normalize(text).replaceAll('_','').replaceAll('²','^2');
      const name=quantity(step.label);
      const expr=quantity(s);
      if (expr.startsWith(name+'=')) s=expr.slice(name.length+1);
      else if (step.answer.startsWith('(') && expr.startsWith(name+'(')) s=expr.slice(name.length);
    }
    const wanted=parts(step.answer).map(itemKey).sort(), got=parts(s).map(itemKey).sort();
    return got.length===wanted.length && got.every((v,i)=>v===wanted[i]);
  } catch { return false; }
}
