// Official curriculum chapters for the school study-unit paths.
const upper='https://meyda.education.gov.il/files/Pop/0files/matmatika/Chativa-Elyona/';
const five='https://meyda.education.gov.il/files/Mazkirut_Pedagogit/matematika/';
export const curriculumSources=[
  {unit:'3',he:'כיתה י״ב · גאומטריה אנליטית',en:'Grade 12 · Analytic geometry',href:upper+'analitic-geometry-12.pdf'},
  {unit:'4',he:'כיתה י׳ · נקודות וישרים',en:'Grade 10 · Points and lines',href:upper+'new-curriculum/10th-4-yachal-22.pdf#page=9'},
  {unit:'4',he:'כיתה י״א · מעגל',en:'Grade 11 · Circles',href:upper+'new-curriculum/curriculum-4units.pdf#page=14'},
  {unit:'5',he:'כיתה י׳ · מבוא להנדסה אנליטית',en:'Grade 10 · Introduction to analytic geometry',href:five+'yod5.pdf#page=4'},
  {unit:'5',he:'כיתה י״ב · גאומטריה אנליטית וחתכי חרוט',en:'Grade 12 · Analytic geometry and conic sections',href:five+'yodbet5.pdf#page=8'}
];

// Each entry pairs the notation used in practice with its geometric conditions.
export const topicReference = {
  mixed: {
    formula:'M = ((x₁ + x₂)/2, (y₁ + y₂)/2),   (x − h)² + (y − k)² = r²',
    he:'למשל, אם נתונים קצות קוטר, נוסחת האמצע נותנת את מרכז המעגל. המרחק מהמרכז לאחד הקצוות נותן את הרדיוס, ובעזרתו אפשר לכתוב את משוואת המעגל.',
    en:'For example, given the endpoints of a diameter, use the midpoint formula to find the centre. The distance from the centre to either endpoint gives the radius for the circle equation.'
  },
  segments: {
    formula:'M = ((x₁ + x₂)/2, (y₁ + y₂)/2)',
    he:'כדי למצוא את אמצע הקטע, מחשבים בנפרד את הממוצע של שיעורי ה־x ושל שיעורי ה־y של קצותיו.',
    en:'To find the midpoint, average the x-coordinates of the endpoints and then their y-coordinates.'
  },
  distance: {
    formula:'AB² = (x₂ − x₁)² + (y₂ − y₁)²',
    he:'הפרשי השיעורים הם הניצבים במשולש ישר־זווית. אורך הקטע הוא השורש הלא־שלילי של הסכום.',
    en:'The coordinate differences give the legs of a right triangle. Take the nonnegative square root to find the length.'
  },
  slope: {
    formula:'m = (y₂ − y₁)/(x₂ − x₁)',
    he:'מחסרים את השיעורים באותו סדר בשני ההפרשים. לשתי נקודות שונות בעלות אותו שיעור x יש ישר אנכי ושיפועו אינו מוגדר.',
    en:'Subtract the coordinates in the same order in both differences. Distinct points with the same x-coordinate lie on a vertical line with undefined slope.'
  },
  lines: {
    formula:'y − y₁ = m(x − x₁)',
    he:'הנוסחה נותנת את הישר העובר בנקודה הנתונה ושיפועו m. לישר אנכי דרך אותה נקודה המשוואה היא x = x₁.',
    en:'This gives the line through the given point with slope m. A vertical line through that point has equation x = x₁.'
  },
  relations: {
    formula:'m₁ · m₂ = −1',
    he:'שני ישרים ששיפועיהם מוגדרים מאונכים זה לזה בדיוק כאשר מכפלת השיפועים היא ‎−1. ישר אנכי מאונך לישר אופקי.',
    en:'Two lines with defined slopes are perpendicular exactly when their slopes multiply to −1. A vertical line is perpendicular to a horizontal line.'
  },
  polygons: {
    formula:'S = b · h / 2',
    he:'לשטח משולש בוחרים צלע כבסיס. הגובה הוא המרחק המאונך מהקודקוד שמולה לישר המכיל את הבסיס.',
    en:'Choose one side of the triangle as the base. Its height is the perpendicular distance from the opposite vertex to the line containing the base.'
  },
  circles: {
    formula:'(x − h)² + (y − k)² = r²',
    he:'מרכז המעגל הוא (h, k) ורדיוסו r חיובי. נקודה נמצאת על המעגל אם שיעוריה מקיימים את המשוואה.',
    en:'The circle has centre (h, k) and positive radius r. A point lies on the circle exactly when its coordinates satisfy the equation.'
  },
  chords: {
    formula:'KT ⟂ ℓ',
    he:'אם הישר משיק למעגל בנקודה T ומרכז המעגל הוא K, הרדיוס אל נקודת ההשקה מאונך למשיק.',
    en:'If the line is tangent to a circle with centre K at T, the radius through the point of tangency is perpendicular to the line.'
  },
  parabolas: {
    formula:'PF = d(P, ℓ)',
    he:'פרבולה מורכבת מהנקודות שמרחקן מהמוקד F שווה למרחקן מהמדריך. המרחק מהמדריך נמדד לאורך אנך, והמוקד נמצא מחוץ למדריך.',
    en:'A parabola consists of the points equidistant from the focus F and the directrix. Measure distance to the directrix along a perpendicular. The focus lies off the directrix.'
  },
  ellipses: {
    formula:'PF₁ + PF₂ = 2a',
    he:'באליפסה סכום המרחקים משני המוקדים קבוע ושווה לאורך הציר הראשי. הסכום גדול מהמרחק בין המוקדים.',
    en:'The sum of the distances to the two foci is constant and equals the length of the major axis. It exceeds the distance between the foci.'
  },
  hyperbolas: {
    formula:'|PF₁ − PF₂| = 2a',
    he:'בשני ענפי ההיפרבולה הערך המוחלט של הפרש המרחקים מהמוקדים קבוע. הוא חיובי וקטן מהמרחק בין המוקדים.',
    en:'On both branches of a hyperbola, the absolute difference of the distances to the foci is constant. It is positive and smaller than the distance between the foci.'
  },
  loci: {
    formula:'PA = PB ⇔ PA² = PB²',
    he:'לשתי נקודות שונות A ו־B, הנקודות P המקיימות את השוויון יוצרות את האנך האמצעי לקטע AB. אורכים הם אי־שליליים ולכן מותר להשוות את ריבועיהם.',
    en:'For distinct points A and B, the points P satisfying the equality form the perpendicular bisector of AB. Lengths are nonnegative, so equality can be tested using their squares.'
  }
};
