// ---------- One loop: the screens (Dec 14, 2026) ----------
// The Den screen has two faces now: "What you carry tonight" (a list, nothing to buy) and "Carve this totem" (the old
// upgrade list, opened at a totem in the Moonwell grove). loopUiInit() runs once, just before the game boots.
function loopUiInit() {
  Object.assign(UI, {
    den() {
      const L = carryList();
      $('#denTitle').textContent = 'What you carry tonight';
      $('#denHint').textContent = 'Everything that goes with you into the night, and where it comes from.';
      $('#denWallet').hidden = true;
      $('#shop').className = 'carry';
      $('#shop').innerHTML = L.map((S) => `<section class="csec"><h3>${esc(S.head)}${S.note ? ` <em>${esc(S.note)}</em>` : ''}</h3>${S.rows.length ? `<ul>${S.rows.map((r) => `<li>${iconImg(r.icon, 'ico sm')}<b>${esc(r.name)}</b>${r.text ? `<span>${esc(r.text)}</span>` : ''}</li>`).join('')}</ul>` : `<p class="hint small">${esc(S.none)}</p>`}</section>`).join('');
      this.show('den');
    },
    carve(i) {
      const W = wg(), t = W.totems[i]; if (!t) return;
      this.carveI = i;
      $('#denTitle').textContent = t.b ? 'Carve this totem again' : 'Carve this totem';
      $('#denHint').textContent = boonsFull() && !t.b ? 'Every boon is at its fullest. This totem still pushes back the gloom.' : 'Choose the boon this totem carries into every night. You can carve it again whenever you like.';
      $('#denWallet').hidden = false; $('#dPetals').textContent = `Totem ${i + 1} of ${W.totems.length}`;
      $('#shop').className = 'sgrid';
      $('#shop').innerHTML = SHOP.map((it) => {
        const r = boonLv(it.id), cur = t.b === it.id, full = r >= it.max && !cur;
        const pips = Array.from({ length: it.max }, (_, n) => `<i class="${n < r ? 'f' : ''}"></i>`).join('');
        return `<button class="shopi${cur ? ' cur' : full ? ' max' : ' can'}" data-act="carve" data-id="${it.id}" ${full ? 'aria-disabled="true"' : ''}${cur ? ' data-focus' : ''}>
          ${iconImg(boonIcon(it.id), 'ico')}<span class="sn">${esc(it.name)}</span><span class="pips">${pips}</span><span class="sd">${esc(it.desc)}</span>
          <span class="cost">${cur ? 'On this totem' : full ? 'Full' : 'Carve'}</span></button>`;
      }).join('');
      this.show('den');
    },
  });
}
// the campfire's lower half: tonight's meal, the dishes you can serve, and the recipe book with each dish's boon
function kitchenMealHTML() {
  const s = sanct(), T = s.treats || {}, m = mealNow(), owned = RECIPE_KEYS.filter((k) => T[k] > 0), seen = s.tasteSeen || {};
  const base = (k) => BUFF_TXT[MEALS[k][0]](MEALS[k][1]);
  let html = `<h3 class="ksub">Tonight's meal</h3><p class="kmeal${m ? ' on' : ''}">${m ? `${iconImg('treat_' + m.k, 'ico sm')}<b>${esc(RECIPES[m.k].name)}</b> · ${m.n ? m.n + ' at the table' : 'eaten alone'} · <b>${esc(mealText(m))}</b> for your next night` : `Nothing served yet. Serve a dish and it gives you a boon for your next night, stronger for every friend at the table. ${mealSeats()} seats · ${s.residents.length} friend${s.residents.length === 1 ? '' : 's'} at home.`}</p>`;
  html += `<h3 class="ksub">Your dishes</h3>` + (owned.length ? `<div class="ktgrid dishes">${owned.map((k) => {
    const P = mealPlan(k), lovers = Object.keys(seen).filter((x) => x.endsWith(':' + k) && seen[x] === 2).map((x) => x.split(':')[0]).map(kindPlural);
    return `<button class="ktreat serve" data-act="kServe" data-id="${k}">${iconImg('treat_' + k)}<b>${esc(RECIPES[k].name)} × ${T[k]}</b><span>${esc(mealText(P))} with ${P.n} at the table${lovers.length ? ' · loved by ' + esc(lovers.join(', ')) : ''}</span><em>Serve tonight</em></button>`;
  }).join('')}</div>` : '<p class="hint small">No dishes yet. Every grove you grow in the night lets you forage ingredients, and the Garden Grove grows more.</p>');
  return html;
}
function kitchenBookHTML() {
  const s = sanct(), base = (k) => BUFF_TXT[MEALS[k][0]](MEALS[k][1]);
  let html = '';
  html += `<h3 class="ksub">Recipe book · ${Object.keys(s.recipes || {}).length} of ${RECIPE_KEYS.length}</h3><div class="ktgrid">${RECIPE_KEYS.map((k) => { const R = RECIPES[k], kn = (s.recipes || {})[k]; return `<div class="ktreat${kn ? '' : ' lost'}">${iconImg(kn ? 'treat_' + k : 'request')}<b>${kn ? esc(R.name) : '???'}</b><span>${kn ? esc((R.a ? INGR[R.a].name + ' + ' + INGR[R.b].name : 'Any other pair') + ' · ' + base(k) + ' or more') : 'Try new pairs'}</span></div>`; }).join('')}</div>`;
  return html;
}
