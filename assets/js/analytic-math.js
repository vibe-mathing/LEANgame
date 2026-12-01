// Exact affine expressions a*x+b*y+c. No rounding, sampling or execution of input.
const abs = n => n < 0n ? -n : n;
function gcd(a, b) { return b ? gcd(b, a % b) : abs(a); }
export function rational(n, d = 1n) {
  if (!d) throw Error('division by zero');
  const g = gcd(n, d) * (d < 0n ? -1n : 1n);
  return [n / g, d / g];
}
const zero = [0n, 1n], one = [1n, 1n];
export const add = ([a,b], [c,d]) => rational(a*d+b*c, b*d);
export const mul = ([a,b], [c,d]) => rational(a*c, b*d);
const scale = (p, r) => p.map(k => mul(k, r));
const constant = p => !p[0][0] && !p[1][0];
const minus = [-1n,1n];

export function normalize(s) {
  return String(s).normalize('NFC').replace(/[\s\u200e\u200f]/g,'').replace(/[−–]/g,'-')
    .replace(/[×·]/g,'*').replace(/½/g,'(1/2)').replace(/ℓ/g,'l').toLowerCase();
}
function expression(input) {
  if (!input.length || input.length > 120) throw Error('length');
  const tokens = input.match(/\d+(?:\.\d+)?|[xy()+*/-]/g) || [];
  if (tokens.join('') !== input) throw Error('token');
  let i=0;
  function atom() {
    const t=tokens[i++];
    if (t==='-') return scale(atom(),minus);
    if (t==='+') return atom();
    if (t==='(') { const v=sum(); if(tokens[i++]!==')') throw Error('parenthesis'); return v; }
    if (t==='x') return [one,zero,zero];
    if (t==='y') return [zero,one,zero];
    if (!t || !/^\d/.test(t)) throw Error('number');
    return [zero,zero,rational(BigInt(t.replace('.','')),10n**BigInt((t.split('.')[1] || '').length))];
  }
  function product() {
    let a=atom();
    while (i<tokens.length && !['+', '-', ')'].includes(tokens[i])) {
      const op=tokens[i];
      if (op==='*' || op==='/') i++;
      const b=atom();
      if (op==='/') {
        if (!constant(b)) throw Error('variable divisor');
        a=scale(a,rational(b[2][1],b[2][0]));
      } else if (constant(a)) a=scale(b,a[2]);
      else if (constant(b)) a=scale(a,b[2]);
      else throw Error('nonlinear');
    }
    return a;
  }
  function sum() {
    let a=product();
    while (tokens[i]==='+' || tokens[i]==='-') {
      const op=tokens[i++], b=product();
      a=a.map((k,j)=>add(k,op==='-' ? mul(b[j],minus) : b[j]));
    }
    return a;
  }
  const value=sum();
  if (i!==tokens.length) throw Error('extra input');
  return value;
}
export function affineExpression(input) {
  return expression(normalize(input));
}
export function scalarEquals(input,n,d=1) {
  try {
    const p=expression(normalize(input));
    return constant(p) && p[2][0]*BigInt(d)===BigInt(n)*p[2][1];
  } catch { return false; }
}
export function sameLine(input, coefficients) {
  try {
    const sides=normalize(input).split('=');
    if (sides.length!==2) return false;
    const left=expression(sides[0]),right=expression(sides[1]);
    const p=left.map((k,j)=>add(k,mul(right[j],minus)));
    const i=p.findIndex(([n],j)=>j<2 && n!==0n);
    const c=coefficients.map(BigInt);
    return i>=0 && c[i]!==0n && p.every(([n,d],j)=>n*p[i][1]*c[i]===p[i][0]*d*c[j]);
  } catch { return false; }
}
export function fraction(n,d=1) {
  const [a,b]=rational(BigInt(n),BigInt(d));
  return b===1n ? String(a) : a+'/'+b;
}
