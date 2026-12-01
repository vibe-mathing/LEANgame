import {proof,trig,A,B,C,a,b,c,areaNames,perimeterNames} from './trig-free-plane-model.js';

const rightNames={
  adj:b+'|הניצב הסמוך|adjacent leg',opp:a+'|הניצב שמול הזווית|opposite leg',
  hyp:c+'|יתר|hypotenuse',A,sin:trig('sin','A','sin(BAC)|sin(∠BAC)'),cos:trig('cos','A','cos(BAC)|cos(∠BAC)'),tan:trig('tan','A','tan(BAC)|tan(∠BAC)'),
};
function rightTriangle(q,{given,values,answers,goals}) {
  const p=proof(q);p.g('right',C,90);
  for(const [key,label]of Object.entries(rightNames)){
    if(key in given)p.g(key,label,given[key]);
    else if(key in answers)p.s(key,label,answers[key]);
    else if(key in values)p.f(key,label,values[key]);
  }
  function by(to,reason,deps){if(!(to in given)&&(to in values||to in answers))p.by(to,reason,deps);}
  p.f('pyth','AB²=AC²+BC²|AB^2=AC^2+BC^2|AB^2=BC^2+AC^2|c²=a²+b²');p.by('pyth','pythagoras','right');
  for(const [to,legs]of [['hyp','adj opp'],['adj','opp hyp'],['opp','adj hyp']]){
    by(to,'pythagoras','right '+legs);by(to,'calculation','pyth '+legs);
  }
  for(const [key,reason,top,bottom,s1,s2] of [['sin','sine','opp','hyp','BC','AB'],['cos','cosine','adj','hyp','AC','AB'],['tan','tangent','opp','adj','BC','AC']]){
    const form=key+'Form';
    const ratio=key+'(A)';
    p.f(form,[ratio+'='+s1+'/'+s2,key+' A='+s1+'/'+s2,key+'(BAC)='+s1+'/'+s2,s1+'/'+s2+'='+ratio,
      s1+'='+s2+'*'+ratio,s2+'='+s1+'/'+ratio]);
    p.by(form,reason,'right');
    for(const [to,known]of [[key,top+' '+bottom],[top,key+' '+bottom],[bottom,key+' '+top]]){
      by(to,reason,'right '+known);by(to,'calculation',form+' '+known);
    }
    if('A' in given)by(key,'calculation','A');
    if('A' in given){
      by(top,reason,'right A '+bottom);by(bottom,reason,'right A '+top);
    }
  }
  by('cos','identity','right sin');by('sin','identity','right cos');
  by('tan','quotient','sin cos');by('sin','quotient','tan cos');by('cos','quotient','tan sin');
  return p.end(goals);
}
function rightBank(q,mode,x,y,z) {
  if(mode==='legs'){
    const h='sqrt('+x+'^2+'+y+'^2)';
    return rightTriangle(q,{given:{opp:x,adj:y},answers:{hyp:0,cos:1},values:{sin:x+'/'+h,tan:x+'/'+y},goals:'hyp cos'});
  }
  if(mode==='hyp'){
    const h=x,s=y,op=h+'*('+s+')',adj='sqrt('+h+'^2-('+op+')^2)';
    return rightTriangle(q,{given:{hyp:h,sin:s},answers:{opp:0,adj:1},values:{cos:adj+'/'+h,tan:'('+op+')/('+adj+')'},goals:'opp adj'});
  }
  if(mode==='angle'){
    return rightTriangle(q,{given:{A:x,adj:y},answers:{opp:0,hyp:1},values:{sin:'sind('+x+')',cos:'cosd('+x+')',tan:'tand('+x+')'},goals:'opp hyp'});
  }
  if(mode==='all'){
    return rightTriangle(q,{given:{adj:x,opp:y,hyp:z},answers:{sin:0,tan:1},values:{cos:x+'/'+z},goals:'sin tan'});
  }
}
function specialRight(q,n) {
  const p=proof(q);
  if(n===1)return rightTriangle(q,{given:{adj:9,hyp:15},answers:{sin:0,cos:1,tan:2},values:{opp:12},goals:'sin cos tan'});
  if(n===2){
    p.g('right',C,90);p.g('ratio',trig('tan','A','tan α|tan(α)'),'5/12');p.g('diff','AC−BC|AC-BC|הפרש הניצבים|leg difference',7);
    p.f('equation','BC/AC=5/12|12BC=5AC|BC:AC=5:12');p.by('equation','tangent','right ratio');
    p.s('opp',rightNames.opp,0);p.by('opp','solve','equation diff');p.by('opp','tangent','right ratio diff');
    p.f('adj',rightNames.adj,12);p.by('adj','add','opp diff');p.by('adj','solve','equation diff');
    p.f('hyp',rightNames.hyp,13);p.by('hyp','pythagoras','right adj opp');
    p.s('per',perimeterNames,1);p.by('per','perimeter','adj opp hyp');return p.end('per');
  }
  if(n===3){
    p.g('right',C,90);p.g('A',A,37);p.g('hyp',rightNames.hyp,20);p.g('ref','L|אורך להשוואה|reference length',15);
    p.s('opp',rightNames.opp,0);p.by('opp','sine','right A hyp');p.s('adj',rightNames.adj,1);p.by('adj','cosine','right A hyp');
    p.by('adj','pythagoras','right hyp opp');p.by('opp','pythagoras','right hyp adj');
    p.f('nearest','הניצב הסמוך קרוב יותר ל־15|The adjacent leg is closer to 15|AC is closer to 15|AC קרוב יותר ל־15|abs(AC-15)<abs(BC-15)');p.by('nearest','compare','opp adj ref');return p.end('nearest');
  }
  if(n===4){
    p.g('right',C,90);p.g('ca','cos α|cos(α)|cos A','7/25');
    p.f('sum','α+β=90°|A+B=90°');p.by('sum','angleSum','right');
    p.s('sb','sin β|sin(β)|sin B',0);p.by('sb','complement','sum ca');p.by('sb','complement','right ca');
    p.f('cb','cos β|cos(β)|cos B','24/25');p.by('cb','identity','right sb');
    p.f('sa','sin α|sin(α)|sin A','24/25');p.by('sa','identity','right ca');p.by('cb','complement','sum sa');
    p.s('tb','tan β|tan(β)|tan B',1);p.by('tb','quotient','sb cb');return p.end('sb tb');
  }
  p.g('right1','∠ACB|∠BCA',90);p.g('right2','∠DFE|∠EFD',90);p.g('common','∠BAC=∠EDF|A=D|equal acute angles|זוויות חדות שוות');
  p.g('opp','BC',6);p.g('hyp','AB',10);p.g('adj2','DF',14);
  p.f('adj','AC',8);p.by('adj','pythagoras','right1 opp hyp');
  p.s('ca','cos α|cos(α)|cos A',0);p.by('ca','cosine','right1 adj hyp');
  p.f('sina','sin α|sin(A)','3/5');p.by('sina','sine','right1 opp hyp');p.by('ca','identity','right1 sina');
  p.s('hyp2','DE|ED|יתר שני|second hypotenuse',1);p.by('hyp2','cosine','right2 common ca adj2');p.by('hyp2','sameRatio','right1 right2 common hyp adj adj2');return p.end('hyp2');
}
function measures(q,n) {
  const p=proof(q);
  if(n===1){
    p.g('iso','AB=AC|AC=AB');p.g('alt','AD⊥BC|AD גובה לבסיס BC|AD is the altitude to BC');p.g('base',a,18);p.g('cosB',trig('cos','B'),'3/5');
    p.f('half','BD|DB',9);p.by('half','bisect','iso alt base');
    p.s('leg','AB|BA|שוק|equal side',0);p.by('leg','cosine','half alt cosB');
    p.f('other','AC|CA',15);p.by('other','calculation','leg iso');p.by('leg','calculation','other iso');
    p.s('per',perimeterNames,1);p.by('per','perimeter','base leg iso');p.by('per','perimeter','base leg other');return p.end('leg per');
  }
  if(n===10){
    p.g('iso','DE=CE|ED=EC|△EDC שווה שוקיים|EDC is isosceles');p.g('base','DC|CD|AB|רוחב|width',8);
    p.g('height','AD|BC|גובה המלבן|rectangle height',3);p.g('A','∠EDC|∠DCE|base angle',35);
    p.g('alt','EF⊥DC|EF is the altitude to DC|EF הוא הגובה לבסיס DC');
    p.f('half','DF|CF|חצי הבסיס|half base',4);p.by('half','bisect','iso base alt');
    p.s('h','EF|h|גובה המשולש|triangle altitude',0);p.by('h','tangent','alt half A');p.by('h','tangent','base iso A');
    p.s('area',areaNames,1);p.by('area','baseHeight','base h');return p.end('h area');
  }
  if([2,5,8].includes(n)){
    const [h,ang]=({2:[4,28],5:[6,36],8:[8,52]})[n];p.g('rect','ABCD מלבן|ABCD is a rectangle');p.g('h','BC|AD|h|גובה המלבן|height',h);p.g('A','∠BAC|∠CAB|A',ang);
    p.s('base','AB|CD|בסיס|base',0);p.by('base','tangent','rect h A');
      p.f('diagonal','AC|אלכסון|diagonal',h+'/sind('+ang+')');p.by('diagonal','sine','rect h A');p.by('base','cosine','rect diagonal A');
    p.s('area','S|שטח המלבן|rectangle area',1);p.by('area','rectangle','rect base h');return p.end('base area');
  }
  if([3,6,9].includes(n)){
    const [side,ang]=({3:[10,28],6:[11,36],9:[12,52]})[n];p.g('iso','AB=AC|△ABC שווה שוקיים כשבסיסו BC|△ABC is isosceles with base BC');p.g('leg','AB|BA|שוק|leg',side);p.g('A',B,ang);p.g('alt','AD⊥BC|AD is the altitude to BC|AD גובה לבסיס');
    p.g('other','AC|CA',side);p.g('otherAngle',C,ang);
    p.s('h','AD|h|גובה|altitude',0);p.by('h','sine','alt leg A');p.by('h','sine','alt other otherAngle');
    p.f('half','BD|DB|חצי בסיס|half base',side+'*cosd('+ang+')');p.by('half','cosine','alt leg A');
    p.f('base','BC|בסיס|base','2*'+side+'*cosd('+ang+')');p.by('base','bisect','iso alt half');
    p.s('area',areaNames,1);p.by('area','baseHeight','h base');p.by('area','baseHeight','h half iso alt');return p.end('h area');
  }
  const [l,h]=n===4?[3,5]:[5,13];p.g('right',C,90);p.g('opp','BC',l);p.g('hyp','AB',h);
  p.f('sinA','sin(A)|sin A',l+'/'+h);p.by('sinA','sine','right opp hyp');
  p.f('cosA','cos(A)|cos A','sqrt(1-('+l+'/'+h+')^2)');p.by('cosA','identity','right sinA');p.by('adj','cosine','right hyp cosA');
  p.s('adj','AC|הניצב השני|other leg',0);p.by('adj','pythagoras','right opp hyp');p.s('per',perimeterNames,1);p.by('per','perimeter','adj opp hyp');return p.end('adj per');
}
export function rightSpec(topic,n,q) {
  if(topic==='core-plane-measures')return measures(q,n);
  if(topic==='right-triangles'){
    if(n<=5)return specialRight(q,n);
    return rightBank(q,...({6:['legs',7,24],7:['hyp',25,'3/5'],8:['angle',41,17],9:['legs',20,21],10:['hyp',78,'5/13']})[n]);
  }
  if(topic!=='core-ratios')return;
  if(n!==10)return rightBank(q,...({1:['all',24,7,25],2:['legs',3,4],3:['hyp',34,'8/17'],4:['angle',28,8],5:['legs',5,12],6:['hyp',75,'7/25'],7:['angle',36,11],8:['legs',8,15],9:['hyp',116,'20/29']})[n]);
  const p=proof(q);p.g('right1','∠ACB',90);p.g('right2','∠ACD',90);p.g('AC','AC',12);p.g('BC','BC',5);p.g('DC','DC',9);
  p.s('t','tan BAC|tan(BAC)|tan(∠BAC)',0);p.by('t','tangent','right1 BC AC');p.f('AD','AD',15);p.by('AD','pythagoras','right2 AC DC');
  p.s('s','sin DAC|sin(DAC)|sin(∠DAC)',1);p.by('s','sine','right2 AD DC');return p.end('t s');
}
