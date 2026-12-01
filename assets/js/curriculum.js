// Where the geometry game sits in the Ministry of Education's new curriculum (3, 4 and 5
// study units), and what is left out of the תשפ"ז (2026–27) Bagrut. Read in the toolbox,
// on the stage cards and on the home page. The summaries this is built from are in
// `high school/תוכנית הלימודים החדשה/` (outside this repo).
//
// Sources:
// - The list of 106 geometry theorems with where each is taught (5 units, grade 10
//   curriculum, appendix 3), and the 4- and 5-unit curricula.
// - "הנושאים שלא יילמדו בתשפ"ז" (topics not taught or examined in 2026–27).
// - "עקרונות והנחיות לבדיקת בגרות תשפ"ז", p. 7: at 4 and 5 units a student may cite any
//   theorem of the curriculum or of the middle-school summary, and need not write
//   "every segment equals itself" or the addition rules.
// - "תמצית הנלמד בגאומטריה בחט"ב" (2015): the middle-school theorems, among them SSA
//   (the fourth congruence theorem) and hypotenuse-leg.

import {citableGeometry, geometryList, appendixLabel} from './geometry-list.js';
import {sheetByReason} from './sheet-formulas.js';
import {listedReasonId} from './listed-checker.js';
import {practiceReasons} from '../../curriculum/reasons.js';
export const LEVELS = [3, 4, 5];
export const MINISTRY = {
  page: 'https://pop.education.gov.il/tchumey_daat/matmatika/chativa-elyona/teaching-mathematics/new-curriculum/',
  notTaught: 'https://meyda.education.gov.il/files/Pop/0files/matmatika/Chativa-Elyona/mafmar/Topics-not-be-taught-in-Tashpaz.pdf',
  examRules: 'https://meyda.education.gov.il/files/Pop/0files/matmatika/Chativa-Elyona/mafmar/exams-time.pdf',
  grading: 'https://meyda.education.gov.il/files/Pop/0files/matmatika/Chativa-Elyona/ekronot-anhayot-bdika-bagrut.pdf',
  middleSchool: 'https://meyda.education.gov.il/files/Mazkirut_Pedagogit/matematika/geo_hatab_2015.pdf',
};

// ---------------------------------------------------------------- reasons
// lv: the levels whose curriculum has the reason. At 4 and 5 units it may be cited without
//   proof; at 3 units there are no formal proofs, and it is a fact used in calculations.
// ms: in the middle-school summary, so citable at 4 and 5 units from the start.
// out: levels where it is not examined in תשפ"ז.
// practice: levels where it is learned only as an exercise: proved each time, never cited.
// aux: levels where it is not on the list but follows in a line or two; the exam wants that line.
// opt: the Bagrut does not ask for this reason in writing (the game still needs the row).
const C = (lv, more = {}) => ({ lv, ...more });
const ALL = [3, 4, 5];
const HS = [4, 5];

export const REASON_CURRICULUM = {
  ...Object.fromEntries([...sheetByReason].map(([id,row]) => [id,C(row.units)])),
  given: C(ALL), from_diagram: C(ALL), algebra: C(ALL),
  common_side: C(ALL, { opt: true }), common_angle: C(ALL, { opt: true }),
  segment_add: C(ALL, { opt: true }), angle_add: C(ALL, { opt: true }),
  cons_segment: C(HS), cons_extend: C(HS), cons_midpoint: C(HS), cons_median: C(HS),
  cons_perp: C(HS), cons_parallel: C(HS), cons_bisector: C(HS),

  adj_angles: C(HS, { ms: true }), straight_angle: C(ALL, { ms: true }), vert_angles: C(ALL, { ms: true }),
  around_point: C([3], { aux: HS }),
  bisector_def: C(ALL, { ms: true }), midpoint_def: C(ALL, { ms: true }), perp_def: C(ALL, { ms: true }),

  SAS: C(HS, { ms: true }), ASA: C(HS, { ms: true }), SSS: C(HS, { ms: true }), SSA: C(HS, { ms: true }),
  cpct_side: C(HS, { ms: true }), cpct_angle: C(HS, { ms: true }),

  iso_base: C(ALL, { ms: true }), iso_converse: C(HS, { ms: true }), iso_median: C(ALL, { ms: true }),
  equi_angles: C([3], { aux: HS }),

  alt_angles: C(ALL, { ms: true }), corr_angles: C(ALL, { ms: true }), cointerior: C(ALL, { ms: true }),
  tri_sum: C(ALL, { ms: true }), ext_angle: C(HS, { ms: true }),

  side_angle: C(HS, { ms: true }), angle_side: C(HS, { ms: true }), tri_ineq: C(HS, { ms: true }),

  para_def: C(ALL, { ms: true }), para_sides: C(ALL, { ms: true }), para_angles: C(ALL, { ms: true }),
  para_diag: C(ALL, { ms: true }), para_test: C(HS, { ms: true }), rect_diag: C(ALL, { ms: true }),
  kite_diag: C(ALL, { ms: true }),
  tri_area: C(ALL), quad_area: C(ALL, { ms: true }),

  midseg_tri: C(HS, { ms: true }), midseg_trap: C(HS, { ms: true }), median_hyp: C(HS, { ms: true }), tri_30: C(HS),

  pythagoras: C(ALL, { ms: true }), pyth_conv: C(HS),

  thales: C([5]), sim_aa: C(ALL, { ms: true }), sim_sas: C(HS), sim_sss: C(HS), sim_parts: C(ALL, { ms: true }),
  bis_ratio: C(HS, { out: [4] }),

  radii: C(ALL), inscribed_central: C(HS), inscribed_same: C(HS), semicircle: C(HS),
  tangent_radius: C(HS), tangents_eq: C(HS, { out: [4] }), cyclic_quad: C(HS),

  sin_def: C(ALL), cos_def: C(ALL), tan_def: C(ALL), law_sines: C(HS), law_cosines: C([5]),

  // Additional formulas and proof operations
  tangent_chord: C([5]),
  arc_length: C([5]), circumference: C(ALL), law_sines_2r: C(HS), area_split: C(ALL), same_height: C(HS), sim_area: C(ALL, { ms: true }),
  quad_props: C(ALL, { ms: true }), quad_test: C(HS, { ms: true }),
  coord_calc: C(ALL), coord_mid: C(ALL), coord_slope: C(ALL), slope_perp: C(ALL), slope_par: C(ALL),
  line_eq: C(ALL), line_point: C(ALL), circle_eq: C(HS),
  // Reasons used in mixed analytic geometry claim-and-reason rows.
  diagonals: C(ALL), equidistant: C(ALL), symmetry: C(ALL), quadrilateral: C(ALL),
  nonnegative: C(ALL), discriminant: C(HS), restriction: C(ALL),
};

export const curriculumOf = (id) => REASON_CURRICULUM[id] || null;
for (const [id,reason] of Object.entries(practiceReasons)) REASON_CURRICULUM[id] = C(reason.units);
for (const entry of citableGeometry) {
  const id = listedReasonId(entry.id);
  REASON_CURRICULUM[id] ||= C(entry.units, entry.out.length ? {out:entry.out} : {});
}
export const inLevel = (id, level) => { const c = curriculumOf(id); return !c || c.lv.includes(+level); };

// Official names a student may type for a reason (matched like the reason's own names).
export const REASON_ALIASES = {
  SSA: ['משפט חפיפה רביעי', 'fourth congruence theorem'],
  HL: ['יתר ניצב', 'יתר-ניצב', 'HL', 'hypotenuse leg'],
  bis_ratio: ['משפט חוצה הזווית', 'חוצה זווית ויחס', 'משפט חוצה הזווית הפנימית', 'חוצה זווית פנימית במשולש'],
  pyth_conv: ['המשפט ההפוך למשפט פיתגורס'],
  semicircle: ['זווית היקפית הנשענת על קוטר'],
  tangent_chord: ['זווית בין משיק ומיתר'],
  iso_median: ['התלכדות', 'חוצה זווית הראש'],
  equi_angles: ['במשולש שווה צלעות זוויות שוות 60', 'במשולש שווה צלעות כל זווית היא 60'],
  sim_aa: ['משפט דמיון זווית זווית'],
  tri_30: ['ניצב מול זווית של 30'],
};

for (const entry of geometryList) {
  const id = listedReasonId(entry.id), number = entry.n + entry.part;
  const englishNumber = String(entry.n) + (entry.part ? String.fromCharCode(97 + 'אבגדהוז'.indexOf(entry.part)) : '');
  (REASON_ALIASES[id] ||= []).push(number, 'משפט '+number, 'Theorem '+number, englishNumber, 'Theorem '+englishNumber,
    entry.he.replace(/\.$/,''), entry.en.replace(/\.$/,''));
}

for (const entry of citableGeometry.filter(e => e.appendix)) {
  (REASON_ALIASES[listedReasonId(entry.id)] ||= []).push(
    appendixLabel(entry.appendix, 'he'), appendixLabel(entry.appendix, 'en'), ...(entry.aliases || []));
}

// Two angles and a non-included side is not a named Bagrut theorem.
export const AAS_NAMES = ['צזז', 'זזצ', 'aas', 'saa'];

// ---------------------------------------------------------------- stages
// Where each stage is taught: 'ms' = middle school (cited at 4 and 5 units, used at 3 units);
// otherwise the grade. A missing level: the stage is not in that level's curriculum.
const G = (he, en) => ({ he, en });
const MS = 'ms';
export const STAGE_CURRICULUM = {
  L01: { 3: G('כיתה י"א', 'grade 11'), 4: MS, 5: MS },
  L02: { 4: MS, 5: MS },
  L03: { 3: G('כיתה י"א', 'grade 11'), 4: MS, 5: MS },
  L04: { 3: G('כיתה י"א', 'grade 11'), 4: MS, 5: MS },
  L05: { 4: MS, 5: MS },
  L06: { 3: G('כיתות י\'–י"א', 'grades 10–11'), 4: MS, 5: MS },
  L07: { 4: G('כיתה י\'', 'grade 10'), 5: G('כיתה י\'', 'grade 10') },
  L08: { 3: G('כיתה י\'', 'grade 10'), 4: MS, 5: MS },
  L09: { 3: G('כיתה י"א, דמיון ז.ז בלבד', 'grade 11, AA only'), 4: G('כיתה י\', בלי תאלס', 'grade 10, no intercept theorem'), 5: G('כיתה י\'', 'grade 10') },
  L10: { 4: G('כיתה י"א', 'grade 11'), 5: G('כיתה י\'', 'grade 10') },
  L11: { 3: G('כיתה י"א, משולש ישר זווית', 'grade 11, right triangles'), 4: G('כיתות י\'–י"א, בלי משפט הקוסינוסים', 'grades 10–11, no law of cosines'), 5: G('כיתה י\'', 'grade 10') },
};

// ---------------------------------------------------------------- the geometry Bagrut, תשפ"ז
export const EXAM = {
  3: {
    journey: G('בי׳ מתרגלים מדידה, שטחים ופיתגורס. בי״א מחברים זוויות, דמיון לפי שתי זוויות ויחסים במשולש ישר־זווית. נמקו בקצרה והחזירו את התוצאה להקשר השאלה.', 'In grade 10 practise measurement, areas and Pythagoras. In grade 11 connect angles, AA similarity and right-triangle ratios. Give a short reason and interpret your result in context.'),
    papers: G('035173 הערכה בית־ספרית בי׳ או 035172 כחלופה חיצונית. אחריהם 035371 בי״א ו־035372 בי״ב.', 'Grade 10 uses school assessment 035173 or its external alternative 035172, followed by 035371 in grade 11 and 035372 in grade 12.'),
    geometry: G('אין הוכחות פורמליות: מחשבים, ומנמקים במשפט קצר. בדמיון כותבים אילו זוויות שוות ולמה.', 'No formal proofs: compute, and justify in a short sentence. For similarity, say which angles are equal and why.'),
    out: G('ריצופים, וטריגונומטריה במצולעים משוכללים עם יותר מ-4 צלעות (371).', 'Tilings, and trigonometry in regular polygons with more than 4 sides (371).'),
  },
  4: {
    papers: G('035471 (סוף י"א, חומר י\' וי"א), 035472 (כיתה י"ב)', '035471 (end of grade 11, grades 10–11), 035472 (grade 12)'),
    journey: G('אחרי חזרה על חומר חטיבת הביניים לומדים טריגונומטריה במשולש ישר־זווית בי׳. בי״א משלבים גאומטריה, קואורדינטות וטריגונומטריה בשאלות הוכחה וחישוב.', 'After reviewing middle-school geometry, develop right-triangle trigonometry in grade 10. In grade 11 combine geometry, coordinates and trigonometry in proof and calculation problems.'),
    geometry: G('ב־035471 במענה רגיל בוחרים חמש שאלות ולפחות אחת מכל פרק. במענה מותאם שאושר בוחרים ארבע, ולפחות אחת מפרק ג׳. בפרק הגאומטריה משולבים שניים מבין גאומטריה במישור, אנליטית וטריגונומטריה. בתשפ״ז אין בו פרמטרים.', 'On 035471 choose five questions including at least one per chapter. In the approved adapted format choose four including at least one from chapter III. Geometry questions combine two of plane geometry, coordinate geometry and trigonometry, without parameters in 2026–27.'),
    out: G('משפט חוצה הזווית וההפוך לו, מפגש חוצי הזוויות, שני משיקים למעגל, משולש החוסם מעגל (471).', 'The angle bisector theorem and its converse, the meeting point of the angle bisectors, two tangents to a circle, a triangle circumscribing a circle (471).'),
  },
  5: {
    papers: G('035571 (סוף י"א, חומר י\' וי"א), 035572 (כיתה י"ב)', '035571 (end of grade 11, grades 10–11), 035572 (grade 12)'),
    journey: G('אחרי חזרה על משפטי חטיבת הביניים בונים הוכחות בעזרת קטע אמצעים, דמיון ומעגלים ומצרפים חישוב טריגונומטרי. ציינו איזה נתון מאפשר להפעיל כל משפט.', 'After reviewing middle-school theorems, build proofs with midsegments, similarity and circles, then combine them with trigonometric calculations. State the premise that allows each theorem.'),
    geometry: G('ב־035571 במענה רגיל בוחרים חמש שאלות, לפחות אחת מפרק א׳ או ב׳, אחת מג׳ ואחת מד׳. במענה מותאם שאושר בוחרים ארבע ולפחות אחת מד׳. בשני המסלולים, אם בוחרים בפרק א׳ עונים על שניים מארבעת הסעיפים.', 'On 035571 choose five questions including at least one from I or II, one from III and one from IV. In the approved adapted format choose four including at least one from IV. In either format, if you choose chapter I, answer two of its four short parts.'),
    out: G('מרובע החוסם מעגל. היחס בין היקפים, תיכונים, חוצי זוויות ורדיוסים במשולשים דומים. היחס בין גבהים ובין שטחים כן נבחן (571).', 'A quadrilateral circumscribing a circle. The ratio of perimeters, medians, bisectors and radii of similar triangles; the ratio of heights and of areas is still examined (571).'),
  },
};

// ---------------------------------------------------------------- topics
// The levels that study each home-page topic (data.js TOPICS ids).
export const TOPIC_LEVELS = {
  geometry: ALL, trigonometry: ALL, analytic: ALL, algebra: ALL, statistics: ALL,
  space: ALL, sequences: HS, calculus: HS, complex: [5],
};
