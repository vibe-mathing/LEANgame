import { geometry } from './analytic-model.js';

export function plottedPoints(q,proof) {
  if (!proof.some(row => row.fact === 'mid')) return q.points;
  const {sx,sy} = geometry(q);
  return {...q.points,M:[sx/2,sy/2]};
}

export function plot(q,proof,english) {
  const {A,B,P}=q.points, g=geometry(q);
  const seen=k=>proof.some(r=>r.fact===k);
  const xs=[0,A[0],B[0],P[0]],ys=[0,A[1],B[1],P[1]];
  const loX=Math.min(...xs),hiX=Math.max(...xs),loY=Math.min(...ys),hiY=Math.max(...ys);
  const span=Math.max(hiX-loX,hiY-loY,4);
  const step=[1,2,5,10,20,50].find(n=>span/n<=12);
  const size=span+step*3, cx=(loX+hiX)/2, cy=(loY+hiY)/2;
  const x=v=>190+(v-cx)*340/size, y=v=>190-(v-cy)*340/size;
  const line=(x1,y1,x2,y2,cls)=>'<line class="'+cls+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';
  const label=(px,py,s,cls='')=>'<text x="'+px+'" y="'+py+'" class="'+cls+'">'+s+'</text>';
  let grid='', ticks='';
  for(let i=Math.ceil((cx-size/2)/step)*step;x(i)<=360;i+=step) {
    grid+=line(x(i),20,x(i),360,'ag-grid');
    if(i) ticks+=label(x(i),y(0)+15,i);
  }
  for(let j=Math.ceil((cy-size/2)/step)*step;y(j)>=20;j+=step) {
    grid+=line(20,y(j),360,y(j),'ag-grid');
    if(j) ticks+=label(x(0)-12,y(j)+4,j);
  }
  let objects=line(x(A[0]),y(A[1]),x(B[0]),y(B[1]),'ag-segment');
  const mx=g.sx/2,my=g.sy/2;
  if(seen('line')) {
    const t=2*size/Math.max(Math.abs(g.dx),Math.abs(g.dy));
    objects+=line(x(mx-t*g.dy),y(my+t*g.dx),x(mx+t*g.dy),y(my-t*g.dx),'ag-bisector');
  }
  const points=plottedPoints(q,proof);
  const marks=Object.entries(points).map(([name,[u,v]])=>{
    const overlap=name==='M'&&P[0]===u&&P[1]===v;
    return '<g data-point="'+name+'"><circle data-vertex="'+name+'" cx="'+x(u)+'" cy="'+y(v)+'" r="4"/>'+
      label(x(u)+(overlap?-12:9),y(v)+(overlap?14:-9),name,'ag-letter')+'</g>';
  }).join('');
  return '<svg class="ag-plot" viewBox="0 0 380 380" role="img" dir="ltr"><title>'+
    (english?'Coordinate plane with segment AB and point P':'מערכת צירים ובה הקטע AB והנקודה P')+
    '</title><defs><clipPath id="ag-clip"><rect x="20" y="20" width="340" height="340"/></clipPath></defs>'+
    grid+line(20,y(0),360,y(0),'ag-axis')+line(x(0),20,x(0),360,'ag-axis')+ticks+
    label(x(0)-10,y(0)+14,'0')+label(368,y(0)+4,'x','ag-letter')+label(x(0),13,'y','ag-letter')+
    '<g clip-path="url(#ag-clip)">'+objects+'</g>'+marks+'</svg>';
}
