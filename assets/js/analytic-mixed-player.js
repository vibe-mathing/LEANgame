import {esc, L} from './i18n.js';
import { copyAnswerAfter, fieldAnswer, namedAnswer, proofLine } from './copy-answer.js';
import {coordinatePlot} from './analytic-practice-graph.js';
import {mountCoordinateVariables} from './analytic-variables.js';
import {completed, figure, mixedTitle, partDone, reasons, rowInputs, showText, signature, stamp, verifyPart, word} from './analytic-mixed-model.js?v=subject-exams-1';

const select=(value,options,first)=>'<option value="">'+first+'</option>'+options.map(([id,label])=>
  '<option value="'+esc(id)+'" '+(id===value?'selected':'')+'>'+esc(label)+'</option>').join('');

export function mountMixedPlayer(host,q,{scope,current,persist,back,backLabel,next,nextLabel,edit,number,preview=false}){
  const revision=signature(q);
  const saved=()=>{const s=current();return s?.signature===revision?s:{signature:revision,parts:{}};};
  const graph=figure(q);
  const picture=coordinatePlot(graph,word('נתוני השאלה','Given coordinates and curves'));
  const names=[...new Set([...q.parts.flatMap(p=>p.rows.flatMap(r=>[r.reason,...r.also])),'substitute','slope','distance','algebra'])];
  const opts=names.map(k=>[k,word(...reasons[k])]).sort((a,b)=>a[1].localeCompare(b[1]));
  const partTitle=i=>word('סעיף '+(i<22?'אבגדהוזחטיכלמנסעפצקרשת'[i]:i+1),'Part '+String.fromCharCode(65+i));
  function form(p,i){
    const state=saved().parts?.[i];
    return `<form class="ag-panel ag-practice-rows" data-part="${i}"><h2>${partTitle(i)}</h2><p>${showText(p.prompt)}</p>${p.rows.map((r,j)=>{
      const e=state?.entries?.[j]||{};
      return `<fieldset><legend>${showText(r.label)}</legend><div class="ag-fields"><label>${word('טענה','Claim')}
        ${r.mode==='choice'?'<select data-value>'+select(e.value,r.choices.map((c,k)=>[String(k+1),L(c)]),word('בחירת טענה','Choose a claim'))+'</select>':
        '<input data-value maxlength="360" dir="ltr" autocomplete="off" value="'+esc(e.value||'')+'">'}</label>
        <label>${word('נימוק','Reason')}<select data-reason>${select(e.reason,opts,word('בחירת נימוק','Choose a reason'))}</select></label></div>
        <span class="ag-row-result" aria-live="polite"></span></fieldset>`;
    }).join('')}<button type="submit" class="btn btn-primary">${word('בדיקת הסעיף','Check part')}</button>
    <span data-status class="exam-lean-status" role="status"></span><details><summary>${word('הצגת פתרון הסעיף','Show worked solution')}</summary><p>${showText(p.worked)}</p></details></form>`;
  }
  host.innerHTML=`<section class="wrap ag-page ag-workbook">${back?'<nav class="crumbs"><a href="'+back+'">'+esc(backLabel||mixedTitle())+'</a></nav>':''}
    <p class="kicker">${word(q.units+' יח״ל',q.units+' units')}${number?' · '+word('שאלה ','Question ')+number:''}</p>
    <h1>${showText(q.title)}</h1><ol class="ag-goals" aria-label="${word('סעיפי השאלה','Question parts')}">${q.parts.map((p,i)=>`<li><button class="linkish" type="button" data-jump="${i}">${showText(p.prompt)}</button></li>`).join('')}</ol><p class="ag-givens">${showText(q.given)}</p>
    <div class="${picture?'ag-layout':'ag-single'}">${picture?'<section class="ag-panel"><div class="ag-drawing">'+picture+'</div></section>':''}
    <div><p>${word('כתבו נקודה בצורה (x,y). הפרידו כמה תשובות בנקודה־פסיק. אפשר לכתוב שבר, שורש כמו √2 או משוואה שקולה.','Enter a point as (x,y). Separate multiple answers with a semicolon. You can use fractions, roots such as √2 and equivalent equations.')}</p>
    ${q.parts.map(form).join('')}<p data-complete role="status"></p></div></div>
    <nav class="ag-actions">${next?'<a class="btn btn-ghost" href="'+next+'">'+esc(nextLabel||word('השאלה הבאה','Next question'))+'</a>':''}
    ${edit?'<a class="tool-btn" href="'+edit+'">'+word('פתיחה בעורך השאלות','Open in the question editor')+'</a>':''}</nav></section>`;
  if(picture && Object.keys(graph.points).length>=2)mountCoordinateVariables(host.querySelector('.ag-drawing'),graph.points,{scope,signature:JSON.stringify(q.diagram),draft:preview});
  const complete=host.querySelector('[data-complete]');
  copyAnswerAfter(complete, () => Array.from(host.querySelectorAll('form[data-part]')).flatMap((form,i) => {
    const lines = Array.from(form.querySelectorAll('fieldset'), (f,j) => proofLine(j+1,
      namedAnswer(f.querySelector('legend').textContent, fieldAnswer(f.querySelector('[data-value]'))),
      fieldAnswer(f.querySelector('[data-reason]')))).filter(Boolean);
    return lines.length ? [partTitle(i), ...lines] : [];
  }));
  host.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>host.querySelector(`form[data-part="${b.dataset.jump}"] [data-value]`).focus());
  const report=()=>{complete.textContent=completed(q,saved())?word('✓ כל הסעיפים אומתו ב־Lean.','✓ Lean verified all parts.'):'';};
  for(const form of host.querySelectorAll('form[data-part]')){
    const i=Number(form.dataset.part),part=q.parts[i],fields=[...form.querySelectorAll('fieldset')],status=form.querySelector('[data-status]'),button=form.querySelector('button');
    let sequence=0;
    const read=()=>fields.map(f=>({value:f.querySelector('[data-value]').value,reason:f.querySelector('[data-reason]').value}));
    function write(entries,proof){
      const data=saved();
      const updated={...data,parts:{...data.parts,[i]:{entries,proof}}};
      updated.solved=completed(q,updated);
      persist(updated);report();
    }
    function message(s,txt){status.dataset.state=s;status.textContent=txt;}
    function row(j,txt,ok=false){
      fields[j].classList.toggle('ag-correct',ok);
      fields[j].querySelector('.ag-row-result').textContent=txt;
    }
    const accepted=word('✓ התקבל','✓ Accepted');
    const verified=()=>message('verified',word('✓ הסעיף אומת ב־Lean.','✓ Lean verified this part.'));
    if(partDone(part,saved().parts?.[i])){fields.forEach((f,j)=>row(j,accepted,true));verified();}
    form.oninput=()=>{
      sequence++;button.disabled=false;fields.forEach((f,j)=>row(j,''));message('draft','');write(read(),null);
    };
    form.onsubmit=async event=>{
      event.preventDefault();if(button.disabled)return;
      const entries=read(),ticket=++sequence,submitted=stamp(entries);
      let invalid=false;
      entries.forEach((e,j)=>{
        let text='';
        try{rowInputs(part.rows[j],e.value);}catch{text=word('בדקו את כתיב התשובה.','Check the answer notation.');}
        if(!e.value.trim() || !e.reason)text=word('השלימו טענה ונימוק.','Enter a claim and choose a reason.');
        row(j,text);if(text)invalid=true;
      });
      write(entries,null);
      if(invalid){message('draft',word('יש להשלים את השורות המסומנות.','Complete the indicated rows.'));return;}
      button.disabled=true;message('checking',word('בודק ב־Lean במכשיר…','Checking with Lean on this device…'));
      let verdict;
      try{verdict=await verifyPart(q,i,entries);}catch{verdict={state:'unavailable'};}
      if(ticket!==sequence || !form.isConnected || stamp(read())!==submitted)return;
      button.disabled=false;
      const latest=saved().parts?.[i]?.entries;
      if(!latest || stamp(latest)!==submitted){message('draft',word('התשובות השתנו. בדקו שוב.','Answers changed. Check again.'));return;}
      if(verdict.state==='verified'){
        write(entries,submitted);fields.forEach((f,j)=>row(j,accepted,true));verified();
      }else if(verdict.state==='rejected'){
        verdict.rows.forEach((ok,j)=>row(j,ok?'':word('בדקו את הטענה ואת הנימוק.','Check the claim and its reason.')));
        message('rejected',word('יש לתקן את השורות המסומנות ולבדוק שוב.','Revise the indicated rows and check again.'));
      }else message('unavailable',word('הבדיקה ב־Lean לא הושלמה. אפשר לנסות שוב.','Lean could not finish the check. Try again.'));
    };
  }
  report();
}
