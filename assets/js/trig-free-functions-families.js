import {proofSpec} from './trig-free-functions-model.js';

export function circleExercise(mode,amount,radius) {
  const p=proofSpec();
  if(mode==='fraction') p.given('rotation','מספר סיבובים נגד כיוון השעון|Counterclockwise turns|turns',amount);
  else p.given('rotation',mode==='clockwise'?'סיבוב עם כיוון השעון במעלות|Clockwise turn in degrees':'גודל הסיבוב במעלות|Rotation in degrees|θ_deg',amount);
  if(mode==='arc') p.given('radius','r|רדיוס|Radius',radius);
  else p.given('start','P₀=(1,0) על מעגל היחידה|P₀=(1,0) on the unit circle|P₀=(1,0)|P0=(1,0)');
  if(mode==='clockwise') {
    p.fact('theta','θ|signed angle|זווית מכוונת במעלות',-amount);
    p.rule('theta','clockwise','rotation');
    p.step('x',0,'x|cos θ');p.step('y',1,'y|sin θ');
    for(const key of ['x','y']) {
      p.rule(key,'circle','theta','start');
      p.rule(key,'circle','rotation','start');
    }
    return p.finish('x','y');
  }
  p.step('theta',0,'θ|θ_rad|angle in radians|זווית ברדיאנים');p.rule('theta',mode==='fraction'?'radians':'convert','rotation');
  if(mode==='fraction'){
    p.fact('degrees','θ_deg|זווית במעלות|angle in degrees','360*('+amount+')');
    p.rule('degrees',['סיבוב שלם הוא 360 מעלות','A full turn is 360 degrees'],'rotation');p.rule('theta','convert','degrees');
  } else {
    p.fact('turns','k|חלק הסיבוב|fraction of a turn',amount+'/360');
    p.rule('turns',['סיבוב שלם הוא 360 מעלות','A full turn is 360 degrees'],'rotation');p.rule('theta','radians','turns');
  }
  if(mode==='arc') {
    p.step('s',1,'s|L|אורך קשת|arc length');
    p.fact('circumference','C|היקף המעגל|circumference','2*pi*'+radius);
    p.rule('circumference',['היקף מעגל','Circle circumference'],'radius');
    p.rule('s','algebra','turns','circumference');
    p.rule('s','arc','radius','theta');p.rule('s','arc','radius','rotation');return p.finish('theta','s');
  }
  const coordinates=amount==='1/3', vertical=amount==='11/12';
  p.step('point',1,coordinates?'P|(x,y)|נקודה סופית|terminal point':vertical?'y|sin θ':'x|cos θ');
  p.rule('point','circle','start','theta');p.rule('point','circle','start','rotation');
  return p.finish('theta','point');
}

export function angleIdentity(mode,a,b,c) {
  const p=proofSpec(),s=a+'/'+c,co=b+'/'+c;
  if(mode==='cos') {
    p.given('acute','0°<α<90°|α חדה|α is acute');p.given('givenCos','cos α|cos alpha',co);
    p.step('sin',0,'sin α|sin alpha');p.step('tan',1,'tan α|tan alpha');
    p.rule('sin','squares','givenCos','acute');p.rule('tan','tangent','sin','givenCos');
    p.rule('tan','squares','givenCos','acute');return p.finish('sin','tan');
  }
  p.given('acute','0°<A<90°|A חדה|A is acute');
  if(mode==='complement') {
    p.given('sum','A+B|A + B',90);p.given('givenCos','cos A',co);
    p.step('sinB',0,'sin B');p.step('cosB',1,'cos B');p.fact('sinA','sin A',s);
    p.rule('sinB','complement','sum','givenCos');
    p.rule('sinA','squares','givenCos','acute');p.rule('cosB','complement','sum','sinA');
    p.rule('cosB','squares','sinB','acute','sum');
    return p.finish('sinB','cosB');
  }
  if(mode==='tan') {
    p.given('tan','tan A',a+'/'+b);p.given('form','sin A=k cos A|sin A=k·cos A');
    p.step('k',0,'k');p.step('cos',1,'cos A');
    p.rule('k','tangent','tan','form');p.rule('cos','squares','tan','acute');
    p.fact('secSquared','1/cos(A)^2|1/cos²A','1+('+a+'/'+b+')^2');
    p.rule('secSquared','squares','tan','acute');p.rule('cos','algebra','secSquared','acute');
    p.rule('cos','squares','k','form','acute');return p.finish('k','cos');
  }
  p.given('sin','sin A',s);p.step('cos',0,'cos A');p.step('tan',1,'tan A');
  p.rule('cos','squares','sin','acute');p.rule('tan','tangent','sin','cos');
  p.rule('tan','squares','sin','acute');return p.finish('cos','tan');
}

export function addition(mode,parts,other) {
  const [a,b,c]=parts, p=proofSpec();
  p.given('sinA','sin A',a+'/'+c);p.given('cosA','cos A',b+'/'+c);
  const arg=mode==='double'?'2A':mode==='sum'?'A+B':'A−45°';
  p.step('sin',0,'sin('+arg+')|sin '+arg);p.step('cos',1,'cos('+arg+')|cos '+arg);
  if(mode==='sum') {
    const [d,e,f]=other;
    p.given('sinB','sin B',d+'/'+f);p.given('cosB','cos B',e+'/'+f);
    p.rule('sin','sumSin','sinA','cosB','cosA','sinB');p.rule('cos','sumCos','cosA','cosB','sinA','sinB');
    p.fact('sinSum','sin(A+B)=sin(A)*cos(B)+cos(A)*sin(B)');p.rule('sinSum','sumSin');
    p.fact('cosSum','cos(A+B)=cos(A)*cos(B)-sin(A)*sin(B)');p.rule('cosSum','sumCos');
    p.rule('sin','algebra','sinSum','sinA','cosB','cosA','sinB');p.rule('cos','algebra','cosSum','cosA','cosB','sinA','sinB');
  } else if(mode==='double') {
    p.rule('sin','doubleSin','sinA','cosA');p.rule('cos','doubleCos','sinA','cosA');
    p.rule('cos','doubleCos','sinA');p.rule('cos','doubleCos','cosA');
    p.fact('tangent','tan A|tan(A)',a+'/'+b);p.rule('tangent','tangent','sinA','cosA');
    p.rule('sin','doubleSin','tangent');p.rule('cos','doubleCos','tangent');
  } else {
    p.fact('sin45','sin(45°)|sin 45°','sqrt(2)/2');p.fact('cos45','cos(45°)|cos 45°','sqrt(2)/2');
    p.rule('sin45','special');p.rule('cos45','special');
    p.rule('sin','diffSin','sinA','cosA');p.rule('cos','diffCos','sinA','cosA');
    p.rule('sin','diffSin','sinA','cosA','sin45','cos45');p.rule('cos','diffCos','sinA','cosA','sin45','cos45');
  }
  return p.finish('sin','cos');
}

export function equation(mode,formula,reference) {
  const p=proofSpec();
  p.given('eq',formula);p.given('domain','0°≤x<360°|0≤x<360');
  if(mode==='tan') {
    p.given('known','tan 45°',1);
    p.fact('family','x='+(45+reference)+'°+180°k, k∈ℤ|x='+(45+reference)+'+180k, k∈ℤ');
    p.rule('family','tanPeriod','eq','known');
    p.step('first',0,'x₁|x1|פתרון קטן|smaller solution');p.step('next',1,'x₂|x2|הפתרון הבא|next solution');
    p.rule('first','roots','family','domain');p.rule('next','roots','family','domain');
    p.rule('first','roots','eq','known','domain');p.rule('next','tanPeriod','first','eq','domain');return p.finish('first','next');
  }
  p.step('ratio',0,mode+' x');p.step('roots',1,'x|פתרונות|solutions');
  p.fact('reference','β|זווית הייחוס החדה|acute reference angle',reference);
  p.rule('reference','special','ratio');p.rule('roots','quadrant','reference','ratio','domain');
  p.rule('ratio','algebra','eq');p.rule('roots','roots','ratio','domain');p.rule('roots','roots','eq','domain');
  return p.finish('ratio','roots');
}

export function period(mode,d,A,k) {
  const p=proofSpec();
  if(mode==='range') {
    p.given('lo','min f|ערך מינימלי|minimum',d);p.given('hi','max f|ערך מקסימלי|maximum',A);
    p.step('amp',0,'a|A|משרעת|amplitude');p.step('mid',1,'d|y|קו אמצע|midline');
    p.rule('amp','amplitude','lo','hi');p.rule('mid','amplitude','lo','hi');
    p.fact('span','Δy|טווח התנודה|peak-to-trough change',A-d);p.rule('span','algebra','hi','lo');
    p.rule('amp','amplitude','span');
    p.rule('mid','algebra','amp','lo');p.rule('mid','algebra','amp','hi');return p.finish('amp','mid');
  }
  const name=mode==='min'?'sin':'cos';
  p.given('f','f(x)='+d+(A<0?'−':'+')+Math.abs(A)+name+'('+k+'x)');
  p.fact('freq','b|תדירות זוויתית|angular frequency',k);p.rule('freq','compare','f');
  const periodIndex=mode==='min'?1:0;p.step('period',periodIndex,'T|מחזור|period');
  p.rule('period','period','f');p.rule('period','period','freq');
  const extreme=mode==='min'?'min f|minimum|מינימום':mode==='both'?'range|(min f,max f)|תחום ערכים':'max f|maximum|מקסימום';
  p.step('extreme',1-periodIndex,extreme);p.rule('extreme','range','f');
  return p.finish('period','extreme');
}

export function differentiate(mode,A,k) {
  const p=proofSpec(), fn=mode==='cos'?'cos':'sin', partner=fn==='sin'?'cos':'sin', K=fn==='sin'?A*k:-A*k;
  p.given('f','f(x)='+A+fn+'('+k+'x)');
  p.fact('df',"f'(x)="+K+partner+'('+k+'x)');p.rule('df','chain','f');
  if(mode==='peak') {
    p.given('positive','x>0');
    p.step('loc',0,'x|x_max|נקודת מקסימום ראשונה|first positive maximiser');
    p.step('y',1,'f(x_max)|y|ערך במקסימום|maximum value');
    p.rule('loc','maximum','df','positive');p.rule('loc','range','f','positive');
    p.rule('y','substitute','loc','f');p.rule('y','range','f');return p.finish('loc','y');
  }
  const t='π/'+(2*k);
  p.given('point','x₀|x0', 'pi/'+(2*k));
  p.given('form',"f'(x)=K "+partner+'('+k+'x)');
  p.step('K',0,'K');p.step('m',1,'m|slope|שיפוע המשיק|f\'('+t+')');
  p.rule('K','compare','df','form');p.rule('K','chain','f','form');
  p.rule('m','slope','df','point');p.rule('m','slope','K','form','point');p.rule('m','slope','f','point');return p.finish('K','m');
}

export function integrate(mode,A,k,initial) {
  const p=proofSpec(),lower=mode==='below'?'pi/'+k:'0';
  const bounds=mode==='initial'?'pi/'+(2*k):mode==='below'?'2*pi/'+k:'pi/'+k;
  p.given('source',(mode==='initial'?"F'(x)="+A+'cos':'f(x)='+A+'sin')+'('+k+'x)');
  p.given('b','b|גבול עליון|upper endpoint',bounds);
  if(mode==='initial') {
    p.given('init','F(0)',initial);p.given('form','F(x)=K sin('+k+'x)+C');
    p.step('K',0,'K');p.step('value',1,'F(b)|F(π/'+(2*k)+')');
    p.fact('C','C',initial);p.rule('C','substitute','init','form');
    p.rule('K','antiderivative','source','form');
    p.rule('value','substitute','K','C','form','b');p.rule('value','bounds','source','init','b');
    return p.finish('K','value');
  }
  p.given('a','a₀|lower endpoint|גבול תחתון',lower);
  const F='F(x)=−'+A+'/'+k+' cos('+k+'x)';
  p.fact('anti',F+'|F(x)=(-'+A+'/'+k+')cos('+k+'x)');p.rule('anti','antiderivative','source');
  if(mode==='below') {
    p.step('integral',0,'I|אינטגרל|integral');p.step('area',1,'S|שטח|area');
    p.fact('sign','f(x)≤0 בקטע|f(x)≤0 on [a,b]|f(x)≤0');p.rule('sign','circle','source','a','b');
    p.rule('integral','bounds','anti','a','b');p.rule('integral','bounds','source','a','b');
    p.rule('area','area','integral','sign');return p.finish('integral','area');
  }
  const coeff=mode==='area'?'a':'K';p.given('form','F(x)='+coeff+' cos('+k+'x)');
  p.step('K',0,coeff);p.step('value',1,mode==='area'?'S|שטח|area':'I|אינטגרל|integral');
  p.rule('K','antiderivative','source','form');p.rule('K','compare','anti','form');
  if(mode==='area') {
    p.given('sign','f(x)≥0 בקטע|f(x)≥0 on [0,π/2]|f(x)≥0');
    p.rule('value','area','anti','a','b','sign');p.rule('value','area','K','form','a','b','sign');
    p.rule('value','area','source','a','b','sign');
  } else {
    p.rule('value','bounds','anti','a','b');p.rule('value','bounds','K','form','a','b');
    p.rule('value','bounds','source','a','b');
  }
  return p.finish('K','value');
}
