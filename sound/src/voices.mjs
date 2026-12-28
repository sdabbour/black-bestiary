// The beasts' voices, cut from real animals recorded in the wild (sound/src/SOURCES.md says where each came from: all public domain or CC0).
// Every beast body is matched to one of these voices in src/samples.js (VOICE), at its own pitch. The storied ones borrow from the real:
// a dragon is an alligator's bellow slowed down under a grizzly's roar, a lion is a house cat's growl slowed until it is huge, and so on.
// Each voice has five moods: roar (meeting you), call, strike (attacking), hurt and die. Idle and bow reuse the call, softer.
// A cut is [file, start, length, rate]; it is cleaned of background, trimmed to the call, and faded. A cut can also be a function, for layered voices.
import fs from 'fs'; import { load } from './scan.mjs'; import { clean } from './clean.mjs';
import { SR, N, buf, add, gain, hp, lp, bp, peak, speed, room, drive, mul, env, noise, filt, wander } from './dsp.mjs';
const RAW = new URL('raw/', import.meta.url).pathname, cache = {};
const src = f => cache[f] ||= (() => { const x = load(RAW + f), o = clean(x); return o; })();
const peakOf = x => { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); return p; };
// the call alone: a little before it, its tail let ring, then cut where it falls 42 dB under its loudest
function cut(f, at, len, rate = 1, o = {}) {
  const x = src(f), a = Math.max(0, Math.round((at - .05) * SR)), b = Math.min(x.length, Math.round((at + len + (o.tail ?? .25)) * SR));
  let y = x.slice(a, b); y = hp(y, o.hp || 70); if (o.lp) y = lp(y, o.lp);
  const pk = peakOf(y), th = pk * Math.pow(10, -42 / 20); let e = y.length - 1; while (e > 0 && Math.abs(y[e]) < th) e--;
  y = y.slice(0, Math.min(y.length, e + Math.round(.03 * SR))); if (rate !== 1) y = speed(y, rate);
  const fi = Math.round(.006 * SR), fo = Math.min(y.length >> 1, Math.round(.08 * SR));
  for (let i = 0; i < fi && i < y.length; i++) y[i] *= i / fi; for (let i = 0; i < fo; i++) y[y.length - 1 - i] *= i / fo;
  return gain(y, 1 / (pk || 1));
}
const take = (c, r) => typeof c === 'function' ? c(r) : cut(...c);
// pitch that sinks as the voice goes: a dying call
function sink(x, from = 1, to = .7) { const o = []; let p = 0; while (p < x.length - 1) { const k = p / x.length, j = p | 0, f = p - j; o.push(x[j] * (1 - f) + x[j + 1] * f); p += from + (to - from) * k; } return mul(Float32Array.from(o), [[0, 1], [o.length / SR * .6, .8], [o.length / SR, 0]]); }
// several voices at once, at their own offsets and loudness
function layer(...parts) { const len = Math.max(...parts.map(([x, at = 0]) => x.length / SR + at)), o = buf(len); for (const [x, at = 0, g = 1] of parts) add(o, x, at, g); return o; }
// a hiss made here rather than cut: the one recorded alligator hiss has birds singing over it
function hiss(len, r, lo = 2400, hi = 5200) { const x = noise(len, r, 'pink'), w = wander(len, r, 7, lo, hi), o = new Float32Array(x.length); let a = 0, b = 0, c = 0; for (let i = 0; i < x.length; i++) { const f = 2 * Math.sin(Math.PI * w[i] / SR), q = .9; a += f * c; b = x[i] - a - q * c; c += f * b; o[i] = c; } return mul(hp(o, 1200), [[0, 0], [.04, 1], [len * .6, .8], [len, 0]]); }
const shorten = (x, s) => { const y = x.slice(0, Math.min(x.length, Math.round(s * SR))), fo = Math.min(y.length >> 1, Math.round(.07 * SR)); for (let i = 0; i < fo; i++) y[y.length - 1 - i] *= i / fo; return y; };

const GRIZ = 'yell/grizzlysounds-2.mp3', GRIZ1 = 'yell/grizzlysounds-1.mp3', CATGROWL = 'bsb/0658.mp3', CATFIGHT = 'bsb/0817.mp3', GATOR = 'fws/27alligator2bellow.ogg', RATTLE = 'fws/Rattlesnake.ogg';
export const VOICES = {
  wolf: {
    roar: [['yell/wolves-3.mp3', 49.92, 3.0], ['yell/wolves-2.mp3', 42.54, 2.1], ['yell/wolves-2.mp3', 15.91, 2.4]],
    call: [['yell/wolves-2.mp3', 13.45, 1.1], ['nps/coyote-chase.mp3', .48, 1.67, .85], ['yell/wolves-2.mp3', 39.70, 1.76]],
    // one deep bark over a snarl
    strike: [r => layer([cut('bsb/1060.mp3', 27.56, .2, .7, { tail: .08 })], [cut(CATGROWL, 41.59, .7, .72), .03, .7]), r => layer([cut('bsb/1060.mp3', 11.42, .27, .68, { tail: .08 })], [cut(CATGROWL, 10.96, .7, .72), .03, .7]), r => layer([cut('bsb/1060.mp3', 2.89, .19, .7, { tail: .08 })], [cut(CATGROWL, 14.67, .7, .72), .03, .7])],
    hurt: [['yell/coyote-1.mp3', 39.10, .4, .9, { hp: 180 }], ['yell/coyote-1.mp3', 29.62, .35, .9, { hp: 180 }]]
  },
  fox: {
    roar: [['cm/Fennec_Singing.ogg', 12.81, 1.11], ['cm/Fennec_Singing.ogg', 4.56, 1.08], ['yell/redfox-1.mp3', .68, .61]],
    call: [['yell/redfox-1.mp3', .68, .61], ['yell/redfox-1.mp3', 7.65, .46], ['cm/Fennec_Singing.ogg', 21.15, .9]],
    strike: [['yell/redfox-1.mp3', 2.40, .33], ['yell/redfox-1.mp3', 4.26, .39], ['yell/redfox-1.mp3', 7.65, .46, 1.05]],
    hurt: [['cm/Fennec_Singing.ogg', 9.09, .34], ['cm/Fennec_Singing.ogg', .78, .41]]
  },
  cat: {
    roar: [[CATFIGHT, 25.82, 2.2], [CATFIGHT, 45.13, 1.95], [CATFIGHT, 37.10, 2.07]],
    call: [['bsb/0903.mp3', 16.78, 1.14], ['bsb/0098.mp3', 2.19, .6], ['bsb/0903.mp3', .11, 1.41]],
    strike: [[CATGROWL, 41.59, 1.0], [CATGROWL, 10.96, 1.0], [CATGROWL, 14.67, 1.0]],
    hurt: [['bsb/0372.mp3', 1.40, .37, .85], ['bsb/0372.mp3', 8.71, .4, .85]]
  },
  // lions, the sphinx, the manticore and the chimera: a house cat's growl, slowed until it is huge, with a bear's chest under it
  bigcat: {
    roar: [r => layer([cut(CATGROWL, 44.09, 2.85, .55)], [cut(GRIZ, 54.28, 2.4, .85), .1, .45]), r => layer([cut(CATFIGHT, 25.82, 2.2, .5)], [cut(GRIZ, 25.86, 2.2, .85), 0, .4]), r => layer([cut(CATGROWL, 34.68, 2.45, .55)], [cut(GRIZ, 5.78, 2.1, .85), .15, .4])],
    call: [[CATGROWL, 31.48, 2.09, .6], [CATGROWL, 48.50, 1.68, .6], [CATGROWL, 16.67, 1.78, .6]],
    strike: [r => layer([cut(GRIZ1, 22.75, .35, .85)], [cut(CATGROWL, 41.59, .8, .6), .02, .6]), r => layer([cut(GRIZ1, 3.18, .4, .85)], [cut(CATGROWL, 10.96, .8, .6), .02, .6]), r => layer([cut(GRIZ1, 5.08, .4, .85)], [cut(CATGROWL, 14.67, .8, .6), .02, .6])],
    hurt: [[CATFIGHT, 45.13, .5, .7], [CATGROWL, 52.28, .6, .7]]
  },
  bear: {
    roar: [[GRIZ, 54.28, 3.0], [GRIZ, 25.86, 2.5], [GRIZ, 5.78, 2.17]],
    call: [[GRIZ, 13.09, 1.1], [GRIZ, 38.68, 1.54], [GRIZ, 20.70, .8]],
    strike: [[GRIZ1, 22.75, .35], [GRIZ1, 3.18, .4], [GRIZ1, 28.02, .3]],
    hurt: [['nps/bearcubs.mp3', 3.10, .7, .8], [GRIZ, 75.13, .3]]
  },
  elk: {
    roar: [['yell/elk-7.mp3', 3.48, 2.13], ['yell/elk-7.mp3', 6.77, 2.11], ['yell/elk-1.mp3', 2.87, 2.92]],
    call: [['yell/elk-7.mp3', .23, 1.84], ['nps/elk.mp3', 1.59, 2.21], ['bsb/3616.mp3', 42.35, 2.42]],
    strike: [['nps/elk.mp3', 5.84, .67], ['bsb/3616.mp3', 57.48, .41], ['nps/elk.mp3', 17.95, .9]],
    hurt: [['bsb/3616.mp3', 72.28, .8, 1.1], ['nps/elk.mp3', 16.66, .72, 1.05]]
  },
  horse: {
    roar: [['bsb/0511.mp3', .04, 2.44], ['bsb/0511.mp3', 4.97, 1.56], ['bsb/0511.mp3', 8.18, 1.62]],
    call: [['bsb/0460.mp3', .36, 1.34], ['bsb/0511.mp3', 4.97, 1.0], ['bsb/0511.mp3', 8.18, 1.0, .95]],
    strike: [['bsb/0860.mp3', 2.93, .5], ['bsb/0860.mp3', 5.28, .53], ['bsb/0860.mp3', .26, .47]],
    hurt: [r => shorten(cut('bsb/0460.mp3', .36, 1.34, 1.1), .55), ['bsb/0860.mp3', 1.04, .37]]
  },
  // a mountain ram: goats bleating low, and the crack of horns
  ram: {
    roar: [['bsb/1377.mp3', .22, 1.99, .8], ['bsb/1377.mp3', 2.52, 1.69, .8], ['bsb/1377.mp3', 10.58, 1.11, .78]],
    call: [['bsb/0880.mp3', 10.33, .9, .8], ['bsb/0880.mp3', 8.14, .56, .8], ['bsb/0880.mp3', 6.57, .71, .8]],
    strike: [['nps/bighorn-ram.mp3', 4.76, .9], r => layer([cut('nps/bighorn-ram.mp3', 4.76, .9, .9)], [cut('bsb/1377.mp3', 9.11, .56, .8), .15, .5]), ['nps/bighorn-ram.mp3', 4.76, .9, 1.12]],
    hurt: [['bsb/0880.mp3', 3.17, .8], ['bsb/0880.mp3', 4.95, .66]]
  },
  // bison: the minotaur at its own pitch, boars faster
  bison: {
    roar: [['yell/bison-2.mp3', .87, 2.1], ['yell/bison-3.mp3', 26.09, 2.02], ['yell/bison-3.mp3', 23.03, 1.92]],
    call: [['yell/bison-3.mp3', 6.04, 1.35], ['yell/bison-2.mp3', 4.85, 1.63], ['yell/bison-3.mp3', 20.45, 1.39]],
    strike: [['yell/bison-2.mp3', .02, .43], ['yell/bison-2.mp3', 9.30, .69], ['yell/bison-3.mp3', 9.71, 1.0]],
    hurt: [['yell/bison-3.mp3', .48, .51, 1.25], ['bsb/0486.mp3', .07, .58]]
  },
  // dragons: an alligator's bellow slowed, a grizzly's roar riding on it, and a hiss before the bite
  dragon: {
    roar: [r => layer([cut(GATOR, 4.93, 1.48, .7)], [cut(GRIZ, 54.28, 2.4, .8), .05, .5]), r => layer([cut(GATOR, .89, 1.50, .66)], [cut(GRIZ, 25.86, 2.2, .78), .1, .5]), r => layer([cut(GATOR, 13.06, 1.54, .72)], [cut(GRIZ, 5.78, 2.0, .8), 0, .45])],
    call: [[GATOR, 17.58, 1.48, .8], r => layer([cut(GATOR, 9.01, 1.44, .78)], [cut(GRIZ, 13.09, 1.1, .8), .2, .4]), [GATOR, 13.06, 1.54, .84]],
    strike: [r => layer([gain(hiss(.45, r, 1800, 3800), .5)], [cut(GRIZ1, 22.75, .35, .75), .28, .9]), r => layer([gain(hiss(.3, r, 1800, 3800), .5)], [cut(GRIZ1, 3.18, .4, .75), .15, .9]), r => layer([gain(hiss(.3, r, 1800, 3800), .5)], [cut(GRIZ1, 5.08, .4, .75), .15, .9])],
    hurt: [r => layer([cut(GRIZ, 75.13, .3, .72)], [gain(hiss(.25, r, 1800, 3800), .35)]), [GRIZ, 58.31, .3, .72]]
  },
  // a real rattle, and a hiss
  snake: {
    roar: [r => layer([cut(RATTLE, .03, 2.4, 1, { tail: 0 })], [gain(hiss(1.4, r), .6), .3]), r => layer([cut(RATTLE, 3, 2, .9, { tail: 0 })], [gain(hiss(1.2, r, 2000, 4200), .6), .2]), r => hiss(1.5, r)],
    call: [r => hiss(1, r), r => hiss(.8, r, 3000, 6000), [RATTLE, 5, 1.2, 1, { tail: 0 }]],
    strike: [r => hiss(.3, r, 3500, 7000), r => hiss(.28, r, 3000, 6500), r => layer([hiss(.25, r)], [cut(RATTLE, 7, .4, 1.1, { tail: 0 }), 0, .6])],
    hurt: [r => hiss(.22, r, 4500, 8000), r => hiss(.2, r, 4000, 7000)]
  },
  raven: {
    roar: [['yell/raven-1.mp3', 4.74, 1.58], ['yell/raven-1.mp3', 6.60, 1.14], ['yell/raven-1.mp3', 9.48, 1.68]],
    call: [['yell/raven-1.mp3', 3.91, .38], ['yell/raven-1.mp3', 8.44, .27], ['yell/raven-1.mp3', 7.96, .24]],
    strike: [['yell/magpiesounds-1.mp3', 6.42, .22], ['yell/magpiesounds-1.mp3', 11.05, .24], ['yell/magpiesounds-1.mp3', 5.81, .38]],
    hurt: [['yell/magpiesounds-1.mp3', 7.54, .22], ['yell/raven-1.mp3', 11.37, .27, 1.1]]
  },
  owl: {
    roar: [['nps/spotted-owl.mp3', 1.90, 1.0, .9], ['bsb/0429.mp3', .84, 1.51], ['bsb/0429.mp3', 18.90, 1.78]],
    call: [['bsb/0429.mp3', 14.52, .92], ['nps/spotted-owl.mp3', 1.90, 1.0], ['nps/spotted-owl.mp3', 3.87, .61]],
    strike: [['bsb/0429.mp3', 5.19, .5], ['bsb/0429.mp3', 10.57, .47], ['bsb/0429.mp3', 23.99, .54]],
    hurt: [['bsb/0429.mp3', 21.21, .58, 1.1], ['bsb/0429.mp3', 27.33, .67, 1.1]]
  },
  // cranes, herons and swans
  crane: {
    roar: [['yell/sandhillcrane-1.mp3', 9.08, 2.2], ['yell/sandhillcrane-1.mp3', 2.60, 1.67], ['fws/Tundra_swans.ogg', 4.48, 1.08]],
    call: [['yell/sandhillcrane-1.mp3', 7.60, 1.05], ['yell/sandhillcrane-1.mp3', 13.27, 1.19], ['fws/Tundra_swans.ogg', 1.23, .99]],
    strike: [['fws/Littleblueheronfishes.ogg', 17.76, .97], ['fws/Littleblueheronfishes.ogg', 2.56, .75], ['nps/canada-geese.mp3', .21, .94]],
    hurt: [['nps/canada-geese.mp3', 2.36, .51], ['fws/Littleblueheronfishes.ogg', .02, .31]]
  },
  eagle: {
    roar: [['yell/goldeneagle-1.mp3', 47.83, 2.18], ['yell/goldeneagle-1.mp3', 4.30, 2.13], ['yell/goldeneagle-1.mp3', 70.98, 1.87]],
    call: [['yell/goldeneagle-1.mp3', 26.11, 1.09], ['yell/goldeneagle-1.mp3', 6.64, .6], ['yell/goldeneagle-1.mp3', 73.05, .49]],
    strike: [['yell/goldeneagle-1.mp3', 25.42, .49], ['yell/goldeneagle-1.mp3', 24.89, .32], ['yell/goldeneagle-1.mp3', 38.25, .26]],
    hurt: [['yell/goldeneagle-1.mp3', 73.76, .43, 1.1], ['yell/goldeneagle-1.mp3', 58.12, .17, 1.05]]
  },
  rooster: {
    roar: [['bsb/0474.mp3', 11.19, 2.07], ['bsb/0474.mp3', 3.70, 2.02], ['bsb/0474.mp3', 7.68, 2.04]],
    call: [r => shorten(cut('bsb/0474.mp3', 14.82, 2.08), 1.0), ['nps/chickens.mp3', 3.70, .96], r => shorten(cut('bsb/0474.mp3', 18.34, 2.01), 1.1)],
    strike: [['nps/chickens.mp3', .48, .25], ['nps/chickens.mp3', 1.72, .43], ['nps/chickens.mp3', .48, .25, .9]],
    hurt: [['nps/chickens.mp3', .48, .25, 1.15], ['nps/chickens.mp3', 1.72, .43, 1.1]]
  },
  bat: {
    roar: [['bsb/0458.mp3', 11.74, 1.21, .8], ['bsb/0458.mp3', 10.73, .81, .8], ['bsb/0458.mp3', 11.74, 1.21, .7]],
    call: [['bsb/0458.mp3', 3.07, .39, .8], ['bsb/0458.mp3', 1.82, .37, .8], ['bsb/0458.mp3', 4.33, .41, .8]],
    strike: [['bsb/0458.mp3', 5.46, .17, .8], ['bsb/0458.mp3', .26, .16, .8], ['bsb/0458.mp3', .99, .17, .8]],
    hurt: [['bsb/0458.mp3', 9.97, .17], ['bsb/0458.mp3', 6.60, .16]]
  },
  // mice, hedgehogs, dormice
  small: {
    roar: [['bsb/0459.mp3', 9.89, 1.21], r => shorten(cut('bsb/0941.mp3', 4.32, 2.66), 1.3), ['bsb/1073.mp3', 18.57, 1.4]],
    call: [['bsb/0941.mp3', 11.34, .9], ['bsb/1073.mp3', 7.15, .61], ['bsb/0941.mp3', 17.62, 1.0]],
    strike: [['bsb/0459.mp3', 4.81, .33], ['bsb/0459.mp3', 2.12, .26], ['bsb/0459.mp3', 12.01, .32]],
    hurt: [['bsb/0459.mp3', 7.52, .17], ['bsb/0941.mp3', 12.43, .2]]
  },
  frog: {
    roar: [['nps/pigfrog.mp3', .16, 1.53], r => shorten(cut('bsb/0819.mp3', 6.09, 3.67), 2.0), ['nps/pigfrog.mp3', .16, 1.53, .85]],
    call: [['bsb/0819.mp3', 2.33, 1.1], ['bsb/0819.mp3', 5.21, .69], ['nps/pigfrog.mp3', .16, .8]],
    strike: [['bsb/0819.mp3', .99, .24], ['bsb/0819.mp3', .20, .54], ['bsb/0819.mp3', 10.21, .15]],
    hurt: [['bsb/0819.mp3', .99, .24, 1.2], ['bsb/0819.mp3', 10.21, .15, 1.2]]
  },
  // selkies sing like loons on a still lake
  loon: {
    roar: [['fws/Loons.ogg', 21.60, 1.39], ['fws/Loons.ogg', 12.20, 1.34], ['yell/commonloon-1.mp3', 64.30, 2.89]],
    call: [['fws/Loons.ogg', .72, .67], ['fws/Loons.ogg', 2.96, .54], ['fws/Loons.ogg', 4.63, .61]],
    strike: [['fws/Loons.ogg', 10.49, .27], ['fws/Loons.ogg', 14.33, .59, 1.1], ['fws/Loons.ogg', 17.17, .67, 1.1]],
    hurt: [['fws/Loons.ogg', 10.49, .27, 1.2], ['fws/Loons.ogg', 19.11, .5, 1.15]]
  },
  // the whale and the deep things: a loon's wail at half speed, which slides and moans like whale song (the whale recordings themselves were too noisy)
  whale: {
    roar: [['fws/Loons.ogg', 21.60, 1.39, .5, { lp: 2500 }], ['fws/Loons.ogg', 12.20, 1.34, .48, { lp: 2500 }], ['yell/commonloon-1.mp3', 64.30, 1.6, .5, { lp: 2500 }]],
    call: [['fws/Loons.ogg', .72, .67, .55, { lp: 2500 }], ['fws/Loons.ogg', 2.96, .54, .55, { lp: 2500 }], ['fws/Loons.ogg', 4.63, .61, .52, { lp: 2500 }]],
    strike: [['fws/Loons.ogg', 10.49, .27, .6, { lp: 2500 }], ['fws/Loons.ogg', 14.33, .4, .62, { lp: 2500 }], ['fws/Loons.ogg', 17.17, .4, .6, { lp: 2500 }]],
    hurt: [['fws/Loons.ogg', 10.49, .27, .7, { lp: 2500 }], ['fws/Loons.ogg', 19.11, .35, .7, { lp: 2500 }]]
  },
  elephant: {
    roar: [['cm/Elephant_voice_-_trumpeting.ogg', .14, .85, .8], ['cm/Elephant_voice_-_trumpeting.ogg', .14, .85, .7], ['cm/Elephant_voice_-_trumpeting.ogg', .14, .85, .9]],
    call: [['cm/Elephant_voice_-_trumpeting.ogg', .14, .85], ['cm/Elephant_voice_-_trumpeting.ogg', .14, .85, .92]],
    strike: [r => shorten(cut('cm/Elephant_voice_-_trumpeting.ogg', .14, .85, .95), .45), r => shorten(cut('cm/Elephant_voice_-_trumpeting.ogg', .14, .85, .85), .45)],
    hurt: [r => shorten(cut('cm/Elephant_voice_-_trumpeting.ogg', .14, .85, 1.2), .35)]
  }
};

// recipes in the workshop's form: v-<voice>-<mood>, one take for each cut; a death sinks from a call or a roar
export const VOICE = {}, LONGEST = { roar: 3.2, call: 2, strike: .9, hurt: .55, die: 2.6 };
for (const [k, M] of Object.entries(VOICES)) {
  for (const m of ['roar', 'call', 'strike', 'hurt']) VOICE[`v-${k}-${m}`] = [M[m].length, (r, i) => room(shorten(take(M[m][i], r), LONGEST[m]), m === 'roar' ? .05 : .03, m === 'roar' ? .2 : .12, .3)];
  const dies = [M.call[0], M.roar[1] || M.roar[0]];
  VOICE[`v-${k}-die`] = [2, (r, i) => room(sink(shorten(take(dies[i], r), LONGEST.die / .84), 1, .68), .05, .2, .35)];
}
