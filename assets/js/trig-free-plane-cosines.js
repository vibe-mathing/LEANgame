import {proof,triangle,trig,A,B,C,a,b,c,areaNames,perimeterNames} from './trig-free-plane-model.js';
const cosC=trig('cos','C','cos(∠ACB)'),cosA=trig('cos','A','cos(∠BAC)');
function sidesAngle(q,leg1,leg2,deg,mode='circuit') {
  const p=proof(q);triangle(p);p.g('b',b,leg1);p.g('c',c,leg2);p.g('A',A,deg);
  p.f('law','a²=b²+c²−2bc cos(A)|a^2=b^2+c^2-2*b*c*cos(A)|BC^2=AB^2+AC^2-2*AB*AC*cos(A)');p.by('law','cosines','tri');
  if(mode==='boats')p.s('cos',trig('cos',deg+'°',cosA),0);else p.f('cos',cosA,'cosd('+deg+')');
  p.by('cos','calculation','A');
  if(mode==='square')p.s('square','a²|a^2|BC^2|d²',0);
  else p.f('square','a²|a^2|BC^2|d²',leg1+'^2+'+leg2+'^2-2*'+leg1+'*'+leg2+'*cosd('+deg+')');
  p.by('square','cosines','tri b c A');p.by('square','calculation','law b c cos');
  p.s('side',a+'|d|אורך הצלע השלישית|מרחק|distance',mode==='circuit'?0:1);p.by('side','calculation','square');p.by('side','cosines','tri b c A');
  if(mode!=='circuit')return p.end('side');
  p.s('per',perimeterNames,1);p.by('per','perimeter','side b c');return p.end('side per');
}
function threeSides(q,sideA,sideB,sideC,mode='sum') {
  const p=proof(q);triangle(p);p.g('a',a,sideA);p.g('b',b,sideB);p.g('c',c,sideC);
  p.f('largest','C היא הזווית הגדולה|C is the largest angle|C>A and C>B');p.by('largest','longest','tri a b c');
  p.f('law','cos(C)=(a^2+b^2-c^2)/(2*a*b)|c²=a²+b²−2ab cos(C)|AB^2=AC^2+BC^2-2*AC*BC*cos(C)');p.by('law','cosines','tri');
  p.s('cos',cosC,0);p.by('cos','cosines','tri a b c');p.by('cos','calculation','law a b c');
  if(mode==='type'){p.f('type','C>90°|C is obtuse|C קהה|הזווית C קהה');p.by('type','sign','tri cos');return p.end('cos type');}
  if(mode==='angle')p.s('C',C,1);else p.f('C',C,'acosd(('+sideA+'^2+'+sideB+'^2-'+sideC+'^2)/(2*'+sideA+'*'+sideB+'))');
  p.by('C','inverse','tri cos');
  if(mode==='angle')return p.end('cos C');
  p.s('sum','A+B|∠BAC+∠ABC|סכום הזוויות האחרות|sum of remaining angles',1);p.by('sum','angleSum','tri C');return p.end('cos sum');
}
function diags(q,leg1,leg2,deg,core) {
  const p=proof(q);p.g('para',core?'ABDC מקבילית|ABDC is a parallelogram':'ABCD מקבילית|ABCD is a parallelogram');
  p.g('base',core?'AC|BD|b':'AD|BC|b',leg1);p.g('side',core?'AB|CD|c':'AB|DC|c',leg2);
  p.g('A',core?A:'∠DAB|A|α',deg);p.g('B',core?'∠ABD|β':'∠ABC|β',180-deg);
  p.s('short','d₁|d1|אלכסון קצר|short diagonal|'+(core?'BC':'BD'),0);p.s('long','d₂|d2|אלכסון ארוך|long diagonal|'+(core?'AD':'AC'),1);
  p.by('short','cosines','para base side A');p.by('long','cosines','para base side B');
  p.by('long','parallelogramLaw','para base side short');p.by('short','parallelogramLaw','para base side long');return p.end('short long');
}
function specific(q,n) {
  const p=proof(q);
  if(n===4){
    p.g('para','ABCD מקבילית|ABCD is a parallelogram');p.g('b','AD|BC|b',5);p.g('c','AB|DC|c',9);p.g('d','BD|d₁|d1','sqrt(61)');
    p.f('cos','cos α|cos(A)','1/2');p.by('cos','cosines','para b c d');p.s('ang','α|∠DAB|זווית חדה|acute angle',0);p.by('ang','inverse','para cos');
    p.f('supp','β|∠ABC',120);p.by('supp','paraAngles','para ang');
    p.s('other','AC|d2|d₂|אלכסון שני|other diagonal',1);p.by('other','cosines','para b c supp');p.by('other','parallelogramLaw','para b c d');return p.end('ang other');
  }
  triangle(p);
  if(n===5){
    p.g('a',a,8);p.g('b',b,9);p.g('c',c,7);p.g('mid','M אמצע BC|M is the midpoint of BC');
    p.s('cos',trig('cos','B'),0);p.by('cos','cosines','tri a b c');
    p.f('BM','BM|MB',4);p.by('BM','midpoint','mid a');
    p.s('AM','AM|MA|median|תיכון',1);p.by('AM','cosines','mid BM c cos');
    p.by('AM',['נוסחת אורך תיכון','Median length formula'],'tri mid a b c');return p.end('AM');
  }
  p.g('b',b,7);p.g('c',c,9);p.g('a',a,8);p.f('cos',cosA,'11/21');p.by('cos','cosines','tri b c a');
  p.s('A',A,0);p.by('A','inverse','tri cos');p.f('sin',trig('sin','A'),'sqrt(1-(11/21)^2)');p.by('sin','identity','tri cos');
  p.s('area',areaNames,1);p.by('area','area','tri b c A');p.by('area','area','tri b c sin');return p.end('A area');
}
export function cosinesSpec(topic,n,q) {
  if(topic!=='core-cosines'&&topic!=='cosine-rule')return;
  const core=topic==='core-cosines';
  if(core&&n===10||!core&&(n===4||n===5))return specific(q,n);
  const data=core?[
    ['sss',7,8,13,'angle'],['sas',5,8,45],['sss',5,6,8],['diag',5,8,28],['sas',6,9,60],['sss',6,7,9],['diag',6,9,36],['sas',7,10,100],['sss',7,8,10],
  ]:[
    ['sas',5,8,60,'square'],['sss',4,5,7,'type'],['sas',4,6,120,'boats'],,,['sas',11,8,75],['sss',8,9,11],['diag',8,11,41],['sas',12,9,120],['sss',9,10,12],
  ];
  const [kind,...args]=data[n-1];
  if(kind==='diag')return diags(q,...args,core);
  return (kind==='sss'?threeSides:sidesAngle)(q,...args);
}
