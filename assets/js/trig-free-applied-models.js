import { eq, statement, answer, because, rule, proof, substitute, period, range, calc } from './trig-free-applied-common.js';

const midline = because('קו האמצע הוא ממוצע הקיצונים','The midline is the mean of the extremes');
const amplitude = because('המשרעת היא מחצית ההפרש בין הקיצונים','Amplitude is half the difference of the extremes');
const buildModel = because('בניית מודל סינוסואידלי מהנתונים','Construct a sinusoidal model from its parameters');
const trigEquation = because('פתרון משוואה טריגונומטרית בתחום','Solve the trigonometric equation on the interval');
const symmetry = because('סימטריה ומחזוריות של הקוסינוס','Cosine symmetry and periodicity');
const mid = ['D','קו האמצע','midline'];
const amp = ['משרעת','amplitude','|A|'];
const freq = ['B','ω','תדירות זוויתית','angular frequency'];
const per = ['T','מחזור','period'];
const extremes = (lo,hi) => [eq('lo',['מינימום','minimum','min'],lo),eq('hi',['מקסימום','maximum','max'],hi)];

function wheel() {
  const initial = statement('start','המושב בתחתית כאשר t=0','At t=0 the seat is at the bottom','h(0)=min');
  return proof([...extremes(2,26),eq('period',per,48),initial,eq('target',['גובה היעד','target height'],20)],
    [eq('mid',mid,14),eq('amp',amp,12),eq('a',['A','מקדם הקוסינוס','cosine coefficient'],-12),eq('b',freq,'pi/24'),
      answer('model',0,['(D,A,B)','מודל הגובה','height model'],[
        'h(t)=14-12cos(πt/24)','h(t)=14-12*cos(pi*t/24)','h(t)=14-12*cos(t*pi/24)',
        'h(t)=14-12cos(2πt/48)','h(t)=14+12sin(πt/24-π/2)','h(t)=2+24sin²(πt/48)']),
      eq('level',['cos(πt/24)','cos(Bt)','cos(ωt)'],'-1/2'),
      answer('time',1,['t','t1','הזמן הראשון','first time'])],['model','time'],[
      rule('mid',midline,'lo','hi'),rule('amp',amplitude,'lo','hi'),
      rule('a',because('התחלת הקוסינוס במינימום','Negative cosine coefficient for an initial minimum'),'amp','start'),
      rule('b',period,'period'),rule('model',buildModel,'mid','a','b','start'),
      rule('model',buildModel,'lo','hi','period','start'),
      rule('level',substitute,'model','target'),rule('time',trigEquation,'model','target'),
      rule('time',trigEquation,'level','b','start')]);
}

function harbour() {
  return proof([statement('fn','d(t)=5+2cos(πt/6)','d(t)=5+2*cos(pi*t/6)'),eq('target',['סף עומק','depth threshold'],6),
    statement('time','0 ≤ t ≤ 12','ב־12 השעות הראשונות','in the first 12 hours')],
  [statement('inequality','cos(πt/6)≥1/2','cos(pi*t/6)>=1/2'),
    answer('cross',0,['(t1,t2)','זמני חצייה','crossing times']),
    statement('intervals','t∈[0,2]∪[10,12]','0≤t≤2 או 10≤t≤12','0≤t≤2 or 10≤t≤12'),
    answer('total',1,['משך כולל','duration','Δt','total hours'])],['total'],[
    rule('inequality',substitute,'fn','target'),rule('cross',trigEquation,'inequality','time'),
    rule('cross',trigEquation,'fn','target','time'),
    rule('intervals',symmetry,'inequality','time'),rule('intervals',symmetry,'cross','fn','target','time'),
    rule('total',because('חיבור אורכי קטעי הזמן','Sum the lengths of the time intervals'),'intervals'),
    rule('total',because('משך הזמן מעל הסף במחזור','Duration above the threshold within the cycle'),'cross','fn','target','time')]);
}

function spring() {
  return proof([eq('amp',amp,8),eq('period',per,'0.6'),
    statement('start','הקפיץ עובר בשיווי המשקל כלפי מעלה בזמן אפס','The spring crosses equilibrium upwards at time zero'),
    eq('time',['t','זמן','time'],'0.45')],[
    eq('a',['A','מקדם הסינוס','sine coefficient'],8),eq('b',freq,'2*pi/0.6'),
    answer('model',0,['(A,B)','מודל ההעתק','displacement model'],[
      's(t)=8sin(10πt/3)','s(t)=8*sin(10*pi*t/3)','s(t)=8sin(2πt/0.6)','s(t)=8*sin(2*pi*t/0.6)','s(t)=8sin(πt/0.3)']),
    eq('fraction',['t/T','חלק המחזור','fraction of a cycle'],'3/4'),
    answer('position',1,['s(0.45)','העתק','displacement'])],['model','position'],[
    rule('a',because('חציית קו האמצע כלפי מעלה','Upward crossing of the midline'),'amp','start'),
    rule('b',period,'period'),rule('model',buildModel,'a','b','start'),rule('model',buildModel,'amp','period','start'),
    rule('fraction',calc,'time','period'),rule('position',substitute,'model','time'),
    rule('position',because('העתק לפי חלק המחזור וכיוון ההתחלה','Displacement from cycle fraction and initial direction'),'fraction','amp','start')]);
}

function temperature() {
  return proof([...extremes(12,28),eq('minTime',['זמן המינימום','minimum time','tmin'],4),
    eq('maxTime',['זמן המקסימום','maximum time','tmax'],16),
    eq('period',per,24),eq('target',['טמפרטורת יעד','target temperature'],24)],[
    eq('mid',mid,20),eq('a',['A',...amp],8),eq('b',freq,'pi/12'),
    answer('model',0,['(D,A,B)','מודל הטמפרטורה','temperature model'],[
      'T(t)=20+8cos(π(t-16)/12)','T(t)=20+8*cos(pi*(t-16)/12)','T(t)=20-8cos(π(t-4)/12)',
      'T(t)=20-8*cos(pi*(t-4)/12)','T(t)=20+8sin(π(t-10)/12)']),
    eq('phase',['|t-tmax|','מרחק בזמן מהשיא','time from peak'],4),
    answer('times',1,['t','(t1,t2)','זמנים','times'])],['model','times'],[
    rule('mid',midline,'lo','hi'),rule('a',amplitude,'lo','hi'),rule('b',period,'period'),
    rule('b',because('משפל לשיא סמוך חולף חצי מחזור','A minimum and the adjacent maximum are half a period apart'),'minTime','maxTime','period'),
    rule('model',buildModel,'mid','a','b','maxTime'),rule('model',buildModel,'lo','hi','period','maxTime'),
    rule('model',buildModel,'lo','hi','period','minTime'),rule('phase',trigEquation,'model','target'),
    rule('times',symmetry,'phase','maxTime'),rule('times',trigEquation,'model','target')]);
}

function sensors() {
  return proof([statement('f','h₁(t)=3+sin(πt/4)','h1(t)=3+sin(pi*t/4)'),
    statement('g','h₂(t)=3+cos(πt/4)','h2(t)=3+cos(pi*t/4)'),
    statement('time','0 ≤ t < 8','t∈[0,8)')],[
    statement('equal','sin(πt/4)=cos(πt/4)','sin(pi*t/4)=cos(pi*t/4)','tan(πt/4)=1'),
    answer('times',0,['t','(t1,t2)','זמני המפגש','meeting times']),
    answer('first',1,['h(1)','h1(1)','h2(1)','גובה במפגש הראשון','height at first meeting']),
    answer('second',2,['h(5)','h1(5)','h2(5)','גובה במפגש השני','height at second meeting'])],
  ['times','first','second'],[rule('equal',because('השוואת פונקציות הגובה','Equate the height functions'),'f','g'),
    rule('times',trigEquation,'equal','time'),rule('times',trigEquation,'f','g','time'),
    ...['first','second'].flatMap(k=>['f','g'].map(fn=>rule(k,substitute,'times',fn)))]);
}

function givenFunction(formulas,facts,goals,rules,givens=[]) {
  return proof([statement('fn',...formulas),...givens],facts,goals,rules);
}

export function modelSpec(id) {
  if (id==='models-1') return wheel();
  if (id==='models-2') return harbour();
  if (id==='models-3') return spring();
  if (id==='models-4') return temperature();
  if (id==='models-5') return sensors();
  if (id==='models-6') return givenFunction(['h(t)=3+0.8sin(πt/5)','h(t)=3+0.8*sin(pi*t/5)'],
    [eq('b',freq,'pi/5'),eq('mid',mid,3),eq('amp',amp,'0.8'),answer('p',0,per),answer('max',1,['hmax','גובה מרבי','maximum height'])],
    ['p','max'],[rule('b',buildModel,'fn'),rule('mid',buildModel,'fn'),rule('amp',buildModel,'fn'),
      rule('p',period,'fn'),rule('p',period,'b'),rule('max',range,'fn'),rule('max',range,'mid','amp')]);
  if (id==='models-7') return proof(extremes(14,30),[answer('mid',0,mid),answer('amp',1,amp)],['mid','amp'],
    [rule('mid',midline,'lo','hi'),rule('amp',amplitude,'lo','hi'),rule('amp',calc,'hi','mid'),rule('amp',calc,'mid','lo'),
      rule('mid',calc,'hi','amp'),rule('mid',calc,'lo','amp')]);
  if (id==='models-8') return givenFunction(['h(t)=12-10cos(πt/20)','h(t)=12-10*cos(pi*t/20)'],
    [answer('initial',0,['h(0)','גובה התחלתי','initial height']),answer('later',1,['h(10)','גובה לאחר עשר שניות','height after ten seconds'])],
    ['initial','later'],[rule('initial',substitute,'fn'),rule('later',substitute,'fn')]);
  if (id==='models-9') return givenFunction(['d(t)=6+2cos(πt/6)','d(t)=6+2*cos(pi*t/6)'],
    [eq('b',freq,'pi/6'),eq('mid',mid,6),eq('amp',amp,2),answer('min',0,['dmin','עומק מזערי','minimum depth']),
      answer('p',1,[...per,'מרווח בין גאויות','time between high tides'])],['min','p'],[
      rule('b',buildModel,'fn'),rule('mid',buildModel,'fn'),rule('amp',buildModel,'fn'),
      rule('min',range,'fn'),rule('min',range,'mid','amp'),rule('p',period,'fn'),rule('p',period,'b')]);
  if (id==='models-10') return givenFunction(['s(t)=4sin(2πt)','s(t)=4*sin(2*pi*t)'],
    [eq('b',freq,'2*pi'),answer('position',0,['s(1/4)','s(0.25)','מיקום','position']),answer('p',1,per)],
    ['position','p'],[rule('b',buildModel,'fn'),rule('position',substitute,'fn','time'),rule('p',period,'fn'),rule('p',period,'b')],
    [eq('time',['t','זמן','time'],'1/4')]);
}
