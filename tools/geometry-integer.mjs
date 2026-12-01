// With the half-base on the horizontal axis and height h, the equal side
// squares to b²+h². The segment joining the two indicated midpoints has
// displacement (b/2,h/2), so its square is (b²+h²)/4.
export function integerMidsegment({ perimeter }) {
  if (!Number.isSafeInteger(perimeter) || perimeter < 5 || perimeter > 120) return;
  const first = Math.floor(perimeter / 8) + 1;
  const last = Math.ceil(perimeter / 4) - 1;
  if (last < first) return;
  const values = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const choices = values.map((i) => 'n=' + i).join(' ∨ ');
  const steps = [
    'theorem examGoal (n : ℕ) :',
    ' (∃ b h s : ℝ, 0<b ∧ 0<h ∧ 0<s ∧ s^2=b^2+h^2 ∧',
    '  4*(n:ℝ)^2=b^2+h^2 ∧ 2*s+2*b=' + perimeter + ') ↔ (' + choices + ') := by',
    ' constructor',
    ' · rintro ⟨b,h,s,hb,hh,hs,he,hn,hp⟩',
    '   have n0 : 0 ≤ (n:ℝ) := Nat.cast_nonneg n',
    '   have e : (s-2*n)*(s+2*n)=0 := by nlinarith only [he,hn]',
    '   have es := (mul_eq_zero.mp e).resolve_right (by positivity)',
    '   have bs : b<s := by',
    '     by_contra! le',
    '     have h1 := mul_nonneg (sub_nonneg.mpr le) (show 0≤b+s by linarith)',
    '     nlinarith only [he,h1,mul_self_pos.mpr (ne_of_gt hh)]',
    '   have lo : ' +
      (first - 1) +
      ' < n := by exact_mod_cast (show (' +
      (first - 1) +
      ':ℝ)<(n:ℝ) by linarith)',
    '   have hi : n < ' + (last + 1) + ' := by exact_mod_cast (show (n:ℝ)<(' + (last + 1) + ':ℝ) by linarith)',
    '   omega',
    ' · intro allowed',
    values.length > 1 ? '   rcases allowed with ' + values.map(() => 'rfl').join('|') : '   subst n',
  ];
  for (const n of values) {
    const twiceB = perimeter - 4 * n,
      rad4 = 16 * n * n - twiceB * twiceB;
    const b = '(' + twiceB + '/2)',
      h = '(Real.sqrt ' + rad4 + '/2)';
    steps.push((values.length > 1 ? '   · ' : '   ') + 'refine ⟨' + b + ', ' + h + ', ' + 2 * n + ', ?_⟩');
    const indent = values.length > 1 ? '     ' : '   ';
    steps.push(indent + 'have he : (Real.sqrt ' + rad4 + ')^2=(' + rad4 + ':ℝ) := Real.sq_sqrt (by norm_num)');
    steps.push(indent + 'refine ⟨by norm_num, by positivity, by norm_num, ?_, ?_, by norm_num⟩ <;> nlinarith only [he]');
  }
  return { answer: { integerLengths: values }, source: steps.join('\n') + '\n#print axioms examGoal' };
}
