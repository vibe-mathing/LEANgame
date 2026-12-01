import { L, esc } from './i18n.js';

const papers={
  tents:[35371,2025,6,3,8], frame:[35371,2025,6,4,10],
  midpoint:[35372,2025,6,2,6], intercept:[35372,2025,1,2,6],
  triangle:[35471,2025,6,4,4], circle:[35471,2025,1,5,5],
  pyramid4:[35472,2025,6,2,2], inscribed:[35571,2025,6,5,6],
  graph:[35571,2025,6,7,8], calculus:[35571,2025,1,7,7],
  locus:[35572,2025,1,1,2], circles5:[35572,2025,6,1,2],
  ellipse:[35572,2026,1,1,2], parabola:[35582,2025,1,1,2],
  pyramid5:[35572,2025,6,2,3], complex:[35572,2025,1,3,3],
};
const word=(he,en)=>L({he,en});
export function examExample(subject,topic,level){
  const u=Number(level);
  if(subject==='analytic' && topic==='hyperbolas')return '<a href="https://meyda.education.gov.il/files/Mazkirut_Pedagogit/matematika/yodbet5.pdf#page=32" target="_blank" rel="noopener">'+word('דוגמה מתוכנית הלימודים · היפרבולה כמקום גאומטרי','Curriculum example · hyperbola as a locus')+'</a>';
  const match=(values)=>values.split(' ').includes(topic.replace(/^core-/,''));
  let key;
  if(subject==='analytic'){
    if(u===3)key=match('segments polygons loci mixed')?'midpoint':'intercept';
    else if(u===4)key=match('circles chords loci mixed')?'circle':'triangle';
    else key=topic==='ellipses'?'ellipse':topic==='parabolas'?'parabola':match('loci segments')?'locus':'circles5';
  }else if(u===3)key=match('sight surveying ratios right-triangles')?'frame':'tents';
  else if(u===4)key=match('space vectors')?'pyramid4':match('circumradius circles sines sine-rule')?'circle':'triangle';
  else key=match('space vectors')?'pyramid5':match('polar complex')?'complex':match('integration integrals derivatives')?'calculus':
    match('period equations circle unit-circle models graphs')?'graph':'inscribed';
  const [paper,year,sitting,question,page]=papers[key];
  const url='https://meyda.education.gov.il/sheeloney_bagrut/'+year+'/'+sitting+'/HEB/'+paper+'.pdf#page='+page;
  return '<a target="_blank" rel="noopener" href="'+esc(url)+'">'+word('בגרות לתרגול · ','Related Bagrut problem · ')+paper+' · '+word(sitting===1?'חורף':'קיץ',sitting===1?'winter':'summer')+' '+year+' · '+word('שאלה ','Q')+question+'</a>';
}
