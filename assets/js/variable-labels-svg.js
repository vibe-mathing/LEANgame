// Place a variable close to its side or inside its angle, leaving existing
// point names, numerical measurements and previously placed variables readable.
const NS = 'http://www.w3.org/2000/svg';

export function drawVariableLabels(svg, geometry, labels, arcGeom) {
  svg.querySelector('.dg-variables')?.remove();
  if (!labels.length) return;
  const group = document.createElementNS(NS, 'g');
  group.setAttribute('class', 'dg-variables');
  group.setAttribute('pointer-events', 'none');
  const occupied = [...svg.querySelectorAll('.dg-label, .dg-mlabel, .um-label, .ag-letter')].map(el => el.getBBox());
  svg.append(group);
  const { P, center, angleRadius } = geometry;
  const { width, height } = svg.viewBox.baseVal;
  for (const { term, label } of labels) {
    if (!term.p.every(p => P[p])) continue;
    const points = term.p.map(p => P[p]);
    let candidates = [];
    if (term.kind === 'seg') {
      const [a, b] = points, dx = b[0]-a[0], dy = b[1]-a[1];
      const len = Math.hypot(dx, dy);
      if (!len) continue;
      const outward = ((a[0]-center[0]) * -dy + (a[1]-center[1]) * dx < 0 ? -1 : 1) / len;
      for (const offset of [15, -16, 29, -30]) {
        for (const t of [0.5, 0.34, 0.66]) candidates.push([a[0]+dx*t-dy*outward*offset, a[1]+dy*t+dx*outward*offset]);
      }
    } else {
      const [a, v, b] = points;
      const radius = angleRadius(...term.p, 24);
      const arc = arcGeom(v, a, b, radius);
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('class', 'dg-arc');
      path.setAttribute('d', arc.path);
      group.append(path);
      candidates = [12, 28, 42, 0].map(offset => [
        v[0]+(radius+offset)*Math.cos(arc.mid), v[1]+(radius+offset)*Math.sin(arc.mid),
      ]);
    }
    const text = document.createElementNS(NS, 'text');
    text.setAttribute('class', 'dg-mlabel');
    text.setAttribute('direction', 'ltr');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'central');
    text.setAttribute('data-quantity', (term.kind === 'ang' ? '∢' : '') + term.p.join(''));
    text.textContent = label;
    group.append(text);
    const box = text.getBBox();
    let best, score = Infinity;
    for (const [cx, cy] of candidates) {
      const x = Math.max(2-box.x, Math.min(cx, width-2-box.width-box.x));
      const y = Math.max(2-box.y, Math.min(cy, height-2-box.height-box.y));
      const left = x+box.x, top = y+box.y;
      const overlap = occupied.reduce((sum, r) => sum +
        Math.max(0, Math.min(left+box.width+2,r.x+r.width)-Math.max(left-2,r.x)) *
        Math.max(0, Math.min(top+box.height+2,r.y+r.height)-Math.max(top-2,r.y)), 0);
      if (overlap < score) { best = [x,y]; score = overlap; }
      if (score === 0) break;
    }
    text.setAttribute('x', best[0]);
    text.setAttribute('y', best[1]);
    occupied.push(text.getBBox());
  }
}
