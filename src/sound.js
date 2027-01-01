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
  // Move a volume to v, starting at t and as good as there s seconds later. It sets out from wherever the volume is by then, even in the middle of another move, so nothing ever jumps or clicks
  ease(p, v, t, s) { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, Math.max(.004, s / 4)); }
  // a blow: a body that drops, a crack on top, and a snarl of overdriven noise. k: how hard, from 0 to 1 and a bit. r: the rune it was struck with, if any, which then gives it a first thump of its own (THUMPS)
  punch(to, t, k, r) {
    if (!this.dirt) { const w = this.dirt = this.c.createWaveShaper(), q = new Float32Array(513); for (let i = 0; i < 513; i++) q[i] = Math.tanh((i / 256 - 1) * 5) * .8; w.curve = q; w.connect(this.filt(this.strip(this.fx, 1.15, 0, .12), 'lowpass', 4200, .5)); }
    const own = THUMPS[r]; if (own) {
      const [v, f, f2, d, grit, gd, gv, more] = own, o = this.mul(to, v), w = this.mul(this.dirt, v); this.tone(o, f * (1 + .15 * k), t, d * (.7 + .5 * k), .42 * k, 'sine', f2); this.tick(w, t + .002, gv * k, grit, gd * (.6 + .6 * k), .8); this.tone(w, f * 1.7, t, .07 + .1 * k, .32 * k * Math.min(1, gv), 'sawtooth', f2 * 1.6); more(this, o, t, k, w);
      if (k > .75) { this.tom(to, f2 + 6, t, .55 * k, .5); this.rumble(to, t + .02, .55, .42 * k); } return;
    }
    this.tone(to, 190 + 50 * k, t, .17 + .16 * k, .42 * k, 'sine', 40); this.tick(to, t, 1.7 * k, 1500 + 700 * k, .05 + .05 * k, .5); this.tick(to, t, .5 * k, 4600, .028, .7, 'highpass');
    this.tone(this.dirt, 330 + 90 * k, t, .12 + .15 * k, .5 * k, 'sawtooth', 70); this.tick(this.dirt, t + .003, 1.1 * k, 900, .1 + .1 * k, .7); // most of it in the middle, where the speaker of a phone can still be heard
    if (k > .75) { this.tom(to, 46, t, .62 * k, .5); this.rumble(to, t + .02, .55, .5 * k); }
  }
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
  // forge, deep, wild, grave and sky: see score.js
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
  // fade: how long it takes to come in
  constructor(band, id, at, lvl = 0, fade = 0) {
    this.B = band; this.id = id; this.T = THEMES[id]; this.next = at; this.bar = 0; this.lvl = 0; this.log = null; this.strips = {}; this.did = new Set();
    this.mix = this.T.mix || [1, 1, 1]; this.out = { dry: band.g(fade ? 0 : 1), wet: band.g(fade ? 0 : 1) }; if (fade) this.ramp(this.out, 1, at, fade); this.out.dry.connect(band.music.dry); this.out.wet.connect(band.music.wet);
    const d = band.c.createDelay(1.5), f = band.g(.38), l = band.filt(this.out.dry, 'lowpass', 2200); d.delayTime.value = this.T.echo || this.T.step * 3; d.connect(f); f.connect(d); d.connect(l); d.connect(this.out.wet); this.echo = d;
    this.layers = [this.mix[0], 0, 0].map(v => ({ dry: band.g(v), wet: band.g(v) })); for (const y of this.layers) { y.dry.connect(this.out.dry); y.wet.connect(this.out.wet); } if (lvl) this.level(lvl, at);
  }
  ramp(o, v, t, s) { for (const g of [o.dry.gain, o.wet.gain]) this.B.ease(g, v, t, s); }
  level(l, t) {
    if (l === this.lvl) return; const was = this.lvl; this.lvl = l; this.ramp(this.layers[0], this.mix[0] * (l ? .8 : 1), t, 1.8);
    for (const i of [1, 2]) if ((l >= i) !== (was >= i)) this.ramp(this.layers[i], l >= i ? this.mix[i] : 0, t, l >= i ? .9 : 2.6);
    // whoever joins in does so on the next beat of this bar, and in the bar after it if that has been written down already
    if (l > was) for (let b = Math.max(0, this.bar - 2); b < this.bar; b++) { const t0 = this.next - (this.bar - b) * this.len, from = this.beat(t + .05, t0); if (t0 + this.len > from) for (let i = was + 1; i <= l; i++) this.once(b, t0, i, from); }
  }
  get len() { return this.T.steps * this.T.step; }
  beat(t, t0 = this.next - this.len) { const q = this.T.step * 2; return t0 + Math.ceil((t - t0) / q - .001) * q; } // the first beat at or after t
  once(bar, t0, layer, from) { const k = bar * 3 + layer; if (this.did.has(k)) return; this.did.add(k); this.did.delete(k - 12); this.play(bar, t0, layer, from); }
  strip(i, who, m) { const k = i + who; return this.strips[k] = this.strips[k] || this.B.strip(this.layers[i], 1, m[0], m[1], this.echo, m[2]); }
  // now: if the page was busy for so long that a bar should have begun already, it is joined where it would be by now, and the beat goes on as if nothing had happened
  fill(until, now = 0) { while (this.next < until) { if (this.next + this.len > now) for (let i = 0; i <= this.lvl; i++) this.once(this.bar, this.next, i, this.next < now ? now + .04 : 0); this.next += this.len; this.bar++; } }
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

// The first moment of a blow, which tells you what hit you before its own sound has opened up (Band.punch):
// [how loud, the body from this pitch, down to this one, over this long, the grit in it: pitch, length, how much, and what makes it that rune and no other (o: clean, w: overdriven)]
const THUMPS = {
  ember: [.62, 150, 46, .2, 700, .13, 1.1, (B, o, t, k, w) => { B.air(w, t, .17, .5 * k, 380, 2300, .7, .14); B.crackle(o, t, .16, 1.3 * k, 12, 1200, 4200); }], // a burst of flame
  ash: [1.54, 112, 36, .3, 260, .16, 1.3, (B, o, t, k) => { B.tick(o, t, 1.5 * k, 420, .15, .5); B.air(o, t, .2, .4 * k, 1100, 420, .7, .1); }], // soot coming down all at once
  iron: [.68, 172, 60, .12, 1900, .03, .8, (B, o, t, k, w) => { B.clank(o, 318, t, 1.1 * k, .34); B.clank(w, 471, t, .5 * k, .12); }], // a gate struck
  glass: [1.55, 236, 90, .07, 4200, .03, .9, (B, o, t, k) => { B.tick(o, t, 1.5 * k, 5600, .05, .5, 'highpass'); for (const f of [2310, 3170, 4480]) B.tone(o, f, t, .1, .24 * k); B.crackle(o, t + .01, .14, 1.3 * k, 9, 3200, 9000); }], // a pane going
  tide: [.48, 128, 40, .24, 300, .06, .3, (B, o, t, k) => { B.tick(o, t, 1.1 * k, 3600, .1, .6, 'highpass'); B.air(o, t, .2, .5 * k, 1500, 300, 1.4, .05); [[230, .012], [330, .055], [270, .1]].forEach(([f, x], i) => B.tone(o, f, t + x, .085, (.95 - i * .2) * k, 'sine', f * 2.9)); }], // a wave breaking on you
  salt: [1.32, 200, 74, .09, 2600, .05, .9, (B, o, t, k) => { for (let i = 0; i < 16; i++) B.tick(o, t + i * .006, (1.5 - i * .07) * k, 4800 + B.r() * 4200, .012, 1.6); }], // a handful of it, flung
  frost: [1.7, 182, 64, .1, 3400, .02, 1, (B, o, t, k) => { B.tick(o, t, 1.6 * k, 4300, .018, 1); B.tick(o, t + .032, 1.3 * k, 6900, .016, 1); B.tone(o, 1960, t, .07, .34 * k, 'triangle', 860); B.crackle(o, t + .03, .1, .9 * k, 6, 5000, 9500); }], // ice cracking across
  moon: [.92, 98, 49, .42, 300, .05, .5, (B, o, t, k) => { B.tone(o, 196, t, .36, .5 * k, 'triangle', 190); B.tone(o, 294, t, .28, .36 * k, 'sine', 288); B.tick(o, t, .6 * k, 620, .05, .7); }], // a great soft gong
  root: [.55, 150, 58, .13, 620, .07, .9, (B, o, t, k, w) => { B.clack(o, 300, t, 1.4 * k); B.clack(o, 212, t + .03, 1.2 * k); B.pluck(w, 82, t, .12, .8 * k, .5, .5); }], // a trunk swung
  thorn: [.68, 214, 76, .08, 2100, .025, .8, (B, o, t, k) => { [0, .024, .052].forEach((x, i) => { B.tick(o, t + x, (1.6 - i * .3) * k, 3900 - i * 500, .016, 1.4); B.pluck(o, [330, 440, 262][i], t + x, .05, .5 * k, .1, .3); }); }], // a whip, and its barbs
  venom: [1.1, 158, 54, .12, 900, .06, .6, (B, o, t, k) => { B.tick(o, t, 1 * k, 4800, .15, .6, 'highpass'); B.tone(o, 560, t, .08, .5 * k, 'sine', 130); B.tone(o, 230, t + .06, .08, .5 * k, 'sine', 690); }], // spat, and it sizzles
  spore: [1.13, 138, 52, .14, 380, .08, .8, (B, o, t, k) => { [0, .055].forEach((x, i) => { B.tick(o, t + x, (1.6 - .5 * i) * k, 440 + 240 * i, .07, .8); B.tone(o, 340 + 130 * i, t + x, .09, .5 * k, 'triangle', 120); }); }], // a puffball, trodden on
  bone: [.93, 190, 56, .13, 1250, .07, 1.1, (B, o, t, k, w) => { [1000, 1420, 790].forEach((f, i) => B.clack(o, f, t + i * .019, (1.5 - i * .2) * k)); B.tick(w, t + .03, 1 * k, 1700, .05, 1); }], // teeth going in
  blood: [.87, 92, 50, .22, 330, .08, .9, (B, o, t, k) => { B.tom(o, 72, t, .9 * k, .2); B.tom(o, 58, t + .1, .8 * k, .24); B.tick(o, t, 1.2 * k, 340, .08, 1.2); }], // a heart, twice
  hunger: [.87, 164, 52, .16, 560, .13, 1, (B, o, t, k, w) => { const s = B.tone(w, 128, t, .24, 1 * k, 'sawtooth', 62); B.wobble(s.detune, t, t + .24, 31, 260); }], // a snarl, and it has you
  rot: [1.03, 124, 38, .26, 420, .09, .7, (B, o, t, k, w) => { B.tone(w, 262, t, .22, .7 * k, 'sawtooth', 58); B.tone(o, 277, t, .24, .5 * k, 'triangle', 66); }], // something giving way
  gale: [.44, 166, 68, .1, 1300, .08, .5, (B, o, t, k) => { B.air(o, t, .2, 1.1 * k, 620, 3600, 1.3, .22); B.tick(o, t, 1.1 * k, 1500, .06, .5); }], // a slap of wind
  storm: [1.66, 130, 36, .18, 2600, .05, 1.1, (B, o, t, k, w) => { B.tick(o, t, 2.4 * k, 5200, .04, .5, 'highpass'); B.tone(w, 1900, t, .12, 1.3 * k, 'sawtooth', 110); B.tick(o, t + .028, 2 * k, 2500, .06, .5); }], // the spark jumps
  stone: [1.27, 106, 33, .32, 460, .13, 1.2, (B, o, t, k) => { B.tick(o, t, 1.5 * k, 500, .12, .8); B.crackle(o, t + .01, .2, 1.8 * k, 12, 380, 1500); }], // a boulder set down hard
  star: [.72, 204, 78, .1, 5200, .02, .5, (B, o, t, k) => { B.ring(o, 1568, t, .6 * k, .34, [[1, .8, 1], [1.5, .6, .8], [2.98, .4, .5]]); B.tick(o, t, .9 * k, 7200, .03, .7); }], // a bright one
  shadow: [.99, 84, 29, .36, 190, .2, 1.3, (B, o, t, k, w) => { B.tick(o, t, 1.4 * k, 230, .2, .7); B.tone(w, 97, t, .26, .7 * k, 'sawtooth', 44); B.air(o, t, .2, .7 * k, 1900, 500, 5, .1); }], // the light going out
  dream: [.83, 131, 64, .34, 340, .06, .4, (B, o, t, k) => { for (const q of [-16, 15]) B.wobble(B.osc(B.hitEnv(o, t, .36 * k, .36, .012), 'triangle', 262, t, t + .4, q).detune, t, t + .4, 6, 70); B.tick(o, t, .9 * k, 520, .09, .6); }], // a pillow with something in it
  echo: [.98, 176, 60, .1, 1100, .05, .8, (B, o, t, k, w) => { for (let i = 1; i < 4; i++) { const v = Math.pow(.66, i) * k, x = t + i * .062; B.tone(o, 190, x, .09, .6 * v, 'sine', 62); B.tick(o, x, 1.5 * v, 1150, .035, .7); B.tick(w, x, .7 * v, 1100, .04, .8); } }], // it lands, and lands, and lands
  mirror: [1.7, 190, 60, .12, 3100, .025, .6, (B, o, t, k) => { B.tone(o, 620, t, .15, .5 * k, 'triangle', 2480); B.tone(o, 2480, t, .15, .34 * k, 'sine', 620); B.tick(o, t, 1.2 * k, 3600, .03, .8); }] // up and down at once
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
  toggle() { if (S.sound) { const B = this.wake(); if (B) this.open(B); MUS.sync(); } else if (this.band) { const B = this.band; B.ease(B.main.gain, 0, B.c.currentTime, .2); setTimeout(() => { if (!S.sound) B.c.suspend(); }, 260); } },
  // everything comes up together after a silence, and not in the middle of a note at full strength
  open(B) { const g = B.main.gain, t = B.c.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(0, t); g.setTargetAtTime(.8, t + .02, .16); }
};
const MUS = {
  want: ['den', 0], cur: null, old: [],
  set(id, lvl) { this.want = [id, lvl]; this.sync(); },
  key() { return THEMES[this.want[0]]; },
  sync() {
    const B = AU.band; if (!B || !S.sound || B.c.state !== 'running') return; const t = B.c.currentTime, [id, lvl] = this.want; this.old = this.old.filter(o => { if (o.dead > t - 4) return true; o.out.dry.disconnect(); o.out.wet.disconnect(); return false; });
    if (!S.music) { if (this.cur) { this.cur.stop(t, .3); this.old.push(this.cur); this.cur = null; } return; }
    if (!this.cur || this.cur.id !== id) { const was = this.cur, back = this.old.find(o => o.id === id && o.dead > t + .3); if (was) { was.stop(t, 4.6); this.old.push(was); }
      if (back) { this.old = this.old.filter(o => o !== back); back.dead = 0; back.ramp(back.out, 1, t, 2); this.cur = back; } // it had not quite gone yet
      else this.cur = new Track(B, id, was ? was.beat(t + .25) : t + .15, 0, was ? 1.3 : .8); /* the new piece comes in on a beat of the old one */ } this.cur.level(lvl, t);
    this.cur.fill(t + 1.8, t);
  },
  // step back for a moment so a big sound can be heard
  // Several sounds may ask at once: the music stays as low as the one that needs it lowest, and comes back once, when the last of them is done
  dips: [],
  dip(to = .35, s = 1.4) {
    const B = AU.band; if (!B) return; const g = B.duck.gain, t = B.c.currentTime, low = L => L.reduce((m, d) => Math.min(m, d.to), 1); this.dips = this.dips.filter(d => d.end > t); this.dips.push({ to: .16 + .84 * to, end: t + s * .55 });
    B.ease(g, low(this.dips), t, .4); for (const d of this.dips.slice().sort((a, b) => a.end - b.end)) g.setTargetAtTime(low(this.dips.filter(x => x.end > d.end)), d.end, .38);
  }
};
// The rune notes are the five safest notes of whatever is playing, over about two octaves.
const runeHz = r => { const T = MUS.key(), i = RUNE_ORD[r] % 12; let b = T.root; while (b < 55) b += 12; return hz(b + 12 * Math.floor(i / 5) + T.five[i % 5]); };
const keyHz = (d, base = 60) => { const T = MUS.key(), n = T.scale.length; let b = T.root; while (b < base) b += 12; return hz(b + 12 * Math.floor(d / n) + T.scale[((d % n) + n) % n]); };
const fx = f => (...a) => { const B = AU.wake(); if (B && S.fx > 0) f(B, B.c.currentTime + .005, ...a); };
const SND = {
  pick: fx((B, t, r) => say(B, B.near, r, runeHz(r), t, .45)),
  cast: fx((B, t, rs) => { const gap = Math.min(.13, Math.max(.08, MUS.key().step / 4)); rs.forEach((r, i) => { say(B, B.room, r, runeHz(r), t + i * gap, .95); if (rs.indexOf(r) === i) SAMP.play(B, B.room, r + '-swell', t + i * gap, 1 / Math.sqrt(new Set(rs).size)); }); }),
  sig: fx((B, t, r) => { MUS.dip(.5, 1.1); B.air(B.far, t, .5, .4, 250, 1800, 1, .85); if (r) { say(B, B.far, r, runeHz(r), t + .3, 1.15); say(B, B.room, r, runeHz(r) / 2, t + .42, .8); } B.tom(B.far, 52, t + .3, .55, .7); for (const d of [0, 4, 7]) B.brass(B.far, keyHz(d, 48), t + .3, .55, .1, 1500); }),
  hit: fx((B, t, n, src, runes) => { const k = Math.min(1, .4 + n / 60); if ((src === 'burn' || src === 'poison') && SAMP.play(B, B.near, src, t, .6 + .4 * k)) return; if (src !== 'burn' && src !== 'poison') { B.punch(B.near, t, Math.min(1.1, .5 + n / 32), runes ? runes[0] : src === 'mythorns' ? 'thorn' : null); if (runes && SAMP.hit(B, t, n, runes, B.near)) return; } if (src === 'burn') { B.crackle(B.near, t, .3, .65 * k, 14); B.air(B.near, t, .28, .4 * k, 500, 1500, .8, .2); return; } if (src === 'poison') { for (let i = 0; i < 3; i++) B.tone(B.near, 260 + B.r() * 200, t + i * .05, .09, .3 * k, 'sine', 640); return; } B.tone(B.near, 210, t, .2 + .12 * k, .75 * k, 'sine', 52); B.tone(B.near, 420, t, .07, .3 * k, 'triangle', 150); B.tick(B.near, t, 1.1 * k, 1100 + 900 * k, .07, .6); if (n > 25) { B.tom(B.room, 50, t, .6, .5); B.tick(B.room, t, .28, 3000, .18, .5); } }),
  hurt: fx((B, t, n = 8, r) => { const k = Math.min(1, .45 + n / 40); B.punch(B.near, t, .45 + k * .5, r); B.tom(B.near, 66, t, .6 * k, .3); B.tick(B.near, t, (r ? .4 : .9) * k, 520, .12, .7); B.tone(B.near, keyHz(1, 48), t, .28, .13 * k, 'sawtooth', keyHz(0, 36)); }),
  // a rune landing on you (a foe's spell), when the workshop has made one for it
  burst: fx((B, t, r, pan = 0, k = .8) => { SAMP.hit(B, t, 8, [r], B.side(pan, .25), k); }),
  // a foe's Thunderbolt: the music ducks, the crack is right on top of you, and it goes on rolling about the sky after
  bolt: fx((B, t, pan = 0) => { MUS.dip(.3, 2.2); const d = B.side(pan, .3); if (!SAMP.play(B, d, 'storm-heavy', t, 1.5)) { B.tom(d, 40, t, .9, 1.1); B.tick(d, t, 1.4, 900, .3, .5); } SAMP.play(B, d, 'storm-hit', t, .8); thunder(B, d, t, .42, 1); B.rumble(B.far, t + .25, 2.6, 1); }),
  tock: fx((B, t, n) => { B.clack(B.near, n < 4 ? 1300 : 960, t, n < 4 ? .34 : .2); }),
  blocked: fx((B, t) => { B.clank(B.near, 340, t, .42, .28); B.tick(B.near, t, .8, 700, .07); }),
  st: fx((B, t, s, mine) => { if (!mine) return; if (s === 'block') { B.tick(B.near, t, .28, 380, .08); B.tone(B.near, 190, t, .1, .2, 'triangle', 140); } else if (s === 'ward') B.clank(B.near, keyHz(0, 60), t, .12, .3); else if (s === 'thorns') say(B, B.near, 'thorn', keyHz(4, 60), t, .3); else if (s === 'boost') [0, 2, 4, 7].forEach((k, i) => B.bell(B.room, keyHz(k, 72), t + i * .06, 0, .1, 1.2)); else if (s === 'shroud') B.air(B.near, t, .3, .2, 400, 1300, 1, .6); else if (['numb', 'frail', 'snare'].includes(s)) { B.tone(B.room, keyHz(1, 48), t, .5, .2, 'triangle', keyHz(0, 48) * .97, .03); B.tone(B.room, keyHz(3, 48) * 1.03, t, .5, .1, 'sawtooth', keyHz(2, 48) * .95, .03); } }),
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
document.addEventListener('visibilitychange', () => { const B = AU.band; if (!B) return; if (document.hidden) B.c.suspend(); else if (S.sound) B.c.resume().then(() => { AU.open(B); MUS.sync(); }).catch(() => { }); });
setInterval(() => MUS.sync(), 150);
