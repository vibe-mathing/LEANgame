import LeanGame.HighSchool.Geometry.L11_Trigonometry
import Mathlib.Geometry.Euclidean.Angle.Sphere
import Mathlib.Analysis.SpecialFunctions.Complex.Arg
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Complex
import Mathlib.Analysis.SpecialFunctions.Trigonometric.ArctanDeriv
import Mathlib.Analysis.SpecialFunctions.Integrals.Basic
import Lean.Util.CollectAxioms

/-!
Run from the LeanGame project with `lake env lean /absolute/path/to/Theorems.lean`.
This read-only check imports the site's existing school vocabulary. The final command
checks every declaration named in the adjacent bilingual catalog, including its axioms.
-/

namespace SchoolTrig

open Real SchoolGeo

open EuclideanGeometry in
open scoped EuclideanSpace in
/-- Mathlib proof of the same statement as the school's circumradius axiom. -/
theorem extended_sine_law {A B C O : Point} {R : ℝ} (hT : IsTriangle A B C)
    (hA : len O A = R) (hB : len O B = R) (hC : len O C = R) :
    len B C = 2 * R * sinD (ang B A C) := by
  let _ : Module.Oriented ℝ Point (Fin 2) :=
    ⟨(EuclideanSpace.basisFun (Fin 2) ℝ).toBasis.orientation⟩
  let s : Sphere Point := ⟨O, R⟩
  have hm {P : Point} (h : len O P = R) : P ∈ s := mem_sphere'.mpr h
  have hr := Sphere.dist_div_sin_oangle_eq_two_mul_radius (hm hB) (hm hA) (hm hC)
    hT.ne₁₂.symm hT.ne₂₃ hT.ne₁₃
  have hs : |Real.Angle.sin (∡ B A C)| = sin (∠ B A C) := by
    rw [← Angle.sin_toReal, abs_sin_eq_sin_abs_of_abs_le_pi (Angle.abs_toReal_le_pi _),
      ← angle_eq_abs_oangle_toReal hT.ne₁₂.symm hT.ne₁₃.symm]
  rw [hs] at hr
  rw [len, sinD_ang]
  have ht' : ¬ Collinear ℝ ({B, A, C} : Set Point) := by
    rw [Set.insert_comm B A]
    exact hT
  exact (div_eq_iff (sin_pos_of_not_collinear ht').ne').mp hr

theorem degree_conversion (x : ℝ) :
    sinD x = sin (x * π / 180) ∧ cosD x = cos (x * π / 180) ∧
    tanD x = tan (x * π / 180) := ⟨rfl, rfl, rfl⟩

theorem values_zero : sinD 0 = 0 ∧ cosD 0 = 1 ∧ tanD 0 = 0 :=
  ⟨sinD_0, cosD_0, by simp [tanD]⟩

theorem values_thirty : sinD 30 = 1 / 2 ∧ cosD 30 = √3 / 2 ∧ tanD 30 = 1 / √3 := by
  refine ⟨sinD_30, cosD_30, ?_⟩
  rw [tanD, show (30 : ℝ) * π / 180 = π / 6 by ring, tan_pi_div_six]

theorem values_forty_five : sinD 45 = √2 / 2 ∧ cosD 45 = √2 / 2 ∧ tanD 45 = 1 :=
  ⟨sinD_45, cosD_45, tanD_45⟩

theorem values_sixty : sinD 60 = √3 / 2 ∧ cosD 60 = 1 / 2 ∧ tanD 60 = √3 := by
  refine ⟨sinD_60, cosD_60, ?_⟩
  rw [tanD, show (60 : ℝ) * π / 180 = π / 3 by ring, tan_pi_div_three]

theorem values_ninety : sinD 90 = 1 ∧ cosD 90 = 0 := ⟨sinD_90, cosD_90⟩

/-- Direction components at inclination α, with an arbitrary positive scale. -/
theorem slope {r α : ℝ} (hr : 0 < r) (hα : cosD α ≠ 0) :
    (r * sinD α) / (r * cosD α) = tanD α := by
  rw [tan_identity]
  field_simp [hr.ne', hα]

private theorem acute_radians {x y : ℝ} (hx : 0 ≤ x) (hxy : x < y) (hy : y ≤ 90) :
    0 ≤ x * π / 180 ∧ x * π / 180 < y * π / 180 ∧ y * π / 180 ≤ π / 2 := by
  refine ⟨by positivity, by gcongr, ?_⟩
  nlinarith [mul_le_mul_of_nonneg_right hy pi_pos.le]

theorem sine_increases {x y : ℝ} (hx : 0 ≤ x) (hxy : x < y) (hy : y ≤ 90) :
    sinD x < sinD y := by
  obtain ⟨hl, h, hu⟩ := acute_radians hx hxy hy
  exact sin_lt_sin_of_lt_of_le_pi_div_two (by linarith [pi_pos]) hu h

theorem cosine_decreases {x y : ℝ} (hx : 0 ≤ x) (hxy : x < y) (hy : y ≤ 90) :
    cosD y < cosD x := by
  obtain ⟨hl, h, hu⟩ := acute_radians hx hxy hy
  exact cos_lt_cos_of_nonneg_of_le_pi_div_two hl hu h

theorem tangent_increases {x y : ℝ} (hx : 0 ≤ x) (hxy : x < y) (hy : y < 90) :
    tanD x < tanD y := by
  obtain ⟨hl, h, _⟩ := acute_radians hx hxy hy.le
  apply tan_lt_tan_of_nonneg_of_lt_pi_div_two hl _ h
  nlinarith [mul_lt_mul_of_pos_right hy pi_pos]

/-- The domain hypotheses restore the school convention at the poles of tangent. -/
theorem tangent_solutions {a x : ℝ} (ha : cos a ≠ 0) (hx : cos x ≠ 0) :
    tan x = tan a ↔ ∃ k : ℤ, x = a + k * π := by
  constructor
  · intro h
    rw [tan_eq_sin_div_cos, tan_eq_sin_div_cos, div_eq_div_iff hx ha] at h
    have hs : sin (x - a) = 0 := by rw [sin_sub]; linarith
    obtain ⟨k, hk⟩ := sin_eq_zero_iff.mp hs
    exact ⟨k, by linarith⟩
  · rintro ⟨k, rfl⟩
    exact tan_add_int_mul_pi _ _

theorem inverse_tangent (t : ℝ) : cos (arctan t) ≠ 0 ∧ tan (arctan t) = t :=
  ⟨(cos_arctan_pos t).ne', tan_arctan t⟩

end SchoolTrig

open Lean in
run_cmd do
  let data ← ofExcept (Json.parse (include_str "theorems.json"))
  let rows ← ofExcept data.getArr?
  let mut seen : NameSet := {}
  for row in rows do
    let label ← ofExcept (row.getObjValAs? String "lean")
    let status ← ofExcept (row.getObjValAs? String "status")
    let decl := label.toName
    if seen.contains decl then throwError "Repeated declaration: {decl}"
    seen := seen.insert decl
    let info ← getConstInfo decl
    if !info.isTheorem && !info.isAxiom then throwError "Expected theorem or axiom: {decl}"
    let axioms ← collectAxioms decl
    let foundational : List Name := [``propext, ``Quot.sound, ``Classical.choice]
    let extra := axioms.filter fun a => !(foundational.contains a)
    match status with
    | "proved" => unless extra.isEmpty do throwError "{decl} uses additional axioms: {extra}"
    | "schoolAxiom" =>
      unless info.isAxiom && extra == #[decl] do throwError "Mislabeled school axiom: {decl}"
    | _ => throwError "Unknown verification status: {status}"
    if let .ok raw := row.getObjVal? "gameAxiom" then
      let reference ← ofExcept raw.getStr?
      let gameRule ← getConstInfo reference.toName
      unless gameRule.isAxiom do throwError "Expected a school axiom: {reference}"
      let same ← Elab.Command.liftTermElabM <| Meta.isDefEq gameRule.type info.type
      unless same do throwError "{decl} proves a different statement than {reference}"
  logInfo m!"Verified {rows.size} curriculum entries and their axiom classifications."
