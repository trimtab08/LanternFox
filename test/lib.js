const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '../dist/index.html');
async function open(viewport, opts = {}) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: opts.dpr || 1, hasTouch: !!opts.touch, isMobile: !!opts.mobile });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  if (!opts.tutorial) await page.addInitScript(() => { window.__LF_NOTUT = 1; });   // Kyu and the one-time fresh start are tested in test/tutorial.js only
  if (opts.init) await page.addInitScript(opts.init);
  if (opts.save) await page.addInitScript((s) => { localStorage.setItem('lanternfox.save.v2', JSON.stringify(s)); }, opts.save);
  await page.route('**/*', (route) => { const u = route.request().url(); if (u.startsWith('file:') || u.startsWith('data:')) route.continue(); else route.abort(); });
  await page.goto(URL);
  await page.waitForTimeout(opts.wait || 700);
  // older suites were written for a roomy Sanctuary with everything open; opts.fresh keeps the small new start
  if (!opts.fresh) await page.evaluate(() => { const s = __lf.sanct(); s.areas = { hub: 3, well: 1, picnic: 1, glade: 1, garden: 1 }; __lf.Save.write(); });
  return { browser, page, errors };
}
module.exports = { open, URL };
