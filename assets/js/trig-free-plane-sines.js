import {proof,triangle,trig,A,B,C,a,b,c,perimeterNames} from './trig-free-plane-model.js';
const sineB=trig('sin','B','sin(∠ABC)');
function withTwoAngles(q,angleA,angleB,opposite,{station=false,mixedFirst=false}={}) {
  const p=proof(q);triangle(p,station?'△ABP|משולש ABP|triangle ABP':undefined);
  p.g('A',station?'∠PAB|A':A,angleA);p.g('B',station?'∠PBA|B':B,angleB);
  p.g('side',station?'AB|BA':a,opposite);
  p.s('C',station?'∠APB|∠BPA|P':C,0);p.by('C','angleSum','tri A B');
  const target=station?'BP|PB':c;
  p.s('other',target,1);
  const form=station?'BP/sin(A)=AB/sin(P)|BP/sin(PAB)=AB/sin(APB)':'AB/sin(C)=BC/sin(A)|c/sin(C)=a/sin(A)|BC/sin(A)=AB/sin(C)';
  p.f('form',form);p.by('form','sines','tri');
  p.by('other','sines','tri side A C');p.by('other','calculation','form side A C');
  return p.end(mixedFirst||station?'other':'C other');
}
function acute(q,angle,sideA,sideB) {
  const p=proof(q);triangle(p);p.g('A',A,angle);p.g('a',a,sideA);p.g('b',b,sideB);p.g('acute','B<90°|0<B<90°|הזווית B חדה|B is acute');
  p.s('sinB',sineB,0);p.by('sinB','sines','tri A a b');p.f('ratio','sin(B)/b=sin(A)/a|a/sin(A)=b/sin(B)|sin(B)=b*sin(A)/a');p.by('ratio','sines','tri');p.by('sinB','calculation','ratio A a b');
  p.f('B',B,'asind('+sideB+'*sind('+angle+')/'+sideA+')');p.by('B','inverse','acute sinB');p.s('C',C,1);p.by('C','angleSum','tri A B');return p.end('sinB C');
}
function allAngles(q,alpha,beta,gamma,sideA) {
  const p=proof(q);triangle(p);p.g('A',A,alpha);p.g('B',B,beta);p.g('C',C,gamma);p.g('a',a,sideA);
  p.f('diameter','D|2R|קוטר המעגל החוסם|circumdiameter',sideA+'/sind('+alpha+')');
  p.by('diameter','extended','tri a A');p.by('b','extended','tri diameter B');p.by('c','extended','tri diameter C');
  p.s('b',b,0);p.by('b','sines','tri a A B');p.f('c',c,sideA+'*sind('+gamma+')/sind('+alpha+')');p.by('c','sines','tri a A C');
  p.s('P',perimeterNames,1);p.by('P','perimeter','a b c');return p.end('b P');
}
function ambiguous(q,n) {
  const p=proof(q);p.g('setup','מחפשים משולש ABC|ABC is a candidate triangle');p.g('A',A,30);
  if(n===3){
    p.g('a',a,6);p.g('b',b,'6*sqrt(2)');p.f('sinB',sineB,'sqrt(2)/2');p.by('sinB','sines','setup A a b');
    p.f('firstB','B₁|B1',45);p.f('secondB','B₂|B2',135);p.by('firstB','sineCases','setup sinB');p.by('secondB','sineCases','setup sinB');
    p.f('firstC','C₁|C1',105);p.f('secondC','C₂|C2',15);p.by('firstC','angleSum','setup A firstB');p.by('secondC','angleSum','setup A secondB');
    p.s('first','(B₁,C₁)|(B1,C1)|זוג הזוויות כאשר B חדה|acute B case',1);p.s('second','(B₂,C₂)|(B2,C2)|זוג הזוויות כאשר B קהה|obtuse B case',2);
    p.by('first','angleSum','setup A firstB');p.by('second','angleSum','setup A secondB');
    p.by('first','calculation','firstB firstC');p.by('second','calculation','secondB secondC');
    p.s('count','n|מספר משולשים|number of triangles',0);p.by('count','sineCases','setup A sinB');p.by('count','sineCases','first second sinB');return p.end('count first second');
  }
  if(n===5){
    p.g('b',b,10);p.g('positive','a>0');p.f('h','h|גובה|altitude',5);p.by('h','sine','setup A b');
    p.f('sine','sin(B)=5/a|a*sin(B)=5');p.by('sine','sines','setup A b');
    for(const [key,aliases]of [
      ['none','n=0 ⇔ 0<a<5|אין משולש כאשר 0<a<5|No triangle for 0<a<5'],
      ['one','n=1 ⇔ a=5 or a≥10|משולש אחד כאשר a=5 או a≥10|One triangle for a=5 or a≥10'],
      ['two','n=2 ⇔ 5<a<10|שני משולשים כאשר 5<a<10|Two triangles for 5<a<10'],
    ]){
      p.f(key,aliases);p.by(key,'sineCases','setup positive h b A');p.by(key,'sineCases','setup positive sine b A');
    }
    return p.end('none one two');
  }
  p.g('a',a,4);p.g('b',b,10);p.s('sinB',sineB,0);p.by('sinB','sines','setup A a b');
  p.s('count','n|מספר משולשים|number of triangles',1);p.by('count','sineRange','sinB');return p.end('sinB count');
}
export function sinesSpec(topic,n,q) {
  if(topic!=='core-sines'&&topic!=='sine-rule')return;
  if(topic==='sine-rule'&&n===4){
    const p=proof(q);triangle(p);p.g('A',A,30);p.g('B',B,60);p.g('C',C,90);p.g('per',perimeterNames,'9+3*sqrt(3)');
    p.f('ratio','a:b:c=1:√3:2|BC:AC:AB=1:√3:2|a:b:c=1:sqrt(3):2');p.by('ratio','sines','tri A B C');
    p.f('k','k|a|BC',3);p.by('k','solve','ratio per');p.s('sides','(a,b,c)|(BC,AC,AB)|אורכי הצלעות|side lengths',1);
    p.by('sides','calculation','k ratio');p.by('sides','solve','ratio per');return p.end('sides');
  }
  if(topic==='sine-rule'&&(n===3||n===5)||topic==='core-sines'&&n===10)return ambiguous(q,n);
  if(topic==='sine-rule'&&n===1)return withTwoAngles(q,45,75,8,{mixedFirst:true});
  if(topic==='sine-rule'&&n===2)return withTwoAngles(q,45,105,80,{station:true});
  const data=topic==='core-sines'?[
    ['aa',30,105,10],['aa',32,71,7],['ssa',28,12,9],['aaa',42,56,82,12],['aa',35,72,8],['ssa',36,13,10],['aaa',43,57,80,13],['aa',38,73,9],['ssa',52,14,11],
  ]:[
    ,,,,,['aa',41,74,10],['ssa',41,15,12],['aaa',45,59,76,15],['aa',44,75,11],['ssa',63,16,13],
  ];
  const [kind,...args]=data[n-1];return ({aa:withTwoAngles,ssa:acute,aaa:allAngles})[kind](q,...args);
}
