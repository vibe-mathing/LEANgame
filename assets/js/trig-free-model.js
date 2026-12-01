import { numberSyntax, variableSyntax } from './numeric-expression.js?v=independent-1';
import { expr, term } from './trig-lean.js?v=trig-alternatives-2';
import { readValues } from './trig-practice-model.js?v=trig-diagrams-1';

const list = values => '['+values.join(',')+']';
const langPair = v => [v?.he,v?.en].filter(Boolean);
const unique = array => [...new Set(array.filter(Boolean))];

export function notation(input) {
  let s=String(input??'').normalize('NFC').trim().replace(/[\u200e\u200f\u2066-\u2069$]/g,'')
    .replace(/\\(?:left|right)\b/g,'').replace(/\\[,;! ]/g,' ').replace(/\\(?:d?frac|tfrac)\b/g,'\\frac')
    .replace(/\\(?:angle|measuredangle)|∠/g,'∢').replace(/\\pi|π/g,'pi').replace(/\\(?:cdot|times)|[⋅·×]/g,'*')
    .replace(/\\(?:ne(?:q)?|not=)\b/g,'≠').replace(/\\leq?\b|<=/g,'≤').replace(/\\geq?\b|>=/g,'≥')
    .replace(/\\infty/g,'∞').replace(/\\in\b/g,'∈').replace(/\\cup/g,'∪').replace(/\\pm/g,'±')
    .replace(/\\alpha\b/g,'α').replace(/\\beta\b/g,'β').replace(/\\theta\b/g,'θ').replace(/\\gamma\b/g,'γ')
    .replace(/\^?\{?\\circ\}?|º/g,'°').replace(/[−–]/g,'-').replace(/[’′]/g,"'").replace(/²/g,'^2').replace(/³/g,'^3')
    .replace(/\\(sin|cos|tan|cot|log|ln|arcsin|arccos|arctan)\b/g,'$1')
    .replace(/\\(?:vec|overline|mathrm|text)\{([^{}]+)\}/g,'$1').replace(/\\[()[\]]/g,'');
  for(let i=0;i<6;i++) {
    const prior=s;
    s=s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'(($1)/($2))').replace(/\\sqrt\{([^{}]+)\}/g,'sqrt($1)')
      .replace(/\^\{([^{}]+)\}/g,'^($1)').replace(/_\{([^{}]+)\}/g,'_$1');
    if(s===prior)break;
  }
  return s.replace(/\\sqrt|√/g,'sqrt').replace(/arcsin|arccos|arctan/gi,v=>'a'+v.slice(3).toLowerCase()).replace(/\s+/g,' ').trim();
}

function canonical(input) {
  const s=notation(input).replace(/(^|[^\p{L}])((?:sin|cos|tan))\s*\(\s*(∢?[A-Za-zα-ω]+)\s*\)/giu,'$1$2$3');
  return s.replace(/[A-Za-z]{4,}/g,word=> /^(?:sin|cos|tan)[A-Z]/.test(word)?word:word.toLowerCase()).replace(/\s+/g,'').replace(/[.;]$/,'');
}

function leftKeys(name) {
  const keys=[canonical(name)], s=notation(name);
  if (/^[A-Z]{2}$/.test(s))keys.push(s[1]+s[0]);
  const a=/^(sin|cos|tan)?\s*\(?∢([A-Z])([A-Z])([A-Z])\)?$/.exec(s);
  if(a)keys.push(canonical((a[1]||'')+'∢'+a[4]+a[3]+a[2]));
  return unique(keys);
}

function responseFor(f,q) {
  if(f.step!=null) {
    const step=q.steps[f.step*2];
    if(!step)throw Error('Missing answer for '+f.key);
    return step;
  }
  if(f.value!==undefined)return {type:'number',value:String(f.value)};
  return null;
}

export function prepareSpec(spec,q) {
  if(!spec || !spec.goals?.length)throw Error('Missing independent proof goals');
  const byKey=new Map(), byName=new Map(), statements=new Map(), reasons=new Map();
  const facts=[...spec.givens,...spec.facts].map((f,index)=>{
    if(!f.key || byKey.has(f.key) || !f.names?.length)throw Error('Invalid proof fact '+f.key);
    const id=index+1, step=responseFor(f,q);
    const values=step && step.type!=='choice'?readValues(step):[];
    const names=unique([...f.names,...langPair(step?.ask)]);
    const fact={...f,id,step,values,names,kind:({set:'unordered',any:'any',rounded:'rounded'})[step?.type]||'ordered'};
    const add=(map,name)=>{if(name){const ids=map.get(name)||[];if(!ids.includes(id))ids.push(id);map.set(name,ids);}};
    if(step)for(const n of names)for(const k of leftKeys(n))add(byName,k);
    for(const alias of [...(f.statements||[]),...(!step?names:[])])add(statements,canonical(alias));
    byKey.set(f.key,fact);return fact;
  });
  const requireKey=k=>{if(!byKey.has(k))throw Error('Unknown fact '+k);return byKey.get(k).id;};
  const rules=spec.rules.map(rule=>{
    if(!rule.reason?.he||!rule.reason.en||!Array.isArray(rule.needs))throw Error('Invalid proof rule '+rule.to);
    const key=rule.reason.en;
    const arithmetic=/^(?:calculation(?: and substitution)?|algebra(?:ic calculation)?|substitution and calculation)$/i.test(key);
    if(!reasons.has(key))reasons.set(key,{...rule.reason,key,id:arithmetic?2:4+reasons.size});
    return {reason:reasons.get(key).id,to:requireKey(rule.to),needs:rule.needs.map(requireKey)};
  });
  const symbols=new Map();
  for(const f of facts) {
    if(f.values.length!==1 || f.kind==='any')continue;
    for(const name of f.names) {
      const n=notation(name);
      if(!n || n.length>65 || /[=<>{}#]/.test(n) || /^\d+(\.\d+)?$/.test(n))continue;
      const variants=[n];
      const trig=/^(sin|cos|tan)\s*\(?\s*(∢?[A-Za-zΑ-ω]+)\s*\)?$/.exec(n);
      if(trig)variants.push(trig[1]+'('+trig[2]+')',trig[1]+' '+trig[2],trig[1]+trig[2]);
      if(/^[A-Z]{2}$/.test(n))variants.push(n[1]+n[0]);
      for(const a of variants)if(!symbols.has(a))symbols.set(a,f.id);
    }
  }
  const patterns=[...symbols].sort((a,b)=>b[0].length-a[0].length).map(([name,id])=>{
    const pattern=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s*');
    return [new RegExp('(?<![\\p{L}_#])'+pattern+'(?![\\p{L}\\d_])','gu'),id];
  });
  const prepared={facts,byKey,byName,statements,reasons,rules,patterns,givens:spec.givens.map(f=>requireKey(f.key)),goals:spec.goals.map(requireKey)};
  prepared.localE=symbols.get('e');
  prepared.goalSets=(spec.goalSets??[spec.goals]).map(set=>set.map(requireKey));
  prepared.forms=facts.flatMap(f=>unique([...(f.statements||[]),...(!f.step?f.names:[])]).flatMap(name=>{
    const sides=notation(name).split('=');
    if(sides.length!==2)return [];
    const terms=sides.map(x=>expression(x,prepared));
    return terms.includes('.bad') || !terms.join('').includes('(.var ') ? [] : [{id:f.id,terms}];
  }));
  // A stated difference or sum is an equation between its two segments even
  // when the student adds it under its verbal name (e.g. "leg difference").
  prepared.compound=[];
  for(const f of facts){
    if(f.values.length!==1)continue;
    const parts=f.names.map(notation).map(n=>/^([A-Z]{2})\s*([+-])\s*([A-Z]{2})$/.exec(n)).find(Boolean);
    if(!parts||!symbols.has(parts[1])||!symbols.has(parts[3]))continue;
    const lhs=expression('('+parts[1]+')'+parts[2]+'('+parts[3]+')',prepared);
    if(lhs!=='.bad')prepared.compound.push('('+f.id+',('+lhs+','+expr(f.values[0])+'))');
  }
  return prepared;
}

function mathAST(source,spec) {
  let s=notation(source);
  if(!s || s.length>450 || s.includes('#'))return NaN;
  // A quantity named e (for example the observer's eye height) shadows Euler's constant.
  if(spec.localE)s=s.replace(/(?<![\p{L}\d_])e(?![\p{L}\d_])/gu,'#'+spec.localE);
  const closed=numberSyntax(s);
  if(typeof closed==='string' || Array.isArray(closed))return closed;
  for(const [re,id] of spec.patterns)s=s.replace(re,'#'+id);
  return variableSyntax(s);
}
const expression=(s,spec)=>term(mathAST(s,spec));

function components(text, width) {
  let s=text.trim();
  if(width===1 && !s.includes(';'))return [s];
  if((/^[({[]/.test(s) && /[)}\]]$/.test(s)))s=s.slice(1,-1);
  if(s.includes(';'))return s.split(';').map(x=>x.trim().replace(/^\(([^()]*)\)$/,'$1')).flatMap(x=>x.includes(',')?x.split(','):x);
  return s.split(',').map(x=>x.trim().replace(/^\(([^()]*)$/,'$1').replace(/^([^()]*)\)$/,'$1'));
}

function inputFor(f,rhs,spec) {
  if(f.step.type==='choice') {
    const correct=f.step.options[f.step.correct];
    return langPair(correct).some(v=>canonical(v)===canonical(rhs)) ? 'none' : null;
  }
  const entries=components(rhs,f.kind==='any'?1:f.values.length);
  const unit=angleUnit(f);
  const values=entries.map(e=>{
    let input=e.trim();
    if(input.endsWith('°')) {
      if(unit==='rad')input='rad('+input.slice(0,-1)+')';
      else if(unit==='°')input=input.slice(0,-1);
      else return '.bad';
    } else if(/\s+rad$/i.test(input)) {
      const v=input.replace(/\s+rad$/i,'');
      if(!unit)return '.bad';
      input=unit==='°'?'deg('+v+')':v;
    }
    return expression(input,spec);
  });
  return values.includes('.bad')?null:'(some '+list(values)+')';
}

function angleUnit(f) {
  if(f.unit)return f.unit;
  const labels=f.names.join(' ');
  if(/radians?|רדיאנ/i.test(labels))return 'rad';
  if(/degrees?|מעלות/i.test(labels))return '°';
  if(f.names.some(n=>/^[∢∠][A-Z]{3}$/.test(n)))return '°';
  return '';
}

export function readClaim(spec,text) {
  const norm=notation(text), parts=norm.split('='), reads=[], candidates=[];
  function record(id,entry,places){reads.push('⟨'+id+','+entry+','+places+'⟩');candidates.push(id);}
  for(const id of spec.statements.get(canonical(norm))||[])record(id,'none',0);
  if(parts.length>=2 && parts.every(p=>p.trim())) {
    // The subject or the statement on its right may itself contain an equality.
    const pairs=[];
    for(let i=1;i<parts.length;i++){
      const a=parts.slice(0,i).join('='), b=parts.slice(i).join('=');
      pairs.push([a,b],[b,a]);
    }
    for(const [name,value] of pairs)for(const id of spec.byName.get(canonical(name))||[]) {
      const f=spec.facts[id-1], entry=inputFor(f,value,spec);
      const digits=/^[+-]?\d*[.,](\d{2,})°?$/.exec(value.trim())?.[1].length||0;
      if(entry!==null)record(id,entry,digits);
    }
  }
  const equation=parts.length===2 ? parts.map(s=>expression(s,spec)) : [];
  return {readings:unique(reads),candidates,equation:equation.length===2 && !equation.includes('.bad')?'(some ('+equation.join(',')+'))':'none'};
}

export const givenReason='given', calculationReason='algebra';
export function proofJob(spec,rows) {
  const names=unique(rows.filter(r=>r.reason==='define').map(r=>notation(r.text).split('=')[0].trim())
    .filter(n=>/^u_[1-9]\d{0,2}$/.test(n) && !spec.byName.has(canonical(n))));
  const extra=names.map((name,i)=>[new RegExp('(?<![\\p{L}\\d_])'+name+'(?![\\p{L}\\d_])','gu'),spec.facts.length+1+i]);
  const context={...spec,patterns:[...extra,...spec.patterns]};
  const data=spec.facts.map(f=>'⟨'+f.id+',.'+f.kind+','+list(f.values.map(expr))+'⟩');
  const rules=spec.rules.map(r=>'⟨'+r.reason+','+list(r.needs)+','+r.to+'⟩');
  const equations=[], proposed=new Set();
  const inputs=rows.map((row,i)=>{
    const parsed=readClaim(context,row.text);
    for(const id of parsed.candidates)proposed.add(id);
    if(parsed.equation!=='none')equations.push(new Set(parsed.equation.match(/\(\.var \d+\)/g)||[]));
    const reason=row.reason===givenReason?1:row.reason===calculationReason?2:row.reason==='define'?3:spec.reasons.get(row.reason)?.id||0;
    const refs=Array.isArray(row.refs)&&row.refs.every(n=>Number.isSafeInteger(n)&&n>=1&&n<=i)&&new Set(row.refs).size===row.refs.length ? row.refs : [0];
    return '⟨'+list(parsed.readings)+','+parsed.equation+','+reason+','+list(refs)+'⟩';
  });
  const forms=spec.forms.filter(f=>{
    const vars=f.terms.join(' ').match(/\(\.var \d+\)/g)||[];
    return equations.some(eq=>vars.every(v=>eq.has(v)));
  })
    .map(f=>'('+f.id+',('+f.terms.join(',')+'))');
  const nonnegative=spec.facts.filter(f=>f.nonnegative===true).map(f=>f.id);
  const mayFinish=spec.goalSets.some(set=>set.every(k=>proposed.has(k)));
  return {independent:true,mayFinish,count:rows.length+1,definition:'open IndependentTrig\n'+
    'def exercise : Exercise := ⟨'+list(data)+','+list(spec.givens)+','+list(rules)+','+list(spec.goalSets.map(list))+','+list(unique(forms))+','+list(nonnegative)+','+list(spec.compound)+'⟩\n'+
    'def verdicts := IndependentTrig.check exercise ('+list(inputs)+' : List IndependentTrig.Row)'};
}

export function factName(f,lang='he') {
  const mathematical=f.names.find(n=>!/[א-ת]/.test(n) && /^(?:[A-Z]{1,3}|[a-zα-ω](?:_[0-9]+)?|(?:sin|cos|tan)\s*\(?[∢A-Zα-ω]+\)?)$/.test(n));
  return mathematical || f.names.find(n=>lang==='he'?/[א-ת]/.test(n):!/[א-ת]/.test(n)) || f.names[0];
}
export function factText(f,lang='he') {
  const name=factName(f,lang);
  if(!f.step)return name;
  const value=f.step.type==='choice' ? f.step.options[f.step.correct][lang]||f.step.options[f.step.correct].he :
    (f.kind==='any' ? f.values.slice(0,1) : f.values).join('; ');
  const unit=f.step.type!=='choice' && f.values.length===1 ? angleUnit(f) : '';
  return name+' = '+value+(unit==='°'?'°':unit==='rad'?' rad':'');
}
