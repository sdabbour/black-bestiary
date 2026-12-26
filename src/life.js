// The small things that move behind a fight: falling water, lanterns, dragons a long way off. Each place is drawn over its painted picture,
// so positions are given the way the picture was made: as spots in the world it shows, seen from where its viewer stood.
const SOFT = {}, softly = c => SOFT[c] || (SOFT[c] = (() => { const v = mkCanvas(96, 96), g = v.getContext('2d'), q = g.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, rgb(hex(c), .9)); q.addColorStop(.45, rgb(hex(c), .42)); q.addColorStop(1, rgb(hex(c), 0)); g.fillStyle = q; g.fillRect(0, 0, 96, 96); return v; })());
const wave = (t, s) => Math.sin(t * 7.3 + s * 5) * .4 + Math.sin(t * 12.7 + s * 9) * .3 + Math.sin(t * 3.1 + s) * .3; // a flame's unsteadiness
const EYES = { forge: 2.7, deep: 2.5, wild: 2.3, grave: 2.4, sky: 2.6, veil: 2.6 }; // how high the viewer stood in each place
class Bit { // everything a place needs to draw with
  constructor(m, w, h, IW, IH, k, dt) { const U = IH / 720 * k; Object.assign(this, { m, g: m.g, w, h, dt, t: m.t, U, dim: m.dim, tall: IW < IH * 1.3, ox: w / 2 - IW / 2 * k, oy: m.fit === 'bottom' ? h - IH * k : h / 2 - IH / 2 * k, sw: IW * k, sh: IH * k, gy: .755 }); this.st = m.st = m.st || {}; this.eye = EYES[m.region]; }
  // a spot in the world: x to the right, y up, z away from you (below nought); and how many of the picture's units one step is, out there
  to(x, y, z) { const q = .5 / (-z * .44523 * (this.tall ? 1 : .84)); return [this.ox + this.sw * .5 + x * q * this.sh, this.oy + (.655 - (y - this.eye) * q) * this.sh]; }
  far(z) { return 360 / (-z * .44523 * (this.tall ? 1 : .84)); }
  at(x, y, dx = 0, dy = 0) { return [this.ox + x * this.sw + dx * this.U, this.oy + y * this.sh + dy * this.U]; }
  add(a = 1) { this.g.globalCompositeOperation = 'lighter'; this.g.globalAlpha = Math.max(0, Math.min(1, a * this.dim)); return this.g; }
  over(a = 1) { this.g.globalCompositeOperation = 'source-over'; this.g.globalAlpha = Math.max(0, Math.min(1, a * this.dim)); return this.g; }
  glow([x, y], r, c, a) { const g = this.add(a), s = r * this.U; g.drawImage(spark(c), x - s, y - s, s * 2, s * 2); }
  puff([x, y], r, c, a, flat = 1) { const g = this.over(a), s = r * this.U; g.drawImage(softly(c), x - s, y - s * flat, s * 2, s * 2 * flat); }
  flame([x, y], s, c, i) { const v = wave(this.t, i), g = this.add(.92), q = s * this.U, h = q * (2.3 + v * .5), b = v * q * .5; g.fillStyle = '#fff3d6'; g.beginPath(); g.moveTo(x + b, y - h); g.quadraticCurveTo(x + q, y - q * .7, x, y); g.quadraticCurveTo(x - q, y - q * .7, x + b, y - h); g.fill(); this.glow([x, y - q], s * (9 + v * 2.4), c, .3 + v * .14); }
  line(p, w, c, a = 1) { const g = this.over(a); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w * this.U; g.strokeStyle = c; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); }
  // a thing that comes round every so often: 0 to 1 while it is here, or -1
  now(k, every, last, first = 2) { const s = this.st; if (s[k] === undefined) s[k] = this.t + first + Math.random() * every * .5; const e = this.t - s[k]; if (e > last) { s[k] = this.t + every * (.6 + Math.random() * .8); s[k + 'n'] = (s[k + 'n'] || 0) + 1; s[k + 'r'] = Math.random(); return -1; } if (s[k + 'r'] === undefined) s[k + 'r'] = Math.random(); return e < 0 ? -1 : e / last; }
}
// light sliding down a fall that hangs from one spot in the world to another
function runWater(b, x, y0, y1, z, w, c, n = 12) { for (let i = 0; i < n; i++) { const p = (b.t * (.3 + i % 3 * .07) + i * .618) % 1, e = ((i * .377 + .1) % 1) * 2 - 1, q = p * p * .6 + p * .4, k = Math.min(1, q + .09), g = b.over(.8 * Math.sin(p * Math.PI)); g.lineCap = 'round'; g.lineWidth = Math.max(.7, w * .3 * b.far(z) * b.U * (.5 + i % 3 * .3)); g.strokeStyle = i % 3 ? '#ffffff' : c; g.beginPath(); g.moveTo(...b.to(x + e * w * (1 + q), lerp(y0, y1, q), z)); g.lineTo(...b.to(x + e * w * (1 + k), lerp(y0, y1, k), z)); g.stroke(); } }
// light on water, wider and slower as it comes toward you
function glitter(b, y0, y1, w0, w1, cs, n = 40, x0 = .5) { for (let i = 0; i < n; i++) { const s = (i * .618) % 1, v = b.t * (.2 + s * .14) + i * .37, p = v % 1, r = Math.floor(v), k = ((i * .377 + r * .193) % 1) ** .8, e = ((i * .731 + r * .41) % 1) - .5, [X, Y] = b.at(x0 + e * lerp(w0, w1, k), lerp(y0, y1, k)), g = b.over(.85 * Math.sin(p * Math.PI)); g.fillStyle = cs[i % cs.length]; g.beginPath(); g.ellipse(X, Y, (4 + k * 15) * b.U, (.6 + k * 1.1) * b.U, 0, 0, TAU); g.fill(); } }
// one petal or leaf, turning over as it falls
function petal(g, x, y, s, a, turn, c) { g.save(); g.translate(x, y); g.rotate(a); g.scale(1, .28 + .72 * Math.abs(turn)); g.fillStyle = c; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(-s * .1, -s * .85, s, 0); g.quadraticCurveTo(-s * .1, s * .75, -s, 0); g.fill(); g.restore(); }
// a star that opens and shuts
function twinkle(b, q, r, a, c = '#ffffff') { if (a <= .02) return; b.glow(q, r * 1.6, c, a * .7); const g = b.add(a), s = r * b.U; g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const e = i * Math.PI / 4, z = i % 2 ? s * .1 : s; g[i ? 'lineTo' : 'moveTo'](q[0] + Math.sin(e) * z, q[1] - Math.cos(e) * z); } g.fill(); }
// dragons, far enough off to be lovely
function wyrms(b, key, every, last, n, c, size) {
  const p = b.now(key, every, last, 1.5); if (p < 0) return; const r = b.st[key + 'r'], d = r < .5 ? 1 : -1, y = lerp(.15, .3, (r * 7) % 1);
  for (let i = 0; i < n; i++) { const z = size * (1 - i * .2) * b.U, x = p * 1.4 - .2 - i * .085, [X, Y] = b.at(d > 0 ? x : 1 - x, y + i * .035 - Math.sin(p * Math.PI) * .05, 0, Math.sin(b.t * .8 + i * 2) * 10), f = Math.sin(b.t * 3.4 + i * 1.7), lift = f * 15, g = b.over(.94); g.save(); g.translate(X, Y); g.scale(d * z, z); g.rotate(-.06 + Math.cos(b.t * .8 + i * 2) * .07); g.fillStyle = c; g.strokeStyle = c; g.lineJoin = 'round';
    const wing = (k, o) => { g.globalAlpha = .94 * b.dim * o; g.beginPath(); g.moveTo(5, -1); g.quadraticCurveTo(2 + k, -10 - lift * .7, -4 + k, -15 - lift); g.quadraticCurveTo(-8 + k, -9 - lift * .55, -12 + k, -8 - lift * .75); g.quadraticCurveTo(-11 + k, -4 - lift * .3, -17 + k, -2 - lift * .45); g.quadraticCurveTo(-10, 0, -7, 1.5); g.closePath(); g.fill(); }; wing(5, .6);
    g.globalAlpha = .94 * b.dim; g.beginPath(); g.moveTo(-30, 1 + f * 2); g.quadraticCurveTo(-18, 4.5 + f, -8, .5); g.quadraticCurveTo(1, -3.4, 8, -1.6); g.quadraticCurveTo(13, -1.6, 15, -5.2); g.lineTo(14.4, -8.6); g.lineTo(17, -6.6); g.lineTo(22.6, -4.4); g.lineTo(21.6, -3); g.lineTo(18, -2.8); g.quadraticCurveTo(15, 1.4, 8, 2.2); g.quadraticCurveTo(0, 4.6, -8, 2.6); g.quadraticCurveTo(-18, 6.4 + f, -30, 1 + f * 2); g.fill(); g.beginPath(); g.moveTo(-28, 1 + f * 2); g.lineTo(-35, -2.6 + f * 2); g.lineTo(-33, 1.4 + f * 2); g.lineTo(-35, 5 + f * 2); g.closePath(); g.fill(); wing(0, 1); g.restore(); }
}
// a light that runs along a row of carved runes, waking each as it passes
function kindle(b, spots, c, r, pace = 2.2, gap = 1) { const n = spots.length, at = (b.t * pace) % (n * gap + 6); spots.forEach((q, i) => { const d = at - i * gap, a = d < 0 ? 0 : Math.exp(-d * .55) * Math.min(1, d * 3); if (a > .02) { b.glow(q, r * 2.6, c, a * .55); b.glow(q, r, '#ffffff', a * .5); } }); }
const arch = (b, R, y0, z, n = 15, y1 = 6) => Array.from({ length: n + 8 }, (_, i) => { if (i < 4) return b.to(-R, lerp(y1, y0, i / 4), z); if (i > n + 3) return b.to(R, lerp(y0, y1, (i - n - 3) / 4), z); const a = Math.PI * (1 - (i - 4) / (n - 1)); return b.to(Math.cos(a) * R, y0 + Math.sin(a) * R, z); });
// one of the beasts, a long way off: its own picture, sunk in the air between you. line: hide whatever is below this height in the world
function afar(b, id, [x, y, z], size, a, o = {}) { const im = ART.ims['s/' + id]; if (!im) { ART.load('s/' + id).catch(() => { }); return; } const g = b.over(a), s = size * b.far(z) * b.U, [X, Y] = b.to(x, y, z); g.save(); if (o.line !== undefined) { const l = b.to(0, o.line, z)[1]; g.beginPath(); g.rect(0, 0, b.w, l); g.clip(); } g.translate(X, Y); if (o.turn) g.rotate(o.turn); g.scale(o.flip ? -1 : 1, 1); if (o.glow) g.globalCompositeOperation = 'lighter'; g.drawImage(im, -s / 2, -s / 2, s, s); g.restore(); }
const LIFE = {
  // The Ember Isles: fire running down to the sea, and what lives on the wind above it
  forge(b) {
    const { t, U } = b, dim = SCENE_ELDER; kindle(b, arch(b, 13.8, 20, -81), dim ? '#ff8a3a' : '#ffc35a', 13);
    for (const [x, y, z, r] of [[-37, 6, -62, 7], [34, 6, -53, 7], [-51, 4, -63, 5]]) { const v = wave(t * .5, x); b.glow(b.to(x, y, z), r * b.far(z) * (1 + v * .12), '#ff9a3a', .34 + v * .06); for (let j = 0; j < 4; j++) { const p = (t * .07 + j / 4 + x * .37) % 1; b.puff(b.to(x + Math.sin(t * .4 + j) * 1.5, p * 9, z), (1.6 + p * 3) * b.far(z), dim ? '#5a2a34' : '#ffe2c4', .22 * Math.sin(p * Math.PI)); } }
    b.glow(b.to(-95, 140, -430), 30 * b.far(-430) * (1 + .1 * wave(t * .6, 4)), '#ff8a3a', .5);
    for (let i = 0; i < 6; i++) { const v = .5 + .5 * Math.sin(t * (.5 + i * .11) + i * 2.4), q = [[-1.6, .3, -8.4], [1.2, .3, -9.2], [4.4, .3, -9.4], [-.3, .3, -7], [-4.6, .3, -9], [5.6, .3, -7.6]][i]; b.glow(b.to(...q), 60 + v * 26, '#ff6a24', .14 + v * .2); }
    for (const s of [-1, 1]) glitter(b, .69, .765, .1, .2, dim ? ['#ff9a4a', '#ffcf8a'] : ['#fff6cf', '#ffffff', '#ffd98a'], 14, .5 + s * .3); wyrms(b, 'wyrm', 9, 17, 3, dim ? '#1c0b26' : '#6d4152', 1.1);
  },
  // The Moonlit Deep: the tide coming in, bells of light adrift among the pillars, and a white back out past the rocks
  deep(b) {
    const { t } = b, dim = SCENE_ELDER; glitter(b, .7, .775, .1, .42, dim ? ['#6fe0ea', '#c4fbff'] : ['#ffffff', '#dff4ff', '#a8e4ff'], 34); kindle(b, Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.12 - i / 8 * 1.24); return b.to(Math.cos(a) * 18.4, 15.6, -58 + Math.sin(a) * 18.4); }), '#7ff4ee', 15, 1.6);
    b.glow(b.to(0, 2, -56), 15 * b.far(-56), '#5feae0', .2 + .08 * Math.sin(t * .8)); for (const [x, z] of [[-5.4, -14.4], [5.7, -15.4]]) b.glow(b.to(x, .8, z), 2.6 * b.far(z), '#5feae0', .2 + .09 * Math.sin(t * 1.1 + x));
    const p = b.now('fluke', 9, 11, .5); if (p >= 0) { const r = b.st.fluker < .5 ? -1 : 1, up = Math.sin(p * Math.PI) ** .7; afar(b, 'the-white-leviathan', [r * 12 + (p - .5) * 13, -5 + up * 6.4, -96], 15, dim ? .55 : .8, { line: .25, flip: true, turn: (.5 - p) * .4 }); glitter(b, .668, .676, .02, .1, ['#ffffff'], 8, .5 + r * .14); }
    [['harbor-bell', -13, 8, -42, 4.4], ['lullaby-jelly', 12, 12, -50, 3.6], ['harbor-bell', -21, 17, -66, 4.6], ['lullaby-jelly', 21, 7, -62, 4.2]].forEach(([id, x, y, z, s], i) => afar(b, id, [x + Math.sin(t * .17 + i * 2) * 2.2, y + Math.sin(t * .5 + i * 1.7) * 1.1, z], s * (1 + .03 * Math.sin(t * 2.1 + i)), .62, { turn: Math.sin(t * .3 + i) * .12 }));
  },
  // The Elderwood: leaves coming down, lights that wander, and sometimes somebody with antlers at the far end of the path
  wild(b) {
    const { t, U } = b, dim = SCENE_ELDER; kindle(b, arch(b, 12, 14, -58, 13, 4), '#b8ff8a', 13, 1.9); for (const [x, y, z] of [[-4.6, 1.7, -13.4], [4.9, 1.4, -14.2]]) b.glow(b.to(x, y, z), 1.9 * b.far(z), '#8dff7a', .2 + .1 * Math.sin(t * .9 + x));
    const p = b.now('stag', 11, 13, 3); if (p >= 0 && !dim) { const d = b.st.stagr < .5 ? 1 : -1; afar(b, b.st.stagr * 10 % 1 < .5 ? 'silver-stag' : 'dryad-stag', [d * (4 - p * 6.6), 3.3 + Math.abs(Math.sin(p * 40)) * .1, -47], 6.6, .7 * Math.min(1, Math.sin(p * Math.PI) * 3), { flip: d < 0 }); }
    for (let i = 0; i < 10; i++) { const s = .03 + i * .013 % .02, v = t * s + i * .271, q = v % 1, n = Math.floor(v), [X, Y] = b.at((i * .618 + n * .37) % 1, q * 1.04 - .02, Math.sin(t * .9 + i * 2) * 34); petal(b.over((dim ? .6 : .9) * Math.min(1, (1 - q) * 6)), X, Y, (5 + i % 3 * 2) * U, t * (.5 + i % 3 * .25) + i, Math.sin(t * 1.2 + i), ['#7ea63e', '#c9b24a', '#a6c04e', '#6f8f3a'][i % 4]); }
    for (let i = 0; i < 4; i++) { const P = e => b.at(.5 + Math.sin(e) * (.2 + i * .06), .7 + Math.sin(e * 2.3 + i) * .08), a = t * .11 + i * 1.7, v = .7 + .3 * Math.sin(t * 2 + i); for (let j = 6; j > 0; j--) b.glow(P(a - j * .022), 9 - j, '#e8ffb0', .55 - j * .07); b.glow(P(a), 26, '#d8ff9a', .55 * v); b.glow(P(a), 9, '#ffffff', v); }
  },
  // The Golden Barrows: seed on the wind, the doors in the hills breathing light, and the keepers of the place abroad in the evening
  grave(b) {
    const { t, U } = b, dim = SCENE_ELDER; kindle(b, [...Array.from({ length: 6 }, (_, i) => b.to(-11.4, 6 + i * 3.9, -69)), ...Array.from({ length: 7 }, (_, i) => b.to(-9.9 + i * 3.3, 31.4, -69)), ...Array.from({ length: 6 }, (_, i) => b.to(11.4, 25.5 - i * 3.9, -69))], '#ffd36a', 14, 1.8);
    for (const [x, y, z] of [[-12.4, 3.4, -32.4], [14.2, 3.8, -39.4]]) b.glow(b.to(x, y, z), 4.4 * b.far(z), '#ffb84a', .24 + .1 * Math.sin(t * .7 + x));
    const p = b.now('guard', 12, 15, 4); if (p >= 0) { const d = b.st.guardr < .5 ? 1 : -1; afar(b, b.st.guardr * 10 % 1 < .5 ? 'barrow-lion' : 'goldtusk-boar', [d * (15 - p * 9), 9.2 - Math.abs(p - .5) * 2.6, -62], 7, (dim ? .5 : .75) * Math.min(1, Math.sin(p * Math.PI) * 3), { flip: d < 0 }); }
    for (let i = 0; i < 12; i++) { const v = t * (.035 + i * .007 % .02) + i * .271, q = v % 1, n = Math.floor(v), [X, Y] = b.at(q * 1.1 - .05, .5 + ((i * .618 + n * .37) % 1) * .4, 0, Math.sin(t * .8 + i * 2) * 26), g = b.over(.8 * Math.sin(q * Math.PI)); g.strokeStyle = '#ffeec2'; g.lineWidth = 1 * U; g.beginPath(); for (let j = 0; j < 7; j++) { const a = -Math.PI * (.1 + j / 6 * .8) + Math.sin(t + i) * .3; g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * 6 * U, Y + Math.sin(a) * 6 * U); } g.stroke(); }
    wyrms(b, 'birds', 13, 18, 4, dim ? '#1b1020' : '#7a4a5e', .55);
  },
  // The Cloud Stair: water falling off the edge of the world, clouds going by beneath, wings above
  sky(b) {
    const { t } = b, dim = SCENE_ELDER; kindle(b, arch(b, 12.3, 24, -77.5, 13, 11), '#ffe9a0', 13); for (const [x, y0, y1, z, w] of [[-12.6, -4.6, -18, -31.6, .4], [27, -2.8, -26, -57, .7], [11.5, 8.2, -15, -69, .7], [-46, 24.6, -8, -127, 1.2]]) { runWater(b, x, y0, y1, z, w, '#cfeeff', 9); b.puff(b.to(x, y1, z), 3.4 * b.far(z), dim ? '#8f9cc0' : '#ffffff', .5); }
    for (let i = 0; i < 7; i++) { const z = -48 - i * 13, sp = 92 + i * 16, x = ((t * (1 + i * .13) + i * 41) % sp) - sp / 2; b.puff(b.to(x, -13 - i * .8, z), (8 + i * 1.7) * b.far(z), dim ? '#6f7aa6' : '#ffffff', .42, .34); }
    { const v = .5 + .5 * Math.sin(t * .6); b.glow(b.to(0, .3, -9), 70, '#ffe6a0', .08 + v * .1); } wyrms(b, 'griffins', 8, 16, 3, dim ? '#141a3c' : '#5a7aa8', 1);
  },
  // The Dream Palace: light going round and round the rings, lamps being lit, and something very large in no hurry
  veil(b) {
    const { t, tall } = b, dim = SCENE_ELDER, W = [[-38.8, 9.2, 13], [-68.5, 12.45, 11], [-116, 16, 9]]; W.forEach(([z, R, r], i) => { const y = 2.6 - (z - [1.2, 1.5, 2][i]) * .33; for (const o of [0, Math.PI]) for (let j = 0; j < 7; j++) { const a = (i % 2 ? -1 : 1) * t * (.32 - i * .05) + o - j * .13 * (i % 2 ? -1 : 1), q = b.to(Math.cos(a) * R, y + Math.sin(a) * R, z); b.glow(q, r * 2.4 * (1 - j * .1), '#ff9df0', .34 - j * .045); } });
    for (const [x, y, z] of [[-6.2, 10.5, -14.6], [6.4, 10.6, -15.4], [-9.8, 12, -27], [10.2, 12.1, -28]]) b.glow(b.to(x, y, z), 2.6 * b.far(z), '#ffd9a8', .16 + .07 * wave(t * .3, x)); glitter(b, .668, .75, .12, .5, dim ? ['#ff9de6', '#c08aff'] : ['#ffe6ff', '#ffd2a8', '#e0b8ff'], 30);
    { const p = (t * .012 + .3) % 1, d = tall ? 1 : 1.6; afar(b, 'the-white-leviathan', [(p * 2 - 1) * 74 * d, 52 + Math.sin(t * .3) * 2.4, -132], 23, dim ? .4 : .55, { flip: true, turn: Math.sin(t * .3 + 1) * .05 }); }
    for (let i = 0; i < 9; i++) { const v = t * (.028 + i % 3 * .006) + i * .37, p = v % 1, n = Math.floor(v), x = ((i * .618 + n * .37) % 1 - .5) * 34, z = -20 - i * 3.4, q = b.to(x + Math.sin(t * .5 + i) * .6, p * 15, z); b.glow(q, .7 * b.far(z), '#ffcf94', .7 * Math.sin(p * Math.PI)); b.glow(q, .16 * b.far(z), '#ffffff', .9 * Math.sin(p * Math.PI)); }
    for (let i = 0; i < 10; i++) twinkle(b, b.at((i * .618 + .07) % 1, .02 + (i * .377) % .3), 5 + i % 3 * 2, Math.max(0, Math.sin(t * (.5 + i * .07) + i * 2.3)) ** 6);
  }
};
