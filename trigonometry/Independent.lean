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
  compound : List (Nat × Equation)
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

-- Compare exact integer cross products. The proportionality factor must be
-- nonzero in both directions; a zero multiple proves no new equation.
def proportional (p q : Polynomial) : Bool :=
  samePoly p q || exactProportional p q

-- Test whether the target is a linear combination of two cited equations.
-- Solve for both multipliers using integer determinants, avoiding division
-- and refusing coefficients that are only known within an interval.
def combination (goal a b : Polynomial) : Bool := Id.run do
  let (pivot,u) :: _ := a | return false
  if !(goal ++ a ++ b).all (fun (_,c) => c.lo == c.hi) then return false
  let coeff := fun (p : Polynomial) k => ((p.lookup k).getD (whole 0)).lo
  let keys := (goal.map Prod.fst ++ a.map Prod.fst ++ b.map Prod.fst).eraseDups
  let v := coeff b pivot
  let g := coeff goal pivot
  for k in keys do
    let det := u.lo * coeff b k - coeff a k * v
    if det != 0 then
      let x := g * coeff b k - coeff goal k * v
      let y := u.lo * coeff goal k - coeff a k * g
      return keys.all (fun j => det * coeff goal j == x * coeff a j + y * coeff b j)
  return false

def sameEquation (eq template : Equation) : Bool := Id.run do
  if eq == template || (eq.2,eq.1) == template then return true
  let some p := difference [] eq | return false
  let some q := difference [] template | return false
  if !(p.any fun (k,_) => !k.isEmpty) then return false
  return proportional p q || samePoly p (q.map fun (k,v) => (k,neg v))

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

-- Signed, cited equations can assign a numeric value to a whole expression,
-- e.g. AB-AC=6. Replace only that expression, without assuming its operands.
def replaceKnown (known : List Equation) (x : Expr) : Expr :=
  let reduced := match x with
    | .neg a => .neg (replaceKnown known a)
    | .fn f a => .fn f (replaceKnown known a)
    | .add a b => .add (replaceKnown known a) (replaceKnown known b)
    | .mul a b => .mul (replaceKnown known a) (replaceKnown known b)
    | .div a b => .div (replaceKnown known a) (replaceKnown known b)
    | .pow a b => .pow (replaceKnown known a) (replaceKnown known b)
    | a => a
  ((known.lookup x).orElse (fun _ => known.lookup reduced)).getD reduced

def calculation (ex : Exercise) (env : Bindings) (cited : List Evidence) (eq : Equation) : Bool := Id.run do
  let keys := cited.flatMap Evidence.keys
  let forms := ex.compound.filterMap (fun (k,e) => if keys.contains k then some e else none)
  let equations := ((cited.filterMap Evidence.equation) ++ forms).eraseDups.map (fun (a,b) => (sub env a,sub env b))
  let known := (equations ++ equations.map Prod.swap).filter (fun (a,b) => a.eval.isNone && b.eval.isSome)
  let reduce := fun a => if known.isEmpty then a else replaceKnown known a
  let l := reduce (sub env eq.1)
  let r := reduce (sub env eq.2)
  if let some a := l.eval then
    if let some b := r.eval then return withinPrecision a b
  let premises := equations.map (fun (a,b) => (reduce a,reduce b))
  if premises.any (fun (a,b) => (a == l && b == r) || (a == r && b == l)) then return true
  let some p := difference [] (l,r) | return false
  if p.isEmpty then return true
  let qs := (if known.isEmpty then premises else equations ++ premises).filterMap (difference [])
  if qs.any (isolatedValue ex.nonnegative (l,r)) then return true
  let signed := qs ++ qs.map (fun xs => xs.map (fun (k,v) => (k,neg v)))
  if signed.any (fun q => proportional p q || signed.any (fun t => proportional p (normalize (q++t)))) then return true
  return qs.any (fun a => qs.any (fun b => combination p a b))

def readingMatches (facts : List Fact) (env : Bindings) (r : Reading) : Bool := Id.run do
  let some f := facts.find? (fun f => f.key == r.key) | return false
  let some vs := r.entries | return true
  return (Part.values f.kind f.values (vs.map (sub env)) r.places).check

-- An equation such as 5·sin(A)=4 establishes the same usable premise as
-- sin(A)=4/5. Identify only the one uniquely isolated quantity, before
-- applying the selected inference rule and its citation requirements.
def isolatedKey (ex : Exercise) (env : Bindings) (eq : Equation) : Option Nat := do
  let p ← difference env eq
  let [(powers,_)] := p.filter (fun t => !t.1.isEmpty) | none
  let (k,_) :: _ := powers | none
  let f ← ex.facts.find? (fun item => item.key == k)
  let v ← scalar f
  guard (isolatedValue ex.nonnegative (.var k,v) p)
  return k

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
      let direct := (row.readings.filter (readingMatches ex.facts env)).map Reading.key
      let implied := if direct.isEmpty then (row.equation.bind (isolatedKey ex env)).toList else []
      let ids := direct ++ implied ++
        (ex.forms.filter (fun (_,form) => row.equation.any (fun eq => sameEquation eq form))).map Prod.fst
      let algebra := row.reason == 2 && row.equation.any (calculation ex env cited)
      let justified := ids.filter fun k =>
        if row.reason == 1 then cited.isEmpty && ex.givens.contains k
        else algebra || (row.reason == 2 && row.readings.any (fun reading =>
          reading.key == k && reading.places ≥ 2 && readingMatches ex.facts env reading &&
          ex.facts.any (fun f => f.key == k && f.kind == .rounded &&
            (scalar f).any (fun exactValue => calculation ex env cited (.var k,exactValue))))) ||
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
