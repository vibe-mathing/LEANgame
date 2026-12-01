import { L } from './i18n.js';

const word = (he, en) => L({ he, en });

// Use the wording the student selected, including choices stored as index zero.
export function fieldAnswer(field) {
  if (!field?.value.trim()) return '';
  return field.tagName === 'SELECT' ? field.selectedOptions[0].textContent.trim() : field.value.trim();
}

export function namedAnswer(name, value) {
  return value ? name + ' — ' + value : '';
}

export function proofLine(number, claim, reason, refs = '') {
  const citations = Array.isArray(refs) ? refs.join(', ') : refs.trim();
  if (!claim && !reason && !citations) return '';
  return number + '. ' + (claim || '—') + (reason || citations ? ' | ' + reason : '') +
    (citations ? ' (' + citations + ')' : '');
}

export function copyAnswerAfter(anchor, readLines) {
  const box = document.createElement('div');
  box.className = 'answer-copy';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tool-btn';
  button.textContent = word('העתקת התשובה שלי', 'Copy my answer');
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  box.append(button, status);
  anchor.after(box);

  button.onclick = async () => {
    box.querySelector('textarea')?.remove();
    const text = readLines().filter(Boolean).join('\n');
    if (!text) {
      status.textContent = word('עדיין אין תשובה להעתקה.', 'There is no answer to copy yet.');
      return;
    }
    const copied = word('התשובה הועתקה.', 'Answer copied.');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = copied;
      return;
    } catch {
      if (!box.isConnected) return;
    }
    // Older WebViews may only support copying a selection. Leave it selected
    // for the system Copy action if the browser denies both clipboard methods.
    const area = document.createElement('textarea');
    area.readOnly = true;
    area.dir = 'auto';
    area.rows = 4;
    area.setAttribute('aria-label', word('התשובה שלי להעתקה', 'My answer to copy'));
    area.value = text;
    box.append(area);
    area.focus();
    area.select();
    try {
      if (document.execCommand('copy')) {
        area.remove();
        button.focus({ preventScroll: true });
        status.textContent = copied;
        return;
      }
    } catch { /* The selected answer is available for manual copying. */ }
    status.textContent = word('התשובה מסומנת. בחרו „העתקה” במכשיר או לחצו Ctrl+C / ⌘C.',
      'Your answer is selected. Choose Copy on your device or press Ctrl+C / ⌘C.');
  };
}
