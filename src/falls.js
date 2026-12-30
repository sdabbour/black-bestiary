// How a beaten beast goes. Its body decides how it falls, whatever finished it decides how it comes apart, and its light goes to your beasts: that is what fills their big moves.
// Each fall ends on the pose the beast is left in while it comes apart. rot below nought rears back, sy folds it down, up lifts it (see MOVE in live.js).
const BLOW = { rot: -.17, head: -.45, jaw: .9, flash: .55 };
const FALL = {
  // four legs: it calls out, tries once more to stand, and lies down
  beast: [1200, .8, [[0, REST], [.09, BLOW], [.3, { rot: -.22, head: -.62, jaw: 1, arm: -.4 }], [.45, { rot: -.03, head: -.1, jaw: .5, sy: .94 }], [.56, { sy: .8, head: .35, arm: .45, lean: .06, rot: .03 }], [.68, { sy: .87, head: -.05, jaw: .35, rot: -.02 }], [.8, { rot: .1, sy: .58, sx: 1.06, head: .66, arm: .55 }], [.86, { rot: .09, sy: .62, sx: 1.04, head: .68, arm: .55 }], [1, { rot: .09, sy: .52, sx: 1.07, head: .9, arm: .6, eye: 1 }]]],
  // wings: up, once, twice, and then no more
  wing: [1350, .74, [[0, REST], [.08, { ...BLOW, wing: 1 }], [.2, { up: .11, wing: -.3, head: -.4, jaw: .8 }], [.31, { up: .19, wing: 1.1, rot: -.2, jaw: 1 }], [.42, { up: .21, wing: -.25, rot: -.1, jaw: .7 }], [.53, { up: .17, wing: 1, rot: .1, head: .2 }], [.74, { up: 0, wing: .6, rot: .24, sy: .82, head: .5 }], [.82, { up: .035, wing: .25, rot: .12, sy: .84 }], [1, { wing: -.35, rot: .08, sy: .66, sx: 1.04, head: .75, eye: 1 }]]],
  // long bodies: it stands up tall, sways, and comes down in its own coils
  coil: [1400, .8, [[0, REST], [.08, { ...BLOW, str: .05 }], [.28, { sy: 1.15, sx: .95, lean: -.2, head: -.35, jaw: 1 }], [.42, { sy: 1.13, sx: .96, lean: .2, head: -.1, jaw: .7 }], [.56, { sy: 1.04, lean: -.17, head: .15, jaw: .3 }], [.8, { sy: .6, sx: 1.08, lean: .22, head: .7 }], [.86, { sy: .64, sx: 1.06, lean: .16, head: .7 }], [1, { sy: .54, sx: 1.1, lean: .12, head: .9, eye: 1 }]]],
  // what floats: it rolls over, slowly, and sinks
  deep: [1500, .9, [[0, REST], [.08, BLOW], [.28, { up: .16, rot: -.34, jaw: .8, tail: .5, head: -.2 }], [.48, { up: .2, rot: .1, tail: -.5, jaw: .5 }], [.72, { up: .11, rot: .55, tail: .3, jaw: .3 }], [1, { up: -.03, rot: .85, eye: 1, jaw: .2 }]]],
  // shell and stone: it shakes, it settles by halves, and then all at once
  stone: [1350, .84, [[0, REST], [.06, { ...BLOW, rot: -.09 }], [.14, { rot: .05, sy: .98 }], [.21, { rot: -.05, jaw: .7, head: -.25 }], [.28, { rot: .05, jaw: .8, head: -.25 }], [.35, { rot: -.04, sy: .93, jaw: .6 }], [.46, { sy: .8, rot: .03, arm: .2 }], [.52, { sy: .83, rot: .03 }], [.66, { sy: .8, rot: -.04 }], [.84, { sy: .56, sx: 1.08, rot: .03, arm: .45, head: .4 }], [1, { sy: .52, sx: 1.1, rot: .02, arm: .45, head: .55, eye: 1 }]]],
  // spirits: it gutters like a candle, and goes up
  light: [1350, .9, [[0, REST], [.08, BLOW], [.22, { up: .05, sy: 1.05, sx: .95, jaw: .7 }], [.31, { up: .03, ghost: .45 }], [.4, { up: .08, ghost: 0, glow: .5, wing: .5 }], [.5, { up: .07, ghost: .5 }], [.62, { up: .12, ghost: .1, glow: .5, wing: .7 }], [1, { up: .16, sx: .88, sy: 1.08, eye: 1, glow: .7, ghost: .25, wing: .9 }]]]
};
const FALL_OF = { wing: 'crow owl bat griffin phoenix roc heron swan cockatrice wyvern', coil: 'naga longdragon ring hydra', deep: 'fish whale kraken angler', stone: 'golem treant crab beetle snail turtle', light: 'wisp faerie jelly moth' }, fallOf = body => Object.keys(FALL_OF).find(k => FALL_OF[k].split(' ').includes(body)) || 'beast';
for (const k in FALL) { const down = FALL[k][2][FALL[k][2].length - 1][1]; MOVE['fall-' + k] = FALL[k]; MOVE['gone-' + k] = [620, 1, [[0, down], [.25, down], [1, { ...down, ghost: 1 }]]]; }
MOVE.bow2 = [1150, .5, [[0, REST], [.12, { rot: -.12, head: -.4, jaw: .6, flash: .4 }], [.34, { rot: -.05, head: -.3, jaw: .5 }], [.62, { rot: .08, sy: .82, head: .7, arm: .5, lean: .1 }], [1, { rot: .1, sy: .78, head: .85, arm: .55, lean: .12, eye: 1 }]]];

MOVE.ascend = [1000, 1, [[0, { rot: .1, sy: .78, head: .85, arm: .55, lean: .12, eye: 1 }], [.35, { sy: .94, head: .2, up: .05, glow: .5 }], [1, { up: .3, glow: .8, ghost: 1, head: -.2 }]]];

// ---- coming apart ----
DRAWP.mote = (g, p, t) => { const s = p.s; g.globalAlpha = Math.min(1, t * 8, (1 - t) * 9); g.drawImage(spark(p.c), -s * 3, -s * 3, s * 6, s * 6); g.beginPath(); g.arc(0, 0, s * .62, 0, TAU); g.fillStyle = p.c; g.fill(); g.beginPath(); g.arc(0, 0, s * .34, 0, TAU); g.fillStyle = '#ffffff'; g.fill(); };
DRAWP.petal = (g, p) => petal(g, 0, 0, p.s, p.rot, Math.sin(p.rot * 1.7), p.c);
// x and y: where in its picture this piece is, nought to one; b: how wide the picture is; c: the piece's own color; C: the rune's. Gives back how the piece leaves, or nothing for one that is left out
const APART = {
  burn: { of: ['ember', 'ash'], say: 'Burned away', go: (x, y, b, c) => ({ k: 'flake', delay: (1 - y) * .5 + Math.random() * .1, vx: rnd2(-30, 30), vy: rnd2(-150, -50), g: -70, d: .7, vr: rnd2(-5, 5), ...(Math.random() < .3 ? { c: any(['#ffb45a', '#ff7a2b', '#ffe0a0']), add: 1 } : {}) }) },
  shatter: { of: ['frost', 'glass', 'salt', 'mirror'], say: 'Shattered', go: (x, y, b, c, C) => Math.random() < .72 ? null : { k: 'shard', s: b * rnd2(.012, .034), delay: .16, vx: (x - .5) * b * rnd2(1.6, 3.6), vy: (y - .85) * b * rnd2(1.4, 3), g: b * 3, d: .5, life: rnd2(.7, 1.15), vr: rnd2(-9, 9), c: Math.random() < .4 ? C : c } },
  pour: { of: ['tide'], say: 'Washed away', go: (x, y, b, c, C) => Math.random() < .35 ? null : { k: 'drop', s: b * rnd2(.007, .017), delay: y * .42 + Math.random() * .08, vx: rnd2(-18, 18), vy: rnd2(20, 90), g: b * 2.6, d: .3, life: rnd2(.45, .8), add: 0, c: Math.random() < .35 ? C : c } },
  spark: { of: ['storm', 'star', 'moon'], say: 'Struck down', go: (x, y, b, c, C) => ({ k: 'flake', delay: Math.random() * .22, vx: (x - .5) * b * rnd2(1, 6), vy: (y - .6) * b * rnd2(1, 6) - 30, g: 0, d: 2.6, life: rnd2(.45, 1), vr: rnd2(-9, 9), ...(Math.random() < .4 ? { c: any([C, '#ffffff']), add: 1 } : {}) }) },
  scatter: { of: ['gale', 'echo'], say: 'Blown away', go: (x, y, b) => ({ k: 'flake', delay: (1 - x) * .4 + Math.random() * .08, vx: b * rnd2(1.2, 2.8), vy: rnd2(-110, 20) + Math.sin(y * 9) * 60, g: -20, d: .5, life: rnd2(.7, 1.3), vr: rnd2(-9, 9) }) },
  bloom: { of: ['root', 'thorn', 'spore', 'blood'], say: 'Gone to flower', go: (x, y, b, c, C, r) => Math.random() < .55 ? null : { k: 'petal', s: b * rnd2(.012, .026), delay: y * .4 + Math.random() * .15, vx: rnd2(10, 120), vy: rnd2(-90, 10), g: 34, d: .6, life: rnd2(1, 1.9), vr: rnd2(-4, 4), add: 0, c: Math.random() < .55 ? any(r === 'blood' ? ['#d8344a', '#ff8a94', '#a81f36'] : ['#e8a0c0', '#fff0dc', '#8fb45a', '#c8dc8a']) : c } },
  fade: { of: ['shadow', 'dream', 'rot', 'venom'], say: 'Faded away', go: (x, y, b, c, C) => ({ k: 'flake', delay: Math.abs(y - .5) * .5 + Math.random() * .15, vx: Math.sin(y * 11) * 80, vy: rnd2(-130, -40), g: 0, d: 1.2, life: rnd2(.9, 1.7), vr: rnd2(-3, 3), ...(Math.random() < .35 ? { c: C } : {}) }) },
  topple: { of: ['stone', 'iron', 'bone', 'hunger'], say: 'Brought down', go: (x, y, b) => ({ k: 'flake', delay: (1 - y) * .34 + Math.random() * .1, vx: (x - .5) * 70, vy: rnd2(-30, 10), g: b * 3.2, d: .2, life: rnd2(.45, .85), vr: rnd2(-6, 6) }) }
}, apartOf = r => Object.keys(APART).find(k => APART[k].of.includes(r)) || 'topple';
Object.assign(FX, {
  // down: the pose it lies in. Its pieces start from where they are on the screen and not from where they are in the picture
  apart(a, how, rune, down) {
    const im = a.m && a.m.cv; if (!im) return; const n = 56, cv = mkCanvas(n, n), g = cv.getContext('2d', { willReadFrequently: true }), S0 = LIVE.spot(a), b = S0.w, A = APART[how], C = RUNES[rune].c, dir = a.ally ? -1 : 1, t = (down.rot || 0) * .9, cs = Math.cos(t), sn = Math.sin(t), sy = down.sy || 1, sx = down.sx || 1, up = (down.up || 0) * b, mid = down.rot > .5 ? .5 : .06;
    try { g.drawImage(im, 0, 0, n, n); } catch (e) { return; } const d = g.getImageData(0, 0, n, n).data;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = (j * n + i) * 4; if (d[o + 3] < 150 || Math.random() < .3) continue; const x = (i + Math.random()) / n, y = (j + Math.random()) / n, c = '#' + [d[o], d[o + 1], d[o + 2]].map(v => Math.round(Math.min(255, v * 1.25 + 12)).toString(16).padStart(2, '0')).join(''), q = A.go(x, y, b, c, C, rune); if (!q) continue; const X = (x - .5) * sx * b, Y = (y - 1 + mid) * sy * b; this.add({ s: b / n * rnd2(.7, 1.9), c, life: rnd2(.6, 1.25), rot: Math.random() * TAU, hold: 1, add: 0, ...q, x: S0.x + (X * cs + Y * sn) * dir, y: S0.base + b * .03 - up - mid * sy * b - X * sn + Y * cs }); }
    const T = { x: S0.x, y: S0.base - b * sy * .4 - up, r: b * .45, base: S0.base, w: b }; this.add({ k: 'glow', x: T.x, y: T.y, s: b * .2, s2: b * .62, c: C, life: .5, a: .6 }); this.ring(T.x, T.y, b * .1, b * .66, C, { life: .7, w: 5 });
    if (how === 'burn') this.spray(20, { k: 'flame', life: .7, g: -b * 1.2, d: 1.1 }, { x: T.x, y: T.base - b * .06, jx: b * .3, jy: 6, v0: 20, v1: b * .5, a0: -2, a1: -1.1, s0: b * .04, s1: b * .13, dl: .3 });
    if (how === 'spark') for (let i = 0; i < 3; i++) this.add({ k: 'star', x: T.x + rnd2(-.2, .2) * b, y: T.y + rnd2(-.2, .2) * b, s: b * .1, s2: b * rnd2(.4, .8), c: i ? C : '#ffffff', life: .35, delay: i * .09, vr: 2 });
    if (how === 'topple') { this.spray(9, { k: 'puff', c: ['#cbbd9f', '#a89a86'], life: .9, d: 2.4, a: .5, add: 0, s2: b * .3 }, { x: T.x, y: T.base - 4, jx: b * .3, v0: 40, v1: 200, a0: -3.05, a1: -.09, s0: b * .05, s1: b * .12, dl: .3 }); this.spray(9, { k: 'rock', c: '#8d8274', life: .9, g: 900, add: 0 }, { x: T.x, y: T.y, jx: b * .3, v0: 60, v1: 300, a0: -2.7, a1: -.4, s0: 2, s1: b * .03, dl: .2 }); }
  },
  // what it was goes to each of your beasts: n lights apiece, there after `ms`
  homing(from, a, n, c, ms) { const t = LIVE.spot(a); for (let i = 0; i < n; i++) { const x = from.x + rnd2(-.5, .5) * from.r, y = from.y + rnd2(-.5, .5) * from.r; this.add({ k: 'mote', x, y, add: 0, path: [x, y, (x + t.x) / 2 + rnd2(-80, 80), Math.min(y, t.y) - rnd2(10, 90), t.x + rnd2(-8, 8), t.y], s: rnd2(4, 8), c, life: ms / 1000 * rnd2(.85, 1), delay: i * .028, solid: 1, trail: i < 2 ? c : 0 }); } }
});

// ---- the staging of it ----
Object.assign(LIVE, {
  // o: rune (what finished it), end (nothing is left standing), more (another goes down right after), lit (called as each of your beasts takes its share)
  async die(to, won, o = {}) {
    const a = this.foe(to); if (!a) return; const B = beast(a.id), big = !!B.elder, end = !!o.end, rune = RUNES[o.rune] ? o.rune : B.runes[0], how = won ? 'won' : apartOf(rune), kind = fallOf(B.body), x = this.ear(a), still = calm();
    const q = S.fast ? .55 : 1; let rush = false; const T0 = performance.now(), slow = (big ? 1.75 : end ? 1.22 : .84) * (still ? .7 : 1), hurry = e => { if (performance.now() - T0 < 260 || rush) return; rush = true; if (a.run) { a.run.d = Math.max(1, a.run.d * .3); a.run.t *= .3; } }, nap = ms => new Promise(r => { let left = ms, was = performance.now(); const f = () => { const n = performance.now(); left -= (n - was) * (rush ? 4 : 1) / q; was = n; left <= 0 ? r() : setTimeout(f, Math.min(30, Math.max(4, left))); }; f(); });
    document.addEventListener('pointerdown', hurry); let s = this.spot(a); const c = won ? '#ffe9a8' : RUNES[rune].c, M = won ? 'bow2' : 'fall-' + kind, [ms, land, K] = MOVE[M], down = K[K.length - 1][1];
    try {
      if (end || big) { this.lookAt(a, won || kind !== 'wing' && kind !== 'light' ? big ? 1.3 : 1.42 : 1.12, 90); /* room above, for what goes up */ this.duskTo = won ? .35 : .5; FX.add({ k: 'rays', x: s.x, y: s.y, s: s.r * 1.2, s2: s.r * 4.4, c, life: ms * slow * q / 1000 * .95, vr: .5, a: .8 }); if (!won) { this.hold(big ? 190 : 130); this.jolt(1); } }
      SND.blow(x, end || big, big); setTimeout(() => VOX.end(a.id, won, x, end || big), won ? 60 : 110); if (won) this.shine(a, 'star', .45);
      this.play(a, M, { slow, hold: true }); await nap(ms * slow * land); if (!this.on || !this.list.includes(a)) return;
      s = this.spot(a); if (!won) { SND.fall(x, big); if (kind !== 'light' && kind !== 'deep') { FX.spray(big ? 16 : 8, { k: 'puff', c: ['#cbbd9f', '#a89a86'], life: .9, d: 2.4, add: 0, a: .45, s2: s.r * .5 }, { x: s.x, y: s.base - 4, jx: s.r * .6, v0: 50, v1: 240, a0: -3.05, a1: -.09, s0: 8, s1: 22 }); if (end || big) this.jolt(big ? 1.3 : .5); } }
      await nap(ms * slow * (1 - land) + (big ? 420 : end ? 160 : 0)); if (!this.on || !this.list.includes(a)) return;
      s = this.spot(a); SND.apart(how, x, big); if (won) { this.shine(a, null, 0); FX.dissolve(a, true); this.play(a, 'ascend', { hold: true, after: () => { a.gone = true; } }); } else { FX.apart(a, how, rune, down); this.play(a, 'gone-' + kind, { hold: true, slow: how === 'shatter' ? .5 : 1, after: () => { a.gone = true; } }); }
      if (!still) this.word(won ? 'It bows to you' : APART[how].say, s, c, end || big); await nap(o.more ? 90 : 260); if (end || big) { this.easy(26); this.duskTo = 0; }
      // its light goes home
      const from = { x: s.x, y: s.base - s.w * .3, r: s.r }, fly = 620, each = this.mates.filter(m => !m.gone && m.home).map((m, i) => (async () => { await nap(i * 110); if (!this.on || !m.home) return; FX.homing(this.look2(a, from), m, end ? 9 : 5, c, fly * q); await nap(fly); if (!this.on) return; SND.sip(i, this.ear(m)); this.shine(m, rune, .9); setTimeout(() => this.shine(m, null, 0), 420); o.lit && o.lit(m); if (!m.run) this.play(m, end ? 'cheer' : 'hop', { amp: end ? 1 : .6 }); if (end && !i) VOX.say(m.id, 'roar', this.ear(m), .6); })());
      if (end) { await Promise.all(each); await nap(260); } else await nap(o.more ? 60 : 180);
    } finally { document.removeEventListener('pointerdown', hurry); if (end || big) { this.easy(26); this.duskTo = 0; } if (!this.list.includes(a)) return; const left = a; setTimeout(() => { left.gone = true; }, 900); }
  },
  look2(a, was) { const s = a.home && this.spot(a); return s ? { x: s.x, y: s.base - s.w * .3, r: s.r } : was; }, // where it lay, now that the view has moved
  word(t, s, c, big) { const d = document.createElement('div'); d.className = 'fell' + (big ? ' big' : ''); d.textContent = t; d.style.cssText = `--c:${c};left:${Math.max(90, Math.min(innerWidth - 90, s.x))}px;top:${s.base - s.w * .5}px`; $('#fx') && $('#fx').append(d); setTimeout(() => d.remove(), 1500); }
});
