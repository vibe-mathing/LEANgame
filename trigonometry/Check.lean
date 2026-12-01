import Init.Data.Nat.Sqrt

set_option maxRecDepth 4096
set_option maxHeartbeats 2000000

namespace TrigPractice

-- Outward-rounded fixed-point intervals. All operations used by the decision
-- procedure reduce on integers inside the kernel, including transcendental inputs.
def scale : Int := 10^28
structure I where
  lo : Int
  hi : Int
  deriving Repr, BEq, Inhabited

def point (n : Int) : I := ⟨n,n⟩
def whole (n : Int) : I := point (n*scale)
def upperDiv (a b : Int) := -((-a)/b)
def frac (n : Int) (d : Nat) : I := ⟨n*scale/d, upperDiv (n*scale) d⟩
def plus (a b : I) : I := ⟨a.lo+b.lo,a.hi+b.hi⟩
def neg (a : I) : I := ⟨-a.hi,-a.lo⟩
def minus (a b : I) := plus a (neg b)
def mul (a b : I) : I :=
  let x := a.lo*b.lo; let y := a.lo*b.hi; let z := a.hi*b.lo; let w := a.hi*b.hi
  ⟨min (min x y) (min z w) / scale, upperDiv (max (max x y) (max z w)) scale⟩
def inv (a : I) : Option I := do
  guard (a.lo > 0 || a.hi < 0)
  let f := fun (x : Int) => if x > 0 then scale^2 / x else -(upperDiv (scale^2) (-x))
  let g := fun (x : Int) => if x > 0 then upperDiv (scale^2) x else -(scale^2 / (-x))
  return ⟨f a.hi, g a.lo⟩
def divide (a b : I) : Option I := return mul a (← inv b)
def byNat (a : I) (n : Nat) : I := ⟨a.lo/n,upperDiv a.hi n⟩
def mag (a : I) := max a.lo.natAbs a.hi.natAbs
def root (a : I) : Option I := do
  guard (a.lo ≥ 0)
  let low := Nat.sqrt (a.lo*scale).toNat
  let n := (a.hi*scale).toNat
  let high := Nat.sqrt n
  return ⟨low,if high*high == n then (high : Int) else (high+1 : Nat)⟩
def pi : I := ⟨31415926535897932384626433832,31415926535897932384626433833⟩
def rad (a : I) := byNat (mul a pi) 180
def deg (a : I) := divide (mul a (whole 180)) pi
def widen (a : I) : I := ⟨a.lo-1,a.hi+1⟩
def circular (a : I) (cosine : Bool) : Option I := do
  let turns := (a.lo+a.hi+2*pi.lo)/(4*pi.lo)
  let x := minus a (mul (whole (2*turns)) pi)
  guard (mag x ≤ (4*scale).toNat)
  let x2 := neg (mul x x)
  let mut term := if cosine then whole 1 else x
  let mut sum := term
  for j in List.range (28) do
    let n := 2*j + (if cosine then 1 else 2)
    term := byNat (mul term x2) (n*(n+1))
    sum := plus sum term
  -- Taylor remainder ≤ 4^57/57! < 10^-28.
  return widen sum
def arctan (a : I) : Option I := do
  let mut x := a
  for _ in List.range (3) do
    let s ← root (plus (whole 1) (mul x x))
    x ← divide x (plus (whole 1) s)
  guard (mag x ≤ (scale/4).toNat)
  let ratio := neg (mul x x)
  let mut term := x
  let mut sum := term
  for j in List.range (25) do
    term := mul term ratio
    sum := plus sum (byNat term (2*j+3))
  -- Alternating remainder for |x| ≤ 1/4 is at most (1/4)^53/53.
  return mul (whole 8) (widen sum)
def arcsin (x : I) : Option I := do
  if x == whole 1 then return byNat pi 2
  if x == whole (-1) then return neg (byNat pi 2)
  let s ← root (minus (whole 1) (mul x x))
  arctan (← divide x s)
def exponential (a : I) : Option I := do
  guard (mag a ≤ (1000*scale).toNat)
  let x := byNat a 2048
  let mut term := whole 1
  let mut sum := term
  for j in List.range (30) do
    term := byNat (mul term x) (j+1)
    sum := plus sum term
  let mut z := widen sum
  for _ in List.range (11) do z := mul z z
  return z
def logarithm (a : I) : Option I := do
  guard (a.lo > 0)
  let mut x := a
  let mut factor := 2
  for _ in List.range (12) do
    if x.lo < scale/2 || x.hi > 2*scale then
      x ← root x
      factor := 2*factor
  let t ← divide (minus x (whole 1)) (plus x (whole 1))
  guard (mag t ≤ (scale/2).toNat)
  let t2 := mul t t
  let mut term := t
  let mut sum := t
  for j in List.range (50) do
    term := mul term t2
    sum := plus sum (byNat term (2*j+3))
  return mul (whole factor) (widen sum)
def power (a b : I) : Option I := do
  if b.lo == b.hi && b.lo % scale == 0 then
    let k := b.lo / scale
    if k == 0 then return whole 1
    if k == 1 then return a
    if k == -1 then return ← inv a
    if k == 2 then return mul a a
    guard (k.natAbs ≤ 1024)
    let mut z := whole 1
    let mut base := a
    let mut e := k.natAbs
    for _ in List.range (11) do
      if e > 0 then
        if e%2 == 1 then z := mul z base
        e := e/2
        if e > 0 then base := mul base base
        guard (mag z < 2^2048 && mag base < 2^2048)
    if k < 0 then inv z else return z
  else exponential (mul b (← logarithm a))
-- Exact special angles also keep symbolic school proofs small.
def sineDegrees (x : I) : Option I := do
  if x.lo == x.hi && x.lo % scale == 0 then
    let n := (x.lo/scale)%360
    let a := if n > 180 then 360-n else n
    let b := if a > 90 then 180-a else a
    let sign := fun v => if n > 180 then neg v else v
    if b == 0 then return whole 0
    if b == 30 then return sign (frac 1 2)
    if b == 45 then return sign (byNat (← root (whole 2)) 2)
    if b == 60 then return sign (byNat (← root (whole 3)) 2)
    if b == 90 then return sign (whole 1)
  circular (rad x) false
inductive Fn where
  | sqrt | abs | ln | exp | sin | cos | tan | asin | acos | atan
  | sind | cosd | tand | asind | acosd | atand | rad | deg
def Fn.run : Fn → I → Option I
  | .sqrt, x => root x
  | .abs, x => some (if x.hi < 0 then neg x else if x.lo < 0 then ⟨0,mag x⟩ else x)
  | .ln, x => logarithm x
  | .exp, x => exponential x
  | .sin, x => circular x false
  | .cos, x => circular x true
  | .tan, x => do divide (← circular x false) (← circular x true)
  | .asin, x => arcsin x
  | .acos, x => do return minus (byNat pi 2) (← arcsin x)
  | .atan, x => arctan x
  | .sind, x => sineDegrees x
  | .cosd, x => sineDegrees (plus x (whole 90))
  | .tand, x => do divide (← sineDegrees x) (← sineDegrees (plus x (whole 90)))
  | .asind, x => do TrigPractice.deg (← arcsin x)
  | .acosd, x => do TrigPractice.deg (minus (byNat pi 2) (← arcsin x))
  | .atand, x => do TrigPractice.deg (← arctan x)
  | .rad, x => some (TrigPractice.rad x)
  | .deg, x => TrigPractice.deg x
inductive Expr where
  | bad | var (key : Nat) | num (n : Int) (d : Nat) | pi | e
  | fn (f : Fn) (x : Expr) | neg (x : Expr)
  | add (a b : Expr) | mul (a b : Expr) | div (a b : Expr) | pow (a b : Expr)
def Expr.eval : Expr → Option I
  | .bad => none
  | .var _ => none
  | .num n d => if d == 0 then none else some (frac n d)
  | .pi => some TrigPractice.pi
  | .e => exponential (whole 1)
  | .neg x => return TrigPractice.neg (← x.eval)
  | .fn f x => do f.run (← x.eval)
  | .add a b => return plus (← a.eval) (← b.eval)
  | .mul a b => return TrigPractice.mul (← a.eval) (← b.eval)
  | .div a b => do divide (← a.eval) (← b.eval)
  | .pow a b => do power (← a.eval) (← b.eval)

-- Same numeric precision contract as the exercise editor. Compare entire
-- enclosures, never mere overlap. A rounded entry carries its typed precision.
def withinPrecision (target actual : I) (places : Nat := 0) : Bool :=
  let dist := mag (minus target actual)
  let base := max (mag target) scale.toNat
  dist*2^47 ≤ base || (places ≥ 2 && places ≤ 100 && dist*10^places ≤ scale.toNat)
inductive Kind where | ordered | unordered | any | rounded deriving BEq
inductive Part where
  | choice (key : Nat) (selected : Option Nat)
  | values (kind : Kind) (targets entries : List Expr) (places : Nat)
-- Structural insertion sort also reduces in the small browser kernel.
def insertBy (le : α → α → Bool) (x : α) : List α → List α
  | [] => [x]
  | y::ys => if le x y then x::y::ys else y::insertBy le x ys
def sortedBy (le : α → α → Bool) (xs : List α) := xs.foldr (insertBy le) []
def Part.check : Part → Bool
  | .choice key selected => selected == some key
  | .values kind targets entries places => Id.run do
    let some ts := targets.mapM Expr.eval | return false
    let some es := entries.mapM Expr.eval | return false
    if ts.isEmpty || es.isEmpty then return false
    if kind == .any then return es.length == 1 && ts.any (fun t => withinPrecision t es.head!)
    if ts.length != es.length then return false
    let ordered := fun (xs : List I) => if kind == .unordered then sortedBy (fun a b => a.lo ≤ b.lo) xs else xs
    return ((ordered ts).zipWith (fun t a => withinPrecision t a (if kind == .rounded then places else 0)) (ordered es)).all id

end TrigPractice
