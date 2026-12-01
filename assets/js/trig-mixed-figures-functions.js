import {line,dash,dot,text,path,points,scene,caption,bi,rad,deg,pt,arrow,arc,unit,plot} from './trig-mixed-figures-base.js';

const {PI:pi,sin,cos,tan,sqrt}=Math;
const zero=()=>0;
const turns=[
  unit([[-225,'P']],{rotation:-225,footer:'−225°'}),
  unit([[-deg(Math.acos(5/13)),'P']],{projection:true,footer:'x = 5/13     P ∈ IV'}),
  wheelArc(deg(15/18),'18 cm','ℓ = 15 cm'),
  unit([[210,'u'],[300,'v'],[135,'w']],{footer:'u: 7π/6     v: 5π/3     w: 3π/4'}),
  unit([[31,'P']],{footer:'P = (cos t, sin t)     ↺ π/2'}),
  unit([[225,'P']],{rotation:225,footer:'225°'}),wheelArc(90,'9 cm','90°'),
  unit([[-150,'P']],{rotation:-150,footer:'−150°'}),
  unit([[300,'P']],{rotation:300,footer:'300°'}),wheelArc(120,'10 cm','120°'),
];
function wheelArc(a,radius,label) {
  const o=[197,118],r=75,P=pt(o,r,0),Q=pt(o,r,a);
  return scene(['circle',...o,r],line(o,P),line(o,Q),arc(o,r+5,0,a),dot(o),dot(P),dot(Q),
    text(234,140,radius),caption(label));
}
function phase(angle,footer,second=null) {
  return unit(second===null?[[angle,'A']]:[[angle,'A'],[second,'B']],{projection:second===null,footer});
}
const a7=deg(Math.asin(7/25)),a20=deg(Math.asin(20/29));
const identities=[
  unit([[52,'P']],{projection:true,footer:'P = (cos x, sin x)'}),
  unit([[45,'u'],[75,'v']],{footer:'∠xOu = 45°     ∠uOv = 30°'}),
  unit([[deg(Math.acos(-3/5)),'P']],{projection:true,footer:'cos α = −3/5     π/2 < α < π'}),
  unit([[63,'P']],{projection:true,footer:'P = (cos x, sin x)'}),
  scene(...arrow([142,177],[225,177]),...arrow([225,177],[225,33]),...arrow([142,177],[225,33]),
    text(184,198,'3'),text(247,108,'3√3'),arc([142,177],23,0,60),text(173,165,'φ'),caption('3 sin x + 3√3 cos x')),
  phase(a7,'sin A = 7/25     cos A = 24/25'),
  phase(a7,'sin A = 7/25     sin B = 20/29',a20),
  unit([[a7,'A'],[45,'u']],{footer:'sin A = 7/25     cos A = 24/25     ∠xOu = 45°'}),
  phase(a20,'sin A = 20/29     cos A = 21/29'),
  // The two rays here differ by less than seven degrees. The separate triangles retain readable labels.
  scene(points([[46,162],[161,162],[161,52],[46,162]]),points([[220,162],[354,162],[354,62],[220,162]]),
    text(80,153,'A'),text(251,155,'B'),caption('sin A = 20/29     sin B = 3/5')),
];
const degrees=fn=>x=>fn(rad(x));
const cycleTicks=[[0,'0'],[360,'360°']];
function degreeEquation(fn,constant,formula) {
  return plot({lo:0,hi:360,min:-1.4,max:1.4,curves:[degrees(fn)],levels:[[constant,'']],ticks:cycleTicks,footer:formula});
}
const equations=[
  plot({curves:[x=>cos(2*x)],levels:[[-.5,'−½']],ticks:[[0,'0'],[2*pi,'2π']],footer:'cos(2x) = −1/2'}),
  plot({lo:-pi,hi:pi,min:-1.6,max:2.6,curves:[x=>2*sin(x)**2+sin(x)-1],ticks:[[-pi,'−π'],[pi,'π']],footer:'y = 2 sin² x + sin x − 1'}),
  plot({curves:[sin,cos],footer:'y = sin x     y = cos x'}),
  plot({lo:-pi,hi:2*pi,curves:[sin],levels:[[sqrt(3)/2,'']],ticks:[[-pi,'−π'],[2*pi,'2π']],footer:'sin x ≥ √3/2'}),
  plot({hi:pi,curves:[x=>cos(2*x)],ticks:[[0,'0'],[pi,'π']],footer:'y = cos(2x)     y = m'}),
  degreeEquation(sin,-.5,'8 sin x = −4'),
  degreeEquation(cos,-.5,'cos x + 6 = 11/2'),
  plot({hi:360,min:-3,max:3,curves:[x=>tan(rad(x-60))],levels:[[1,'1']],ticks:cycleTicks,footer:'y = tan(x − 60°)'}),
  degreeEquation(sin,-sqrt(2)/2,'6 sin x = −3√2'),
  degreeEquation(cos,-sqrt(2)/2,'cos x + 7 = 7 − √2/2'),
];
function wave({fn=sin,frequency=1,amplitude=1,offset=0,cycles=1.3,footer,xname='x',yname='y',...rest}) {
  const f=x=>offset+amplitude*fn(frequency*x),a=Math.abs(amplitude);
  return plot({hi:cycles*2*pi/frequency,min:Math.min(0,offset-a)-a*.18,max:Math.max(0,offset+a)+a*.24,curves:[f],footer,xname,yname,...rest});
}
function rangeGraph(low,high,footer,xname='x',yname='y') {
  return wave({amplitude:(high-low)/2,offset:(high+low)/2,levels:[[low,String(low)],[high,String(high)]],footer,xname,yname});
}
const graphs=[
  wave({fn:cos,frequency:2,offset:2,amplitude:-3,footer:'f(x) = 2 − 3 cos(2x)'}),
  wave({frequency:2,amplitude:4,offset:2,cycles:1.5,levels:[[-2,'−2'],[6,'6']],footer:bi('מרחק אופקי בין שיאים סמוכים: π','Horizontal distance between consecutive peaks: π')}),
  plot({lo:0,hi:2*pi+pi/4,min:-.4,max:2.5,ticks:[[pi/4,'π/4']],guides:[[pi/4,1]],footer:'y = 1 + sin(x − π/4)'}),
  plot({hi:pi,min:-3,max:3,curves:[x=>tan(2*x)],ticks:[[0,'0'],[pi,'π']],footer:'y = tan(2x)'}),
  wave({fn:x=>cos(x-pi/3),frequency:2,amplitude:3,offset:4,cycles:1.15,ticks:[[pi/6,'π/6'],[2*pi/3,'2π/3']],
    dots:[[pi/6,7],[2*pi/3,1]],levels:[[7,'7'],[1,'1']],footer:bi('שיא והמינימום הבא','Maximum and following minimum')}),
  wave({fn:cos,frequency:6,offset:4,amplitude:5,footer:'f(x) = 4 + 5 cos(6x)'}),rangeGraph(0,14),
  wave({frequency:5,offset:11,amplitude:-5,footer:'f(x) = 11 − 5 sin(5x)'}),
  wave({fn:cos,frequency:7,offset:5,amplitude:6,footer:'f(x) = 5 + 6 cos(7x)'}),rangeGraph(1,17),
];
function tangentPlot(f,at,slope,range,footer,xlabel) {
  const [lo,hi,min,max]=range;
  return plot({lo,hi,min,max,curves:[f,x=>f(at)+(x-at)*slope],dots:[[at,f(at)]],guides:[[at,f(at)]],ticks:[[at,xlabel]],footer});
}
function rectangle() {
  const o=[200,153],r=105,angle=48,[x,y]=pt(o,r,angle),left=2*o[0]-x;
  return scene(arc(o,r,0,180),line([70,153],[330,153]),points([[left,153],[left,y],[x,y],[x,153]]),line(o,[x,y]),
    arc(o,23,0,angle),dot(o),text(235,149,'t'),text(209,111,'5 cm'),caption(bi('מלבן חסום בחצי מעגל','Rectangle in a semicircle')));
}
const halves=[[0,'0'],[pi,'π']];
function chain(fn,a,b,at,label,footer) {
  const f=x=>a*fn(b*x);
  return plot({hi:1.25*2*pi/b,min:-1.3*a,max:1.3*a,curves:[f],dots:[[at,f(at)]],guides:[[at,f(at)]],ticks:[[at,label]],footer});
}
const derivatives=[
  tangentPlot(x=>sin(2*x),pi/6,1,[-.25,2.5,-1.3,1.35],'f(x) = sin(2x)','π/6'),
  plot({hi:pi,min:-1.3,max:1.7,curves:[x=>sin(x)+cos(x)],ticks:halves,dots:[[0,1],[pi,-1]],footer:'f(x) = sin x + cos x'}),
  plot({hi:pi,min:-.2,max:1.25,curves:[x=>sin(x)**2],ticks:halves,footer:'f(x) = sin² x'}),
  // Only the prescribed tangent is known until the parameter is determined.
  plot({hi:pi/3,min:-.4,max:1.6,guides:[[pi/6,.8]],ticks:[[pi/6,'π/6']],dots:[[pi/6,.8]],
    curves:[x=>Math.abs(x-pi/6)<.20?.8:NaN],footer:'fₐ(x) = a sin x + cos(2x)     fₐ′(π/6) = 0'}),
  rectangle(),chain(sin,5,6,pi/12,'π/12','f(x) = 5 sin(6x)'),
  chain(cos,7,5,pi/10,'π/10','f(x) = 7 cos(5x)'),
  wave({frequency:5,amplitude:6,footer:'f(x) = 6 sin(5x)'}),
  chain(sin,6,7,pi/14,'π/14','f(x) = 6 sin(7x)'),
  chain(cos,8,6,pi/12,'π/12','f(x) = 8 cos(6x)'),
];
function integral(fn,bounds,labels,range,formula,second=zero) {
  const [lo,hi]=bounds;
  return plot({lo,hi,min:range[0],max:range[1],curves:second===zero?[fn]:[fn,second],
    areas:[[fn,second,lo,hi]],ticks:[[lo,labels[0]],[hi,labels[1]]],footer:formula});
}
const integrals=[
  wave({fn:cos,frequency:3,amplitude:3,footer:'F′(x) = 3 cos(3x)     F(0) = 2'}),
  integral(x=>sin(x)*cos(x),[0,pi/2],['0','π/2'],[-.15,.65],'y = sin x cos x'),
  integral(cos,[0,pi],['0','π'],[-1.3,1.3],'y = cos x'),
  integral(sin,[0,pi/2],['0','π/2'],[-.15,1.35],'y = sin x     y = cos x',cos),
  integral(x=>2+sin(x),[0,pi],['0','π'],[-.3,3.5],'f(x) = 2 + sin x'),
  integral(x=>6*sin(5*x),[0,pi/5],['0','π/5'],[-1,7],'f(x) = 6 sin(5x)'),
  integral(x=>8*cos(5*x),[0,pi/10],['0','π/10'],[-1,9],'F′(x) = 8 cos(5x)     F(0) = 4'),
  integral(x=>5*sin(5*x),[pi/5,2*pi/5],['π/5','2π/5'],[-6,1],'f(x) = 5 sin(5x)'),
  integral(x=>7*sin(6*x),[0,pi/6],['0','π/6'],[-1,8],'f(x) = 7 sin(6x)'),
  integral(x=>9*cos(6*x),[0,pi/12],['0','π/12'],[-1,10],'F′(x) = 9 cos(6x)     F(0) = 5'),
];
export const functionGroups={'unit-circle':turns,identities,equations,graphs,derivatives,integrals};
