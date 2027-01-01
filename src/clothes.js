// What makes a beast yours: the one you begin with, its name and what it wears. Rules only, no drawing.

// The beasts a new game can begin with. foe: who it meets in its first fight, always one that it is strong against.
// go: the lands offered on the first journey. set: what its runes set off, which is how the first fight ends.
const STARTERS = {
  emberfox: { foe: 'mosskin', go: ['wild', 'grave'], set: 'firestorm', t: 'Burns them, then fans the flames.' },
  'harbor-selkie': { foe: 'kilnback', go: ['forge', 'veil'], set: 'steam', t: 'Turns fire to steam, and charges up fast.' },
  'glimmer-mouse': { foe: 'rimehare', go: ['deep', 'wild'], set: 'shatter', t: 'Shatters ice, and makes other runes stronger.' }
};
const FIRST = 'emberfox', firstOf = p => p.first || FIRST;

// ---------- clothes ----------
// Every piece is one of a kind and is worn by one beast at a time. g: where it goes, the head, the neck or the body. m: what it does while the beast that wears it travels with you, in the
// language of mods (things.js); a piece without one is there to be looked at. How it is found: land: the first prize of the Elders there. ok: earned by something you have done (how: said in words).
// All the others are worn by wild beasts, turn up as prizes, and stand on the Peddler's cart (cost: what they take in stardust).
const CLOTHES = {
  jester: { n: "Jester's hat", g: 'head', m: { redrawBlock: 4 }, cost: 60 },
  muffs: { n: 'Earmuffs', g: 'head', m: { hp: 6 }, cost: 45 },
  wizard: { n: "Stargazer's hat", g: 'head', m: { newPow: 15 }, cost: 70 },
  helm: { n: 'Plumed helm', g: 'head', m: { block0: 6 }, cost: 60 },
  straw: { n: 'Straw hat', g: 'head', m: { healAfter: 3 }, cost: 50 },
  nightcap: { n: 'Nightcap', g: 'head', m: { foeDrowse: 3 }, cost: 60 },
  tricorn: { n: "Captain's hat", g: 'head', m: { marrow: 20 }, cost: 50 },
  goggles: { n: 'Flying goggles', g: 'head', m: { draw1: 1 }, cost: 80 },
  toadstool: { n: 'Toadstool cap', g: 'head', m: { foePoison: 2 }, cost: 60 },
  bobble: { n: 'Bobble hat', g: 'head', cost: 30 },
  fairy: { n: 'Fairy hat', g: 'head', m: { shroud0: 1 }, cost: 80 },
  tophat: { n: 'Top hat', g: 'head', m: { xp: 10 }, cost: 60 },
  acorn: { n: 'Acorn cap', g: 'head', m: { hp: 4 }, cost: 40 },
  party: { n: 'Party hat', g: 'head', cost: 30 },
  beret: { n: 'Beret', g: 'head', cost: 30 },
  flowers: { n: 'Flower crown', g: 'head', cost: 35 },
  candles: { n: 'Candle wreath', g: 'head', cost: 40 },
  bow: { n: 'Silk bow', g: 'head', cost: 30 },
  scarf: { n: 'Knitted scarf', g: 'neck', m: { healAfter: 2 }, cost: 40 },
  amulet: { n: 'Amulet', g: 'neck', m: { newPow: 10 }, cost: 70 },
  bell: { n: 'Bell collar', g: 'neck', cost: 25 },
  kerchief: { n: 'Kerchief', g: 'neck', cost: 25 },
  bowtie: { n: 'Bow tie', g: 'neck', cost: 25 },
  garland: { n: 'Flower garland', g: 'neck', cost: 30 },
  ruff: { n: 'Ruff', g: 'neck', cost: 35 },
  necklace: { n: 'Pearl necklace', g: 'neck', cost: 45 },
  patches: { n: 'Patchwork coat', g: 'body', cost: 30 },
  motley: { n: "Jester's coat", g: 'body', m: { pairPow: 10 }, cost: 80 },
  petals: { n: 'Rose petal dress', g: 'body', m: { killHeal: 2 }, cost: 80 },
  mantle: { n: 'Royal mantle', g: 'body', m: { power: 5 }, cost: 120 },
  feathers: { n: 'Peacock cloak', g: 'body', m: { redrawBlock: 3 }, cost: 90 },
  raincoat: { n: 'Raincoat', g: 'body', m: { hp: 5 }, cost: 60 },
  tartan: { n: 'Tartan coat', g: 'body', cost: 40 },
  bee: { n: 'Bumblebee jumper', g: 'body', cost: 40 },
  blossom: { n: 'Blossom robe', g: 'body', cost: 50 },
  plate: { n: 'Forged armor', g: 'body', m: { ward0: 3 }, land: 'forge' },
  pearls: { n: 'Pearl mail', g: 'body', m: { blockX: 15 }, land: 'deep' },
  leaves: { n: 'Leaf cloak', g: 'body', m: { regen0: 2 }, land: 'wild' },
  sun: { n: 'Sun armor', g: 'body', m: { thorns0: 3 }, land: 'grave' },
  winter: { n: 'Winter coat', g: 'body', m: { hp: 8 }, land: 'sky' },
  night: { n: 'Night robe', g: 'body', m: { charge0: 1 }, land: 'veil' },
  laurel: { n: 'Laurel', g: 'head', how: 'Finish a fight', ok: p => Object.values(p.beasts).some(b => b.beat > 0) },
  ember: { n: 'Flame crown', g: 'head', how: 'Beat an Elder', ok: p => Object.keys(p.relics).length > 0 },
  antler: { n: 'Branch crown', g: 'head', how: 'Befriend 12 beasts', ok: p => Object.values(p.beasts).filter(b => b.bound > 0).length >= 12 },
  shell: { n: 'Pearl crown', g: 'head', how: 'Win 3 shadow games', ok: p => (p.stats.shadows || 0) >= 3 },
  star: { n: 'Star crown', g: 'head', how: 'Find a Great Spell', ok: p => Object.keys(GREAT_WORDS).some(k => p.spells[k]) },
  gold: { n: 'Elder crown', g: 'head', how: 'Finish a journey', ok: p => p.stats.wins > 0 },
  egg: { n: 'Eggshell', g: 'head', how: 'Finish 3 journeys', ok: p => p.stats.wins >= 3 },
  halo: { n: 'Halo of stars', g: 'head', how: 'Befriend 30 beasts', ok: p => Object.values(p.beasts).filter(b => b.bound > 0).length >= 30 },
  moon: { n: 'Moon crown', g: 'head', how: 'Beat 6 Elders', ok: p => Object.keys(p.relics).length >= 6 },
  horned: { n: 'Horned helm', g: 'head', m: { thorns0: 2 }, how: 'Clear a land on Hard', ok: p => Object.values(p.cleared || {}).some(v => v >= 2) },
  frost: { n: 'Ice crown', g: 'head', m: { foeChill: 1 }, how: 'Clear a land on Brutal', ok: p => Object.values(p.cleared || {}).some(v => v >= 3) }
};
const PIECES = Object.keys(CLOTHES), PLACES = { head: 'Head', neck: 'Neck', body: 'Body' }, RACK = 6;
// bodies that no coat was ever cut for. They wear hats all the same
const NO_COAT = new Set(['kraken', 'crab', 'jelly', 'ring']), noCoat = id => NO_COAT.has(beast(id).body);
const canWear = (id, piece) => CLOTHES[piece].g === 'head' || !noCoat(plainOf(id));
const owned = (p, id) => !!CLOTHES[id] && (CLOTHES[id].ok ? CLOTHES[id].ok(p) : !!(p.clothes || {})[id]);
const toFind = p => PIECES.filter(id => CLOTHES[id].cost && !owned(p, id)); // what may still turn up on the road
// the name its picture goes by: the beast, and what it wears over its coat and round its neck, each with the color it was dyed (fox~plate~scarf@3)
const bare = id => id.split('~')[0], plainOf = id => { id = bare(id); return kinOf(id) || (fused(id) ? partsOf(id)[0] : id); }; // whose body it is, under any coat and any second set of colors
const lookOf = t => t.id + ['body', 'neck'].map(g => t[g]).filter(c => CLOTHES[c] && canWear(t.id, c)).map(c => '~' + inked(c)).join(''), callOf = t => t.nick || beast(t.id).name;
const wornOf = t => Object.keys(PLACES).map(g => t[g]).filter(id => CLOTHES[id]);
const homeBeast = (p, t) => t && t.from ? p.bonded.find(b => b.uid === t.from) : null;
// one beast in the two places it may be written down: at home, and out on a journey
const selves = (p, t) => [...new Set([t, homeBeast(p, t), ...(p.run && p.bonded.includes(t) ? p.run.team.filter(x => x.from === t.uid) : [])].filter(Boolean))];
const wearer = (p, id) => p.bonded.find(t => t[CLOTHES[id].g] === id);
// Put a piece on, or take off whatever is there. Whoever wore it before gives it up. Beasts are dressed at home: on a journey they keep on what they set out in, and what is found waits until they are back
function wear(p, t, place, id) {
  if (p.run || id && (!owned(p, id) || CLOTHES[id].g !== place || !canWear(t.id, id))) return false;
  if (id) for (const x of p.bonded) if (x[place] === id) delete x[place]; if (id) t[place] = id; else delete t[place]; return true;
}
function rename(p, t, v) { v = String(v || '').replace(/[<>&"]/g, '').trim().slice(0, 16); for (const x of selves(p, t)) if (v) x.nick = v; else delete x.nick; }
const gainPiece = (p, id) => { (p.clothes = p.clothes || {})[id] = 1; }; // found, won or bought
// the Peddler's cart: a few pieces you do not have. There are new ones after every journey
function rackOf(p) { if (!p.rack || p.rack.n !== p.stats.runs) p.rack = { n: p.stats.runs, ids: shuffle(p, toFind(p)).slice(0, RACK) }; return p.rack.ids; }
function buyPiece(p, id) { const c = CLOTHES[id] && CLOTHES[id].cost; if (!c || owned(p, id) || p.marrow < c) return false; p.marrow -= c; gainPiece(p, id); return true; }

// ---------- colors for clothes ----------
// Any piece can be dyed, at home, for a little stardust. It keeps every color you paid for, and its own.  h, s: the hue and how strong it is; l: lighter or darker. How cloth takes a dye is in wear.js
const DYES = [{ n: 'Its own color' }, { n: 'Crimson', c: '#c9242e', h: 356, s: 1.05 }, { n: 'Rose', c: '#ee5d96', h: 336, s: 1, l: 1.08 }, { n: 'Amber', c: '#ef8f22', h: 29, s: 1.1, l: 1.02 }, { n: 'Sunshine', c: '#f6cf2c', h: 49, s: 1.1, l: 1.08 }, { n: 'Leaf', c: '#4da63f', h: 112, s: .8 }, { n: 'Sea', c: '#1fab9f', h: 174, s: .95 }, { n: 'Sky', c: '#3c84e6', h: 214, s: 1, l: 1.03 }, { n: 'Violet', c: '#7e46d6', h: 265, s: .95 }, { n: 'Snow', c: '#f3eee4', h: 42, s: .14, l: 2 }, { n: 'Midnight', c: '#262238', h: 250, s: .3, l: .36 }], DYE_COST = 10;
let tint = null; // a color held up against a piece and not paid for yet: { id, c }
const potsOf = (p, id) => (p.dyed || {})[id] || { on: 0, has: {} }, hasDye = (p, id, c) => !c || !!potsOf(p, id).has[c];
const dyeOf = id => tint && tint.id === id ? tint.c : typeof P !== 'undefined' && P ? potsOf(P, id).on : 0, inked = id => { const c = dyeOf(id); return c ? id + '@' + c : id; };
function dye(p, id, c) { if (p.run || !DYES[c] || !owned(p, id)) return false; const d = potsOf(p, id); if (!hasDye(p, id, c)) { if (!pay(p, DYE_COST)) return false; d.has[c] = 1; } d.on = c; (p.dyed = p.dyed || {})[id] = d; return true; }
// a scarf was worn on the body before there was a place for it round the neck
function scarvesToNecks(p) { for (const t of [...p.bonded, ...(p.run ? p.run.team : []), ...(p.run && p.run.battle ? p.run.battle.foes : [])]) if (t.body === 'scarf') { delete t.body; t.neck = t.neck || 'scarf'; } }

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
    const had = p.bonded.some(b => b.id === t.id), b = bondBeast(p, t.id); if (t.nick && !b.nick) b.nick = t.nick;
    run.home.push({ uid: b.uid, id: b.id, isNew: !had, lv: b.lv });
  }
  const team = teamOf(p); for (const h of run.home) if (h.isNew && team.length < TEAM_START && !team.includes(h.uid)) team.push(h.uid); p.team = team; // there is room beside you: they come along next time
}
