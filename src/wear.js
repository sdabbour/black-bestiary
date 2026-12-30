// What a beast wears and carries, drawn: crowns that sit on its head and move with it, and weapons that float at its back until it uses one of its runes.
// The rules are in arms.js, the pictures come from art/src/arms.cpp, and where each head is from hats.js.
const RIM = { leaves: [.504, .526, .42], ember: [.501, .62, .408], antler: [.497, .639, .4], shell: [.5, .57, .4], star: [.498, .617, .414], gold: [.5, .676, .397] }; // the ring of each crown in its own picture: its middle, and half its width
const SWING = { sword: 'cut', axe: 'cut', hammer: 'cut', scythe: 'cut', twin: 'cut', trident: 'stab', spear: 'stab', knives: 'cut', ring: 'throw', bow: 'shoot', staff: 'ring', shield: 'bash' };
const crownBox = (id, c) => { const h = HATS[plainOf(id)] || [.3, .2, .05, 0], [x, y, k] = RIM[c]; return { h, x, y, w: h[2] / k }; };

// ---------- on a page ----------
// a beast with everything it has on. t: anything with an id, and maybe a coat, a crown and a weapon
const armPic = (w, cls = '') => `<img class="armP ${cls}" alt="" draggable="false" decoding="async" src="${ART.url('a/' + w)}">`;
function crownTag(id, c, back) { const { h, x, y, w } = crownBox(id, c), n = v => (v * 100).toFixed(2) + '%'; return `<img class="crownP" alt="" draggable="false" src="${ART.url('a/c-' + c + (back ? '-back' : ''))}" style="width:${n(w)};left:${n(h[0] - x * w)};top:${n(h[1] - y * w)};transform-origin:${n(x)} ${n(y)};transform:rotate(${h[3]}deg)">`; }
const fig = (t, px = 220, arms = false, cls = '') => { const c = t.crown && RIM[t.crown] ? t.crown : null; return `<span class="fig ${cls}">${arms && t.w ? armPic(t.w, 'k-' + ARMS[t.w].k) : ''}${c ? crownTag(t.id, c, true) : ''}${pic(lookOf(t), '', px)}${c ? crownTag(t.id, c) : ''}</span>`; };

// ---------- on the stage ----------
Object.assign(LIVE, {
  sprites: {},
  // a picture ready for the picture machine, or null while it is on its way
  sprite(n) {
    const s = this.sprites[n]; if (s) return s.tex ? s : null; const o = this.sprites[n] = {}; ART.load('a/' + n).then(im => {
      if (!this.gl || this.lost || this.sprites[n] !== o) return; const gl = this.gl, cv = mkCanvas(256, 256), g = cv.getContext('2d'), t = gl.createTexture(); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 256, 256); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); o.tex = t; wake();
    }).catch(() => { }); return null;
  },
  // half of its crown: the far half goes behind the head and the near half in front, so ears and horns stand up through it
  crownOn(a, back) {
    if (!a.crown || !RIM[a.crown] || !a.m) return; const s = this.sprite('c-' + a.crown + (back ? '-back' : '')); if (!s) return; const gl = this.gl, u = this.u, { h, x, y, w } = crownBox(a.id, a.crown), R = a.m.rig, r = h[3] * Math.PI / 180, k = Math.cos(r), n = Math.sin(r), A = R.eyes[0] ? R.eyes[0].A : R.at(h[0], h[1] + h[2]);
    gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.uniform4f(u.jaw, 0, 0, 0, 0); gl.uniform1f(u.mode, 12); this.quad([[0, 0], [1, 0], [0, 1], [1, 1]].map(([p, q]) => { const dx = (p - x) * w, dy = (q - y) * w; return [h[0] + dx * k - dy * n, h[1] + dx * n + dy * k, ...A, p, q]; }));
  },
  // where its weapon waits: over its back, leaning toward whoever is in front of it
  slung(a) { const p = a.p, R = a.m.rig, z = a.home.s * this.cam.z * (1 + (p.z || 0)), [X, Y] = this.seen(a.pos.x, a.pos.y), dir = a.ally ? -1 : 1, T = this.t + a.seed, big = SWING[ARMS[a.w].k] === 'bash' || ARMS[a.w].k === 'ring'; return { x: X + dir * z * R.wide * .33, y: Y - z * (R.tall * .74 + .015 * Math.sin(T * 1.5)) * p.sy, r: -dir * (big ? .1 : .42) + .05 * Math.sin(T * 1.1), z: z * (big ? .34 : .5), a: (1 - p.ghost) * a.born, dir }; },
  stamp(s, x, y, z, r, alpha, dir, hue) {
    const gl = this.gl, u = this.u, k = Math.cos(r) * z, n = Math.sin(r) * z; this.plain(); gl.uniform4f(u.body, 0, 0, 1, .5); gl.uniform2f(u.at, x, y); gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.uniform1f(u.shade, 0); gl.uniform1f(u.flash, 0); const v = [[0, 0], [1, 0], [0, 1], [1, 1]].map(q => [...q, ...Array(8).fill(0), ...q]);
    if (hue) { gl.uniform4f(u.m, k * 1.16 * dir, -n * 1.16, n * 1.16 * dir, k * 1.16); gl.uniform1f(u.mode, 7); gl.uniform1f(u.gain, .34 * alpha); gl.uniform4f(u.tint, ...hue, 1); this.quad(v); } gl.uniform4f(u.m, k * dir, -n, n * dir, k); gl.uniform1f(u.ghost, 1 - alpha); gl.uniform1f(u.mode, 12); this.quad(v);
  },
  // over: the pass that comes after every beast has been drawn, for a weapon in the middle of its blow
  weapon(a, over) {
    if (!a.w || !ARMS[a.w]) return; const s = this.sprite(a.w); if (!s) return; const b = a.blow, q = this.slung(a), hue = a.wc || (a.wc = hex(RUNES[ARMS[a.w].r].c).map(v => v / 255)); if (!!b !== !!over) return; if (!b) { if (q.a > .02) this.stamp(s, q.x, q.y, q.z, q.r, q.a, q.dir, hue); return; }
    const t = Math.min(1, (this.t - b.t0) / b.d), T = this.spot(b.T), box = this.box || { left: 0, top: 0 }, tx = T.x - box.left, ty = T.y - box.top, e = (x, y) => smooth(x, y, t), side = tx > q.x ? 1 : -1, to = Math.atan2(ty - q.y, tx - q.x) + Math.PI / 2, big = Math.max(q.z * 1.25, T.r * 1.5); let x = q.x, y = q.y, r = q.r, z = q.z, al = q.a;
    if (b.how === 'cut') { const up = e(0, .28), go = e(.26, .56), cut = e(.4, .66); x = lerp(q.x, tx - side * T.r * .55, go); y = lerp(q.y - up * q.z * .5, ty - T.r * .1, go); r = lerp(q.r, -side * 1.15, up) + side * 2.5 * cut; z = lerp(q.z, big, up); }
    else if (b.how === 'stab') { const up = e(0, .26), go = e(.32, .54), back = e(.6, .72); r = lerp(q.r, to, up); z = lerp(q.z, big, up); const d = lerp(-.25, 0, go), far = lerp(0, 1, go) - back * .25; x = lerp(q.x, tx, far) + Math.sin(to) * z * (d - .3 * go); y = lerp(q.y, ty, far) - Math.cos(to) * z * (d - .3 * go); }
    else if (b.how === 'throw') { const go = e(.12, .52), home = e(.58, .96), k = go - home; x = lerp(q.x, tx, k); y = lerp(q.y, ty, k) - Math.sin(Math.PI * k) * T.r * (home > 0 ? -.5 : .7); r = q.r + this.t * 26 * Math.min(1, t * 6) * side; z = lerp(q.z, big * .8, e(0, .2) - home); }
    else if (b.how === 'bash') { const up = e(0, .24), go = e(.3, .52); x = lerp(q.x - side * up * q.z * .5, tx - side * T.r * .4, go); y = lerp(q.y, ty, go); r = lerp(q.r, 0, up) + side * .16 * Math.sin(e(.5, .8) * 9) * (1 - e(.6, .8)); z = lerp(q.z, big, go); }
    else if (b.how === 'shoot') { const up = e(0, .3), aim = to - side * Math.PI / 2; r = lerp(q.r, aim, up); z = lerp(q.z, q.z * 1.45, up) * (1 + .05 * Math.sin(e(.3, .5) * Math.PI)); x = q.x + side * up * q.z * .5 - side * e(.44, .5) * q.z * .16; y = q.y - up * q.z * .3; }
    else { const up = e(0, .24); z = lerp(q.z, q.z * 1.4, up); y = q.y - up * q.z * .4; x = q.x + side * up * q.z * .35; r = q.r + Math.sin(t * 22) * .36 * (1 - t); }
    const thrown = b.how === 'throw'; if (!thrown) { al *= 1 - e(.74, .86); if (t > .86) { const k = e(.86, 1); this.stamp(s, q.x, q.y, q.z, q.r, q.a * k, q.dir, hue); } } if (al > .02) this.stamp(s, x, y, z, r, al, q.dir, hue); if (t >= 1) a.blow = null;
  },
  // its weapon strikes. The promise resolves as the blow lands
  async arm(uid, w, to, n = 1) {
    const a = this.mate(uid), T = this.foe(to), A = ARMS[w], c = RUNES[A.r].c, how = SWING[A.k], q = S.fast ? .5 : 1; if (!a || !T || !a.m || !a.home || !T.home) return wait(160); const x = this.ear(a), far = this.ear(T); a.w = w; a.blow = { t0: this.t, d: .92 * q, T, how }; this.shine(a, A.r, .8); setTimeout(() => this.shine(a, null, 0), 620 * q); SND.draw(A.k, x); wake();
    if (how === 'shoot') { await new Promise(r => setTimeout(r, 400 * q)); if (!this.on) return; const o = this.slung(a), b = this.box, t = this.spot(T); SND.fly(1, A.r); for (let i = 0; i < n; i++) setTimeout(() => this.on && FX.fly(b.left + o.x + o.z * .6, b.top + o.y - o.z * .3, t.x + rnd2(-.4, .4) * t.r, t.y + rnd2(-.4, .4) * t.r, A.r, .2 * q, a.home.s * .8), i * 70 * q); await new Promise(r => setTimeout(r, 190 * q)); }
    else if (how === 'ring') { await new Promise(r => setTimeout(r, 300 * q)); if (!this.on) return; const o = this.slung(a), b = this.box, t = this.spot(T); for (let i = 0; i < 3; i++) { FX.ring(b.left + o.x, b.top + o.y - o.z * .4, o.z * .1, o.z * (1.3 + i * .4), c, { life: .7, w: 5 - i, delay: i * .12 }); } await new Promise(r => setTimeout(r, 200 * q)); FX.ring(t.x, t.y, t.r * .2, t.r * 1.5, c, { life: .6, w: 6 }); }
    else { this.both(a, T, 1.08, 40); await new Promise(r => setTimeout(r, 480 * q)); }
    if (!this.on) return; const t = this.spot(T); SND.steel(A.k, far); SND.burst(A.r, far, .7); if (how !== 'shoot' && how !== 'ring') this.blow({ cut: A.k === 'hammer' ? 'slam' : 'scythe', stab: 'peck', throw: 'swoop', bash: 'gore' }[how], t, c, 1.05); HITS[A.r](FX, t, .8, c); this.hold(60); this.jolt(.5); setTimeout(() => this.easy(), 200 * q);
  }
});
{ // everything above is hung on the stage as it was: the crown inside the drawing of a beast, the weapon behind it, or over everyone while it strikes
  const L = LIVE, was = { beast: L.beast, trail: L.trail, draw: L.draw, mount: L.mount };
  L.trail = function (a) { if (a.w && !a.gone) this.weapon(a); was.trail.call(this, a); };
  L.wear = function (a, t) { a.look = lookOf(t); a.crown = t.crown; if (a.w !== t.w) { a.w = t.w; a.wc = null; } };
  // something was put on or taken off while the beast is standing there
  L.redress = function (t) { for (const a of this.list) if (a.key === 'host' ? a.uid === t.uid : a.key === 'm' + t.uid) { const old = a.look; this.wear(a, t); if (old !== a.look) { const next = a.look; a.look = old; ART.load('b/' + next).then(() => { a.look = next; a.next = next; wake(); }).catch(() => { }); } } wake(); };
}
