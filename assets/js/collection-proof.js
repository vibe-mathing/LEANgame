// Editable claim–reason proofs, including the case splits and verbal conclusions of a workbook.
import { REASONS } from './data.js';
import * as geometry from './geo.js';
const {checkProof, exactFact, parseClaim, prepareProblem} = geometry;
import { claimContext, drawingScale, holds, labelOffsets } from './qparse.js';

export const format = 'leangame-proof-collection-v1';
const text = (v, max = 1200) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const indexes = (v, max) => Array.isArray(v) && new Set(v).size === v.length &&
  v.every(k => Number.isInteger(k) && k >= 1 && k <= max);
export const collectionText = s => String(s ?? '').normalize('NFC').trim().replace(/[\u200e\u200f\u2066-\u2069]/g, '')
  .replace(/[−–]/g, '-').replace(/∠/g, '∢').replace(/\s+/g, ' ');
const norm=collectionText;

export function validateQuestion(q) {
  const fail = message => { throw Error(`שאלה ${q?.n ?? '?'} · ${message}`); };
  if (!q || !Number.isSafeInteger(q.n) || q.n < 1 || !text(q.title, 120) || !text(q.statement, 3500)) fail('חסרים מספר, כותרת או נוסח');
  const pts = Object.entries(q.points || {});
  if (pts.length < 3 || pts.length > 26 || !pts.every(([k,p]) => /^[A-Z]$/.test(k) && Array.isArray(p) && p.length === 2 && p.every(v => Number.isFinite(v) && Math.abs(v)<1e7))) fail('נקודות השרטוט אינן תקינות');
  const ptsOk = names => Array.isArray(names) && names.length === new Set(names).size && names.every(k => typeof k === 'string' && Object.hasOwn(q.points,k));
  if(q.pointCases && (Object.keys(q.pointCases).length!==1 || Object.entries(q.pointCases).some(([k,names])=>
    !/^[A-Z]$/.test(k) || Object.hasOwn(q.points,k) || !ptsOk(names) || names.length<2))) fail('בדקו את המיקומים החלופיים של הנקודה');
  const pair = a => ptsOk(a) && a.length === 2 && Math.hypot(...q.points[a[0]].map((x,i) => x-q.points[a[1]][i])) > 1e-8;
  if (q.labelOffset && Object.entries(q.labelOffset).some(([k,p])=>!Object.hasOwn(q.points,k) || !Array.isArray(p) || p.length!==2 || p.some(v=>!Number.isFinite(v)||Math.abs(v)>60))) fail('מיקום תווית לא תקין');
  if (!Array.isArray(q.segments) || !q.segments.length || q.segments.some(s => typeof s !== 'string' || !pair([...s]))) fail('קטע מפנה לנקודה חסרה או חופפת');
  if (!Array.isArray(q.circles ?? []) || (q.circles || []).some(c => !pair(c))) fail('מעגל לא תקין');
  if (!Array.isArray(q.arcs ?? []) || (q.arcs || []).some(a => !ptsOk([a.center,a.from,a.to]) || a.upper !== true)) fail('חצי מעגל לא תקין');
  for (const {center,from,to} of q.arcs || []) {
    const [o,a,b]=[center,from,to].map(k=>q.points[k]);
    const tol=1e-6*Math.max(1,Math.abs(a[0]-b[0]));
    if (Math.abs(a[1]-b[1])>tol || Math.hypot((a[0]+b[0])/2-o[0],(a[1]+b[1])/2-o[1])>tol) fail('מרכז חצי המעגל צריך להיות באמצע הקוטר האופקי');
  }
  if (!Array.isArray(q.marks ?? []) || (q.marks || []).some(m => !m || !['tick','par','right','arc','len'].includes(m.type) ||
    (['right','arc'].includes(m.type) ? !(typeof m.ang === 'string' && m.ang.length===3 && ptsOk([...m.ang])) : !(typeof m.seg === 'string' && pair([...m.seg]))) ||
    (m.label != null && !/^[\dA-Za-z .°√/×+?=−-]{1,36}$/u.test(m.label)) ||
    ['n','r'].some(k => m[k]!=null && (!Number.isFinite(m[k]) || m[k]<0 || m[k]>100)))) fail('סימון שרטוט לא תקין');
  if (!Array.isArray(q.steps) || !q.steps.length || q.steps.length>150) fail('חסרה טבלת פתרון');
  if (q.en && (!text(q.en.title,160) || !text(q.en.statement,4000) || !Array.isArray(q.en.steps) ||
      q.en.steps.length!==q.steps.length || q.en.steps.some(r=>!Array.isArray(r) || r.length!==2 || !r.every(s=>text(s))))) fail('בדקו את נוסח השאלה והפתרון באנגלית');
  for (const [i,row] of q.steps.entries()) {
    if (!Array.isArray(row) || row.length!==3 || !text(row[0]) || !text(row[1]) || !indexes(row[2],i)) fail(`בדקו טענה, נימוק ושורות קודמות בשורה ${i+1}`);
    if (row[1]==='נתון' && row[2].length) fail(`לנתון בשורה ${i+1} אין שורות מקור`);
  }
  if (!indexes(q.goals,q.steps.length) || !q.goals.length || q.goals.some(n => q.steps[n-1][1]==='נתון')) fail('בדקו את מסקנות החובה');
  if (!Array.isArray(q.alternatives ?? []) || (q.alternatives || []).some(a => !Number.isInteger(a.row) || a.row<1 || a.row>q.steps.length ||
    !text(a.claim) || !text(a.reason) || !indexes(a.needs,a.row-1))) fail('דרך חלופית לא תקינה');
  return q;
}

export function readCollection(data) {
  if (data?.format!==format || !text(data.title,120) || !Array.isArray(data.questions) || !data.questions.length || data.questions.length>250) throw Error('קובץ אסופת השאלות אינו תקין');
  const numbers = new Set();
  for (const q of data.questions) {
    validateQuestion(q);
    if (numbers.has(q.n)) throw Error(`מספר שאלה כפול: ${q.n}`);
    numbers.add(q.n);
  }
  return data;
}

export function drawingFor(q) {
  const circs=(q.circles || []).map(([o,r]) => ({o,r}));
  return {points:q.points, segments:q.segments, marks:q.marks || [], semicircles:q.arcs || [],
    labelOffset:{...labelOffsets(q.points,q.segments,circs),...q.labelOffset},
    config:circs.map(({o,r}) => ({type:'circle',o,on:[r]}))};
}

// Check the elementary measurements that the ordinary question editor can test against a
// drawing. Multi-case conclusions and statements to be proved are never treated as givens.
export function checkDrawingGivens(q) {
  const elementary=/^(?:[A-Z]{2}|[∢∠][A-Z]{3})\s*(?:=|⊥|∥|>|<)\s*(?:[A-Z]{2}|[∢∠][A-Z]{3}|\d+(?:\.\d+)?°?)$/;
  const parts=q.steps.filter(([,reason])=>reason==='נתון').flatMap(([s])=>s.split(/[,;]/)).map(s=>s.trim());
  const cases=Object.entries(q.pointCases || {});
  const positions=cases.length?cases[0][1].map(k=>({...q.points,[cases[0][0]]:q.points[k]})):[q.points];
  const errors=new Set();
  for(const points of positions) {
    const ctx=claimContext(points,{});
    const claims=parts.filter(s=>elementary.test(s)).map(s=>({s,parsed:parseClaim(s,ctx)}));
    const {scale}=drawingScale(claims.filter(c=>c.parsed.ok).map(c=>c.parsed.claim),points);
    for(const c of claims)if(!c.parsed.ok || holds(c.parsed.claim,points,scale)===false)errors.add(c.s);
  }
  return [...errors];
}

export function caseCaption(q,english) {
  const pair=Object.entries(q.pointCases||[])[0];
  if(!pair)return '';
  const [name,labels]=pair;
  return english?`${labels.join(', ')} mark the possible positions of ${name}.`:`המיקומים האפשריים של ${name} מסומנים בשרטוט באותיות ${labels.join(', ')}.`;
}

const compiled = new WeakMap();
export function rulesFor(q) {
  if (compiled.has(q)) return compiled.get(q);
  const drawing = drawingFor(q);
  const ctx=claimContext(q.points,{segs:q.segments,circs:(q.circles||[]).map(([o,r])=>({o,r}))});
  const keys = new Map();
  function key(value) {
    const s=norm(value);
    if (keys.has(s)) return keys.get(s);
    let k=s;
    // Textual case distinctions retain their wording. The geometric parser recognises equivalent
    // angle names, reversed segments and sides of a single equation in purely mathematical rows.
    if (/^[A-Z0-9∢△≅∼∥⊥+\-*/·²√=<>≤≥():.°\s]+$/u.test(s) && s.length<160 &&
        !/[;,:]/.test(s) && (s.match(/[=<>≤≥]/g)||[]).length<=1 &&
        !(s.match(/\d+(?:\.\d+)?/g)||[]).some(n=>n.replace('.','').length>12 || (n.split('.')[1]?.length||0)>9)) {
      const c=parseClaim(s,ctx);
      const exact=c.ok && exactFact(geometry,c.claim,ctx);
      if (exact && !exact.startsWith('reflexive:')) k='math:'+exact;
      else {
        const plain=s.replace(/\s/g,'');
        k=plain.includes('=')?plain.split('=').sort().join('='):plain;
      }
    }
    if (keys.size<1500) keys.set(s,k);
    return k;
  }
  const rules=q.steps.map(([claim,reason,needs],i)=>({key:key(claim),reason:norm(reason),needs,id:i+1}));
  q.en?.steps.forEach(([claim,reason],i)=>rules.push({key:key(claim),reason:norm(reason),needs:q.steps[i][2],id:i+1}));
  for (const a of q.alternatives||[]) rules.push({key:key(a.claim),reason:norm(a.reason),needs:a.needs,id:a.row});
  const out={rules,key,ctx,drawing}; compiled.set(q,out); return out;
}

export function modelRows(q) {
  return q.steps.map(([claim,reason,refs])=>({text:claim,reason,refs:[...refs]}));
}

export const schoolReasons=Object.fromEntries(Object.entries(REASONS)
  .flatMap(([id,r])=>[r.short?.he,r.name?.he,r.short?.en,r.name?.en].filter(Boolean).map(s=>[norm(s),id])));

// A student can also introduce a geometric claim using the ordinary school checker. Only
// explicitly cited, already established mathematical facts are passed to its selected rule.
export function schoolInference(comp,row,evidence) {
  const reason=schoolReasons[norm(row.reason)];
  if (!reason || ['given','from_diagram'].includes(reason) || reason.startsWith('cons_')) return false;
  const parsed=parseClaim(row.text,comp.ctx);
  if (!parsed.ok || evidence.some(r=>!parseClaim(r.text,comp.ctx).ok)) return false;
  const problem=prepareProblem({...comp.drawing,goal:row.text,givens:evidence.map(r=>({claim:r.text})),allowed:['given',reason]},'L11');
  const rows=evidence.map(r=>({text:r.text,refs:[],reason:'given'}));
  rows.push({text:row.text,reason,refs:evidence.map((_,i)=>i+1)});
  return checkProof(problem,rows).results.at(-1)?.ok ? {problem,rows,reason} : null;
}

export function assess(q,rows) {
  const comp=rulesFor(q), results=[], reached=new Set();
  for (const [i,r] of rows.entries()) {
    let error='', ids=[];
    if (!r || !text(r.text) || !text(r.reason)) error='empty';
    else if (!indexes(r.refs,i) || r.refs.some(n=>!results[n-1].ok)) error='refs';
    else {
      const candidates=comp.rules.filter(rule=>rule.key===comp.key(r.text));
      const justified=candidates.filter(rule=>rule.reason===norm(r.reason));
      const cited=new Set(r.refs.flatMap(n=>results[n-1].ids));
      ids=justified.filter(rule=>rule.needs.every(n=>cited.has(n)) && (!rule.needs.length ? !r.refs.length : true)).map(rule=>rule.id);
      if (!ids.length && schoolInference(comp,r,r.refs.map(n=>rows[n-1]))) ids=candidates.map(rule=>rule.id);
      else if (!ids.length) error=justified.length?'refs':candidates.length?'reason':'claim';
    }
    if (!error) ids.forEach(id=>reached.add(id));
    results.push({ok:!error,error,ids});
  }
  return {results,reached,solved:results.every(r=>r.ok) && q.goals.every(id=>reached.has(id))};
}

export function renumberAfterRemoval(rows,removed) {
  return rows.filter((_,i)=>i+1!==removed).map(r=>({...r,refs:r.refs.filter(n=>n!==removed).map(n=>n>removed?n-1:n)}));
}

// A shortcut proposes ordinary visible rows. It never supplies proof credit.
// A skip can insert missing givens and one intermediate inference.
export function assistedCollectionRows(q,before,entry,{skip=false,english=false}={}){
  const comp=rulesFor(q), checked=assess(q,before), have=new Map();
  checked.results.forEach((r,i)=>{if(r.ok)r.ids.forEach(id=>have.set(id,i+1));});
  const literal=r=>[q.steps[r.id-1][0],q.en?.steps[r.id-1]?.[0]].some(s=>s && norm(s)===norm(entry.text));
  const choices=comp.rules.filter(r=>r.key===comp.key(entry.text) && (!entry.reason || r.reason===norm(entry.reason)))
    .sort((a,b)=>Number(literal(b))-Number(literal(a)));
  for(const choice of choices){
    const added=[],known=new Map(have);
    let bridges=0;
    function insert(id){
      if(known.has(id))return true;
      const [text,reason,needs]=q.steps[id-1];
      if(!skip || (reason!=='נתון' && ++bridges>1) || !needs.every(insert))return false;
      const translated=english&&q.en?q.en.steps[id-1]:[text,reason];
      added.push({text:translated[0],reason:translated[1],refs:needs.map(n=>known.get(n)),skip:true});
      known.set(id,before.length+added.length);
      return true;
    }
    if(!choice.needs.every(insert))continue;
    const wording=english && q.en?q.en.steps[choice.id-1][1]:q.steps[choice.id-1][1];
    const last={text:entry.text,reason:entry.reason||wording,refs:entry.refs.length?entry.refs:choice.needs.map(n=>known.get(n)),
      ...(skip?{skip:true}:{auto:true})};
    const proposal=[...added,last];
    if(assess(q,[...before,...proposal]).results.slice(before.length).every(r=>r.ok))return proposal;
  }
  return null;
}
