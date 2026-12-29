// How often the game draws, and how sharply. Drawing is what empties a phone's battery, so nothing is drawn more often than can be seen:
// 60 times a second while something is happening, 30 while the beasts only stand and breathe, and never more, however fast the screen is.
// If a phone cannot keep up, the moving pictures are drawn a little less sharply. Battery saver (S.saver) asks for less from the start.
const SHARP = [1, .75, .55], EASY_MOVES = new Set(Object.values(FIDGET).flat()); // what a beast does to pass the time is not worth more frames
const PACE = {
  level: 0, done: false, gaps: {}, bad: {}, base: {}, skip: 0, till: 0, touched: 0,
  // something is about to move
  stir(ms = 600) { this.till = Math.max(this.till, performance.now() + ms); },
  busy(now) {
    const L = LIVE, c = L.cam, T = TALE; if (FX.ps.some(p => !p.idle) || T.on && !T.still && (T.a >= 0 && T.end || T.moves.length)
      || L.on && (L.stop > 0 || c.shake > .01 || Math.abs(c.z - c.tz) > .002 || Math.abs(c.x - c.tx) + Math.abs(c.y - c.ty) > .5 || Math.abs(L.dusk - L.duskTo) > .02 || L.list.some(a => a.run && !EASY_MOVES.has(a.run.name)))) this.till = Math.max(this.till, now + 450); // and a moment more, for tails and wings to settle
    return now < this.till;
  },
  rate(now) { return this.busy(now) && !S.saver ? 60 : 30; },
  // for the games played with a finger on the picture: they stay quick under the finger, whatever is being saved
  hand(now) { return S.saver && now - this.touched > 600 ? 30 : 60; },
  // is it time for the next picture? A little early counts, so that a screen's own beat is never missed by a hair
  due(now, last, rate) { return now - last >= 1000 / rate - 4; },
  sharp(most = 2) { const d = Math.min(most, devicePixelRatio || 1); return Math.max(Math.min(1, d) * .75, d * SHARP[Math.max(this.level, S.saver ? 1 : 0)]); },
  // told how long each picture took to come. Two slow spells in a row and everything is drawn less sharply; if even that does not help, sharpness
  // was not the trouble (a phone saving power shows 30 a second whatever it is given), so it is given back and left alone
  note(gap, rate) {
    if (this.done || gap > 250 || this.skip-- > 0) return; const g = this.gaps[rate] || (this.gaps[rate] = []); g.push(gap); if (g.length < 45) return;
    const m = g.sort((a, b) => a - b)[22]; this.gaps[rate] = []; if (m < 1450 / rate) { this.bad[rate] = 0; return; } this.bad[rate] = (this.bad[rate] || 0) + 1; if (this.bad[rate] < 2) return;
    if (!this.level) this.base[rate] = m; if (this.level < 2) { this.set(this.level + 1); return; } if (!this.base[rate]) return; this.done = true; if (m > this.base[rate] * .88) this.set(0);
  },
  set(n) { this.level = n; this.gaps = {}; this.bad = {}; this.skip = 20; }
};
for (const e of ['pointerdown', 'pointermove', 'keydown']) document.addEventListener(e, () => { PACE.touched = performance.now(); }, { capture: true, passive: true });
