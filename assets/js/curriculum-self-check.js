import { esc, getLang, L } from './i18n.js';
import { assess } from './curriculum-answers.js?v=workbook-sequence-1';

const word = (he, en) => L({ he, en });
const localized = (pair) => pair[getLang() === 'he' ? 0 : 1];
let catalogue;

function loadCatalogue() {
  if (!catalogue) {
    catalogue = fetch(new URL('../../curriculum/self-check.json?v=workbook-sequence-1', import.meta.url))
      .then((response) => {
        if (!response.ok) throw Error('Self-check catalogue unavailable');
        return response.json();
      })
      .catch((error) => {
        catalogue = null;
        throw error;
      });
  }
  return catalogue;
}

function readAnswers(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved.map((value) => (typeof value === 'string' ? value : '')) : [];
  } catch {
    return [];
  }
}

function saveField(key, index, value) {
  try {
    const answers = readAnswers(key);
    answers[index] = value;
    if (answers.some((text) => text?.trim())) localStorage.setItem(key, JSON.stringify(answers));
    else localStorage.removeItem(key);
  } catch {
    /* The fields still work when device storage is unavailable. */
  }
}

function hint(field) {
  switch (field.type) {
    case 'real':
      return word('אפשר להזין ביטוי כמו ln(3)/ln(2) או קירוב בשתי ספרות לפחות אחרי הנקודה.', 'Enter an expression such as ln(3)/ln(2), or a decimal with at least two places.');
    case 'data':
      if (field.answer === 'plan')
        return word(
          'הזינו את גובהי הערמות שורה אחר שורה, עם נקודה־פסיק בין הערכים.',
          'Enter the stack heights row by row, separated by semicolons.',
        );
      if (field.answer === 'coeff')
        return word(
          'אפשר לבדוק כל דוגמה ריבועית או ליניארית. הזינו שלושה מקדמים לפי הסדר, עם נקודה־פסיק ביניהם.',
          'Try any quadratic or linear example. Enter three coefficients in order, separated by semicolons.',
        );
      if (field.answer === 'list')
        return word('הפרידו את הערכים בנקודה־פסיק.', 'Separate the values with semicolons.');
      return '';
    case 'set':
      return word(
        'הזינו את כל הפתרונות, בכל סדר, עם נקודה־פסיק ביניהם.',
        'Enter all solutions in any order, separated by semicolons.',
      );
    case 'ordered':
      return word(
        'הזינו את הרכיבים לפי הסדר, עם נקודה־פסיק ביניהם.',
        'Enter the components in order, separated by semicolons.',
      );
    case 'interval':
      return word(
        'אפשר לכתוב קטע כמו ‎[2,5)‎ או אי־שוויון כמו ‎2≤x<5‎. לאינסוף כתבו ∞ או inf.',
        'Use an interval such as [2,5) or an inequality such as 2≤x<5. Use ∞ or inf for infinity.',
      );
    case 'ineq':
      return word('כתבו את האילוץ משני צדי סימן אי־השוויון. אפשר להקליד <= או >=.', 'Enter both sides of the inequality. You can type <= or >=.');
    case 'formula':
    case 'poly':
      return word(
        'הזינו את אגף ימין עם המשתנה שבשם השדה.',
        'Enter the right-hand side using the named variable.',
      );
    case 'eq':
      return word(
        'הזינו משוואה בשני אגפים, עם x או y, עד מעלה שנייה.',
        'Enter an equation of degree at most two in x or y.',
      );
    case 'time':
      return word('הזינו שעה ודקות בתבנית HH:MM.', 'Use the 24-hour format HH:MM.');
    case 'percent':
    case 'tablepct':
      return word('הזינו את התוצאה באחוזים.', 'Enter the result in percent.');
    case 'prob':
    case 'table':
      return word(
        'אפשר להזין שבר, מספר עשרוני או אחוז עם הסימן %.',
        'Enter a fraction, decimal or percentage with %.',
      );
    default:
      return '';
  }
}

function renderField(field, index) {
  const id = 'wbAnswer' + index;
  const description = hint(field);
  const described = (description ? id + 'Help ' : '') + id + 'Feedback';
  let control;
  if (field.type === 'binary' || field.type === 'choices') {
    const choices =
      field.type === 'binary'
        ? [
            ['yes', word('כן', 'Yes')],
            ['no', word('לא', 'No')],
          ]
        : field.answer
            .split(':')[0]
            .split(';')
            .map((value) => [value, value]);
    control = `<select id="${id}" data-answer="${index}" aria-describedby="${described}"><option value="">${word('בחרו תשובה', 'Choose an answer')}</option>${choices.map(([v, label]) => `<option value="${esc(v)}">${esc(label)}</option>`).join('')}</select>`;
  } else {
    control = `<input id="${id}" data-answer="${index}" dir="ltr" type="text" maxlength="170" autocomplete="off" spellcheck="false" aria-describedby="${described}">`;
  }
  return `<div class="wb-answer-field"><label for="${id}"><bdi>${esc(localized(field.label))}</bdi></label>${control}
    ${description ? `<small class="wb-meta" id="${id}Help">${esc(description)}</small>` : ''}
    <span id="${id}Feedback" data-feedback="${index}"></span></div>`;
}

function feedback(flag, custom) {
  const messages = {
    ok: ['הערך מתאים.', 'This value matches.'],
    empty: ['מלאו את השדה.', 'Fill in this field.'],
    syntax: [
      'בדקו את צורת הכתיבה. אפשר גם להשוות דרך אחרת לפתרון המוסבר.',
      'Check the notation. You can also compare another method with the worked solution.',
    ],
    boundary: [
      'הגבולות מתאימים. בדקו אילו נקודות קצה שייכות לתחום.',
      'The bounds match. Check which endpoints are included.',
    ],
    count: ['בדקו כמה רכיבים או פתרונות נדרשים.', 'Check the number of components or solutions.'],
    wrong: ['בדקו שוב את התוצאה בשדה הזה.', 'Recheck this result.'],
    pending: ['השלימו את שאר שדות הדוגמה.', 'Complete the other example fields.'],
    sign: ['הגודל מתאים. בדקו את סימן התוצאה.', 'The magnitude matches. Check the sign.'],
    percentUnit: [
      'אם התכוונתם לאחוזים, הוסיפו %. אפשר גם להזין שבר בין 0 ל־1.',
      'If you mean a percentage, add %. You can also enter a proportion between 0 and 1.',
    ],
    order: ['הרכיבים מתאימים. בדקו את הסדר המבוקש.', 'The components match. Check their order.'],
    repeat: [
      'אחד הערכים מופיע פעמיים. בדקו איזה פתרון חסר.',
      'A value occurs twice. Check which solution is missing.',
    ],
  };
  if (flag !== 'witness') return localized(messages[flag]);
  const requirements = {
    median: [
      'בדקו שהערך שנוסף מעל הממוצע המקורי ושהחציון אינו עולה.',
      'Check that the added value exceeds the original mean and that the median does not rise.',
    ],
    plans: [
      'בדקו את מבטי החזית של שתי התכניות ואת ההבדל בין מספרי הקוביות הכוללים.',
      'Check both front views and that the two cube totals differ.',
    ],
    building: [
      'בדקו את הגובה המרבי בכל עמודה ואת מספר הקוביות הכולל.',
      'Check each column maximum and the total cube count.',
    ],
    integral: [
      'בדקו בנפרד את האינטגרל ואת ערך הפונקציה באמצע הקטע.',
      'Check the integral and the midpoint value separately.',
    ],
    angles: [
      'בדקו שהזוויות שונות, בתחום הנתון ובעלות אותו סינוס.',
      'Check that the angles are distinct, in range and have equal sines.',
    ],
  };
  return localized(requirements[custom]);
}

function showQuestion(slot, rule, key, onFinalAnswer) {
  const hasFields = rule.fields.length > 0;
  if (!hasFields && onFinalAnswer) {
    slot.innerHTML = `<label class="wb-label" for="wbOpenAnswer">${word('תשובה סופית','Final answer')}</label>
      <p id="wbOpenHelp">${word('השוו בעצמכם גם את התשובה וגם את הנימוק לדוגמה שבהמשך.', 'Compare both your answer and your reasoning with the example below.')}</p>
      <textarea id="wbOpenAnswer" rows="2" dir="auto" aria-describedby="wbOpenHelp"></textarea>`;
    const input = slot.querySelector('textarea');
    input.value = readAnswers(key)[0] || '';
    if (input.value.trim()) onFinalAnswer([input.value]);
    input.oninput = () => {
      saveField(key, 0, input.value);
      onFinalAnswer(null);
      if (input.value.trim()) onFinalAnswer([input.value]);
    };
    return;
  }
  const review = !onFinalAnswer && rule.review
    ? `<div class="wb-review"><h3>${word('בדקו את דרך הפתרון', 'Review your reasoning')}</h3><p>${esc(localized(rule.review))}</p></div>`
    : '';
  slot.innerHTML =
    (hasFields
      ? `<form class="wb-check-form"><fieldset><legend>${onFinalAnswer ? word('תשובה סופית', 'Final answer') : word('בדיקה עצמית בדפדפן', 'Browser self-check')}</legend>
    ${rule.fields.map(renderField).join('')}</fieldset>
    <button class="btn btn-primary" type="submit">${word('בדקו את התשובה', 'Check answer')}</button>
    <p class="wb-verdict" role="status" aria-live="polite"></p></form>`
      : '') + review;
  if (!hasFields) return;
  const form = slot.querySelector('form');
  const fields = [...form.querySelectorAll('[data-answer]')];
  const messages = [...form.querySelectorAll('[data-feedback]')];
  const verdict = form.querySelector('.wb-verdict');
  const saved = readAnswers(key);
  fields.forEach((field, i) => {
    field.value = saved[i] || '';
  });

  form.addEventListener('input', (event) => {
    const field = event.target.closest('[data-answer]');
    if (!field) return;
    saveField(key, Number(field.dataset.answer), field.value);
    onFinalAnswer?.(null);
    verdict.textContent = '';
    fields.forEach((item, i) => {
      item.removeAttribute('aria-invalid');
      messages[i].textContent = '';
      messages[i].removeAttribute('data-state');
    });
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = fields.map((field) => field.value);
    const { flags, success } = assess(rule, values);
    onFinalAnswer?.(success ? values : null);
    flags.forEach((flag, i) => {
      messages[i].textContent = feedback(flag, rule.custom);
      messages[i].dataset.state = flag;
      fields[i].setAttribute('aria-invalid', String(flag !== 'ok' && flag !== 'pending'));
    });
    verdict.textContent = success
      ? onFinalAnswer ? word('התשובות שהזנתם בשדות מתאימות. השוו את הנימוק שלכם לנימוק לדוגמה.', 'Your entries match the answer fields. Compare your reasoning with the example.')
        : rule.review
        ? word(
            'החלק שנבדק נכון. המשיכו לבדיקת דרך הפתרון.',
            'The checked part is correct. Review your reasoning below.',
          )
        : word('התשובה עומדת בתנאי השאלה.', 'Your answer satisfies the question’s conditions.')
      : word('אפשר לתקן את השדות המסומנים ולנסות שוב.', 'Edit the marked fields and try again.');
    if (!success) fields.find((field) => field.getAttribute('aria-invalid') === 'true')?.focus();
  });
}

export async function mountSelfCheck(slot, groupId, n, key, onFinalAnswer) {
  slot.setAttribute('aria-busy', 'true');
  slot.textContent = word('טוען בדיקה עצמית…', 'Loading self-check…');
  try {
    const rules = await loadCatalogue();
    if (!slot.isConnected) return;
    const rule = rules[groupId]?.[n - 1];
    if (rule) {
      showQuestion(slot, rule, key, onFinalAnswer);
      if (rule.review && !onFinalAnswer) {
        const panel = document.createElement('div');
        slot.append(panel);
        import('./ai-review.js').then(m => m.mountReviewAnswer(panel, groupId, n)).catch(() => {});
      }
    } else
      slot.textContent = word(
        'כתבו את הדרך שלכם והשוו אותה לפתרון המוסבר.',
        'Write your reasoning and compare it with the worked solution.',
      );
  } catch {
    if (!slot.isConnected) return;
    slot.innerHTML = `<p role="status">${word('טעינת הבדיקה העצמית נכשלה. הטיוטה והפתרון זמינים למטה.', 'The self-check could not load. Your draft and the worked solution are available below.')}</p>
      <button type="button" class="btn btn-ghost">${word('נסו שוב', 'Try again')}</button>`;
    slot.querySelector('button').onclick = () => mountSelfCheck(slot, groupId, n, key, onFinalAnswer);
  } finally {
    slot.removeAttribute('aria-busy');
  }
}
