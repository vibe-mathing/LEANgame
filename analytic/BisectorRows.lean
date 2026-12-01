-- Loaded after Guided.lean in the on-device kernel.
namespace BisectorRows
open AnalyticPractice

inductive Fact where
  | A | B | P | mid | slope | perpSlope | line | on | equal | pa2 | pb2
  deriving BEq

structure Step where
  fact : Fact
  input : Option Input
  reason : String
  refs : List Nat

def supports (fact : Fact) (reason : String) (cited : List Fact) : Bool :=
  let needs : Option (List Fact) := match fact, reason with
    | .mid, "midpoint" | .slope, "slope" => some [.A, .B]
    | .perpSlope, "perpendicular" => some [.slope]
    | .line, "pointSlope" => some [.mid, .perpSlope]
    | .on, "substitute" => some [.P, .line]
    | .equal, "bisector" => some [.on]
    | .equal, "compare" => some [.pa2, .pb2]
    | .equal, "distance" => some [.A, .B, .P]
    | .pa2, "distance" => some [.P, .A]
    | .pb2, "distance" => some [.P, .B]
    | _, _ => none
  needs.any (fun facts => facts.all cited.contains)

def slopeMatches (input : Option Input) (rise run : Rat) : Bool :=
  if run == 0 then input.isNone else
    (input.bind Input.value) == some (.number (rise/run))

def holds (a b p : Pt) (s : Step) : Bool :=
  let l := bisect a b
  let dx := b.1-a.1
  let dy := b.2-a.2
  let v := s.input.bind Input.value
  a != b && match s.fact with
    | .mid => v == some (.point (mid a b))
    | .slope => slopeMatches s.input dy dx
    | .perpSlope => slopeMatches s.input (-dx) dy
    | .line => match v with
      | some (.equation line) => equivalent line l
      | _ => false
    | .on => evaluate l p == 0
    | .pa2 => v == some (.number (d2 p a))
    | .pb2 => v == some (.number (d2 p b))
    | .equal => d2 p a == d2 p b
    | _ => false

-- A failed row keeps its position and cannot justify a later row.
def check (a b p : Pt) (steps : List Step) : List (Option Fact) :=
  let start : List (Option Fact) := [some .A, some .B, some .P]
  let rows := steps.foldl (fun prev s =>
    let cited := s.refs.filterMap (fun n => if n == 0 then none else prev[n-1]?.join)
    let ok := cited.length == s.refs.length && supports s.fact s.reason cited && holds a b p s
    prev ++ [if ok then some s.fact else none]) start
  rows.drop 3

def allGoals (rows : List (Option Fact)) : Bool :=
  [Fact.line, Fact.on, Fact.equal].all (fun goal => rows.contains (some goal))

end BisectorRows
