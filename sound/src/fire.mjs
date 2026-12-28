// The Fire family (the Ember Isles): flame, ash, iron and glass. Warm, bright and grand, never harsh.
// Each rune has: swell (under its note when it is spoken), fly (on its way), hit (when it lands) and heavy (laid on top of a big hit).
// The fire layer goes under the voice of every Fire beast: roar, strike, hurt, die, call, and land (when its attack connects).
import { buf, noise, osc, filt, lp, hp, bp, peak, mul, gain, add, mix, drive, modal, pops, wind, wander, env, decay, room, curve, N, SR, lerp } from './dsp.mjs';

// ---------- what fire is made of ----------
// a body of flame: deep rumble, a roar that flickers, and crackle riding on it
function flame(len, r, o = {}) {
  const base = add(noise(len, r, 'brown'), noise(len, r, 'pink'), 0, .35), flick = wander(len, r, o.flick || 13, .35, 1), flut = wander(len, r, 37, .8, 1);
  let core = lp(base, o.cut || [[0, 900]], o.q || .8); core = peak(core, 160, .9, 5); core = mul(mul(core, flick), flut);
  const body = mul(core, env(len, o.lvl || [[0, 1], [len, 1]])), cr = pops(len, o.crackle || 30, r, { lo: o.clo || 1100, hi: o.chi || 6500, level: o.lvl || 1, dmax: .004 });
  return add(body, cr, 0, o.pop == null ? .45 : o.pop);
}
// a low blow, felt more than heard
function thump(len, f0, f1, d, r, click = .4) { const s = mul(osc(len, [[0, f0], [d * .7, f1]], 'sine', r, .25), decay(len, .002, d)); add(s, mul(hp(noise(.02, r), 2500), decay(.02, .0005, .004)), 0, click); return s; }
// rushing air that comes and goes, its centre moving with it
const rush = (len, r, f, q, lvl, color = 'pink') => wind(len, r, f, q, lvl, color);
// something rubbed into ringing (a blade drawn, a finger round a glass)
function sing(len, f0, ratios, r, lvl, q = 90) { const n = noise(len, r, 'white'), o = buf(len); for (const [m, a] of ratios) add(o, bp(n, f0 * m, q), 0, a * Math.sqrt(q) * .5); return mul(o, env(len, lvl)); }
const metal = [[1, 1, 1.3], [2.76, .72, .95], [5.4, .46, .6], [8.93, .3, .38], [13.34, .16, .22], [1.51, .25, .7]];
const crystal = [[1, 1, 1.1], [2.32, .6, .8], [4.25, .35, .5], [6.63, .2, .32], [9.38, .1, .2]];
// glass breaking into many small bells, faster at first and then a few last ones
function shards(len, r, n, lo, hi, spread = 1) {
  const o = buf(len);
  for (let i = 0; i < n; i++) { const k = Math.pow(r(), 2.2) * spread, t = k * .9 + r() * .02, f = lo * Math.pow(hi / lo, r()), d = lerp(.05, .32, r()) * (1 - k * .4), a = lerp(.25, 1, r()) * (1 - k * .6); add(o, modal(Math.min(len - t, d * 5), f, [[1, 1, d], [2.41, .4, d * .6], [3.93, .2, d * .4]], r), t, a * .22); }
  return o;
}

export const FIRE = {
  // ---------- Ember: flame ----------
  'ember-swell': [2, r => { const L = .75; return flame(L, r, { lvl: [[0, 0], [.5, 1], [L, 0]], cut: [[0, 300], [.55, 2200], [L, 1200]], crackle: [[0, 8], [.5, 70], [L, 20]] }); }],
  'ember-fly': [3, r => { const L = .62, f = flame(L, r, { lvl: [[0, 0], [.34, 1], [L, 0]], cut: [[0, 700], [.3, 2600], [L, 900]], flick: 19, crackle: [[0, 20], [.3, 90], [L, 30]] }); return add(f, rush(L, r, [[0, 500], [.3, 1500], [L, 650]], 1.2, [[0, 0], [.32, .9], [L, 0]]), 0, .7); }],
  'ember-hit': [3, r => {
    const L = 1.55, o = buf(L);
    add(o, thump(.6, 120, 42, .17, r), 0, 1);
    add(o, mul(lp(noise(.3, r, 'pink'), [[0, 3500], [.25, 500]]), decay(.3, .002, .06)), 0, .9);
    add(o, flame(L, r, { lvl: [[0, 0], [.07, 1], [.35, .7], [L, 0]], cut: [[0, 2800], [.5, 1200], [L, 450]], crackle: [[0, 120], [.5, 40], [L, 6]] }), .01, .9);
    add(o, mul(hp(noise(L, r), 4500), env(L, [[0, 0], [.05, .25], [L, 0]])), 0, .5);
    return room(o, .035, .2, .3);
  }],
  'ember-heavy': [2, r => {
    const L = 2.3, o = buf(L);
    add(o, thump(1.2, 85, 30, .45, r, .6), 0, 1.1);
    add(o, flame(L, r, { lvl: [[0, 0], [.12, 1], [.8, .55], [L, 0]], cut: [[0, 2000], [.6, 900], [L, 300]], flick: 9, crackle: [[0, 90], [1, 25], [L, 4]] }), .02, 1);
    add(o, mul(lp(noise(L, r, 'brown'), 90), env(L, [[0, 0], [.1, 1], [L, 0]])), 0, .9);
    return room(o, .05, .25, .5);
  }],
  'ember-breath': [2, r => { const L = 1.05; return add(flame(L, r, { lvl: [[0, 0], [.12, 1], [.8, .9], [L, 0]], cut: [[0, 1200], [.15, 3200], [L, 1500]], flick: 22, crackle: 70 }), rush(L, r, 1800, .9, [[0, 0], [.15, .6], [L, 0]], 'white'), 0, .35); }],
  'burn': [2, r => { const L = .6; return add(flame(L, r, { lvl: [[0, 0], [.04, 1], [L, 0]], cut: [[0, 1800], [L, 600]], crackle: [[0, 160], [L, 10]], pop: .8 }), thump(.2, 160, 90, .05, r, .1), 0, .4); }],

  // ---------- Ash: a great soft cloud that falls on everything ----------
  'ash-swell': [2, r => { const L = .75; return add(rush(L, r, [[0, 380], [.6, 1300], [L, 900]], .8, [[0, 0], [.55, 1], [L, 0]]), pops(L, [[0, 30], [.55, 260], [L, 60]], r, { lo: 2800, hi: 9500, dmax: .002, skew: 3, level: [[0, .2], [.55, 1], [L, .3]] }), 0, .5); }],
  'ash-fly': [3, r => { const L = .75, a = rush(L, r, [[0, 350], [.35, 1100], [L, 500]], .7, [[0, 0], [.38, 1], [L, 0]]), b = rush(L, r, [[0, 600], [.4, 1700], [L, 800]], 1.4, [[0, 0], [.42, .5], [L, 0]]); add(a, b, .02, 1); return add(a, pops(L, [[0, 40], [.4, 300], [L, 40]], r, { lo: 3000, hi: 9000, dmax: .002, skew: 3 }), 0, .4); }],
  'ash-hit': [3, r => {
    const L = 1.8, o = buf(L);
    add(o, mul(lp(noise(.7, r, 'pink'), [[0, 1100], [.4, 180]]), decay(.7, .012, .16)), 0, 1.4);
    add(o, thump(.6, 85, 44, .2, r, .1), 0, .8);
    add(o, mul(filt(noise(L, r, 'pink'), 'hp', [[0, 1500], [L, 4500]]), env(L, [[0, 0], [.12, .35], [L, 0]])), .05, .9);
    add(o, pops(L, [[0, 60], [.5, 30], [L, 3]], r, { lo: 1500, hi: 7000, dmax: .004 }), .06, .5);
    return room(o, .06, .3, .45);
  }],
  'ash-heavy': [2, r => { const L = 2.2, o = buf(L); add(o, mul(lp(noise(1.4, r, 'brown'), [[0, 600], [1, 90]]), decay(1.4, .03, .35)), 0, 1.6); add(o, thump(1, 66, 32, .4, r, .1), 0, 1); add(o, mul(hp(noise(L, r, 'pink'), 3000), env(L, [[0, 0], [.3, .3], [L, 0]])), .1, .7); return room(o, .08, .3, .6); }],

  // ---------- Iron: a struck anvil, and armor that rings on ----------
  'iron-swell': [2, r => { const L = .7, f = 760 + r.pm(30); return add(sing(L, f, [[1, 1], [2.76, .6], [5.4, .35], [8.93, .2]], r, [[0, 0], [.45, 1], [.52, .9], [L, 0]]), modal(L, f, metal.slice(0, 4), r), .44, .35); }],
  'iron-fly': [3, r => { const L = .55, f = 900 + r.pm(60), ring = mul(modal(L, f, metal.slice(0, 3).map(([m, a]) => [m, a, 2]), r), mul(env(L, [[0, 0], [.3, 1], [L, 0]]), wander(L, r, 26, .2, 1))); return add(ring, rush(L, r, [[0, 700], [.3, 2600], [L, 900]], 1.6, [[0, 0], [.3, .8], [L, 0]], 'white'), 0, .9); }],
  'iron-hit': [3, r => {
    const L = 2, o = buf(L), f = 500 + r.pm(40);
    add(o, mul(hp(noise(.03, r), 1800), decay(.03, .0005, .006)), 0, 1.2);
    add(o, thump(.5, 140, 55, .12, r, .2), 0, .9);
    add(o, modal(L, f, metal, r, { spread: .004 }), 0, .9);
    // the armor: a calm bell that beats slowly as it fades
    add(o, modal(L, f * 2.01, [[1, 1, 1.4], [1.006, .9, 1.4]], r), .03, .28);
    return room(o, .04, .22, .4);
  }],
  'iron-heavy': [2, r => { const L = 2.6, o = buf(L), f = 330 + r.pm(20); add(o, thump(1, 90, 34, .35, r, .5), 0, 1.1); add(o, modal(L, f, metal.map(([m, a, d]) => [m, a, d * 1.5]), r, { spread: .003 }), 0, .8); add(o, mul(lp(noise(L, r, 'brown'), 120), decay(L, .01, .5)), 0, .7); return room(o, .06, .25, .6); }],

  // ---------- Glass: a crystal hit that bursts into a hundred bells ----------
  'glass-swell': [2, r => { const L = .9, f = 1320 + r.pm(40), o = buf(L); for (const [m, a] of [[1, 1], [2.003, .4], [3.01, .18]]) add(o, mul(osc(L, t => f * m * (1 + .004 * Math.sin(t * 31)), 'sine', r), env(L, [[0, 0], [.6, a], [L, 0]])), 0, .5); return add(o, pops(L, [[0, 4], [.6, 40], [L, 10]], r, { lo: 3500, hi: 9500, tone: 1, dmax: .03, skew: 2.6 }), 0, .4); }],
  'glass-fly': [3, r => { const L = .58, f = 2700 + r.pm(150), w = mul(osc(L, [[0, f], [.3, f * 1.25], [L, f * 1.06]], 'sine', r), env(L, [[0, 0], [.28, .5], [L, 0]])); add(w, rush(L, r, [[0, 1800], [.3, 4200], [L, 2400]], 3, [[0, 0], [.3, .7], [L, 0]], 'white'), 0, .6); return add(w, pops(L, [[0, 20], [.3, 110], [L, 20]], r, { lo: 4000, hi: 10000, tone: 1, dmax: .02, skew: 2.8 }), 0, .45); }],
  'glass-hit': [3, r => {
    const L = 1.9, o = buf(L);
    add(o, mul(hp(noise(.04, r), 2200), decay(.04, .0003, .008)), 0, 1.3);
    add(o, thump(.4, 150, 70, .08, r, .3), 0, .7);
    add(o, shards(L, r, 70, 2400, 9500), .004, 1);
    add(o, modal(L, 1760 + r.pm(60), crystal, r), .01, .3);
    return room(o, .03, .22, .45);
  }],
  'glass-heavy': [2, r => { const L = 2.6, o = buf(L); add(o, thump(.8, 110, 45, .22, r, .5), 0, 1); add(o, shards(L, r, 130, 1600, 9000, 1.6), .01, 1.1); add(o, modal(L, 1100 + r.pm(40), crystal.map(([m, a, d]) => [m, a, d * 1.6]), r), .02, .35); return room(o, .05, .25, .6); }],

  // ---------- the fire under a Fire beast's voice ----------
  'fire-roar': [2, r => { const L = 1.7; return flame(L, r, { lvl: [[0, 0], [.35, 1], [1.1, .8], [L, 0]], cut: [[0, 500], [.4, 2200], [L, 700]], flick: 10, crackle: [[0, 15], [.4, 80], [L, 10]] }); }],
  'fire-strike': [2, r => { const L = .5; return add(flame(L, r, { lvl: [[0, 0], [.08, 1], [L, 0]], cut: [[0, 3000], [L, 900]], flick: 24, crackle: 90 }), rush(L, r, [[0, 2400], [L, 800]], 1.1, [[0, 0], [.06, .7], [L, 0]]), 0, .5); }],
  'fire-hurt': [2, r => { const L = .38; return add(mul(hp(noise(L, r), 3500), env(L, [[0, 0], [.02, .6], [L, 0]])), pops(L, [[0, 160], [L, 20]], r, { lo: 1500, hi: 6500 }), 0, 1); }],
  'fire-die': [2, r => { const L = 1.6; return flame(L, r, { lvl: [[0, 1], [.25, .9], [.9, .35], [L, 0]], cut: [[0, 1800], [L, 220]], flick: 6, crackle: [[0, 70], [.8, 18], [L, 2]], pop: .7 }); }],
  'fire-call': [2, r => { const L = .65; return flame(L, r, { lvl: [[0, 0], [.2, .55], [L, 0]], cut: [[0, 700], [.25, 1600], [L, 700]], crackle: [[0, 30], [.25, 70], [L, 10]], pop: .7 }); }],
  'fire-land': [2, r => { const L = .8, o = buf(L); add(o, pops(L, [[0, 500], [.15, 120], [L, 4]], r, { lo: 2500, hi: 9000, tone: 1, dmax: .03, skew: 2 }), 0, .7); add(o, flame(L, r, { lvl: [[0, 0], [.03, 1], [L, 0]], cut: [[0, 2600], [L, 600]], crackle: 60 }), 0, .6); return o; }],
};
