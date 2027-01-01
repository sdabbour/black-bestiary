// Sounds made ahead of time in the workshop (sound/src/, remade with node sound/src/make.mjs): richer than anything a phone could build while you play.
// SOUNDS (made by build.mjs) says where each take is. They are fetched once sound first wakes, and until a sound has arrived
// the one built while you play (sound.js, ambience.js) stands in for it, so the game never waits for them.
const SAMP = {
  takes: {}, last: {}, asked: false,
  // how loud each kind plays: every take was made at the same felt loudness, so this is the whole mix
  // (set by measuring each against the sound it replaces, offline: hits a little above the old ones, flights under the music, a beast's layer under its voice)
  LEVEL: { swell: .32, fly: .2, hit: .52, heavy: .6, breath: .7, burn: .4, poison: .4, roar: .55, strike: .4, hurt: .22, die: .2, call: .2, land: .3 },
  // and the few that measured away from the approved Fire sounds, brought back to them
  TRIM: { 'ash-hit': .8, 'ash-heavy': .8, 'glass-hit': 1.15, 'shadow-hit': .55, 'shadow-heavy': .65, 'salt-hit': 1.35, 'mirror-hit': 1.25, 'thorn-hit': 1.2, 'bone-hit': 1.25 },
  load(B) {
    if (this.asked || typeof SOUNDS === 'undefined') return; this.asked = true;
    const names = Object.keys(SOUNDS), bytes = n => PACKED ? Promise.resolve(Uint8Array.from(atob(SOUNDS[n]), c => c.charCodeAt(0)).buffer) : fetch((typeof SOUND_AT === 'string' ? SOUND_AT : 'art/') + SOUNDS[n]).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); });
    const next = async () => { let n; while ((n = names.shift())) { try { const b = await new Promise(async (ok, no) => { try { B.c.decodeAudioData(await bytes(n), ok, no); } catch (e) { no(e); } }), k = n.replace(/-\d+$/, ''); (this.takes[k] = this.takes[k] || []).push(b); } catch (e) { /* that one stays built while you play */ } } };
    for (let i = 0; i < 4; i++) next();
  },
  has(k) { return !!(this.takes[k] && this.takes[k].length); },
  // play a take of k (never the same take twice running, unless `pick` asks for the 'long' or the 'short' one), a touch higher or lower each time. Gives back how long it lasts, or 0 if it has not arrived
  play(B, to, k, t, v = 1, rate = 1, pick) {
    const T = this.takes[k]; if (!T || !T.length) return 0; let i = Math.random() * T.length | 0; if (T.length > 1 && i === this.last[k]) i = (i + 1) % T.length; if (pick) i = T.reduce((b, x, j) => (x.duration > T[b].duration) === (pick === 'long') ? j : b, 0); this.last[k] = i;
    const m = k.split('-').pop(), s = B.c.createBufferSource(), g = B.g(v * ((k[1] === '-' && k[0] === 'v' ? this.VLEVEL[m] : this.LEVEL[m]) || .5) * (this.TRIM[k] || this.VTRIM[k] || 1)); s.buffer = T[i]; s.playbackRate.value = rate * (1 + (Math.random() - .5) * .05); s.connect(g); g.connect(to); s.start(t); return T[i].duration / s.playbackRate.value;
  },
  // a spell landing: the hit of each different rune in it, the first loudest, and a heavy layer under a big number. false if none has arrived
  hit(B, t, n, runes, to, v = 1) {
    const rs = [...new Set(runes)].filter(r => this.has(r + '-hit')).slice(0, 3); if (!rs.length) return false; const k = Math.min(1, .55 + n / 40) * v;
    rs.forEach((r, i) => this.play(B, to, r + '-hit', t + i * .035, k * (i ? .55 : 1)));
    if (n >= 9 && this.has(rs[0] + '-heavy')) this.play(B, to, rs[0] + '-heavy', t, v * Math.min(1, .3 + (n - 9) / 22)); return true;
  },
  // the layer under a beast's voice that says what it is made of
  FAMILY: { forge: 'fire', deep: 'water', wild: 'wood', grave: 'spirit', sky: 'air', veil: 'veil' },
  MOOD: { roar: 'roar', strike: 'strike', hurt: 'hurt', die: 'die', call: 'call', bow: 'call' },
  // the beasts' own voices, recorded from real animals (sound/src/voices.mjs): which voice each body speaks with, and how high.
  // The storied ones borrow: dragons an alligator under a grizzly, lions a slowed cat's growl, selkies a loon, the deep things a loon at half speed.
  // Bodies not here (moths, beetles, wisps, golems, crabs and the like have no throat to record) keep the voice built while you play.
  VOICE: {
    fox: ['fox', 1], wolf: ['wolf', 1], cerberus: ['wolf', .82], cat: ['cat', 1], lion: ['bigcat', 1], manticore: ['bigcat', .9], chimera: ['bigcat', .85], sphinx: ['bigcat', 1.06],
    bear: ['bear', 1], ape: ['bear', 1.15], stag: ['elk', 1], qilin: ['elk', 1.12], horse: ['horse', 1], hippocamp: ['horse', 1.1], ram: ['ram', 1], boar: ['bison', 1.3], minotaur: ['bison', .9],
    drake: ['dragon', 1], longdragon: ['dragon', .92], wyvern: ['dragon', 1.2], hydra: ['dragon', 1.08], turtle: ['dragon', 1.3], lizard: ['snake', 1.1], naga: ['snake', .95], ring: ['snake', .85],
    crow: ['raven', 1], owl: ['owl', 1], heron: ['crane', 1], swan: ['crane', 1.1], phoenix: ['eagle', 1.15], roc: ['eagle', .75], griffin: ['eagle', .9], cockatrice: ['rooster', .95],
    bat: ['bat', 1], rat: ['small', 1], hare: ['small', .9], toad: ['frog', 1], seal: ['loon', 1], whale: ['whale', 1], kraken: ['whale', .8], angler: ['whale', .7], baku: ['elephant', .8]
  },
  // the few whose body says one thing and whose story another (null: keep the built voice)
  OWN: { weathercock: ['rooster', 1], 'tin-finch': ['eagle', .9], 'garnet-robin': null },
  // how loud each mood of a voice plays (measured against the built voices, offline; see test/listen.html)
  VLEVEL: { roar: .85, call: .28, strike: .74, hurt: .34, die: .4 },
  // and the voices that measured well away from the rest, brought back (bats and huffs are quiet things, a fox's scream is not)
  VTRIM: { 'v-bat-roar': 3, 'v-bat-call': 1.8, 'v-bat-strike': 2.3, 'v-bat-hurt': 1.8, 'v-bat-die': 2.2, 'v-bear-strike': 2.8, 'v-dragon-strike': 2.2, 'v-eagle-call': 1.4, 'v-eagle-strike': 1.6, 'v-eagle-hurt': 2.6, 'v-eagle-die': 1.7, 'v-crane-call': .6, 'v-fox-hurt': .45, 'v-ram-hurt': .5, 'v-loon-hurt': .5 },
  // the key, the pitch and the loudness for a beast saying something, or null if it has no recorded voice or it has not arrived
  voice(id, mood) {
    const b = beast(id), o = Object.prototype.hasOwnProperty.call(this.OWN, id) ? this.OWN[id] : this.VOICE[b.body]; if (!o) return null;
    const m = { idle: 'call', bow: 'call' }[mood] || mood, k = 'v-' + o[0] + '-' + m; if (!this.has(k)) return null;
    const h = (hashStr(id + 'voice') >>> 0) % 1000 / 1000, rate = o[1] * (b.elder ? .75 : lerp(.94, 1.06, h) * ({ uncommon: .96, rare: .9 }[b.rarity] || [1, 1, .93, .82][b.rank || 0]));
    return [k, rate, { idle: .45, bow: .6 }[mood] || 1];
  },
  under(B, to, id, mood, t, v = 1) { const f = this.FAMILY[beast(id).region], m = this.MOOD[mood]; if (f && m) this.play(B, to, f + '-' + m, t, v * (mood === 'bow' ? .5 : 1) * (beast(id).elder ? 1.3 : 1), beast(id).elder ? .8 : 1); },
};
