import { answerDecimals, checkProof, claimKey, eqVec, parseClaim, termKey, trigRatioSides } from './geo.js?v=explicit-refs-1';

// Expand a right-triangle definition or numerical substitution into checked proof rows.
// The drawing identifies rays. All numerical evidence comes from the proof.
export function findTrigSubstitution(p, rows, upto, text, reason, refs = [], citedOnly = false) {
  if (!/(sin|cos|tan)/i.test(text)) return null;
  const target = parseClaim(text, p).claim;
  if (target?.type !== 'eq') return null;
  const trig = [target.left, target.right].find(t => t?.kind === 'trig' && t.a?.kind === 'ang');
  if (!trig) return null;
  const definitionId = trig.fn + '_def';
  const value = trig === target.left ? target.right : target.left;
  const numeric = value?.kind === 'num';
  if (!numeric && value?.kind !== 'mono') return null;
  const sheetDefinition = 'sheet_' + definitionId;
  if (reason && reason !== definitionId && reason !== sheetDefinition && !(numeric && reason === 'algebra')) return null;
  const definitionReason = reason === sheetDefinition ? reason : definitionId;
  if (!p.allowed.includes(definitionId) || (numeric && !p.allowed.includes('algebra'))) return null;
  if (numeric && (value.v < 0 || (trig.fn !== 'tan' && value.v > 1))) return null;

  const before = rows.slice(0, upto);
  const facts = new Map(), lengths = new Map();
  function remember(claim, source) {
    if (claim?.type !== 'eq') return;
    facts.set(claimKey(claim), source);
    if (!numeric) return;
    const v = eqVec(claim);
    const keys = [...v.keys()].filter(k => k !== '1');
    if (keys.length !== 1 || !keys[0].startsWith('s:')) return;
    const value = -(v.get('1') || 0) / v.get(keys[0]);
    if (value > 0) lengths.set(keys[0], { ...source, value });
  }
  const checked = checkProof(p, before).results.filter(r => r.ok && !r.rounded && r.parsed.ok);
  if (!citedOnly) {
    p.givensParsed.forEach((g,i) => remember(g, { text: p.givens[i].claim }));
    for (const r of checked) remember(r.parsed.claim, { n: r.n });
  }
  // If the student chose one of several equivalent earlier rows, keep that citation.
  for (const r of checked) if (refs.includes(r.n)) remember(r.parsed.claim, { n: r.n });
  const key = s => claimKey(parseClaim(s, p).claim);
  const decimalPlaces = answerDecimals(text);
  const tolerance = p.rounding && decimalPlaces !== null && decimalPlaces >= (p.rounding.min || 0)
    ? 10 ** -decimalPlaces + 1e-12 : 1e-12;
  const A = trig.a.p[1], targetKey = claimKey(target);
  for (const B of p.pointNames) {
    if (A === B) continue;
    for (const C of p.pointNames) {
      if (C === A || C === B) continue;
      const angle = parseClaim(`∢${C}${A}${B} = 0`, p).claim?.left;
      if (!angle || termKey(angle) !== termKey(trig.a)) continue;
      const right = facts.get(key(`∢${A}${C}${B} = 90°`));
      if (!right && !numeric) continue;
      const sides = trigRatioSides(trig.fn, A, B, C);
      const ratio = `${trig.fn}∢${C}${A}${B} = ${sides.join('/')}`;
      const ratioKey = key(ratio);
      const add = [];
      const cite = source => {
        if (source.n) return source.n;
        add.push({ text: source.text, reason: 'given', refs: [], auto: true });
        return upto + add.length;
      };
      if (!numeric) {
        if (ratioKey !== targetKey || !refs.every(n => n === right.n)) continue;
        const rightRef = cite(right);
        add.push({ text, reason: definitionReason, refs: [rightRef], auto: true });
      }
      else {
        const [numerator, denominator] = sides.map(s => lengths.get(termKey({ kind: 'seg', p: [...s] })));
        if (!numerator || !denominator || Math.abs(numerator.value / denominator.value - value.v) > tolerance) continue;
        const existing = facts.get(ratioKey);
        if (!right && !existing) continue;
        if (!refs.every(n => [right?.n, numerator.n, denominator.n, existing?.n].includes(n))) continue;
        const sideRefs = [cite(numerator), cite(denominator)];
        let definitionRef;
        if (existing) definitionRef = cite(existing);
        else {
          const rightRef = cite(right);
          add.push({ text: ratio, reason: definitionReason, refs: [rightRef], auto: true });
          definitionRef = upto + add.length;
        }
        add.push({ text, reason: 'algebra', refs: [...sideRefs, definitionRef].sort((a,b) => a-b), auto: true });
      }
      if (checkProof(p, [...before, ...add]).results.slice(upto).every(r => r.ok)) {
        return { rows: add, theorem: true, foldSteps: add.length > 1, line: 'trigRatioLine', done: 'trigRatioDone' };
      }
    }
  }
  return null;
}
