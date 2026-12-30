// What makes a beast yours: the one you begin with, its name, its coat, its crown and its weapon. Rules only, no drawing.

// The beasts a new game can begin with. foe: who it meets in its first fight, always one that it is strong against.
// go: the lands offered on the first journey. set: what its runes set off, which is how the first fight ends.
const STARTERS = {
  emberfox: { foe: 'mosskin', go: ['wild', 'grave'], set: 'firestorm', t: 'Burns them, then fans the flames.' },
  'sleet-hound': { foe: 'kilnback', go: ['forge', 'grave'], set: 'shatter', t: 'Chills them, then shatters the ice.' },
  'barrow-griffin': { foe: 'curtain-bat', go: ['veil', 'sky'], set: 'ambush', t: 'Strikes hard, heals, and pounces on the sleepy.' }
};
const FIRST = 'emberfox', firstOf = p => p.first || FIRST;

// ---------- weapons ----------
// A weapon is carried by one beast. The first time each turn that you use one of its runes, or its big move, the weapon strikes as well.
// r: the rune cut into it, which gives it a type of its own, so it can find a weak spot its beast cannot. k: what it looks like in your hand. e: what it does (see EFF in spells.js).
const ARMS = {
  cinderbrand: { n: 'Cinderbrand', k: 'sword', r: 'ember', e: 'd4 b2', t: 'A cut that burns.' },
  anvilsong: { n: 'Anvilsong', k: 'hammer', r: 'iron', e: 'd5 w3', t: 'A blow, and armor that stays.' },
  tidefork: { n: 'Tidefork', k: 'trident', r: 'frost', e: 'd4 c3', t: 'A stab that chills.' },
  moonwheel: { n: 'Moonwheel', k: 'ring', r: 'moon', e: 'a5', t: 'Flies through every foe.' },
  thornlance: { n: 'Thornlance', k: 'spear', r: 'thorn', e: 'd5 l1', t: 'A wound that makes every hit hurt more.' },
  adderfang: { n: 'Adderfang', k: 'knives', r: 'venom', e: 'd3 p3', t: 'Two quick cuts, and poison.' },
  harvester: { n: 'Harvester', k: 'scythe', r: 'hunger', e: 'H4', t: 'Twice as strong once a foe is under half health.' },
  sunaxe: { n: 'Sunaxe', k: 'axe', r: 'blood', e: 'd5 e2', t: 'A blow that heals you.' },
  stormbow: { n: 'Stormbow', k: 'bow', r: 'storm', e: 'm3', t: 'Three quick arrows, at any foe.' },
  cloudwall: { n: 'Cloudwall', k: 'shield', r: 'stone', e: 'd2 g7', t: 'A shove, and a shield.' },
  dreambell: { n: 'Dreambell', k: 'staff', r: 'dream', e: 'd2 z3', t: 'A soft note that makes it sleepy.' },
  twinblade: { n: 'Twinblade', k: 'twin', r: 'mirror', e: 'd4 g3', t: 'One edge cuts, the other guards.' }
};
const ARM_IDS = Object.keys(ARMS), ARM_MAX = 3, ARM_WORD = ['', '', ' II', ' III'];
const armName = (id, rank = 1) => ARMS[id].n + ARM_WORD[Math.min(ARM_MAX, rank)], armType = id => RUNES[ARMS[id].r].f;
const rankOf = (p, id) => (p.arms || {})[id] || 0;
// what a weapon does right now, in the hands of this member of the team
function armHits(p, t, id = t.w, rank = rankOf(p, id) || 1) {
  const run = p.run, k = (1 + (rank - 1) * .4) * (1 + (t.lv - 1) * .08) * (run ? 1 + run.regionNo * .35 : 1), e = parseEff(ARMS[id].e), o = {};
  for (const x in e) o[x] = FLAT.has(x) && x !== 'm' ? e[x] : x === 'm' ? e[x] : Math.max(1, Math.round(e[x] * k)); return o;
}
// the first of a beast's runes each turn brings its weapon out. uids: whose runes were used
function strikeArms(p, uids, ti, ev) {
  const run = p.run, b = run.battle; b.armed = b.armed || {};
  for (const u of new Set(uids)) {
    const t = run.team.find(x => x.uid === u); if (!t || !t.w || !ARMS[t.w] || b.armed[u] === b.turn || b.over || !alive(b).length) continue;
    b.armed[u] = b.turn; const f = b.foes[ti] && !b.foes[ti].dead ? b.foes[ti] : alive(b)[0], A = ARMS[t.w];
    ev.push({ k: 'arm', uid: u, w: t.w, r: A.r, to: f.i }); applyEffects(p, armHits(p, t), f.i, { k: 'arm' }, { k: armHits(p, t).m ? 1 + run.regionNo * .35 : 1, runes: [A.r], no: b.casts, pricked: true }, ev);
  }
}
// weapons worth offering: one of this land first, and ones that find weak spots your team cannot. One you have already is offered again, a rank higher
function offerArms(p, n) {
  const run = p.run, ids = shuffle(run, ARM_IDS.filter(id => rankOf(p, id) < ARM_MAX)), types = new Set(run.team.flatMap(t => beast(t.id).runes.map(r => RUNES[r].f))), fresh = id => rankOf(p, id) ? 0 : 1;
  const score = id => fresh(id) * 2 + (armType(id) === run.region ? 1.5 : 0) + (types.has(armType(id)) ? 0 : 1); return ids.map(id => [score(id), id]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
}
const homeBeast = (p, t) => t && t.from ? p.bonded.find(b => b.uid === t.from) : null;
// a weapon has one owner at a time
function wield(p, t, id) {
  for (const x of [...p.bonded, ...(p.run ? p.run.team : [])]) if (x.w === id) delete x.w; const all = [t, homeBeast(p, t), ...(p.run && !t.from ? p.run.team.filter(x => x.from === t.uid && p.bonded.includes(t)) : [])];
  for (const x of all) if (x) { if (id) x.w = id; else delete x.w; }
}
function takeArm(p, id, i) { p.arms = p.arms || {}; p.arms[id] = Math.min(ARM_MAX, rankOf(p, id) + 1); if (p.run.team[i]) wield(p, p.run.team[i], id); }

// ---------- looks ----------
// A coat is the same painted animal in other colors. land: the land that has to be cleared for it. cost: what it takes in stardust. Neither: it is there from the start.
// c: the color it leans toward (hue, how far, how light), as [r, g, b, amount, lift].
const COATS = {
  moonlit: { n: 'Moonlit', c: ['#dce6fa', '#33426f'] },
  midnight: { n: 'Midnight', c: ['#7f8fd0', '#141a38'], cost: 30 },
  dawn: { n: 'Dawn', c: ['#ffd9b8', '#b0607a'], cost: 30 },
  forge: { n: 'Ember Isles', c: ['#ffb15e', '#8a2415'], land: 'forge' },
  deep: { n: 'Moonlit Deep', c: ['#8fdcf2', '#124a7c'], land: 'deep' },
  wild: { n: 'Elderwood', c: ['#c8dc82', '#2c5a34'], land: 'wild' },
  grave: { n: 'Golden Barrows', c: ['#ffe08a', '#8a5a1c'], land: 'grave' },
  sky: { n: 'Cloud Stair', c: ['#e4fbf6', '#5a9aa4'], land: 'sky' },
  veil: { n: 'Dream Palace', c: ['#eab8ff', '#5a2c8c'], land: 'veil' }
};
// Crowns are earned by what you have done.
const CROWNS = {
  leaves: { n: 'Laurel', t: 'Finish a fight', ok: p => Object.values(p.beasts).some(b => b.beat > 0) },
  ember: { n: 'Flame crown', t: 'Beat an Elder', ok: p => Object.keys(p.relics).length > 0 },
  antler: { n: 'Branch crown', t: 'Befriend 12 beasts', ok: p => Object.values(p.beasts).filter(b => b.bound > 0).length >= 12 },
  shell: { n: 'Pearl crown', t: 'Win 3 shadow games', ok: p => (p.stats.shadows || 0) >= 3 },
  star: { n: 'Star crown', t: 'Find a Great Spell', ok: p => Object.keys(GREAT_WORDS).some(k => p.spells[k]) },
  gold: { n: 'Elder crown', t: 'Finish a journey', ok: p => p.stats.wins > 0 }
};
const coatOpen = (p, c) => { const C = COATS[c]; return !!C && (C.land ? landOf(p, C.land) >= 0 : !C.cost || !!(p.coats || {})[c]); }, crownOpen = (p, c) => !!CROWNS[c] && CROWNS[c].ok(p);
// the name its picture goes by: the beast, and the coat it wears
const lookOf = t => t.coat && COATS[t.coat] ? t.id + '~' + t.coat : t.id, bare = id => id.split('~')[0], callOf = t => t.nick || beast(t.id).name;
// k: 'nick', 'coat' or 'crown'. Whatever is set on one of your beasts is set on it wherever it is, at home and out on a journey
function dress(p, t, k, v) {
  if (v && k === 'coat' && !coatOpen(p, v) || v && k === 'crown' && !crownOpen(p, v)) return false; if (k === 'nick') v = String(v || '').replace(/[<>&"]/g, '').trim().slice(0, 16);
  const same = [t, homeBeast(p, t), ...(p.run ? p.run.team.filter(x => p.bonded.includes(t) && x.from === t.uid) : [])]; for (const x of same) if (x) { if (v) x[k] = v; else delete x[k]; } return true;
}
function buyCoat(p, c) { const C = COATS[c]; if (!C || !C.cost || coatOpen(p, c) || p.marrow < C.cost) return false; p.marrow -= C.cost; (p.coats = p.coats || {})[c] = 1; return true; }

// ---------- who comes with you, and who comes home ----------
const TEAM_START = 3;
// the ones you chose, as long as you still have them; the strongest of the others if you never chose
function teamOf(p) { const t = (p.team || []).filter((u, i, a) => a.indexOf(u) === i && p.bonded.some(b => b.uid === u)).slice(0, TEAM_START); return t.length ? t : p.bonded.slice().sort((a, b) => b.lv - a.lv).slice(0, TEAM_START).map(b => b.uid); }
function setTeam(p, slot, uid) { const t = teamOf(p), at = t.indexOf(uid); if (at >= 0 && t[slot] !== undefined) [t[at], t[slot]] = [t[slot], t[at]]; else if (at < 0) t[Math.min(slot, t.length)] = uid; p.team = t.slice(0, TEAM_START); }
function benchTeam(p, uid) { const t = teamOf(p); if (t.length > 1) p.team = t.filter(u => u !== uid); }
// Every beast still beside you when a journey ends is yours for good. One of a kind you had already makes yours a level stronger.
function comeHome(p) {
  const run = p.run; if (run.home) return; run.home = [];
  for (const t of run.team) if (!t.from) {
    const had = p.bonded.some(b => b.id === t.id), b = bondBeast(p, t.id); for (const k of ['nick', 'coat', 'crown']) if (t[k] && !b[k]) b[k] = t[k]; if (t.w && !b.w) b.w = t.w; else if (t.w) delete t.w;
    run.home.push({ uid: b.uid, id: b.id, isNew: !had, lv: b.lv });
  }
  const team = teamOf(p); for (const h of run.home) if (h.isNew && team.length < TEAM_START && !team.includes(h.uid)) team.push(h.uid); p.team = team; // there is room beside you: they come along next time
}
