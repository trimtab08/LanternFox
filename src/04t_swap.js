// ---------- swapping a power for a new one (Dec 12, 2026) ----------
// Ben: "I'd also like to make it so you can replace abilities if you want to switch things up or try something new."
// On the level-up screen, Swap a power lets you trade one weapon for a weapon you don't have, or one charm for another.
// The new one takes the old one's place and comes in at the same level (a maxed or evolved one comes in at max, and any
// Overgrowth goes with it), so trying something new never throws your progress away. It costs that level-up.
function swapItem(k, idx) { return (k === 'w' ? G.inv.w : G.inv.p)[idx]; }
// the level a power would come in at if it replaced this one
function swapLevel(k, it, nid) {
  const D = k === 'w' ? WEAPONS : PASSIVES, d = D[it.id], nd = D[nid];
  const full = d.evolved ? true : it.lv >= d.max, over = d.evolved ? it.lv - 1 : Math.max(0, it.lv - d.max);
  return full ? nd.max + over : Math.min(it.lv, nd.max);
}
// what this power could be swapped for: up to three you don't have, of the same kind
function swapOptions(k, idx) {
  const it = swapItem(k, idx), inv = G.inv, pool = [];
  if (!it) return [];
  if (k === 'w') {
    const own = new Set(inv.w.map((w) => w.id));
    for (const w of inv.w) { const d = WEAPONS[w.id]; if (d.from) own.add(d.from); }   // an evolved weapon counts as its base
    for (const id of BASE_WEAPONS) if (!own.has(id) && !G.banished.has(id)) pool.push(id);
    const ra = REALM_ABIL[G.land];
    if (ra && !own.has(ra) && !G.banished.has(ra)) pool.push(ra);
  } else {
    const own = new Set(inv.p.map((p) => p.id)), elfy = G.elves.length > 0 || G.groves.some((g) => g.stage >= 4);
    for (const id of Object.keys(PASSIVES)) if (!own.has(id) && !G.banished.has(id) && !(PASSIVES[id].elf && !elfy)) pool.push(id);
  }
  const out = [];
  while (out.length < 3 && pool.length) { const i = Math.floor(rnd() * pool.length); out.push({ id: pool[i], lv: swapLevel(k, it, pool[i]) }); pool.splice(i, 1); }
  return out;
}
// a Unique that belongs to this weapon: it sleeps while you don't hold the weapon
function swapUnique(k, it) {
  if (k !== 'w') return null;
  for (const id of UNIQUE_KEYS) if (hasUnique(id) && UNIQUES[id].line && UNIQUES[id].line.includes(it.id)) return UNIQUES[id].name;
  return null;
}
function swapPower(k, idx, nid) {
  const list = k === 'w' ? G.inv.w : G.inv.p, it = list[idx], D = k === 'w' ? WEAPONS : PASSIVES;
  if (!it || !D[nid] || list.some((q) => q.id === nid)) return false;
  const lv = swapLevel(k, it, nid);
  list[idx] = k === 'w' ? { id: nid, lv, cd: 0.3 } : { id: nid, lv };
  if (k === 'w' && it.awk) list[idx].awk = it.awk;   // an Awakening stays with the slot
  if (k === 'w') awkSync();
  if (k === 'w') {   // what the old weapon left in the world goes with it
    for (let i = G.owls.length - 1; i >= 0; i--) if (G.owls[i].w === it) G.owls.splice(i, 1);
    for (let i = G.sentries.length - 1; i >= 0; i--) if (G.sentries[i].w === it) G.sentries.splice(i, 1);
  }
  if (G.run) G.run.swaps = (G.run.swaps || 0) + 1;
  computeStats();
  return true;
}
