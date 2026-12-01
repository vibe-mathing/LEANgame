// Bind the letters in a listed theorem to the student's goal and cited rows.
// Each metric premise must match a checked row; only incidence and order can
// be supplied by the question's diagram.
import { citableGeometry, appendixUrl } from './geometry-list.js';
import { applications } from './listed-rules.js';
import { curriculumPatterns } from './curriculum-patterns.js';

const legacy = {
  par_alt: 'alt_angles',
  par_corr: 'corr_angles',
  par_coint: 'cointerior',
  tri_angle_sum: 'tri_sum',
  side_angle_ineq: 'side_angle',
  angle_side_ineq: 'angle_side',
  iso_base_angles: 'iso_base',
  base_angles_iso: 'iso_converse',
  iso_coincide: 'iso_median',
  pythagoras_conv: 'pyth_conv',
  leg_30: 'tri_30',
  kite_main_diag: 'kite_diag',
  pg_opp_sides: 'para_sides',
  opp_sides_pg: 'para_test',
  pg_diag: 'para_diag',
  pg_opp_angles: 'para_angles',
  sim_SAS: 'sim_sas',
  sim_AA: 'sim_aa',
  sim_SSS: 'sim_sss',
  sim_areas: 'sim_area',
  bisector_thm: 'bis_ratio',
  inscribed_same_arc: 'inscribed_same',
  inscribed_diameter: 'semicircle',
  tangent_perp: 'tangent_radius',
};
export const listedReasonId = (id) => legacy[id] || id;
const special = new Set(['regular_circumcircle', 'regular_incircle', 'polygon_angle_sum']);
const transversalTests = new Set(['alt_par', 'corr_par', 'coint_par']);
const letters = (pattern) => [...new Set(pattern.replace(/S[△□]|P_/g, '').match(/[A-Z]/g) || [])];
const fill = (pattern, env) => pattern.replace(/S[△□]|P_|[A-Z]/g, (k) => env[k] || k);
function bind(vars, pool, env, groups, next) {
  const missing = vars.filter((k) => !env[k]);
  if (!missing.length) return next(env);
  const [k, ...rest] = missing;
  const group = groups.find((g) => g.includes(k));
  const used = new Set(
    Object.entries(env)
      .filter(([v]) => !group || group.includes(v) || !groups.some((g) => g.includes(v)))
      .map(([, p]) => p),
  );
  return pool.some((p) => !used.has(p) && bind(rest, pool, { ...env, [k]: p }, groups, next));
}
export function position(condition, env, p, api) {
  const [kind, vars] = condition.split(' ');
  const pts = [...vars].map((x) => env[x]);
  const [a, b, c, d, v, w, o] = pts;
  const side = (x, y, z) => api.sideOf(p, x, y, z);
  const oneSide = (x, y, z, t) => side(x, y, z) * side(x, y, t) > 0;
  switch (kind) {
    case 'tri':
      return Math.abs(side(a, b, c)) === 1;
    case 'convex':
      return api.convexQuad(p, pts);
    case 'polygon':
      return convex(p, pts, api);
    case 'sameSide':
      return oneSide(a, b, c, d);
    case 'oppositeSide':
      return side(a, b, c) * side(a, b, d) < 0;
    case 'circle':
      return p.config.some(
        (q) => q.type === 'circle' && q.o === a && pts.slice(1).every((x) => q.on.includes(x)),
      );
    case 'tangent':
      return p.config.some((q) => q.type === 'tangent' && q.t === b && q.o === c &&
        a!==b && (q.p===a || side(q.p,b,a)===0));
    case 'between':
      return api.between(p, a, b, c);
    case 'line':
      return side(a, b, c) === 0;
    case 'ray':
      return side(a, b, c) === 0 && (api.between(p, a, b, c) || api.between(p, a, c, b));
    case 'insideAngle':
      return oneSide(a, b, c, d) && oneSide(b, d, c, a);
    case 'insideTriangle':
      return oneSide(b, c, a, d) && oneSide(c, d, a, b) && oneSide(d, b, a, c);
    case 'sameArcKind':
      return side(a, b, c) * side(a, b, o) === side(d, v, w) * side(d, v, o);
    default:
      return false;
  }
}
function convex(p, pts, api) {
  return pts.every((a, i) => {
    const b = pts[(i + 1) % pts.length],
      other = pts.filter((x) => x !== a && x !== b);
    const side = api.sideOf(p, a, b, other[0]);
    return Math.abs(side) === 1 && other.every((x) => api.sideOf(p, a, b, x) === side);
  });
}
function polygonBoundary(claim) {
  if (claim.type !== 'eq') return false;
  const angles = [...claim.L.terms, ...claim.R.terms].map((x) => x.t);
  if (angles.length < 3 || angles.some((t) => t.kind !== 'ang')) return false;
  const first = angles[0].p,
    path = [first[0], first[1]],
    vs = angles.map((t) => t.p[1]);
  if (new Set(vs).size !== angles.length) return false;
  while (path.length < vs.length) {
    const prev = path[path.length - 2],
      curr = path[path.length - 1],
      at = angles.find((t) => t.p[1] === curr);
    if (!at || ![at.p[0], at.p[2]].includes(prev)) return false;
    const next = at.p[0] === prev ? at.p[2] : at.p[0];
    if (path.includes(next)) return false;
    path.push(next);
  }
  return path;
}
function polygonSum(p, claim, api) {
  const path = polygonBoundary(claim);
  if (!path || !convex(p, path, api)) return false;
  const terms = path.map(
    (v, i) => '∢' + path[(i + path.length - 1) % path.length] + v + path[(i + 1) % path.length],
  );
  return api.matches(p, claim, [terms.join('+') + '=' + 180 * (path.length - 2)]);
}
export function installListed(api) {
  const { CHECKS, REASONS, parseClaim, normKey, claimPoints } = api;
  const cache = new WeakMap();
  function matchesText(problem, candidate, text) {
    let m = cache.get(problem);
    if (!m) cache.set(problem, (m = new Map()));
    if (!m.has(text)) {
      if (m.size >= 4000) m.clear();
      const parsed = parseClaim(text, problem);
      m.set(text, parsed.ok ? normKey(parsed.claim) : null);
    }
    return m.get(text) === normKey(candidate);
  }
  function apply(pattern, claim, refs, p, witness) {
    if (pattern.refs.length !== refs.length) return false;
    const compatible = (text,c) => {
      if (!text.includes('=')) return true;
      if (c.type !== 'eq') return false;
      if (!/\d/.test(text) && c.L.k !== c.R.k) return false;
      if (/^∢[A-Z]{3}=\d+$/.test(text) && c.of !== 'ang') return false;
      return true;
    };
    if (!compatible(pattern.goal,claim) || refs.some(r => !pattern.refs.some(s => compatible(s,r.claim)))) return false;
    const goals = [pattern.goal, ...pattern.refs];
    // Two triangles can share vertices, as can two chords of the same circle.
    // Each triangle and each chord still has distinct points of its own.
    const groups = (pattern.refs.includes('△ABC∼△DEF') || pattern.position.includes('tri DEF'))
      ? ['ABCHO', 'DEFKP']
      : pattern.position.some((pos) => pos.startsWith('circle OABCD')) && !pattern.goal.includes('המעגל')
        ? ['ABVH', 'CDWK']
        : [];
    function resolve(i, env, unused, order) {
      if (i === goals.length) {
        const vars = letters(pattern.position.map((pos) => pos.split(' ')[1]).join(''));
        return bind(vars, p.pointNames, env, groups, (v) => {
          if (!pattern.position.every(pos => position(pos,v,p,api))) return false;
          if (witness) return witness(v,order)!==false;
          return true;
        });
      }
      const template = goals[i];
      const candidates = i === 0 ? [{ claim }] : unused;
      return candidates.some((row) => {
        // Shapes of predicates and expressions rule out most candidates before binding.
        const c = row.claim;
        if (!compatible(template,c)) return false;
        if (
          (template.includes('=') && c.type !== 'eq') ||
          (template.includes('⊥') && c.type !== 'perp') ||
          (template.includes('∥') && c.type !== 'par') ||
          (template.includes('≅') && c.type !== 'cong') ||
          (template.includes('∼') && c.type !== 'sim')
        )
          return false;
        if (template === '△ABC≅△DEF' || template === '△ABC∼△DEF') {
          for (const [left,right] of [[c.P,c.Q],[c.Q,c.P]]) {
            for (const permutation of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]) {
              const points = [...permutation.map(k=>left[k]),...permutation.map(k=>right[k])];
              const env2 = {...env};
              if (![...'ABCDEF'].every((v,k)=>!env[v] || env[v] === points[k])) continue;
              [...'ABCDEF'].forEach((v,k)=>{env2[v]=points[k];});
              if ((groups.length ? groups : [Object.keys(env2).join('')]).some(group => {
                const names = [...group].map(v=>env2[v]).filter(Boolean);
                return new Set(names).size !== names.length;
              })) continue;
              if (resolve(i+1,env2,i ? unused.filter(x=>x!==row) : unused,i ? [...order,row.n] : order)) return true;
            }
          }
          return false;
        }
        const vars = letters(template);
        const pool=new Set([...claimPoints(c),...(c.type==='tangentc'?[c.o]:[])]);
        // A template may need the endpoint used by the other row, e.g. a
        // radius named by a collinear point, or the side of a whole rectangle.
        if(witness && (c.type==='perp'||c.type==='par')){
          for(const name of [c.la,c.lb])for(const q of name.slice(2))pool.add(q);
        }
        if(witness && c.L)for(const part of [...c.L.terms,...c.R.terms]){
          if(part.t.kind!=='ang')continue;
          const [a,b,d]=part.t.p;
          for(const q of p.pointNames)if(q!==b && (p.rays[b][q]===p.rays[b][a] || p.rays[b][q]===p.rays[b][d]))pool.add(q);
        }
        return bind(
          vars,
          [...pool],
          env,
          groups,
          (v) =>
            matchesText(p, c, fill(template, v)) &&
            resolve(i + 1, v, i === 0 ? unused : unused.filter((x) => x !== row), i ? [...order, row.n] : order),
        );
      });
    }
    return resolve(0, {}, refs, []);
  }
  function citationWitness(p, id, claim, refs, accept=()=>true) {
    let found;
    for (const pattern of curriculumPatterns[id] || []) {
      if (pattern.refs.length !== refs.length) continue;
      const vars = letters([pattern.goal,...pattern.refs,...pattern.position.map(s=>s.split(' ')[1])].join(' '));
      if (vars.every(v=>p.pointNames.includes(v)) && matchesText(p,claim,pattern.goal) &&
          pattern.refs.every((text,i)=>matchesText(p,refs[i].claim,text))) {
        const identity = Object.fromEntries(vars.map(v=>[v,v]));
        if (pattern.position.every(s=>position(s,identity,p,api)) && accept(pattern,identity,refs.map(r=>r.n)))
          return {pattern,env:identity,order:refs.map(r=>r.n)};
      }
      // A polygon may have 26 vertices. Its cyclic boundary gives the binding
      // directly, without enumerating all permutations of its point names.
      const polygon = pattern.position.find(s => s.startsWith('polygon '))?.slice(8);
      if (polygon) {
        const vertices = claim.vertices || polygonBoundary(claim);
        if (vertices?.length !== polygon.length || refs.length !== pattern.refs.length) continue;
        const env = Object.fromEntries([...polygon].map((v,i) => [v,vertices[i]]));
        if (position(pattern.position[0],env,p,api) && matchesText(p,claim,fill(pattern.goal,env)) &&
            refs.every((r,i) => matchesText(p,r.claim,fill(pattern.refs[i],env))) && accept(pattern,env,refs.map(r=>r.n)))
          return {pattern, env, order: refs.map(r => r.n)};
        continue;
      }
      if (apply(pattern,claim,refs,p,(env,order) => {
        if(!accept(pattern,env,order))return false;
        found={pattern,env,order};return true;
      })) return found;
    }
    return null;
  }
  for (const entry of citableGeometry) {
    const id = listedReasonId(entry.id);
    // Number 87 shares its existing forward checker with the listed converse.
    const previous = CHECKS[id];
    if (REASONS[id] && !applications[id]?.length) continue;
    const rules = applications[id] || [];
    if (!rules.length && !special.has(id) && !transversalTests.has(id))
      throw Error('Missing geometry list application: ' + id);
    const counts = new Set(rules.map((r) => r.refs.length));
    const refs = transversalTests.has(id)
      ? 1
      : special.has(id)
        ? id === 'polygon_angle_sum'
          ? 0
          : 1
        : counts.size === 1
          ? [...counts][0]
          : 'many';
    const label = { he: entry.he.replace(/\.$/, ''), en: entry.en.replace(/\.$/, '') };
    REASONS[id] ||= {
      stage: entry.stage,
      kind: 'theorem',
      refs,
      lean: id,
      playable: true,
      short: label,
      name: label,
      statement: { he: entry.he, en: entry.en },
    };
    if (previous) REASONS[id].refs = 'many';
    CHECKS[id] = (claim, rows, p) => {
      const existing = previous?.(claim, rows, p);
      if (existing?.ok) return existing;
      // The student may name either tangent ray with another point on it.
      if (id === 'tangents_bisect' && !rows.length) {
        const tangents = p.config.filter(f => f.type === 'tangent');
        for (const a of tangents) for (const b of tangents) {
          if (a.o !== b.o || a.p !== b.p || a.t >= b.t) continue;
          if (api.matches(p, claim, [`∢${a.t}${a.p}${a.o}=∢${a.o}${a.p}${b.t}`])) {
            return { ok: true, proof: 'tangents_center' };
          }
        }
      }
      if (id === 'rh_diag_bisect' && claim.left?.kind === 'ang' && claim.right?.kind === 'ang') {
        const angles = CHECKS.rhombus_diag(claim, rows, p);
        if (angles.ok) return angles;
      }
      let ok = false;
      if (!rows.some((row) => row.rounded) && normKey(claim) !== 'eq:0') {
        if (transversalTests.has(id)) {
          const check = CHECKS.par_converse(claim, rows, p);
          ok = check.ok && check.proof.startsWith(id + ' ');
        } else if (id === 'polygon_angle_sum') ok = !rows.length && polygonSum(p, claim, api);
        else if (special.has(id)) {
          const target = id === 'regular_circumcircle' ? 'polyCircum' : 'polyIn';
          ok =
            claim.type === 'listed' &&
            claim.kind === target &&
            rows.length === 1 &&
            matchesText(p, rows[0].claim, 'המצולע ' + claim.vertices + ' משוכלל') &&
            convex(p, [...claim.vertices], api);
        } else ok = rules.some((rule) => apply(rule, claim, rows, p));
      }
      const proof = [id, ...rows.map((r) => 's' + r.n)].join(' ');
      return ok ? { ok, proof } : { ok: false, proof, msg: { key: 'reasonNoFit', vars: { rid: id } } };
    };
  }
  for (const entry of citableGeometry) {
    const reason = REASONS[listedReasonId(entry.id)];
    if (entry.n) {
      reason.listNumbers = [entry.n + entry.part];
      reason.listNumber = entry.n;
      reason.listPart = entry.part;
    }
    if (entry.appendix) reason.ministry = { section: entry.appendix, url: appendixUrl(entry.page) };
    if (entry.aliases) reason.searchAliases = entry.aliases;
    reason.statement = { he: entry.he, en: entry.en };
    if (entry.n === 87 || entry.n === 94) reason.name = reason.statement;
  }
  return citationWitness;
}
