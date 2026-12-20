// The installable web app (dist/pwa): manifest, icons, offline, nothing fetched from elsewhere, the install button, testing tools hidden.
// Run: python3 build.py && node test/pwa_icons.js && python3 build_pwa.py && node test/pwa.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const ROOT = path.join(__dirname, '..', 'dist'), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
(async () => {
  // served from a sub-folder, the way GitHub Pages serves a project site
  const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); s.end('no'); return; } s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); s.end(fs.readFileSync(f)); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL0 = `http://localhost:${srv.address().port}/pwa/`;
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true });
  const mk = async (opt) => { const ctx = await browser.newContext(opt), page = await ctx.newPage(), errs = [], reqs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); page.on('request', (r) => reqs.push(r.url())); return { ctx, page, errs, reqs }; };

  // 1) loads from its folder with nothing fetched from anywhere else
  let { ctx, page, errs, reqs } = await mk({ viewport: { width: 1280, height: 720 } });
  await page.goto(URL0); await page.waitForFunction(() => window.__lf && document.querySelector('#title.on'));
  await page.evaluate(() => document.fonts.ready);
  const away = reqs.filter((u) => !u.startsWith(URL0) && !u.startsWith('data:') && !u.startsWith('blob:'));
  ok(away.length === 0, `nothing is fetched from another site (${away.slice(0, 3).join(', ') || 'none'})`);
  ok(await page.evaluate(() => document.fonts.check('600 16px Fredoka') && [...document.fonts].some((f) => f.family.replace(/['"]/g, '') === 'Fredoka' && f.status === 'loaded')), 'the font comes from the package and is loaded');
  // 2) the manifest and icons
  const cdp = await ctx.newCDPSession(page);
  const man = await cdp.send('Page.getAppManifest'); const M = JSON.parse(man.data || '{}');
  ok(man.url.endsWith('/pwa/manifest.webmanifest') && (man.errors || []).length === 0, `the browser reads the manifest with no errors (${JSON.stringify(man.errors || [])})`);
  ok(M.name === 'Lanternfox' && M.display === 'fullscreen' && M.orientation === 'landscape' && M.start_url === './' && M.scope === './', 'name, full screen, landscape, and addresses that work in any folder');
  const icons = await page.evaluate(async (list) => { const out = []; for (const i of list) { const r = await fetch(i.src); const b = await createImageBitmap(await r.blob()); out.push([i.src, i.sizes, b.width + 'x' + b.height, i.purpose]); } return out; }, M.icons);
  ok(icons.length === 3 && icons.every((i) => i[1] === i[2]) && icons.some((i) => i[3] === 'maskable') && icons.some((i) => i[1] === '512x512' && i[3] === 'any'), `icons are the sizes they say (${icons.map((i) => i[2] + ' ' + i[3]).join(', ')})`);
  ok(await page.evaluate(async () => { const l = document.querySelector('link[rel="apple-touch-icon"]'); const b = await createImageBitmap(await (await fetch(l.href)).blob()); return b.width === 180 && b.height === 180; }), 'an iPhone home-screen icon, 180 by 180');
  // 3) the offline worker takes over, and the browser has no objection to installing
  await page.evaluate(() => navigator.serviceWorker.ready); await page.reload(); await page.waitForFunction(() => window.__lf && navigator.serviceWorker.controller);
  ok(true, 'the offline worker is running and in charge of the page');
  let inst = null; try { inst = await cdp.send('Page.getInstallabilityErrors'); } catch (e) { inst = { err: e.message }; }
  const ie = (inst.installabilityErrors || []).map((e) => e.errorId);
  ok(inst.err ? false : ie.filter((e) => e !== 'in-incognito').length === 0, `the browser lists no reason it cannot be installed (${inst.err || ie.join(', ') || 'none'})`);
  // 4) with no signal: reload, and play
  await ctx.setOffline(true); errs.length = 0; await page.reload(); await page.waitForFunction(() => window.__lf && document.querySelector('#title.on'), null, { timeout: 15000 });
  ok(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('600 16px Fredoka'))), 'with no signal the game opens again, font and all');
  await page.click('[data-act="play"]'); await page.waitForTimeout(1500);
  const st = await page.evaluate(() => ({ state: __lf.G.state, title: !!document.querySelector('#title.on'), err: __lf.G.lastError || null }));
  ok(!st.title && !st.err && errs.length === 0, `Play starts the game with no signal (state ${st.state}; errors ${JSON.stringify(errs.slice(0, 2))})`);
  // progress is kept on the device
  ok(await page.evaluate(() => { __lf.Save.d.petals = 4321; __lf.Save.write ? __lf.Save.write() : __lf.Save.save(); return Object.keys(localStorage).some((k) => /lanternfox/.test(k)); }), 'progress is saved on the device');
  await page.reload(); await page.waitForFunction(() => window.__lf); ok(await page.evaluate(() => __lf.Save.d.petals === 4321), 'and is still there after closing and opening with no signal');
  await ctx.setOffline(false);
  // 5) testing tools: hidden, unless the address ends in ?test
  await page.goto(URL0); await page.waitForFunction(() => window.__lf);
  const hid = await page.evaluate(() => getComputedStyle(document.querySelector('.togs.testing')).display);
  await page.goto(URL0 + '?test'); await page.waitForFunction(() => window.__lf);
  const shown = await page.evaluate(() => getComputedStyle(document.querySelector('.togs.testing')).display);
  ok(hid === 'none' && shown !== 'none', `the testing buttons are hidden (${hid}) and come back with ?test (${shown})`);
  // 6) Android's install prompt: the button appears when the browser offers one, and uses it
  await page.goto(URL0); await page.waitForFunction(() => window.__lf);
  const and = await page.evaluate(async () => { const b = document.getElementById('pwaInstall'), before = b.hidden; let asked = 0; const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { asked++; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); const mid = b.hidden; b.click(); await new Promise((r) => setTimeout(r, 50)); return { before, mid, asked, after: b.hidden, inApp: !!b.closest('#app') }; });
  ok(and.before && !and.mid && and.asked === 1 && and.after && and.inApp, `no button until the browser offers to install; then it shows, asks once and goes (${JSON.stringify(and)})`);
  await ctx.close();
  // 7) iPhone: the button shows the two taps; upright the whole screen is turned, and the hint turns with it
  const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
  for (const [w, h, name] of [[390, 844, 'upright'], [844, 390, 'sideways']]) {
    ({ ctx, page, errs } = await mk({ viewport: { width: w, height: h }, userAgent: UA, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }));
    await page.goto(URL0); await page.waitForFunction(() => window.__lf && document.querySelector('#title.on')); await page.waitForTimeout(400);
    const b0 = await page.evaluate(() => { const b = document.getElementById('pwaInstall'), r = b.getBoundingClientRect(); return { hidden: b.hidden, in: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.width > 20 }; });
    await page.tap('#pwaInstall'); await page.waitForTimeout(250);
    const t = await page.evaluate(() => { const t = document.getElementById('pwaTip'), r = t.getBoundingClientRect(), p = document.querySelector('[data-act="play"]').getBoundingClientRect(); return { hidden: t.hidden, in: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, play: p.left >= -1 && p.top >= -1 && p.right <= innerWidth + 1 && p.bottom <= innerHeight + 1, text: t.textContent, logo: (() => { const l = document.querySelector('#title .logo').getBoundingClientRect(); return l.left >= -1 && l.top >= -1 && l.right <= innerWidth + 1 && l.bottom <= innerHeight + 1; })() }; });
    ok(!b0.hidden && b0.in && !t.hidden && t.in && t.play && /Share/.test(t.text) && /Add to Home Screen/.test(t.text) && t.logo, `iPhone held ${name}: the Install button is on screen, and tapping it shows the hint, with the title and Play still on screen (${JSON.stringify({ b0, hid: t.hidden, in: t.in, play: t.play, logo: t.logo })})`);
    await page.screenshot({ path: `/tmp/mw/pwa_${name}.png` });
    await page.tap('#pwaTip'); await page.waitForTimeout(100); ok(await page.evaluate(() => document.getElementById('pwaTip').hidden), `a tap on the hint closes it (${name})`);
    ok(errs.length === 0, `no errors on the iPhone screen held ${name} (${errs.slice(0, 2).join(' | ')})`);
    await ctx.close();
  }
  // 8) once installed (opened from its icon) there is no Install button
  ({ ctx, page } = await mk({ viewport: { width: 844, height: 390 }, userAgent: UA, hasTouch: true, isMobile: true }));
  await page.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { get: () => true }); });
  await page.goto(URL0); await page.waitForFunction(() => window.__lf);
  ok(await page.evaluate(() => document.getElementById('pwaInstall').hidden), 'opened from its home-screen icon, the Install button is gone');
  await ctx.close();
  // 9) the zip holds exactly the folder
  const { execSync } = require('child_process'); const names = execSync(`python3 -c "import zipfile;print('\\n'.join(sorted(zipfile.ZipFile('${path.join(ROOT, 'Lanternfox-web-app.zip')}').namelist())))"`).toString().trim().split('\n');
  const want = ['.nojekyll', 'FONT-LICENSE.txt', 'README.txt', 'fredoka.woff2', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'index.html', 'manifest.webmanifest', 'sw.js'];
  ok(JSON.stringify(names) === JSON.stringify(want), `the zip holds the whole folder (${names.length} files)`);
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close(); srv.close(); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('FAIL crashed: ' + e.message.split('\n')[0]); process.exit(1); });
