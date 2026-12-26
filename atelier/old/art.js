// Every picture in the game is drawn here, from code. A beast is a skeleton of parts
// (tubes, plates, wings), and each art style is a different way to ink those parts.
// Space: ground is y = 0, up is negative, beasts face left.

const rng32 = seed => { const o = { rng: seed | 0 }; return () => rnd(o); };
const lerp = (a, b, t) => a + (b - a) * t;
const hex = c => c.length === 4 ? [1, 2, 3].map(i => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const rgb = (a, al = 1) => `rgba(${a.map(v => Math.max(0, Math.min(255, Math.round(v)))).join(',')},${al})`;
const mix = (a, b, t) => { const A = Array.isArray(a) ? a : hex(a), B = Array.isArray(b) ? b : hex(b); return A.map((v, i) => lerp(v, B[i], t)); };
const LIGHT = [-.6, -.8];

function spline(P, step = 3) {
  const out = [], n = P.length, g = i => P[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < m; k++) { const t = k / m, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); out.push({ x: f(0), y: f(1), r: Math.max(.3, f(2)) }); }
  }
  const e = P[n - 1]; out.push({ x: e[0], y: e[1], r: Math.max(.3, e[2]) });
  out.forEach((p, i) => { const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; p.tx = (b.x - a.x) / l; p.ty = (b.y - a.y) / l; p.nx = -p.ty; p.ny = p.tx; });
  return out;
}
function tubePoly(sp) {
  const L = sp.map(p => [p.x + p.nx * p.r, p.y + p.ny * p.r]), R = sp.map(p => [p.x - p.nx * p.r, p.y - p.ny * p.r]).reverse();
  const cap = (p, dir) => { const o = []; for (let k = 1; k < 11; k++) { const a = Math.PI * k / 11, c = Math.cos(a), s = Math.sin(a); o.push([p.x + p.r * (p.nx * c * dir + p.tx * s * dir), p.y + p.r * (p.ny * c * dir + p.ty * s * dir)]); } return o; };
  let q = [...L, ...cap(sp[sp.length - 1], 1), ...R, ...cap(sp[0], -1)]; const n = q.length;
  for (let k = 0; k < 2; k++) q = q.map((p, i) => { const a = q[(i + n - 1) % n], b = q[(i + 1) % n]; return [a[0] * .25 + p[0] * .5 + b[0] * .25, a[1] * .25 + p[1] * .5 + b[1] * .25]; });
  return q;
}

// ---------- skeletons ----------
class Beastie {
  constructor(R) { this.R = R; this.parts = []; this.eyes = []; this.lines = []; this.back = []; this.head = { x: 0, y: 0, s: 10 }; this.torso = null; }
  tube(pts, role, z, o = {}) { const sp = spline(pts); const p = { sp, p: tubePoly(sp), role, z, ...o }; this.parts.push(p); return p; }
  poly(p, role, z, o = {}) { const q = { p, role, z, ...o }; this.parts.push(q); return q; }
  blob(x, y, rx, ry, role, z, o = {}) { const v = rx > ry, a = v ? rx : ry, b = v ? ry : rx, k = a - b; const q = [-1, -.6, 0, .6, 1].map(t => { const u = t * a * .92, r = b * Math.sqrt(Math.max(.02, 1 - (u / a) ** 2)); return v ? [x + u, y, r] : [x, y + u, r]; }); return this.tube(q, role, z, o); }
  eye(x, y, r, o = {}) { this.eyes.push({ x, y, r, ...o }); }
  line(pts, w = 1.4, o = {}) { this.lines.push({ pts, w, ...o }); }
}
const J = (c, a) => (c.R() - .5) * 2 * a;

function ears(c, kind, x, y, s) {
  const tri = (bx, w, h, lean, role, z) => c.poly([[bx - w, y - s * .55], [bx + lean - w * .15, y - s * .7 - h], [bx + lean + w * .1, y - s * .7 - h * .98], [bx + w, y - s * .45]], role, z);
  if (kind === 'point') { tri(x + s * .55, s * .36, s * 1.15, s * .25, 'far', 4.8); tri(x + s * .12, s * .42, s * 1.25, s * .1, 'head', 5.2); }
  if (kind === 'cat') { tri(x + s * .6, s * .4, s * .75, s * .2, 'far', 4.8); tri(x - s * .1, s * .45, s * .8, -s * .05, 'head', 5.2); }
  if (kind === 'long') { c.tube([[x + s * .5, y - s * .5, s * .2], [x + s * 1, y - s * 1.7, s * .34], [x + s * 1.8, y - s * 2.7, s * .1]], 'far', 4.8); c.tube([[x + s * .2, y - s * .6, s * .22], [x + s * .35, y - s * 1.9, s * .38], [x + s * .8, y - s * 3.1, s * .1]], 'head', 5.2); }
  if (kind === 'round') { c.blob(x + s * .75, y - s * .85, s * .36, s * .36, 'far', 4.8); c.blob(x + s * .15, y - s * .95, s * .4, s * .4, 'head', 5.2); }
  if (kind === 'up') { tri(x + s * .5, s * .22, s * .75, s * .1, 'far', 4.8); tri(x + s * .15, s * .26, s * .85, 0, 'head', 5.2); }
  if (kind === 'side') { c.tube([[x + s * .5, y - s * .5, s * .15], [x + s * 1.1, y - s * .75, s * .28], [x + s * 1.75, y - s * .55, s * .08]], 'head', 5.2); }
}
const rounded = (q, n = 2) => { for (let k = 0; k < n; k++) q = q.flatMap((a, i) => { const b = q[(i + 1) % q.length]; return [[a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]]; }); return q; };
// A side-on head. The first one drawn is the one that bites; any others (more) are company.
function face(c, X, Y, hs, sn, o = {}) {
  const dip = o.dip || 0, z = o.z || 5, on = o.on ? { on: o.on, w: o.w } : {}; if (z === 5) ears(c, o.ear, X, Y, hs); else { const n = c.parts.length; ears(c, o.ear, X, Y, hs); for (const p of c.parts.slice(n)) { p.z += z - 5; Object.assign(p, on); } }
  c.tube([[X + hs * .5, Y - hs * .05, hs * .82], [X, Y, hs], [X - sn * .55, Y + hs * .24 + dip * .5, hs * (o.muz || .56)], [X - sn, Y + hs * .36 + dip, hs * (o.nose || .32)]], 'head', z, { hue: o.hue, mat: o.mat, ...on });
  c.line([[X - sn - hs * .1, Y + hs * .62 + dip], [X - sn * .5, Y + hs * .66 + dip * .5], [X - hs * .1, Y + hs * .5]], 1.3); c.eye(X - hs * .36, Y - hs * .1, hs * (o.eye || .27));
  const nose = [X - sn - hs * .2, Y + hs * .2 + dip]; if (o.more) (c.noses = c.noses || []).push([...nose, hs]); else { c.blobNose = nose; c.head = { x: X, y: Y, s: hs, sn }; }
}
// The head of an eagle: round, crowned with feathers, with a golden hook.
function eagle(c, X, Y, hs, o = {}) {
  const hue = o.hue || 'pale', b = o.beak || 1; for (let k = 0; k < 3; k++) c.tube([[X + hs * .3, Y - hs * (.55 - k * .3), hs * .3], [X + hs * 1.1, Y - hs * (.95 - k * .45), hs * .22], [X + hs * 1.75, Y - hs * (1.15 - k * .55), .5]], 'head', 4.7 - k * .02, { hue, mat: 'feather' });
  c.blob(X, Y, hs, hs * .94, 'head', 5, { hue, mat: 'feather' }); const P = (x, y) => [X - hs * .55 - hs * x * b, Y + hs * y];
  c.poly([P(0, .5), P(.5, .42), P(.8, .62), P(.42, .78), P(0, .72)], 'horn', 5.3, { hue: 'gold' }); c.poly([P(-.1, -.42), P(.45, -.46), P(.95, -.2), P(1.22, .2), P(1.2, .82), P(1, .5), P(.6, .42), P(-.05, .48)], 'horn', 5.4, { hue: 'gold' });
  c.line([P(.95, .44), P(.5, .44), P(-.1, .5)], 1); c.eye(X - hs * .34, Y - hs * .16, hs * .28, { round: 1 }); c.head = { x: X, y: Y, s: hs, sn: hs * 1.4 };
}
const SPREAD = { back: [[30, -56], [[96, -98], [109, -78], [110, -56], [100, -36], [82, -18], [60, -4], [36, 8]]], up: [[24, -44], [[50, -92], [74, -78], [88, -54], [87, -28], [74, -5], [52, 11], [26, 18]]], wide: [[42, -44], [[92, -92], [110, -72], [114, -44], [103, -16], [80, 6], [52, 18], [22, 22]]] };
// A feathered wing. s: which side it opens to. The arm is where the feathers grow from.
function plumeWing(c, x, y, k, { s = 1, pose = 'back', far = 0, z } = {}) {
  const [w, tips] = SPREAD[pose], P = ([a, b]) => [x + a * k * s, y + b * k], W = P(w), E = tips.map(P), arm = [W, P([w[0] * .34, w[1] * .56]), P([4, 2])], q = { ribs: [W, E], arm }; z = z || (far ? .5 : 4.4);
  c.poly([P([-3, 9]), P([w[0] * .14, w[1] * .6]), P([w[0] * .8, w[1] * 1.12]), ...E.map((e, i) => [lerp(W[0], e[0], i < 2 ? .9 : .94), lerp(W[1], e[1], i < 2 ? .9 : .94)]), P([10, 14])], far ? 'far' : 'wing', z, q);
  c.tube([[...P([3, 6]), 5.4 * k], [...arm[1], 4.6 * k], [...P([w[0] * .92, w[1] * 1.02]), 4 * k], [...P([w[0] * 1.5, w[1] * 1.32]), 1.4 * k]], far ? 'far' : 'body', z + .05, { mat: 'feather', on: far || pose !== 'back' && s > 0 ? 'w1' : 'w0' });
}
// Long hair along the back of a neck.
function flowMane(c, l = 1, o = {}) {
  const sp = c.neck.sp, n = o.n || 8; for (let i = 0; i < n; i++) { const t = lerp(.2, .97, i / (n - 1)), s = sp[Math.min(sp.length - 1, Math.floor(t * sp.length))], u = s.nx > 0 ? 1 : -1, x = s.x + s.nx * u * s.r * .6, y = s.y + s.ny * u * s.r * .6, a = (.8 + c.R() * .5) * l; c.tube([[x, y, 4.4], [x + 9 * a, y - 1 * a, 4.8], [x + 17 * a, y + 9 * a, 3.6], [x + 27 * a, y + 13 * a, .7]], o.role || 'mane', 3.3 + i * .02, { on: 'neck', w: t, mat: o.mat }); }
  const h = c.head; if (!o.bald) c.tube([[h.x + h.s * .5, h.y - h.s * .75, 3.4], [h.x - h.s * .25, h.y - h.s * .95, 3.2], [h.x - h.s * .75, h.y - h.s * .35, .6]], o.role || 'mane', 5.3, { on: 'head', mat: o.mat });
}
// The great round mane of a lion, in two rings.
function lionMane(c) {
  const h = c.head, X = h.x + h.s * .35, Y = h.y + h.s * .25; c.maned = 1; for (const [n, l, z, hue] of [[17, 2.5, 4.5, 'deep'], [15, 2, 4.6, 'acc'], [11, 1.5, 4.7, 'acc']]) for (let i = 0; i < n; i++) { const a = lerp(-2.35, 2.25, i / (n - 1)), k = h.s * l * (.92 + c.R() * .16); c.tube([[X + Math.cos(a) * h.s * .3, Y + Math.sin(a) * h.s * .4, h.s * .42], [X + Math.cos(a) * k * .66, Y + Math.sin(a) * k * .7, h.s * .36], [X + Math.cos(a + .22) * k, Y + Math.sin(a + .22) * k * 1.05, .8]], 'mane', z, { hue }); }
}
const lionish = (c, o = {}) => { quad(c, { L: 72, H: 42, G: 22, Gh: 19, nl: 22, na: .75, hs: 17, sn: 17, ear: 'round', tail: 'lion', leg: .36, paw: 1.3, muz: .74, nose: .5, ...o }); lionMane(c); };
// A tail that ends in a point like a spade.
const spade = (c, t, k = 1, o = {}) => { const e = t.sp[t.sp.length - 1], P = (a, b) => [e.x + e.tx * a * k + e.nx * b * k, e.y + e.ty * a * k + e.ny * b * k]; c.poly([P(-5, 0), P(1, 9), P(8, 6), P(18, 0), P(8, -6), P(1, -9)], 'horn', t.z + .1, { on: 'tail', ...o }); };
function quad(c, o) {
  const { L, H, G, nl, na, hs, sn } = o, Gh = o.Gh || G * .95, leg = o.leg || .34, paw = o.paw || 1, hump = o.hump || 0;
  const sx = -L / 2, hx = L / 2, y0 = -(H + G * .55), lift = o.lift || 0, hy = y0 + (o.drop || 0);
  const lg = (x, y, front, far) => { const d = far ? 9 : 0, r = far ? 'far' : 'limb', z = far ? 0 : 4; const g = front ? G : Gh; let q;
    if (front) q = c.tube([[x + 4 + d, y + G * .15, g * (far ? .4 : .52)], [x + d, y + G * .95, G * leg * 1.05], [x + 3 + d, -H * .4, G * leg * .62], [x + d, -5, G * leg * .5], [x - 5 * paw + d, -G * leg * .5, G * leg * .52]], r, z);
    else q = c.tube([[x - 4 + d, y + G * .05, g * (far ? .5 : .74)], [x - 9 + d, y + g * .95, G * leg * 1.2], [x + 6 + d, -H * .42, G * leg * .6], [x - 1 + d, -6, G * leg * .48], [x - 7 * paw + d, -G * leg * .5, G * leg * .52]], r, z); q.fore = front; };
  lg(sx, y0, true, true); lg(hx, hy, false, true);
  const tail = o.tail || 'thin', tx = hx + Gh * .55, ty = hy - Gh * .2;
  const T = (dy = 0, dx = 0, z = 1) => {
    if (tail === 'bushy') c.tube([[tx - 6, ty, 4], [tx + 14 + dx, ty - 4 + dy * .4, 9], [tx + 32 + dx, ty - 20 + dy, 13], [tx + 40 + dx, ty - 42 + dy, 8], [tx + 36 + dx, ty - 58 + dy, 1]], 'tail', z);
    if (tail === 'wolf') c.tube([[tx - 6, ty, 5], [tx + 12 + dx, ty + 6 + dy, 8], [tx + 26 + dx, ty + 22 + dy, 8], [tx + 32 + dx, ty + 38 + dy, 1]], 'tail', z);
    if (tail === 'thin') c.tube([[tx - 6, ty, 5], [tx + 16 + dx, ty + 6 + dy * .4, 4], [tx + 32 + dx, ty - 10 + dy, 3.6], [tx + 26 + dx, ty - 34 + dy, 3.4], [tx + 38 + dx, ty - 48 + dy, 1.4]], 'tail', z);
    if (tail === 'rat') c.tube([[tx - 6, ty + 4, 5], [tx + 20 + dx, ty + 16 + dy, 3], [tx + 44 + dx, ty + 12 + dy, 2.2], [tx + 62 + dx, ty - 4 + dy, .8]], 'tail', z);
    if (tail === 'stub') c.blob(tx + 1, ty - 2, 7, 6, 'tail', z);
    if (tail === 'tuft') { c.tube([[tx - 6, ty, 4], [tx + 10, ty + 10, 2.4], [tx + 14, ty + 28, 2]], 'tail', z); c.blob(tx + 14, ty + 34, 4, 8, 'mane', z); }
    if (tail === 'lizard') c.tube([[tx - 14, ty, Gh * .7], [tx + 16, ty + 6, Gh * .42], [tx + 44, ty + 4 + dy, Gh * .24], [tx + 70, ty - 10 + dy, 1]], 'tail', z);
    if (tail === 'curl') c.tube([[tx - 14, ty, Gh * .72], [tx + 14, ty + 8, Gh * .5], [tx + 40, ty + 4 + dy, Gh * .34], [tx + 50, ty - 20 + dy, Gh * .24], [tx + 36, ty - 34 + dy, 2.6], [tx + 28, ty - 24 + dy, 1]], 'tail', z);
    if (tail === 'horse') for (const [a, w, u] of [[0, 1, 0], [7, .8, -6], [-6, .75, 7]]) c.tube([[tx - 7, ty + 1, 4], [tx + 11 + dx + a * .5, ty - 3 + dy * .4 + u * .3, 7 * w], [tx + 25 + dx + a, ty + 20 + dy + u, 8 * w], [tx + 21 + dx + a * 1.6, ty + 46 + dy + u, 5 * w], [tx + 31 + dx + a * 1.8, ty + 60 + dy + u, .8]], 'tail', z + a * .01, { hue: 'acc' });
    if (tail === 'lion') { c.tube([[tx - 8, ty, 5], [tx + 14 + dx, ty + 12 + dy * .4, 3.4], [tx + 32 + dx, ty - 4 + dy, 3], [tx + 28 + dx, ty - 28 + dy, 2.8], [tx + 38 + dx, ty - 44 + dy, 2.4]], 'tail', z); c.tube([[tx + 34 + dx, ty - 40 + dy, 4], [tx + 41 + dx, ty - 52 + dy, 6.5], [tx + 40 + dx, ty - 68 + dy, .8]], 'tail', z + .1, { hue: 'acc' }); }
  };
  T(); c.moreTail = T; c.rump = [tx, ty]; c.bushy = tail === 'bushy';
  c.torso = c.tube([[sx - G * .15, y0 + 2, G * .78], [sx + L * .22, y0 - hump, G], [L * .1, y0 + 2 - hump * .3 + (hy - y0) * .5, G * (o.belly || .88)], [hx, hy, Gh]], 'body', 2);
  for (let k = 0; k <= 6; k++) { const s = c.torso.sp[Math.round(lerp(2, c.torso.sp.length - 3, k / 6))]; c.back.push([s.x + s.nx * -s.r, s.y - Math.abs(s.ny) * s.r]); }
  const X = sx - Math.cos(na) * nl, Y = y0 - G * .15 - Math.sin(na) * nl;
  if (nl > 6) c.neck = c.tube([[sx + G * .3, y0 + 1, G * .8], [lerp(sx, X, .5) + 2, lerp(y0, Y, .5) - 2, lerp(G * .66, hs * .8, .5)], [X + hs * .3, Y + hs * .1, hs * .78]], 'body', 3);
  lg(sx, y0, true, false); lg(hx, hy, false, false);
  if (o.head) o.head(X, Y, hs, sn); else face(c, X, Y, hs, sn, o);
  if (paw > 1.2) for (const lx of [sx - 5 * paw, hx - 7 * paw]) for (let k = 0; k < 3; k++) c.line([[lx - 3 + k * 3, -1], [lx - 6 + k * 3, .5]], 1.2);
}
const BODY = {
  fox: c => quad(c, { L: 62 + J(c, 5), H: 40, G: 17, nl: 24, na: .8, hs: 14, sn: 25, ear: 'point', tail: 'bushy', leg: .36, muz: .42, nose: .18 }),
  wolf: c => quad(c, { L: 74 + J(c, 8), H: 46 + J(c, 5), G: 22, Gh: 18, nl: 28, na: .55 + J(c, .15), hs: 16, sn: 27, ear: 'point', tail: 'wolf', hump: 4, muz: .55, nose: .32 }),
  cat: c => quad(c, { L: 66, H: 38, G: 17, Gh: 18, nl: 20, na: .95, hs: 16, sn: 12, ear: 'cat', tail: 'thin', muz: .72, nose: .42 }),
  hare: c => quad(c, { L: 42, H: 26, G: 16, Gh: 25, drop: 4, nl: 18, na: 1.05, hs: 14, sn: 14, ear: 'long', tail: 'stub', paw: 1.7, muz: .66, nose: .4 }),
  stag: c => quad(c, { L: 72, H: 68 + J(c, 4), G: 20, Gh: 18, nl: 44, na: 1.05, hs: 12, sn: 24, ear: 'side', tail: 'stub', leg: .26, muz: .6, nose: .4 }),
  ram: c => quad(c, { L: 62, H: 40, G: 25, Gh: 22, nl: 18, na: .7, hs: 15, sn: 20, ear: 'side', tail: 'stub', leg: .24, muz: .7, nose: .46 }),
  boar: c => quad(c, { L: 74, H: 26, G: 29, Gh: 22, nl: 12, na: -.1, hs: 21, sn: 28, ear: 'point', tail: 'tuft', hump: 10, leg: .26, muz: .62, nose: .42 }),
  bear: c => quad(c, { L: 78, H: 34, G: 35, Gh: 32, nl: 18, na: .35, hs: 21, sn: 23, ear: 'round', tail: 'stub', hump: 9, leg: .38, paw: 1.5, muz: .62, nose: .4 }),
  rat: c => quad(c, { L: 48, H: 14, G: 19, Gh: 23, nl: 12, na: .2, hs: 14, sn: 25, ear: 'round', tail: 'rat', hump: 5, leg: .24, muz: .5, nose: .16 }),
  lizard: c => { quad(c, { L: 60, H: 19, G: 20, Gh: 18, nl: 22, na: .6, hs: 17, sn: 21, ear: 'none', tail: 'curl', leg: .38, paw: 1.5, muz: .74, nose: .5 }); },
  drake: c => { quad(c, { L: 70, H: 36, G: 23, Gh: 19, nl: 46, na: .95, hs: 14, sn: 28, ear: 'none', tail: 'lizard', leg: .38, paw: 1.6, muz: .62, nose: .36 }); },
  turtle: c => {
    quad(c, { L: 62, H: 16, G: 17, Gh: 17, nl: 32, na: .3, hs: 13, sn: 14, ear: 'none', tail: 'stub', leg: .5, paw: 1.4, muz: .72, nose: .5 });
    const p = []; for (let k = 0; k <= 16; k++) { const a = Math.PI * (1 - k / 16); p.push([Math.cos(a) * -56 * -1 + 2, -26 - Math.sin(a) * 52 * (1 + .06 * Math.sin(k * 1.9))]); } p.push([54, -20], [-50, -20]);
    c.torso = c.poly(p, 'shell', 4.5, { plates: true }); c.back = [.1, .26, .42, .58, .74, .9].map(t => { const a = Math.PI * (1 - t); return [Math.cos(a) * 56 + 2, -26 - Math.sin(a) * 52]; });
  },
  ape: c => {
    c.tube([[34, -62, 20], [40, -34, 15], [30, -18, 11], [36, -6, 9], [24, -5, 8]], 'far', 0);
    c.tube([[-14, -100, 18], [-6, -66, 13], [-20, -34, 11], [-22, -10, 11], [-32, -7, 9]], 'far', 0);
    c.torso = c.tube([[26, -46, 24], [16, -72, 29], [-10, -100, 33], [-22, -106, 25]], 'body', 2); c.back = [[44, -60], [40, -82], [28, -106], [10, -126], [-8, -138], [-22, -134]];
    c.tube([[20, -48, 21], [8, -28, 14], [16, -10, 10], [4, -6, 9]], 'limb', 3);
    c.tube([[-26, -102, 21], [-46, -70, 14], [-44, -40, 12], [-52, -12, 13], [-62, -8, 10]], 'limb', 4);
    c.tube([[-34, -118, 17], [-48, -116, 17], [-58, -108, 11], [-64, -104, 8]], 'head', 5);
    c.blob(-60, -106, 11, 9.5, 'head', 5.05, { hue: 'under' }); c.blob(-54, -120, 9, 8, 'head', 5.04, { hue: 'under' }); c.line([[-70, -101], [-60, -97], [-50, -101]], 1.5); c.eye(-56, -121, 4.8); c.head = { x: -48, y: -118, s: 17, sn: 16 };
  },
  toad: c => {
    c.tube([[36, -26, 18], [50, -10, 10], [38, -5, 6], [22, -4, 5]], 'far', 0);
    c.torso = c.tube([[40, -28, 24], [14, -44, 37], [-18, -44, 35], [-42, -40, 22]], 'body', 2); c.back = [[-22, -80], [-6, -82], [10, -81], [26, -74], [40, -60], [52, -44]];
    c.tube([[30, -26, 21], [48, -16, 12], [30, -7, 8], [12, -4, 6], [2, -4, 4]], 'limb', 4);
    c.tube([[-22, -26, 11], [-32, -14, 8], [-34, -5, 6], [-46, -4, 4]], 'limb', 4);
    c.blob(-14, -78, 9, 9, 'far', 1.8); c.blob(-34, -70, 11, 11, 'head', 3); c.eye(-36, -72, 5, { slit: 1 });
    c.line([[-62, -44], [-46, -36], [-22, -36], [-4, -44]], 2); c.head = { x: -32, y: -66, s: 15, sn: 26 }; c.brow = [-14, -79];
  },
  crow: c => bird(c, { b: 24, leg: 24, neck: 16, hs: 13, beak: 22, bh: 5, tilt: .5 }),
  heron: c => bird(c, { b: 21, leg: 58, neck: 54, hs: 9, beak: 38, bh: 3.4, tilt: .3, s: 1 }),
  swan: c => {
    c.tube([[44, -36, 15], [66, -46, 9], [82, -60, 2]], 'tail', 1); c.torso = c.tube([[-40, -34, 17], [-14, -28, 25], [18, -30, 25], [46, -38, 15]], 'body', 2); c.back = [[-30, -54], [-14, -56], [4, -56], [22, -56], [40, -54]];
    c.neck = c.tube([[-38, -38, 16], [-54, -62, 10], [-40, -88, 7.6], [-30, -112, 7], [-42, -130, 7.4]], 'body', 3); c.blob(-48, -131, 10.5, 9.6, 'head', 5); c.poly([[-55, -138], [-68, -132], [-76, -125], [-68, -123], [-55, -124]], 'horn', 5.4, { hue: 'gold' }); c.line([[-74, -125], [-62, -128], [-55, -127]], 1); c.eye(-50, -133, 3.2, { round: 1 }); c.head = { x: -46, y: -131, s: 10, sn: 24 };
    plumeWing(c, -20, -42, .82); c.plumed = 1;
  },
  owl: c => {
    c.tube([[26, -20, 9], [36, 2, 8], [38, 14, 4]], 'tail', 1);
    c.torso = c.tube([[4, -116, 24], [2, -88, 33], [10, -52, 35], [20, -22, 18]], 'body', 2); c.back = [[24, -124], [34, -104], [42, -82], [46, -60], [42, -38]];
    c.poly([[8, -100], [30, -96], [46, -66], [44, -28], [34, -4], [22, -26], [10, -60]], 'wing', 4, { ribs: [[14, -92], [[40, -20], [32, -12], [24, -30], [42, -44]]] });
    c.blob(-2, -118, 31, 25, 'head', 5); c.poly([[-24, -132], [-34, -160], [-8, -140]], 'head', 5.1); c.poly([[8, -138], [28, -160], [24, -128]], 'head', 5.1);
    c.blob(-14, -118, 12, 12, 'pale', 5.3); c.blob(10, -118, 11, 12, 'pale', 5.3); c.eye(-14, -118, 6.5, { round: 1 }); c.eye(9, -118, 6, { round: 1 }); c.poly([[-6, -114], [1, -114], [-4, -100]], 'horn', 5.5);
    for (const x of [-4, 14]) for (let k = 0; k < 3; k++) c.tube([[x, -10, 4], [x - 5 + k * 4, -2, 2.4]], 'horn', 3); c.head = { x: -2, y: -122, s: 21, sn: 10 };
  },
  horse: c => { quad(c, { L: 74, H: 60, G: 21, Gh: 20, nl: 43, na: 1, hs: 13, sn: 23, dip: 11, ear: 'up', tail: 'horse', leg: .28, muz: .7, nose: .56, eye: .3 }); flowMane(c, 1.1); },
  qilin: c => { quad(c, { L: 70, H: 54, G: 21, Gh: 19, nl: 38, na: .95, hs: 13.5, sn: 24, ear: 'side', tail: 'horse', leg: .29, muz: .66, nose: .5 }); flowMane(c, 1.05); const h = c.head; for (const d of [0, 6]) c.tube([[h.x - h.sn * .9 + d, h.y + h.s * .5, 1.5], [h.x - h.sn * 1.1 + d, h.y + h.s * 1.5, 1.2], [h.x - h.sn * .8 + d * 2, h.y + h.s * 2.4, .4]], 'mane', 5.2, { on: 'lure', w: .4 }); },
  lion: c => lionish(c),
  manticore: c => {
    lionish(c, { tail: 'none' }); const [x, y] = c.rump, t = c.tube([[x - 8, y, 9], [x + 16, y - 8, 8], [x + 30, y - 34, 7], [x + 18, y - 62, 6.2], [x - 4, y - 70, 6]], 'tail', 1, { seg: 1, mat: 'chitin', hue: 'acc' }), e = t.sp[t.sp.length - 1]; c.blob(e.x - 6, e.y + 2, 9, 8, 'tail', 1.2, { mat: 'chitin', hue: 'acc' }); c.tube([[e.x - 12, e.y + 4, 4.4], [e.x - 22, e.y + 10, 2.8], [e.x - 22, e.y + 22, .5]], 'horn', 1.1, { on: 'tail' });
  },
  chimera: c => {
    lionish(c, { tail: 'none' }); const [x, y] = c.rump, bx = 12, by = c.back[3][1];
    c.tube([[x - 8, y, 8], [x + 16, y + 6, 7.5], [x + 32, y - 14, 7], [x + 20, y - 40, 6.4], [x + 24, y - 60, 6]], 'tail', 1, { mat: 'scale', hue: 'acc', seg: 0 }); c.tube([[bx + 8, by + 14, 14], [bx + 12, by - 14, 9], [bx + 2, by - 36, 8]], 'body', 2.9, { on: 'sway', w: .25, hue: 'pale' });
    face(c, bx - 2, by - 42, 11, 16, { ear: 'side', more: 1, z: 4.3, on: 'sway', w: .4, hue: 'pale', muz: .62, nose: .44 }); for (const [d, r, z] of [[5, 'far', 4.2], [0, 'horn', 4.8]]) c.tube([[bx + 1 + d, by - 51, 3.4], [bx + 10 + d, by - 66, 2.8], [bx + 25 + d, by - 70, 1.8], [bx + 33 + d, by - 62, .5]], r, z, { on: 'sway', w: .4, seg: 1, mat: 'horn' }); c.tube([[bx - 14, by - 33, 3], [bx - 15, by - 24, 2.4], [bx - 10, by - 16, .5]], 'mane', 4.2, { on: 'sway', w: .4 });
    face(c, x + 22, y - 66, 8, 15, { more: 1, z: 4.4, on: 'tail', w: .9, hue: 'acc', mat: 'scale', muz: .66, nose: .42, eye: .32 });
  },
  griffin: c => {
    quad(c, { L: 72, H: 43, G: 22, Gh: 19, nl: 32, na: .95, hs: 14, sn: 14, tail: 'lion', leg: .35, paw: 1.3, head: (X, Y, hs) => eagle(c, X, Y, hs) }); c.neck.mat = 'feather'; c.neck.hue = 'pale'; for (const p of c.parts) if (p.fore) { p.mat = 'feather'; const e = p.sp[p.sp.length - 1]; for (const d of [-9, -3, 6]) c.tube([[e.x + 2, e.y - 2, 3], [e.x + d, e.y + 1, 2.2], [e.x + d - 4, e.y + 3, .5]], p.role === 'far' ? 'far' : 'horn', p.z + .1, { mat: 'horn', hue: 'gold' }); }
    c.plumed = 1; for (const [d, f] of [[13, 1], [0, 0]]) plumeWing(c, c.back[1][0] + d, c.back[1][1] + 9, .92, { far: f });
  },
  sphinx: c => {
    const thigh = (d, r, z) => { c.tube([[44 + d, -26, 18], [50 + d, -16, 14]], r, z); c.tube([[54 + d, -8, 7], [36 + d, -6, 6.4], [22 + d, -5.5, 6]], r, z); }, arm = (d, r, z) => c.tube([[-22 + d, -38, 12], [-27 + d, -14, 9], [-46 + d, -7, 7], [-68 + d, -6.5, 6.8]], r, z).fore = 1;
    thigh(8, 'far', 0); arm(9, 'far', 0); c.tube([[58, -20, 5], [80, -10, 3.4], [94, -28, 3], [86, -50, 2.6]], 'tail', 1); c.tube([[88, -46, 4], [84, -58, 6], [90, -72, .8]], 'tail', 1.1, { hue: 'acc' });
    c.torso = c.tube([[50, -27, 19], [18, -29, 20], [-12, -40, 21], [-24, -58, 18]], 'body', 2); c.back = [[-6, -66], [8, -52], [24, -48], [40, -46], [56, -42]]; c.neck = c.tube([[-20, -52, 18], [-27, -78, 12], [-30, -94, 10]], 'body', 3); thigh(0, 'limb', 4); arm(0, 'limb', 4);
    c.poly([[-30, -134], [-46, -129], [-53, -114], [-58, -90], [-61, -66], [-45, -62], [-42, -86], [-19, -86], [-15, -60], [2, -64], [-3, -90], [-8, -114], [-14, -129]], 'gold', 4.6, { mat: 'banded', on: 'head' });
    c.blob(-31, -102, 15, 17.5, 'head', 5, { mat: 'skin' }); c.tube([[-45, -117, 3.2], [-31, -121, 3.8], [-16, -117, 3.2]], 'gold', 5.3); c.tube([[-46, -68, 4], [-31, -62, 5], [-15, -66, 4]], 'gold', 4.5); c.tube([[-33, -122, 3], [-37, -132, 3.4], [-42, -136, 1.4]], 'gold', 5.4, { on: 'head' });
    c.line([[-37, -92.5], [-31, -89.5], [-25, -92.5]], 1.5); c.line([[-32, -98], [-33.5, -96], [-31, -95.6]], 1.26); c.eye(-38, -104, 4.3, { round: 1, kohl: 1, side: -1 }); c.eye(-24.5, -104, 4.3, { round: 1, kohl: 1, side: 1 }); c.head = { x: -31, y: -104, s: 15, sn: 8 }; c.brow = [-31, -121];
    c.plumed = 1; for (const [d, f] of [[12, 1], [0, 0]]) plumeWing(c, -2 + d, -54, .82, { far: f });
  },
  cerberus: c => {
    quad(c, { L: 76, H: 45, G: 25, Gh: 19, nl: 40, na: .72, hs: 14.5, sn: 23, ear: 'point', tail: 'wolf', hump: 4, leg: .34, paw: 1.3, muz: .58, nose: .36 }); const sx = -38, y = -60;
    for (const [a, l, z, d] of [[1.3, 68, 3.5, 12], [-.12, 46, 5.6, -4]]) { const X = sx - Math.cos(a) * l + d, Y = y - 4 - Math.sin(a) * l; c.tube([[sx + 6 + d, y, 18], [lerp(sx + d, X, .5) + 3, lerp(y, Y, .5) - 2, 13], [X + 4, Y + 1, 11]], 'body', z > 5 ? 3.2 : 2.7, { on: 'neck', w: .5 }); face(c, X, Y, 13.5, 22, { ear: 'point', more: 1, z, on: 'neck', w: .8, muz: .58, nose: .36 }); }
    
  },
  hydra: c => {
    quad(c, { L: 70, H: 27, G: 27, Gh: 23, nl: 1, na: 0, hs: 12, sn: 22, tail: 'lizard', leg: .4, paw: 1.6, head: () => {} }); const x = -36, y = -44, neck = (p, z, w) => c.tube(p, 'body', z, { on: 'neck', w });
    c.neck = c.tube([[x + 6, y, 20], [x - 14, y - 26, 12.5], [x - 4, y - 54, 9.5], [x - 14, y - 74, 9]], 'body', 3); face(c, x - 18, y - 80, 12, 23, { muz: .64, nose: .42 });
    neck([[x + 14, y - 4, 18], [x + 18, y - 42, 11], [x + 30, y - 70, 9], [x + 20, y - 92, 8.6]], 2.6, .5); face(c, x + 16, y - 98, 11.5, 22, { more: 1, z: 3.6, on: 'neck', w: .7, muz: .64, nose: .42 });
    neck([[x + 2, y + 2, 18], [x - 26, y - 6, 11.5], [x - 36, y - 26, 9], [x - 48, y - 30, 8.6]], 3.2, .5); face(c, x - 52, y - 32, 11.5, 21, { more: 1, z: 5.5, on: 'neck', w: .7, muz: .64, nose: .42 }); c.heads = [[x - 18, y - 80, 12], [x + 16, y - 98, 11.5], [x - 52, y - 32, 11.5]];
    for (const [i, [a, b, s]] of c.heads.entries()) for (let k = 0; k < 3; k++) c.tube([[a + s * .5, b - s * (.5 - k * .4), 2.4], [a + s * 1.4, b - s * (1 - k * .6), 1.8], [a + s * 2, b - s * (1.2 - k * .75), .4]], 'mane', [4.9, 3.5, 5.4][i], { on: i ? 'neck' : 'head', w: .7 });
  },
  wyvern: c => {
    const leg = (d, r, z) => { c.tube([[18 + d, -58, 16], [28 + d, -34, 10], [12 + d, -16, 5.6], [17 + d, -5, 4.6]], r, z); for (const e of [-11, -4, 6]) c.tube([[17 + d, -5, 3.6], [17 + d + e, -1.5, 2.6], [17 + d + e * 1.4 - 3, 0, .6]], r === 'far' ? r : 'horn', z + .1); };
    leg(13, 'far', 0); c.torso = c.tube([[28, -56, 16], [6, -66, 21], [-14, -82, 18]], 'body', 2); c.back = [[-22, -98], [-6, -92], [8, -86], [22, -76], [36, -68]]; const t = c.tube([[26, -56, 15], [54, -40, 10], [80, -36, 6.5], [98, -52, 3.6], [98, -70, 2]], 'tail', 1); spade(c, t); leg(0, 'limb', 4);
    c.neck = c.tube([[-10, -80, 17], [-34, -98, 11], [-34, -120, 9], [-42, -134, 9]], 'body', 3); face(c, -46, -138, 13, 27, { muz: .62, nose: .38 }); LOOKS.leather(c, 1.3);
  },
  longdragon: c => {
    c.torso = c.tube([[92, -26, 2], [76, -14, 5], [50, -14, 9], [22, -30, 12.5], [-8, -48, 14], [-42, -40, 14.5], [-62, -62, 14.5], [-44, -86, 14.5], [-6, -84, 14.5], [32, -78, 14], [56, -98, 13.5], [44, -124, 12.5], [12, -128, 11.5], [-14, -120, 11]], 'body', 2); c.back = [[-24, -100], [-6, -98], [12, -96], [66, -112], [48, -138], [28, -141], [10, -140]];
    const leg = (x, y, d, r, z) => { c.tube([[x, y, 8], [x + d, y + 13, 5.6], [x + d - 8, y + 22, 4], [x + d - 12, y + 28, 3.6]], r, z); for (const e of [-9, -3, 4]) c.tube([[x + d - 12, y + 28, 2.4], [x + d - 13 + e, y + 34, .5]], r === 'far' ? r : 'horn', z + .1); }; leg(-34, -30, 10, 'limb', 4); leg(20, -72, 12, 'limb', 4); leg(52, -88, 14, 'far', 1.5); leg(12, -26, 10, 'far', 1.5);
    c.tube([[86, -20, 3], [98, -34, 6], [104, -56, 5], [96, -70, .8]], 'tail', 1.5, { hue: 'acc', mat: 'fur' }); c.tube([[86, -20, 3], [106, -26, 5], [118, -40, .8]], 'tail', 1.4, { hue: 'acc', mat: 'fur' });
    face(c, -26, -122, 15, 27, { ear: 'side', muz: .66, nose: .5 }); const h = c.head; for (let i = 0; i < 9; i++) { const a = lerp(-1.5, 1.5, i / 8), l = h.s * (1.8 + c.R() * .5); c.tube([[h.x + h.s * .5, h.y + Math.sin(a) * h.s * .4, 4.6], [h.x + h.s * .5 + Math.cos(a) * l * .6, h.y + Math.sin(a) * l * .7, 4], [h.x + h.s * .5 + Math.cos(a + .3) * l * 1.2, h.y + Math.sin(a + .2) * l * 1.1, .7]], 'mane', 4.6, { mat: 'fur' }); } c.maned = 1;
    for (const [d, r, z] of [[7, 'far', 4.5], [0, 'horn', 5.4]]) { c.tube([[h.x + 3 + d, h.y - 11, 3.2], [h.x + 14 + d, h.y - 26, 2.5], [h.x + 30 + d, h.y - 36, .8]], r, z, { mat: 'horn' }); c.tube([[h.x + 12 + d, h.y - 23, 2.2], [h.x + 11 + d, h.y - 36, .6]], r, z, { mat: 'horn' }); } // small antlers
    for (const u of [0, 1]) c.tube([[h.x - h.sn + 1, h.y + 5 + u * 2, 1.7], [h.x - h.sn - 17, h.y - 4 + u * 14, 1.5], [h.x - h.sn - 22, h.y + 16 + u * 18, 1.1], [h.x - h.sn - 38, h.y + 20 + u * 24, .4]], 'mane', 5.3, { on: 'lure', w: .5, mat: 'horn', hue: 'acc' }); c.float = 1;
  },
  ring: c => {
    const P = []; for (let i = 0; i <= 13; i++) { const t = i / 13, a = lerp(-2.22, -7.62, t); P.push([Math.cos(a) * 50, -66 + Math.sin(a) * 50, t < .1 ? 3.4 + t * 30 : lerp(6.6, 15.5, Math.min(1, (t - .1) * 1.7)) - Math.max(0, t - .85) * 10]); } c.torso = c.tube(P, 'body', 2); c.back = [2, 4, 6, 8, 10, 12].map(i => [P[i][0] * 1.27, -66 + (P[i][1] + 66) * 1.27]);
    face(c, 0, -116, 15, 27, { dip: 4, muz: .7, nose: .5 }); const h = c.head; for (const [d, r, z] of [[5, 'far', 4.7], [0, 'horn', 5.3]]) c.tube([[h.x + 6 + d, h.y - 9, 3.6], [h.x + 18 + d, h.y - 19, 2.6], [h.x + 34 + d, h.y - 20, .6]], r, z, { seg: 1, mat: 'horn' }); for (let i = 0; i < 4; i++) c.tube([[h.x + 8, h.y - 4 + i * 5, 3], [h.x + 20, h.y - 8 + i * 8, 2.2], [h.x + 30, h.y - 8 + i * 11, .5]], 'mane', 4.8);
  },
  naga: c => {
    c.tube([[-46, -20, 13], [-22, -36, 12], [24, -38, 12], [56, -24, 13]], 'far', 1); c.tube([[52, -20, 11], [76, -10, 7], [92, -22, 4], [90, -40, 1]], 'tail', 1.2); c.tube([[58, -20, 13], [28, -13, 14.5], [-12, -13, 15], [-48, -20, 13.5]], 'body', 2.2); c.tube([[40, -42, 11], [14, -34, 13], [-18, -35, 13], [-34, -44, 11]], 'body', 2.35);
    c.torso = c.tube([[24, -46, 12], [16, -62, 13.5], [4, -82, 14], [0, -108, 14]], 'body', 2.5); c.back = [[-30, -128], [-22, -144], [0, -152], [22, -144], [30, -128]];
    c.poly(rounded([[0, -72], [-14, -78], [-30, -94], [-38, -116], [-33, -138], [-17, -151], [0, -154], [17, -151], [33, -138], [38, -116], [30, -94], [14, -78]]), 'body', 2.45, { on: 'neck', w: .8, mat: 'scale', lit: 1 }); c.tube([[8, -72, 8.5], [1, -92, 10], [0, -118, 11], [0, -130, 10]], 'body', 2.7, { hue: 'under', on: 'neck', w: .6 }); for (const s of [-1, 1]) c.blob(s * 24, -118, 5, 8, 'gold', 2.75, { on: 'neck', w: .8 });
    c.blob(0, -138, 16, 12.5, 'head', 5); c.blob(0, -131, 10.5, 7, 'head', 5.1); c.eye(-8.5, -140, 4, { round: 1 }); c.eye(8.5, -140, 4, { round: 1 }); c.line([[-7, -128], [0, -126], [7, -128]], 1.3); c.line([[0, -125], [0, -117]], 1.3, { hot: 1 }); c.line([[0, -117], [-3, -113]], 1, { hot: 1 }); c.line([[0, -117], [3, -113]], 1, { hot: 1 }); c.head = { x: 0, y: -138, s: 14, sn: 5 }; c.front = 1; c.brow = [0, -149];
  },
  hippocamp: c => {
    const leg = (d, e, r, z) => c.tube([[-20 + d, -78, 9], [-42 + d, -74 + e, 6.4], [-46 + d, -54 + e, 4.4], [-58 + d, -44 + e, 4.4]], r, z).fore = 1; leg(9, -8, 'far', 0);
    c.torso = c.tube([[-14, -86, 19], [2, -64, 21], [20, -38, 17.5], [46, -24, 13.5], [70, -36, 9.5], [77, -62, 6.6], [66, -84, 4.4]], 'body', 2, { mat: 'scale' }); c.back = [[4, -98], [18, -82], [30, -62], [44, -46], [58, -42]]; c.poly([[64, -80], [46, -90], [34, -110], [48, -112], [66, -100], [82, -120], [96, -118], [90, -98], [74, -82]], 'fin', 1.5, { on: 'tail', ribs: [[67, -82], [[38, -108], [50, -108], [66, -100], [84, -116], [93, -112]]] });
    c.neck = c.tube([[-8, -86, 18], [-26, -112, 12.5], [-34, -134, 10]], 'body', 3); leg(0, 0, 'limb', 4); face(c, -38, -141, 13, 23, { dip: 11, ear: 'up', muz: .7, nose: .56, eye: .3 }); flowMane(c, 1); c.poly([[-22, -66], [-6, -52], [2, -34], [-14, -38], [-30, -52]], 'fin', 4.2, { ribs: [[-18, -62], [[2, -36], [-12, -40], [-28, -52]]] }); c.float = 1;
  },
  seal: c => {
    for (const [y, z] of [[-26, .5], [-4, 1.5]]) c.tube([[58, -12, 7], [76, lerp(-12, y, .6), 7.5], [92, y, 3]], 'tail', z, { hue: 'deep' }); c.tube([[8, -26, 10], [2, -10, 8], [-10, -4, 4]], 'far', 0); c.torso = c.tube([[66, -12, 7], [44, -20, 16], [14, -29, 24.5], [-12, -42, 25], [-26, -66, 18.5], [-32, -84, 15]], 'body', 2); c.back = [[-14, -84], [-2, -70], [14, -56], [32, -44], [50, -34]];
    c.tube([[-16, -36, 11], [-30, -16, 9], [-48, -5, 5]], 'limb', 4, { hue: 'deep' }); c.tube([[-28, -98, 15.5], [-38, -97, 15], [-50, -91, 10.5], [-54, -89, 9]], 'head', 5); c.line([[-62, -87], [-54, -83], [-44, -87]], 1.3); c.blobNose = [-63, -94]; c.eye(-43, -101, 4.4, { round: 1 }); c.head = { x: -36, y: -98, s: 14, sn: 18 }; for (let i = 0; i < 6; i++) { const t = i / 5 - .5; c.blob(-30 + t * 34, -70 + Math.cos(t * 2.6) * 6 + t * 12, 3.4, 3.4, i % 2 ? 'gold' : 'pale', 4.2); }
  },
  whale: c => {
    c.poly([[84, -86], [78, -106], [88, -124], [102, -126], [100, -106], [120, -104], [130, -92], [116, -82], [96, -78]], 'fin', 1.5, { on: 'tail', ribs: [[88, -86], [[84, -118], [100, -122], [100, -106], [118, -102], [126, -92]]] }); c.torso = c.tube([[-72, -56, 21], [-48, -62, 33], [-8, -64, 36], [32, -58, 26], [64, -62, 14], [88, -82, 7]], 'body', 2); c.back = [[-46, -96], [-24, -100], [0, -100], [24, -88], [48, -76]]; c.poly([[-30, -40], [-8, -34], [10, -8], [4, 2], [-14, -8], [-34, -28]], 'fin', 4, { ribs: [[-26, -36], [[6, -2], [-10, -8], [-28, -28]]] });
    c.line([[-92, -50], [-72, -41], [-46, -46]], 1.8); for (let k = 0; k < 4; k++) c.line([[-82 + k * 4, -40 + k * 4.4], [-54 + k * 5, -35 + k * 3.2], [-22 + k * 3, -36 + k * 3.2]], 1.3); c.eye(-60, -60, 5, { round: 1 }); c.head = { x: -58, y: -72, s: 20, sn: 34 }; c.brow = [-62, -92]; c.float = 1;
    for (const s of [-1, 1]) c.tube([[-22, -98, 2.4], [-22 + s * 4, -116, 3.4], [-22 + s * 17, -124, 3], [-22 + s * 24, -112, .8]], 'fin', 1.4, { on: 'sway', w: .4, mat: 'spirit' });
  },
  kraken: c => {
    const arm = (P, r, z) => c.tube(P, r, z), curl = (x, y, s, k, r, z) => { arm([[x, -64, 10 * k], [x + s * 20, y + (-64 - y) * .45, 9 * k], [x + s * 42, y, 7.4 * k], [x + s * 62, y - 6, 5.6 * k], [x + s * 68, y - 24, 4.2 * k], [x + s * 56, y - 32, 3 * k], [x + s * 50, y - 23, 1]], r, z); };
    curl(-24, -48, -1, .95, 'far', .4); curl(24, -48, 1, .95, 'far', .4); curl(-20, -14, -1, 1, 'limb', 1); curl(20, -14, 1, 1, 'limb', 1); for (const s of [-1, 1]) { arm([[s * 14, -62, 10], [s * 20, -34, 8.6], [s * 34, -11, 7], [s * 22, -4, 5], [s * 10, -9, 3], [s * 14, -15, 1]], 'limb', 1.3); arm([[s * 5, -62, 9], [s * 6, -36, 8], [s * 3, -14, 6.4], [s * -5, -4, 3.6], [s * -11, -8, 1]], s < 0 ? 'limb' : 'far', s < 0 ? 1.5 : .8); }
    const p = []; for (let k = 0; k <= 26; k++) { const a = k / 26 * Math.PI * 2; p.push([Math.sin(a) * (Math.cos(a) > 0 ? 45 : 33), -100 - Math.cos(a) * (Math.cos(a) > 0 ? 58 : 40)]); } c.torso = c.poly(p, 'body', 2, { dome: 1 }); for (const s of [-1, 1]) c.poly([[s * 30, -140], [s * 62, -146], [s * 66, -128], [s * 40, -112]], 'fin', 1.6, { ribs: [[s * 32, -126], [[s * 60, -144], [s * 63, -130], [s * 44, -114]]] });
    c.back = [[-36, -134], [-20, -150], [0, -158], [20, -150], [36, -134]]; c.eye(-17, -82, 8.4, { round: 1 }); c.eye(17, -82, 8.4, { round: 1 }); c.line([[-6, -67], [0, -65], [6, -67]], 1.4); c.head = { x: 0, y: -108, s: 24, sn: 8 }; c.brow = [0, -108]; c.front = 1;
  },
  golem: c => {
    const rock = (x, y, a, b, r, z, o) => c.blob(x, y, a, b, r, z, { mat: 'rock', hue: 'base', ...o }); rock(-21, -16, 17, 15, 'limb', 1); rock(22, -16, 17, 15, 'limb', 1); rock(-22, -36, 13, 12, 'limb', 1.2, { hue: 'deep' }); rock(22, -36, 13, 12, 'limb', 1.2, { hue: 'deep' }); c.torso = rock(0, -68, 38, 32, 'body', 2);
    for (const s of [-1, 1]) { const on = s < 0 ? {} : {}; rock(s * 45, -90, 20, 17, 'limb', 4, on); rock(s * 57, -62, 12, 15, 'limb', 3.9, { hue: 'deep' }); rock(s * 60, -32, 17, 18, 'limb', 4.1, on); } c.back = [[-52, -104], [-34, -104], [0, -132], [34, -104], [52, -104]];
    rock(0, -114, 21, 17, 'head', 5); c.tube([[-17, -123, 5], [0, -126, 5.6], [17, -123, 5]], 'head', 5.2, { mat: 'rock', hue: 'deep' }); c.eye(-8.5, -113, 4.6, { round: 1 }); c.eye(8.5, -113, 4.6, { round: 1 }); c.line([[-6, -103], [0, -101], [6, -103]], 1.5); c.head = { x: 0, y: -114, s: 18, sn: 5 }; c.brow = [0, -127]; c.front = 1; c.runed = [[[0, -88], [-12, -70], [0, -52], [12, -70], [0, -88]], [[0, -80], [0, -60]]];
  },
  treant: c => {
    const wood = { mat: 'bark' }, leaf = (x, y, a, b, z, o) => c.blob(x, y, a, b, 'moss', z, { hue: 'base', on: 'head', ...o }); for (const [x, e, r, z] of [[-14, -46, 'limb', 3.9], [18, 50, 'limb', 3.8], [4, 14, 'limb', 4], [-4, -20, 'far', 1], [14, 36, 'far', 1]]) c.tube([[x, -34, 12], [lerp(x, e, .4), -14, 8], [e, -5, 4.6], [e + Math.sign(e) * 12, -2, 1.4]], r, z, wood);
    c.torso = c.tube([[4, -26, 23], [2, -52, 22], [0, -84, 21], [0, -108, 19]], 'body', 2, wood); const arm = (s, r, z, o) => { c.tube([[s * 12, -84, 9], [s * 40, -80, 7], [s * 56, -100, 5], [s * 60, -116, 3]], r, z, { ...wood, ...o }); c.tube([[s * 50, -90, 4], [s * 68, -90, 2.6], [s * 76, -98, .8]], r, z, { ...wood, ...o }); leaf(s * 60, -122, 13, 11, z + .1, o); leaf(s * 77, -102, 8, 7, z + .1, o); }; arm(-1, 'limb', 4.1, { on: 'sway', w: .25 }); arm(1, 'far', 1.8, { on: 'sway', w: .25 });
    if (c.rank !== 'rare' && c.rank) { for (const [x, y, a, b, z] of [[-18, -120, 17, 14, 1.7], [18, -120, 17, 14, 1.7], [-2, -128, 20, 15, 5.1], [2, -140, 13, 11, 5.05]]) leaf(x, y, a, b, z); c.tube([[2, -146, 2], [4, -160, 1.6]], 'limb', 5, { ...wood, on: 'head' }); for (const u of [-1, 1]) c.tube([[4, -160, 1.4], [4 + u * 10, -168, 5], [4 + u * 19, -166, .8]], 'moss', 5.1, { hue: 'moss', on: 'head' }); } else for (const [x, y, a, b, z] of [[-34, -128, 21, 18, 1.7], [34, -128, 21, 18, 1.7], [0, -150, 30, 22, 1.6], [-20, -140, 22, 19, 5.1], [18, -141, 23, 19, 5.12], [0, -130, 20, 13, 5.15], [-2, -156, 21, 15, 5.05]]) leaf(x, y, a, b, z); c.back = c.rank === 'rare' || !c.rank ? [[-40, -140], [-22, -158], [0, -170], [22, -158], [40, -140]] : [[-60, -130], [-28, -128], [30, -128], [60, -130]];
    c.eye(-9.5, -92, 5, { round: 1 }); c.eye(9.5, -92, 5, { round: 1 }); c.tube([[0, -90, 3.6], [-1, -80, 4.4], [-5, -76, 2]], 'head', 5, { ...wood, on: 'head' }); c.line([[-11, -70], [0, -65], [11, -70]], 2); c.head = { x: 0, y: -94, s: 19, sn: 6 }; c.brow = [0, -108]; c.front = 1;
  },
  minotaur: c => {
    for (const s of [-1, 1]) { c.tube([[s * 13, -66, 17], [s * 22, -42, 12.5], [s * 16, -20, 8], [s * 20, -5, 8.6]], 'limb', 1); c.tube([[s * 30, -122, 17], [s * 52, -102, 13], [s * 58, -76, 11], [s * 50, -58, 12]], 'limb', 4); c.tube([[s * 49, -78, 4.6], [s * 66, -80, 4.6]], 'gold', 4.3, { on: s < 0 ? 0 : 0 }); }
    c.torso = c.tube([[0, -66, 21], [0, -90, 28], [0, -116, 34]], 'body', 2); c.tube([[0, -78, 10], [0, -96, 14], [0, -112, 16]], 'body', 2.2, { hue: 'under' }); c.back = [[-40, -138], [-22, -150], [0, -152], [22, -150], [40, -138]];
    c.poly([[-24, -72], [-20, -44], [-8, -50], [0, -34], [8, -50], [20, -44], [24, -72]], 'flag', 3.5, { hue: 'acc', on: 'hang' }); c.tube([[-23, -72, 5], [0, -67, 5.8], [23, -72, 5]], 'gold', 3.6);
    for (let i = 0; i < 11; i++) { const u = i / 5 - 1; c.tube([[u * 18, -146 + Math.abs(u) * 5, 7], [u * 32, -136 + Math.abs(u) * 4, 6], [u * 38, -118 - Math.abs(u) * 6 + (i % 2) * 6, .8]], 'mane', 4.4 - Math.abs(u) * .1); }
    for (const s of [-1, 1]) { c.tube([[s * 13, -166, 6], [s * 33, -172, 5.6], [s * 47, -186, 3.8], [s * 44, -204, .7]], 'horn', 4.9, { on: 'head' }); c.tube([[s * 14, -158, 4], [s * 29, -156, 5], [s * 38, -150, 1]], 'head', 4.85); } c.blob(0, -157, 19, 17.5, 'head', 5); c.blob(0, -145, 14, 10.5, 'head', 5.15, { hue: 'under' });
    for (const u of [-9, 9]) c.tube([[u * .3, -175, 5], [u, -173, 4.6], [u * 1.7, -165, .7]], 'mane', 5.3, { on: 'head' }); c.tube([[-4, -141, 1.5], [-3.6, -135, 1.5], [0, -133, 1.5], [3.6, -135, 1.5], [4, -141, 1.5]], 'gold', 5.6, { on: 'head' }); c.line([[-6, -146], [-7, -145], [-7.5, -146]], 2); c.line([[6, -146], [7, -145], [7.5, -146]], 2);
    c.line([[-7, -139], [0, -136.6], [7, -139]], 1.5); c.eye(-9, -158, 5, { round: 1 }); c.eye(9, -158, 5, { round: 1 }); c.head = { x: 0, y: -156, s: 18, sn: 6 }; c.brow = [0, -168]; c.front = 1;
  },
  baku: c => {
    quad(c, { L: 68, H: 27, G: 30, Gh: 28, nl: 16, na: .35, hs: 20, sn: 15, ear: 'round', tail: 'tuft', leg: .36, paw: 1.3, muz: .74, nose: .56 }); const h = c.head, x = h.x - h.sn, y = h.y + 7; c.tube([[x + 8, y, 10.5], [x - 4, y + 9, 8.4], [x - 8, y + 24, 6.6], [x - 18, y + 33, 5.4], [x - 27, y + 28, 4.6]], 'head', 5.1, { on: 'lure', w: .35 }); c.tube([[x + 6, y + 9, 2.8], [x - 2, y + 17, 2.4], [x - 12, y + 17, .6]], 'horn', 5.3); c.blobNose = null; c.lines.length = 0; c.line([[x + 6, y + 13], [x + 13, y + 15], [x + 20, y + 10]], 1.4);
    for (const [a, b, r] of [[14, -17, 10], [25, -10, 11], [28, 5, 11], [23, 18, 10], [2, -21, 7]]) c.blob(h.x + a, h.y + b, r, r * .9, 'mane', 4.6, { hue: 'pale', on: 'neck', w: .8, mat: 'curl' }); c.maned = 1;
  },
  cockatrice: c => {
    bird(c, { b: 25, leg: 28, neck: 30, hs: 13, beak: 14, bh: 5.6, tilt: .6 }); c.parts = c.parts.filter(p => p.role !== 'tail' && p.role !== 'wing'); const t = c.tube([[16, -50, 16], [44, -38, 10.5], [70, -36, 7], [88, -54, 4.4], [80, -74, 2]], 'tail', 1, { mat: 'scale', hue: 'acc' }); spade(c, t);
    const h = c.head; for (const [a, b, r] of [[-8, -12, 5], [-1, -17, 6.6], [8, -17, 6.4], [15, -11, 5]]) c.blob(h.x + a, h.y + b, r, r * 1.1, 'mane', 4.9, { hue: 'comb', mat: 'hide' }); c.tube([[h.x - 9, h.y + 8, 3.6], [h.x - 10, h.y + 16, 5], [h.x - 8, h.y + 21, 2]], 'mane', 5.45, { hue: 'comb', mat: 'hide' }); c.back = [[-14, -76], [-2, -72], [10, -70], [22, -64]]; LOOKS.leather(c, .95, 'acc');
    for (let i = 0; i < 6; i++) { const u = i / 5; c.tube([[h.x + 8 + u * 5, h.y + 2 + u * 14, 5], [h.x + 15 + u * 5, h.y + 14 + u * 14, 4.4], [h.x + 12 + u * 6, h.y + 27 + u * 12, .8]], 'mane', 3.3 + u * .1, { on: 'neck', w: .8 - u * .5, mat: 'feather', hue: 'pale' }); }
  },
  phoenix: c => {
    for (const [i, [mx, my, x2, y2, e]] of [[-20, -30, -52, -6, -.5], [-6, -20, -24, 16, -.3], [6, -16, 8, 26, 0], [18, -20, 38, 14, .3], [30, -32, 64, -8, .5]].entries()) { const hue = i % 2 ? 'acc' : 'base'; c.tube([[4, -56, 5], [mx, my, 4.4], [x2, y2, 9], [x2 + e * 26, y2 + 19, .8]], 'tail', 1 + (i % 2 ? 0 : .1), { hue, mat: 'feather' }); c.blob(x2, y2 + 1, 5, 6, 'gold', 1.4, { on: 'tail', hue: i % 2 ? 'base' : 'acc', mat: 'hide' }); c.blob(x2, y2 + 1, 2.6, 3.2, 'gold', 1.5, { on: 'tail' }); }
    for (const s of [-1, 1]) { c.tube([[s * 6, -58, 4], [s * 9, -44, 2.6], [s * 8 - 3, -36, 1.8]], 'horn', 1.8, { hue: 'gold' }); plumeWing(c, s * 7, -92, 1, { s, pose: 'up', z: 1.6 }); }
    c.torso = c.tube([[3, -54, 9], [1, -72, 17], [-1, -94, 14.5]], 'body', 2); c.back = [[-10, -104], [10, -104], [14, -90], [12, -74]]; c.neck = c.tube([[-1, -92, 14], [5, -114, 9.5], [-4, -132, 8.6]], 'body', 3); eagle(c, -8, -139, 11, { hue: 'base', beak: .85 });
    for (const [i, [dx, dy]] of [[20, -26], [30, -17], [34, -5]].entries()) { c.tube([[-3, -147, 1.8], [-3 + dx * .5, -148 + dy * .8, 1.3], [-3 + dx, -147 + dy, 1]], 'mane', 4.9, { mat: 'horn', hue: 'gold' }); c.blob(-3 + dx, -147 + dy, 3.6, 3.6, i % 2 ? 'gold' : 'mane', 4.95, { on: 'head' }); } c.plumed = 1; c.front = 1; c.float = 1; c.brow = [-14, -147];
  },
  roc: c => {
    c.tube([[0, -58, 13], [2, -38, 13], [3, -18, 8]], 'tail', 1, { hue: 'pale' }); for (const s of [-1, 1]) { plumeWing(c, s * 11, -92, 1.05, { s, pose: 'wide', z: 1.6 }); c.tube([[s * 10, -58, 9], [s * 14, -42, 6], [s * 13 - 3, -30, 3.4]], 'limb', 3, { mat: 'feather' }); for (const d of [-8, -1, 7]) c.tube([[s * 13 - 3, -31, 2.8], [s * 13 - 3 + d, -24, 2.4], [s * 13 - 6 + d * 1.2, -16, .5]], 'horn', 3.1, { hue: 'gold' }); }
    c.torso = c.tube([[1, -56, 15], [0, -78, 23], [-1, -100, 19]], 'body', 2); c.back = [[-14, -112], [14, -112], [18, -96], [16, -78]]; c.neck = c.tube([[-1, -100, 18], [-3, -116, 14], [-7, -126, 12.5]], 'body', 3, { hue: 'pale' }); eagle(c, -10, -131, 14.5); c.plumed = 1; c.front = 1; c.float = 1; c.brow = [-19, -142];
  },
  faerie: c => {
    const wing = (d, r, z) => { c.poly([[4, -82], [14, -112], [38, -140], [66, -146], [80, -130], [74, -106], [50, -88], [20, -78]].map(([x, y]) => [x + d, y - d * .3]), r, z, { mat: 'dust', ribs: [[8 + d, -82], [[42 + d, -140], [76 + d, -132], [72 + d, -106], [46 + d, -88]]], disc: [56 + d, -122, 10] }); c.poly([[8, -78], [40, -84], [64, -72], [70, -54], [56, -42], [36, -48], [16, -64]].map(([x, y]) => [x + d, y - d * .3]), r, z - .1, { mat: 'dust', ribs: [[10 + d, -76], [[62 + d, -72], [66 + d, -54], [44 + d, -46]]], disc: [52 + d, -60, 6.5] }); };
    wing(-26, 'far', .5); c.tube([[10, -52, 9], [28, -34, 7], [50, -32, 5], [62, -20, 3.6]], 'tail', 1); spade(c, c.parts[c.parts.length - 1], .9, { hue: 'acc' }); c.tube([[6, -56, 9], [2, -38, 6], [-8, -32, 4.6]], 'far', .8); c.torso = c.tube([[12, -54, 12], [2, -66, 15.5], [-6, -84, 12]], 'body', 2); c.back = [[-2, -98], [8, -88], [16, -78], [22, -66]]; c.tube([[8, -54, 10.5], [-4, -38, 6.6], [-14, -30, 5]], 'limb', 4); c.tube([[-6, -76, 6], [-20, -70, 4.4], [-28, -76, 3.8]], 'limb', 4.1); wing(0, 'wing', 4.4);
    c.neck = c.tube([[-4, -82, 11], [-14, -98, 10]], 'body', 3); face(c, -18, -110, 18.5, 17, { muz: .62, nose: .38, eye: .34 }); const h = c.head; for (const [d, r, z] of [[7, 'far', 4.6], [0, 'horn', 5.3]]) { c.tube([[h.x + 4 + d, h.y - 14, 3], [h.x + 12 + d, h.y - 27, 2], [h.x + 22 + d, h.y - 32, .6]], r, z, { mat: 'horn' }); } for (const d of [0, 9]) { c.tube([[h.x - 6 + d, h.y - 16, 1.3], [h.x - 14 + d, h.y - 34, 1], [h.x - 25 + d, h.y - 38, .8]], 'mane', 5.2, { on: 'lure', w: .4, mat: 'horn' }); c.blob(h.x - 26 + d, h.y - 38, 3, 3, 'lamp', 5.3, { glow: 14 }); } c.float = 1;
  },
  wisp: c => {
    const s = { mat: 'spirit' }; for (const [x, y, u, v, e, f] of [[-20, -62, -40, -92, -32, -118], [22, -64, 44, -90, 38, -120], [12, -84, 28, -118, 20, -144]]) c.tube([[x, y, 14], [u, v, 9], [e, f, .8]], 'fire', 1.5, s); for (const [x, u, v] of [[-14, -30, 4], [14, 24, 2], [0, -4, 16]]) c.tube([[x, -34, 11], [(x + u) / 2 + 5, -14, 7], [u, v, .8]], 'fire', 1.4, s);
    c.torso = c.tube([[0, -48, 29], [0, -66, 28], [-4, -92, 19], [4, -120, 9], [-4, -146, .8]], 'body', 2, s); c.back = [[-24, -84], [-14, -104], [0, -122], [16, -104], [26, -84]]; c.tube([[-22, -50, 6], [-38, -46, 5], [-44, -56, 4]], 'limb', 4, { ...s, on: 'lure', w: .3 }); c.tube([[22, -50, 6], [36, -44, 5], [44, -50, 4]], 'limb', 4, { ...s, on: 'lure', w: .3 });
    c.eye(-10.5, -62, 7, { round: 1 }); c.eye(10.5, -62, 7, { round: 1 }); c.line([[-6, -47], [0, -44], [6, -47]], 1.6); c.head = { x: 0, y: -64, s: 22, sn: 8 }; c.brow = [0, -84]; c.front = 1; c.float = 1;
  },
  fish: c => { fishy(c, 0); }, angler: c => { fishy(c, 1); },
  jelly: c => {
    for (let k = 0; k < 7; k++) { const x = -36 + k * 12, l = 52 + c.R() * 46; c.tube([[x, -78, 4.5], [x + J(c, 9), -78 + l * .35, 3.6], [x + J(c, 14), -78 + l * .7, 2.8], [x + J(c, 18), -78 + l, .8]], k % 2 ? 'far' : 'limb', k % 2 ? 0 : 1); }
    const p = []; for (let k = 0; k <= 18; k++) { const a = Math.PI * (1 + k / 18); p.push([Math.cos(a) * 52, -84 + Math.sin(a) * 56]); } for (let k = 8; k >= 0; k--) p.push([-52 + k * 13, -84 + (k % 2 ? 11 : 2)]);
    c.torso = c.poly(p, 'body', 2, { dome: 1 }); c.back = [[-40, -120], [-20, -136], [0, -140], [20, -136], [40, -120]];
    c.eye(-20, -98, 5, { round: 1 }); c.eye(4, -98, 5, { round: 1 }); c.head = { x: -8, y: -118, s: 20, sn: 10 }; c.float = 1;
  },
  moth: c => {
    const f = s => { const z = s < 0 ? 1 : 1; const X = v => v * s;
      c.poly([[X(6), -92], [X(34), -132], [X(74), -146], [X(92), -128], [X(84), -98], [X(56), -76], [X(10), -74]], 'wing', z, { ribs: [[X(8), -86], [[X(88), -130], [X(86), -108], [X(62), -82], [X(60), -140]]], disc: [X(62), -114, 10] });
      c.poly([[X(8), -76], [X(48), -74], [X(70), -52], [X(62), -26], [X(42), -18], [X(22), -36], [X(6), -58]], 'wing', z - .5, { ribs: [[X(8), -68], [[X(64), -46], [X(54), -24], [X(34), -28]]], disc: [X(44), -48, 7] });
      c.tube([[X(4), -110, 1.6], [X(14), -132, 1.4], [X(30), -144, .8]], 'horn', 3); };
    f(-1); f(1); c.torso = c.tube([[0, -104, 11], [0, -88, 13], [0, -62, 10], [0, -34, 3]], 'body', 2, { seg: 1 }); c.back = [[-12, -96], [12, -96], [0, -112]];
    c.blob(0, -108, 10, 9, 'head', 3); c.eye(-5, -109, 3.4, { round: 1 }); c.eye(5, -109, 3.4, { round: 1 }); c.head = { x: 0, y: -110, s: 11, sn: 4 }; c.front = 1; c.float = 1;
  },
  bat: c => {
    const f = s => { const X = v => v * s; c.poly([[X(8), -92], [X(30), -130], [X(56), -138], [X(100), -112], [X(92), -78], [X(74), -90], [X(62), -62], [X(44), -80], [X(28), -54], [X(10), -66]], 'wing', 1, { ribs: [[X(54), -136], [[X(92), -78], [X(62), -62], [X(28), -54], [X(8), -90]]] }); c.poly([[X(4), -120], [X(20), -154], [X(22), -117]], 'head', 3.2); c.tube([[X(5), -58, 4], [X(8), -44, 2]], 'limb', 1.5); };
    f(-1); f(1); c.torso = c.tube([[0, -98, 14], [0, -80, 15], [0, -58, 8]], 'body', 2); c.back = [[-14, -96], [14, -96]];
    c.blob(0, -111, 20, 17, 'head', 3); c.eye(-8, -113, 4.8, { round: 1 }); c.eye(8, -113, 4.8, { round: 1 }); c.line([[-6, -102], [0, -100], [6, -102]], 1.4); c.poly([[-4, -101], [-1.5, -101], [-3, -94]], 'horn', 4); c.poly([[1.5, -101], [4, -101], [3, -94]], 'horn', 4); c.head = { x: 0, y: -112, s: 15, sn: 5 }; c.front = 1; c.float = 1;
  },
  beetle: c => {
    for (const [x, d, f] of [[-26, -18, 1], [2, 2, 1], [30, 18, 1], [-30, -20, 0], [-2, -2, 0], [26, 18, 0]]) c.tube([[x, -30, 5], [x + d * .9, -38, 4], [x + d * 1.6, -14, 3], [x + d * 1.9 - 3, -1, 1.6]], f ? 'far' : 'limb', f ? 0 : 4);
    c.blob(-40, -38, 18, 15, 'head', 2); c.tube([[-24, -44, 18], [-14, -46, 22]], 'body', 2.4);
    const p = []; for (let k = 0; k <= 14; k++) { const a = Math.PI * (1 - k / 14); p.push([Math.cos(a) * 46 + 18, -28 - Math.sin(a) * 50]); } p.push([60, -22], [-24, -22]);
    c.torso = c.poly(p, 'shell', 3, { ribs: [[-18, -44], [[62, -30], [52, -58], [24, -76]]] }); c.back = [[-14, -58], [2, -72], [20, -77], [38, -71], [54, -54]];
    c.tube([[-52, -44, 1.8], [-68, -62, 1.4], [-84, -60, .8]], 'horn', 2); c.eye(-48, -42, 3.4, { round: 1 }); c.head = { x: -42, y: -44, s: 15, sn: 14 };
  },
  crab: c => {
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) c.tube([[s * (26 + k * 6), -32, 5], [s * (50 + k * 9), -44 + k * 9, 4], [s * (58 + k * 12), -1, 1.4]], k ? 'far' : 'limb', k ? 0 : 1);
    const p = []; for (let k = 0; k <= 16; k++) { const a = Math.PI * (1 + k / 16); p.push([Math.cos(a) * 52, -36 + Math.sin(a) * 36]); } for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 10; p.push([Math.cos(a) * 52, -36 + Math.sin(a) * 18]); }
    c.torso = c.poly(p, 'shell', 2, { plates: true }); c.back = [[-38, -60], [-20, -70], [0, -73], [20, -70], [38, -60]];
    const claw = (s, k) => { c.tube([[s * 40, -42, 7], [s * 66, -58, 7], [s * 66, -78, 8 * k]], 'limb', 3); c.tube([[s * 66, -80, 13 * k], [s * 64, -100, 13 * k], [s * 54, -122, 2]], 'limb', 3.2); c.tube([[s * 72, -86, 9 * k], [s * 80, -102, 7 * k], [s * 72, -120, 1.4]], 'horn', 3.1); }; claw(-1, 1.25); claw(1, .85);
    for (const s of [-1, 1]) { c.tube([[s * 12, -66, 2.6], [s * 14, -84, 2.4]], 'limb', 1.5); c.blob(s * 14, -87, 6, 6, 'head', 3); c.eye(s * 14, -87, 3.6, { round: 1 }); } c.head = { x: 0, y: -74, s: 14, sn: 6 }; c.front = 1;
  },
  snail: c => {
    c.tube([[62, -4, 3], [30, -9, 9], [-10, -12, 13], [-38, -22, 13], [-50, -44, 11], [-58, -50, 9]], 'body', 2); c.torso = c.blob(16, -52, 41, 39, 'shell', 3, { spiral: [16, -50, 36] }); c.back = [[-14, -80], [2, -90], [18, -92], [34, -88], [48, -76]];
    for (const [x, d] of [[-52, -4], [-60, -12]]) { c.tube([[x, -52, 2.8], [x + d, -76, 2.2]], 'body', 2.2); c.blob(x + d, -79, 5, 5, 'head', 3); c.eye(x + d, -79, 3, { round: 1 }); } c.line([[-66, -44], [-58, -41]], 1.4); c.head = { x: -54, y: -54, s: 11, sn: 10 };
  }
};
function bird(c, o) {
  const y = -(o.leg + o.b * .9), k = o.tilt;
  for (const [x, f] of [[12, 1], [0, 0]]) { c.tube([[x + 4, y + o.b * .5, o.b * .3], [x + 6, -o.leg * .5, 2.6], [x, -3, 2.2]], f ? 'far' : 'horn', f ? 0 : 1.5); for (const d of [-13, -6, 8]) c.tube([[x, -3, 2], [x + d, -1, 1]], f ? 'far' : 'horn', f ? 0 : 1.5); }
  c.tube([[o.b * .9, y + 4, o.b * .5], [o.b * 1.9, y + 12 + k * 12, o.b * .38], [o.b * 2.8, y + 20 + k * 22, o.b * .2]], 'tail', 1);
  c.torso = c.tube([[-o.b * .85, y - k * 14, o.b * .8], [0, y - 2, o.b], [o.b * .95, y + 6, o.b * .55]], 'body', 2); c.back = [0, .2, .4, .6, .8].map(t => [lerp(-o.b * .8, o.b * 1.2, t), y - o.b * .95 + t * 14 - (1 - t) * k * 12]);
  const nx = -o.b * 1 - o.neck * (o.hunch ? .8 : .42), ny = y - k * 14 - o.neck * (o.hunch ? .35 : .95);
  if (o.s) c.tube([[-o.b * .8, y - 6, o.b * .6], [-o.b * 1.5, y - o.neck * .35, 6], [-o.b * .9, y - o.neck * .75, 5], [nx + 4, ny, o.hs * .8]], 'body', 3); else c.tube([[-o.b * .7, y - k * 12, o.b * .75], [lerp(-o.b, nx, .6), lerp(y - 14, ny, .55) - (o.hunch ? 10 : 0), (o.b * .5 + o.hs) / 2 * (o.hunch ? .7 : 1)], [nx, ny, o.hs * .85]], o.hunch ? 'pale' : 'body', 3);
  c.poly([[-o.b * .75, y - o.b * .5], [o.b * .3, y - o.b * .72], [o.b * 1.5, y - 2], [o.b * 2.35, y + 18 + k * 8], [o.b * 1.2, y + o.b * .55], [-o.b * .1, y + o.b * .5]], 'wing', 4, { ribs: [[-o.b * .5, y - o.b * .35], [[o.b * 2.2, y + 18 + k * 8], [o.b * 1.6, y + 12], [o.b * 1, y + o.b * .5], [o.b * .3, y + o.b * .5]]] });
  c.blob(nx, ny, o.hs, o.hs * .95, o.hunch ? 'pale' : 'head', 5);
  c.poly([[nx - o.hs * .7, ny - o.bh * 1.1], [nx - o.hs * .8 - o.beak * .7, ny - o.bh * .3], [nx - o.hs * .7 - o.beak, ny + o.bh * (o.hunch ? 2.2 : 1.2)], [nx - o.hs * .7, ny + o.bh * 1.1]], 'horn', 5.5); c.line([[nx - o.hs * .7, ny + o.bh * .2], [nx - o.hs * .7 - o.beak * .85, ny + o.bh * .6]], 1);
  c.eye(nx - o.hs * .3, ny - o.hs * .2, o.hs * .24, { round: 1 }); c.head = { x: nx, y: ny, s: o.hs, sn: o.hs };
}
function fishy(c, ang) {
  const y = -70, b = ang ? 40 : 28;
  c.poly([[44, y], [74, y - 34], [84, y - 30], [72, y], [84, y + 28], [72, y + 32]], 'fin', 1, { ribs: [[46, y], [[78, y - 30], [74, y - 12], [74, y + 12], [78, y + 28]]] }); c.poly([[-14, y - b * .8], [4, y - b - 28], [30, y - b - 14], [36, y - b * .4]], 'fin', 1, { ribs: [[8, y - b * .6], [[4, y - b - 26], [18, y - b - 20], [30, y - b - 12]]] });
  c.torso = c.tube([[-46, y + 2, b * .55], [-24, y, b * .92], [6, y, b], [34, y, b * .5], [50, y, b * .2]], 'body', 2); c.back = [[-30, y - b * .85], [-10, y - b], [10, y - b * .95], [28, y - b * .6]];
  c.poly([[-4, y + 8], [22, y + 26], [30, y + 14], [16, y + 2]], 'fin', 4, { ribs: [[0, y + 7], [[22, y + 24], [28, y + 14]]] }); c.eye(ang ? -36 : -38, y - b * .32, ang ? 5 : 5.5, { round: 1 }); c.head = { x: -34, y: y - b * .55, s: 15, sn: 28 }; c.float = 1;
  if (ang) { c.line([[-70, y + 8], [-56, y + 20], [-30, y + 15]], 2.2); c.eyes[0].r = 7.5; c.eyes[0].x = -44; c.eyes[0].y = y - 14; }
  else { c.line([[-59, y + 9], [-52, y + 13], [-43, y + 8]], 1.8); c.line([[-20, y - 18], [-14, y], [-20, y + 18]], 1.4); }
}

const LOOKS = {
  spikes(c) { c.back.forEach(([x, y], i) => { const h = 13 + (i % 2) * 7; c.poly([[x - 5, y + 4], [x + 5, y - h], [x + 6.5, y + 4]], 'horn', 1.9); }); },
  mane(c) { if (c.maned) return; const h = c.head, n = 8; for (let i = 0; i < n; i++) { const a = lerp(-1.9, 1.15, i / (n - 1)), x = h.x + h.s * .5, y = h.y + h.s * .2, l = h.s * (1.35 + c.R() * .5); c.tube([[x + Math.cos(a) * h.s * .4, y + Math.sin(a) * h.s * .5, h.s * .34], [x + Math.cos(a + .1) * l * .8, y + Math.sin(a + .1) * l * .8, h.s * .24], [x + Math.cos(a + .35) * l * 1.35, y + Math.sin(a + .35) * l * 1.35, .6]], 'mane', 4.6); } },
  antler(c) { const h = c.head, m = { mat: 'horn', on: 'head' }; for (const [d, r, z] of [[5, 'far', 4.5], [0, 'horn', 5.4]]) { const x = h.x + h.s * .3 + d, y = h.y - h.s * .8, s = 1 + c.R() * .15; c.tube([[x, y, 2.8], [x + 8 * s, y - 20 * s, 2.4], [x + 4 * s, y - 44 * s, 1.9], [x - 10 * s, y - 60 * s, .7]], r, z, m); for (const [bx, by, ex, ey] of [[6, -14, -14, -26], [7, -28, 26, -44], [5, -42, 20, -62]]) c.tube([[x + bx * s, y + by * s, 1.9], [x + (bx + ex) / 2 * s, y + ((by + ey) / 2 + 3) * s, 1.6], [x + ex * s, y + ey * s, .6]], r, z, m); } },
  ramhorn(c) { const h = c.head, P = []; for (let k = 0; k <= 9; k++) { const a = -2.2 + k * .62, r = 17 - k * 1.25; P.push([h.x + h.s * .9 + Math.cos(a) * r, h.y - h.s * .1 + Math.sin(a) * r, 6.4 - k * .6]); } c.tube(P, 'horn', 5.6, { seg: 1 }); },
  horn(c) { const h = c.head; c.tube([[h.x - h.s * .5, h.y - h.s * .6, 4.4], [h.x - h.s * 1.1, h.y - h.s * 1.7, 3], [h.x - h.s * .9, h.y - h.s * 2.7, .7]], 'horn', 5.4, { seg: 1 }); if (c.front) c.tube([[h.x + h.s * .5, h.y - h.s * .6, 4.4], [h.x + h.s * 1.1, h.y - h.s * 1.7, 3], [h.x + h.s * .9, h.y - h.s * 2.7, .7]], 'horn', 5.4, { seg: 1 }); },
  tusks(c) { const h = c.head, x = h.x - h.sn * .72, y = h.y + h.s * .6; c.tube([[x, y, 2.8], [x - 8, y - 4, 2.5], [x - 10, y - 17, .6]], 'horn', 5.8); c.tube([[x + 8, y, 2.4], [x + 2, y - 3, 2.1], [x + 1, y - 13, .6]], 'horn', 5.8); },
  crown(c) { const h = c.head, n = 5; c.tube([[h.x - h.s * .8, h.y - h.s * .66, h.s * .17], [h.x + h.s * .1, h.y - h.s * .92, h.s * .19], [h.x + h.s * .98, h.y - h.s * .66, h.s * .17]], 'gold', 5.95, { on: 'head' }); for (let i = 0; i < n; i++) { const t = i / (n - 1) - .5, x = h.x + h.s * (.1 + t * 1.7), y = h.y - h.s * (1 - Math.abs(t) * .5), l = h.s * (i % 2 ? 1 : 1.5); c.poly([[x - h.s * .2, y + 3], [x + t * h.s * .8, y - l], [x + h.s * .2, y + 3]], 'gold', 5.9); } },
  crest(c) { const h = c.head; for (let k = 0; k < 4; k++) c.tube([[h.x + h.s * .5, h.y - h.s * .5, 2.6], [h.x + h.s * (1.3 + k * .2), h.y - h.s * (1.5 - k * .5), 2.3], [h.x + h.s * (2.4 + k * .1), h.y - h.s * (1.7 - k * .75), .6]], 'mane', 4.9); },
  beard(c) { const h = c.head; c.tube([[h.x - h.sn * .5, h.y + h.s * .7, 4], [h.x - h.sn * .5, h.y + h.s * 1.5, 3], [h.x - h.sn * .3, h.y + h.s * 2.3, .6]], 'mane', 4.9); },
  fins(c) { const b = c.back, a = b[1] || b[0], m = b[Math.floor(b.length / 2)], z = b[b.length - 1]; c.poly([[a[0], a[1] + 4], [lerp(a[0], m[0], .6) + 6, m[1] - 26], [m[0] + 14, m[1] - 20], [z[0], z[1] + 5], [m[0], m[1] + 8]], 'fin', 1.8, { ribs: [[m[0], m[1] + 6], [[lerp(a[0], m[0], .6) + 6, m[1] - 24], [m[0] + 13, m[1] - 18], [lerp(m[0], z[0], .6), lerp(m[1], z[1], .5) - 6]]] }); },
  wings(c, k = 1) {
    if (c.winged || c.plumed) return; if (LEATHER.has(c.body)) return LOOKS.leather(c, k); c.plumed = 1; const [bx, by] = c.back[1], q = k * (WINGK[c.body] || .92);
    if (c.front) for (const s of [-1, 1]) plumeWing(c, s * 10, by + 14, q * .9, { s, pose: 'up', z: 1.6 }); else for (const [d, f] of [[13, 1], [0, 0]]) plumeWing(c, bx + d * q, by + 8, q, { far: f });
  },
  leather(c, k = 1, hue) {
    c.winged = 1; const [bx, by] = c.back[1];
    for (const [d, r, z] of [[14, 'far', .5], [0, 'wing', 4.4]]) {
      const P = (x, y) => [bx + d + x * k, by + y * k];
      c.poly([P(0, 10), P(2, -26), P(12, -62), P(26, -84), P(34, -78), P(66, -72), P(100, -44), P(76, -40), P(80, -14), P(56, -18), P(48, 6), P(28, 0), P(16, 14)], r, z, { hue, mat: 'web', ribs: [P(27, -80), [P(98, -44), P(78, -15), P(47, 4), P(16, 12), P(3, -20)]] });
      if (r === 'wing') c.tube([[...P(4, 8), 4 * k], [...P(8, -34), 3.4 * k], [...P(27, -82), 2.2 * k], [...P(20, -92), .6]], 'body', 4.45, { hue, on: 'w0' });
    }
  },
  quills(c) { if (c.body === 'rat') c.parts = c.parts.filter(p => p.role !== 'tail'); const sp = c.torso.sp; if (!sp) { LOOKS.spikes(c); return; } for (let r = 0; r < 5; r++) for (let i = 0; i < 16; i++) { const s = sp[Math.min(sp.length - 1, Math.floor(lerp(.02, .999, (i + (r % 2) * .5) / 15.5) * sp.length))], u = s.ny > 0 ? -1 : 1, v = u * (1 - r * .32), nx = s.nx * u * .75 + .5, ny = s.ny * u * .95 + r * .1, l = 25 - r * 1.5 + c.R() * 4, x = s.x + s.nx * s.r * v * .8, y = s.y + s.ny * s.r * v * .8; c.poly([[x - 3, y + 1], [x + nx * l, y + ny * l], [x + 3.4, y + 2]], 'horn', 4.2 + r * .1, { hue: (r + i) % 3 ? 'deep' : 'acc' }); } },
  moss(c) {
    c.back.forEach(([x, y], i) => {
      for (let k = 0; k < 3; k++) c.blob(x + (k - 1) * 7 + J(c, 2), y + 2 - (k === 1 ? 4 : 0), 6.5 + c.R() * 2.5, 5 + c.R() * 2, 'moss', 4.55 + k * .01);
      c.tube([[x + 3, y + 5, 2.6], [x + 5, y + 15, 2], [x + 2, y + 23 + c.R() * 12, .5]], 'moss', 4.54);
      if (i % 2) { const h = 12 + c.R() * 8; c.tube([[x, y - 3, 1.3], [x + 1, y - h, .9]], 'moss', 4.5); for (const d of [-1, 1]) c.tube([[x + 1, y - h, .8], [x + d * 5, y - h - 4, 2.8], [x + d * 10, y - h - 4, .5]], 'moss', 4.5); }
    });
  },
  // an ivory mask with gold in its seams
  mask(c) { const h = c.head; if (c.front) c.blob(h.x, h.y - 1, h.s * 1.05, h.s * .95, 'pale', 5.05); else { c.tube([[h.x + h.s * .3, h.y - h.s * .22, h.s * .74], [h.x - h.s * .1, h.y - h.s * .16, h.s * .84], [h.x - h.sn * .6, h.y + h.s * .06, h.s * .42], [h.x - h.sn * .95, h.y + h.s * .16, h.s * .2]], 'pale', 5.06); c.tube([[h.x + h.s * .85, h.y - h.s * .8, h.s * .13], [h.x + h.s * 1, h.y - h.s * .1, h.s * .16], [h.x + h.s * .7, h.y + h.s * .55, h.s * .12]], 'gold', 5.07); } LOOKS.gem(c); },
  // blossom along the neck and back, and on antlers if there are any
  flowers(c) {
    const at = c.front ? c.back.map(q => [...q, 5.3, 'head']) : c.back.map(q => [q[0], q[1] + 5, 4.7]), n = c.neck && !c.front ? c.neck.sp : []; for (const t of [.3, .55, .8]) if (n.length) { const s = n[Math.floor(t * (n.length - 1))], u = s.nx > 0 ? 1 : -1; at.push([s.x + s.nx * u * s.r * .8 + 5, s.y + s.ny * u * s.r * .8 + 3, 4.7, 'neck', t]); }
    for (const p of c.parts.filter(p => p.role === 'horn' && p.on === 'head' && p.mat === 'horn')) { const e = p.sp[p.sp.length - 1]; at.push([e.x, e.y, 5.6, 'head']); } if (c.front) for (const [x, y] of [[-30, -122], [28, -128], [-10, -144], [12, -138], [-60, -124], [60, -122]]) at.push([x, y, 5.4, 'head']);
    at.forEach(([x, y, z, on, w], i) => { const r = 3 + c.R() * .9, o = { mat: 'petal', hue: i % 3 === 2 ? 'pale' : 'acc', on, w }; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + i; c.blob(x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.05, r, r * .92, 'mane', z, o); } c.blob(x, y, r * .62, r * .6, 'gold', z + .02, { on, w }); });
  },
  // little lamps hanging from the branches
  lights(c) { for (const [x, y, l] of [[-44, -112, 16], [-26, -114, 30], [27, -114, 26], [46, -112, 14], [-64, -112, 18], [64, -112, 20]]) { c.tube([[x, y, .8], [x, y + l, .7]], 'gold', 5.2, { on: 'lure', w: .5 }); c.blob(x, y + l + 4, 4, 4.8, 'lamp', 5.25, { glow: 22, on: 'lure', w: .8 }); } },
  // somebody lives up there
  village(c) {
    for (const [x, y, k] of [[-22, -72, 1], [8, -80, 1.25], [34, -70, .95]]) { const w = 9 * k, h = 13 * k; c.poly([[x - w, y + 4], [x - w, y - h * .8], [x + w, y - h * .8], [x + w, y + 4]], 'pale', 4.7, { mat: 'hide', hue: 'pale' }); c.poly([[x - w * 1.35, y - h * .7], [x, y - h * 1.75], [x + w * 1.35, y - h * .7]], 'flag', 4.75, { mat: 'hide', hue: 'comb' }); c.blob(x - w * .3, y - h * .3, 2 * k, 2.4 * k, 'lamp', 4.8, { glow: 12, on: 'hang', w: .001 }); }
    for (const [x, y, k] of [[-40, -58, 1], [-7, -78, 1.1], [23, -76, 1], [50, -52, .9]]) for (let i = 0; i < 3; i++) c.poly([[x - (9 - i * 2) * k, y + 3 - i * 8 * k], [x, y - (14 + i * 8) * k], [x + (9 - i * 2) * k, y + 3 - i * 8 * k]], 'moss', 4.68 + i * .001);
  },
  rainbow(c) { c.rainbow = 1; },
  gem(c) { const h = c.head, [x, y] = c.brow || (c.front ? [h.x, h.y - h.s * .62] : [h.x - h.s * .12, h.y - h.s * .84]), r = Math.max(2.6, h.s * .24); c.blob(x, y, r * 1.5, r * 1.6, 'gold', 5.85, { on: 'head' }); c.blob(x, y, r, r * 1.15, 'lamp', 5.9, { glow: 20 }); },
  lantern(c) { const x = -48, y = -34; c.tube([[-44, -58, 1.6], [-50, -56, 1.5], [x, y - 13, 1.4]], 'gold', 4.4, { on: 'lure', w: .4 }); c.poly([[x - 5, y - 14], [x + 5, y - 14], [x + 11, y - 7], [x - 11, y - 7]], 'gold', 4.6, { on: 'lure', w: .5 }); c.blob(x, y + 1, 8.6, 9.6, 'lamp', 4.5, { glow: 40, on: 'lure', w: .5 }); c.poly([[x - 9, y + 8], [x + 9, y + 8], [x + 6, y + 13], [x - 6, y + 13]], 'gold', 4.6, { on: 'lure', w: .5 }); },
  unihorn(c) { const h = c.head; if (c.front) c.tube([[h.x, h.y - h.s * .8, 3.6], [h.x, h.y - h.s * 1.8, 2.4], [h.x, h.y - h.s * 3, .4]], 'horn', 5.6, { seg: 1, hue: 'gold' }); else c.tube([[h.x - h.s * .2, h.y - h.s * .72, 3.2], [h.x - h.s * .95, h.y - h.s * 1.9, 2.3], [h.x - h.s * 1.9, h.y - h.s * 3.4, .4]], 'horn', 5.6, { seg: 1, hue: 'gold' }); },
  sabers(c) { const h = c.head, x = h.x - h.sn * .82, y = h.y + h.s * .55; for (const [d, z] of [[7, 5.2], [0, 5.8]]) c.tube([[x + d, y, 2.8], [x + d + 1, y + h.s * .75, 2.2], [x + d + 5, y + h.s * 1.5, .4]], 'horn', z, { hue: 'pale', on: 'head' }); },
  crystals(c) { c.back.forEach(([x, y], i) => { for (const [d, h, w] of i % 2 ? [[-4, 17, 4], [5, 26, 5]] : [[0, 30, 6], [9, 16, 4]]) { const t = (x + d) * .006 * h; c.poly([[x + d - w, y + 6], [x + d - w + t * .8, y - h * .8], [x + d + t, y - h], [x + d + w + t * .8, y - h * .72], [x + d + w, y + 6]], 'horn', 4.55 + d * .001, { mat: 'crystal' }); } }); },
  // flames that keep the beast's own colors
  blaze(c) {
    const f = { mat: 'spirit' }, lick = (x, y, dx, dy, r, z, o) => c.tube([[x, y, r], [x + dx * .5 + 3, y + dy * .5, r * .8], [x + dx, y + dy, .6]], 'fire', z, { ...f, ...o });
    if (c.neck && !c.front) { const sp = c.neck.sp; c.parts = c.parts.filter(p => !(p.role === 'mane' && p.on === 'neck')); for (let i = 0; i < 7; i++) { const t = lerp(.15, 1, i / 6), s = sp[Math.min(sp.length - 1, Math.floor(t * sp.length))], u = s.nx > 0 ? 1 : -1; lick(s.x + s.nx * u * s.r * .5, s.y + s.ny * u * s.r * .5, 22 + c.R() * 8, -12 - c.R() * 12, 6.4, 3.3 + i * .02, { on: 'neck', w: t }); } for (const p of c.parts.filter(p => p.role === 'tail')) { p.role = 'fire'; p.mat = 'spirit'; p.on = 'tail'; } }
    else if (c.rump) { const [x, y] = c.rump; lick(x, y - 4, 16, -26, 7, 1.5); } if (c.body === 'phoenix') for (const s of [-1, 1]) for (const [x, y] of [[60, -186], [84, -170], [96, -146]]) lick(s * x, y + 6, s * 7, -17, 5.4, 1.5, { on: s < 0 ? 'w0' : 'w1' });
  },
  lure(c) { const h = c.head; c.tube([[h.x + 6, h.y - 10, 3], [h.x - 2, h.y - 46, 2.2], [h.x - 34, h.y - 54, 1.6], [h.x - 48, h.y - 34, 1.2]], 'limb', 4.8); c.blob(h.x - 49, h.y - 26, 8, 9, 'lamp', 5); },
  tails2(c) { c.moreTail && c.moreTail(18, 7, .8); }, tails3(c) { if (c.bushy) fanTails(c, 5); else if (c.moreTail) { c.moreTail(18, 7, .8); c.moreTail(-14, 12, .6); } }, tails9(c) { fanTails(c, 9); },
  stripes(c) { c.mark = 'stripes'; }, spots(c) { c.mark2 = 'spots'; }, stars(c) { c.mark2 = 'stars'; }, rings(c) { c.mark = 'rings'; }, cracks(c) { c.cracks = 1; }
};

LOOKS.skull = LOOKS.mask; LOOKS.eyes3 = LOOKS.gem; LOOKS.eyes5 = LOOKS.stars; // what older fusions were made of
const LEATHER = new Set(['drake', 'wyvern', 'manticore', 'chimera', 'lizard', 'toad', 'turtle', 'golem', 'hydra', 'ring', 'longdragon', 'cockatrice', 'naga', 'bat', 'beetle', 'crab', 'snail', 'angler']), WINGK = { hare: .66, rat: .6, fox: .8, cat: .8, stag: 1, horse: 1.06, qilin: 1, seal: .8, bear: 1.05 };
// A fan of tails, like a hand of cards.
function fanTails(c, n) {
  if (!c.rump) return; const [x, y] = c.rump; c.parts = c.parts.filter(p => p.role !== 'tail'); const m = n - 1;
  for (let i = 0; i < n; i++) { const u = i / m, a = lerp(-1.95, .42, u), l = 74 + Math.sin(u * Math.PI) * 14, w = n > 6 ? .86 : 1, q = (r, b) => [x - 4 + Math.cos(a + b) * l * r, y + 2 + Math.sin(a + b) * l * r]; c.tube([[x - 8, y + 2, 4], [...q(.3, .1), 5.5 * w], [...q(.62, .04), 10.5 * w], [...q(.86, -.06), 8.4 * w], [...q(1.08, -.2), .8]], 'tail', .6 + (i % 2) * .1 + u * .05); }
}
const starAt = (x, y, r, t) => Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + t, q = i % 2 ? r * .34 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
const creatureCache = {};
function creature(id) {
  if (creatureCache[id]) return creatureCache[id];
  const B = beast(id), c = new Beastie(rng32(hashStr(id))); c.body = B.body; c.rank = B.rarity; BODY[B.body](c);
  if (B.body === 'drake') LOOKS.wings(c, B.elder ? 1.5 : 1.15);
  for (const l of B.looks) if (LOOKS[l]) LOOKS[l](c);
  c.parts.sort((a, b) => a.z - b.z);
  // Marks are laid on the torso as extra shapes, so every style can ink them its own way.
  const T = c.torso, marks = c.marks = [], R = c.R;
  if (T.sp) {
    const n = T.sp.length, at = (t, u) => { const s = T.sp[Math.min(n - 1, Math.floor(t * n))]; return [s.x + s.nx * s.r * u, s.y + s.ny * s.r * u, s]; };
    if (c.mark) for (let k = 0; k < 6; k++) { const t = .12 + k * .14, full = c.mark === 'rings'; const pts = []; for (let i = 0; i <= 8; i++) { const u = full ? lerp(-1, 1, i / 8) : (T.sp[Math.floor(t * n)].ny > 0 ? lerp(-1, .25, i / 8) : lerp(1, -.25, i / 8)); const [x, y, s] = at(Math.min(.98, t), u); pts.push([x + s.tx * s.r * .28 * (1 - u * u), y + s.ty * s.r * .28 * (1 - u * u), full ? 2.3 : lerp(3.4, .5, i / 8)]); } marks.push({ p: tubePoly(spline(pts, 4)) }); }
    if (c.mark2) for (let k = 0; k < 11; k++) { const e = T.sp[Math.floor((.1 + .8 * k / 10) * n)].ny > 0 ? -1 : 1, [x, y] = at(.1 + .8 * (k + (R() - .5) * .5) / 10.3, e * ([.62, .05, .36][k % 3] + (R() - .5) * .2)), r = 2.1 + R() * 1.5; if (c.mark2 === 'stars') marks.push({ p: starAt(x, y, r * 1.5 + 1, R() * .5), star: 1 }); else marks.push({ p: tubePoly(spline([[x - r * .5, y, r], [x + r * .5, y, r * .9]], 2)) }); }
  } else if (c.mark || c.mark2) { const xs = T.p.map(p => p[0]), ys = T.p.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); for (let k = 0; k < 12; k++) { const x = lerp(x0 + 12, x1 - 12, (k * .7549 + .3) % 1), y = lerp(y0 + 10, y1 - 8, .12 + (k * .5698 + .1) % 1 * .78), r = 2.6 + R() * 2; if (c.mark2 === 'stars') marks.push({ p: starAt(x, y, r * 1.5 + 1, R() * .5), star: 1 }); else marks.push({ p: tubePoly(spline([[x - r * .5, y, r], [x + r * .5, y, r * .9]], 2)) }); } }
  c.fissures = c.runed ? c.runed.slice() : [];
  if (c.cracks) { const xs = T.p.map(p => p[0]), ys = T.p.map(p => p[1]); for (let k = 0; k < 5; k++) { let x = lerp(Math.min(...xs) + 12, Math.max(...xs) - 12, (k + .5) / 5), y = lerp(Math.min(...ys), Math.max(...ys), .15 + R() * .2); const P = [[x, y]]; for (let j = 0; j < 4; j++) { x += J(c, 9); y += 6 + R() * 8; P.push([x, y]); } c.fissures.push(P); } }
  let b = [1e9, 1e9, -1e9, -1e9]; for (const p of c.parts) for (const [x, y] of p.p) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)];
  c.box = b; c.pal = [RUNES[B.runes[0]].c, RUNES[B.runes.find(r => r !== B.runes[0]) || B.runes[0]].c]; c.seed = hashStr(id + '!');
  return creatureCache[id] = c;
}

// ---------- the five styles ----------
const STYLES = {
  etch:   { n: 'Scratchboard', t: 'Pale lines cut into black. Grim, sharp, a little beautiful.' },
  vellum: { n: 'Old Bestiary', t: 'Ink and watercolor on worn parchment, like the book itself.' },
  glass:  { n: 'Stained Glass', t: 'Jewel colors and black lead, lit from behind.' },
  eclipse:{ n: 'Eclipse', t: 'Silhouettes with burning edges. The darkest of the five.' },
  pixel:  { n: 'Pixel', t: 'Chunky sprites and a tight palette.' }
};
const trace = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
const stroke = (g, pts, w, col) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
// Limbs, necks and heads melt into the body: no hard line where they join.
function outline(g, c, p, w, col) {
  g.lineJoin = 'round'; g.lineCap = 'round'; const t = p === c.torso || c.front || !p.sp ? 0 : p.role === 'limb' && p.sp[0].r > 7 ? .3 : p.role === 'body' && p.z >= 3 ? .24 : p.role === 'head' && p.z === 5 && c.back.length > 6 ? .26 : 0;
  if (!t) { trace(g, p.p); g.lineWidth = w; g.strokeStyle = col; g.stroke(); return; }
  const n = p.sp.length, m = p.p.length, a = Math.floor(n * t), run = p.p.slice(a, m - 10 - a); stroke(g, run, w, col);
  // taper the two loose ends
  for (let k = 1; k <= 4; k++) { const i = a - k * 2, j = m - 10 - a + k * 2; if (i > 0) stroke(g, [p.p[i], p.p[i + 2]], w * (1 - k / 5), col); if (j < m - 10) stroke(g, [p.p[j - 2], p.p[j]], w * (1 - k / 5), col); }
}
const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const [x, y] = p[i], [u, v] = p[(i + 1) % p.length]; a += x * v - u * y; } return a / 2; };
const ACCENT = new Set(['wing', 'fin', 'mane', 'moss', 'lamp', 'gold']);
function rim(g, p, col, w, dir = 1, min = .15, open = false) {
  // Runs of lit edge are drawn as single strokes, so see-through colors do not bead where pieces meet.
  const s = Math.sign(area(p)) || 1, n = p.length - (open ? 1 : 0), solid = col.endsWith(',1)'); g.strokeStyle = col; g.lineCap = solid ? 'round' : 'butt'; g.lineJoin = 'round';
  let run = null; const flush = () => { if (run && run.pts.length > 1) stroke(g, run.pts, w * run.d / (run.pts.length - 1) * 2, col); run = null; };
  for (let i = 0; i < n; i++) { const [x, y] = p[i], [u, v] = p[(i + 1) % p.length], l = Math.hypot(u - x, v - y); if (l < .01) continue; const d = ((v - y) / l * s * LIGHT[0] + -(u - x) / l * s * LIGHT[1]) * dir;
    if (d <= min) { flush(); continue; }
    if (solid) { g.lineWidth = w * d * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); } else { run = run || { pts: [[x, y]], d: 0 }; run.pts.push([u, v]); run.d += d; } }
  flush();
}
const soft = (c, p) => { if (p === c.torso || !p.sp || c.front || p.role !== 'limb' || p.sp[0].r <= 7) return p.p; const n = p.sp.length, a = Math.floor(n * .3), m = p.p.length; return p.p.slice(a, m - 10 - a); };
const boxOf = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };

// Engraving: short arcs that wrap around the form, cut from the lit side (dark board) or the shaded side (parchment).
function hatch(g, part, R, col, { gap = 3, side = 1, reach = .8, w = 1 }) {
  g.lineCap = 'round'; g.strokeStyle = col;
  if (part.sp) {
    const sp = part.sp; let acc = 0;
    for (let i = 1; i < sp.length; i++) {
      const s = sp[i]; acc += Math.hypot(s.x - sp[i - 1].x, s.y - sp[i - 1].y); if (acc < gap * (part.seg && i % 5 === 0 ? .4 : 1)) continue; acc = 0; if (s.r < 1.2) continue;
      const d = s.nx * LIGHT[0] + s.ny * LIGHT[1], e = (d > 0 ? 1 : -1) * side, len = reach * (.55 + .6 * Math.abs(d)) * (.6 + R() * .6), pts = [];
      for (let k = 0; k <= 5; k++) { const u = e * (1 - k / 5 * len * 1.5), b = .32 * (1 - u * u) * s.r; pts.push([s.x + s.nx * s.r * u + s.tx * b, s.y + s.ny * s.r * u + s.ty * b]); }
      for (let k = 0; k < 5; k++) { g.lineWidth = w * (1.25 - k * .2); g.beginPath(); g.moveTo(...pts[k]); g.lineTo(...pts[k + 1]); g.stroke(); }
    }
  } else {
    const [x0, y0, x1, y1] = boxOf(part.p);
    if (part.ribs) { const [o, ends] = part.ribs; for (let i = 0; i < ends.length - 1; i++) for (let k = 0; k <= 5; k++) { const a = ends[i], b = ends[i + 1], t = k / 5, ex = lerp(a[0], b[0], t), ey = lerp(a[1], b[1], t), s = side > 0 ? .35 + R() * .3 : .1; g.lineWidth = w * (k ? .7 : 1.5); g.beginPath(); g.moveTo(lerp(o[0], ex, k ? s : 0), lerp(o[1], ey, k ? s : 0)); g.lineTo(lerp(o[0], ex, k ? .95 - R() * .15 : 1), lerp(o[1], ey, k ? .95 - R() * .15 : 1)); g.stroke(); } }
    else for (let t = 0; t < (x1 - x0 + y1 - y0) / gap; t++) { const q = t * gap, frac = q / (x1 - x0 + y1 - y0), on = side > 0 ? 1 - frac : frac; if (R() > on * 1.5) continue; g.lineWidth = w * (.4 + on); const sx = x0 + q, l = (y1 - y0) * (.4 + R() * .6), a = R() * .3; g.beginPath(); g.moveTo(sx - a * l, y0 + a * l); g.lineTo(sx - l, y0 + l); g.stroke(); }
  }
  if (part.plates) { const [x0, y0, x1, y1] = boxOf(part.p); for (let k = 1; k < 5; k++) { const x = lerp(x0, x1, k / 5); g.lineWidth = w * 1.5; g.beginPath(); g.moveTo(x, y1); g.quadraticCurveTo(lerp(x, (x0 + x1) / 2, .2), (y0 + y1) / 2, lerp(x, (x0 + x1) / 2, .55), y0); g.stroke(); } g.beginPath(); g.moveTo(x0, lerp(y0, y1, .58)); g.quadraticCurveTo((x0 + x1) / 2, lerp(y0, y1, .28), x1, lerp(y0, y1, .58)); g.stroke(); }
  if (part.spiral) { const [x, y, r] = part.spiral; g.lineWidth = w * 2; g.beginPath(); for (let a = 0; a < 17; a += .3) { const q = r * (1 - a / 18); g.lineTo(x + Math.cos(a - 2.4) * q, y + Math.sin(a - 2.4) * q); } g.stroke(); }
}
function eyesOn(g, c, col, dark, glow) {
  for (const e of c.eyes) {
    if (e.socket) { g.fillStyle = dark; g.beginPath(); g.arc(e.x, e.y, e.r * 2, 0, 7); g.fill(); }
    g.save(); if (glow) { g.shadowColor = col; g.shadowBlur = glow; } g.fillStyle = col; g.beginPath();
    if (e.round) g.arc(e.x, e.y, e.r, 0, 7); else g.ellipse(e.x, e.y, e.r * 1.35, e.r * .85, -.25, 0, 7); g.fill(); if (glow) g.fill(); g.restore();
    g.fillStyle = dark; g.beginPath(); if (e.slit || !e.round) g.ellipse(e.x, e.y, e.r * .28, e.r * .75, 0, 0, 7); else g.arc(e.x, e.y, e.r * .42, 0, 7); g.fill();
  }
}
const INK = {
  etch(g, c, R) {
    const [a, b] = c.pal, pale = mix('#efe6d2', a, .16), board = '#0d0b0c', hot = mix(a, '#ffffff', .18);
    for (const p of c.parts) {
      trace(g, p.p); g.fillStyle = p.role === 'mouth' ? '#000' : p.role === 'lamp' ? rgb(mix(a, '#fff', .4)) : p.role === 'pale' ? '#26211d' : board; g.fill(); g.save(); trace(g, p.p); g.clip();
      const acc = ACCENT.has(p.role), far = p.role === 'far', col = rgb(acc ? hot : p.role === 'horn' ? mix('#efe6d2', b, .45) : pale, far ? .4 : 1);
      if (p.role === 'pale') { g.fillStyle = rgb(mix('#efe6d2', a, .05), .8); g.fill(); hatch(g, p, R, '#0d0b0c', { gap: 3.4, side: -1, reach: .6, w: 1 }); }
      else if (p.role !== 'lamp' && p.role !== 'mouth') hatch(g, p, R, col, { gap: far ? 4.6 : acc ? 2.5 : 2.9, side: 1, reach: far ? .5 : .82, w: 1.05 });
      if (p === c.torso) { for (const m of c.marks) { trace(g, m.p); g.fillStyle = rgb(hot, .95); g.fill(); } g.shadowColor = rgb(hot); g.shadowBlur = 8; for (const f of c.fissures) stroke(g, f, 2.2, rgb(hot)); g.shadowBlur = 0; }
      g.restore(); outline(g, c, p, far ? 1 : 1.6, far ? rgb(pale, .45) : col);
    }
    for (const l of c.lines) stroke(g, l.pts, l.w, l.z ? '#0d0b0c' : l.hot ? rgb(hot) : rgb(pale)); eyesOn(g, c, rgb(mix(b, '#ffffff', .25)), '#060505', 9);
  },
  vellum(g, c, R) {
    const [a, b] = c.pal, ink = '#2a1c12', wash = mix(mix(a, '#8a6a45', .38), '#f0e2c2', .32);
    for (const p of c.parts) {
      const acc = ACCENT.has(p.role), far = p.role === 'far'; let f = acc ? mix(mix(b, '#7a4a2a', .25), '#f0e2c2', .2) : p.role === 'horn' ? hex('#e6d3a4') : p.role === 'pale' ? hex('#f3e9d0') : p.role === 'mouth' ? hex('#3a130f') : p.role === 'gold' ? hex('#c9972f') : wash; if (far) f = mix(f, '#6b563c', .42);
      trace(g, p.p); g.fillStyle = rgb(f); g.fill(); g.save(); trace(g, p.p); g.clip(); const [x0, y0, x1, y1] = boxOf(p.p);
      for (let k = 0; k < 4; k++) { const x = lerp(x0, x1, R()), y = lerp(y0, y1, R()), r = 8 + R() * 26, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgb(k % 2 ? mix(f, '#fff6dc', .5) : mix(f, '#3b2412', .35), .5)); q.addColorStop(1, rgb(f, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      if (p === c.torso) { for (const m of c.marks) { trace(g, m.p); g.fillStyle = rgb(mix(b, '#3a2010', .45), .8); g.fill(); } }
      if (p.role !== 'mouth') hatch(g, p, R, rgb(hex(ink), far ? .55 : .8), { gap: 3, side: -1, reach: .72, w: .85 });
      if (p === c.torso) for (const l of c.fissures) stroke(g, l, 2, rgb(mix(a, '#5a1208', .3)));
      g.restore(); outline(g, c, p, far ? 1.2 : 1.9, ink);
    }
    for (const l of c.lines) stroke(g, l.pts, l.w, l.hot ? '#9c2015' : ink); eyesOn(g, c, '#fbf2da', '#1a0f08', 0); for (const e of c.eyes) { g.strokeStyle = ink; g.lineWidth = 1; g.beginPath(); g.arc(e.x, e.y, e.r * 1.1, 0, 7); g.stroke(); }
  },
  glass(g, c, R) {
    const [a, b] = c.pal, lead = '#07070b';
    for (const p of c.parts) {
      const acc = ACCENT.has(p.role), far = p.role === 'far'; let f = acc ? hex(b) : p.role === 'horn' ? mix('#ffe9b0', b, .15) : p.role === 'pale' ? hex('#fff4dc') : p.role === 'mouth' ? hex('#4a0a18') : p.role === 'gold' ? hex('#ffc83a') : p.role === 'lamp' ? hex('#fff6c0') : p.role === 'head' ? mix(a, '#ffffff', .1) : hex(a); if (far) f = mix(f, '#0c1030', .62);
      trace(g, p.p); g.fillStyle = rgb(f); g.fill(); g.save(); trace(g, p.p); g.clip(); const tone = () => { const t = R(); return rgb(t < .5 ? mix(f, '#0a0a2a', .12 + t * .55) : mix(f, '#fffbe6', (t - .5) * .75)); }; g.lineCap = 'butt';
      if (p.sp) { const sp = p.sp; let i = 0; while (i < sp.length - 1) { let l = 0, j = i; const want = 9 + R() * 9; while (j < sp.length - 1 && l < want) { j++; l += Math.hypot(sp[j].x - sp[j - 1].x, sp[j].y - sp[j - 1].y); } const A = sp[i], B = sp[j], k = 1.7; const q = [[A.x + A.nx * A.r * k - A.tx * 3, A.y + A.ny * A.r * k - A.ty * 3], [B.x + B.nx * B.r * k + B.tx * 2, B.y + B.ny * B.r * k + B.ty * 2], [B.x - B.nx * B.r * k + B.tx * 2, B.y - B.ny * B.r * k + B.ty * 2], [A.x - A.nx * A.r * k - A.tx * 3, A.y - A.ny * A.r * k - A.ty * 3]]; const split = Math.max(A.r, B.r) > 12; trace(g, q); g.fillStyle = tone(); g.fill(); if (split) { const m1 = [lerp(q[0][0], q[3][0], .35 + R() * .3), lerp(q[0][1], q[3][1], .35 + R() * .3)], m2 = [lerp(q[1][0], q[2][0], .35 + R() * .3), lerp(q[1][1], q[2][1], .35 + R() * .3)]; trace(g, [q[0], q[1], m2, m1]); g.fillStyle = tone(); g.fill(); stroke(g, [m1, m2], 1.7, lead); } if (j < sp.length - 1) stroke(g, [q[1], q[2]], 1.9, lead); i = j; } }
      else { const [x0, y0, x1, y1] = boxOf(p.p), o = p.ribs ? p.ribs[0] : [(x0 + x1) / 2, y1 + 8], n = p.ribs ? 9 : 8; for (let k = 0; k < n; k++) { const t0 = k / n * Math.PI * 2, t1 = (k + 1) / n * Math.PI * 2, r = 220; trace(g, [o, [o[0] + Math.cos(t0) * r, o[1] + Math.sin(t0) * r], [o[0] + Math.cos(t1) * r, o[1] + Math.sin(t1) * r]]); g.fillStyle = tone(); g.fill(); stroke(g, [o, [o[0] + Math.cos(t0) * r, o[1] + Math.sin(t0) * r]], 1.9, lead); } if (p.role !== 'horn') { g.lineWidth = 1.8; g.strokeStyle = lead; g.beginPath(); g.arc(o[0], o[1], Math.hypot(x1 - x0, y1 - y0) * .5, 0, 7); g.stroke(); } if (p.disc) { g.fillStyle = rgb(mix(a, '#fff', .3)); g.beginPath(); g.arc(p.disc[0], p.disc[1], p.disc[2], 0, 7); g.fill(); g.lineWidth = 2; g.stroke(); } }
      if (p.spiral) { const [x, y, r] = p.spiral; g.lineWidth = 2.4; g.strokeStyle = lead; g.beginPath(); for (let t = 0; t < 14; t += .3) { const q = r * (1 - t / 15); g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } g.stroke(); }
      if (p === c.torso) { for (const m of c.marks) { trace(g, m.p); g.fillStyle = rgb(mix(b, '#fff', .15)); g.fill(); g.lineWidth = 1.3; g.strokeStyle = lead; g.stroke(); } for (const l of c.fissures) { stroke(g, l, 4, lead); stroke(g, l, 2, '#fff2b0'); } }
      const [x0, y0, x1, y1] = boxOf(p.p), q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(255,255,240,.34)'); q.addColorStop(.45, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,30,.4)'); g.fillStyle = q; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.restore(); trace(g, p.p); g.lineJoin = 'round'; g.lineWidth = far ? 2.4 : 3; g.strokeStyle = lead; g.stroke();
    }
    for (const l of c.lines) stroke(g, l.pts, l.w + 1, l.hot ? '#ff3b4a' : lead); for (const e of c.eyes) { g.fillStyle = lead; g.beginPath(); g.arc(e.x, e.y, e.r * 1.75, 0, 7); g.fill(); } eyesOn(g, c, '#fff7c9', lead, 5);
  },
  eclipse(g, c, R) {
    const [a, b] = c.pal, hot = mix(a, '#ffffff', .22), [, top] = c.box;
    for (const p of c.parts) {
      const acc = ACCENT.has(p.role), far = p.role === 'far', edge = p.role === 'horn' || p.role === 'pale' || p.role === 'gold' ? mix(b, '#fff', .35) : acc ? mix(b, '#fff', .1) : hot;
      const q = g.createLinearGradient(0, top, 0, 0); q.addColorStop(0, rgb(mix('#17142a', a, far ? .06 : .2))); q.addColorStop(1, '#050409'); trace(g, p.p); g.fillStyle = p.role === 'lamp' ? rgb(mix(b, '#fff', .6)) : p.role === 'mouth' ? '#1c0206' : q; if (p.role === 'lamp') { g.save(); g.shadowColor = b; g.shadowBlur = 30; g.fill(); g.fill(); g.restore(); } else g.fill();
      g.save(); trace(g, p.p); g.clip(); g.shadowColor = rgb(edge, far ? .3 : .9); g.shadowBlur = far ? 0 : 7; rim(g, soft(c, p), rgb(edge, far ? .4 : 1), far ? 1.1 : 2.3, 1, .15, true); g.shadowBlur = 0; rim(g, soft(c, p), rgb(mix(edge, '#3a3a86', .5), .34), 3.6, -1, .3, true);
      if (p.ribs) for (const e of p.ribs[1]) stroke(g, [p.ribs[0], e], .9, rgb(edge, far ? .15 : .42));
      if (p.spiral) { const [x, y, r] = p.spiral; g.lineWidth = 1.5; g.strokeStyle = rgb(hot, .6); g.beginPath(); for (let t = 0; t < 15; t += .3) { const k = r * (1 - t / 16); g.lineTo(x + Math.cos(t - 2.4) * k, y + Math.sin(t - 2.4) * k); } g.stroke(); }
      if (p === c.torso) { g.shadowColor = rgb(mix(b, '#fff', .2)); g.shadowBlur = 9; for (const m of c.marks) { trace(g, m.p); g.fillStyle = rgb(mix(b, '#fff', .2), .72); g.fill(); } for (const l of c.fissures) stroke(g, l, 2.2, rgb(mix(a, '#fff', .45))); g.shadowBlur = 0; } g.restore();
    }
    for (const l of c.lines) stroke(g, l.pts, l.w, rgb(hot, l.hot ? 1 : .55)); eyesOn(g, c, rgb(mix(b, '#ffffff', .55)), '#050409', 16);
  },
  flat(g, c) { // base for pixel sprites
    const [a, b] = c.pal; const base = mix(a, '#3b3350', .22), acc = mix(b, '#3b3350', .12);
    for (const p of c.parts) {
      let f = ACCENT.has(p.role) ? acc : p.role === 'horn' || p.role === 'pale' ? hex('#e8dcc0') : p.role === 'mouth' ? hex('#3a1020') : base; if (p.role === 'gold') f = hex('#f2c14e'); if (p.role === 'far') f = mix(f, '#1a1530', .5); if (p.role === 'lamp') f = hex('#fff3b0');
      trace(g, p.p); g.fillStyle = rgb(f); g.fill(); g.save(); trace(g, p.p); g.clip(); rim(g, p.p, rgb(mix(f, '#1a1530', .42)), 6.5, -1, .1); if (p.role !== 'far') rim(g, p.p, rgb(mix(f, '#fff6d8', .42)), 4, 1, .25);
      if (p.ribs) for (const e of p.ribs[1]) stroke(g, [p.ribs[0], e], 2.2, rgb(mix(f, '#1a1530', .4))); if (p.spiral) { const [x, y, r] = p.spiral; g.lineWidth = 3; g.strokeStyle = rgb(mix(f, '#1a1530', .5)); g.beginPath(); for (let t = 0; t < 12; t += .3) { const k = r * (1 - t / 13); g.lineTo(x + Math.cos(t) * k, y + Math.sin(t) * k); } g.stroke(); }
      if (p === c.torso) { for (const m of c.marks) { trace(g, m.p); g.fillStyle = rgb(acc); g.fill(); } for (const l of c.fissures) stroke(g, l, 3, rgb(mix(a, '#fff', .6))); } g.restore(); outline(g, c, p, 2.4, rgb(mix(f, '#120e20', .68)));
    }
    for (const l of c.lines) stroke(g, l.pts, l.w + 1, '#1a1220'); for (const e of c.eyes) { g.fillStyle = '#120e1c'; g.fillRect(e.x - e.r * 1.3 - 1, e.y - e.r * 1.2, e.r * 2.6 + 2, e.r * 2.4); g.fillStyle = '#fff8d8'; g.fillRect(e.x - e.r * .9, e.y - e.r * .8, Math.max(2.8, e.r * 1.1), Math.max(2.8, e.r * 1.1)); }
  }
};
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const BULK = { rat: .82, hare: .8, moth: .92, bat: .92, fox: .88, cat: .88, crow: .84, snail: .84, beetle: .9, toad: .88, jelly: .92, faerie: .86, wisp: .84, seal: .9, ring: .9 };
const paint = {};
// A finished picture of a beast. sil: draw only its shadow, for beasts you have not met.
function beastPic(id, style, px = 300, sil = false) {
  const key = [id, style, px, sil].join('|'); if (paint[key]) return paint[key]; if (style === 'eclipse' && !sil) return paint[key] = eclipseBeast(id, px).url;
  const c = creature(id), B = beast(id), [x0, y0, x1, y1] = c.box, m = 16, bulk = B.elder ? 1 : BULK[B.body] || .96;
  const W = style === 'pixel' && !sil ? 96 : px, cv = mkCanvas(W, W), g = cv.getContext('2d'), k = Math.min((W * (1 - m / 150)) / (x1 - x0), (W * (1 - m / 150)) / (y1 - y0)) * bulk;
  g.setTransform(k, 0, 0, k, W / 2 - (x0 + x1) / 2 * k, W * (c.float ? .5 : .955) - (c.float ? (y0 + y1) / 2 : y1) * k);
  if (sil) { g.fillStyle = '#000'; for (const p of c.parts) { trace(g, p.p); g.fill(); } }
  else if (style === 'pixel') { INK.flat(g, c); crunch(g, W, W, c); }
  else INK[style](g, c, rng32(c.seed));
  return paint[key] = cv.toDataURL();
}
function crunch(g, W, H, c) {
  const im = g.getImageData(0, 0, W, H), d = im.data, pal = []; const [a, b] = c.pal, base = mix(a, '#3b3350', .22), acc = mix(b, '#3b3350', .12);
  for (const f of [base, acc, hex('#e8dcc0')]) pal.push(mix(f, '#120e20', .68), mix(f, '#1a1530', .42), f, mix(f, '#fff6d8', .42)); pal.push(hex('#fff8d8'), hex('#120e1c'), mix(mix(base, '#1a1530', .5), '#1a1530', .3), mix(base, '#1a1530', .5), hex('#f2c14e'), mix(a, '#fff', .6));
  const solid = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) { if (d[i * 4 + 3] < 130) { d[i * 4 + 3] = 0; continue; } solid[i] = 1; let best = 0, bd = 1e9; for (let k = 0; k < pal.length; k++) { const q = (d[i * 4] - pal[k][0]) ** 2 + (d[i * 4 + 1] - pal[k][1]) ** 2 + (d[i * 4 + 2] - pal[k][2]) ** 2; if (q < bd) { bd = q; best = k; } } d[i * 4] = pal[best][0]; d[i * 4 + 1] = pal[best][1]; d[i * 4 + 2] = pal[best][2]; d[i * 4 + 3] = 255; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (solid[i]) continue; if ((x && solid[i - 1]) || (x < W - 1 && solid[i + 1]) || (y && solid[i - W]) || (y < H - 1 && solid[i + W])) { d[i * 4] = 14; d[i * 4 + 1] = 10; d[i * 4 + 2] = 22; d[i * 4 + 3] = 255; } }
  g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0);
}

// ---------- places ----------
// Each region is a few layers of shapes, far to near; styles color them.
function sceneLayers(region, W, H, R) {
  const L = [], gy = H * .8, tube = (p) => tubePoly(spline(p, 8)); const rr = (a, b) => lerp(a, b, R());
  for (let d = 0; d < 3; d++) {
    const P = [], s = .55 + d * .3, base = gy - (2 - d) * H * .045;
    const hill = (amp, n) => { const q = [[-20, H + 20]]; for (let i = 0; i <= n; i++) q.push([W * i / n, base - R() * amp]); q.push([W + 20, H + 20]); P.push(q); };
    const spread = (n, f) => { for (let i = 0; i < n; i++) { let x = W * (i + .5 + (R() - .5) * .7) / n; if (d === 2 && x > W * .2 && x < W * .8) x = x < W / 2 ? x * .35 : W - (W - x) * .35; f(x); } };
    if (region === 'forge') { hill(18 * s, 9); spread(7 - d * 2, x => { const h = H * rr(.34, .66) * (d === 2 ? 1.1 : .9), w = 20 * s * rr(.8, 1.5); P.push([[x - w, base + 20], [x - w * .62, base - h], [x - w * .8, base - h], [x - w * .8, base - h - 10 * s], [x + w * .8, base - h - 10 * s], [x + w * .8, base - h], [x + w * .62, base - h], [x + w, base + 20]]); if (R() < .6) P.push([[x + w, base + 20], [x + w, base - h * .3], [x + w * 2.4, base - h * .42], [x + w * 3.8, base - h * .3], [x + w * 3.8, base + 20]]); }); }
    if (region === 'deep') { spread(8 - d * 2, x => { const h = H * rr(.16, .42), w = 34 * s * rr(.8, 1.3), t = (R() - .5) * 18; P.push([[x - w, base + 30], [x - w + t, base - h * .55], [x + t * 1.6, base - h], [x + w + t, base - h * .55], [x + w, base + 30]]); if (R() < .4) P.push([[x + w * .3 + t, base - h * .7], [x + w * .3 + t, base - h * 1.25], [x + w * .55 + t, base - h * 1.25], [x + w * .55 + t, base - h * .6]]); }); const q = [[-20, H + 20]]; for (let i = 0; i <= 40; i++) q.push([W * i / 40, base + 6 + Math.sin(i * 1.3 + d) * 3]); q.push([W + 20, H + 20]); P.push(q); }
    if (region === 'wild') { hill(22 * s, 12); spread(9 - d * 2, x => { const w = 12 * s * rr(.8, 1.6), lean = (R() - .5) * 60; P.push(tube([[x, base + 24, w * 1.9], [x + lean * .1, base - H * .12, w], [x + lean * .5, base - H * .5, w * .8], [x + lean, -20, w * .9]])); for (let k = 0; k < 3; k++) { const y = base - H * rr(.28, .7), sd = R() < .5 ? -1 : 1, bx = x + lean * .5; P.push(tube([[bx, y, w * .5], [bx + sd * 40 * s, y - 24 * s, w * .3], [bx + sd * 86 * s, y - 20 * s - R() * 30, .8]])); } }); }
    if (region === 'grave') { hill(16 * s, 10); spread(6 - d, x => { const h = H * rr(.4, .72), sd = R() < .5 ? -1 : 1; P.push(tube([[x, base + 24, 9 * s], [x + sd * 6, base - h * .5, 10 * s], [x + sd * h * .18, base - h * .9, 7 * s], [x + sd * h * .5, base - h, 1.2]])); if (R() < .7) P.push(tube([[x + 26 * s, base + 24, 8 * s], [x + 26 * s + sd * 6, base - h * .4, 9 * s], [x + 26 * s + sd * h * .16, base - h * .72, 6 * s], [x + 26 * s + sd * h * .42, base - h * .82, 1.2]])); }); }
    if (region === 'sky') { const n = 9 - d * 2, q = [[-20, H + 20]]; for (let i = 0; i <= n * 2; i++) { const x = W * i / (n * 2), mid = d === 2 && x > W * .22 && x < W * .78; q.push([x + (R() - .5) * 20, base - (i % 2 ? 0 : mid ? 6 : H * rr(.2, .6) * (1 - d * .12)) - R() * 12]); } q.push([W + 20, H + 20]); P.push(q); if (d < 2) for (let k = 0; k < 3; k++) { const x = W * R(), y = H * rr(.1, .4), w = 26 * s * rr(.6, 1.5); P.push([[x - w, y], [x - w * .3, y - w * .22], [x + w, y - w * .05], [x + w * .5, y + w * .5], [x + w * .05, y + w * 1.1], [x - w * .5, y + w * .45]]); } }
    if (region === 'veil') { P.push([[-20, H + 20], [-20, base], [W + 20, base], [W + 20, H + 20]]); spread(7 - d * 2, x => { const h = H * rr(.4, .62) * (.7 + d * .25), w = 23 * s; const q = [[x - w, base + 4], [x - w, base - h * .72]]; for (let k = 1; k < 8; k++) { const a = Math.PI * (1 + k / 8); q.push([x + Math.cos(a) * w, base - h * .72 + Math.sin(a) * h * .28]); } q.push([x + w, base - h * .72], [x + w, base + 4]); P.push(q); }); if (d === 2) for (const sd of [0, 1]) P.push(tube([[sd ? W : 0, -20, 60], [sd ? W - 14 : 14, H * .4, 40], [sd ? W + 6 : -6, H * .95, 52]])); }
    L.push(P);
  }
  return L;
}
const sceneCache = {};
function scenePic(region, style, W, H, elder = false) {
  const dark = !!elder && style === 'eclipse', key = [region, style, W, H, dark].join('|'); if (sceneCache[key]) return sceneCache[key]; if (style === 'eclipse') return sceneCache[key] = eclipseScene(region, W, H, dark);
  const small = style === 'pixel', kx = small ? Math.min(.3, 300 / W) : 1, cv = mkCanvas(Math.round(W * kx), Math.round(H * kx)), g = cv.getContext('2d'); g.scale(kx, kx);
  const R = rng32(hashStr(region + 'v3')), Q = REGIONS[region], L = sceneLayers(region, W, H, R), c = Q.c, dk = Q.c2, gy = H * .8, mx = W * .5, my = H * .34, mr = Math.min(W, H) * .21;
  g.lineJoin = 'round';
  if (style === 'etch' || style === 'vellum') {
    const E = style === 'etch', bg = E ? '#0d0b0c' : '#e4d3ad', ink = E ? mix('#efe6d2', c, .25) : hex('#3a2716'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (!E) for (let k = 0; k < 60; k++) { const x = W * R(), y = H * R(), r = 30 + R() * 140, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, k % 3 ? 'rgba(130,86,36,.07)' : 'rgba(255,248,222,.16)'); q.addColorStop(1, 'rgba(130,86,36,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let y = 8; y < gy; y += 5) { let x = -10; while (x < W) { const l = 20 + R() * 110, dx = Math.abs(y - my) < mr + 8 ? Math.sqrt((mr + 8) ** 2 - (y - my) ** 2) : 0; if (!(x + l > mx - dx && x < mx + dx)) stroke(g, [[x, y + Math.sin(x / 60) * 1.4], [x + l, y + Math.sin((x + l) / 60) * 1.4]], (E ? .5 : .55) + R() * .8, rgb(ink, (E ? .1 : .13) + .22 * (1 - y / gy) * R())); x += l + 4 + R() * 14; } }
    g.beginPath(); g.arc(mx, my, mr, 0, 7); if (E) { g.strokeStyle = rgb(hex(c), .75); g.lineWidth = 1.6; g.stroke(); for (let k = 0; k < 70; k++) { const a = k / 70 * Math.PI * 2; stroke(g, [[mx + Math.cos(a) * (mr + 6), my + Math.sin(a) * (mr + 6)], [mx + Math.cos(a) * (mr + 12 + R() * 34), my + Math.sin(a) * (mr + 12 + R() * 34)]], 1, rgb(hex(c), .42)); } } else { g.fillStyle = rgb(mix(c, '#8a4a22', .3), .45); g.fill(); g.strokeStyle = rgb(ink, .7); g.lineWidth = 1.4; g.stroke(); }
    L.forEach((P, d) => { for (const p of P) { trace(g, p); g.fillStyle = E ? rgb(mix('#0d0b0c', dk, .5 - d * .14)) : rgb(mix(mix('#e4d3ad', c, .22), '#6b4c2c', .12 + d * .15)); g.fill(); g.save(); trace(g, p); g.clip(); const [x0, y0, x1] = boxOf(p), n = (x1 - x0) / 5; for (let k = 0; k < n; k++) { const t = k / n, on = E ? 1 - t : t; if (R() > on * .95 && x1 - x0 < W * .7) continue; const x = x0 + k * 5, y = y0 + R() * 26; if (x1 - x0 < W * .7) stroke(g, [[x, y], [x + (R() - .5) * 3, y + 20 + R() * H * .5]], .7 + on * .5, rgb(ink, E ? .1 + d * .09 : .2 + d * .1)); } if (x1 - x0 >= W * .7) for (let y = y0; y < H; y += 5 + (y - y0) * .05) for (let x = R() * 60; x < W; x += 40 + R() * 120) stroke(g, [[x, y], [x + 14 + R() * 60, y + (R() - .5) * 2]], .8, rgb(ink, E ? .22 : .28)); g.restore(); trace(g, p); g.lineWidth = 1 + d * .3; g.strokeStyle = rgb(ink, (E ? .3 : .45) + d * .2); g.stroke(); } });
  } else if (style === 'glass') {
    g.fillStyle = '#0a0a14'; g.fillRect(0, 0, W, H); const n = 22, cols = [mix(dk, c, .3), mix(dk, '#2a3f8f', .5), mix(dk, c, .52), mix(dk, '#5b2a7a', .45)];
    for (const [r1, r0] of [[W, H * .62], [H * .62, H * .4], [H * .4, mr]]) for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + r1 * .01, b = (k + 1) / n * Math.PI * 2 + r1 * .01; g.beginPath(); g.arc(mx, my, r1, a, b); g.arc(mx, my, r0, b, a, true); g.closePath(); g.fillStyle = rgb(mix(cols[Math.floor(R() * 4)], '#ffffff', R() * .1)); g.fill(); g.lineWidth = 3; g.strokeStyle = '#07070b'; g.stroke(); }
    g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fillStyle = rgb(mix(c, '#fff3cf', .5)); g.fill(); g.lineWidth = 5; g.strokeStyle = '#07070b'; g.stroke();
    L.forEach((P, d) => { for (const p of P) { const f = mix(mix(dk, c, .34 - d * .1), '#05050c', d * .22); trace(g, p); g.fillStyle = rgb(f); g.fill(); g.save(); trace(g, p); g.clip(); const [x0, y0, x1, y1] = boxOf(p); for (let y = y0; y < y1; y += 34 + R() * 30) { g.fillStyle = rgb(mix(f, R() < .5 ? c : '#0a0a2a', .1 + R() * .16)); g.fillRect(x0, y, x1 - x0, 34 + R() * 20); stroke(g, [[x0, y], [x1, y + (R() - .5) * 16]], 2.4, '#07070b'); } if (x1 - x0 > W * .7) for (let x = R() * 40; x < W; x += 50 + R() * 50) stroke(g, [[x, y0 - 10], [x + (x - mx) * .4, H]], 2.4, '#07070b'); g.restore(); trace(g, p); g.lineWidth = 3.4; g.strokeStyle = '#07070b'; g.stroke(); } });
    const q = g.createRadialGradient(mx, my, 0, mx, my, W * .6); q.addColorStop(0, 'rgba(255,240,200,.26)'); q.addColorStop(.4, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,10,.62)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  } else {
    const px = small; const q = g.createLinearGradient(0, 0, 0, gy); q.addColorStop(0, rgb(mix(dk, '#04040a', px ? .35 : .65))); q.addColorStop(1, rgb(mix(dk, c, px ? .42 : .34))); g.fillStyle = q; g.fillRect(0, 0, W, H);
    if (px) { g.fillStyle = rgb(mix(c, '#fff', .55)); g.beginPath(); g.arc(mx, my, mr * .8, 0, 7); g.fill(); }
    else { const h = g.createRadialGradient(mx, my, mr * .7, mx, my, mr * 3.6); h.addColorStop(0, rgb(mix(c, '#fff', .35), .85)); h.addColorStop(.12, rgb(hex(c), .4)); h.addColorStop(1, rgb(hex(c), 0)); g.fillStyle = h; g.fillRect(0, 0, W, H); g.fillStyle = rgb(mix(dk, '#020207', .8)); g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill(); g.save(); g.shadowColor = c; g.shadowBlur = 26; g.strokeStyle = rgb(mix(c, '#fff', .6)); g.lineWidth = 2.4; g.stroke(); g.restore(); }
    L.forEach((P, d) => { for (const p of P) { trace(g, p); const k = g.createLinearGradient(0, H * .2, 0, H); const far = mix(dk, c, .26 - d * .12), near = mix(dk, '#040308', .3 + d * .3); k.addColorStop(0, rgb(px ? near : mix(near, far, .35))); k.addColorStop(1, rgb(px ? near : far)); g.fillStyle = k; g.fill(); if (!px) { g.save(); trace(g, p); g.clip(); rim(g, p, rgb(mix(c, '#fff', .2), .16 + d * .12), 1.2); g.restore(); } } if (!px) { const f = g.createLinearGradient(0, H * .5, 0, gy + 30); f.addColorStop(0, rgb(hex(c), 0)); f.addColorStop(1, rgb(mix(dk, c, .45), .3 - d * .11)); g.fillStyle = f; g.fillRect(0, H * .5, W, H * .5); } });
    if (px) { const w = cv.width, h = cv.height, im = g.getImageData(0, 0, w, h), D = im.data, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let i = 0; i < w * h; i++) { const x = i % w, y = i / w | 0, t = (B[(y % 4) * 4 + x % 4] / 16 - .5) * 26; for (let k = 0; k < 3; k++) D[i * 4 + k] = Math.round((D[i * 4 + k] + t) / 26) * 26; } g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0); }
  }
  return sceneCache[key] = cv.toDataURL(style === 'glass' || small ? 'image/png' : 'image/jpeg', .9);
}
const glyph = (r, cls = '') => `<svg class="gl ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${RUNES[r].g}"/></svg>`;
