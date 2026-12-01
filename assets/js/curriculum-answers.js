import { rational, add, mul } from './analytic-math.js';
import { exactSquareRoot, graphCoefficients, matchesAnswer, matchesLinearInequality } from './analytic-answer.js?v=workbook-sequence-1';
import { equivalentExpression } from './parameter-formula.js';
import { numberSyntax, numberValue } from './numeric-expression.js';
import { correct as checkNumericStep } from './trig-practice-model.js';

const fail = () => {
  throw Error('unsupported');
};
const negative = (f) => [-f[0], f[1]];
const divide = (a, b) => mul(a, rational(b[1], b[0]));
const equal = (a, b) => a[0] === b[0] && a[1] === b[1];
const compare = (a, b) => Math.sign(Number(a[0] * b[1] - b[0] * a[1]));
function decimal(token) {
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(token) || token.length > 32) return fail();
  return rational(BigInt(token.replace('.', '')), 10n ** BigInt(token.split('.')[1]?.length || 0));
}
function squareRoot(q) {
  const a = exactSquareRoot(q[0]),
    b = exactSquareRoot(q[1]);
  if (a === null || b === null) return fail();
  return [a, b];
}
// Signed square roots of positive rationals, optionally times an integral power of pi.
function scalar(sign, square, p = 0) {
  if (square[0] === 0n) return { sign: 0, q: [0n, 1n], p: 0 };
  if (square[0] < 0n || Math.abs(p) > 20 || square.some((n) => n.toString(2).length > 2048)) return fail();
  return { sign, q: square, p };
}
function fromFraction(q) {
  return scalar(compare(q, [0n, 1n]), mul(q, q));
}
function toFraction(x) {
  if (x.p) return fail();
  const r = squareRoot(x.q);
  return x.sign < 0 ? negative(r) : r;
}
function times(a, b) {
  return scalar(a.sign * b.sign, mul(a.q, b.q), a.p + b.p);
}
function combine(a, b) {
  if (!a.sign) return b;
  if (!b.sign) return a;
  if (a.p !== b.p) return fail();
  const ratio = squareRoot(divide(b.q, a.q));
  return times(a, fromFraction(add([1n, 1n], a.sign === b.sign ? ratio : negative(ratio))));
}
function exact(input) {
  const source = String(input).trim().replace(/½/g, '(1/2)').replace(/¼/g, '(1/4)').replace(/¾/g, '(3/4)');
  const tree = numberSyntax(source);
  function read(t) {
    if (typeof t === 'string') return t === 'pi' ? scalar(1, [1n, 1n], 1) : fromFraction(decimal(t));
    if (!Array.isArray(t)) return fail();
    const [op, l, r] = t,
      a = read(l);
    if (op === 'neg') return { ...a, sign: -a.sign };
    if (op === 'sqrt') {
      if (a.sign < 0 || a.p % 2) return fail();
      return scalar(a.sign, squareRoot(a.q), a.p / 2);
    }
    const b = read(r);
    if (op === '+') return combine(a, b);
    if (op === '-') return combine(a, { ...b, sign: -b.sign });
    if (op === '*') return times(a, b);
    if (op === '/') return scalar(a.sign * b.sign, divide(a.q, b.q), a.p - b.p);
    if (op === '^') {
      const [k, d] = toFraction(b);
      if (d !== 1n || k > 20n || k < -20n || (!a.sign && k <= 0n)) return fail();
      let f = [1n, 1n];
      for (let i = 0n; i < (k < 0n ? -k : k); i++) f = mul(f, a.q);
      return scalar(
        k === 0n ? 1 : k % 2n === 0n ? Math.abs(a.sign) : a.sign,
        k < 0n ? divide([1n, 1n], f) : f,
        Number(k) * a.p,
      );
    }
    return fail();
  }
  return read(tree);
}
function numOK(input, target, minPlaces = null) {
  const actual = exact(input),
    wanted = exact(target);
  if (actual.sign === wanted.sign && actual.p === wanted.p && equal(actual.q, wanted.q)) return true;
  if (minPlaces === null) return false;
  const m = String(input)
    .trim()
    .replace(',', '.')
    .match(/^[+\-−]?\d*\.(\d+)$/);
  if (!m || m[1].length < minPlaces) return false;
  const delta = rational(1n, 10n ** BigInt(m[1].length));
  const value = toFraction(actual);
  const bounds = [add(value, negative(delta)), add(value, delta)];
  if (!wanted.p) {
    // Compare the signed radical directly with each rational bound.
    const cmp = (bound) => {
      const other = fromFraction(bound);
      return wanted.sign === other.sign ? wanted.sign * compare(wanted.q, other.q) : wanted.sign - other.sign;
    };
    return cmp(bounds[0]) >= 0 && cmp(bounds[1]) <= 0;
  }
  // The curriculum uses π and π/4. Enclose π more tightly than any accepted decimal.
  if (wanted.p !== 1) return false;
  const piLow = rational(314159265358979323846264338327950288419716939937510n, 10n ** 50n);
  const piHigh = add(piLow, rational(1n, 10n ** 50n));
  const coefficient = toFraction({ ...wanted, p: 0 });
  const [low, high] = (wanted.sign < 0 ? [piHigh, piLow] : [piLow, piHigh]).map((x) => mul(x, coefficient));
  return compare(low, bounds[0]) >= 0 && compare(high, bounds[1]) <= 0;
}
function list(input) {
  const s = input
    .trim()
    .replace(/^\s*\[([^\[\]]+)\]\s*$/, '$1')
    .replace(/^\s*\{([^{}]+)\}\s*$/, '$1')
    .replace(/^\(([^()]*(?:;|,)[^()]*)\)$/, '$1');
  return s.split(s.includes(';') ? ';' : ',').map((x) => x.trim());
}
function span(input) {
  const s = input.trim().replace(/∞/g, 'inf').replace(/−/g, '-').replace(/\s/g, '').toLowerCase();
  const m = s.match(/^([[(])([^,;]+)[,;]([^,;]+)([\])])$/);
  if (m) return m.slice(1);
  const tokens = s
    .replaceAll('≤', '<=')
    .replaceAll('≥', '>=')
    .split(/(<=|>=|<|>)/);
  if (tokens.length !== 3 && tokens.length !== 5) return fail();
  const v = tokens.findIndex((x, i) => i % 2 === 0 && /^[a-z]$/.test(x));
  if (v < 0 || (tokens.length === 5 && v !== 2)) return fail();
  let low, high;
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i],
      left = v === i - 1,
      value = tokens[left ? i + 1 : i - 1];
    if ((op[0] === '>') === left) {
      if (low) return fail();
      low = [op.endsWith('=') ? '[' : '(', value];
    } else {
      if (high) return fail();
      high = [value, op.endsWith('=') ? ']' : ')'];
    }
  }
  return [...(low || ['(', '-inf']), ...(high || ['inf', ')'])];
}
function quantity(input) {
  return toFraction(exact(input));
}
function defaultPrecision(target) {
  const value = exact(target);
  return value.p || value.q[1] !== 1n || exactSquareRoot(value.q[0]) === null ? 2 : null;
}
function fieldResult(f, raw) {
  const text = raw.trim(),
    { type, answer } = f;
  if (!text) return 'empty';
  try {
    let ok;
    if (['num', 'round'].includes(type)) {
      const [digits, value] = type === 'round' ? answer.split(':') : [null, answer];
      const precision = digits === null ? defaultPrecision(value) : Number(digits);
      ok = numOK(text, value, precision);
      if (!ok && numberValue(value) !== 0 && numOK(text, '-(' + value + ')')) return 'sign';
    } else if (type === 'real') {
      ok = checkNumericStep({ type: 'rounded', value: answer }, [text]);
    } else if (type === 'estimate') {
      ok = answer.split(';').some((target) => numOK(text, target, 2));
    } else if (['percent', 'prob', 'table', 'tablepct'].includes(type)) {
      const percentField = type === 'percent' || type === 'tablepct',
        hasPct = text.endsWith('%');
      const value = (hasPct ? text.slice(0, -1) : text).trim();
      const candidates = answer.split(';');
      if (type === 'prob' || type === 'table') {
        const q = quantity(value);
        if (!hasPct && compare(q, [1n, 1n]) > 0 && candidates.some((t) => numOK(value, '(' + t + ')*100', 1)))
          return 'percentUnit';
        if (compare(q, [0n, 1n]) < 0 || compare(q, [hasPct ? 100n : 1n, 1n]) > 0) return 'wrong';
      }
      ok = candidates.some((target) =>
        numOK(
          value,
          hasPct && !percentField ? '(' + target + ')*100' : target,
          percentField || hasPct ? 1 : type === 'table' ? 3 : 2,
        ),
      );
    } else if (type === 'set' || type === 'ordered') {
      const got = list(text),
        want = answer.split(';');
      if (got.length !== want.length) return 'count';
      const same = (v, w) => numOK(v, w, defaultPrecision(w));
      if (type === 'set' && got.some((v, i) => got.slice(0, i).some((w) => numOK(v, w)))) return 'repeat';
      const inOrder = want.every((v, i) => same(got[i], v));
      if (inOrder) return 'ok';
      const rest = got.slice();
      const unordered = want.every((v) => {
        const i = rest.findIndex((g) => same(g, v));
        if (i < 0) return false;
        rest.splice(i, 1);
        return true;
      });
      if (type === 'ordered' && unordered) return 'order';
      ok = type === 'set' && unordered;
    } else if (type === 'interval') {
      const [l, lo, hi, r] = span(text),
        [a, start, end, b] = span(answer);
      const endpoint = (x, y) => (y.includes('inf') ? x === y : numOK(x, y));
      if (!endpoint(lo, start) || !endpoint(hi, end)) return 'wrong';
      const leftOK = l === a || f.allowBoundary?.includes('left'),
        rightOK = r === b || f.allowBoundary?.includes('right');
      return leftOK && rightOK ? 'ok' : 'boundary';
    } else if (type === 'ineq') {
      ok = matchesLinearInequality(answer, text);
    } else if (type === 'formula') {
      const [variables, formula] = answer.split(':');
      ok = equivalentExpression({parameters: variables.split(','), formula}, text);
    } else if (type === 'eq' || type === 'poly') {
      let source = text,
        reference = answer;
      if (type === 'poly') {
        const [v, expr] = answer.split(':');
        const rename = (s) => {
          if (/[A-Za-z]/g.test(s.replaceAll(v, ''))) return fail();
          return s.replaceAll(v, 'x');
        };
        source = 'y=' + rename(text);
        reference = 'y=' + rename(expr);
      }
      // The shared graph parser rejects unsupported syntax and uses rational polynomial coefficients.
      graphCoefficients(source);
      ok = matchesAnswer({ answer: reference }, source);
    } else if (type === 'angle') {
      const difference = add(quantity(text.replace(/°$/, '')), negative(quantity(answer)));
      ok = difference[0] % (360n * difference[1]) === 0n;
    } else if (type === 'time') {
      const m = text.match(/^(\d{1,2}):([0-5]\d)$/);
      if (!m || +m[1] > 23) return 'syntax';
      const [h, min] = answer.split(':').map(Number);
      ok = Number(m[1]) === h && Number(m[2]) === min;
    } else if (type === 'choices') ok = text === answer.split(':')[1];
    else if (type === 'binary') ok = text === answer;
    else if (type === 'data') return 'pending';
    else return fail();
    return ok ? 'ok' : 'wrong';
  } catch {
    return 'syntax';
  }
}
function witness(which, inputs) {
  const series = (s) => list(s).map(quantity);
  const sum = (xs) => xs.reduce(add, [0n, 1n]);
  const mean = (xs) => divide(sum(xs), [BigInt(xs.length), 1n]);
  const median = (xs) => {
    const s = xs.slice().sort(compare),
      i = s.length >> 1;
    return s.length % 2 ? s[i] : mean([s[i - 1], s[i]]);
  };
  const plan = (s, size) => {
    const a = series(s);
    if (a.length !== size || a.some(([n, d]) => d !== 1n || n < 0n || n > 1000n)) return fail();
    return a.map((q) => Number(q[0]));
  };
  const total = (a) => a.reduce((x, y) => x + y, 0);
  if (which === 'median') {
    const a = series(inputs[0]);
    if (a.length > 100) return fail();
    const b = quantity(inputs[1]);
    return compare(b, mean(a)) > 0 && compare(median([...a, b]), median(a)) <= 0;
  }
  if (which === 'plans') {
    const [a, b] = inputs.map((s) => plan(s, 4));
    return (
      [a, b].every((p) => Math.max(p[0], p[2]) === 2 && Math.max(p[1], p[3]) === 1) && total(a) !== total(b)
    );
  }
  if (which === 'building') {
    const p = plan(inputs[1], 6);
    return total(p) === 12 && [2, 3, 1].every((n, i) => Math.max(p[i], p[i + 3]) === n);
  }
  if (which === 'angles') {
    const [a, b] = inputs.map(quantity);
    return (
      [a, b].every((x) => compare(x, [0n, 1n]) > 0 && compare(x, [180n, 1n]) < 0) &&
      !equal(a, b) &&
      equal(add(a, b), [180n, 1n])
    );
  }
  if (which === 'integral') {
    const q = series(inputs[0]);
    if (q.length !== 3) return fail();
    const [a, b, c] = q;
    return (
      !sum([divide(a, [3n, 1n]), divide(b, [2n, 1n]), c])[0] &&
      sum([divide(a, [4n, 1n]), divide(b, [2n, 1n]), c])[0] !== 0n
    );
  }
  return fail();
}
export function assess(row, inputs) {
  const flags = row.fields.map((f, i) => fieldResult(f, inputs[i] || ''));
  if (row.custom && flags.every((x) => x === 'pending' || x === 'ok')) {
    let mark;
    try {
      mark = witness(row.custom, inputs) ? 'ok' : 'witness';
    } catch {
      mark = 'syntax';
    }
    flags.forEach((x, i) => {
      if (x === 'pending') flags[i] = mark;
    });
  }
  return { flags, success: flags.length > 0 && flags.every((x) => x === 'ok') };
}
