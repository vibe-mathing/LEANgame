namespace IndependentTrig
open TrigPractice TrigTable

deriving instance BEq for Fn
deriving instance BEq for Expr

abbrev Equation := Expr × Expr
abbrev Bindings := List (Nat × Expr)

structure Fact where
  key : Nat
  kind : Kind
  values : List Expr
structure Rule where
  reason : Nat
  needs : List Nat
  result : Nat
structure Reading where
  key : Nat
  -- none denotes a complete proposition in the question's vocabulary.
  entries : Option (List Expr)
  places : Nat
structure Row where
  readings : List Reading
  equation : Option Equation
  reason : Nat
  refs : List Nat
structure Exercise where
  facts : List Fact
  givens : List Nat
  rules : List Rule
  goalSets : List (List Nat)
  forms : List (Nat × Equation)
  nonnegative : List Nat
structure Evidence where
  keys : List Nat
  equation : Option Equation

def sub (env : Bindings) : Expr → Expr
  | .var k => (env.lookup k).getD (.var k)
  | .neg x => .neg (sub env x)
  | .fn f x => .fn f (sub env x)
  | .add x y => .add (sub env x) (sub env y)
  | .mul x y => .mul (sub env x) (sub env y)
  | .div x y => .div (sub env x) (sub env y)
  | .pow x y => .pow (sub env x) (sub env y)
  | x => x

def scalar (f : Fact) : Option Expr := do
  guard (f.kind == .ordered || f.kind == .rounded)
  let [x] := f.values | none
  return x

def bindings (facts : List Fact) (cited : List Evidence) : Bindings := Id.run do
  let keys := cited.flatMap Evidence.keys
  let mut env := facts.filterMap fun f => do
    guard (keys.contains f.key)
    return (f.key, ← scalar f)
  for _ in List.range (cited.length+1) do
    let before := env.length
    for c in cited do
      if let some (l,r) := c.equation then
        for (a,b) in [(l,r),(r,l)] do
          if let .var k := a then
            if (env.lookup k).isNone then
              let v := sub env b
              if v.eval.isSome then env := (k,v)::env
    if before == env.length then break
  return env

def polynomialOf : Expr → Option Polynomial
  | .var k => some [([(k,1)],whole 1)]
  | .neg x => return (← polynomialOf x).map fun (k,v) => (k,neg v)
  | .add x y => return normalize ((← polynomialOf x) ++ (← polynomialOf y))
  | .mul x y => do
    let a ← polynomialOf x
    let b ← polynomialOf y
    guard (a.length * b.length ≤ 128)
    return normalize (a.flatMap fun (p,u) => b.map fun (q,v) =>
      (sortedBy (fun i j => i.1 ≤ j.1) (p++q),mul u v))
  | .pow x y => do
    if y.eval == some (whole 2) then
      let a ← polynomialOf x
      guard (a.length*a.length ≤ 128)
      return normalize (a.flatMap fun (p,u) => a.map fun (q,v) =>
        (sortedBy (fun i j => i.1 ≤ j.1) (p++q),mul u v))
    return [([],← (Expr.pow x y).eval)]
  | .div x y => do
    let iv ← inv (← y.eval)
    return normalize ((← polynomialOf x).map fun (k,u) => (k,mul u iv))
  | x => return [([],← x.eval)]

def difference (env : Bindings) (eq : Equation) : Option Polynomial := do
  let p ← polynomialOf (sub env eq.1)
  let q ← polynomialOf (sub env eq.2)
  return normalize (p ++ q.map fun (k,v) => (k,neg v))

-- Symbolic rearrangement uses exact coefficients. Nonconstant denominators
-- enter a calculation only after a cited row supplies a nonzero value.
def samePoly (p q : Polynomial) : Bool :=
  (p.map Prod.fst ++ q.map Prod.fst).all fun k =>
    (p.lookup k).getD (whole 0) == (q.lookup k).getD (whole 0)

def sameEquation (eq template : Equation) : Bool := Id.run do
  if eq == template || (eq.2,eq.1) == template then return true
  let some p := difference [] eq | return false
  let some q := difference [] template | return false
  if !(p.any fun (k,_) => !k.isEmpty) then return false
  return samePoly p q || samePoly p (q.map fun (k,v) => (k,neg v))

-- For a single unknown, isolate its linear term. A square determines a
-- unique root only for quantities declared nonnegative, such as side lengths.
def isolatedValue (nonnegative : List Nat) (eq : Equation) (p : Polynomial) : Bool := Id.run do
  for (a,b) in [eq,(eq.2,eq.1)] do
    let .var k := a | continue
    let some target := b.eval | continue
    let [(powers,factor)] := p.filter (fun t => !t.1.isEmpty) | continue
    let some value := divide (neg ((p.lookup []).getD (whole 0))) factor | continue
    if powers == [(k,1)] && withinPrecision value target then return true
    if powers == [(k,1),(k,1)] && nonnegative.contains k && target.lo ≥ 0 then
      if (root value).any (fun v => withinPrecision v target) then return true
  return false

def calculation (nonnegative : List Nat) (env : Bindings) (cited : List Evidence) (eq : Equation) : Bool := Id.run do
  let l := sub env eq.1
  let r := sub env eq.2
  if let some a := l.eval then
    if let some b := r.eval then return withinPrecision a b
  let premises := cited.filterMap Evidence.equation
  if premises.any (fun (a,b) => (sub env a == l && sub env b == r) || (sub env a == r && sub env b == l)) then return true
  let some p := difference env eq | return false
  if p.isEmpty then return true
  let qs := premises.filterMap (difference env)
  if qs.any (isolatedValue nonnegative (l,r)) then return true
  let signed := qs ++ qs.map (fun xs => xs.map (fun (k,v) => (k,neg v)))
  return signed.any (fun q => samePoly p q || signed.any (fun t => samePoly p (normalize (q++t))))

def readingMatches (facts : List Fact) (env : Bindings) (r : Reading) : Bool := Id.run do
  let some f := facts.find? (fun f => f.key == r.key) | return false
  let some vs := r.entries | return true
  return (Part.values f.kind f.values (vs.map (sub env)) r.places).check

-- The proof history is rebuilt on each submission, including after an edit.
-- The answer key is consulted for identifying a claim, never as an algebra premise.
def check (ex : Exercise) (rows : List Row) : List Bool := Id.run do
  let mut history : Array (Option Evidence) := #[]
  let mut marks := #[]
  let mut auxiliary : List Nat := []
  for row in rows do
    let parents := row.refs.mapM fun n => if n == 0 then none else (history[n-1]?).join
    let mut credit : Option Evidence := none
    if let some cited := parents then
      let env := bindings ex.facts cited
      let parentKeys := cited.flatMap Evidence.keys
      let ids := (row.readings.filter (readingMatches ex.facts env)).map Reading.key ++
        (ex.forms.filter (fun (_,form) => row.equation.any (fun eq => sameEquation eq form))).map Prod.fst
      let algebra := row.reason == 2 && row.equation.any (calculation ex.nonnegative env cited)
      let justified := ids.filter fun k =>
        if row.reason == 1 then cited.isEmpty && ex.givens.contains k
        else algebra || (row.reason == 2 && row.readings.any (fun reading =>
          reading.key == k && reading.places ≥ 2 && readingMatches ex.facts env reading &&
          ex.facts.any (fun f => f.key == k && f.kind == .rounded &&
            (scalar f).any (fun exactValue => calculation ex.nonnegative env cited (.var k,exactValue))))) ||
          ex.rules.any (fun rule => rule.reason == row.reason && rule.result == k && rule.needs.all parentKeys.contains)
      if algebra || !justified.isEmpty then
        -- A rounded claim is carried forward with its canonical exact value.
        let exactEquation := justified.findSome? fun k => do
          let f ← ex.facts.find? (fun f => f.key == k)
          return (Expr.var k, ← scalar f)
        credit := some ⟨justified, exactEquation.orElse (fun _ => row.equation)⟩
      if row.reason == 3 then
        if let some (.var k,rhs) := row.equation then
          if k > ex.facts.length && !auxiliary.contains k then
            let value := sub env rhs
            if value.eval.isSome then
              auxiliary := k :: auxiliary
              credit := some ⟨[],some (.var k,value)⟩
    history := history.push credit
    marks := marks.push credit.isSome
  let keys := history.toList.filterMap id |>.flatMap Evidence.keys
  let passed := marks.toList
  return passed ++ [passed.all id && ex.goalSets.any (fun goals => !goals.isEmpty && goals.all keys.contains)]
end IndependentTrig
