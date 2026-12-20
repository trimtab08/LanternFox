// ---------- The Moonwell ritual: Kyu's Plant panel (Dec 17, 2026) ----------
// One screen: how many Heartseeds, which boon each totem carries, how many moonpetals, and a Customize section of
// sliders that shape what the moonpetals lay down. ritUiInit() runs once, just before the game boots.
const RIT_SL = [['even', 'Moonpetal spread', 'Even', 'Sporadic'], ['batch', 'Patch size', 'Small', 'Large'], ['round', 'Ground shape', 'Irregular', 'Perfect circles']];
function ritBoonChoices(R, i) {   // boons this seed may carry: not full, counting what the other new totems take
  const taken = {}; R.boons.forEach((b, j) => { if (j !== i && j < R.n && b) taken[b] = (taken[b] || 0) + 1; });
  return SHOP.filter((it) => boonLv(it.id) + (taken[it.id] || 0) < it.max);
}
function ritUiFix(R) {
  R.n = clamp(R.n, 0, ritMaxSeeds()); R.spend = clamp(Math.round(R.spend), 0, Save.d.petals);
  for (let i = 0; i < R.n; i++) { const C = ritBoonChoices(R, i); if (!C.some((it) => it.id === R.boons[i])) R.boons[i] = C.length ? C[0].id : ''; }
  R.boons.length = Math.max(R.n, 0);
}
function ritPreviewText(R) {
  const P = ritPlan(R.n, R.spend, R.seed), bits = [];
  if (P.seeds.length) bits.push(`<b>${P.seeds.length}</b> new totem${P.seeds.length === 1 ? '' : 's'}`);
  if (P.patches.length) bits.push(`about <b>${P.patches.length}</b> patch${P.patches.length === 1 ? '' : 'es'} of ground`);
  if (P.grows.length) bits.push(`about <b>${P.grows.length}</b> stage${P.grows.length === 1 ? '' : 's'} of growth`);
  R.can = P.seeds.length > 0 || P.spent > 0;
  if (!bits.length && ritMaxSeeds() < 1 && Save.d.petals < ritMinSpend()) return totemsHeld() > 0 ? 'Your last Heartseed is for the Heart Tree, and you have no moonpetals to spend. A night out will bring more.' : 'You have nothing to plant with right now. Every night sends home a Heartseed and moonpetals.';
  if (!bits.length && R.spend >= ritMinSpend() && !wg().totems.length) return 'There is no lit ground to plant on yet. Plant a Heartseed first: its totem lights the ground.';
  if (!bits.length) return R.spend > 0 ? `Not enough for anything yet. The least that does something is about ${fmtNum(ritMinSpend())} moonpetals.` : 'Choose a Heartseed to plant, or moonpetals to spend.';
  return `Kyu will give you ${bits.join(', ')}${P.spent ? `, for about <b>${fmtNum(P.spent)}</b> moonpetals` : ''}. Where it all lands is up to the moon.` + (R.n > P.seeds.length ? ' There is no room for another totem yet: grow a bigger forest in the night.' : '');
}
function ritUiDraw() {
  const R = UI.rit, m = ritMix(), max = ritMaxSeeds(), have = totemsHeld(), pct = ritSoilPct(m), S = wgSoils();
  ritUiFix(R);
  $('#ritPetals').textContent = fmtNum(Save.d.petals);
  $('#ritHint').textContent = 'Give Kyu your Heartseeds and moonpetals, and watch the grove grow.';
  const step = Save.d.petals > 4000 ? 50 : 10;
  let html = `<div class="ritrow"><h3>Heartseeds to plant</h3><div class="ritstep"><button class="btn sm" data-act="ritSeed" data-id="-1" aria-label="One fewer Heartseed"${R.n <= 0 ? ' disabled' : ''}>−</button><b id="ritN">${R.n}</b><button class="btn sm" data-act="ritSeed" data-id="1" aria-label="One more Heartseed"${R.n >= max ? ' disabled' : ''}>+</button><span class="hint small">${have} in hand${max < have ? ' · one is kept for the Heart Tree' : ''}</span></div></div>`;
  if (R.n > 3) html += `<details class="ritboons"${R.bopen ? ' open' : ''} id="ritBoons"><summary>Choose each totem's boon (Kyu has picked for you)</summary>`;
  for (let i = 0; i < R.n; i++) { const C = ritBoonChoices(R, i);
    // the game's own picker, not the phone's: a native drop-down opens upright while the game is turned on its side (Ben, Dec 17)
    const cur = C.find((it) => it.id === R.boons[i]), open = R.pick === i;
    html += `<div class="ritboon"><span>Totem ${i + 1} carries</span>${cur ? `<button class="ritpick" data-act="ritPick" data-id="${i}" aria-expanded="${open}">${iconImg(boonIcon(cur.id), 'ico')}<b>${esc(cur.name)}</b><span>${esc(cur.desc)}</span><i aria-hidden="true">${open ? '▴' : '▾'}</i></button>` : '<em>every boon is full: it still pushes back the gloom</em>'}</div>`;
    if (open && cur) html += `<div class="ritchips" role="group" aria-label="Boon for totem ${i + 1}">${C.map((it) => `<button class="ritchip${it.id === cur.id ? ' on' : ''}" data-act="ritBoon" data-id="${i}:${it.id}" aria-pressed="${it.id === cur.id}">${iconImg(boonIcon(it.id), 'ico')}<b>${esc(it.name)}</b><span>${esc(it.desc)}</span></button>`).join('')}</div>`; }
  if (R.n > 3) html += `</details>`;
  html += `<div class="ritrow"><h3>Moonpetals to spend</h3><div class="ritspend"><input type="range" min="0" max="${Save.d.petals}" step="${step}" value="${R.spend}" data-rit="spend" aria-label="Moonpetals to spend"><b id="ritSpend">${fmtNum(R.spend)}</b></div>`
    + `<div class="ritq"><button class="btn sm" data-act="ritQuick" data-id="0">None</button><button class="btn sm" data-act="ritQuick" data-id="0.25">A quarter</button><button class="btn sm" data-act="ritQuick" data-id="0.5">Half</button><button class="btn sm" data-act="ritQuick" data-id="1">All</button></div></div>`;
  html += `<details class="ritcust" id="ritCust"${R.open ? ' open' : ''}><summary>Customize</summary>`
    + `<p class="hint small">Ground: how much of what gets laid is each kind. Each kind grows its own plants.</p>`
    + S.map((k) => `<label class="ritsl"><span><i style="background:${WG_DIRT[k]}"></i>${esc(soilName(k))}</span><input type="range" min="0" max="100" step="5" value="${Math.round(m.soil[k])}" data-rit="soil" data-id="${k}"><b data-pct="${k}">${Math.round(pct[k] * 100)}%</b></label>`).join('')
    + RIT_SL.map(([k, name, a, b]) => `<label class="ritsl two"><span>${name}</span><em>${a}</em><input type="range" min="0" max="100" step="5" value="${Math.round(m[k] * 100)}" data-rit="${k}"><em>${b}</em></label>`).join('')
    + `<button class="btn sm" data-act="ritReset">Back to Kyu's way</button></details>`;
  $('#ritBody').innerHTML = html; $('#ritPrev').innerHTML = ritPreviewText(R);
  const go = $('#ritGo'); go.disabled = !R.can; go.textContent = R.n && R.spend ? 'Plant and grow' : R.n ? 'Plant' : 'Grow';
}
function ritUiInit() {
  Object.assign(UI, {
    ritual() {
      if (!G.hub || !G.hub.inWG || G.hub.rit) return;
      const tutFirst = tutOn() && !tutDone('seed');
      this.rit = { n: Math.min(1, ritMaxSeeds()), pick: -1, boons: [], spend: 0, seed: ((Date.now() % 100000) | 0) + 7, open: false, can: false };
      this.rit.spend = tutFirst ? Save.d.petals : Math.floor(Save.d.petals / 2 / 10) * 10;
      ritUiDraw(); this.show('ritual');
    },
  });
  const el = document.getElementById('ritual'); if (!el) return;
  el.addEventListener('input', (ev) => {
    const t = ev.target, k = t && t.dataset && t.dataset.rit, R = UI.rit; if (!k || !R) return;
    const m = ritMix();
    if (k === 'spend') { R.spend = +t.value; $('#ritSpend').textContent = fmtNum(R.spend); }
    else if (k === 'soil') { m.soil[t.dataset.id] = +t.value; const pct = ritSoilPct(m); el.querySelectorAll('[data-pct]').forEach((b) => { b.textContent = Math.round(pct[b.dataset.pct] * 100) + '%'; }); }
    else m[k] = +t.value / 100;
    $('#ritPrev').innerHTML = ritPreviewText(R); const go = $('#ritGo'); go.disabled = !R.can;
  });
  el.addEventListener('change', (ev) => { const t = ev.target, k = t && t.dataset && t.dataset.rit; if (k && k !== 'spend') saveSanct(); if (k === 'spend') ritUiDraw(); });
  el.addEventListener('toggle', (ev) => { if (!ev.target || !UI.rit) return; if (ev.target.id === 'ritCust') UI.rit.open = ev.target.open; if (ev.target.id === 'ritBoons') UI.rit.bopen = ev.target.open; }, true);
}
function ritUiAct(act, id) {
  const R = UI.rit;
  if (act === 'ritOpen') { Snd.play('click'); UI.ritual(); return true; }
  if (!R) return false;
  if (act === 'ritSeed') { R.n += +id; Snd.play('click'); ritUiDraw(); return true; }
  if (act === 'ritPick') { R.pick = R.pick === +id ? -1 : +id; Snd.play('click'); ritUiDraw(); return true; }
  if (act === 'ritBoon') { const [i, b] = String(id).split(':'); R.boons[+i] = b; R.pick = -1; Snd.play('click'); ritUiDraw(); return true; }
  if (act === 'ritQuick') { R.spend = Math.floor(Save.d.petals * +id / 10) * 10; if (+id === 1) R.spend = Save.d.petals; Snd.play('click'); ritUiDraw(); return true; }
  if (act === 'ritReset') { ritMixReset(); saveSanct(); Snd.play('click'); R.open = true; ritUiDraw(); return true; }
  if (act === 'ritGo') { ritUiFix(R); UI.hubShow(); if (!ritStart(R.boons.slice(0, R.n), R.spend)) Snd.play('deny'); return true; }
  return false;
}
