// Additional constructions for individual questions. Each inference lists its
// mathematical premises. None of these intermediate statements is a given.
const calc=['חשבון והצבה','Calculation and substitution'];
const projection=['היטל על הצירים','Coordinate projection'];
const equivalent=['זהות טריגונומטרית','Trigonometric identity'];
const symmetry=['סימטריה טריגונומטרית','Trigonometric symmetry'];
const sin=['הגדרת הסינוס במשולש ישר זווית','Sine in a right triangle'];
const cosine=['הגדרת הקוסינוס במשולש ישר זווית','Cosine in a right triangle'];
const period=['מחזור של פונקציה טריגונומטרית','Period of a trigonometric function'];
const extSine=['משפט הסינוסים המורחב','Extended sine rule'];
const range=['תחום הערכים של סינוס וקוסינוס','Range of sine and cosine'];
const integral=['המשפט היסודי של החשבון האינטגרלי','Fundamental theorem of calculus'];
const differentiate=['כללי גזירה','Differentiation rules'];
const compose=['הרכבת העתקות במישור','Composition of plane transformations'];

const methods={
  'surveying-4'(fact,by){
    fact('grade','m|שיפוע הכבש|ramp gradient','1.2/14');fact('limit','m_max|שיפוע מרבי|maximum gradient','tand(5)');
    by('grade',['שיפוע הוא יחס העלייה למרחק האופקי','Gradient is rise over run'],'h run');
    by('limit',['שיפוע כטנגנס של זווית הנטייה','Gradient as tangent of the incline'],'max level');
    by('ok',['השוואת שיפועים','Comparison of gradients'],'grade limit');by('maxRise',calc,'limit run');
  },
  'areas-2'(fact,by){by('sin',sin,'para h leg');},
  'areas-5'(fact,by){
    fact('relative','S/S_max=sin(A)|S=S_max*sin(A)');by('relative',['שטח לפי שתי צלעות והזווית שביניהן','Triangle area from two sides and their included sine'],'tri b c');
    by('sin',calc,'relative condition');
  },
  'circles-3'(fact,by){
    fact('apothem','h|אפוטמה|apothem','4*cosd(22.5)');fact('side','a|צלע המתומן|octagon side','8*sind(22.5)');
    by('apothem',cosine,'regular r angle');by('side',sin,'regular r angle');
    by('area',['שטח מצולע משוכלל הוא מחצית מכפלת ההיקף באפוטמה','Regular polygon area from perimeter and apothem'],'regular apothem side');
  },
  'circles-4'(fact,by){
    fact('diameter','2R|קוטר המעגל|circle diameter',12);by('diameter',extSine,'circle c C');by('r',calc,'diameter');
  },
  'unit-circle-1'(fact,by){
    fact('principal','φ_deg|זווית חופפת במעלות|principal angle in degrees',135);
    by('principal',['הוספת סיבוב שלם','Add a full turn'],'deg D');by('cot',['המרה בין מעלות לרדיאנים','Degree–radian conversion'],'principal');
  },
  'unit-circle-3'(fact,by){
    fact('fraction','k|חלק הסיבוב|fraction of a turn','15/(36*pi)');by('fraction',['אורך קשת כחלק מהיקף המעגל','Arc as a fraction of the circumference'],'s r');
    by('deg',['סיבוב שלם הוא 360 מעלות','A full turn is 360 degrees'],'fraction');by('rad',['המרה בין מעלות לרדיאנים','Degree–radian conversion'],'deg');
  },
  'unit-circle-5'(fact,by){
    fact('map','(x,y)→(−y,−x)|(x,y) -> (-y,-x)|T(x,y)=(-y,-x)');by('map',compose,'rot mirror');by('R',projection,'map P');
  },
  'identities-3'(fact,by){
    fact('tangent','tan(α)|tan α','-4/3');
    by('tangent',['טנגנס כמנת סינוס וקוסינוס','Tangent as sine divided by cosine'],'s c');
    by('dSin',['סינוס זווית כפולה באמצעות טנגנס','Sine of a double angle in terms of tangent'],'tangent');
    by('dCos',['קוסינוס זווית כפולה באמצעות טנגנס','Cosine of a double angle in terms of tangent'],'tangent');
  },
  'identities-4'(fact,by){
    fact('rationalized','L=sin(x)*(1-cos(x))/(1-cos(x)^2)|L=sin x(1−cos x)/(1−cos²x)');
    by('rationalized',['הרחבת שבר בגורם שאינו אפס','Multiply numerator and denominator by a nonzero factor'],'L domain');
    by('equality',calc,'rationalized identity domain R');
  },
  'graphs-2'(fact,by){
    fact('upper','d+a=6|a+d=6');fact('lower','d-a=-2');by('upper',range,'f pos high');by('lower',range,'f pos low');
    by('a',calc,'upper lower');by('d',calc,'upper lower');
  },
  'derivatives-2'(fact,by){
    fact('shift','f(x)=sqrt(2)*sin(x+pi/4)|f(x)=√2sin(x+π/4)');by('shift',equivalent,'f');
    fact('phase','π/4≤x+π/4≤5π/4');by('phase',calc,'D');
    by('max',range,'shift phase');by('min',range,'shift phase ends');
  },
  'derivatives-3'(fact,by){
    fact('wave','f(x)=(1-cos(2x))/2|f(x)=1/2-cos(2x)/2');by('wave',equivalent,'f');
    by('df',differentiate,'wave');by('ddf',differentiate,'wave');
    by('inc',['מונוטוניות של קוסינוס','Monotonicity of cosine'],'wave D');by('dec',['מונוטוניות של קוסינוס','Monotonicity of cosine'],'wave D');
  },
  'derivatives-4'(fact,by){
    fact('quadratic','f_a(x)=1+a*sin(x)-2*sin(x)^2');by('quadratic',equivalent,'f');
    fact('factored',"f_a'(x)=cos(x)*(a-4*sin(x))");by('factored',differentiate,'quadratic');
    by('a',calc,'factored h');fact('square','f_2(x)=3/2-2*(sin(x)-1/2)^2');by('square',calc,'quadratic a');
    by('kind',['ריבוע אי־שלילי המתאפס בנקודה','A nonnegative square vanishes at the point'],'square h');
  },
  'derivatives-5'(fact,by){
    fact('relation','(w/2)^2+h^2=25');by('relation',['משוואת מעגל','Equation of a circle'],'r shape');
    fact('balanced','w=2h');by('balanced',['שוויון בממוצעים החשבוני וההנדסי בשטח מרבי','Equality in AM–GM at maximum area'],'relation shape');
    by('size',calc,'balanced relation shape');
  },
  'integrals-1'(fact,by){
    fact('increment','F(x)-F(0)=sin(3x)|F(x)=F(0)+sin(3x)');by('increment',integral,'df');by('F',calc,'increment init');
  },
  'integrals-2'(fact,by){
    fact('upper','F(π/2)', '1/4');fact('lower','F(0)','-1/4');
    by('upper',calc,'anti');by('lower',calc,'anti');by('result',integral,'I lower upper');
  },
  'integrals-3'(fact,by){
    fact('antisym','f(π-x)=-f(x)|cos(π-x)=-cos(x)');by('antisym',symmetry,'f');
    fact('lobe','I_left|שטח האונה השמאלית|left lobe area',1);by('lobe',integral,'F split D');
    by('I',symmetry,'antisym D');by('S',symmetry,'antisym split D lobe');by('sign',symmetry,'antisym split D');
  },
  'models-8'(fact,by){
    fact('T','T|מחזור|period',40);by('T',period,'fn');
    fact('quarter','10=T/4');by('quarter',calc,'T');by('later',['לאחר רבע מחזור מנקודת מינימום מגיעים לקו האמצע','A quarter cycle after the minimum reaches the midline'],'fn quarter');
  },
  'core-ratios-10'(fact,by){
    fact('tanD','tan(DAC)|tan∠DAC','3/4');by('tanD',['הגדרת הטנגנס במשולש ישר זווית','Tangent in a right triangle'],'right2 DC AC');
    by('s',equivalent,'right2 tanD');
  },
  'core-sines-10'(fact,by){
    fact('h','h|גובה מזערי|perpendicular distance',5);by('h',sin,'setup A b');
    by('count',['השוואת הצלע למרחק המאונך מהקרן','Compare side length to the perpendicular distance from the ray'],'setup a h');
  },
  'core-circumradius-10'(fact,by){
    fact('ratio','BF/BC=sin(∠BDF)/sin(A)|BF*sin(A)=BC*sin(∠BDF)');by('ratio',extSine,'same');by('b',calc,'ratio side A D');
    by('d',extSine,'same b D');
  },
  'core-identities-10'(fact,by){
    fact('s2','sin²A|sin(A)^2','9/25');fact('c2','cos²A|cos(A)^2','16/25');by('s2',calc,'s');by('c2',calc,'c');by('sum',calc,'s2 c2');
  },
  'core-equations'(fact,by){
    fact('reference','β|זווית הייחוס|reference angle','pi/3');
    by('reference',['ערכים של זוויות מיוחדות','Special-angle values'],'s');
    by('roots',['סימני הפונקציות ברבעים','Signs in the quadrants'],'reference s dom');
  },
  'core-period-10'(fact,by){
    fact('advance','8b-2b=2π|6b=2π');by('advance',period,'peaks f');by('b',calc,'advance');by('T',period,'b f');
  }
};

export function addAlternativeMethods(id,spec){
  const build=methods[id];
  if(build){
    const fact=(key,aliases,value)=>spec.facts.push({key,names:aliases.split('|'),...(value===undefined?{}:{value:String(value)})});
    const by=(to,[he,en],premises)=>spec.rules.push({to,reason:{he,en},needs:premises.split(' ')});
    build(fact,by);
  }
  return spec;
}
