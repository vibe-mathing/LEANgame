import Init.Data.Rat
-- This file follows trigonometry/Check.lean in the on-device checker.
namespace CurriculumRows

-- A monomial's key is a product of distinct variable primes with multiplicity.
-- Each polynomial has one nonzero coefficient per key.
abbrev Poly := List (Nat × Rat)
def addTerm (m : Nat) (c : Rat) : Poly → Poly
  | [] => if c == 0 then [] else [(m,c)]
  | (n,b)::ps =>
    if n == m then if c+b == 0 then ps else (n,c+b)::ps
    else (n,b)::addTerm m c ps
def scalar (c : Rat) : Poly := addTerm 1 c []
def add (p q : Poly) := p.foldl (fun acc t => addTerm t.1 t.2 acc) q
def scalePoly (c : Rat) (p : Poly) := p.foldl (fun acc t => addTerm t.1 (c*t.2) acc) []
def mul (p q : Poly) := p.foldl (fun acc t =>
  q.foldl (fun acc u => addTerm (t.1*u.1) (t.2*u.2) acc) acc) []
def same (p q : Poly) := (add p (scalePoly (-1) q)).isEmpty
def proportional (p q : Poly) := match p with
  | [] => false
  | (m,c)::_ => match q.lookup m with
    | none => false
    | some k => same (scalePoly k p) (scalePoly c q)
def factors (p : Poly) := if p.all (fun t => t.1 == 1) then [] else [p]

structure Form where
  num : Poly
  den : Poly
  zeros : List Poly   -- numerator factors whose zeros matter when dividing
  holes : List Poly   -- all nonconstant divisors in the original expression

inductive E where
  | val (r : Rat) | var (prime : Nat)
  | neg (a : E) | add (a b : E) | mul (a b : E) | div (a b : E) | pow (a : E) (n : Nat)
def one : Form := ⟨scalar 1, scalar 1, [], []⟩
def times (a b : Form) : Form :=
  ⟨mul a.num b.num, mul a.den b.den, a.zeros++b.zeros, a.holes++b.holes⟩
def E.form : E → Option Form
  | .val r => some ⟨scalar r, scalar 1, [], []⟩
  | .var v => some ⟨[(v,1)], scalar 1, [[(v,1)]], []⟩
  | .neg x => do
    let a ← x.form
    return {a with num := scalePoly (-1) a.num}
  | .add x y => do
    let a ← x.form
    let b ← y.form
    let num := CurriculumRows.add (CurriculumRows.mul a.num b.den) (CurriculumRows.mul b.num a.den)
    return ⟨num, CurriculumRows.mul a.den b.den, factors num, a.holes++b.holes⟩
  | .mul x y => do return times (← x.form) (← y.form)
  | .div x y => do
    let a ← x.form
    let b ← y.form
    guard (!b.num.isEmpty)
    return ⟨CurriculumRows.mul a.num b.den, CurriculumRows.mul a.den b.num, a.zeros, a.holes++b.holes++b.zeros⟩
  | .pow x n => do
    let a ← x.form
    guard (n ≤ 12)
    let v := (List.range n).foldl (fun acc _ => times acc a) one
    return {v with holes := a.holes}

def expression (target input : E) (equation : Bool) : Bool := Id.run do
  let some a := target.form | return false
  let some b := input.form | return false
  -- The question supplies the target's domain. A submission may not introduce
  -- another excluded point, even if later cancellation hides its denominator.
  if !b.holes.all (fun h => a.holes.any (proportional h)) then return false
  let left := mul a.num b.den
  let right := mul b.num a.den
  return if equation then proportional left right else same left right

-- Two globally defined linear inequalities with the same boundary must also
-- agree on which side is feasible. Only a positive scale preserves that side.
def sameHalfPlane (target input : E) : Bool := Id.run do
  let some a := target.form | return false
  let some b := input.form | return false
  if !a.holes.isEmpty || !b.holes.isEmpty then return false
  let left := mul a.num b.den
  let right := mul b.num a.den
  let some (key,c) := left.find? (fun t => t.1 != 1) | return false
  let some d := right.lookup key | return false
  return c*d > 0 && proportional left right

-- Use exact rationals for ordinary school arithmetic. Delegate radicals and
-- transcendental values to the existing bounded-interval decision procedure.
def exact? : TrigPractice.Expr → Option Rat
  | .num n d => if d == 0 then none else some ((n : Rat)/(d : Rat))
  | .neg a => do return -(← exact? a)
  | .add a b => do return (← exact? a)+(← exact? b)
  | .mul a b => do return (← exact? a)*(← exact? b)
  | .div a b => do
    let v ← exact? b
    guard (v != 0)
    return (← exact? a)/v
  | .pow a b => do
    let x ← exact? a
    let y ← exact? b
    guard (y.den == 1 && y.num.natAbs ≤ 128 && !(x == 0 && y < 0))
    guard ((x.num.natAbs.log2 + x.den.log2 + 1) * y.num.natAbs ≤ 2048)
    let v := x^y.num.natAbs
    return if y < 0 then 1/v else v
  | _ => none

def aboveMean (sample : List TrigPractice.Expr) : Bool := Id.run do
  let some [a,b,c,d] := sample.mapM exact? | return false
  return 3*d > a+b+c

def medianWitness (sample medians : List TrigPractice.Expr) : Bool := Id.run do
  let some [a,b,c,d] := sample.mapM exact? | return false
  let some [before,after] := medians.mapM exact? | return false
  let lo := min (min a b) c
  let hi := max (max a b) c
  let mid := a+b+c-lo-hi
  -- Inserting d into three sorted values gives these two middle values.
  let newMid := (max lo (min mid d) + min hi (max mid d))/2
  return before == mid && after == newMid && newMid ≤ mid

def number (target input : TrigPractice.Expr) (places : Nat) : Bool := Id.run do
  if let some t := exact? target then
    if let some s := exact? input then
      return t == s || (t.den != 1 && places ≥ 2 && places ≤ 24 &&
                         (t-s).abs ≤ 1/(10^places : Rat))
  let some t := target.eval | return false
  let some s := input.eval | return false
  return TrigPractice.withinPrecision t s places
def unordered : List TrigPractice.Expr → List (TrigPractice.Expr × Nat) → Bool
  | [], es => es.isEmpty
  | t::ts, es => (List.range es.length).any fun i =>
    match es[i]? with
    | some (e,p) => number t e p && unordered ts (es.eraseIdx i)
    | none => false
end CurriculumRows
