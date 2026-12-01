const rad = a => a * Math.PI / 180;
const sin = a => Math.sin(rad(a));
const cos = a => Math.cos(rad(a));
const tan = a => Math.tan(rad(a));
const length = (seg, value) => ({type: 'len', seg, label: String(value)});
const angle = (ang, value) => ({type: 'arc', ang, label: typeof value === 'number' ? value + '°' : value});
const right = ang => ({type: 'right', ang});
const equal = seg => ({type: 'tick', seg});
function geometry(points, segments, marks, circles = [], givens = []) {
  return {points, segments: segments.split(' '), marks, circles, givens};
}

function rightTriangle(adjacent, opposite, marks) {
  return geometry({A:[0,0], C:[adjacent,0], B:[adjacent,opposite]}, 'AB BC CA', [right('ACB'), ...marks]);
}
function legs(a,b) {
  return rightTriangle(b,a,[length('BC',a),length('AC',b),angle('BAC','')]);
}
function hypAndSine(h, s, c) {
  const scale=h/Math.hypot(c,s);
  return rightTriangle(c*scale,s*scale,[length('AB',h),angle('BAC','')]);
}
function legAndAngle(b, deg) {
  return rightTriangle(b,b*tan(deg),[length('AC',b),angle('BAC',deg)]);
}
function windowRectangle(height,deg) {
  const base=height/tan(deg);
  return geometry({A:[0,0], B:[base,0], C:[base,height], D:[0,height]}, 'AB BC CD DA AC',
    [length('BC',height), angle('BAC',deg), right('ABC')]);
}
function isosceles(side,deg) {
  const half=side*cos(deg);
  return geometry({A:[0,side*sin(deg)], B:[-half,0], C:[half,0], D:[0,0]}, 'AB AC BC AD',
    [equal('AB'),equal('AC'),length('AB',side),angle('ABC',deg),right('ADC')]);
}
function frame(leg,hyp) {
  return rightTriangle(Math.sqrt(hyp*hyp-leg*leg),leg,[length('AB',hyp),length('BC',leg)]);
}
function antenna(distance,eye,deg) {
  const top=eye+distance*tan(deg);
  const drawing=geometry({A:[0,eye], B:[0,0], C:[distance,0], D:[distance,top], E:[distance,eye]}, 'AB BC CD AD AE',
    [length('BC',distance),length('AB',eye),angle('EAD',deg),right('AED')]);
  drawing.labelOffset={A:[-9,-18],B:[-8,18]};
  return drawing;
}
function boats(height,near,far) {
  const xFar=height/tan(far), xNear=height/tan(near);
  return geometry({A:[0,height], B:[0,0], C:[xNear,0], D:[xFar,0], H:[xFar,height]},
    'AB BD AC AD AH',[length('AB',height),{...angle('HAD',far),r:22},{...angle('HAC',near),r:60},right('ABC')]);
}
function guy(lengthOfWire,deg) {
  return rightTriangle(lengthOfWire*cos(deg),lengthOfWire*sin(deg),[length('AB',lengthOfWire),angle('BAC',deg)]);
}

// Triangles use A at the vertex between sides b and c. The coordinate scale
// is arbitrary; side marks and angles contain only the question's givens.
function included(b,c,deg,marks,parallelogram=false,both=false) {
  const B=[c,0], C=[b*cos(deg),b*sin(deg)];
  const points={A:[0,0], B,C};
  if(parallelogram) points.D=[B[0]+C[0],C[1]];
  const segments=parallelogram ? 'AB BD DC CA BC'+(both?' AD':'') : 'AB BC CA';
  return geometry(points, segments, [length('AC',b),length('AB',c),...marks]);
}
function pathTriangle(b,c,deg) {
  return included(b,c,deg,[angle('BAC',deg)]);
}
function obtuseArea(b,c,deg) {
  return included(b,c,deg,[angle('BAC','?')]);
}
function parallelogram(b,c,deg,both=false) {
  return included(b,c,deg,[angle('BAC',deg)],true,both);
}
function anglesAndSide(A,B,a,marks) {
  const C=180-A-B, b=a*sin(B)/sin(A), c=a*sin(C)/sin(A);
  return geometry({A:[0,0],B:[c,0],C:[b*cos(A),b*sin(A)]},'AB BC CA',marks);
}
function sinePair(A,B,a,all=false) {
  const marks=[angle('BAC',A),angle('ABC',B),length('BC',a)];
  if(all) marks.push(angle('ACB',180-A-B));
  return anglesAndSide(A,B,a,marks);
}
function sineSides(A,a,b) {
  const B=Math.asin(b*sin(A)/a)*180/Math.PI;
  return anglesAndSide(A,B,a,[angle('BAC',A),length('BC',a),length('AC',b)]);
}
function circleTriangle(A, radius, chord, central=false) {
  const r=radius||chord/(2*sin(A));
  const b=[-r*sin(A),-r*cos(A)], c=[r*sin(A),-r*cos(A)];
  const marks=[central ? {...angle('BOC',2*A),r:17} : angle('BAC',A)];
  if(radius) marks.push(length('OB',radius));
  if(chord) marks.push(length('BC',chord));
  const drawing=geometry({O:[0,0],A:[0,r],B:b,C:c},'AB BC CA OB'+(central?' OC':''),marks,[['O','A']]);
  drawing.labelOffset={O:[20,-2]};
  return drawing;
}
const unitPoint = deg => [6*cos(deg),6*sin(deg)];
function threeSides(a,b,c) {
  // Largest angle is C, across from side AB.
  const x=(a*a+b*b-c*c)/(2*b), y=Math.sqrt(a*a-x*x);
  return geometry({C:[0,0],A:[b,0],B:[x,y]},'AB BC CA',
    [length('CA',b),length('CB',a),length('AB',c),angle('ACB','?')]);
}

export const planeStages = {
  ratios: [
    rightTriangle(24,7,[length('AC',24),length('BC',7),length('AB',25),angle('BAC','')]),
    legs(3,4), hypAndSine(34,8,15),legAndAngle(8,28),legs(5,12),hypAndSine(75,7,24),legAndAngle(11,36),legs(8,15),hypAndSine(116,20,21),
    geometry({A:[0,0],C:[12,0],B:[12,5],D:[12,-9]},'AC AB BC CD AD',
      [right('ACB'),right('ACD'),length('AC',12),length('BC',5),length('DC',9)])
  ],
  'plane-measures': [
    {...geometry({B:[-9,0],C:[9,0],A:[0,12],D:[0,0]},'AB BC CA AD',
      [equal('AB'),equal('AC'),length('BC',18),right('ADC')],[],['AB=AC','BC=18']), labelOffset:{D:[-19,12]}},
    windowRectangle(4,28),isosceles(10,28),frame(3,5),windowRectangle(6,36),isosceles(11,36),
    frame(5,13),windowRectangle(8,52),isosceles(12,52),
    geometry({A:[0,0],B:[8,0],C:[8,3],D:[0,3],E:[4,3+4*tan(35)],F:[4,3]},'AB BC CD DA CE DE EF',
      [length('AB',8),length('BC',3),angle('EDC',35),equal('DE'),equal('CE'),right('EFC')])
  ],
  sight: [
    geometry({A:[0,14],B:[0,0],C:[14/tan(35),0],H:[14/tan(35),14]},'AB BC CA AH',
      [length('AB',14),angle('HAC',35),right('ABC')]),
    antenna(16,1.5,28),boats(18,40,28),guy(28,28),antenna(19,1.6,36),boats(20,48,36),guy(32,36),antenna(22,1.7,52),boats(22,64,52),
    geometry({A:[0,30],B:[0,0],C:[40,0],D:[60,0]},'AB BD AC AD',
      [right('ABC'),length('BC','x'),length('CD',20),angle('ACB','α'),angle('ADB','β')])
  ],
  area: [
    pathTriangle(11,16,150),pathTriangle(5,8,105),parallelogram(6,11,110),obtuseArea(5,8,150),
    pathTriangle(6,10,120),parallelogram(7,12,125),obtuseArea(6,10,135),pathTriangle(7,12,135),parallelogram(8,13,140),
    geometry({A:[0,0],B:[10,0],C:[6*cos(50),6*sin(50)],D:[19,0],E:[29,0],F:[19+6*cos(130),6*sin(130)]},'AB AC BC DE DF EF',
      [length('AB',10),length('AC',6),angle('BAC',50),length('DE',10),length('DF',6),angle('EDF',130)])
  ],
  sines: [
    sinePair(30,105,10),sinePair(32,71,7),sineSides(28,12,9),sinePair(42,56,12,true),sinePair(35,72,8),
    sineSides(36,13,10),sinePair(43,57,13,true),sinePair(38,73,9),sineSides(52,14,11),
    // A possible B would have to lie on the ray and on the circle about C.
    // Leave B unplaced since the data do not establish such an intersection.
    geometry({A:[0,0],C:[10*cos(30),10*sin(30)],X:[15,0],P:[10*cos(30)+4,10*sin(30)]},
      'AX AC CP',[length('AC',10),length('CP',4),angle('CAX',30)],[['C','P']])
  ],
  circumradius: [
    circleTriangle(60,null,12),circleTriangle(28,4),circleTriangle(34,6,null,true),circleTriangle(38,null,9),circleTriangle(36,5),
    circleTriangle(42,8,null,true),circleTriangle(56,null,10),circleTriangle(52,6),circleTriangle(50,10,null,true),
    {...geometry({O:[0,0],A:unitPoint(215),B:unitPoint(90),C:unitPoint(150),D:unitPoint(305),F:unitPoint(0)},
      'AB AC BC DB DF BF',[angle('BAC',30),length('BC',6),angle('BDF',45),length('BF','b')],[['O','A']]),labelOffset:{O:[0,19]}}
  ],
  cosines: [
    threeSides(7,8,13),pathTriangle(5,8,45),threeSides(5,6,8),parallelogram(5,8,28,true),pathTriangle(6,9,60),
    threeSides(6,7,9),parallelogram(6,9,36,true),pathTriangle(7,10,100),threeSides(7,8,10),
    included(7,9,Math.acos((49+81-64)/126)*180/Math.PI,[length('BC',8),angle('BAC','?')])
  ]
};
