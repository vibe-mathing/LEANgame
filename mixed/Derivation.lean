-- A proof in the exercise's school calculus. An entry in the exercise is an
-- allowed inference, not an established fact. Only the student's earlier
-- certified rows can supply its premises. Wording and row order are not keys.
namespace MixedGeometry

structure Rule where
  conclusion : Nat
  reason : Nat
  premises : List Nat
deriving DecidableEq, Repr

structure Row where
  readings : List Nat
  reasons : List Nat
  refs : List Nat

inductive Proven (rules : List Rule) : Nat → Prop where
  | apply (r : Rule) (allowed : r ∈ rules)
      (parents : ∀ p ∈ r.premises, Proven rules p) : Proven rules r.conclusion

-- Every derivation carries truth to its final claim in every interpretation
-- that satisfies the declared school rules (including the exercise givens).
theorem sound {rules : List Rule} {p : Nat} (d : Proven rules p)
    (meaning : Nat → Prop)
    (valid : ∀ r ∈ rules, (∀ a ∈ r.premises, meaning a) → meaning r.conclusion) :
    meaning p := by
  induction d with
  | apply r allowed _ ih => exact valid r allowed ih

structure Evidence (rules : List Rule) where
  facts : List Nat
  proof : ∀ p ∈ facts, Proven rules p

private def application (rules : List Rule) (row : Row)
    (parents : List (Evidence rules)) : Evidence rules :=
  let allowed := rules.filter fun r => row.readings.contains r.conclusion &&
    row.reasons.contains r.reason && (r.premises.isEmpty == parents.isEmpty) &&
    r.premises.all fun p => parents.any fun e => e.facts.contains p
  ⟨allowed.map Rule.conclusion, by
    intro p member
    obtain ⟨r, hr, rfl⟩ := List.mem_map.mp member
    obtain ⟨inRules, checks⟩ := List.mem_filter.mp hr
    apply Proven.apply r inRules
    intro a ha
    simp at checks
    obtain ⟨e, _, found⟩ := checks.2 a ha
    exact e.proof a found⟩

private def step (rules : List Rule) (history : Array (Option (Evidence rules)))
    (row : Row) : Option (Evidence rules) := do
  guard (row.refs.eraseDups.length == row.refs.length)
  let parents ← row.refs.mapM fun n => if n == 0 then none else (history[n-1]?).join
  let evidence := application rules row parents
  guard (!evidence.facts.isEmpty)
  return evidence

def replay (rules : List Rule) (rows : List Row) : List (Option (Evidence rules)) := Id.run do
  let mut history := #[]
  for row in rows do
    history := history.push (step rules history row)
  return history.toList

def check (rules : List Rule) (goals : List Nat) (rows : List Row) : List Bool := Id.run do
  let history := replay rules rows
  let marks := history.map Option.isSome
  let facts := (history.filterMap id).flatMap Evidence.facts
  return marks ++ [!goals.isEmpty && marks.all id && goals.all facts.contains]

def covers (rules : List Rule) (goals : List Nat) (rows : List Row) : Bool :=
  let history := replay rules rows
  !goals.isEmpty && history.all Option.isSome &&
    goals.all fun p => (history.filterMap id).any fun e => e.facts.contains p

theorem conclusions {rules : List Rule} {goals : List Nat} {rows : List Row}
    (complete : covers rules goals rows = true) : ∀ p ∈ goals, Proven rules p := by
  simp only [covers, Bool.and_eq_true] at complete
  intro p hp
  obtain ⟨e, _, h⟩ := List.any_eq_true.mp ((List.all_eq_true.mp complete.2) p hp)
  exact e.proof p (by simpa using h)

end MixedGeometry
