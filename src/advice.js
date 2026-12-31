// Which spell to suggest. Every way of using the runes in your hand is tried out on a copy of the fight, by the same rules as the real thing, and what comes of it is weighed.
// Rules only, no drawing. `BOT=advice node test/sim.mjs 40 3` plays whole journeys that follow it, and checks that it tells the truth.

// The fight as it is now, to try things on. Only what a spell can change is copied. What you could not know stays unknown: an Elder's hidden runes do nothing here.
function trialOf(p) {
  const run = p.run, over = o => Object.create(o || {}), q = { ...p, spells: over(p.spells), sets: over(p.sets), beasts: { ...p.beasts }, names: { ...p.names }, run: { ...run, found: { ...run.found }, battle: JSON.parse(JSON.stringify(run.battle)) } };
  for (const f of run.battle.foes) { const s = p.beasts[f.id], n = p.names[f.id]; if (s) q.beasts[f.id] = { ...s }; if (n) q.names[f.id] = { ...n, runes: n.runes.filter(r => n.known.includes(r)), known: [...n.known] }; } return q;
}
// what fire and poison will take from a foe when its turn comes
const willLose = f => { const c = coming(f.hp, f.burn, f.poison, f.id); return c.burn + c.poison; };
// let: how much of a blow a player usually lets through, guarding as it lands. threat: what it is worth that a beast can no longer hit you. mine: a point of your health, next to a point of theirs.
// clear: how much better than the hardest hit something else has to be before it is suggested instead
const SCALES = { let: .6, threat: 1.6, mine: 1.2, clear: 5 };
const leftOf = p => { const me = p.run.battle.me; return Math.max(0, incoming(p) * (me.shroud ? .75 : 1) - me.block - me.ward) * SCALES.let + me.burn + me.poison; }; // what you are still likely to lose this turn
// how much better things are in q than they were in p, in points of damage
function weigh(p, q) {
  const A = p.run.battle, B = q.run.battle, a = A.me, b = B.me; if (B.over === 'won') return 1e4 + q.run.hp; if (B.over === 'lost') return -1e4; let v = 0;
  A.foes.forEach((f, i) => {
    if (f.dead) return; const g = B.foes[i]; v += f.hp - g.hp; if (g.dead) return void (v += f.P * SCALES.threat); const soon = willLose(g); v += soon - willLose(f); if (soon >= g.hp) v += f.P * SCALES.threat; // it falls before it can act
    if (!hasHabit(p, f, 'slick')) v += Math.min(g.hp - soon, (g.burn - f.burn) * .5 + (g.poison - f.poison) * 1.2) + (Math.min(g.napAt, g.drowse) - Math.min(f.napAt, f.drowse)) * .5; // what lasts into the turns after
    v += (Math.min(g.cracked, 3) - Math.min(f.cracked, 3)) * 3 + (g.bleed - f.bleed) * 1.5 + g.lit - f.lit;
  });
  const was = leftOf(p), is = leftOf(q); v += (was - is + q.run.hp - p.run.hp) * SCALES.mine; if (was >= p.run.hp) v += is < q.run.hp ? 60 : -20; // it keeps you alive
  return v + (b.might - a.might) * 4 + (b.regen - a.regen) * 1.2 + (b.thorns - a.thorns) * .6 + (b.shroud - a.shroud) * 3 + (B.drawNext - A.drawNext) * 2 + (B.hand.length - A.hand.length) * 1.5;
}
const waysOf = (n, most) => { const o = []; for (let a = 0; a < n; a++) { o.push([a]); for (let b = a + 1; b < n && most > 1; b++) { o.push([a, b]); for (let c = b + 1; c < n && most > 2; c++) o.push([a, b, c]); } } return o; };
// One cast, tried out. hit: what it takes off them at once, and with the fire and poison that bite before they next move. dmg: the same as the numbers you will see, which do not stop at nothing left. set: what it sets off
function tryCast(p, ix, ti, from = p) {
  const b = from.run.battle, q = trialOf(p), ev = castSpell(q, ix, ti), c = q.run.battle, o = { ix, q, v: weigh(from, q), hit: 0, fell: 0, stops: 0, dmg: 0, heal: c.me.regen - b.me.regen, set: [], won: c.over === 'won', lost: c.over === 'lost', saves: leftOf(from) >= from.run.hp && leftOf(q) < q.run.hp && c.over !== 'lost', then: null };
  for (const e of ev) if (e.k === 'dmg' && e.to !== 'me') o.dmg += e.n; else if (e.k === 'setoff') o.set.push(e.id); else if (e.k === 'heal') o.heal += e.n;
  b.foes.forEach((f, i) => { if (f.dead) return; const g = c.foes[i]; o.hit += f.hp - g.hp; if (g.dead) o.fell++; else { const n = Math.max(0, willLose(g) - willLose(f)); o.hit += n; o.dmg += n; if (isBig(f) && !isBig(g)) o.stops++; } }); return o;
}
// Every cast from this hand at this foe, the best one first. A small spell is judged by what can follow it in the same turn, which is kept in `then`.
function adviseAll(p, ti) {
  const b = p.run.battle, mine = new Set(b.hand.map(h => h.u)), L = waysOf(b.hand.length, b.spells).map(ix => tryCast(p, ix, ti)), by = (x, y) => y.v - x.v || y.hit - x.hit || x.ix.length - y.ix.length; L.sort(by);
  for (const o of L.slice(0, 6)) {
    const c = o.q.run.battle; if (c.over || c.spells < 1) continue; let m = null; for (const ix of waysOf(c.hand.length, c.spells)) { if (ix.some(i => !mine.has(c.hand[i].u))) continue; const n = tryCast(o.q, ix, ti, p); if (!m || n.v > m.v) m = n; } // runes it would draw are not known yet
    if (m && m.v > o.v) { o.v = m.won ? m.v - 1e3 : m.v; /* a win right now comes first */ o.then = { ...m, u: m.ix.map(i => c.hand[i].u) }; }
  }
  L.sort(by); const top = L[0], hard = L.reduce((x, y) => y.hit > x.hit ? y : x); if (top && hard !== top && !top.won && top.v - hard.v < Math.max(SCALES.clear, hard.hit * .1)) { L.splice(L.indexOf(hard), 1); L.unshift(hard); }
  return L;
}
