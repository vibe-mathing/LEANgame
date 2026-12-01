// Arithmetic entered by a student or supplied as an exact answer by an author.
// Trig functions use radians. The explicit d variants use degrees.
const rad = x => x * Math.PI / 180;
const deg = x => x * 180 / Math.PI;
const tangent = x => Math.abs(Math.cos(x)) <= Number.EPSILON ? NaN : Math.tan(x);
const functions = {
  sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, exp: Math.exp,
  sin: Math.sin, cos: Math.cos, tan: tangent,
  asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sind: x => Math.sin(rad(x)), cosd: x => Math.cos(rad(x)), tand: x => tangent(rad(x)),
  asind: x => deg(Math.asin(x)), acosd: x => deg(Math.acos(x)), atand: x => deg(Math.atan(x)), rad, deg,
};

// A single grammar for numeric previews and the syntax sent to the Lean kernel.
function parse(source, angleUnit, syntax, variables=false) {
  const call=(op,x)=>syntax ? [op,x] : functions[op](x);
  const binary=(op,x,y)=>syntax ? [op,x,y] :
    op==='+' ? x+y : op==='-' ? x-y : op==='*' ? x*y : op==='/' ? x/y : x**y;
  const valid=x=>syntax || Number.isFinite(x);
  const s = String(source).trim().toLowerCase().replace(/[−–]/g, '-').replace(/[×·⋅]/g, '*')
    .replace(/÷/g, '/').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/²/g, '^2')
    .replace(/³/g, '^3').replace(/,/g, '.')
    .replace(/(sin|cos|tan)⁻¹(?=\s*\()/g, (_, fn) => 'a' + fn + (angleUnit === 'deg' ? 'd' : ''));
  if (!s.length || s.length > (variables ? 450 : 180)) return NaN;
  const tokens = s.match(/#\d+|(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[a-z]+|[^\s]/g) || [];
  let i = 0;
  function atom() {
    const token = tokens[i++];
    if (variables && /^#\d+$/.test(token)) return ['var',Number(token.slice(1))];
    if (token === '(') {
      const result = sum();
      if (tokens[i++] !== ')') throw new Error();
      return result;
    }
    if (token === 'pi') return syntax ? token : Math.PI;
    if (token === 'e') return syntax ? token : Math.E;
    if (['sin','cos','tan'].includes(token) && tokens[i] === '(') {
      i++;
      const argument = sum();
      const degrees = tokens[i] === '°' || tokens[i] === 'º';
      if (degrees) i++;
      if (tokens[i++] !== ')') throw new Error();
      return call(token+(degrees?'d':''),argument);
    }
    if (Object.hasOwn(functions, token)) {
      const result = call(token,atom());
      if (!valid(result)) throw new Error();
      return result;
    }
    if (token && /^(?:\d|\.\d)/.test(token)) return syntax ? token : Number(token);
    throw new Error();
  }
  function power() {
    let x = atom();
    if (tokens[i] === '^') { i++; x=binary('^',x,unary()); }
    if (!valid(x)) throw new Error();
    return x;
  }
  function unary() {
    if (tokens[i] === '-') { i++; const x=unary(); return syntax ? ['neg',x] : -x; }
    if (tokens[i] === '+') { i++; return unary(); }
    return power();
  }
  function product() {
    let x = unary();
    while (i < tokens.length) {
      const op = tokens[i];
      if (op === '*' || op === '/') { i++; x=binary(op,x,unary()); }
      else if (op === '(' || op === 'pi' || op === 'e' || Object.hasOwn(functions, op) || (variables && op.startsWith('#'))) x=binary('*',x,unary());
      else break;
      if (!valid(x)) throw new Error();
    }
    return x;
  }
  function sum() {
    let x = product();
    while (tokens[i] === '+' || tokens[i] === '-') {
      const op = tokens[i++], y = product();
      x=binary(op,x,y);
    }
    return x;
  }
  try {
    const result = sum();
    return i === tokens.length && valid(result) ? result : NaN;
  } catch { return NaN; }
}

export const numberValue=(source,angleUnit='rad')=>parse(source,angleUnit,false);
export const numberSyntax=source=>parse(source,'rad',true);
export const variableSyntax=source=>parse(source,'rad',true,true);
