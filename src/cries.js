// The end of a beast, as you hear it. Recorded voices (samples.js) have a dying fall of their own; these are for the bodies that have no throat to record, each made of what the body is made of.
// v is about .3; k is the beast's own pitch, about one.
const slowing = (n, g, grow, f) => { let x = 0; for (let i = 0; i < n; i++) { f(x, i / n, i); x += g; g *= grow; } return x; };
const DIES = {
  // wings that beat slower and slower under one falling whistle
  moth(B, d, t, v, k) { slowing(13, .05, 1.15, (x, q) => B.air(d, t + x, .1 + q * .12, v * (.9 - q * .4), 240, 760 - q * 260, 1.1, .4)); slide(B, d, t + .06, [[0, 1180 * k], [.22, 1370 * k], [.8, 900 * k], [1.7, 560 * k]], v * .4, { parts: [[1, 1, 'sine'], [2, .2, 'sine']], vib: [7, 46, .1], breath: .5 }); },
  // clockwork running down, and the shell shut
  beetle(B, d, t, v, k) { cry(B, d, t, { ...CALLS.beetle, f: 215 * k, len: 1.35, v: v * .8, trem: [88, .95, 'square'], s: [[0, 1.25], [.18, 1.5], [.5, .95], [1, .32]] }); const e = slowing(17, .032, 1.14, (x, q) => B.tick(d, t + x, v * 1.7 * (1 - q * .4), (2700 - q * 1300) * k, .016, 5)); B.clack(d, 430 * k, t + e, v * 1.5); B.clack(d, 320 * k, t + e + .11, v * 1.1); },
  faerie(B, d, t, v, k) { slide(B, d, t, [[0, 1450 * k], [.16, 1780 * k], [.6, 1280 * k], [1.5, 690 * k]], v * .45, { parts: [[1, 1, 'triangle'], [2, .2, 'sine']], vib: [6.5, 40, .1], breath: .25 }); [19, 16, 14, 12, 9, 7, 4, 0].forEach((s, i) => B.bell(d, 660 * k * 2 ** (s / 12), t + .28 + i * .13 + i * i * .008, 0, v * .3, 1.2)); },
  // two notes that lose each other, and the candle out
  wisp(B, d, t, v, k) { slide(B, d, t, [[0, 520 * k], [.28, 930 * k], [.5, 760 * k], [1, 1160 * k], [1.8, 290 * k]], v * .75, { vib: [6, 42, 0], breath: .35 }); slide(B, d, t + .12, [[0, 780 * k], [.4, 1240 * k], [1.6, 420 * k]], v * .3, { vib: [5, 50, 0] }); B.air(d, t + 1.62, .42, v * 1.2, 2200, 380, .8, .12); },
  // a note blown on an empty shell
  snail(B, d, t, v, k) { slide(B, d, t, [[0, 185 * k], [.3, 246 * k], [1.1, 160 * k], [1.9, 92 * k]], v * 1.3, { parts: [[1, 1, 'sine'], [2.02, .4, 'triangle'], [3.01, .14, 'sine']], vib: [4, 22, .3], breath: .3 }); slowing(10, .06, 1.17, (x, q) => B.tone(d, (330 - q * 190) * k, t + x, .1, v * .5, 'sine', (560 - q * 260) * k)); },
  // stone grinding, then falling a piece at a time
  golem(B, d, t, v, k) { cry(B, d, t, { ...CALLS.golem, f: 62 * k, len: 1.9, v: v * .5, grit: 1.8, trem: [13, .7], s: [[0, 1.15], [.2, 1.3], [1, .5]] }); B.crackle(d, t, 2, v * 1.6, 44, 240, 1500); [.42, .78, 1.06, 1.62].forEach((x, i) => { thud(B, d, t + x, v * (1 + i * .4), (76 - i * 11) * k); B.clack(d, (300 - i * 40) * k, t + x, v * .8); }); },
  // the trunk goes, and all the leaves after it
  treant(B, d, t, v, k) { creak(B, d, t, 1.35, v * .5, 175 * k); cry(B, d, t, { ...CALLS.treant, more: undefined, f: 70 * k, len: 1.9, v: v * .42, s: [[0, 1], [.3, 1.2], [1, .5]] }); for (const x of [.82, 1.3, 1.36]) { B.tick(d, t + x, v * 2.4, 850, .05, 1); B.crackle(d, t + x, .12, v * 1.6, 9, 600, 2600); } B.crackle(d, t + 1.4, 1.2, v * .9, 60, 2600, 7200); thud(B, d, t + 1.55, v * 1.6, 48); },
  crab(B, d, t, v, k) { cry(B, d, t, { ...CALLS.crab, f: 104 * k, len: 1.3, v: v * 1.1, s: [[0, 1.2], [.2, 1.35], [1, .4]] }); const e = slowing(10, .055, 1.2, (x, q) => B.clack(d, (760 - q * 380) * k, t + x, v * (1.5 - q * .5))); slowing(12, .05, 1.12, x => B.tone(d, 300 + B.r() * 280, t + .2 + x, .06, v * .35, 'sine', 820)); B.clack(d, 260 * k, t + e + .05, v * 1.8); },
  // a chord that sinks out of tune
  jelly(B, d, t, v, k) { [1, 1.5, 2.24, 3].forEach((q, i) => slide(B, d, t + i * .05, [[0, 410 * k * q], [.45, 545 * k * q], [1.2, 370 * k * q * (1 - i * .02)], [2.1, 180 * k * q * (1 - i * .05)]], v * .34 / (1 + i * .35), { vib: [6.5 - i, 55, 0] })); slowing(9, .1, 1.16, (x, q) => B.tone(d, (1900 - q * 900) * k, t + .5 + x, .16, v * .16, 'sine', (1500 - q * 800) * k)); },
  fish(B, d, t, v, k) { slide(B, d, t, [[0, 205 * k], [.22, 335 * k], [.85, 190 * k], [1.5, 78 * k]], v * 1.1, { parts: [[1, 1, 'triangle'], [2, .25, 'sine']], vib: [5, 50, .1], breath: .2 }); slowing(15, .045, 1.13, (x, q) => B.tone(d, (270 + B.r() * 220) * k, t + x, .08, v * .5, 'sine', (680 + B.r() * 400) * (1 - q * .4))); splash(B, d, t + 1.05, v * .8); },
  // the small birds: a song that comes down the stairs
  crow(B, d, t, v, k) { [[0, 2700, 3300], [.17, 2450, 3050], [.36, 2200, 2700], [.6, 1900, 2250]].forEach(([x, a, b], i) => slide(B, d, t + x, [[0, a * k], [.05, b * k], [.16 + i * .03, a * .82 * k]], v * .55, { a: .012, vib: [22, 60, 0] })); slide(B, d, t + .9, [[0, 1950 * k], [.7, 1040 * k]], v * .42, { vib: [9, 60, .1], breath: .2 }); }
};
MOODS.die = { len: 1.5, v: .9, s: [[0, 1.2], [.16, 1.34], [.45, 1.02], [1, .42]] };
// brought level with the recorded ones (measured, see test/measure.js)
const DIE_VOL = { moth: .5, faerie: .5, wisp: .32, snail: .42, golem: .75, treant: .75, jelly: .4, fish: .42, crow: .45 };
for (const b in DIES) CALLS[b] = { ...CALLS[b], own: { ...CALLS[b].own, die: (B, d, t, v, k) => DIES[b](B, d, t, v / (CALL_VOL[b] || 1) * (DIE_VOL[b] || 1), k) } };
// the last thing it says. At the end of a fight it is the long cry, the music stands back for it, and it comes back once from the hills

VOX.end = function (id, won, pan = 0, big = false) {
  const B = AU.wake(); if (!B || !S.fx) return; const e = beast(id).elder, t = B.c.currentTime + .005; if (big) MUS.dip(.12, e ? 5 : 3); if (won) return this.say(id, 'bow', pan, 1.2);
  const own = SAMP.voice(id, 'die'), near = B.side(pan, e ? .7 : .3), far = B.side(pan * .3, .9), v = big ? 1.5 : 1.05, k = this.pitch(id), body = beast(id).body;
  if (own) { const l = SAMP.play(B, near, own[0], t, v, own[1], big ? 'long' : 'short'); if (big) SAMP.play(B, far, own[0], t + l * .62, v * .34, own[1] * .82, 'long'); if (e) SAMP.play(B, near, own[0], t + .05, v * .6, own[1] * .55, 'long'); }
  else { this.cry(B, near, t, body, 'die', k, .34 * v); if (big) this.cry(B, far, t + 1.05, body, 'die', k * .8, .34 * v * .3); if (e) this.cry(B, near, t + .06, body, 'die', k * .6, .34 * v * .55); }
  SAMP.under(B, near, id, 'die', t, v);
};
Object.assign(SND, {
  blow: fx((B, t, pan, end, big) => { const d = B.side(pan, .4); B.tom(d, big ? 38 : end ? 46 : 60, t, big ? .95 : end ? .75 : .45, big ? 1.4 : end ? .9 : .4); B.tick(d, t, end ? .8 : .55, 480, .3, .6); if (big) { B.rumble(B.far, t, 2.4, 1.1); B.toll(B.far, keyHz(0, 40), t + .1, 0, .3); } }),
  // what it comes apart into (APART in falls.js)
  apart: fx((B, t, how, pan, big) => {
    const d = B.side(pan, .45), v = big ? 1.35 : 1; ({
      burn() { B.air(d, t, 1.1, .3 * v, 300, 1900, .8, .4); B.crackle(d, t, 1.2, .4 * v, 44); }, shatter() { B.tick(d, t + .15, .8 * v, 3000, .05); B.clank(d, 1500, t + .15, .1 * v, .4); for (let i = 0; i < 26; i++) B.ring(d, 1300 + B.r() * 2700, t + .15 + B.r() * B.r() * .75, .07 * v, .22, [[1, .7, 1], [2.7, .4, .6]]); },
      pour() { splash(B, d, t + .06, .42 * v, 1); }, spark() { zap(B, d, t, .3, .05 * v); B.tick(d, t, .8 * v, 2400, .05); B.air(d, t, .9, .22 * v, 3800, 700, 1, .1); for (let i = 0; i < 7; i++) B.bell(d, keyHz([0, 4, 7, 12][i % 4], 79), t + .08 + i * .06, 0, .045 * v, .9); },
      scatter() { B.air(d, t, 1.3, .42 * v, 420, 2700, 1, .3); B.air(d, t + .25, 1.1, .2 * v, 2700, 900, 2, .3); }, bloom() { [0, 2, 4, 7, 9, 12].forEach((s, i) => B.pluck(d, keyHz(s, 67), t + i * .075, .9, .15 * v, .35, 1.5)); B.crackle(d, t, .9, .22 * v, 34, 2400, 6800); },
      fade() { B.air(d, t, 1.4, .17 * v, 3400, 620, 1.4, .6); [12, 9, 7, 4, 0].forEach((s, i) => B.bell(d, keyHz(s, 67), t + i * .12, 0, .055 * v, 1.5)); }, topple() { [0, .17, .3, .5].forEach((x, i) => thud(B, d, t + x, (.34 - i * .05) * v, 60 - i * 5)); B.crackle(d, t, 1, .5 * v, 34, 300, 1900); },
      won() { B.air(B.side(pan, .6), t + .1, 1.2, .1, 900, 3800, 1.4, .7); [0, 4, 7, 11, 14].forEach((s, i) => B.tone(B.side(pan, .6), keyHz(s, 72), t + .12 + i * .1, .8, .055, 'sine', undefined, .05)); }
    })[how]();
  }),
  // its light reaching one of your beasts
  sip: fx((B, t, i, pan) => { B.bell(B.side(pan, .5), keyHz([0, 4, 7, 11, 12][i % 5], 76), t, 0, .09, 1.7); B.air(B.side(pan, .5), t - .003, .3, .06, 1800, 4600, 1.6, .6); })
});
