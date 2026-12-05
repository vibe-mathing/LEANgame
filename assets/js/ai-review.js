import { esc, getLang, L } from './i18n.js';
import { authReady, currentUser, onAuthChange, reviewDatabase } from './auth.js';
import { defaultModelId, findReviewModel, modelPreferencePath, reviewModels } from './ai-review-models.js';

const say = (he, en) => L({ he, en });
const sample = '#/hs/practice/3/graphs/7';
const errorText = () => say('לא ניתן לגשת לשירות הבדיקה. בדקו את החיבור ואת פרסום כללי Firebase לניסוי.',
  'Review service unavailable. Check the connection and the published pilot rules in Firebase.');
const workerOnline = row => Date.now() - (row?.seenAt?.toMillis() || 0) < 150000;

// The router replaces the containing page, including on language changes.
function lifetime(root) {
  const cleanup = [];
  const observer = new MutationObserver(() => { if (!root.isConnected) stop(); });
  observer.observe(document.getElementById('app'), { childList: true, subtree: true });
  function stop() {
    observer.disconnect();
    cleanup.splice(0).forEach(fn => fn());
  }
  return { add(fn) { if (root.isConnected) cleanup.push(fn); else fn(); }, stop };
}

function watch(F, ref, callback, fail) {
  return F.onSnapshot(ref, { includeMetadataChanges: true }, snap => {
    if (snap.metadata.hasPendingWrites) return;
    callback(snap.metadata.fromCache ? null : snap.data() || null);
  }, fail);
}

export async function mountReviewAdmin(root, users) {
  if (!root?.isConnected || !currentUser()?.isAdmin) return;
  const me = currentUser().uid;
  const life = lifetime(root);
  const option = (n, chosen) => '<option' + (n === chosen ? ' selected' : '') + '>' + n + '</option>';
  root.innerHTML = `<h2 class="acct-h2">${say('בודק AI לתשובות פתוחות','AI review for open answers')}</h2>
    <p class="acct-hint">${say('בחרו חשבונות לניסוי. אפשר לבחור גם בחשבון שלכם. הבודק פועל בזמן שתוכנת הבדיקה רצה במחשב האדמין.','Choose pilot accounts, including your own. Reviews run while the admin computer is running the review worker.')}</p>
    <form class="acct-actions"><label><input type="checkbox" name="enabled"> ${say('הפעלת הבודק','Enable reviewer')}</label>
    <label>${say('בדיקות ביום לחשבון','Reviews per account per day')} <select name="perStudent" class="adm-select">${[1,3,5,10,20].map(n => option(n,5)).join('')}</select></label>
    <label>${say('בדיקות ביום בכל האתר','Reviews per day across the site')} <select name="perDay" class="adm-select">${[5,10,25,50,100].map(n => option(n,25)).join('')}</select></label>
    <button class="btn btn-primary btn-small" disabled>${say('שמירת הגדרות','Save settings')}</button></form>
    <div class="acct-actions"><label>${say('מודל לבדיקה','Review model')} <select class="adm-select" data-model disabled>
    ${reviewModels.map(m => `<option value="${m.id}">${m.label}</option>`).join('')}</select></label></div>
    <div class="acct-actions"><label>${say('גישה לחשבון','Account access')} <select class="adm-select" data-target>
    ${users.map(u => `<option value="${esc(u.uid)}"${u.uid === me ? ' selected' : ''}>${esc(u.name)} (${esc(u.username)})</option>`).join('')}</select></label>
    <label><input data-grant type="checkbox" disabled> ${say('הרשאה לבדיקת תשובות ב־AI','Allow AI review for this account')}</label></div>
    <p data-service class="acct-hint" role="status"></p><p data-message class="acct-msg" role="status"></p>
    <div class="acct-actions"><a href="${sample}">${say('לשאלת ניסיון על מרחק מהבית','Try the distance-from-home question')}</a>
    <a href="https://github.com/vibe-mathing/LEANgame/blob/main/firebase/review-worker/README_${getLang() === 'he' ? 'he' : 'en'}.md" target="_blank" rel="noopener">${say('חיבור מחשב הבדיקה','Connect the review computer')}</a></div>`;
  const form = root.querySelector('form'), message = root.querySelector('[data-message]');
  const target = root.querySelector('[data-target]'), grant = root.querySelector('[data-grant]');
  try {
    const { db, F } = await reviewDatabase();
    if (!root.isConnected) return;
    const config = F.doc(db, 'config', 'aiReview');
    const modelRef = F.doc(db, modelPreferencePath);
    const [configSnap, modelSnap] = await Promise.all([F.getDocFromServer(config), F.getDocFromServer(modelRef)]);
    const cfg = configSnap.data() || {};
    if (!root.isConnected) return;
    const modelPicker = root.querySelector('[data-model]');
    let savedModel = modelSnap.exists() ? modelSnap.data().model : defaultModelId;
    modelPicker.value = savedModel;
    modelPicker.disabled = false;
    modelPicker.onchange = async () => {
      const model = findReviewModel(modelPicker.value);
      if (!model) return;
      modelPicker.disabled = true;
      try {
        await F.setDoc(modelRef, {model: model.id});
        savedModel = model.id;
        message.textContent = say('המודל לבדיקות הבאות הוא ', 'New reviews will use ') + model.label + '.';
      } catch { modelPicker.value = savedModel; message.textContent = errorText(); }
      finally { modelPicker.disabled = false; }
    };
    form.elements.enabled.checked = cfg.enabled === true;
    form.elements.perStudent.value = cfg.perStudent || 5;
    form.elements.perDay.value = cfg.perDay || 25;
    const save = form.querySelector('button');
    save.disabled = false;
    form.onsubmit = async e => {
      e.preventDefault();
      save.disabled = true;
      try {
        await F.setDoc(config, { enabled: form.elements.enabled.checked, perStudent: Number(form.elements.perStudent.value),
          perDay: Number(form.elements.perDay.value), changedAt: F.serverTimestamp() });
        message.textContent = say('ההגדרות נשמרו.','Settings saved.');
      } catch { message.textContent = errorText(); }
      finally { save.disabled = false; }
    };
    let pulse;
    const showWorker = () => { root.querySelector('[data-service]').textContent = workerOnline(pulse)
      ? say('מחשב הבדיקה מחובר.','Review computer connected.') : say('מחשב הבדיקה מנותק. הפעילו בו את תוכנת הבדיקה.','Review computer offline. Start the review worker on that computer.'); };
    life.add(watch(F, F.doc(db, 'config', 'aiReviewWorker'), value => { pulse = value; showWorker(); }, () => { message.textContent = errorText(); }));
    const timer = setInterval(showWorker, 15000);
    life.add(() => clearInterval(timer));
    async function readGrant() {
      const uid = target.value;
      grant.disabled = true;
      grant.checked = false;
      if (!uid) return;
      try {
        const entry = (await F.getDocFromServer(F.doc(db, 'aiReviewGrants', uid))).data();
        if (uid !== target.value) return;
        grant.checked = entry?.enabled === true;
        grant.disabled = false;
      } catch { message.textContent = errorText(); }
    }
    target.onchange = () => { message.textContent = ''; readGrant(); };
    grant.onchange = async () => {
      const uid = target.value, enabled = grant.checked;
      target.disabled = grant.disabled = true;
      try {
        await F.setDoc(F.doc(db,'aiReviewGrants',uid), { enabled, changedAt: F.serverTimestamp() });
        message.textContent = enabled ? say('הגישה ניתנה לחשבון שנבחר.','Access granted to the selected account.')
          : say('הגישה של החשבון בוטלה.','Access removed for this account.');
      } catch { grant.checked = !enabled; message.textContent = errorText(); }
      finally { target.disabled = grant.disabled = false; }
    };
    await readGrant();
  } catch { message.textContent = errorText(); }
}

const verdicts = {
  correct: ['נכון', 'Correct'], partial: ['נכון חלקית', 'Partly correct'],
  incorrect: ['שגוי', 'Incorrect'], teacher: ['דרושה בדיקת מורה', 'Teacher review needed'],
};
const failures = {
  limit: ['המכסה היומית נוצלה. אפשר לנסות מחר (לפי UTC).','The daily quota is used up. Try again tomorrow (UTC).'],
  expired: ['הבקשה פגה. אפשר לשלוח שוב.','This request expired. You can submit it again.'],
  access: ['הגישה לבדיקה השתנתה.','Review access changed.'],
  service: ['הבדיקה לא הושלמה. אפשר לנסות שוב או לפנות למורה.','Review could not finish. Try again or ask your teacher.'],
};

export async function mountReviewAnswer(root, group, number, writtenField) {
  await authReady;
  if (!root.isConnected || !currentUser() || currentUser().blocked) return;
  const uid = currentUser().uid, lang = getLang();
  const life = lifetime(root);
  life.add(onAuthChange(u => { if (u?.uid !== uid || u?.blocked) { root.replaceChildren(); life.stop(); } }));
  try {
    const { db, F } = await reviewDatabase();
    if (!root.isConnected) return;
    const jobRef = F.doc(db,'aiReviewJobs',uid);
    let granted = false, enabled = false, pulse, job = null, unwatchJob, timer, sending = false, draft = '';
    let unwatchSettings, unwatchWorker, detachField;
    function clear() {
      detachField?.(); detachField = null;
      root.replaceChildren(); unwatchJob?.(); unwatchJob = null;
      clearInterval(timer); timer = null; job = null;
    }
    life.add(() => { clear(); unwatchSettings?.(); unwatchWorker?.(); });
    function feedback() {
      const form = root.querySelector('form');
      if (!form) return;
      const field = writtenField || form.querySelector('textarea'), button = form.querySelector('button'), status = form.querySelector('[role=status]');
      const same = job && job.group === group && job.number === number && job.language === lang && job.answer === field.value.trim();
      const busy = ['pending','working'].includes(job?.state) && Date.now() - (job.createdAt?.toMillis() || 0) < 180000;
      const tooLong = field.value.trim().length > 2400;
      button.disabled = sending || busy || !workerOnline(pulse) || !field.value.trim() || tooLong || (same && job.state === 'done');
      if (same && job.state === 'done' && verdicts[job.verdict]) {
        const model = findReviewModel(job.model);
        status.textContent = [say('נבדק ב־AI','AI review'), model?.label, say(...verdicts[job.verdict])].filter(Boolean).join(' · ') + ' — ' + job.feedback;
      }
      else if (tooLong) status.textContent = say('לבדיקת AI אפשר לשלוח עד 2,400 תווים.','AI review accepts up to 2,400 characters.');
      else if (busy) status.textContent = same ? say('הבקשה בבדיקה…','Review in progress…') : say('בדיקה קודמת עדיין בתהליך.','A previous review is still in progress.');
      else if (!workerOnline(pulse)) status.textContent = say('מחשב הבדיקה מנותק כרגע.','The review computer is currently offline.');
      else if (same && job.state === 'failed') status.textContent = say(...(failures[job.error] || failures.service));
      else status.textContent = '';
    }
    function show() {
      if (!granted || !enabled) { clear(); return; }
      if (root.childElementCount) { feedback(); return; }
      const input = writtenField ? '' : `<label class="wb-label">${say('הנימוק שלי לבדיקת AI','My reasoning for AI review')}
        <textarea rows="4" dir="auto" maxlength="2400" required></textarea></label>`;
      root.innerHTML = `<form class="wb-review">${input}
        <p class="wb-meta">${say('בלחיצה הנימוק נשלח ל־OpenAI לבדיקה. כתבו מתמטיקה בלבד, בלי פרטים אישיים.','Submitting sends your reasoning to OpenAI for review. Include only mathematics and omit personal information.')}</p>
        <button type="submit" class="btn btn-ghost" disabled>${say('בדקו את הנימוק ב־AI','Review my reasoning with AI')}</button><p role="status"></p></form>`;
      const form = root.querySelector('form'), field = writtenField || form.querySelector('textarea');
      if (!writtenField) field.value = draft;
      const edit = () => { draft = field.value; feedback(); };
      field.addEventListener('input', edit);
      detachField = () => field.removeEventListener('input', edit);
      unwatchJob = watch(F, jobRef, value => {
        job = value;
        if (!writtenField && !draft && document.activeElement !== field && job?.group === group && job?.number === number && job.language === lang) {
          field.value = draft = job.answer;
        }
        feedback();
      }, clear);
      timer = setInterval(feedback, 10000);
      form.onsubmit = async e => {
        e.preventDefault();
        if (form.querySelector('button').disabled) return;
        sending = true; feedback();
        try {
          await F.setDoc(jobRef, { id: crypto.randomUUID(), group, number, language: lang, answer: field.value.trim(),
            state: 'pending', createdAt: F.serverTimestamp() });
        } catch {
          if (form.isConnected) form.querySelector('[role=status]').textContent = errorText();
          sending = false;
          if (form.isConnected) form.querySelector('button').disabled = false;
          return;
        }
        sending = false; feedback();
      };
      feedback();
    }
    life.add(watch(F, F.doc(db,'aiReviewGrants',uid), value => {
      granted = value?.enabled === true;
      if (!granted) {
        enabled = false; pulse = null; unwatchSettings?.(); unwatchSettings = null; unwatchWorker?.(); unwatchWorker = null;
      } else if (!unwatchSettings) {
        unwatchSettings = watch(F,F.doc(db,'config','aiReview'), cfg => { enabled = cfg?.enabled === true; show(); }, clear);
        unwatchWorker = watch(F,F.doc(db,'config','aiReviewWorker'), value => { pulse = value; feedback(); }, () => { pulse = null; feedback(); });
      }
      show();
    }, clear));
  } catch { root.replaceChildren(); }
}
