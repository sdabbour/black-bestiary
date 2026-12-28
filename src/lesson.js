// The first fight teaches the game by doing it, one thing at a time: throw a rune, join two, guard, hit the weak spot, use a big move, set a burn off.
// It is a real fight in a real run. Only the runes you hold are chosen, and the beast cannot fall before you have tried everything.
const LESSON_FOE = 'mosskin';
const LESSON = [null,
  ['Drag this rune onto the beast.', 'Again. Put your finger on a rune and drag it up to the beast.'],
  ['Now join two. Draw a line through both, then drag up.', 'That was one rune. Draw through two of them before you drag up.'],
  ['Here it comes! Tap when the white ring meets the shield.', ''],
  ['', ''],
  ['', ''],
  ['It is burning. Throw the Gale rune: Sky fans a burn.', 'Try the Gale rune, the one with the flame on it.']];
const TEACH = {
  cast: null, moved: null, again: false,
  on() { const b = P && P.run && P.run.phase === 'battle' && P.run.battle; return b && b.lesson ? b : null; },
  // the rune the beast breathes at you when you are taught to guard
  shows() { const b = this.on(); if (!b || b.lesson !== 3) return null; const R = beast(b.foes[0].id).runes; return R.find(r => STREAM[r]) || R[0]; },
  // always the same fight: your first beast against the same bear, in the same place. (Someone practicing without that first beast meets one that theirs is strong against.)
  begin() {
    const run = P.run, mine = new Set(run.team.map(t => t.id)), homes = shuffle(run, Object.keys(REGIONS).filter(r => run.team.some(t => typeOf(t.id) === WEAK[r]))), own = mine.has(FIRST), at = own ? BEASTS[LESSON_FOE].region : homes.find(r => run.regions.includes(r)) || homes[0]; enterRegion(P, at);
    const id = own ? LESSON_FOE : pick(run, BEAST_IDS.filter(i => BEASTS[i].region === at && BEASTS[i].rarity === 'common' && !mine.has(i))); run.choices = [{ t: 'hunt', foes: [id], goal: null, lesson: 1 }]; choosePath(P, 0); const b = run.battle, f = b.foes[0]; b.goal = run.node.goal = null; f.max = f.hp = 74; f.P = 11; f.pattern = ['bite']; f.step = 0; f.intent = { mv: 'bite' }; this.go(1);
  },
  tutor() { const b = P.run.battle, w = weakOf(b.foes[0].id); return P.run.team.find(t => typeOf(t.id) === w); },
  // can somebody here fan a burn? Your first beast can
  fans() { return P.run.team.some(t => beast(t.id).runes.some(r => RUNES[r].f === 'sky')); },
  // which three runes you hold for each step
  deal(n) {
    const b = P.run.battle, f = b.foes[0], all = [...b.hand, ...b.pile, ...b.discard].sort((x, y) => x.u - y.u), hot = h => strikesWeak(f.id, [h.r]), hits = h => /[dGHSma]/.test(RUNES[h.r].e.replace(/\d|\s/g, '')) ? 1 : 0, out = [], take = t => { const h = all.filter(x => !out.includes(x) && !out.some(o => o.r === x.r)).sort((a, c) => t(c) - t(a))[0]; h && out.push(h); };
    if (n === 6) { const sky = h => RUNES[h.r].f === 'sky' ? 9 : 0; take(sky); take(h => -sky(h)); take(h => -sky(h)); } else if (n < 4) { const cold = h => (hot(h) ? -4 : 0) + hits(h); take(cold); take(cold); if (n === 1) take(cold); } else { take(h => (hot(h) ? 4 : 0) + hits(h)); take(h => (hot(h) ? -4 : 0) + hits(h)); take(h => (hot(h) ? -4 : 0)); }
    b.hand = out; b.pile = all.filter(h => !out.includes(h)); b.discard = [];
  },
  go(n) {
    const b = P.run.battle; b.lesson = n; this.again = false; if (n && n !== 3) { this.deal(n); b.spells = n === 2 ? 2 : USES; } if (n === 6) { const f = b.foes[0]; f.burn = Math.max(f.burn, Math.ceil(f.hp / SETOFF.firestorm.x)); } // enough that this ends the fight if (n === 5) { const t = this.tutor(); b.charge[t.uid] = sigOf(beast(t.id)).need; } if (!n) { P.tips.lesson = 1; b.redraws = 1; } save();
  },
  // called when a turn of play has settled
  next() {
    const b = this.on(), by = this.cast; this.cast = null; if (!b || b.over) { if (b) P.tips.lesson = 1; return; } const n = b.lesson;
    if (n === 1 && by) this.go(2); else if (n === 2 && by) by.length > 1 ? this.go(3) : this.retry(2); else if (n === 3 && b.turn > 1) this.go(4); else if (n === 4 && by) by.some(r => strikesWeak(b.foes[0].id, [r])) ? this.go(5) : this.retry(4); else if (n === 5) b.charge[this.tutor().uid] >= sigOf(beast(this.tutor().id)).need ? by && this.retry(5) : this.go(b.foes[0].dead || !this.fans() ? 0 : 6); else if (n === 6 && by) by.some(r => RUNES[r].f === 'sky') ? this.go(0) : this.retry(6);
  },
  retry(n) { this.go(n); this.again = true; },
  words() {
    const b = this.on(), f = b.foes[0], n = b.lesson, w = weakOf(f.id), t = this.tutor();
    if (n === 4) return this.again ? `Try the ${RUNES[b.hand[0].r].n} rune, the one with the arrow.` : `It is weak to ${tyTag(w)}. Throw the rune with the ${ico('might')} arrow.`; if (n === 5) return `${esc(beast(t.id).name)} is charged up. Tap it for its big move!`; return LESSON[n][this.again ? 1 : 0] || LESSON[n][0];
  },
  up() { this.show(); },
  show() {
    const e = $('#teach'), b = this.on(); app().classList.toggle('lesson', !!b); if (!e) return; if (!b) { e.innerHTML = ''; this.hand(null); return; } const h = `<p>${this.words()}</p><button data-a="skipLesson">Skip</button>`; if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; kick(e, 'fresh2', 600); } this.hand(U.busy ? null : b.lesson);
  },
  // the ghost of a finger, showing the way
  hand(n) {
    let g = $('#ghost'); clearTimeout(this.later); if (this.moved) { this.moved.cancel(); this.moved = null; } if (!n || n === 3 || RING.p || U.sel.length && n !== 5) { g && g.remove(); return; } if (!g) { g = document.createElement('div'); g.id = 'ghost'; g.innerHTML = ico('finger'); document.body.append(g); }
    const R = RING.runes(), foe = $('#foe0 .body'), at = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }; if (!R.length || !foe) return;
    // runes fly out from the middle of the ring: wait until they have stopped before pointing at one
    const lie = R.map(e => at(e).map(Math.round)).join(); if (lie !== this.lie) { this.lie = lie; g.style.opacity = 0; this.later = setTimeout(() => this.hand(U.busy ? null : (this.on() || {}).lesson), 130); return; }
    if (n === 5) { const p = at($('#mate' + this.tutor().uid)), K = [[1.35, .25], [1, 1], [.8, 1], [1, 1], [1.35, .25]].map(([s, o]) => ({ transform: `translate(${p[0]}px, ${p[1]}px) scale(${s})`, opacity: o, easing: 'ease-in-out' })); if (calm()) { g.style.transform = K[1].transform; g.style.opacity = 1; } else this.moved = g.animate(K, { duration: 1300, iterations: Infinity }); return; }
    const end = at(foe), pts = n === 2 ? [at(R[0]), at(R[1]), end] : [at(R[0]), end], to = (p, o, s) => ({ transform: `translate(${p[0]}px, ${p[1]}px) scale(${s})`, opacity: o });
    const K = [to(pts[0], 0, 1.4), to(pts[0], 1, 1), ...pts.slice(1).map(p => to(p, 1, 1)), to(end, 0, 1.3)], off = pts.length > 2 ? [0, .12, .4, .82, 1] : [0, .16, .78, 1]; K.forEach((k, i) => { k.offset = off[i]; k.easing = 'ease-in-out'; });
    if (calm()) { g.style.transform = K[1].transform; g.style.opacity = 1; } else this.moved = g.animate(K, { duration: n === 2 ? 2600 : 2000, iterations: Infinity });
  },
  later: 0, lie: '',
  did() { this.hand(null); },
  skip() { const b = this.on(); if (!b) return; b.lesson = 0; P.tips.lesson = 1; b.spells = Math.max(b.spells, 1); save(); sync(); this.show(); }
};
