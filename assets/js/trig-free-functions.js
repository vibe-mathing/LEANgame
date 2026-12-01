import {proofSpec} from './trig-free-functions-model.js';
import {originalSpec} from './trig-free-functions-originals.js';
import {circleExercise,angleIdentity,addition,equation,period,differentiate,integrate} from './trig-free-functions-families.js?v=trig-alternatives-2';

function special(id) {
  const p=proofSpec();
  switch(id) {
    case 'core-identities-10':
      p.given('s','sin A','3/5');p.given('c','cos A','4/5');
      p.given('claim','התלמיד מציע tan A=4/3|The student proposes tan A=4/3');
      p.step('sum',0,'sin²A+cos²A|סכום הריבועים|sum of squares');p.step('tan',1,'tan A');
      p.rule('sum','substitute','s','c');p.rule('tan','tangent','s','c');
      return p.finish('sum','tan');
    case 'core-addition':
      p.given('split','15°=45°−30°|15=45−30');
      p.fact('form','sin15°=sin45°cos30°−cos45°sin30°');
      p.step('s',0,'sin15°|sin(15°)');p.step('d',1,'2sin15°cos15°|2sin(15°)cos(15°)');
      p.fact('twice','2sin15°cos15°=sin30°');p.rule('form','diffSin','split');p.rule('s','special','form');
      p.rule('s','diffSin','split');p.rule('twice','doubleSin');p.rule('d','special','twice');
      return p.finish('s','d');
    case 'core-addition-10':
      p.given('s','sin A','4/5');p.given('Q','A ברבע השני|A is in quadrant II|π/2<A<π');
      p.fact('neg','cos A<0');p.fact('sq','cos²A|cos^2(A)','9/25');
      p.step('c',0,'cos A');p.step('twice',1,'sin(2A)|sin 2A');
      p.rule('neg','quadrant','Q');p.rule('sq','squares','s');p.rule('c','algebra','sq','neg');
      p.rule('c','squares','s','Q');p.rule('twice','doubleSin','s','c');return p.finish('c','twice');
    case 'core-equations':
      p.given('eq','2sin x+√3=0');p.given('dom','0≤x<2π');
      p.step('s',0,'sin x');p.step('roots',1,'x|פתרונות|roots');p.rule('s','algebra','eq');
      p.rule('roots','roots','s','dom');p.rule('roots','roots','eq','dom');return p.finish('s','roots');
    case 'core-equations-10':
      p.given('eq','sin x(2cos x−1)=0');p.given('dom','0°≤x<180°');
      p.fact('cases','sin x=0 או cos x=1/2|sin x=0 or cos x=1/2');p.fact('second','x₂|x2',60);
      p.step('first',0,'x₁|x1|שורש מגורם הסינוס|sine-factor root');p.step('roots',1,'x|פתרונות|roots');
      p.rule('cases','zero','eq');p.rule('first','roots','cases','dom');p.rule('second','roots','cases','dom');
      p.rule('roots','combine','first','second','cases','dom');p.rule('roots','roots','eq','dom');return p.finish('first','roots');
    case 'core-period-10':
      p.given('peaks','שיאים רצופים ב־2 וב־8|Consecutive peaks at 2 and 8');
      p.given('f','f(x)=a sin(bx+c)+d, b>0');p.step('T',0,'T|מחזור|period');p.step('b',1,'b');
      p.rule('T','period','peaks');p.rule('b','period','T','f');return p.finish('T','b');
    case 'core-derivatives':
      p.given('g','g(x)=3sin(2x)');p.given('D','0≤x≤π/2');p.fact('df',"g'(x)=6cos(2x)");
      p.step('slope',0,"g'(0)|m|שיפוע המשיק באפס");p.step('x',1,'x|x_max|נקודת המקסימום');
      p.rule('df','chain','g');p.rule('slope','substitute','df');p.rule('x','maximum','df','D');
      p.rule('x','range','g','D');return p.finish('slope','x');
    case 'core-derivatives-10':
      p.given('f','f(x)=3sin(2x)+kx');p.given('h',"f'(0)=0");
      p.fact('df',"f'(x)=6cos(2x)+k");p.fact('m',"f'(0)=6+k");
      p.step('slope',0,"(3sin(2x))'(0)|m_sin|שיפוע איבר הסינוס|slope of the sine term");p.step('k',1,'k');
      p.rule('slope','chain','f');p.rule('df','chain','f');p.rule('m','substitute','df');p.rule('k','algebra','m','h');
      p.rule('k','derivative','slope','h','f');return p.finish('slope','k');
    case 'core-integration-10':
      p.given('v','v(t)=sin t');p.given('D','0≤t≤2π');
      p.given('sign','v≥0 בקטע [0,π] ו־v≤0 בקטע [π,2π]|v≥0 on [0,π] and v≤0 on [π,2π]');
      p.fact('F','F(t)=−cos t');p.fact('up','∫[0,π] v(t)dt|I₁',2);p.fact('down','∫[π,2π] v(t)dt|I₂',-2);
      p.step('move',0,'Δs|העתק|displacement');p.step('length',1,'L|דרך|distance');
      p.rule('F','antiderivative','v');p.rule('up','bounds','F');p.rule('down','bounds','F');
      p.rule('move','bounds','F','D');p.rule('move','same','up','down','D');p.rule('length','distance','up','down','sign','D');
      p.rule('length','distance','v','sign','D');return p.finish('move','length');
  }
}

// The three triples represent sin A, cos A as opposite/hypotenuse and
// adjacent/hypotenuse in each successive family of addition questions.
const triples=[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29]];
const circle=[
  ['fraction','1/3'],['ccw',120],['arc',30,6],['clockwise',30],['ccw',135],['arc',45,7],
  ['clockwise',60],['ccw',210],['arc',60,8],['fraction','11/12']
];
const identities=[
  ['cos',5,12,13],['sin',3,4,5],['complement',8,15,17],['tan',5,12,13],['sin',5,12,13],
  ['complement',7,24,25],['tan',8,15,17],['sin',8,15,17],['complement',20,21,29]
];
const equations=[
  null,['sin','6sin x=3',30],['cos','cos x+3=3+√3/2',30],['tan','tan(x−15°)=1',15],['sin','4sin x=2√2',45],
  ['cos','cos x+4=4+√2/2',45],['tan','tan(x−30°)=1',30],['sin','2sin x=√3',60],['cos','cos x+5=11/2',60]
];
const periods=[['both',4,-2,3],['max',1,2,3],['range',-3,5],['min',8,-2,2],['max',2,3,4],
  ['range',-2,8],['min',9,-3,3],['max',3,4,5],['range',-1,11]];
const derivatives=[null,['sin',2,3],['cos',4,2],['peak',3,2],['sin',3,4],['cos',5,3],['peak',4,3],['sin',4,5],['cos',6,4]];
const integrals=[['area',4,2],['above',3,2],['initial',5,2,1],['below',2,2],['above',4,3],['initial',6,3,2],['below',3,3],['above',5,4],['initial',7,4,3]];

const mixedFamilies={
  'unit-circle':[circleExercise,[['ccw',225],['arc',90,9],['clockwise',150],['ccw',300],['arc',120,10]]],
  identities:[addition,[['double',triples[3]],['sum',triples[3],triples[4]],['diff',triples[3]],['double',triples[4]],['sum',triples[4],triples[0]]]],
  equations:[equation,[['sin','8sin x=−4',30],['cos','cos x+6=11/2',60],['tan','tan(x−60°)=1',60],['sin','6sin x=−3√2',45],['cos','cos x+7=7−√2/2',45]]],
  graphs:[period,[['max',4,5,6],['range',0,14],['min',11,-5,5],['max',5,6,7],['range',1,17]]],
  derivatives:[differentiate,[['sin',5,6],['cos',7,5],['peak',6,5],['sin',6,7],['cos',8,6]]],
  integrals:[integrate,[['above',6,5],['initial',8,5,4],['below',5,5],['above',7,6],['initial',9,6,5]]]
};
const coreFamilies={
  'core-circle':[circleExercise,circle], 'core-identities':[angleIdentity,identities], 'core-equations':[equation,equations],
  'core-period':[period,periods], 'core-derivatives':[differentiate,derivatives], 'core-integration':[integrate,integrals],
  'core-addition':[addition,[null,['double',triples[0]],['sum',triples[0],triples[1]],['diff',triples[0]],['double',triples[1]],
    ['sum',triples[1],triples[2]],['diff',triples[1]],['double',triples[2]],['sum',triples[2],triples[3]]]]
};
export function functionSpec(id,q) {
  const existing=originalSpec(id)||special(id);
  if(existing)return existing;
  const isCore=Object.hasOwn(coreFamilies,q.topic);
  const family=isCore?coreFamilies[q.topic]:mixedFamilies[q.topic];
  if(!family)return undefined;
  const n=id===q.topic?1:Number(id.slice(q.topic.length+1));
  const args=family[1][isCore?n-1:n-6];
  return args ? family[0](...args) : undefined;
}
