// Lengths are positive integers. All squared values and products below stay
// within JavaScript's exact integer range. Lean receives rational literals.
const dimension = n => Number.isSafeInteger(n) && n > 0 && n <= 1000;
function reduced(n, d) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d <= 0) throw RangeError('Invalid rational');
  let a = Math.abs(n), b = d;
  while (b) [a, b] = [b, a % b];
  return [n / a, d / a];
}
function rational(n, d) {
  const [a, b] = reduced(n, d);
  return b === 1 ? String(a) : '(' + a + ' / ' + b + ')';
}
function squareRoot(n, d = 1) {
  const [a, b] = reduced(n, d), u = Math.floor(Math.sqrt(a)), v = Math.floor(Math.sqrt(b));
  if (u*u === a && v*v === b) return rational(u,v);
  return '(Real.sqrt ' + rational(a,b) + ')';
}
function squareFact(answer, square) {
  return '  have rootSquare : ' + answer + '^2 = (' + square + ' : ℝ) := by ' +
    (answer.includes('Real.sqrt') ? 'apply Real.sq_sqrt; norm_num' : 'norm_num');
}
function proof(answer, lines) {
  return {answer, source: [...lines, '#print axioms examGoal'].join('\n')};
}
function strip({shortBase: b, longBase: c, slantedSide: s}) {
  if (![b,c,s].every(dimension) || c <= b || s <= c-b) return;
  const h2 = s*s-(c-b)**2, h = squareRoot(h2);
  const area = h.includes('Real.sqrt') ? '('+rational(3*b+c,8)+' * '+h+')' : rational((3*b+c)*Number(h),8);
  // The vertical leg is the y-axis. The midpoints have height t, and the
  // midpoint on the slanted leg has abscissa e. The last premise is shoelace.
  return proof({height:h,shortBaseStripArea:area},[
    'theorem examGoal (h t e area : ℝ) (hh : 0<h)',
    ' (hs : ('+c+'-'+b+' : ℝ)^2+h^2='+s+'^2) (ht : 2*t=h) (he : 2*e='+b+'+'+c+')',
    ' (ha : 2*area='+b+'*h+e*h-'+b+'*t-e*t) : h='+h+' ∧ area='+area+' := by',
    squareFact(h,h2),
    '  have height : h='+h+' := (sq_eq_sq₀ hh.le (by positivity)).mp (by nlinarith only [rootSquare, hs])',
    '  have midpoint : e=('+b+'+'+c+' : ℝ)/2 := by linarith only [he]',
    '  rw [midpoint] at ha',
    '  exact ⟨height, by linarith only [ha, ht, height]⟩',
  ]);
}
function midpointStrip() {
  // A=(0,0), B=(b,0), D=(u,v), C=(u+b,v). E and F lie on the two bases.
  return proof({parallelSides:true,areaRatio:'(1 / 2)'},[
    'theorem examGoal (b u v e f : ℝ) (hb : 0<b) (hv : 0<v)',
    ' (he : 2*e=b) (hf : 2*f=2*u+b) :',
    ' e+f=b+u ∧ 0<b-e ∧ (b*v+f*v-u*v-e*v)/(2*b*v)=1/2 := by',
    '  have midpoint : e+f=b+u := by linarith',
    '  have offset : f=u+e := by linarith',
    '  refine ⟨midpoint, by linarith, ?_⟩',
    '  rw [offset]',
    '  apply (div_eq_iff (by positivity : 2*b*v≠0)).mpr',
    '  ring',
  ]);
}
function diagonals({base:a, side:b, knownDiagonalSquared:q}) {
  if (![a,b].every(dimension) || !Number.isSafeInteger(q) || q <= (a-b)**2 || q >= (a+b)**2) return;
  const cosine = rational(a*a+b*b-q,2*a*b), square = 2*(a*a+b*b)-q, diagonal = squareRoot(square);
  // D=(x,y), B=(a,0), C=(a+x,y). The projection x/b is cos(DAB).
  return proof({angleCosine:cosine,otherDiagonal:diagonal},[
    'theorem examGoal (x y d : ℝ) (hd : 0≤d) (side : x^2+y^2='+b+'^2)',
    ' (known : (x-'+a+')^2+y^2='+q+') (other : d^2=(x+'+a+')^2+y^2) :',
    ' x/'+b+'='+cosine+' ∧ d='+diagonal+' := by',
    squareFact(diagonal,square),
    '  constructor',
    '  · nlinarith only [side, known]',
    '  · apply (sq_eq_sq₀ hd (by positivity)).mp',
    '    nlinarith only [side, known, other, rootSquare]',
  ]);
}
function fold({width:w,height:h}) {
  if (![w,h].every(dimension) || h>w) return;
  const e = rational(w*w+h*h,2*w), f = rational(w*w-h*h,2*w);
  const numerator=h*h*(w*w+h*h), denominator=w*w;
  const length=squareRoot(numerator,denominator);
  return proof({creaseOnBase:e,creaseLength:length},[
    'theorem examGoal (e f l : ℝ) (hl : 0≤l)',
    ' (he : e^2=('+w+'-e)^2+'+h+'^2) (hf : f^2+'+h+'^2=('+w+'-f)^2)',
    ' (length : l^2=(f-e)^2+'+h+'^2) : e='+e+' ∧ l='+length+' := by',
    squareFact(length,rational(numerator,denominator)),
    '  have right : e='+e+' := by nlinarith only [he]',
    '  have left : f='+f+' := by nlinarith only [hf]',
    '  rw [right, left] at length',
    '  exact ⟨right, (sq_eq_sq₀ hl (by positivity)).mp (by nlinarith only [length,rootSquare])⟩',
  ]);
}
function chord({firstRadius:r,secondRadius:s,separation:d}) {
  if (![r,s,d].every(dimension) || d<=Math.abs(r-s) || d>=r+s) return;
  const projN=r*r-s*s+d*d, proj=rational(projN,2*d);
  const n=4*d*d*r*r-projN*projN, sq=rational(n,d*d), length=squareRoot(n,d*d);
  // The centers are (0,0) and (d,0). Distinct intersections have opposite
  // ordinates. Their midpoint is (proj,0) and their difference is vertical.
  return proof({midpointAbscissa:proj,perpendicularBisector:true,chord:length},[
    'theorem examGoal (x y u v l : ℝ) (different : x≠u ∨ y≠v) (hl : 0≤l)',
    ' (ha : x^2+y^2='+r+'^2) (hb : u^2+v^2='+r+'^2)',
    ' (hc : (x-'+d+')^2+y^2='+s+'^2) (hd : (u-'+d+')^2+v^2='+s+'^2)',
    ' (length : l^2=(x-u)^2+(y-v)^2) : x=u ∧ y+v=0 ∧ x='+proj+' ∧ l='+length+' := by',
    squareFact(length,sq),
    '  have hx : x='+proj+' := by nlinarith only [ha,hc]',
    '  have hu : u='+proj+' := by nlinarith only [hb,hd]',
    '  have hxu : x=u := hx.trans hu.symm',
    '  have hy : y≠v := different.resolve_left (by intro h; exact h hxu)',
    '  have prod : (y-v)*(y+v)=0 := by rw [hxu] at ha; nlinarith only [ha,hb]',
    '  have opp := (mul_eq_zero.mp prod).resolve_left (sub_ne_zero.mpr hy)',
    '  have hv : v= -y := by linarith only [opp]',
    '  rw [hx,hu,hv] at length',
    '  rw [hx] at ha',
    '  exact ⟨hxu, opp, hx, (sq_eq_sq₀ hl (by positivity)).mp (by nlinarith only [ha,length,rootSquare])⟩',
  ]);
}
function tangent({firstRadius:r,secondRadius:s}) {
  if (![r,s].every(dimension)) return;
  const d=squareRoot(4*r*s);
  const area=d.includes('Real.sqrt')?'('+rational(r+s,2)+' * '+d+')':rational((r+s)*Number(d),2);
  // T=(0,0), S=(x,0), O=(0,r), K=(x,s). The length of OK is r+s.
  return proof({contactDistance:d,area},[
    'theorem examGoal (x a : ℝ) (hx : 0≤x) (touching : x^2+('+r+'-'+s+' : ℝ)^2=('+r+'+'+s+' : ℝ)^2)',
    ' (shoelace : 2*a=x*'+s+'+x*'+r+') : x='+d+' ∧ a='+area+' := by',
    squareFact(d,4*r*s),
    '  have length : x='+d+' := (sq_eq_sq₀ hx (by positivity)).mp (by nlinarith only [touching,rootSquare])',
    '  exact ⟨length, by linarith only [shoelace,length]⟩',
  ]);
}
export const coordinateModels = {
  rightTrapezoidMidline:strip, parallelogramMidpointStrip:midpointStrip, parallelogramDiagonals:diagonals,
  rectangleFold:fold, intersectingCircles:chord, externallyTangentWheels:tangent,
};
