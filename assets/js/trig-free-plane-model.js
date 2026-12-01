const reasonNames={
  calculation:['חישוב והצבה','Calculation and substitution'],
  pythagoras:['משפט פיתגורס','Pythagorean theorem'],
  sine:['הגדרת הסינוס במשולש ישר זווית','Sine in a right triangle'],
  cosine:['הגדרת הקוסינוס במשולש ישר זווית','Cosine in a right triangle'],
  tangent:['הגדרת הטנגנס במשולש ישר זווית','Tangent in a right triangle'],
  identity:['הזהות הפיתגורית וסימן הפונקציה','Pythagorean identity and the sign of the function'],
  quotient:['הטנגנס הוא מנת הסינוס בקוסינוס','Tangent is sine divided by cosine'],
  complement:['יחסי זוויות משלימות','Complementary angle identities'],
  angleSum:['סכום זוויות במשולש','Triangle angle sum'],
  perimeter:['היקף הוא סכום אורכי הצלעות','Perimeter is the sum of the side lengths'],
  compare:['השוואת ערכים','Comparison of values'],
  inverse:['פונקציה טריגונומטרית הפוכה בתחום המתאים','Inverse trigonometric function on the indicated branch'],
  sameRatio:['דמיון משולשים ישרי זווית לפי זווית חדה','Right triangles with the same acute angle are similar'],
  add:['חיבור או חיסור קטעים על ישר','Segment addition or subtraction'],
  bisect:['הגובה לבסיס במשולש שווה שוקיים הוא תיכון','The altitude to the base of an isosceles triangle is a median'],
  midpoint:['הגדרת אמצע קטע','Definition of a midpoint'],
  baseHeight:['שטח משולש לפי בסיס וגובה','Triangle area from base and height'],
  rectangle:['שטח מלבן','Area of a rectangle'],
  rectProps:['צלעות נגדיות שוות וזוויות ישרות במלבן','Opposite sides are equal and angles are right in a rectangle'],
  parallel:['זוויות מתחלפות בין ישרים מקבילים','Alternate angles of parallel lines'],
  slope:['שיפוע ישר הוא הפרש הגבהים חלקי ההפרש האופקי','Slope as rise over run'],
  inclination:['שיפוע ישר שווה לטנגנס זווית הנטייה','Slope equals the tangent of the inclination'],
  line:['משוואת ישר על פי נקודה ושיפוע','Point-slope equation of a line'],
  component:['היטל וקטור על הצירים','Vector components along the axes'],
  difference:['נוסחת הטנגנס להפרש זוויות','Tangent of an angle difference'],
  sines:['משפט הסינוסים','Sine rule'],
  sineCases:['פתרונות משוואת סינוס בתחום הזוויות במשולש','Sine solutions in the triangle angle range'],
  sineRange:['תחום ערכי הסינוס','Range of sine'],
  standard:['ערכים טריגונומטריים של זוויות מיוחדות','Trigonometric values of special angles'],
  cosines:['משפט הקוסינוסים','Cosine rule'],
  longest:['מול הצלע הגדולה במשולש נמצאת הזווית הגדולה','The largest angle is opposite the longest side'],
  sign:['סימן הקוסינוס קובע את סוג הזווית','Cosine sign determines the angle type'],
  paraAngles:['זוויות סמוכות במקבילית משלימות ל־180°','Adjacent angles of a parallelogram are supplementary'],
  supplementary:['סינוסים של זוויות משלימות ל־180° שווים','Supplementary angles have equal sines'],
  area:['שטח משולש לפי שתי צלעות והסינוס של הזווית שביניהן','Triangle area from two sides and their included sine'],
  paraArea:['שטח מקבילית לפי שתי צלעות וסינוס הזווית שביניהן','Parallelogram area from its sides and their included sine'],
  paraHeight:['שטח מקבילית שווה למכפלת צלע בגובה אליה','Parallelogram area is base times height'],
  diagonal:['אלכסון מחלק מקבילית לשני משולשים שווי שטח','A diagonal divides a parallelogram into equal areas'],
  quadArea:['שטח מרובע קמור לפי האלכסונים והזווית שביניהם','Convex quadrilateral area from diagonals and their included angle'],
  altitude:['גובה במשולש יוצר משולש ישר זווית','An altitude forms a right triangle'],
  chord:['אורך מיתר לפי הרדיוס והזווית המרכזית','Chord length from radius and central angle'],
  chordDistance:['האנך מהמרכז למיתר חוצה אותו ואת הזווית המרכזית','The perpendicular from the centre bisects the chord and the central angle'],
  central:['זווית היקפית שווה למחצית הזווית המרכזית על אותה קשת','An inscribed angle is half the central angle on the same arc'],
  extended:['משפט הסינוסים המורחב','Extended sine rule'],
  diameter:['קוטר שווה לפעמיים הרדיוס','Diameter is twice the radius'],
  circumference:['נוסחת היקף המעגל','Circumference formula'],
  regular:['זוויות מרכזיות שוות במצולע משוכלל','Equal central angles of a regular polygon'],
  cyclic:['זוויות נגדיות במרובע חסום משלימות ל־180°','Opposite angles of a cyclic quadrilateral are supplementary'],
  partition:['חיבור שטחי משולשים','Additivity of triangle areas'],
  solve:['פתרון משוואה','Solving an equation'],
  parallelogramLaw:['משפט המקבילית','Parallelogram law'],
};
export const names=t=>Array.isArray(t)?t:t.split('|');
export function proof(q) {
  const spec={givens:[],facts:[],goals:[],rules:[]};
  function record(key,label,value) {
    const row={key,names:names(label)};
    if(row.names.some(n=>/^[A-Z]{2}$/.test(n)))row.nonnegative=true;
    if(value!==undefined)row.value=String(value);
    return row;
  }
  return {
    spec,
    g(key,label,value) {spec.givens.push(record(key,label,value));},
    f(key,label,value) {spec.facts.push(record(key,label,value));},
    s(key,label,i) {
      const step=q.steps[2*i],row=record(key,label);
      row.names=[...new Set([...row.names,step.ask.he,step.ask.en])];row.step=i;
      spec.facts.push(row);
    },
    by(to,reason,prerequisites) {
      const [he,en]=reasonNames[reason]||reason;
      spec.rules.push({to,reason:{he,en},needs:prerequisites.split(' ').filter(Boolean)});
    },
    end(keys) {spec.goals=keys.split(' ');return spec;},
  };
}
export const areaNames='S|שטח|שטח המשולש|area|triangle area';
export const perimeterNames='P|היקף|perimeter';
export const A='∠BAC|∠CAB|A|זווית A|angle A',B='∠ABC|∠CBA|B|זווית B|angle B',C='∠ACB|∠BCA|C|זווית C|angle C';
export const a='BC|CB|a',b='AC|CA|b',c='AB|BA|c';
export function triangle(p,label='△ABC|משולש ABC|triangle ABC') {p.g('tri',label);}
export const trig=(fn,angle,extra='')=>fn+'('+angle+')|'+fn+' '+angle+(extra?'|'+extra:'');
