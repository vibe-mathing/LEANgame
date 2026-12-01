// Scene primitives use screen coordinates. Mathematical constructions below use y upwards.
export const line = (a,b) => ['line',...a,...b];
export const dash = (a,b) => ['dash',...a,...b];
export const dot = p => ['dot',...p];
export const text = (x,y,s,anchor='middle') => ['text',x,y,s,anchor];
export const path = d => ['path',d];
export const points = pts => ['polyline',pts];
export const scene = (...items) => ({items:items.filter(Boolean)});
export const caption = s => s ? text(200,231,s) : null;
export const bi = (he,en) => ({he,en});
export const rad = a => a*Math.PI/180;
export const deg = a => a*180/Math.PI;
export const pt = (origin,r,angle) => [origin[0]+r*Math.cos(rad(angle)),origin[1]-r*Math.sin(rad(angle))];
export function arc(origin,r,start,end) {
  const p=pt(origin,r,start), q=pt(origin,r,end);
  return path('M '+p.join(' ')+' A '+r+' '+r+' 0 '+(Math.abs(end-start)>180?1:0)+' '+(end<start?1:0)+' '+q.join(' '));
}
export function arrow(a,b,size=7) {
  const dir=deg(Math.atan2(a[1]-b[1],b[0]-a[0]));
  return [line(a,b),points([pt(b,size,dir+155),b,pt(b,size,dir-155)])];
}
export function arrowArc(origin,r,start,end) {
  const q=pt(origin,r,end), heading=end+(end>=start?90:-90);
  return [arc(origin,r,start,end),points([pt(q,7,heading+150),q,pt(q,7,heading-150)])];
}
export function fit(vertices,box=[60,32,335,186]) {
  const xs=vertices.map(p=>p[0]),ys=vertices.map(p=>p[1]);
  const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
  const scale=Math.min((box[2]-box[0])/(xmax-xmin||1),(box[3]-box[1])/(ymax-ymin||1));
  return vertices.map(([x,y])=>[(box[0]+box[2])/2+scale*(x-(xmin+xmax)/2),(box[1]+box[3])/2-scale*(y-(ymin+ymax)/2)]);
}
export function edgeLabel(a,b,centre,s,dist=15) {
  if(!s)return null;
  const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2], dx=b[0]-a[0],dy=b[1]-a[1],norm=Math.hypot(dx,dy);
  const n=[-dy/norm,dx/norm];
  if(n[0]*(mid[0]-centre[0])+n[1]*(mid[1]-centre[1])<0){n[0]*=-1;n[1]*=-1;}
  return text(mid[0]+n[0]*dist,mid[1]+n[1]*dist+4,s);
}
export function triangle(vertices,{names=[],sides=[],angle,angleLabel,atRight,footer,extra}={}) {
  const p=fit(vertices), c=[0,1].map(k=>p.reduce((t,v)=>t+v[k],0)/3);
  const items=[points([...p,p[0]])];
  for(let i=0;i<3;i++){
    const [x,y]=p[i],dx=x-c[0],dy=y-c[1],len=Math.hypot(dx,dy);
    if(names[i])items.push(text(x+13*dx/len,y+14*dy/len+4,names[i]));
    if(sides[i])items.push(edgeLabel(p[i],p[(i+1)%3],c,sides[i]));
  }
  const mark=(i,right)=>{
    const o=p[i],u=p[(i+1)%3],v=p[(i+2)%3];
    const a=deg(Math.atan2(o[1]-u[1],u[0]-o[0])),b=deg(Math.atan2(o[1]-v[1],v[0]-o[0]));
    const turn=((b-a+540)%360)-180;
    if(right) {
      const m=pt(o,10,a),n=pt(o,10,b);
      items.push(points([m,[m[0]+n[0]-o[0],m[1]+n[1]-o[1]],n]));
    } else {
      items.push(arc(o,20,a,a+turn));
      if(angleLabel){const pos=pt(o,44,a+turn/2);items.push(text(pos[0],pos[1]+4,angleLabel));}
    }
  };
  if(angle!=null)mark(angle,false);
  if(atRight!=null)mark(atRight,true);
  if(extra)items.push(...extra(p,c));
  return scene(...items,caption(footer));
}
export function axes(origin=[200,110],complex=false) {
  return [...arrow([35,origin[1]],[365,origin[1]]),...arrow([origin[0],197],[origin[0],17]),
    text(372,origin[1]+16,complex?'Re':'x'),text(origin[0]-15,20,complex?'Im':'y')];
}
export function unit(rays,{footer,rotation,chord,projection,complex=false}={}) {
  const o=[200,107],r=78;
  const items=[...axes(o,complex),['circle',...o,r]];
  for(const [angle,label] of rays) {
    const p=pt(o,r,angle);
    items.push(line(o,p),dot(p));
    if(projection)items.push(dash(p,[p[0],o[1]]));
    if(label){const q=pt(o,r+15,angle);items.push(text(q[0],q[1]+4,label));}
  }
  if(chord){items.push(line(pt(o,r,chord[0]),pt(o,r,chord[1])));}
  if(rotation!=null)items.push(...arrowArc(o,30,0,rotation));
  return scene(...items,caption(footer));
}
export function plot({lo=0,hi=2*Math.PI,min=-1.4,max=1.4,curves=[],guides=[],ticks=[],levels=[],dots=[],footer,xname='x',yname='y',areas=[],equalScale=false}={}) {
  if(equalScale) {
    const unit=Math.max((hi-lo)/292,(max-min)/139);
    const cx=(lo+hi)/2, cy=(min+max)/2;
    lo=cx-146*unit; hi=cx+146*unit; min=cy-69.5*unit; max=cy+69.5*unit;
  }
  const px=x=>52+292*(x-lo)/(hi-lo), py=y=>179-139*(y-min)/(max-min);
  const base=Math.max(40,Math.min(179,py(0))), vert=Math.max(52,Math.min(344,px(0)));
  const items=[];
  for(const [f,g,a,b] of areas) {
    const coords=(fn,start,end)=>Array.from({length:61},(_,i)=>{const x=start+(end-start)*i/60;return [px(x),py(fn(x))].join(' ');});
    items.push(['fillpath','M '+coords(f,a,b).concat(coords(g,b,a)).join(' L ')+' Z']);
  }
  items.push(...arrow([41,base],[356,base]),...arrow([vert,187],[vert,24]),text(366,base+15,xname),text(vert-14,24,yname));
  for(const level of levels){const [y,label]=level;items.push(dash([52,py(y)],[344,py(y)]));if(label)items.push(text(45,py(y)+4,label,'end'));}
  for(const [x,label] of ticks){items.push(line([px(x),base-3],[px(x),base+3]));if(label)items.push(text(px(x),base+19,label));}
  for(const guide of guides){const [x,y]=guide;items.push(dash([px(x),base],[px(x),py(y)]));}
  for(const f of curves) {
    let run=[];
    const flush=()=>{if(run.length>1)items.push(points(run));run=[];};
    for(let i=0;i<=180;i++) {
      const x=lo+(hi-lo)*i/180,y=f(x);
      if(!Number.isFinite(y)||y<min||y>max){flush();continue;}
      run.push([+px(x).toFixed(2),+py(y).toFixed(2)]);
    }
    flush();
  }
  for(const [x,y,label] of dots) {
    items.push(dot([px(x),py(y)]));
    if(label)items.push(text(px(x)+10,py(y)-8,label));
  }
  return scene(...items,caption(footer));
}
