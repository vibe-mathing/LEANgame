// Platform-specific installation on the home page and updates for older Android apps.
//
// The app (android-app/, next to this repo; not in it) is a WebView shell around this site, so new
// questions reach it without a new APK. Its user agent ends with "LEANgameApp/<versionCode>".
// The app can reopen directly in a saved exercise. Its user agent identifies the installed build.

import { getLang } from './i18n.js';

// Keep in step with the signed Android release in android-app/build.py.
export const APP_CODE = 4;
export const APP_VERSION = '2.1';
const APP_FILE = `downloads/LEANgame.apk?v=${APP_VERSION}`;

const ua = /\bLEANgameApp\/(\d+)/.exec(navigator.userAgent || '');
const ios = document.documentElement.dataset.ios;
const androidBrowser = /Android/i.test(navigator.userAgent);
const iphone = ios === 'browser';
const installTitle = iphone ? 'iphone' : androidBrowser ? 'title' : 'mobileTitle';
export const IN_APP = !!ua || ios === 'app';
const installed = ua ? Number(ua[1]) : 0;
export const needsProofHandoff = installed > 0 && installed < 4;

const S = {
  he: {
    aria: 'אפליקציית LEANgame לאנדרואיד',
    title: 'LEANgame לאנדרואיד',
    sub: 'מתרגלים גאומטריה בטלפון. עוברים מהשרטוט לכתיבת טענה ונימוק, ובודקים את שורות ההוכחה.',
    btn: 'הורדת האפליקציה',
    meta: 'גרסה {v} · קובץ APK',
    how: 'איך מתקינים?',
    s1: 'בטלפון האנדרואיד, לוחצים על "הורדת האפליקציה".',
    s2: 'פותחים את הקובץ LEANgame.apk מההתראה או מתיקיית ההורדות.',
    s3: 'אם הטלפון מבקש הרשאה להתקנה מהדפדפן, פותחים את הגדרת ״התקנת אפליקציות לא מוכרות״ עבור הדפדפן שממנו הורד הקובץ.',
    s4: 'פותחים את LEANgame ובוחרים שאלה לתרגול. אפשר גם להירשם או להתחבר לחשבון מהאתר.',
    foot: 'אפליקציה לאנדרואיד',
    phoneFoot: 'האפליקציה לטלפון',
    mobileTitle: 'LEANgame בטלפון',
    androidDownload: 'הורדה לאנדרואיד',
    iphone: 'LEANgame לאייפון',
    installIphone: 'הוספה למסך הבית באייפון',
    share: 'פותחים את האתר ב־Safari באייפון ולוחצים על ״שיתוף״. בחלק מגרסאות Safari הכפתור נמצא בתפריט העמוד.',
    addHome: 'בוחרים ״הוסף למסך הבית״. אם מופיעה האפשרות לפתוח כיישום אינטרנט, מפעילים אותה.',
    launch: 'לוחצים על ״הוסף״ ופותחים את LEANgame מהסמל החדש במסך הבית.',
    upd: 'יש גרסה חדשה של האפליקציה ({v}).',
    updBtn: 'עדכון',
  },
  en: {
    aria: 'LEANgame app for Android',
    title: 'LEANgame for Android',
    sub: 'Practise geometry on your phone. Move between the diagram, your claim and reason, and the checked proof.',
    btn: 'Download the app',
    meta: 'Version {v} · APK file',
    how: 'How to install',
    s1: 'On your Android phone, tap “Download the app”.',
    s2: 'Open LEANgame.apk from the notification or your Downloads folder.',
    s3: 'If Android asks for permission to install from your browser, open “Install unknown apps” for the browser you used to download the file.',
    s4: 'Open LEANgame and choose a question. You can also sign up or log in with your website account.',
    foot: 'Android app',
    phoneFoot: 'Mobile app',
    mobileTitle: 'LEANgame on your phone',
    androidDownload: 'Download for Android',
    iphone: 'LEANgame for iPhone',
    installIphone: 'Add to the iPhone Home Screen',
    share: 'Open this site in Safari on iPhone and tap Share. In some Safari layouts, Share is in the page menu.',
    addHome: 'Choose Add to Home Screen. If Open as Web App is shown, turn it on.',
    launch: 'Tap Add, then open LEANgame from its new Home Screen icon.',
    upd: 'A new version of the app is available ({v}).',
    updBtn: 'Update',
  },
};

function tt(key, vars) {
  let s = S[getLang()]?.[key] ?? S.he[key] ?? key;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

const svg = (body) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
const PHONE = svg('<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M10.6 18.4h2.8"/>');
const DOWN = `<span class="ic">${svg('<path d="M12 4v10.5M7.2 10l4.8 4.8 4.8-4.8M5 19.5h14"/>')}</span>`;

export function appStrip(isHome = true) {
  if (ios === 'app') return '';
  if (ua) {
    if (installed >= APP_CODE) return '';
    return `<div class="wrap"><div class="app-update paper" role="status">
      <span>${tt('upd', { v: APP_VERSION })}</span>
      <a class="btn btn-primary btn-small" href="${APP_FILE}" download="LEANgame.apk">${DOWN} ${tt('updBtn')}</a>
    </div></div>`;
  }
  if (!isHome) return '';
  const guide = androidBrowser ? '' : `<details class="app-how iphone-install">
    <summary>${tt('installIphone')}</summary>
    <ol>${['share', 'addHome', 'launch'].map(k => `<li>${tt(k)}</li>`).join('')}</ol>
  </details>`;
  return `<section class="app-strip-sec" id="getapp" aria-labelledby="app-install-title">
    <div class="wrap">
      <div class="app-strip paper">
        <span class="app-ic">${PHONE}</span>
        <div class="app-copy">
          <h2 class="app-title" id="app-install-title">${tt(installTitle)}</h2>
          <p>${tt('sub')}</p>
        </div>
        ${iphone ? '' : `<div class="app-get">
          <a class="btn btn-primary" href="${APP_FILE}" download="LEANgame.apk">${DOWN} ${tt(androidBrowser ? 'btn' : 'androidDownload')}</a>
          <span class="app-meta">${tt('meta', { v: APP_VERSION })}</span>
        </div>
        <details class="app-how">
          <summary>${tt('how')}</summary>
          <ol>${['s1', 's2', 's3', 's4'].map((k) => `<li>${tt(k)}</li>`).join('')}</ol>
        </details>`}
        ${guide}
      </div>
    </div>
  </section>`;
}

// Footer, in the "game" column. app.js scrolls to #getapp (via data-scroll).
export const appFootLink = () => (IN_APP ? '' : `<a href="#/" data-scroll="getapp">${tt(iphone ? 'iphone' : androidBrowser ? 'foot' : 'phoneFoot')}</a>`);
