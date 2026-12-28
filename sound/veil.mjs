// The Dream family (the Dream Palace): shadow, dream, echo and mirror. Soft and strange: things that arrive backwards, ring twice, or shine.
// Mysterious and lovely, never eerie.
import { thump, rush, crack, rumble, echoes, swellIn, shimmer, sparkle, chimes, bell, choir, room, lerp, buf, add, mul, noise, osc, filt, lp, hp, bp, peak, modal, pops, env, decay, wander, rev } from './kit.mjs';

// a sweep of dark cloth through the air
const cloak = (len, r, lvl, f) => add(rush(len, r, f, .6, lvl), rush(len, r, f, 1.8, lvl, 'brown'), 0, .5);
// soft knock that rings like a small bowl
const knock = (len, r, f) => { const o = buf(len); add(o, thump(.3, f * .3, f * .2, .05, r, .2), 0, .7); add(o, modal(len, f, [[1, 1, .4], [2.71, .35, .25], [5.1, .1, .12]], r), 0, .5); return o; };
// a glint: a bright sweep up and its reflection sweeping down
const glint = (len, r, f, k = 1.6) => { const o = buf(len); for (const [a, b] of [[f, f * k], [f * k, f]]) add(o, mul(osc(len, [[0, a], [len * .5, b]], 'sine', r), env(len, [[0, 0], [len * .1, .25], [len, 0]])), 0, 1); return o; };

export const VEIL = {
  // ---------- Shadow: darkness that sweeps in and swallows sound ----------
  'shadow-swell': [2, r => { const L = .8; return swellIn(mul(cloak(L, r, [[0, 1], [L, 0]], [[0, 900], [L, 200]]), decay(L, .01, .25))); }],
  'shadow-fly': [3, r => { const L = .65; return cloak(L, r, [[0, 0], [.35, 1], [L, 0]], [[0, 200], [.35, 900], [L, 250]]); }],
  'shadow-hit': [3, r => {
    const L = 1.6, o = buf(L), pre = swellIn(mul(cloak(.35, r, [[0, 1], [.35, 0]], [[0, 1200], [.35, 300]]), decay(.35, .005, .12)));
    add(o, pre, 0, .8);
    add(o, thump(.8, 85, 32, .25, r, .05), .33, 1.2);
    add(o, mul(lp(noise(L, r, 'pink'), [[0, 600], [L, 120]]), env(L, [[0, 0], [.35, 0], [.38, 1], [L, 0]])), 0, .8);
    return room(o, .07, .3, .6);
  }],
  'shadow-heavy': [2, r => { const L = 2.3, o = buf(L); add(o, swellIn(mul(cloak(.6, r, [[0, 1], [.6, 0]], [[0, 1500], [.6, 200]]), decay(.6, .005, .2))), 0, 1); add(o, thump(1.2, 70, 26, .45, r, .05), .58, 1.3); add(o, rumble(L, r, [[0, 0], [.6, 0], [.65, 1], [L, 0]], 90), 0, 1); return room(o, .1, .3, .8); }],

  // ---------- Dream: a soft sleepy bloom ----------
  'dream-swell': [2, r => { const L = 1; return add(chimes(L, r, [[0, 1319, .2], [.12, 1760, .18], [.24, 2217, .16], [.36, 2637, .14]], 1.1), shimmer(L, r, 659, 6, [[0, 0], [.6, .7], [L, 0]]), 0, .6); }],
  'dream-fly': [3, r => { const L = .65; return add(shimmer(L, r, 880, 8, [[0, 0], [.32, 1], [L, 0]]), rush(L, r, [[0, 700], [.32, 1800], [L, 900]], 1.2, [[0, 0], [.32, .5], [L, 0]]), 0, .6); }],
  'dream-hit': [3, r => {
    const L = 2, o = buf(L);
    add(o, thump(.6, 80, 40, .2, r, .02), 0, .7);
    add(o, choir(L, [220, 330, 440], r, [[0, 0], [.08, .6], [L, 0]], [[400, 1, 8], [800, .5, 9], [2600, .12, 12]]), 0, .7);
    add(o, chimes(L, r, [[.02, 1760, .25], [.1, 1319, .22], [.18, 1109, .2], [.26, 880, .18]], 1.3), 0, .9);
    return room(o, .08, .35, .7);
  }],
  'dream-heavy': [1, r => { const L = 2.6, o = buf(L); add(o, thump(1, 65, 30, .4, r, .02), 0, .9); add(o, choir(L, [165, 247, 330, 494], r, [[0, 0], [.15, .8], [L, 0]], [[400, 1, 8], [800, .5, 9], [2600, .12, 12]]), 0, .8); add(o, shimmer(L, r, 660, 8, [[0, 0], [.2, .8], [L, 0]]), 0, .6); return room(o, .1, .35, .9); }],

  // ---------- Echo: a sound that comes back, and back ----------
  'echo-swell': [2, r => echoes(knock(.4, r, 1046), .11, .55, 4)],
  'echo-fly': [3, r => { const L = .5; return echoes(rush(L, r, [[0, 600], [.25, 2200], [L, 800]], 1.4, [[0, 0], [.25, 1], [L, 0]]), .09, .45, 3, 3500); }],
  'echo-hit': [3, r => { const one = buf(.7); add(one, thump(.5, 110, 50, .12, r, .3), 0, 1); add(one, knock(.7, r, 784 + r.pm(20)), 0, .8); return room(echoes(one, .13, .55, 5, 3000), .05, .25, .5); }],
  'echo-heavy': [2, r => { const one = buf(1); add(one, thump(.9, 80, 32, .3, r, .4), 0, 1.2); add(one, knock(1, r, 523), 0, .9); return room(echoes(one, .17, .6, 6, 2200), .08, .3, .7); }],

  // ---------- Mirror: a flash of light turned back ----------
  'mirror-swell': [2, r => { const L = .8; return add(glint(L, r, 1400), shimmer(L, r, 2800, 5, [[0, 0], [.5, .5], [L, 0]]), 0, .6); }],
  'mirror-fly': [3, r => { const L = .55; return add(glint(L, r, 2000, 1.4), rush(L, r, [[0, 2500], [.27, 6000], [L, 3000]], 3, [[0, 0], [.27, .5], [L, 0]], 'white'), 0, .6); }],
  'mirror-hit': [3, r => {
    const L = 1.8, o = buf(L);
    add(o, crack(r, .004, 3000), 0, .8); add(o, thump(.5, 120, 55, .1, r, .2), 0, .7);
    add(o, glint(.6, r, 1760), 0, .9);
    add(o, modal(L, 2349 + r.pm(30), [[1, 1, .9], [1.003, .9, .9], [2.6, .3, .5], [4.2, .15, .3]], r), .01, .3);
    add(o, sparkle(L, r, 10, 3000, 6500), .03, .5);
    return room(o, .04, .25, .45);
  }],
  'mirror-heavy': [2, r => { const L = 2.3, o = buf(L); add(o, crack(r, .008, 2000), 0, 1); add(o, thump(.9, 90, 36, .3, r, .3), 0, 1); add(o, glint(1, r, 1200, 2), 0, .9); add(o, modal(L, 1568, [[1, 1, 1.4], [1.004, .9, 1.4], [2.6, .3, .8]], r), .02, .35); return room(o, .07, .28, .6); }],

  // ---------- shimmer and soft echo under a Dream beast's voice ----------
  'veil-roar': [2, r => { const L = 1.7, o = swellIn(mul(shimmer(L, r, 523, 8, [[0, 1], [L, 1]]), decay(L, .01, .45))); return add(o, shimmer(L, r, 784, 6, [[0, 0], [.4, .7], [L, 0]]), 0, .6); }],
  'veil-strike': [2, r => { const L = .5; return add(cloak(L, r, [[0, 0], [.08, 1], [L, 0]], [[0, 1600], [L, 400]]), glint(L, r, 1800, 1.3), 0, .4); }],
  'veil-hurt': [2, r => { const L = .4; return echoes(knock(.2, r, 1318), .07, .45, 2); }],
  'veil-die': [2, r => { const L = 1.6; return add(sparkle(L, r, 12, 2800, 600, false), shimmer(L, r, 440, 6, [[0, .8], [L, 0]]), 0, .7); }],
  'veil-call': [2, r => { const L = .7; return chimes(L, r, [[0, 1568, .25], [.1, 1976, .2], [.2, 2349, .16]], .9); }],
  'veil-land': [2, r => { const L = .8, o = buf(L); add(o, glint(.4, r, 2200), 0, .6); add(o, sparkle(L, r, 8, 2500, 6000), 0, .5); add(o, cloak(L, r, [[0, 1], [L, 0]], [[0, 1500], [L, 300]]), 0, .4); return o; }],
};
