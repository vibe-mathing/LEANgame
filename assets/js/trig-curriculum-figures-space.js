import {scene, line, dash, dot, text, arrow, polar, curvedArrow, axisCross, vector, angleRad} from './trig-curriculum-figures-scenes.js';

const len=(seg,label)=>({type:'len',seg,label:String(label)});
function box(a,b,h) {
  // Oblique projection of a rectangular solid. Marks describe actual lengths
  // in space. C is the foot of the perpendicular from E.
  const skew=.5*b,back=.34*b;
  const A=[0,0],B=[a,0],C=[a+skew,back],D=[skew,back];
  const above=p=>[p[0],p[1]+h];
  const points={A,B,C,D,E:above(C),F:above(B),G:above(A),H:above(D)};
  const marks=[len('AB',a),len('BC',b),len('CE',h),{type:'arc',ang:'EAC',label:'θ'}];
  const givens=['AB='+a,'BC='+b,'CE='+h];
  return {points,segments:'AB BC CD DA AG BF CE DH GF FE EH HG AC AE'.split(' '),circles:[],marks,givens};
}
function pyramid(side,height) {
  const q=.4*side, b=.3*side;
  const points={A:[0,0],B:[side,0],C:[side+q,b],D:[q,b],O:[(side+q)/2,b/2],S:[(side+q)/2,b/2+height]};
  return {points,segments:'AB BC CD DA AS BS CS DS OS AO OC'.split(' '),circles:[],marks:[len('AB',side),len('OS',height)]};
}
function rightPrism(area,projection,h) {
  // The premise gives a base area only. Show a general quadrilateral base,
  // with its projected diagonal and perpendicular height identified.
  return scene(
    ['polyline',[[65,185],[212,201],[308,155],[142,143],[65,185]]],
    ['polyline',[[65,98],[212,114],[308,68],[142,56],[65,98]]],
    line([65,98],[65,185]),line([212,114],[212,201]),line([308,68],[308,155]),dash([142,56],[142,143]),
    dash([65,185],[308,155]),line([65,185],[308,68]),text(313,114,'h','start'),text(178,168,projection),
    text(204,230,'S = '+area+'      tan θ = '+h+'/'+projection),text(102,172,'θ')
  );
}
function mast() {
  const top=[178,105],foot=[178,170],first=[178-65*Math.sqrt(3),170],second=[334,170];
  return scene(line([38,170],[355,170]),line(top,foot),line(top,first),line(top,second),
    text(112,127,'10 m'),text(256,192,'12 m'),text(184,137,'h','start'),text(107,166,'30°'),
    ['path','M178 160h10v10']);
}
function vectorPair(x,y) {
  const o=[110,174],scale=Math.min(190/x,116/y);
  const u=[o[0]+scale,o[1]],v=[o[0]+x*scale,o[1]-y*scale];
  return scene(...axisCross(...o),arrow(o,u),arrow(o,v),text(u[0],u[1]+21,'u = (1, 0)'),
    text(v[0]+10,v[1]-7,'v = ('+x+', '+y+')','start'));
}
function orthogonal(a,b,wX,wY) {
  const o=[136,87],deg=Math.atan2(1,a)*180/Math.PI;
  const scale=Math.min(125/(a*b),58/wY);
  const point=(x,y)=>[o[0]+scale*x,o[1]-scale*y];
  const tipU=point(a,1),tipV=point(b,-a*b),tipW=point(wX,wY);
  const base1=polar(o,12,deg),base2=polar(o,12,deg-90);
  return scene(...axisCross(...o),arrow(o,tipU),arrow(o,tipV),arrow(o,tipW),
    ['polyline',[base1,[base1[0]+base2[0]-o[0],base1[1]+base2[1]-o[1]],base2]],
    text(tipU[0]+8,tipU[1]+2,'u = ('+a+', 1)','start'),text(tipV[0]+8,tipV[1],'v = ('+b+', t)','start'),
    text(tipW[0]+6,tipW[1]-5,'w = ('+wX+', '+wY+')','start'));
}
function lengthsAndAngle(u,v,deg) {
  const o=[105,173],scale=110/v;
  return scene(...vector(o,u*scale,0,'u',[0,20]),...vector(o,v*scale,deg,'v'),
    ...curvedArrow(o,26,0,deg),text(268,74,'|u| = '+u),text(268,99,'|v| = '+v),text(268,124,'θ = '+deg+'°'));
}
function vectorSpace() {
  // Draw all three positive coordinate axes in one oblique projection.
  const o=[175,135],x=[63,0],y=[-37,29],z=[0,-64];
  const point=(a,b,c)=>[o[0]+a*x[0]+b*y[0]+c*z[0],o[1]+a*x[1]+b*y[1]+c*z[1]];
  const items=[];
  for(const [a,b,c,name] of [[2,0,0,'x'],[0,2,0,'y'],[0,0,1.6,'z']]) {
    const tip=point(a,b,c);
    items.push(arrow(o,tip),text(tip[0]+10,tip[1]-4,name));
  }
  return scene(...items,arrow(o,point(1,1,0)),arrow(o,point(0,1,1)),dash(point(1,0,0),point(1,1,0)),
    dash(point(0,1,0),point(0,1,1)),text(226,175,'u'),text(129,91,'v'),
    text(200,231,'u = (1, 1, 0)     v = (0, 1, 1)'));
}
function vectorTriangle() {
  const points={O:[0,0],A:[2,3],B:[-6,4]};
  return {points,segments:['OA','OB','AB'],circles:[],marks:[{type:'arc',ang:'AOB',label:'?'}]};
}

function complex(x,y,{radius,degree,rotate=false}={}) {
  const o=[194,117], scale=76/Math.hypot(x,y);
  const p=[o[0]+x*scale,o[1]-y*scale];
  const items=[...axisCross(...o,'Re','Im'),arrow(o,p),dot(p)];
  const arg=Math.atan2(y,x)*180/Math.PI;
  if(radius) {
    items.push(...curvedArrow(o,28,0,degree),text(200,229,'r = '+radius+'     θ = '+degree+'°'));
  } else {
    items.push(dash(p,[p[0],o[1]]),dash(p,[o[0],p[1]]),text(200,229,'z = ('+x+', '+y+')'));
  }
  if(rotate) items.push(...curvedArrow(o,54,arg,arg+90),text(294,49,'× i'));
  return scene(...items);
}
function modulus(r,deg) {
  return complex(r*Math.cos(angleRad(deg)),r*Math.sin(angleRad(deg)),{radius:r,degree:deg});
}
function product(r1,r2,a,b) {
  const o=[199,117],s=76/Math.max(r1,r2);
  return scene(...axisCross(...o,'Re','Im'),...vector(o,s*r1,a,'z₁',[0,18]),...vector(o,s*r2,b,'z₂'),
    text(200,221,'r₁ = '+r1+',  θ₁ = '+a+'°      r₂ = '+r2+',  θ₂ = '+b+'°'));
}
export const spaceStages = {
  space:[box(9,12,15),box(3,4,5),pyramid(6,4),rightPrism(6,8,4),box(5,12,6),pyramid(8,5),
    rightPrism(7,9,5),box(8,15,7),pyramid(10,6),mast()],
  vectors:[vectorSpace(),vectorPair(2,3),orthogonal(2,3,3,4),lengthsAndAngle(2,3,60),vectorPair(3,4),
    orthogonal(3,4,4,5),lengthsAndAngle(3,4,90),vectorPair(4,5),orthogonal(4,5,5,6),vectorTriangle()],
  polar:[complex(-2,-2),complex(-2,2),modulus(4,60),product(2,3,220,160),complex(3,-3),modulus(5,120),
    product(3,4,230,165),complex(-4,-4),modulus(6,150),complex(3,4,{rotate:true})]
};
