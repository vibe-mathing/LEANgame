import assert from 'node:assert/strict';
import { checkProof, claimKey, liveFormat, parseClaim, prepareProblem } from '../assets/js/geo.js';
import { leanRequest } from '../assets/js/lean-service.js';
import { citeVariableGivens, expandProofVariables, variableLabels } from '../assets/js/diagram-variables.js';
import { diagramSymbol } from '../assets/js/diagram-variable-panel.js';
import { coordinateQuantities } from '../assets/js/analytic-variables.js';
import { pointCoordinates } from '../assets/js/analytic-answer.js';

const problem = prepareProblem({
  points: { A: [0, 0], B: [1, 0], C: [2, 0], D: [0, 2], E: [2, 2] },
  segments: ['AC', 'AD', 'DE', 'CE', 'DB', 'BE'], config: [], goal: 'CE=DE',
  givens: ['DE = 3AD', '2AB = AD', 'BE/AB = 1/2', '∢DAB + ∢ABD = 90°'].map(claim => ({ claim })),
}, 'L11');
const names = (bindings, rows = []) => Object.fromEntries(variableLabels(problem, bindings, rows)
  .map(({ term, label }) => [(term.kind === 'ang' ? '∢' : '') + term.p.join(''), label]));
const xy = [['BA', 'X'], ['CAD', 'α']];
const row = { parsed: parseClaim('CE = DE + AB', problem), ok: true };
const baseline = { BA: 'X', '∢CAD': 'α', AD: '2X', DE: '6X', BE: 'X/2', '∢ABD': '90−α' };
assert.deepEqual(names(xy), baseline);
assert.deepEqual(names(xy, [row]), { ...baseline, CE: '7X' });
assert.deepEqual(names(xy, [{ ...row, ok: false }]), baseline);
assert.deepEqual(names(xy, [{ ...row, rounded: true }]), baseline);
assert.deepEqual(names([]), {});
assert.deepEqual(names([['AB','<svg>'], ['AZ','X']]), {});
assert.equal(names([['AD', 'y']]).AB, 'y/2');
assert.equal(names([['AB','x'],['CE','y']], [{ parsed: parseClaim('AE = CE + AB',problem), ok:true }]).AE, 'x+y');
problem.names = { r: 'AB' };
assert.equal(names([]).AD, '2r');
console.log('Diagram variables: side ratios, angle rays, chained equations, independent symbols and revoked rows passed.');

const symbols = new Map([['X','AB'], ['α','∢CAD'], ['x₁','BE'], ['A','AB']]);
const expanded = s => expandProofVariables(s, symbols);
const calc = (notation, refs = []) => ({ text: expanded(notation), notation, reason: 'algebra', refs });
assert.equal(expanded('AD=2X'), 'AD=2AB');
assert.equal(expanded('X=AD/2'), 'AB=AD/2');
assert.equal(expanded('∢ABD+α=90°'), '∢ABD+∢CAD=90°');
assert.equal(expanded('∢ABD+Alpha=90°'), '∢ABD+∢CAD=90°');
assert.equal(expanded('AB/AD=sinalpha'), 'AB/AD=sin∢CAD');
assert.deepEqual(['x','X','Y','Z','alpha','Beta','gamma','gamma₂','AB','alphabet'].map(diagramSymbol),['x','X','Y','Z','α','β','γ','γ₂','','']);
assert.equal(expanded('x₁=X/2'), 'BE=AB/2');
assert.equal(expanded('x₁₂=X1'), 'x₁₂=X1');
assert.equal(expanded('AB/AD=sinα'), 'AB/AD=sin∢CAD');
assert.equal(expanded('∢A=α'), '∢A=∢CAD');
assert.equal(expanded('P(A)=A'), 'P(A)=AB');
assert.equal(expanded('AB<X'), 'AB<AB');
assert.equal(expanded('<A=α'), '<A=∢CAD');
assert.equal(liveFormat('x₁=<cad', true), 'x₁=∢cad');
const guided = citeVariableGivens(problem, [calc('AD=2X'), calc('∢ABD+α=90°'), calc('DE=6X',[1])]);
assert.deepEqual(guided.map(r => r.refs), [[],[1],[],[3],[2]]);
assert.equal(citeVariableGivens(problem, guided), guided);
const verified = checkProof(problem, guided);
assert.deepEqual(verified.results.map(r=>r.ok), [true,true,true,true,false]);
const wire = leanRequest(problem, guided, verified.results);
assert.equal(wire.givens.length, problem.givens.length);
for (const i of [1,3]) {
  assert.equal(wire.rows[i].reason, 'algebra');
  assert.equal(claimKey(wire.rows[i].claim), claimKey(wire.rows[i-1].claim));
  assert.deepEqual(wire.rows[i].refs, [i]);
}
const given = {text:'2AB=AD', reason:'given',refs:[]};
const supplied = citeVariableGivens(problem, [given, calc('AD=2X'), calc('AD=3X',[1]), calc('AD=2α',[1]), calc('AD=2Z',[1]), calc('X=AD/2',[2])]);
assert.equal(supplied.length,6);
assert.deepEqual(checkProof(problem,supplied).results.map(r=>r.ok),[true,true,false,false,false,true]);
assert.equal(checkProof(problem, [calc('X=AB')]).results[0].ok, true);
assert.equal(checkProof(problem, [calc('AD=3X')]).results[0].ok, false);
assert.deepEqual(citeVariableGivens(problem, [calc('AD=2X'), calc('DE=6X',[3])]).at(-1).refs,[4]);
console.log('Proof variables: geometry operands, written notation, citations, invalid rows and structured Lean requests passed.');

const triangle = givens => prepareProblem({points:{A:[0,0],B:[4,0],C:[4,2]},segments:['AB','BC','AC'],config:[],
  givens:givens.map(claim=>({claim})),goal:'AB=2BC'},'L01');
function labels(p,bindings,results=[]) {
  return Object.fromEntries(variableLabels(p,bindings,results).map(({term,label})=>[term.p.join(''),label]));
}
assert.deepEqual(labels(triangle([]),[['BC','x']]),{BC:'x'});
for (const givens of [['AB=2BC'],['AB=4','BC=2']]) {
  const p=triangle(givens);
  assert.deepEqual(labels(p,[['BC','x']]),{BC:'x',AB:'2x'});
  assert.deepEqual(labels(p,[['AB','X']]),{AB:'X',BC:'X/2'});
}
const measured=triangle(['AB=4','∢ABC=90°']);
const checked={ok:true,parsed:parseClaim('BC=2',measured)};
assert.deepEqual(labels(measured,[['BC','x']],[checked]),{BC:'x',AB:'2x'});
assert.deepEqual(labels(measured,[['BC','x']],[{...checked,rounded:true}]),{BC:'x'});
const grid=coordinateQuantities({A:['-2/3',0],B:[0,0],C:['1/3',0],D:[0,'1/3']});
const parts=bindings=>Object.fromEntries(grid.labels(bindings).map(({term,label})=>[term.p.join(''),label]));
assert.deepEqual(parts([['CB','x']]),{BC:'x',AB:'2x',AC:'3x',BD:'x'});
assert.deepEqual(parts([['DCB','β']]),{BCD:'β',BDC:'β',ACD:'β'});
assert.ok(!grid.resolve('ABC') && !grid.resolve('AA'));
assert.equal(coordinateQuantities({'F₁':[0,0],'F₂':[0,4]}).resolve('F₂F₁').kind,'seg');
const pointStep={label:'P',answer:'(3,1)'};
assert.deepEqual(pointCoordinates(pointStep,'P(6/2, 1)'),['3/1','1/1']);
assert.deepEqual(pointCoordinates(pointStep,'(1/3,-4/6)'),['1/3','-2/3']);
assert.equal(pointCoordinates(pointStep,'(1,2);(2,3)'),null);
console.log('Exact measurements, fractions, angles and spelled-out Greek symbols passed.');
