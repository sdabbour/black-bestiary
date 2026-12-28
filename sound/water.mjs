// The Water family (the Moonlit Deep): tide, salt, frost and moon. Deep, cool and clear: the sea, crystal, ice and silver light.
import { thump, rush, crack, rumble, bubbles, wave, drops, bell, chimes, choir, shimmer, sparkle, room, lerp, buf, add, mul, noise, osc, filt, lp, hp, bp, peak, modal, pops, env, decay, wander, rev } from './kit.mjs';

const ice = [[1, 1, .9], [2.52, .5, .6], [4.3, .3, .4], [6.9, .15, .25]];
// ice forming: little cracks climbing in pitch as it grows
function freeze(len, r, n, lo, hi) { const o = buf(len); for (let i = 0; i < n; i++) { const k = Math.pow(i / n, .8), t = k * len * .7 + r() * .02, f = lo * Math.pow(hi / lo, k) * (1 + r.pm(.08)); add(o, crack(r, .0015, 2500), t, .5 * lerp(.4, 1, r())); add(o, modal(.3, f, ice.map(([m, a, d]) => [m, a, d * .25]), r), t, .18); } return o; }
// salt: hard grains, all at once, that fizz a little after
const grains = (len, r, rate, lo = 2500, hi = 9500) => pops(len, rate, r, { lo, hi, dmin: .0004, dmax: .0025, skew: 1.8 });

export const WATER = {
  // ---------- Tide: a wave ----------
  'tide-swell': [2, r => { const L = .8; return wave(L, r, { lvl: [[0, 0], [.6, 1], [L, 0]], cut: [[0, 200], [.6, 1100], [L, 500]], bub: [[0, 10], [.6, 90], [L, 20]] }); }],
  'tide-fly': [3, r => { const L = .65, w = wave(L, r, { lvl: [[0, 0], [.35, 1], [L, 0]], cut: [[0, 400], [.32, 1600], [L, 600]], bub: 120, hiss: .5 }); return add(w, rush(L, r, [[0, 600], [.32, 1800], [L, 700]], 1.2, [[0, 0], [.33, .6], [L, 0]]), 0, .6); }],
  'tide-hit': [3, r => {
    const L = 1.7, o = buf(L);
    add(o, thump(.6, 110, 45, .16, r, .2), 0, .9);
    add(o, wave(L, r, { lvl: [[0, 0], [.05, 1], [.4, .6], [L, 0]], cut: [[0, 2600], [.5, 900], [L, 300]], bub: [[0, 300], [.5, 80], [L, 8]], hiss: .7 }), 0, 1);
    add(o, drops(L, r, [[0, 2], [.25, 70], [.9, 10], [L, 0]]), .1, .6);
    return room(o, .05, .25, .45);
  }],
  'tide-heavy': [2, r => { const L = 2.4, o = buf(L); add(o, thump(1, 72, 30, .4, r, .3), 0, 1); add(o, wave(L, r, { lvl: [[0, 0], [.15, 1], [.9, .5], [L, 0]], cut: [[0, 1500], [L, 200]], bub: [[0, 200], [L, 5]] }), 0, 1.1); add(o, rumble(L, r, [[0, 0], [.1, 1], [L, 0]]), 0, .8); return room(o, .07, .3, .6); }],
  'tide-breath': [2, r => { const L = 1.05; return wave(L, r, { lvl: [[0, 0], [.12, 1], [.8, .9], [L, 0]], cut: [[0, 900], [.15, 2400], [L, 1100]], bub: 160, hiss: .8 }); }],

  // ---------- Salt: crystal grains that bite ----------
  'salt-swell': [2, r => { const L = .75; return add(grains(L, r, [[0, 40], [.55, 500], [L, 60]]), rush(L, r, [[0, 2000], [.55, 6000], [L, 3500]], 1.5, [[0, 0], [.55, .4], [L, 0]], 'white'), 0, .4); }],
  'salt-fly': [3, r => { const L = .6; return add(grains(L, r, [[0, 100], [.3, 900], [L, 100]]), rush(L, r, [[0, 1500], [.3, 5000], [L, 2000]], 1.2, [[0, 0], [.3, .7], [L, 0]], 'white'), 0, .6); }],
  'salt-hit': [3, r => {
    const L = 1.5, o = buf(L);
    add(o, crack(r, .008, 1500), 0, 1); add(o, thump(.4, 130, 60, .1, r, .2), 0, .7);
    add(o, grains(L, r, [[0, 2500], [.2, 400], [L, 10]]), 0, .9);
    add(o, modal(L, 1180 + r.pm(40), [[1, 1, .5], [2.3, .5, .35], [3.6, .3, .25], [5.1, .15, .15]], r), .005, .25);
    add(o, mul(hp(noise(L, r), 5000), env(L, [[0, 0], [.03, .4], [L, 0]])), 0, .4);
    return room(o, .03, .2, .35);
  }],
  'salt-heavy': [2, r => { const L = 2, o = buf(L); add(o, thump(.8, 95, 40, .25, r, .4), 0, 1); add(o, grains(L, r, [[0, 4000], [.4, 500], [L, 10]], 1500, 9000), 0, 1); add(o, rumble(L, r, [[0, 1], [L, 0]], 160), 0, .5); return room(o, .05, .25, .5); }],

  // ---------- Frost: ice that grows ----------
  'frost-swell': [2, r => { const L = .8, o = rush(L, r, [[0, 2500], [.6, 7000], [L, 5000]], 2, [[0, 0], [.6, .7], [L, 0]], 'white'); return add(o, freeze(L, r, 14, 1400, 4200), 0, .8); }],
  'frost-fly': [3, r => { const L = .6, w = mul(osc(L, [[0, 1900], [.3, 2600], [L, 2100]], 'sine', r), env(L, [[0, 0], [.3, .25], [L, 0]])); add(w, rush(L, r, [[0, 2200], [.3, 7500], [L, 3000]], 1.8, [[0, 0], [.3, .8], [L, 0]], 'white'), 0, 1); return add(w, pops(L, [[0, 20], [.3, 140], [L, 20]], r, { lo: 4000, hi: 10000, tone: 1, dmax: .02, skew: 2.6 }), 0, .4); }],
  'frost-hit': [3, r => {
    const L = 1.8, o = buf(L);
    add(o, crack(r, .01, 1200), 0, 1.2); add(o, thump(.5, 120, 55, .12, r, .2), 0, .8);
    add(o, freeze(L, r, 30, 900, 3800), .02, 1);
    add(o, modal(L, 2100 + r.pm(80), ice, r), .05, .25);
    add(o, mul(hp(noise(L, r), 6000), env(L, [[0, 0], [.05, .3], [L, 0]])), 0, .5);
    return room(o, .04, .25, .45);
  }],
  'frost-heavy': [2, r => { const L = 2.4, o = buf(L); add(o, crack(r, .02, 600), 0, 1.3); add(o, thump(1, 85, 34, .35, r, .4), 0, 1); add(o, freeze(L, r, 50, 500, 3000), .03, 1.1); add(o, modal(L, 1300, ice.map(([m, a, d]) => [m, a, d * 1.8]), r), .04, .3); return room(o, .06, .28, .6); }],
  'frost-breath': [2, r => { const L = 1.05; return add(rush(L, r, [[0, 3000], [.15, 7000], [L, 4500]], 1.4, [[0, 0], [.12, 1], [.8, .9], [L, 0]], 'white'), freeze(L, r, 18, 2000, 5000), 0, .5); }],

  // ---------- Moon: silver light, bells far off ----------
  'moon-swell': [2, r => { const L = 1.1; return add(choir(L, [392, 587], r, [[0, 0], [.6, .8], [L, 0]], [[400, 1, 8], [800, .5, 9], [2600, .15, 12]]), shimmer(L, r, 1568, 6, [[0, 0], [.7, .6], [L, 0]]), 0, .7); }],
  'moon-fly': [3, r => { const L = .65; return add(shimmer(L, r, 1760, 8, [[0, 0], [.3, 1], [L, 0]]), rush(L, r, [[0, 2500], [.3, 5000], [L, 3000]], 3, [[0, 0], [.3, .35], [L, 0]], 'white'), 0, .6); }],
  'moon-hit': [3, r => {
    const L = 2, o = buf(L);
    add(o, bell(L, 784 + r.pm(8), r, 1.3), 0, .55);
    add(o, chimes(L, r, [[.04, 1568, .25], [.09, 2349, .2], [.15, 3136, .15]]), 0, 1);
    add(o, shimmer(L, r, 1176, 6, [[0, 0], [.08, .7], [L, 0]]), 0, .5);
    return room(o, .06, .3, .6);
  }],
  'moon-heavy': [1, r => { const L = 2.5, o = buf(L); add(o, bell(L, 392, r, 1.6), 0, .7); add(o, thump(.8, 80, 40, .3, r, .1), 0, .6); add(o, shimmer(L, r, 784, 8, [[0, 0], [.1, 1], [L, 0]]), 0, .5); return room(o, .08, .3, .7); }],

  // ---------- the sea under a Water beast's voice ----------
  'water-roar': [2, r => { const L = 1.7; return wave(L, r, { lvl: [[0, 0], [.4, 1], [1.1, .8], [L, 0]], cut: [[0, 300], [.45, 1400], [L, 400]], bub: [[0, 20], [.4, 120], [L, 10]] }); }],
  'water-strike': [2, r => { const L = .5; return add(wave(L, r, { lvl: [[0, 0], [.06, 1], [L, 0]], cut: [[0, 2400], [L, 700]], bub: 150, hiss: .7 }), rush(L, r, [[0, 2000], [L, 700]], 1.1, [[0, 0], [.05, .6], [L, 0]]), 0, .4); }],
  'water-hurt': [2, r => { const L = .4; return add(drops(L, r, [[0, 120], [L, 10]]), wave(L, r, { lvl: [[0, 0], [.02, .6], [L, 0]], cut: 1600, bub: 40 }), 0, .7); }],
  'water-die': [2, r => { const L = 1.6; return add(bubbles(L, r, [[0, 90], [.8, 30], [L, 2]], 200, 900, { long: 1.6 }), wave(L, r, { lvl: [[0, 1], [L, 0]], cut: [[0, 1200], [L, 150]], bub: 20, hiss: .2 }), 0, .6); }],
  'water-call': [2, r => { const L = .65; return bubbles(L, r, [[0, 10], [.25, 60], [L, 5]], 300, 1400); }],
  'water-land': [2, r => { const L = .8, o = buf(L); add(o, wave(L, r, { lvl: [[0, 0], [.02, 1], [L, 0]], cut: [[0, 3000], [L, 500]], bub: [[0, 200], [L, 5]], hiss: .8 }), 0, .8); add(o, drops(L, r, [[0, 0], [.1, 60], [L, 0]]), .05, .6); return o; }],
};
