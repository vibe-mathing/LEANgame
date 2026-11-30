import { esc } from './i18n.js';
import { graphCoefficients } from './analytic-answer.js';

const side=332, inset=24;
const stroke=(x1,y1,x2,y2,style)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${style}"/>`;
function roots(a,b,c) {
  if (Math.abs(a)<1e-10) return Math.abs(b)<1e-10 ? [] : [-c/b];
  const d=b*b-4*a*c;
  if (d < -1e-8) return [];
  const s=Math.sqrt(Math.max(0,d));
  return [(-b-s)/(2*a),(-b+s)/(2*a)];
}
// Scan across the independent coordinate, explicitly including the turning points
// where two branches meet. Keep both axes at the same scale.
function curvePaths(coef,limit,px,py) {
  const [c,x,y,xx,xy,yy]=coef;
  const swapped = !xx && !xy && (yy!==0 || y===0);
  const [a,b,u,v] = swapped ? [xx,x,y,yy] : [yy,y,x,xx];
  const ends=roots(xy*xy-4*a*v,2*b*xy-4*a*u,b*b-4*a*c);
  const samples = [...new Set([...Array.from({length:241},(_,i)=>limit*(i/120-1)),...ends.filter(t=>Math.abs(t)<=limit)])].sort((p,q)=>p-q);
  const paths=['',''], active=[false,false];
  for (const t of samples) {
    const values=roots(a,b+xy*t,c+u*t+v*t*t);
    for(let i=0;i<2;i++){
      const w=values[i];
      if(w==null || Math.abs(w)>limit*1.15){active[i]=false;continue;}
      paths[i]+=(active[i]?'L':'M')+(swapped?px(w):px(t)).toFixed(2)+' '+(swapped?py(t):py(w)).toFixed(2);
      active[i]=true;
    }
  }
  return paths.filter(Boolean).join(' ');
}
export function coordinatePlot(figure,title) {
  if (!figure) return '';
  const points=Object.entries(figure.points), curves=figure.curves.map(graphCoefficients);
  const anchors=points.flatMap(([,p])=>p);
  for (const [c,x,y,xx,xy,yy] of curves) {
    if(xy)continue;
    // Intercepts and conic extrema keep large or translated figures visible.
    anchors.push(...roots(xx,x,c),...roots(yy,y,c));
    const h=xx?-x/(2*xx):0, k=yy?-y/(2*yy):0;
    if(xx&&yy)anchors.push(h,k,...roots(xx,x,c+y*k+yy*k*k),...roots(yy,y,c+x*h+xx*h*h));
  }
  const extent=Math.max(5,...anchors.map(Math.abs))*1.18;
  const step=[1,2,5,10,20,50,100].find(n=>extent/n<=8)||Math.ceil(extent/8);
  const limit=Math.ceil(extent/step)*step;
  const px=x=>inset+(x/limit+1)*side/2, py=y=>inset+(1-y/limit)*side/2;
  let grid='';
  for(let k=-limit;k<=limit;k+=step){
    grid+=stroke(px(k),inset,px(k),inset+side,k?'ag-grid':'ag-axis')+stroke(inset,py(k),inset+side,py(k),k?'ag-grid':'ag-axis');
    if(k && Math.round(k/step)%2===0) grid+=`<text x="${px(k)}" y="${py(0)+14}">${k}</text><text x="${px(0)-13}" y="${py(k)+4}">${k}</text>`;
  }
  const traces=curves.map((p,i)=>`<path fill="none" class="ag-trace ag-trace-${i%3}" d="${curvePaths(p,limit,px,py)}"/>`).join('');
  const segments=(figure.segments||[]).map(([a,b])=>{
    const [x,y]=figure.points[a], [u,v]=figure.points[b];
    return stroke(px(x),py(y),px(u),py(v),'ag-segment');
  }).join('');
  const marks=points.map(([name,[x,y]])=>`<circle data-vertex="${esc(name)}" cx="${px(x)}" cy="${py(y)}" r="3.5"/><text class="ag-letter" x="${px(x)+8}" y="${py(y)-8}">${esc(name)}</text>`).join('');
  return `<svg class="ag-plot" dir="ltr" viewBox="0 0 380 380" role="img"><title>${esc(title)}</title>
    <defs><clipPath id="ag-practice-clip"><rect x="${inset}" y="${inset}" width="${side}" height="${side}"/></clipPath></defs>
    ${grid}<text x="366" y="${py(0)-5}">x</text><text x="${px(0)+9}" y="15">y</text>
    <g clip-path="url(#ag-practice-clip)">${traces}${segments}</g>${marks}</svg>`;
}
