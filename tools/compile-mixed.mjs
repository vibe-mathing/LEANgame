// Regenerate after reviewing changes to a published exercise and its rules.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {collectionBook, bookLiteral, questionContent} from '../assets/js/collection-lean.js';
import {readCollection} from '../assets/js/collection-proof.js';
const file=n=>new URL('../'+n,import.meta.url);
const {questions}=readCollection(JSON.parse(readFileSync(file('mixed/questions.json'),'utf8')));
const hashes={},out=['-- Reviewed school inferences. The numbers identify named statements and reasons',
  '-- in the bilingual exercise vocabulary. Premises are proposition IDs, not student row numbers.',
  'namespace MixedGeometry'];
for(const q of questions){
  hashes[q.n]=createHash('sha256').update(questionContent(q)).digest('hex');
  out.push('-- '+q.n+'. '+q.en.title,'def question'+q.n+' : List Rule × List Nat := '+bookLiteral(collectionBook(q)));
}
out.push('end MixedGeometry','');
for(const [name,content] of [['mixed/Rules.lean',out.join('\n')],
  ['assets/js/collection-versions.js','// Binds readings and rules to the reviewed problem, figure and goals.\nexport const publishedMixed='+JSON.stringify(hashes,null,2)+';\n']]){
  if(process.argv.includes('--check')){
    if(readFileSync(file(name),'utf8').replaceAll('\r\n','\n')!==content)throw Error('Review and regenerate '+name);
  }else writeFileSync(file(name),content);
}
