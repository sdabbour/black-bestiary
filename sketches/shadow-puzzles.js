// Puzzles made of the same sun and shadows. Beasts stand only on flagstones and the sun clicks between nine
// places, so every arrangement can be counted, and each puzzle is solved here before anyone sees it.
if (typeof require !== 'undefined' && typeof shadows === 'undefined') Object.assign(globalThis, require('./shadow-rules.js'));
const NOTCH = 9, sunOf = i => -1 + i * 2 / (NOTCH - 1), SEAL = .17;
const far = (a, b) => Math.hypot(a.x - b.x, (a.d - b.d) * .8);
function spots(n, r, gap = .46) { // flagstones, spread over the ground
  for (let g = gap; ; g *= .97) { const out = []; for (let i = 0; i < 400 && out.length < n; i++) { const p = { x: (r() * 2 - 1) * .98, d: 1.16 + r() * 1.1 }; if (out.every(q => far(p, q) >= g)) out.push(p); } if (out.length === n) return out; }
}
// Every way the beasts can stand, times every place the sun can be. Each gets its shadows worked out once.
function census(z) {
  const n = z.beasts.length, m = z.stones.length, seats = []; (function go(at) { if (at.length === n) { seats.push(at); return; } for (let i = 0; i < m; i++) if (!at.includes(i) && !z.fixed.some(f => f.stone === i)) go([...at, i]); })([]);
  const key = at => at.reduce((k, i) => k * m + i, 0), id = new Map(seats.map((at, i) => [key(at), i])), all = new Array(seats.length * NOTCH);
  z.seats = seats; z.find = (at, sun) => id.get(key(at)) * NOTCH + sun; z.read = c => ({ at: seats[c / NOTCH | 0], sun: c % NOTCH });
  z.cast = c => { if (all[c]) return all[c]; const { at, sun } = z.read(c); return all[c] = shadows(z.crowd(at), sunOf(sun)).filter(s => s.c.mine).sort((p, q) => p.c.i - q.c.i); };
  z.count = all.length; z.settle = settling(z); return z;
}
const crowdOf = z => at => [...z.beasts.map((b, i) => ({ ...b, i, id: 'm' + i, mine: true, hp: 1, x: z.stones[at[i]].x, d: z.stones[at[i]].d })), ...z.fixed.map((f, j) => ({ ...f, i: z.beasts.length + j, id: 'p' + j, mine: true, hp: 1, pow: 0, x: z.stones[f.stone].x, d: z.stones[f.stone].d })), ...(z.foes || []).map((f, i) => ({ ...f, i, id: 'f' + i, mine: false, hp: 99 }))];
const inShade = (sh, p) => sh.some(s => meets(s.c, s, p, SEAL) >= 0);
function pullsFrom(z, c, pinned = -1) { // everywhere one pull can take you
  const { at, sun } = z.read(c), out = []; for (let i = 0; i < NOTCH; i++) if (i !== sun) out.push(z.find(at, i));
  for (let b = 0; b < at.length; b++) if (b !== pinned) for (let s = 0; s < z.stones.length; s++) if (!at.includes(s) && !z.fixed.some(f => f.stone === s)) { const to = at.slice(); to[b] = s; out.push(z.find(to, sun)); } return out;
}
function distances(z, wins) { // how many pulls each arrangement is from an answer
  const D = new Int16Array(z.count).fill(-1); let ring = wins.slice(); for (const c of ring) D[c] = 0; for (let k = 1; ring.length; k++) { const next = []; for (const c of ring) for (const t of pullsFrom(z, c)) if (D[t] < 0) { D[t] = k; next.push(t); } ring = next; } return D;
}
const oneOf = (a, r) => a[Math.floor(r() * a.length)];
function startAt(z, want, r, ok = () => true) { for (let k = want; k > 1; k--) { const c = []; for (let i = 0; i < z.count; i++) if (z.D[i] === k) c.push(i); for (let t = 0; t < 60 && c.length; t++) { const s = oneOf(c, r); if (ok(s) || t > 50) return s; } } return -1; }
const blank = (kind, beasts, n, r, fixed = []) => { const z = { kind, beasts, stones: spots(n, r), fixed }; z.crowd = crowdOf(z); return z; };

const MAKE = {
  // Shade every stone eye at once, and leave every flower in the light.
  seals(beasts, lv, r) {
    const z = census(blank('seals', beasts, 7, r)), eyes = 3 + (lv > 0), free = p => Math.abs(p.x) < 1.08 && p.d > 1.08 && p.d < 2.32 && z.stones.every(s => far(s, p) > .27);
    let best = null; for (let t = 0; t < 10; t++) {
      const c = Math.floor(r() * z.count), sh = z.cast(c); if (!sh.some(s => s.of.length > 1)) continue; const seals = [];
      for (let i = 0; i < 90 && seals.length < eyes; i++) { const s = i < 30 ? sh.find(s => s.of.length > 1) : oneOf(sh, r), k = .3 + r() * .7, p = { x: s.c.x + (s.x - s.c.x) * k, d: s.c.d + (s.d - s.c.d) * k }; if (free(p) && seals.every(q => far(p, q) > .34) && (seals.length || k > .55)) seals.push(p); }
      if (seals.length < eyes) continue; let wins = []; for (let i = 0; i < z.count; i++) if (seals.every(p => inShade(z.cast(i), p))) wins.push(i);
      const flowers = []; for (let f = 0; f < 3 + (lv > 0) && wins.length > 2; f++) { let top = null; for (let i = 0; i < 26; i++) { const p = { x: (r() * 2 - 1) * 1.05, d: 1.1 + r() * 1.2 }; if (!free(p) || inShade(sh, p) || [...seals, ...flowers].some(q => far(p, q) < .3)) continue; const left = wins.filter(w => !inShade(z.cast(w), p)); if (!top || left.length < top.left.length) top = { p, left }; } if (!top || top.left.length > wins.length * .85) break; flowers.push(top.p); wins = top.left; }
      const merged = wins.every(w => z.cast(w).some(s => s.of.length > 1 && !s.into)), v = wins.length / (beasts.length > 3 ? 3 : 1) + (merged ? 0 : 6) + (flowers.length ? 0 : 6); if (!best || v < best.v) best = { v, seals, flowers, wins }; if (v <= 3) break;
    }
    if (!best) return null; z.rank = -best.v; z.seals = best.seals; z.flowers = best.flowers; z.wins = best.wins; z.D = distances(z, z.wins); z.start = startAt(z, 3 + (lv > 1), r, c => z.seals.filter(p => inShade(z.cast(c), p)).length < 2); return z.start < 0 ? null : z;
  },
  // A creature is carved in the ground. It does not exist. Make its shadow, exactly there.
  carving(beasts, lv, r, look) {
    const z = census(blank('carving', beasts, 7, r)), good = []; for (let t = 0; t < 2500 && good.length < 40; t++) { const c = Math.floor(r() * z.count), { sun } = z.read(c); if (sun < 1 || sun > 7) continue; const s = z.cast(c).find(s => s.of.length === 2 && !s.into && Math.abs(s.x) < 1.35 && s.d > .82); if (s && !good.some(q => q.s.of[1].i === s.of[1].i && q.s.c.i === s.c.i && q.sun === sun)) good.push({ s, sun, at: z.read(c).at }); }
    if (!good.length) return null; const g = look ? good.map(q => ({ q, v: look(q.s.c.i, q.s.of[1].i) + r() * .1 })).sort((p, q) => q.v - p.v)[0].q : oneOf(good, r), me = g.s.c.i, from = g.s.of[1].i, stone = g.at[me];
    z.target = { me, from, stone, sun: g.sun, s: g.s }; z.wins = []; for (let i = 0; i < z.count; i++) { const q = z.read(i); if (q.sun !== g.sun || q.at[me] !== stone) continue; const s = z.cast(i)[me]; if (s.of.length === 2 && s.of[1].i === from && !s.into) z.wins.push(i); }
    z.D = distances(z, z.wins); z.start = startAt(z, 3 + (lv > 1), r, c => z.read(c).at[me] !== stone); return z.start < 0 ? null : z;
  },
  // Something lives in the dark and will not step into the light. Pass it from shadow to shadow to its burrow.
  crossing(beasts, lv, r) {
    const z = blank('crossing', beasts, 7, r); const s = z.stones; let i0 = 0; s.forEach((p, i) => { if (Math.abs(p.x) > Math.abs(s[i0].x)) i0 = i; }); z.fixed = [{ stone: i0, h: .62, pillar: true }]; census(z); const P = beasts.length;
    let start = -1; for (let t = 0; t < 200 && start < 0; t++) { const c = Math.floor(r() * z.count); if (z.settle(c, P).at === P) start = c; } if (start < 0) return null; z.start = start; z.first = P;
    const seen = reachable(z, start, P, 7), spotsLeft = []; for (let i = 0; i < 60; i++) { const p = { x: (r() * 2 - 1) * 1.02, d: 1.12 + r() * 1.15 }; if (z.stones.every(q => far(p, q) > .3)) spotsLeft.push(p); }
    let best = null; for (const p of spotsLeft) { let k = 99, n = 0; for (const [key, v] of seen) { if (v.k > k) continue; const c = key / 8 | 0, h = z.cast(c)[key % 8]; if (meets(h.c, h, p, SEAL) >= 0) { if (v.k < k) { k = v.k; n = 0; } n++; } } const want = 3 + (lv > 1), score = -Math.abs(k - want) * 10 - Math.min(9, n * .2); if (k < 99 && k > 1 && (!best || score > best.score)) best = { p, k, n, score }; }
    if (!best) return null; z.burrow = best.p; const e = reachable(z, start, P, 8, true); if (!e) return null; z.par = e.k; z.rank = -Math.abs(e.k - 3 - (lv > 1)) * 10 + best.score * .2; return z;
  },
  // A sleeping pack. Every pull bites. They wake when the last candle goes out.
  sleepers(beasts, lv, r) {
    const z = blank('sleepers', beasts, 6, r), n = Math.min(4, 2 + lv); z.foes = []; for (let i = 0; i < 500 && z.foes.length < n; i++) { const p = { x: (r() * 2 - 1) * 1.02, d: 1.14 + r() * 1.14 }; if ([...z.stones, ...z.foes].every(q => far(p, q) > .36)) z.foes.push({ ...p, h: .5, pow: 6 }); } if (z.foes.length < 2) return null; census(z);
    const N = z.pulls = lv > 0 ? 3 : 2, hurt = new Map(); z.hurt = c => { if (hurt.has(c)) return hurt.get(c); const v = z.foes.map(() => 0); for (const s of z.cast(c)) for (const h of s.hits) v[h.o.i] += s.pow; hurt.set(c, v); return v; };
    let best = null; for (let t = 0; t < 12; t++) { const start = Math.floor(r() * z.count), runs = []; (function go(c, k, sum) { if (k === N) { runs.push(sum); return; } for (const m of [c, ...pullsFrom(z, c)]) go(m, k + 1, sum.map((x, i) => x + z.hurt(m)[i])); })(start, 0, z.foes.map(() => 0)); if (runs.length > 40000) runs.length = 40000;
      const full = runs.filter(v => v.every(x => x >= 7)), pick = []; for (let i = 0; i < 40 && full.length; i++) pick.push(oneOf(full, r)); for (const v of pick) { let k = 0; for (const u of runs) if (u.every((x, i) => x >= v[i])) k++; let c = start, left = v.slice(); for (let i = 0; i < N; i++) { let top = null; for (const m of [c, ...pullsFrom(z, c)]) { const g = z.hurt(m).reduce((s, x, j) => s + Math.min(x, Math.max(0, left[j])), 0); if (!top || g > top.g) top = { g, m }; } c = top.m; left = left.map((x, j) => x - z.hurt(c)[j]); }
        const lazy = left.every(x => x <= 0), score = -Math.abs(Math.log2(k) - 1.5) - (lazy ? 3 : 0); if (!best || score > best.score) best = { score, start, hp: v, k, lazy }; } if (best && best.score > -1.6 && t > 1) break; }
    if (!best) return null; z.start = best.start; z.hp = best.hp; z.answers = best.k; z.lazy = best.lazy; z.par = N; return z;
  }
};
// where the thing in the dark ends up: it runs down its shadow, and wherever that touches another beast it goes on into that one's
const settling = z => (c, holder) => { const sh = z.cast(c), path = [holder]; let out = z.burrow && meets(sh[holder].c, sh[holder], z.burrow, SEAL) >= 0; while (!out && sh[holder].into && path.length < 8) { holder = sh[holder].into.i; path.push(holder); out = z.burrow && meets(sh[holder].c, sh[holder], z.burrow, SEAL) >= 0; } return { at: holder, path, out: !!out }; };
function reachable(z, c0, h0, max = 9, until) { const seen = new Map([[c0 * 8 + h0, { k: 0, from: -1 }]]); let ring = [c0 * 8 + h0]; for (let k = 1; ring.length && k <= max; k++) { const next = []; for (const key of ring) { const c = key / 8 | 0, h = key % 8; for (const t of pullsFrom(z, c, h)) { const e = z.settle(t, h), to = t * 8 + e.at; if (!seen.has(to)) { seen.set(to, { k, from: key }); next.push(to); if (until && e.out) return { end: to, k, seen }; } } } ring = next; } return until ? null : seen; }
// some layouts make dull puzzles, so many are tried and the one with the fewest answers is kept
function makePuzzle(kind, beasts, lv, r, look) {
  const until = performance.now() + (MAKE.time || 300), good = { seals: -4, crossing: -1.5 }[kind]; let z = null; for (let i = 0; i < 400 && (!z || (good !== undefined && z.rank < good && performance.now() < until) || (z.par < 3 && kind === 'crossing' && performance.now() < until + 200)); i++) { const y = MAKE[kind](beasts, lv, r, look); if (y && (!z || y.rank > z.rank)) z = y; } 
  if (!z) return null; if (z.par === undefined) z.par = z.D[z.start]; z.flames = kind === 'sleepers' ? z.par : z.par + 2; return z;
}
// the next right pull from wherever you are, or null if there is no way from here
function nextPull(z, c, extra) {
  if (z.kind === 'crossing') { const e = reachable(z, c, extra, 9, true); if (!e) return null; let k = e.end; while (e.seen.get(k).from !== c * 8 + extra) k = e.seen.get(k).from; return { c: k / 8 | 0, left: e.k }; }
  if (z.kind === 'sleepers') { const { hp, pulls } = extra; let got = null; (function go(c, k, left, first) { if (got) return; if (left.every(x => x <= 0)) { got = { c: first, left: k }; return; } if (k === pulls) return; for (const m of [c, ...pullsFrom(z, c)]) go(m, k + 1, left.map((x, i) => x - z.hurt(m)[i]), first ?? m); })(c, 0, hp); return got; }
  if (z.D[c] <= 0) return null; return { c: pullsFrom(z, c).find(t => z.D[t] === z.D[c] - 1), left: z.D[c] };
}
if (typeof module !== 'undefined') module.exports = { makePuzzle, nextPull, pullsFrom, inShade, settling, MAKE, sunOf };
