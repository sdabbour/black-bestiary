// The Spirit family (the Golden Barrows): fang, heart, hunt and dusk. Heroes asleep under gold: horns, bells, a great heart, an old gong.
// Grand and warm, never ghostly or grim.
import { thump, rush, crack, rumble, bell, chimes, horn, choir, heart, shimmer, sparkle, room, lerp, buf, add, mul, noise, osc, filt, lp, hp, bp, peak, modal, pops, env, decay, wander, rev } from './kit.mjs';

// the bright ring of gold struck once
const gold = (len, r, f) => modal(len, f, [[1, 1, .7], [2.32, .5, .5], [3.94, .3, .35], [5.6, .15, .25]], r, { spread: .003 });
// two hard edges meeting: a bite, a clash
const clash = (len, r, f = 2400) => { const o = buf(len); add(o, crack(r, .004, 1500), 0, 1.2); add(o, modal(len, f + r.pm(150), [[1, 1, .06], [1.7, .6, .04], [2.9, .3, .03]], r), 0, .5); return o; };
// a great old gong, swelling a moment after it is struck
const gong = (len, r, f, d = 2) => { const o = modal(len, f, [[1, 1, d], [1.48, .6, d * .8], [2.03, .45, d * .6], [2.74, .3, d * .45], [3.6, .2, d * .3], [4.9, .1, d * .2]], r, { spread: .006 }); return mul(o, env(len, [[0, .5], [.08, 1], [len, 1]])); };

export const SPIRIT = {
  // ---------- Fang: a strong, simple bite ----------
  'bone-swell': [2, r => { const L = .6, o = rush(L, r, [[0, 300], [.45, 1400], [L, 700]], .9, [[0, 0], [.45, .8], [L, 0]]); add(o, clash(.4, r, 2900), .45, .4); return o; }],
  'bone-fly': [3, r => { const L = .5; return add(rush(L, r, [[0, 500], [.28, 2800], [L, 900]], 1.6, [[0, 0], [.28, 1], [L, 0]]), rush(L, r, [[0, 250], [.3, 900], [L, 300]], 1, [[0, 0], [.3, .6], [L, 0]], 'brown'), 0, .8); }],
  'bone-hit': [3, r => {
    const L = 1.3, o = buf(L);
    add(o, clash(L, r), 0, 1); add(o, clash(L, r, 1900), .045, .6);
    add(o, thump(.6, 125, 42, .16, r, .3), 0, 1.2);
    add(o, gold(L, r, 1320 + r.pm(30)), .01, .18);
    return room(o, .035, .2, .35);
  }],
  'bone-heavy': [2, r => { const L = 1.9, o = buf(L); add(o, thump(1, 90, 30, .38, r, .6), 0, 1.3); add(o, clash(L, r, 1500), 0, 1); add(o, rumble(L, r, [[0, 1], [L, 0]], 120), 0, .7); add(o, gold(L, r, 880), .02, .2); return room(o, .06, .25, .5); }],

  // ---------- Heart: a hit that heals, a golden heartbeat ----------
  'blood-swell': [2, r => { const L = .9, o = heart(L, r, .02, .9); add(o, choir(L, [294, 440], r, [[0, 0], [.5, .5], [L, 0]]), 0, .5); return o; }],
  'blood-fly': [3, r => { const L = .6; return add(rush(L, r, [[0, 500], [.3, 1600], [L, 700]], 1.1, [[0, 0], [.3, .8], [L, 0]]), shimmer(L, r, 880, 6, [[0, 0], [.3, .6], [L, 0]]), 0, .6); }],
  'blood-hit': [3, r => {
    const L = 1.8, o = buf(L);
    add(o, thump(.6, 110, 45, .15, r, .3), 0, 1);
    add(o, heart(L, r, .02, 1), 0, .9);
    add(o, chimes(L, r, [[.18, 587, .3], [.26, 880, .3], [.34, 1175, .25], [.42, 1760, .2]], 1.2), 0, .8);
    add(o, gold(L, r, 1175), .01, .15);
    return room(o, .05, .25, .5);
  }],
  'blood-heavy': [2, r => { const L = 2.3, o = buf(L); add(o, thump(1, 80, 32, .35, r, .4), 0, 1.1); add(o, heart(L, r, .03, 1.3), 0, 1); add(o, heart(L, r, .7, .8), 0, .8); add(o, chimes(L, r, [[.2, 440, .3], [.3, 659, .3], [.4, 880, .3], [.5, 1319, .25]], 1.5), 0, .8); return room(o, .07, .28, .6); }],

  // ---------- Hunt: the hunting horn, and an arrow loosed ----------
  'hunger-swell': [2, r => { const L = .95; return horn(L, 196 + r.pm(1), r, [[0, 0], [.12, .7], [.6, 1], [L, 0]], 1600); }],
  'hunger-fly': [3, r => { const L = .5, w = mul(osc(L, [[0, 1500], [L, 900]], 'sine', r), env(L, [[0, 0], [.1, .2], [L, 0]])); return add(w, rush(L, r, [[0, 2500], [.2, 6000], [L, 2000]], 3, [[0, 0], [.2, 1], [L, 0]], 'white'), 0, .9); }],
  'hunger-hit': [3, r => {
    const L = 1.5, o = buf(L);
    add(o, crack(r, .005, 1500), 0, 1); add(o, thump(.6, 120, 40, .15, r, .3), 0, 1.1);
    add(o, modal(L, 180 + r.pm(5), [[1, 1, .25], [2.1, .4, .15]], r), 0, .4);
    add(o, horn(.7, 294, r, [[0, 0], [.03, 1], [.25, .5], [.7, 0]], 2400), .02, .5);
    return room(o, .04, .22, .4);
  }],
  'hunger-heavy': [2, r => { const L = 2, o = buf(L); add(o, thump(1, 85, 30, .4, r, .5), 0, 1.2); for (const [f, t] of [[196, 0], [294, .04], [392, .08]]) add(o, horn(1.2, f, r, [[0, 0], [.04, 1], [.5, .6], [1.2, 0]], 2600), t, .35); add(o, rumble(L, r, [[0, 1], [L, 0]], 120), 0, .6); return room(o, .07, .28, .6); }],

  // ---------- Dusk: an old gong, and a shell giving way ----------
  'rot-swell': [2, r => { const L = .9, g = gong(L, r, 110 + r.pm(2), 1.5); return add(rev(mul(g, env(L, [[0, 1], [L, 0]]))), rush(L, r, [[0, 200], [.7, 800], [L, 300]], .8, [[0, 0], [.7, .4], [L, 0]]), 0, .5); }],
  'rot-fly': [3, r => { const L = .6; return add(rush(L, r, [[0, 200], [.3, 900], [L, 300]], .8, [[0, 0], [.3, 1], [L, 0]]), rush(L, r, [[0, 600], [.3, 1800], [L, 700]], 2, [[0, 0], [.32, .4], [L, 0]]), 0, .6); }],
  'rot-hit': [3, r => {
    const L = 2, o = buf(L);
    add(o, thump(.6, 100, 42, .16, r, .2), 0, 1);
    add(o, gong(L, r, 98 + r.pm(3), 1.6), 0, .45);
    add(o, pops(.5, [[0, 700], [.3, 40]], r, { lo: 600, hi: 3500, dmax: .004 }), .01, .7);
    add(o, crack(r, .008, 900), .01, .7);
    return room(o, .06, .28, .55);
  }],
  'rot-heavy': [2, r => { const L = 2.7, o = buf(L); add(o, thump(1.2, 70, 28, .5, r, .4), 0, 1.2); add(o, gong(L, r, 65, 2.4), 0, .6); add(o, pops(.8, [[0, 900], [.6, 30]], r, { lo: 400, hi: 3000, dmax: .006 }), .02, .8); return room(o, .08, .3, .7); }],

  // ---------- gold and old horns under a Spirit beast's voice ----------
  'spirit-roar': [2, r => { const L = 1.7, o = horn(L, 98, r, [[0, 0], [.4, .8], [1.1, .7], [L, 0]], 1100); add(o, shimmer(L, r, 784, 6, [[0, 0], [.5, .7], [L, 0]]), 0, .6); return add(o, bell(L, 392, r, 1.2), .35, .25); }],
  'spirit-strike': [2, r => { const L = .5, o = rush(L, r, [[0, 2600], [L, 700]], 1.3, [[0, 0], [.06, .8], [L, 0]]); return add(o, gold(L, r, 1760), .05, .25); }],
  'spirit-hurt': [2, r => { const L = .4; return add(gold(L, r, 1320 + r.pm(40)), crack(r, .003, 2000), 0, .4); }],
  'spirit-die': [2, r => { const L = 1.6; return add(sparkle(L, r, 12, 700, 2800), shimmer(L, r, 587, 6, [[0, .8], [L, 0]]), 0, .7); }],
  'spirit-call': [2, r => { const L = .65; return chimes(L, r, [[0, 1175, .3], [.12, 1760, .22]], .8); }],
  'spirit-land': [2, r => { const L = .8, o = buf(L); add(o, gold(L, r, 1480 + r.pm(60)), 0, .35); add(o, crack(r, .004, 1600), 0, .6); add(o, sparkle(L, r, 6, 1800, 4000), .02, .4); return o; }],
};
