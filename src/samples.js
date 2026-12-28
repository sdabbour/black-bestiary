// Sounds made ahead of time in the workshop (sound/, remade with node sound/make.mjs): richer than anything a phone could build while you play.
// SOUNDS (made by build.mjs) says where each take is. They are fetched once sound first wakes, and until a sound has arrived
// the one built while you play (sound.js, ambience.js) stands in for it, so the game never waits for them.
const SAMP = {
  takes: {}, last: {}, asked: false,
  // how loud each kind plays: every take was made at the same felt loudness, so this is the whole mix
  // (set by measuring each against the sound it replaces, offline: hits a little above the old ones, flights under the music, a beast's layer under its voice)
  LEVEL: { swell: .32, fly: .15, hit: .45, heavy: .45, breath: .6, burn: .4, poison: .4, roar: .5, strike: .25, hurt: .15, die: .2, call: .2, land: .3 },
  // and the few that measured away from the approved Fire sounds, brought back to them
  TRIM: { 'ash-hit': .8, 'ash-heavy': .8, 'glass-hit': 1.15, 'shadow-hit': .55, 'shadow-heavy': .65, 'salt-hit': 1.35, 'mirror-hit': 1.25, 'thorn-hit': 1.2, 'bone-hit': 1.25 },
  load(B) {
    if (this.asked || typeof SOUNDS === 'undefined') return; this.asked = true;
    const names = Object.keys(SOUNDS), bytes = n => PACKED ? Promise.resolve(Uint8Array.from(atob(SOUNDS[n]), c => c.charCodeAt(0)).buffer) : fetch((typeof SOUND_AT === 'string' ? SOUND_AT : 'art/') + SOUNDS[n]).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); });
    const next = async () => { let n; while ((n = names.shift())) { try { const b = await new Promise(async (ok, no) => { try { B.c.decodeAudioData(await bytes(n), ok, no); } catch (e) { no(e); } }), k = n.replace(/-\d+$/, ''); (this.takes[k] = this.takes[k] || []).push(b); } catch (e) { /* that one stays built while you play */ } } };
    for (let i = 0; i < 4; i++) next();
  },
  has(k) { return !!(this.takes[k] && this.takes[k].length); },
  // play a take of k (never the same take twice running), a touch higher or lower each time. Gives back how long it lasts, or 0 if it has not arrived
  play(B, to, k, t, v = 1, rate = 1) {
    const T = this.takes[k]; if (!T || !T.length) return 0; let i = Math.random() * T.length | 0; if (T.length > 1 && i === this.last[k]) i = (i + 1) % T.length; this.last[k] = i;
    const s = B.c.createBufferSource(), g = B.g(v * (this.LEVEL[k.split('-').pop()] || .5) * (this.TRIM[k] || 1)); s.buffer = T[i]; s.playbackRate.value = rate * (1 + (Math.random() - .5) * .05); s.connect(g); g.connect(to); s.start(t); return T[i].duration / s.playbackRate.value;
  },
  // a spell landing: the hit of each different rune in it, the first loudest, and a heavy layer under a big number. false if none has arrived
  hit(B, t, n, runes, to, v = 1) {
    const rs = [...new Set(runes)].filter(r => this.has(r + '-hit')).slice(0, 3); if (!rs.length) return false; const k = Math.min(1, .55 + n / 40) * v;
    rs.forEach((r, i) => this.play(B, to, r + '-hit', t + i * .035, k * (i ? .55 : 1)));
    if (n >= 14 && this.has(rs[0] + '-heavy')) this.play(B, to, rs[0] + '-heavy', t, v * Math.min(1, (n - 10) / 25)); return true;
  },
  // the layer under a beast's voice that says what it is made of
  FAMILY: { forge: 'fire', deep: 'water', wild: 'wood', grave: 'spirit', sky: 'air', veil: 'veil' },
  MOOD: { roar: 'roar', strike: 'strike', hurt: 'hurt', die: 'die', call: 'call', bow: 'call' },
  under(B, to, id, mood, t, v = 1) { const f = this.FAMILY[beast(id).region], m = this.MOOD[mood]; if (f && m) this.play(B, to, f + '-' + m, t, v * (mood === 'bow' ? .5 : 1) * (beast(id).elder ? 1.3 : 1), beast(id).elder ? .8 : 1); },
};
