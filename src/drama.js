// Showmanship, laid over the living stage: a camera that leans in, a held breath when a blow lands, ghosts trailing a leap,
// manes and tails that arrive a moment after the beast does, and a proper way for everyone to come in and go out.
// at: how hard a move lands. All of it is skipped along with the rest of the stage when someone has asked for less motion.
Object.assign(MOVE, {
  // ---- coming in ----
  bound: [1000, .62, [[0, { x: 2.4 }], [.15, { x: 1.75, up: .3, rot: -.24, arm: -.9, tail: .4 }], [.29, { x: 1.2, rot: .15, sy: .86, arm: .5 }], [.45, { x: .66, up: .42, rot: -.3, arm: -1, jaw: .3, z: .1 }], [.62, { x: .1, rot: .2, sy: .78, sx: 1.06, arm: .4, head: .35 }], [.72, { x: -.04, sy: .92, rot: .05, head: .2, tail: -.4 }], [.85, { sy: 1.06, head: -.4, tail: .35, jaw: .5 }], [1, REST]]],
  dive: [1080, .8, [[0, { x: 1.5, up: 2, rot: .45, wing: -.4 }], [.3, { x: .75, up: .95, rot: .5, wing: -.1 }], [.48, { x: .22, up: .34, rot: -.15, wing: 1.15, z: .12 }], [.6, { x: .04, up: .26, rot: -.35, wing: -.35 }], [.71, { up: .14, wing: 1.15, rot: -.25 }], [.81, { sy: .82, wing: .4, head: .35 }], [.9, { sy: 1.06, head: -.35, wing: -.4, jaw: .5 }], [1, REST]]],
  crash: [980, .34, [[0, { up: 2.5, rot: .12 }], [.34, { sy: .7, sx: 1.15, head: .45, arm: .3, flash: .25 }], [.46, { up: .08, sy: 1.07 }], [.58, { sy: .92 }], [.78, { sy: 1.06, head: -.35, jaw: .7, arm: -.35, rot: -.06 }], [1, REST]]],
  surge: [1120, .42, [[0, { up: -.75, ghost: 1, sy: .6 }], [.2, { up: -.5, ghost: .5, sy: .7 }], [.44, { up: .26, sy: 1.18, sx: .94, rot: -.22, jaw: .8, head: -.3, z: .1 }], [.62, { sy: .82, rot: .1, head: .35 }], [.8, { sy: 1.05, head: -.25 }], [1, REST]]],
  drift: [1250, .7, [[0, { x: 1, up: 1.2, ghost: 1, glow: 2.4 }], [.35, { x: .42, up: .62, ghost: .5, glow: 2, wing: .7, rot: -.12 }], [.65, { x: .08, up: .26, ghost: .1, glow: 1.4, rot: .12, wing: -.25 }], [.85, { up: .05, glow: .9, wing: .5 }], [1, REST]]],
  stalk: [1300, .6, [[0, { ghost: 1, glow: 0, x: .5 }], [.18, { ghost: 1, glow: 2.6, x: .42 }], [.48, { ghost: .5, shade: .9, glow: 2.2, x: .2, head: .25, lean: .06, sy: .92 }], [.74, { shade: .3, glow: 1, sy: .9, head: .1 }], [.88, { head: -.35, jaw: .7, sy: 1.05, tail: .4 }], [1, REST]]],
  rearIn: [1220, .9, [[0, { x: 2.4 }], [.13, { x: 1.8, up: .24, rot: -.16, arm: -.8 }], [.25, { x: 1.2, rot: .1, sy: .9, arm: .4 }], [.38, { x: .55, up: .28, rot: -.18, arm: -.8 }], [.5, { x: .04, sy: .86, head: .25, arm: .3 }], [.66, { rot: -.52, arm: -1.25, head: -.15, jaw: .5, wing: -.44, tail: .4, z: .08 }], [.79, { rot: -.48, arm: -.6, head: -.2, wing: .5, jaw: .3 }], [.9, { rot: .06, sy: .86, arm: .25, head: .3 }], [1, REST]]],
  // ---- taking a heavy blow, winning, and what a beast does with its spare time ----
  reel: [820, .15, [[0, REST], [.12, { x: .24, up: .1, rot: -.34, head: -.55, flash: .9, sx: .92, jaw: .6, tail: -.6, wing: .6 }], [.32, { x: .36, rot: -.12, sy: .82, head: .4, arm: .3 }], [.5, { x: .3, sy: .9, head: -.2 }], [.62, { x: .22, head: .22 }], [.74, { x: .13, head: -.14, sy: .97 }], [1, REST]]],
  cheer: [1050, .4, [[0, REST], [.16, { sy: .8, head: .25 }], [.34, { up: .34, sy: 1.1, rot: -.2, head: -.4, jaw: .8, arm: -.9, wing: -.44, tail: .5, glow: .8 }], [.52, { sy: .82, head: .2, arm: .2 }], [.68, { up: .16, sy: 1.05, head: -.45, jaw: .9, wing: -.36, tail: -.3, glow: .6 }], [.84, { sy: .92 }], [1, REST]]],
  rear: [1500, 1, [[0, REST], [.16, { sy: .9, head: .2 }], [.4, { rot: -.5, arm: -1.2, head: -.12, jaw: .35, wing: -.4, tail: .4 }], [.52, { rot: -.46, arm: -.55, head: -.18, wing: .5 }], [.64, { rot: -.48, arm: -1.1, head: -.12, wing: -.36 }], [.82, { rot: .05, sy: .88, arm: .2, head: .2 }], [1, REST]]],
  spread: [1700, 1, [[0, REST], [.16, { sy: .95, wing: .7, head: .12 }], [.36, { sy: 1.06, wing: -.44, head: -.32, jaw: .3, glow: .4 }], [.58, { sy: 1.05, wing: -.38, head: -.3, glow: .3 }], [.7, { wing: .6, sy: 1 }], [.84, { wing: -.2, up: .03 }], [1, REST]]],
  howl: [2300, 1, [[0, REST], [.2, { sy: .95, head: .15 }], [.42, { sy: 1.05, head: -.62, jaw: .5, rot: -.07, tail: .3 }], [.76, { sy: 1.05, head: -.66, jaw: .6, rot: -.08, tail: .25 }], [1, REST]]],
  tossing: [1150, 1, [[0, REST], [.14, { head: .3 }], [.28, { head: -.42, jaw: .3 }], [.42, { head: .28 }], [.56, { head: -.36 }], [.72, { head: .14 }], [1, REST]]],
  coil: [1700, 1, [[0, REST], [.3, { sy: .9, lean: -.12, head: .15 }], [.55, { sy: 1.09, lean: .08, head: -.3, jaw: .4 }], [.75, { sy: 1.05, lean: .03, head: -.2 }], [1, REST]]],
  heave: [1500, 1, [[0, REST], [.3, { sy: 1.05, head: -.2, arm: -.35, jaw: .2 }], [.5, { sy: .9, sx: 1.04, arm: .25, head: .25 }], [.7, { sy: 1.02 }], [1, REST]]]
});
// The strikes that were a little shy: they go higher, reach further, come nearer the eye and land harder.
{
  const more = { up: 1.35, rot: 1.12, arm: 1.12, wing: 1.2, tail: 1.5, jaw: 1.05, head: 1.12 };
  for (const m in BITE) for (const [t, p] of MOVE[BITE[m]][2]) { if (p === REST || p.big) continue; for (const k in more) if (p[k]) p[k] *= more[k]; if (p.up > .1) p.z = Math.min(.3, .1 + p.up * .28); else if (p.go > .8) p.z = Math.max(p.z || 0, .1); Object.defineProperty(p, 'big', { value: 1 }); }
}
const STIFF = { golem: .24, treant: .24, ape: .32, minotaur: .34 };
const COME = { fox: 'bound', wolf: 'bound', cerberus: 'bound', cat: 'stalk', lion: 'bound', manticore: 'bound', sphinx: 'stalk', chimera: 'bound', rat: 'bound', hare: 'bound', ape: 'crash', bear: 'crash', golem: 'crash', treant: 'surge', turtle: 'crash', minotaur: 'crash', baku: 'crash', boar: 'bound', ram: 'rearIn', stag: 'rearIn', horse: 'rearIn', qilin: 'rearIn', hippocamp: 'surge', crow: 'dive', heron: 'dive', owl: 'dive', swan: 'dive', cockatrice: 'bound', phoenix: 'dive', roc: 'dive', griffin: 'dive', wyvern: 'dive', drake: 'dive', bat: 'dive', moth: 'drift', faerie: 'dive', longdragon: 'dive', wisp: 'drift', jelly: 'drift', ring: 'drift', kraken: 'surge', whale: 'surge', fish: 'surge', angler: 'surge', seal: 'surge', naga: 'surge', hydra: 'surge', toad: 'crash', lizard: 'bound', beetle: 'dive', crab: 'surge', snail: 'surge' };
const SPARE = { horse: 'rear', stag: 'rear', qilin: 'rear', ram: 'tossing', wolf: 'howl', cerberus: 'howl', fox: 'howl', lion: 'tossing', manticore: 'tossing', chimera: 'tossing', cat: 'coil', sphinx: 'spread', griffin: 'spread', phoenix: 'spread', roc: 'spread', wyvern: 'spread', drake: 'spread', faerie: 'spread', swan: 'spread', heron: 'spread', crow: 'spread', owl: 'spread', cockatrice: 'spread', longdragon: 'coil', naga: 'coil', hydra: 'coil', kraken: 'coil', bear: 'heave', ape: 'heave', golem: 'heave', treant: 'heave', minotaur: 'tossing', boar: 'tossing', baku: 'heave', whale: 'coil', seal: 'howl', hippocamp: 'rear', turtle: 'heave' };
for (const b in SPARE) FIDGET[b] = [...(FIDGET[b] || ['look']), SPARE[b], SPARE[b]];

Object.assign(LIVE, {
  // ---- the camera: z how near, x and y where it has slid to. It is on a spring, so it never jumps ----
  cam: { z: 1, x: 0, y: 0, vz: 0, vx: 0, vy: 0, tz: 1, tx: 0, ty: 0, k: 60, shake: 0, st: 0 }, stop: 0,
  frame(x, y, z, k = 60, pull = .55) { const c = this.cam, W = this.box ? this.box.width : 0, H = this.box ? this.box.height : 0; if (!W) return; const hold = (v, a) => Math.max(a, Math.min(0, v)); c.tz = z; c.tx = hold(lerp(x, W / 2, pull) - x * z, W * (1 - z)); c.ty = hold(lerp(y, (this.deep || H) * .56, pull) - y * z, H * (1 - z)); c.k = k; },
  lookAt(a, z = 1.25, k = 60) { if (!a) return; if (!a.home) this.place(); this.frame(a.home.x + (a.off ? a.off[0] : 0), a.home.y - a.home.s * .5 + (a.off ? a.off[1] : 0), z, k); },
  both(a, b, z = 1.12, k = 50) { if (!a || !b) return; if (!a.home || !b.home) this.place(); this.frame((a.home.x + b.home.x) / 2, (a.home.y + b.home.y) / 2 - Math.max(a.home.s, b.home.s) * .4, z, k, .3); },
  easy(k = 34) { const c = this.cam; c.tz = 1; c.tx = c.ty = 0; c.k = k; },
  cut(z = 1, x = 0, y = 0) { Object.assign(this.cam, { z, x, y, vz: 0, vx: 0, vy: 0, tz: z, tx: x, ty: y, shake: 0 }); },
  jolt(n) { this.cam.shake = Math.min(1.5, Math.max(this.cam.shake, n)); wake(); },
  // the whole room stops for a moment when something lands
  hold(ms) { if (!S.fast) this.stop = Math.max(this.stop, ms / 1000); },
  shoot(dt) {
    const c = this.cam, d = 2 * Math.sqrt(c.k); for (let i = 0; i < 2; i++) for (const n of ['z', 'x', 'y']) { const v = 'v' + n; c[v] += ((c['t' + n] - c[n]) * c.k - c[v] * d) * dt / 2; c[n] += c[v] * dt / 2; }
    c.shake *= Math.exp(-dt * 6.5); c.st += dt; const a = c.shake > .01 ? c.shake * 9 : 0, sx = a * (Math.sin(c.st * 61) + .5 * Math.sin(c.st * 97 + 1)), sy = a * (Math.cos(c.st * 71) + .5 * Math.sin(c.st * 113)); c.sx = c.x + sx; c.sy = c.y + sy;
    const f = .6, z = 1 + (c.z - 1) * f, t = Math.abs(z - 1) < .0006 && Math.abs(c.sx) + Math.abs(c.sy) < .3 ? '' : `translate3d(${(c.sx * f).toFixed(2)}px,${(c.sy * f).toFixed(2)}px,0) scale(${z.toFixed(4)})`; if (t !== this.was) { this.was = t; for (const e of this.backs || []) e.style.transform = t; }
  },
  seen(x, y) { const c = this.cam; return [x * c.z + (c.sx || 0), y * c.z + (c.sy || 0)]; },

  // ---- loose things: whatever hangs from a beast is a little late, and swings past before it settles ----
  loose(a, dt) {
    const s = a.home.s, q = a.lo || (a.lo = { x: 0, y: 0, vx: 0, vy: 0, f: 0, u: 0, px: a.pos.x, py: a.pos.y }), dir = a.ally ? -1 : 1, cl = (v, m) => Math.max(-m, Math.min(m, v)); if (dt > .0005) { const f = cl(-(a.pos.x - q.px) * dir / dt / s, 9), u = cl(-(a.pos.y - q.py) / dt / s, 9); q.vx += (f - q.f) * .42; q.vy += (u - q.u) * .42; q.f = f; q.u = u; }
    q.px = a.pos.x; q.py = a.pos.y; for (const n of ['x', 'y']) { const v = 'v' + n; q[v] += (-q[n] * 105 - q[v] * 7.5) * dt; q[n] = cl(q[n] + q[v] * dt, .75); } a.fast = Math.hypot(q.f, q.u);
    const p = a.p; p.tail += q.x * .85 - q.y * .4; p.head += q.y * .16 - q.x * .1; p.wing += Math.max(-.35, -q.y * .7) * (a.m.rig.wings ? 1 : 0); { const m = STIFF[a.m.rig.body] || .62; p.arm = m * Math.tanh(p.arm / m); } p.wing = Math.max(-.46, Math.min(1.2, p.wing)); p.gx = q.x * .055; p.gy = q.y * .05;
  },
  // ghosts of where it was a moment ago, in the color of its kind
  trail(a) {
    const h = a.hist || (a.hist = []); h.push({ p: { ...a.p }, pos: { ...a.pos }, fast: a.fast }); if (h.length > 13) h.shift(); if (!(a.run && !a.hold && a.run.name !== 'keys')) { if (a.fast < 1.5) h.length = Math.max(0, h.length - 2); return; }
    const c = hex(REGIONS[typeOf(a.id)].c).map(v => v / 255); for (const [back, g] of [[10, .13], [7, .2], [4, .3]]) { const o = h[h.length - 1 - back]; if (o && o.fast > 1.8 && o.p.ghost < .5) this.beast(a, { ...o, gain: g * Math.min(1, o.fast / 5), c }); }
  },
  // a rim of light around a beast that is about to do something it is proud of
  aura(a) { a.halo = (a.halo || 0) + ((a.haloTo || 0) - (a.halo || 0)) * .12; if (a.halo < .02) return; const c = a.haloC || [1, .85, .5], t = this.t * 7; for (const [g, k] of [[1.05, .5], [1.11, .26], [1.2, .12]]) { const e = g + .012 * Math.sin(t + g * 40); this.beast(a, { p: a.p, pos: { x: a.pos.x, y: a.pos.y + a.home.s * (e - 1) * .42, gy: a.pos.gy }, gain: k * a.halo, c, grow: e }); } },
  shine(a, rune, on = 1) { if (!a) return; a.haloTo = on; if (rune) a.haloC = hex(RUNES[rune].c).map(v => v / 255); },

  // ---- what a landing blow looks like, by how it was struck ----
  blow(M, t, c, big = 1) {
    const w = '#fff3d6', dustUp = n => FX.spray(n, { k: 'puff', c: ['#cbbd9f', '#a89a86'], life: .9, d: 2.4, add: 0, a: .5, s2: t.r * .7 }, { x: t.x, y: t.base - 4, jx: t.r * .6, v0: 60, v1: 280, a0: -3.05, a1: -.09, s0: 10, s1: 26 });
    if (['swipe', 'maul', 'talon', 'scythe', 'pinch'].includes(M)) for (let i = 0; i < 3; i++) { const o = (i - 1) * t.r * .34; for (const [k, s] of [[c, .1], [w, .045]]) FX.add({ k: 'slash', x: t.x - t.r * .75 + o, y: t.y - t.r * .95, x1: t.x + t.r * .5 + o, y1: t.y + t.r * .85, s: t.r * s * big, c: k, life: .42, delay: i * .035 }); }
    else if (['peck', 'swoop', 'snap', 'strike', 'pounce', 'gulp', 'tongue', 'lash'].includes(M)) for (const [r, d] of [[-2.2, 0], [.9, .05]]) for (const [k, s] of [[c, 1], [w, .8]]) FX.add({ k: 'cres', x: t.x, y: t.y, s: t.r * .35 * s, s2: t.r * 1.15 * s * big, c: k, rot0: r, life: .4, delay: d });
    if (['slam', 'quake', 'leap', 'gore', 'maul', 'kick', 'spin'].includes(M)) { for (let i = 0; i < 2; i++) FX.ring(t.x, t.base, t.r * .2, t.r * (1.6 + i * .8) * big, i ? w : c, { q: .2, w: 6 - i * 3, life: .55, delay: i * .06 }); FX.spray(10 * big, { k: 'rock', c: '#8d8274', life: .8, g: 950, add: 0 }, { x: t.x, y: t.base - 6, jx: t.r * .5, v0: 120, v1: 420, a0: -2.7, a1: -.4, s0: 2, s1: t.r * .08 }); dustUp(9); } else dustUp(4);
    FX.add({ k: 'star', x: t.x, y: t.y, s: t.r * .35, s2: t.r * 1.5 * big, c: w, life: .2, vr: 2 }); FX.spray(16 * big, { k: 'glow', c: [c, w], life: .5, g: 260, d: 1.2 }, { x: t.x, y: t.y, v0: 160, v1: 620, s0: 2, s1: t.r * .06 });
  },
  // sound made visible: rings pushed out of an open mouth
  bellow(a, n = 5, c = '#ffffff') { if (!a || !a.m) return; const q = this.point(a, a.m.rig.mouth), d = a.ally ? 1 : -1, z = a.home.s; for (let i = 0; i < n; i++) FX.add({ k: 'ring', x: q[0], y: q[1], vx: d * z * 1.5, vy: -z * .12, s: z * .03, s2: z * (.15 + i * .02), q: 2.1, c: i % 2 ? c : '#ffffff', w: 3, a: .6, life: .5, delay: i * .075 }); },
  puffs(a, n = 8) { const s = this.spot(a); FX.spray(n, { k: 'puff', c: ['#d8ccb4', '#b3a58f'], life: .8, d: 2.2, add: 0, a: .45, s2: s.r * .7 }, { x: s.x, y: s.base, jx: s.r * .7, v0: 40, v1: 200, a0: -3.05, a1: -.09, s0: 8, s1: 20 }); },

  // ---- everyone comes in ----
  met: new WeakSet(),
  arrive() {
    const b = P.run && P.run.battle; if (!this.on || !b || b.turn !== 1 || this.met.has(b)) return; this.met.add(b); const foes = this.list.filter(a => !a.ally && !a.gone), el = foes.some(a => beast(a.id).elder); this.cut(); this.place(); const st = $('.stage'), q = S.fast ? .55 : 1;
    const come = (a, wait0) => { a.hold = { ghost: 1 }; const go = async () => { for (let i = 0; i < 60 && !a.m; i++) await wait(30); if (!this.list.includes(a) || a.run) { if (a.hold && a.hold.ghost === 1) a.hold = null; return; } a.hold = null; a.born = 1; const n = COME[beast(a.id).body] || 'bound', M = MOVE[n]; SND.move(n === 'dive' ? 'swoop' : n === 'crash' ? 'leap' : 'pounce', this.ear(a)); await this.play(a, n); if (!this.list.includes(a)) return; const big = n === 'crash' || beast(a.id).rarity === 'rare'; if (n !== 'drift' && n !== 'stalk') { this.puffs(a, a.ally ? 4 : 10); SND.land(n === 'dive' ? 'talon' : n === 'crash' ? 'slam' : 'pounce', this.ear(a), big && !a.ally); } if (!a.ally) { this.jolt(n === 'crash' ? .9 : .35); if (big) this.hold(50); } }; setTimeout(go, wait0 * q); };
    this.mates.forEach((a, i) => come(a, 260 + i * 110)); if (el) return; st.classList.add('meeting'); this.dusk = .5; this.duskTo = 0; foes.forEach((a, i) => come(a, 20 + i * 170)); this.lookAt(foes[0], 1.3, 50); this.cam.z = this.cam.tz; this.cam.x = this.cam.tx; this.cam.y = this.cam.ty; setTimeout(() => this.easy(22), 520 * q); setTimeout(() => st.classList.remove('meeting'), 950 * q);
    setTimeout(() => { const f = foes[0]; if (!this.on || !this.list.includes(f) || f.gone || !f.m) return; VOX.say(f.id, 'roar', this.ear(f), .6); this.bellow(f, 3, REGIONS[typeOf(f.id)].c); }, 1010 * q);
  },
  // the last blow of a fight: everything narrows to the one beast
  async finish(a, won) { const q = S.fast ? .5 : 1; this.lookAt(a, won ? 1.3 : 1.42, 90); this.duskTo = won ? .35 : .55; const s = this.spot(a), c = won ? '#ffe9a8' : RUNES[beast(a.id).runes[0]].c; FX.add({ k: 'rays', x: s.x, y: s.y, s: s.r * 1.2, s2: s.r * 4.4, c, life: 1.3 * q, vr: .5, a: .8 }); if (!won) { this.hold(130); this.jolt(1); } setTimeout(() => { this.easy(26); this.duskTo = 0; this.mates.forEach((m, i) => setTimeout(() => { if (this.on && !m.gone) { this.play(m, 'cheer'); if (!i) VOX.say(m.id, 'roar', this.ear(m), .6); } }, i * 110)); }, 620 * q); }
});
// breath is one solid rush of it, boiling forward, thin at the mouth and as wide as the target
const MURKY = new Set(['shadow', 'ash', 'rot', 'stone', 'root', 'spore']);
DRAWP.gush = (g, p, t) => {
  const [x0, y0] = p.from(), T = p.to(), e = Math.min(1, p.age / .15), b = Math.max(0, (t - .7) / .3), dx = T.x - x0, dy = T.y - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, N = 30, w0 = p.s, w1 = T.r * (p.thin ? .46 : .62), murk = MURKY.has(p.r), hot = '#' + mix(p.c, '#ffffff', .45).map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); if (b >= .99) return;
  for (const [spr, k, a, op] of murk ? [[puff(p.c), 2.1, .85, 'source-over'], [puff(hot), 1.1, .4, 'source-over']] : [[puff(p.c), 1.9, .8, 'source-over'], [spark(p.c), p.thin ? 1.5 : 2, p.thin ? .2 : .5, 'lighter'], [spark('#ffffff'), p.thin ? .55 : .8, p.thin ? .3 : .55, 'lighter']]) { g.globalCompositeOperation = op; for (let i = 0; i < N; i++) { const f = (i / N + p.age * 2.4) % 1, v = b + (e - b) * f; if (v < 0) continue; const w = lerp(w0, w1, Math.pow(v, 1.25)), o = Math.sin(p.age * 21 - v * 9 + i * 2.4) * w * .3, s = w * k * (.85 + .3 * Math.sin(i * 7.3)); g.globalAlpha = a * Math.min(1, (1 - t) * 4) * Math.min(1, f * 7) * (f > .9 ? (1 - f) * 10 : 1); g.drawImage(spr, x0 + dx * v + nx * o - s, y0 + dy * v + ny * o - s, s * 2, s * 2); } }
};
DRAWP.rays = (g, p, t, s) => { g.rotate(p.rot); g.drawImage(rays(p.c), -s, -s, s * 2, s * 2); };

// Lunges were over before they could be followed, and small idle movements looked like twitches. The table itself is slowed, so that guarding and landing keep time with it.
for (const k of new Set(Object.values(BITE))) MOVE[k][0] = Math.round(MOVE[k][0] * 1.22); for (const k of ['hop', 'twitch', 'ruffle', 'jab']) MOVE[k][0] = Math.round(MOVE[k][0] * 1.3);
// ---------- the acts themselves, restaged ----------
{
  const L = LIVE, was = { mount: L.mount, hurt: L.hurt, die: L.die, entrance: L.entrance, breath: L.breath, cast: L.cast, kneel: L.kneel };
  L.mount = function () { const again = this.on && $('.stage'); was.mount.call(this); if (!again) return; const st = $('.stage'), duel = st.closest('.duel'); this.backs = []; this.was = null; this.stop = 0; if (duel) { const far = document.createElement('i'); far.className = 'far'; st.prepend(far); this.backs = [far, ...$$('.air', st)]; } if (!P.run.battle || !this.met.has(P.run.battle) || !duel) this.cut(); this.shoot(0); if (duel) this.arrive(); };
  L.strikeOut = async function (a, to, rune, name) {
    const M = name || biteOf(a.id), big = !!beast(a.id).elder, q = S.fast ? .55 : 1, slow = big ? 1.18 : 1, lead = MOVE[M][0] * MOVE[M][1] * q * slow, c = rune ? RUNES[rune].c : REGIONS[typeOf(a.id)].c; this.last = a; VOX.say(a.id, 'strike', this.ear(a)); SND.move(M, this.ear(a)); this.both(a, to, 1.13, 46); setTimeout(() => this.on && this.lookAt(to, big ? 1.34 : 1.26, 150), lead * .66);
    if (M === 'tongue') setTimeout(() => { if (!this.on) return; const p = this.point(a, a.m ? a.m.rig.mouth : [0, 0]), t = this.spot(to); FX.add({ k: 'tongue', x: p[0], y: p[1], x1: t.x, y1: t.y, s: a.home.s * .035, life: .34 * (S.fast ? .6 : 1), add: 0, c: '#d2566a' }); }, q * 760 * .4);
    await this.play(a, M, { to, slow }); if (!this.on) return; SND.land(M, this.ear(to), big, a.id); this.blow(M, this.spot(to), c, big ? 1.35 : 1); this.hold(big ? 110 : 75); this.jolt(big ? 1.1 : .6); setTimeout(() => this.easy(), 210 * q);
  };
  L.breath = function (a, to, rune, ms = 330, still = false) {
    was.breath.call(this, a, to, rune, ms * 1.3, still); /* still: the rune is already on its way, and has made its sound */ this.jolt(.35);
    // and through the middle of it, a solid rush of color
    if (a.home && a.m) { const d = a.ally ? 1 : -1, t = to && to !== a ? to : null, from = () => this.point(a, a.m.rig.mouth); FX.add({ k: 'gush', x: 0, y: 0, from, to: () => { if (t) return this.spot(t); const q = from(); return { x: q[0] + d * a.home.s, y: q[1], r: a.home.s * .3 }; }, r: rune, c: RUNES[rune].c, s: a.home.s * .035 + 2, life: ms * 1.6 / 1000, solid: 1, thin: still }); }
    if (to && to !== a && !still) { this.both(a, to, 1.15, 40); setTimeout(() => this.easy(), ms + 260); }
  };
  L.cast = function (owners, e, to) { const T = to === 'me' ? null : this.foe(to); if (T) this.lookAt(T, 1 + .05 * e.runes.length, 26); if (e.runes.length > 2 || e.great) for (const u of owners) { const m = this.mate(u); if (m) { this.shine(m, e.runes[0]); setTimeout(() => this.shine(m, null, 0), 620); } } setTimeout(() => this.easy(), S.fast ? 520 : 1000); if (!T) return was.cast.call(this, owners, e, to);
    // thrown at a foe: each beast pours out its rune the way the foes do, and the rune itself rides in front
    const q = S.fast ? .55 : 1, last = Math.max(0, e.runes.length - 1) * 110 * q; e.runes.forEach((r, i) => { const a = owners.map(u => this.mate(u))[i] || this.mates[i % this.mates.length]; if (!a) return;
      setTimeout(() => { if (!this.on) return; VOX.say(a.id, 'call', this.ear(a), .5); if (!a.run || a.run.name !== 'breathe') this.play(a, 'breathe', { to: T }); }, i * 110 * q);
      setTimeout(() => { if (!this.on || !a.home || !T.home) return; SND.fly(1, r); const p = this.point(a, a.m ? a.m.rig.mouth : [0, 0]), t = this.spot(T); FX.fly(p[0], p[1], t.x, t.y, r, .36 * q, a.home.s); if (r === 'storm') for (let j = 0; j < 3; j++) FX.add({ k: 'bolt', x: 0, y: 0, pts: zig(p[0], p[1], t.x + rnd2(-.3, .3) * t.r, t.y + rnd2(-.3, .3) * t.r), c: RUNES.storm.c, w: j ? .6 : 1.2, life: .3, delay: j * .09 }); this.breath(a, T, r, 260 * q, true); }, (i * 110 + 390) * q); });
    return new Promise(ok => setTimeout(ok, last + 740 * q)); };
  L.sig = async function (uid, rune, to, hits) {
    const a = this.mate(uid); if (!a) return wait(200); const T = to === 'me' ? null : this.foe(to), c = RUNES[rune].c, q = S.fast ? .5 : 1, nap = ms => wait(ms * q);
    // the room goes dark and closes in on one beast
    this.lookAt(a, 1.6, 80); this.duskTo = .62; this.shine(a, rune, 1.3); const s0 = this.spot(a); FX.add({ k: 'rays', x: s0.x, y: s0.y, s: s0.r, s2: s0.r * 5, c, life: 1 * q, vr: .8 }); FX.add({ k: 'sigil', x: s0.x, y: s0.y, s: s0.r * 2.6, runes: [rune], c, life: .95 * q, vr: 1.6 }); VOX.say(a.id, 'roar', this.ear(a), .85); this.play(a, 'roar', { slow: .8 }); await nap(240); this.bellow(a, 4, c); this.jolt(.45); { const s = this.spot(a); FX.spray(26, { k: 'glow', c: [c, '#ffffff'], life: .8, g: -160, d: .8 }, { x: s.x, y: s.base, jx: s.r * 1.2, v0: 20, v1: 160, a0: -2.3, a1: -.8, s0: 3, s1: 10 }); } await nap(400);
    if (T && hits) { await this.strikeOut(a, T, rune); HITS[rune](FX, this.spot(T), 1.5, c); this.hold(110); this.jolt(1.2); const s = this.spot(T); FX.ring(s.x, s.y, s.r * .3, s.r * 2.4, c, { life: .6, w: 7 }); this.duskTo = 0; setTimeout(() => this.shine(a, null, 0), 300 * q); }
    else if (T) { this.play(a, 'breathe', { to: T }); await nap(410); this.breath(a, T, rune, 460); await nap(360); HITS[rune](FX, this.spot(T), 1.15, c); this.jolt(.7); this.duskTo = 0; this.shine(a, null, 0); }
    else { this.easy(50); for (const m of this.mates) { this.shine(m, rune); this.play(m, 'swell'); } await nap(320);  await nap(340); this.duskTo = 0; for (const m of this.mates) this.shine(m, null, 0); }
  };
  L.hurt = function (to, n, src) {
    const a = this.who(to); if (!a) return; const f = to === 'me' ? null : P.run.battle && P.run.battle.foes[a.i], part = n / (f ? f.max : maxHp(P)), hard = n && (part > .16 || n > 30); if (n) { this.jolt(Math.min(1.1, .25 + part * 2.6)); if (hard) this.hold(70); }
    if (hard && !a.hold && !(a.run && ['call', 'swell', 'roar', 'reel'].includes(a.run.name))) { if (to === 'me' && src === 'hit' && this.cur && this.cur.run && this.jabs++) this.play(this.cur, 'jab', { after: () => { this.cur && !this.cur.hold && this.play(this.cur, 'hop'); } }); VOX.say(a.id, 'hurt', this.ear(a), Math.min(1, .5 + part * 2)); this.play(a, 'reel', { amp: Math.min(1.35, .8 + part * 1.4) }); this.puffs(a, 5); } else was.hurt.call(this, to, n, src);
    if (to === 'me' && hard) for (const m of this.mates) if (m !== a && !m.run) this.play(m, 'guard', { amp: 1.6 });
  };
  L.die = async function (to, won) { const a = this.foe(to), b = P.run.battle, end = b && b.foes.every(f => f.dead); if (a && end) this.finish(a, won); await was.die.call(this, to, won); if (end) await wait(S.fast ? 250 : 620); };
  L.kneel = function (to) { const a = this.foe(to); if (a) { this.lookAt(a, 1.3, 30); this.duskTo = .4; this.shine(a, beast(a.id).runes[0]); setTimeout(() => { this.easy(); this.duskTo = 0; this.shine(a, null, 0); }, 1500); } return was.kneel.call(this, to); };
  // an Elder: first only its eyes, very near; then the room draws back and back to fit the rest of it in
  L.entrance = async function () { const a = this.list.find(x => !x.ally), big = a && beast(a.id).elder; if (big) { if (!a.home) this.place(); const e = a.m ? a.m.rig.eyes[0] : null, y = a.home.y - a.home.s * .62; this.frame(a.home.x - a.home.s * (e ? .5 - e.u : .15), y, 2.1, 60, .7); Object.assign(this.cam, { z: this.cam.tz, x: this.cam.tx, y: this.cam.ty }); const q = S.fast ? .5 : 1; setTimeout(() => !this.skip && this.on && this.frame(a.home.x, a.home.y - a.home.s * .5, 1.3, 7), 1250 * q); } try { await was.entrance.call(this); } finally { this.easy(40); const st = $('.stage.arriving'); if (st) { st.classList.remove('arriving'); this.duskTo = 0; if (a) a.hold = null; const n = $('#banner'); if (n) n.innerHTML = ''; } } };
  // your own way in: the beast on the cover
  L.cover = function () { const el = $('.coverBeast'), st = $('.coverArt'); if (!el || !alive3() || !(this.on = this.start())) return; this.list = []; this.victim = null; this.dusk = this.duskTo = 0; this.backs = []; this.cut(); st.append(this.cv); const a = { key: 'cover', id: FACE, el, ally: false, i: -1, born: 0, seed: 3, blink: 2, shut: 0, fid: 1.2, run: null, hold: null, armor: 0, armorTo: 0, tint: [0, 0, 0, 0], tintTo: [0, 0, 0, 0], shade: 0, shadeTo: 0, nap: 0, napTo: 0, last: { ...POSE }, gone: false }; this.list.push(a); this.look = 0; ART.want([FACE]); const up = () => { if (!this.on || !this.list.includes(a)) return; if (!a.m) return setTimeout(up, 60); el.style.opacity = 0; }; up(); wake(); };
}
