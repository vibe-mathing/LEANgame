import {scene, line, dash, dot, text, arrow} from './trig-curriculum-figures-scenes.js';

const pi=Math.PI;
const piOver=k=>k===1?'π':'π/'+k;
const waveName=(kind,A,k)=> (A===1?'':String(A))+' '+kind+'('+(k===1?'':String(k))+'x)';

// The axes and every shaded region use the same affine map as the sampled
// function. Only explicitly supplied bounds and values receive numeric labels.
function graph(fn,{end, min, max, formula, shade=[], marks=[], levels=[], ticks=[], tangentAt, xName='x', yName='y', start=0}) {
  const X=x=>52+(x-start)*283/(end-start);
  const lower=Math.min(0,min),upper=Math.max(0,max);
  const Y=y=>182-(y-lower)*120/(upper-lower);
  const sample=(a,b,n)=>Array.from({length:n+1},(_,i)=>{
    const x=a+(b-a)*i/n;
    return [+X(x).toFixed(2),+Y(fn(x)).toFixed(2)];
  });
  const items=[];
  for (const [a,b] of shade) {
    const outline=[[X(a),Y(0)],...sample(a,b,40),[X(b),Y(0)]];
    items.push(['fillpath','M'+outline.map(p=>p.join(' ')).join(' L')+' Z']);
  }
  items.push(arrow([35,Y(0)],[358,Y(0)]),arrow([X(0),199],[X(0),33]),text(363,Y(0)+15,xName),text(X(0)-12,33,yName,'end'));
  for(const [v,label] of levels) {
    items.push(dash([X(start),Y(v)],[X(end),Y(v)]),text(X(0)-7,Y(v)+3,label,'end'));
  }
  items.push(['polyline',sample(start,end,104)]);
  for(const [t,label] of ticks) {
    items.push(line([X(t),Y(0)-3],[X(t),Y(0)+4]),text(X(t),Y(0)+20,label));
  }
  for(const x of marks) {
    items.push(dash([X(x),Y(0)],[X(x),Y(fn(x))]),dot([X(x),Y(fn(x))]));
  }
  if(tangentAt) {
    const [t,m,dx]=tangentAt;
    const a=Math.max(start,t-dx), b=Math.min(end,t+dx);
    items.push(dash([X(a),Y(fn(t)+m*(a-t))],[X(b),Y(fn(t)+m*(b-t))]),dot([X(t),Y(fn(t))]));
  }
  items.push(text(200,230,formula));
  return scene(...items);
}
function period(d,A,k,kind) {
  const fn=x=>d+A*(kind==='sin'?Math.sin(k*x):Math.cos(k*x));
  const sign=A<0?' − ':' + ';
  return graph(fn,{end:2*pi,min:d-Math.abs(A),max:d+Math.abs(A),ticks:[[0,'0'],[pi,'π'],[2*pi,'2π']],
    formula:'f(x) = '+d+sign+waveName(kind,Math.abs(A),k)});
}
function range(lo,hi) {
  return graph(x=>(lo+hi)/2+(hi-lo)/2*Math.sin(x),
    {end:2.5*pi,min:lo,max:hi,levels:[[lo,lo],[hi,hi]],formula:lo+' ≤ f(x) ≤ '+hi});
}
function peaks() {
  return graph(x=>2+Math.cos((x-2)*pi/3),{end:10,min:1,max:3,marks:[2,8],ticks:[[2,'2'],[8,'8']],formula:'a sin(bx + c) + d'});
}
function derivative(A,k,kind,mode) {
  const sin=kind==='sin', fn=x=>A*(sin?Math.sin(k*x):Math.cos(k*x));
  const focus=pi/(2*k), fullEnd=2*pi/k;
  const opts={end:fullEnd,min:-A,max:A,formula:'f(x) = '+waveName(kind,A,k)};
  if(mode==='marked') {
    opts.marks=[focus];opts.ticks=[[focus,piOver(2*k)]];
    opts.tangentAt=[focus,sin?0:-A*k,.33/k];
  }
  return graph(fn,opts);
}
function integral(A,k,mode) {
  const fn=mode==='initial' ? x=>A*Math.cos(k*x) : x=>A*Math.sin(k*x);
  const bound=mode==='initial' ? pi/(2*k) : pi/k;
  const a=mode==='below'?bound:0;
  const b=mode==='below'?2*bound:bound;
  const leftLabel=a===0?'0':piOver(k);
  const rightLabel=mode==='below' ? k===2?'π':'2π/'+k : mode==='initial'?piOver(2*k):piOver(k);
  const formula=(mode==='initial'?'F′(x) = ':'f(x) = ')+waveName(mode==='initial'?'cos':'sin',A,k);
  return graph(fn,{end:b*1.1,min:mode==='below'?-A:-.32*A,max:A,shade:[[a,b]],ticks:[[a,leftLabel],[b,rightLabel]],formula});
}

export const graphStages = {
  period:[
    period(4,-2,3,'cos'),period(1,2,3,'cos'),range(-3,5),period(8,-2,2,'sin'),period(2,3,4,'cos'),
    range(-2,8),period(9,-3,3,'sin'),period(3,4,5,'cos'),range(-1,11),peaks()
  ],
  derivatives:[
    graph(x=>3*Math.sin(2*x),{end:pi/2,min:0,max:3,formula:'g(x) = 3 sin(2x)',ticks:[[0,'0'],[pi/2,'π/2']],tangentAt:[0,6,.16]}),
    derivative(2,3,'sin','marked'),derivative(4,2,'cos','marked'),derivative(3,2,'sin','maximum'),
    derivative(3,4,'sin','marked'),derivative(5,3,'cos','marked'),derivative(4,3,'sin','maximum'),
    derivative(4,5,'sin','marked'),derivative(6,4,'cos','marked'),
    graph(x=>3*Math.sin(2*x),{start:-pi/4,end:pi/4,min:-3,max:3,formula:'y = 3 sin(2x)',tangentAt:[0,6,.2]})
  ],
  integration:[
    integral(4,2,'above'),integral(3,2,'above'),integral(5,2,'initial'),integral(2,2,'below'),
    integral(4,3,'above'),integral(6,3,'initial'),integral(3,3,'below'),integral(5,4,'above'),integral(7,4,'initial'),
    graph(Math.sin,{end:2*pi,min:-1,max:1,shade:[[0,pi],[pi,2*pi]],ticks:[[0,'0'],[pi,'π'],[2*pi,'2π']],formula:'v(t) = sin t',xName:'t',yName:'v'})
  ]
};
