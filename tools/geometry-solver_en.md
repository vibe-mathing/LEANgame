# Geometry solver

[Open the solver](../geometry/solver.html?lang=en) from the teacher question bank. Select a school question or load a question JSON file. Edit the givens and goals, then choose **Find a proof**. A goal such as `∢ABC = ?` asks for its value. The table includes the reason and the earlier row numbers for each step. **Check with Lean on this device** runs the school's existing certificate checker and displays its verdict. Solver use saves no student progress.

## Running the same search from the command line

Use `"parameters": ["AB"]` in a question JSON file to ask for a linear expression in `AB`. For example, with `BC-AB=7` as a given and `BC=?` as the goal, the solver returns `BC = AB+7` and cites the given. The browser accepts the same file.

Run these commands in the website repository.

```sh
node tools/solve-geometry.mjs L08 6 --find AD
node tools/solve-geometry.mjs question.json
node tests/geometry-solver.mjs
```

The exact engine also accepts stated coordinates such as `A(5,7)`, line equations such as `AB: y=2x+1`, and coordinate queries such as `y(B)=?`. It preserves the coordinate axes whenever the question refers to them.

For a question about a whole family of figures, the CLI accepts a structured model. For example, save `{"family":"crossedLadders","rightHeight":6,"leftHeight":12}` as `question.json` and run `node tools/solve-geometry.mjs question.json`. It returns the height 4 and Lean source quantifying over every positive wall separation. The `pending-lean` field means the CLI has generated the theorem and proof. A kernel run is required to certify it. Other models in `geometry-loci.mjs` cover integer midsegment lengths in an isosceles triangle, parallel chords, a shortest path via a line, rectangles with equal diagonals, distances inside a rectangle and a rectangular opening in a semicircle. Each model checks its supported input range.

The first example finds 13 by introducing the median of an isosceles triangle. This JSON example has a non-scale drawing and gives the answer `√13`.

```json
{
  "stage": "L08",
  "points": {"A": [0, 3], "B": [4, 0], "C": [1, 0]},
  "segments": ["AB", "AC", "BC"],
  "givens": ["∢ACB = 90°", "AC = 2", "BC = 3"],
  "goal": "AB = ?"
}
```

Add `additionalGoals` for further goals of the same question. All must follow from the supplied givens. The search uses permitted curriculum theorems on named points, the drawing's incidence and order, and algebra over the equations it establishes. It reconstructs just the dependency chain needed for the goals and replays it with the game checker. For example, knowing one leg is 2 and the other 3 yields the equation `AB² = 13`; positivity selects its square root. The solver can add a missing segment or try a median on a supported base configuration. A finite search can finish without finding a proof. The default time budget is five seconds per question, configurable with `--ms`.

## Exact coordinate solver

The exact solver runs locally with Python and the Z3 Python package.

```sh
python -m pip install z3-solver
node tools/solve-geometry.mjs question.json --exact
node tools/solve-geometry.mjs L08 6 --find AD --exact
python tests/geometry-exact.py
```

The coordinate solver assigns unknown real coordinates to distinct named points. It first checks that the givens have a realization. To prove a claim, it searches for a realization violating it. To find a value, it obtains a candidate in one realization and searches for a second realization giving a different value. Only an unsatisfiable second search establishes uniqueness. Rational numbers and algebraic roots stay exact. An underdetermined quantity comes with two example figures. Contradictory givens, an undefined goal, unsupported notation and a timeout have separate outcomes.

The input vocabulary includes lengths, triangle areas, convex quadrilateral areas, rational arithmetic, square roots, integer powers 0–32, strict and non-strict inequalities, plane congruence and similarity, parallels and perpendiculars, and the main parallelogram family. It accepts unsigned angle comparisons, basic trigonometric ratios and rational degree constants whose fraction of a turn has denominator at most 720. An open angle is reported as an exact inverse cosine in degrees. Angle sums are handled by the classroom theorem search. Explicit `config` entries can state betweenness, a nondegenerate triangle, a circle or a tangent. In exact mode `points` can also be an array of point names.

By default the exact solver ignores drawing coordinates. Use `--diagram-order` when the order type of the drawing (orientation and order of collinear points) is intended as part of the hypothesis. Use `--exact --ms 0` for an unlimited search. Quantifier-free polynomial constraints over the reals admit a decision procedure. This guarantee applies after a question has been correctly encoded in that vocabulary. Z3's verdict is independent of a Lean certificate and does not produce classroom proof rows. [Decision procedure](https://www.microsoft.com/en-us/research/publication/solving-non-linear-arithmetic/)

The regression suite replays independently found proofs for all 124 standard questions in stages L01–L11. All 86 numerical goals in that bank are withheld from the search. The mixed workbook, Bagrut exam bank, unrestricted constructions and prose questions are outside this coverage count.

The command also accepts coordinate models for a right trapezoid and its midline, a parallelogram and the midpoints of two opposite sides, the diagonals of a parallelogram, a rectangle folded corner to corner, the common chord of two circles, and the common tangent of two externally touching wheels. For example, `{"family":"intersectingCircles","firstRadius":5,"secondRadius":5,"separation":6}` derives the common chord length 8 and a proof that the line of centers bisects it perpendicularly.
