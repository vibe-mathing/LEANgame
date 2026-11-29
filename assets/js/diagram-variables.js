import { claimEqs, claimKey, eqVec, parseClaim, termKey } from './geo.js';
import { addTo, clearDen } from './algebra.js';

const symbolPattern = /^[A-Za-zΑ-Ωα-ω][0-9₀-₉]{0,2}$/u;

function quantity(problem, input) {
  let name = String(input).trim().toUpperCase().replace(/^∠/, '∢');
  if (/^[A-Z]{3}$/.test(name)) name = '∢' + name;
  if (!/^(?:[A-Z]{2}|∢(?:[A-Z]|[A-Z]{3}))$/.test(name)) return null;
  const fact = parseClaim(name + '=' + name, problem);
  return fact.ok ? fact.claim.L.terms[0]?.t : null;
}

const nameOf = term => (term.kind === 'ang' ? '∢' : '') + term.p.join('');

// Resolve whole arithmetic operands before the geometry parser normalizes case.
// The same letter can still name a vertex in AB, ∢X, P(X) or a triangle.
export function expandProofVariables(input, symbols) {
  if (!input || !symbols.size || !/[=<>]/.test(input)) return input;
  return input.replace(/[A-Za-zΑ-Ωα-ω]+[0-9₀-₉]*/gu, (token, at) => {
    const left = input.slice(0, at).trimEnd(), right = input.slice(at + token.length).trimStart();
    if (/[∢∠∡△Δ□▱⌒⊙]$/.test(left) || /[PS]\s*\($/i.test(left) || /^[△□▱(]/.test(right)) return token;
    // At the start of an operand, <X is the angle at X. After a quantity it is an inequality.
    if (/(?:^|[=+*/−-]|sin|cos|tan)\s*[<>]$/i.test(left)) return token;
    if (symbols.has(token)) return symbols.get(token);
    const trig = /^(sin|cos|tan)(.+)$/i.exec(token);
    const angle = trig && symbols.get(trig[2]);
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
    if (!term || !symbolPattern.test(symbol)) continue;
    const key = termKey(term);
    terms.set(key, term);
    known.set(key, new Map([[symbol, 1]]));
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

const words = {
  he: { title: 'סימון במשתנה', help: 'בחרו צלע או זווית בסרטוט, או הקלידו את שמה. אפשר להשתמש במשתנה גם בטבלת ההוכחה.', target: 'צלע או זווית', variable: 'משתנה', save: 'סמנו', remove: 'הסרת הסימון', unknown: 'בחרו צלע כמו AB או זווית כמו ∢ABC מהשאלה.', invalid: 'הזינו אות אחת, למשל X או α. אפשר להוסיף עד שתי ספרות.', used: 'המשתנה הזה כבר מסמן גודל אחר.', saved: 'הסימון נוסף לסרטוט.', removed: 'הסימון הוסר.' },
  en: { title: 'Label with a variable', help: 'Select a side or angle in the diagram, or enter its name. You can use the variable in proof rows.', target: 'Side or angle', variable: 'Variable', save: 'Apply label', remove: 'Remove label', unknown: 'Choose a side such as AB or an angle such as ∠ABC from this problem.', invalid: 'Enter one letter such as X or α, optionally followed by up to two digits.', used: 'This variable already names another quantity.', saved: 'Label added to the diagram.', removed: 'Label removed.' },
};

export function mountDiagramVariables(host, dg, problem, { scope, draft = false, onChange }) {
  if (!document.querySelector('link[data-diagram-variables]')) {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('../css/diagram-variables.css', import.meta.url).href;
    style.dataset.diagramVariables = '';
    document.head.append(style);
  }
  const w = words[document.documentElement.lang] || words.he;
  const panel = document.createElement('details');
  panel.className = 'diagram-variables';
  panel.innerHTML = '<summary></summary><p></p><form><label><span></span> <input name="target" dir="ltr" placeholder="AB / ∢ABC" maxlength="16" autocomplete="off"></label> <label><span></span> <input name="symbol" dir="ltr" value="X" maxlength="3" autocomplete="off"></label> <button type="submit"></button></form><div class="variable-bindings"></div><small role="status"></small>';
  const form = panel.querySelector('form');
  const target = form.elements.target, symbol = form.elements.symbol;
  panel.querySelector('summary').textContent = w.title;
  panel.querySelector('p').textContent = w.help;
  target.previousElementSibling.textContent = w.target;
  symbol.previousElementSibling.textContent = w.variable;
  form.querySelector('button').textContent = w.save;
  host.after(panel);
  const status = panel.querySelector('[role=status]');
  const list = panel.querySelector('.variable-bindings');
  // The same draft URL can show different exercises. Include the original geometry
  // and givens so a new draft cannot inherit the previous one's labels.
  const signature = JSON.stringify([problem.base.points, problem.base.segments, problem.givens.map(g => g.claim), problem.names, problem.goal]);
  let hash = 2166136261;
  for (const c of signature) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  const key = 'lg.diagramVariables.' + scope + '.' + (hash >>> 0);
  let storage, bindings = [], results = [];
  try {
    storage = draft ? sessionStorage : localStorage;
    const saved = JSON.parse(storage.getItem(key));
    if (Array.isArray(saved)) bindings = saved.filter(b => Array.isArray(b) && typeof b[0] === 'string' && typeof b[1] === 'string' && symbolPattern.test(b[1]));
  } catch { /* The editor also works without storage. */ }

  let symbols = new Map();
  function refreshSymbols() {
    symbols = new Map();
    for (const [name, symbol] of bindings) {
      const term = quantity(problem, name);
      if (term) symbols.set(symbol, nameOf(term));
    }
  }
  const expand = text => expandProofVariables(text, symbols);
  function redraw() { dg.setVariableLabels(variableLabels(problem, bindings, results)); }
  function renderList() {
    list.replaceChildren();
    for (const [name, value] of bindings) {
      if (!quantity(problem, name)) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.dir = 'ltr';
      button.textContent = name + ' = ' + value + ' ×';
      button.title = button.ariaLabel = w.remove + ' ' + name + ' = ' + value;
      button.onclick = () => {
        bindings = bindings.filter(([q]) => q !== name);
        change(w.removed);
      };
      list.append(button);
    }
  }
  function change(message) {
    try { if (bindings.length) storage?.setItem(key, JSON.stringify(bindings)); else storage?.removeItem(key); } catch { /* Storage is optional. */ }
    refreshSymbols();
    renderList();
    redraw();
    status.textContent = message;
    onChange?.();
  }
  form.onsubmit = e => {
    e.preventDefault();
    const term = quantity(problem, target.value), value = symbol.value.trim();
    if (!term) { status.textContent = w.unknown; target.focus(); return; }
    if (!symbolPattern.test(value)) { status.textContent = w.invalid; symbol.focus(); return; }
    const matches = name => {
      const t = quantity(problem, name);
      return t && termKey(t) === termKey(term);
    };
    if ((Object.hasOwn(problem.names || {}, value) && !matches(problem.names[value])) ||
        bindings.some(([name, old]) => old === value && !matches(name))) { status.textContent = w.used; return; }
    bindings = bindings.filter(([name]) => !matches(name));
    bindings.push([nameOf(term), value]);
    target.value = nameOf(term);
    change(w.saved);
  };
  let touch = false;
  dg.el.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }, true);
  dg.el.addEventListener('click', e => {
    if (!panel.open) return;
    e.stopImmediatePropagation();
    const hit = dg.pick(e.clientX, e.clientY, touch);
    if (hit?.kind !== 'seg' && hit?.kind !== 'ang') { status.textContent = w.unknown; return; }
    target.value = nameOf(hit);
    symbol.focus({ preventScroll: true });
    symbol.select();
    status.textContent = '';
  }, true);
  let lastConstruction = problem.consSig;
  refreshSymbols();
  renderList();
  redraw();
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
      if (changed) { refreshSymbols(); renderList(); }
      lastConstruction = view.consSig;
      redraw();
    },
  };
}
