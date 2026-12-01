// Start with the named shapes, perpendiculars and sides of the actual problem.
// Each emitted candidate still has to pass the same inference and proof replay.
import { figureCondition } from './geo.js';

export function* directRules(problem, tick) {
  const { pointNames, segments, givens, givensParsed } = problem;
  const angles = (a, b, c) => '∢' + a + b + c;
  const rule = (reason, text, premises = []) => ({ reason, text, premises });
  for (const [i, g] of givensParsed.entries()) {
    if (g.type !== 'eq' || g.left?.kind !== 'seg' || g.right?.kind !== 'seg') continue;
    const first = g.left.p,
      second = g.right.p,
      a = first.find((x) => second.includes(x));
    if (!a) continue;
    const b = first.find((x) => x !== a),
      c = second.find((x) => x !== a);
    if (b === c) continue;
    for (const h of pointNames) {
      if (!figureCondition(problem, 'between', b + h + c) || !figureCondition(problem, 'tri', a + b + c))
        continue;
      const refs = [givens[i].claim, b + h + '=' + h + c];
      yield rule('iso_median', a + h + '⊥' + b + c, refs);
      yield rule('iso_median', angles(a, h, b) + '=90', refs);
      yield rule('iso_median', angles(a, h, c) + '=90', refs);
    }
  }
  for (const [i, c] of givensParsed.entries()) {
    if (c.type !== 'quad') continue;
    const ref = [givens[i].claim],
      q = c.P;
    const rectangle = ['rectangle', 'square'].includes(c.kind);
    const rhombus = ['rhombus', 'square'].includes(c.kind);
    const area = 'S□' + q.join('') + '=';
    for (let k = 0; k < 4; k++) {
      const [a, b, d, e] = q.slice(k).concat(q.slice(0, k));
      if (rectangle || rhombus || c.kind === 'parallelogram') {
        yield rule('para_sides', a + b + '=' + d + e, ref);
        yield rule('para_def', a + b + '∥' + d + e, ref);
      }
      if (rhombus) yield rule('quad_props', a + b + '=' + b + d, ref);
      if (rectangle) {
        yield rule('quad_props', angles(a, b, d) + '=90', ref);
        yield rule('rect_diag', a + d + '=' + b + e, ref);
        yield rule('quad_area', area + a + b + '*' + b + d, ref);
      }
      if (rhombus) yield rule('quad_area', area + a + d + '*' + b + e + '/2', ref);
      if (c.kind === 'square') yield rule('quad_area', area + a + b + '²', ref);
      if (rectangle || rhombus || c.kind === 'parallelogram')
        for (const o of pointNames) {
          if (figureCondition(problem, 'between', a + o + d) && figureCondition(problem, 'between', b + o + e))
            yield rule('para_diag', a + o + '=' + o + d, ref);
        }
    }
  }
  const edges = new Set();
  const key = (a, b) => (a < b ? a + b : b + a);
  for (const [a, b] of segments) {
    const line = [
      a,
      b,
      ...pointNames.filter((o) => o !== a && o !== b && figureCondition(problem, 'between', a + o + b)),
    ];
    for (const x of line) for (const y of line) if (x !== y) edges.add(key(x, y));
  }
  const triangles = [];
  for (const a of pointNames)
    for (const b of pointNames) {
      if (a >= b || !edges.has(key(a, b))) continue;
      for (const h of pointNames)
        if (h !== a && h !== b && figureCondition(problem, 'between', a + h + b))
          yield rule('segment_add', a + h + '+' + h + b + '=' + a + b);
    }
  for (const [i, a] of pointNames.entries())
    for (const [j, b] of pointNames.entries()) {
      if (j <= i || !edges.has(key(a, b))) continue;
      for (const c of pointNames.slice(j + 1)) {
        tick();
        if (edges.has(key(a, c)) && edges.has(key(b, c)) && figureCondition(problem, 'tri', a + b + c))
          triangles.push([a, b, c]);
      }
    }
  for (const sides of triangles) {
    const [x, y, z] = sides;
    yield rule('tri_sum', [angles(x, y, z), angles(y, z, x), angles(z, x, y)].join('+') + '=180');
    for (let i = 0; i < 3; i++) {
      const [a, b, c] = sides.slice(i).concat(sides.slice(0, i));
      const right = angles(a, b, c) + '=90',
        perp = a + b + '⊥' + b + c,
        area = 'S△' + a + b + c + '=';
      yield rule('perp_def', right, [perp]);
      yield rule('iso_base', angles(b, a, c) + '=' + angles(a, c, b), [a + b + '=' + b + c]);
      yield rule('iso_converse', a + b + '=' + b + c, [angles(b, a, c) + '=' + angles(a, c, b)]);
      yield rule('pythagoras', a + b + '²+' + b + c + '²=' + a + c + '²', [right]);
      yield rule('tri_area', area + a + b + '*' + b + c + '/2', [perp]);
      yield rule('tri_30', '2' + b + c + '=' + a + c, [right, angles(b, a, c) + '=30']);
      yield rule('tri_30', '2' + a + b + '=' + a + c, [right, angles(a, c, b) + '=30']);
      for (const [s, t] of [
        [a, c],
        [c, a],
      ]) {
        const angle = angles(b, s, t);
        yield rule('sin_def', 'sin' + angle + '=' + b + t + '/' + s + t, [right]);
        yield rule('cos_def', 'cos' + angle + '=' + b + s + '/' + s + t, [right]);
        yield rule('tan_def', 'tan' + angle + '=' + b + t + '/' + b + s, [right]);
      }
    }
  }
}
