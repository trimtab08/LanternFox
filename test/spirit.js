// the Spirit Realm and Hoshiko, the Sanctuary's light-trail switch, beacons over treasures, and the gloom haze
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const home = () => { const L = __lf; L.G.testMode = true; L.Save.d.petals = 400000; L.Save.d.sp = 20; L.Save.d.kitMet = 0; L.Save.d.set.homeTrail = true; const s = L.sanct(); s.hs = 2; L.enterHub(); L.UI.hubShow(); };
const at = (x, y) => `(() => { const L = __lf, G = L.G; G.player.x = ${x}; G.player.y = ${y}; G.player.vx = G.player.vy = 0; L.ksteps(3); return { near: G.hub.near && G.hub.near.id, act: G.hub.near && G.hub.near.act, st: G.state, cur: L.UI.cur }; })()`;
(async () => {
  const { browser, page, errors } = await open({ width: 1280, height: 760 });
  await page.evaluate(home); await page.waitForTimeout(200);
  // 1) the Heart Tree is the door
  let r = await page.evaluate(at(0, '__lf.HEART_T.y + 10'));
  ok(r.near === 'heart' && r.act === 'Enter the Spirit Realm', 'the Heart Tree offers to take you into the Spirit Realm');
  r = await page.evaluate(() => ({ feed: !document.getElementById('hubFeed').hidden, txt: document.getElementById('hubFeed').textContent }));
  ok(r.feed && /Plant a Heartseed/.test(r.txt), 'with Heartseeds in hand, a second button still plants one');
  await page.keyboard.press('KeyF'); await page.waitForTimeout(150);
  r = await page.evaluate(() => ({ cur: __lf.UI.cur, btn: document.getElementById('htSpirit').textContent }));
  ok(r.cur === 'heart' && /Enter the Spirit Realm/.test(r.btn), 'F opens the Heart Tree panel, whose footer also leads to the Spirit Realm');
  await page.click('#htSpirit'); await page.waitForTimeout(250);
  r = await page.evaluate(() => { const G = __lf.G, v = (id) => !document.getElementById(id).hidden; return { st: G.state, cur: __lf.UI.cur, title: document.getElementById('hLevel').textContent, leave: v('hLeave'), menu: v('hMenu'), sat: v('satBtn'), gifts: v('tendBtn'), trail: v('hTrail'), seeds: v('hSeeds') }; });
  ok(r.st === 'spirit' && r.cur === 'hub' && r.title === 'The Spirit Realm', 'the Spirit Realm opens');
  ok(r.leave && !r.menu && !r.sat && !r.gifts && !r.trail && !r.seeds, 'only the way home shows up top: no satchel, gifts, menu or seeds');
  r = await page.evaluate(() => { const L = __lf, G = L.G; L.ksteps(60); return { trail: G.trail.length, zoom: G.zoom, err: 0 }; });
  ok(r.trail === 0, 'no light trail in the Spirit Realm');
  // 2) walls: the island's edge, the pond (except the bridge), and Hoshiko herself
  r = await page.evaluate(() => {
    const L = __lf, G = L.G, S = L.SPIRIT, p = G.player, o = {};
    p.x = 900; p.y = 0; L.ksteps(2); o.edge = Math.hypot(p.x, p.y) <= S.R;
    p.x = 140; p.y = 0; L.ksteps(2); const d = Math.hypot(p.x, p.y); o.pond = d <= S.POND0 || d >= S.POND1;
    p.x = 0; p.y = 140; L.ksteps(2); o.bridge = Math.abs(p.y - 140) < 3;
    p.x = 5; p.y = 0; L.ksteps(2); o.her = Math.hypot(p.x, p.y + 4) >= S.KIT_R - 1;
    return o;
  });
  ok(r.edge && r.pond, 'you cannot walk off the island or into the pond');
  ok(r.bridge, 'the bridge crosses the pond');
  ok(r.her, 'Hoshiko is solid');
  // 3) Hoshiko
  r = await page.evaluate(at(0, 70));
  ok(r.near === 'kitsune' && /Hoshiko/.test(r.act), 'walking up to her: Speak with Hoshiko');
  await page.keyboard.press('KeyE'); await page.waitForTimeout(200);
  r = await page.evaluate(() => ({ cur: __lf.UI.cur, name: document.getElementById('vName').textContent, line: document.getElementById('vLine').textContent, acts: [...document.querySelectorAll('#visit [data-act]')].map((b) => b.dataset.act), pic: document.getElementById('vPic').src.slice(0, 21), met: __lf.Save.d.kitMet }));
  ok(r.cur === 'visit' && r.name === 'Hoshiko' && /I am Hoshiko/.test(r.line) && r.met === 1, 'her card opens with her name and her first words');
  ok(['vTalk', 'kitEvolve'].every((a) => r.acts.includes(a)) && !r.acts.includes('kitPower') && r.pic === 'data:image/png;base64', 'she offers talk and evolutions, with her portrait');
  await page.keyboard.press('Digit2'); await page.waitForTimeout(100);
  r = await page.evaluate(() => document.getElementById('vLine').textContent);
  ok(r.length > 5 && !/I am Hoshiko/.test(r), 'Talk gives a new line');
  await page.keyboard.press('Digit1'); await page.waitForTimeout(150);
  r = await page.evaluate(() => ({ cur: __lf.UI.cur, btn: !!document.querySelector('[data-act="kitPower"]'), n: document.querySelectorAll('#vActs button').length }));
  ok(r.cur === 'visit' && !r.btn && r.n === 2, 'she no longer hands out power (totems carry it now): Talk and Evolve are her two buttons');
  await page.keyboard.press('Digit3'); await page.waitForTimeout(150);
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  r = await page.evaluate(() => ({ cur: __lf.UI.cur, st: __lf.G.state, line: document.getElementById('vLine').textContent }));
  ok(r.cur === 'visit' && r.st === 'spirit' && r.line.length > 5, 'after the evolutions, Esc goes back to her card and she says something');
  await page.keyboard.press('Digit3'); await page.waitForTimeout(150);
  r = await page.evaluate(() => __lf.UI.cur);
  ok(r === 'evolve', 'Evolve opens the evolutions');
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  r = await page.evaluate(() => ({ cur: __lf.UI.cur, st: __lf.G.state }));
  ok(r.cur === 'hub' && r.st === 'spirit', 'Esc twice: back to walking in the realm');
  r = await page.evaluate(() => { const L = __lf; L.ksteps(90); return { zoom: L.G.zoom, visit: L.G.hub.visit }; });
  ok(Math.abs(r.zoom - 1) < 0.01 && !r.visit, 'the camera eases back out after talking');
  // 4) the gate home, and Esc home
  r = await page.evaluate(() => { const L = __lf, S = L.SPIRIT; return null; });
  r = await page.evaluate(at(0, 540));
  ok(r.near === 'spiritgate', 'the far torii is the gate home');
  await page.keyboard.press('KeyE'); await page.waitForTimeout(200);
  r = await page.evaluate(() => { const G = __lf.G; return { st: G.state, cur: __lf.UI.cur, x: G.player.x - __lf.HEART_T.x, y: G.player.y - __lf.HEART_T.y + 30, menu: !document.getElementById('hMenu').hidden, leave: !document.getElementById('hLeave').hidden }; });
  ok(r.st === 'hub' && r.cur === 'hub' && Math.hypot(r.x, r.y - 76) < 5 && r.menu && !r.leave, 'it brings you home to the Heart Tree, with the Sanctuary buttons back');
  await page.evaluate(at(0, '__lf.HEART_T.y + 10')); await page.keyboard.press('KeyE'); await page.waitForTimeout(150);
  ok(await page.evaluate(() => __lf.G.state === 'spirit'), 'E at the Heart Tree goes straight in');
  await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  ok(await page.evaluate(() => __lf.G.state === 'hub' && __lf.UI.cur === 'hub'), 'Esc in the realm takes you home');
  // 5) the light-trail switch
  r = await page.evaluate(() => { const L = __lf, G = L.G; G.player.x = 200; G.player.y = 400; L.Input.keys.add('ArrowRight'); L.hsteps(40); L.Input.keys.delete('ArrowRight'); return G.trail.length; });
  ok(r > 3, 'the light trail follows you at home by default');
  await page.click('#hTrail'); await page.waitForTimeout(100);
  r = await page.evaluate(() => { const L = __lf, G = L.G; L.Input.keys.add('ArrowLeft'); L.hsteps(40); L.Input.keys.delete('ArrowLeft'); return { n: G.trail.length, set: L.Save.d.set.homeTrail, on: L.homeTrailOn(), pressed: document.getElementById('hTrail').getAttribute('aria-pressed'), off: document.getElementById('hTrail').classList.contains('off') }; });
  ok(r.n === 0 && r.set === false && !r.on && r.pressed === 'false' && r.off, 'the top-bar switch turns it off, and it is saved');
  r = await page.evaluate(() => { const L = __lf, G = L.G, s = L.sanct(); s.seeds.push({ k: 'bower', st: 1 }); G.hub.sel = s.seeds.length - 1; L.Input.keys.add('ArrowUp'); L.hsteps(40); L.Input.keys.delete('ArrowUp'); const n = G.trail.length; L.UI.hubDone(); return n; });
  ok(r > 3, 'while you hold a keepsake to place, the trail comes back (you need a loop)');
  await page.click('#hTrail'); await page.waitForTimeout(100);
  ok(await page.evaluate(() => __lf.homeTrailOn()), 'and it switches back on');
  // 6) beacons and haze, in a run
  r = await page.evaluate(() => {
    const L = __lf, G = L.G; L.sim(0.1, { seed: 3 }); L.stopTest(); G.testMode = true; G.player.need = 1e12; G.houndT = 1e9;
    for (let k = 0; k < 6; k++) {
      const cx = (k % 3 - 1) * 260, cy = (Math.floor(k / 3) - 0.5) * 240, poly = [];
      for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; poly.push({ x: cx + Math.cos(a) * 110, y: cy + Math.sin(a) * 100 }); }
      const g = L.plantLoop(poly, Math.PI * 110 * 100, false, []);
      for (let j = 0; j < 30; j++) L.feed(g, 'bloom', 5, cx + (j % 6 - 3) * 25, cy + (Math.floor(j / 6) - 2.5) * 25, 0, true);
    }
    L.stress();
    for (let i = 0; i < 40; i++) { G.player.hp = G.stats.maxHp; L.steps(2); L.bench(1); }
    const puffs = L.HAZE_P.length;
    const c = document.getElementById('c'), x = c.getContext('2d'), W = c.width, H = c.height;
    const lum = (x0, y0, w, h) => { const d = x.getImageData(x0, y0, w, h).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4); };
    // beacon over a chest: brighter above it
    G.picks.push({ k: 'chest', x: G.cam.x, y: G.cam.y + 60, mag: false, sp: 0, ph: 0, big: false, born: G.t - 2 });
    G.player.x = G.cam.x + 400;
    const grab = () => x.getImageData(0, 0, W, H).data;
    const sh = G.cam.shake; G.cam.shake = 0;
    const lit = (A, B) => { let n = 0; for (let i = 0; i < A.length; i += 4) if (B[i] + B[i + 1] + B[i + 2] - A[i] - A[i + 1] - A[i + 2] > 45) n++; return n; };
    G.dbg = { beacons: true }; L.bench(1); const A = grab(); L.bench(1); const A2 = grab();
    G.dbg = {}; L.bench(1); const B = grab();
    const off = lit(A, A2), on = lit(A, B); G.cam.shake = sh;
    // haze: the forest is darker where gloomlings stand in it
    G.picks.length = 0;
    G.dbg = { haze: true }; L.bench(1); const h0 = lum(0, 0, W, H);
    G.dbg = {}; L.bench(1); const h1 = lum(0, 0, W, H);
    let t0 = 1e9, t1 = 1e9; L.bench(10);
    for (let k = 0; k < 3; k++) { G.dbg = { haze: true }; t0 = Math.min(t0, L.bench(12).render); G.dbg = {}; t1 = Math.min(t1, L.bench(12).render); }
    G.testMode = false;
    return { puffs, on, off, h0, h1, t0, t1, en: G.enemies.length };
  });
  ok(r.on > r.off + 1500, `a beacon of light rises over a chest (${r.on} pixels brighter, ${r.off} from frame noise)`);
  ok(r.h1 < r.h0 * 0.995, `gloomlings in a forest carry a darker haze (${r.h0.toFixed(1)} → ${r.h1.toFixed(1)})`);
  ok(r.puffs > 5, `moving gloomlings leave puffs of gloom behind (${r.puffs})`);
  ok(r.t1 < r.t0 * 1.4 + 2, `the haze stays cheap with ${r.en} gloomlings (${r.t0.toFixed(1)} → ${r.t1.toFixed(1)} ms in software)`);
  ok(errors.filter((e) => !e.includes('ERR_FAILED') && !e.includes('willReadFrequently')).length === 0, 'no errors ' + errors.join(' | '));
  await browser.close();
  // 7) on a phone: the realm's buttons sit on the right and show no keys
  {
    const { browser, page, errors } = await open({ width: 844, height: 390 }, { dpr: 2, touch: true, mobile: true });
    await page.evaluate(home); await page.evaluate(() => { __lf.enterSpirit(); __lf.UI.hubShow(); });
    await page.evaluate(at(0, 70)); await page.waitForTimeout(200);
    r = await page.evaluate(() => { const b = document.getElementById('hubPrompt').getBoundingClientRect(); return { l: b.left, W: innerWidth, txt: document.getElementById('hubPrompt').innerHTML, hint: document.getElementById('hubHint').innerHTML }; });
    ok(r.l > r.W / 2 && !/kbd/.test(r.txt) && !/kbd/.test(r.hint), 'phone: Speak with Hoshiko sits under the right thumb, with no keyboard keys');
    await page.tap('#hubPrompt'); await page.waitForTimeout(250);
    r = await page.evaluate(() => ({ cur: __lf.UI.cur, kb: /kbd/.test(document.getElementById('vActs').innerHTML) }));
    ok(r.cur === 'visit' && !r.kb, 'phone: tapping it opens her card');
    await page.screenshot({ path: 'shots/spirit_phone.png' });
    ok(errors.filter((e) => !e.includes('ERR_FAILED')).length === 0, 'phone: no errors ' + errors.join(' | '));
    await browser.close();
  }
  console.log(fails ? `${fails} FAILED` : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})();
