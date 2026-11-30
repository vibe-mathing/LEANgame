import { esc,L } from './i18n.js';
import { glyph } from './icons.js';
import { word,mountPlayer } from './analytic-player.js?v=diagram-symbols';
import { problemError } from './analytic-model.js';
import { loadLocal,localQuestions,mountEditor } from './analytic-editor.js';
import { analyticTopics } from '../../analytic/topics.js';
import { mountPractice, practiceKey } from './analytic-practice.js?v=diagram-symbols';
import { certified } from './analytic-lean.js?v=analytic-kernel-1';

import { loadSources, showSourceList, sourceHref, sourceLinks, sourceNav, sourcePractice } from './analytic-sources.js';

const map='#/hs/analytic', editor='#/author/analytic', builtin=map+'/bisector/1';
const file=new URL('../../analytic/bisector.json',import.meta.url);
const topicHref=t=>map+'/'+t.id;
const pilot={id:'bisector',units:4,title:{he:'האנך האמצעי לקטע',en:'The perpendicular bisector of a segment'}};
const questionHref=(t,q)=>q===pilot?builtin:topicHref(t)+'/'+q.id;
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
function mapCard(t,list,i,progress) {
  const done=list.filter(q=>progress(progressId(t,q)).solved).length;
  const units=[...new Set(list.map(q=>q.units))].sort().join(', ');
  return `<li class="stage is-open ${done===list.length?'is-done':''}"><div class="stage-node">${i+1}</div><article class="stage-card">
    <div class="stage-glyph">${glyph('analytic','topic')}</div><div class="stage-body"><span class="stage-label">${word('שלב ','Stage ')+(i+1)}</span>
    <h3><a href="${topicHref(t)}">${esc(L(t.name))}</a></h3><p>${level(units)} · ${word(list.length+' שאלות',list.length+' questions')}</p>
    <div class="stage-foot"><div class="pips">${list.map((q,j)=>`<a class="pip ${progress(progressId(t,q)).solved?'done':''}" aria-label="${esc(L(q.title))}" title="${esc(L(q.title))}" href="${questionHref(t,q)}">${j+1}</a>`).join('')}</div></div>
    </div></article></li>`;
}
function topicList(t,list,progress) {
  return `<section class="wrap ag-page"><nav class="crumbs"><a href="${map}">${title()}</a></nav><h1>${esc(L(t.name))}</h1>
    <ol class="ag-stage-list">${list.map(q=>`<li><a href="${questionHref(t,q)}" class="${progress(progressId(t,q)).solved?'ag-done':''}">${esc(L(q.title))}</a><small>${level(q.units)}</small></li>`).join('')}</ol></section>`;
}
export async function mountAnalytic(host,parts,{alive,progress,save}) {
  const mapProgress=key=>{
    const saved=progress(key);
    return key==='analytic-bisector-1'?saved:{solved:certified(key,saved)};
  };
  const isEditor=parts[0]==='author';
  const style=document.querySelector('link[data-analytic]') || document.createElement('link');
  if(!style.isConnected){style.rel='stylesheet';style.href=new URL('../css/analytic.css?v=analytic-kernel-1',import.meta.url);style.dataset.analytic='';document.head.append(style);}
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
      const q=id==='example'?await loadBuiltin():id?loadLocal(id):null;
      if(id&&!q)throw Error('missing draft');
      if(alive())mountEditor(host,{question:q,id:id==='example'?'':id});
      return;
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
      const groups=await Promise.all(analyticTopics.map(questions));
      if(!alive())return;
      host.innerHTML=`<section class="wrap ag-page"><nav class="crumbs"><a href="#/">${word('תיכון','High school')}</a></nav>
        <h1>${title()}</h1><h2>${word('שאלות המקור לפי יחידות לימוד','Original questions by study units')}</h2>
        ${sourceLinks()}<h2>${word('תרגול לפי נושא','Practice by topic')}</h2><ol class="journey">${analyticTopics.map((t,i)=>mapCard(t,groups[i],i,mapProgress)).join('')}</ol>
        <div class="ag-actions"><a class="btn btn-ghost" href="${editor}">${word('עורך שאלות אנך אמצעי','Perpendicular bisector editor')}</a>
        <a class="tool-btn" href="${editor}/example">${word('עריכת עותק של שאלת האנך האמצעי','Edit a copy of the perpendicular bisector question')}</a></div>
        <div id="agLocal"></div></section>`;
      const drafts=localQuestions();if(drafts.length)host.querySelector('#agLocal').innerHTML=
        `<h2>${word('השאלות שלי במכשיר','My questions on this device')}</h2><ul>${drafts.map(({id,q})=>`<li><a href="${map}/local/${encodeURIComponent(id)}">${esc(L(q.title))}</a> · <a href="${editor}/${encodeURIComponent(id)}">${word('עריכה','Edit')}</a></li>`).join('')}</ul>`;
      return;
    }
    const local=parts[2]==='local';
    if(local || (parts[2]==='bisector' && parts[3]==='1')) {
      const q=local?loadLocal(parts[3]):await loadBuiltin();
      if(!q)throw Error('missing draft');
      const t=analyticTopics.find(t=>t.id==='relations');
      const group=local?[]:await questions(t);
      if(!alive())return;
      const key=local?'analytic-local-'+parts[3]:'analytic-bisector-1';
      const stamp=JSON.stringify(q.points),saved=progress(key);
      mountPlayer(host,q,{scope:key,source,back:source?.back || map,saved:saved.points===stamp?saved.rows:[],persist:data=>save(key,{...data,points:stamp})});
      if(!local && !source)host.querySelector('.ag-page').insertAdjacentHTML('beforeend',`<nav class="ag-actions"><a href="${topicHref(t)}">${esc(L(t.name))}</a><a class="btn btn-ghost" href="${questionHref(t,group[1])}">${word('השאלה הבאה','Next question')}</a></nav>`);
      document.title=L(q.title)+' · LEANgame';
      return;
    }
    const t=analyticTopics.find(t=>t.id===parts[2]);
    if(!t)throw Error('unknown topic');
    const list=await questions(t);
    if(!alive())return;
    if(parts.length===3){host.innerHTML=topicList(t,list,mapProgress);document.title=L(t.name)+' · LEANgame';return;}
    const index=list.findIndex(q=>q.id===parts[3] && q!==pilot);
    if(index<0)throw Error('unknown question');
    const q=list[index],key=progressId(t,q);
    const edition = source ? sourcePractice(q, source.record, source.unit) : q;
    mountPractice(host,edition,t,source?.record.n || index+1,{source,canonical:q,alive,current:()=>progress(key),saved:progress(key),persist:data=>save(key,data),back:source?.back || topicHref(t),
      next:list[index+1]?questionHref(t,list[index+1]):null});
    document.title=L(edition.title)+' · LEANgame';
  } catch(e) {
    if(alive())host.innerHTML=`<section class="wrap ag-page"><p role="alert">${word('טעינת השאלה נכשלה.','The question could not be loaded.')}</p><a href="${map}">${word('למסלול האנליטי','Analytic geometry')}</a></section>`;
    console.warn('[analytic]',e);
  }
}
