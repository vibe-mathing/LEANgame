import {esc,L} from './i18n.js';
import {analyticTopics} from '../../analytic/topics.js';
import {author,completed,href,loadMixed,localDraft,mixedTitle,problemError,progressKey,root,showText,word} from './analytic-mixed-model.js';
import {mountMixedPlayer} from './analytic-mixed-player.js';

const units=n=>word(n+' יח״ל',n+' units');
export async function workbookEntries(unit){
  return (await loadMixed()).map((q,i)=>({q,n:i+1})).filter(e=>!unit||e.q.units===Number(unit));
}
export const workbookLink=(unit,count)=>'<a class="tool-btn" href="'+href(unit)+'">'+mixedTitle()+' · '+count+'</a>';
export function workbookList(entries,unit,progress){
  return '<ol class="ag-source-list">'+entries.map(({q,n})=>'<li value="'+n+'"><a href="'+href(unit,n)+'" class="'+(completed(q,progress(progressKey(n)))?'ag-done':'')+'">'+showText(q.title)+'</a> <small>'+units(q.units)+'</small></li>').join('')+'</ol>';
}
export async function openWorkbookEditor(host,parts,alive){
  const [bank,{mountMixedEditor}]=await Promise.all([loadMixed(),import('./analytic-mixed-editor.js')]);
  const id=parts[3]==='local' && parts.length===5?parts[4]:null;
  const question=id?localDraft(id):parts.length===4?bank[Number(parts[3])-1]:null;
  if((parts.length>3 && !question)||parts.length>5)throw Error('Unknown workbook template');
  if(alive())mountMixedEditor(host,bank,{question,id});
}
export async function openWorkbook(host,parts,unit,{progress,save,alive}){
  const local=parts[2]==='workbook-local',entries=local?[]:await workbookEntries(unit);
  if(!alive())return;
  if(!local && parts.length===3){
    document.title=mixedTitle()+' · LEANgame';
    host.innerHTML=`<section class="wrap ag-page"><nav class="crumbs"><a href="${root+(unit?'/'+unit:'')}">${word('גיאומטריה אנליטית','Analytic geometry')}</a></nav>
      <h1>${mixedTitle()}</h1><nav class="ag-actions">${[null,'3','4','5'].map(u=>'<a class="tool-btn" href="'+href(u)+'" aria-current="'+(u===unit?'page':'false')+'">'+(u?units(u):word('כל הרמות','All levels'))+'</a>').join('')}</nav>
      ${workbookList(entries,unit,progress)}<a class="btn btn-ghost" href="${author}">${word('כתיבת שאלה משולבת','Write a mixed question')}</a></section>`;
    return;
  }
  const id=parts[3],idx=entries.findIndex(e=>String(e.n)===id),q=local?localDraft(id):entries[idx]?.q;
  if(parts.length!==4 || !q || problemError(q) || (local && unit))throw Error('Unknown workbook exercise');
  const key=progressKey(local?'local-'+id:id);
  mountMixedPlayer(host,q,{scope:key,current:()=>progress(key),persist:s=>save(key,s),back:href(unit),number:local?null:id,
    next:entries[idx+1]?href(unit,entries[idx+1].n):null,edit:author+(local?'/local/':'/')+encodeURIComponent(id)});
  const topics=analyticTopics.filter(t=>q.topics.includes(t.id));
  host.querySelector('.kicker').insertAdjacentHTML('afterend','<nav class="ag-actions">'+topics.map(t=>'<a href="'+root+'/'+q.units+'/'+t.id+'">'+esc(L(t.name))+'</a>').join('')+'</nav>');
  document.title=L(q.title)+' · LEANgame';
}
