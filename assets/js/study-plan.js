import { L, esc } from './i18n.js';

const word = (he,en) => L({he,en});
const planBase = 'https://meyda.education.gov.il/files/Pop/0files/matmatika/Chativa-Elyona/mafmar/';
const plans = {
  3: [
    ['י׳','10','עברו מגרף למודל ולחישוב בהקשר של מחיר, מרחק או שטח. הרכיב הבית־ספרי הוא 035173, והחלופה החיצונית היא 035172.','Move from a graph to a model and a calculation involving price, distance or area. Grade 10 uses school assessment 035173 or its external alternative 035172.', 'practice/3/graphs/1','קריאת גרף','Read a graph'],
    ['י״א','11','לקראת 035371 שלבו נתונים והסתברות עם דמיון וטריגונומטריה במשולש ישר־זווית.','For 035371 combine data and probability work with similarity and right-triangle trigonometry.', 'trigonometry/3','יחסים במשולש','Triangle ratios'],
    ['י״ב','12','לקראת 035372 חברו ישרים וחיתוך ישרים לתכנון ליניארי, ותרגלו גם מודל ריבועי, התפלגות נורמלית וגופים במרחב.','For 035372 connect lines and their intersections to linear programming. Also practise quadratic models, normal distributions and solids.', 'analytic/3','ישרים במישור','Lines in the plane'],
  ],
  4: [
    ['י׳','10','שלבו גאומטריה, קואורדינטות וטריגונומטריה עם סטטיסטיקה וקריאת תכונות של פונקציה לפני גזירה.','Study geometry, coordinates and trigonometry alongside statistics. Read the features of a function before differentiating.', 'geometry/4','גאומטריה לפי הרמה','Geometry for this level'],
    ['י״א','11','לקראת 035471 עברו מתכונה גאומטרית לחישוב בקואורדינטות או בטריגונומטריה. תרגלו גם הסתברות, סטטיסטיקה וחדו״א.','For 035471 use a geometric property in a coordinate or trigonometric calculation. Also practise probability, statistics and calculus.', 'practice/4/combined/1','הוכחה וחישוב','Combine proof and calculation'],
    ['י״ב','12','לקראת 035472 קשרו סדרות לגדילה ולדעיכה. עברו מווקטורים במישור לגופים במרחב וחקרו פונקציות מעריכיות ולוגריתמיות.','For 035472 connect sequences to growth and decay, extend vectors into space and investigate exponential and logarithmic functions.', 'practice/4/sequences/1','סדרות','Sequences'],
  ],
  5: [
    ['י׳','10','בנו בסיס בהוכחה גאומטרית ובקדם־אנליזה. קראו אפסים, סימן וסימטריה של פונקציה לפני חקירתה בנגזרת.','Build a foundation in geometric proof and pre-calculus. Identify zeros, sign and symmetry before analysing a function with its derivative.', 'geometry/5','יסודות ההוכחה','Foundations of proof'],
    ['י״א','11','לקראת 035571 שלבו גאומטריה וטריגונומטריה, סדרות ואינדוקציה, הסתברות וחדו״א. עברו לשאלות הקצרות אחרי שלמדתם את הנושאים שהן משלבות.','For 035571 combine geometry and trigonometry, sequences and induction, probability and calculus. Try the short questions after studying the topics they combine.', 'practice/5/induction/1','מנוסחת נסיגה להוכחה','From a recurrence to a proof'],
    ['י״ב','12','לקראת 035572 קשרו בין מקום גאומטרי למשוואה. שלבו וקטורים, מספרים מרוכבים וחקירת פונקציות מעריכיות ולוגריתמיות.','For 035572 connect a locus to its equation. Include vectors, complex numbers and exponential and logarithmic functions.', 'analytic/5','גאומטריה אנליטית','Analytic geometry'],
  ],
};

export function studyPlan(unit) {
  const rows = plans[unit].map(([he,en,a,b,path,c,d]) =>
    '<li><b>'+word('כיתה '+he,'Grade '+en)+'</b> · '+word(a,b)+' <a href="#/hs/'+path+'">'+word(c,d)+'</a></li>').join('');
  return '<details class="lean-peek study-plan" open><summary>'+word('מה ללמוד בכל כיתה','What to study in each grade')+'</summary><ol>'+rows+'</ol><a href="'+planBase+unit+'-points-tashpaz.pdf">'+word('פריסת ההוראה של משרד החינוך לתשפ״ז','Ministry teaching plan for 2026–27')+'</a></details>';
}

const warmups = {
  '4-diff': ['לפני שגוזרים, שרטטו את y=(x−3)². היכן הגרף יורד והיכן הוא עולה?','Before differentiating, sketch y=(x−3)². Where does it decrease and where does it increase?','הקודקוד הוא (3,0). כאשר x קטן מ־3 הגרף יורד, וכאשר x גדול מ־3 הוא עולה. בדקו אם סימן הנגזרת מתאים לשרטוט.','The vertex is (3,0). The graph decreases for x below 3 and increases for x above 3. Compare the sign of the derivative with your sketch.'],
  '5-diff': ['לפני שגוזרים, פרקו את f(x)=x⁴−4x² לגורמים. סמנו את האפסים ובדקו אם הגרף סימטרי.','Before differentiating, factor f(x)=x⁴−4x². Mark its zeros and check its symmetry.','הפירוק הוא x²(x−2)(x+2), והאפסים הם ‎−2, 0, 2. החלפת x ב־‎−x משאירה את הערך קבוע, ולכן הגרף סימטרי לציר y.','The factorisation is x²(x−2)(x+2), giving zeros at −2, 0 and 2. Replacing x by −x preserves the value, so the graph is symmetric about the y-axis.'],
};

export function warmup(group,n) {
  if (n !== 1 || !warmups[group]) return '';
  const [a,b,c,d] = warmups[group];
  return '<aside class="wb-note"><b>'+word('בדיקת ידע קודם','Check your prerequisites')+'</b><p>'+esc(word(a,b))+'</p><details><summary>'+word('בדיקה מול השרטוט שלכם','Check your sketch')+'</summary><p>'+esc(word(c,d))+'</p></details></aside>';
}

const guidance = {
  prob: ['הגדירו מה מייצג כל מאורע. בעץ או בטבלה סמנו את בסיס החישוב, ובדגימה חוזרת בדקו אם ההחזרה משנה את ההסתברות.','Define each event. In a tree or table, identify the population for each probability. For repeated draws, check whether there is replacement.'],
  quadratic: ['בפתרון משוואה ריבועית הציגו פירוק לגורמים, נוסחת שורשים או דרך אלגברית שקולה. בדקו אילו פתרונות מתאימים לנתונים וכתבו יחידות.','When solving a quadratic equation show factoring, the quadratic formula or equivalent algebra. Check which solutions fit the situation and include units.'],
  integral: ['כשמחשבים שטח באמצעות אינטגרל, מצאו את הגבולות, בדקו איזה גרף עליון בכל קטע והציגו פונקציה קדומה והצבת גבולות.','For an area calculated by integration, find the bounds, identify the upper graph on each interval, and show the antiderivative evaluated at both bounds.'],
  combined: ['ציינו את המשפט ואת התנאים להפעלתו. בחישוב בקואורדינטות או בטריגונומטריה הציגו את ההצבה והסבירו מה התוצאה מוכיחה.','State the theorem and its prerequisites. Show the substitution in your coordinate or trigonometric calculation and explain what the result establishes.'],
  complex: ['בפתרון משוואה במרוכבים הציגו את דרך הפתרון גם כשהמקדמים ממשיים. אם יש כמה שורשים, הסבירו איך מצאתם את כולם.','Show how you solve an equation in complex numbers even when its coefficients are real. If there are multiple roots, explain how you found all of them.'],
  short: ['קראו אם נדרשים הוכחה, הפרכה או דוגמה. דוגמה נגדית תקפה מפריכה טענה כללית. בסימולציית 035571 לתשפ״ז, אם בוחרים בפרק א׳ עונים על שניים מארבעת הסעיפים.','Check whether the question asks for a proof, a refutation or an example. One valid counterexample refutes a universal claim. In a 2026–27 simulation of 035571, choosing chapter I means answering two of its four parts.'],
};

export function writtenGuidance(id) {
  const entry = guidance[id.split('-')[1]];
  return entry ? '<details class="lean-peek"><summary>'+word('מה להראות בפתרון','What to show in your working')+'</summary><p>'+word(...entry)+'</p></details>' : '';
}
