import { geometryList, appendixAdditions, appendixLabel, appendixUrl } from './geometry-list.js';
import { geometryFormulas } from './geometry-formulas.js';
const en = new URLSearchParams(location.search).get('lang') === 'en',
  lang = en ? 'en' : 'he';
document.documentElement.lang = lang;
document.documentElement.dir = en ? 'ltr' : 'rtl';
const byId = (id) => document.getElementById(id);
const title = en ? 'Geometry theorems · 5 units' : 'משפטים בגיאומטריה · 5 יח״ל';
byId('title').textContent = title;
document.title = title + ' · LEANgame';
byId('language').textContent = en ? 'עברית' : 'English';
byId('language').href = '?lang=' + (en ? 'he' : 'en') + location.hash;
if (en) {
  byId('back').textContent = 'Back to geometry';
  byId('search-label').textContent = 'Search by number, topic or statement';
}
const sources = [
  [
    en ? 'Numbered teacher list (GOOL)' : 'הרשימה הממוספרת למורים (GOOL)',
    'https://bagrut.gool.co.il/misc/5pts_GeometryList_Teachers.pdf',
  ],
  [
    en ? 'Ministry curriculum, Appendix 3' : 'תוכנית משרד החינוך, נספח 3',
    'https://meyda.education.gov.il/files/Mazkirut_Pedagogit/matematika/yod5.pdf#page=41',
  ],
  [
    en ? 'Ministry middle-school summary' : 'תמצית הגיאומטריה לחטיבת הביניים',
    'https://meyda.education.gov.il/files/Mazkirut_Pedagogit/matematika/geometria.pdf',
  ],
];
for (const [text, url] of sources) {
  const link = document.createElement('a');
  link.href = url;
  link.textContent = text;
  if (byId('sources').childElementCount) byId('sources').append(' · ');
  byId('sources').append(link);
}
const groups = [
  [1, 'זוויות', 'Angles'],
  [3, 'מרחקים וישרים מקבילים', 'Distances and parallel lines'],
  [10, 'משולשים', 'Triangles'],
  [18, 'חפיפת משולשים', 'Triangle congruence'],
  [22, 'משולש שווה שוקיים', 'Isosceles triangles'],
  [28, 'משולש ישר זווית', 'Right triangles'],
  [35, 'מרובעים ומצולעים', 'Quadrilaterals and polygons'],
  [37, 'דלתון', 'Kites'],
  [39, 'טרפז', 'Trapezoids'],
  [43, 'מקבילית', 'Parallelograms'],
  [52, 'מלבן', 'Rectangles'],
  [55, 'מעוין', 'Rhombi'],
  [60, 'ריבוע', 'Squares'],
  [62, 'קטע אמצעים', 'Midsegments'],
  [68, 'דמיון ופרופורציה', 'Similarity and proportions'],
  [78, 'קטעים מיוחדים ומעגלים חסומים וחוסמים', 'Triangle centers and circles'],
  [92, 'מעגלים', 'Circles'],
];
const options = new Map();
for (const entry of geometryList) {
  if (!options.has(entry.n)) options.set(entry.n, []);
  options.get(entry.n).push(entry);
}
const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/[-־״"',]/g, '')
    .trim();
function searchText(e) {
  return [e.title?.he, e.title?.en, e.he, e.en, ...(e.aliases || []),
    ...(e.appendix ? [appendixLabel(e.appendix, 'he'), appendixLabel(e.appendix, 'en')] : [])].join(' ');
}
function sourceLink(entry) {
  const link = document.createElement('a');
  link.href = appendixUrl(entry.page);
  link.textContent = appendixLabel(entry.appendix, lang);
  return link;
}
function render() {
  const term = normalize(byId('query').value),
    num = /^(?:משפט\s*|theorem\s*)?(\d+)([א-זa-g]?)$/.exec(term);
  const part = num?.[2]?.replace(/[a-g]/, ch => 'אבגדהוז'[ch.charCodeAt(0) - 97]);
  let hits = 0;
  byId('list').replaceChildren();
  for (const [i, [first, he, english]] of groups.entries()) {
    const list = document.createElement('ol'),
      head = document.createElement('h2');
    head.textContent = en ? english : he;
    for (let n = first; n < (groups[i + 1]?.[0] || 110); n++) {
      const entries = options.get(n);
      if (!entries) continue;
      const found = num
        ? n === Number(num[1]) && entries.some((e) => !part || e.part === part)
        : normalize([he, english, ...entries.map(searchText)].join(' ')).includes(term);
      if (!found) continue;
      const li = document.createElement('li');
      li.value = n;
      li.id = 'theorem-' + n;
      for (const e of entries) {
        if (part && e.part !== part) continue;
        if (e.title?.[lang]) {
          const title = document.createElement('strong');
          title.textContent = e.title[lang];
          li.append(title);
        }
        const text = document.createElement('p');
        text.textContent =
          (e.part ? (en ? String.fromCharCode(97 + 'אבגדהוז'.indexOf(e.part)) : e.part) + '. ' : '') +
          e[lang];
        li.append(text);
        if (e.appendix) li.append(sourceLink(e));
      }
      if (n === 91 || n === 104) {
        const details = document.createElement('details'),
          heading = document.createElement('summary'),
          example = document.createElement('p');
        heading.textContent = en ? 'Example in the proof table' : 'דוגמה בטבלת ההוכחה';
        example.textContent =
          n === 91
            ? en
              ? 'Given that ABCD is cyclic, enter “D lies on the circumcircle of ABC” and cite the given row. A, B and C must be noncollinear.'
              : 'אם נתון שהמרובע ABCD חסום במעגל, כתבו ״D על המעגל החוסם את המשולש ABC״ וציינו את שורת הנתון. הנקודות A, B ו־C צריכות להיות מחוץ לישר משותף.'
            : en
              ? 'If O, D and E lie on the circle with center M, enter “OE is a diameter of circle M” or “OE = 2MO” and cite the row ∠ODE = 90°.'
              : 'אם O, D ו־E נמצאות על המעגל שמרכזו M, כתבו ״OE קוטר במעגל שמרכזו M״ או ״OE = 2MO״ וציינו את השורה שבה הוכחתם ש־∠ODE = 90°.';
        details.append(heading, example);
        li.append(details);
      }
      list.append(li);
      hits++;
    }
    if (list.children.length) byId('list').append(head, list);
  }
  const additions = num ? [] : appendixAdditions.filter(e => normalize(searchText(e)).includes(term));
  if (additions.length) {
    const heading = document.createElement('h2'), list = document.createElement('ul');
    heading.textContent = en ? 'Additional theorems in the Ministry curriculum' : 'משפטים נוספים בתוכנית משרד החינוך';
    for (const entry of additions) {
      const li = document.createElement('li');
      li.id = 'appendix-' + entry.appendix;
      li.append(entry[lang] + ' ', sourceLink(entry));
      list.append(li);
    }
    byId('list').append(heading, list);
  }
  hits += additions.length;
  const total = options.size + appendixAdditions.length;
  byId('count').textContent = en ? hits + ' of ' + total + ' theorems' : hits + ' מתוך ' + total + ' משפטים';
  const formulas = num ? [] : geometryFormulas.filter(row =>
    normalize([row.title.he, row.title.en, row.condition.he, row.condition.en, row.formula].join(' ')).includes(term));
  if (formulas.length) {
    const heading = document.createElement('h2'), list = document.createElement('ul');
    heading.textContent = en ? 'Geometry formulas from the Ministry curriculum' : 'נוסחאות גיאומטריות מתוכנית משרד החינוך';
    for (const row of formulas) {
      const li = document.createElement('li'), name = document.createElement('strong'), math = document.createElement('bdi');
      const explanation = document.createElement('p'), link = document.createElement('a');
      li.id = 'formula-' + row.id;
      name.textContent = row.title[lang];
      math.dir = 'ltr';
      math.textContent = row.formula;
      explanation.textContent = row.condition[lang];
      link.href = row.source;
      link.textContent = en ? 'Ministry source' : 'מקור במשרד החינוך';
      li.append(name, ' ', math, explanation, link);
      list.append(li);
    }
    byId('list').append(heading, list);
    byId('count').append(en ? ' · ' + formulas.length + ' formulas' : ' · ' + formulas.length + ' נוסחאות');
  }
}
byId('query').addEventListener('input', render);
render();
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
