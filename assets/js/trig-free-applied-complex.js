import { eq, statement, answer, degrees, radians, because, rule, proof, polar, modulus, arg, calc } from './trig-free-applied-common.js';

const radius = ['r','|z|','modulus','ערך מוחלט','מודול'];
const theta = ['θ','theta','arg(z)','ארגומנט','argument'];
const real = ['Re(z)','Re z','x','a','חלק ממשי','real part'];
const imag = ['Im(z)','Im z','y','b','חלק מדומה','imaginary part'];
const principal = () => statement('range','0 ≤ θ < 2π','0≤arg(z)<2π','הארגומנט בתחום [0,2π)','argument in [0,2π)');
const quadrantReason = because('הרביע לפי סימני הרכיבים','Quadrant from the component signs');
const cartesian = because('חלק ממשי וחלק מדומה בהצגה קרטזית','Real and imaginary parts in Cartesian form');
const product = because('כפל בהצגה קוטבית','Multiplication in polar form');
const quotient = because('חילוק בהצגה קוטבית','Division in polar form');
const moivre = because('משפט דה־מואבר','De Moivre’s theorem');
const bundle = because('צירוף חלק ממשי וחלק מדומה','Combine the real and imaginary parts');
const roots = because('שורשים של מספר מרוכב בהצגה קוטבית','Complex roots in polar form');

function polarStatements(radius,phase) {
  const radii = new Set([radius,radius.replace('√2','sqrt(2)'),radius.replace('√2','*sqrt(2)')]);
  return [...radii].flatMap(r => [phase,phase.replace(/(\d)π/,'$1*π')].flatMap(t => [
    `z=${r}cis(${t})`,`z=${r}*cis(${t})`,`z=${r}(cos(${t})+i sin(${t}))`,
    `z=${r}*(cos(${t})+i*sin(${t}))`,`z=${r}(cos(${t})+sin(${t})i)`,
  ]));
}

function toPolar(x,y,quadrant,modulusText,angleText,explain=false) {
  const hebrew = ['','ראשון','שני','שלישי','רביעי'][quadrant];
  const roman = ['','I','II','III','IV'][quadrant];
  const qNames = ['רביע '+hebrew,'הנקודה ברביע '+hebrew,'quadrant '+roman,'z is in quadrant '+roman];
  const signClaim=['Re(z)<0, Im(z)>0','Re(z)<0 and Im(z)>0','החלק הממשי שלילי והחלק המדומה חיובי','Negative real part and positive imaginary part'];
  const qfact = explain ? answer('quadrant',2,['רביע','quadrant'],[...qNames,...signClaim]) : statement('quadrant',...qNames);
  const reference = `atan(abs((${y})/(${x})))`;
  const spec = proof([eq('x',real,x),eq('y',imag,y),principal()],
    [answer('r',0,radius),qfact,radians(eq('ref',['זווית ייחוס','reference angle','β'],reference)),
      radians(answer('arg',1,theta)),statement('full',...new Set(polarStatements(modulusText,angleText)))],explain?['r','arg','quadrant']:['r','arg'],[
      rule('r',modulus,'x','y'),rule('quadrant',quadrantReason,'x','y'),
      rule('ref',because('טנגנס זווית הייחוס','Tangent of the reference angle'),'x','y'),
      rule('arg',arg,'x','y','range'),rule('arg',arg,'ref','quadrant','range'),
      rule('arg',polar,'r','x','y','range'),rule('full',polar,'x','y','range'),rule('full',polar,'r','arg'),
      rule('r',polar,'full'),rule('arg',polar,'full')]);
  spec.goalSets=[spec.goals,explain?['full','quadrant']:['full']];
  return spec;
}

function toComponents(r,angle) {
  return proof([eq('r',radius,r),degrees(eq('arg',theta,angle))],
    [answer('real',0,real),answer('imag',1,imag)],
    ['real','imag'],[rule('real',polar,'r','arg'),rule('imag',polar,'r','arg'),
      rule('real',because('היטל הרדיוס על הציר הממשי','Projection onto the real axis'),'r','arg'),
      rule('imag',because('היטל הרדיוס על הציר המדומה','Projection onto the imaginary axis'),'r','arg')]);
}

function polarProduct(r1,r2,a,b) {
  const full = a+b;
  const interval = statement('range','0° ≤ θ < 360°','0≤θ<360','הארגומנט המבוקש בין 0° ל־360°','Argument required in [0°,360°)');
  return proof([eq('r1',['|z₁|','|z1|','|z|'],r1),eq('r2',['|z₂|','|z2|','|w|'],r2),
    degrees(eq('a',['arg(z₁)','arg(z1)','arg(z)','α'],a)),degrees(eq('b',['arg(z₂)','arg(z2)','arg(w)','β'],b)),interval],
  [answer('r',0,['|z₁z₂|','|z1z2|','|zw|','מודול המכפלה','product modulus']),
    degrees(eq('sum',['α+β','סכום הארגומנטים','sum of arguments'],full)),
    degrees(answer('arg',1,['arg(z₁z₂)','arg(z1z2)','arg(zw)','ארגומנט המכפלה','product argument','θ']))],
  ['r','arg'],[rule('r',product,'r1','r2'),rule('sum',calc,'a','b'),
    rule('arg',product,'a','b','range'),rule('arg',because('מחזור הארגומנט הוא סיבוב שלם','Arguments are congruent modulo a full turn'),'sum','range')]);
}

function divideComplex() {
  return proof([eq('rz',['|z|'],4),eq('rw',['|w|'],2),radians(eq('az',['arg(z)'],'pi/6')),radians(eq('aw',['arg(w)'],'2*pi/3'))],
    [answer('r',0,['|z/w|','מודול המנה','quotient modulus']),
      radians(eq('arg',['arg(z/w)','θ'],'-pi/2')),eq('x',['Re(z/w)'],0),eq('y',['Im(z/w)'],-2),
      answer('value',1,['z/w','(a,b)','המנה','quotient'],['z/w=-2i','z/w=0-2i'])],
    ['value'],[rule('r',quotient,'rz','rw'),rule('arg',quotient,'az','aw'),
      rule('x',polar,'r','arg'),rule('y',polar,'r','arg'),rule('value',bundle,'x','y'),
      rule('value',polar,'r','arg'),rule('value',quotient,'rz','rw','az','aw')]);
}

function sixthPower() {
  return proof([statement('base','z=√3+i','z=sqrt(3)+i'),eq('n',['n','מעריך','exponent'],6)],
    [eq('r',radius,2),radians(eq('arg',theta,'pi/6')),eq('rp',['|z⁶|','|z^6|'],64),
      radians(eq('ap',['arg(z⁶)','arg(z^6)'],'pi')),
      answer('value',0,['z^6','z⁶','(a,b)','החזקה','power'],['z^6=-64','(√3+i)^6=-64','(sqrt(3)+i)^6=-64','z⁶=-64']),
      answer('place',1,['מיקום','location'],['הנקודה על הציר הממשי השלילי','על הציר הממשי השלילי','On the negative real axis','z^6 is on the negative real axis'])],
    ['value','place'],[rule('r',modulus,'base'),rule('arg',arg,'base'),rule('rp',moivre,'r','n'),
      rule('ap',moivre,'arg','n'),rule('value',polar,'rp','ap'),rule('value',moivre,'r','arg','n'),
      rule('value',moivre,'base','n'),rule('place',cartesian,'value'),rule('place',polar,'rp','ap')]);
}

function cubeRoots() {
  const angles=['π/2','7π/6','11π/6'];
  const sets=[];
  for(const first of angles) for(const second of angles.filter(t=>t!==first)) {
    const third=angles.find(t=>t!==first && t!==second);
    const entries=[first,second,third].map(t=>'2cis('+t+')');
    for(const delimiter of [',',';']) sets.push('z∈{'+entries.join(delimiter)+'}','z={'+entries.join(delimiter)+'}');
  }
  const rootsOfEquation = statement('solutions',...sets,'z=2cis(π/2+2πk/3), k=0,1,2');
  const spec = proof([statement('eq','z³=−8i','z^3=-8i'),principal()],
    [eq('rhsr',['|−8i|','|-8i|'],8),radians(eq('rhsa',['arg(-8i)'],'3*pi/2')),
      answer('r',0,['r','|z|','מודול השורשים','root modulus']),
      radians(eq('spacing',['Δθ','מרווח זוויתי','angular spacing'],'2*pi/3')),
      radians(answer('angles',1,['θ','arg(z)','ארגומנטים','arguments','{θ}'])),rootsOfEquation,
      eq('side',['צלע המשולש','triangle side','a'],'2*sqrt(3)'),
      eq('piece',['שטח משולש מרכזי','central triangle area','S1'],'sqrt(3)'),
      answer('area',2,['S','שטח','area','triangle area'])],
    ['r','angles','area'],[rule('rhsr',modulus,'eq'),rule('rhsa',arg,'eq'),rule('r',roots,'eq','rhsr'),
      rule('r',roots,'eq'),rule('spacing',roots,'eq'),rule('angles',roots,'eq','range'),
      rule('angles',roots,'eq','rhsa','range'),rule('solutions',roots,'eq','range'),rule('solutions',polar,'r','angles'),
      rule('r',polar,'solutions'),rule('angles',polar,'solutions'),rule('piece',because('שטח משולש לפי שתי צלעות וסינוס הזווית הכלואה','Two-side sine area formula'),'r','spacing'),
      rule('side',because('אורך מיתר לפי רדיוס וזווית מרכזית','Chord from radius and central angle'),'r','spacing'),
      rule('area',because('סכום שטחי שלושה משולשים מרכזיים חופפים','Sum of three congruent central triangles'),'piece','spacing'),
      rule('area',because('שטח משולש שווה צלעות','Area of an equilateral triangle'),'side','spacing'),
      rule('area',because('שטח משולש שורשים על מעגל','Area of three equally spaced roots on a circle'),'r','angles'),
      rule('area',because('שטח לפי שלושה משולשים מרכזיים','Area by three central triangles'),'r','spacing'),
      rule('area',because('שטח לפי שלושה משולשים מרכזיים','Area by three central triangles'),'solutions')]);
  spec.goalSets=[spec.goals,['solutions','area']];
  return spec;
}

function multiplicationMap() {
  const divide = because('בידוד הכופל בחילוק מרוכב','Isolate the multiplier by complex division');
  return proof([statement('image','w(1+i)=-2+2i','w*(1+i)=-2+2i','(1+i)w=-2+2i')],
    [answer('w',0,['w','(a,b)','הכופל','multiplier'],['w=2i','w=0+2i']),
      answer('scale',1,['|w|','k','גורם ההגדלה','scale factor']),
      radians(answer('angle',2,['arg(w)','θ','זווית הסיבוב','rotation angle']))],
    ['w','scale','angle'],[rule('w',divide,'image'),
      rule('scale',modulus,'w'),rule('angle',arg,'w'),
      rule('scale',because('יחס מרחקי התמונה והמקור מהראשית','Ratio of image and original distances from the origin'),'image'),
      rule('angle',because('הפרש הארגומנטים של התמונה והמקור','Difference of image and original arguments'),'image')]);
}

function quarterTurn() {
  const rotation = because('כפל ב־i הוא סיבוב של רבע סיבוב נגד כיוון השעון','Multiplication by i is a counterclockwise quarter turn');
  return proof([statement('z','z=3+4i'),statement('image','w=iz','w=i*z','כופלים את z ב־i','Multiply z by i')],
    [eq('x',real,3),eq('y',imag,4),answer('r',0,radius),statement('w','w=-4+3i','iz=-4+3i'),
      answer('part',1,['Re(iz)','Re(w)','החלק הממשי לאחר הסיבוב','real part after rotation'])],
    ['r','part'],[rule('x',cartesian,'z'),rule('y',cartesian,'z'),rule('r',modulus,'z'),rule('r',modulus,'x','y'),
      rule('w',rotation,'image','z'),rule('part',cartesian,'w'),rule('part',rotation,'image','y'),
      rule('part',rotation,'image','z')]);
}

export function complexSpec(id) {
  const coordinates = {'core-polar':[-2,-2,3,'2√2','5π/4'], 'core-polar-2':[-2,2,2,'2√2','3π/4'], 'core-polar-5':[3,-3,4,'3√2','7π/4'],
    'core-polar-8':[-4,-4,3,'4√2','5π/4'],'complex-1':[-3,'3*sqrt(3)',2,'6','2π/3',true],
    'complex-6':[5,5,1,'5√2','π/4'],'complex-9':[-6,6,2,'6√2','3π/4']};
  const components = {'core-polar-3':[4,60],'core-polar-6':[5,120],'core-polar-9':[6,150],'complex-7':[7,210],'complex-10':[8,330]};
  const products = {'core-polar-4':[2,3,220,160],'core-polar-7':[3,4,230,165],'complex-8':[5,6,250,175]};
  if (Object.hasOwn(coordinates,id)) return toPolar(...coordinates[id]);
  if (Object.hasOwn(components,id)) return toComponents(...components[id]);
  if (Object.hasOwn(products,id)) return polarProduct(...products[id]);
  if (id==='complex-2') return divideComplex();
  if (id==='complex-3') return sixthPower();
  if (id==='complex-4') return cubeRoots();
  if (id==='complex-5') return multiplicationMap();
  if (id==='core-polar-10') return quarterTurn();
}
