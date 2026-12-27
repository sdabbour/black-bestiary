// The workshop's tools: everything a sound is made of, worked out sample by sample, offline.
// A sound is a Float32Array at SR samples a second, mono (the game places it left or right itself).
export const SR = 48000;
export const N = sec => Math.max(1, Math.round(sec * SR));
export const buf = sec => new Float32Array(N(sec));
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const db = d => Math.pow(10, d / 20);

// the same seed always gives the same sound, so a sound can be remade exactly
export const rng = seed => { let s = seed >>> 0; const r = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; r.in = (a, b) => a + r() * (b - a); r.pm = a => (r() * 2 - 1) * a; r.pick = a => a[r() * a.length | 0]; return r; };

// a value that changes over time: a number, a function of seconds, or points [[sec, value], ...] (joined straight, or along a curve with 'exp')
export const curve = (p, exp = false) => {
  if (typeof p === 'number') return () => p; if (typeof p === 'function') return p;
  return t => { if (t <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (t <= p[i][0]) { const [t0, a] = p[i - 1], [t1, b] = p[i], k = (t - t0) / Math.max(1e-9, t1 - t0); return exp && a > 0 && b > 0 ? a * Math.pow(b / a, k) : a + (b - a) * k; } return p[p.length - 1][1]; };
};
// how loud over time, as a buffer
export const env = (len, pts, exp = false) => { const c = curve(pts, exp), o = buf(len); for (let i = 0; i < o.length; i++) o[i] = c(i / SR); return o; };
// up fast, then down along a curve: what anything struck does
export const decay = (len, a, d, shape = 1) => { const o = buf(len); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = t < a ? t / a : Math.exp(-(t - a) / d * shape); } return o; };

export function noise(len, r, color = 'white') {
  const o = buf(len); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, y = 0;
  for (let i = 0; i < o.length; i++) {
    const w = r() * 2 - 1;
    if (color === 'white') o[i] = w;
    else if (color === 'pink') { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; o[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926; }
    else { y = (y + .02 * w) / 1.02; o[i] = y * 3.5; }
  }
  return o;
}
// an oscillator whose pitch may move: f is hz (number, function or points)
export function osc(len, f, type = 'sine', r = Math.random, ph = r()) {
  const o = buf(len), c = curve(f, true); let p = ph;
  for (let i = 0; i < o.length; i++) {
    const x = p - Math.floor(p);
    o[i] = type === 'sine' ? Math.sin(2 * Math.PI * x) : type === 'tri' ? 1 - 4 * Math.abs(x - .5) : type === 'saw' ? 2 * x - 1 : x < .5 ? 1 : -1;
    p += c(i / SR) / SR;
  }
  return o;
}
// a filter that may move while it plays (the coefficients are worked out again every 16 samples)
export function filt(x, type, f, q = .707, gain = 0) {
  const o = new Float32Array(x.length), F = curve(f, true), Q = curve(q); let b0, b1, b2, a1, a2, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const set = t => {
    const w = 2 * Math.PI * clamp(F(t), 10, SR * .45) / SR, cw = Math.cos(w), sw = Math.sin(w), al = sw / (2 * Q(t)), A = Math.pow(10, gain / 40); let B0, B1, B2, A0, A1, A2;
    if (type === 'lp') { B0 = (1 - cw) / 2; B1 = 1 - cw; B2 = B0; A0 = 1 + al; A1 = -2 * cw; A2 = 1 - al; }
    else if (type === 'hp') { B0 = (1 + cw) / 2; B1 = -(1 + cw); B2 = B0; A0 = 1 + al; A1 = -2 * cw; A2 = 1 - al; }
    else if (type === 'bp') { B0 = al; B1 = 0; B2 = -al; A0 = 1 + al; A1 = -2 * cw; A2 = 1 - al; }
    else if (type === 'peak') { B0 = 1 + al * A; B1 = -2 * cw; B2 = 1 - al * A; A0 = 1 + al / A; A1 = -2 * cw; A2 = 1 - al / A; }
    else if (type === 'lowshelf' || type === 'highshelf') { const s = type === 'lowshelf' ? 1 : -1, sq = 2 * Math.sqrt(A) * al; B0 = A * ((A + 1) - s * (A - 1) * cw + sq); B1 = s * 2 * A * ((A - 1) - s * (A + 1) * cw); B2 = A * ((A + 1) - s * (A - 1) * cw - sq); A0 = (A + 1) + s * (A - 1) * cw + sq; A1 = -s * 2 * ((A - 1) + s * (A + 1) * cw); A2 = (A + 1) + s * (A - 1) * cw - sq; }
    b0 = B0 / A0; b1 = B1 / A0; b2 = B2 / A0; a1 = A1 / A0; a2 = A2 / A0;
  };
  for (let i = 0; i < x.length; i++) { if (!(i & 15)) set(i / SR); const y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; o[i] = y; }
  return o;
}
export const lp = (x, f, q) => filt(x, 'lp', f, q), hp = (x, f, q) => filt(x, 'hp', f, q), bp = (x, f, q) => filt(x, 'bp', f, q);
export const peak = (x, f, q, g) => filt(x, 'peak', f, q, g);
// multiply by a buffer or a curve
export function mul(x, e) { const o = new Float32Array(x.length); if (e instanceof Float32Array) for (let i = 0; i < x.length; i++) o[i] = x[i] * (i < e.length ? e[i] : 0); else { const c = curve(e); for (let i = 0; i < x.length; i++) o[i] = x[i] * c(i / SR); } return o; }
export const gain = (x, g) => { const o = new Float32Array(x.length); for (let i = 0; i < x.length; i++) o[i] = x[i] * g; return o; };
// lay one sound into another, at a time, at a level
export function add(dst, src, at = 0, g = 1) { const o = Math.round(at * SR); for (let i = 0; i < src.length; i++) { const j = i + o; if (j >= dst.length) break; if (j >= 0) dst[j] += src[i] * g; } return dst; }
export function mix(len, ...parts) { const o = buf(len); for (const [s, at = 0, g = 1] of parts) add(o, s, at, g); return o; }
// round off: harder pushes make it warmer and then rougher
export const drive = (x, k) => { const o = new Float32Array(x.length), n = Math.tanh(k); for (let i = 0; i < x.length; i++) o[i] = Math.tanh(x[i] * k) / n; return o; };
// something struck that keeps ringing: [[ratio, level, seconds], ...] on f0
export function modal(len, f0, parts, r, o = {}) {
  const out = buf(len), att = N(o.a || .0015);
  for (const [m, a, d] of parts) {
    const f = f0 * m * (1 + r.pm(o.spread || 0)); if (f > SR * .45) continue; const w = 2 * Math.PI * f / SR, k = Math.exp(-1 / (d * SR)), ph = r() * 6.283, bend = o.bend || 0;
    let g = a; for (let i = 0; i < out.length; i++) { const t = i / SR; out[i] += Math.sin(w * i * (1 + bend * Math.exp(-t * 30)) + ph) * g * (i < att ? i / att : 1); g *= k; if (g < 1e-5) break; }
  }
  return out;
}
// tiny sharp pops: fire, sparks, grit, glass. rate is pops per second (may move)
export function pops(len, rate, r, o = {}) {
  const out = buf(len), R = curve(rate), lo = o.lo || 1500, hi = o.hi || 7000, q = o.q || 3, dmin = o.dmin || .0008, dmax = o.dmax || .006, lvl = curve(o.level || 1);
  let t = r() * .01;
  while (t < len) {
    const rt = Math.max(.1, R(t)); t += -Math.log(1 - r()) / rt; if (t >= len) break;
    const f = lo * Math.pow(hi / lo, r()), d = lerp(dmin, dmax, r()), a = Math.pow(r(), o.skew || 2.2) * lvl(t), n = N(d * 6), s0 = N(t), w = 2 * Math.PI * f / SR, k = Math.exp(-1 / (d * SR)), ph = r() * 6.283;
    let g = a, z = 0; for (let i = 0; i < n && s0 + i < out.length; i++) { const c = o.tone ? Math.sin(w * i + ph) : (z = z * (1 - 1 / q) + (r() * 2 - 1) / q, Math.sin(w * i + ph) * .5 + z * 3); out[s0 + i] += c * g; g *= k; }
  }
  return out;
}
// moving air: noise through a filter that follows the given centre and width
export function wind(len, r, f, q, lvl, color = 'pink') { return mul(filt(noise(len, r, color), 'bp', f, q), env(len, lvl)); }
// the wobble of a flame or a voice: slow random wandering between lo and hi, rate times a second
export function wander(len, r, rate, lo, hi) { const o = buf(len), step = Math.max(1, N(1 / rate)); let a = r(), b = r(); for (let i = 0; i < o.length; i++) { const k = (i % step) / step; if (i % step === 0) { a = b; b = r(); } const s = k * k * (3 - 2 * k); o[i] = lo + (hi - lo) * lerp(a, b, s); } return o; }
// a short, close room: a few early echoes so a sound sits somewhere (the game adds the big room itself)
export function room(x, size = .04, wet = .25, tail = .35) {
  const o = new Float32Array(x.length + N(tail)), taps = [[.31, .7], [.53, .55], [.71, .5], [1, .4], [1.37, .3], [1.81, .22]].map(([d, g]) => [N(d * size), g]); o.set(x);
  for (const [d, g] of taps) for (let i = 0; i < x.length; i++) o[i + d] += x[i] * g * wet;
  // a soft diffuse tail from a few feedback combs
  const combs = [.0297, .0371, .0411, .0437].map(s => ({ d: N(s * size / .04), b: null, i: 0 })), fb = Math.pow(.001, (.0371 * size / .04) / tail); for (const c of combs) c.b = new Float32Array(c.d);
  let lpz = 0; for (let i = 0; i < o.length; i++) { const v = i < x.length ? x[i] : 0; let s = 0; for (const c of combs) { const y = c.b[c.i]; lpz = y * .6 + lpz * .4; c.b[c.i] = v + lpz * fb; c.i = (c.i + 1) % c.d; s += y; } o[i] += s * wet * .18; }
  return o;
}
// reversed copy
export const rev = x => { const o = new Float32Array(x.length); for (let i = 0; i < x.length; i++) o[i] = x[x.length - 1 - i]; return o; };
// read it back faster or slower (pitch and length together), as a tape would
export function speed(x, k) { const n = Math.floor(x.length / k), o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * k, j = p | 0, f = p - j; o[i] = (x[j] || 0) * (1 - f) + (x[j + 1] || 0) * f; } return o; }
// trim silence from the end and fade both edges so nothing clicks
export function finish(x, o = {}) {
  let end = x.length; const fl = db(o.floor || -60); let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); while (end > 1 && Math.abs(x[end - 1]) < fl * pk) end--;
  const y = x.slice(0, Math.min(x.length, end + N(.01))), fi = N(o.fadeIn || .0015), fo = N(o.fadeOut || .03);
  for (let i = 0; i < fi && i < y.length; i++) y[i] *= i / fi; for (let i = 0; i < fo && i < y.length; i++) y[y.length - 1 - i] *= i / fo;
  return y;
}
// how loud it feels: the loudest 0.3 seconds, after leaving out the lowest and highest ends a little
export function loudness(x) { const w = N(.3), h = hp(x, 60), k = peak(h, 3000, .7, 4); let best = 0, s = 0; for (let i = 0; i < k.length; i++) { s += k[i] * k[i]; if (i >= w) s -= k[i - w] * k[i - w]; best = Math.max(best, s); } return 10 * Math.log10(Math.max(1e-12, best / Math.min(w, k.length))); }
// bring every sound to the same felt loudness, never past the ceiling
export function level(x, target = -16, ceil = -1) { const L = loudness(x); let g = db(target - L), pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); if (pk * g > db(ceil)) g = db(ceil) / pk; return gain(x, g); }
export function wav(x) {
  const b = Buffer.alloc(44 + x.length * 2), w = (s, o) => b.write(s, o); w('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); w('WAVE', 8); w('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); w('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(clamp(x[i], -1, 1) * 32767), 44 + i * 2); return b;
}
