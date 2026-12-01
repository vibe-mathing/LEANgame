import {proof,trig} from './trig-free-plane-model.js';
const height='h|H|גובה|גובה המגדל|tower height|mast height', distance='d|x|מרחק אופקי|horizontal distance';
function survey(q,kind,param,core) {
  const p=proof(q);
  p.g('level','הקרקע אופקית והגובה אנכי|הגובה מאונך לקרקע|The height is perpendicular to level ground');
  if(kind==='antenna'){
    const [run,eye,deg,justHeight]=param;
    p.g('eye','גובה העין|eye height|e'+(core?'|AB':''),eye);
    p.g('run','d|מרחק אופקי|horizontal distance'+(core?'|BC|AE':''),run);
    p.g('theta','α|זווית הגבהה|angle of elevation'+(core?'|∠EAD':''),deg);
    if(justHeight){
      p.f('method','h-e=24*tan(32°)|h-e=24tan(32°)|h-e=24*tand(32)');p.by('method','tangent','level run theta');
      p.f('rise','h-e|גובה מעל העין|height above the eye',run+'*tand('+deg+')');
    } else p.s('rise','h-e|גובה מעל העין|גובה מעל גובה העיניים|height above the eye'+(core?'|ED':''),0);
    p.by('rise','tangent','level run theta');
    p.f('sightLength','L|אורך קו הראייה|line of sight',run+'/cosd('+deg+')');p.by('sightLength','cosine','level run theta');
    p.by('rise','sine','level theta sightLength');
    p.s('h',height+(core?'|CD':''),1);p.by('h','add','eye rise');
    if(justHeight)p.by('h','calculation','eye method');
    return p.end(justHeight?'h':'rise h');
  }
  if(kind==='boats'){
    const [h,far,near,onlyGap]=param;p.g('h',height+(core?'|AB':''),h);p.g('fa','α|זווית ההנמכה לנקודה הרחוקה|far depression angle',far);
    p.g('na','β|זווית ההנמכה לנקודה הקרובה|near depression angle',near);
    p.g('ray','שתי הנקודות על אותה קרן מהבסיס|Both points lie on the same ray from the foot');
    p.f('fe','זווית ההגבהה הרחוקה|far elevation angle'+(core?'|∠ADB':''),far);p.by('fe','parallel','level fa');
    p.f('ne','זווית ההגבהה הקרובה|near elevation angle'+(core?'|∠ACB':''),near);p.by('ne','parallel','level na');
    p.s('far','d_far|מרחק לנקודה הרחוקה|far distance'+(core?'|BD':''),0);
    p.f('near','d_near|מרחק לנקודה הקרובה|near distance'+(core?'|BC':''),h+'/tand('+near+')');
    for(const [k,source,alt]of [['far','fe','fa'],['near','ne','na']]){
      p.by(k,'tangent','level h '+source);p.by(k,'tangent','level h '+alt);
    }
    p.s('gap','d|הפרש המרחקים|מרחק בין הנקודות|separation|gap'+(core?'|CD':'|PQ'),1);p.by('gap','add','far near ray');
    return p.end(onlyGap?'gap':'far gap');
  }
  if(kind==='wire'){
    const [wire,deg]=param;p.g('wire','L|אורך הכבל|wire length'+(core?'|AB':''),wire);p.g('angle','α|זווית הכבל לקרקע|wire angle'+(core?'|∠BAC':''),deg);
    p.s('h',height+(core?'|BC':''),0);p.by('h','sine','level wire angle');p.s('d',distance+(core?'|AC':''),1);p.by('d','cosine','level wire angle');
    p.by('d','pythagoras','level h wire');p.by('h','pythagoras','level d wire');return p.end('h d');
  }
  if(kind==='twoStations'){
    p.g('same','התחנות על אותה קרן מבסיס המגדל|The stations lie on the same ray from the base');
    p.g('gap','CD|הפרש המרחקים|מרחק בין התחנות|station separation',20);
    if(core){p.g('nearTan','tan α|tan(α)|tan(∠ACB)','3/4');p.g('farTan','tan β|tan(β)|tan(∠ADB)','1/2');}
    else{
      p.g('na','α|near elevation|זווית ההגבהה הקרובה',60);p.g('fa','β|far elevation|זווית ההגבהה הרחוקה',30);
      p.f('nearTan','tan α|tan(60°)','sqrt(3)');p.by('nearTan','standard','na');p.f('farTan','tan β|tan(30°)','1/sqrt(3)');p.by('farTan','standard','fa');
    }
    p.f('relation','h=x*tan(α)|h=x tan α|'+(core?'h=3x/4':'h=d*tan(60°)'));p.by('relation','tangent','level nearTan');
    const aliases=core?'3x/4=(x+20)/2|x*3/4=(x+20)*1/2':'d*tan(60°)=(d+20)*tan(30°)|d tan60=(d+20)tan30';
    p.f('eq',aliases);
    p.by('eq','tangent','level same gap nearTan farTan');p.by('eq','tangent','relation level same gap farTan');
    if(core)p.s('x','x|BC|מרחק קרוב|near distance',0);else p.f('x','d|x|מרחק קרוב|near distance',10);
    p.by('x','solve','eq');p.s('h',height+(core?'|AB':''),1);p.by('h','tangent','level x nearTan');p.by('h','calculation','relation x');
    return p.end(core?'x h':'h');
  }
  if(kind==='ramp'){
    p.g('h','h|העלייה|rise',1.2);p.g('run','d|אורך אופקי|run',14);p.g('max','α_max|זווית מרבית|maximum allowed angle',5);
    p.s('angle','α|זווית השיפוע|inclination',0);p.by('angle','tangent','level h run');
    p.f('ok','הכבש עומד בדרישה|The ramp meets the limit|α≤5°|α<5°');p.by('ok','compare','angle max');
    p.s('maxRise','h_max|גובה מרבי|maximum rise',2);p.by('maxRise','tangent','level run max');
    p.by('ok','compare','level run h maxRise');return p.end('ok maxRise');
  }
  if(kind==='shadow'){
    p.g('pole','h₁|h1|גובה המוט|pole height',2);p.g('shadow1','s₁|s1|צל המוט|pole shadow',1.5);p.g('shadow2','s₂|s2|צל העץ|tree shadow',9);
    p.g('same','קרני השמש מקבילות|קרני שמש מקבילות|Sun rays are parallel');
    p.f('tan',trig('tan','α'),'4/3');p.by('tan','tangent','level pole shadow1');
    p.s('angle','α|זווית הגבהת השמש|solar elevation',0);p.by('angle','inverse','level tan');p.by('angle','tangent','level pole shadow1');
    p.s('tree','h|גובה העץ|tree height',1);p.by('tree','tangent','level same shadow2 tan');p.by('tree','sameRatio','same level pole shadow1 shadow2');return p.end('angle tree');
  }
  p.g('h','AB|גובה|height',14);p.g('dep','∠HAC|זווית הנמכה|depression angle',35);
  p.s('angle','∠ACB|זווית הגבהה|elevation',0);p.by('angle','parallel','level dep');
  p.s('d','BC|CB|d|מרחק אופקי',1);p.by('d','tangent','level angle h');
  p.f('hyp','AC|אורך קו הראייה|line of sight','14/sind(35)');p.by('hyp','sine','level angle h');p.by('d','pythagoras','level hyp h');return p.end('angle d');
}
const slopeNames='m|שיפוע|slope', inc='α|θ|זווית נטייה|inclination';
function slopes(q,kind,args) {
  const p=proof(q);
  if(kind==='rise'||kind==='points'){
    let rise,run;
    if(kind==='points'){
      const [x1,y1,x2,y2,target]=args;rise=y2-y1;run=x2-x1;
      p.g('P',['P=('+x1+','+y1+')','('+x1+','+y1+') על הישר','('+x1+','+y1+') lies on the line']);
      p.g('Q',['Q=('+x2+','+y2+')','('+x2+','+y2+') על הישר','('+x2+','+y2+') lies on the line']);
      p.f('rise','Δy|עלייה|rise',rise);p.f('run','Δx|התקדמות אופקית|run',run);p.by('rise','calculation','P Q');p.by('run','calculation','P Q');
      if(target){p.g('target','y|גובה היעד|target height',target);p.f('m',slopeNames,rise+'/'+run);p.s('x','x',0);p.by('x','line','P m target');p.by('x','line','Q m target');}
      else p.s('m',slopeNames,0);
      p.by('m','slope','P Q');
    } else { [rise,run]=args;p.g('rise','Δy|עלייה|rise',rise);p.g('run','Δx|התקדמות אופקית|run',run);p.s('m',slopeNames,0); }
    p.by('m','slope','rise run');p.s('alpha',inc,1);p.by('alpha','inclination','m');p.by('alpha','tangent','rise run');
    return p.end(args[4]?'x alpha':kind==='points'&&args[0]===-2?'alpha':'m alpha');
  }
  if(kind==='line'){
    const [deg,x,y,wantIntercept]=args;p.g('angle',inc,deg);p.g('P','P=('+x+','+y+')|('+x+','+y+') lies on the line|הישר עובר בנקודה ('+x+','+y+')');
    p.s('m',slopeNames,0);p.by('m','inclination','angle');
    if(!wantIntercept)p.g('target','x',2);
    const run=(wantIntercept?0:2)-x, target=wantIntercept?'b':'y';
    p.f('run','Δx|שינוי אופקי|horizontal change',run);p.by('run','calculation',wantIntercept?'P':'P target');
    p.f('rise','Δy|שינוי אנכי|vertical change',run+'*tand('+deg+')');p.by('rise','slope','m run');
    p.s(target,wantIntercept?'b|y(0)|גובה החיתוך|intercept':'y|y(2)',1);
    p.by(target,'line',wantIntercept?'P m':'P m target');p.by(target,'calculation','P rise');return p.end('m '+target);
  }
  if(kind==='intercept'){
    p.g('P','P=(3,-2)|(3,-2) על הישר|(3,-2) lies on the line');p.g('angle',inc,150);
    p.s('m',slopeNames,0);p.by('m','inclination','angle');
    p.f('eq','y+2=-(x-3)/sqrt(3)|y+2=-sqrt(3)*(x-3)/3|y=-(x-3)/sqrt(3)-2|y=-x/sqrt(3)+sqrt(3)-2|y=−√3/3*x+√3−2|y=−√3x/3+√3−2|y=tan(150°)*(x-3)-2');p.by('eq','line','P m');
    p.s('root','Q|נקודת החיתוך עם ציר x|x-intercept',1);p.by('root','solve','eq');p.by('root','line','P m');return p.end('eq root');
  }
  if(kind==='between'){
    p.g('l1','y=2x+1');p.g('l2','y=x/3-4');p.f('m1','m1|m₁',2);p.f('m2','m2|m₂','1/3');p.by('m1','line','l1');p.by('m2','line','l2');
    p.f('formula','tan(α)=(2-1/3)/(1+2/3)|tan α=(2-1/3)/(1+2/3)');p.by('formula','difference','m1 m2');p.f('tan','tan(α)|tan α',1);p.by('tan','calculation','formula');
    p.s('angle',inc,1);p.by('angle','inverse','tan');p.by('angle','calculation','formula');return p.end('angle');
  }
  if(kind==='ray'){
    p.g('P','P=(2,1)|נקודת ההתחלה (2,1)|Start at (2,1)');p.g('ang',inc,120);p.g('L','L|אורך|distance',6);
    p.s('v','Δ|v|(Δx,Δy)|העתק|displacement',0);p.by('v','component','ang L');p.s('Q','Q|P_final|נקודת הסיום|endpoint',1);p.by('Q','calculation','P v');
    p.f('qx','x_Q|xQ',-1);p.f('qy','y_Q|yQ','1+3*sqrt(3)');
    p.by('qx','component','P ang L');p.by('qy','component','P ang L');p.by('Q','calculation','qx qy');return p.end('Q');
  }
  p.g('o','O=(0,0)|הישרים עוברים בראשית|Both lines pass through the origin');p.g('angle','β|זווית עם ציר y|angle to y-axis',30);
  p.g('y','y',6);p.f('alpha','α|הזווית החדה עם ציר x|acute angle to x-axis',60);p.by('alpha','complement','angle');
  p.s('m','m₁,m₂|m1,m2|שיפועים|slopes',0);p.by('m','inclination','alpha');p.f('eq','y=√3x and y=−√3x|y=sqrt(3)x,y=-sqrt(3)x|y=±√3x|y=±sqrt(3)*x');p.by('eq','line','o m');
  p.s('d','d|מרחק|distance',1);p.by('d','line','m o y');p.by('d','solve','eq y');return p.end('eq d');
}
export function applicationSpec(topic,n,q) {
  if(topic==='surveying'||topic==='core-sight'){
    const core=topic==='core-sight';
    const sets=core?[
      ['depression'],['antenna',[16,1.5,28]],['boats',[18,28,40]],['wire',[28,28]],['antenna',[19,1.6,36]],['boats',[20,36,48]],['wire',[32,36]],['antenna',[22,1.7,52]],['boats',[22,52,64]],['twoStations']
    ]:[
      ['antenna',[24,1.6,32,true]],['boats',[18,30,60,true]],['twoStations'],['ramp'],['shadow'],
      ['antenna',[25,1.4,41]],['boats',[24,41,53]],['wire',[40,41]],['antenna',[28,1.8,63]],['boats',[26,63,75]]
    ];
    const [kind,args]=sets[n-1];return survey(q,kind,args,core);
  }
  if(topic!=='slopes'&&topic!=='core-slope')return;
  const sets=topic==='core-slope'?[
    ['points',[1,3,13,8]],['rise',[2,4]],['line',[120,0,1]],['line',[28,3,6,true]],['rise',[3,5]],['line',[135,0,2]],['line',[36,4,7,true]],['rise',[4,6]],['line',[150,0,3]],['points',[2,3,8,7,11]]
  ]:[
    ['points',[-2,1,4,4]],['intercept'],['between'],['ray'],['twoLines'],['rise',[5,7]],['line',[110,0,4]],['line',[41,6,9,true]],['rise',[6,8]],['line',[145,0,5]]
  ];
  return slopes(q,...sets[n-1]);
}
