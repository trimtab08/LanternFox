// staged screenshots of the wildwood for eyeballing the art
const { open } = require('./lib');
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 720 });
  const stage = async (name, fn, arg) => { await page.evaluate(fn, arg); await page.waitForTimeout(350); await page.screenshot({ path: `shots/${name}.png` }); };
  await page.evaluate(() => { const L = __lf; L.sim(0.1, { seed: 9 }); L.stopTest(); const G = L.G; G.testMode = false; G.events.length = 0; G.enemies.length = 0; G.inv.w.length = 0; G.houndT = 1e9; G.player.need = 1e12; G.spawnAcc = -1e9; G.state = 'play'; document.querySelectorAll('.screen').forEach((s) => s.classList.remove('on')); });
  const mk = `(cx, cy, R, ess, life, seed) => { const L = __lf, poly = []; for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, r = R * (0.86 + 0.14 * Math.sin(a * 3 + seed)); poly.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.9 }); } const g = L.plantLoop(poly, Math.PI * R * R * 0.9, false, []); const es = ess.split('+'); for (let k = 0; k < 40; k++) { const e = es[k % es.length], a = k * 2.4, r = Math.sqrt(k / 40) * R * 0.8; L.feed(g, e, life / 40, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, 0, true); } return g; }`;
  // a field of groves: one per essence at different stages
  await stage('wild_01_field', (mk) => {
    const make = eval(mk), G = __lf.G;
    make(-330, -110, 95, 'bloom', 120, 1); make(-30, -150, 80, 'glow', 50, 2); make(250, -100, 85, 'thorn', 120, 3);
    make(-260, 150, 80, 'spore', 120, 4); make(60, 130, 90, 'root', 130, 5); make(330, 170, 60, 'bloom', 14, 6);
    G.player.x = 0; G.player.y = 0; G.cam.x = 0; G.cam.y = 0;
    for (let i = 0; i < 12; i++) { const a = i * 0.7; __lf.spawn(['blob', 'moth', 'shroom', 'bramble'][i % 4], Math.cos(a) * 380, Math.sin(a) * 260); }
    G.t += 2;
  }, mk);
  await page.evaluate(() => { const L = __lf; for (let i = 0; i < 60 * 6; i++) { L.G.player.hp = L.G.stats.maxHp; L.steps(1); } L.G.testMode = false; });
  await page.screenshot({ path: 'shots/wild_02_life.png' });
  // hybrids up close
  await page.evaluate(() => { const G = __lf.G; G.groves.slice().forEach((g) => __lf.G.groves.includes(g)); });
  await stage('wild_03_hybrids', (mk) => {
    const make = eval(mk), G = __lf.G;
    make(1400, -100, 90, 'bloom+root', 120, 7); make(1700, -80, 80, 'glow+spore', 120, 8); make(1450, 170, 85, 'thorn+root', 120, 9); make(1720, 170, 75, 'bloom+glow', 60, 10);
    G.player.x = 1560; G.player.y = 40; G.cam.x = 1560; G.cam.y = 40; G.enemies.length = 0;
  }, mk);
  await page.evaluate(() => { const L = __lf; L.G.testMode = true; for (let i = 0; i < 60 * 5; i++) { L.G.player.hp = L.G.stats.maxHp; L.steps(1); } L.G.testMode = false; });
  await page.screenshot({ path: 'shots/wild_04_hybrids_life.png' });
  // a hound running off with a bunny
  await page.evaluate(() => { const L = __lf, G = L.G; L.G.testMode = true; const a = G.wild.find((x) => x.state !== 'carried'); if (a) { const h = L.spawn('hound', a.x + 30, a.y); h.hp = h.max = 1e6; for (let i = 0; i < 200 && a.state !== 'carried'; i++) L.steps(1); for (let i = 0; i < 25; i++) L.steps(1); G.cam.x = h.x - 120; G.cam.y = h.y; G.player.x = h.x - 160; G.player.y = h.y + 30; } L.G.testMode = false; });
  await page.waitForTimeout(250);
  await page.screenshot({ path: 'shots/wild_05_hound.png' });
  // grove panel: stand inside a grove
  await page.evaluate(() => { const G = __lf.G, g = G.groves.find((x) => x.stage >= 2); G.player.x = g.cx; G.player.y = g.cy + 10; G.cam.x = g.cx; G.cam.y = g.cy; G.player.hp = 60; G.testMode = true; __lf.steps(2); G.testMode = false; });
  await page.waitForTimeout(250);
  await page.screenshot({ path: 'shots/wild_06_inside.png' });
  console.log(await page.evaluate(() => ({ groves: __lf.G.groves.map((g) => g.kind + ':' + g.stage + (g.ancient ? 'A' : '')), wild: __lf.G.wild.map((a) => a.sp + ':' + a.state), err: __lf.G.lastError })));
  console.log('errors', errors.filter((e) => !e.includes('ERR_FAILED')));
  await browser.close();
})();
