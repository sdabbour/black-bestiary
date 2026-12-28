// The Sky family (the Cloud Stair): gale, storm, stone and star. High and open: wind, lightning, falling stone and starlight.
import { thump, rush, crack, rumble, thunder, zap, rubble, sparkle, chimes, shimmer, room, lerp, buf, add, mul, noise, osc, filt, lp, hp, bp, peak, modal, pops, env, decay, wander } from './kit.mjs';

// wind that howls: a gust with a whistle riding on it
function gust(len, r, lvl, f, howl = .25) { const g = rush(len, r, f, .7, lvl); add(g, mul(bp(noise(len, r), [[0, 700], [len * .5, 1400], [len, 900]], 14), env(len, lvl)), 0, howl * 3); return add(g, rush(len, r, f, 2.2, lvl, 'white'), 0, .25); }
// feathers: quick soft beats of a wing
const flutter = (len, r, n, gap) => { const o = buf(len); for (let i = 0; i < n; i++) add(o, rush(gap * .9, r, [[0, 300], [gap * .45, 900], [gap * .9, 400]], 1, [[0, 0], [gap * .3, 1], [gap * .9, 0]]), i * gap, lerp(.6, 1, r())); return o; };

export const AIR = {
  // ---------- Gale: a great gust ----------
  'gale-swell': [2, r => { const L = .8; return gust(L, r, [[0, 0], [.6, 1], [L, 0]], [[0, 300], [.6, 1500], [L, 800]]); }],
  'gale-fly': [3, r => { const L = .65; return gust(L, r, [[0, 0], [.32, 1], [L, 0]], [[0, 500], [.32, 2200], [L, 800]], .35); }],
  'gale-hit': [3, r => {
    const L = 1.5, o = buf(L);
    add(o, thump(.5, 100, 45, .14, r, .15), 0, .8);
    add(o, gust(L, r, [[0, 0], [.03, 1], [.35, .5], [L, 0]], [[0, 2500], [.4, 900], [L, 400]], .3), 0, 1);
    add(o, flutter(L, r, 5, .07), .05, .4);
    return room(o, .06, .25, .5);
  }],
  'gale-heavy': [2, r => { const L = 2.2, o = buf(L); add(o, thump(1, 75, 30, .35, r, .2), 0, 1); add(o, gust(L, r, [[0, 0], [.06, 1], [1, .5], [L, 0]], [[0, 1800], [L, 250]], .45), 0, 1.1); return room(o, .08, .3, .65); }],
  'gale-breath': [2, r => { const L = 1.05; return gust(L, r, [[0, 0], [.12, 1], [.85, .9], [L, 0]], [[0, 900], [.15, 2600], [L, 1300]], .4); }],

  // ---------- Storm: lightning and thunder ----------
  'storm-swell': [2, r => { const L = .75; return add(pops(L, [[0, 20], [.6, 600], [L, 50]], r, { lo: 2000, hi: 9000, dmax: .0015 }), zap(L, r, 110, [[0, 0], [.55, .35], [L, 0]]), 0, .6); }],
  'storm-fly': [3, r => { const L = .5; return add(zap(L, r, 118 + r.pm(8), [[0, 0], [.05, 1], [.4, .8], [L, 0]]), rush(L, r, [[0, 1500], [.25, 5000], [L, 2000]], 2, [[0, 0], [.25, .5], [L, 0]], 'white'), 0, .5); }],
  'storm-hit': [3, r => { const L = 2, o = thunder(L, r, { boom: 1.1, roll: [[0, 0], [.03, 1], [.3, .5], [L, 0]] }); add(o, thump(.6, 90, 38, .18, r, .1), 0, 1); add(o, zap(.25, r, 120, [[0, 1], [.25, 0]]), 0, .4); return room(o, .06, .28, .55); }],
  'storm-heavy': [2, r => { const L = 3, o = thunder(L, r, { boom: 1.6, roll: [[0, 0], [.05, 1], [.6, .7], [1.4, .45], [L, 0]] }); add(o, thump(1.2, 70, 26, .5, r, .2), 0, 1.1); return room(o, .1, .3, .8); }],

  // ---------- Stone: a falling boulder ----------
  'stone-swell': [2, r => { const L = .8; return add(rumble(L, r, [[0, 0], [.6, 1], [L, 0]], 160), rubble(L, r, 60), 0, .6); }],
  'stone-fly': [3, r => { const L = .6; return add(rush(L, r, [[0, 150], [.3, 600], [L, 200]], .9, [[0, 0], [.3, 1], [L, 0]], 'brown'), rush(L, r, [[0, 400], [.3, 1200], [L, 500]], 1.3, [[0, 0], [.3, .5], [L, 0]]), 0, .6); }],
  'stone-hit': [3, r => {
    const L = 1.7, o = buf(L);
    add(o, thump(.8, 105, 34, .22, r, .5), 0, 1.3);
    add(o, crack(r, .012, 600), 0, .8);
    add(o, rubble(L, r, 220), .02, 1);
    add(o, rumble(L, r, [[0, 0], [.03, 1], [L, 0]], 140), 0, .8);
    return room(o, .05, .25, .45);
  }],
  'stone-heavy': [2, r => { const L = 2.4, o = buf(L); add(o, thump(1.3, 75, 25, .5, r, .7), 0, 1.4); add(o, rubble(L, r, 400), .03, 1.2); add(o, rumble(L, r, [[0, 0], [.05, 1], [L, 0]], 110), 0, 1.1); return room(o, .08, .3, .65); }],

  // ---------- Star: a burst of starlight ----------
  'star-swell': [2, r => { const L = .9; return add(sparkle(L, r, 14, 1200, 4400), shimmer(L, r, 2093, 6, [[0, 0], [.6, .6], [L, 0]]), 0, .6); }],
  'star-fly': [3, r => { const L = .6; return add(sparkle(L, r, 10, 4000, 2000, false), rush(L, r, [[0, 3000], [.3, 7000], [L, 3500]], 3, [[0, 0], [.3, .5], [L, 0]], 'white'), 0, .5); }],
  'star-hit': [3, r => {
    const L = 2, o = buf(L);
    add(o, thump(.5, 110, 50, .12, r, .1), 0, .7);
    add(o, sparkle(L, r, 22, 1300, 5200), 0, 1);
    add(o, chimes(L, r, [[0, 1047, .35], [.02, 1568, .3], [.05, 2093, .25]], 1.4), 0, .8);
    add(o, shimmer(L, r, 2637, 6, [[0, 0], [.05, .7], [L, 0]]), 0, .4);
    return room(o, .06, .3, .6);
  }],
  'star-heavy': [2, r => { const L = 2.6, o = buf(L); add(o, thump(1, 80, 32, .35, r, .2), 0, 1); add(o, sparkle(L, r, 40, 800, 6000), 0, 1.1); add(o, chimes(L, r, [[0, 523, .4], [.03, 784, .35], [.06, 1047, .3], [.1, 1568, .25]], 2), 0, .8); return room(o, .08, .3, .75); }],

  // ---------- the wind under a Sky beast's voice ----------
  'air-roar': [2, r => { const L = 1.7; return add(gust(L, r, [[0, 0], [.4, 1], [1.1, .8], [L, 0]], [[0, 300], [.45, 1500], [L, 500]], .3), flutter(L, r, 6, .12), .2, .35); }],
  'air-strike': [2, r => { const L = .5; return gust(L, r, [[0, 0], [.06, 1], [L, 0]], [[0, 2600], [L, 700]], .2); }],
  'air-hurt': [2, r => { const L = .38; return add(flutter(L, r, 3, .08), rush(L, r, [[0, 1800], [L, 600]], 1, [[0, .6], [L, 0]]), 0, .7); }],
  'air-die': [2, r => { const L = 1.6; return gust(L, r, [[0, 1], [.5, .6], [L, 0]], [[0, 1400], [L, 200]], .4); }],
  'air-call': [2, r => { const L = .65; return gust(L, r, [[0, 0], [.25, .5], [L, 0]], [[0, 700], [.25, 1300], [L, 800]], .5); }],
  'air-land': [2, r => { const L = .8, o = buf(L); add(o, gust(L, r, [[0, 0], [.02, 1], [L, 0]], [[0, 2400], [L, 500]], .2), 0, .8); add(o, flutter(L, r, 4, .06), 0, .5); return o; }],
};
