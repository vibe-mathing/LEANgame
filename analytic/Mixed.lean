-- Appended to Guided.lean. Exact polynomial and coordinate answers in Q(√d).
namespace AnalyticMixed
open AnalyticPractice
abbrev Pair := Poly × Poly
abbrev Coeff := Rat × Rat
def liftQ (p : Poly) : Pair := (p, cn 0)
def addP (a b : Pair) : Pair := (plus a.1 b.1, plus a.2 b.2)
def negP (a : Pair) : Pair := (times (-1) a.1, times (-1) a.2)
def mulP (d : Rat) (a b : Pair) : Option Pair := do
  let ac ← multiply a.1 b.1
  let bd ← multiply a.2 b.2
  let ad ← multiply a.1 b.2
  let bc ← multiply a.2 b.1
  return (plus ac (times d bd), plus ad bc)
def constantP (a : Pair) := constant a.1 && constant a.2
def evalP (d : Rat) : Expr → Option Pair
  | .n r => some (liftQ (cn r))
  | .x => some (liftQ (ln 1 0 0))
  | .y => some (liftQ (ln 0 1 0))
  | .neg a => return negP (← evalP d a)
  | .add a b => return addP (← evalP d a) (← evalP d b)
  | .mul a b => do mulP d (← evalP d a) (← evalP d b)
  | .square a => do let p ← evalP d a; mulP d p p
  | .div a b => do
    let p ← evalP d b
    guard (constantP p)
    let u := p.1.c
    let v := p.2.c
    let norm := u*u-d*v*v
    guard (norm != 0)
    mulP d (← evalP d a) (cn (u/norm), cn (-v/norm))
  | .root a => do
    let r ← scalar a
    guard (r >= 0)
    if let some n := exactRoot r then return liftQ (cn n)
    guard (d > 0)
    return (cn 0, cn (← exactRoot (r/d)))
def roots : Expr → List Rat
  | .root a => (scalar a).toList ++ roots a
  | .neg a | .square a => roots a
  | .add a b | .mul a b | .div a b => roots a ++ roots b
  | _ => []
def bases : Input → List Rat
  | .number a => roots a
  | .point a b | .equation a b => roots a ++ roots b
def coeffs (a : Pair) : List Coeff :=
  [a.1.x,a.1.y,a.1.xx,a.1.xy,a.1.yy,a.1.c].zip [a.2.x,a.2.y,a.2.xx,a.2.xy,a.2.yy,a.2.c]
def timesC (d : Rat) (a b : Coeff) : Coeff :=
  (a.1*b.1+d*a.2*b.2,a.1*b.2+a.2*b.1)
def sameEquation (d : Rat) (p q : Pair) : Bool := Id.run do
  let a := coeffs p
  let b := coeffs q
  let some u := (a.take 5).find? (· != (0,0)) | return false
  let some v := (b.take 5).find? (· != (0,0)) | return false
  return (a.map (timesC d v)) == (b.map (timesC d u))
def scalarP (d : Rat) (a : Expr) : Option Coeff := do
  let p ← evalP d a
  guard (constantP p)
  return (p.1.c,p.2.c)
def same (d : Rat) (a b : Input) : Bool := (do
  match a,b with
  | .number lhs, .number rhs => return (← scalarP d lhs) == (← scalarP d rhs)
  | .point h k, .point u v => return (← scalarP d h) == (← scalarP d u) && (← scalarP d k) == (← scalarP d v)
  | .equation h k, .equation u v =>
    return sameEquation d (addP (← evalP d h) (negP (← evalP d k))) (addP (← evalP d u) (negP (← evalP d v)))
  | _,_ => return false : Option Bool).getD false
def equivalentInput (a b : Input) : Bool :=
  (0 :: (bases a ++ bases b).eraseDups.filter (fun d => d > 0 && (exactRoot d).isNone)).any (fun d => same d a b)
def unordered : List Input → List Input → Bool
  | [], ys => ys.isEmpty
  | x::xs, ys => match ys.findIdx? (equivalentInput x) with
    | none => false
    | some i => unordered xs (ys.eraseIdx i)
def check (ordered : Bool) (wanted got : List Input) : Bool :=
  !wanted.isEmpty && wanted.length == got.length &&
    (if ordered then (wanted.zip got).all (fun (x,y) => equivalentInput x y) else unordered wanted got)
end AnalyticMixed
