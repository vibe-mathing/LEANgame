// Applications of the five-unit list that the original proof table did not cover.
// Capital letters in the patterns are point variables. Incidence and order are
// checked separately from metric premises, which must come from cited rows.
export const applications = {};
function rule(id, goal, refs = [], position = []) {
  (applications[id] ||= []).push({ goal, refs, position });
}
const triangle = ['tri ABC'];
const mid = 'BH=HC',
  bis = '∢BAH=∢HAC',
  alt = 'AH⊥BC';
rule('par_dist_const', 'AH=BK', ['AB∥HK', 'AH⊥HK', 'BK⊥HK']);
rule('medians_concur', 'התיכונים של △ABC נחתכים בנקודה אחת', [], triangle);
rule(
  'medians_concur',
  'G על הישר CF',
  ['BD=DC', 'AE=EC', 'AF=FB', 'G על הישר AD', 'G על הישר BE'],
  ['tri ABC', 'between BDC', 'between AEC', 'between AFB'],
);
rule('median_area', 'S△ABH=S△AHC', [mid], ['tri ABC', 'between BHC']);
rule(
  'centroid_ratio',
  'AG=2GH',
  [mid, 'AE=EC'],
  ['tri ABC', 'between BHC', 'between AEC', 'between AGH', 'between BGE'],
);
for (const [id, x, y] of [
  ['bis_alt_iso', bis, alt],
  ['bis_med_iso', bis, mid],
  ['alt_med_iso', alt, mid],
])
  rule(id, 'AB=AC', [x, y], ['tri ABC', 'between BHC']);
rule('HL', '△ABC≅△DEF', ['∢ACB=90', '∢DFE=90', 'AB=DE', 'AC=DF'], ['tri ABC', 'tri DEF']);
rule('HL', '△ABC≅△DEF', ['∢ACB=90', '∢DFE=90', 'AB=DE', 'BC=EF'], ['tri ABC', 'tri DEF']);
rule('median_half_right', '∢BAC=90', [mid, 'AH=BC/2'], ['tri ABC', 'between BHC']);
rule('leg_half_30', '∢ABC=30', ['∢ACB=90', 'AC=AB/2'], triangle);
rule('quad_angle_sum', '∢DAB+∢ABC+∢BCD+∢CDA=360', [], ['convex ABCD']);
rule('kite_side_angles', '∢ABC=∢ADC', ['ABCD דלתון']);
rule('iso_trap_angles', '∢DAB=∢ABC', ['ABCD טרפז שווה שוקיים']);
rule('iso_trap_angles', '∢ADC=∢BCD', ['ABCD טרפז שווה שוקיים']);
rule('iso_trap_diag', 'AC=BD', ['ABCD טרפז שווה שוקיים']);
rule('trap_angles_iso', 'ABCD טרפז שווה שוקיים', ['ABCD טרפז', '∢DAB=∢ABC']);
rule('trap_diag_iso', 'ABCD טרפז שווה שוקיים', ['ABCD טרפז', 'AC=BD']);
rule('par_eq_pg', 'ABCD מקבילית', ['AB∥DC', 'AB=DC'], ['convex ABCD']);
for (const goal of ['ABCD טרפז שווה שוקיים', 'AD=BC']) {
  rule('cyclic_trap_iso', goal, ['ABCD טרפז', 'ABCD חסום במעגל'], ['convex ABCD']);
  rule('cyclic_trap_iso', goal, ['ABCD טרפז'], ['convex ABCD', 'circle OABCD']);
}
rule('parallel_tangents_diameter', 'AB קוטר במעגל שמרכזו O',
  ['PA משיק למעגל שמרכזו O', 'QB משיק למעגל שמרכזו O', 'PA∥QB'], ['circle OAB']);
rule('parallel_tangents_diameter', 'AB קוטר במעגל שמרכזו O',
  ['PA משיק למעגל שמרכזו O', 'PA∥QB'], ['circle OAB', 'tangent QBO']);
rule('parallel_tangents_diameter', 'AB קוטר במעגל שמרכזו O',
  ['PA∥QB'], ['circle OAB', 'tangent PAO', 'tangent QBO']);
rule('diag_pg', 'ABCD מקבילית', ['AO=OC', 'BO=OD'], ['convex ABCD', 'between AOC', 'between BOD']);
rule('opp_angles_pg', 'ABCD מקבילית', ['∢ABC=∢CDA', '∢DAB=∢BCD'], ['convex ABCD']);
rule('pg_adj_angles', '∢DAB+∢ABC=180', ['ABCD מקבילית']);
rule('adj_angles_pg', 'ABCD מקבילית', ['∢DAB+∢ABC=180', '∢ABC+∢BCD=180'], ['convex ABCD']);
rule('pg_eq_diag_rect', 'ABCD מלבן', ['ABCD מקבילית', 'AC=BD']);
rule('pg_right_rect', 'ABCD מלבן', ['ABCD מקבילית', '∢DAB=90']);
rule('rh_diag_bisect', '∢DAC=∢CAB', ['ABCD מעוין']);
rule('rh_diag_perp', 'AC⊥BD', ['ABCD מעוין']);
rule('rh_diag_perp', '∢AMB=90', ['ABCD מעוין'], ['between AMC', 'between BMD']);
rule('rh_diag_perp', '∢AMB=90', ['ABCD ריבוע'], ['between AMC', 'between BMD']);
rule('pg_bisect_rh', 'ABCD מעוין', ['ABCD מקבילית', '∢DAC=∢CAB']);
rule('pg_perp_rh', 'ABCD מעוין', ['ABCD מקבילית', 'AC⊥BD']);
rule('pg_adj_eq_rh', 'ABCD מעוין', ['ABCD מקבילית', 'AB=BC']);
rule('rh_eq_diag_sq', 'ABCD ריבוע', ['ABCD מעוין', 'AC=BD']);
rule('rect_adj_eq_sq', 'ABCD ריבוע', ['ABCD מלבן', 'AB=BC']);
const cut = ['tri ABC', 'between ADB', 'between AEC'];
rule('mid_par_bisects', 'AE=EC', ['AD=DB', 'DE∥BC'], cut);
rule('par_half_midseg', 'AE=EC', ['DE=BC/2', 'DE∥BC'], cut);
const trapCut = ['between AMD', 'between BNC'];
rule('trap_mid_par_bisects', 'BN=NC', ['ABCD טרפז', 'AM=MD', 'MN∥AB'], trapCut);
rule('trap_seg_midseg', 'BN=NC', ['ABCD טרפז', 'MN∥AB', '2MN=AB+DC'], trapCut);
const sim = '△ABC∼△DEF',
  simLines = ['tri ABC', 'tri DEF', 'line BHC', 'line EKF'];
rule('sim_altitudes', 'AH/DK=AB/DE', [sim, 'AH⊥BC', 'DK⊥EF'], simLines);
rule('sim_bisectors', 'AH/DK=AB/DE', [sim, bis, '∢EDK=∢KDF'], ['between BHC', 'between EKF']);
rule('sim_medians', 'AH/DK=AB/DE', [sim, mid, 'EK=KF'], ['between BHC', 'between EKF']);
rule('sim_perimeters', 'P_ABC/P_DEF=AB/DE', [sim]);
rule('sim_circumradii', 'OA/PD=AB/DE', [sim], ['circle OABC', 'circle PDEF']);
rule(
  'sim_inradii',
  'OH/PK=AB/DE',
  [sim, 'O מרכז המעגל החסום במשולש ABC', 'P מרכז המעגל החסום במשולש DEF', 'OH⊥BC', 'PK⊥EF'],
  simLines,
);
for (const result of ['AD/AB=AE/AC', 'DE/BC=AD/AB', 'DE/BC=AE/AC', 'AD/DB=AE/EC'])
  rule('thales_ext', result, ['DE∥BC'], ['tri ABC', 'line ADB', 'line AEC', 'tri ADE']);
rule('thales_conv', 'DE∥BC', ['AD/AB=AE/AC'], ['tri ABC', 'ray ADB', 'ray AEC']);
rule('thales_conv', 'DE∥BC', ['AD/DB=AE/EC'], cut);
rule('bisector_thm_conv', bis, ['BH/HC=AB/AC'], ['tri ABC', 'between BHC']);
const angleFeet = ['tri ABC', 'insideAngle BAPC', 'line ABH', 'line ACK'];
for (const id of ['bisector_locus', 'on_bisector_equidist'])
  rule(id, 'PH=PK', ['∢BAP=∢PAC', 'PH⊥AB', 'PK⊥AC'], angleFeet);
for (const id of ['bisector_locus', 'equidist_on_bisector'])
  rule(id, '∢BAP=∢PAC', ['PH=PK', 'PH⊥AB', 'PK⊥AC'], angleFeet);
rule('bisectors_concur', 'חוצי הזוויות של △ABC נחתכים במרכז המעגל החסום', [], triangle);
rule('bisectors_concur', '∢ACO=∢OCB', ['∢BAO=∢OAC', '∢ABO=∢OBC'], ['tri ABC', 'insideTriangle OABC']);
rule(
  'bisectors_concur',
  'O מרכז המעגל החסום במשולש ABC',
  ['∢BAO=∢OAC', '∢ABO=∢OBC'],
  ['tri ABC', 'insideTriangle OABC'],
);
rule('incircle_exists', 'במשולש ABC אפשר לחסום מעגל', [], triangle);
rule('on_perp_bis_equidist', 'PA=PB', ['AH=HB', 'PH⊥AB'], ['between AHB']);
rule('on_perp_bis_equidist', 'PA=PB', ['P על האנך האמצעי לקטע AB']);
rule('equidist_on_perp_bis', 'P על האנך האמצעי לקטע AB', ['PA=PB']);
rule('equidist_on_perp_bis', 'PH⊥AB', ['PA=PB', 'AH=HB'], ['between AHB']);
rule('circumcircle_exists', 'אפשר לחסום את המשולש ABC במעגל', [], triangle);
rule('perp_bis_concur', 'האנכים האמצעיים של △ABC נחתכים במרכז המעגל החוסם', [], triangle);
rule(
  'perp_bis_concur',
  'O על האנך האמצעי לקטע BC',
  ['O על האנך האמצעי לקטע AB', 'O על האנך האמצעי לקטע AC'],
  triangle,
);
rule('perp_bis_concur', 'O מרכז המעגל החוסם את המשולש ABC', ['OA=OB', 'OA=OC'], triangle);
rule('altitudes_concur', 'הגבהים של △ABC נחתכים בנקודה אחת', [], triangle);
rule('altitudes_concur', 'CH⊥AB', ['AH⊥BC', 'BH⊥AC'], triangle);
rule('circle_3pts', 'דרך ABC עובר מעגל יחיד', [], triangle);
rule('cyclic_quad', 'ABCD חסום במעגל', ['∢ABC+∢CDA=180'], ['convex ABCD']);
rule('cyclic_quad', 'ABCD חסום במעגל', ['∢ABC=90', '∢CDA=90'], ['convex ABCD']);
rule('tangential_quad', 'AB+CD=AD+BC', ['ABCD חוסם מעגל'], ['convex ABCD']);
rule('tangential_quad', 'ABCD חוסם מעגל', ['AB+CD=AD+BC'], ['convex ABCD']);
rule('perp_tangent', 'AT משיק למעגל שמרכזו O', ['AT⊥OT'], ['circle OT']);
rule('perp_tangent', 'AT משיק למעגל שמרכזו O', ['∢OTA=90'], ['circle OT']);
rule('perp_tangent', 'AT משיק למעגל שמרכזו O', ['TB קוטר במעגל שמרכזו O', 'AT⊥TB'], ['circle OTB']);
rule('perp_tangent', 'AT משיק למעגל שמרכזו O', ['BT קוטר במעגל שמרכזו O', 'AT⊥TB'], ['circle OTB']);
rule('tangents_bisect', '∢APO=∢OPB', [], ['tangent PAO', 'tangent PBO']);
rule('circle_3pts', 'D על המעגל החוסם את המשולש ABC', ['ABCD חסום במעגל'], triangle);
rule(
  'circle_3pts',
  'D על המעגל החוסם את המשולש ABC',
  ['ABCD חסום במעגל', 'דרך ABC עובר מעגל יחיד'],
  triangle,
);
rule('circle_3pts', 'D על המעגל החוסם את המשולש ABC', [], ['tri ABC', 'circle OABCD']);
rule('circle_3pts', 'O מרכז המעגל החוסם את המשולש ABC', [], ['tri ABC', 'circle OABC']);
rule('circle_3pts', 'OD=OA', ['ABCD חסום במעגל', 'O מרכז המעגל החוסם את המשולש ABC'], triangle);
rule('circle_3pts', 'OD=OA', ['ABCD חסום במעגל'], ['tri ABC', 'circle OABC']);
for (const [id, premise, goal] of [
  ['central_arcs', '∢AOB=∢COD', '⌒AB=⌒CD'],
  ['central_arcs', '⌒AB=⌒CD', '∢AOB=∢COD'],
  ['central_chords', '∢AOB=∢COD', 'AB=CD'],
  ['central_chords', 'AB=CD', '∢AOB=∢COD'],
  ['arcs_chords', '⌒AB=⌒CD', 'AB=CD'],
  ['arcs_chords', 'AB=CD', '⌒AB=⌒CD'],
])
  rule(id, goal, [premise], ['circle OABCD']);
const chordFeet = ['circle OABCD', 'line AHB', 'line CKD'];
rule('chords_equidist', 'OH=OK', ['AB=CD', 'OH⊥AB', 'OK⊥CD'], chordFeet);
rule('equidist_chords', 'AB=CD', ['OH=OK', 'OH⊥AB', 'OK⊥CD'], chordFeet);
for (const goal of ['AH=HB', '∢AOH=∢HOB'])
  rule('center_perp_chord', goal, ['OH⊥AB'], ['circle OAB', 'between AHB']);
rule('center_perp_chord', '⌒AK=⌒KB', ['OH⊥AB'], ['circle OABK', 'between AHB', 'line OHK']);
rule('center_mid_chord_perp', 'OH⊥AB', ['AH=HB'], ['circle OAB', 'between AHB']);
rule('eq_inscribed_arcs', 'AB=CD', ['∢AVB=∢CWD'], ['circle OABCDVW']);
rule('eq_inscribed_arcs', '⌒AB=⌒CD', ['∢AVB=∢CWD'], ['circle OABCDVW']);
rule('eq_arcs_inscribed', '∢AVB=∢CWD', ['⌒AB=⌒CD'], ['circle OABCDVW', 'sameArcKind ABVCDWO']);
rule('right_inscribed_diameter', 'AB=2OA', ['∢AVB=90'], ['circle OABV']);
// Both right-angle vertices lie on the unique circle with diameter AB.
rule('right_inscribed_diameter', 'ABCD חסום במעגל', ['∢ACB=90', '∢ADB=90'], ['convex ABCD']);
rule('right_inscribed_diameter', 'AB=2OV', ['∢AVB=90'], ['circle OABV']);
rule('right_inscribed_diameter', 'AB=2OX', ['∢AVB=90'], ['circle OABVX']);
