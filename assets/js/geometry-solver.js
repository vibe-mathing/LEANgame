import * as geo from './geo.js';
import * as algebra from './algebra.js';
import { rational, add as addRational, mul, affineExpression } from './analytic-math.js';
import { groundRules } from './geometry-search-rules.js';
import { directRules } from './geometry-direct-rules.js';

const stopped = Symbol('search limit');
const unique = (xs) => [...new Set(xs)];
const measurable = (c) => c?.type === 'eq' || c?.type === 'ineq';
function keyOf(c) {
  if (!measurable(c)) return geo.claimKey(c);
  const terms = [...geo.eqVec(c)].sort(([a], [b]) => a.localeCompare(b));
  if (!terms.length && c.left && c.right) return geo.exactFact(geo, c) + '|' + geo.termKey(c.left);
  const sign = c.type === 'eq' && terms[0]?.[1] < 0 ? -1 : 1;
  return geo.exactFact(geo, c) + '|' + terms.map(([k, v]) => k + '=' + sign * v).join('|');
}

// Verify linear combinations over the exact integer coefficients used by the
// curriculum certificate encoder. In particular, 1 and 1.0000000001 differ.
function integerVector(c, text) {
  const sides = (text || '').split('=');
  const fractions = sides.map((s) => s.replace(/[\s°]/g, '').match(/^(-?\d+)\/(\d+)$/));
  if (fractions.some(Boolean)) {
    const terms = new Map();
    function decimal(v) {
      const [digits, power = '0'] = String(v).split('e');
      const exp = Number(power) - (digits.split('.')[1]?.length || 0);
      const n = BigInt(digits.replace('.', ''));
      return exp < 0 ? rational(n, 10n ** BigInt(-exp)) : rational(n * 10n ** BigInt(exp));
    }
    for (const [i, side] of [c.L, c.R].entries()) {
      const f = fractions[i],
        sign = rational(i === 0 ? 1n : -1n);
      const constant = f ? rational(BigInt(f[1]), BigInt(f[2])) : decimal(side.k);
      const add = (k, v) => terms.set(k, addRational(terms.get(k) || [0n, 1n], mul(sign, v)));
      add('1', constant);
      for (const { t, c: co } of side.terms) add(geo.termKey(t), decimal(co));
    }
    const scale = [...terms.values()].reduce((a, [, b]) => a * b, 1n);
    return new Map([...terms].filter(([, v]) => v[0]).map(([k, [a, b]]) => [k, a * (scale / b)]));
  }
  const key = geo.exactFact(geo, c);
  if (!key || key.startsWith('reflexive:')) return new Map();
  return new Map(
    JSON.parse(key)
      .slice(1)
      .map(([k, v]) => [k, BigInt(v)]),
  );
}
function exactLinearCombination(target, cited) {
  const pivots = [];
  function reduce(v) {
    for (const [k, row] of pivots) {
      if (!v.has(k)) continue;
      const [a, b] = rational(v.get(k), row.get(k));
      for (const name of new Set([...v.keys(), ...row.keys()])) {
        const value = b * (v.get(name) || 0n) - a * (row.get(name) || 0n);
        if (value) v.set(name, value);
        else v.delete(name);
      }
    }
    return v;
  }
  for (const f of cited) {
    const v = reduce(integerVector(f.claim, f.text));
    if (v.size) pivots.push([v.keys().next().value, v]);
  }
  return !reduce(integerVector(target.claim, target.text)).size;
}

// Echelon rows also carry the input row numbers used in elimination. The
// witness is replayed and shortened before it is returned as a proof row.
class EquationBasis {
  rows = new Map();
  constructor(parameters) { this.parameters = parameters; }
  reduce(vector) {
    const v = new Map(vector),
      refs = new Set();
    for (const [pivot, b] of this.rows) {
      const scale = v.get(pivot);
      if (!scale) continue;
      for (const [k, value] of b.v) algebra.addTo(v, k, -scale * value);
      for (const n of b.refs) refs.add(n);
    }
    return { v, refs };
  }
  insert(vector, n) {
    const { v, refs } = this.reduce(vector);
    const pivot = [...v.keys()].find((k) => k !== '1' && !this.parameters?.has(k));
    if (!pivot) return;
    refs.add(n);
    this.rows.set(pivot, { v: algebra.scale(v, 1 / v.get(pivot)), refs });
  }
}

function proofFor(rows, ends) {
  const keep = new Set();
  function visit(n) {
    if (keep.has(n)) return;
    keep.add(n);
    rows[n - 1].refs.forEach(visit);
  }
  ends.forEach(visit);
  const ids = [...keep].sort((a, b) => a - b);
  const index = new Map(ids.map((n, i) => [n, i + 1]));
  return ids.map((n) => ({ ...rows[n - 1], refs: rows[n - 1].refs.map((r) => index.get(r)) }));
}

function numericText(value, angle) {
  const formatted = geo.fmtTerm({ kind: 'num', type: angle ? 'ang' : 'len', v: value });
  const answers = [formatted],
    unit = angle ? '°' : '';
  const squared = Math.round(value * value);
  if (
    value > 0 &&
    Number.isSafeInteger(squared) &&
    Math.abs(Math.sqrt(squared) - value) <= 4 * Number.EPSILON * value
  )
    answers.push('√' + squared + unit);
  // Continued fractions reconstruct a concise representation of the value
  // already obtained by elimination. Each representation still needs a proof.
  let x = Math.abs(value),
    a = 1,
    b = 0,
    c = 0,
    d = 1;
  for (let i = 0; i < 32; i++) {
    const n = Math.floor(x),
      top = n * a + c,
      bottom = n * b + d;
    if (!Number.isSafeInteger(top) || !Number.isSafeInteger(bottom) || bottom > 1000000) break;
    if (bottom && Math.abs(top / bottom - Math.abs(value)) <= 4 * Number.EPSILON * Math.abs(value)) {
      answers.push((value < 0 ? '-' : '') + top + (bottom === 1 ? '' : '/' + bottom) + unit);
      break;
    }
    [a, b, c, d] = [top, bottom, a, b];
    x = 1 / (x - n);
  }
  if (Number.isSafeInteger(value) || /^-?\d+\.\d{1,12}$/.test(String(value)))
    answers.push(String(value) + unit);
  return unique(answers);
}

// Accept the raw school question format. A goal such as "AB = ?" requests
// value discovery and does not require an answer key.
function searchFigure(input, options = {}) {
  const { stage = input.stage || 'L11', maxMs = 5000, maxWork = 2000000, extended = true } = options;
  if (!(maxMs > 0 && maxWork > 0)) return { status: 'limit', rows: [] };
  const deadline = performance.now() + maxMs;
  let work = 0;
  function tick() {
    if (++work > maxWork || ((work & 127) === 0 && performance.now() > deadline)) throw stopped;
  }
  const stats = () => ({ work, facts: rows.length, instances: instances.length });
  const goals = [input.goal, ...(input.additionalGoals || [])];
  const queries = goals.map((text) => typeof text === 'string' && text.match(/^\s*(.+?)\s*=\s*\?\s*$/)?.[1]);
  if (goals.some((s) => typeof s !== 'string' || !s.trim())) return { status: 'unsupported', rows: [] };
  const p = geo.prepareProblem(
    {
      points: input.points,
      segments: input.segments || [],
      config: input.config || [],
      givens: input.givens.map((g) => (typeof g === 'string' ? { claim: g } : { claim: g.claim })),
      pendingCollinear: input.pendingCollinear,
      allowed: input.allowed?.slice(),
      goal: queries[0] ? queries[0] + '=0' : goals[0],
      additionalGoals: goals.slice(1).map((s, i) => (queries[i + 1] ? queries[i + 1] + '=0' : s)),
    },
    stage,
  );
  const forbidden = new Set([input.proves, ...(options.excludeReasons || [])]);
  p.allowed = unique([...p.allowed, ...(input.requiredReasons || [])]).filter((id) => !forbidden.has(id));
  const targets = [p.goalParsed, ...(p.otherGoalsParsed || [])];
  if (
    targets.some((c) => !c) ||
    p.givensParsed.some((c) => !c) ||
    targets.some((c, i) => queries[i] && (c.type !== 'eq' || !c.L.terms.length))
  )
    return { status: 'unsupported', rows: [] };
  const cache = new Map();
  function parse(text) {
    if (!cache.has(text)) {
      const c = geo.parseClaim(text, p).claim;
      cache.set(text, c ? { text, claim: c, key: keyOf(c) } : null);
    }
    return cache.get(text);
  }
  const parameters = new Map();
  for (const name of input.parameters || []) {
    const term = parse(name + '=0')?.claim.left;
    if (!term || !['seg', 'ang', 'area', 'area4'].includes(term.kind)) return { status: 'unsupported', rows: [] };
    parameters.set(geo.termKey(term), name);
  }
  const symbolic = parameters.size ? new EquationBasis(parameters) : null;
  const rows = [],
    facts = [],
    have = new Map(),
    instances = [],
    seen = new Set();
  const basis = new EquationBasis(),
    eqs = [],
    inequalities = [];
  let arithmetic;
  function exactSubstitution(text, cited) {
    const values = new Map();
    const atom = /(?:sin|cos|tan)?∢[A-Z]{3}|S△[A-Z]{3}|S□[A-Z]{4}|[A-Z]{2}/g;
    function key(term) {
      const left = parse(term + '=0')?.claim.left;
      return left && geo.termKey(left);
    }
    function evaluate(s) {
      const replaced = s.replace(new RegExp('(' + atom.source + ')([²³]?)', 'g'), (all, term, pow) => {
        const v = values.get(key(term));
        if (!v) return all;
        const n = pow === '²' ? 2n : pow === '³' ? 3n : 1n;
        return '(' + v[0] ** n + '/' + v[1] ** n + ')';
      }).replace(/°/g, '');
      if (!/^[\d.\s()+*/·×−–-]+$/.test(replaced)) return null;
      try { return affineExpression(replaced)[2]; } catch { return null; }
    }
    const isAtom = new RegExp('^(?:' + atom.source + ')$');
    const equations = cited.map(n => rows[n - 1].text.replace(/\s/g, '').split('=')).filter(s => s.length === 2);
    for (;;) {
      const count = values.size;
      for (const [a,b] of equations) for (const [name, expr] of [[a,b],[b,a]]) {
        if (!isAtom.test(name)) continue;
        const k = key(name), value = k && !values.has(k) && evaluate(expr);
        if (value) values.set(k, value);
      }
      if (count === values.size) break;
    }
    const [left,right] = text.split('=').map(evaluate);
    return left && right && left[0] === right[0] && left[1] === right[1];
  }
  function add(f, reason, refs) {
    const found = have.get(f.key);
    if (found) return found;
    tick();
    const cited = refs.slice().sort((a, b) => a - b);
    if (reason === 'algebra' && f.claim.type === 'eq') {
      const claims = cited.map((n) => facts[n - 1].claim);
      const fraction = f.text.split('=').some(s => /^\s*-?\d+\s*\/\s*\d+°?\s*$/.test(s));
      const linear = [f.claim, ...claims].every(
        (c) =>
          c.type === 'eq' &&
          [...geo.eqVec(c).keys()].every((k) => k === '1' || (/^[asS]:/.test(k) && !/[\^*]/.test(k))),
      );
      if (
        (linear || fraction) && !(fraction && exactSubstitution(f.text, cited)) &&
        ((fraction && [f.text, ...cited.map(n => rows[n - 1].text)].some(s => /π|√|sin|cos|tan/i.test(s))) || !exactLinearCombination(
          f,
          cited.map((n) => ({ ...facts[n - 1], text: rows[n - 1].text })),
        ))
      )
        return 0;
    }
    if (
      !geo.acceptsInference(
        p,
        reason,
        f.claim,
        cited.map((n) => facts[n - 1]),
      )
    )
      return 0;
    // The player selects distinct visible rows. A self-congruence can use
    // AB=AC in two different positions, so repeat its justification explicitly.
    for (let i = cited.length - 1; i > 0; i--)
      if (cited[i] === cited[i - 1]) {
        const n = cited[i];
        rows.push({ ...rows[n - 1] });
        facts.push({ n: rows.length, claim: facts[n - 1].claim });
        cited[i] = rows.length;
      }
    const n = rows.length + 1;
    rows.push({ text: f.text, reason, refs: cited });
    facts.push({ n, claim: f.claim });
    have.set(f.key, n);
    if (f.claim.type === 'eq') {
      const v = geo.eqVec(f.claim);
      if (v.size) {
        eqs.push({ v, n });
        basis.insert(v, n);
        symbolic?.insert(v, n);
        arithmetic = null;
      }
    } else if (f.claim.type === 'ineq') inequalities.push({ v: geo.eqVec(f.claim), n });
    return n;
  }
  function model() {
    if (arithmetic) return arithmetic;
    const polys = eqs.map((x) => x.v);
    const known = algebra.derive(polys);
    const reduced = new EquationBasis();
    for (const { v, n } of eqs) {
      const s = algebra.substitute(v, known);
      reduced.insert(s, n);
      reduced.insert(algebra.clearDen(s), n);
    }
    arithmetic = { known, reduced };
    return arithmetic;
  }
  function prove(f, detailed = false) {
    const existing = have.get(f.key);
    if (existing) return existing;
    if (!measurable(f.claim)) return 0;
    const v = geo.eqVec(f.claim);
    if (f.claim.type === 'eq' && !v.size) {
      const id = { seg: 'common_side', ang: 'common_angle' }[f.claim.left?.kind] || 'algebra';
      return add(f, id, []);
    }
    if (!p.allowed.includes('algebra')) return 0;
    if (f.claim.type === 'eq') {
      const raw = basis.reduce(v);
      if (!raw.v.size && raw.refs.size) return add(f, 'algebra', [...raw.refs]);
      if (!detailed) return 0;
      const { known, reduced } = model();
      const s = algebra.substitute(v, known);
      if (s.size && reduced.reduce(s).v.size && reduced.reduce(algebra.clearDen(s)).v.size) return 0;
    } else if (!detailed) return 0;
    // Minimize only after a candidate follows. Solver algebra never uses the
    // game's approximate diagram-sampling fallback.
    const candidates = f.claim.type === 'eq' ? eqs : [...eqs, ...inequalities];
    let keep = candidates.map((x) => x.n);
    function follows(ids) {
      tick();
      const claims = ids.map((n) => facts[n - 1].claim);
      const eq = claims.filter((c) => c.type === 'eq').map(geo.eqVec);
      return f.claim.type === 'eq'
        ? algebra.follows(eq, v)
        : algebra.followsIneq(eq, claims.filter((c) => c.type === 'ineq').map(geo.eqVec), v);
    }
    if (f.claim.type === 'ineq') {
      const matches = inequalities.filter(({ v: iv }) => [...v.keys()].some((k) => k !== '1' && iv.has(k)));
      const base = eqs.map((x) => x.n);
      if (follows(base)) keep = base;
      else {
        let hit;
        for (const a of matches) {
          if (follows([...base, a.n])) {
            hit = [...base, a.n];
            break;
          }
          for (const b of matches)
            if (b.n < a.n && follows([...base, a.n, b.n])) {
              hit = [...base, a.n, b.n];
              break;
            }
          if (hit) break;
        }
        if (hit) keep = hit;
      }
    }
    if (!follows(keep)) return 0;
    // Remove blocks first so irrelevant figure facts do not bloat a proof.
    for (let size = Math.max(1, Math.floor(keep.length / 2)); size >= 1; size = Math.floor(size / 2)) {
      for (let i = keep.length - size; i >= 0; i -= size) {
        const trial = keep.slice(0, i).concat(keep.slice(i + size));
        if (follows(trial)) keep = trial;
      }
    }
    return add(f, 'algebra', keep);
  }
  // When a known leg and angle determine a second side, preserve the
  // trigonometric expression. Its decimal expansion can be nonterminating.
  function trigValues(target) {
    if (target.left?.kind !== 'seg') return [];
    const values = new Map();
    const ratios = [];
    for (const [index, row] of rows.entries()) {
      const s = row.text.replace(/\s/g, '');
      const measure = /^(∢?[A-Z]{2,3})=(\d+(?:\.\d+)?(?:\/\d+)?°?)$/.exec(s);
      if (measure) {
        const term = parse(row.text)?.claim.left;
        if (term) values.set(geo.termKey(term), { value: measure[2], row: index + 1 });
      }
      if (['sin_def', 'cos_def', 'tan_def'].includes(row.reason)) {
        const ratio = /^(sin|cos|tan)(∢[A-Z]{3})=([A-Z]{2})\/([A-Z]{2})$/i.exec(s);
        if (ratio) ratios.push({ ratio, row: index + 1 });
      }
    }
    const wanted = geo.termKey(target.left),
      answers = [];
    for (const { ratio: [, fn, angle, top, bottom], row } of ratios) {
      const term = parse(angle + '=0')?.claim.left;
      const degrees = term && values.get(geo.termKey(term));
      if (!degrees) continue;
      const trig = fn.toLowerCase() + degrees.value.replace(/°$/, '') + '°';
      const a = geo.segKey(...top),
        b = geo.segKey(...bottom);
      const side = a === wanted ? values.get(b) : b === wanted ? values.get(a) : null;
      if (side) answers.push({ rhs: side.value + (a === wanted ? '*' : '/') + trig, refs: [row, degrees.row, side.row] });
    }
    return answers;
  }
  function piValue(query) {
    if (!query.includes('π')) return null;
    const refs = [], known = model().known;
    const formula = query.replace(/(S△[A-Z]{3}|S□[A-Z]{4}|[A-Z]{2})([²³]?)/g, (_, term, power) => {
      const f = parse(term + '=0');
      if (!f?.claim.left) return term;
      const v = basis.reduce(geo.eqVec(f.claim)).v;
      const value = [...v.keys()].every(k => k === '1') ? v.get('1') || 0 : known.get(geo.termKey(f.claim.left));
      if (!Number.isSafeInteger(value)) return term;
      const n = prove(parse(term + '=' + value), true);
      if (!n) return term;
      refs.push(n);
      return '(' + (BigInt(value) ** (power === '²' ? 2n : power === '³' ? 3n : 1n)) + ')';
    });
    if (!refs.length || /[A-Z]/.test(formula)) return null;
    try {
      const [coefficient, , constant] = affineExpression(formula.replaceAll('π','x'));
      const format = ([n,d], p) => (p && n === 1n ? '' : String(n)) + p + (d === 1n ? '' : '/' + d);
      const rhs = [constant[0] && format(constant,''), coefficient[0] && format(coefficient,'π')].filter(Boolean).join('+').replace(/\+\-/g,'-') || '0';
      return { rhs, refs: unique(refs) };
    } catch { return null; }
  }
  function finish() {
    const ends = [],
      actual = [];
    for (const [i, target] of targets.entries()) {
      if (!queries[i]) {
        if (target.type === 'eq' && target.L.terms.length && !target.R.terms.length) {
          // Independently calculate the left hand side before considering the
          // proposed answer. The game accepts a tolerance for some algebra.
          const left = geo.eqVec({ ...target, R: { terms: [], k: 0 } });
          const reduced = basis.reduce(left).v;
          const rest = [...reduced.keys()].every((k) => k === '1')
            ? reduced
            : model().reduced.reduce(algebra.substitute(left, model().known)).v;
          if (
            [...rest.keys()].some((k) => k !== '1') ||
            Math.abs((rest.get('1') || 0) - target.R.k) >
              16 * Number.EPSILON * Math.max(1, Math.abs(target.R.k))
          )
            return null;
        }
        const n = prove(parse(goals[i]), true);
        if (!n) return null;
        ends.push(n);
        actual.push(goals[i]);
        continue;
      }
      const v = geo.eqVec(target);
      if (symbolic) {
        const { v: terms, refs } = symbolic.reduce(v);
        if (refs.size && [...terms].every(([key, co]) => (key === '1' || parameters.has(key)) && /^-?\d+(?:\.\d{1,8})?$/.test(String(co)))) {
          const rhs = [...terms].map(([key, co]) => key === '1' ? String(co) :
            (co === 1 ? '' : co === -1 ? '-' : co + '*') + parameters.get(key)).join('+').replace(/\+\-/g, '-') || '0';
          const f = parse(queries[i] + ' = ' + rhs);
          if (f && p.allowed.includes('algebra')) {
            let n = add(f, 'algebra', [...refs]);
            // A rearranged given has the same equation key. Show the requested
            // expression, with its own algebra row citing the original form.
            if (n && rows[n-1].text !== f.text && geo.acceptsInference(p, 'algebra', f.claim, [facts[n-1]])) {
              rows.push({text:f.text, reason:'algebra', refs:[n]});
              n = rows.length;
              facts.push({n, claim:f.claim});
              have.set(f.key, n);
            }
            if (n) { ends.push(n); actual.push(f.text); continue; }
          }
        }
      }
      const raw = basis.reduce(v).v;
      const residual = [...raw.keys()].every((k) => k === '1')
        ? raw
        : model().reduced.reduce(algebra.substitute(v, model().known)).v;
      if ([...residual.keys()].some((k) => k !== '1')) return null;
      const value = residual.get('1') || 0;
      if (!Number.isFinite(value)) return null;
      let partner;
      const answers = Number.isSafeInteger(value) ? [] : trigValues(target);
      const exactPi = piValue(queries[i]);
      if (exactPi) answers.unshift(exactPi);
      for (const { rhs, refs } of [...answers, ...numericText(value, target.of === 'ang').map(rhs => ({ rhs }))]) {
        const f = parse(queries[i] + ' = ' + rhs);
        if (f?.claim.type !== 'eq' || Math.abs(f.claim.R.k - value) > 1e-12 * Math.max(1, Math.abs(value))) continue;
        // Keep the exact named ratio and its substitutions in a symbolic trig
        // proof. Equivalent numerical values can have different supporting rows.
        const n = refs ? add(f, 'algebra', refs) : prove(f, true);
        if (n) {
          partner = [n, f.text];
          break;
        }
      }
      if (!partner) return null;
      ends.push(partner[0]);
      actual.push(partner[1]);
    }
    const proof = proofFor(rows, ends);
    const problem = {
      ...p,
      base: { ...p.base, cache: new Map() },
      goal: actual[0],
      additionalGoals: actual.slice(1),
      goalParsed: parse(actual[0]).claim,
      goalKey: geo.claimKey(parse(actual[0]).claim),
      otherGoalsParsed: actual.slice(1).map((t) => parse(t).claim),
    };
    const check = geo.checkProof(problem, proof);
    if (!check.results.every((r) => r.ok && !r.numeric && !r.rounded) || check.solvedAt < 0) return null;
    return { status: 'solved', verification: 'game-checker', goals: actual, rows: proof, stats: stats() };
  }
  function saturate() {
    for (;;) {
      const before = rows.length;
      for (const item of instances) {
        tick();
        if (have.has(item.goal.key)) continue;
        const refs = item.premises.map((f) => have.get(f.key));
        // Do not materialize thousands of hypothetical common parts or
        // algebraic ratios unless the other premises are within reach.
        const missing = refs.filter((n) => !n).length;
        if (missing && item.premises.some((f, i) => !refs[i] && !measurable(f.claim))) continue;
        if (missing) {
          for (let i = 0; i < refs.length; i++) {
            if (!refs[i])
              refs[i] = prove(
                item.premises[i],
                /^(pyth_conv|perp_def|tri_30|side_angle|angle_side|sim_sas|sim_sss)$/.test(item.reason),
              );
            if (!refs[i]) break;
          }
        }
        if (refs.every(Boolean)) add(item.goal, item.reason, refs);
      }
      const result = finish();
      if (result || before === rows.length) return result;
    }
  }
  try {
    for (const g of p.givens) {
      const f = parse(g.claim);
      if (f.claim.type === 'eq') {
        const remainder = basis.reduce(geo.eqVec(f.claim)).v;
        if (remainder.size === 1 && remainder.has('1')) return { status: 'inconsistent-givens', rows: [] };
      }
      add(f, 'given', []);
    }
    let result = finish();
    if (result) return result;
    // Try direct consequences of the named figures before enumerating
    // correspondences between arbitrary pairs of triangles.
    const direct = [...directRules(p, tick)].filter((r) => p.allowed.includes(r.reason));
    for (let pass = 0; pass < 2; pass++) {
      const before = rows.length;
      for (const rule of direct) {
        tick();
        const f = parse(rule.text);
        if (!f || have.has(f.key)) continue;
        const refs = rule.premises.map((s) => {
          const premise = parse(s);
          return premise && (have.get(premise.key) || prove(premise));
        });
        if (refs.every(Boolean)) add(f, rule.reason, refs);
      }
      result = finish();
      if (result) return result;
      if (before === rows.length) break;
    }
    if (options.directOnly) return { status: 'no-proof-found', rows: [], stats: stats() };
    for (const more of extended ? [false, true] : [false]) {
      let previous = '';
      for (const rule of groundRules(p, targets, more, tick)) {
        if (previous !== rule.reason && instances.length && previous) {
          result = saturate();
          if (result) return result;
        }
        previous = rule.reason;
        const goal = parse(rule.text);
        if (!goal || have.has(goal.key)) continue;
        const premises = rule.premises.map(parse);
        if (premises.some((f) => !f || f.key === goal.key)) continue;
        const sig = JSON.stringify([goal.key, rule.reason, ...premises.map((f) => f.key).sort()]);
        if (seen.has(sig)) continue;
        seen.add(sig);
        instances.push({ goal, premises, reason: rule.reason });
      }
      result = saturate();
      if (result) return result;
    }
    return { status: 'no-proof-found', rows: [], stats: stats() };
  } catch (e) {
    if (e !== stopped) throw e;
    return { status: 'limit', rows: [], stats: stats() };
  }
}

function* constructions(p) {
  const names = p.pointNames;
  // With one apex off the base, the order of the points on the base
  // determines the entire diagram after inserting its midpoint.
  const h = [...'HMNXYZABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((x) => !names.includes(x));
  if (h && p.allowed.includes('cons_median')) {
    const numerical = algebra.derive(p.givensParsed.filter((c) => c.type === 'eq').map(geo.eqVec));
    for (const a of names)
      for (const b of names)
        for (const c of names) {
          if (b >= c || [b, c].includes(a) || !geo.figureCondition(p, 'tri', a + b + c)) continue;
          const others = names.filter((x) => ![a, b, c].includes(x));
          const length = numerical.get(geo.segKey(b, c));
          if (
            !others.every((x) => {
              if (!geo.figureCondition(p, 'between', b + x + c)) return false;
              const along = numerical.get(geo.segKey(b, x));
              if (!(along > 0 && length > along) || Math.abs(2 * along - length) < 1e-8) return false;
              // Check the order assumed by the player's placement of the new point.
              const d = (u, v) => Math.hypot(p.points[u][0] - p.points[v][0], p.points[u][1] - p.points[v][1]);
              return Math.sign(2 * along - length) === Math.sign(2 * d(b, x) - d(b, c));
            })
          )
            continue;
          const legs = geo.parseClaim(a + b + '=' + a + c, p).claim;
          if (p.givensParsed.some((g) => keyOf(g) === keyOf(legs)))
            yield { kind: 'cons_median', args: [a, b, c], news: [h] };
        }
  }
  if (!p.allowed.includes('cons_segment')) return;
  for (const a of names)
    for (const b of names)
      if (a < b && !p.segments.includes(a + b) && !p.segments.includes(b + a))
        yield { kind: 'cons_segment', args: [a, b], news: [] };
}

export function solveGeometry(input, options = {}) {
  if (
    !input ||
    !input.points ||
    Object.keys(input.points).length < 2 ||
    !Array.isArray(input.givens) ||
    !input.givens.every((g) => typeof g === 'string' || typeof g?.claim === 'string') ||
    (input.segments &&
      (!Array.isArray(input.segments) ||
        !input.segments.every(
          (s) => typeof s === 'string' && s.length === 2 && [...s].every((k) => Object.hasOwn(input.points, k)),
        ))) ||
    (input.additionalGoals && !Array.isArray(input.additionalGoals)) ||
    (input.parameters && (!Array.isArray(input.parameters) || !input.parameters.every(s => typeof s === 'string' && /^(?:[A-Z]{2}|∢[A-Z]{3}|S△[A-Z]{3}|S□[A-Z]{4})$/.test(s)))) ||
    !Object.entries(input.points).every(
      ([k, v]) => /^[A-Z]$/.test(k) && Array.isArray(v) && v.length === 2 && v.every(Number.isFinite),
    )
  )
    return { status: 'unsupported', rows: [] };
  if (input.conclusion || input.appliedPrice) return { status: 'unsupported', rows: [] };
  // Copy only mathematical inputs and exercise permissions. Never inspect a
  // model solution, a hint, diagram metric labels, or a stored answer field.
  input = Object.fromEntries(
    [
      'points',
      'segments',
      'config',
      'givens',
      'goal',
      'additionalGoals',
      'parameters',
      'stage',
      'proves',
      'allowed',
      'requiredReasons',
      'pendingCollinear',
    ].map((k) => [k, input[k]]),
  );
  const deadline = performance.now() + (options.maxMs ?? 5000);
  let workLeft = options.maxWork ?? 2000000;
  function attempt(question, extended, directOnly = false) {
    const r = searchFigure(question, {
      ...options,
      directOnly,
      extended,
      maxWork: workLeft,
      maxMs: deadline - performance.now(),
    });
    workLeft -= r.stats?.work || 0;
    return r;
  }
  // An interior cevian in a metrically specified isosceles triangle often
  // needs its altitude. Try direct deductions, then its standard median.
  const requested = /^\s*([A-Z]{2})\s*=/.exec(input.goal)?.[1];
  const givenTexts = input.givens.map((g) => (typeof g === 'string' ? g : g.claim).replace(/\s/g, ''));
  const medianFirst =
    options.constructions !== false &&
    Object.keys(input.points).length === 4 &&
    requested &&
    givenTexts.filter((s) => /^[A-Z]{2}=\d/.test(s)).length >= 3 &&
    givenTexts.some((s) => {
      const m = /^([A-Z]{2})=([A-Z]{2})$/.exec(s);
      if (!m) return false;
      const apex = [...m[1]].find((x) => m[2].includes(x));
      return apex && requested.includes(apex) && [...requested].some((x) => !s.includes(x));
    });
  let result = attempt(input, false, medianFirst);
  if (result.status !== 'no-proof-found') return result;
  const stage = options.stage || input.stage || 'L11';
  const givens = input.givens.map((g) => (typeof g === 'string' ? { claim: g } : g));
  const knownGoal = (s) => s?.replace(/=\s*\?\s*$/, '=0');
  const base = {
    points: input.points,
    config: input.config || [],
    segments: input.segments || [],
    givens,
    allowed: input.allowed,
    goal: knownGoal(input.goal),
    additionalGoals: input.additionalGoals?.map(knownGoal),
    pendingCollinear: input.pendingCollinear,
  };
  const p = geo.prepareProblem({ ...base }, stage);
  if (options.constructions !== false && !input.pendingCollinear?.length)
    for (const cons of constructions(p)) {
      if (options.excludeReasons?.includes(cons.kind)) continue;
      const built = geo.buildConstruction(p, cons);
      if (built.error) continue;
      const added = built.claim ? [{ claim: built.claim }] : [];
      result = attempt(
        {
          ...input,
          points: { ...p.points, ...built.points },
          segments: [...p.segments, ...built.segments],
          config: [...p.config, ...built.config],
          givens: [...givens, ...added],
        },
        false,
      );
      if (result.status === 'limit') return result;
      if (result.status !== 'solved') continue;
      const proof = [{ cons, reason: cons.kind, text: built.claim || cons.args.join(''), refs: [] }];
      const index = new Map();
      result.rows.forEach((row, i) => {
        if (row.reason === 'given' && row.text === built.claim) index.set(i + 1, 1);
        else {
          proof.push({ ...row, refs: row.refs.map((n) => index.get(n)).sort((a, b) => a - b) });
          index.set(i + 1, proof.length);
        }
      });
      const replay = geo.prepareProblem(
        { ...base, goal: result.goals[0], additionalGoals: result.goals.slice(1) },
        stage,
      );
      replay.allowed = unique([...replay.allowed, ...(input.requiredReasons || [])]).filter(
        (id) => id !== input.proves && !options.excludeReasons?.includes(id),
      );
      const check = geo.checkProof(replay, proof);
      if (check.solvedAt >= 0 && check.results.every((r) => r.ok && !r.numeric && !r.rounded))
        return { ...result, rows: proof };
    }
  if (options.extended === false)
    return medianFirst ? attempt(input, false) : { status: 'no-proof-found', rows: [] };
  return attempt(input, true);
}
