import {expr, certificate, readCertificate} from './trig-lean.js?v=trig-kernel-1';
import {loadEngine} from './analytic-lean.js?v=analytic-path-1';
import {practiceReasons} from '../../curriculum/reasons.js';
export {progressKey,restored,rowStamp,proofStamp,completed} from './curriculum-credit.js?v=workbook-sequence-1';
import {inequalityParts} from './analytic-answer.js?v=workbook-sequence-1';

export const blank = row => ({values:Array(row.targets?.length || 1).fill(''),reason:''});

// Only this grammar emits symbolic Lean expressions. Variable names come from
// the exercise and map to distinct primes, shared by the target and the input.
const primes=[2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101];
const clean=value=>value.replace(/[−–]/g,'-').replace(/[×·⋅]/g,'*').replace(/÷/g,'/').replace(/²/g,'^2').replace(/³/g,'^3').trim();
export function symbolic(source,variables) {
  if(typeof source!=='string' || !source.trim() || source.length>170)throw Error('expression');
  const tokens=clean(source).match(/\d+(?:\.\d+)?|\.\d+|[A-Za-z]|[^\s]/g)||[];
  let i=0;
  function atom(){
    const token=tokens[i++];
    if(token==='('){const x=sum();if(tokens[i++]!==')')throw Error('parentheses');return x;}
    if(/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(token||'')){
      if(token.length>18)throw Error('number');
      const places=token.split('.')[1]?.length||0, n=BigInt(token.replace('.',''));
      return {lean:`(.val (${n}/${10n**BigInt(places)}))`,cost:1};
    }
    let v=variables.indexOf(token);
    if(v<0 && /^[A-Za-z]$/.test(token||''))v=variables.findIndex(x=>x.toLowerCase()===token.toLowerCase());
    if(v<0||v>=primes.length)throw Error('variable');
    return {lean:'(.var '+primes[v]+')',cost:1};
  }
  function node(op,a,b,cost){
    if(cost>64)throw Error('expression too large');
    return {lean:'(.'+op+' '+a.lean+(b?' '+b:'')+')',cost};
  }
  function signed(){
    if(tokens[i]==='+'){i++;return signed();}
    if(tokens[i]==='-'){i++;const a=signed();return node('neg',a,'',a.cost);}
    let a=atom();
    if(tokens[i]==='^'){
      i++;const n=tokens[i++];
      if(!/^\d{1,2}$/.test(n||'')||Number(n)>12)throw Error('power');
      a=node('pow',a,String(Number(n)),Math.max(1,a.cost*Number(n)));
    }
    return a;
  }
  function product(){
    let a=signed();
    while(i<tokens.length){
      const op=tokens[i];
      if(op==='*'||op==='/')i++;
      else if(op!=='(' && !/^[A-Za-z]$/.test(op))break;
      const b=signed();
      a=node(op==='/'?'div':'mul',a,b.lean,a.cost+b.cost);
    }
    return a;
  }
  function sum(){
    let a=product();
    while(['+','-'].includes(tokens[i])){
      const op=tokens[i++],b=product();
      a=node('add',a,op==='-'?'(.neg '+b.lean+')':b.lean,a.cost+b.cost);
    }
    return a;
  }
  const result=sum();
  if(i!==tokens.length)throw Error('trailing input');
  return result.lean;
}
function substituteSymbols(input,bindings){
  if(!bindings)return input;
  const tokens=s=>clean(s).replace(/√\s*([a-zA-Z])\b/g,'sqrt($1)').replace(/√/g,'sqrt')
    .match(/\d+(?:\.\d+)?|\.\d+|[a-zA-Z]+|[^\s]/g)||[];
  const source=tokens(input),rules=Object.entries(bindings).map(([key,value])=>[tokens(key),value]);
  rules.sort(([a],[b])=>b.length-a.length);
  const result=[];
  for(let i=0;i<source.length;){
    const match=rules.find(([key])=>key.every((token,j)=>source[i+j]===token) &&
      !(key[1]==='^' && source[i+key.length]==='^'));
    if(match){result.push('('+match[1]+')');i+=match[0].length;}
    else result.push(source[i++]);
  }
  return result.join(' ');
}
function formula(row,input,variables){
  if(row.kind==='expression')return symbolic(substituteSymbols(input,row.symbols),variables);
  const sides=input.split('=');
  if(sides.length!==2)throw Error('equation');
  return '(.add '+symbolic(sides[0],variables)+' (.neg '+symbolic(sides[1],variables)+'))';
}
const list=xs=>'['+xs.join(', ')+']';
const reasons=Object.keys(practiceReasons);
function claim(row,values,entries){
  if(!Array.isArray(values)||values.length!==(row.targets?.length||1)||values.some(s=>typeof s!=='string'||!s.trim()||s.length>180))return 'false';
  if(row.kind==='choice'){
    const v=values[0];
    if(!/^\d$/.test(v)||Number(v)>=row.options.length)return 'false';
    return `(TrigPractice.Part.choice ${row.correct} (some ${Number(v)})).check`;
  }
  if(row.kind==='inequality'){
    const target=inequalityParts(row.target);
    try {
      const entered=inequalityParts(values[0]), vars=['x','y'];
      if(entered.strict!==target.strict)return 'false';
      return 'CurriculumRows.sameHalfPlane '+symbolic(target.residual,vars)+' '+symbolic(entered.residual,vars);
    }catch{return 'false';}
  }
  if(row.kind==='equation'||row.kind==='expression'){
    const variables=[...new Set(row.target.match(/[A-Za-z]/g)||[])];
    const target=formula(row,row.target,variables);
    let input;
    try{input=formula(row,values[0],variables);}catch{return 'false';}
    return `CurriculumRows.expression ${target} ${input} ${row.kind==='equation'}`;
  }
  const inputs=values.map(expr);
  if(row.kind==='sample')return 'CurriculumRows.aboveMean '+list(inputs);
  if(row.kind==='medians'){
    const sample=entries[row.from[0]-1].values;
    if(!Array.isArray(sample)||sample.length!==4)return 'false';
    return 'CurriculumRows.medianWitness '+list(sample.map(expr))+' '+list(inputs);
  }
  const targets=row.targets.map(expr);
  const places=values.map(s=>row.exact?0:Math.min(25,/^[+−-]?\d*[.,](\d+)$/.exec(s.trim())?.[1].length||0));
  if(row.kind==='set')return 'CurriculumRows.unordered '+list(targets)+' '+list(inputs.map((v,i)=>'('+v+', '+places[i]+')'));
  if(row.kind!=='numbers')throw Error('unknown claim type');
  return targets.map((t,i)=>`CurriculumRows.number ${t} ${inputs[i]} ${places[i]}`).join(' && ');
}
export function jobFor(rows,entries) {
  if(!rows.length || rows.length!==entries.length)throw Error('missing rows');
  const terms=rows.map((row,i)=>{
    const entry=entries[i],selected=reasons.indexOf(entry.reason);
    const allowed=[row.reason,...(row.also||[])].map(id=>{
      const n=reasons.indexOf(id);if(n<0)throw Error('unknown reason');return n;
    });
    const reason=selected<0?'false':`(${list(allowed)} : List Nat).contains ${selected}`;
    const premises=(row.from||[]).map(n=>{
      if(!Number.isInteger(n)||n<1||n>i)throw Error('invalid supporting row');
      return 'row'+n;
    });
    return [...premises,reason,'('+claim(row,entry.values,entries)+')'].join(' && ');
  });
  const names=terms.map((_,i)=>'row'+(i+1));
  const lines=terms.map((term,i)=>'  let '+names[i]+' := '+term);
  return {definition:['def verdicts : List Bool :=',...lines,'  '+list(names)].join('\n'),count:rows.length};
}
export function librarySource(core,rows) {
  return 'import Init.Data.Rat\n'+core+'\n'+rows.replace(/^import Init.Data.Rat\r?\n/,'');
}
let library;
async function fetchText(path){
  const r=await fetch(new URL('../../'+path+'?v=workbook-sequence-1',import.meta.url));
  if(!r.ok)throw Error('missing proof library');return r.text();
}
export async function verifyRows(rows,entries) {
  const job=jobFor(rows,entries);
  library??=Promise.all([fetchText('trigonometry/Check.lean'),fetchText('curriculum/Rows.lean')])
    .then(([core,rules])=>librarySource(core,rules)).catch(e=>{library=null;throw e;});
  const [src,{runLean}]=await Promise.all([library,loadEngine()]);
  let mask=(1n<<BigInt(job.count))-1n;
  for(let round=0;round<2;round++){
    const verdict=readCertificate(await runLean(src+'\n'+certificate(job,mask,'CurriculumSubmission')),job,'CurriculumSubmission');
    if(verdict.clean&&verdict.mask===mask)return rows.map((_,i)=>!!(mask&(1n<<BigInt(i))));
    if(verdict.mask===undefined||verdict.mask===mask)break;
    mask=verdict.mask;
  }
  throw Error('no kernel certificate');
}
