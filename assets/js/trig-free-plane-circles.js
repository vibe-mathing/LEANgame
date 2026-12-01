import {proof,trig,A} from './trig-free-plane-model.js';
const radius='R|r|OC|OB|רדיוס|radius',diameter='D|d|2R|קוטר|diameter',chord='BC|CB|a|מיתר|chord';
function givenTriangle(p) {p.g('cyclic','△ABC חסום במעגל שמרכזו O|Triangle ABC is inscribed in the circle centred at O');}
function extended(p){
  p.f('law','BC/sin(A)=2R|a/sin(A)=2R|BC=2R*sin(A)|a=2R*sin(A)');p.by('law','extended','cyclic');
}
function fromChord(q,side,deg,circumference=false){
  const p=proof(q);givenTriangle(p);p.g('a',chord,side);p.g('A',A,deg);extended(p);
  p.s('d',diameter,0);p.by('d','extended','cyclic a A');p.by('d','calculation','law a A');
  if(circumference){
    p.f('r',radius,side+'/(2*sind('+deg+'))');p.by('r','diameter','d');
    p.s('circ','L|C|היקף|היקף המעגל|circumference',1);p.by('circ','circumference','d');p.by('circ','circumference','r');return p.end('circ');
  }
  p.s('r',radius,1);p.by('r','diameter','d');p.by('r','extended','cyclic A a');return p.end('d r');
}
function fromRadius(q,r,deg,central){
  const p=proof(q);givenTriangle(p);p.g('r',radius,r);extended(p);
  if(central){
    p.g('central','∠BOC|β|זווית מרכזית|central angle',deg);
    p.g('arc','A נמצא על הקשת הגדולה BC|A lies on the major arc BC');
    p.s('A',A,0);p.by('A','central','cyclic central arc');p.f('d',diameter,2*r);
  } else {p.g('A',A,deg);p.s('d',diameter,0);}
  p.by('d','diameter','r');p.s('a',chord,1);p.by('a','extended','cyclic A d');
  p.by('a','calculation','law r A');p.by('a','extended','cyclic A r');if(central)p.by('a','chord','cyclic r central');
  return p.end(central?'A a':'d a');
}
function specific(q,n) {
  const p=proof(q);
  if(n===1){
    p.g('circle','O מרכז המעגל ו־BC מיתר|O is the centre and BC is a chord');p.g('r',radius,9);p.g('angle','∠BOC|α|central angle',120);
    p.f('mid','BM=MC|M אמצע BC|M is the midpoint of BC');p.f('perp','OM⊥BC|OM מאונך למיתר|OM is perpendicular to BC');
    // M is the foot in the question drawing. Its position on BC is part of choosing this auxiliary construction.
    p.g('foot','M הוא עקב האנך מ־O על BC|M is the foot of the perpendicular from O to BC');
    p.by('perp','altitude','foot');p.by('mid','chordDistance','circle foot');
    p.f('halfAngle','∠BOM|∠MOC',60);p.by('halfAngle','chordDistance','circle foot angle');
    p.f('half','BM|MB','9*sind(60)');p.by('half','sine','foot r halfAngle');
    p.s('a',chord,0);p.by('a','chord','circle angle r');p.by('a','add','mid half');
    p.s('h','OM|MO|h|מרחק המרכז מהמיתר|distance to chord',1);p.by('h','cosine','foot r halfAngle');p.by('h','pythagoras','foot r half');return p.end('a h');
  }
  if(n===3){
    p.g('regular','מתומן משוכלל חסום במעגל|A regular octagon is inscribed in the circle');p.g('r',radius,4);
    p.s('angle','α|זווית מרכזית|central angle',0);p.by('angle','regular','regular');
    p.f('unit','S₁|S1|שטח משולש מרכזי|area of one central triangle','4^2*sind(45)/2');p.by('unit','area','regular r angle');
    p.s('area','S|שטח המתומן|octagon area',1);p.by('area','partition','regular unit');return p.end('area');
  }
  if(n===4){
    p.g('circle','A,B,C,D נמצאות על מעגל אחד|A,B,C,D are concyclic');p.g('opposite','D על הקשת AB שאינה מכילה את C|D is on the arc AB not containing C');
    p.g('C','∠ACB|C',120);p.g('c','AB|BA','6*sqrt(3)');p.s('D','∠ADB|∠BDA|D',0);p.by('D','cyclic','circle opposite C');
    p.s('r',radius,1);p.by('r','extended','circle c C');p.by('r','extended','circle c D');return p.end('D r');
  }
  if(n===5){
    p.g('reg','מצולע משוכלל חסום במעגל|A regular polygon is inscribed in the circle');
    p.g('equal','a=R|s=R|הצלע שווה לרדיוס|The polygon side equals its circumradius');
    p.f('form','2R*sin(180°/n)=R|2*sin(180°/n)=1|2Rsin(180°/n)=R');p.by('form','chord','reg equal');
    p.f('half','180°/n|מחצית הזווית המרכזית|half central angle',30);p.by('half','inverse','reg form');
    p.s('n','n|מספר הצלעות|number of sides',1);p.by('n','solve','half');p.by('n','solve','reg form');return p.end('n');
  }
  p.g('same','△ABC ו־△DBF חסומים באותו מעגל|Triangles ABC and DBF share a circumcircle');
  p.g('side','BC',6);p.g('A',A,30);p.g('D','∠BDF|∠FDB',45);
  p.s('d',diameter,0);p.by('d','extended','same side A');p.s('b','BF|FB|b',1);p.by('b','extended','same d D');return p.end('d b');
}
export function circleSpec(topic,n,q) {
  if(topic!=='circles'&&topic!=='core-circumradius')return;
  const core=topic==='core-circumradius';
  if(!core&&[1,3,4,5].includes(n)||core&&n===10)return specific(q,n);
  const sets=core?[
    ['chord',12,60],['radius',4,28],['central',6,68],['chord',9,38],['radius',5,36],['central',8,84],['chord',10,56],['radius',6,52],['central',10,100],
  ]:[
    ,['chord',10,45,true],,,,['radius',7,41],['central',12,112],['chord',12,50],['radius',8,63],['central',14,124],
  ];
  const [kind,...args]=sets[n-1];return kind==='chord'?fromChord(q,...args):fromRadius(q,...args,kind==='central');
}
