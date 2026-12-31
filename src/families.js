// Fusing: which two beasts make what. Most pairs make a beast that is stronger, and no more than that: it has the first one's body and the second one's colors (hybridOf in beasts.js).
// Some pairs make a special beast, with a body, runes and a big move of its own. The two specials of one family fuse once more, into a great beast.
// Rules only, no drawing. A family needs its rows here and its pictures (art/src/roster/great.cpp), and nothing else. The other eleven that are planned are in TASKS.md.

// theme: a beast belongs to a family by its main rune. first: the body that has to be one of the two, and what it makes with any beast of the theme.
const FAMILIES = {
  stars: { n: 'Stars', region: 'sky', theme: ['stone', 'star'], first: { stag: 'white-hart', bear: 'ursa' }, great: 'wondrous-stag' }
};
// rank: 2 special, 3 great. need: how much charge its big move takes
const GREATS = {
  'white-hart': { name: 'White Hart', body: 'stag', runes: 'star moon gale stone root', rank: 2, sig: ['The Long Chase', 'd18 n2 s1'], need: 4, lore: 'In the old stories, hunters follow it out of the world they know. None of them ever catches it.' },
  ursa: { name: 'Ursa', body: 'bear', runes: 'stone star bone frost root', rank: 2, sig: ['The Pole Star', 'g20 d14 e8'], need: 4, lore: 'The bear in the northern stars. It walks around the pole all night, all year, and never sets.' },
  'wondrous-stag': { name: 'Wondrous Stag', body: 'stag', runes: 'star star star moon stone gale', rank: 3, sig: ['Crown of Stars', 'a20 n2 x1'], need: 4, lore: 'It carries the sun, the moon and the stars. Two brothers once followed it for days, and it led their people to a new home.' }
};
for (const f in FAMILIES) for (const id of [...Object.values(FAMILIES[f].first), FAMILIES[f].great]) { const G = GREATS[id]; Object.assign(G, { id, family: f, region: FAMILIES[f].region, kind: G.name, lends: G.name, runes: G.runes.split(' '), looks: [], rarity: 'hybrid', hybrid: true, sig: { name: G.sig[0], e: parseEff(G.sig[1]), need: G.need } }); }

// ---------- what an id stands for ----------
// fuse:a:b is two beasts in one, fuse:a:b:c:d is two specials in one. Saves keep only these, so a version of the game that knows less still opens them and finds two beasts it knows.
const fused = id => id.startsWith('fuse:'), partsOf = id => id.split('~')[0].split(':').slice(1);
const familyOf = id => Object.keys(FAMILIES).find(f => FAMILIES[f].theme.includes(beast(id).runes[0]));
const specialOf = (a, b) => { const A = BEASTS[a], B = BEASTS[b], F = A && B && a !== b && FAMILIES[familyOf(b)]; return F && F.first[A.body] || null; };
const greatOf = (a, b) => { const F = a && b && FAMILIES[GREATS[a].family], two = F ? Object.values(F.first) : []; return a === two[0] && b === two[1] ? F.great : null; };
function kinOf(id) { // the special or great beast this is, or null
  if (GREATS[id]) return id; if (!fused(id)) return null; const [a, b, c, d] = partsOf(id); return c ? greatOf(specialOf(a, b), specialOf(c, d)) : specialOf(a, b);
}
const rankOf = id => { const k = kinOf(id); return k ? GREATS[k].rank : fused(id) ? 1 : 0; };
// what two beasts make, or null. The order only matters where neither one makes anything special
function fusedId(a, b) {
  if (fused(a) || fused(b)) return [[a, b], [b, a]].map(L => 'fuse:' + L.flatMap(partsOf).join(':')).find(id => fused(a) && fused(b) && kinOf(id)) || null;
  return ELDERS[a] || ELDERS[b] || a === b ? null : !specialOf(a, b) && specialOf(b, a) ? `fuse:${b}:${a}` : `fuse:${a}:${b}`;
}

// ---------- fusing, and coming apart ----------
const FUSE_COST = 40, FUSE_UP = [0, 1, 2, 3]; // how many levels above the stronger of the two it begins, by rank
const oneOf = (p, id) => { const k = kinOf(id); return p.bonded.find(x => x.id === id || k && kinOf(x.id) === k); }; // there is one of each
const canFuse = (p, a, b) => { const id = a && b && a !== b && fusedId(a.id, b.id); return id && !oneOf(p, id) ? id : null; };
const fusable = (p, b) => !ELDERS[b.id] && (!fused(b.id) || rankOf(b.id) === 2); // those that can be one of two
// The two become one. They go inside it as they are, and it takes the place of the first of them in your team, with their clothes on.
function fuse(p, ua, ub) {
  const a = p.bonded.find(b => b.uid === ua), b = p.bonded.find(x => x.uid === ub), id = canFuse(p, a, b); if (!id || p.run || p.marrow < FUSE_COST) return null;
  p.marrow -= FUSE_COST; p.hybrids[id] = 1; const two = (fused(a.id) ? partsOf(a.id)[0] : a.id) === partsOf(id)[0] ? [a, b] : [b, a], lv = Math.max(a.lv, b.lv) + FUSE_UP[rankOf(id)], n = { uid: p.nextUid++, id, lv, was: lv, of: two };
  for (const g in PLACES) { const from = [a, b].filter(x => x[g]), w = from.find(x => canWear(id, x[g])); if (w) n[g] = w[g]; for (const x of from) delete x[g]; }
  const team = teamOf(p).map(u => u === ua || u === ub ? n.uid : u).filter((u, i, L) => L.indexOf(u) === i); p.bonded = p.bonded.filter(x => x !== a && x !== b); p.bonded.push(n); p.team = team; return n;
}
// They come apart again, at home and for nothing. Whatever it has learned since, both of them have learned.
function separate(p, uid) {
  const b = p.bonded.find(x => x.uid === uid); if (!b || !b.of || p.run) return null; const up = Math.max(0, b.lv - b.was), team = teamOf(p); p.bonded = p.bonded.filter(x => x !== b);
  const out = b.of.map(x => { x.lv += up; const twin = !fused(x.id) && p.bonded.find(y => y.id === x.id); /* you found another one meanwhile: one of each */ if (twin) { twin.lv = Math.max(twin.lv, x.lv) + 1; if (!twin.nick && x.nick) twin.nick = x.nick; return twin; } p.bonded.push(x); return x; });
  for (const g in PLACES) if (b[g]) { const w = out.find(x => !x[g] && canWear(x.id, b[g])); if (w) w[g] = b[g]; }
  const at = team.indexOf(uid); if (at >= 0) { team.splice(at, 1, ...out.map(x => x.uid)); p.team = team.filter((u, i, L) => L.indexOf(u) === i).slice(0, TEAM_START); } return out;
}

// ---------- the ones still missing ----------
// every plain beast you have, the ones inside a fused beast included
const allIn = b => b.of ? b.of.flatMap(allIn) : [b.id];
// What you still lack for a great beast: a list of beasts for each gap. Empty once you have it.
function gaps(p) {
  const out = []; for (const F of Object.values(FAMILIES)) {
    const have = new Set(p.bonded.flatMap(b => [kinOf(b.id), ...(b.of || []).map(x => kinOf(x.id))])); if (have.has(F.great)) continue;
    const free = p.bonded.map(b => b.id).filter(i => BEASTS[i]), left = Object.keys(F.first).filter(body => !have.has(F.first[body])), themed = i => F.theme.includes(BEASTS[i].runes[0]);
    for (const body of left) if (!free.some(i => BEASTS[i].body === body)) out.push(BEAST_IDS.filter(i => BEASTS[i].body === body));
    if (free.filter(themed).length < left.length) out.push(BEAST_IDS.filter(i => themed(i) && !free.includes(i)));
  } return out;
}
const CALLED = .75; // how often a beast on its own is one that you are missing
const missing = p => gaps(p).map(L => L.filter(i => BEASTS[i].rarity !== 'rare')).filter(L => L.length); // the rare ones stay rare
