namespace TrigTable
open TrigPractice
abbrev Product := List (Nat × Int)
abbrev Polynomial := List (Product × I)
abbrev Side := List (Product × Expr)
inductive Claim where
  | invalid | fact (id : Nat) | eqn (lhs rhs : Side)
structure Rule where
  reason : Nat
  needs : List Claim
  gives : Claim
structure Row where
  claim : Claim
  reason : Nat
  refs : List Nat
  places : Nat
structure Figure where
  givens : List Claim
  rules : List Rule
  positive : List Nat
  trigAtoms : List (Nat × Nat × Fn)
  goal : Claim
abbrev Env := List (Nat × I)

def collect [BEq α] (xs : List (α × I)) (k : α) (v : I) : List (α × I) :=
  match xs with
  | [] => [(k,v)]
  | (j,w)::tail => if k == j then (j,plus v w)::tail else (j,w)::collect tail k v
def normalize (p : Polynomial) : Polynomial :=
  (p.foldl (fun acc (k,v) => collect acc k v) []).filter fun (_,v) => !(v == whole 0)
def simpleAtom : Side → Option Nat
  | [([(k,1)],v)] => if v.eval == some (whole 1) then some k else none
  | _ => none
def aliases (cs : List Claim) := cs.filterMap fun c => do
  let .eqn l r := c | none
  let a ← simpleAtom l
  let b ← simpleAtom r
  return (min a b,max a b)
def representative (pairs : List (Nat × Nat)) (k : Nat) : Nat := Id.run do
  let mut seen := [k]
  for _ in List.range (pairs.length) do
    for (a,b) in pairs do
      if seen.contains a && !seen.contains b then seen := b::seen
      if seen.contains b && !seen.contains a then seen := a::seen
  return seen.foldl min k
def reduceSide (s : Side) (pairs : List (Nat × Nat)) (env : Env) : Option Polynomial := do
  let mut acc := []
  for (factors,coef) in s do
    let mut coeff ← coef.eval
    let mut unknown := []
    for (key,exp) in factors do
      let k := representative pairs key
      if let some v := env.lookup k then
        coeff := mul coeff (← power v (whole exp))
      else unknown := (k,exp)::unknown
    let keys := sortedBy (fun a b => a.1 < b.1 || (a.1 == b.1 && a.2 ≤ b.2)) unknown
    acc := (keys,coeff)::acc
  return normalize acc
def polynomial (l r : Side) (pairs : List (Nat × Nat)) (env : Env) : Option Polynomial := do
  return normalize ((← reduceSide l pairs env) ++ (← reduceSide r pairs env).map fun (k,v) => (k,neg v))
def equalPoly (p q : Polynomial) : Bool :=
  let keys := (p.map Prod.fst ++ q.map Prod.fst).eraseDups
  keys.all fun k =>
    let a := (p.lookup k).getD (whole 0)
    let b := (q.lookup k).getD (whole 0)
    a == b || (a.lo ≤ b.hi && b.lo ≤ a.hi && withinPrecision a b)

-- Nonzero scalar multiples describe the same equation. Require exact
-- coefficients when comparing cross products (including a missing term).
def exactProportional (p q : Polynomial) : Bool := Id.run do
  let (k,a) :: _ := p | return false
  let some b := q.lookup k | return false
  if a.lo == 0 || b.lo == 0 || a.lo != a.hi || b.lo != b.hi then return false
  return (p.map Prod.fst ++ q.map Prod.fst).all fun t =>
    let u := (p.lookup t).getD (whole 0)
    let v := (q.lookup t).getD (whole 0)
    u.lo == u.hi && v.lo == v.hi && u.lo*b.lo == v.lo*a.lo

-- A nondegenerate side is positive, so an equality can be multiplied or
-- divided by its length. Never cancel an unknown trigonometric value.
def clearLengths (positive : List Nat) (p : Polynomial) : Polynomial := Id.run do
  let mut result := p
  for k in positive do
    let exponent := fun (m : Product) => (m.filter (fun t => t.1 == k)).foldl (fun s t => s + t.2) (0:Int)
    let head :: rest := result | return []
    let common := rest.foldl (fun lo t => min lo (exponent t.1)) (exponent head.1)
    if common != 0 then
      result := result.map fun (m,v) =>
        let e := exponent m - common
        let others := m.filter fun t => t.1 != k
        (if e == 0 then others else sortedBy (fun a b => a.1 ≤ b.1) ((k,e)::others),v)
  return result
def same (a b : Claim) : Bool := Id.run do
  match a,b with
  | .fact x,.fact y => return x == y
  | .eqn l r,.eqn u v =>
    let some p := polynomial l r [] [] | return false
    let some q := polynomial u v [] [] | return false
    return equalPoly p q || equalPoly p (q.map fun (k,x) => (k,neg x))
  | _,_ => return false
def learn (fig : Figure) (cs : List Claim) : Env := Id.run do
  let pairs := aliases cs
  let mut env := []
  for _ in List.range (cs.length+2) do
    let old := env.length
    for (k,angle,f) in fig.trigAtoms do
      let dest := representative pairs k
      if (env.lookup dest).isNone then
        if let some a := env.lookup (representative pairs angle) then
          if let some v := f.run a then env := (dest,v)::env
    for c in cs do
      let .eqn l r := c | continue
      let some p := polynomial l r pairs env | continue
      let [([(k,e)],factor)] := p.filter (fun t => !t.1.isEmpty) | continue
      let some value := divide (neg ((p.lookup []).getD (whole 0))) factor | continue
      let solved := if e == 1 then some value else if e == -1 then inv value
        else if e == 2 && fig.positive.contains k then root value else none
      if let some v := solved then env := (k,v)::env
    if old == env.length then break
  return env
def follows (fig : Figure) (cs : List Claim) (c : Claim) : Bool := Id.run do
  if cs.any (same c) then return true
  let .eqn l r := c | return false
  let env := learn fig cs
  let pairs := aliases cs
  let some goal := polynomial l r pairs env | return false
  if equalPoly goal [] then return true
  return cs.any fun premise => Id.run do
    let .eqn a b := premise | return false
    let some p := polynomial a b pairs env | return false
    if equalPoly goal p || equalPoly goal (p.map fun (k,x) => (k,neg x)) then return true
    return exactProportional (clearLengths fig.positive goal) (clearLengths fig.positive p)
def roundedGoal (goal claim : Claim) (places : Nat) : Bool := Id.run do
  if places < 2 then return false
  let .eqn a [([],b)] := goal | return false
  let .eqn c [([],d)] := claim | return false
  let some x := b.eval | return false
  let some y := d.eval | return false
  return same (.eqn a []) (.eqn c []) && withinPrecision x y places
-- Indices are one-based; only earlier certified claims enter an inference.
-- A rounded goal is stored at its proved exact value before it can be cited.
def check (fig : Figure) (rows : List Row) : List Bool := Id.run do
  let mut history : Array (Option Claim) := #[]
  let mut marks := #[]
  let mut goal := false
  for row in rows do
    let refs := row.refs.mapM (fun n => if n == 0 then none else (history[n-1]?).join)
    let c := if roundedGoal fig.goal row.claim row.places then fig.goal else row.claim
    let ok := match refs with
      | none => false
      | some cs =>
        if row.reason == 1 then cs.isEmpty && fig.givens.any (same c)
        else if row.reason == 2 then follows fig cs c
        else fig.rules.any fun rule => rule.reason == row.reason &&
          rule.needs.all (fun premise => cs.any (same premise)) &&
          (same c rule.gives || follows fig (rule.gives::cs) c && !follows fig cs c)
    history := history.push (if ok then some c else none)
    marks := marks.push ok
    if ok && same c fig.goal then goal := true
  let verified := marks.toList
  return verified ++ [goal && !verified.isEmpty && verified.all id]
end TrigTable
