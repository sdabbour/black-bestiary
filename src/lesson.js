// The first fight teaches the game by doing it, one thing at a time: throw a rune, join two, guard, hit the weak spot, use a big move, set something off.
// Before each of them the things it needs are pointed at and named (tour.js). It is a real fight in a real journey. Only the runes you hold are chosen, and the beast cannot fall before you have tried everything.
const LESSON = [null,
  ['Drag this rune onto the beast.', 'Again. Put your finger on a rune and drag it up to the beast.'],
  ['Now join two. Draw a line through both, then drag up.', 'That was one rune. Draw through two of them before you drag up.'],
  ['Here it comes! Tap when the white ring reaches the gold.', ''],
  ['', ''], ['', ''], ['', '']];
// what each first beast sets off at the end of its first fight: n: what the foe is under, say: what is said about it, go: what to do about it, with the name of the rune that does it
const LAST = {
  firestorm: { n: 'Burn', t: 'It is burning. Burn hurts it when its turn starts, then halves. But a <b>Sky</b> rune can set the whole burn off at once.', go: r => `Throw the ${r} rune: Sky fans the burn.` },
  steam: { n: 'Burn', t: 'It is burning. Burn hurts it when its turn starts, then halves. But a <b>Water</b> rune turns the whole burn to steam at once: a hit, and a shield for you.', go: r => `Throw the ${r} rune: Water turns the burn to steam.` },
  shatter: { n: 'Chill', t: 'It is chilled. Chill makes its next hit weaker. But a <b>Sky</b> rune can shatter all that ice at once.', go: r => `Throw the ${r} rune: Sky shatters the ice.` }
};
const STEAMED = 12; // steam does no more than the burn did, so there is less left for it to do
const TEACH = {
  cast: null, moved: null, again: false,
  on() { const b = P && P.run && P.run.phase === 'battle' && P.run.battle; if (b && b.lesson === 6 && !STARTERS[P.run.team[0].id]) b.lesson = 0; /* saved in the middle of it, with a beast that new games no longer begin with */ return b && b.lesson ? b : null; },
  // the rune the beast breathes at you when you are taught to guard
  shows() { const b = this.on(); if (!b || b.lesson !== 3) return null; const R = beast(b.foes[0].id).runes; return R.find(r => STREAM[r]) || R[0]; },
  // each first beast always meets the same foe, in the same place. (Someone practicing with another beast meets one that theirs is strong against.)
  begin() {
    const run = P.run, me = run.team[0], S = STARTERS[me.id], at = S ? BEASTS[S.foe].region : Object.keys(REGIONS).find(r => WEAK[r] === typeOf(me.id)); enterRegion(P, at);
    const id = S ? S.foe : pick(run, BEAST_IDS.filter(i => BEASTS[i].region === at && BEASTS[i].rarity === 'common' && i !== me.id)); run.at = 'home'; /* it comes over the wall of your own yard */ run.choices = [{ t: 'hunt', foes: [id], goal: null, lesson: 1 }]; choosePath(P, 0); const b = run.battle, f = b.foes[0]; b.goal = run.node.goal = null; f.max = f.hp = 78; f.P = 11; f.pattern = ['bite']; f.step = 0; f.intent = { mv: 'bite' }; b.toured = 0; this.go(1);
  },
  tutor() { const b = P.run.battle, w = weakOf(b.foes[0].id); return P.run.team.find(t => typeOf(t.id) === w) || P.run.team[0]; },
  // what this beast can set off to finish with, and with which rune
  finish() { const S = STARTERS[P.run.team[0].id]; return S ? { id: S.set, ...SETOFF[S.set] } : null; },
  // which three runes you hold for each step
  deal(n) {
    const b = P.run.battle, f = b.foes[0], all = [...b.hand, ...b.pile, ...b.discard].sort((x, y) => x.u - y.u), hot = h => strikesWeak(f.id, [h.r]), does = h => RUNES[h.r].e.replace(/\d|\s/g, ''), hits = h => /[dGHSma]/.test(does(h)) ? 1 : /[bpc]/.test(does(h)) ? .5 : 0 /* something you can see happen to it */, out = [], take = t => { const h = all.filter(x => !out.includes(x) && !out.some(o => o.r === x.r)).sort((a, c) => t(c) - t(a))[0]; h && out.push(h); };
    if (n === 6) { const F = this.finish(), it = h => RUNES[h.r].f === F.by ? 9 + hits(h) : 0; take(it); take(h => -it(h)); take(h => -it(h)); } else if (n < 4) { const cold = h => (hot(h) ? -4 : 0) + hits(h); take(cold); take(cold); if (n === 1) take(cold); } else { take(h => (hot(h) ? 4 : 0) + hits(h)); take(h => (hot(h) ? -4 : 0) + hits(h)); take(h => (hot(h) ? -4 : 0)); }
    b.hand = out; b.pile = all.filter(h => !out.includes(h)); b.discard = [];
  },
  go(n) {
    const b = P.run.battle, f = b.foes[0]; b.lesson = n; this.again = false; if (n && n !== 3) { this.deal(n); b.spells = n === 2 ? 2 : USES; }
    if (n === 5) { const t = this.tutor(); b.charge[t.uid] = sigOf(beast(t.id)).need; } // its big move is ready
    if (n === 6) { const F = this.finish(); if (F.x < 2) f.hp = Math.min(f.hp, STEAMED + 4); const want = F.x < 2 ? STEAMED : Math.ceil(f.hp / F.x); f[F.on] = Math.max(F.x < 2 ? 0 : f[F.on], want); } // enough that this ends the fight
    if (!n) { P.tips.lesson = 1; b.redraws = 1; } save();
  },
  // called when a turn of play has settled
  next() {
    const b = this.on(), by = this.cast; this.cast = null; if (!b || b.over) { if (b) P.tips.lesson = 1; return; } const n = b.lesson, f = b.foes[0], F = this.finish(), t = this.tutor();
    if (n === 1 && by) this.go(2); else if (n === 2 && by) by.length > 1 ? this.go(3) : this.retry(2); else if (n === 3 && b.turn > 1) this.go(4); else if (n === 4 && by) by.some(r => strikesWeak(f.id, [r])) ? this.go(5) : this.retry(4); else if (n === 5) b.charge[t.uid] >= sigOf(beast(t.id)).need ? by && this.retry(5) : this.go(f.dead || !F ? 0 : 6); else if (n === 6 && by) by.some(r => RUNES[r].f === F.by) ? this.go(0) : this.retry(6);
  },
  retry(n) { this.go(n); this.again = true; },
  words() {
    const b = this.on(), f = b.foes[0], n = b.lesson, w = weakOf(f.id), t = this.tutor();
    if (n === 4) return this.again ? `Try the ${RUNES[b.hand[0].r].n} rune, the one with the arrow.` : `Throw the rune with the ${ico('might')} arrow at its weak spot.`; if (n === 5) return `Tap ${esc(callOf(t))} for its big move!`; if (n === 6) { const F = this.finish(); return LAST[F.id].go(RUNES[beast(P.run.team[0].id).runes.find(r => RUNES[r].f === F.by)].n); } return LESSON[n][this.again ? 1 : 0] || LESSON[n][0];
  },
  // the things that come into play with each step, named once
  stops(n) {
    const b = P.run.battle, f = b.foes[0]; return ({
      1: () => [{ at: '#foe0 .plate', n: 'Who you are fighting', t: `This is ${esc(beast(f.id).name)}. The bar is its health. Bring it to nothing and you win.` }, { ...SPOTS.runes(), t: 'Each one is a small spell. The picture and the number under it say what it does.' }],
      2: () => [SPOTS.left(), { ...SPOTS.combo(), t: 'Join runes and they become one spell. Two make each other <b>10%</b> stronger, three <b>20%</b>. A spell you have never cast before is <b>25%</b> stronger still.' }],
      3: () => [SPOTS.next(), SPOTS.me(), { at: '#ally' + this.tutor().uid, n: 'Guarding', t: 'When a beast attacks, a white ring closes in on the one it is after. Tap as the ring crosses the <b>gold</b> band and only a quarter of the blow gets through. On the <b>blue</b> band, a bit more than half.' }],
      4: () => [SPOTS.weak()],
      5: () => [SPOTS.stars(), { ...SPOTS.kin(), at: '#mate' + this.tutor().uid, t: 'Every rune belongs to one of your beasts. Using it fills the ring around that beast. This one is full, so its big move is ready.' }],
      6: () => { const L = LAST[this.finish().id]; return [{ at: '#foe0 .ails', n: L.n, t: L.t }]; }
    }[n] || (() => []))();
  },
  // what has just come over the wall is said first, and only then what to do about it
  tells() { const b = this.on(); return !!b && b.lesson === 1 && b.toured !== 1 && !!P.run.at && !P.run.practice; },
  up() { this.show(); },
  show() {
    const e = $('#teach'), b = this.on(); app().classList.toggle('lesson', !!b); if (!e) return; if (!b) { e.innerHTML = ''; this.hand(null); return; } const h = `<p>${this.tells() ? FIRST_NIGHT.other : this.words()}</p><button data-a="skipLesson">Skip</button>`; if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; kick(e, 'fresh2', 600); }
    if (!U.busy && !TOUR.on && b.toured !== b.lesson) { this.hand(null); const n = b.lesson, go = () => { if (this.on() !== b || b.lesson !== n || b.toured === n || TOUR.on || !$('#teach')) return; if (U.busy) return void setTimeout(go, 120); b.toured = n; this.show(); TOUR.run(this.stops(n), n === 3 ? 'I am ready' : 'Try it').then(() => { save(); turnOver(); this.show(); }); }; setTimeout(go, n === 1 ? this.tells() ? 3300 : 900 : n === 4 && !this.again ? 1300 : 260) /* time to see what the guard was worth */; return; } // the runes fly to their places first
    this.hand(U.busy || TOUR.on ? null : b.lesson);
  },
  // a step whose things have not been named yet waits for that before anything else goes on
  waiting() { const b = this.on(); return !!b && b.toured !== b.lesson; },
  // the ghost of a finger, showing the way
  hand(n) {
    let g = $('#ghost'); clearTimeout(this.later); if (this.moved) { this.moved.cancel(); this.moved = null; } if (!n || n === 3 || RING.p || U.sel.length && n !== 5) { g && g.remove(); return; } if (!g) { g = document.createElement('div'); g.id = 'ghost'; g.innerHTML = ico('finger'); document.body.append(g); }
    const R = RING.runes(), foe = $('#foe0 .body'), at = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }; if (!R.length || !foe) return;
    // runes fly out from the middle of the ring: wait until they have stopped before pointing at one
    const lie = R.map(e => at(e).map(Math.round)).join(); if (lie !== this.lie) { this.lie = lie; g.style.opacity = 0; this.later = setTimeout(() => this.hand(U.busy || TOUR.on ? null : (this.on() || {}).lesson), 130); return; }
    if (n === 5) { const p = at($('#mate' + this.tutor().uid)), K = [[1.35, .25], [1, 1], [.8, 1], [1, 1], [1.35, .25]].map(([s, o]) => ({ transform: `translate(${p[0]}px, ${p[1]}px) scale(${s})`, opacity: o, easing: 'ease-in-out' })); if (calm()) { g.style.transform = K[1].transform; g.style.opacity = 1; } else this.moved = g.animate(K, { duration: 1300, iterations: Infinity }); return; }
    const end = at(foe), pts = n === 2 ? [at(R[0]), at(R[1]), end] : [at(R[0]), end], to = (p, o, s) => ({ transform: `translate(${p[0]}px, ${p[1]}px) scale(${s})`, opacity: o });
    const K = [to(pts[0], 0, 1.4), to(pts[0], 1, 1), ...pts.slice(1).map(p => to(p, 1, 1)), to(end, 0, 1.3)], off = pts.length > 2 ? [0, .12, .4, .82, 1] : [0, .16, .78, 1]; K.forEach((k, i) => { k.offset = off[i]; k.easing = 'ease-in-out'; });
    if (calm()) { g.style.transform = K[1].transform; g.style.opacity = 1; } else this.moved = g.animate(K, { duration: n === 2 ? 2600 : 2000, iterations: Infinity });
  },
  later: 0, lie: '',
  did() { this.hand(null); },
  skip() { const b = this.on(); if (!b) return; b.lesson = 0; P.tips.lesson = 1; b.spells = Math.max(b.spells, 1); save(); sync(); this.show(); }
};
