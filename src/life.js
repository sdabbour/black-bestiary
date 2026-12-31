// The small things that move behind a fight: falling water, lanterns, leaves. Never a creature: the only beasts on screen are the ones in the fight. Each place is drawn over its painted picture,
// so positions are given the way the picture was made: as spots in the world it shows, seen from where its viewer stood.
const SOFT = {}, softly = c => SOFT[c] || (SOFT[c] = (() => { const v = mkCanvas(96, 96), g = v.getContext('2d'), q = g.createRadialGradient(48, 48, 0, 48, 48, 48); q.addColorStop(0, rgb(hex(c), .9)); q.addColorStop(.45, rgb(hex(c), .42)); q.addColorStop(1, rgb(hex(c), 0)); g.fillStyle = q; g.fillRect(0, 0, 96, 96); return v; })());
const wave = (t, s) => Math.sin(t * 7.3 + s * 5) * .4 + Math.sin(t * 12.7 + s * 9) * .3 + Math.sin(t * 3.1 + s) * .3; // a flame's unsteadiness
const EYES = { forge: 2.7, deep: 2.5, wild: 2.3, grave: 2.4, sky: 2.6, veil: 2.6, home: 2.3 }; // how high the viewer stood in each place
class Bit { // everything a place needs to draw with
  constructor(m, w, h, F, dt) { Object.assign(this, { m, g: m.g, w, h, dt, t: m.t, U: F.coreH / 720, dim: m.dim, tall: !wide(), ox: F.coreX, oy: F.coreY, sw: F.coreW, sh: F.coreH, gy: .755 }); this.st = m.st = m.st || {}; this.eye = EYES[m.region]; }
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
  // whatever f draws is kept behind the stonework. cols: uprights [x, z, half their width]; gate: an arch [outer, inner, height it springs from, z], seen through
  behind(cols, gate, f) {
    const g = this.g, cut = p => { g.beginPath(); g.rect(-9, -9, this.w + 18, this.h + 18); p(); g.clip('evenodd'); }; g.save(); for (const [x, z, r] of cols) { const a = this.to(x - r, 0, z)[0], c = this.to(x + r, 0, z)[0]; cut(() => g.rect(a, -9, c - a, this.h + 18)); }
    if (gate) { const [o, i, y, z] = gate, [X, Y] = this.to(0, y, z), k = this.to(1, y, z)[0] - X, B = this.to(0, 0, z)[1]; cut(() => { for (const r of [o * k, i * k]) { g.moveTo(X - r, B); g.lineTo(X - r, Y); g.arc(X, Y, r, Math.PI, 0); g.lineTo(X + r, B); g.closePath(); } }); } f(); g.restore();
  }
}
// light sliding down a fall that hangs from one spot in the world to another
function runWater(b, x, y0, y1, z, w, c, n = 12) { for (let i = 0; i < n; i++) { const p = (b.t * (.3 + i % 3 * .07) + i * .618) % 1, e = ((i * .377 + .1) % 1) * 2 - 1, q = p * p * .6 + p * .4, k = Math.min(1, q + .09), g = b.over(.8 * Math.sin(p * Math.PI)); g.lineCap = 'round'; g.lineWidth = Math.max(.7, w * .3 * b.far(z) * b.U * (.5 + i % 3 * .3)); g.strokeStyle = i % 3 ? '#ffffff' : c; g.beginPath(); g.moveTo(...b.to(x + e * w * (1 + q), lerp(y0, y1, q), z)); g.lineTo(...b.to(x + e * w * (1 + k), lerp(y0, y1, k), z)); g.stroke(); } }
// light on water, wider and slower as it comes toward you
function glitter(b, y0, y1, w0, w1, cs, n = 40, x0 = .5) { for (let i = 0; i < n; i++) { const s = (i * .618) % 1, v = b.t * (.2 + s * .14) + i * .37, p = v % 1, r = Math.floor(v), k = ((i * .377 + r * .193) % 1) ** .8, e = ((i * .731 + r * .41) % 1) - .5, [X, Y] = b.at(x0 + e * lerp(w0, w1, k), lerp(y0, y1, k)), g = b.over(.85 * Math.sin(p * Math.PI)); g.fillStyle = cs[i % cs.length]; g.beginPath(); g.ellipse(X, Y, (4 + k * 15) * b.U, (.6 + k * 1.1) * b.U, 0, 0, TAU); g.fill(); } }
// one petal or leaf, turning over as it falls
function petal(g, x, y, s, a, turn, c) { g.save(); g.translate(x, y); g.rotate(a); g.scale(1, .28 + .72 * Math.abs(turn)); g.fillStyle = c; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(-s * .1, -s * .85, s, 0); g.quadraticCurveTo(-s * .1, s * .75, -s, 0); g.fill(); g.restore(); }
// a star that opens and shuts
function twinkle(b, q, r, a, c = '#ffffff') { if (a <= .02) return; b.glow(q, r * 1.6, c, a * .7); const g = b.add(a), s = r * b.U; g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const e = i * Math.PI / 4, z = i % 2 ? s * .1 : s; g[i ? 'lineTo' : 'moveTo'](q[0] + Math.sin(e) * z, q[1] - Math.cos(e) * z); } g.fill(); }
// a light that runs along a row of carved runes, waking each as it passes
function kindle(b, spots, c, r, pace = 2.2, gap = 1) { const n = spots.length, at = (b.t * pace) % (n * gap + 6); spots.forEach((q, i) => { const d = at - i * gap, a = d < 0 ? 0 : Math.exp(-d * .55) * Math.min(1, d * 3); if (a > .02) { b.glow(q, r * 2.6, c, a * .55); b.glow(q, r, '#ffffff', a * .5); } }); }
const arch = (b, R, y0, z, n = 15, y1 = 6) => Array.from({ length: n + 8 }, (_, i) => { if (i < 4) return b.to(-R, lerp(y1, y0, i / 4), z); if (i > n + 3) return b.to(R, lerp(y0, y1, (i - n - 3) / 4), z); const a = Math.PI * (1 - (i - 4) / (n - 1)); return b.to(Math.cos(a) * R, y0 + Math.sin(a) * R, z); });
// fire in the bowls the picture shows: [x, y, z, how wide]. It leans, it throws light about, and now and then a spark goes up
function fires(b, list, c, hot) { list.forEach(([x, y, z, s], i) => { const f = b.far(z), v = wave(b.t, i * 1.7 + x), q = b.to(x, y + s * 1.1, z); b.glow(q, s * f * (4.6 + v * .7), c, .3 + v * .1); for (let j = 0; j < 3; j++) { const p = (b.t * (.9 + j * .13) + j * .37 + i * .21) % 1, l = wave(b.t * .8, i + j * 2.3), [X, Y] = b.to(x + (l * .34 + (j - 1) * .24) * s, y + s * (.5 + p * 1.9), z); b.glow([X, Y], s * f * (.95 - p * .55), j ? c : hot, .5 * Math.sin(p * Math.PI)); } const p = (b.t * .31 + i * .43) % 1; b.glow(b.to(x + Math.sin(b.t * 1.7 + i * 3) * s * .8 * p, y + s * (1.6 + p * 5), z), Math.max(1.6, s * f * .12), hot, .9 * (1 - p)); }); }
const pairs = (zs, x, y, s) => zs.flatMap((z, i) => [-1, 1].map(k => [k * x(z, i), y(z, i), z, s(z, i)]));
// wind in a hung cloth: folds of light and shade that cross it. x, y, z: the middle of its pole; w: half its width; H: how long
function cloth(b, x, y, z, w, H) { const [X, Y] = b.to(x - w, y, z), [X2, Y2] = b.to(x + w, y - H * .93, z), g = b.g, W = X2 - X; g.save(); g.beginPath(); g.rect(X, Y, W, Y2 - Y); g.clip(); for (let i = 0; i < 3; i++) { const p = (b.t * .16 + i / 3) % 1, q = b.over(.3 * Math.sin(p * Math.PI)); q.drawImage(softly(i % 2 ? '#ffe9c0' : '#0c0616'), X + W * (p * 1.7 - .7), Y - (Y2 - Y) * .15, W * .7, (Y2 - Y) * 1.3); } g.restore(); }
// the uprights and the gate of the Cloud Stair, which wings and lightning go behind
const SKY_STONE = [[[-5.5, -12.6, 1.05], [5.6, -12.9, 1.05], [-9, -13, .72], [9, -13.3, .72]], [17.2, 11.6, 27.3, -77.5]];
const LIFE = {
  // Your own yard: smoke from the chimney, the lit window, and whatever stars you have brought back (yard.js)
  home(b) {
    const { t } = b, v = wave(t * .3, 2), z = -25.4, win = b.to(-7.24, 3.05, z); if (SCENE_NIGHT) YARD.sky(b);
    for (let i = 0; i < 7; i++) { const p = (t * .034 + i / 7) % 1, y = p * 11; b.puff(b.to(-10.1 + y * y * .046 + Math.sin(t * .5 + i * 2) * .12, 10.3 + y, -29), (.5 + p * 1.3) * b.far(-29), SCENE_NIGHT ? '#8c9cc8' : '#f2e6e2', .16 * Math.sin(p * Math.PI)); }
    b.glow(win, 3 * b.far(z) * (1 + v * .05), '#ffb54a', (SCENE_NIGHT ? .3 : .14) + v * .04); b.glow(win, .9 * b.far(z), '#fff0c4', .26 + v * .06);
  },
  // The Ember Isles: fire running down to the sea
  forge(b) {
    const { t } = b, dim = SCENE_ELDER || SCENE_NIGHT, cols = [[-5.35, -13.6, 1.05], [5.5, -14.4, 1.07], [-7.9, -26, 1.2], [-10.7, -41, 1.35], [11, -43, 1.4]], gate = [19.4, 13, 22, -83]; kindle(b, arch(b, 15.8, 22, -82.8), dim ? '#ff8a3a' : '#ffc35a', 13);
    b.behind(cols, gate, () => { for (const [x, y, z, r] of [[-37, 6, -62, 7], [34, 6, -53, 7], [-51, 4, -63, 5]]) { const v = wave(t * .5, x); b.glow(b.to(x, y, z), r * b.far(z) * (1 + v * .12), '#ff9a3a', .34 + v * .06); for (let j = 0; j < 4; j++) { const p = (t * .07 + j / 4 + x * .37) % 1; b.puff(b.to(x + Math.sin(t * .4 + j) * 1.5, p * 9, z), (1.6 + p * 3) * b.far(z), dim ? '#5a2a34' : '#ffe2c4', .22 * Math.sin(p * Math.PI)); } }
      b.glow(b.to(-95, 140, -430), 30 * b.far(-430) * (1 + .1 * wave(t * .6, 4)), '#ff8a3a', .5); if (!b.tall) for (const s of [-1, 1]) glitter(b, .72, .81, .05, .09, dim ? ['#ff9a4a', '#ffcf8a'] : ['#fff6cf', '#ffffff', '#ffd98a'], 12, .5 + s * .36); });
    b.behind(cols.slice(0, 2), null, () => { cloth(b, -6.75, 15.6, -20.9, .95, 6.8); cloth(b, 9.6, 16.4, -36, 1.4, 7.4); }); fires(b, pairs([-52, -36, -20.5], z => 3.95 - .035 * z, () => 2.62, z => .52 - .004 * z), '#ff9a3a', '#fff0c0');
    for (let i = 0; i < 6; i++) { const v = .5 + .5 * Math.sin(t * (.5 + i * .11) + i * 2.4), q = [[-1.6, .3, -8.4], [1.2, .3, -9.2], [4.4, .3, -9.4], [-.3, .3, -7], [-1.2, .3, -4.6], [1.5, .3, -4.4]][i]; b.glow(b.to(...q), 60 + v * 26, '#ff6a24', .14 + v * .2); }
  },
  // The Moonlit Deep: the tide coming in
  deep(b) {
    const { t } = b, dim = SCENE_ELDER || SCENE_NIGHT, cols = [[-5.4, -13.8, 1.05], [5.55, -14.6, 1.07]], lit = dim ? ['#6fe0ea', '#c4fbff'] : ['#ffffff', '#dff4ff', '#a8e4ff']; kindle(b, Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.1 + i / 10 * .8); return b.to(Math.cos(a) * 15.4, 17.2, -60 + Math.sin(a) * 15.4); }), '#7ff4ee', 13, 1.6);
    b.behind(cols, null, () => { if (!b.tall) for (const s of [-1, 1]) { glitter(b, .69, .76, .03, .07, lit, 9, .5 + s * .115); glitter(b, .72, .84, .08, .14, lit, 16, .5 + s * .37); runWater(b, s < 0 ? -31.1 : 33.8, s < 0 ? 40 : 44, 1, s < 0 ? -60.5 : -67, .6, '#cfeeff', 9); } });
    b.glow(b.to(0, 2, -56), 15 * b.far(-56), '#5feae0', .2 + .08 * Math.sin(t * .8)); fires(b, pairs([-33, -20.5], z => 3.95 - .035 * z, () => 2.5, z => .5 - .004 * z), '#5feae0', '#e6fffb');
  },
  // The Elderwood: leaves coming down, and lights that wander
  wild(b) {
    const { t, U } = b, dim = SCENE_ELDER || SCENE_NIGHT; kindle(b, arch(b, 13.4, 17, -57.8, 13, 4), '#b8ff8a', 13, 1.9); for (const [x, y, z] of [[-4.7, 2.7, -33.4], [4.9, 2.5, -34.9], [-6.2, 3.2, -42.4], [6.5, 3.4, -43.9]]) b.glow(b.to(x, y, z), 1.9 * b.far(z), '#8dff7a', .2 + .1 * Math.sin(t * .9 + x));
    for (let i = 0; i < 10; i++) { const s = .03 + i * .013 % .02, v = t * s + i * .271, q = v % 1, n = Math.floor(v), [X, Y] = b.at((i * .618 + n * .37) % 1, q * 1.04 - .02, Math.sin(t * .9 + i * 2) * 34); petal(b.over((dim ? .6 : .9) * Math.min(1, (1 - q) * 6)), X, Y, (5 + i % 3 * 2) * U, t * (.5 + i % 3 * .25) + i, Math.sin(t * 1.2 + i), ['#7ea63e', '#c9b24a', '#a6c04e', '#6f8f3a'][i % 4]); }
    for (let i = 0; i < 4; i++) { const P = e => b.at(.5 + Math.sin(e) * (.2 + i * .06), .7 + Math.sin(e * 2.3 + i) * .08), a = t * .11 + i * 1.7, v = .7 + .3 * Math.sin(t * 2 + i); for (let j = 6; j > 0; j--) b.glow(P(a - j * .022), 9 - j, '#e8ffb0', .55 - j * .07); b.glow(P(a), 26, '#d8ff9a', .55 * v); b.glow(P(a), 9, '#ffffff', v); }
  },
  // The Golden Barrows: seed on the wind, and the doors in the hills breathing light
  grave(b) {
    const { t, U } = b, dim = SCENE_ELDER || SCENE_NIGHT, cols = [[-5.35, -13.7, 1.25], [5.5, -14.5, 1.3]], up = i => 10.5 + i * 3.9; kindle(b, [...Array.from({ length: 4 }, (_, i) => b.to(-12, up(i), -71.6)), ...Array.from({ length: 8 }, (_, i) => b.to(-11.6 + i * 3.3, 33, -71.2)), ...Array.from({ length: 4 }, (_, i) => b.to(12, up(3 - i), -71.6))], '#ffd36a', 14, 1.8);
    b.behind(cols, null, () => { for (const [x, y, z] of [[-17.6, 4.6, -31], [20.1, 5, -37.4]]) b.glow(b.to(x, y, z), 4.4 * b.far(z), '#ffb84a', .24 + .1 * Math.sin(t * .7 + x)); cloth(b, -12.4, 12.6, -23.5, 1.05, 6.4); cloth(b, 12.8, 12.6, -24.5, 1.05, 6.4); });
    fires(b, pairs([-47, -31, -20.5], z => 3.7 - .03 * z, () => 2.5, z => .5 - .004 * z), '#ffa844', '#fff0c0');
    for (let i = 0; i < 12; i++) { const v = t * (.035 + i * .007 % .02) + i * .271, q = v % 1, n = Math.floor(v), [X, Y] = b.at(q * 1.1 - .05, .5 + ((i * .618 + n * .37) % 1) * .4, 0, Math.sin(t * .8 + i * 2) * 26), g = b.over(.8 * Math.sin(q * Math.PI)); g.strokeStyle = '#ffeec2'; g.lineWidth = 1 * U; g.beginPath(); for (let j = 0; j < 7; j++) { const a = -Math.PI * (.1 + j / 6 * .8) + Math.sin(t + i) * .3; g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * 6 * U, Y + Math.sin(a) * 6 * U); } g.stroke(); }
  },
  // The Cloud Stair: small clouds going by behind the gate, fire up both sides of the stair
  sky(b) {
    const { t } = b, dim = SCENE_ELDER || SCENE_NIGHT, [cols, gate] = SKY_STONE; kindle(b, arch(b, 14, 27.3, -77.4, 13, 14), '#ffe9a0', 13);
    b.behind(cols, gate, () => { for (let i = 0; i < 6; i++) { const z = -150 - i * 22, sp = 190 + i * 30, x = ((t * (1.3 + i * .16) + i * 67) % sp) - sp / 2; b.puff(b.to(x, 34 + (i * 29) % 70, z), (13 + i * 2.6) * b.far(z), dim ? '#6f7aa6' : '#ffffff', .34, .3); } });
    fires(b, [25, 13, 3].flatMap(i => [-1, 1].map(s => [s * (4.95 + .02 * i), i * 9 / 38 + 2.55, -15.5 - (i + .5) * 1.55, .5 + .012 * i])), '#ffc46a', '#fff6d8'); const v = .5 + .5 * Math.sin(t * .6); b.glow(b.to(0, .3, -9), 70, '#ffe6a0', .08 + v * .1);
  },
  // The Dream Palace: light going round and round the rings, and lamps being lit
  veil(b) {
    const { t, tall } = b, dim = SCENE_ELDER || SCENE_NIGHT, W = [[-40.8, 10.7, 13], [-70.5, 13.05, 11], [-118, 16.6, 9]], cols = [[-5.45, -13.5, 1.02], [5.6, -14, 1.02], [-15.6, -23.5, .85], [16.4, -24.5, .85]]; W.forEach(([z, R, r], i) => { const y = 2.6 - (z - [1.2, 1.5, 2][i]) * .33; for (const o of [0, Math.PI]) for (let j = 0; j < 7; j++) { const a = (i % 2 ? -1 : 1) * t * (.32 - i * .05) + o - j * .13 * (i % 2 ? -1 : 1), q = b.to(Math.cos(a) * R, y + Math.sin(a) * R, z); b.glow(q, r * 2.4 * (1 - j * .1), '#ff9df0', .34 - j * .045); } });
    b.behind(cols, null, () => { for (const [x, y, z] of [[-8.6, 11.1, -33], [9, 11.1, -34], [-13.2, 14.4, -50], [13.6, 14.4, -51], [-15.6, 10, -24], [16.4, 10, -25]]) b.glow(b.to(x, y, z), 2.6 * b.far(z), '#ffd9a8', .2 + .07 * wave(t * .3, x)); glitter(b, .668, .75, .12, .3, dim ? ['#ff9de6', '#c08aff'] : ['#ffe6ff', '#ffd2a8', '#e0b8ff'], 24);
      for (const [x, z, r] of [[-3.6, -18.4, .62], [3.9, -19.2, .7], [-2.9, -24.5, .55], [3.2, -27, .7], [-4.4, -29.5, .8], [4.9, -33.5, .8], [-9.6, -19, .75], [10.4, -20, .8], [-13, -27, .9], [13.6, -29, .9]]) b.glow(b.to(x, .3, z), r * 2.3 * b.far(z), '#ffb8d8', .26 + .16 * Math.sin(t * .9 + x * 2)); });
    for (let i = 0; i < 9; i++) { const v = t * (.028 + i % 3 * .006) + i * .37, p = v % 1, n = Math.floor(v), x = ((i * .618 + n * .37) % 1 - .5) * 34, z = -20 - i * 3.4, q = b.to(x + Math.sin(t * .5 + i) * .6, p * 15, z); b.glow(q, .7 * b.far(z), '#ffcf94', .7 * Math.sin(p * Math.PI)); b.glow(q, .16 * b.far(z), '#ffffff', .9 * Math.sin(p * Math.PI)); }
    if (SCENE_NIGHT) for (let i = 0; i < 10; i++) twinkle(b, b.at((i * .618 + .07) % 1, .02 + (i * .377) % .3), 5 + i % 3 * 2, Math.max(0, Math.sin(t * (.5 + i * .07) + i * 2.3)) ** 6);
  }
};
