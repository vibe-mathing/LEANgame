import { answerDecimals, checkProof, claimKey, eqVec, parseClaim, termKey } from './geo.js';

// Expand one numerical sine into ordinary, independently checked proof rows.
// The drawing identifies rays. All numerical evidence comes from the proof.
export function findSineSubstitution(p, rows, upto, text, reason, refs = []) {
  if ((reason && reason !== 'sin_def' && reason !== 'algebra') || !p.allowed.includes('sin_def') || !p.allowed.includes('algebra')) return null;
  const target = parseClaim(text, p).claim;
  if (target?.type !== 'eq') return null;
  const sine = [target.left, target.right].find(t => t?.fn === 'sin' && t.a?.kind === 'ang');
  const number = [target.left, target.right].find(t => t?.kind === 'num');
  if (!sine || !number || number.v < 0 || number.v > 1) return null;

  const before = rows.slice(0, upto);
  const facts = new Map(), lengths = new Map();
  function remember(claim, source) {
    if (claim?.type !== 'eq') return;
    facts.set(claimKey(claim), source);
    const v = eqVec(claim);
    const keys = [...v.keys()].filter(k => k !== '1');
    if (keys.length !== 1 || !keys[0].startsWith('s:')) return;
    const value = -(v.get('1') || 0) / v.get(keys[0]);
    if (value > 0) lengths.set(keys[0], { ...source, value });
  }
  p.givensParsed.forEach((g,i) => remember(g, { text: p.givens[i].claim }));
  const checked = checkProof(p, before).results.filter(r => r.ok && !r.rounded && r.parsed.ok);
  for (const r of checked) remember(r.parsed.claim, { n: r.n });
  // If the student chose one of several equivalent earlier rows, keep that citation.
  for (const r of checked) if (refs.includes(r.n)) remember(r.parsed.claim, { n: r.n });
  const key = s => claimKey(parseClaim(s, p).claim);
  const seg = (a,b) => lengths.get(termKey({ kind: 'seg', p: [a,b] }));
  const decimalPlaces = answerDecimals(text);
  const tolerance = p.rounding && decimalPlaces !== null && decimalPlaces >= (p.rounding.min || 0)
    ? 10 ** -decimalPlaces + 1e-12 : 1e-12;
  const A = sine.a.p[1];
  for (const B of p.pointNames) {
    const hyp = seg(A,B);
    if (!hyp) continue;
    for (const C of p.pointNames) {
      if (C === A || C === B) continue;
      const opposite = seg(B,C);
      if (!opposite || Math.abs(opposite.value / hyp.value - number.v) > tolerance) continue;
      const angle = parseClaim(`∢${C}${A}${B} = 0`, p).claim?.left;
      if (!angle || termKey(angle) !== termKey(sine.a)) continue;
      const right = facts.get(key(`∢${A}${C}${B} = 90°`));
      if (!right) continue;
      const add = [];
      const cite = source => {
        if (source.n) return source.n;
        add.push({ text: source.text, reason: 'given', refs: [], auto: true });
        return upto + add.length;
      };
      const ratio = `sin∢${C}${A}${B} = ${B}${C}/${A}${B}`;
      const existing = facts.get(key(ratio));
      const sideRefs = [cite(opposite), cite(hyp)];
      let definition;
      if (existing) definition = cite(existing);
      else {
        const rightRef = cite(right);
        add.push({ text: ratio, reason: 'sin_def', refs: [rightRef], auto: true });
        definition = upto + add.length;
      }
      if (!refs.every(n => [right.n, opposite.n, hyp.n, existing?.n].includes(n))) continue;
      add.push({ text, reason: 'algebra', refs: [...sideRefs, definition].sort((a,b) => a-b), auto: true });
      if (checkProof(p, [...before, ...add]).results.slice(upto).every(r => r.ok)) {
        return { rows: add, theorem: true, foldSteps: true, line: 'sineLine', done: 'sineDone' };
      }
    }
  }
  return null;
}
