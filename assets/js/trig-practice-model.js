import { numberValue } from './numeric-expression.js';
import { topics } from './trig-catalog.js?v=subject-exams-1';
import { stages } from './trig-stages.js?v=subject-exams-1';

export const types = ['number', 'rounded', 'tuple', 'set', 'any', 'choice', 'graph'];
export const isPractice = q => q?.kind === 'trig-practice';
export const mixedPracticeCount = topics.reduce((sum, topic) => sum + topic.items.length, 0);
const curriculumIds = new Set(stages.flatMap(stage => stage.items.map(item => item.id)));
const drawingIds = new Set([...curriculumIds, ...topics.flatMap(topic => topic.items.map(item => item.id))]);
export const practiceCount = mixedPracticeCount + curriculumIds.size;
export const isCurriculum = id => curriculumIds.has(id);
export function stageList(level) {
  if (!level) return stages;
  const grade = stage => Math.min(...stage.sources.filter(ref => Number(ref[0]) === level)
    .map(ref => ({x:10,xi:11,xii:12})[ref.slice(1).split(':')[0]]));
  return stages.filter(stage => Number.isFinite(grade(stage))).sort((a,b) => grade(a) - grade(b));
}
// Later-unit journeys reuse these mixed problems with their existing proof and progress.
const finalByUnit = {
  'core-ratios': {4:'right-triangles-4',5:'right-triangles-5'},
  'core-plane-measures': {4:'areas-4',5:'areas-3'},
  'core-sight': {4:'surveying-4',5:'surveying-3'},
  'core-slope': {4:'slopes-4',5:'slopes-5'},
  'core-area': {5:'areas-5'},
  'core-sines': {4:'sine-rule-4',5:'sine-rule-5'},
  'core-circumradius': {4:'circles-3',5:'circles-4'},
  'core-identities': {5:'identities-4'},
};
const mixedItems = new Map(topics.flatMap(topic => topic.items.map(q => [q.id,q])));
export function journeyItems(stage, level) {
  const final = finalByUnit[stage.id]?.[level];
  return final ? [...stage.items,{...mixedItems.get(final),via:stage.id}] : stage.items;
}
export const practiceHref = (id, level, via) => '#/hs/trigonometry/' + (level || 'all') + '/practice/' + encodeURIComponent(id) + (via ? '/'+encodeURIComponent(via) : '');
export const editorHref = id => '#/author/trigonometry' + (id ? '/' + encodeURIComponent(id) : '');
export const readValues = step => String(step.value || '').split(';').map(v => v.trim());
export const width = step => ['tuple', 'set', 'graph'].includes(step.type) ? readValues(step).length : 1;
export const exampleAnswer = step => step.type === 'choice' ? String(step.correct) : readValues(step).slice(0, width(step));

const catalogues = new Map();
export function loadPractice(id) {
  const file = isCurriculum(id) ? 'curriculum-practice.json' : 'practice.json';
  if (!catalogues.has(file)) catalogues.set(file, fetch(new URL('../../trigonometry/' + file + '?v=subject-exams-1', import.meta.url)).then(r => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  }).catch(e => { catalogues.delete(file); throw e; }));
  return catalogues.get(file);
}

const close = (actual, expected) => Number.isFinite(actual) && Number.isFinite(expected) &&
  Math.abs(actual - expected) <= 32 * Number.EPSILON * Math.max(1, Math.abs(expected));
export function normalise(value, step) {
  let source = String(value ?? '').trim().replace(/arcsin|arccos|arctan/gi, fn => 'a' + fn.slice(3).toLowerCase());
  if (/מעלות|degrees/i.test(step.ask?.he + ' ' + step.ask?.en)) source = source.replace(/[°º]$/, '');
  return source;
}
export function correct(step, answer) {
  if (step.type === 'choice') return answer === String(step.correct);
  if (!Array.isArray(answer) || answer.length !== width(step)) return false;
  const targets = readValues(step).map(v => numberValue(v));
  const inputs = answer.map(v => normalise(v, step));
  const actual = inputs.map(v => numberValue(v));
  if (!actual.every(Number.isFinite)) return false;
  if (step.type === 'any') return targets.some(v => close(actual[0], v));
  if (step.type === 'set') {
    targets.sort((a,b) => a-b);
    actual.sort((a,b) => a-b);
  }
  if (actual.every((v,i) => close(v, targets[i]))) return true;
  if (step.type !== 'rounded') return false;
  const decimal = /^[+-]?(?:\d*)[.,](\d{2,})$/.exec(inputs[0].replace('−','-'));
  return !!decimal && Math.abs(actual[0]-targets[0]) <= 10 ** -decimal[1].length + 8*Number.EPSILON*Math.max(1,Math.abs(targets[0]));
}

const bilingual = field => typeof field?.he === 'string' && !!field.he.trim() && typeof field.en === 'string';
export function validFigure(f) {
  if (f?.illustration) return drawingIds.has(f.illustration);
  const points=Object.entries(f?.points || {});
  if(points.length<2 || points.length>26 || !points.every(([k,p])=>/^[A-Z]$/.test(k) && Array.isArray(p) && p.length===2 && p.every(v=>Number.isFinite(v) && Math.abs(v)<1e7))) return false;
  const pair=([a,b])=>a!==b && Object.hasOwn(f.points,a) && Object.hasOwn(f.points,b);
  return Array.isArray(f.segments) && f.segments.length>0 && f.segments.every(s=>typeof s==='string' && s.length===2 && pair(s)) &&
    Array.isArray(f.circles) && f.circles.every(c=>Array.isArray(c) && c.length===2 && pair(c));
}

// Earlier mixed questions stored all claims followed by a single method choice.
// Keep each student's claim. The new row-specific reasons need their own selection.
export function proofAnswers(q, saved = {}) {
  const oldParts = q.legacyParts && saved.rowDraftVersion !== 2;
  return q.steps.map((step, index) => {
    const previous = oldParts && index % 2 ? undefined : saved.answers?.[oldParts ? index / 2 : index];
    if (step.type === 'choice') return typeof previous === 'string' && /^\d+$/.test(previous) && step.options[Number(previous)] ? previous : '';
    return Array.from({length: width(step)}, (_, i) => typeof previous?.[i] === 'string' && Array.isArray(previous) ? previous[i] : '');
  });
}
export function validExercise(q) {
  if (!isPractice(q) || ![...stages, ...topics].some(t => t.id === q.topic) || ![q.title,q.prompt,q.worked].every(bilingual) ||
      !Array.isArray(q.steps) || q.steps.length < 1 || q.steps.length > 40) return false;
  if (q.figure && !validFigure(q.figure)) return false;
  if (q.methodStep!=null && (!Number.isInteger(q.methodStep) || q.steps[q.methodStep]?.type!=='choice')) return false;
  if (q.layout === 'claim-reason' && (q.steps.length%2 || !q.steps.every((s,i)=>i%2===0 || s?.type==='choice'))) return false;
  return q.steps.every(s => {
    if (!types.includes(s?.type) || !bilingual(s.ask)) return false;
    if (s.type === 'choice') return Array.isArray(s.options) && s.options.length >= 2 && s.options.length <= 12 &&
      s.options.every(bilingual) && ['he','en'].every(lang =>
        new Set(s.options.map(o => (o[lang] || o.he).trim())).size === s.options.length) &&
      Number.isInteger(s.correct) && s.correct >= 0 && s.correct < s.options.length;
    const items = readValues(s), numbers = items.map(v => numberValue(v));
    if (!numbers.every(Number.isFinite) || items.length > 40) return false;
    if (s.type === 'graph') return numbers.length === 10 && numbers.every((v,i) => i % 2 || i === 0 || v > numbers[i-2]);
    if (s.type === 'set' && new Set(numbers).size !== numbers.length) return false;
    return ['number','rounded'].includes(s.type) ? items.length === 1 : items.length >= 2;
  });
}
