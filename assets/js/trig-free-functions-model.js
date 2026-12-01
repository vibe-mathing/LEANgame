const vocabulary = {
  algebra:['פישוט אלגברי','Algebraic simplification'],
  substitute:['הצבה וחישוב','Substitution and calculation'],
  factor:['פירוק לגורמים','Factorisation'],
  zero:['מכפלה שווה לאפס','Zero-product property'],
  convert:['המרה בין מעלות לרדיאנים','Degree–radian conversion'],
  radians:['סיבוב שלם שווה לשני פאי רדיאנים','One full turn is two pi radians'],
  clockwise:['כיוון הסיבוב וסימן הזווית','Rotation direction and signed angle'],
  turn:['זוויות הנבדלות בסיבוב שלם','Coterminal angles'],
  circle:['הגדרת סינוס וקוסינוס במעגל היחידה','Unit-circle coordinates'],
  quadrant:['סימני הפונקציות ברבעים','Signs in the quadrants'],
  arc:['אורך קשת ברדיאנים','Arc length in radians'],
  tangent:['הטנגנס כמנת סינוס וקוסינוס','Tangent as a quotient'],
  squares:['הזהות הפיתגורית','Pythagorean identity'],
  complement:['זהויות לזוויות משלימות','Complementary-angle identities'],
  doubleSin:['נוסחת הסינוס לזווית כפולה','Sine double-angle formula'],
  doubleCos:['נוסחת הקוסינוס לזווית כפולה','Cosine double-angle formula'],
  sumSin:['סינוס של סכום זוויות','Sine addition formula'],
  sumCos:['קוסינוס של סכום זוויות','Cosine addition formula'],
  diffSin:['סינוס של הפרש זוויות','Sine difference formula'],
  diffCos:['קוסינוס של הפרש זוויות','Cosine difference formula'],
  compare:['השוואת מקדמים','Comparison of coefficients'],
  special:['ערכים של זוויות מיוחדות','Special-angle values'],
  roots:['פתרונות במעגל היחידה בתחום הנתון','Unit-circle solutions on the given interval'],
  tanPeriod:['מחזור הטנגנס','Tangent periodicity'],
  period:['מחזור של פונקציה טריגונומטרית','Period of a trigonometric function'],
  range:['תחום הערכים של סינוס וקוסינוס','Range of sine and cosine'],
  amplitude:['משרעת ומרכז התנודה','Amplitude and midline'],
  chain:['כלל השרשרת','Chain rule'],
  derivative:['גזירת סכום ומכפלה בקבוע','Differentiation rules for sums and constants'],
  slope:['שיפוע המשיק שווה לנגזרת','Tangent slope equals the derivative'],
  stationary:['תנאי לנקודה נייחת','Stationary-point condition'],
  maximum:['בדיקת מקסימום לפי הנגזרת','First derivative test for a maximum'],
  endpoints:['השוואת ערכים בקצוות ובנקודות נייחות','Compare endpoint and critical values'],
  monotone:['סימן הנגזרת ותחומי עלייה וירידה','Derivative sign and monotonicity'],
  inflect:['שינוי סימן של הנגזרת השנייה','Change of sign of the second derivative'],
  second:['מבחן הנגזרת השנייה','Second derivative test'],
  antiderivative:['פונקציה קדומה של פונקציה טריגונומטרית','Trigonometric antiderivative'],
  bounds:['המשפט היסודי של החשבון האינטגרלי','Fundamental theorem of calculus'],
  area:['שטח כאינטגרל של ערך מוחלט','Geometric area as an absolute-value integral'],
  average:['ערך ממוצע של פונקציה','Mean value of a function'],
  domain:['תנאי ההגדרה של מנה','Domain of a quotient'],
  combine:['איחוד פתרונות בתחום','Union of solutions in the domain'],
  rotate:['סיבוב ברבע מעגל','Quarter-turn rotation'],
  reflect:['שיקוף ביחס לציר האופקי','Reflection across the horizontal axis'],
  pointSlope:['משוואת משיק לפי נקודה ושיפוע','Point–slope form of the tangent'],
  same:['צירוף תוצאות','Combine established results'],
  symmetry:['סימטריה של פונקציות טריגונומטריות','Trigonometric symmetry'],
  substitution:['החלפת משתנה באינטגרל','Integration by substitution'],
  between:['הפרש הפונקציה העליונה והתחתונה','Upper function minus lower function'],
  distance:['מרחק כאינטגרל של גודל המהירות','Distance as the integral of speed']
};

export function proofSpec() {
  const givens=[], facts=[], rules=[];
  const names = aliases => aliases.split('|').map(s=>s.trim()).filter(Boolean);
  function record(list,key,aliases,value) {
    const item={key,names:names(aliases)};
    if(value!==undefined) item.value=String(value);
    list.push(item);
  }
  return {
    given(key,aliases,value) {record(givens,key,aliases,value);},
    fact(key,aliases,value) {record(facts,key,aliases,value);},
    step(key,step,aliases,statements) {
      const item={key,step,names:names(aliases)};
      if(statements) item.statements=names(statements);
      facts.push(item);
    },
    rule(to,id,...needs) {
      const [he,en]=Array.isArray(id)?id:vocabulary[id];
      rules.push({to,reason:{he,en},needs});
    },
    finish(...goals) {return {givens,facts,rules,goals};}
  };
}
