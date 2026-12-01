// Plane figures are constructed from the givens; lengths used only for placement have no labels.
import {line,dash,dot,text,path,points,scene,caption,bi,rad,deg,pt,arc,fit,edgeLabel,triangle,plot} from './trig-mixed-figures-base.js';

const lengthMark=(seg,value)=>({type:'len',seg,label:String(value)});
const angleMark=(ang,value)=>({type:'arc',ang,label:typeof value==='number'?value+'°':value});
function geometry(points,segments,marks,extra={}) {
  return {points,segments:segments.split(' '),marks,circles:[],...extra};
}
function namedRight(adj,opp,marks,caption) {
  return geometry({A:[0,0],C:[adj,0],B:[adj,opp]},'AB BC CA',[{type:'right',ang:'ACB'},...marks],{caption});
}
function right(adj,opp,options) {
  return triangle([[0,0],[adj,0],[adj,opp]],{atRight:1,...options});
}
function twoRight() {
  return geometry({A:[0,0],C:[8,0],B:[8,6],D:[14,0],F:[28,0],E:[28,10.5]},'AB BC CA DE EF FD',
    [{type:'right',ang:'ACB'},{type:'right',ang:'DFE'},angleMark('BAC','α'),angleMark('EDF','α'),
      lengthMark('AB',10),lengthMark('BC',6),lengthMark('DF',14)],{givens:['∢BAC=∢EDF']});
}
function survey(ground,eye,angle) {
  const h=ground*Math.tan(rad(angle)),pts=fit([[0,0],[0,eye],[ground,0],[ground,eye],[ground,h+eye]]);
  const [foot,observer,base,axis,top]=pts;
  return scene(line(foot,base),line(foot,observer),line(base,top),line(observer,top),dash(observer,axis),
    dot(observer),dot(top),text((foot[0]+base[0])/2,base[1]+20,ground+' m'),
    text(foot[0]-7,foot[1]+13,eye+' m','end'),arc(observer,23,0,angle),
    text(observer[0]+51,observer[1]-8,angle+'°'),text(base[0]+15,(base[1]+top[1])/2,'h'));
}
function depression(height,far,near) {
  const [o,top,a,b]=fit([[0,0],[0,height],[height/Math.tan(rad(far)),0],[height/Math.tan(rad(near)),0]]);
  return scene(line(o,top),line(o,a),line(top,a),line(top,b),dash(top,[346,top[1]]),dot(b),dot(a),
    arc(top,28,0,-far),arc(top,40,0,-near),text(o[0]-8,(o[1]+top[1])/2,height+' m','end'),
    text(a[0],a[1]+20,'P'),text(b[0],b[1]+20,'Q'),text(top[0]-7,top[1]-7,'S'),
    caption('∠(→, SP) = '+far+'°     ∠(→, SQ) = '+near+'°'));
}
function slopesGraph(m,b,range,marks,footer) {
  const [lo,hi,min,max]=range;
  return plot({lo,hi,min,max,curves:[x=>m*x+b],dots:marks,footer,equalScale:true});
}
function sineTriangle(A,B,a,marks,apex='C') {
  const b=a*Math.sin(rad(B))/Math.sin(rad(A)), c=a*Math.sin(rad(A+B))/Math.sin(rad(A));
  return geometry({A:[0,0],B:[c,0],[apex]:[b*Math.cos(rad(A)),b*Math.sin(rad(A))]},'AB B'+apex+' '+apex+'A',marks);
}
function twoAngles(A,B,a,third=false) {
  return sineTriangle(A,B,a,[angleMark('BAC',A),angleMark('ABC',B),lengthMark('BC',a),
    ...(third?[angleMark('ACB',180-A-B)]:[])]);
}
function acuteBranch(A,a,b) {
  const B=deg(Math.asin(b*Math.sin(rad(A))/a));
  return {...sineTriangle(A,B,a,[angleMark('BAC',A),lengthMark('BC',a),lengthMark('AC',b)]),
    caption:bi('הזווית B חדה','Angle B is acute')};
}
function sas(first,second,angle,options={}) {
  return triangle([[0,0],[first,0],[second*Math.cos(rad(angle)),second*Math.sin(rad(angle))]],{sides:[String(first),'',String(second)],angle:0,angleLabel:angle+'°',...options});
}
function sss(a,b,c,median=false) {
  const x=(b*b+c*c-a*a)/(2*c);
  const points={A:[0,0],B:[c,0],C:[x,Math.sqrt(b*b-x*x)]};
  const marks=[lengthMark('AB',c),lengthMark('BC',a),lengthMark('CA',b)];
  if(!median)return geometry(points,'AB BC CA',[...marks,angleMark('ACB','?')]);
  points.M=[(points.B[0]+points.C[0])/2,points.C[1]/2];
  return geometry(points,'AB BC CA AM',[...marks,{type:'tick',seg:'BM'},{type:'tick',seg:'MC'}],
    {givens:['BM=MC'],labelOffset:{M:[24,18]}});
}
function parallelogram(base,side,theta,{which='',diagonalLabel,footer,angleLabel}={}) {
  const dx=side*Math.cos(rad(theta)),dy=side*Math.sin(rad(theta));
  const p=fit([[0,0],[base,0],[base+dx,dy],[dx,dy]]);
  const centre=[(p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2];
  return scene(points([...p,p[0]]),edgeLabel(p[0],p[1],centre,String(base)),edgeLabel(p[0],p[3],centre,String(side)),
    which.includes('a')&&dash(p[0],p[2]),which.includes('b')&&dash(p[1],p[3]),diagonalLabel&&text(centre[0]+17,centre[1]-6,diagonalLabel),
    angleLabel&&arc(p[0],22,0,theta),angleLabel&&text(...pt(p[0],47,theta/2),angleLabel),caption(footer));
}
function ambiguous(a,b,angle) {
  // H gives the direction of the ray. Choosing a point B would select a branch of the problem.
  const value=b==='6√2'?6*Math.sqrt(2):Number(b);
  return geometry({A:[0,0],C:[value*Math.cos(rad(angle)),value*Math.sin(rad(angle))],H:[2*value,0]},'AH AC',
    [angleMark('CAH',angle),lengthMark('AC',b)],{givens:['AC='+b],caption:bi('B על הקרן AH     BC = '+a,'B lies on ray AH     BC = '+a)});
}
function circum({theta,radius,side,central=false,both=false,mid=false}) {
  const r=radius||side/(2*Math.sin(rad(theta))),x=r*Math.sin(rad(theta)),y=-r*Math.cos(rad(theta));
  const points={O:[0,0],B:[-x,y],C:[x,y]};
  let segments='BC';
  const marks=[],givens=[];
  if(!central||both){points.A=[0,r];segments+=' AB AC';}
  if(central){segments+=' OB OC';marks.push({...angleMark('BOC',mid?'':2*theta),r:16});givens.push('∢BOC='+2*theta+'°');}
  else {marks.push(angleMark('BAC',theta));if(radius)segments+=' OC';}
  if(radius)givens.push('OC='+radius);
  if(side)marks.push(lengthMark('BC',side));
  if(mid){points.M=[0,y];segments+=' OM';marks.push({type:'right',ang:'BMO'});}
  const caption=[radius?'OC = '+radius:'',mid?'∠BOC = '+2*theta+'°':''].filter(Boolean).join('     ');
  return geometry(points,segments,marks,{circles:[['O','B']],givens,caption,labelOffset:{O:[12,-10],M:[3,18]}});
}
function regular(n,radius) {
  const o=[200,110],r=78,vertices=Array.from({length:n},(_,i)=>pt(o,r,90+360*i/n));
  return scene(['circle',...o,r],points([...vertices,vertices[0]]),...vertices.map(p=>line(o,p)),dot(o),caption('r = '+radius));
}
function angleOfSight() {
  const [far,near,foot,top]=fit([[0,0],[20,0],[30,0],[30,10*Math.sqrt(3)]]);
  return scene(line(far,foot),line(foot,top),line(far,top),line(near,top),dot(near),arc(far,24,0,30),arc(near,19,0,60),
    text(far[0]+48,far[1]-5,'30°'),text(near[0]+26,near[1]-5,'60°'),text((far[0]+near[0])/2,far[1]+19,'20 m'));
}
function twoShadows() {
  const p=[[36,170],[36,149],[51.75,170]],t=[[145,170],[145,44],[239.5,170]];
  return scene(line([20,170],[340,170]),points(p),points(t),dot(p[2]),dot(t[2]),
    text(29,145,'2 m','end'),text(53,193,'1.5 m'),text(190,193,'9 m'),text(125,102,'h'));
}
const rights=[
  namedRight(9,12,[lengthMark('AC',9),lengthMark('AB',15)]),
  namedRight(12,5,[angleMark('BAC','α')],bi('הפרש הניצבים 7 ס״מ   ·   tan α = 5/12','Leg difference 7 cm   ·   tan α = 5/12')),
  namedRight(20*Math.cos(rad(37)),20*Math.sin(rad(37)),[angleMark('BAC',37),lengthMark('AB',20)]),
  namedRight(7,24,[angleMark('BAC','α'),angleMark('CBA','β')],'cos α = 7/25'),
  twoRight(),
  namedRight(24,7,[lengthMark('AC',24),lengthMark('BC',7)]),
  namedRight(20,15,[lengthMark('AB',25)],'sin A = 3/5'),
  namedRight(17,17*Math.tan(rad(41)),[lengthMark('AC',17),angleMark('BAC',41)]),
  namedRight(21,20,[lengthMark('AC',21),lengthMark('BC',20)]),
  namedRight(72,30,[lengthMark('AB',78)],'sin A = 5/13'),
];
const surveys=[
  survey(24,1.6,32),depression(18,30,60),angleOfSight(),right(14,1.2,{sides:['14 m','1.2 m',''],footer:'α ≤ 5°'}),
  twoShadows(),survey(25,1.4,41),depression(24,41,53),right(1,Math.tan(rad(41)),{angle:0,angleLabel:'41°',sides:['','','40 m']}),
  survey(28,1.8,63),depression(26,63,75),
];
const slopes=[
  slopesGraph(.5,2,[-4,6,-1,5],[[-2,1,'P'],[4,4,'Q']],'P(−2, 1)     Q(4, 4)'),
  slopesGraph(Math.tan(rad(150)),-2-3*Math.tan(rad(150)),[-4,6,-4,3],[[3,-2]],'P(3, −2)     α = 150°'),
  plot({lo:-5,hi:3,min:-6,max:5,curves:[x=>2*x+1,x=>x/3-4],equalScale:true,footer:'y = 2x + 1     y = x/3 − 4'}),
  scene(...(function(){const start=[247,162],end=pt(start,134,120);return [dash(start,[346,162]),line(start,end),dot(start),dot(end),arc(start,25,0,120),text(264,125,'120°'),text(245,186,'(2, 1)'),text(187,108,'6')];})()),
  plot({lo:-4,hi:4,min:-2,max:8,curves:[x=>Math.sqrt(3)*x,x=>-Math.sqrt(3)*x],levels:[[6,'6']],equalScale:true,footer:bi('שני ישרים בזווית 30° לציר y','Both lines meet the y-axis at 30°')}),
  right(7,5,{sides:['7 m','5 m','']}),
  slopesGraph(Math.tan(rad(110)),4,[-1,3,-5,7],[[0,4]],'P(0, 4)     α = 110°'),
  slopesGraph(Math.tan(rad(41)),9-6*Math.tan(rad(41)),[-2,8,-1,12],[[6,9]],'P(6, 9)     α = 41°'),
  right(8,6,{sides:['8 m','6 m','']}),
  slopesGraph(Math.tan(rad(145)),5,[-2,7,-2,8],[[0,5]],'P(0, 5)     α = 145°'),
];
const sines=[
  twoAngles(45,75,8),
  sineTriangle(45,105,80*Math.sin(rad(45))/Math.sin(rad(30)),[lengthMark('AB','80 m'),angleMark('PAB',45),angleMark('ABP',105)],'P'),
  ambiguous('6','6√2',30),{...sineTriangle(30,60,1,[angleMark('BAC',30),angleMark('ABC',60),{type:'right',ang:'ACB'}]),
    caption:bi('היקף 9 + 3√3 ס״מ','Perimeter 9 + 3√3 cm')},
  ambiguous('a','10',30),
  twoAngles(41,74,10),acuteBranch(41,15,12),twoAngles(45,59,15,true),twoAngles(44,75,11),acuteBranch(63,16,13),
];
const cosines=[
  sas(8,5,60),sss(4,5,7),sas(6,4,120,{sides:['6 km','','4 km']}),
  parallelogram(9,5,60,{which:'b',diagonalLabel:'√61'}),
  sss(8,9,7,true),sas(8,11,75),sss(8,9,11),
  parallelogram(11,8,41,{which:'ab',angleLabel:'41°'}),
  sas(9,12,120),sss(9,10,12),
];
function diagonalQuad() {
  const o=[183,120],p=[pt(o,97,180),pt(o,66,45),pt(o,70,0),pt(o,54,225)];
  return scene(points([...p,p[0]]),line(p[0],p[2]),line(p[1],p[3]),arc(o,20,0,45),text(230,115,'45°'),
    text(p[0][0]-13,p[0][1]+3,'A'),text(p[1][0],p[1][1]-11,'B'),text(265,125,'C'),text(p[3][0]-10,p[3][1]+14,'D'),
    caption('AC = 14     BD = 10'));
}
function obtuseArea(a,b,angle,footer) {
  return sas(b,a,angle,{angleLabel:'',footer:footer||'α = '+angle+'°',extra:([A,B,C])=>[dash([C[0],A[1]],C),dash([C[0],A[1]],A)]});
}
const areas=[
  obtuseArea(7,12,150),parallelogram(8,10,30,{footer:'S = 40 cm²'}),diagonalQuad(),
  geometry({A:[0,0],B:[12,0],C:[4.5,9*Math.sin(rad(60))],D:[4,0]},'AB BC CA CD',
    [lengthMark('AB',12),lengthMark('AC',9),lengthMark('AD',4),angleMark('BAC',60)]),
  sas(10,6,66,{angleLabel:'α'}),
  obtuseArea(8,14,145),parallelogram(14,9,130,{which:'b',angleLabel:'130°'}),
  sas(14,8,150,{angleLabel:'α',footer:'90° < α < 180°     S = 28'}),
  obtuseArea(9,16,150),parallelogram(15,10,150,{which:'b',angleLabel:'150°'}),
];
function cyclicQuad() {
  const x=3*Math.sqrt(3);
  return geometry({O:[0,0],A:[x,3],B:[-x,3],C:[0,6],D:[0,-6]},'AC CB BD DA AB',
    [{...angleMark('ACB',120),r:10}],{circles:[['O','A']],givens:['AB=6√3'],caption:'AB = 6√3 cm',labelOffset:{O:[13,12]}});
}
const circles=[
  circum({theta:60,central:true,radius:9,mid:true}),circum({theta:45,side:10}),regular(8,4),cyclicQuad(),
  scene(['circle',200,111,77],line([200,111],pt([200,111],77,55)),line([200,111],pt([200,111],77,115)),
    line(pt([200,111],77,55),pt([200,111],77,115)),dot([200,111]),text(206,129,'O'),caption(bi('אורך צלע המצולע שווה לרדיוס','Polygon side length equals the radius'))),
  circum({theta:41,radius:7}),circum({theta:56,central:true,both:true,radius:12}),circum({theta:50,side:12}),
  circum({theta:63,radius:8}),circum({theta:62,central:true,both:true,radius:14}),
];
export const planeGroups={'right-triangles':rights,surveying:surveys,slopes,'sine-rule':sines,'cosine-rule':cosines,areas,circles};
