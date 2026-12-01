export const scene = (...items) => ({items});
export const line = (a,b) => ['line',...a,...b];
export const dash = (a,b) => ['dash',...a,...b];
export const dot = a => ['dot',...a];
export const text = (x,y,content,anchor='middle') => ['text',x,y,String(content),anchor];
export const path = d => ['path',d];
export const angleRad = d => d*Math.PI/180;
export const polar = (center,r,deg) => [center[0]+r*Math.cos(angleRad(deg)),center[1]-r*Math.sin(angleRad(deg))];
const fmt = p => p.map(x=>Math.round(x*100)/100).join(' ');

export function arrow(a,b,head=7) {
  const d=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const tip=k=>[b[0]-head*Math.cos(d+k),b[1]-head*Math.sin(d+k)];
  return path('M'+fmt(a)+' L'+fmt(b)+' M'+fmt(tip(.5))+' L'+fmt(b)+' L'+fmt(tip(-.5)));
}
export function curvedArrow(c,r,from,to) {
  const p=polar(c,r,to);
  const start=polar(c,r,from);
  const delta=to-from;
  const prev=polar(c,r,to-Math.sign(delta)*3);
  return [path('M'+fmt(start)+' A'+r+' '+r+' 0 '+(Math.abs(delta)>180?1:0)+' '+(delta<0?1:0)+' '+fmt(p)),arrow(prev,p,6)];
}
export function axisCross(x,y,xName='x',yName='y') {
  return [arrow([30,y],[376,y]),arrow([x,212],[x,20]),text(371,y+18,xName),text(x-11,19,yName,'end')];
}
export function vector(c,r,angle,label,offset=[]) {
  const p=polar(c,r,angle);
  return [arrow(c,p),text(p[0]+(offset[0]||0),p[1]+(offset[1]??-10),label)];
}

function linePlot(a,b,{points=[],angle,run,rise,target}={}) {
  // Fit the relevant section using the same scale on both axes.
  const slope=(b[1]-a[1])/(b[0]-a[0]);
  const yAt=x=>a[1]+slope*(x-a[0]);
  const xs=[a[0],b[0],0], ys=[a[1],b[1],0,yAt(0)];
  if(target!==undefined){xs.push((target-a[1])/slope+a[0]);ys.push(target);}
  const loX=Math.min(...xs)-1, hiX=Math.max(...xs)+1, loY=Math.min(...ys)-1, hiY=Math.max(...ys)+1;
  const unit=Math.min(266/(hiX-loX),142/(hiY-loY));
  const x=v=>195+(v-(hiX+loX)/2)*unit, y=v=>116-(v-(hiY+loY)/2)*unit;
  const position=([u,v])=>[x(u),y(v)];
  const xStart=Math.max(loX,Math.min((loY-a[1])/slope+a[0],(hiY-a[1])/slope+a[0]));
  const xEnd=Math.min(hiX,Math.max((loY-a[1])/slope+a[0],(hiY-a[1])/slope+a[0]));
  const items=[...axisCross(x(0),y(0)),line([x(xStart),y(yAt(xStart))],[x(xEnd),y(yAt(xEnd))])];
  for(const p of points) {
    const [px,py]=position(p);
    const left=slope<0;
    items.push(dot([px,py]),text(px+(left?-10:10),py+17,'('+p.join(', ')+')',left?'end':'start'));
  }
  if(run) items.push(dash(position(a),position([b[0],a[1]])),dash(position([b[0],a[1]]),position(b)),
    text(x((a[0]+b[0])/2),y(a[1])+19,run+' m'),text(x(b[0])+9,y((a[1]+b[1])/2),rise+' m','start'));
  if(angle) {
    const vx=a[0],vy=a[1], o=position(a);
    items.push(dash(o,[o[0]+54,o[1]]),...curvedArrow(o,20,0,angle),text(64,225,'θ = '+angle+'°','start'));
  }
  if(target) items.push(dash([x(loX),y(target)],[x(hiX),y(target)]),text(x(hiX)-10,y(target)-10,'y = '+target,'end'));
  return scene(...items);
}
const riseRun=(rise,run)=>linePlot([0,0],[run,rise],{rise,run});
const inclined=(p,angle)=>linePlot(p,[p[0]+2,p[1]+2*Math.tan(angleRad(angle))],{points:[p],angle});

function turn(deg,label,{radius,coords=false}={}) {
  const o=[190,122], r=77, start=polar(o,r,0), end=polar(o,r,deg);
  const items=radius ? [] : axisCross(...o);
  items.push(['circle',...o,r],line(o,start),line(o,end),dot(o),dot(start),dot(end),...curvedArrow(o,r-10,0,deg),
    text(36,229,label,'start'));
  if(radius) items.push(text(232,142,'r = '+radius+' cm'));
  if(coords) items.push(text(start[0]+7,start[1]-12,'(1, 0)','start'));
  return scene(...items);
}
function acuteTrig(deg,premise,{complement=false,first='A',quadrant=false}={}) {
  const o=[185,127], r=78, p=polar(o,r,deg), foot=[p[0],o[1]];
  const namePosition=polar(o,48,deg*.48);
  const items=[...axisCross(...o),['circle',...o,r],line(o,p),dash(p,foot),dot(p),
    ...curvedArrow(o,22,0,deg),text(namePosition[0],namePosition[1]+4,first),text(200,232,premise)];
  if(complement) items.push(...curvedArrow(o,43,deg,90),text(...polar(o,60,(deg+90)/2),'B'));
  if(quadrant) items.push(text(65,49,'II'));
  return scene(...items);
}
const asin=d=>Math.asin(d)*180/Math.PI;
const acos=d=>Math.acos(d)*180/Math.PI;
const atan=d=>Math.atan(d)*180/Math.PI;
function composed(a,b,op,firstGiven,secondGiven) {
  const c=[160,160],r=79,first=polar(c,r,a), last=polar(c,r*1.18,a+b);
  const items=[...axisCross(...c),line(c,first),line(c,last),...curvedArrow(c,28,0,a),...curvedArrow(c,53,a,a+b),
    text(302,52,op),text(302,78,firstGiven),text(302,101,secondGiven)];
  return scene(...items);
}
function equationCircle(axis,value,formula) {
  const c=[190,110],r=76;
  const items=[...axisCross(...c),['circle',...c,r],text(197,233,formula)];
  if(axis==='y') items.push(dash([c[0]-100,c[1]-r*value],[c[0]+100,c[1]-r*value]));
  if(axis==='x') items.push(dash([c[0]+r*value,c[1]-90],[c[0]+r*value,c[1]+90]));
  if(axis==='both') items.push(dash([c[0]+r*.5,c[1]-84],[c[0]+r*.5,c[1]]),path('M'+(c[0]+r)+' '+c[1]+' A'+r+' '+r+' 0 0 0 '+(c[0]-r)+' '+c[1]));
  return scene(...items);
}
function tangentShift(shift) {
  const c=[166,130],r=74;
  return scene(...axisCross(...c),['circle',...c,r],dash(polar(c,r,225),polar(c,r,45)),
    ...curvedArrow(c,40,45,45+shift),line(c,polar(c,r,45+shift)),text(305,64,'+ '+shift+'°'),text(200,232,'tan(x − '+shift+'°) = 1'));
}

export const circleStages = {
  slope:[
    linePlot([1,3],[13,8],{points:[[1,3],[13,8]]}),riseRun(2,4),inclined([0,1],120),inclined([3,6],28),
    riseRun(3,5),inclined([0,2],135),inclined([4,7],36),riseRun(4,6),inclined([0,3],150),
    linePlot([2,3],[8,7],{points:[[2,3],[8,7]],target:11})
  ],
  circle:[
    turn(120,'⅓ ↺',{coords:true}),turn(120,'120° ↺',{coords:true}),turn(30,'30°',{radius:6}),turn(-30,'30° ↻',{coords:true}),
    turn(135,'135° ↺',{coords:true}),turn(45,'45°',{radius:7}),turn(-60,'60° ↻',{coords:true}),turn(210,'210° ↺',{coords:true}),
    turn(60,'60°',{radius:8}),turn(330,'11/12 ↺',{coords:true})
  ],
  identities:[
    acuteTrig(acos(12/13),'cos α = 12/13',{first:'α'}),acuteTrig(asin(3/5),'sin A = 3/5'),
    acuteTrig(acos(15/17),'cos A = 15/17',{complement:true}),acuteTrig(atan(5/12),'tan A = 5/12'),
    acuteTrig(asin(5/13),'sin A = 5/13'),acuteTrig(acos(24/25),'cos A = 24/25',{complement:true}),
    acuteTrig(atan(8/15),'tan A = 8/15'),acuteTrig(asin(8/17),'sin A = 8/17'),acuteTrig(acos(21/29),'cos A = 21/29',{complement:true}),
    acuteTrig(asin(3/5),'sin A = 3/5,  cos A = 4/5')
  ],
  addition:[
    composed(45,-30,'45° − 30°','45° ↺','30° ↻'),
    composed(asin(3/5),asin(3/5),'2A','sin A = 3/5','cos A = 4/5'),
    composed(asin(3/5),asin(5/13),'A + B','sin A = 3/5','sin B = 5/13'),
    composed(asin(3/5),-45,'A − 45°','sin A = 3/5','cos A = 4/5'),
    composed(asin(5/13),asin(5/13),'2A','sin A = 5/13','cos A = 12/13'),
    composed(asin(5/13),asin(8/17),'A + B','sin A = 5/13','sin B = 8/17'),
    composed(asin(5/13),-45,'A − 45°','sin A = 5/13','cos A = 12/13'),
    composed(asin(8/17),asin(8/17),'2A','sin A = 8/17','cos A = 15/17'),
    composed(asin(8/17),asin(7/25),'A + B','sin A = 8/17','sin B = 7/25'),
    acuteTrig(180-asin(4/5),'sin A = 4/5',{quadrant:true})
  ],
  equations:[
    equationCircle('y',-Math.sqrt(3)/2,'2 sin x + √3 = 0'),equationCircle('y',.5,'6 sin x = 3'),
    equationCircle('x',Math.sqrt(3)/2,'cos x + 3 = 3 + √3/2'),tangentShift(15),equationCircle('y',Math.SQRT1_2,'4 sin x = 2√2'),
    equationCircle('x',Math.SQRT1_2,'cos x + 4 = 4 + √2/2'),tangentShift(30),equationCircle('y',Math.sqrt(3)/2,'2 sin x = √3'),
    equationCircle('x',.5,'cos x + 5 = 11/2'),equationCircle('both',0,'sin x (2 cos x − 1) = 0')
  ]
};
