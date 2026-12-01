import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assess } from '../assets/js/curriculum-answers.js';
import { practiceTopics } from '../curriculum/catalog.js';

const json = (name) =>
  JSON.parse(readFileSync(new URL('../curriculum/' + name + '.json', import.meta.url), 'utf8'));
const rubrics = json('self-check'),
  questionBank = [];
assert.deepEqual(Object.keys(rubrics).sort(), practiceTopics.map((g) => g.id).sort());
for (const unit of [3, 4, 5]) {
  const book = json(unit);
  for (const [id, group] of Object.entries(book)) {
    assert.equal(rubrics[id].length, group.questions.length, id);
    group.questions.forEach((q, i) =>
      questionBank.push({ ...q, ...rubrics[id][i], code: id + '.' + (i + 1) }),
    );
  }
}
const examples = {
  median: ['2;2;2', '10'],
  plans: ['2;1;0;0', '1;1;2;1'],
  building: ['12', '2;3;1;2;3;1'],
  angles: ['32', '148'],
  integral: ['3;0;-1'],
};
function positive(f) {
  if (f.type === 'choices') return f.answer.split(':')[1];
  if (['round','poly','formula'].includes(f.type)) return f.answer.split(':')[1];
  if (f.type === 'table' || f.type === 'tablepct' || f.type === 'estimate') return f.answer.split(';')[0];
  return f.answer;
}
function wrong(f) {
  if (f.type === 'binary') return f.answer === 'yes' ? 'no' : 'yes';
  if (f.type === 'choices')
    return f.answer
      .split(':')[0]
      .split(';')
      .find((a) => a !== positive(f));
  if (f.type === 'ordered' || f.type === 'set')
    return f.answer
      .split(';')
      .map(() => '9876')
      .join(';');
  if (f.type === 'eq') return 'x+y=9127';
  if (f.type === 'interval') return '[809,815]';
  if (f.type === 'time') return '23:59';
  return '9876';
}
const ids = new Set();
let valid = 0,
  controls = 0;
for (const q of questionBank) {
  assert.ok(!ids.has(q.code));
  ids.add(q.code);
  assert.ok(q.prompt.he && q.prompt.en && q.solution.he && q.solution.en);
  if (!q.fields.length) {
    assert.ok(q.review[0] && q.review[1]);
    assert.equal(assess(q, []).success, false);
    continue;
  }
  const values = examples[q.custom] || q.fields.map(positive);
  const good = assess(q, values);
  assert.ok(good.success, q.code + ' ' + JSON.stringify([values, good]));
  valid++;
  for (const [i, field] of q.fields.entries()) {
    const inputs = values.slice();
    inputs[i] = '';
    assert.equal(assess(q, inputs).success, false, q.code + ' blank ' + i);
    inputs[i] = q.custom === 'median' && i === 1 ? '1' : wrong(field);
    assert.equal(assess(q, inputs).success, false, q.code + ' wrong ' + i);
    controls += 2;
  }
}
const row = (id) => questionBank.find((q) => q.code === id);
const check = (id, yes, no) => {
  for (const vals of yes) assert.ok(assess(row(id), vals).success, id + ' accepts ' + vals);
  for (const vals of no) assert.equal(assess(row(id), vals).success, false, id + ' rejects ' + vals);
};
check('3-graphs.3', [['7;2'], ['14/2;1+1']], [['2;2'], ['2'], ['7;2;2']]);
check('3-lp.4',
  [['16>=x+y','100>=4x+10y','yes','6'],['y<=16-x','5y<=50-2x','yes','6']],
  [['x+y<16','2x+5y<=50','yes','6'],['x+y>=16','2x+5y<=50','yes','6'],
   ['x+y<=16','2x+5y<=50+x*x','yes','6'],['x+y<=16','2x+5y>=50','yes','6']]);
check('4-integral.10',
  [['a*a','(a^2)*a*4/3','9']],
  [['a^2','4*a^2/3','9'],['a^2','4*a^3/3+(a-3)','9']]);
check('3-area.10', [['8<=x<=12'], ['12≥x≥8'], ['[8,12]']], [['8<x<=12'], ['12≥y≥7'], ['[8,12)']]);
check('3-linear.6', [['16>x>10']], [['[10,16]'], ['t>10<t']]);
check('3-prob.1', [['50%'], ['2/4'], ['0.5']], [['50'], ['0.51/1'], ['1/0'], ['1+'], ['0.4999/1']]);
check('4-normal.1', [['0.7730'], ['0.7734'], ['77.3%']], [['0.79'], ['0.7'], ['107%']]);
check('4-growth.6', [['8.24%']], [['0.0824%']]);
check('4-stats.1', [['√2/2'], ['1/√2'], ['0.71']], [['-√2/2'], ['0.7'], ['0.7100']]);
check('4-space.1', [['3;4;0', '5']], [['4;3;0', '5']]);
check('4-diff.2', [['4x+y=8'], ['2y=-8x+16']], [['y=-4x+7'], ['0=0'], ['y=(-4x+8)*x/x']]);
check(
  '3-linear.1',
  [['7(n+20)+40', '400+4']],
  [
    ['180+7x', '404'],
    ['180+7n+(n-1)^2', '404'],
  ],
);
check('5-loci.2', [['x²+y²-2x-4y=4']], [['x²+y²-2x-4y=5'], ['(x-1)^2+(y-2)^2=0']]);
check(
  '3-stats.10',
  [['1;1;1;1;7', '6']],
  [
    ['1;2;3', '9'],
    ['2;2;2', '2'],
  ],
);
check(
  '3-views.6',
  [['1;0;2;1', '2;1;2;1']],
  [
    ['1;0;2;1', '2;1;1;0'],
    ['2;2;0;0', '2;1;1;1'],
  ],
);
check('5-integral.10', [['6;0;-2'], ['1;1;-5/6']], [['0;1;-1/2'], ['1;0;0']]);
check(
  '5-short.8',
  [['13.5', '166.5']],
  [
    ['90', '90'],
    ['30', '60'],
  ],
);
check('5-complex.6', [['2/√2', '-315']], [['√2', '-45']]);
check('4-exp.7', [['(0,4]', '[4,inf)']], [['[0,4]', '[4,inf)']]);
check('4-exp.12',
  [['2;0','2.5;-2.25','1.32','1'], ['0;2','5/2;-9/4','ln(5/2)/ln(2)','1']],
  [['0;2','5/2;-9/4','1.3','1'], ['0;2','5/2;-9/4','1.35','1']]);
check('5-exp.11', [['e','1/e'], ['2.72','0.37']], [['2.7','1/e'], ['e','ln(-1)']]);
assert.equal(ids.size, 408);
console.log({
  questions: ids.size,
  positiveQuestionChecks: valid,
  blankAndWrongFieldChecks: controls,
  independentCases: 'passed',
});
check(
  '5-diff.7',
  [
    ['0.785;1.414', '3.142;-1'],
    ['0,785;1,414', '3,142;-1'],
  ],
  [['0.7;1.40', '3.14;-1']],
);
check('4-normal.9', [['68', '8.01322']], [['68', '8.12']]);
assert.equal(assess(row('3-prob.1'), ['50']).flags[0], 'percentUnit');
assert.equal(assess(row('4-space.1'), ['4;3;0', '5']).flags[0], 'order');
assert.equal(assess(row('3-graphs.3'), ['7;7']).flags[0], 'repeat');
assert.equal(assess(row('3-area.10'), ['[8,12)']).flags[0], 'boundary');
