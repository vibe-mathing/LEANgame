import { integerMidsegment } from './geometry-integer.mjs';
import { coordinateModels } from './geometry-coordinate-models.mjs';

// These families quantify over all positions, so a proof in one drawn figure
// cannot settle them. Coordinates below are in axes along the base or walls.
// Each answer is derived from the input dimensions and accompanied by Lean 4 source.
function fraction(n, d) {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const g = gcd(Math.abs(n), d);
  return d / g === 1 ? String(n / g) : '(' + n / g + ' / ' + d / g + ')';
}
const valid = (n) => Number.isSafeInteger(n) && n > 0 && n <= 10000;
const cert = (answer, source) => ({ answer, source: source.trim() + '\n#print axioms examGoal' });
const root = (n) => (Number.isInteger(Math.sqrt(n)) ? String(Math.sqrt(n)) : 'Real.sqrt ' + n);
function rectangle({ diagonal: d, perimeter: p }) {
  if (![d, p].every(valid) || p * p <= 4 * d * d || p * p > 8 * d * d) return;
  const area = fraction(p * p - 4 * d * d, 8);
  return cert(
    { largerArea: true, area },
    [
      'theorem examGoal :',
      ' (∀ a b c d : ℝ, 0 < a → 0 < b → 0 < c → 0 < d →',
      '  a^2+b^2=c^2+d^2 → 2*(a+b)>2*(c+d) → a*b>c*d) ∧',
      ' (∀ a b : ℝ, a^2+b^2=' + d + '^2 → 2*(a+b)=' + p + ' → a*b=' + area + ') := by',
      ' constructor',
      ' · intro a b c d ha hb hc hd he hp',
      '   have h := mul_pos (show 0 < (a+b)-(c+d) by linarith) (show 0 < a+b+(c+d) by linarith)',
      '   nlinarith only [h,he]',
      ' · intro a b hd hp',
      '   have hs : a+b=(' + p + ':ℝ)/2 := by linarith',
      '   have he : (a+b)^2=((' + p + ':ℝ)/2)^2 := congrArg (fun x : ℝ => x^2) hs',
      '   nlinarith only [hd,he]',
    ].join('\n'),
  );
}
function ladders({ rightHeight: u, leftHeight: v }) {
  if (![u, v].every(valid)) return;
  const h = fraction(u * v, u + v),
    t = fraction(v, u + v),
    s = fraction(u, u + v);
  return cert(
    { height: h, independentOfWidth: true },
    [
      'theorem examGoal (w : ℝ) (hw : 0 < w) :',
      ' (∀ t s : ℝ, w*t=w*(1-s) → ' + u + '*t=' + v + '*s → ' + u + '*t=' + h + ') ∧',
      ' (∃ t s : ℝ, 0<t ∧ t<1 ∧ 0<s ∧ s<1 ∧ w*t=w*(1-s) ∧ ' + u + '*t=' + h + ' ∧ ' + v + '*s=' + h + ') := by',
      ' constructor',
      ' · intro t s hx hy',
      '   have e : w*(t-(1-s))=0 := by linarith [hx]',
      '   have f := (mul_eq_zero.mp e).resolve_left (ne_of_gt hw)',
      '   linarith',
      ' · refine ⟨' + t + ', ' + s + ', ?_⟩',
      '   norm_num <;> ring',
    ].join('\n'),
  );
}
function flag({ distances }) {
  if (!Array.isArray(distances) || distances.length !== 4 || !distances.every(valid)) return;
  const [a, b, c, d] = distances,
    compatible = a * a + c * c === b * b + d * d;
  const sq = ['x^2+y^2', '(w-x)^2+y^2', '(w-x)^2+(h-y)^2', 'x^2+(h-y)^2'];
  const sum = '(' + sq[0] + ')+(' + sq[2] + ')=(' + sq[1] + ')+(' + sq[3] + ')';
  // The identity alone can refute the measurements. Agreement with it does
  // not establish existence inside a nondegenerate rectangle.
  if (compatible) return;
  const given = sq.map((z, i) => '(' + z + ')=' + distances[i] + '^2').join(' ∧ ');
  return cert(
    { identity: 'PA² + PC² = PB² + PD²', measurementsPossible: false },
    'theorem examGoal (w h x y : ℝ) : (' +
      sum +
      ') ∧ ¬ (' +
      given +
      ') := by\n' +
      ' constructor\n · ring\n · rintro ⟨h1,h2,h3,h4⟩\n   nlinarith only [h1,h2,h3,h4]',
  );
}
function tunnel({ diameter, area }) {
  if (![diameter, area].every(valid) || diameter % 2) return;
  const r = diameter / 2,
    rr = r * r;
  if (area >= rr) return;
  const s = root(rr + area),
    d = root(rr - area);
  const sum = '(' + s + ' : ℝ)',
    dif = '(' + d + ' : ℝ)',
    v = 'Real.sqrt (' + rr + '/2)';
  const values = [
    [sum + '+' + dif, '(' + sum + '-' + dif + ')/2'],
    [sum + '-' + dif, '(' + sum + '+' + dif + ')/2'],
  ];
  const sq = (v) => (v.startsWith('Real.sqrt') ? 'Real.sq_sqrt (by norm_num)' : 'by norm_num');
  const proveCase = (x, y) => '(b-a=' + x + ' ∧ h=' + y + ')';
  const pairs = values.map(([x, y]) => proveCase(x, y)).join(' ∨ ');
  const feasible = values
    .map(
      ([x, y]) =>
        '(((' +
        x +
        ')/2)^2+(' +
        y +
        ')^2=' +
        rr +
        ' ∧ (' +
        x +
        ')*(' +
        y +
        ')=' +
        area +
        ' ∧ 0<(' +
        x +
        ') ∧ 0<(' +
        y +
        '))',
    )
    .join(' ∧ ');
  const a = Math.sqrt(rr + area),
    b = Math.sqrt(rr - area);
  const display = [a, b].every(Number.isInteger)
    ? [
        [a + b, (a - b) / 2],
        [a - b, (a + b) / 2],
      ]
    : values;
  return cert(
    { widthHeight: display, maxArea: rr, optimalWidth: '2*' + v, optimalHeight: v },
    [
      'theorem examGoal :',
      ' (∀ a b h : ℝ, a<b → 0<h → a^2+h^2=' + rr + ' → b^2+h^2=' + rr + ' →',
      '  a = -b ∧ (b-a)*h ≤ ' + rr + ' ∧ ((b-a)*h=' + area + ' → ' + pairs + ')) ∧',
      ' (' + feasible + ') ∧',
      ' (0<' + v + ' ∧ (' + v + ')^2+(' + v + ')^2=' + rr + ' ∧ 2*(' + v + ')*(' + v + ')=' + rr + ') := by',
      ' have hs : (' + s + ' : ℝ)^2=' + String(rr + area) + ' := ' + sq(s),
      ' have hd : (' + d + ' : ℝ)^2=' + String(rr - area) + ' := ' + sq(d),
      ' have hsp : 0<(' + s + ' : ℝ) := by positivity',
      ' have hdp : 0≤(' + d + ' : ℝ) := by positivity',
      ' have hsd : (' + d + ' : ℝ)<(' + s + ' : ℝ) := by nlinarith',
      ' refine ⟨?_, ?_, ?_⟩',
      ' · intro a b h hab hh ha hb',
      '   have he : (b-a)*(a+b)=0 := by nlinarith only [ha,hb]',
      '   have hz := (mul_eq_zero.mp he).resolve_left (by linarith)',
      '   have haeq : a = -b := by linarith',
      '   refine ⟨haeq, by rw [haeq]; nlinarith [sq_nonneg (b-h)], ?_⟩',
      '   intro harea',
      '   rw [haeq] at harea',
      '   have e1 : (b+h-' + sum + ')*(b+h+' + sum + ')=0 := by nlinarith only [hb,harea,hs]',
      '   have e2 : (b-h-' + dif + ')*(b-h+' + dif + ')=0 := by nlinarith only [hb,harea,hd]',
      '   have e3 := (mul_eq_zero.mp e1).resolve_right (by linarith)',
      '   rcases mul_eq_zero.mp e2 with ep|en',
      '   · left; constructor <;> linarith',
      '   · right; constructor <;> linarith',
      ' · refine ⟨⟨?_, ?_, ?_, ?_⟩, ⟨?_, ?_, ?_, ?_⟩⟩ <;> first | (norm_num <;> done) | nlinarith only [hs,hd,hsd,hdp,hsp]',
      ' · have hq : (' + v + ')^2=(' + rr + ':ℝ)/2 := Real.sq_sqrt (by norm_num)',
      '   exact ⟨by positivity, by nlinarith, by nlinarith⟩',
    ].join('\n'),
  );
}
function chords({ longChord: l, shortChord: s, offset: h }) {
  if (![l, s, h].every(valid) || l <= s || l % 2 || s % 2) return;
  const a = l / 2,
    b = s / 2,
    r2 = a * a + h * h,
    d2 = r2 - b * b,
    d = Math.sqrt(d2);
  if (!Number.isInteger(d)) return;
  const small = d - h,
    large = d + h;
  return cert(
    { distances: [small, large], positions: ['same side', 'opposite sides'] },
    [
      'theorem examGoal :',
      ' (∀ x y t r : ℝ, x<y → x^2+t^2=r → y^2+t^2=r → x = -y) ∧',
      ' (∀ t : ℝ, ' +
        b +
        '^2+t^2=(' +
        r2 +
        ':ℝ) → |t-' +
        h +
        '|=' +
        small +
        ' ∨ |t-' +
        h +
        '|=' +
        large +
        ') ∧',
      ' (((' + a + ' : ℝ)^2+' + h + '^2=' + r2 + ') ∧',
      '  ((' + b + ' : ℝ)^2+' + d + '^2=' + r2 + ' ∧ |(' + d + ' : ℝ)-' + h + '|=' + small + ') ∧',
      '  ((' + b + ' : ℝ)^2+(-' + d + ')^2=' + r2 + ' ∧ |(-' + d + ' : ℝ)-' + h + '|=' + large + ')) := by',
      ' refine ⟨?_, ?_, by norm_num⟩',
      ' · intro x y t r hxy h1 h2',
      '   have e : (y-x)*(x+y)=0 := by nlinarith only [h1,h2]',
      '   have hz := (mul_eq_zero.mp e).resolve_left (by linarith)',
      '   linarith',
      ' · intro t h',
      '   have e : (t-' + d + ')*(t+' + d + ')=0 := by nlinarith only [h]',
      '   rcases mul_eq_zero.mp e with hp|hn',
      '   · left',
      '     have ht : t=' + d + ' := by linarith',
      '     rw [ht] <;> norm_num',
      '   · right',
      '     have ht : t= -' + d + ' := by linarith',
      '     rw [ht] <;> norm_num',
    ].join('\n'),
  );
}
function station({ separation: w, nearHeight: a, farHeight: b }) {
  if (![w, a, b].every(valid)) return;
  const c = a + b,
    d = Math.hypot(w, c);
  if (!Number.isInteger(d)) return;
  const x = fraction(w * a, c),
    u = fraction(d * a, c),
    v = fraction(d * b, c);
  return cert(
    { distanceFromFirstFoot: x, minimum: d },
    [
      'theorem examGoal :',
      ' (∀ x u v : ℝ, 0≤x → x≤' + w + ' → 0≤u → 0≤v → u^2=x^2+' + a + '^2 → v^2=(' + w + '-x)^2+' + b + '^2 →',
      '  ' + d + '≤u+v ∧ (u+v=' + d + ' → x=' + x + ')) ∧',
      ' (∃ x u v : ℝ, 0≤x ∧ x≤' +
        w +
        ' ∧ 0≤u ∧ 0≤v ∧ u^2=x^2+' +
        a +
        '^2 ∧ v^2=(' +
        w +
        '-x)^2+' +
        b +
        '^2 ∧ x=' +
        x +
        ' ∧ u+v=' +
        d +
        ') := by',
      ' constructor',
      ' · intro x u v hx hw hu hv h1 h2',
      '   have bound (z k n : ℝ) (hz : 0≤z) (hk : 0≤k) (hn : 0≤n) (he : n^2=z^2+k^2) : ' +
        w +
        '*z+' +
        c +
        '*k≤' +
        d +
        '*n := by',
      '     by_contra! neg',
      '     have hh := mul_pos (sub_pos.mpr neg) (show 0<(' + w + '*z+' + c + '*k)+' + d + '*n by linarith)',
      '     nlinarith only [hh,he,sq_nonneg (' + c + '*z-' + w + '*k)]',
      '   have first := bound x ' + a + ' u hx (by norm_num) hu h1',
      '   have second := bound (' + w + '-x) ' + b + ' v (by linarith) (by norm_num) hv h2',
      '   constructor',
      '   · linarith',
      '   · intro eq',
      '     have sharp : ' + w + '*x+' + c + '*' + a + '=' + d + '*u := by linarith',
      '     have squares := congrArg (fun t : ℝ => t^2) sharp',
      '     have zero : (' + c + '*x-' + w + '*' + a + ')^2=0 := by nlinarith only [squares,h1]',
      '     nlinarith',
      ' · exact ⟨' + x + ', ' + u + ', ' + v + ', by norm_num⟩',
    ].join('\n'),
  );
}
const models = {
  ...coordinateModels,
  isoscelesIntegerMidsegment: integerMidsegment,
  equalDiagonalRectangles: rectangle,
  crossedLadders: ladders,
  rectangleDistances: flag,
  semicircleOpening: tunnel,
  parallelChords: chords,
  shortestBrokenPath: station,
};
export function solveLocus(input) {
  const proof = Object.hasOwn(models, input?.family) ? models[input.family](input) : null;
  return proof ? { status: 'generated', verification: 'pending-lean', ...proof } : { status: 'unsupported' };
}
