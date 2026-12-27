// The Wild family (the Elderwood): root, thorn, venom and spore. Old wood, living green, a hiss in the grass, a bloom of light.
// Venom is a hiss and a fizz, never anything wet or sickening.
import { thump, rush, crack, rumble, bubbles, creak, rustle, snaps, earth, chimes, sparkle, shimmer, room, lerp, buf, add, mul, noise, osc, filt, lp, hp, bp, peak, modal, pops, env, decay, wander } from './kit.mjs';

// a whip of green wood cutting the air and cracking at the end
function lash(len, r, at, v = 1) { const o = buf(len); add(o, rush(Math.min(len, at + .05), r, [[0, 600], [at, 4500]], 2.5, [[0, 0], [at * .8, .6], [at, 1], [at + .05, 0]], 'white'), 0, .6 * v); add(o, crack(r, .003, 2000), at, 1.1 * v); add(o, modal(.2, 1300 + r.pm(200), [[1, 1, .05], [2.4, .4, .02]], r), at, .3 * v); return o; }
// a hiss, like a great snake or a breath through the teeth
const hiss = (len, r, lvl, f = 5200) => mul(filt(noise(len, r), 'bp', f, .9), env(len, lvl));
// a soft puff of a cloud
const puff = (len, r, f = 700) => mul(lp(noise(len, r, 'pink'), [[0, f * 2], [len, f * .5]]), decay(len, .015, len * .25));

export const WOOD = {
  // ---------- Root: the old tree waking ----------
  'root-swell': [2, r => { const L = .85; return add(creak(L, r, [[0, 18], [.6, 45], [L, 25]], [[0, 0], [.55, 1], [L, 0]]), rumble(L, r, [[0, 0], [.6, 1], [L, 0]], 140), 0, .7); }],
  'root-fly': [3, r => { const L = .65; return add(rustle(L, r, [[0, 60], [.32, 500], [L, 60]], [[0, .3], [.32, 1], [L, .3]]), rush(L, r, [[0, 300], [.32, 1100], [L, 400]], .9, [[0, 0], [.33, .6], [L, 0]]), 0, .7); }],
  'root-hit': [3, r => {
    const L = 1.7, o = buf(L);
    add(o, thump(.7, 95, 38, .2, r, .3), 0, 1.1);
    add(o, earth(L, r, [[0, 0], [.03, 1], [.5, .3], [L, 0]]), 0, .9);
    add(o, snaps(L, r, 7, .6, [350, 900]), .03, .8);
    add(o, creak(L, r, [[0, 60], [L, 12]], [[0, 0], [.15, .8], [L, 0]]), .1, .5);
    return room(o, .05, .25, .45);
  }],
  'root-heavy': [2, r => { const L = 2.3, o = buf(L); add(o, thump(1.2, 70, 28, .45, r, .5), 0, 1.2); add(o, earth(L, r, [[0, 0], [.05, 1], [1, .3], [L, 0]]), 0, 1); add(o, snaps(L, r, 14, 1, [250, 700]), .04, .9); return room(o, .07, .3, .6); }],

  // ---------- Thorn: green whips and barbs ----------
  'thorn-swell': [2, r => { const L = .7; return add(rustle(L, r, [[0, 30], [.5, 300], [L, 40]], [[0, .2], [.5, 1], [L, .2]]), snaps(L, r, 4, .5, [1200, 2400], .5), .1, .7); }],
  'thorn-fly': [3, r => { const L = .5, o = buf(L); for (let i = 0; i < 3; i++) add(o, mul(osc(.3, [[0, 3200 + i * 300], [.3, 2200 + i * 200]], 'sine', r), env(.3, [[0, 0], [.12, .25], [.3, 0]])), i * .07, 1); return add(o, rush(L, r, [[0, 1500], [.25, 6000], [L, 2500]], 2.4, [[0, 0], [.25, .7], [L, 0]], 'white'), 0, .8); }],
  'thorn-hit': [3, r => {
    const L = 1.3, o = buf(L);
    add(o, lash(L, r, .03), 0, 1); add(o, lash(L, r, .11, .7), 0, 1);
    add(o, thump(.4, 140, 70, .08, r, .2), .03, .6);
    add(o, snaps(L, r, 10, .4, [900, 2200], .6), .05, .8);
    add(o, rustle(L, r, [[0, 300], [L, 10]], [[0, 1], [L, 0]]), .04, .4);
    return room(o, .03, .2, .35);
  }],
  'thorn-heavy': [2, r => { const L = 1.8, o = buf(L); for (const [t, v] of [[.02, 1], [.09, .8], [.17, .7], [.26, .6]]) add(o, lash(L, r, t, v), 0, 1); add(o, thump(.8, 100, 40, .25, r, .3), .02, .9); add(o, snaps(L, r, 18, .8, [600, 2000], .7), .04, .8); return room(o, .05, .25, .5); }],

  // ---------- Venom: a hiss, and a fizz that stays ----------
  'venom-swell': [2, r => { const L = .75; return add(hiss(L, r, [[0, 0], [.55, .8], [L, 0]], 4800), bubbles(L, r, [[0, 10], [.55, 140], [L, 20]], 900, 3200, { rise: 1.4 }), 0, .5); }],
  'venom-fly': [3, r => { const L = .6; return add(hiss(L, r, [[0, 0], [.3, 1], [L, 0]], 5500), rush(L, r, [[0, 800], [.3, 2600], [L, 1100]], 1.4, [[0, 0], [.3, .6], [L, 0]]), 0, .7); }],
  'venom-hit': [3, r => {
    const L = 1.5, o = buf(L);
    add(o, thump(.4, 120, 60, .09, r, .3), 0, .8);
    add(o, hiss(L, r, [[0, 0], [.02, 1], [.25, .4], [L, 0]], 4400), 0, .9);
    add(o, bubbles(L, r, [[0, 500], [.4, 120], [L, 6]], 700, 3000, { rise: 1.6 }), .02, .7);
    add(o, modal(L, 233 + r.pm(5), [[1, 1, .5], [2.01, .4, .3], [3.03, .2, .2]], r), 0, .25);
    return room(o, .04, .22, .4);
  }],
  'venom-heavy': [2, r => { const L = 2, o = buf(L); add(o, thump(.8, 90, 40, .25, r, .3), 0, 1); add(o, hiss(L, r, [[0, 0], [.04, 1], [L, 0]], 3800), 0, 1); add(o, bubbles(L, r, [[0, 700], [L, 4]], 500, 2500, { rise: 1.6 }), .02, .8); return room(o, .06, .25, .5); }],
  'poison': [2, r => { const L = .55; return add(hiss(L, r, [[0, 0], [.03, .6], [L, 0]], 4600), bubbles(L, r, [[0, 220], [L, 10]], 800, 3000, { rise: 1.5 }), 0, .8); }],

  // ---------- Spore: a bloom of glowing dust ----------
  'spore-swell': [2, r => { const L = .8, o = buf(L); for (let i = 0; i < 4; i++) add(o, puff(.25, r, 600 + i * 120), .1 + i * .13, .5 + i * .12); return add(o, sparkle(L, r, 10, 1400, 3200), .15, .5); }],
  'spore-fly': [3, r => { const L = .65; return add(rush(L, r, [[0, 500], [.3, 1500], [L, 700]], .8, [[0, 0], [.3, .7], [L, 0]]), pops(L, [[0, 10], [.3, 80], [L, 10]], r, { lo: 2500, hi: 6500, tone: 1, dmax: .04, skew: 2.4 }), 0, .45); }],
  'spore-hit': [3, r => {
    const L = 1.7, o = buf(L);
    for (let i = 0; i < 5; i++) add(o, puff(.4, r, 500 + r() * 400), i * .045 + r() * .02, 1 - i * .1);
    add(o, thump(.5, 100, 50, .12, r, .05), 0, .6);
    add(o, sparkle(L, r, 16, 1600, 4200), .05, .7);
    add(o, mul(filt(noise(L, r), 'hp', 3500), env(L, [[0, 0], [.1, .25], [L, 0]])), 0, .5);
    return room(o, .06, .3, .55);
  }],
  'spore-heavy': [1, r => { const L = 2.2, o = buf(L); for (let i = 0; i < 9; i++) add(o, puff(.5, r, 350 + r() * 400), i * .05, 1); add(o, thump(.9, 80, 34, .3, r, .1), 0, .9); add(o, sparkle(L, r, 26, 1200, 4800), .08, .8); return room(o, .08, .3, .65); }],

  // ---------- the forest under a Wild beast's voice ----------
  'wood-roar': [2, r => { const L = 1.7, o = rustle(L, r, [[0, 50], [.4, 600], [1.1, 400], [L, 30]], [[0, .2], [.4, 1], [L, .1]]); add(o, creak(L, r, [[0, 20], [.5, 50], [L, 15]], [[0, 0], [.4, .7], [L, 0]]), 0, .7); return add(o, rumble(L, r, [[0, 0], [.4, 1], [L, 0]], 150), 0, .5); }],
  'wood-strike': [2, r => { const L = .5; return add(rustle(L, r, [[0, 800], [L, 40]], [[0, 1], [L, 0]]), snaps(L, r, 3, .12, [700, 1600], .8), 0, .9); }],
  'wood-hurt': [2, r => { const L = .38; return add(snaps(L, r, 2, .05, [800, 1500]), rustle(L, r, [[0, 400], [L, 20]], [[0, .7], [L, 0]]), 0, .8); }],
  'wood-die': [2, r => { const L = 1.6; return add(creak(L, r, [[0, 40], [L, 8]], [[0, .8], [.6, .5], [L, 0]]), rustle(L, r, [[0, 300], [L, 10]], [[0, .8], [L, 0]]), 0, .8); }],
  'wood-call': [2, r => { const L = .65; return rustle(L, r, [[0, 30], [.25, 250], [L, 20]], [[0, .3], [.25, .8], [L, 0]]); }],
  'wood-land': [2, r => { const L = .8, o = buf(L); add(o, earth(L, r, [[0, 0], [.02, 1], [L, 0]]), 0, .8); add(o, snaps(L, r, 4, .15, [500, 1300]), 0, .7); add(o, rustle(L, r, [[0, 500], [L, 10]], [[0, 1], [L, 0]]), 0, .5); return o; }],
};
