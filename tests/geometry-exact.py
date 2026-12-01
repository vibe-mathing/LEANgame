"""Run with python tests/geometry-exact.py after installing z3-solver."""
from fractions import Fraction
from pathlib import Path
from runpy import run_path
import z3

module=run_path(str(Path(__file__).resolve().parents[1]/"tools"/"geometry-exact.py"))
solve=module["solve"]
p={"points":{"A":[0,0],"B":[3,0],"C":[0,4]},"givens":["AB=1","AC=1","AB⊥AC"],"goal":"BC=?"}

def result(status,**changes):
    reply=solve({**p,**changes},10000)
    assert reply["status"]==status,reply
    return reply

assert result("solved")["goals"][0]["value"]=="sqrt(2)"
result("counterexample",goal="BC=1.41421356237")
r=result("underdetermined",givens=["AB=1","AC=1"])
assert r["examples"][0]["value"]!=r["examples"][1]["value"]
result("inconsistent-givens",givens=["AB=1","AB=1.000000000000000001"])
result("counterexample",givens=[],goal="AB⊥AC")
result("undefined",goal="1/(AB-1)=?")
result("undefined",goal="√(AB-2)=?")
assert result("solved",givens=["7AB=1"],goal="AB=?")["goals"][0]["value"]=="1/7"
result("solved",givens=["∢BAC=90","AB=1","AC=1"],goal="∢ABC=45")
result("solved",givens=["AB=1"],goal="AB=1",additionalGoals=["7AB=7"])
result("counterexample",givens=["AB=1"],goal="AB=1",additionalGoals=["AC=1"])
result("solved",goal="S△ABC=1/2")
result("unsupported",goal="unknown=1")
result("underdetermined",givens=["AB=1"],goal="x(A)=?")
assert result("solved",givens=["A(5,7)","B(9,10)"],goal="AB=?")["goals"][0]["value"]=="5"
assert result("solved",givens=["AB: y = 2x + 1", "x(B)=3"],goal="y(B)=?")["goals"][0]["value"]=="7"
result("unsupported",givens=["AB: y=x²"],goal="y(B)=?")
result("solved",points=list("ABCD"),givens=["ABCD rectangle","AB=12","AD=5"],goal="AC=13")
result("inconsistent-givens",points=list("ABCD"),givens=["ABCD parallelogram","A(0,0)","B(1,0)","C(3,0)","D(2,0)"])
result("solved",points=list("ABCD"),givens=["ABCD square","A(1,-1)","B(7,7)"],goal="AC²=200")
result("solved",points=list("OABCD"),config=[{"type":"circle","o":"O","on":["A","B"]},
       {"type":"circle","o":"O","on":["C","D"]}],givens=["OA=2","OC=3"],goal="OB+OD=5")
# Exact 36-degree value (1+sqrt(5))/4, selected independently of the drawing.
c=module["rational_degree_cosine"](Fraction(36))
assert z3.is_true(z3.simplify(4*c==1+z3.Sqrt(5)))
print("Exact values, inconsistent premises, domain, multiple goals, countermodels and angle encodings passed.")
