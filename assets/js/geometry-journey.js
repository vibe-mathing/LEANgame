import { STAGES, PROBLEMS } from './data.js';
import { STAGE_CURRICULUM } from './curriculum.js';

// Original exercise numbers double as progress keys. Select by number without renumbering them.
const three = {
  L06: [1, 2, 9, 10, 11], L08: [1, 4, 2, 5, 7, 8, 9, 10],
  L01: [1, 2, 3, 4, 5, 6, 7, 8], L03: [6, 9], L04: [1, 2, 3, 6, 7, 8, 9],
  L09: [2, 5, 7, 10], L11: [1, 2, 5, 7, 9, 10, 11, 12, 13, 14, 15],
};
const fourOmissions = {
  L09: [1, 3, 6, 9], // Intercept theorem and the angle-bisector ratio.
  L10: [6],           // Equal tangents from an external point, excluded on 35471 this year.
  L11: [3, 6],        // Law of cosines.
};

export function geometryStages(unit) {
  if (!unit) return STAGES;
  const order = unit === 3 ? Object.keys(three) : unit === 4
    ? ['L01','L02','L03','L04','L05','L06','L08','L11','L07','L09','L10']
    : ['L01','L02','L03','L04','L05','L06','L08','L07','L09','L10','L11'];
  return order.map(id => STAGES.find(s => s.id === id)).filter(s => STAGE_CURRICULUM[s.id]?.[unit]);
}
export function geometryQuestions(id, unit) {
  const questions = PROBLEMS[id] || [];
  if (unit === 3) return (three[id] || []).map(n => questions.find(q => q.n === n)).filter(Boolean);
  if (!unit) return questions;
  return questions.filter(q => (!q.units || q.units.includes(unit)) &&
    (unit !== 4 || !fourOmissions[id]?.includes(q.n)));
}
export function geometryMap(unit) {
  return '#/hs/geometry' + (unit ? '/' + unit : '');
}
export function geometryHref(stage, number, unit) {
  return '#/hs/geometry/' + stage + '/' + number + (unit ? '/' + unit : '');
}
