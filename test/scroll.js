// Regression: menus must scroll by touch swipe, both in plain landscape and when the app is CSS-rotated (portrait phone).
const { open } = require('./lib');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const MENUS = [
  ['den', '#den .panel', () => { __lf.UI.title(); __lf.UI.den(); }],
  ['quests', '#quests .panel', () => { __lf.UI.title(); __lf.UI.quests(); }],
  ['guide', '#guide .panel', () => { __lf.UI.title(); __lf.UI.guide(); }],
  ['select', '#select .panel', () => { __lf.UI.title(); __lf.UI.select(); }],
];
async function swipe(client, page, x0, y0, dx, dy) {
  const tp = (type, x, y) => client.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await tp('touchStart', x0, y0);
  for (let i = 1; i <= 10; i++) { await tp('touchMove', x0 + dx * i / 10, y0 + dy * i / 10); await page.waitForTimeout(16); }
  await tp('touchEnd'); await page.waitForTimeout(500);
}
(async () => {
  for (const [mode, vp] of [['landscape', { width: 844, height: 390 }], ['rotated', { width: 390, height: 844 }]]) {
    const { browser, page } = await open(vp, { touch: true, mobile: true });
    const client = await page.context().newCDPSession(page);
    for (const [name, sel, show] of MENUS) {
      await page.evaluate(show); await page.waitForTimeout(350);
      const r = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; e.scrollTop = 0; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, can: e.scrollHeight > e.clientHeight + 4 }; }, sel);
      if (!r || !r.can) { console.log(`skip ${mode} ${name} (nothing to scroll)`); continue; }
      // "up" in the player's view: screen-up normally; when rotated the game's up is the screen's +x direction
      if (mode === 'landscape') await swipe(client, page, r.x, r.y + 80, 0, -160);
      else await swipe(client, page, r.x - 80, r.y, 160, 0);
      const st = await page.evaluate((sel) => document.querySelector(sel).scrollTop, sel);
      ok(st > 60, `${mode} ${name} scrolls by swipe (${Math.round(st)})`);
    }
    await browser.close();
  }
  process.exit(fails ? 1 : 0);
})();
