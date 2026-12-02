import { claimKey, parseClaim, termKey } from './geo.js?v=explicit-refs-1';
import { expr } from './trig-lean.js?v=trig-alternatives-2';

const list=xs=>'['+xs.join(', ')+']';
// These incidences specify the nondegenerate triangles in each diagram. Metric
// inputs come exclusively from stated givens and cited, already checked rows.
const figures={
  'L11-1':['ABC'],'L11-2':['ABC'],'L11-3':['ABC'],'L11-4':['ABC'],'L11-5':['ABC'],
  'L11-6':['ABC'],'L11-7':['ABC','ABH','ACH'],'L11-8':['ABC'],
  'L11-9':['ABC','ABD','ACD'],'L11-10':['ABC','ABD','ACD'],
  'trig-kite-string':['ABC'],'trig-ladder-foot':['ABC'],'trig-ramp-rise':['ABC'],
  'trig-tower-wire':['ABC'],'trig-two-observers':['ABC','BCD','ABD'],
  'trig-roof-ridge':['ABC','ABH','ACH'],'trig-sail-height-area':['ABC','ABH','ACH'],
  'trig-diagonal-bearing':['ABC','ACD'],'trig-survey-sines':['ABC'],
  'trig-trails-cosine':['ABC'],'trig-chord-radius':['ABC'],'trig-area-to-sine':['ABC']
};
export const freeTrig=key=>Object.hasOwn(figures,key);
export { freeCertified, freeStamp } from './trig-credit.js?v=explicit-refs-1';
export function tableJob(p,rows){
  const key=p.key || `${p.stage}-${p.n}`;
  if(!freeTrig(key))throw Error('Unknown trigonometry diagram');
  const ids=new Map(), positive=new Set(), trigAtoms=new Map();
  const id=s=>{if(!ids.has(s))ids.set(s,ids.size+1);return ids.get(s);};
  id('reason:given');id('reason:algebra');
  function atom(t){
    if(!['ang','seg','area','trig'].includes(t?.kind))throw Error('Unsupported quantity');
    const k=id('val:'+termKey(t));
    if(t.kind==='seg')positive.add(k);
    if(t.kind==='trig'){
      if(!['sin','cos','tan'].includes(t.fn))throw Error('Unsupported function');
      trigAtoms.set(k,`(${k},${atom(t.a)},.${t.fn}d)`);
    }
    return k;
  }
  function side(s,raw){
    if(!s.terms.length && raw) {
      const literal=raw.trim().replace(/[°º]$/,'');
      const output=expr(literal);
      if(output!=='.bad')return `[([],${output})]`;
      // A numerical parser may fold constants. Never substitute a JavaScript
      // floating point value for an untranslatable student expression.
      throw Error('Unsupported numeric expression');
    }
    const terms=s.terms.map(({c,t})=>{
      const fs=t.kind==='mono'?t.f:[{t,e:1}];
      const factors=fs.map(f=>{
        if(!Number.isSafeInteger(f.e)||Math.abs(f.e)>12)throw Error('Unsupported power');
        return `(${atom(f.t)},(${f.e}:Int))`;
      });
      return `(${list(factors)},${expr(String(c))})`;
    });
    if(s.k || !terms.length)terms.push(`([],${expr(String(s.k))})`);
    return list(terms);
  }
  function claim(text){
    try{
      const c=parseClaim(text,p).claim;
      if(c?.type==='eq'){
        const [lhs,rhs]=text.split('=');
        return `(.eqn ${side(c.L,lhs)} ${side(c.R,rhs)})`;
      }
      if(c && ['quad','perp','par','drawn','equi','cong','sim'].includes(c.type))return `(.fact ${id('fact:'+claimKey(c))})`;
    }catch{ /* No proof can cite an untranslated claim. */ }
    return '.invalid';
  }
  const wanted=new Set(rows.map(r=>r.reason)),rules=new Set();
  const add=(reason,needs,gives,sheet=null)=>{
    const reasons=[reason,sheet].filter(r=>r && wanted.has(r));
    if(!reasons.length)return;
    const head=claim(gives), premises=needs.map(claim);
    if(head!=='.invalid' && !premises.includes('.invalid'))
      for(const r of reasons)rules.add(`⟨${id('reason:'+r)},${list(premises)},${head}⟩`);
  };
  for(const triangle of figures[key]){
    for(const a of triangle)for(const b of triangle) {
      if(a===b)continue;
      const c=[...triangle].find(x=>x!==a && x!==b);
      const angle='∢'+b+a+c, right='∢'+a+c+b+' = 90°',tri='S△'+triangle;
      add('perp_def',[a+c+' ⊥ '+b+c],right);
      add('perp_def',[right],a+c+' ⊥ '+b+c);
      add('sin_def',[right],`sin${angle} = ${b+c}/${a+b}`,'sheet_sin_def');
      add('cos_def',[right],`cos${angle} = ${a+c}/${a+b}`,'sheet_cos_def');
      add('tan_def',[right],`tan${angle} = ${b+c}/${a+c}`,'sheet_tan_def');
      add('pythagoras',[right],`${a+b}² = ${a+c}² + ${b+c}²`);
      add('law_cosines',[],`${b+c}² = ${a+b}² + ${a+c}² − 2${a+b}·${a+c}·cos${angle}`,'sheet_law_cosines');
      add('law_sines',[],`${b+c}/sin${angle} = ${a+b}/sin∢${a+c+b}`,'sheet_law_sines');
      add('law_sines',[],`${b+c}·sin∢${a+c+b} = ${a+b}·sin${angle}`,'sheet_law_sines');
      add('tri_area',[],`${tri} = ${a+b}·${a+c}·sin${angle}/2`,'sheet_area_sine');
      add('tri_area',[right],`${tri} = ${a+c}·${b+c}/2`);
      add('tri_area',[a+c+' ⊥ '+b+c],`${tri} = ${a+c}·${b+c}/2`);
      add('tri_sum',[],`${angle} + ∢${a+b+c} + ∢${a+c+b} = 180°`);
      for(const cfg of p.config||[]){
        if(cfg.type==='circle' && [a,b,c].every(x=>cfg.on.includes(x)))for(const pt of cfg.on) {
          add('law_sines_2r',[],`${b+c}/sin${angle} = 2${cfg.o+pt}`,'sheet_law_sines_2r');
          add('law_sines_2r',[],`${b+c} = 2${cfg.o+pt}·sin${angle}`,'sheet_law_sines_2r');
        }
        if(cfg.type==='between' && [cfg.a,cfg.b].includes(b) && [cfg.a,cfg.b].includes(c))
          add('tri_area',[a+cfg.o+' ⊥ '+b+c],`${tri} = ${b+c}·${a+cfg.o}/2`);
      }
    }
  }
  for(const cfg of p.config||[])if(cfg.type==='between')add('segment_add',[],`${cfg.a+cfg.o} + ${cfg.o+cfg.b} = ${cfg.a+cfg.b}`);
  for(const g of p.givens){
    const c=parseClaim(g.claim,p).claim;
    if(c?.type==='quad' && ['rectangle','rect','square'].includes(c.kind))for(let i=0;i<4;i++)
      add('quad_props',[g.claim],`∢${c.P[(i+3)%4]+c.P[i]+c.P[(i+1)%4]} = 90°`);
  }
  const givens=p.givens.map(g=>claim(g.claim)),goal=claim(p.goal);
  if(goal==='.invalid'||givens.includes('.invalid'))throw Error('Invalid exercise givens or goal');
  const inputs=rows.map(row=>{
    const refs=row.refs||[];
    const ok=refs.every(n=>Number.isSafeInteger(n)&&n>=1);
    const places=p.rounding && /^[^=]+=\s*[+-]?\d*[.,](\d+)\s*$/.exec(row.text)?.[1].length;
    return `⟨${ok && !row.cons?claim(row.text):'.invalid'},${id('reason:'+row.reason)},${list(ok?refs:[])},${places>=p.rounding?.min?places:0}⟩`;
  });
  const def=`open TrigTable\ndef figure : Figure := ⟨${list(givens)},${list([...rules])},${list([...positive])},${list([...trigAtoms.values()])},${goal}⟩`;
  return {table:true,definition:`${def}\ndef verdicts := TrigTable.check figure (${list(inputs)} : List Row)`,count:rows.length+1};
}
