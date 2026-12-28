// The music of the five regions besides the Den and the Dream Palace. Each place has its own idea, its own scale and count, and instruments
// nobody else plays, the way the Dream Palace has its music box, its clocks and notes that swell backwards:
//   Ember Isles     a dragon's fire-dance: hammered strings that tremble, an oud, hand drums and claps in 3+3+2+2, war horns in fifths
//   Moonlit Deep    a sunken ballroom: the one bright (Lydian) key, glass harmonica, water-drops tuned to the key, a whale's sliding bass
//   Elderwood       the wood's own folk dance in seven: thumb piano, marimba, a didgeridoo as old as the trees, stomps and rattles
//   Golden Barrows  a lament for sleeping heroes: hurdy-gurdy over its drone, a lyre, a low choir, war drums and horns
//   Cloud Stair     above the weather: five notes and no third, so nothing ever settles; strings, wind chimes, a gliding voice, timpani
// Every Elder's music still bends the Bestiary's own tune (see THEMES.den), each in its own way.

// ---------- the new instruments ----------
Object.assign(Band.prototype, {
  // two strings to a note, struck with little hammers; a long note trembles
  dulc(to, f, t, len, v) { const n = len > .45 ? Math.min(28, Math.floor(len / .072)) : 1; for (let i = 0; i < n; i++) { const k = i ? (.5 + .2 * Math.sin(i * 1.7)) * (1 - i / n * .45) : 1, x = t + i * .072; this.pluck(to, f, x, .45, v * k, .14, .9); if (!i) this.pluck(to, f * 1.004, x + .004, .45, v * .7, .14, .9); } },
  // a metal tongue plucked by a thumb
  kal(to, f, t, len, v) { this.ring(to, f, t, v, 1.6, [[1, 1, 1], [5.95, .2, .12]]); this.tick(to, t, v * .15, 1800, .01); },
  // a wet finger round the rim of a glass
  glass(to, f, t, len, v) { const a = Math.min(.35, len * .4), e = this.env(to, t, v, a, Math.max(0, len - a), 1.2); for (const [m, k] of [[1, 1], [2, .25], [3.01, .07]]) this.wobble(this.osc(this.mul(e, k), 'sine', f * m, t, e.end).detune, t, e.end, 5.5, 6, .3); },
  // a drop falling into still water, tuned
  drop(to, f, t, len, v) { const e = this.hitEnv(to, t, v, .42, .002), o = this.osc(e, 'sine', f * .8, t, e.end); o.frequency.exponentialRampToValueAtTime(f, t + .03); o.frequency.exponentialRampToValueAtTime(f * 1.05, t + .42); this.tone(to, f * 2, t + .01, .12, v * .12); },
  // something huge and gentle singing in the deep: each note slides up into place
  whale(to, f, t, len, v) { const e = this.env(to, t, v, .4, Math.max(0, len - .4), 1.5), l = this.filt(e, 'lowpass', f * 3, .7); for (const [ty, k] of [['triangle', 1], ['sine', .6]]) { const o = this.osc(this.mul(l, k), ty, f * .75, t, e.end); o.frequency.exponentialRampToValueAtTime(f, t + Math.min(.6, len * .3)); this.wobble(o.detune, t, e.end, 4.2, 12, .5); } },
  // a hollow log blown, its mouth moving slowly
  didge(to, f, t, len, v) { const e = this.env(to, t, v, .15, Math.max(0, len - .15), .5), s = this.g(1); for (const [ff, q, k] of [[330, 4, 1], [1050, 6, .5], [1850, 7, .22]]) { const b = this.filt(this.mul(e, k * 2.6), 'bandpass', ff, q); s.connect(b); this.wobble(b.frequency, t, e.end, .45 + ff / 3500, ff * .28); } this.osc(s, 'sawtooth', f, t, e.end); this.osc(this.mul(e, .25), 'sine', f, t, e.end); },
  // a hurdy-gurdy: a wheel bowing a string, buzzing a little
  gurdy(to, f, t, len, v, a = .09) { const e = this.env(to, t, v, a, Math.max(0, len * .95 - a), .25), l = this.filt(e, 'lowpass', 2600, .6), p = this.filt(l, 'peaking', 1050, 2); p.gain.value = 7; for (const d of [-5, 5]) this.wobble(this.osc(p, 'sawtooth', f, t, e.end, d).detune, t, e.end, 5.6, 9, .3); this.osc(this.mul(p, .25), 'square', f / 2, t, e.end); },
  // a section of bowed strings, swelling
  strings(to, f, t, len, v) { const a = Math.min(.55, len * .35), e = this.env(to, t, v, a, Math.max(0, len - a), .9), l = this.filt(e, 'lowpass', 600, .5); l.frequency.setValueAtTime(600, t); l.frequency.linearRampToValueAtTime(2600, t + a); l.frequency.linearRampToValueAtTime(1400, t + len + .5); for (const d of [-13, -5, 4, 12]) this.wobble(this.osc(l, 'sawtooth', f, t, e.end, d).detune, t, e.end, 5.1 + d * .02, 8, .3); },
  // a high voice that glides up into each note, like a bird or the wind in a wire
  glide(to, f, t, len, v) { const e = this.env(to, t, v, .06, Math.max(0, len * .9 - .06), .35); for (const [ty, k] of [['sine', 1], ['triangle', .3]]) { const o = this.osc(this.mul(e, k), ty, f * .93, t, e.end); o.frequency.exponentialRampToValueAtTime(f, t + .14); this.wobble(o.detune, t, e.end, 6, 16, .35); } },
  // a long horn blown in a hall of heroes: low, with the octave under it
  warhorn(to, f, t, len, v) { this.brass(to, f, t, len, v * .8, 800); const e = this.env(to, t, v * .5, .2, Math.max(0, len * .9 - .2), .4); this.osc(e, 'sine', f / 2, t, e.end); },
  // a hanging tube in the wind
  chime(to, f, t, len, v) { this.ring(to, f, t, v, 2.4, [[1, 1, 1], [2.76, .35, .5], [5.4, .15, .3], [8.93, .06, .2]]); },
  // a kettledrum, tuned to the note
  timp(to, f, t, len, v) { const o = this.osc(this.hitEnv(to, t, v, 1.1), 'sine', f * 1.5, t, t + 1.15); o.frequency.exponentialRampToValueAtTime(f, t + .05); this.tone(to, f * 2.01, t, .6, v * .25); this.tone(to, f * 2.98, t, .35, v * .12); this.tick(to, t, v * .5, 400, .06, .7); }
});
const VOWEL = { oh: [[450, 1, 6], [800, .5, 7], [2600, .08, 9]], ooh: [[310, 1, 6], [700, .35, 8], [2300, .05, 9]], ah: [[750, 1, 6], [1150, .6, 7], [2800, .15, 9]] };
Object.assign(PLAYERS, {
  dulc: [2, .3, -.2, .35, .1, (B, d, f, t, l, v) => B.dulc(d, f, t, l, v)], oud: [2, .42, .15, .3, .08, (B, d, f, t, l, v) => B.pluck(d, f, t, l * 1.4, v, .3, 1.3)],
  kal: [2, .22, .2, .35, .12, (B, d, f, t, l, v) => B.kal(d, f, t, l, v)], glass: [2, .07, 0, .7, .2, (B, d, f, t, l, v) => B.glass(d, f, t, l, v)], drop: [3, .16, .3, .6, .3, (B, d, f, t, l, v) => B.drop(d, f, t, l, v)],
  whale: [0, .1, -.1, .7, .2, (B, d, f, t, l, v) => B.whale(d, f, t, l, v)], didge: [0, .085, 0, .3, 0, (B, d, f, t, l, v) => B.didge(d, f, t, l, v)],
  gurdy: [2, .055, -.15, .45, .05, (B, d, f, t, l, v) => B.gurdy(d, f, t, l, v)], gdrone: [1, .04, .1, .4, 0, (B, d, f, t, l, v) => B.gurdy(d, f, t, l, v, .5)], gchop: [2, .05, .2, .3, 0, (B, d, f, t, l, v) => B.gurdy(d, f, t, .16, v, .02)],
  lyre: [2, .4, .25, .45, .12, (B, d, f, t, l, v) => B.pluck(d, f, t, l * 2, v, .38, 2)],
  choir: [1, .07, 0, .6, .1, (B, d, f, t, l, v) => B.hum(d, f, t, l, v, VOWEL.oh)], ooh: [2, .06, .1, .7, .15, (B, d, f, t, l, v) => B.hum(d, f, t, l, v, VOWEL.ooh)], chant: [1, .075, -.05, .5, .05, (B, d, f, t, l, v) => B.hum(d, f, t, l, v, VOWEL.ah)],
  strings: [1, .045, 0, .55, .05, (B, d, f, t, l, v) => B.strings(d, f, t, l, v)], glide: [3, .1, .15, .6, .2, (B, d, f, t, l, v) => B.glide(d, f, t, l, v)],
  warhorn: [0, .09, -.05, .55, .05, (B, d, f, t, l, v) => B.warhorn(d, f, t, l, v)], chime: [4, .1, .35, .7, .3, (B, d, f, t, l, v) => B.chime(d, f, t, l, v)], timp: [1, .5, 0, .35, 0, (B, d, f, t, l, v) => B.timp(d, f, t, l, v)]
});
Object.assign(DRUMS, {
  doum: [.62, -.1, .2, (B, d, t, v) => { B.tom(d, 88, t, v, .28); B.tick(d, t, v * .4, 250, .05, 1); }], tek: [.4, .2, .2, (B, d, t, v) => { B.tick(d, t, v, 3800, .035, 2.2); B.tone(d, 1250, t, .03, v * .25, 'triangle'); }],
  ka: [.28, .35, .2, (B, d, t, v) => B.tick(d, t, v * .6, 3000, .025, 1.8)], clap: [.42, -.2, .35, (B, d, t, v) => { for (const x of [0, .009, .018]) B.tick(d, t + x, v * (x ? .6 : 1), 1150, .025, 1); B.tick(d, t + .025, v * .5, 1150, .12, .9); }],
  shaker: [.2, .3, .15, (B, d, t, v) => B.tick(d, t, v, 6500, .06, .9, 'highpass')], zill: [.16, .3, .6, (B, d, t, v) => B.ring(d, 2650, t, v, 1, [[1, 1, 1], [2.41, .6, .7], [3.86, .3, .5]])],
  taiko: [.72, 0, .45, (B, d, t, v) => { B.tom(d, 60, t, v, .85); B.tick(d, t, v * .5, 480, .06, .8); B.tick(d, t, v * .2, 140, .4, .7); }], frame: [.5, -.25, .3, (B, d, t, v) => { B.tom(d, 78, t, v, .3); B.tick(d, t, v * .35, 1300, .04, .6); }],
  stomp: [.6, 0, .25, (B, d, t, v) => { B.tom(d, 52, t, v, .2); B.tick(d, t, v * .5, 200, .06, .8); }], rattle: [.3, .4, .3, (B, d, t, v) => { for (let i = 0; i < 4; i++) B.tick(d, t + i * .014 + B.r() * .006, v * (.5 + B.r() * .5), 3200 + B.r() * 3500, .012, 2.5); }],
  thud: [.6, 0, .3, (B, d, t, v) => B.tom(d, 48, t, v, .5)]
});

// ---------- the tunes ----------
// every note of a line moved by n steps of the scale (a harmony a fifth or a sixth away)
const shift = (s, n) => s.replace(/(-?\d+):/g, (m, d) => (+d + n) + ':');
const lowOf = (c, n = 7) => c > (n >> 1) ? c - n : c;
const TUNES = {
  forge: '0:3 1:1 2:2 1:2 0:2|4:3 3:1 2:2 1:4|2:2 3:1 4:1 5:2 4:2 3:2|2:6 -:4|4:3 5:1 7:2 5:2 4:2|5:3 4:1 3:2 2:4|3:2 2:1 1:1 2:2 1:2 0:2|0:6 -:4|7:3 8:1 7:2 5:2 4:2|5:3 4:1 3:6|3:2 4:1 5:1 4:2 3:2 1:2|2:6 -:4|4:3 3:1 2:2 3:2 1:2|2:3 1:1 0:6|-1:2 0:1 1:1 2:2 1:2 0:2|0:8 -:2',
  forgeElder: '0:3 4:3 3:2 2:2|1:4 2:2 1:2 0:2|-1:3 3:3 2:2 1:2|0:10|0:3 4:3 3:2 2:2|1:4 2:2 1:2 0:2|-1:3 1:3 2:2 3:2|4:10|7:3 8:3 7:2 5:2|4:4 5:2 4:2 3:2|3:3 4:3 5:2 6:2|4:10|5:3 4:3 3:2 2:2|1:4 2:2 3:2 1:2|-1:3 0:3 1:2 -1:2|0:10',
  deep: '4:6 5:3 6:3|8:9 7:3|7:6 6:3 4:3|5:12|4:6 6:3 8:3|9:6 8:6|7:6 6:3 5:3|4:12',
  deepElder: '0:4 4:5 3:3|2:6 0:3 2:3|3:4 5:5 3:3|1:9 -:3|0:4 4:5 3:3|2:6 0:3 2:3|2:4 4:5 6:3|6:12|5:4 7:5 5:3|3:9 -:3|4:4 7:5 4:3|2:12|0:4 2:5 5:3|6:6 3:6|4:4 1:5 4:3|0:12',
  wild: '4:2 5:2 7:3|7:2 5:2 4:3|2:2 4:2 5:3|4:7|4:2 5:2 7:3|9:2 7:2 5:3|4:2 2:2 1:3|0:7|7:2 9:2 10:3|9:2 7:2 5:3|4:2 5:2 7:3|6:7|4:2 2:2 4:3|5:2 4:2 2:3|1:2 2:2 4:3|0:7',
  wildElder: '0:3 4:2 3:2|2:3 1:2 2:2|3:3 5:2 3:2|0:7|0:3 4:2 3:2|1:3 3:2 1:2|3:3 5:2 7:2|4:7|2:3 4:2 6:2|5:3 3:4|0:3 4:2 3:2|2:7|1:3 3:2 6:2|5:3 3:4|4:3 1:2 -1:2|0:7',
  grave: '0:2 2:1 3:3|4:4 3:2|2:2 0:1 2:3|3:6|4:2 5:1 7:3|5:4 4:2|3:2 2:1 0:3|1:6|7:3 6:1 5:2|4:4 3:2|5:2 4:1 3:3|2:6|0:2 2:1 3:3|4:2 3:2 2:2|1:2 -1:1 1:3|0:6',
  graveElder: '0:2 4:3 3:1|2:3 0:2 2:1|3:2 5:3 3:1|2:3 0:3|5:2 7:3 5:1|3:4 5:2|4:2 6:3 4:1|1:3 -1:3|0:2 4:3 3:1|2:4 0:2|3:2 5:3 7:1|4:6|5:2 3:4|1:3 -1:3|0:2 2:2 4:2|0:6',
  sky: '5:3 6:5|-:8|7:3 6:2 5:3|4:8|5:2 6:2 7:4|9:4 8:4|7:3 6:5|-:8|5:3 7:5|8:3 7:2 6:3|5:8|-:8|4:3 5:5|6:3 5:2 4:3|5:8|-:8',
  skyElder: '0:3 4:3 3:2|2:4 0:2 2:2|3:3 6:3 3:2|1:8|2:3 5:3 4:2|2:4 0:4|1:3 3:3 6:2|3:8|3:3 7:3 5:2|5:4 3:4|4:3 7:3 4:2|2:8|2:3 5:3 7:2|6:4 3:4|0:3 4:3 3:2|0:8',
  skyLow: '0:8|0:8|-1:8|-1:8|-2:8|-2:8|-1:8|-1:8|3:8|3:8|0:8|0:8|-2:8|-1:8|0:8|0:8'
};

Object.assign(THEMES, {
  // Phrygian with a bright third (the fire-dance scale), counted 3+3+2+2.
  forge: { root: 40, scale: [0, 1, 4, 5, 7, 8, 10], five: [0, 4, 5, 7, 10], steps: 10, step: .19, mix: [1.5, 1.1, 1.05], echo: .57, chords: [0, 0, 1, 0, 0, 0, 1, 0, 3, 6, 1, 0, 3, 6, 1, 0],
    calm: b => {
      b.p('drone', 0, 0, 10, .55); if (b.i % 2 === 0) b.p('drone', 4, 0, 20, .28);
      if (b.i % 2 === 0) for (const d of b.lvl < 2 ? triad(b.c) : [b.c]) b.p('dulc', d, 0, 9, .42); else b.p('dulc', b.c + 4, 6, 4, .32);
      if (b.i % 4 === 0) b.d('zill', 'x.........', .5);
      if (b.lvl < 2) b.line(TUNES.forge, b.pass % 2 ? 'dulc' : 'oud', b.pass % 2 ? .65 : .85, 0);
    },
    fight: b => {
      b.d('doum', 'x..x......', .9); b.d('tek', b.i % 2 ? '......x.x.' : '......x.xx', .8); b.d('ka', '.x.x.x.x.x', .45); if (b.i % 2) b.d('clap', '......x.x.', .55); b.d('shaker', 'xxxxxxxxxx', .35);
      const lo = lowOf(b.c); b.p('bass', lo, 0, 3, .85, 1); b.p('bass', lo, 3, 3, .7, 1); b.p('bass', lo + 4, 6, 2, .6, 1); b.p('bass', lo, 8, 2, .65, 1);
      roll(b, 'oud', [0, 2, 4, 2, 1, 2, 4, 7, 4, 2], .5);
    },
    elder: b => {
      b.d('taiko', b.i % 2 ? 'x..x..x...' : 'x.....x...', .9); b.d('zill', 'x.....x...', .4);
      b.line(TUNES.forgeElder, 'warhorn', 1, 1); b.line(shift(TUNES.forgeElder, 4), 'warhorn', .5, 1); b.p('dulc', b.c + 7, 0, 10, .3);
    } },
  // Lydian: the only bright key in the world, and the sea keeps it. Twelve slow beats, swaying.
  deep: { root: 36, scale: [0, 2, 4, 6, 7, 9, 11], five: [0, 2, 4, 7, 9], steps: 12, step: .27, mix: [1, 1.05, 1], echo: .81, chords: [0, 0, 1, 1, 0, 0, 1, 1, 5, 5, 6, 6, 2, 1, 0, 0],
    calm: b => {
      b.p('whale', lowOf(b.c), 0, 12, .7, 1); for (const d of triad(b.c)) b.p('glass', d, 0, 12, .55);
      for (let k = 0; k < 5; k++) if (b.on(.55)) b.p('drop', b.c + [0, 2, 4, 7, 9, 11][b.r() * 6 | 0], b.r() * 11 | 0, 2, .4 + b.r() * .4);
      if (b.i % 2 === 0) b.air(0, 24, .05, 300, 900, .7, .45);
      if (b.lvl < 2 && b.i >= 8) b.line(TUNES.deep, 'ooh', .9, 0, b.i - 8);
    },
    fight: b => {
      b.d('thud', 'x.....x..x..', .9); b.d('shaker', '..x..x..x..x', .45); if (b.i % 4 === 3) b.d('ka', '.........xxx', .5);
      roll(b, 'drop', [0, 4, 7, 4, 2, 4, 7, 9, 7, 4, 2, 4], .55); const lo = lowOf(b.c); b.p('bass', lo, 0, 3, .85, 1); b.p('bass', lo, 6, 3, .7, 1); b.p('bass', lo + 4, 9, 3, .6, 1);
      if (b.i % 4 === 0) b.p('toll', b.c, 0, 12, .45);
    },
    elder: b => {
      if (b.i % 2 === 0) b.p('toll', lowOf(b.c), 0, 12, .8); for (const d of triad(b.c)) b.p('choir', d, 0, 12, .6);
      b.line(TUNES.deepElder, 'ooh', 1.1, 0); b.line(TUNES.deepElder, 'glass', .6, 1); b.p('whale', lowOf(b.c), 0, 12, .9, 0);
    } },
  // Mixolydian, the folk key, in seven: two, two, three.
  wild: { root: 43, scale: [0, 2, 4, 5, 7, 9, 10], five: [0, 2, 4, 7, 9], steps: 7, step: .23, mix: [1.2, .95, .95], echo: .46, chords: [0, 0, 6, 0, 0, 3, 6, 0, 3, 3, 0, 0, 6, 6, 4, 0],
    calm: b => {
      roll(b, 'kal', b.lvl ? [0, null, 4, null, 7, null, null] : b.i % 2 ? [0, 4, 2, 7, 4, 2, 4] : [0, 2, 4, 2, 7, 4, 9], .6); const lo = lowOf(b.c); b.p('wood', lo, 0, 2, .8, -1); b.p('wood', lo + 4, 4, 2, .6, -1);
      if (b.i % 4 === 0) b.p('didge', 0, 0, 28, .5); if (b.on(.3)) { const s = b.r() * 4; for (let i = 0; i < 5; i++) b.chirp(s + i * .28); } if (b.i % 2) b.d('rattle', '....x..', .4);
      if (b.lvl < 2) b.line(TUNES.wild, 'flute', .8, -1);
    },
    fight: b => {
      if (b.lvl < 2) { b.d('stomp', 'x...x..', .9); b.d('rattle', '.x...x.', .4); } b.d('frame', b.i % 2 ? '..x.x.x' : '..x..xx', .7); if (b.i % 4 === 3) b.d('clap', '....x.x', .5);
      const lo = lowOf(b.c); b.p('wood', lo, 0, 2, .9, -1); b.p('wood', lo, 2, 2, .6, -1); b.p('wood', lo + 4, 4, 3, .7, -1); if (b.i % 2) roll(b, 'kal', [7, 4, 9, 4, 7, 4, 2], .5); else roll(b, 'kal', [7, null, 9, null, 7, null, 4], .5);
    },
    elder: b => { b.p('didge', 0, 0, 7, .9); b.d('boom', 'x......', .8); b.d('stomp', 'x..x.x.', .7); b.line(TUNES.wildElder, 'chant', 1, 0); } },
  // Dorian, slow, over a drone that never stops: the hurdy-gurdy sings for the heroes under the hill.
  grave: { root: 34, scale: [0, 2, 3, 5, 7, 9, 10], five: [0, 3, 5, 7, 10], steps: 6, step: .45, mix: [1.9, 1.1, 1.05], echo: .9, chords: [0, 0, 3, 3, 0, 0, 6, 6, 2, 2, 3, 3, 6, 4, 0, 0],
    calm: b => {
      b.p('gdrone', 0, 0, 6, .7); b.p('gdrone', 4, 0, 6, .45); if (b.i % 4 === 0) b.p('toll', 0, 0, 6, .6, 1);
      [0, 2, 4, 7].forEach((d, i) => (i < 2 || b.on(.7)) && b.p('lyre', b.c + d, [0, 1.5, 3, 4.5][i], 2, i ? .5 : .75));
      if (b.lvl < 2) b.line(TUNES.grave, 'gurdy', .9, 0); else if (b.i % 2 === 0) for (const d of triad(b.c)) b.p('choir', d, 0, 6, .4);
    },
    fight: b => {
      b.d('taiko', b.i % 2 ? 'x..x..' : 'x.....', .95); b.d('frame', '..x.xx', .6); if (b.i % 4 === 3) b.d('anvil', '...x.x', .4);
      const lo = lowOf(b.c); b.p('bass', lo, 0, 2, .9, 1); b.p('bass', lo, 3, 2, .7, 1); roll(b, 'lyre', b.i % 2 ? [7, 4, 2, 4, 2, 0] : [0, 2, 4, 7, 4, 2], .65); for (const s of [1, 2, 4, 5]) b.p('gchop', b.c, s, .5, .5);
    },
    elder: b => { b.d('taiko', 'x.x...', .9); if (b.i % 2 === 0) b.p('toll', lowOf(b.c), 0, 6, .8, 1); for (const d of triad(b.c)) b.p('choir', d, 0, 6, .75); b.line(TUNES.graveElder, 'warhorn', 1, 1); } },
  // Five notes and no third, so nothing below the clouds ever quite arrives. Strings, chimes and a gliding voice.
  sky: { root: 33, scale: [0, 2, 5, 7, 9], five: [0, 2, 5, 7, 9], steps: 8, step: .28, mix: [.95, .75, .75], echo: .56, chords: [0, 0, 3, 3, 4, 4, 2, 2, 0, 0, 3, 3, 1, 2, 0, 0],
    calm: b => {
      for (const d of [0, 2, 4]) b.p('strings', b.c + d, 0, 8, .7); b.p('sub', lowOf(b.c, 5), 0, 8, .6, 1);
      if (b.i % 2 === 0) { b.air(0, 9, .05, 420, 1500, 2.2, .6); b.air(7, 9, .035, 700, 340, 2.5, .4); }
      for (let k = 0; k < 3; k++) if (b.on(.5)) b.p('chime', b.c + (b.r() * 7 | 0), b.r() * 8, 3, .3 + b.r() * .4);
      if (b.lvl < 2) b.line(TUNES.sky, b.pass % 2 ? 'flute' : 'glide', b.pass % 2 ? .7 : .9, -1);
    },
    fight: b => {
      const lo = lowOf(b.c, 5); for (const [s, v, d] of [[0, .9, 0], [1.5, .55, 0], [2, .7, 0], [4, .8, 3], [5.5, .55, 0], [6, .7, 0]]) b.p('timp', lo + d, s, 1, v);
      b.d('shaker', 'xxxxxxxxxxxxxxxx', .4, .5); if (b.i % 4 === 0) b.d('crash', 'x.......', .7); roll(b, 'harp', [0, 2, 4, 2, 5, 4, 2, 4, 0, 2, 4, 2, 5, 4, 7, 4], .5, .5);
    },
    elder: b => {
      b.d('boom', b.i % 2 ? 'x...x.x.' : 'x...x...', .75); if (b.i % 4 === 0) { b.d('crash', 'x.......', .8); b.rumble(0, 6, .2); }
      for (let s = 6; s < 8; s += .25) b.p('timp', lowOf(b.c, 5), s, .3, .35 + (s - 6) * .2);
      b.line(TUNES.skyElder, 'strings', 1.1, 1); b.line(TUNES.skyLow, 'warhorn', .7, 1);
    } }
});
