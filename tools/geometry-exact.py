"""Decide school geometry in the supported real-polynomial vocabulary with Z3."""
import ast
import itertools
import json
import math
import re
import sys
import time
from fractions import Fraction
from functools import lru_cache

import z3


class Unsupported(ValueError):
    pass


class Inconclusive(Exception):
    pass


def cross(u, v):
    return u[0] * v[1] - u[1] * v[0]


def dot(u, v):
    return u[0] * v[0] + u[1] * v[1]


def exact(value):
    if z3.is_rational_value(value):
        return str(value.as_fraction())
    if z3.is_algebraic_value(value):
        coefficients = [int(str(c)) for c in value.poly()]
        if len(coefficients) == 3 and coefficients[1] == 0:
            radicand = Fraction(-coefficients[0], coefficients[2])
            return ("-" if value.index() == 1 else "") + "sqrt(" + str(radicand) + ")"
        return value.sexpr()
    raise Unsupported("The engine did not return a real algebraic number")


@lru_cache(maxsize=128)
def cyclotomic(n):
    # Integer coefficients in ascending order. Each monic division is exact.
    polynomial = [-1] + [0] * (n-1) + [1]
    for d in range(1, n):
        if n % d:
            continue
        divisor = cyclotomic(d)
        quotient = [0] * (len(polynomial)-len(divisor)+1)
        for j in reversed(range(len(quotient))):
            quotient[j] = polynomial[j+len(divisor)-1]
            for k, a in enumerate(divisor):
                polynomial[j+k] -= a*quotient[j]
        polynomial = quotient
    return polynomial


@lru_cache(maxsize=128)
def rational_degree_cosine(degrees):
    # For a primitive n-th root z, t=z+1/z=2cos(angle). Rewrite the
    # reciprocal polynomial Phi_n(z)/z^m using z^j+z^-j. The index comes
    # from monotonicity of cosine on [0,180], with no floating-point choice.
    turn = degrees / 360
    n = turn.denominator
    if n > 720:
        raise Unsupported("The degree constant exceeds the root-of-unity order budget of 720")
    phi = cyclotomic(n)
    m = (len(phi)-1)//2
    coefficients = [phi[m]] + [0]*m
    previous, current = [2], [0,1]
    for j in range(1,m+1):
        for k,a in enumerate(current):
            coefficients[k] += phi[m+j]*a
        following = [0]+current
        for k,a in enumerate(previous):
            following[k] -= a
        previous,current=current,following
    terms=[]
    for k,a in enumerate(coefficients):
        if a:
            atom = "1" if k==0 else "x" if k==1 else f"(^ x {k})"
            constant = str(a) if a>=0 else f"(- {-a})"
            terms.append(f"(* {constant} {atom})")
    index = sum(math.gcd(k,n)==1 for k in range(turn.numerator,n//2+1))
    root = f"(root-obj (+ {' '.join(terms)}) {index})"
    equation=z3.parse_smt2_string(f"(assert (= c {root}))",decls={"c":z3.Real("c")})
    return z3.simplify(equation[0].arg(1)/2)


class Figure:
    def __init__(self, question, diagram_order):
        self.constraints = []
        self.domain = []
        self.lengths = {}
        self.roots = {}
        points = question["points"]
        names = list(points)
        if len(names) < 2 or len(set(names)) != len(names) or not all(re.fullmatch("[A-Z]", p) for p in names):
            raise Unsupported("Use distinct single-letter point names")
        self.xy = {p: z3.Reals("x_" + p + " y_" + p) for p in names}
        claims = [g if isinstance(g,str) else g["claim"] for g in question["givens"]]
        claims += [question["goal"], *question.get("additionalGoals", [])]
        # A coordinate query observes the axes even if none of the givens do.
        absolute = any(re.search(r"[A-Z]\s*\(|[xy]\s*\(|:\s*[xy]\s*=", s) for s in claims)
        if not absolute:
            a, b = names[:2]
            self.constraints.extend([self.xy[a][0] == 0, self.xy[a][1] == 0,
                                     self.xy[b][1] == 0, self.xy[b][0] > 0])
        for a, b in itertools.combinations(names, 2):
            u = self.vector(a, b)
            self.constraints.append(z3.Or(u[0] != 0, u[1] != 0))
        if question.get("pendingCollinear"):
            raise Unsupported("Part-scoped incidences require a separate encoding")
        if diagram_order:
            if not isinstance(points, dict):
                raise Unsupported("Diagram order requires a drawing")
            for a, b, c in itertools.combinations(names, 3):
                pa, pb, pc = ([Fraction(str(x)) for x in points[p]] for p in (a,b,c))
                u = [pb[i]-pa[i] for i in (0,1)]
                v = [pc[i]-pa[i] for i in (0,1)]
                sign = cross(u, v)
                area = self.orient(a,b,c)
                self.constraints.append(area > 0 if sign > 0 else area < 0 if sign < 0 else area == 0)
                if sign == 0:
                    # Orientation alone cannot distinguish the middle of three collinear points.
                    middle = sorted((a,b,c), key=lambda p: tuple(points[p]))[1]
                    ends = [p for p in (a,b,c) if p != middle]
                    self.constraints.append(self.between(ends[0], middle, ends[1]))
        for cfg in question.get("config", []):
            self.configure(cfg)

    def vector(self, a, b):
        return tuple(self.xy[b][i]-self.xy[a][i] for i in (0,1))

    def orient(self, a, b, c):
        return cross(self.vector(a,b), self.vector(a,c))

    def between(self, a, m, b):
        return z3.And(self.orient(a,m,b) == 0, dot(self.vector(m,a), self.vector(m,b)) < 0)

    def length(self, a, b):
        key = "".join(sorted((a,b)))
        if key not in self.lengths:
            value = z3.Real("len_" + key)
            u = self.vector(a,b)
            self.constraints.extend([value >= 0, value*value == dot(u,u)])
            self.lengths[key] = value
        return self.lengths[key]

    def configure(self, cfg):
        kind = cfg["type"]
        if kind == "between":
            self.constraints.append(self.between(cfg["a"], cfg["o"], cfg["b"]))
        elif kind == "triangle":
            self.constraints.append(self.orient(*cfg["points"]) != 0)
        elif kind == "circle":
            o, ring = cfg["o"], cfg["on"]
            if not ring or o in ring:
                raise Unsupported("A circle needs its center and a positive radius")
            radius = self.length(o,ring[0])
            self.constraints += [self.length(o,p) == radius for p in ring[1:]]
        elif kind == "tangent":
            p,t,o = (cfg[k] for k in ("p","t","o"))
            if len({p,t,o}) != 3:
                raise Unsupported("A tangent needs three distinct point names")
            self.constraints.append(dot(self.vector(t,p),self.vector(t,o)) == 0)
        else:
            raise Unsupported("Unknown diagram condition " + kind)

    def sqrt(self, value):
        value = z3.simplify(value)
        key = value.sexpr()
        self.domain.append(value >= 0)
        if key not in self.roots:
            root = z3.FreshReal("root")
            self.constraints.append(z3.Implies(value >= 0, z3.And(root >= 0, root*root == value)))
            self.roots[key] = root
        return self.roots[key]

    def divide(self, a, b):
        self.domain.append(b != 0)
        # A guarded graph of division keeps the query in polynomial arithmetic.
        value = z3.FreshReal("quotient")
        self.constraints.append(z3.Implies(b != 0, value*b == a))
        return value

    def trig(self, fn, names):
        a,v,b = names
        if v in (a,b):
            raise Unsupported("An angle requires two nonzero rays")
        left, right = self.vector(v,a), self.vector(v,b)
        numerator = dot(left,right) if fn == "cos" else abs_expr(cross(left,right))
        denominator = dot(left,right) if fn == "tan" else self.length(v,a)*self.length(v,b)
        return self.divide(numerator,denominator)

    def expression(self, text):
        text = text.strip().replace("−","-").replace("²","**2").replace("³","**3").replace("^","**")
        text = text.replace("·","*").replace("×","*").replace("÷","/").replace("°","")
        text = re.sub(r"√(\d+(?:\.\d+)?)", r"sqrt(\1)", text).replace("√(","sqrt(")
        text = re.sub(r"S△([A-Z]{3})",r"area_\1",text)
        text = re.sub(r"S□([A-Z]{4})",r"quad_\1",text)
        text = re.sub(r"(sin|cos|tan)\s*[∢∠]([A-Z]{3})",r"\1_\2",text)
        text = re.sub(r"([xy])\(([A-Z])\)", r"\1_\2", text)
        text = re.sub(r"(?<=[0-9)])(?=[A-Za-z(])","*",text)
        try:
            tree = ast.parse(text,mode="eval")
        except SyntaxError as exc:
            raise Unsupported("Unsupported expression: " + text) from exc

        def visit(node):
            if isinstance(node, ast.Constant):
                literal = ast.get_source_segment(text,node)
                if not re.fullmatch(r"(?:\d+(?:\.\d*)?|\.\d+)",literal):
                    raise Unsupported("Use integer or decimal constants")
                return z3.RealVal(str(Fraction(literal)))
            if isinstance(node, ast.Name):
                name = node.id
                if re.fullmatch("[xy]_[A-Z]", name):
                    return self.xy[name[2]][0 if name[0] == "x" else 1]
                if re.fullmatch("[A-Z]{2}",name):
                    return self.length(*name)
                if re.fullmatch("(sin|cos|tan)_[A-Z]{3}",name):
                    return self.trig(*name.split("_"))
                if re.fullmatch("area_[A-Z]{3}",name):
                    return abs_expr(self.orient(*name[5:])) / 2
                if re.fullmatch("quad_[A-Z]{4}",name):
                    a,b,c,d = name[5:]
                    self.domain.append(self.convex((a,b,c,d)))
                    return abs_expr(self.orient(a,b,c)+self.orient(a,c,d))/2
            if isinstance(node, ast.UnaryOp) and isinstance(node.op,(ast.UAdd,ast.USub)):
                v = visit(node.operand)
                return -v if isinstance(node.op, ast.USub) else v
            if isinstance(node, ast.Call) and isinstance(node.func,ast.Name) and node.func.id == "sqrt" and len(node.args)==1 and not node.keywords:
                return self.sqrt(visit(node.args[0]))
            if isinstance(node, ast.BinOp):
                a = visit(node.left)
                if isinstance(node.op, ast.Pow):
                    if not isinstance(node.right,ast.Constant) or type(node.right.value) is not int or not 0 <= node.right.value <= 32:
                        raise Unsupported("Use an integer power from 0 to 32")
                    n = node.right.value
                    return z3.RealVal(1) if n == 0 else a**n
                b = visit(node.right)
                if isinstance(node.op, ast.Add): return a+b
                if isinstance(node.op, ast.Sub): return a-b
                if isinstance(node.op, ast.Mult): return a*b
                if isinstance(node.op, ast.Div): return self.divide(a,b)
            raise Unsupported("Unsupported expression: " + text)
        return visit(tree.body)

    def convex(self, names):
        turns = [self.orient(names[i],names[(i+1)%4],names[(i+2)%4]) for i in range(4)]
        return z3.Or(z3.And([x>0 for x in turns]),z3.And([x<0 for x in turns]))

    def angle_cosine(self,text):
        if re.fullmatch("[∢∠][A-Z]{3}",text):
            return self.trig("cos",text[1:])
        if not re.fullmatch(r"\d+(?:\.\d+)?°?",text):
            raise Unsupported("Angle sums and general degree constants use the theorem solver")
        deg = Fraction(text.rstrip("°"))
        if deg>180:
            raise Unsupported("An unsigned angle must lie between 0 and 180 degrees")
        sign = 1 if deg<=90 else -1
        ref = min(deg,180-deg)
        if ref in (0,60,90):
            return sign*z3.RealVal({0:"1",60:"1/2",90:"0"}[ref])
        if ref in (30,45):
            return sign*self.sqrt(z3.RealVal(3 if ref==30 else 2))/2
        return rational_degree_cosine(deg)

    def statement(self, text):
        text = re.sub(r"\s+", " ", text.strip())
        compact = text.replace(" ","")
        coord = re.fullmatch(r"([A-Z])\(([^,]+),([^,]+)\)", compact)
        if coord:
            p,x,y = coord.groups()
            return z3.And(self.xy[p][0] == self.expression(x), self.xy[p][1] == self.expression(y))
        line = re.fullmatch(r"([A-Z]{2}):([xy])=(.+)", compact)
        if line:
            points,axis,rhs = line.groups()
            rhs = rhs.replace("−", "-")
            coefficient = r"\d+(?:\.\d+)?(?:/[1-9]\d*)?"
            other = "y" if axis == "x" else "x"
            if not (re.fullmatch(r"[+-]?"+coefficient,rhs) or
                    re.fullmatch(r"[+-]?(?:"+coefficient+r"\*?)?"+other+r"(?:[+-]"+coefficient+r")?",rhs)):
                raise Unsupported("A named line requires an affine coordinate equation")
            if points[0] == points[1]:
                raise Unsupported("A line needs two different point names")
            return z3.And([self.xy[p][0 if axis == "x" else 1] ==
                           self.expression(re.sub(r"([xy])", lambda m: m[1]+"("+p+")", rhs))
                           for p in points])
        pair = re.fullmatch(r"([A-Z]{2})([⊥∥])([A-Z]{2})", compact)
        if pair:
            ab, op, cd = pair.groups()
            if ab[0]==ab[1] or cd[0]==cd[1]: raise Unsupported("A line requires two points")
            u,v = self.vector(*ab),self.vector(*cd)
            return dot(u,v)==0 if op=="⊥" else z3.And(cross(u,v)==0,self.orient(*ab,cd[0])!=0)
        triangles = re.fullmatch(r"△?([A-Z]{3})([≅∼~])△?([A-Z]{3})",compact)
        if triangles:
            abc,op,pqr=triangles.groups()
            sides=lambda t:[self.length(t[i],t[(i+1)%3]) for i in range(3)]
            a,b=sides(abc),sides(pqr)
            conditions=[self.orient(*abc)!=0,self.orient(*pqr)!=0]
            conditions += [x==y for x,y in zip(a,b)] if op=="≅" else [a[i]*b[0]==b[i]*a[0] for i in (1,2)]
            return z3.And(conditions)
        quad = re.fullmatch(r"([A-Z]{4}) (?:is a |is an )?(מלבן|ריבוע|מעוין|מקבילית|rectangle|square|rhombus|parallelogram)",text)
        if quad:
            pts,kind=quad.groups()
            a,b,c,d=pts
            u,v = self.vector(a,b), self.vector(b,c)
            # Equal diagonal midpoints give d = a + c - b. With non-collinear
            # adjacent sides this characterizes a nondegenerate parallelogram.
            conditions=[self.orient(a,b,c)!=0,*[self.xy[a][k]+self.xy[c][k]==self.xy[b][k]+self.xy[d][k] for k in (0,1)]]
            if kind in ("מלבן","rectangle","ריבוע","square"): conditions.append(dot(u,v)==0)
            if kind in ("מעוין","rhombus","ריבוע","square"): conditions.append(dot(u,u)==dot(v,v))
            return z3.And(conditions)
        parts=re.fullmatch(r"(.+?)(<=|>=|!=|≤|≥|≠|=|<|>)(.+)",compact)
        if not parts: raise Unsupported("Unsupported claim: "+text)
        left,op,right=parts.groups()
        if any(re.fullmatch("[∢∠][A-Z]{3}",s) for s in (left,right)):
            a,b=self.angle_cosine(right),self.angle_cosine(left)  # cosine decreases on [0,180]
        else:
            a,b=self.expression(left),self.expression(right)
        return {"=":a==b,"!=":a!=b,"≠":a!=b,"<":a<b,">":a>b,"<=":a<=b,"≤":a<=b,">=":a>=b,"≥":a>=b}[op]


def abs_expr(x):
    return z3.If(x>=0,x,-x)


def decide(question, timeout_ms, diagram_order):
    started = time.monotonic()
    figure = Figure(question,diagram_order)
    givens = [figure.statement(g if isinstance(g,str) else g["claim"]) for g in question["givens"]]
    assumptions = list(figure.domain) + givens
    goals = [question["goal"], *question.get("additionalGoals",[])]
    answers = []
    for goal in goals:
        figure.domain = []
        query = re.fullmatch(r"\s*(.+?)\s*=\s*\?\s*",goal)
        angle = bool(query and re.fullmatch("[∢∠][A-Z]{3}",query[1].strip()))
        if query:
            value = figure.angle_cosine(query[1].strip()) if angle else figure.expression(query[1])
        else:
            value = figure.statement(goal)
        solver = z3.SolverFor("QF_NRA")
        solver.add(*figure.constraints,*assumptions)
        def check(*extras):
            remaining=int(timeout_ms - 1000*(time.monotonic()-started))
            if timeout_ms:
                if remaining<=0: return z3.unknown,None
                solver.set(timeout=remaining)
            solver.push()
            solver.add(*extras)
            status=solver.check()
            if status == z3.unknown and solver.reason_unknown() not in ("timeout", "canceled"):
                raise Inconclusive(solver.reason_unknown())
            model=solver.model() if status==z3.sat else None
            solver.pop()
            return status,model
        def witness(model):
            return {p:[exact(model.eval(x,model_completion=True)) for x in xy] for p,xy in figure.xy.items()}
        status,model=check()
        if status==z3.unknown: return {"status":"limit"}
        if status==z3.unsat: return {"status":"inconsistent-givens"}
        if figure.domain:
            bad,example=check(z3.Not(z3.And(figure.domain)))
            if bad==z3.unknown: return {"status":"limit"}
            if bad==z3.sat: return {"status":"undefined","goal":goal,"figure":witness(example)}
        if query:
            candidate=z3.simplify(model.eval(value,model_completion=True))
            status,other=check(value!=candidate)
            if status==z3.unknown: return {"status":"limit"}
            def display(v):
                s=exact(v)
                return "acos("+s+") in degrees" if angle else s
            if status==z3.sat:
                return {"status":"underdetermined","goal":goal,"examples":[
                    {"value":display(m.eval(value,model_completion=True)),"points":witness(m)} for m in (model,other)]}
            answers.append({"goal":goal,"value":display(candidate)})
        else:
            status,other=check(z3.Not(value))
            if status==z3.unknown: return {"status":"limit"}
            if status==z3.sat: return {"status":"counterexample","goal":goal,"points":witness(other)}
            answers.append({"goal":goal})
    return {"status":"solved","verification":"Z3 real arithmetic","goals":answers}


def solve(question, timeout_ms=5000, diagram_order=False):
    try:
        return decide(question, timeout_ms, diagram_order)
    except Inconclusive as exc:
        return {"status":"unknown","detail":str(exc)}
    except (Unsupported, KeyError, TypeError, ValueError, SyntaxError) as exc:
        return {"status":"unsupported","detail":str(exc)}


if __name__=="__main__":
    try:
        request=json.loads(sys.stdin.buffer.read().decode("utf-8"))
        result=solve(request["question"],request.get("timeoutMs",5000),request.get("diagramOrder",False))
    except (Unsupported,KeyError,TypeError,ValueError,SyntaxError) as exc:
        result={"status":"unsupported","detail":str(exc)}
    print(json.dumps(result,ensure_ascii=True))
