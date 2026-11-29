// Installed phone apps ask the site for the current interface on each online launch.
// A release found during a session waits for navigation so the current entry survives.
const sheet = document.getElementById('lg-phone-style');
const manifest = new URL('../phone-release.json', import.meta.url);
let runningVersion;
let updateAvailable = false;
let checking = false;

async function checkRelease() {
  if (checking) return;
  checking = true;
  try {
    let version = runningVersion || 1;
    try {
      const response = await fetch(manifest, { cache: 'no-cache' });
      if (response.ok) {
        const release = await response.json();
        if (Number.isSafeInteger(release.version) && release.version > 0) version = release.version;
      }
    } catch { /* Use the known interface if the release check is offline. */ }
    if (!runningVersion) {
      sheet.href = new URL('../css/phone.css?v=' + version, import.meta.url).href;
      await import('./phone.js?v=' + version);
      runningVersion = version;
    } else {
      updateAvailable = version !== runningVersion;
      if (updateAvailable && (!location.hash || location.hash === '#/')) location.reload();
    }
  } catch (error) {
    console.warn('Could not load the phone interface.', error);
  } finally {
    checking = false;
  }
}

void checkRelease();
window.addEventListener('online', checkRelease);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') void checkRelease();
});
window.addEventListener('hashchange', () => {
  if (updateAvailable) location.reload();
  else void checkRelease();
});
