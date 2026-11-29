import { esc,L } from './i18n.js';
import { glyph } from './icons.js';
import { word,mountPlayer } from './analytic-player.js';
import { problemError } from './analytic-model.js';
import { loadLocal,localQuestions,mountEditor } from './analytic-editor.js';

const map='#/hs/analytic', editor='#/author/analytic', builtin=map+'/bisector/1';
const file=new URL('../../analytic/bisector.json',import.meta.url);
export async function mountAnalytic(host,parts,{alive,progress,save}) {
  const isEditor=parts[0]==='author';
  const style=document.querySelector('link[data-analytic]') || document.createElement('link');
  if(!style.isConnected){style.rel='stylesheet';style.href=new URL('../css/analytic.css',import.meta.url);style.dataset.analytic='';document.head.append(style);}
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
    const local=parts[2]==='local';
    const q=local?loadLocal(parts[3]):await loadBuiltin();
    if(!alive())return;
    if(!q)throw Error('missing draft');
    if(parts.length===2) {
      const saved=progress('analytic-bisector-1');
      host.innerHTML=`<section class="wrap ag-page"><nav class="crumbs"><a href="#/">${word('תיכון','High school')}</a></nav>
        <h1>${word('גיאומטריה אנליטית','Analytic geometry')}</h1>
        <ol class="journey"><li class="stage is-open ${saved.solved?'is-done':''}"><div class="stage-node">5</div>
        <article class="stage-card"><div class="stage-glyph">${glyph('analytic','topic')}</div><div class="stage-body">
        <span class="stage-label">${word('שלב 5','Stage 5')}</span>
        <h3>${word('חיתוך, מקבילות ומאונכות','Intersections, parallel and perpendicular lines')}</h3>
        <p>${word('4 יח״ל · שאלה אחת','4 units · One question')}</p><div class="stage-foot"><div class="pips"><a class="pip ${saved.solved?'done':''}" href="${builtin}" title="${esc(L(q.title))}">1</a></div>
        <a class="ag-title-link" href="${builtin}">${esc(L(q.title))}</a></div>
        ${saved.solved?`<strong class="ag-done">${word('הושלמה','Completed')}</strong>`:''}</div></article></li></ol>
        <div class="ag-actions"><a class="btn btn-ghost" href="${editor}">${word('עורך גיאומטריה אנליטית','Analytic geometry editor')}</a>
        <a class="tool-btn" href="${editor}/example">${word('עריכת עותק של השאלה','Edit a copy of this question')}</a></div>
        <div id="agLocal"></div></section>`;
      const drafts=localQuestions();if(drafts.length)host.querySelector('#agLocal').innerHTML=
        `<h2>${word('השאלות שלי במכשיר','My questions on this device')}</h2><ul>${drafts.map(({id,q})=>`<li><a href="${map}/local/${encodeURIComponent(id)}">${esc(L(q.title))}</a> · <a href="${editor}/${encodeURIComponent(id)}">${word('עריכה','Edit')}</a></li>`).join('')}</ul>`;
    } else {
      if(!local && !(parts[2]==='bisector' && parts[3]==='1'))throw Error('unknown question');
      const key=local?'analytic-local-'+parts[3]:'analytic-bisector-1';
      const stamp=JSON.stringify(q.points),saved=progress(key);
      mountPlayer(host,q,{saved:saved.points===stamp?saved.rows:[],persist:data=>save(key,{...data,points:stamp})});
      document.title=L(q.title)+' · LEANgame';
    }
  } catch(e) {
    if(alive())host.innerHTML=`<section class="wrap ag-page"><p role="alert">${word('טעינת השאלה נכשלה.','The question could not be loaded.')}</p><a href="${map}">${word('למסלול האנליטי','Analytic geometry')}</a></section>`;
    console.warn('[analytic]',e);
  }
}
