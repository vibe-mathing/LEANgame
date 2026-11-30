const greekNames = new Map([['alpha','α'], ['beta','β'], ['gamma','γ']]);
const validSymbol = /^[A-Za-zΑ-Ωα-ω][0-9₀-₉]{0,2}$/u;
export function diagramSymbol(input) {
  const text = String(input).trim();
  const alias = /^(alpha|beta|gamma)([0-9₀-₉]{0,2})$/i.exec(text);
  return alias ? greekNames.get(alias[1].toLowerCase()) + alias[2] : validSymbol.test(text) ? text : '';
}
export const quantityName = term => (term.kind === 'ang' ? '∢' : '') + term.p.join('');

const words = {
  he: { title:'סימון צלעות וזוויות', help:'בחרו צלע או זווית בשרטוט, או הקלידו את שמה. בחרו סמל כדי להצמיד אותו לשרטוט.', proof:'אפשר להשתמש בסימון גם בטבלת ההוכחה.', target:'צלע או זווית', variable:'משתנה', angles:'לזווית', sides:'לצלע', save:'סמנו', remove:'הסרת הסימון', unknown:'בחרו צלע כמו BC או זווית כמו ∢ABC מהשאלה.', invalid:'הזינו אות אחת, או alpha, beta, gamma. אפשר להוסיף עד שתי ספרות.', used:'המשתנה הזה כבר מסמן גודל אחר.', saved:'הסימון נוסף לשרטוט.', removed:'הסימון הוסר.' },
  en: { title:'Label sides and angles', help:'Select a side or angle in the diagram, or type its name. Choose a symbol to label it.', proof:'You can also use the label in proof rows.', target:'Side or angle', variable:'Variable', angles:'Angle', sides:'Side', save:'Apply label', remove:'Remove label', unknown:'Choose a side such as BC or an angle such as ∠ABC from this exercise.', invalid:'Enter one letter, or alpha, beta, gamma. You can add up to two digits.', used:'This variable already names another quantity.', saved:'Label added to the diagram.', removed:'Label removed.' },
};

// Each player resolves the names against its own diagram and supplies only the
// facts it is allowed to use. The panel stores personal names independently.
export function mountVariablePanel(host, {scope, signature, draft, resolve, keyOf, pick, apply, reserved, proof}) {
  if (!document.querySelector('link[data-diagram-variables]')) {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('../css/diagram-variables.css?v=symbols', import.meta.url).href;
    style.dataset.diagramVariables = '';
    document.head.append(style);
  }
  const w = words[document.documentElement.lang] || words.he;
  const panel = document.createElement('details');
  panel.className = 'diagram-variables';
  panel.innerHTML = `<summary>${w.title}</summary><p>${w.help}${proof ? ' '+w.proof : ''}</p>
    <form><label>${w.target}<input name="target" dir="ltr" placeholder="BC / ∢ABC" maxlength="24" autocomplete="off"></label>
      <label>${w.variable}<input name="symbol" dir="ltr" value="x" maxlength="8" autocomplete="off" spellcheck="false"></label>
      <button type="submit">${w.save}</button></form>
    <div class="variable-presets"></div><div class="variable-bindings"></div><small role="status"></small>`;
  const form = panel.querySelector('form'), target = form.elements.target, symbol = form.elements.symbol;
  const status = panel.querySelector('[role=status]'), list = panel.querySelector('.variable-bindings');
  host.after(panel);
  let hash = 2166136261;
  for (const c of signature) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  const key = 'lg.diagramVariables.' + scope + '.' + (hash >>> 0);
  let storage, bindings = [];
  try {
    storage = draft ? sessionStorage : localStorage;
    const saved = JSON.parse(storage.getItem(key));
    if (Array.isArray(saved)) bindings = saved.filter(b => Array.isArray(b) && typeof b[0] === 'string' && typeof b[1] === 'string' && validSymbol.test(b[1]));
  } catch { /* Storage is optional. */ }

  function refresh(changed = false) {
    const active = bindings.filter(([name]) => resolve(name));
    list.replaceChildren();
    for (const [name,value] of active) {
      const button = document.createElement('button');
      button.type = 'button'; button.dir = 'ltr';
      button.textContent = name + ' = ' + value + ' ×';
      button.title = button.ariaLabel = w.remove + ' ' + name + ' = ' + value;
      button.onclick = () => {
        bindings = bindings.filter(([q]) => q !== name);
        save(w.removed);
      };
      list.append(button);
    }
    apply(active, changed);
  }
  function save(message) {
    try { if (bindings.length) storage?.setItem(key, JSON.stringify(bindings)); else storage?.removeItem(key); } catch { /* Storage is optional. */ }
    status.textContent = message;
    refresh(true);
  }
  form.onsubmit = e => {
    e.preventDefault();
    const term = resolve(target.value), value = diagramSymbol(symbol.value);
    if (!term) { status.textContent = w.unknown; target.focus(); return; }
    if (!value) { status.textContent = w.invalid; symbol.focus(); return; }
    const matches = name => {
      const other = resolve(name);
      return other && keyOf(other) === keyOf(term);
    };
    const original = reserved?.(value);
    if ((original && !matches(original)) || bindings.some(([name,old]) => old === value && !matches(name))) {
      status.textContent = w.used; return;
    }
    bindings = bindings.filter(([name]) => !matches(name));
    target.value = quantityName(term); symbol.value = value;
    bindings.push([target.value, value]);
    save(w.saved);
  };
  for (const [label, values] of [[w.angles,['x','α','β','γ']], [w.sides,['x','X','Y','Z']]]) {
    const group = document.createElement('div');
    group.setAttribute('role','group'); group.setAttribute('aria-label',label);
    const caption = document.createElement('span'); caption.textContent = label;
    group.append(caption);
    for (const value of values) {
      const button = document.createElement('button');
      button.type = 'button'; button.dir = 'ltr'; button.textContent = value;
      button.onclick = () => { symbol.value = value; form.requestSubmit(); };
      group.append(button);
    }
    panel.querySelector('.variable-presets').append(group);
  }
  let touch = false;
  host.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }, true);
  host.addEventListener('click', e => {
    if (!panel.open || !e.target.closest('svg')) return;
    e.stopImmediatePropagation();
    const hit = pick(e.clientX, e.clientY, touch);
    if (hit?.kind !== 'seg' && hit?.kind !== 'ang') { status.textContent = w.unknown; return; }
    target.value = quantityName(hit);
    if (!touch) { symbol.focus({preventScroll:true}); symbol.select(); }
    status.textContent = '';
  }, true);
  refresh();
  return refresh;
}
