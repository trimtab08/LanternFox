// ---------- the quest board: daily and weekly tasks, and Moonwell totems (Dec 12, 2026) ----------
// Ben: "I'd like to add the ability to get totems for your sanctuary through the quest board. And the quest board should
// have daily and weekly tasks that keep the progression moving."
// Three tasks a day and three a week, drawn from a pool by the date (the same day always shows the same three). Each pays
// moonpetals when you claim it at the board. Claiming all three of a day pays one Moonwell totem; every weekly task pays
// one too. Progress is counted from the save's own lifetime counters (the value when the task was posted is its start),
// or, for "in one night" tasks, from the best night since it was posted.
const TASKS = {
  // ---- daily
  d_night: { p: 'd', name: 'Into the night', desc: (g) => `Play ${g > 1 ? g + ' nights' : 'a night'}`, goal: 1, stat: 'runs', pay: 60 },
  d_kills: { p: 'd', name: 'Gloom sweeper', desc: (g) => `Defeat ${fmtNum(g)} gloom`, goal: 500, stat: 'kills', pay: 80 },
  d_loops: { p: 'd', name: 'Light the way', desc: (g) => `Close ${g} loops of light`, goal: 20, stat: 'blooms', pay: 70 },
  d_perfect: { p: 'd', name: 'Round and round', desc: (g) => `Draw ${g} perfect loops`, goal: 3, stat: 'perfects', pay: 90 },
  d_dawn: { p: 'd', name: 'Daybreak', desc: () => 'Bring the dawn', goal: 1, stat: 'wins', pay: 120 },
  d_grow: { p: 'd', name: 'Bigger', desc: () => 'Grow bigger at dawn', goal: 1, stat: 'grows', pay: 140 },
  d_trees: { p: 'd', name: 'Green fingers', desc: (g) => `Grow ${g} trees`, goal: 120, stat: 'trees', pay: 80 },
  d_safe: { p: 'd', name: 'Safe and sound', desc: (g) => `Bring ${g} animals safely through a night`, goal: 4, stat: 'saved', pay: 80 },
  d_boss: { p: 'd', name: 'Big game', desc: (g) => `Defeat ${g} bosses`, goal: 2, val: (s) => (s.hollowKills || 0) + (s.motherKills || 0), pay: 110 },
  d_chest: { p: 'd', name: 'Treasure', desc: (g) => `Open ${g} chests`, goal: 3, stat: 'chests', pay: 70 },
  d_card: { p: 'd', name: 'A wild night', desc: () => 'Win a Wild Card', goal: 1, stat: 'cardsWon', pay: 100 },
  d_totem: { p: 'd', name: 'Push it back', desc: (g) => `Place ${g} totems in the night`, goal: 3, stat: 'totemsAll', pay: 80 },
  d_level: { p: 'd', name: 'Bright lantern', desc: (g) => `Reach level ${g} in one night`, goal: 30, max: 'level', pay: 90 },
  d_forest: { p: 'd', name: 'A good patch', desc: (g) => `Grow ${fmtNum(g)} m² of forest in one round`, goal: 2500, max: 'm2', pay: 110 },
  d_pet: { p: 'd', name: 'Friendly', desc: (g) => `Pet ${g} animals at home`, goal: 3, stat: 'pets', pay: 50, home: 1 },
  d_cook: { p: 'd', name: 'Camp cook', desc: (g) => `Cook ${g} helpings at the campfire`, goal: 2, stat: 'cooked', pay: 60, home: 1, ok: () => areaOpen('picnic') },
  d_crop: { p: 'd', name: 'Harvest', desc: (g) => `Harvest ${g} crops`, goal: 5, stat: 'harvested', pay: 60, home: 1, ok: () => areaOpen('garden') },
  // ---- weekly
  w_nights: { p: 'w', name: 'Night after night', desc: (g) => `Play ${g} nights`, goal: 7, stat: 'runs', pay: 350 },
  w_dawns: { p: 'w', name: 'Dawn bringer', desc: (g) => `Bring the dawn ${g} times`, goal: 5, stat: 'wins', pay: 450 },
  w_kills: { p: 'w', name: 'The long sweep', desc: (g) => `Defeat ${fmtNum(g)} gloom`, goal: 8000, stat: 'kills', pay: 400 },
  w_grows: { p: 'w', name: 'Bigger and bigger', desc: (g) => `Grow bigger ${g} times`, goal: 4, stat: 'grows', pay: 450 },
  w_boss: { p: 'w', name: 'Boss hunter', desc: (g) => `Defeat ${g} bosses`, goal: 12, val: (s) => (s.hollowKills || 0) + (s.motherKills || 0), pay: 400 },
  w_loops: { p: 'w', name: 'A hundred lights', desc: (g) => `Close ${g} loops of light`, goal: 150, stat: 'blooms', pay: 350 },
  w_safe: { p: 'w', name: 'Shepherd', desc: (g) => `Bring ${g} animals safely through the night`, goal: 25, stat: 'saved', pay: 350 },
  w_cards: { p: 'w', name: 'Card shark', desc: (g) => `Win ${g} Wild Cards`, goal: 5, stat: 'cardsWon', pay: 400 },
  w_size: { p: 'w', name: 'A province of green', desc: () => 'Reach Province size in one night', goal: 2, max: 'scale', pay: 500 },
  w_daily: { p: 'w', name: 'Regular', desc: (g) => `Claim ${g} daily tasks`, goal: 10, stat: 'dailyDone', pay: 400 },
};
const TASK_N = 3, TASK_DAY_MS = 86400000;
function taskNow() { return G.taskNow || Date.now(); }
function taskKeys(t) {   // the local day, and the Monday that starts its week
  const d = new Date(t), pad = (n) => String(n).padStart(2, '0'), key = (q) => `${q.getFullYear()}-${pad(q.getMonth() + 1)}-${pad(q.getDate())}`;
  const mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  const nextDay = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(), nextWeek = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 7).getTime();
  return { day: key(d), week: key(mon), dayLeft: nextDay - t, weekLeft: nextWeek - t };
}
function taskHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function taskVal(def) { const s = Save.d.stats; return def.val ? def.val(s) : s[def.stat] || 0; }
function taskRoll(period, key) {
  const R = mkRng(taskHash(period + key)), pool = Object.keys(TASKS).filter((id) => TASKS[id].p === period && (!TASKS[id].ok || TASKS[id].ok())), out = [];
  let home = 0;
  while (out.length < TASK_N && pool.length) {
    const id = pool.splice(Math.floor(R() * pool.length), 1)[0], def = TASKS[id];
    if (def.home && (home || out.length === 0)) continue;   // at most one at-home task a day, and never the first
    if (def.home) home++;
    out.push({ id, b: def.max ? 0 : taskVal(def), m: 0, c: 0 });
  }
  return out;
}
// the board as it stands now: rolls new tasks when the day or the week has turned
function tasks() {
  const d = Save.d, K = taskKeys(taskNow());
  let T = d.tasks; if (!T || typeof T !== 'object') T = d.tasks = { dk: '', d: [], wk: '', w: [], bonus: 0 };
  let ch = false;
  if (T.dk !== K.day) { T.dk = K.day; T.d = taskRoll('d', K.day); T.bonus = 0; ch = true; }
  if (T.wk !== K.week) { T.wk = K.week; T.w = taskRoll('w', K.week); ch = true; }
  if (ch) Save.write();
  return T;
}
function taskProg(t) { const def = TASKS[t.id]; if (!def) return 0; return Math.max(0, Math.min(def.goal, def.max ? t.m || 0 : taskVal(def) - (t.b || 0))); }
const taskDone = (t) => !!TASKS[t.id] && taskProg(t) >= TASKS[t.id].goal;
function taskList() { const T = tasks(); return { T, day: T.d, week: T.w, keys: taskKeys(taskNow()) }; }
function tasksReady() { const T = tasks(); let n = 0; for (const t of T.d.concat(T.w)) if (!t.c && taskDone(t)) n++; return n; }
// "in one night" tasks: the best since they were posted
function tasksNight(vals) { const T = tasks(); for (const t of T.d.concat(T.w)) { const def = TASKS[t.id]; if (def && def.max && vals[def.max] > (t.m || 0)) t.m = vals[def.max]; } }
function taskTotems() { return Save.d.stats.wgTask || 0; }
function taskClaim(period, i) {
  const T = tasks(), t = (period === 'w' ? T.w : T.d)[i], def = t && TASKS[t.id], d = Save.d, s = d.stats;
  if (!def || t.c || !taskDone(t)) return null;
  t.c = 1; d.petals += def.pay; d.totalPetals += def.pay;
  const out = { petals: def.pay, totems: 0, bonus: false };
  if (period === 'w') { s.wgTask = (s.wgTask || 0) + 1; giveSeeds(1); out.totems++; }
  else {
    s.dailyDone = (s.dailyDone || 0) + 1;
    if (!T.bonus && T.d.length && T.d.every((q) => q.c)) { T.bonus = 1; s.wgTask = (s.wgTask || 0) + 1; giveSeeds(1); out.totems++; out.bonus = true; }   // all three of the day: a Heartseed
  }
  Save.write();
  return out;
}
function taskLeft(ms) { const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60; return h >= 48 ? Math.ceil(ms / TASK_DAY_MS) + ' days' : h >= 1 ? `${h} h ${m} min` : `${Math.max(1, m)} min`; }
