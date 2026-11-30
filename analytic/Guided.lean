import Init.Data.Rat
import Init.Data.Nat.Sqrt

namespace AnalyticPractice
abbrev Pt := Rat × Rat
def pt (x y : Rat) : Pt := (x,y)
def origin := pt 0 0
def sq (x : Rat) := x*x
def d2 (p q : Pt) := sq (p.1-q.1) + sq (p.2-q.2)
def sectionPt (p q : Pt) (t : Rat) : Pt := (p.1+t*(q.1-p.1), p.2+t*(q.2-p.2))
def mid (p q : Pt) := sectionPt p q (1/2)
def slope (p q : Pt) := (q.2-p.2)/(q.1-p.1)
def area (p q r : Pt) := ((q.1-p.1)*(r.2-p.2)-(q.2-p.2)*(r.1-p.1)).abs/2

-- Dense coefficients of 1,x,y,x²,xy,y². Equations describe their zero sets.
structure Poly where
  c : Rat
  x : Rat
  y : Rat
  xx : Rat
  xy : Rat
  yy : Rat
  deriving DecidableEq, BEq
def cn (c : Rat) : Poly := ⟨c,0,0,0,0,0⟩
def ln (a b c : Rat) : Poly := ⟨c,a,b,0,0,0⟩
def times (k : Rat) (p : Poly) : Poly := ⟨k*p.c,k*p.x,k*p.y,k*p.xx,k*p.xy,k*p.yy⟩
def plus (p q : Poly) : Poly := ⟨p.c+q.c,p.x+q.x,p.y+q.y,p.xx+q.xx,p.xy+q.xy,p.yy+q.yy⟩
def sub (p q : Poly) := plus p (times (-1) q)
def affine (p : Poly) := p.xx == 0 && p.xy == 0 && p.yy == 0
def constant (p : Poly) := p == cn p.c
def multiply (p q : Poly) : Option Poly :=
  if constant p then some (times p.c q) else if constant q then some (times q.c p)
  else if affine p && affine q then
    some ⟨p.c*q.c,p.x*q.c+p.c*q.x,p.y*q.c+p.c*q.y,p.x*q.x,p.x*q.y+p.y*q.x,p.y*q.y⟩
  else none
def exactRoot (r : Rat) : Option Rat :=
  let root : Rat := (Nat.sqrt r.num.natAbs : Rat) / (Nat.sqrt r.den : Rat)
  if sq root == r then some root else none
inductive Expr where
  | n (r : Rat) | x | y
  | add (a b : Expr) | neg (a : Expr) | mul (a b : Expr) | div (a b : Expr) | root (a : Expr)
  | square (a : Expr)
def Expr.eval : Expr → Option Poly
  | .n r => some (cn r)
  | .x => some (ln 1 0 0)
  | .y => some (ln 0 1 0)
  | .add a b => return plus (← a.eval) (← b.eval)
  | .neg a => return times (-1) (← a.eval)
  | .mul a b => do multiply (← a.eval) (← b.eval)
  | .square a => do let p ← a.eval; multiply p p
  | .div a b => do
      let q ← b.eval
      guard (constant q && q.c != 0)
      return times (1/q.c) (← a.eval)
  | .root a => do
      let p ← a.eval
      guard (constant p)
      return cn (← exactRoot p.c)
def scalar (a : Expr) : Option Rat := do
  let p ← a.eval
  guard (constant p)
  return p.c

def evaluate (p : Poly) (v : Pt) :=
  p.c+p.x*v.1+p.y*v.2+p.xx*sq v.1+p.xy*v.1*v.2+p.yy*sq v.2
def equivalent (p q : Poly) : Bool :=
  let pivot := fun (v : Poly) => [v.x,v.y,v.xx,v.xy,v.yy].find? (· != 0)
  match pivot p, pivot q with
  | some a, some b => times b p == times a q
  | _, _ => false
def through (p q : Pt) := ln (p.2-q.2) (q.1-p.1) (p.1*q.2-p.2*q.1)
def normal (a b : Rat) (p : Pt) := ln a b (-a*p.1-b*p.2)
def parallelAt (l : Poly) (p : Pt) := normal l.x l.y p
def perpAt (l : Poly) (p : Pt) := normal l.y (-l.x) p
def vertical (x : Rat) := ln 1 0 (-x)
def horizontal (y : Rat) := ln 0 1 (-y)
def meet (l k : Poly) : Pt :=
  let det := l.x*k.y-k.x*l.y
  ((l.y*k.c-k.y*l.c)/det,(l.c*k.x-k.c*l.x)/det)
def lineDist2 (l : Poly) (p : Pt) := sq (evaluate l p)/(sq l.x+sq l.y)
def circle (k : Pt) (r2 : Rat) : Poly := ⟨sq k.1+sq k.2-r2,-2*k.1,-2*k.2,1,0,1⟩
def bisect (a b : Pt) := sub (circle a 0) (circle b 0)
def tangent (curve : Poly) (t : Pt) := normal
  (curve.x+2*curve.xx*t.1+curve.xy*t.2) (curve.y+curve.xy*t.1+2*curve.yy*t.2) t
def conic (k : Pt) (a2 b2 : Rat) : Poly :=
  ⟨sq k.1/a2+sq k.2/b2-1,-2*k.1/a2,-2*k.2/b2,1/a2,0,1/b2⟩
def parabY (k : Pt) (p : Rat) : Poly := ⟨sq k.1+4*p*k.2,-2*k.1,-4*p,1,0,0⟩
def parabX (k : Pt) (p : Rat) : Poly := ⟨sq k.2+4*p*k.1,-4*p,-2*k.2,0,0,1⟩
def xAxis := horizontal 0
def yAxis := vertical 0
def lineSlope (l : Poly) := -l.x/l.y
def center (c : Poly) : Pt := (-c.x/(2*c.xx),-c.y/(2*c.yy))
def radius2 (c : Poly) := -(evaluate c (center c))/c.xx
def foot (l : Poly) (p : Pt) := meet l (perpAt l p)
def reflectPt (l : Poly) (p : Pt) := sectionPt p (foot l p) 2
def chordSq (c l : Poly) := 4*(radius2 c-lineDist2 l (center c))
def circleCount (c l : Poly) : Rat :=
  let gap := radius2 c-lineDist2 l (center c)
  if gap < 0 then 0 else if gap == 0 then 1 else 2
def circlePolar (c : Poly) (p : Pt) :=
  let k := center c
  ln (p.1-k.1) (p.2-k.2) (-(p.1-k.1)*k.1-(p.2-k.2)*k.2-radius2 c)
def axisX2 (c : Poly) := -(evaluate c (center c))/c.xx
def axisY2 (c : Poly) := -(evaluate c (center c))/c.yy
def focalParabola (f : Pt) (horizontalDirectrix : Rat) :=
  parabY (pt f.1 ((f.2+horizontalDirectrix)/2)) ((f.2-horizontalDirectrix)/2)

inductive Input where
  | number (a : Expr) | point (u v : Expr) | equation (lhs rhs : Expr)
inductive Value where
  | number (r : Rat) | point (p : Pt) | equation (p : Poly)
  deriving DecidableEq, BEq
def Input.value : Input → Option Value
  | .number a => return .number (← scalar a)
  | .point u v => return .point (← scalar u, ← scalar v)
  | .equation a b => return .equation (sub (← a.eval) (← b.eval))
def givenCurve (entry : Input) : Option Poly := do
  match ← entry.value with
  | .equation p => return p
  | _ => none

inductive Target where
  | num (r : Rat) | length (squared : Rat) | point (p : Pt) | eqn (p : Poly)
  | onBoth (a b : Poly)
  | contact (curve line : Poly)
def holds : Target → Value → Bool
  | .num r, .number s => r == s
  | .length d, .number s => s >= 0 && sq s == d
  | .point a, .point b => a == b
  | .eqn a, .equation b => equivalent a b
  | .onBoth a b, .point p => evaluate a p == 0 && evaluate b p == 0
  | .contact c l, .point p => evaluate c p == 0 && equivalent (tangent c p) l
  | _, _ => false
-- Sets in these exercises contain at most two items. Each required item is
-- matched once, in either order. Two intersection points must be distinct.
def satisfies (targets : List Target) (entries : List Input) : Bool :=
  match targets, entries.mapM Input.value with
  | [t], some [x] => holds t x
  | [t,u], some [x,y] => x != y && ((holds t x && holds u y) || (holds t y && holds u x))
  | _, _ => false
end AnalyticPractice
