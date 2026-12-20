// Installable web app: offline support, an Install button, and the testing tools hidden unless the address ends in ?test
(() => {
  if (/[?&]test\b/.test(location.search)) document.documentElement.classList.add('lf-test');
  if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  const btn = document.getElementById('pwaInstall'), tip = document.getElementById('pwaTip');
  if (!btn || !tip) return;
  const installed = () => navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some((m) => matchMedia('(display-mode: ' + m + ')').matches);
  if (installed()) return;
  let ask = null;
  const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Android and desktop Chrome hand over an install prompt; iPhone and iPad have no prompt, so the button explains the two taps
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ask = e; btn.hidden = false; });
  window.addEventListener('appinstalled', () => { btn.hidden = true; tip.hidden = true; });
  if (ios) btn.hidden = false;
  tip.addEventListener('click', () => { tip.hidden = true; });
  btn.addEventListener('click', () => {
    if (ask) { const a = ask; ask = null; a.prompt(); Promise.resolve(a.userChoice).then(() => { btn.hidden = true; }, () => {}); return; }
    tip.hidden = !tip.hidden;
  });
  window.__lfPwa = { installed, ios };
})();
