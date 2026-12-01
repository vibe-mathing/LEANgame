import { esc,L,t as translate } from './i18n.js';
import { glyph } from './icons.js';
import { word,mountPlayer } from './analytic-player.js?v=analytic-path-1';
import { bisectorCertified } from './analytic-bisector-lean.js';
import { problemError } from './analytic-model.js';
import { loadLocal,localQuestions,mountEditor } from './analytic-editor.js?v=analytic-workbook-1';
import { analyticStages } from '../../analytic/topics.js?v=analytic-stages-1';
import { author as workbookEditor, mixedTitle } from './analytic-mixed-model.js';
import { openWorkbook, openWorkbookEditor, workbookEntries, workbookLink, workbookList } from './analytic-workbook.js';
import { curriculumSources, topicReference } from '../../analytic/reference.js?v=analytic-stages-1';
import { mountPractice, practiceKey } from './analytic-practice.js?v=analytic-path-1';
import { certified } from './analytic-lean.js?v=analytic-kernel-1';

import { loadSources, showSourceList, sourceHref, sourceLinks, sourceNav, sourcePractice } from './analytic-sources.js';

const map='#/hs/analytic', editor='#/author/analytic';
const file=new URL('../../analytic/bisector.json',import.meta.url);
const studyUnits=['3','4','5'];
const mapHref=unit=>unit?map+'/'+unit:map;
const topicHref=(t,unit)=>mapHref(unit)+'/'+t.id;
const pilot={id:'bisector',units:4,title:{he:'האנך האמצעי לקטע',en:'The perpendicular bisector of a segment'}};
const questionHref=(t,q,unit)=>q===pilot?mapHref(unit)+'/bisector/1':topicHref(t,unit)+'/'+q.id;
const progressId=(t,q)=>q===pilot?'analytic-bisector-1':practiceKey(t.id,q.id);
const catalogue=new Map();
async function questions(t) {
  if(catalogue.has(t.id))return catalogue.get(t.id);
  const response=await fetch(new URL('../../analytic/topics/'+t.id+'.json',import.meta.url));
  if(!response.ok)throw Error('topic unavailable');
  const list=await response.json();
  if(t.id==='relations')list.unshift(pilot);
  catalogue.set(t.id,list);
  return list;
}
const level=n=>word(n+' יח״ל',n+' units');
const title=()=>word('גיאומטריה אנליטית','Analytic geometry');
function reference(topic) {
  const entry=topicReference[topic.id];
  return `<details class="lean-peek"><summary>${word('נוסחה והסבר','Formula and explanation')}</summary><p><bdi dir="ltr">${esc(entry.formula)}</bdi></p><p>${esc(L(entry))}</p></details>`;
}
function mapCard(t,list,i,progress,unit,mixed) {
  const done=list.filter(q=>progress(progressId(t,q)).solved).length;
  const next=list.find(q=>!progress(progressId(t,q)).solved) || list[0];
  const units=[...new Set(list.map(q=>q.units))].sort().join(', ');
  return `<li class="stage is-open ${list.length && done===list.length?'is-done':''}" style="--i:${i}"><div class="stage-node">${i+1}</div><article class="stage-card">
    <div class="stage-glyph">${glyph('analytic','topic')}</div><div class="stage-body"><span class="stage-label">${word('שלב ','Stage ')+(i+1)}</span>
    <h3><a href="${topicHref(t,unit)}">${esc(L(t.name))}</a></h3>${list.length?`<p>${level(units)} · ${word(done+' מתוך '+list.length+' הושלמו',done+' of '+list.length+' complete')}</p>`:''}
    ${mixed.length?`<a href="${topicHref(t,unit)}">${mixedTitle()} · ${mixed.length}</a>`:''}
    ${reference(t)}
    <div class="stage-foot"><div class="pips">${list.map((q,j)=>`<a class="pip ${progress(progressId(t,q)).solved?'done':''}" aria-label="${esc(L(q.title))}" title="${esc(L(q.title))}" href="${questionHref(t,q,unit)}">${j+1}</a>`).join('')}</div>
    <a class="btn btn-primary btn-small" href="${next?questionHref(t,next,unit):topicHref(t,unit)}">${translate(next && done===list.length?'tp.review':done?'tp.continue':'tp.start')}</a></div>
    </div></article></li>`;
}
function topicList(t,list,progress,unit,mixed,rawProgress) {
  return `<section class="wrap ag-page"><nav class="crumbs"><a href="${mapHref(unit)}">${title()}${unit?' · '+level(unit):''}</a></nav><h1>${esc(L(t.name))}</h1>
    ${reference(t)}<ol class="ag-stage-list">${list.map(q=>`<li><a href="${questionHref(t,q,unit)}" class="${progress(progressId(t,q)).solved?'ag-done':''}">${esc(L(q.title))}</a><small>${level(q.units)}</small></li>`).join('')}</ol>
    ${mixed.length?'<h2>'+mixedTitle()+'</h2>'+workbookList(mixed,unit,rawProgress):''}</section>`;
}
export async function mountAnalytic(host,parts,{alive,progress,save}) {
  const marks=new Map();
  const mapProgress=key=>{
    if(!marks.has(key)){
      const saved=progress(key);
      marks.set(key,{solved:key==='analytic-bisector-1'?bisectorCertified(key,saved):certified(key,saved)});
    }
    return marks.get(key);
  };
  const isEditor=parts[0]==='author';
  const style=document.querySelector('link[data-analytic]') || document.createElement('link');
  if(!style.isConnected){style.rel='stylesheet';style.href=new URL('../css/analytic.css?v=workbook-1',import.meta.url);style.dataset.analytic='';document.head.append(style);}
  const loadBuiltin=async()=>{
    const response=await fetch(file);
    if(!response.ok)throw Error('question unavailable');
    const q=await response.json();
    if(problemError(q))throw Error('invalid question');
    return q;
  };
  try {
    if(isEditor) {
      const id=parts[2];
      if(id==='mixed'){await openWorkbookEditor(host,parts,alive);return;}
      const q=id==='example'?await loadBuiltin():id?loadLocal(id):null;
      if(id&&!q)throw Error('missing draft');
      if(alive())mountEditor(host,{question:q,id:id==='example'?'':id});
      return;
    }
    const unit=studyUnits.includes(parts[2])?parts[2]:null;
    if(unit)parts=[...parts.slice(0,2),...parts.slice(3)];
    if(['workbook','workbook-local'].includes(parts[2])){await openWorkbook(host,parts,unit,{progress,save,alive});return;}
    if(unit && ['local','originals'].includes(parts[2]))throw Error('unknown study route');
    const originals=unit?await loadSources(unit):[];
    // A source edition can use the same exercise at another study level (4.9 and 5.13).
    function selected(t,list) {
      if(!unit)return list;
      return list.flatMap(q=>{
        if(q.units===Number(unit))return [q];
        const record=originals.find(r=>r.topic===t.id && r.exercise===q.id);
        return record?[{...sourcePractice(q,record,unit),source:unit+'.'+record.n}]:[];
      });
    }
    let source;
    if (parts[2] === 'originals') {
      const unit = parts[3] || '3';
      const originals = await loadSources(unit);
      if (!alive()) return;
      if (parts.length <= 4) {
        showSourceList(host, unit, originals, q => mapProgress(q.exercise ? practiceKey(q.topic, q.exercise) : progressId(null, pilot)).solved);
        return;
      }
      const record = originals.find(q => String(q.n) === parts[4]);
      if (!record || parts.length !== 5) throw Error('unknown source question');
      source = {unit, record, back:sourceHref(unit), nav:sourceNav(unit, originals, record)};
      parts = ['hs', 'analytic', record.topic, record.exercise || '1'];
    }
    if(parts.length===2) {
      const [mixed,groups]=await Promise.all([workbookEntries(unit),Promise.all(analyticStages.map(async t=>({topic:t,list:selected(t,await questions(t))})))]);
      for(const g of groups)g.mixed=mixed.filter(({q})=>q.topics.includes(g.topic.id));
      if(!alive())return;
      host.innerHTML=`<section class="wrap ag-page"><nav class="crumbs"><a href="#/">${word('תיכון','High school')}</a></nav>
        <h1>${title()}</h1>
        <nav class="tabs trig-levels" aria-label="${translate('cur.filter')}">${[null,...studyUnits].map(n=>`<a class="tab" href="${mapHref(n)}" aria-current="${n===unit?'page':'false'}">${n?level(n):translate('cur.allLevels')}</a>`).join('')}</nav>
        <h2>${word('שאלות המקור לפי יחידות לימוד','Original questions by study units')}</h2>
        ${unit?`<a class="tool-btn" href="${sourceHref(unit)}">${word('כל 30 שאלות המקור','All 30 original questions')} · ${level(unit)}</a>`:sourceLinks()}
        <h2>${word('חוברת שאלות משולבות','Mixed question workbook')}</h2>${workbookLink(unit,mixed.length)}
        <h2>${word('תרגול לפי נושא','Practice by topic')}</h2><ol class="journey in">${groups.filter(g=>g.list.length||g.mixed.length).map(({topic,list,mixed},i)=>mapCard(topic,list,i,mapProgress,unit,mixed)).join('')}</ol>
        ${!unit || unit==='5' ? `<p><a class="btn btn-ghost" href="#/hs/practice/5/loci">${word('מקומות גאומטריים · 10 שאלות לתרגול ב־5 יח״ל','Geometric loci · 10 five-unit practice questions')}</a></p>` : ''}
        <details><summary>${word('תוכנית הלימודים של משרד החינוך','Ministry of Education curriculum')}</summary><ul>${curriculumSources.filter(s=>!unit||s.unit===unit).map(s=>`<li><a href="${s.href}" target="_blank" rel="noopener">${level(s.unit)} · ${esc(L(s))}</a></li>`).join('')}</ul></details>
        <div class="ag-actions"><a class="btn btn-ghost" href="${workbookEditor}">${word('כתיבת שאלה משולבת','Write a mixed question')}</a><a class="btn btn-ghost" href="${editor}">${word('עורך שאלות אנך אמצעי','Perpendicular bisector editor')}</a>
        <a class="tool-btn" href="${editor}/example">${word('עריכת עותק של שאלת האנך האמצעי','Edit a copy of the perpendicular bisector question')}</a></div>
        <div id="agLocal"></div></section>`;
      const drafts=localQuestions();if(drafts.length)host.querySelector('#agLocal').innerHTML=
        `<h2>${word('השאלות שלי במכשיר','My questions on this device')}</h2><ul>${drafts.map(({id,q})=>`<li><a href="${map}/local/${encodeURIComponent(id)}">${esc(L(q.title))}</a> · <a href="${editor}/${encodeURIComponent(id)}">${word('עריכה','Edit')}</a></li>`).join('')}</ul>`;
      return;
    }
    const local=parts[2]==='local';
    if(parts.length===4 && (local || (parts[2]==='bisector' && parts[3]==='1'))) {
      const q=local?loadLocal(parts[3]):await loadBuiltin();
      if(!q)throw Error('missing draft');
      const t=analyticStages.find(t=>t.id==='relations');
      const group=local?[]:selected(t,await questions(t));
      if(unit && !group.includes(pilot))throw Error('unknown question for study level');
      if(!alive())return;
      const key=local?'analytic-local-'+parts[3]:'analytic-bisector-1';
      const stamp=JSON.stringify(q.points),saved=progress(key);
      mountPlayer(host,q,{scope:key,source,back:source?.back || mapHref(unit),saved:saved.points===stamp?saved:{},current:()=>progress(key),persist:data=>save(key,{...data,points:stamp})});
      if(!local && !source)host.querySelector('.ag-page').insertAdjacentHTML('beforeend',`<nav class="ag-actions"><a href="${topicHref(t,unit)}">${esc(L(t.name))}</a>${group[1]?`<a class="btn btn-ghost" href="${questionHref(t,group[1],unit)}">${word('השאלה הבאה','Next question')}</a>`:''}</nav>`);
      document.title=L(q.title)+' · LEANgame';
      return;
    }
    const t=analyticStages.find(t=>t.id===parts[2]);
    if(!t)throw Error('unknown topic');
    const all=await questions(t),list=selected(t,all);
    if(!alive())return;
    if(parts.length===3){
      const mixed=(await workbookEntries(unit)).filter(({q})=>q.topics.includes(t.id));
      if(!list.length && !mixed.length)throw Error('unknown topic for study level');
      if(alive()){host.innerHTML=topicList(t,list,mapProgress,unit,mixed,progress);document.title=L(t.name)+' · LEANgame';}
      return;
    }
    if(parts.length!==4)throw Error('unknown question');
    const index=list.findIndex(q=>q.id===parts[3] && q!==pilot);
    if(index<0)throw Error('unknown question');
    const q=list[index],key=progressId(t,q);
    const edition = source ? sourcePractice(q, source.record, source.unit) : q;
    mountPractice(host,edition,t,source?.record.n || index+1,{source,canonical:all.find(entry=>entry.id===q.id),alive,current:()=>progress(key),saved:progress(key),persist:data=>save(key,data),map:mapHref(unit),back:source?.back || topicHref(t,unit),
      next:list[index+1]?questionHref(t,list[index+1],unit):null});
    document.title=L(edition.title)+' · LEANgame';
  } catch(e) {
    if(alive())host.innerHTML=`<section class="wrap ag-page"><p role="alert">${word('טעינת השאלה נכשלה.','The question could not be loaded.')}</p><a href="${map}">${word('למסלול האנליטי','Analytic geometry')}</a></section>`;
    console.warn('[analytic]',e);
  }
}
