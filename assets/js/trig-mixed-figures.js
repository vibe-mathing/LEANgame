import {planeGroups} from './trig-mixed-figures-plane.js';
import {functionGroups} from './trig-mixed-figures-functions.js';
import {line,dash,dot,text,points,scene,caption,bi,rad,pt,arrow,axes,plot} from './trig-mixed-figures-base.js';

const {PI:pi,sin,cos}=Math;
function wheel() {
  const o=[185,101],r=67;
  return scene(['circle',...o,r],...Array.from({length:8},(_,i)=>line(o,pt(o,r,45*i))),
    points([[143,184],o,[228,184]]),line([63,184],[316,184]),dot(pt(o,r,-90)),
    dash(pt(o,r,-90),[285,168]),dash(pt(o,r,90),[285,34]),text(295,173,'2 m'),text(295,39,'26 m'),
    caption(bi('מחזור 48 שניות   ·   t = 0 בתחתית','Period 48 s   ·   t = 0 at the bottom')));
}
const models=[
  wheel(),
  plot({hi:12,min:0,max:8,curves:[t=>5+2*cos(pi*t/6)],levels:[[6,'6']],ticks:[[0,'0'],[12,'12']],xname:'t',yname:'d',footer:'d(t) = 5 + 2 cos(πt/6)'}),
  plot({hi:.9,min:-10,max:10,curves:[t=>8*sin(2*pi*t/.6)],ticks:[[0,'0'],[.6,'0.6']],levels:[[8,'8']],xname:'t',yname:'s',footer:bi('תנודה סביב שיווי המשקל','Oscillation about equilibrium')}),
  plot({hi:24,min:0,max:32,curves:[t=>20-8*cos(pi*(t-4)/12)],ticks:[[4,'04:00'],[16,'16:00']],
    levels:[[12,'12'],[28,'28']],dots:[[4,12],[16,28]],xname:'t',yname:'°C'}),
  plot({hi:8,min:0,max:5,curves:[t=>3+sin(pi*t/4),t=>3+cos(pi*t/4)],ticks:[[0,'0'],[8,'8']],
    xname:'t',yname:'h',footer:'h₁ = 3 + sin(πt/4)     h₂ = 3 + cos(πt/4)'}),
  plot({hi:13,min:0,max:4.5,curves:[t=>3+.8*sin(pi*t/5)],xname:'t',yname:'h',footer:'h(t) = 3 + 0.8 sin(πt/5)'}),
  plot({hi:24,min:0,max:34,curves:[t=>22+8*sin(pi*t/12)],levels:[[14,'14'],[30,'30']],xname:'t',yname:'°C',
    footer:bi('טווח יומי 14–30 מעלות','Daily range 14–30 °C')}),
  plot({hi:50,min:0,max:24,curves:[t=>12-10*cos(pi*t/20)],ticks:[[0,'0'],[10,'10']],xname:'t',yname:'h',footer:'h(t) = 12 − 10 cos(πt/20)'}),
  plot({hi:16,min:0,max:10,curves:[t=>6+2*cos(pi*t/6)],xname:'t',yname:'d',footer:'d(t) = 6 + 2 cos(πt/6)'}),
  plot({hi:1.4,min:-5,max:5,curves:[t=>4*sin(2*pi*t)],ticks:[[.25,'0.25']],xname:'t',yname:'s',footer:'s(t) = 4 sin(2πt)'}),
];
function box({base,side,height,projection,footer,cube=false,names=false}) {
  const A=[86,177],B=[245,177],D=[136,139],C=[295,139],dz=cube?91:72;
  const up=p=>[p[0],p[1]-dz],P=up(C),T=up(A);
  return scene(points([A,B,C]),dash(C,D),dash(D,A),points([T,up(B),P,up(D),T]),
    line(A,T),line(B,up(B)),line(C,P),dash(D,up(D)),line(A,P),dash(A,C),dot(A),dot(C),dot(P),
    base&&text(168,197,base),side&&text(284,174,side),height&&text(311,C[1]-dz/2,height),
    projection&&text(185,149,projection),...(names?[text(77,191,'A'),text(246,194,'B'),text(307,147,'C'),text(307,P[1]-5,'P')]:[]),caption(footer));
}
function pyramid(side,height,midpoint=false) {
  const A=[70,167],B=[231,167],C=[313,118],D=[152,118],O=[191.5,142.5],S=[191.5,32],M=[150.5,167];
  return scene(points([A,B,C]),dash(C,D),dash(D,A),line(S,A),line(S,B),line(S,C),dash(S,D),dash(S,O),
    ...(midpoint?[line(S,M),dash(O,M),dot(M),text(M[0],M[1]+19,'M')]:[dash(O,B)]),
    dot(O),text(O[0]+12,O[1]+5,'O'),text(206,83,height),text(270,161,side),text(192,23,'S'));
}
const space=[
  box({base:'6 cm',side:'8 cm',height:'5 cm'}),pyramid('10 cm','12 cm',true),
  box({base:'a',side:'a',height:'a',cube:true}),
  // Axonometric basis x=(48,-6), y=(-16,20), z=(0,-37) in screen coordinates.
  scene(...arrow([146,160],[319,138.375]),...arrow([146,160],[146,25]),...arrow([146,160],[114,200]),
    ...arrow([146,160],[258,54]),...arrow([146,160],[162,120]),text(328,140,'x'),text(146,16,'z'),text(106,202,'y'),
    text(269,51,'v'),text(170,118,'u'),caption('u = (1, 2, 2)     v = (2, −1, 2)')),
  box({names:true,footer:'AP = 20 cm     ∠PAC = 30°     ∠CAB = 60°'}),
  box({base:'7',side:'24',height:'8'}),pyramid('12','7'),
  box({projection:'11',footer:bi('שטח בסיס 9     tan α = 7/11','Base area 9     tan α = 7/11')}),
  box({base:'20',side:'21',height:'9'}),pyramid('14','8'),
];
function argand(vectors,footer,project=false) {
  const origin=[199,110],biggest=Math.max(...vectors.map(v=>Math.hypot(v[0],v[1]))),scale=77/biggest;
  const items=[...axes(origin,true)];
  for(const [re,im,label] of vectors) {
    const point=[origin[0]+scale*re,origin[1]-scale*im];
    items.push(...arrow(origin,point),dot(point));
    if(project)items.push(dash(point,[point[0],origin[1]]),dash(point,[origin[0],point[1]]));
    if(label)items.push(text(point[0]+(re>=0?12:-12),point[1]+(im>=0?-4:11),label));
  }
  return scene(...items,caption(footer));
}
const polar=(r,a,label)=>[r*cos(rad(a)),r*sin(rad(a)),label];
const complex=[
  argand([[-3,3*Math.sqrt(3),'z']],'z = −3 + 3√3 i',true),
  argand([polar(4,30,'z'),polar(2,120,'w')],'z = 4 cis(π/6)     w = 2 cis(2π/3)'),
  argand([[Math.sqrt(3),1,'z']],'z = √3 + i',true),
  argand([[0,-8,'w']],'z³ = w     w = −8i'),
  argand([[1,1,'z'],[-2,2,'wz']],'z = 1 + i     wz = −2 + 2i'),
  argand([[5,5,'z']],'z = (5, 5)',true),argand([polar(7,210,'z')],'|z| = 7     θ = 210°'),
  argand([polar(5,250,'z'),polar(6,175,'w')],'z = 5 cis(250°)     w = 6 cis(175°)'),
  argand([[-6,6,'z']],'z = (−6, 6)',true),argand([polar(8,330,'z')],'|z| = 8     θ = 330°'),
];
export const mixedFigures=Object.fromEntries(Object.entries({...planeGroups,...functionGroups,models,space,complex})
  .flatMap(([topic,figures])=>figures.map((figure,index)=>[topic+'-'+(index+1),figure])));
