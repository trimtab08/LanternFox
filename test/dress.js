// The dressed Sanctuary: nothing stands on a stone path, at any size, in any area.
const { open } = require('./lib');
(async () => {
  let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
  const { browser, page, errors } = await open({ width: 1000, height: 700 }, { fresh: true });
  await page.waitForTimeout(600);
  for (const lv of [1, 3, 5]) {
    const r = await page.evaluate((lv) => { const L = __lf, G = L.G, s = L.sanct(); s.areas = { hub: lv, well: lv, picnic: lv, glade: lv, garden: lv, meadow: lv, field: lv }; L.Save.write(); G.testMode = true; L.enterHub();
      const out = {}, chk = (D) => { let bad = 0; const names = []; for (const q of D.props) if (L.ikTrackGap(q, D.tracks)) { bad++; names.push(q.ik || q.scn); } return { n: D.props.length, bad, names: names.slice(0, 5), poles: D.props.filter((q) => q.ik === 'string').every((st) => { const y1 = st.ya !== undefined ? st.ya : st.y, at = (x, y) => D.props.some((p) => (p.ik === 'pole' || p.scn === 'post') && Math.abs(p.x - x) < 0.01 && Math.abs(p.y - y) < 0.01); return at(st.x, y1) && at(st.x2, st.y2); }) }; };
      out.hub = chk(L.ikDress(G.hub.Rto || G.hub.R)); for (const k in L.IK_AREA_CFG) out[k] = chk(L.ikArea(k)); return out; }, lv);
    for (const k in r) ok(r[k].bad === 0 && r[k].n > 8 && r[k].poles, `level ${lv} ${k}: ${r[k].n} props, ${r[k].bad} on a path${r[k].bad ? ' (' + r[k].names.join(', ') + ')' : ''}; every string of lights still hangs from its poles`);
  }
  // one button for a whole field must not save the game or play a sound once per crop (the Dec 10 freeze)
  const w = await page.evaluate(() => { const L = __lf, G = L.G, s = L.sanct(); G.testMode = false; L.Save.d.petals = 5000; L.enterHub(); const P = L.ensurePlots(); P.forEach((p) => { p.k = null; p.w = 0; p.wc = -1; });
    let writes = 0; const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { writes++; return o.call(this, k, v); };
    L.farmBatch(() => { for (let i = 0; i < L.plotCount(); i++) L.plantPlot(i, 'dew'); }); const sow = writes; writes = 0; const t0 = (G.texts || G.floats || []).length;
    const n = L.callWaterers(); const water = writes; Storage.prototype.setItem = o; return { n, sow, water, helpers: (G.hub.helpers || []).length, wet: P.slice(0, L.plotCount()).every((p) => p.w > 0) }; });
  ok(w.n === 30 && w.wet && w.sow <= 1 && w.water <= 2 && w.helpers <= 12, `watering a field of ${w.n}: every crop is wet, ${w.water} saves (sowing: ${w.sow}), ${w.helpers} animals trot over`);
  // pressing the real button must hand the Sanctuary back: the fox walks and the buttons answer (Ben, Dec 10)
  await page.evaluate(() => { const L = __lf, G = L.G; L.ensurePlots().forEach((p) => { p.w = 0; p.wc = -1; }); L.Save.d.petals = 5000; L.UI.garden(); });
  await page.waitForTimeout(200); await page.click('#gdWater'); await page.waitForTimeout(300);
  const a0 = await page.evaluate(() => ({ cur: __lf.UI.cur, st: __lf.G.state, hubOn: !document.getElementById('hub').hidden, x: __lf.G.player.x, y: __lf.G.player.y }));
  await page.mouse.move(420, 300); await page.mouse.down(); await page.mouse.move(520, 300, { steps: 4 }); await page.waitForTimeout(700); await page.mouse.up();   // the drag-to-walk stick a phone uses
  const a1 = await page.evaluate(() => ({ x: __lf.G.player.x, y: __lf.G.player.y }));
  ok(a0.cur === 'hub' && a0.hubOn && a0.st === 'hub', `after the watering button the Sanctuary screen is back (screen ${a0.cur}, state ${a0.st})`);
  ok(Math.hypot(a1.x - a0.x, a1.y - a0.y) > 20, `and dragging on the screen walks the fox (moved ${Math.round(Math.hypot(a1.x - a0.x, a1.y - a0.y))})`);
  ok(!errors.filter((e) => !/ERR_FAILED/.test(e)).length, 'no errors');
  console.log(fails ? `${fails} FAILED` : 'ALL PASS'); await browser.close(); process.exit(fails ? 1 : 0);
})();
