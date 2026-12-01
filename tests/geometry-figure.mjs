export const base = {
  A: [0, 0],
  B: [6, 0],
  C: [6, 6],
  D: [0, 6],
  E: [9, 8],
  F: [4, 10],
  G: [3, 3],
  H: [2, 3],
  K: [4, 3],
  M: [1, 2],
  N: [5, 2],
  O: [3, 3],
  P: [5, 7],
  V: [2, 5],
  W: [4, 5],
  X: [4, -2],
};
// The diagram fixes incidence only. Lengths, perpendiculars, shape types and
// similar-triangle correspondences must be obtained from the entered rows.
export function figure(rule) {
  const p = structuredClone(base),
    cs = [];
  for (const condition of rule.position) {
    const [kind, s] = condition.split(' '),
      [a, b, c, d] = s;
    if (kind === 'tangent') cs.push({ type: 'tangent', p: a, t: b, o: c });
    if (s === 'OT' || s === 'OTB') p.T = [3, 0];
    if (s === 'OTB') Object.assign(p, { A: [0, 0], B: [3, 6] });
    if (kind === 'circle') {
      const on = [...s.slice(1)];
      cs.push({ type: 'circle', o: a, on });
      if (s === 'OABCDVW')
        Object.assign(p, { O: [0, 0], A: [5, 0], B: [0, 5], C: [-5, 0], D: [0, -5], V: [-3, -4], W: [3, 4] });
      if (s === 'OABCD') Object.assign(p, { O: [3, 3], A: [0, 0], B: [6, 0], C: [6, 6], D: [0, 6] });
    }
    if (kind === 'between' || kind === 'line' || kind === 'ray') {
      const mid = (x, y) => x.map((n, i) => (n + y[i]) / 2);
      if (s === 'OHK') p[c] = p[b].map((v, i) => 2 * v - p[a][i]);
      else if (['ABH', 'ACK'].includes(s)) p[c] = mid(p[a], p[b]);
      else if (
        (kind === 'line' && ['BHC', 'EKF'].includes(s)) ||
        kind === 'between' ||
        kind === 'ray' ||
        ['AHB', 'CKD', 'ADB', 'AEC'].includes(s)
      )
        p[b] = mid(p[a], p[c]);
    }
    if (kind === 'insideTriangle') p[a] = [0, 1].map((i) => (p[b][i] + p[c][i] + p[d][i]) / 3);
    if (kind === 'insideAngle') p[c] = [0, 1].map((i) => (p[a][i] + p[b][i] + p[d][i]) / 3);
  }
  if (rule.position.includes('between BGE')) {
    p.H = [6, 3];
    p.E = [3, 3];
    p.G = [4, 2];
  }
  if (rule.position.includes('between AHB') && rule.position.includes('circle OAB'))
    Object.assign(p, { O: [3, 3], H: [3, 0] });
  if (rule.position.includes('circle OABK'))
    Object.assign(p, { A: [-4, 3], B: [4, 3], O: [0, 0], H: [0, 3], K: [0, 5] });
  if (rule.refs.includes('ABCD טרפז') && (rule.refs.includes('ABCD חסום במעגל') || rule.position.includes('circle OABCD')))
    Object.assign(p, { O: [0, 0], A: [-3, 4], B: [3, 4], C: [5, 0], D: [-5, 0] });
  if (rule.position.includes('circle OAB') && rule.goal === 'AB קוטר במעגל שמרכזו O')
    Object.assign(p, { O: [0, 0], A: [-4, 0], B: [4, 0], P: [-4, 3], Q: [4, 3] });
  return [p, cs];
}
