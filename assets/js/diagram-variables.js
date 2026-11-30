import { claimEqs, claimKey, eqVec, parseClaim, termKey } from './geo.js';
import { addTo, clearDen } from './algebra.js';
import { claimContext } from './qparse.js';

import { diagramSymbol, mountVariablePanel, quantityName } from './diagram-variable-panel.js';

function quantity(problem, input) {
  let name = String(input).trim().toUpperCase().replace(/^∠/, '∢');
  if (/^[A-Z]{3}$/.test(name)) name = '∢' + name;
  if (!/^(?:[A-Z]{2}|∢(?:[A-Z]|[A-Z]{3}))$/.test(name)) return null;
  const fact = parseClaim(name + '=' + name, problem);
  return fact.ok ? fact.claim.L.terms[0]?.t : null;
}

// Resolve whole arithmetic operands before the geometry parser normalizes case.
// The same letter can still name a vertex in AB, ∢X, P(X) or a triangle.
export function expandProofVariables(input, symbols) {
  if (!input || !symbols.size || !/[=<>]/.test(input)) return input;
  return input.replace(/[A-Za-zΑ-Ωα-ω]+[0-9₀-₉]*/gu, (token, at) => {
    const left = input.slice(0, at).trimEnd(), right = input.slice(at + token.length).trimStart();
    if (/[∢∠∡△Δ□▱⌒⊙]$/.test(left) || /[PS]\s*\($/i.test(left) || /^[△□▱(]/.test(right)) return token;
    // At the start of an operand, <X is the angle at X. After a quantity it is an inequality.
    if (/(?:^|[=+*/−-]|sin|cos|tan)\s*[<>]$/i.test(left)) return token;
    const symbol = diagramSymbol(token);
    if (symbols.has(symbol)) return symbols.get(symbol);
    const trig = /^(sin|cos|tan)(.+)$/i.exec(token);
    const angle = trig && symbols.get(diagramSymbol(trig[2]));
    return angle?.startsWith('∢') ? trig[1] + angle : token;
  });
}

// Keep ordinary proof citations: when a calculation substitutes a name into a
// given, cite its row and insert that given if the student hasn't written it yet.
export function citeVariableGivens(problem, rows, editedIndex) {
  const needsGiven = (row, i) => (editedIndex === undefined || editedIndex === i)
    && row.notation && row.reason === 'algebra' && !row.refs?.length;
  if (!rows.some(needsGiven)) return rows;
  const out = [], numbers = [], citations = new Map(), written = new Map();
  const keyOf = text => claimKey(parseClaim(text, problem).claim);
  for (const [i, row] of rows.entries()) {
    if (needsGiven(row, i)) {
      const key = keyOf(row.text);
      const given = key && problem.givens.find((_, j) => claimKey(problem.givensParsed[j]) === key);
      if (given) {
        if (!written.has(key)) {
          out.push({ text: given.claim, reason: 'given', refs: [] });
          written.set(key, out.length);
        }
        citations.set(i, written.get(key));
      }
    }
    out.push(row);
    numbers.push(out.length);
    if (row.reason === 'given' && !row.refs?.length) written.set(keyOf(row.text), out.length);
  }
  if (!citations.size) return rows;
  for (const [i, row] of rows.entries()) {
    const refs = citations.has(i) ? [citations.get(i)] : (row.refs || []).map(n =>
      n > rows.length ? n + out.length - rows.length : numbers[n - 1] ?? n);
    out[numbers[i] - 1] = { ...row, refs };
  }
  return out;
}

// Keep familiar fractions exact in the label, and explicitly mark an approximation
// when an irrational coefficient cannot be written as a short fraction.
function expressionText(expression) {
  let text = '', approximate = false;
  const values = [...expression].sort(([a, x], [b, y]) =>
    Number(x < 0) - Number(y < 0) || (a === '1' ? 1 : b === '1' ? -1 : a.localeCompare(b)));
  for (const [key, value] of values) {
    const n = Math.abs(value), symbol = key === '1' ? '' : key;
    let part = '';
    for (let den = 1; den <= 100; den++) {
      const num = Math.round(n * den);
      if (Math.abs(n - num / den) > 16 * Number.EPSILON * Math.max(1, n)) continue;
      part = (num === 1 && symbol ? '' : String(num)) + symbol + (den === 1 ? '' : '/' + den);
      break;
    }
    if (!part) {
      const short = Number(n.toPrecision(5));
      approximate ||= short !== n;
      part = short + symbol;
    }
    text += (value < 0 ? '−' : text ? '+' : '') + part;
  }
  return (approximate ? '≈' : '') + text;
}

// Bindings name existing quantities. They never become premises in the proof checker.
export function variableLabels(problem, bindings, results = []) {
  const terms = new Map(), known = new Map();
  const supplied = Object.entries(problem.names || {}).map(([symbol, name]) => [name, symbol]);
  for (const [name, symbol] of [...supplied, ...bindings]) {
    const term = quantity(problem, name);
    if (!term || !diagramSymbol(symbol)) continue;
    const key = termKey(term);
    terms.set(key, term);
    known.set(key, new Map([[diagramSymbol(symbol), 1]]));
  }
  if (!known.size) return [];
  const checked = results.filter(row => row?.ok && row.parsed?.ok && !row.rounded).map(row => row.parsed.claim);
  const equations = [];
  for (const fact of [...problem.givensParsed, ...checked].flatMap(claimEqs)) {
    if (fact?.type !== 'eq') continue;
    for (const { t } of [...fact.L.terms, ...fact.R.terms]) {
      for (const atom of t.kind === 'mono' ? t.f.map(f => f.t) : [t]) {
        if (atom.kind === 'seg' || atom.kind === 'ang') {
          const key = termKey(atom);
          if (!terms.has(key)) terms.set(key, atom);
        }
      }
    }
    const eq = clearDen(eqVec(fact));
    if ([...eq.keys()].every(k => k === '1' || terms.has(k))) equations.push(eq);
  }

  // Two established lengths (or two angles) also determine a ratio, even
  // when their values were supplied on different rows.
  const measured = new Map();
  for (const eq of equations.slice()) {
    if (eq.size !== 2 || !eq.has('1')) continue;
    const key = [...eq.keys()].find(k => k !== '1');
    const value = -eq.get('1') / eq.get(key), kind = terms.get(key)?.kind;
    if (!kind || !Number.isFinite(value) || value <= 0) continue;
    const base = measured.get(kind);
    if (!base) measured.set(kind, {key, value});
    else if (key !== base.key) equations.push(new Map([[key, base.value], [base.key, -value]]));
  }

  // Solve each linear relation for its last unnamed quantity. Revisit relations
  // when another answer is known, regardless of their order in the question.
  let count;
  do {
    count = known.size;
    for (const eq of equations) {
      const unknown = [...eq.keys()].filter(k => k !== '1' && !known.has(k));
      if (unknown.length !== 1) continue;
      const key = unknown[0], expression = new Map();
      const factor = -1 / eq.get(key);
      for (const [k, coefficient] of eq) {
        if (k === key) continue;
        if (k === '1') addTo(expression, k, coefficient * factor);
        else for (const [symbol, v] of known.get(k)) addTo(expression, symbol, v * coefficient * factor);
      }
      // A numeric-only relation should not consume a quantity before its symbolic relation.
      if ([...expression].some(([k]) => k !== '1') && [...expression.values()].every(Number.isFinite)) known.set(key, expression);
    }
  } while (known.size !== count);
  return [...known].map(([key, expr]) => ({ term: terms.get(key), label: expressionText(expr) }));
}

// Some guided players have a drawing and separate prose rather than a prepared
// geometry proof. Read only explicit mathematical givens and stated measurements.
export function diagramProblem(drawing, givenTexts, description) {
  const problem = {...claimContext(drawing.points,{}),config:drawing.config,base:drawing,goal:description};
  const measurements = drawing.marks.flatMap(mark => {
    if (mark.goal) return [];
    if (mark.type === 'right') return ['∢'+mark.ang+'=90°'];
    if (!/^\d+(?:\.\d+)?°?$/.test(mark.label)) return [];
    if (mark.type === 'len') return [mark.seg+'='+mark.label];
    return mark.type === 'arc' ? ['∢'+mark.ang+'='+mark.label] : [];
  });
  const givens = [...givenTexts.filter(s=>!/[a-zא-ת]/.test(s)).flatMap(s=>s.split(/[,;]/)),...measurements];
  const parsed = givens.map(claim=>({claim,parsed:parseClaim(claim,problem)})).filter(item=>item.parsed.ok);
  problem.givens = parsed.map(({claim})=>({claim}));
  problem.givensParsed = parsed.map(item=>item.parsed.claim);
  return problem;
}

export function mountDiagramVariables(host, dg, problem, { scope, draft = false, onChange, proof = true }) {
  const signature = JSON.stringify([problem.base.points, problem.base.segments, problem.givens.map(g => g.claim), problem.names, problem.goal]);
  let lastConstruction = problem.consSig, symbols = new Map(), bindings = [], results = [];
  const expand = text => expandProofVariables(text, symbols);
  const redraw = () => dg.setVariableLabels(variableLabels(problem, bindings, results));
  const refresh = mountVariablePanel(host, {
    scope, draft, proof, signature, keyOf:termKey, resolve:name => quantity(problem, name),
    pick:dg.pick, reserved:name => Object.hasOwn(problem.names || {}, name) ? problem.names[name] : null,
    apply(active, changed) {
      bindings = active;
      symbols = new Map(active.map(([name,symbol]) => [symbol, quantityName(quantity(problem,name))]));
      redraw();
      if (changed) onChange?.();
    },
  });
  return {
    expand,
    get active() { return symbols.size > 0; },
    proofRow(row) {
      if (row.cons) return row;
      const text = expand(row.text);
      return text === row.text ? row : { ...row, text, notation: row.text };
    },
    display(row, fallback = row.text) {
      return row.notation && expand(row.notation) === row.text ? row.notation : fallback;
    },
    update(view, checked = []) {
      const changed = view.consSig !== lastConstruction;
      problem = view;
      results = checked;
      if (changed) refresh();
      else redraw();
      lastConstruction = view.consSig;
    },
  };
}
