// Kit's forms: each evolution is a new animal (Dec 18-19, 2026: three evolutions, four forms in all)
const { open } = require('./lib');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const save = { v: 1, wgV: 1, famV: 1, tutV: 1, set: { sfx: false, music: false, shake: true, nums: true }, tips: { plant: 1, grow: 1 }, petals: 1000000, chars: ['kit', 'pip'], sel: 'kit' };
  const { browser, page, errors } = await open({ width: 1280, height: 720 }, { save });
  const run = (fn, arg) => page.evaluate(fn, arg);

  // 1) three drawings (Kit and two evolutions), each different from the others in all three views, each a much bigger animal
  let r = await run(() => {
    const L = __lf, N = L.KIT_LAST + 1, pic = (f, v, o) => { const cv = document.createElement('canvas'); cv.width = 700; cv.height = 480; const c = cv.getContext('2d', { willReadFrequently: true }); c.translate(350, 400); c.scale(2, 2); L.inkKit(c, Object.assign({ form: f }, o), v); return c.getImageData(0, 0, 700, 480).data; };
    const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 60) n++; return n; };
    const out = { n: N, least: {}, drew: 0, cut: 0 };
    for (const v of ['side', 'down', 'up']) { const P = []; for (let f = 0; f < N; f++) P.push(pic(f, v, { still: true })); let least = 1e9; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) least = Math.min(least, diff(P[a], P[b])); out.least[v] = least;
      for (let f = 0; f < N; f++) for (const o of [{ t: 1.3, run: 0, walk: 0 }, { t: 2.2, run: 1, walk: 1.1 }, { t: 0.5, run: 0.4, walk: 2, hitT: 0.15 }, { t: 3, run: 0, walk: 0, happy: true, perk: true }]) { const d = pic(f, v, o); let any = 0; for (let i = 3; i < d.length; i += 148) if (d[i] > 200) { any = 1; break; } out.drew += any; } }
    // nothing is cut off at the edge of a form's drawing box, in any pose (trotting, flattened by a hit, wobbling)
    for (let f = 1; f < N; f++) { const [X0, Y0, Z0] = L.kitBoxOf(f); for (const v of ['side', 'down', 'up']) for (let i = 0; i < 60; i++) { const o = { t: i * 0.173, run: i % 3 === 0 ? 1 : i % 3 === 1 ? 0 : 0.5, walk: i * 0.61, form: f, hitT: i % 7 === 0 ? 0.03 + (i % 5) * 0.07 : null };
      const K = 1.5, W = Math.ceil((X0 * 2 + 20) * K), H = Math.ceil((Y0 + Z0 + 20) * K), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d', { willReadFrequently: true }); c.translate((X0 + 10) * K, (Y0 + 10) * K); c.scale(K, K); L.inkKit(c, o, v);
      const d = c.getImageData(0, 0, W, H).data, A = (x, y) => d[(Math.round(y) * W + Math.round(x)) * 4 + 3];
      for (let x = 12 * K; x < W - 12 * K; x++) { if (A(x, 10 * K + 1) > 20) out.cut++; if (A(x, H - 10 * K - 2) > 20) out.cut++; } for (let y = 12 * K; y < H - 12 * K; y++) { if (A(10 * K + 1, y) > 20) out.cut++; if (A(W - 10 * K - 2, y) > 20) out.cut++; } } }
    out.boxes = []; for (let f = 0; f < N; f++) out.boxes.push(L.kitFormBox(f)); return out;
  });
  ok(r.n === 4, 'Kit has four forms: itself and three evolutions');
  ok(r.least.side > 4000 && r.least.down > 4000 && r.least.up > 4000, `every form differs from every other, from the side, front and back (least: ${r.least.side}, ${r.least.down}, ${r.least.up} pixels at 2x)`);
  ok(r.drew === 48, `every form draws in every view: standing, trotting, hit and happy (${r.drew} of 48)`);
  ok(r.cut === 0, `no form is cut off at the edge of its drawing box in any pose (${r.cut} pixels on an edge)`);
  const tall = r.boxes.map((b) => 21 - b[1]), long = r.boxes.map((b) => b[2] - b[0]);
  ok(tall[1] > tall[0] * 1.2 && tall[2] > tall[0] * 1.6 && tall[3] >= tall[2] && long[2] > long[1] && long[1] > long[0] * 1.3, `each evolution is a much bigger animal: ${tall.map((v) => (v / tall[0]).toFixed(2)).join(' → ')} times Kit's height, ${long.map((v) => (v / long[0]).toFixed(2)).join(' → ')} times its length`);

  // 2) the fox you play follows the form reached; a save from the four-form line reads as the last form drawn
  r = await run(() => { const L = __lf; L.Save.d.evo = {}; const a = L.kitFormNow(); L.Save.d.evo = { kit: 1 }; const b = L.kitFormNow(); L.Save.d.evo = { kit: 4, pip: 4 }; const c = [L.kitFormNow(), L.evoStage('kit'), L.evoStage('pip'), L.evoCap('kit'), L.evoCap('pip'), L.Save.d.evo.kit, L.questCtx ? L.questCtx().evoMax : 4]; L.Save.d.evo = { kit: 3 }; const q3 = L.questCtx().evoMax; L.Save.d.evo = { kit: 2 }; const q2 = L.questCtx().evoMax; L.Save.d.evo = {}; return { a, b, c, q3, q2, own: L.EVO_OWN }; });
  ok(r.a === 0 && r.b === 1 && r.own.kit === 3 && !r.own.pip, 'the fox is drawn in the form it has reached; only Kit has forms of its own so far');
  ok(r.q3 === 4 && r.q2 === 2, `Kit at its third and last evolution counts for the "last form" quest (${r.q2} at the second, ${r.q3} at the third)`);
  ok(r.c.join() === '3,3,4,3,4,4,4', `Kit's line is three evolutions; an older save at form 4 reads as form 3, keeps its number, and counts as fully evolved (${r.c.join(' ')})`);

  // 3) the testing look: any form, nothing saved, no perks
  r = await run(() => {
    const L = __lf; L.UI.show && L.UI.settings && L.UI.settings(); const b = document.querySelector('#testForm'), seen = [], txt = [];
    const before = JSON.stringify(L.Save.d.evo), might0 = L.evoPerks('kit').might;
    for (let i = 0; i < 5; i++) { b.click(); seen.push(L.kitFormNow()); txt.push(b.textContent); }
    const out = { seen, txt, same: JSON.stringify(L.Save.d.evo) === before, might: L.evoPerks('kit').might === might0 };
    L.UI.back(); return out;
  });
  ok(r.seen.join() === '0,1,2,3,0' && /Ember Fox/.test(r.txt[1]) && /Moonmoth Kitsune \(4 of 4\)/.test(r.txt[3]) && /off/.test(r.txt[4]), `the Settings button steps through the four looks and back to the real one (${r.seen.join(' ')})`);
  ok(r.same && r.might, 'looking changes nothing: no evolution saved, no perks');

  // 4) portraits fit their frame
  r = await run(() => { const L = __lf, out = []; for (let f = 0; f <= L.KIT_LAST; f++) { const cv = L.evoPortrait('kit', f, 128), c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); const d = c.getImageData(0, 0, 128, 128).data; let edge = 0, body = 0; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) if (d[(y * 128 + x) * 4 + 3] > 150) { body++; if (x < 2 || y < 2 || x > 125 || y > 125) edge++; } out.push({ edge, body }); } return out; });
  ok(r.every((p) => p.edge === 0 && p.body > 1500), `each form's portrait fits its frame (${r.map((p) => p.body).join(', ')} pixels drawn, none cut at the edge)`);

  // 5) the panel: three steps; what is not reached yet is a shape, and past the next form a name you do not know
  r = await run(() => {
    const L = __lf; L.Save.d.evo = {}; L.enterHub(); L.UI.hubShow(); L.UI.evolve('kit');
    const rows = [...document.querySelectorAll('#eBody .estep')].map((e) => ({ hid: e.classList.contains('hid'), more: e.classList.contains('more'), name: e.querySelector('b').textContent }));
    L.UI.evolve('pip'); const pip = document.querySelectorAll('#eBody .estep').length; L.UI.evolve('kit');
    const im = new Image(); im.src = L.evoHidUrl('kit', 2);
    return new Promise((res) => { im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.drawImage(im, 0, 0); const d = c.getImageData(0, 0, 128, 128).data; let off = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250) { n++; off = Math.max(off, Math.abs(d[i] - 0xb9), Math.abs(d[i + 1] - 0xa6), Math.abs(d[i + 2] - 0xe8)); } L.UI.back(); res({ rows, pip, off, n }); }; });
  });
  ok(r.rows.length === 3 && r.rows[0].hid && /Ember Fox/.test(r.rows[0].name) && r.rows[1].hid && /\?\?\?/.test(r.rows[1].name) && r.rows[2].hid && !r.rows[2].more && /\?\?\?/.test(r.rows[2].name) && r.pip === 4, `Kit's panel has three steps; the next form shows its name and shape, the ones after are "???"; the others keep four steps (${r.rows.map((x) => x.name).join(' | ')})`);
  ok(r.n > 1000 && r.off <= 2, `a hidden form is one flat colour: nothing of its look shows (${r.n} pixels, none more than ${r.off} from the fill)`);

  // 6) the change has the whole screen: old form, a shape of light, the new form; the price and the save are settled at once
  r = await run(() => {
    const L = __lf, G = L.G; L.Save.d.evo = {}; L.Save.d.quests.spirit1 = 1; L.enterHub(); L.UI.hubShow(); L.checkQuests(); L.Save.d.petals = L.EVO_COST[0] + 50; G.testMode = false; G.msgs.length = 0;   // quests already earned are paid out first
    L.UI.evolve('kit'); const b = () => document.querySelector('#eBody .estep.next .btn'); b().click(); b().click();
    return { cur: L.UI.cur, on: L.EVS.on, stage: L.evoStage('kit'), petals: L.Save.d.petals, saved: JSON.parse(localStorage.getItem('lanternfox.save.v2')).evo.kit, done: G.hub.evoFx.done, btn: !document.querySelector('#evoDone').hidden, t1: document.querySelector('#evoT1').textContent, shown: getComputedStyle(document.querySelector('#evoshow')).display };
  });
  ok(r.cur === 'evoshow' && r.on && r.shown !== 'none' && /Kit is changing/.test(r.t1) && !r.btn, `evolving opens the change, full screen ("${r.t1}"), with no way out yet but to skip`);
  ok(r.stage === 1 && r.petals === 50 && r.saved === 1 && !r.done, 'the moonpetals are spent and the evolution saved at once, not when the scene ends');
  r = await run(() => { const L = __lf, out = { err: null, n: 0 }; const keep = [L.EVS.id, L.EVS.from, L.EVS.to];
    try { for (const [id, n] of [['kit', 3], ['pip', 4]]) for (let f = 0; f < n; f++) { L.EVS.id = id; L.EVS.from = f; L.EVS.to = f + 1; for (const t of [0.3, 1.4, 2.2, 3.3, 3.59, 3.61, 3.8, 5.5]) { L.evsDraw(t); out.n++; } } } catch (e) { out.err = e.message; }
    [L.EVS.id, L.EVS.from, L.EVS.to] = keep; const cv = document.querySelector('#evoCv'); out.size = [cv.width, cv.height]; return out; });
  ok(!r.err && r.n === 56 && r.size[0] >= 1280, `every step of every change draws, for Kit and for a critter still on the old look (${r.n} moments${r.err ? ', ' + r.err : ''})`);
  await page.waitForTimeout(500);
  r = await run(() => { const L = __lf, a = L.evsTap(), now = (performance.now() - L.EVS.t0) / 1000 + L.EVS.skip; return { a, now }; });
  ok(r.a && r.now >= 3.6, 'a tap skips to the new form');
  await page.waitForTimeout(1300);
  r = await run(() => ({ t1: document.querySelector('#evoT1').textContent, t2: document.querySelector('#evoT2').textContent, btn: !document.querySelector('#evoDone').hidden, tap: __lf.evsTap(), cur: __lf.UI.cur }));
  ok(/Kit became the Ember Fox!/.test(r.t1) && /damage/.test(r.t2) && r.btn && !r.tap && r.cur === 'evoshow', `then it is named, with what it gained, and Continue appears; more taps do nothing ("${r.t1}" · ${r.t2})`);
  await page.click('#evoDone');
  r = await run(() => { const L = __lf, G = L.G; return { cur: L.UI.cur, on: L.EVS.on, done: G.hub.evoFx.done, msg: JSON.stringify(G.msgs).includes('evolved into the Ember Fox'), shown: getComputedStyle(document.querySelector('#evoshow')).display }; });
  ok(r.cur === 'hub' && !r.on && r.shown === 'none' && r.done && r.msg, 'Continue goes back to the Sanctuary, where the light plays round the Ember Fox');
  r = await run(() => { const L = __lf, G = L.G; L.Save.d.petals = 1e6; L.UI.evolve('kit'); const b = () => document.querySelector('#eBody .estep.next .btn'); b().click(); b().click(); L.EVS.t0 -= 600; L.UI.back(); const a = { cur: L.UI.cur, now: (performance.now() - L.EVS.t0) / 1000 + L.EVS.skip }; L.UI.back(); return { a, cur: L.UI.cur, stage: L.evoStage('kit'), done: G.hub.evoFx.done }; });
  ok(r.a.cur === 'evoshow' && r.a.now >= 3.6 && r.cur === 'hub' && r.stage === 2 && r.done, 'Esc skips to the new form, and Esc again leaves; Kit is now the Sunflare Kitsune');
  r = await run(() => { const L = __lf, G = L.G; G.testMode = true; const third = L.evolveCritter('kit'); G.testMode = false; L.UI.evolve('kit'); const next = !!document.querySelector('#eBody .estep.next'), head = document.querySelector('#eBody .ehead').textContent, went = L.evolveCritter('kit'); L.UI.back(); return { third, next, head, went, stage: L.evoStage('kit'), saved: L.Save.d.evo.kit }; });
  ok(r.third && !r.next && /Moonmoth Kitsune/.test(r.head) && /Fully awakened/.test(r.head) && !r.went && r.stage === 3 && r.saved === 3, 'the third evolution is the Moonmoth Kitsune, and after it there is nothing further to buy for Kit');
  r = await run(() => { const L = __lf, G = L.G; G.testMode = true; L.UI.evolve('pip'); const b = () => document.querySelector('#eBody .estep.next .btn'); b().click(); b().click(); return { cur: L.UI.cur, stage: L.evoStage('pip'), done: G.hub.evoFx.done }; });
  ok(r.cur === 'hub' && r.stage === 1 && r.done, 'in a test run there is no scene: the change is instant');

  console.log('errors', errors.filter((e) => !/ERR_FAILED|willReadFrequently|Failed to load/.test(e)), await run(() => __lf.G.lastError || null));
  ok(errors.filter((e) => /pageerror/.test(e)).length === 0, 'no page errors');
  console.log(fails ? `${fails} FAILURES` : 'ALL PASS');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
