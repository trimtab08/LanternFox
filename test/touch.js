// touch screens: a way to stop planting, and every Sanctuary button under the right thumb
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const home = () => { const L = __lf; L.Save.d.petals = 5000; const s = L.sanct(); s.level = 4; s.hs = 0; s.seeds.length = 0; s.seeds.push({ k: 'bower', st: 2 }, { k: 'lantern', st: 1 }); L.enterHub(); L.UI.hubShow(); };
const rect = (id) => { const e = document.getElementById(id); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
(async () => {
  // 1) on a phone
  for (const [w, h, name] of [[667, 375, 'small phone'], [844, 390, 'phone'], [1024, 768, 'tablet']]) {
    const { browser, page, errors } = await open({ width: w, height: h }, { dpr: 2, touch: true, mobile: true });
    await page.evaluate(home); await page.waitForTimeout(400);
    await page.evaluate(() => { const G = __lf.G; G.player.x = __lf.HEART_T.x; G.player.y = __lf.HEART_T.y + 10; }); await page.waitForTimeout(400);
    const r = await page.evaluate(`(() => { const rect = ${rect.toString()}; const o = { prompt: rect('hubPrompt'), sat: rect('satBtn'), gifts: rect('tendBtn'), hint: rect('hubHint'), W: innerWidth, txt: document.getElementById('hubPrompt').innerHTML }; return o; })()`);
    const ov = (a, b) => a && b && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
    ok(r.prompt && r.prompt.l > r.W / 2 && r.sat.l > r.W / 2 && r.gifts.l > r.W / 2, `${name}: the interact button, satchel and gifts all sit on the right`);
    ok(!ov(r.prompt, r.sat) && !ov(r.prompt, r.gifts) && !ov(r.hint, r.sat) && !ov(r.hint, r.prompt) && r.hint.l < r.W / 3, `${name}: nothing overlaps, and the hint sits at the bottom left`);
    ok(!/kbd/.test(r.txt), `${name}: no keyboard keys on the buttons`);
    if (name === 'phone') {
      // a Seed Cart plant in hand: Done planting
      await page.evaluate(() => { const L = __lf, G = L.G; G.player.x = 300; G.player.y = 500; G.hub.holdDecor = L.decorChoices()[0].key; L.UI.hubHud(); });
      await page.waitForTimeout(300);
      let d = await page.evaluate(`(() => { const rect = ${rect.toString()}; return { r: rect('hubDone'), txt: document.getElementById('hubDone').textContent, hint: document.getElementById('hubHint').textContent, W: innerWidth }; })()`);
      ok(d.r && d.txt === 'Done planting' && d.r.l > d.W / 2 && /Tap Done/.test(d.hint), 'holding a Seed Cart plant shows a Done planting button on the right');
      await page.tap('#hubDone'); await page.waitForTimeout(250);
      d = await page.evaluate(() => ({ hold: __lf.G.hub.holdDecor, hidden: document.getElementById('hubDone').hidden, cur: __lf.UI.cur }));
      ok(!d.hold && d.hidden && d.cur === 'hub', 'tapping it stops planting');
      // a keepsake in hand: Put it away
      await page.evaluate(() => { const L = __lf; L.G.hub.sel = 0; L.UI.hubHud(); }); await page.waitForTimeout(250);
      d = await page.evaluate(() => ({ txt: document.getElementById('hubDone').textContent, hint: document.getElementById('hubHint').textContent }));
      ok(d.txt === 'Put it away' && /Tap Put it away/.test(d.hint), 'holding a keepsake shows Put it away');
      await page.tap('#hubDone'); await page.waitForTimeout(250);
      d = await page.evaluate(() => ({ sel: __lf.G.hub.sel, cur: __lf.UI.cur }));
      ok(d.sel === -1 && d.cur === 'hub', 'tapping it puts the keepsake back in the satchel');
      // trays don't hide under the interact button
      await page.evaluate(() => { const G = __lf.G; G.player.x = __lf.HEART_T.x; G.player.y = __lf.HEART_T.y + 10; }); await page.waitForTimeout(300);
      await page.tap('#satBtn'); await page.waitForTimeout(300);
      d = await page.evaluate(`(() => { const rect = ${rect.toString()}; return { tray: rect('satchel'), under: document.getElementById('hPrompts').classList.contains('under') }; })()`);
      ok(d.tray && d.under, 'with the satchel open, the interact button steps aside');
      await page.screenshot({ path: 'shots/touch_satchel.png' });
    }
    if (name === 'small phone') {
      // early on there are no gifts yet: the satchel takes the corner
      await page.evaluate(() => { const L = __lf; L.sanct().level = 0; L.UI.hubHud(); }); await page.waitForTimeout(200);
      const c = await page.evaluate(`(() => { const rect = ${rect.toString()}; return { sat: rect('satBtn'), W: innerWidth }; })()`);
      ok(c.sat && c.W - c.sat.r < 20, 'with no gifts yet, the satchel takes the bottom-right corner');
    }
    await page.screenshot({ path: `shots/touch_${name.replace(' ', '_')}.png` });
    ok(!errors.filter((e) => !/ERR_FAILED/.test(e)).length, `${name}: no errors`);
    await browser.close();
  }
  // 2) on a computer: the old layout, with Esc
  {
    const { browser, page, errors } = await open({ width: 1280, height: 720 });
    await page.evaluate(home); await page.waitForTimeout(400);
    await page.evaluate(() => { const G = __lf.G; G.player.x = __lf.HEART_T.x; G.player.y = __lf.HEART_T.y + 10; }); await page.waitForTimeout(400);
    const r = await page.evaluate(`(() => { const rect = ${rect.toString()}; return { prompt: rect('hubPrompt'), sat: rect('satBtn'), W: innerWidth, txt: document.getElementById('hubPrompt').innerHTML }; })()`);
    ok(Math.abs((r.prompt.l + r.prompt.r) / 2 - r.W / 2) < 4 && r.sat.l < 100 && /<kbd>E<\/kbd>/.test(r.txt), 'on a computer the prompt stays in the middle with its E key, and the satchel bottom left');
    await page.evaluate(() => { const L = __lf, G = L.G; G.hub.holdDecor = L.decorChoices()[0].key; L.UI.hubHud(); }); await page.waitForTimeout(200);
    const t = await page.evaluate(() => document.getElementById('hubDone').innerHTML);
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    const a = await page.evaluate(() => ({ hold: __lf.G.hub.holdDecor, cur: __lf.UI.cur }));
    ok(/Done planting <kbd>Esc<\/kbd>/.test(t) && !a.hold && a.cur === 'hub', 'Esc stops planting');
    await page.evaluate(() => { const L = __lf; L.G.hub.sel = 0; L.UI.hubHud(); }); await page.waitForTimeout(200);
    await page.keyboard.press('Escape'); await page.waitForTimeout(200);
    const b = await page.evaluate(() => ({ sel: __lf.G.hub.sel, cur: __lf.UI.cur }));
    ok(b.sel === -1 && b.cur === 'hub', 'Esc puts a held keepsake away (it used to jump to the title screen)');
    ok(!errors.filter((e) => !/ERR_FAILED/.test(e)).length, 'computer: no errors');
    await browser.close();
  }
  console.log(fails ? fails + ' failed' : 'ALL PASS');
  process.exit(fails ? 1 : 0);
})();
