// Every sound in the game is made here, from scratch, while you play: no recordings, nothing to download.
//   Band    the instruments (all built from oscillators and noise)
//   THEMES  the score: one piece for the Den and one per region, in three layers (calm, fight, Elder)
//   Track   plays a theme bar by bar and fades its layers in and out
//   VOICES  what each of the 24 runes sounds like
//   MUS     picks the music for the current screen      SND  every sound effect
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- the instruments ----------
class Band {
  constructor(ctx) {
    const c = this.c = ctx; this.strs = new Map(); this.r = Math.random;
    const comp = (th, knee, ratio, a, r) => { const n = c.createDynamicsCompressor(); n.threshold.value = th; n.knee.value = knee; n.ratio.value = ratio; n.attack.value = a; n.release.value = r; return n; };
    this.main = this.g(.8); const glue = comp(-15, 12, 2.5, .01, .25), lim = comp(-3, 0, 20, .001, .08), end = this.end = this.g(.84); this.main.connect(glue); glue.connect(lim); lim.connect(end); end.connect(c.destination);
    // two buses, each with its own room, so either can be turned right down
    this.white = this.noiseBuf(2, false); this.brown = this.noiseBuf(4, true);
    this.music = this.bus(3.2, 2400); this.duck = this.g(1); this.music.out.connect(this.duck); this.duck.connect(this.main);
    this.fx = this.bus(1.7, 4200); this.fx.out.connect(this.main);
    this.world = this.bus(2.4, 2800); const thin = this.filt(this.duck, 'lowshelf', 230); thin.gain.value = -6; this.world.out.connect(thin); // the music keeps the low end
    this.near = this.strip(this.fx, 2.4, 0, .1); this.room = this.strip(this.fx, 1.25, 0, .32); this.far = this.strip(this.fx, .8, 0, .8);
  }
  g(v) { const n = this.c.createGain(); n.gain.value = v; return n; }
  bus(len, bright) { const b = { dry: this.g(1), wet: this.g(1), out: this.g(1) }, v = this.c.createConvolver(); v.buffer = this.roomBuf(len, bright); b.dry.connect(b.out); b.wet.connect(v); v.connect(b.out); return b; }
  strip(to, v, pan = 0, wet = .3, echo = null, eAmt = 0) { const i = this.g(v), w = this.g(wet); let o = i; if (pan && this.c.createStereoPanner) { o = this.c.createStereoPanner(); o.pan.value = pan; i.connect(o); } o.connect(to.dry); o.connect(w); w.connect(to.wet); if (echo && eAmt) { const e = this.g(eAmt); o.connect(e); e.connect(echo); } return i; }
  noiseBuf(sec, brown) { const n = this.c.sampleRate * sec | 0, b = this.c.createBuffer(1, n, this.c.sampleRate), d = b.getChannelData(0), r = seeded(brown ? 5 : 9); let y = 0; for (let i = 0; i < n; i++) { const w = r() * 2 - 1; if (brown) { y = (y + .02 * w) / 1.02; d[i] = y * 3.4; } else d[i] = w; } if (brown) for (let i = 0, f = 2000; i < f; i++) d[n - f + i] = d[n - f + i] * (1 - i / f) + d[i] * (i / f); return b; }
  roomBuf(sec, bright) {
    const sr = this.c.sampleRate, n = sr * sec | 0, b = this.c.createBuffer(2, n, sr); let e = 0;
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch), r = seeded(31 + ch * 17); let y = 0; for (let i = 0; i < n; i++) { const t = i / n, a = Math.exp(-2 * Math.PI * bright * (1 - t * .75) / sr); y = (r() * 2 - 1) * (1 - a) + y * a; d[i] = y * Math.pow(1 - t, 2) * Math.exp(-4.2 * t) * Math.min(1, i / (sr * .012)); e += d[i] * d[i]; } }
    const k = .9 / Math.sqrt(e / 2); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] *= k; } return b;
  }
  // swell up over a, stay for hold, fall away over rel
  env(to, t, v, a, hold, rel) { const g = this.c.createGain(), p = g.gain; p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + a); p.setValueAtTime(v, t + a + hold); p.setTargetAtTime(0, t + a + hold, rel / 5); g.connect(to); g.end = t + a + hold + rel * 1.4; return g; }
  // struck: straight up, then ringing down over d
  hitEnv(to, t, v, d, a = .003) { const g = this.c.createGain(), p = g.gain; p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + a); p.exponentialRampToValueAtTime(Math.max(1e-5, v * .001), t + a + d); g.connect(to); g.end = t + a + d + .01; return g; }
  osc(to, type, f, t, end, det = 0) { const o = this.c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(end); return o; }
  filt(to, type, f, q = .7) { const b = this.c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; }
  noise(to, t, end, brown) { const s = this.c.createBufferSource(); s.buffer = brown ? this.brown : this.white; s.loop = true; s.connect(to); s.start(t, this.r() * 1.7); s.stop(end); return s; }
  wobble(p, t, end, rate, amt, delay = 0) { const o = this.c.createOscillator(), g = this.c.createGain(); o.frequency.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amt, t + delay + .01); o.connect(g); g.connect(p); o.start(t); o.stop(end); }

  pad(to, f, t, len, v, cut = 700, type = 'sawtooth', a = Math.min(1.2, len * .4)) { const e = this.env(to, t, v, a, Math.max(0, len - a), 1.5), l = this.filt(e, 'lowpass', cut * .5, .4); l.frequency.setValueAtTime(cut * .5, t); l.frequency.linearRampToValueAtTime(cut, t + len * .55); l.frequency.linearRampToValueAtTime(cut * .55, t + len + .8); this.osc(l, type, f, t, e.end, -6); this.osc(l, type, f, t, e.end, 7); }
  // a plucked string: a burst of noise going round a loop the length of the note (Karplus-Strong)
  str(f, dull, T) {
    const k = f.toFixed(1) + dull + T; let s = this.strs.get(k); if (s) return s; if (this.strs.size > 90) this.strs.clear();
    const sr = this.c.sampleRate, N = Math.max(2, Math.round(sr / f - dull)), n = sr * Math.min(2.4, T * 1.3) | 0, b = this.c.createBuffer(1, n, sr), d = b.getChannelData(0), r = seeded(N * 7 + 3), rho = Math.pow(.001, 1 / (f * T)); let y = 0, m = 0;
    for (let i = 0; i < N; i++) { y = (r() * 2 - 1) * .55 + y * .45; d[i] = y; m += y; } m /= N; let pk = 0; for (let i = 0; i < N; i++) { d[i] -= m; pk = Math.max(pk, Math.abs(d[i])); } for (let i = 0; i < N; i++) d[i] /= pk;
    for (let i = N; i < n; i++) d[i] = rho * ((1 - dull) * d[i - N] + dull * (i > N ? d[i - N - 1] : 0)); for (let i = 0, z = Math.min(n, sr * .05 | 0); i < z; i++) d[n - 1 - i] *= i / z; for (let i = 0; i < 30; i++) d[i] *= i / 30;
    s = { b, rate: f / (sr / (N + dull)) }; this.strs.set(k, s); return s;
  }
  pluck(to, f, t, len, v, dull = .45, T = 1.7) { const s = this.str(f, dull, T), n = this.c.createBufferSource(), e = this.env(to, t, v, .001, Math.min(len, T), .5); n.buffer = s.b; n.playbackRate.value = s.rate; n.connect(e); n.start(t); n.stop(e.end); }
  ring(to, f, t, v, d, parts) { for (const [m, a, l] of parts) if (f * m < 14000) this.osc(this.hitEnv(to, t, v * a, d * l), 'sine', f * m, t, t + d * l + .02); }
  bell(to, f, t, len, v, d = 2.6) { this.ring(to, f, t, v, d, [[1, .7, 1], [2.003, .5, .7], [3.01, .22, .45], [4.17, .16, .3], [5.43, .09, .2]]); }
  toll(to, f, t, len, v) { this.ring(to, f, t, v, 5.5, [[.5, .5, 1], [1, .6, .8], [1.19, .34, .6], [1.5, .22, .5], [2, .4, .45], [2.74, .16, .25], [4.1, .08, .15]]); this.tick(to, t, v * .25, 900, .05); }
  box(to, f, t, len, v) { this.ring(to, f, t, v, 1.5, [[1, .8, 1], [2.99, .16, .35], [5.41, .1, .12]]); this.tick(to, t, v * .1, 5200, .012); }
  mallet(to, f, t, len, v) { this.ring(to, f, t, v, .55, [[1, 1, 1], [3.98, .2, .25], [9.2, .06, .08]]); }
  bones(to, f, t, len, v) { this.ring(to, f, t, v, .3, [[1, .8, 1], [3.02, .35, .4], [6.1, .16, .2]]); this.tick(to, t, v * .5, 2300, .018); }
  flute(to, f, t, len, v) { const e = this.env(to, t, v, .07, Math.max(0, len * .92 - .07), .25), o = this.osc(e, 'triangle', f, t, e.end), p = this.osc(this.mul(e, .35), 'sine', f * 2, t, e.end); this.wobble(o.detune, t, e.end, 4.8, 14, .5); this.wobble(p.detune, t, e.end, 4.8, 14, .5); this.noise(this.filt(this.mul(e, .3), 'bandpass', f * 2, 2.5), t, e.end); }
  mul(to, v) { const g = this.g(v); g.connect(to); return g; }
  hum(to, f, t, len, v, shape = [[380, 1, 5], [860, .45, 7], [2500, .1, 9]]) { const a = Math.min(.5, len * .3), e = this.env(to, t, v, a, Math.max(0, len - a), .7), s = this.g(1), p = this.g(.35); for (const [ff, k, q] of shape) s.connect(this.filt(this.mul(e, k * 2.2), 'bandpass', ff, q)); s.connect(p); p.connect(this.filt(e, 'lowpass', Math.min(900, f * 1.5), .5)); for (const d of [-7, 6]) this.wobble(this.osc(s, 'sawtooth', f, t, e.end, d).detune, t, e.end, 5.1 + d * .03, 20, .4); }
  brass(to, f, t, len, v, cut = 1500) { const a = .07, e = this.env(to, t, v, a, Math.max(0, len * .9 - a), .3), l = this.filt(e, 'lowpass', 300, 1.1); l.frequency.setValueAtTime(260, t); l.frequency.linearRampToValueAtTime(cut, t + .16); l.frequency.setTargetAtTime(cut * .55, t + .18, .3); for (const d of [-8, 0, 8]) this.osc(l, 'sawtooth', f, t, e.end, d); }
  stac(to, f, t, len, v, cut = 1300) { const e = this.hitEnv(to, t, v, Math.max(.16, len * 1.1), .012), l = this.filt(e, 'lowpass', cut, .8); l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(cut * .3, t + .22); for (const d of [-6, 6]) this.osc(l, 'sawtooth', f, t, e.end, d); }
  tone(to, f, t, d, v, type = 'sine', f2 = f, a = .004) { const e = this.hitEnv(to, t, v, d, a), o = this.osc(e, type, f, t, e.end); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(18, f2), t + d); return o; }
  tom(to, f, t, v, d = .4) { const o = this.osc(this.hitEnv(to, t, v, d), 'sine', f * 1.7, t, t + d + .02); o.frequency.exponentialRampToValueAtTime(f, t + .07); this.tone(to, f * 3.2, t, .11, v * .42, 'triangle', f * 2); this.tick(to, t, v * .4, 700, .03); }
  tick(to, t, v, f, d, q = 1.2, type = 'bandpass') { const e = this.hitEnv(to, t, v, d, .001); this.noise(this.filt(e, type, f, q), t, e.end); }
  clank(to, f, t, v, d = .5) { this.ring(to, f, t, v, d, [[1, .5, .6], [2.76, .5, 1], [5.4, .3, .6], [8.93, .16, .3]]); this.tick(to, t, v * .5, 3200, .02); }
  clack(to, f, t, v) { this.tone(to, f, t, .05, v * .7, 'triangle', f * .8); this.tick(to, t, v, f * 1.9, .035, 5); }
  air(to, t, len, v, f1, f2, q = 1, up = .5) { const e = this.c.createGain(), p = e.gain, l = this.filt(e, 'bandpass', f1, q); p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + len * up); p.linearRampToValueAtTime(0, t + len); l.frequency.setValueAtTime(f1, t); l.frequency.linearRampToValueAtTime(f2, t + len * up); l.frequency.linearRampToValueAtTime(f1, t + len); e.connect(to); this.noise(l, t, t + len + .02); }
  rumble(to, t, d, v) { const e = this.c.createGain(), p = e.gain; p.setValueAtTime(0, t); p.linearRampToValueAtTime(v, t + .05); let x = t + .05; while (x < t + d) { x += .07 + this.r() * .16; const k = 1 - (x - t) / d; p.linearRampToValueAtTime(Math.max(0, v * k * (.35 + this.r() * .65)), Math.min(x, t + d)); } p.linearRampToValueAtTime(0, t + d + .1); e.connect(to); const l = this.filt(e, 'lowpass', 420, .5); l.frequency.setValueAtTime(700, t); l.frequency.exponentialRampToValueAtTime(130, t + d * .6); this.noise(l, t, t + d + .12, true); }
  crackle(to, t, d, v, n, lo = 1500, hi = 6000) { for (let i = 0; i < n; i++) this.tick(to, t + this.r() * this.r() * d, v * (.3 + this.r() * .7), lo + this.r() * (hi - lo), .008 + this.r() * .02, 2.5); }
}

// ---------- the score ----------
// Notes are steps of the theme's scale (0 = home, 7 = an octave up), so everything played is in key. "4:3" = step 4 held for 3 beats, "-:2" = rest.
const lines = {}; const line = s => lines[s] = lines[s] || s.split('|').map(b => { let x = 0; return b.trim().split(/\s+/).map(q => { const [n, l] = q.split(':'), o = [n === '-' ? null : +n, x, +l]; x += +l; return o; }).filter(o => o[0] !== null); });
// name: [octave above the theme's root, loudness, pan, room, echo, how to play it]
const PLAYERS = {
  pad: [1, .046, 0, .5, 0, (B, d, f, t, l, v) => B.pad(d, f, t, l, v)], glow: [2, .035, .1, .7, 0, (B, d, f, t, l, v) => B.pad(d, f, t, l, v, 1500, 'triangle')], drone: [0, .11, 0, .2, 0, (B, d, f, t, l, v) => B.pad(d, f, t, l, v, 420, 'sawtooth', 1.2)], sub: [0, .1, 0, .05, 0, (B, d, f, t, l, v) => B.pad(d, f, t, l, v, 400, 'triangle', .6)],
  harp: [2, .46, -.25, .4, .12, (B, d, f, t, l, v) => B.pluck(d, f, t, l * 2, v, .42, 1.8)], wire: [1, .44, .2, .45, .1, (B, d, f, t, l, v) => B.pluck(d, f, t, l * 1.6, v, .22, 1.5)], bass: [0, .5, 0, .08, 0, (B, d, f, t, l, v) => { B.pluck(d, f, t, l, v, .5, 1.2); B.tone(d, f, t, Math.min(.5, l + .15), v * .5); }],
  bell: [3, .15, .3, .7, .3, (B, d, f, t, l, v) => B.bell(d, f, t, l, v)], toll: [1, .2, -.1, .8, 0, (B, d, f, t, l, v) => B.toll(d, f, t, l, v)], box: [3, .21, .2, .5, .16, (B, d, f, t, l, v) => B.box(d, f, t, l, v)], wood: [2, .21, -.3, .35, .1, (B, d, f, t, l, v) => B.mallet(d, f, t, l, v)], bones: [2, .21, .25, .35, 0, (B, d, f, t, l, v) => B.bones(d, f, t, l, v)],
  flute: [3, .125, .15, .55, .14, (B, d, f, t, l, v) => B.flute(d, f, t, l, v)], hum: [2, .06, -.15, .7, .1, (B, d, f, t, l, v) => B.hum(d, f, t, l, v)], horn: [1, .06, -.1, .6, .1, (B, d, f, t, l, v) => B.brass(d, f, t, l, v, 900)], brass: [1, .085, .05, .4, 0, (B, d, f, t, l, v) => B.brass(d, f, t, l, v, 1900)], stac: [1, .165, -.2, .25, 0, (B, d, f, t, l, v) => B.stac(d, f, t, l, v)], pulse: [0, .15, 0, .1, 0, (B, d, f, t, l, v) => B.stac(d, f, t, l, v, 700)]
};
// name: [loudness, pan, room, how to hit it]
const DRUMS = {
  low: [.6, 0, .15, (B, d, t, v) => B.tom(d, 58, t, v, .42)], mid: [.52, -.25, .25, (B, d, t, v) => B.tom(d, 98, t, v, .32)], high: [.38, .3, .25, (B, d, t, v) => B.tom(d, 156, t, v, .2)], boom: [.72, 0, .45, (B, d, t, v) => { B.tom(d, 44, t, v, .95); B.tick(d, t, v * .3, 220, .2, .6); }],
  anvil: [.27, .35, .5, (B, d, t, v) => B.clank(d, 620, t, v, .7)], pipe: [.22, -.4, .5, (B, d, t, v) => B.clank(d, 410, t, v, .45)], hat: [.24, .3, .1, (B, d, t, v) => B.tick(d, t, v, 7600, .035, .8, 'highpass')], chuff: [.36, -.2, .2, (B, d, t, v) => B.tick(d, t, v, 1500, .11, .8)],
  clack: [.46, .3, .3, (B, d, t, v) => B.clack(d, 880, t, v)], clock: [.42, -.3, .3, (B, d, t, v) => B.clack(d, 1500, t, v)], clock2: [.42, .3, .3, (B, d, t, v) => B.clack(d, 1120, t, v)], twig: [.36, -.5, .35, (B, d, t, v) => B.clack(d, 2100, t, v)], crash: [.17, .1, .6, (B, d, t, v) => { B.tick(d, t, v, 5200, 1.6, .4, 'highpass'); }]
};
const MINOR = [0, 2, 3, 5, 7, 8, 10], open = c => [c, c + 4, c + 7], triad = c => [c, c + 2, c + 4];
const roll = (b, who, shape, v, every = 1) => shape.forEach((d, i) => d === null || b.p(who, b.c + d, i * every, every, v));
// The Bestiary's own tune. It opens the Den's music, and every Elder's music bends it to fit.
const THEMES = {
  den: { root: 38, scale: MINOR, five: [0, 3, 5, 7, 10], steps: 8, step: .46, mix: [.9, 1, 1], chords: [0, 5, 6, 0, 0, 5, 6, 4, 3, 0, 5, 6, 3, 5, 6, 0],
    calm: b => {
      for (const d of open(b.c)) b.p('pad', d, 0, 8, .8); b.p('sub', b.c > 3 ? b.c - 7 : b.c, 0, 7, .7, 1);
      [0, 4, 7, 9, 11, 9].forEach((d, i) => (i < 2 || b.on(.72)) && b.p('harp', b.c + d - 7, [0, 2, 3, 5, 6, 7][i], 2, i ? .5 + b.r() * .25 : .85));
      if (b.i < 8) b.line('0:3 4:3 3:2|2:4 1:2 2:2|-1:3 3:3 2:2|0:8|0:3 4:3 3:2|2:4 1:2 2:2|-1:3 3:3 1:2|4:8', b.pass % 2 ? 'hum' : 'flute', b.pass % 2 ? .9 : .7, b.pass % 2 ? 0 : -1);
      else b.line('7:4 5:2 4:2|4:6 -:2|5:3 4:1 2:4|1:4 3:4|5:3 3:3 2:2|2:4 0:4|1:3 3:3 1:2|0:8', 'box', .8, 0, b.i - 8);
    } },
  // Slow bellows, far hammers, and a scale that leans on the note just above home.
  forge: { root: 40, scale: [0, 1, 3, 5, 7, 8, 10], five: [0, 3, 5, 7, 10], steps: 8, step: .37, mix: [1.48, 1.3, 1.2], chords: [0, 0, 1, 0, 0, 0, 6, 0, 5, 5, 1, 1, 0, 6, 1, 0],
    calm: b => {
      b.p('drone', b.c === 1 ? 1 : 0, 0, 8, .75); if (b.i % 2 === 0) { b.air(0, 10, .07, 180, 620, .8); b.air(10, 6, .035, 500, 240, .8); }
      if (b.c) for (const d of open(b.c)) b.p('pad', d, 0, 8, .8); else b.p('pad', 4, 0, 8, .5);
      b.d('anvil', b.i % 2 ? '....x.......x...' : '......x.........', .5, .5); if (b.on(.4)) b.d('pipe', '...........x.x..', .5, .5);
      if (b.lvl < 2) b.line('-:8|0:6 1:2|3:4 1:4|0:8|-:8|0:3 2:3 4:2|3:4 1:4|0:8|7:6 5:2|2:8|5:6 3:2|1:8|0:3 2:3 4:2|3:4 1:4|1:4 3:4|0:8', 'wire', .8);
    },
    fight: b => {
      b.d('low', 'x..x..x.', .9); b.d('anvil', b.i % 4 === 3 ? '..x..xx.' : '..x...x.', .75); b.d('chuff', 'xxxxxxxx', .6); b.d('mid', b.i % 4 === 3 ? '......xxxxxx.x.x' : '..............x.', .7, .5);
      roll(b, 'pulse', b.c ? [0, 0, 4, 0, 0, 4, 0, 2] : [0, 0, 1, 0, 0, 2, 0, 1], .9);
    },
    elder: b => { b.d('boom', b.i % 2 ? 'x.....x.' : 'x.......', .85); b.d('pipe', '..x.x..x..x.x.xx', .7, .5); b.line('0:3 4:3 3:2|2:4 1:2 2:2|1:3 5:3 3:2|0:8|0:3 4:3 3:2|2:4 1:2 2:2|-1:3 3:3 1:2|0:8|5:3 7:3 9:2|7:4 5:4|1:3 3:3 5:2|3:8|0:3 4:3 3:2|1:4 3:4|1:3 3:3 1:2|0:8', 'brass', .9); roll(b, 'stac', [0, 4, 7, 4, 0, 4, 7, 4], .5); } },
  // Everything in it is answered by its own echo. Twelve beats, rocking like a boat.
  deep: { root: 36, scale: MINOR, five: [0, 3, 5, 7, 10], steps: 12, step: .235, mix: [1.12, 1.1, 1], echo: .705, chords: [0, 5, 3, 4, 0, 5, 2, 6, 3, 3, 0, 0, 5, 6, 4, 0],
    calm: b => {
      b.p('sub', b.c > 4 ? b.c - 7 : b.c, 0, 11, .8, 1); if (b.i % 2 === 0) b.air(0, 22, .06, 260, 900, .7, .42); for (const d of triad(b.c)) b.p('glow', d - 7, 0, 12, .9);
      const h = [0, 4, 7, 9, 7, 4]; [0, 3, 4, 6, 9, 10].forEach((s, i) => (i === 0 || b.on(.62)) && b.p('harp', b.c + h[i] - 7, s, 3, i ? .45 : .8)); if (b.on(.55)) b.p('bell', b.c + [0, 2, 4, 7][b.r() * 4 | 0], 2 + (b.r() * 9 | 0), 4, .4 + b.r() * .3);
      if (b.lvl < 2 && b.i >= 8) b.line('5:9 3:3|7:6 5:6|4:9 2:3|4:12|7:9 5:3|6:6 3:6|4:6 1:6|0:12', 'hum', .8, 0, b.i - 8);
    },
    fight: b => {
      b.d('low', 'x.....x..x..', .85); b.d('mid', b.i % 4 === 3 ? '...x..x.xxxx' : '...x....x..x', .6); b.d('hat', '..x..x..x..x', .6);
      roll(b, 'stac', [0, 4, 7, 9, 7, 4, 0, 4, 7, 9, 7, 4], .62); b.p('bass', b.c > 3 ? b.c - 7 : b.c, 0, 5, .8, 1); b.p('bass', b.c > 3 ? b.c - 7 : b.c, 6, 2, .6, 1); b.p('bass', b.c > 3 ? b.c - 3 : b.c + 4, 9, 2, .6, b.c > 3 ? 1 : 0);
    },
    elder: b => { b.d('boom', 'x...........', .9); b.line('0:4 4:5 3:3|2:6 0:3 2:3|3:4 5:5 3:3|1:9 -:3|0:4 4:5 3:3|2:6 0:3 2:3|2:4 4:5 6:3|6:12|5:4 7:5 5:3|3:9 -:3|4:4 7:5 4:3|2:12|0:4 2:5 5:3|6:6 3:6|4:4 1:5 4:3|0:12', 'hum', 1.05, 0); for (const d of open(b.c)) b.p('horn', d - (b.c > 3 ? 7 : 0), 0, 11, .6); } },
  // Seven beats, so your foot is always a little wrong. Wood, breath and small clicking things.
  wild: { root: 43, scale: [0, 2, 3, 5, 7, 9, 10], five: [0, 3, 5, 7, 10], steps: 7, step: .27, mix: [.92, .95, .95], chords: [0, 0, 3, 0, 0, 6, 3, 0, 2, 3, 0, 0, 6, 3, 4, 0],
    calm: b => {
      if (b.i % 2 === 0) b.p('drone', 0, 0, 14, .5); roll(b, 'wood', b.i % 2 ? [0, null, 2, 4, null, 7, null] : [0, null, null, 4, null, 2, 4], .7); if (b.on(.35)) b.p('wood', b.c + 9, 6, 1, .45);
      b.d('twig', ['..x....', '....x.x', '.......', 'x....x.'][b.r() * 4 | 0], .6); if (b.on(.22)) { const s = b.r() * 4; for (let i = 0; i < 5; i++) b.chirp(s + i * .28); }
      if (b.lvl < 2) b.line('-:7|-:7|5:3 4:2 3:2|4:7|2:3 4:2 3:2|1:3 -1:4|0:3 1:2 3:2|0:7|4:3 6:2 4:2|5:3 3:4|4:3 2:2 1:2|0:7|-1:3 1:2 3:2|5:3 3:4|4:3 3:2 1:2|0:7', 'flute', .85, -1);
    },
    fight: b => {
      b.d('low', b.i % 2 ? 'x..x...' : 'x..x.x.', .85); b.d('mid', '.x..x.x', .6); b.d('high', b.i % 4 === 3 ? '..x.xxxxxx.x.x' : '....x.....x..x', .65, .5); b.d('hat', 'xxxxxxx', .45);
      b.p('bass', b.c > 3 ? b.c - 7 : b.c, 0, 3, .75, b.c > 3 ? 1 : 0); b.p('bass', b.c, 3, 2, .6); b.p('bass', b.c > 2 ? b.c - 3 : b.c + 4, 5, 2, .6); roll(b, 'wood', [0, 4, 7, 2, 4, 9, 7], .5);
    },
    elder: b => { b.d('boom', 'x......', .8); b.d('mid', 'x.xx.x.xx.x.xx', .4, .5); b.line('0:3 4:2 3:2|2:3 1:2 2:2|3:3 5:2 3:2|0:7|0:3 4:2 3:2|1:3 3:2 1:2|3:3 5:2 7:2|4:7|2:3 4:2 6:2|5:3 3:4|0:3 4:2 3:2|2:7|1:3 3:2 6:2|5:3 3:4|4:3 1:2 -1:2|0:7', 'brass', .95, 0); if (b.i % 2 === 0) for (const d of [0, 4]) b.p('horn', d, 0, 13, .7, 0); } },
  // A waltz for people who have been still a long time.
  grave: { root: 34, scale: [0, 2, 3, 5, 7, 8, 11], five: [0, 2, 3, 7, 8], steps: 6, step: .32, mix: [1.33, 1.15, 1.05], chords: [0, 0, 3, 0, 5, 3, 4, 4, 0, 5, 3, 0, 3, 4, 0, 0],
    calm: b => {
      if (b.i % 4 === 0) b.p('toll', 0, 0, 6, .8, 1); b.p('drone', b.c > 3 ? b.c - 7 : b.c, 0, 6, .6, b.c > 3 ? 1 : 0); for (const d of open(b.c)) b.p('pad', d, 0, 6, .75);
      if (b.i % 2) b.d('clack', ['..x.x.', '....x.', '..x...'][b.r() * 3 | 0], .4); if (b.on(.4)) b.p('bones', b.c + [4, 7, 9][b.r() * 3 | 0], 2 + (b.r() * 2 | 0) * 2, 1, .6);
      if (b.lvl < 2) b.line('4:4 2:2|0:6|3:4 5:2|4:6|5:4 7:2|5:4 3:2|1:3 -1:3|4:6|7:4 4:2|5:4 2:2|3:4 5:2|4:2 2:4|5:4 3:2|1:4 -1:2|0:6|-:6', b.pass % 2 ? 'harp' : 'hum', b.pass % 2 ? .8 : 1, b.pass % 2 ? 1 : 1);
    },
    fight: b => {
      b.d('low', b.i % 2 ? 'x....x' : 'x.....', .95); b.d('clack', '..x.x.', .9); b.d('high', b.i % 4 === 3 ? '....xxxxxxxx' : '.......x....', .55, .5); roll(b, 'bones', b.i % 2 ? [7, 4, 2, 4, 2, 0] : [0, 2, 4, 7, 4, 2], .85); if (b.i % 4 === 3) roll(b, 'bones', [9, 7], .4, .5);
      b.p('bass', b.c > 3 ? b.c - 7 : b.c, 0, 2, .85, 1); for (const s of [2, 4]) for (const d of [0, 2]) b.p('stac', b.c + d, s, 1, .55, 1);
    },
    elder: b => { b.d('boom', 'x.....', .85); if (b.i % 2 === 0) b.p('toll', b.c > 3 ? b.c - 7 : b.c, 0, 6, .8, 1); b.line('0:2 4:3 3:1|2:3 0:2 2:1|3:2 5:3 3:1|2:3 0:3|5:2 7:3 5:1|3:4 5:2|4:2 6:3 4:1|1:3 -1:3|0:2 4:3 3:1|2:4 0:2|3:2 5:3 7:1|4:6|5:2 3:4|1:3 -1:3|0:2 2:2 4:2|0:6', 'brass', .95, 1); roll(b, 'pulse', [0, 0, 4, 0, 4, 0], .7); } },
  // Thin air, long horns, and weather that has noticed you.
  sky: { root: 33, scale: MINOR, five: [0, 3, 5, 7, 10], steps: 8, step: .35, mix: [1.07, 1.1, 1.05], echo: .525, chords: [0, 0, 6, 6, 5, 5, 6, 6, 3, 3, 0, 0, 5, 6, 0, 0],
    calm: b => {
      if (b.i % 2 === 0) { b.air(0, 9, .05, 420, 1500, 2.2, .6); b.air(7, 9, .035, 700, 340, 2.5, .4); } for (const d of open(b.c)) b.p('glow', d, 0, 8, .8, 1); b.p('sub', b.c > 3 ? b.c - 7 : b.c, 0, 8, .6, 1); if (b.i % 8 === 5) b.rumble(b.r() * 4, 7, .13);
      if (b.on(.5)) [0, 4, 7].forEach((d, i) => b.p('harp', b.c + d, 2 + i * 2, 2, .5, 1));
      if (b.lvl < 2) b.line('0:3 4:5|-:8|6:3 3:5|-:8|2:3 5:5|3:2 2:6|3:3 1:5|-:8|0:3 3:5|5:4 3:4|4:8|-:8|2:3 0:5|1:3 3:5|0:8|-:8', 'horn', 1.1, 2);
    },
    fight: b => {
      b.d('low', b.i % 2 ? 'x..xx..xx..xx.x.' : 'x..xx...x..xx...', .8, .5); b.d('high', b.i % 4 === 3 ? '....x...x.xxxxxx' : '....x.......x...', .8, .5); b.d('hat', '..x...x...x...x.', .6, .5);
      for (let i = 0; i < 16; i++) b.p('stac', b.c + [0, 0, 4, 0, 7, 0, 4, 0][i % 8] - (b.c > 4 ? 7 : 0), i * .5, .5, i % 4 ? .45 : .75, 1); b.p('bass', b.c > 3 ? b.c - 7 : b.c, 0, 3, .7, 1); b.p('bass', b.c > 3 ? b.c - 7 : b.c, 4, 3, .6, 1);
    },
    elder: b => { b.d('boom', b.i % 2 ? 'x...x.x.' : 'x...x...', .75); if (b.i % 4 === 0) { b.d('crash', 'x.......', .8); b.rumble(0, 6, .2); } b.line('0:3 4:3 3:2|2:4 0:2 2:2|3:3 6:3 3:2|1:8|2:3 5:3 4:2|2:4 0:4|1:3 3:3 6:2|3:8|3:3 7:3 5:2|5:4 3:4|4:3 7:3 4:2|2:8|2:3 5:3 7:2|6:4 3:4|0:3 4:3 3:2|0:8', 'brass', .8, 2); b.line('0:8|0:8|-1:8|-1:8|-2:8|-2:8|-1:8|-1:8|3:8|3:8|0:8|0:8|-2:8|-1:8|0:8|0:8', 'brass', .7, 1); } },
  // A lullaby played by something that has only had them described to it.
  veil: { root: 37, scale: [0, 2, 3, 6, 7, 9, 10], five: [0, 2, 3, 7, 9], steps: 8, step: .4, mix: [1.48, 1.3, 1.1], chords: [0, 0, 1, 1, 0, 0, 2, 1, 4, 4, 1, 1, 2, 1, 0, 0],
    calm: b => {
      b.d('clock', 'x.......', .5); b.d('clock2', '....x...', .5); b.p('sub', b.c, 0, 8, .6); for (const d of triad(b.c)) b.back(d, 0, 8, .05); if (b.on(.25)) b.p('bell', b.c + 4, 5, 3, .35);
      if (b.lvl < 2 || b.i % 4 < 2) b.line('4:3 5:1 4:2 2:2|4:6 -:2|3:3 5:1 3:2 1:2|5:6 -:2|4:3 5:1 4:2 2:2|7:6 -:2|6:3 4:1 2:4|3:4 1:4|8:4 6:2 4:2|6:6 -:2|5:4 3:2 1:2|3:6 -:2|4:3 2:1 4:4|3:3 1:1 3:4|2:4 0:4|0:8', 'box', .95, -1);
    },
    fight: b => {
      b.d('clock', 'x...x...x...x...', .8, .5); b.d('clock2', '..x...x...x...x.', .8, .5); b.d('low', b.i % 2 ? 'x..x..x.' : 'x..x....', .9); b.d('hat', b.i % 4 === 3 ? '......xxxxxxxxxx' : '..x...x...x...x.', .5, .5); b.d('mid', '......x...x.....', .5, .5);
      roll(b, 'pulse', [0, 0, 0, 4, 0, 0, 7, 4], .8); const a = [0, 4, 7, 9, 11, 9, 7, 4]; for (let i = 0; i < 16; i += b.i % 2 ? 1 : 2) b.p('box', b.c + a[i % 8] - 7, i * .5, .5, .38);
    },
    elder: b => { b.d('boom', 'x.......', .9); b.line('0:3 4:3 2:2|2:4 0:2 2:2|1:3 5:3 3:2|1:8|0:3 4:3 2:2|7:4 4:4|6:3 4:3 2:2|3:4 1:4|4:3 8:3 6:2|4:8|5:3 3:3 1:2|3:8|2:3 6:3 4:2|5:4 3:4|2:3 4:3 2:2|0:8', 'hum', 1.1, 0); roll(b, 'stac', [0, 2, 4, 2, 0, 2, 4, 2], .75); b.p('horn', b.c, 0, 7, .9); b.p('horn', b.c + 4, 0, 7, .8); } }
};

class Track {
  constructor(band, id, at, lvl = 0) {
    this.B = band; this.id = id; this.T = THEMES[id]; this.next = at; this.bar = 0; this.lvl = 0; this.log = null; this.strips = {};
    this.mix = this.T.mix || [1, 1, 1]; this.out = { dry: band.g(1), wet: band.g(1) }; this.out.dry.connect(band.music.dry); this.out.wet.connect(band.music.wet);
    const d = band.c.createDelay(1.5), f = band.g(.38), l = band.filt(this.out.dry, 'lowpass', 2200); d.delayTime.value = this.T.echo || this.T.step * 3; d.connect(f); f.connect(d); d.connect(l); d.connect(this.out.wet); this.echo = d;
    this.layers = [this.mix[0], 0, 0].map(v => ({ dry: band.g(v), wet: band.g(v) })); for (const y of this.layers) { y.dry.connect(this.out.dry); y.wet.connect(this.out.wet); } if (lvl) this.level(lvl, at);
  }
  ramp(o, v, t, s) { for (const g of [o.dry.gain, o.wet.gain]) { if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); } g.linearRampToValueAtTime(v, t + s); } }
  level(l, t) {
    if (l === this.lvl) return; const was = this.lvl; this.lvl = l; this.ramp(this.layers[0], this.mix[0] * (l ? .8 : 1), t, 1);
    for (const i of [1, 2]) if ((l >= i) !== (was >= i)) this.ramp(this.layers[i], l >= i ? this.mix[i] : 0, t, l >= i ? .25 : 1.6);
    if (l > was && this.bar) for (let i = was + 1; i <= l; i++) this.play(this.bar - 1, this.next - this.len, i, t + .06); // join in partway through this bar
  }
  get len() { return this.T.steps * this.T.step; }
  strip(i, who, m) { const k = i + who; return this.strips[k] = this.strips[k] || this.B.strip(this.layers[i], 1, m[0], m[1], this.echo, m[2]); }
  fill(until) { while (this.next < until) { for (let i = 0; i <= this.lvl; i++) this.play(this.bar, this.next, i, 0); this.next += this.len; this.bar++; } }
  play(bar, t0, layer, from) {
    const T = this.T, B = this.B, fn = T[['calm', 'fight', 'elder'][layer]]; if (!fn) return; const i = bar % T.chords.length, r = seeded(bar * 977 + layer * 131 + T.root * 7), me = this, n = T.scale.length, at = s => t0 + s * T.step;
    const midi = (d, o) => T.root + 12 * (o + Math.floor(d / n)) + T.scale[((d % n) + n) % n];
    const p = (who, d, s, len, v = 1, up = 0) => { const P = PLAYERS[who], t = at(s) + (s ? r() * .008 : 0); if (t < from) return; const m = midi(d, P[0] + up); if (me.log) me.log.push({ layer, who, m, t, len: len * T.step, bar, s }); P[5](B, me.strip(layer, who, P.slice(2)), hz(m), t, len * T.step, v * P[1] * (.94 + r() * .12)); };
    fn({
      i, bar, pass: Math.floor(bar / T.chords.length), c: T.chords[i], lvl: this.lvl, r, on: k => r() < k, p,
      line: (s, who, v, up = 0, k = i) => { const b = line(s)[k]; if (b) for (const [d, x, l] of b) p(who, d, x, l, v, up); },
      d: (who, pat, v, every = 1) => { const D = DRUMS[who]; for (let k = 0; k < pat.length; k++) if (pat[k] === 'x') { const t = at(k * every) + r() * .005; if (t < from) continue; if (me.log) me.log.push({ layer, who, t, bar, s: k * every }); D[3](B, me.strip(layer, who, [D[1], D[2], 0]), t, v * D[0] * (k % 4 ? .8 : 1) * (.9 + r() * .2)); } },
      air: (s, len, v, f1, f2, q, up) => at(s) >= from && B.air(me.strip(layer, 'air', [0, .3, 0]), at(s), len * T.step, v * 2.6, f1, f2, q, up),
      rumble: (s, len, v) => at(s) >= from && B.rumble(me.strip(layer, 'rumble', [0, .5, 0]), at(s), len * T.step, v * 1.8),
      chirp: s => at(s) >= from && B.tone(me.strip(layer, 'chirp', [.55, .4, .2]), 3900 + r() * 200, at(s), .05, .07, 'sine', 4300),
      back: (d, s, len, v) => { const t = at(s), L = len * T.step; if (t < from) return; const m = midi(d, 2); if (me.log) me.log.push({ layer, who: 'back', m, t, len: L, bar, s }); const e = B.env(me.strip(layer, 'back', [-.1, .6, 0]), t, v, L * .9, 0, .4), o = B.osc(B.filt(e, 'lowpass', 1500), 'triangle', hz(m), t, e.end); B.wobble(o.detune, t, e.end, .7, 13); } // swells like a note played backwards
    });
  }
  stop(t, s = 2.4) { this.ramp(this.out, 0, t, s); this.dead = t + s; }
}

// ---------- the runes ----------
// Each is played as (band, destination, note, time, strength). Strength is low when you pick the rune up and high when you speak it.
const VOICES = {
  ember: (B, d, f, t, k) => { B.crackle(d, t, .55, .5 * k, 5 + 16 * k | 0); B.air(d, t, .5, .35 * k, 350, 1300, .9, .3); B.tone(d, f, t, .4, .16 * k, 'triangle'); B.tone(d, f / 2, t, .3, .2 * k); },
  ash: (B, d, f, t, k) => { B.air(d, t, .6, .5 * k, 900, 380, .7, .12); B.tone(d, f, t, .45, .2 * k, 'triangle', f * .97, .03); B.crackle(d, t + .05, .5, .12 * k, 8 * k | 0, 900, 2600); },
  iron: (B, d, f, t, k) => { B.clank(d, f * 1.5, t, .4 * k, .4 + .8 * k); B.tone(d, f / 2, t, .12, .2 * k, 'triangle'); },
  glass: (B, d, f, t, k) => { B.bell(d, f * 2, t, 0, .2 * k, .9); for (let i = 0; i < 1 + 7 * k; i++) B.tone(d, 2300 + B.r() * 3900, t + .015 + B.r() * .28, .12 + B.r() * .16, .09 * k); B.tick(d, t, .3 * k, 5200, .03); },
  tide: (B, d, f, t, k) => { B.air(d, t, .4 + .5 * k, .42 * k, 260, 1500, .7, .38); B.tone(d, f * .75, t, .22, .25 * k, 'sine', f * 1.5, .02); B.tone(d, f, t + .08, .5, .16 * k, 'triangle'); },
  salt: (B, d, f, t, k) => { for (let i = 0; i < 6 + 20 * k; i++) B.tick(d, t + B.r() * .32, .16 * k * (.4 + B.r()), 5500 + B.r() * 4500, .01, 3); B.tone(d, f * 2, t, .22, .13 * k); B.tone(d, f, t, .3, .13 * k, 'triangle'); },
  frost: (B, d, f, t, k) => { for (const [m, x] of [[3, 0], [4.51, .06], [6.02, .13], [9.05, .2]]) B.tone(d, f * m, t + x, .6 + .7 * k, .1 * k, 'sine', f * m, .03); B.crackle(d, t, .4, .34 * k, 12 * k | 0, 5000, 10000); B.air(d, t, .6, .1 * k, 6000, 9000, 1.5, .2); },
  moon: (B, d, f, t, k) => { for (const [m, v] of [[.5, .24], [1, .2], [1.5, .07]]) { const e = B.env(d, t, v * k, .16, .15 + .3 * k, .8); B.wobble(B.osc(e, 'sine', f * m, t, e.end).detune, t, e.end, 4.2, 20, .2); } },
  root: (B, d, f, t, k) => { B.pluck(d, f / 2, t, .6, .5 * k, .5, 1.1); for (let i = 0; i < 3 + 7 * k; i++) B.tick(d, t + .05 + i * (.03 + B.r() * .02), .22 * k, 260 + i * 34, .03, 7); B.tone(d, f, t, .35, .12 * k, 'triangle'); },
  thorn: (B, d, f, t, k) => { [0, .05, .1].slice(0, k > .5 ? 3 : 1).forEach((x, i) => { B.pluck(d, f * [1, 1.5, 2][i], t + x, .25, .34 * k, .12, .5); B.tick(d, t + x, .16 * k, 4200, .012); }); },
  venom: (B, d, f, t, k) => { B.tick(d, t, .12 * k, 6200, .35, .7, 'highpass'); for (let i = 0; i < 2 + 4 * k; i++) { const x = t + i * .065 + B.r() * .03, h = 240 + B.r() * 420; B.tone(d, h, x, .07, .24 * k, 'sine', h * 2.1); } B.tone(d, f, t, .35, .13 * k, 'triangle', f * .985); },
  spore: (B, d, f, t, k) => { for (let i = 0; i < 1 + 5 * k; i++) { const x = t + i * .07 + B.r() * .02, m = [.5, .75, 1, .75, 1.5, 1][i % 6]; B.tick(d, x, .5 * k, 260 + i * 90, .09, 1.1); B.tone(d, f * m, x, .13, .24 * k, 'triangle', f * m * 1.12, .015); } },
  bone: (B, d, f, t, k) => { [0, .07, .12].slice(0, k > .5 ? 3 : 1).forEach((x, i) => { B.bones(d, f * [2, 1.5, 3][i], t + x, 0, .36 * k); B.clack(d, [1000, 1400, 820][i], t + x, .5 * k); }); },
  blood: (B, d, f, t, k) => { B.tom(d, 62, t, .5 * k, .22); B.tick(d, t, .4 * k, 330, .09, 2); if (k > .5) { B.tom(d, 54, t + .16, .42 * k, .26); B.tick(d, t + .16, .34 * k, 270, .1, 2); } B.tone(d, f, t, .5, .26 * k, 'triangle', f * .92, .02); B.air(d, t, .25, .16 * k, 300, 700, 2.5, .3); },
  hunger: (B, d, f, t, k) => { const e = B.env(d, t, .3 * k, .06, .12 + .2 * k, .2), l = B.filt(e, 'lowpass', 300, 4), o = B.osc(l, 'sawtooth', f / 4, t, e.end); l.frequency.setValueAtTime(250, t); l.frequency.linearRampToValueAtTime(950, t + .16); l.frequency.linearRampToValueAtTime(220, t + .45); B.wobble(o.detune, t, e.end, 27, 190); B.tone(d, f, t, .3, .1 * k, 'triangle', f * .9); },
  rot: (B, d, f, t, k) => { const e = B.env(d, t, .3 * k, .02, .1 + .12 * k, .25), l = B.filt(e, 'lowpass', 900, 9); B.osc(l, 'sawtooth', f / 2, t, e.end, -22); B.osc(l, 'sawtooth', f / 2, t, e.end, 24); l.frequency.setValueAtTime(1300, t); l.frequency.exponentialRampToValueAtTime(170, t + .3); B.tone(d, 330, t + .1, .08, .16 * k, 'sine', 130); B.tone(d, f, t, .3, .1 * k, 'triangle'); },
  gale: (B, d, f, t, k) => { B.air(d, t, .5 + .5 * k, .75 * k, f * 1.4, f * 3.6, 5, .35); B.air(d, t + .08, .5, .25 * k, 700, 2400, 1.2, .4); B.tone(d, f * 2, t, .45, .09 * k, 'sine', f * 2, .09); },
  storm: (B, d, f, t, k) => { B.tick(d, t, .6 * k, 2600, .07, .5); B.tone(d, f * 6, t, .1, .16 * k, 'sawtooth', f); if (k > .5) { B.tick(d, t + .06, .35 * k, 1800, .09, .5); B.rumble(d, t + .03, 1.1, 1.1 * k); } B.tone(d, f, t, .3, .12 * k, 'triangle'); },
  stone: (B, d, f, t, k) => { B.tone(d, 125, t, .28, .5 * k, 'sine', 46); B.tick(d, t, .8 * k, 480, .16, .8); B.crackle(d, t + .03, .4, .8 * k, 14 * k | 0, 400, 1500); B.tone(d, f, t, .22, .2 * k, 'triangle'); },
  star: (B, d, f, t, k) => { [1, 1.5, 2, 3, 4].slice(0, k > .5 ? 5 : 2).forEach((m, i) => B.ring(d, f * m, t + i * .045, .13 * k, .9, [[1, 1, 1], [2, .4, .5], [4.1, .15, .3]])); },
  shadow: (B, d, f, t, k) => { const L = .2 + .28 * k, e = B.c.createGain(), l = B.filt(e, 'lowpass', 800, 1); e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(.34 * k, t + L); e.gain.linearRampToValueAtTime(0, t + L + .05); e.connect(d); for (const q of [-14, 13]) B.osc(l, 'sawtooth', f / 2, t, t + L + .07, q); B.tone(d, f, t + L * .7, .5, .1 * k, 'sine', f * .99, .03); B.air(d, t, L + .1, .2 * k, 300, 1500, 1, .9); },
  dream: (B, d, f, t, k) => { [.5, .75, 1].slice(0, k > .5 ? 3 : 1).forEach((m, i) => { for (const q of [-11, 11]) { const e = B.env(d, t + i * .15, .11 * k, .1, .15, .9); B.wobble(B.osc(e, 'triangle', f * m, t + i * .15, e.end, q).detune, t, e.end, 2.2, 38, .1); } }); if (k > .5) B.box(d, f * 2, t + .45, 0, .16 * k); },
  echo: (B, d, f, t, k) => { for (let i = 0; i < 1 + 3 * k; i++) { B.tone(d, f, t + i * .13, .28, .24 * k * Math.pow(.55, i), 'triangle'); B.tone(d, f * 2, t + i * .13, .2, .1 * k * Math.pow(.55, i)); } },
  mirror: (B, d, f, t, k) => { B.tone(d, f, t, .5, .13 * k, 'sine', f * 2, .02); B.tone(d, f * 4, t, .5, .07 * k, 'sine', f * 2, .02); B.bell(d, f * 2, t + .02, 0, .09 * k, .9); B.tone(d, f, t, .4, .1 * k, 'triangle'); }
};

// evens out how loud the runes are against each other
const RUNE_VOL = { ember: 1.33, ash: 1.19, iron: 1.17, glass: 1.27, tide: .72, salt: 4, frost: .85, moon: .3, root: 1.9, thorn: 1.8, venom: 1.3, spore: 1, bone: 1.1, blood: 1.5, hunger: 1, rot: .56, gale: .85, storm: 1, stone: 2.4, star: .72, shadow: .7, dream: .45, echo: 2.1, mirror: 2.2 };
const say = (B, to, r, f, t, k) => { try { VOICES[r](B, B.mul(to, RUNE_VOL[r]), f, t, k); } catch (e) { console.error(e); } }; // a sound that goes wrong must never stop a fight

// ---------- playing it ----------
const AU = {
  band: null, vol: { music: 0, fx: 0 },
  // Browsers only allow sound after a click or key press, so this is called from those.
  wake() { if (!S.sound || this.broken) return null; try { if (!this.band) { this.band = new Band(new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' })); this.volumes(0); SAMP.load(this.band); } if (this.band.c.state !== 'running' && !document.hidden) this.band.c.resume(); return this.band; } catch (e) { this.broken = true; console.error(e); return null; } },
  // a slider's halfway point should sound like half, so the numbers are curved
  volumes(s = .08) { if (!this.band) return; const t = this.band.c.currentTime; for (const [b, v, k] of [['music', S.music, 1.5], ['fx', S.fx, 1.35], ['world', S.amb, 1.5]]) { const g = this.band[b].out.gain, x = Math.pow(v, 1.7) * k; g.cancelScheduledValues(t); g.setValueAtTime(s ? g.value : x, t); if (s) g.linearRampToValueAtTime(x, t + s); } },
  toggle() { if (S.sound) { this.wake(); MUS.sync(); } else if (this.band) this.band.c.suspend(); }
};
const MUS = {
  want: ['den', 0], cur: null, old: [],
  set(id, lvl) { this.want = [id, lvl]; this.sync(); },
  key() { return THEMES[this.want[0]]; },
  sync() {
    const B = AU.band; if (!B || !S.sound || B.c.state !== 'running') return; const t = B.c.currentTime, [id, lvl] = this.want; this.old = this.old.filter(o => { if (o.dead > t - 4) return true; o.out.dry.disconnect(); o.out.wet.disconnect(); return false; });
    if (!S.music) { if (this.cur) { this.cur.stop(t, .3); this.old.push(this.cur); this.cur = null; } return; }
    if (!this.cur || this.cur.id !== id) { if (this.cur) { this.cur.stop(t); this.old.push(this.cur); } this.cur = new Track(B, id, t + (this.cur ? .9 : .15)); } this.cur.level(lvl, t);
    if (this.cur.next < t) this.cur.next = t + .05; this.cur.fill(t + .9);
  },
  // step back for a moment so a big sound can be heard
  dip(to = .35, s = 1.4) { const B = AU.band; if (!B) return; const g = B.duck.gain, t = B.c.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + .06); g.setValueAtTime(to, t + s * .5); g.linearRampToValueAtTime(1, t + s); }
};
// The rune notes are the five safest notes of whatever is playing, over about two octaves.
const runeHz = r => { const T = MUS.key(), i = RUNE_ORD[r] % 12; let b = T.root; while (b < 55) b += 12; return hz(b + 12 * Math.floor(i / 5) + T.five[i % 5]); };
const keyHz = (d, base = 60) => { const T = MUS.key(), n = T.scale.length; let b = T.root; while (b < base) b += 12; return hz(b + 12 * Math.floor(d / n) + T.scale[((d % n) + n) % n]); };
const fx = f => (...a) => { const B = AU.wake(); if (B && S.fx > 0) f(B, B.c.currentTime + .005, ...a); };
const SND = {
  pick: fx((B, t, r) => say(B, B.near, r, runeHz(r), t, .45)),
  cast: fx((B, t, rs) => { const gap = Math.min(.13, Math.max(.08, MUS.key().step / 4)); rs.forEach((r, i) => { say(B, B.room, r, runeHz(r), t + i * gap, .95); if (rs.indexOf(r) === i) SAMP.play(B, B.room, r + '-swell', t + i * gap, 1 / Math.sqrt(new Set(rs).size)); }); }),
  sig: fx((B, t, r) => { MUS.dip(.5, 1.1); B.air(B.far, t, .5, .4, 250, 1800, 1, .85); if (r) { say(B, B.far, r, runeHz(r), t + .3, 1.15); say(B, B.room, r, runeHz(r) / 2, t + .42, .8); } B.tom(B.far, 52, t + .3, .55, .7); for (const d of [0, 4, 7]) B.brass(B.far, keyHz(d, 48), t + .3, .55, .1, 1500); }),
  hit: fx((B, t, n, src, runes) => { const k = Math.min(1, .4 + n / 60); if ((src === 'burn' || src === 'poison') && SAMP.play(B, B.near, src, t, .6 + .4 * k)) return; if (runes && src !== 'burn' && src !== 'poison' && SAMP.hit(B, t, n, runes, B.near)) return; if (src === 'burn') { B.crackle(B.near, t, .3, .65 * k, 14); B.air(B.near, t, .28, .4 * k, 500, 1500, .8, .2); return; } if (src === 'poison') { for (let i = 0; i < 3; i++) B.tone(B.near, 260 + B.r() * 200, t + i * .05, .09, .3 * k, 'sine', 640); return; } B.tone(B.near, 210, t, .2 + .12 * k, .75 * k, 'sine', 52); B.tone(B.near, 420, t, .07, .3 * k, 'triangle', 150); B.tick(B.near, t, 1.1 * k, 1100 + 900 * k, .07, .6); if (n > 25) { B.tom(B.room, 50, t, .6, .5); B.tick(B.room, t, .28, 3000, .18, .5); } }),
  hurt: fx((B, t, n = 8) => { const k = Math.min(1, .45 + n / 40); B.tom(B.near, 66, t, .6 * k, .3); B.tick(B.near, t, .9 * k, 520, .12, .7); B.tone(B.near, keyHz(1, 48), t, .28, .13 * k, 'sawtooth', keyHz(0, 36)); }),
  // a rune landing on you (a foe's spell), when the workshop has made one for it
  burst: fx((B, t, r, pan = 0, k = .8) => { SAMP.hit(B, t, 8, [r], B.side(pan, .25), k); }),
  tock: fx((B, t, n) => { B.clack(B.near, n < 4 ? 1300 : 960, t, n < 4 ? .34 : .2); }),
  blocked: fx((B, t) => { B.clank(B.near, 340, t, .42, .28); B.tick(B.near, t, .8, 700, .07); }),
  st: fx((B, t, s, mine) => { if (!mine) return; if (s === 'block') { B.tick(B.near, t, .28, 380, .08); B.tone(B.near, 190, t, .1, .2, 'triangle', 140); } else if (s === 'ward') B.clank(B.near, keyHz(0, 60), t, .12, .3); else if (s === 'thorns') say(B, B.near, 'thorn', keyHz(4, 60), t, .3); else if (s === 'shroud') B.air(B.near, t, .3, .2, 400, 1300, 1, .6); else if (['numb', 'frail', 'snare'].includes(s)) { B.tone(B.room, keyHz(1, 48), t, .5, .2, 'triangle', keyHz(0, 48) * .97, .03); B.tone(B.room, keyHz(3, 48) * 1.03, t, .5, .1, 'sawtooth', keyHz(2, 48) * .95, .03); } }),
  heal: fx((B, t) => [0, 2, 4].forEach((d, i) => B.tone(B.room, keyHz(d, 66), t + i * .055, .45, .17, 'sine', undefined, .02))),
  star: fx((B, t, i, back) => { B.bell(B.room, keyHz(i, 60), t, 0, back ? .05 : .13, .9); if (!back) B.pluck(B.near, keyHz(i, 48), t, 0, .2, .3, .7); }),
  nap: fx((B, t) => [7, 4, 2, 0].forEach((d, i) => B.box(B.room, keyHz(d, 72), t + i * .13, 0, .13))),
  fresh: fx((B, t) => [0, 2, 4, 7].forEach((d, i) => B.bell(B.room, keyHz(d, 70), t + .2 + i * .07, 0, .11, 1.1))),
  great: fx((B, t) => { MUS.dip(.2, 3); B.tom(B.far, 46, t, .8, 1.2); [0, 2, 4, 7, 9, 11, 14].forEach((d, i) => B.bell(B.far, keyHz(d, 58), t + i * .09, 0, .15, 2.2)); for (const d of [0, 4, 7, 9]) B.brass(B.far, keyHz(d, 46), t + .62, 1.2, .1, 2100); B.tick(B.far, t + .62, .16, 5200, 1.4, .4, 'highpass'); }),
  die: fx((B, t, elder) => { B.tone(B.room, 190, t, .7, .42, 'sawtooth', 38); B.tick(B.room, t, .8, 480, .45, .6); if (elder) { MUS.dip(.15, 3); B.tom(B.far, 40, t, .9, 1.5); B.rumble(B.far, t, 2.2, 1.2); B.toll(B.far, keyHz(0, 40), t + .1, 0, .3); } }),
  bind: fx((B, t) => { MUS.dip(.45, 1.6); [0, 4, 7, 9, 11].forEach((d, i) => B.pluck(B.room, keyHz(d, 55), t + i * .085, 1, .34, .35, 1.6)); B.hum(B.far, keyHz(0, 55), t + .25, .7, .09); B.hum(B.far, keyHz(4, 55), t + .25, .7, .08); }),
  level: fx((B, t) => [0, 2, 4, 7, 9].forEach((d, i) => B.brass(B.room, keyHz(d, 58), t + i * .075, i === 4 ? .6 : .1, .1, 2200))),
  // always bright, whatever the place's own key: three quick horn calls, a held chord with drums under it, and bells running up over the top
  win: fx((B, t, big) => {
    const T = MUS.key(); let r = T.root; while (r < 50) r += 12; while (r > 61) r -= 12; const n = s => hz(r + s), h = big ? 1.25 : 1, at = t + (big ? .62 : .42); MUS.dip(.12, big ? 4.2 : 2.6);
    [[0, 0], [7, .14], [12, .28], ...(big ? [[16, .45]] : [])].forEach(([s, d]) => { B.brass(B.far, n(s), t + d, .1, .11, 2000); B.pluck(B.room, n(s + 12), t + d, 0, .2, .3, .8); }); B.tom(B.far, 62, t, .5, .5);
    for (const s of [0, 4, 7, 12, 16]) B.brass(B.far, n(s), at, .85 * h, s > 7 ? .1 : .085, 2300); B.tom(B.far, 46, at, .8 * h, 1); B.tom(B.far, 70, at + .02, .35, .4); B.tick(B.far, at, .13 * h, 5600, 1.2, .4, 'highpass'); B.tone(B.room, n(-12), at, .9, .16, 'triangle');
    [12, 16, 19, 24, 28, 31, 36].forEach((s, i) => B.bell(B.room, n(s), at + .1 + i * .07, 0, .075, 1.4)); if (big) { for (const s of [5, 9, 12, 17]) B.brass(B.far, n(s), at + 1.05, .3, .08, 2300); for (const s of [0, 4, 7, 12, 16, 19]) B.brass(B.far, n(s), at + 1.4, 1.2, .08, 2600); B.tom(B.far, 42, at + 1.4, .95, 1.6); B.tick(B.far, at + 1.4, .16, 5200, 1.6, .4, 'highpass'); [24, 28, 31, 36, 40].forEach((s, i) => B.bell(B.far, n(s), at + 1.45 + i * .08, 0, .09, 2.2)); }
  }),
  // the sun is being dragged, and a shadow has just reached something
  graze: fx((B, t, i) => { B.pluck(B.near, keyHz(Math.min(9, i), 60), t, 0, .13, .25, .4); }),
  lose: fx((B, t) => { MUS.dip(.1, 4); [7, 5, 4, 2, 1, 0].forEach((d, i) => B.hum(B.far, keyHz(d, 46), t + i * .24, i === 5 ? 1.3 : .2, .16)); B.toll(B.far, keyHz(0, 34), t + 1.2, 0, .3); }),
  start: fx((B, t) => { B.tom(B.far, 70, t, .5, .5); B.tom(B.far, 54, t + .18, .65, .8); B.air(B.far, t, .4, .25, 300, 1500, 1, .8); }),
  elder: fx((B, t) => { MUS.dip(.25, 2.4); B.tom(B.far, 38, t, .95, 1.8); B.rumble(B.far, t, 2, 1); for (const d of [0, 1, 4]) B.brass(B.far, keyHz(d, 34), t + .05, 1.3, .13, 1100); }),
  page: fx((B, t) => { B.air(B.near, t, .17, .22, 1500, 4200, .8, .4); B.tick(B.near, t + .13, .16, 900, .04); }),
  tap: fx((B, t) => { B.clack(B.near, 620, t, .5); })
};
for (const e of ['click', 'touchend', 'keydown']) document.addEventListener(e, () => { if (!S.sound) return; const B = AU.wake(); if (B && !MUS.cur) B.c.resume().then(() => MUS.sync()).catch(() => { }); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { const B = AU.band; if (!B) return; if (document.hidden) B.c.suspend(); else if (S.sound) B.c.resume().then(() => MUS.sync()).catch(() => { }); });
setInterval(() => MUS.sync(), 150);
