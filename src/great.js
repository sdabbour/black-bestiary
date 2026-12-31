// What a special or a great beast does in a fight that no other beast does. The rules of it are in families.js and engine.js.
// Its own light shines all the way from the middle. The rays in air.js leave a dark round middle, which is the black sun and belongs to Elders.
const OWNLIGHT = {}, ownLight = c => OWNLIGHT[c] || (OWNLIGHT[c] = (() => {
  const v = mkCanvas(640, 640), g = v.getContext('2d'), fill = (r, k, a, w) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, rgb(mix(c, '#ffffff', .3), k)); q.addColorStop(.45, rgb(hex(c), k * .42)); q.addColorStop(1, rgb(hex(c), 0)); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, a - w, a + w); g.fill(); };
  g.translate(320, 320); g.globalCompositeOperation = 'lighter'; fill(250, .5, 0, Math.PI); for (let i = 0; i < 26; i++) { const a = (i + rnd2(-.4, .4)) / 26 * TAU, w = rnd2(.03, .09), l = rnd2(200, 318); for (let j = 1; j < 4; j++) fill(l, .13, a, w * j / 3); } return v;
})());
DRAWP.ownLight = (g, p, t, s) => { g.rotate(p.rot); g.drawImage(ownLight(p.c), -s, -s, s * 2, s * 2); };
// While one of them makes its big move, its own figure stands in the air above it, drawn in stars.
DRAWP.figure = (g, p, t) => { OUTLINE.draw(g, p.id, p.x0, p.y0, p.s, { flip: true, part: Math.min(1, p.age / (p.life * .4)), a: p.bright * Math.min(1, (1 - t) * 3.5), t: p.age, c: p.c }); };
Object.assign(VENT, {
  'wondrous-stag': { k: 'glow', c: ['#fff3c4', '#cfe0ff', '#ffffff'], x: [-9, 9], y: [-26, -8], z: [3, 8], l: [.6, 1.4] },
  ursa: { k: 'glow', c: ['#dff0ff', '#ffffff'], x: [-6, 6], y: [-14, -2], z: [3, 7], l: [.5, 1.1] }
});
{
  const L = LIVE, was = { sig: L.sig, cast: L.cast, tick: L.tick }, GOLD = ['#fff3c4', '#ffe08a', '#ffffff'];
  const crowned = () => L.mates.filter(a => rankOf(a.id) > 2 && a.m && a.home && !a.gone), tips = a => a.m.rig.vents.map(v => L.point(a, v)), held = () => { const b = P && P.run && P.run.battle; return !!b && b.me.boost > 0; };
  // a star that leaves one place and comes down in another, with its tail behind it
  const shoot = (x, y, x1, y1, over, s, life, delay = 0) => FX.add({ k: 'glow', x, y, path: [x, y, (x + x1) / 2, over, x1, y1], s, c: any(GOLD), life, delay, solid: 1, trail: '#ffe9a0' });
  L.figure = function (a, k, life) { const B = this.box; FX.add({ k: 'figure', x: 0, y: 0, id: k, x0: B.left + B.width / 2, y0: B.top + this.deep * .47, s: Math.min(this.deep * .4, B.width * .8 * OUTLINE.made[k].tall / OUTLINE.made[k].wide), bright: .95, life, solid: 1, c: '#dfe6ff' }); };
  L.sig = async function (uid, rune, to, hits) {
    const a = this.mate(uid), k = a && kinOf(a.id); if (!k || !a.home || !a.m || !await OUTLINE.load(k).catch(() => null)) return was.sig.call(this, uid, rune, to, hits);
    if (rankOf(k) > 2) return this.crown(a, k, rune); this.figure(a, k, 2.1 * (S.fast ? .55 : 1)); return was.sig.call(this, uid, rune, to, hits);
  };
  // The Wondrous Stag. The stars in its antlers light one after another, go up, and come down on everyone at once. The antlers stay lit until your next spell, which takes that light with it
  L.crown = async function (a, k, rune) {
    const q = S.fast ? .5 : 1, nap = ms => wait(ms * q), z = () => a.home.s * this.cam.z; this.lookAt(a, 1.6, 50); this.duskTo = .74; this.shine(a, rune, 1.2); VOX.say(a.id, 'call', this.ear(a)); await nap(520); if (!this.on) return;
    const V = a.m.rig.vents.map((v, i) => i).sort((i, j) => a.m.rig.vents[j][1] - a.m.rig.vents[i][1]); a.lit = 0; for (const i of V) { const [x, y] = this.point(a, a.m.rig.vents[i]); FX.add({ k: 'star', x, y, s: z() * .02, s2: z() * .07, c: '#ffe9a0', life: .55 * q, vr: 1 }); FX.ring(x, y, 1, z() * .05, '#ffe9a0', { life: .4 * q, w: 2 }); SND.star(a.lit++); await nap(92); if (!this.on) return; }
    this.figure(a, k, 2.6 * q); this.play(a, 'rear', { slow: .95 }); await nap(260); VOX.say(a.id, 'roar', this.ear(a)); this.bellow(a, 5, '#ffe9a0'); { const s = this.spot(a); FX.add({ k: 'ownLight', x: s.x, y: s.y - s.r, s: s.r, s2: s.r * 5, c: '#ffe9a0', life: 1.2 * q, vr: .5 }); } this.jolt(.5); await nap(900); if (!this.on) return;
    // up
    this.easy(26); SND.great(); const B = this.box, T = this.list.filter(f => !f.ally && !f.gone && f.home), top = B.top - 30; for (const [x, y] of tips(a)) shoot(x, y, x + rnd2(-40, 40), top, y - 60, z() * .035, .42 * q, rnd2(0, .16) * q); await nap(520); if (!this.on) return;
    // and down
    T.forEach((f, i) => { const s = this.spot(f), n = T.length > 1 ? 5 : 9; for (let j = 0; j < n; j++) shoot(s.x + rnd2(-1.6, 1) * s.r, top, s.x + rnd2(-.55, .55) * s.r, s.y + rnd2(-.5, .5) * s.r, (top + s.y) / 2, s.r * .12, .4 * q, (i * .07 + j * .035) * q); }); await nap(400); if (!this.on) return;
    for (const f of T) { const s = this.spot(f); HITS.star(FX, s, T.length > 1 ? 1.2 : 1.6, '#ffe9a0'); FX.ring(s.x, s.y, s.r * .3, s.r * 2.4, '#ffe9a0', { life: .6, w: 7 }); } this.jolt(1.2); this.hold(110); this.duskTo = 0; await nap(260);
  };
  L.cast = function (owners, e, to) {
    const T = e.boost && to !== 'me' ? this.foe(to) : null, q = S.fast ? .55 : 1, at = (Math.max(0, e.runes.length - 1) * 110 + 390) * q; if (e.boost) for (const a of crowned()) {
      a.haloTo = 0; this.play(a, 'swell'); setTimeout(() => { if (!this.on || !a.home) return; for (const [x, y] of tips(a)) { const s = T && T.home ? this.spot(T) : { x, y: y - a.home.s * .5, r: 10 }; shoot(x, y, s.x + rnd2(-.3, .3) * s.r, s.y + rnd2(-.3, .3) * s.r, Math.min(y, s.y) - a.home.s * .5, a.home.s * .04, .42 * q, rnd2(0, .1) * q); } }, Math.max(0, at - 90 * q));
    } if (T) setTimeout(() => { if (!this.on || !T.home) return; const s = this.spot(T); FX.add({ k: 'star', x: s.x, y: s.y, s: s.r * .5, s2: s.r * 2.6, c: '#ffe9a0', life: .34, vr: 2 }); FX.ring(s.x, s.y, s.r * .3, s.r * 2.8, '#ffe9a0', { life: .6, w: 9 }); this.jolt(1.3); this.hold(120); }, at + 350 * q); return was.cast.call(this, owners, e, to);
  };
  // its antlers burn for as long as the next spell has their light coming
  L.tick = function (dt) {
    was.tick.call(this, dt); this.glint = (this.glint || 0) - dt; if (this.glint > 0 || !this.on || !$('#hand')) return; this.glint = .12; const on = held(); for (const a of crowned()) { if (on) { a.haloTo = Math.max(a.haloTo || 0, .55); a.haloC = [1, .9, .62]; a.lit2 = true; FX.idle = true; try { for (const [x, y] of tips(a)) FX.add({ k: Math.random() < .16 ? 'star' : 'glow', x, y, s: a.home.s * rnd2(.022, .04), c: any(GOLD), life: .34, rot: rnd2(0, 6) }); } finally { FX.idle = false; } } else if (a.lit2) { a.lit2 = false; a.haloTo = 0; } }
  };
}
