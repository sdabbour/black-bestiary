// How setting things off, habits, huge blows, gifts and cleared lands look and read. The rules are in clash.js.
const cutOn = (f, runes) => runes && runes.length ? habitCut(P, f, runes.length, f.slipAt !== P.run.battle.turn) : 1;
// the beast as the spell itself will find it, once whatever it sets off has gone
function afterSet(f, runes) { if (!f) return f; const g = { ...f }; for (const s of setsOff(f, runes || [])) { g[SETOFF[s.id].on] = gifted(P, 'lampmoth') ? s.n >> 1 : 0; if (SETOFF[s.id].on === 'drowse') g.nap = false; g.cracked += SETOFF[s.id].crack || 0; } return g; }
const setHit = (f, runes) => setsOff(f, runes || []).reduce((n, s) => n + s.hit, 0);
const offChips = (f, runes) => setsOff(f, runes).map(s => { const S = SETOFF[s.id]; return `<span class="chip s-off s-${S.on}" data-tip-text="${S.t}">${ico(S.on)}<b class="n">${S.n} ${s.hit}</b></span>`; }).join('');
const habitChips = f => habitsIn(P, f.id).map(h => `<span class="ty hb" data-tip-text="${HABITS[h].n}. ${HABITS[h].t}">${ico(HABITS[h].i)}<b>${HABITS[h].n}</b></span>`).join('');
// what a beast's habit does to the spell in your hand
function habitSays(f, runes) {
  if (!f) return ''; const n = runes.length, o = []; if (hasHabit(P, f, 'hide') && n === 1) o.push(['hide', 'Half']); else if (hasHabit(P, f, 'quick') && f.slipAt !== P.run.battle.turn) o.push(['quick', 'Half']);
  if (hasHabit(P, f, 'touchy') && n > 2) o.push(['touchy', `Snaps back ${Math.round(f.P * SNAP)}`]); return o.map(([h, t]) => `<span class="chip s-warn" data-tip-text="${HABITS[h].n}. ${HABITS[h].t}">${ico(HABITS[h].i)}<b class="n">${t}</b></span>`).join('');
}
// one line of help: a huge blow on its way, or a habit you have hardly met
function clashCoach() {
  const b = P.run.battle, big = b.foes.find(f => !f.dead && !f.nap && isBig(f)); if (big) { const w = weakOf(big.id); return `A huge blow is coming. Stop it with a ${tyTag(w)} rune, or by setting something off.`; }
  if (b.turn > 1) return ''; const f = b.foes[U.target], h = f && habitsIn(P, f.id).find(h => (P.tips['h:' + h] || 0) < 3); return h ? `<b>${HABITS[h].n}.</b> ${HABITS[h].t}` : '';
}
function meetHabits() { const b = P.run.battle; for (const h of new Set(b.foes.flatMap(f => habitsIn(P, f.id)))) P.tips['h:' + h] = (P.tips['h:' + h] || 0) + 1; }
const floatOver = (F, text, cls, at = .2) => { const B = $('.body', F).getBoundingClientRect(), d = document.createElement('div'); d.className = 'float ' + cls; d.textContent = text; toFx(d); const half = d.offsetWidth / 2 + 8, under = $('.plate', F), low = under ? under.getBoundingClientRect().bottom + 34 : 0; d.style.left = Math.max(half, Math.min(innerWidth - half, B.left + B.width / 2)) + 'px'; d.style.top = Math.max(low, B.top + B.height * at) + 'px'; setTimeout(() => d.remove(), 1100); };
// the parts of a fight that are new here, played when they happen
const CLASH = {
  async setoff(e, F) {
    const S = SETOFF[e.id], a = LIVE.on && LIVE.foe(e.to), c = RUNES[S.r].c; F && F.style.setProperty('--off', c); SND.burst(S.r); if (a) { HITS[S.r](FX, LIVE.spot(a), 1.7, c); const s = LIVE.spot(a); FX.ring(s.x, s.y, s.r * .3, s.r * 2.2, c, { life: .6, w: 8 }); } kick($('.stage'), 'flashy', 260); navigator.vibrate && navigator.vibrate([12, 30, 24]); syncAils();
    if (e.isNew) { SND.fresh(); await banner(`<b>${S.n}</b><small>${S.t}</small>`, 'fresh hold', 2100); } else { floatOver(F, S.n + '!', 'weak'); await wait(220); }
  },
  async break(e, F) { const f = P.run.battle && P.run.battle.foes[e.to]; if (f) $('.intent', F).innerHTML = intentHTML(f); SND.blocked(); LIVE.on && LIVE.play(LIVE.foe(e.to), 'hurt', { amp: 1.3 }); kick($('.stage'), 'quake', 500); floatOver(F, 'Stopped!', 'weak stopped', .42); navigator.vibrate && navigator.vibrate([30, 40, 30]); await wait(420); },
  async snap(e, F) { if (LIVE.on) { const a = LIVE.foe(e.to), v = LIVE.mates[0]; VOX.say(a.id, 'strike', LIVE.ear(a)); LIVE.victim = v; await LIVE.strikeOut(a, v); } else { kick(F, 'lunge', 420); await wait(260); } }
};

// ---------- gifts and lands ----------
const giftCards = ids => `<div class="offers">${ids.map((g, i) => offerCard('gift:' + g, { i, cls: 'tGift', c: RUNES[GIFTS[g].r].c, art: `<i class="gem">${glyph(GIFTS[g].r)}</i>`, n: GIFTS[g].n, t: GIFTS[g].t })).join('')}</div>`;
const giftTags = run => (run.gifts || []).map(g => `<span class="trk gift" style="--c:${RUNES[GIFTS[g].r].c}" data-tip-text="${GIFTS[g].n}. ${GIFTS[g].t}">${glyph(GIFTS[g].r)} ${GIFTS[g].n}</span>`).join('');
const the = s => s.replace(/^The /, 'the ');
// the slider at home: four stops, and one line that says what the one you are on means
const hardSlide = () => { const h = chosen(P); return `<div class="hard h${h}"><input type="range" id="hard" aria-label="Difficulty" min="0" max="${LEVELS.length - 1}" step="1" value="${h}" aria-valuetext="${LEVELS[h].n}"><div class="stops" aria-hidden="true">${LEVELS.map((l, i) => `<button data-a="hard:${i}" tabindex="-1" class="${i === h ? 'on' : ''}">${l.n}</button>`).join('')}</div><p id="hardT" role="status">${LEVELS[h].t}</p></div>`; };
function setHard(i) { P.hard = +i; save(); const e = $('.hard'), l = LEVELS[P.hard]; if (!e) return; e.className = 'hard h' + P.hard; $('#hardT').textContent = l.t; const s = $('#hard'); s.value = P.hard; s.setAttribute('aria-valuetext', l.n); $$('.stops button', e).forEach((b, j) => b.classList.toggle('on', j === P.hard)); }
// the three lands of a journey: the ones behind you in their own colors
const journeyRow = run => `<div class="journey" role="img" aria-label="${run.done.length + (run.phase === 'reward' ? 1 : 0)} of 3 lands cleared">${[0, 1, 2].map(i => { const r = run.done[i] || (i === run.done.length && run.phase === 'reward' ? run.region : null); return r ? `<span class="on" style="--c:${REGIONS[r].c};background-image:url(${scenePic(r, 1, 1)})">${ico('ty_' + r)}</span>` : '<span></span>'; }).join('')}</div>`;
const landSays = r => { const n = landOf(P, r); return n < 0 ? 'Not cleared yet' : `Cleared on ${LEVELS[n].n}`; };
const landTiles = () => { const done = Object.keys(REGIONS).filter(r => landOf(P, r) >= 0).length; return `<h2>Lands <small>${done} of 6 cleared</small></h2><div class="lands">${Object.keys(REGIONS).map(r => `<div class="land ${landOf(P, r) < 0 ? 'shut' : ''}" style="--c:${REGIONS[r].c};background-image:url(${scenePic(r, 1, 1)})"><span><b>${REGIONS[r].n}</b><small>${landSays(r)}</small></span></div>`).join('')}</div>`; };
function clearedView(r, run) {
  const last = run.regionNo > 1, best = r.first ? 'This land stays on your map for good.' : r.harder ? `The hardest you have cleared this land on yet: ${levelOf(run).n}.` : ''; return `<div class="center story cleared">${journeyRow(run)}<h1 class="wonT">You cleared ${the(REGIONS[run.region].n)}</h1><p class="lead">${friendly(run) ? `A good match. ${ELDERS[r.elder].name} bows to you.` : r.elder === LAST_ELDER && isHelped(P, r.elder) ? 'All the stars are back.' : isHelped(P, r.elder) ? `${ELDERS[r.elder].name} can rest now, and its stars are back in the sky.` : `${ELDERS[r.elder].name} is beaten, but its stars got away, and nothing here has changed. Come back and try again: more of them will stay lit.`} ${best}</p>
    <p class="gains haulUp"><span>${ico('fresh')}<b data-up="${r.xp}">+${r.xp}</b> experience</span><span>${ico('marrow')}<b data-up="${r.marrow}">+${r.marrow}</b> stardust</span></p>${r.up ? `<p class="lvlUp">Level ${P.level}! <small>A talent point is waiting at home.</small></p>` : ''}
    <p class="relicLine">${ico('trinket')}<span><b>${RELICS[r.elder].n}</b>${r.rank > 1 ? `, now rank ${r.rank}` : ''}. ${modText(RELICS[r.elder].m, r.rank)} Yours for good.</span></p>${pendingCards()}
    ${run.pending.length ? '' : last ? btn('home', 'Go home', 'big') : `<h2>Choose a gift</h2><p class="lead">It changes the rules for the rest of this journey.</p>${giftCards(r.gifts)}`}</div>`;
}
const SET_WORD = { burn: 'burn', chill: 'chill', poison: 'poison', drowse: 'sleepiness' };
const setSum = (S, n = 10) => `${n} ${SET_WORD[S.on]} becomes <b>${Math.round(n * S.x)}</b> damage${S.all ? ' to every foe' : ''}${S.guard ? ` and a shield of <b>${Math.round(n * S.guard)}</b>` : ''}.`;
const setGuide = () => `<div class="wheelT offT">${Object.keys(SETOFF).map(id => { const S = SETOFF[id], k = (P && P.sets || {})[id]; return `<div class="${k ? 'did' : ''}">${chip(S.on, true)}<i>+</i>${tyTag(S.by)}<small><b>${S.n}.</b> ${S.t} ${setSum(S)}</small></div>`; }).join('')}</div>`;
// Joining runes, shown with runes of your own: what each one does alone, and what they are together
function joinGuide() {
  const own = P ? [...new Set((P.run ? P.run.team : P.bonded).flatMap(t => beast(t.id).runes))] : [], rs = [...own, 'ember', 'gale', 'stone'].filter((r, i, a) => a.indexOf(r) === i).slice(0, 3), row = (k, t) => { const e = {}; const sp = spellOf(rs.slice(0, k)); addEff(e, sp.base); for (const x in e) e[x] = FLAT.has(x) ? Math.round(e[x]) : Math.max(1, Math.round(e[x] * [1, 1.1, 1.2][k - 1])); return `<div><span class="dots">${rs.slice(0, k).map(runeDot).join('<i>+</i>')}</span><b>${['One rune', 'Two runes: +10%', 'Three runes: +20%'][k - 1]}</b><span class="chips">${effChips(e)}${k > 1 ? surprise(sp.bonus) : ''}</span><small>${t}</small></div>`; };
  return `<div class="joinT">${row(1, 'It does what the picture on it says.')}${row(2, 'Both effects in one spell, a little stronger, and something extra that only this pair does.')}${row(3, 'All three effects, stronger still, and an extra from every pair in it. It uses up all your runes for the turn.')}</div>`;
}
const comboGuide = () => `<h3>1. Join runes</h3><p>Draw a line through two or three runes and they become one spell.</p>${joinGuide()}<ul class="notes"><li><b>New spell: +25%</b> the first time you ever cast it.</li><li><b>Same spell again: weaker</b> each time in a fight, down to half. Mix them up.</li><li><b>Weak spot: +50%</b> if any rune in it has the ${ico('might')} arrow.</li></ul><h3>2. Set things off</h3><p>Burn, chill, poison and sleepiness stay on a beast. A later spell with the right type of rune uses up all of it at once, for a big hit. The rune that will do it shows a small sign.</p>${setGuide()}`;
const habitGuide = () => `<div class="how">${Object.values(HABITS).map(h => `<div>${ico(h.i)}<span><b>${h.n}</b><p>${h.t}</p></span></div>`).join('')}</div>`;
