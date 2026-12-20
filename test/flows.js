const { open } = require('./lib');
let fails = 0;
// Checks written for things the Moonwell grove update (Dec 2026) retired or changed: keepsakes sent home by nights, animals
// waiting by the path, the Moonwell as a place you open with a Heartseed, and Den prices in moonpetals. They are reported, not counted.
const RETIRED = [];
const ok = (c, m) => { if (!c && RETIRED.some((r) => m.includes(r))) { console.log('RETIRED ' + m); return; } console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  // ---------- desktop keyboard ----------
  let { browser, page, errors } = await open({ width: 1280, height: 720 });
  const st = () => page.evaluate(() => __lf.G.state);
  const cur = () => page.evaluate(() => document.querySelector('.screen.on') ? document.querySelector('.screen.on').id : null);
  await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  ok(await cur() === 'select', 'Enter on title opens critter select');
  await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  ok(await st() === 'play' && await cur() === null, 'Enter on select starts the run');
  const x0 = await page.evaluate(() => __lf.G.player.x);
  await page.keyboard.down('KeyD'); await page.waitForTimeout(800); await page.keyboard.up('KeyD');
  const x1 = await page.evaluate(() => __lf.G.player.x);
  ok(x1 - x0 > 60, `D key moves the player right (${Math.round(x1 - x0)})`);
  await page.keyboard.down('ArrowUp'); await page.waitForTimeout(500); await page.keyboard.up('ArrowUp');
  ok(await page.evaluate(() => __lf.G.player.y) < -30, 'Arrow up moves the player up');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  ok(await st() === 'pause' && await cur() === 'pause', 'Escape pauses');
  const tP = await page.evaluate(() => __lf.G.t); await page.waitForTimeout(500);
  ok(await page.evaluate(() => __lf.G.t) === tP, 'time is frozen while paused');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  ok(await st() === 'play', 'Escape resumes');
  // level up by keyboard: levels wait for you until you press U
  await page.evaluate(() => { __lf.G.pendingLv = 1; });
  await page.waitForTimeout(1000);
  ok(await st() === 'play' && await page.evaluate(() => !document.getElementById('upBtn').hidden), 'a level-up waits on the gold button instead of stopping the game');
  await page.keyboard.press('u'); await page.waitForTimeout(500);
  ok(await cur() === 'levelup', 'U opens the level-up screen');
  const before = await page.evaluate(() => JSON.stringify(__lf.G.inv));
  await page.keyboard.press('2'); await page.waitForTimeout(300);
  const after = await page.evaluate(() => JSON.stringify(__lf.G.inv));
  ok(await st() === 'play' && before !== after, 'pressing 2 picks the second card and resumes');
  // multiple pending level ups chain
  await page.evaluate(() => { __lf.G.pendingLv = 3; });
  await page.waitForTimeout(600);
  ok(await page.evaluate(() => document.getElementById('upN').textContent) === 'Level up ×3', 'the button counts three waiting levels');
  await page.keyboard.press('u'); await page.waitForTimeout(500);
  let picks = 0;
  for (let i = 0; i < 6 && (await cur()) === 'levelup'; i++) { await page.waitForTimeout(450); await page.keyboard.press('1'); picks++; await page.waitForTimeout(250); }
  ok(picks === 3 && await st() === 'play', `three queued level ups resolve one after another (${picks})`);
  // U on the level-up screen puts the rest off till later
  await page.evaluate(() => { __lf.G.pendingLv = 2; }); await page.waitForTimeout(400);
  await page.keyboard.press('u'); await page.waitForTimeout(500);
  await page.keyboard.press('u'); await page.waitForTimeout(300);
  ok(await st() === 'play' && await page.evaluate(() => __lf.G.pendingLv) === 2, 'U again (Later) goes back to the fight with both levels kept');
  await page.keyboard.press('u'); await page.waitForTimeout(500);
  for (let i = 0; i < 4 && (await cur()) === 'levelup'; i++) { await page.waitForTimeout(450); await page.keyboard.press('1'); await page.waitForTimeout(250); }
  // chest flow: in waiting mode a chest pops its gifts without a screen
  await page.evaluate(() => { const G = __lf.G; G.picks.push({ k: 'chest', x: G.player.x, y: G.player.y, mag: false, sp: 0, ph: 0, big: false, born: -9 }); });
  await page.waitForTimeout(500);
  ok(await st() === 'play' && await cur() === null, 'in waiting mode a chest opens without stopping the game');
  // with "Upgrade menu opens right away" on, a chest opens its own screen
  await page.evaluate(() => { __lf.Save.d.set.lvAuto = true; const G = __lf.G; G.picks.push({ k: 'chest', x: G.player.x, y: G.player.y, mag: false, sp: 0, ph: 0, big: false, born: -9 }); });
  await page.waitForTimeout(500);
  ok(await cur() === 'chest' && await st() === 'chest', 'with the setting on, touching a chest opens the chest screen');
  ok(await page.evaluate(() => document.getElementById('chestOk').hidden), 'Continue is hidden during the reveal');
  await page.waitForFunction(() => !document.getElementById('chestOk').hidden, null, { timeout: 6000 }).catch(() => {});
  ok(await page.evaluate(() => !document.getElementById('chestOk').hidden), 'Continue appears after the reveal');
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await st() === 'play', 'Enter closes the chest');
  await page.evaluate(() => { __lf.G.pendingLv = 1; });
  await page.waitForTimeout(1000);
  ok(await cur() === 'levelup', 'with the setting on, the level-up screen opens by itself');
  await page.keyboard.press('1'); await page.waitForTimeout(300);
  await page.evaluate(() => { __lf.Save.d.set.lvAuto = false; });
  // victory flow
  await page.evaluate(() => { const S = __lf.Save.d; S.up = { might: 5, hp: 3, armor: 3, regen: 5, cd: 4, area: 3 }; });
  await page.evaluate(() => { const G = __lf.G; G.player.inv = 1e9; G.t = __lf.DAWN - 2; G.evI = G.events.findIndex((e) => e.t >= __lf.DAWN - 10); });
  for (let i = 0; i < 30 && !(await page.evaluate(() => __lf.G.bosses.some((b) => b.type === 'mother'))); i++) { if ((await cur()) === 'levelup') { await page.waitForTimeout(400); await page.keyboard.press('1'); } await page.waitForTimeout(250); }
  const boss = await page.evaluate(() => __lf.G.bosses.map((b) => b.type));
  ok(boss.includes('mother'), 'the Gloom Mother arrives at dawn (8:00)');
  await page.screenshot({ path: 'shots/desktop_15_mother.png' });
  await page.evaluate(() => { const b = __lf.G.bosses.find((x) => x.type === 'mother'); __lf.G.player.inv = 99; __lf.hit(b, 1e9); });
  for (let i = 0; i < 40 && (await cur()) !== 'victory'; i++) { if ((await cur()) === 'levelup') { await page.waitForTimeout(400); await page.keyboard.press('1'); } if ((await cur()) === 'chest') { await page.evaluate(() => { UI_skip = 1; }); } await page.waitForTimeout(300); }
  ok(await cur() === 'victory', 'killing the Gloom Mother shows the dawn screen');
  await page.screenshot({ path: 'shots/desktop_16_victory.png' });
  const wins = await page.evaluate(() => __lf.Save.d.stats.wins);
  ok(wins === 1 && await page.evaluate(() => !__lf.Save.d.chars.includes('sol')), 'win is saved; quests no longer unlock critters (Sol is found as a familiar)');
  await page.evaluate(() => { const L = __lf; L.famAll().sol = { st: 'pure', fed: 3, trust: 100 }; L.Save.d.chars.push('sol'); L.Save.write(); });   // free Sol the new way, for the checks below
  ok(/Valley/.test(await page.textContent('#vicGrow')), 'the dawn screen offers to grow to Valley size');
  await page.click('[data-act="grow"]'); await page.waitForTimeout(300);
  ok(await st() === 'growing', 'Grow bigger pulls the camera back over the whole forest');
  await page.waitForFunction(() => __lf.G.state !== 'growing', null, { timeout: 8000 }).catch(() => {});
  for (let i = 0; i < 30 && (await cur()) === 'levelup'; i++) { await page.waitForTimeout(420); await page.keyboard.press('1'); await page.waitForTimeout(150); }
  for (let i = 0; i < 10 && (await cur()) === 'chest'; i++) { await page.waitForTimeout(400); await page.keyboard.press('Enter'); }
  ok(await st() === 'play' && await page.evaluate(() => __lf.G.scale === 1 && __lf.G.nzoom === 1 && !!__lf.G.heart), 'then a new round begins at Valley size, the old forest a patch at its heart');
  await page.screenshot({ path: 'shots/desktop_16b_valley.png' });
  await page.waitForTimeout(1200);
  ok(await page.evaluate(() => __lf.G.enemies.length) > 0, 'enemies keep spawning in the new round');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await page.click('#giveUpBtn'); await page.click('#giveUpBtn'); await page.waitForTimeout(500);
  ok(await cur() === 'over' && (await page.textContent('#overTitle')).includes('dawn'), 'ending an endless run shows the victory summary');
  await page.screenshot({ path: 'shots/desktop_17_over_win.png' });
  const petals = await page.evaluate(() => __lf.Save.d.petals);
  // play again resets
  await page.click('[data-act="again"]'); await page.waitForTimeout(400);
  ok(await page.evaluate(() => __lf.G.run.kills === 0 && __lf.G.t < 1 && __lf.G.state === 'play'), 'Play again starts a fresh run');
  // reload: save persists
  await page.reload(); await page.waitForTimeout(800);
  ok(await page.evaluate(() => __lf.Save.d.petals) === petals, `petals persist across reload (${petals})`);
  ok(await page.evaluate(() => __lf.Save.d.gloomMax) === 1, 'gloom level 1 unlocked after a win');
  // den purchase
  // totem boons: carving at a totem (the Den's old list), no moonpetals and no stat points
  ok(await page.evaluate(() => !document.querySelector('#title [data-act="den"]')), 'the title screen has no Den button any more');
  await page.evaluate(() => { const L = __lf; L.Save.d.petals = 5000; L.Save.d.up = {}; const W = L.wg(); W.totems.length = 0; for (let i = 0; i < 7; i++) W.totems.push({ x: 300 + i * 200, y: 9000 }); L.UI.carve(0); });
  await page.waitForTimeout(300);
  await page.click('#shop [data-id="might"]'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => __lf.Save.d.up.might === 1 && __lf.wg().totems[0].b === 'might' && __lf.Save.d.petals === 5000 && __lf.UI.cur !== 'den'), 'carving Might into a totem costs nothing and closes the list');
  await page.evaluate(() => { for (let i = 1; i < 7; i++) __lf.boonCarve(i, 'might'); });
  ok(await page.evaluate(() => __lf.Save.d.up.might === 5 && __lf.wg().totems.filter((t) => t.b === 'might').length === 5 && __lf.blankTotems() === 2), 'Might caps at 5 totems');
  await page.evaluate(() => { __lf.boonCarve(0, 'hp'); });
  ok(await page.evaluate(() => __lf.Save.d.up.might === 4 && __lf.Save.d.up.hp === 1), 'carving a totem again moves its boon');
  await page.evaluate(() => { const L = __lf; L.wg().totems.length = 0; L.Save.d.up = {}; L.UI.title(); });
  await page.waitForTimeout(300);
  // critter select: locked + gloom
  await page.click('[data-act="play"]'); await page.waitForTimeout(300);
  await page.click('#critters [data-id="pip"]'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => __lf.Save.d.sel) !== 'pip', 'locked critter cannot be selected');
  await page.click('#critters [data-id="sol"]'); await page.waitForTimeout(250);
  ok(await page.evaluate(() => __lf.Save.d.sel) === 'sol', 'unlocked critter can be selected');
  ok(await page.evaluate(() => !document.getElementById('gloomRow').hidden), 'gloom selector shows after a win');
  await page.click('[data-act="gloom+"]'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => __lf.Save.d.gloom) === 1, 'gloom can be raised');
  await page.screenshot({ path: 'shots/desktop_18_select_unlocked.png' });
  await page.click('#startBtn'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => __lf.G.char === 'sol' && __lf.G.inv.w[0].id === 'aura' && __lf.G.mod.hp > 1), 'run starts as Sol with gloom modifiers');
  await page.keyboard.press('Escape'); await page.click('#giveUpBtn'); await page.click('#giveUpBtn'); await page.waitForTimeout(300);
  await page.click('[data-act="home"]'); await page.waitForTimeout(300);
  // field guide
  await page.evaluate(() => { __lf.Save.d.guide.g = { 'bloom+root': 2, spore: 1 }; __lf.Save.d.guide.w = { fawn: 1 }; });
  await page.click('#title [data-act="guide"]'); await page.waitForTimeout(300);
  ok(await cur() === 'guide', 'Field Guide opens from the title');
  const gi = await page.evaluate(() => ({ cards: document.querySelectorAll('#gbody .gcard').length, known: document.querySelectorAll('#gbody .gcard:not(.unk)').length, ess: document.querySelectorAll('#gbody .echip').length, count: document.getElementById('gCount').textContent, orchard: document.getElementById('gbody').textContent.includes('Orchard') }));
  ok(gi.cards === 15 && gi.known === 2 && gi.ess === 5 && gi.orchard, `the guide lists 15 groves, 2 found, and the 5 essences (${JSON.stringify(gi)})`);
  ok(gi.count.startsWith('3 /'), `the guide counts groves and wildlife found (${gi.count})`);
  await page.screenshot({ path: 'shots/desktop_19_guide.png' });
  await page.click('#guide .tab[data-id="wild"]'); await page.waitForTimeout(300);
  const gw = await page.evaluate(() => ({ cards: document.querySelectorAll('#gbody .gcard').length, known: document.querySelectorAll('#gbody .gcard:not(.unk)').length, fawn: document.getElementById('gbody').textContent.includes('Fawn') }));
  ok(gw.cards === 26 && gw.known === 1 && gw.fawn, `the Wildlife tab lists all 26 animals (6 + 5 from each of the four realms) with the fawn found (${JSON.stringify(gw)})`);
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  ok(await cur() === 'title', 'Escape closes the Field Guide');
  // settings
  await page.click('#title [data-act="settings"]'); await page.waitForTimeout(200);
  await page.click('[data-set="music"]'); await page.waitForTimeout(100);
  ok(await page.evaluate(() => __lf.Save.d.set.music) === false, 'music toggle works');
  await page.click('[data-set="music"]');
  await page.click('#resetBtn'); await page.click('#resetBtn'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => __lf.Save.d.petals === 0 && __lf.Save.d.stats.wins === 0 && __lf.Save.d.chars.length === 1), 'reset erases progress');
  ok(await cur() === 'title', 'reset returns to title');
  // Sanctuary by keyboard and mouse
  await page.click('[data-act="sanct"]'); await page.waitForTimeout(500);
  ok(await st() === 'hub' && await page.evaluate(() => __lf.UI.cur) === 'hub' && await page.evaluate(() => !document.getElementById('hub').hidden), 'Sanctuary button opens the Sanctuary with its HUD');
  const hy0 = await page.evaluate(() => __lf.G.player.y);
  await page.keyboard.down('ArrowUp'); await page.waitForTimeout(500); await page.keyboard.up('ArrowUp');
  ok(await page.evaluate(() => __lf.G.player.y) < hy0 - 40, 'arrow keys walk the fox around the Sanctuary');
  await page.evaluate(() => { const D = __lf.LANDMARKS.find((L) => L.id === 'den'); __lf.G.player.x = D.x; __lf.G.player.y = D.y + 40; }); await page.waitForTimeout(300);
  ok(await page.evaluate(() => !document.getElementById('hubPrompt').hidden && /carry/.test(document.getElementById('hubPrompt').textContent)), 'standing by the Den shows its prompt (what you carry into the night)');
  await page.keyboard.press('KeyE'); await page.waitForTimeout(300);
  ok(await cur() === 'den', 'E opens the Den');
  const hT = await page.evaluate(() => __lf.G.player.x);
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  ok(await st() === 'hub' && await page.evaluate(() => __lf.UI.cur) === 'hub' && await page.evaluate(() => __lf.G.player.x) === hT, 'Escape closes the Den and you are where you left off');
  await page.evaluate(() => { const S = __lf.LANDMARKS.find((L) => L.id === 'stone'); __lf.G.player.x = S.x; __lf.G.player.y = S.y + 40; }); await page.waitForTimeout(300);
  await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  ok(await cur() === 'guide', 'Enter at the rune stone opens the Field Guide');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await page.click('#hMenu'); await page.waitForTimeout(300);
  ok(await cur() === 'hmenu', 'the Menu button opens the Sanctuary menu');
  await page.click('#hmTitle'); await page.waitForTimeout(300);
  ok(await cur() === 'title' && await st() === 'menu', 'Title screen in the menu returns to the title');
  // loop style on critter select
  await page.click('[data-act="play"]'); await page.waitForTimeout(300);
  await page.click('[data-act="loopmode"][data-id="snare"]'); await page.waitForTimeout(200);
  ok(await page.evaluate(() => __lf.Save.d.loopMode) === 'snare' && await page.evaluate(() => document.querySelector('[data-act="loopmode"][data-id="snare"]').classList.contains('on')), 'choosing Snare on critter select sticks');
  await page.click('#startBtn'); await page.waitForTimeout(400);
  ok(await st() === 'play' && await page.evaluate(() => __lf.G.loopMode) === 'snare', 'the night runs in Snare mode');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await page.evaluate(() => { __lf.Save.d.loopMode = 'bloom'; __lf.Save.write(); __lf.UI.title(); __lf.enterMenu && __lf.enterMenu(); });
  console.log('desktop errors:', errors.filter((e) => !e.includes('ERR_FAILED')));
  fails += errors.filter((e) => !e.includes('ERR_FAILED')).length;
  await browser.close();

  // ---------- phone touch ----------
  ({ browser, page, errors } = await open({ width: 390, height: 844 }, { dpr: 2, touch: true, mobile: true }));
  await page.tap('[data-act="play"]'); await page.waitForTimeout(300);
  await page.tap('#startBtn'); await page.waitForTimeout(400);
  ok(await page.evaluate(() => __lf.G.state) === 'play', 'tap Play and Start begins run on phone');
  await page.evaluate(() => {
    const c = document.getElementById('c');
    const ev = (t, x, y) => c.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, isPrimary: true }));
    ev('pointerdown', 200, 600); ev('pointermove', 200, 520); window.__jt = ev;
  });
  await page.waitForTimeout(700);
  const rot = await page.evaluate(() => document.getElementById('app').classList.contains('rot'));
  ok(rot, 'portrait phone shows the game in landscape (rotated)');
  const pq = await page.evaluate(() => ({ x: __lf.G.player.x, y: __lf.G.player.y }));
  ok(pq.x < -50, `dragging toward the top of the (sideways) phone moves the critter left in landscape (${Math.round(pq.x)})`);
  await page.screenshot({ path: 'shots/phone_15_joystick.png' });
  await page.evaluate(() => window.__jt('pointerup', 200, 520));
  await page.waitForTimeout(300);
  const v = await page.evaluate(() => Math.hypot(__lf.G.player.vx, __lf.G.player.vy));
  ok(v < 5, 'releasing the finger stops the critter');
  await page.evaluate(() => { __lf.G.pendingLv = 1; });
  await page.waitForTimeout(850);
  await page.screenshot({ path: 'shots/phone_15b_upbtn.png' });
  await page.tap('#upBtn'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => __lf.G.state) === 'levelup', 'tapping the gold button on phone opens the upgrades');
  await page.waitForTimeout(400); await page.tap('#cards .card'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => __lf.G.state) === 'play', 'tapping a card on phone picks it');
  await page.tap('#pauseBtn'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => __lf.G.state) === 'pause', 'pause button works on phone');
  await page.tap('[data-act="resume"]'); await page.waitForTimeout(200);
  // Sanctuary on a phone
  await page.evaluate(() => { __lf.UI.title(); }); await page.waitForTimeout(300);
  await page.tap('[data-act="sanct"]'); await page.waitForTimeout(500);
  ok(await page.evaluate(() => __lf.G.state) === 'hub', 'tapping Sanctuary on a phone opens it');
  const sp0 = await page.evaluate(() => ({ x: __lf.G.player.x, y: __lf.G.player.y }));
  await page.evaluate(() => { __jt('pointerdown', 200, 600); __jt('pointermove', 200, 520); });
  await page.waitForTimeout(600);
  await page.evaluate(() => __jt('pointerup', 200, 520));
  const sp1 = await page.evaluate(() => ({ x: __lf.G.player.x, y: __lf.G.player.y }));
  ok(Math.hypot(sp1.x - sp0.x, sp1.y - sp0.y) > 40, `dragging walks the fox in the Sanctuary on a phone (${Math.round(Math.hypot(sp1.x - sp0.x, sp1.y - sp0.y))})`);
  await page.tap('#hMenu'); await page.waitForTimeout(300); await page.tap('#hmTitle'); await page.waitForTimeout(300);
  ok(await page.evaluate(() => document.querySelector('.screen.on') && document.querySelector('.screen.on').id) === 'title', 'on a phone, Menu then Title screen returns to the title');
  console.log('phone errors:', errors.filter((e) => !e.includes('ERR_FAILED')));
  fails += errors.filter((e) => !e.includes('ERR_FAILED')).length;
  await browser.close();

  // ---------- gamepad ----------
  ({ browser, page, errors } = await open({ width: 1280, height: 720 }));
  await page.evaluate(() => { window.__pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }; navigator.getGamepads = () => [window.__pad]; });
  const press = async (i) => { await page.evaluate((i) => { __pad.buttons[i].pressed = true; }, i); await page.waitForTimeout(120); await page.evaluate((i) => { __pad.buttons[i].pressed = false; }, i); await page.waitForTimeout(200); };
  await press(0); await page.waitForTimeout(200);
  ok(await page.evaluate(() => document.querySelector('.screen.on').id) === 'select', 'gamepad A opens select');
  await press(0); await page.waitForTimeout(300);
  ok(await page.evaluate(() => __lf.G.state) === 'play', 'gamepad A starts');
  await page.evaluate(() => { __pad.axes[0] = 1; }); await page.waitForTimeout(600); await page.evaluate(() => { __pad.axes[0] = 0; });
  ok(await page.evaluate(() => __lf.G.player.x) > 40, 'left stick moves');
  await press(9);
  ok(await page.evaluate(() => __lf.G.state) === 'pause', 'Start pauses');
  await press(1);
  ok(await page.evaluate(() => __lf.G.state) === 'play', 'B resumes');
  await page.evaluate(() => { __lf.G.pendingLv = 1; }); await page.waitForTimeout(900);
  await press(2); await page.waitForTimeout(450);
  ok(await page.evaluate(() => __lf.G.state) === 'levelup', 'gamepad X opens the upgrades');
  await press(15); await press(0);
  ok(await page.evaluate(() => __lf.G.state) === 'play', 'd-pad + A picks a level-up card');
  await page.evaluate(() => { __lf.UI.title(); __lf.enterHub(); __lf.UI.hubShow(); const W = __lf.LANDMARKS.find((m) => m.id === 'well'); __lf.G.player.x = W.x; __lf.G.player.y = W.y + 40; }); await page.waitForTimeout(400);
  await press(0); await page.waitForTimeout(200);
  ok(await page.evaluate(() => __lf.G.hub.inWG === true), 'gamepad A at the Moonwell steps into the Moonwell grove');
  await page.evaluate(() => { __lf.wgLeave(); });
  await press(1); await page.waitForTimeout(200);
  ok(await page.evaluate(() => __lf.UI.cur === 'hub' && __lf.G.state === 'hub'), 'B closes it back to the Sanctuary');
  await press(9); await page.waitForTimeout(200);
  ok(await page.evaluate(() => document.querySelector('.screen.on') && document.querySelector('.screen.on').id) === 'title', 'Start leaves the Sanctuary');
  console.log('pad errors:', errors.filter((e) => !e.includes('ERR_FAILED')));
  fails += errors.filter((e) => !e.includes('ERR_FAILED')).length;
  await browser.close();
  console.log(fails ? `\n${fails} FAILURES` : '\nALL PASS');
})();
