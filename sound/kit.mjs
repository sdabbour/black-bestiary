// What the families after Fire are made of: water, wood, bells, horns, wind, thunder, stone, shimmer.
// (fire.mjs keeps its own few, so the approved Fire sounds come out exactly as they were.)
import { buf, noise, osc, filt, lp, hp, bp, peak, mul, gain, add, drive, modal, pops, wind, wander, env, decay, room, curve, rev, N, SR, lerp } from './dsp.mjs';

// a low blow, felt more than heard
export function thump(len, f0, f1, d, r, click = .4) { const s = mul(osc(len, [[0, f0], [d * .7, f1]], 'sine', r, .25), decay(len, .002, d)); add(s, mul(hp(noise(.02, r), 2500), decay(.02, .0005, .004)), 0, click); return s; }
export const rush = (len, r, f, q, lvl, color = 'pink') => wind(len, r, f, q, lvl, color);
// a sharp break: everything at once, gone in a moment
export const crack = (r, d = .006, lo = 1800) => mul(hp(noise(d * 8, r), lo), decay(d * 8, .0003, d));
// deep ground noise
export const rumble = (len, r, lvl, cut = 110) => mul(lp(noise(len, r, 'brown'), cut, .8), env(len, lvl));

// ---------- water ----------
// one bubble rises in pitch as it rings away; rate is bubbles a second (may move)
export function bubbles(len, r, rate, lo, hi, o = {}) {
  const out = buf(len), R = curve(rate), L = curve(o.level || 1); let t = r() * .02;
  while (t < len) {
    t += -Math.log(1 - r()) / Math.max(.1, R(t)); if (t >= len) break;
    const f = lo * Math.pow(hi / lo, r()), d = lerp(.012, .05, r()) * (o.long || 1), a = lerp(.15, 1, Math.pow(r(), .7)) * L(t), n = N(d * 5), s0 = N(t), rise = o.rise || .9; let p = r() * 6.28;
    for (let i = 0; i < n && s0 + i < out.length; i++) { const tt = i / SR; p += 2 * Math.PI * f * (1 + rise * tt / d * .25) / SR; out[s0 + i] += Math.sin(p) * a * Math.exp(-tt / d) * .5; }
  }
  return out;
}
// a body of water moving: the swell, the foam on it, and the bubbles in it
export function wave(len, r, o = {}) {
  const lvl = env(len, o.lvl || [[0, 1]]), mass = mul(lp(add(noise(len, r, 'brown'), noise(len, r, 'pink'), 0, .5), o.cut || 700, .7), lvl), foam = mul(filt(noise(len, r, 'white'), 'bp', o.foam || 3200, .5), lvl);
  add(mass, mul(foam, wander(len, r, 9, .3, 1)), 0, o.hiss == null ? .3 : o.hiss);
  return add(mass, bubbles(len, r, o.bub || 60, o.blo || 300, o.bhi || 1600, { level: o.lvl || 1 }), 0, o.bubv == null ? .6 : o.bubv);
}
// drops falling back after a splash
export const drops = (len, r, rate, lo = 900, hi = 3500) => bubbles(len, r, rate, lo, hi, { rise: 1.6 });

// ---------- wood and leaves ----------
// wood under strain: it sticks and slips, faster as it gives
export function creak(len, r, f, lvl, body = [[320, 6], [820, 8], [1700, 9]]) {
  const x = buf(len), F = curve(f, true); let t = 0;
  while (t < len) { const per = 1 / Math.max(5, F(t) * (1 + r.pm(.12))); const s = N(t); if (s < x.length) x[s] += (1 + r.pm(.4)); t += per; }
  const o = buf(len); for (const [fr, q] of body) add(o, bp(x, fr, q), 0, Math.sqrt(q) * .7); return mul(o, env(len, lvl));
}
// leaves and grass moving: many short soft brushes
export function rustle(len, r, rate, lvl) {
  const R = curve(rate), L = curve(lvl), o = buf(len); let t = 0;
  while (t < len) { t += -Math.log(1 - r()) / Math.max(1, R(t)); if (t >= len) break; const d = lerp(.01, .05, r()), n = noise(d, r), f = lerp(2000, 7000, r()); add(o, mul(bp(n, f, 1.5), decay(d, d * .3, d * .3)), t, L(t) * lerp(.3, 1, r())); }
  return o;
}
// twigs and small branches snapping
export function snaps(len, r, n, spread, f = [600, 1500], v = 1) { const o = buf(len); for (let i = 0; i < n; i++) { const t = Math.pow(r(), 1.6) * spread; add(o, crack(r, .002), t, v * lerp(.4, 1, r())); add(o, modal(.12, lerp(f[0], f[1], r()), [[1, 1, .03], [2.3, .4, .015]], r), t, v * .5); } return o; }
// earth giving way: low grit, a few stones
export const earth = (len, r, lvl) => add(mul(lp(noise(len, r, 'brown'), 400), env(len, lvl)), pops(len, 40, r, { lo: 300, hi: 1600, dmax: .008, level: lvl }), 0, .7);

// ---------- bells, horns and voices (kept to soft, open intervals) ----------
const BELL = [[.5, .35, 1.3], [1, 1, 1], [1.19, .3, .7], [1.5, .3, .6], [2, .45, .5], [2.52, .18, .4], [3.01, .12, .3]];
export const bell = (len, f, r, d = 1.4) => modal(len, f, BELL.map(([m, a, k]) => [m, a, k * d]), r, { spread: .002 });
// little bells: [[seconds, hz, level], ...]
export function chimes(len, r, notes, d = .9) { const o = buf(len); for (const [t, f, a] of notes) if (t < len) add(o, modal(len - t, f, [[1, 1, d], [2.76, .25, d * .4], [5.4, .08, d * .2]], r), t, a); return o; }
// a horn: a stack of slightly different reeds, opening up as it is blown harder
export function horn(len, f, r, lvl, bright = 1800) {
  const e = env(len, lvl), o = buf(len), vib = t => 1 + .006 * Math.sin(2 * Math.PI * 5.2 * t) * Math.min(1, t * 2);
  for (const d of [-.004, 0, .005]) add(o, osc(len, t => f * (1 + d) * vib(t), 'saw', r), 0, .33);
  const shaped = filt(o, 'lp', t => 200 + bright * Math.pow(curve(lvl)(t), 1.4), .9); return mul(peak(shaped, f * 2.5, 1, 4), e);
}
// a chord of voices on "ah"
export function choir(len, freqs, r, lvl, vowel = [[750, 1, 9], [1150, .6, 10], [2800, .2, 12]]) {
  const o = buf(len);
  for (const f of freqs) for (const d of [-.006, .004]) { const v = osc(len, t => f * (1 + d) * (1 + .005 * Math.sin(2 * Math.PI * (4.6 + d * 100) * t)), 'saw', r); add(o, v, 0, 1 / freqs.length); }
  const s = buf(len); for (const [fr, a, q] of vowel) add(s, bp(o, fr, q), 0, a * Math.sqrt(q) * .5); add(s, bp(noise(len, r), 1400, 1.2), 0, .03); return mul(s, env(len, lvl));
}
// the beat of a great heart: lub, dub
export function heart(len, r, at = 0, k = 1) { const o = buf(len); add(o, thump(.4, 95, 48, .09, r, .05), at, k); add(o, thump(.4, 80, 42, .07, r, .05), at + .18, k * .7); return o; }

// ---------- sky ----------
// lightning: the crack, the crackle around it, and thunder rolling after
export function thunder(len, r, o = {}) {
  const out = buf(len); add(out, crack(r, .01, 1200), 0, 1.2);
  add(out, pops(Math.min(len, .5), [[0, 900], [.4, 30]], r, { lo: 1500, hi: 9000, dmax: .002 }), 0, .7);
  add(out, mul(lp(noise(len, r, 'brown'), [[0, 900], [len, 120]]), mul(env(len, o.roll || [[0, 0], [.04, 1], [.35, .6], [len, 0]]), wander(len, r, 7, .3, 1))), .02, o.boom || 1.4);
  return out;
}
// electricity: a buzz that jumps about, with sparks in it
export function zap(len, r, f, lvl) { const j = wander(len, r, 60, .85, 1.2), z = osc(len, t => f * j[Math.min(j.length - 1, Math.round(t * SR))], 'saw', r); return mul(add(hp(drive(z, 3), 500), pops(len, 220, r, { lo: 2500, hi: 9000, dmax: .0015 }), 0, .6), env(len, lvl)); }
// stone: a dull heavy blow and the bits falling after it
export const rubble = (len, r, n, at = .02) => pops(len, [[0, n], [len * .5, n * .3], [len, 2]], r, { lo: 250, hi: 2400, dmin: .003, dmax: .02, skew: 1.6 });
// a glittering run of little lights going up
export function sparkle(len, r, n, lo, hi, up = true) { const o = buf(len); for (let i = 0; i < n; i++) { const k = i / n, t = k * len * .55 + r() * .03, f = lo * Math.pow(hi / lo, up ? k : 1 - k) * (1 + r.pm(.05)); add(o, modal(Math.max(.05, len - t), f, [[1, 1, .35], [2.01, .3, .2]], r), t, lerp(.5, 1, r()) * .3); } return o; }

// ---------- dream ----------
// many copies, each fainter and further off
export function echoes(x, gap, fb, n, cut = 2500) { const o = new Float32Array(x.length + N(gap * n)); o.set(x); let y = x, g = 1; for (let i = 1; i <= n; i++) { g *= fb; y = lp(y, cut * Math.pow(.8, i)); add(o, y, gap * i, g); } return o; }
// a sound that arrives backwards: it swells and is suddenly gone
export const swellIn = x => rev(x);
// shimmer: a cloud of soft high tones drifting about a pitch
export function shimmer(len, r, f, n, lvl) { const o = buf(len); for (let i = 0; i < n; i++) { const m = [1, 1.5, 2, 3, 4][i % 5] * (1 + r.pm(.008)), w = osc(len, t => f * m * (1 + .01 * Math.sin(2 * Math.PI * (.3 + r() * .6) * t + i)), 'sine', r); add(o, mul(w, wander(len, r, 3, .2, 1)), 0, .4 / Math.sqrt(n) / Math.sqrt(m)); } return mul(o, env(len, lvl)); }
export { room, lerp, buf, add, mul, gain, noise, osc, filt, lp, hp, bp, peak, modal, pops, env, decay, wander, drive, curve, rev, N, SR };
