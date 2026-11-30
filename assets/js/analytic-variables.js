import { mountVariablePanel, quantityName } from './diagram-variable-panel.js';
import { arcGeom, diagramPicker } from './diagram.js?v=diagram-symbols';
import { drawVariableLabels } from './variable-labels-svg.js';
import { rational } from './analytic-math.js';
import { exactSquareRoot } from './analytic-answer.js?v=diagram-symbols';

// Put exact coordinate data on a common integer grid. Ratios use squared
// lengths on this grid, independently of zoom, SVG placement or axis labels.
function integerGrid(points) {
  const decimal = value => {
    const [mantissa, exp = 0] = String(value).split('e');
    const [whole, fraction = ''] = mantissa.split('.');
    const power = Number(exp) - fraction.length;
    const digits = BigInt(whole + fraction);
    return power < 0 ? rational(digits,10n ** BigInt(-power)) : [digits * 10n ** BigInt(power),1n];
  };
  const entries = Object.entries(points).map(([name, xy]) => [name, xy.map(value => {
    const [top,bottom='1'] = String(value).split('/');
    const [a,b]=decimal(top), [c,d]=decimal(bottom);
    return rational(a*d,b*c);
  })]);
  const denominators = new Set(entries.flatMap(([,xy]) => xy.map(([,d]) => d)));
  const common = [...denominators].reduce((a,b) => a*b,1n);
  return Object.fromEntries(entries.map(([name,xy]) => [name, xy.map(([n,d]) => n*(common/d))]));
}

const termKey = t => t.kind === 'seg' ? t.p.slice().sort().join('|')
  : t.p[1] + ':' + [t.p[0],t.p[2]].sort().join('|');

export function coordinateQuantities(points) {
  const grid = integerGrid(points), names = Object.keys(grid), segments = [], angles = [];
  const terms = new Map();
  function register(term, list) {
    list.push(term);
    for (const p of [term.p, term.p.slice().reverse()]) {
      terms.set(quantityName({...term,p}), term);
    }
  }
  for (const [i,a] of names.entries()) {
    for (const b of names.slice(i+1)) {
      const dx = grid[b][0]-grid[a][0], dy = grid[b][1]-grid[a][1];
      const squared = dx*dx + dy*dy;
      if (squared) register({kind:'seg',p:[a,b],squared},segments);
    }
  }
  for (const v of names) {
    const ends = names.filter(n => n !== v);
    for (const [i,a] of ends.entries()) for (const b of ends.slice(i+1)) {
      const ax=grid[a][0]-grid[v][0], ay=grid[a][1]-grid[v][1];
      const bx=grid[b][0]-grid[v][0], by=grid[b][1]-grid[v][1];
      const cross = ax*by-ay*bx;
      if (!cross) continue;
      // cos(theta)/sin(theta) distinguishes acute, right and obtuse angles.
      const direction = rational(ax*bx+ay*by, cross < 0n ? -cross : cross).join('/');
      register({kind:'ang',p:[a,v,b],direction},angles);
    }
  }
  const resolve = input => {
    const name = String(input).trim().toUpperCase().replace(/^∠/, '∢');
    return terms.get(name) || terms.get('∢'+name);
  };
  function labels(bindings) {
    const named = new Map();
    for (const [name,label] of bindings) {
      const term = resolve(name);
      if (term) named.set(termKey(term),{term,label});
    }
    for (const {term,label} of [...named.values()]) {
      if (term.kind === 'ang') {
        for (const angle of angles) if (angle.direction === term.direction && !named.has(termKey(angle))) {
          named.set(termKey(angle),{term:angle,label});
        }
        continue;
      }
      for (const side of segments) {
        if (named.has(termKey(side))) continue;
        const [n,d] = rational(side.squared, term.squared).map(exactSquareRoot);
        if (n === null || d === null) continue;
        named.set(termKey(side),{term:side,label:(n===1n?'':String(n))+label+(d===1n?'':'/'+d)});
      }
    }
    return [...named.values()];
  }
  return {resolve, segments, labels};
}

export function mountCoordinateVariables(host, points, {scope,signature, draft=false}) {
  let quantities, pick, screen, svg, guides;
  function configure(current) {
    svg = host.querySelector('svg');
    screen = Object.fromEntries([...svg.querySelectorAll('circle[data-vertex]')].map(el =>
      [el.dataset.vertex,[Number(el.getAttribute('cx')),Number(el.getAttribute('cy'))]]));
    quantities = coordinateQuantities(current);
    const segments = quantities.segments.map(side=>side.p);
    pick = diagramPicker(svg,{points:screen,segments},screen);
    guides = document.createElementNS(svg.namespaceURI,'g');
    guides.setAttribute('class','ag-variable-guides');
    for (const [a,b] of segments) {
      const line = document.createElementNS(svg.namespaceURI,'line');
      for (const [i,n] of [a,b].entries()) {
        line.setAttribute('x'+(i+1),screen[n][0]); line.setAttribute('y'+(i+1),screen[n][1]);
      }
      line.dataset.side = termKey({kind:'seg',p:[a,b]});
      guides.append(line);
    }
    svg.insertBefore(guides, svg.querySelector('circle[data-vertex]')?.closest('g[data-point]') || svg.querySelector('circle[data-vertex]'));
  }
  configure(points);
  const refresh = mountVariablePanel(host, {
    scope, signature, draft, keyOf:termKey, resolve:name=>quantities.resolve(name), pick:(...args)=>pick(...args),
    apply(bindings) {
      const labels = quantities.labels(bindings);
      const visible = new Set();
      for (const {term:{kind,p}} of labels) {
        for (const pair of kind==='seg' ? [p] : [p.slice(0,2),p.slice(1)]) visible.add(termKey({kind:'seg',p:pair}));
      }
      for (const line of guides.children) line.classList.toggle('ag-named-side',visible.has(line.dataset.side));
      const angleRadius = (a,v,b,r) => Math.min(r,...[a,b].map(n=>.42*Math.hypot(screen[n][0]-screen[v][0],screen[n][1]-screen[v][1])));
      drawVariableLabels(svg,{P:screen,center:[190,190],angleRadius},labels,arcGeom);
    },
  });
  const showPanel = current => { host.nextElementSibling.hidden = Object.keys(current).length < 2; };
  showPanel(points);
  return current => { configure(current); showPanel(current); refresh(); };
}
