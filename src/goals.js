// Goals on screen: what a fight asks of you, how it is going, and the reward cards you choose from when you manage it.
const GOAL = { swift: ['hour', n => `Win by turn ${n}`], hale: ['heal', n => `Never drop below ${n} health`], weak: ['might', n => `Hit weak spots ${n} times`], fresh: ['fresh', n => `Cast ${n} new spells`], crown: ['crownOf', () => 'Finish with a big move'], blow: ['dmg', n => `Deal ${n} in one go`] };
const goalWords = g => GOAL[g.k][1](g.n);
const goalLine = g => `<span class="wants">${ico(GOAL[g.k][0])}<span>${goalWords(g)}</span>${ico('chest')}</span>`;
function goalHTML(run) {
  const b = run.battle, g = b.goal, st = goalState(run), now = goalNow(b), pips = (n, f) => `<span class="gp">${Array.from({ length: n }, (_, i) => `<i class="${f(i)}"></i>`).join('')}</span>`;
  const how = g.k === 'swift' ? pips(g.n, i => i + 1 < b.turn ? 'gone' : i + 1 === b.turn ? 'now' : '') : g.k === 'fresh' || g.k === 'weak' ? pips(g.n, i => i < now ? 'on' : '') : g.k === 'blow' && now ? `<span class="soFar">${Math.min(now, g.n)}</span>` : '';
  return `${ico(GOAL[g.k][0], 'gi')}<span class="gw">${goalWords(g)}</span>${how}${ico(st === 'met' ? 'chestOpen' : 'chest', 'gc')}`;
}
function syncGoal() { // the chip in a fight. It lights up when you manage it, and breaks when you no longer can
  const run = P.run, b = run && run.battle, e = $('#goal'); if (!b || !b.goal || !e) return; const st = goalState(run), was = e.dataset.st, said = { open: 'Do this and you choose a reward after the fight.', met: 'Done. You choose a reward after the fight.', lost: 'Too late for this one. You still get experience and stardust.' }[st];
  e.innerHTML = goalHTML(run); e.dataset.st = st; e.dataset.tipText = `${goalWords(b.goal)}. ${said}`; if (was && was !== st) { kick(e, st === 'met' ? 'won' : 'broke', 900); st === 'met' ? SND.ready() : SND.blocked(); }
  const m = $('#me .bar'); if (b.goal.k === 'hale' && m) { let u = $('.notch', m); if (!u) { u = document.createElement('u'); u.className = 'notch'; m.append(u); } u.style.left = b.goal.n / maxHp(P) * 100 + '%'; u.classList.toggle('lost', st === 'lost'); }
}
// ---------- reward cards ----------
const offerCard = (a, o) => `<button class="offer ${o.cls || ''}" data-a="${a}" ${o.h === undefined ? '' : `data-h="${o.h}"`} style="--c:${o.c || '#ffe0a0'};--i:${o.i}"><span class="tArt">${o.art}</span><b>${o.n}</b>${o.foot ? `<span class="tFoot">${o.foot}</span>` : ''}<p>${o.t}</p></button>`;
// "a Thundercrag rune" means little until you have learned the names, so the runes themselves are shown
const modRunes = m => Object.keys(m).map(k => REGIONS[k] ? `Spells with ${tyTag(k)} runes are ${m[k]}% stronger` : modText({ [k]: m[k] }).slice(0, -1)).join('. ') + '.';
const gemOf = id => { const f = Object.keys(TRINKETS[id].m).find(k => REGIONS[k]), r = f && (P.run.team.flatMap(t => beast(t.id).runes).find(x => RUNES[x].f === f) || RUNE_IDS.find(x => RUNES[x].f === f)); return r ? glyph(r) : ico(trinkIcon(id)); };
function trinketCard(id, a, i, h) { // the colour is the region it belongs to, and the beasts on the card are the ones that can use it
  const T = TRINKETS[id], home = homeOf(id), us = usersOf(P.run, id), foot = us && us.length ? us.slice(0, 3).map(t => fig(t, 160)).join('') : ''; return offerCard(a, { i, h, c: home ? REGIONS[home].c : '#ffe0a0', art: `<i class="gem">${gemOf(id)}</i>`, n: T.n, t: modRunes(T.m), foot });
}
// something to wear: what it looks like, and what it does
const pieceCard = (id, a, i, h, foot = '') => offerCard(a, { i, h, cls: 'tWear', c: '#ff9fc4', art: wearPic(id), n: CLOTHES[id].n, t: perkOf(id) + (P.run ? ' To put on at home.' : ''), foot });
const thingCard = (id, a, i, h) => (CLOTHES[id] ? pieceCard : trinketCard)(id, a, i, h);
const trinketCards = (ids, a) => `<div class="offers">${ids.map((t, i) => thingCard(t, a + ':' + i, i)).join('')}</div>`;
const spoilCards = r => `<div class="offers">${r.spoils.map((s, i) => { const run = P.run, a = 'spoil:' + i; if (s.k === 'trinket') return trinketCard(s.id, a, i);
  if (s.k === 'sharpen') { const t = run.team[s.i]; return offerCard(a, { i, cls: 'tTrain', c: RUNES[beast(t.id).runes[0]].c, art: fig(t, 260), n: 'Train ' + esc(callOf(t)), t: 'Its runes and its big move hit harder.', foot: `<span class="lvUp">${t.lv}${ico('might')}${t.lv + 1}</span>` }); }
  const mx = maxHp(P), to = Math.min(mx, run.hp + s.n); return offerCard(a, { i, cls: 'tHeal', c: '#8ff0a8', art: `<i class="gem">${ico('heal')}</i>`, n: 'Catch your breath', t: `Heal ${to - run.hp} health.`, foot: `<span class="hpTo"><i style="width:${to / mx * 100}%"></i><u style="width:${run.hp / mx * 100}%"></u></span>` }); }).join('')}</div>`;
async function take(i, f) { if (U.busy) return; U.busy = true; const c = $$('.offers .offer'); c.forEach((e, j) => e.classList.add(j === i ? 'taken' : 'left')); await wait(420); const was = maxHp(P); f(); if (P.run && maxHp(P) > was && $('.pack .hp')) { setHp($('.pack .hp'), P.run.hp, maxHp(P)); kick($('.pack .bar'), 'leap'); SND.heal(); await wait(900); } U.busy = false; show(); }
const goalDone = g => g ? `<p class="goalDone">${ico(GOAL[g.k][0])}<span>${goalWords(g)}</span>${ico('chestOpen')}</p>` : '';
// what a fight gave you when its goal was missed: a line on the next screen, and nothing to press
const gainLine = r => r ? `<p class="gains"><span>${ico('fresh')}<b data-up="${r.xp}">+${r.xp}</b></span><span>${ico('marrow')}<b data-up="${r.marrow}">+${r.marrow}</b></span>${r.healed ? `<span class="good">${ico('heal')}<b data-up="${r.healed}">+${r.healed}</b></span>` : ''}${r.up ? `<span class="lvl">Level ${P.level}</span>` : ''}${r.goal ? `<span class="missed">${ico('chest')}<s>${goalWords(r.goal)}</s></span>` : ''}</p>` : '';
