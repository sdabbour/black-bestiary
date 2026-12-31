// Fuses and separates in every order, and checks that no beast, level, name or piece of clothing is ever lost: node test/families.mjs
import { G } from './sim.mjs';
let n = 0; const ok = (v, what) => { n++; if (!v) { console.error('WRONG:', what); process.exitCode = 1; } };
const make = L => { const p = G.newProfile(3, 'emberfox'); p.bonded = L.map(([id, lv, o], i) => ({ uid: i + 1, id, lv, ...o })); p.nextUid = 50; p.marrow = 1000; p.team = [1, 2, 3]; return p; }, at = (p, id) => p.bonded.find(b => b.id === id), kin = (p, k) => p.bonded.find(b => G.kinOf(b.id) === k);
const all = b => b.of ? b.of.flatMap(all) : [b.id];
// every stag and bear, with every Stars beast, both ways round
const ids = G.BEAST_IDS, S = G.FAMILIES.stars; let special = 0, plain = 0;
for (const a of ids) for (const b of ids) if (a !== b) { const id = G.fusedId(a, b), k = G.kinOf(id), B = G.beast(id); if (k) { special++; ok(G.kinOf(G.fusedId(b, a)) === k, `${a} and ${b} the other way round`); } else plain++; ok(B.name && B.runes.length >= 5 && B.runes.every(r => G.RUNE_IDS.includes(r)) && G.sigOf(B).need > 2, 'a fused beast that is not whole: ' + id); }
console.log(special, 'ordered pairs make a special beast,', plain, 'do not');
// the whole chain
{ const p = make([['silver-stag', 4, { nick: 'Ash', head: 'jester' }], ['cairn-crab', 2, { head: 'wizard' }], ['mosskin', 3], ['comet-kitsune', 6, { body: 'motley' }], ['emberfox', 5]]); p.clothes = { jester: 1, wizard: 1, motley: 1 };
  const h = G.fuse(p, 2, 1), u = G.fuse(p, 3, 4); ok(h && G.kinOf(h.id) === 'white-hart' && h.lv === 6, 'White Hart'); ok(u && G.kinOf(u.id) === 'ursa' && u.lv === 8, 'Ursa'); ok(h.head === 'wizard' && u.body === 'motley' && !h.of.some(x => x.head), 'clothes go along'); ok(p.bonded.length === 3 && p.marrow === 920, 'two become one'); ok(p.team[0] === h.uid && new Set(p.team).size === p.team.length, 'the team ' + p.team);
  ok(!G.fuse(p, h.uid, 5) && !G.fuse(p, 5, 5), 'a special beast fuses with nothing else'); const w = G.fuse(p, u.uid, h.uid); ok(w && G.kinOf(w.id) === 'wondrous-stag' && w.lv === 11 && w.id === 'fuse:silver-stag:cairn-crab:mosskin:comet-kitsune', 'Wondrous Stag'); ok(!G.gaps(p).length, 'nothing is missing any more'); w.lv += 3;
  const back = JSON.parse(JSON.stringify(p)), W = kin(back, 'wondrous-stag'); G.separate(back, W.uid); const H = kin(back, 'white-hart'), U = kin(back, 'ursa'); ok(H.lv === 9 && U.lv === 11 && H.head === 'wizard' && H.body !== U.body, 'they come apart with what they learned'); H.lv++; G.separate(back, H.uid); G.separate(back, U.uid);
  ok(back.bonded.map(b => b.id).sort().join() === 'cairn-crab,comet-kitsune,emberfox,mosskin,silver-stag', 'everybody is back'); ok(at(back, 'silver-stag').lv === 8 && at(back, 'cairn-crab').lv === 6 && at(back, 'mosskin').lv === 6 && at(back, 'comet-kitsune').lv === 9 && at(back, 'silver-stag').nick === 'Ash', 'with their levels and names'); ok(back.team.length <= 3 && back.team.every(u => back.bonded.some(b => b.uid === u)), 'the team is whole');
}
// befriending one again while the first is part of something
{ const p = make([['silver-stag', 4], ['cairn-crab', 2], ['emberfox', 1]]), h = G.fuse(p, 1, 2); p.bonded.push({ uid: 60, id: 'cairn-crab', lv: 3 }); G.separate(p, h.uid); ok(p.bonded.filter(b => b.id === 'cairn-crab').length === 1 && at(p, 'cairn-crab').lv === 4, 'one of each'); }
// fused beasts from before they could be separated
{ const p = make([['emberfox', 4], ['ironbristle', 2], ['fuse:emberfox:ironbristle', 3], ['fuse:dryad-stag:star-mouse', 3], ['fuse:dryad-stag:glimmer-mouse', 3]]); ok(G.separate(p, 3) === null && !G.fuse(p, 1, 2), 'an old fusion stays as it is'); ok(G.kinOf('fuse:dryad-stag:glimmer-mouse') === 'white-hart', 'an old stag and star is a White Hart now'); }
// random hands
for (let t = 0; t < 400; t++) { const L = ids.slice().sort(() => Math.random() - .5).slice(0, 12).map(id => [id, 1 + (Math.random() * 8 | 0)]); if (t % 2) L.push(['silver-stag', 3], ['stone-golem', 2], ['barrow-bear', 2], ['astral-owl', 4]); const p = make(L.filter((x, i, A) => A.findIndex(y => y[0] === x[0]) === i)), was = p.bonded.flatMap(all).sort().join(), lv = Object.fromEntries(p.bonded.map(b => [b.id, b.lv]));
  for (let i = 0; i < 14; i++) { const r = () => p.bonded[Math.random() * p.bonded.length | 0].uid; Math.random() < .7 ? G.fuse(p, r(), r()) : G.separate(p, r()); ok(p.bonded.flatMap(all).sort().join() === was, 'a beast was lost'); ok(p.team.length && p.team.every(u => p.bonded.some(b => b.uid === u)), 'the team'); }
  for (let b; (b = p.bonded.find(x => x.of));) G.separate(p, b.uid); ok(p.bonded.every(b => b.lv === lv[b.id]), 'a level was lost'); }
console.log(n, 'checks');
