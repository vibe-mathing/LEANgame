import {proof,triangle,trig,A,a,b,c,areaNames} from './trig-free-plane-model.js';
function oblique(q,sideB,sideC,deg,kind) {
  const p=proof(q);triangle(p);p.g('b',b,sideB);p.g('c',c,sideC);p.g('A',A,deg);
  p.f('supp','β|180°-A|הזווית המשלימה|supplementary angle',180-deg);p.by('supp','calculation','A');
  p.f('identity','sin(A)=sin(180°-A)|sin('+deg+'°)=sin('+(180-deg)+'°)');p.by('identity','supplementary','A');
  if(kind==='height')p.f('sin',trig('sin','A','sin('+deg+'°)'),'sind('+deg+')');
  else p.s('sin',trig('sin','A','sin('+deg+'°)'),0);
  p.by('sin','supplementary','A');p.by('sin','calculation','identity supp');
  const form='S=AB*AC*sin(A)/2|S=b*c*sin(A)/2|2S=bc sin(A)';
  p.f('form',form);p.by('form','area','tri');
  p.s('area',areaNames,kind==='height'?0:1);p.by('area','area','tri b c A');p.by('area','calculation','form b c sin');
  if(kind!=='height')return p.end('sin area');
  p.s('h','h|גובה לצלע 12|altitude to the 12 cm side',1);p.by('h','baseHeight','tri area c');p.by('h','sine','tri b A');return p.end('area h');
}
function para(q,m,n,angle,core) {
  const p=proof(q);p.g('para',core?'ABDC מקבילית|ABDC is a parallelogram':'ABCD מקבילית|ABCD is a parallelogram');
  p.g('b',core?'AC|b':'AD|b',m);p.g('c','AB|c',n);p.g('A',core?A:'∠DAB|A|α',angle);
  p.s('triangle',core?'S(ABC)|S△ABC|שטח משולש אחד|triangle area':'S(ABD)|S△ABD|שטח משולש אחד|triangle area',0);
  p.by('triangle','area','para b c A');p.s('par','S|שטח המקבילית|parallelogram area',1);p.by('par','diagonal','para triangle');
  p.by('par','paraArea','para b c A');p.by('triangle','diagonal','para par');return p.end('triangle par');
}
function inverse(q,sideB,sideC,area) {
  const p=proof(q);triangle(p);p.g('b',b,sideB);p.g('c',c,sideC);p.g('area',areaNames,area);
  p.g('obtuse','90°<A<180°|A>90°|A קהה|A is obtuse');
  p.s('sin',trig('sin','A'),0);p.by('sin','area','tri b c area');
  p.f('height','h|גובה לצלע AB|altitude to AB','2*('+area+')/'+sideC);
  p.by('height','baseHeight','tri area c');p.by('sin','sine','tri height b');
  p.s('A',A,1);p.by('A','inverse','obtuse sin');return p.end('sin A');
}
function cases(q,n) {
  const p=proof(q);
  if(n===2){
    p.g('para','ABCD מקבילית|ABCD is a parallelogram');p.g('side','AB|בסיס|base',8);p.g('leg','AD|צלע סמוכה|adjacent side',10);p.g('S','S|שטח|area',40);
    p.f('sin','sin A|sin α','1/2');p.by('sin','paraArea','para side leg S');p.s('angles','(A,B)|(α,β)|זוויות סמוכות|adjacent angles',0);
    p.by('angles','sineCases','para sin');p.s('h','h|גובה לבסיס|altitude',1);p.by('h','paraHeight','para S side');return p.end('angles h');
  }
  if(n===3){
    p.g('quad','ABCD מרובע קמור|ABCD is a convex quadrilateral');p.g('ac','AC|d₁|d1',14);p.g('bd','BD|d₂|d2',10);p.g('angle','α|זווית בין האלכסונים|angle between diagonals',45);
    p.f('why','sin(180°-α)=sin(α)|sin(135°)=sin(45°)|לזוויות המשלימות ל־180° יש אותו סינוס|Supplementary angles have equal sines');
    p.by('why','supplementary','angle');p.f('sum','S=AC*BD*sin(α)/2|S=d1*d2*sin(α)/2|S=AC*BD*sin(45°)/2');p.by('sum','quadArea','quad angle');
    p.s('area','S|שטח המרובע|quadrilateral area',1);p.by('area','quadArea','quad ac bd angle');p.by('area','calculation','sum ac bd angle');return p.end('why area');
  }
  if(n===4){
    triangle(p);p.g('c',c,12);p.g('b',b,9);p.g('A',A,60);p.g('on','D∈AB|D על הקטע AB|D lies on segment AB');p.g('ad','AD',4);
    p.s('bd','BD|DB',0);p.by('bd','add','c ad on');
    p.f('h','h|גובה מ־C ל־AB|altitude from C to AB','9*sind(60)');p.by('h','sine','tri b A');
    p.f('total','S(ABC)|S△ABC','12*9*sind(60)/2');p.by('total','area','tri c b A');
    p.f('part','S(ADC)|S△ADC','4*9*sind(60)/2');p.by('part','area','tri on ad b A');
    p.s('area','S(BDC)|S△BDC|S|שטח BDC',1);p.by('area','baseHeight','tri on bd h');p.by('area','partition','total part on');return p.end('area');
  }
  if(n===5){
    triangle(p);p.g('b',b,6);p.g('c',c,10);p.g('condition','S=S_max/2|S=Smax/2|השטח הוא מחצית השטח המרבי|Area is half the maximum');
    p.s('max','S_max|Smax|שטח מרבי|maximum area',0);p.by('max','area','tri b c');
    p.f('half',areaNames,15);p.by('half','calculation','max condition');p.f('sin','sin A|sin α','1/2');p.by('sin','area','tri b c half');
    p.s('angles','(α₁,α₂)|(A1,A2)|הזוויות|angles',1);p.by('angles','sineCases','tri sin');return p.end('angles');
  }
  p.g('sails','שני מפרשים משולשים|Both sails are triangles');p.g('b','AC=DF=6|לשני המשולשים צלע 6|Each triangle has a side of length 6');
  p.g('c','AB=DE=10|לשני המשולשים צלע 10|Each triangle has a side of length 10');p.g('A',A,50);p.g('D','∠EDF|D',130);
  p.s('sin','sin D|sin(130°)|sin(∠EDF)',0);p.by('sin','supplementary','A D');p.by('sin','calculation','D');
  p.f('equal','S(ABC)=S(DEF)|S△ABC=S△DEF|S1=S2');p.by('equal','area','sails b c A D sin');
  p.s('diff','ΔS|S₁−S₂|S1-S2|הפרש שטחים|area difference',1);p.by('diff','calculation','equal');return p.end('sin diff');
}
export function areaSpec(topic,n,q) {
  if(topic!=='areas'&&topic!=='core-area')return;
  const core=topic==='core-area';
  if(!core&&n>=2&&n<=5||core&&n===10)return cases(q,n);
  const sets=core?[
    ['ob',11,16,150],['ob',5,8,105],['para',6,11,110],['inverse',5,8,10],['ob',6,10,120],['para',7,12,125],['inverse',6,10,'15*sqrt(2)'],['ob',7,12,135],['para',8,13,140],
  ]:[
    ['ob',7,12,150,'height'],,,,,['ob',8,14,145],['para',9,14,130],['inverse',8,14,28],['ob',9,16,150],['para',10,15,150],
  ];
  const [kind,...args]=sets[n-1];return kind==='para'?para(q,...args,core):kind==='ob'?oblique(q,...args):inverse(q,...args);
}
