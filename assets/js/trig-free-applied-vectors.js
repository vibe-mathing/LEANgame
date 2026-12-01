import { eq, statement, answer, degrees, because, rule, proof, dot, dotAngle, norm, calc, angleNames } from './trig-free-applied-common.js';

const dotNames = ['u·v','v·u','u*v','v*u','dot(u,v)','מכפלה סקלרית','dot product'];
const lengths = name => ['|'+name+'|','‖'+name+'‖','norm('+name+')','אורך '+name,'length of '+name];
const coordinate = (key, components) => statement(key,key+'=('+components.join(',')+')');
const perpendicular = because('וקטורים מאונכים אם ורק אם מכפלתם הסקלרית אפס','Orthogonal vectors have zero dot product and conversely');
const inverseCos = because('פונקציית הקוסינוס ההפוכה','Inverse cosine');
const coordinateAngle = because('נוסחת הזווית בין וקטורים לפי רכיביהם','Angle between vectors from their components');

function vectorsFromCoordinates(u,v,classify=false) {
  const sq = coords => coords.reduce((sum,n)=>sum+n*n,0);
  const product = u.reduce((sum,n,i)=>sum+n*v[i],0);
  const facts = [answer('dot',0,dotNames),eq('nu',lengths('u'),`sqrt(${sq(u)})`),
    eq('nv',lengths('v'),`sqrt(${sq(v)})`),
    eq('cos',['cos θ','cos α','cos(theta)','cos(angle)'],`${product}/sqrt(${sq(u)*sq(v)})`),
    degrees(answer('angle',1,[...angleNames,'∠(u,v)','angle(u,v)','הזווית בין הווקטורים']))];
  const rules = [rule('dot',dot,'u','v'),rule('nu',norm,'u'),rule('nv',norm,'v'),
    rule('cos',dotAngle,'dot','nu','nv'),rule('angle',inverseCos,'cos'),
    rule('angle',dotAngle,'dot','nu','nv'),rule('angle',coordinateAngle,'u','v')];
  if (u.length===2 && u[0]===1 && u[1]===0 && v[0]>0 && v[1]>0) {
    facts.push(eq('tan',['tan θ','tan α','tan(theta)'],`${v[1]}/${v[0]}`));
    rules.push(rule('tan',because('שיפוע הווקטור ביחס לציר x החיובי','Slope relative to the positive x-axis'),'u','v'),
      rule('angle',because('פונקציית הטנגנס ההפוכה','Inverse tangent'),'tan'));
  }
  if (classify) {
    facts.push(answer('acute',2,['סוג הזווית','angle type'],['הזווית חדה','The angle is acute','θ<90°','0<θ<90°','α<90°']));
    rules.push(rule('acute',because('סימן המכפלה הסקלרית','Sign of the dot product'),'dot'),
      rule('acute',because('סימן הקוסינוס','Sign of cosine'),'cos'),
      rule('acute',because('הגדרת זווית חדה','Definition of an acute angle'),'angle'));
  }
  return proof([coordinate('u',u),coordinate('v',v)],facts,classify?['angle','acute']:['dot','angle'],rules);
}

function parameter(a,b,c) {
  return proof([coordinate('u',[a,1]),coordinate('v',[b,'t']),coordinate('w',[b,c]),
    statement('perp','u ⟂ v','u⊥v','u ו־v מאונכים','u and v are perpendicular')],[
    eq('zero',dotNames,0),statement('linear',`${a*b}+t=0`,`${a}*${b}+t=0`,`t+${a*b}=0`),
    answer('t',0,['t','הפרמטר','parameter']),answer('uw',1,['u·w','w·u','u*w','dot(u,w)']),
  ],['t','uw'],[rule('zero',perpendicular,'perp'),rule('linear',dot,'zero','u','v'),
    rule('t',calc,'linear'),rule('t',dot,'zero','u','v'),
    rule('t',perpendicular,'perp','u','v'),rule('uw',dot,'u','w')]);
}

function scaled(u,v,angle) {
  return proof([eq('u',lengths('u'),u),eq('v',lengths('v'),v),degrees(eq('angle',angleNames,angle)),
    statement('scale','u החדש הוא 3u','u′=3u','u2=3u','The new vector is 3u')],
  [answer('dot',0,dotNames),eq('newLength',['|3u|','|u′|','אורך הווקטור החדש','scaled length'],3*u),
    answer('scaled',1,['(3u)·v','3u·v','u′·v','המכפלה החדשה','scaled dot product'])],
  ['dot','scaled'],[rule('dot',dotAngle,'u','v','angle'),
    rule('newLength',because('אורך כפולה סקלרית','Length of a scalar multiple'),'u','scale'),
    rule('scaled',because('לינאריות המכפלה הסקלרית','Linearity of the dot product'),'dot','scale'),
    rule('scaled',dotAngle,'newLength','v','angle','scale')]);
}

function triangleVectors() {
  const oa = ['OA=(2,3)','וקטור OA=(2,3)','vector OA=(2,3)'];
  const ob = ['OB=(-6,4)','וקטור OB=(-6,4)','vector OB=(-6,4)'];
  const direction = because('רכיבי וקטור הם הפרש שיעורי נקודות הקצה','Vector components are coordinate differences');
  return proof([coordinate('O',[0,0]),coordinate('A',[2,3]),coordinate('B',[-6,4])],[
    statement('oa',...oa),statement('ob',...ob),answer('dot',0,['OA·OB','OB·OA','dot(OA,OB)',...dotNames]),
    statement('perp','OA⊥OB','OA ⟂ OB','OA ו־OB מאונכים','OA and OB are perpendicular'),
    degrees(answer('angle',1,['∠AOB','∠BOA',...angleNames]))],['dot','angle'],[
    rule('oa',direction,'O','A'),rule('ob',direction,'O','B'),rule('dot',dot,'oa','ob'),
    rule('dot',dot,'O','A','B'),rule('perp',perpendicular,'dot'),rule('angle',perpendicular,'dot'),
    rule('angle',because('הגדרת מאונכות','Definition of perpendicularity'),'perp'),
    rule('angle',coordinateAngle,'O','A','B')]);
}

export function vectorSpec(id) {
  if (id==='space-4') return vectorsFromCoordinates([1,2,2],[2,-1,2],true);
  if (id==='core-vectors') return vectorsFromCoordinates([1,1,0],[0,1,1]);
  if (id==='core-vectors-10') return triangleVectors();
  const pairs = {'core-vectors-2':[2,3],'core-vectors-5':[3,4],'core-vectors-8':[4,5]};
  const parameters = {'core-vectors-3':[2,3,4],'core-vectors-6':[3,4,5],'core-vectors-9':[4,5,6]};
  if (Object.hasOwn(pairs,id)) return vectorsFromCoordinates([1,0],pairs[id]);
  if (Object.hasOwn(parameters,id)) return parameter(...parameters[id]);
  if (id==='core-vectors-4') return scaled(2,3,60);
  if (id==='core-vectors-7') return scaled(3,4,90);
}
