import { mixedFigures } from './trig-mixed-figures.js';
import { curriculumFigures } from './trig-curriculum-figures.js';
import { renderDiagram } from './diagram.js';
import { drawingFor } from './collection-proof.js';
import { diagramProblem, mountDiagramVariables } from './diagram-variables.js?v=diagram-symbols';
import { esc, getLang } from './i18n.js';

// Figures in the question bank can point to a construction shared by the player
// and the teacher editor. Numeric parameters belong to the individual question.
export function resolveFigure(figure) {
  return figure?.illustration ? curriculumFigures[figure.illustration] ?? mixedFigures[figure.illustration] : figure;
}

const ns = 'http://www.w3.org/2000/svg';
const element = (tag, attrs) => {
  const node = document.createElementNS(ns, tag);
  for (const [name,value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
};

function sceneElement([kind, a, b, c, d]) {
  switch (kind) {
    case 'line':
    case 'dash': return element('line', {x1:a, y1:b, x2:c, y2:d, class:kind});
    case 'dot': return element('circle', {cx:a, cy:b, r:3.2, class:kind});
    case 'circle': return element('circle', {cx:a, cy:b, r:c});
    case 'fillpath':
    case 'path': return element('path', {d:a, class:kind});
    case 'polyline': return element('polyline', {points:a.map(pair=>pair.join(',')).join(' ')});
    case 'text': {
      const text = element('text', {x:a, y:b, 'text-anchor':d || 'middle'});
      text.textContent = typeof c === 'string' ? c : c[getLang()] || c.he;
      if (/[\u0590-\u05ff]/.test(text.textContent)) text.setAttribute('direction','rtl');
      return text;
    }
    default: throw new Error('Unknown trigonometry drawing element');
  }
}

export function showFigure(host, q, { scope, draft = false } = {}) {
  const figure = resolveFigure(q.figure);
  if (!figure) throw new Error('Missing trigonometry drawing');
  const title = q.title[getLang()] || q.title.he;
  if (figure.items) {
    const [width, height] = figure.viewBox || [400, 240];
    const svg = element('svg', {class:'dg trig-scene', viewBox:`0 0 ${width} ${height}`, role:'img', 'aria-label':title, direction:'ltr'});
    svg.append(...figure.items.map(sceneElement));
    host.append(svg);
    return;
  }
  const drawing = drawingFor(figure);
  drawing.marks = drawing.marks.map(mark => ({...mark, label:esc(String(mark.label ?? ''))}));
  const diagram = renderDiagram(drawing, {label:esc(title), animate:false, width:420, height:260});
  diagram.el.setAttribute('direction','ltr');
  host.append(diagram.el);
  if (figure.caption) {
    const caption=document.createElement('p');
    caption.className='trig-figure-caption';
    caption.textContent=typeof figure.caption==='string' ? figure.caption : figure.caption[getLang()] || figure.caption.he;
    caption.dir='auto';
    host.append(caption);
  }
  if (scope) {
    const givens = (figure.givens || []).filter(value => typeof value === 'string');
    const problem = diagramProblem(drawing, givens, q.prompt.he);
    mountDiagramVariables(host, diagram, problem, {scope, draft, proof:false});
  }
}
