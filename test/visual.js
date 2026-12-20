const { open } = require('./lib');
const VP = { desktop: [{ width: 1280, height: 720 }, {}], phone: [{ width: 390, height: 844 }, { dpr: 2, touch: true, mobile: true }], land: [{ width: 844, height: 390 }, { dpr: 2, touch: true, mobile: true }] };
const name = process.argv[2] || 'desktop';
(async () => {
  const [vp, o] = VP[name];
  const { browser, page, errors } = await open(vp, o);
  const shot = (n) => page.screenshot({ path: `shots/${name}_${n}.png` });
  const click = async (sel) => { await page.click(sel); await page.waitForTimeout(350); };
  await shot('01_title');
  await click('[data-act="play"]'); await shot('02_select');
  await click('#startBtn');
  await page.evaluate(() => { __lf.G.bot = true; });
  await page.waitForTimeout(2500); await shot('03_play_early');
  // force a level up screen with real UI
  await page.evaluate(() => { const G = __lf.G; G.bot = false; G.pendingLv = 1; });
  await page.waitForTimeout(500); await shot('03b_upbtn');
  await page.evaluate(() => document.getElementById('upBtn').click());
  await page.waitForTimeout(500); await shot('04_levelup');
  await page.evaluate(() => { document.querySelector('#cards .card').click(); });
  await page.waitForTimeout(200);
  // fast forward to 4:10 with autopilot
  await page.evaluate(() => { __lf.sim(240, { start: false, seed: 3 }); __lf.stopTest(); __lf.G.bot = true; });
  await page.waitForTimeout(2200); await shot('05_play_4min');
  await page.evaluate(() => { const G = __lf.G; if (G.state === 'play') { __lf.sim(Math.max(1, 312 - G.t), { start: false }); __lf.stopTest(); G.bot = true; } });
  await page.waitForTimeout(1800); await shot('06_hollow');
  // chest
  await page.evaluate(() => { const G = __lf.G; if (G.state !== 'play') return; G.bot = false; G.picks.push({ k: 'chest', x: G.player.x, y: G.player.y, mag: false, sp: 0, ph: 0, big: true, born: -9 }); });
  await page.waitForTimeout(900); await shot('07_chest_mid');
  await page.waitForTimeout(2500); await shot('08_chest_done');
  await page.evaluate(() => { const b = document.getElementById('chestOk'); if (!b.hidden) b.click(); });
  await page.waitForTimeout(300);
  await page.evaluate(() => { if (__lf.G.state === 'play') document.getElementById('pauseBtn').click(); });
  await page.waitForTimeout(400); await shot('09_pause');
  await page.evaluate(() => { const b = document.getElementById('giveUpBtn'); b.click(); b.click(); });
  await page.waitForTimeout(600); await shot('10_over');
  await click('[data-act="home"]'); await page.evaluate(() => __lf.UI.den()); await page.waitForTimeout(300); await shot('11_den');
  await click('#den [data-act="back"]'); await click('[data-act="quests"]'); await shot('12_quests');
  await click('#quests [data-act="back"]'); await click('#title [data-act="settings"]'); await shot('13_settings');
  await click('#settings [data-act="back"]');
  // victory
  await page.evaluate(() => { const S = __lf.Save.d; S.up = { might: 5, hp: 3, armor: 3, regen: 5, cd: 4, area: 3, speed: 3, dur: 2, magnet: 3, luck: 3, growth: 5 }; });
  await click('[data-act="play"]'); await click('#startBtn');
  const v = await page.evaluate(async () => { const G = __lf.G; for (let i = 0; i < 30 && G.state === 'play' && !G.won; i++) __lf.sim(30, { start: false, seed: 11, endless: true }); __lf.stopTest(); G.bot = true; return { t: G.t, won: G.won, st: G.state }; });
  console.log('victory attempt', JSON.stringify(v));
  await page.waitForTimeout(3500); await shot('14_victory');
  console.log('state', await page.evaluate(() => __lf.G.state), 'lastError', await page.evaluate(() => __lf.G.lastError || null));
  console.log('ERRORS', errors.filter((e) => !e.includes('ERR_FAILED')));
  await browser.close();
})();
