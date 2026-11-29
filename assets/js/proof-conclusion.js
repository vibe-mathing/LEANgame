// Some exam questions ask students to interpret a calculation or give their own examples.
import { getLang } from './i18n.js';

import { numberValue } from './numeric-expression.js';
const equal = (a, b) => Number.isFinite(a) && Number.isFinite(b) &&
  Math.abs(a - b) <= 8 * Number.EPSILON * Math.max(1, Math.abs(a), Math.abs(b));

export function validConclusion(s) {
  const labels = a => Array.isArray(a) && a.length > 0 && a.every(x => typeof x === 'string' && x.trim());
  if (!s || typeof s.prompt !== 'string' || !s.prompt.trim()) return false;
  if (s.options) return labels(s.options) && s.options.length >= 2 && new Set(s.options).size === s.options.length &&
    Number.isInteger(s.correct) && s.correct >= 0 && s.correct < s.options.length;
  if (!labels(s.fields)) return false;
  if (s.perimeter !== undefined) return Number.isFinite(s.perimeter) && s.perimeter > 0 && s.fields.length === 4 &&
    Array.isArray(s.example) && acceptsConclusion(s, s.example);
  return Array.isArray(s.solutions) && s.solutions.length > 0 && s.solutions.every(a =>
    Array.isArray(a) && a.length === s.fields.length && a.every(Number.isFinite));
}

export function acceptsConclusion(spec, answers) {
  if (spec.options) return answers.length === 1 && answers[0] === spec.options[spec.correct];
  if (answers.length !== spec.fields?.length) return false;
  const values = answers.map(value => numberValue(value));
  if (!values.every(Number.isFinite)) return false;
  if (spec.perimeter) {
    const [a,b,c,d] = values;
    return values.every(x => x > 0) && equal(a + b, spec.perimeter / 2) &&
      equal(c + d, spec.perimeter / 2) && !equal(Math.min(a,b), Math.min(c,d));
  }
  return spec.solutions.some(solution => solution.length === values.length && solution.every((x,i) => equal(x, values[i])));
}

export function mountConclusion(host, spec, onEdit) {
  if (!spec) return null;
  if (!validConclusion(spec)) {
    host.textContent = getLang() === 'en' ? 'The final question could not be loaded.' : 'לא ניתן לטעון את השאלה המסכמת.';
    return { read: () => [], write() {}, check: () => false, model() {} };
  }
  const fieldset = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = spec.prompt;
  fieldset.append(legend);
  const fields = [];
  if (spec.options) {
    const select = document.createElement('select');
    select.setAttribute('aria-label', spec.prompt);
    select.add(new Option(getLang() === 'en' ? 'Choose an answer' : 'בחרו תשובה', ''));
    for (const choice of spec.options) select.add(new Option(choice, choice));
    fields.push(select);
    fieldset.append(select);
  } else {
    for (const name of spec.fields) {
      const label = document.createElement('label');
      label.textContent = name + ' ';
      const input = document.createElement('input');
      input.dir = 'ltr';
      input.size = 8;
      label.append(input);
      fieldset.append(label, ' ');
      fields.push(input);
    }
  }
  const message = document.createElement('span');
  message.setAttribute('role', 'status');
  fieldset.append(message);
  host.append(fieldset);
  const read = () => fields.map(f => f.value);
  const write = (values = []) => {
    fields.forEach((f,i) => { f.value = values[i] ?? ''; });
    message.textContent = '';
  };
  fieldset.addEventListener('input', () => { message.textContent = ''; onEdit(); });
  return {
    read, write,
    check(proofReady, witness) {
      const answers = read();
      if (proofReady && spec.expressionAnswer && witness && !answers[0]) {
        message.textContent = getLang() === 'en' ? ' Answer proved in row ' + witness + '.' : ' התשובה הוכחה בשורה ' + witness + '.';
        return true;
      }
      const ok = acceptsConclusion(spec, answers);
      message.textContent = proofReady && !ok ? (getLang() === 'en' ? ' Check the final answer.' : ' בדקו את התשובה לשאלה המסכמת.') : '';
      return ok;
    },
    model() { write(spec.options ? [spec.options[spec.correct]] : spec.example || spec.solutions[0]); },
  };
}
