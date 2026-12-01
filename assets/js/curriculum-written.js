import { L } from './i18n.js';

const word = (he, en) => L({he, en});

export function writtenReview(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key + '.reason'));
    if (typeof saved?.text === 'string') {
      const answers = localStorage.getItem(key);
      return {text: saved.text, complete: Boolean(saved.text.trim() && answers && saved.comparedAnswers === answers)};
    }
  } catch { /* The exercise also works without device storage. */ }
  return {text: '', complete: false};
}

export function bindComparison(section, key) {
  const field = section.querySelector('textarea');
  const compare = section.querySelector('details');
  const confirm = section.querySelector('button');
  const status = section.querySelector('[role="status"]');
  const saved = writtenReview(key);
  field.value = saved.text;
  let checkedAnswers = null;

  function showComplete() {
    status.textContent = word('סימנתם שהשלמתם את ההשוואה העצמית.', 'You marked your self-review as complete.');
    confirm.disabled = true;
  }
  if (saved.complete) {
    compare.open = true;
    showComplete();
    try { checkedAnswers = localStorage.getItem(key); } catch { /* Optional storage. */ }
  }

  function persist(comparedAnswers) {
    try {
      if (field.value) localStorage.setItem(key + '.reason', JSON.stringify({text: field.value, comparedAnswers}));
      else localStorage.removeItem(key + '.reason');
    } catch { /* Keep working in the open page. */ }
  }
  function resetStatus() {
    status.textContent = '';
    confirm.disabled = false;
  }
  field.oninput = () => {
    resetStatus();
    persist(null);
  };
  confirm.onclick = () => {
    if (!field.value.trim()) {
      status.textContent = word('כתבו את הנימוק שלכם לפני סימון ההשוואה.', 'Write your own reasoning before marking it as reviewed.');
      field.focus();
      return;
    }
    if (!checkedAnswers) {
      const openAnswer = section.closest('.wb-sheet').querySelector('#wbOpenAnswer');
      status.textContent = openAnswer ? word('הזינו תחילה את התשובה הסופית.', 'Enter your final answer first.')
        : word('בדקו תחילה את התשובה הסופית.', 'Check the final answer first.');
      openAnswer?.focus();
      return;
    }
    try {
      // A different tab may have changed the answer since it was checked.
      if (localStorage.getItem(key) !== checkedAnswers || writtenReview(key).text !== field.value) {
        status.textContent = word('הטיוטה השתנתה בחלון אחר. פתחו מחדש את השאלה להשוואה.', 'The draft changed in another tab. Reopen the question to compare it.');
        return;
      }
    } catch { /* An in-memory check is still valid for this page. */ }
    persist(checkedAnswers);
    showComplete();
  };
  return (answers) => {
    checkedAnswers = answers ? JSON.stringify(answers) : null;
    if (!checkedAnswers) {
      resetStatus();
      if (writtenReview(key).text === field.value) persist(null);
    }
  };
}
