// Fixed school theorems for proof certificates. Metric hypotheses are proof rows.
import { applications } from './listed-rules.js';

export const curriculumPatterns = Object.fromEntries(Object.entries(applications).map(([id, rules]) => [id, [...rules]]));
function add(id, goal, refs = [], position = []) {
  (curriculumPatterns[id] ||= []).push({goal, refs, position});
}
const tri = ['tri ABC'], triangles = [...tri, 'tri DEF'];
const parallel = 'AB∥CD', cut = [...tri, 'between ADB', 'between AEC'];
const right = '∢ACB=90', pyth = 'AC²+BC²=AB²';
const eq = 'AB=AC', base = '∢ABC=∢BCA', mid = 'BH=HC', alt = 'AH⊥BC', bis = '∢BAH=∢HAC';
const congruent = '△ABC≅△DEF', similar = '△ABC∼△DEF';
const quad = 'ABCD מקבילית';
add('adj_angles','∢AVC+∢CVB=180',[],['between AVB','tri AVC']);
add('vert_angles','∢AVC=∢BVD',[],['between AVB','between CVD','tri AVC']);
for (const [forward, reverse, claim, position] of [
  ['alt_angles','alt_par','∢ABC=∢BCD',['oppositeSide BCAD']],
  ['corr_angles','corr_par','∢ABC=∢DCE',['sameSide BCAD','between BCE']],
  ['cointerior','coint_par','∢ABC+∢BCD=180',['sameSide BCAD']],
]) {
  add(forward,claim,[parallel],position);
  add(reverse,parallel,[claim],position);
}
add('tri_sum','∢ABC+∢BCA+∢CAB=180',[],tri);
add('ext_angle','∢ACD=∢CAB+∢ABC',[],[...tri,'between BCD']);
add('tri_ineq','AB+BC>AC',[],tri);
add('side_angle','∢ABC>∢BCA',['AC>AB'],tri);
add('angle_side','AC>AB',['∢ABC>∢BCA'],tri);
add('SAS',congruent,['AB=DE','∢ABC=∢DEF','BC=EF'],triangles);
add('ASA',congruent,['∢ABC=∢DEF','AB=DE','∢BAC=∢EDF'],triangles);
add('SSS',congruent,['AB=DE','BC=EF','AC=DF'],triangles);
add('SSA',congruent,['AB=DE','BC=EF','∢ACB=∢DFE','AB>BC'],triangles);
// With equal right angles the opposite sides are hypotenuses. Their
// comparison with the legs follows without measuring the drawing.
add('SSA',congruent,['AB=DE','BC=EF','∢ACB=90','∢DFE=90'],triangles);
add('SSA','△ABC≅△ADC',['∢ABC=90','∢ADC=90','AB=AD'],['tri ABC','tri ADC']);
add('iso_base',base,[eq],tri);
add('iso_converse',eq,[base],tri);
for (const a of [mid,alt,bis]) for (const b of [mid,alt,bis])
  if (a !== b) add('iso_median',a,[eq,b],[...tri,'between BHC']);
add('pythagoras',pyth,[right],tri);
add('pyth_conv',right,[pyth],tri);
add('median_hyp','2CH=AB',[right,'AH=HB'],[...tri,'between AHB']);
add('median_hyp','CH=AH',[right,'AH=HB'],[...tri,'between AHB']);
add('tri_30','2BC=AB',[right,'∢BAC=30'],tri);
for (const goal of ['AC⊥BD','∢BAC=∢CAD','∢BCA=∢ACD'])
  add('kite_diag',goal,['ABCD דלתון']);
add('kite_diag','BO=OD',['ABCD דלתון'],['between AOC','between BOD']);
for (const shape of [quad,'ABCD מלבן','ABCD מעוין','ABCD ריבוע']) {
  add('para_sides','AB=DC',[shape]);
  add('para_angles','∢ABC=∢CDA',[shape]);
  add('para_diag','AO=OC',[shape],['between AOC','between BOD']);
}
add('para_test',quad,['AB=DC','AD=BC'],['convex ABCD']);
for (const shape of ['ABCD מלבן','ABCD ריבוע']) add('rect_diag','AC=BD',[shape]);
for (const goal of ['2DE=BC','DE∥BC']) add('midseg_tri',goal,['AD=DB','AE=EC'],cut);
for (const shape of ['ABCD טרפז','ABCD טרפז שווה שוקיים',parallel])
  for (const goal of ['2EF=AB+DC','EF∥AB','EF∥DC'])
    add('midseg_trap',goal,[shape,'AE=ED','BF=FC'],['convex ABCD','between AED','between BFC']);
add('sim_aa',similar,['∢BAC=∢EDF','∢ABC=∢DEF'],triangles);
add('sim_sas',similar,['AB/DE=BC/EF','∢ABC=∢DEF'],triangles);
add('sim_sss',similar,['AB/DE=BC/EF','BC/EF=AC/DF'],triangles);
add('sim_area','S△ABC/S△DEF=AB²/DE²',[similar],triangles);
for (const goal of ['AD/DB=AE/EC','AD/AB=AE/AC','DE/BC=AD/AB'])
  add('thales',goal,['DE∥BC'],cut);
add('bis_ratio','BH/HC=AB/AC',[bis],[...tri,'between BHC']);
add('inscribed_central','2∢ACB=∢AOB',[],['circle OABC','sameSide ABCO']);
add('inscribed_same','∢ACB=∢ADB',[],['circle OABCD','sameSide ABCD']);
add('inscribed_same','∢BAC=∢BDC',['ABCD חסום במעגל'],['convex ABCD']);
add('semicircle',right,[],['circle OABC','between AOB']);
add('tangent_radius','OT⊥TP',[],['tangent PTO']);
add('tangent_radius','∢OTP=90',[],['tangent PTO']);
add('tangent_chord','∢PTX=∢TYX',[],['tangent PTO','circle OTXY','oppositeSide TXPY']);
add('tangents_eq','PA=PB',[],['tangent PAO','tangent PBO']);
add('cyclic_quad','∢ABC+∢CDA=180',['ABCD חסום במעגל'],['convex ABCD']);
add('cyclic_quad','∢ABC+∢CDA=180',[],['circle OABCD','convex ABCD']);
// Definitions and intermediate facts may themselves be cited by a listed rule.
// These patterns do not add new entries to the Ministry catalog.
add('segment_add','AB+BC=AC',[],['between ABC']);
for(const angle of ['∢ABC','∢BCA','∢CAB']){
  add('equi_angles',angle+'=60',['AB=BC','BC=CA'],tri);
  add('equi_angles',angle+'=60',['△ABC שווה צלעות'],tri);
}
add('area_split','S△ABC=S△ABD+S△ADC',[],['tri ABC','between BDC']);
add('quad_area','S□ABCD=S△ABC+S△ACD',[],['convex ABCD']);
add('angle_add','∢ABD+∢DBC=∢ABC',[],['tri ABC','insideAngle ABDC']);
add('straight_angle','∢ABC=180',[],['between ABC']);
add('perp_def','∢ABC=90',['AB⊥BC'],['tri ABC']);
add('perp_def','AB⊥BC',['∢ABC=90'],['tri ABC']);
add('para_def',quad,['AB∥DC','AD∥BC'],['convex ABCD']);
for(const shape of [quad,'ABCD מלבן','ABCD מעוין','ABCD ריבוע']){
  for(const id of ['para_def','quad_props'])add(id,'AB∥DC',[shape]);
  add('quad_props','AB=DC',[shape]);
  if(shape!==quad)add('quad_props',quad,[shape]);
}
for(const shape of ['ABCD מלבן','ABCD ריבוע']){
  add('quad_props','∢ABC=90',[shape]);add('quad_props','AB⊥BC',[shape]);
}
for(const shape of ['ABCD מעוין','ABCD ריבוע']){
  add('rh_diag_bisect','∢BAC=∢CAD',[shape]);
  add('quad_props','AB=BC',[shape]);
}
add('quad_test','ABCD מלבן',[quad,'∢ABC=90']);
add('quad_test','ABCD מלבן',[quad,'AB⊥BC']);
add('quad_test','ABCD מלבן',['∢DAB=90','∢ABC=90','∢BCD=90','∢CDA=90'],['convex ABCD']);
add('quad_props','AD=BC',['ABCD טרפז שווה שוקיים']);
add('kite_diag','∢AOB=90',['ABCD דלתון'],['between AOC','between BOD']);
add('sim_parts','∢ABC=∢DEF',[similar],triangles);
add('sim_parts','AB/DE=BC/EF',[similar],triangles);
add('cpct_angle','∢ABC=∢DEF',[congruent],triangles);
add('cpct_side','AB=DE',[congruent],triangles);
add('sim_aa',similar,['∢BAC=∢EDF','∢ABC=90','∢DEF=90'],triangles);
add('sim_aa','△ABC∼△ACD',['∢ACB=∢ADC'],['tri ABC','tri ACD','ray ABD']);
add('iso_median',mid,[eq,'∢AHB=90'],[...tri,'between BHC']);
add('iso_median',bis,[eq,'∢AHB=90'],[...tri,'between BHC']);
add('iso_median','∢AHB=90',[eq,mid],[...tri,'between BHC']);
add('iso_median','∢AHB=90',[eq,bis],[...tri,'between BHC']);
add('tangent_radius','∢ATP=90',[],['tangent PTO','line ATO','tri ATP']);
add('tangent_chord','2∢PTX=∢TOX',[],['tangent PTO','circle OTX','sameSide OTPX']);
// The parser accepts polygons of three to twenty-six named vertices.
for (let n=3; n<=26; n++) {
  const vertices = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0,n);
  const angles = [...vertices].map((v,i) => '∢'+vertices[(i+n-1)%n]+v+vertices[(i+1)%n]);
  const position = ['polygon '+vertices];
  add('polygon_angle_sum',angles.join('+')+'='+180*(n-2),[],position);
  add('regular_incircle','אפשר לחסום מעגל במצולע '+vertices,['המצולע '+vertices+' משוכלל'],position);
  add('regular_circumcircle','אפשר לחסום את המצולע '+vertices+' במעגל',['המצולע '+vertices+' משוכלל'],position);
}
