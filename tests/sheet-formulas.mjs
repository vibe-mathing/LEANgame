import assert from 'node:assert/strict';
import {prepareProblem,checkProof} from '../assets/js/geo.js';
import {sheetRows,sheetReasonId,checkSheetFormula} from '../assets/js/sheet-formulas.js';
import {REASONS} from '../assets/js/data.js';
import {curriculumOf} from '../assets/js/curriculum.js';
const points={A:[3,0],B:[0,3],C:[-3,0],O:[0,0]};
const p=prepareProblem({points,segments:['AB','BC','CA'],config:[{type:'circle',o:'O',on:['A','B','C']}],
  givens:[{claim:'AB=5'}],goal:'AB=AC'},'L11');
p.allowed=Object.keys(REASONS);
const samples={
  sin_neg:'sin(-∢ACB)=-sin(∢BCA)',cos_neg:'cos(-x)=cos(x)',
  supp_sin:'sin(180°-x)=sin(x)',supp_cos:'cos(π-x)=-cos(x)',
  cofunction_sin:'sin(90°-x)=cos(x)',cofunction_cos:'cos(π/2-x)=sin(x)',
  sin_two_mul:'sin(2*x)=2*cos(x)*sin(x)',cos_two_mul_difference:'cos(2*x)=cos(x)^2-sin(x)^2',
  cos_two_mul:'cos(2*x)=2*cos(x)^2-1',cos_two_mul_eq_one_sub:'cos(2*x)=1-2*sin(x)^2',
  sin_add:'sin(x+y)=sin(x)*cos(y)+cos(x)*sin(y)',sin_sub:'sin(x-y)=sin(x)*cos(y)-cos(x)*sin(y)',
  cos_add:'cos(x+y)=cos(x)*cos(y)-sin(x)*sin(y)',cos_sub:'cos(x-y)=cos(x)*cos(y)+sin(x)*sin(y)',
  sin_sub_sin:'sin(x)-sin(y)=2*sin((x-y)/2)*cos((x+y)/2)',sin_add_sin:'sin(x)+sin(y)=2*sin((x+y)/2)*cos((x-y)/2)',
  cos_sub_cos:'cos(x)-cos(y)=-2*sin((x-y)/2)*sin((x+y)/2)',cos_add_cos:'cos(x)+cos(y)=2*cos((x+y)/2)*cos((x-y)/2)',
  law_sines_2r:'BC/sin(∢BAC)=2*OA',law_cosines:'BC^2=AB^2+AC^2-2*AB*AC*cos(∢BAC)',
  area_sine:'S△ABC=AC*AB*sin(∢BAC)/2',triangle_area_two_angles:'S△ABC=AB²*sin∢ABC*sin∢BAC/(2*sin∢ACB)',
  circle_area:'S(O)=π*OA^2',circle_circumference:'P(O)=2*π*OB',
  arc_length_radians:'⌒AC=OB*rad(∢AOC)',sector_area_radians:'sector(AOB)=OC²*rad(∢AOB)/2',
};
assert.deepEqual(sheetRows.map(r=>r.id).sort(),Object.keys(samples).sort());
for(const [id,text] of Object.entries(samples)){
  const reason=sheetReasonId(id);
  assert(REASONS[reason]?.playable && curriculumOf(reason),reason);
  const check=t=>checkProof(p,[{text:t,reason,refs:[]}]).results[0];
  assert(check(text).ok,id+' '+JSON.stringify(check(text).msg));
  assert(!check(text+'+1').ok,id+' wrong result');
}
const reason='triangle_area_two_angles', area=samples[reason];
assert(checkSheetFormula(reason,area.replace('sin∢ACB)','sin(∢ABC+∢BAC))'),p));
assert(!checkSheetFormula(reason,area.replace('2*sin','3*sin'),p));
assert(!checkSheetFormula(reason,area.replace('sin∢ACB)','sin∢ABC)'),p));
assert(!checkSheetFormula(reason,area,{...p,pendingCollinear:['ABC']}));
const rows=[{text:'AB=5',reason:'given',refs:[]},{text:area.replace('AB²','5²'),reason,refs:[1]}];
assert(checkProof(p,rows).results[1].ok);
assert(!checkProof(p,[{...rows[1],refs:[]}]).results[0].ok);
assert(!checkProof(p,[{...rows[0],text:'AB=7'},rows[1]]).results[1].ok);
assert(!checkSheetFormula('sheet_sector_area_radians',samples.sector_area_radians.replace('rad(∢AOB)','∢AOB'),p));
assert(checkSheetFormula('sheet_sin_two_mul','AB=2*AC*sin(x)*cos(x)',p,['AB=AC*sin(2*x)']) ||
       checkSheetFormula('sheet_sin_two_mul','AB=AC*(2*sin(x)*cos(x))',p,['AB=AC*sin(2*x)']));
assert(!checkSheetFormula('sheet_cos_neg','cos(-(1/0))=cos(1/0)',p));
console.log('All 26 formula reasons, incorrect substitutions, triangle incidence, angle units and cited values passed.');
