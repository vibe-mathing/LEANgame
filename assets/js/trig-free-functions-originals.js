import {proofSpec} from './trig-free-functions-model.js';

// Each entry lists only the information stated in this exercise. Step ordinals
// connect formula choices and multi-value goals to the original answer notation.
function build({givens,facts=[],steps,rules,goals}) {
  const p=proofSpec();
  for(const row of givens)p.given(...row);
  for(const row of facts)p.fact(...row);
  for(const row of steps)p.step(...row);
  for(const row of rules)p.rule(...row);
  return p.finish(...goals);
}
const radDomain=['D','0≤x<2π'];const closed=['D','0≤x≤π|x∈[0,π]'];
export const originals = {
  'unit-circle-1': {
    givens:[['deg','θ_deg|זווית במעלות|angle in degrees',-225],['D','0≤φ<2π'],['unit','מעגל היחידה|Unit circle|r=1']],
    steps:[['rad',0,'θ|θ_rad'],['cot',1,'φ|θ₀|זווית חופפת בתחום|coterminal angle'],['P',2,'P|(x,y)|נקודה סופית|terminal point']],
    rules:[['rad','convert','deg'],['cot','turn','rad','D'],['P','circle','cot','unit'],['P','circle','deg','unit']],goals:['rad','cot','P']
  },
  'unit-circle-2': {
    givens:[['unit','x²+y²=1|מעגל היחידה|unit circle'],['Q','P ברבע הרביעי|P is in quadrant IV|quadrant IV'],['x','x','5/13']],
    facts:[['square','y²|y^2','144/169'],['negative','y<0']],steps:[['y',0,'y'],['tan',1,'tan θ|tan(theta)']],
    rules:[['square','substitute','unit','x'],['negative','quadrant','Q'],['y','algebra','square','negative'],['y','circle','unit','x','Q'],['tan','tangent','x','y']],goals:['y','tan']
  },
  'unit-circle-3': {
    givens:[['r','r|רדיוס|radius',18],['s','s|אורך קשת|arc length',15]],
    steps:[['rad',0,'θ|θ_rad|angle in radians'],['deg',1,'θ_deg|זווית במעלות|angle in degrees']],
    rules:[['rad','arc','s','r'],['deg','convert','rad']],goals:['rad','deg']
  },
  'unit-circle-4': {
    givens:[['E','E=cos(7π/6)+sin(5π/3)−tan(3π/4)']],
    facts:[['c','cos(7π/6)','-sqrt(3)/2'],['s','sin(5π/3)','-sqrt(3)/2'],['t','tan(3π/4)',-1]],
    steps:[['values',0,'(cos(7π/6),sin(5π/3),tan(3π/4))|ערכי הפונקציות|function values'],['sign',1,'סימן הטנגנס|sign of tangent','sin(3π/4)>0,cos(3π/4)<0|tan(3π/4)<0 כי הסינוס חיובי והקוסינוס שלילי'],['answer',2,'E|ערך הביטוי|value']],
    rules:[['c','special'],['s','special'],['t','special'],['values','same','c','s','t'],['values','special','E'],['sign','quadrant'],['answer','substitute','values','E'],['answer','substitute','c','s','t','E']],
    goals:['values','sign','answer']
  },
  'unit-circle-5': {
    givens:[['P','P=(cos t,sin t)'],['rot','סיבוב נגד כיוון השעון ב־π/2|counterclockwise rotation by π/2'],['mirror','שיקוף ביחס לציר x|reflection across the x-axis']],
    steps:[['Q',0,'Q|P₁|נקודה לאחר סיבוב|rotated point','Q=(-sin t,cos t)'],['R',1,'R|P₂|נקודה סופית|final point','R=(-sin t,-cos t)']],
    rules:[['Q','rotate','P','rot'],['R','reflect','Q','mirror']],goals:['R']
  },
  'identities-1': {
    givens:[['E','E=(1−cos²x)/sin x|E=(1-cos^2(x))/sin(x)']],
    facts:[['N','1−cos²x=sin²x|1-cos^2(x)=sin^2(x)'],['nonzero','sin x≠0']],
    steps:[['result',0,'E|ביטוי מצומצם|simplified expression','E=sin x'],['domain',1,'תחום הגדרה|domain','x≠kπ, k∈ℤ|x∉πℤ']],
    rules:[['N','squares'],['nonzero','domain','E'],['domain','roots','nonzero'],['domain','domain','E'],['result','algebra','E','N','domain'],['result','squares','E','nonzero']],goals:['result','domain']
  },
  'identities-2': {
    givens:[['split','75°=45°+30°|75=45+30']],
    steps:[['sinForm',0,'sin75°|sin(75°)','sin75°=sin45°cos30°+cos45°sin30°'],['s',1,'sin75°|sin(75°)'],['c',2,'cos75°|cos(75°)']],
    facts:[['cosForm','cos75°=cos45°cos30°−sin45°sin30°']],
    rules:[['sinForm','sumSin','split'],['cosForm','sumCos','split'],['s','special','sinForm'],['c','special','cosForm'],['s','sumSin','split'],['c','sumCos','split']],goals:['s','c']
  },
  'identities-3': {
    givens:[['c','cos α','-3/5'],['Q','π/2<α<π|α ברבע השני|α in quadrant II']],
    facts:[['s','sin α','4/5']],steps:[['dSin',0,'sin(2α)'],['dCos',1,'cos(2α)'],['quad',2,'רבע של 2α|quadrant of 2α|quadrant','2α ברבע השלישי|2α is in quadrant III']],
    rules:[['s','squares','c','Q'],['dSin','doubleSin','s','c'],['dCos','doubleCos','c'],['dCos','doubleCos','s','c'],['quad','quadrant','dSin','dCos']],goals:['dSin','dCos','quad']
  },
  'identities-4': {
    givens:[['L','L=sin x/(1+cos x)'],['R','R=(1−cos x)/sin x']],
    facts:[['equality','L=R|sin x/(1+cos x)=(1−cos x)/sin x']],
    steps:[['domain',0,'תחום משותף|common domain','x≠kπ, k∈ℤ|x∉πℤ'],['cross',1,'שוויון לאחר כפל במכנים|cleared equality','sin²x=(1−cos x)(1+cos x)'],['identity',2,'זהות פיתגורית|Pythagorean identity','sin²x+cos²x=1']],
    rules:[['domain','domain','L','R'],['identity','squares'],['cross','factor','identity'],['equality','algebra','L','R','domain','cross']],goals:['domain','equality']
  },
  'identities-5': {
    givens:[['eq','לכל x מתקיים 3sin x+3√3cos x=Rsin(x+φ)|For every x, 3sin x+3√3cos x=Rsin(x+φ)|3sin x+3√3cos x=Rsin(x+φ)'],['pos','R>0'],['q','0<φ<π/2']],
    facts:[['tan','tan φ','sqrt(3)']],steps:[['coeff',0,'מקדמים|coefficients','Rcosφ=3, Rsinφ=3√3'],['r',1,'R'],['angle',2,'φ|phi']],
    rules:[['coeff','compare','eq'],['r','squares','coeff','pos'],['tan','tangent','coeff'],['angle','roots','tan','q'],['angle','circle','coeff','r','q']],goals:['r','angle']
  },
  'equations-1': {
    givens:[['eq','cos(2x)=−1/2'],radDomain],facts:[['range','0≤2x<4π'],['angles','2x∈{2π/3,4π/3,8π/3,10π/3}']],
    steps:[['solutions',0,'x|פתרונות|solutions']],rules:[['range','algebra','D'],['angles','roots','eq','range'],['solutions','algebra','angles'],['solutions','roots','eq','D']],goals:['solutions']
  },
  'equations-2': {
    givens:[['eq','2sin²x+sin x−1=0'],['D','−π≤x≤π']],facts:[['factor','(2sin x−1)(sin x+1)=0']],
    steps:[['ratios',0,'sin x|ערכי הסינוס|sine values'],['solutions',1,'x|פתרונות|solutions']],
    rules:[['factor','factor','eq'],['ratios','zero','factor'],['ratios','factor','eq'],['solutions','roots','ratios','D']],goals:['solutions']
  },
  'equations-3': {
    givens:[['eq','sin x=cos x']],facts:[['tan','tan x',1],['family','x=π/4+kπ, k∈ℤ|x=π/4+kπ|x=pi/4+k*pi']],
    steps:[['div',0,'תנאי חילוק|division condition','cos x≠0 בפתרון|cos x ≠ 0 at a solution'],['first',1,'x₀|x0|פתרון ראשון|first solution'],['T',2,'T|מחזור|spacing']],
    rules:[['div','squares','eq'],['tan','tangent','eq','div'],['first','roots','tan'],['T','tanPeriod','tan'],['family','tanPeriod','tan'],['family','tanPeriod','first','T','tan']],goals:['div','family']
  },
  'equations-4': {
    givens:[['ineq','sin x≥√3/2'],['D','−π≤x≤2π']],
    facts:[['bounds','sin x=√3/2 כאשר x=π/3 או x=2π/3|sin x=√3/2 at x=π/3 or x=2π/3 on the given interval'],['solution','π/3≤x≤2π/3|x∈[π/3,2π/3]']],
    steps:[['points',0,'(a,b)|קצות התחום|endpoints'],['closed',1,'הכללת קצוות|endpoint inclusion','שני הקצוות כלולים|Both endpoints included']],
    rules:[['bounds','roots','ineq','D'],['points','roots','ineq','D'],['points','circle','bounds','ineq'],['closed','substitute','ineq','points'],['solution','roots','ineq','D'],['solution','circle','ineq','D','points','closed']],goals:['solution']
  },
  'equations-5': {
    givens:[['eq','cos(2x)=m'],closed],facts:[['interior','לכל −1<m<1 יש שני פתרונות|Every −1<m<1 gives two roots'],['outside','אין פתרונות כאשר m<−1 או m>1|No roots for m outside [−1,1]']],
    steps:[['counts',0,'(N(−1),N(1))|מספר הפתרונות בקצוות|endpoint counts'],['range',1,'m|תחום הפרמטר|parameter range','−1<m≤1']],
    rules:[['interior','circle','eq','D'],['outside','range','eq'],['counts','roots','eq','D'],['range','combine','interior','outside','counts'],['range','roots','eq','D']],goals:['counts','range']
  },

  'graphs-1': {
    givens:[['f','f(x)=2−3cos(2x)']],facts:[['peak','cos(2x)=−1 בנקודת מקסימום|cos(2x)=−1 at a maximum']],
    steps:[['range',0,'range|(min f,max f)|תחום ערכים'],['T',1,'T|מחזור|period'],['x',2,'x|x_max|first positive maximiser']],
    rules:[['range','range','f'],['T','period','f'],['peak','range','f'],['x','roots','peak'],['x','range','f']],goals:['range','T','x']
  },
  'graphs-2': {
    givens:[['f','f(x)=d+a sin(bx)'],['pos','a>0,b>0'],['low','min f',-2],['high','max f',6],['T','T|מחזור|peak spacing','pi']],
    facts:[['a','a',4],['d','d',2],['b','b',2]],steps:[['params',0,'(a,b,d)|פרמטרים|parameters']],
    rules:[['a','amplitude','low','high','f','pos'],['d','amplitude','low','high','f'],['b','period','T','f','pos'],['params','same','a','b','d']],goals:['params']
  },
  'graphs-3': {
    givens:[['f','y=1+sin(x−π/4)'],['start','x₀|x0','pi/4']],
    facts:[['T','T','2*pi'],['quarter','Δx|quarter cycle|רבע מחזור','pi/2']],steps:[['points',0,'נקודות|points|P0,P1,P2,P3,P4']],
    rules:[['T','period','f'],['quarter','algebra','T'],['points','substitute','start','quarter','f'],['points','circle','start','f']],goals:['points']
  },
  'graphs-4': {
    givens:[['f','y=tan(2x)'],closed],facts:[['pole','cos(2x)=0 באסימפטוטה|cos(2x)=0 at an asymptote'],['zero','sin(2x)=0 בשורש|sin(2x)=0 at a zero']],
    steps:[['poles',0,'אסימפטוטות|asymptotes|x_asym'],['zeros',1,'אפסים|zeros|x_zero'],['dist',2,'Δx|מרחק בין אסימפטוטות|asymptote spacing']],
    rules:[['pole','domain','f'],['zero','tangent','f'],['poles','roots','pole','D'],['zeros','roots','zero','D'],['dist','algebra','poles'],['dist','tanPeriod','f']],goals:['poles','zeros','dist']
  },
  'graphs-5': {
    givens:[['peak','מקסימום (π/6,7)|maximum at (π/6,7)|max at (π/6,7)'],['trough','המינימום הבא (2π/3,1)|next minimum at (2π/3,1)'],['form','f(x)=D+Acos(B(x−π/6)), A,B>0']],
    facts:[['half','T/2','pi/2'],['D','D',4],['A','A',3],['B','B',2]],
    steps:[['params',0,'(D,A,B)|פרמטרים|parameters','f(x)=4+3cos(2(x−π/6))'],['T',1,'T|מחזור|period']],
    rules:[['half','period','peak','trough'],['T','algebra','half'],['T','period','peak','trough'],['D','amplitude','peak','trough'],['A','amplitude','peak','trough','form'],['B','period','T','form'],['params','same','D','A','B']],goals:['params','T']
  },
  'derivatives-1': {
    givens:[['f','f(x)=sin(2x)'],['x','x₀|x0','pi/6']],
    facts:[['df',"f'(x)=2cos(2x)|f'(x)=2*cos(2*x)"],['y','f(π/6)|y₀','sqrt(3)/2'],['line','y=x+√3/2−π/6|y=x+sqrt(3)/2-pi/6|y=x−π/6+√3/2|y=x-pi/6+sqrt(3)/2|y−√3/2=x−π/6|y-sqrt(3)/2=x-pi/6']],
    steps:[['m',0,"m|שיפוע|slope|f'(π/6)"],['c',1,'c|חיתוך עם ציר y|intercept']],
    rules:[['df','chain','f'],['m','slope','df','x'],['y','substitute','f','x'],['c','pointSlope','m','x','y'],['line','pointSlope','m','x','y'],['line','pointSlope','m','c']],goals:['line']
  },
  'derivatives-2': {
    givens:[['f','f(x)=sin x+cos x'],closed],
    facts:[['df',"f'(x)=cos x−sin x"],['critical','נקודה נייחת יחידה: x=π/4|Only interior stationary point: x=π/4'],['value','f(π/4)','sqrt(2)']],
    steps:[['ends',0,'(f(0),f(π))|ערכי הקצה|endpoint values'],['max',1,'מקסימום|max|maximum point'],['min',2,'מינימום|min|minimum point']],
    rules:[['df','derivative','f'],['critical','stationary','df','D'],['value','substitute','f'],['ends','substitute','f','D'],['max','endpoints','ends','critical','value'],['min','endpoints','ends','critical','value']],goals:['ends','max','min']
  },
  'derivatives-3': {
    givens:[['f','f(x)=sin²x'],closed],facts:[['df',"f'(x)=sin(2x)"],['ddf',"f''(x)=2cos(2x)"]],
    steps:[['inc',0,'עלייה|increase|increasing interval'],['dec',1,'ירידה|decrease|decreasing interval'],['left',2,'נקודת פיתול שמאלית|left inflection point|P₁'],['right',3,'נקודת פיתול ימנית|right inflection point|P₂']],
    rules:[['df','chain','f'],['ddf','chain','df'],['inc','monotone','df','D'],['dec','monotone','df','D'],['left','inflect','ddf','f','D'],['right','inflect','ddf','f','D']],goals:['inc','dec','left','right']
  },
  'derivatives-4': {
    givens:[['f','f_a(x)=a sin x+cos(2x)'],['h',"f_a'(π/6)=0|המשיק אופקי ב־π/6|horizontal tangent at π/6"]],
    facts:[['df',"f_a'(x)=a cos x−2sin(2x)"],['ddf',"f_a''(x)=−a sin x−4cos(2x)"]],
    steps:[['a',0,'a'],['value',1,"f_a''(π/6)|f''(π/6)"],['kind',2,'סוג קיצון|extremum type','מקסימום מקומי|local maximum']],
    rules:[['df','chain','f'],['ddf','chain','df'],['a','stationary','df','h'],['value','substitute','ddf','a'],['kind','second','value','h']],goals:['a','kind']
  },
  'derivatives-5': {
    givens:[['r','r',5],['shape','מלבן סימטרי חסום בחצי המעגל העליון ובסיסו על הקוטר|A symmetric rectangle in the upper semicircle with base on the diameter'],['t','t היא זווית הרדיוס לפינה הימנית העליונה עם ציר x|t is the polar angle of the top right corner']],
    facts:[['w','w=10cos t|width=10cos t'],['h','h=5sin t|height=5sin t'],['domain','0<t<π/2']],
    steps:[['S',0,'S(t)|A(t)|שטח|area','S(t)=25sin(2t)'],['x',1,'t|t_max'],['size',2,'(w,h)|(width,height)|מידות|dimensions']],
    rules:[['domain','circle','shape','t'],['w','circle','r','shape','t'],['h','circle','r','shape','t'],['S','doubleSin','w','h','shape'],['x','range','S','domain'],['size','substitute','x','w','h']],goals:['S','size']
  },
  'integrals-1': {
    givens:[['df',"F'(x)=3cos(3x)"],['init','F(0)',2]],facts:[['F','F(x)=sin(3x)+2|F(x)=sin(3*x)+2|F(x)=2+sin(3x)|F(x)=2+sin(3*x)']],
    steps:[['anti',0,'F(x)|פונקציה קדומה|antiderivative','F(x)=sin(3x)+C'],['C',1,'C']],
    rules:[['anti','antiderivative','df'],['C','substitute','anti','init'],['F','substitute','anti','C']],goals:['F']
  },
  'integrals-2': {
    givens:[['I','I=∫₀^(π/2) sin x cos x dx|I=∫[0,π/2] sin x cos x dx']],
    facts:[['id','sin x cos x=sin(2x)/2']],
    steps:[['sub',0,'אינטגרל בהצבה|substituted integral','I=∫[0,1]u du|I=∫₀¹u du'],['anti',1,'F(x)|פונקציה קדומה|antiderivative','F(x)=−cos(2x)/4|F(x)=-cos(2*x)/4'],['result',2,'I|אינטגרל|integral']],
    rules:[['sub','substitution','I'],['id','doubleSin'],['anti','antiderivative','id'],['result','bounds','sub'],['result','bounds','anti','I']],goals:['sub','anti','result']
  },
  'integrals-3': {
    givens:[['f','f(x)=cos x'],closed],facts:[['F','F(x)=sin x'],['split','הסימן משתנה ב־π/2|cos x changes sign at π/2 on [0,π]']],
    steps:[['I',0,'I|אינטגרל|integral'],['S',1,'S|שטח|area'],['sign',2,'הסבר|signs','תרומות שוות בגודלן והפוכות בסימנן|Equal areas contribute opposite signs']],
    rules:[['F','antiderivative','f'],['split','circle','f','D'],['I','bounds','F','D'],['S','area','split','F','D'],['sign','symmetry','split','f','D']],goals:['I','S','sign']
  },
  'integrals-4': {
    givens:[['f','f(x)=sin x'],['g','g(x)=cos x'],['D','0≤x≤π/2']],
    steps:[['x',0,'x|נקודת חיתוך|intersection'],['first',1,'הפרש ראשון|first difference','g−f=cos x−sin x'],['S',2,'S|שטח|area']],
    rules:[['x','roots','f','g','D'],['first','between','f','g','D','x'],['S','between','f','g','x','D','first'],['S','area','f','g','x','D']],goals:['x','S']
  },
  'integrals-5': {
    givens:[['f','f(x)=2+sin x'],closed],facts:[['I','I|∫[0,π] f(x)dx','2*pi+2'],['s','sin x','2/pi']],
    steps:[['avg',0,'f_avg|ערך ממוצע|average'],['x',1,'x|נקודה מתאימה|a suitable point']],
    rules:[['I','bounds','f','D'],['avg','average','I','D'],['avg','average','f','D'],['s','algebra','avg','f'],['x','roots','s','D']],goals:['avg','x']
  }
};
export function originalSpec(id) {
  if(Object.hasOwn(originals,id)) return build(originals[id]);
}
