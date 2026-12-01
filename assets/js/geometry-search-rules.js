// Instantiate the same named-point theorem patterns used for curriculum certificates.
import { curriculumPatterns } from './curriculum-patterns.js';
import { figureCondition } from './geo.js';

const extra = [];
function rule(reason, goal, refs, position) {
  extra.push({ reason, goal, refs, position });
}
rule('radii', 'OA=OB', [], ['circle OAB']);
rule('sin_def', 'sin∢BAC=BC/AB', ['∢ACB=90'], ['tri ABC']);
rule('cos_def', 'cos∢BAC=AC/AB', ['∢ACB=90'], ['tri ABC']);
rule('tan_def', 'tan∢BAC=BC/AC', ['∢ACB=90'], ['tri ABC']);
rule('law_sines', 'BC/sin∢BAC=AB/sin∢ACB', [], ['tri ABC']);
rule('law_sines_2r', 'AB/sin∢ACB=2OA', [], ['circle OABC', 'tri ABC']);
rule('law_cosines', 'BC²=AB²+AC²-2AB*AC*cos∢BAC', [], ['tri ABC']);
rule('tri_area', 'S△ABC=AB*AC*sin∢BAC/2', [], ['tri ABC']);
rule('tri_area', 'S△ABC=BC*AH/2', ['AH⊥BC'], ['tri ABC', 'line BHC']);
rule('tri_area', 'S△ABC=BC*AB/2', ['AB⊥BC'], ['tri ABC']);
rule('quad_area', 'S□ABCD=AB*BC', ['ABCD מלבן'], ['convex ABCD']);
rule('quad_area', 'S□ABCD=AC*BD/2', ['ABCD מעוין'], ['convex ABCD']);
rule('quad_area', 'S□ABCD=AB*DH', ['ABCD מקבילית', 'DH⊥AB'], ['convex ABCD', 'line AHB']);

const rules = [
  ...Object.entries(curriculumPatterns).flatMap(([reason, patterns]) =>
    patterns.map((pattern) => ({ reason, ...pattern })),
  ),
  ...extra,
];
const basic = new Set(
  (
    'segment_add angle_add perp_def straight_angle adj_angles vert_angles tri_sum ext_angle ' +
    'iso_base iso_converse iso_median para_def para_sides para_angles para_diag para_test rect_diag kite_diag ' +
    'pg_adj_angles iso_trap_angles rh_diag_perp rh_diag_bisect quad_props quad_area midseg_tri midseg_trap median_hyp ' +
    'tri_30 pythagoras pyth_conv radii inscribed_central semicircle tangent_radius tangents_eq cyclic_quad ' +
    'alt_angles corr_angles cointerior alt_par corr_par coint_par thales bis_ratio tri_area sin_def cos_def tan_def ' +
    'law_sines law_sines_2r law_cosines tri_ineq side_angle angle_side SAS ASA SSS SSA cpct_side cpct_angle ' +
    'sim_aa sim_sss sim_sas sim_parts'
  ).split(' '),
);
const templateTokens = /S[△□]|P_|[A-Z]/g;
const letters = (s) => [...new Set(s.replace(/S[△□]|P_/g, '').match(/[A-Z]/g) || [])];
const instantiate = (s, env) => s.replace(templateTokens, (k) => env[k] || k);
const rotations = (s) => [...s].map((_, i) => s.slice(i) + s.slice(0, i));
const orders = (s) => [...rotations(s), ...rotations([...s].reverse().join(''))];
function* tuples(points, n, prefix = '') {
  if (n > points.length) return;
  if (prefix.length === n) {
    yield prefix;
    return;
  }
  for (const p of points) if (!prefix.includes(p)) yield* tuples(points, n, prefix + p);
}

export function* groundRules(p, targets, extended, tick) {
  const names = p.pointNames;
  const joined = new Set();
  const pair = (a, b) => [a, b].sort().join('');
  for (const [a, b] of p.segments) {
    const line = [
      a,
      b,
      ...names.filter((c) => c !== a && c !== b && figureCondition(p, 'between', a + c + b)),
    ];
    for (const x of line) for (const y of line) if (x !== y) joined.add(pair(x, y));
  }
  const edge = (a, b) => !p.segments.length || joined.has(pair(a, b));
  const perimeter = (s) => [...s].every((x, i) => edge(x, s[(i + 1) % s.length]));
  const figures = new Map();
  function relation(kind, size, drawn) {
    const key = kind + size + drawn;
    if (figures.has(key)) return figures.get(key);
    const rows = [];
    if (kind === 'circle') {
      for (const c of p.config.filter((x) => x.type === 'circle'))
        for (const ring of tuples(c.on, size - 1)) {
          tick();
          rows.push(c.o + ring);
        }
    } else if (kind === 'polygon') {
      // A polygon named by the goal or by a given supplies its cyclic boundary.
      for (const c of [...p.givensParsed, ...targets]) {
        const s = c?.vertices || '';
        if (s.length === size && figureCondition(p, kind, s)) rows.push(...orders(s));
      }
    } else {
      for (const s of tuples(names, size)) {
        tick();
        if ((drawn || kind === 'convex') && !perimeter(s)) continue;
        if (kind === 'insideAngle' && ![s[0], s[2], s[3]].every((x) => edge(x, s[1]))) continue;
        if (figureCondition(p, kind, s)) rows.push(s);
      }
    }
    figures.set(key, rows);
    return rows;
  }
  const allowed = new Set(p.allowed);
  const targetKinds = targets.map((c) => c?.of || c?.type);
  const wantedArea = [...p.givensParsed, ...targets].some(
    (c) =>
      c?.L &&
      [...c.L.terms, ...c.R.terms].some(
        (x) => ['area', 'area4'].includes(x.t.kind) || x.t.str?.includes('S'),
      ),
  );
  const noCircle = !p.config.some((x) => x.type === 'circle');
  for (const r of rules) {
    if (!allowed.has(r.reason) || (extended ? basic.has(r.reason) : !basic.has(r.reason))) continue;
    if (
      !extended &&
      ['tri_ineq', 'side_angle', 'angle_side'].includes(r.reason) &&
      !targets.some((c) => c.type === 'ineq') &&
      !p.givensParsed.some((c) => c.type === 'ineq')
    )
      continue;
    if (!extended && /area/.test(r.reason) && !wantedArea) continue;
    if (!extended && r.reason.startsWith('law_') && !targetKinds.some((k) => k !== 'ang')) continue;
    const variables = letters([r.goal, ...r.refs, ...r.position.map((s) => s.split(' ')[1])].join(' '));
    const twoTriangles = r.position.includes('tri DEF');
    if (!twoTriangles && variables.length > names.length) continue;
    if (r.position.some((s) => s.startsWith('circle ')) && noCircle) continue;
    const conditions = [...r.position];
    // Many quadrilateral properties put the shape only in the premise.
    if (
      !conditions.some((s) => /^(convex|polygon) /.test(s)) &&
      [r.goal, ...r.refs].some((s) => /^ABCD /.test(s))
    )
      conditions.push('convex ABCD');
    // Bind triangle correspondences from drawn triangles. Vertices shared across
    // the two triangles are allowed, including a non-identity self-correspondence.
    if (twoTriangles && !conditions.includes('tri ABC')) conditions.push('tri ABC');
    const relations = conditions
      .map((s) => {
        const [kind, vars] = s.split(' ');
        const drawn =
          kind === 'tri' &&
          (twoTriangles || !['vert_angles', 'adj_angles', 'angle_add', 'perp_def'].includes(r.reason));
        return { vars, rows: relation(kind, vars.length, drawn) };
      })
      .sort((a, b) => a.rows.length - b.rows.length);
    if (relations.some((x) => !x.rows.length)) continue;
    const env = {};
    const group = (v) => (twoTriangles ? ('ABCHO'.includes(v) ? 1 : 2) : 0);
    function bind(v, x) {
      if (env[v]) return env[v] === x;
      if (Object.keys(env).some((k) => group(k) === group(v) && env[k] === x)) return false;
      env[v] = x;
      return true;
    }
    function* visit(i) {
      tick();
      if (i < relations.length) {
        const { vars, rows } = relations[i];
        for (const row of rows) {
          tick();
          const fresh = [...vars].filter((v) => !env[v]);
          if ([...vars].every((v, j) => bind(v, row[j]))) yield* visit(i + 1);
          for (const v of fresh) delete env[v];
        }
        return;
      }
      const missing = variables.find((v) => !env[v]);
      if (missing) {
        for (const x of names)
          if (bind(missing, x)) {
            yield* visit(i);
            delete env[missing];
          }
        return;
      }
      if (twoTriangles && 'ABC'.split('').every((v, i) => env[v] === env['DEF'[i]])) return;
      yield {
        reason: r.reason,
        text: instantiate(r.goal, env),
        premises: r.refs.map((s) => instantiate(s, env)),
      };
    }
    yield* visit(0);
  }
}
