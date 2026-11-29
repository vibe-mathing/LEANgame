import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum

namespace SchoolAnalytic

def sqDist (x y a b : ℝ) : ℝ := (x - a)^2 + (y - b)^2

/-- The line drawn by the editor is the locus of points equidistant from A and B.
The editor requires distinct endpoints so that its equation defines a line. -/
theorem bisector_locus (x y ax ay bx by_ : ℝ) :
    sqDist x y ax ay = sqDist x y bx by_ ↔
    2 * (bx - ax) * x + 2 * (by_ - ay) * y =
      (bx - ax) * (ax + bx) + (by_ - ay) * (ay + by_) := by
  unfold sqDist
  constructor <;> intro h <;> linarith only [h]

theorem example_bisector (x y : ℝ) :
    sqDist x y 2 1 = sqDist x y 6 9 ↔ x + 2*y = 14 := by
  rw [bisector_locus]
  constructor <;> intro h <;> linarith only [h]

theorem example_midpoint :
    ((2 + 6) / 2 : ℝ) = 4 ∧ ((1 + 9) / 2 : ℝ) = 5 := by norm_num

theorem example_slopes :
    ((9 - 1) / (6 - 2) : ℝ) = 2 ∧ (2 : ℝ) * (-(1/2)) = -1 := by norm_num

theorem example_point :
    (10 : ℝ) + 2*2 = 14 ∧ sqDist 10 2 2 1 = sqDist 10 2 6 9 := by
  constructor
  · norm_num
  · exact (example_bisector 10 2).2 (by norm_num)

end SchoolAnalytic
