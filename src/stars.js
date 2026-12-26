// Star tracing: every beast has a figure in the sky. Light every one of its stars with a single unbroken thread.
// This part is only the puzzle; sky.js draws it and handles the hands.
const STAR_RULES = { // stars, how often a careless finger would get it right, runes that must be met in order, seconds before the light comes back
  common: { n: 8, luck: .2, runes: 0, time: 45 }, uncommon: { n: 10, luck: .09, runes: 0, time: 60 }, hybrid: { n: 10, luck: .09, runes: 0, time: 60 }, rare: { n: 12, luck: .03, runes: 2, time: 80 }, elder: { n: 16, luck: .004, runes: 4, time: 120 }
};
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const crossing = (a, b, c, d) => { const o = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x); return o(a, b, c) * o(a, b, d) < -1e-9 && o(c, d, a) * o(c, d, b) < -1e-9; };
const offLine = (p, a, b) => { const l = dist2(a, b), t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l)); return Math.sqrt(dist2(p, { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })); };
// stars as far apart as the beast's outline allows, so they land on its ears, feet and tail first
function spreadStars(dots, n, r) {
  const out = [dots[Math.floor(r() * dots.length)]], near = dots.map(d => dist2(d, out[0])); out.length = 0; let k = near.indexOf(Math.max(...near)); near.fill(1e9);
  while (out.length < n) { out.push(dots[k]); let top = -1; for (let i = 0; i < dots.length; i++) { near[i] = Math.min(near[i], dist2(dots[i], dots[k])); } k = 0; for (let i = 0; i < dots.length; i++) { const v = near[i] * (.8 + .2 * r()); if (v > top) { top = v; k = i; } } }
  return out.map(p => ({ x: p.x, y: p.y }));
}
// lines that never cross, never graze a third star and never leave a star at too tight an angle
function joinStars(S, r, keep) {
  const n = S.length, all = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push([i, j, Math.sqrt(dist2(S[i], S[j]))]); all.sort((a, b) => a[2] - b[2]);
  const E = []; for (const [i, j, l] of all) { if (E.some(([a, b]) => a !== i && a !== j && b !== i && b !== j && crossing(S[i], S[j], S[a], S[b]))) continue; if (S.some((p, k) => k !== i && k !== j && offLine(p, S[i], S[j]) < .085)) continue;
    const tight = (c, o) => E.some(([a, b]) => { const q = a === c ? b : b === c ? a : -1; if (q < 0) return false; const u = Math.atan2(S[o].y - S[c].y, S[o].x - S[c].x), v = Math.atan2(S[q].y - S[c].y, S[q].x - S[c].x); let w = Math.abs(u - v); if (w > Math.PI) w = 2 * Math.PI - w; return w < .42; }); if (tight(i, j) || tight(j, i)) continue; E.push([i, j, l]); }
  const mean = E.reduce((s, e) => s + e[2], 0) / E.length; return E.filter(e => e[2] < mean * 1.9 && r() < keep).map(e => [e[0], e[1]]);
}
const linksOf = (n, E) => { const L = Array.from({ length: n }, () => []); for (const [a, b] of E) { L[a].push(b); L[b].push(a); } return L; };
// every way of finishing from the start: how many there are, and the chance of stumbling into one
function waysThrough(L, start, order = [], cap = 40000) {
  const n = L.length, seen = new Uint8Array(n), rank = new Int8Array(n).fill(-1); order.forEach((s, i) => { rank[s] = i; }); let count = 0, luck = 0, steps = 0, first = null; const path = [start]; seen[start] = 1;
  (function go(at, k, next, p) { if (++steps > cap) return; if (k === n) { count++; luck += p; if (!first) first = path.slice(); return; } let open = 0; for (const t of L[at]) if (!seen[t]) open++; for (const t of L[at]) { if (seen[t] || (rank[t] >= 0 && rank[t] !== next)) continue; seen[t] = 1; path.push(t); go(t, k + 1, rank[t] >= 0 ? next + 1 : next, p / open); path.pop(); seen[t] = 0; } })(start, 1, 0, 1);
  return { count, luck, first, full: steps <= cap };
}
// dots: points inside the beast's outline, scaled so the longer side is 1
function makeStars(dots, rules, r, tries = 60) {
  let best = null; for (let i = 0; i < tries; i++) {
    const S = spreadStars(dots, rules.n, r), E = joinStars(S, r, .82 + .18 * r()), L = linksOf(S.length, E); if (L.some(l => !l.length) || L.filter(l => l.length === 1).length > 2) continue;
    const start = Math.floor(r() * S.length); const plain = waysThrough(L, start); if (!plain.count) continue; let order = [], w = plain;
    if (rules.runes) { const f = plain.first, gap = (f.length - 2) / rules.runes; order = Array.from({ length: rules.runes }, (_, k) => f[Math.min(f.length - 1, Math.round(1 + gap * (k + .35 + r() * .5)))]); if (new Set(order).size < order.length || order.includes(start)) continue; w = waysThrough(L, start, order); if (!w.count) continue; }
    const score = -Math.abs(Math.log(w.luck / rules.luck)) - (w.full ? 0 : .5); if (!best || score > best.score) best = { S, E, L, start, order, ways: w.count, luck: w.luck, answer: w.first, score }; if (best.score > -.15) break;
  }
  return best;
}
// the way to finish from a thread already laid, or null if it has to be unpicked first
function finishFrom(z, path) {
  const n = z.S.length, seen = new Uint8Array(n); path.forEach(s => { seen[s] = 1; }); let next = 0; for (const s of path) if (z.order[next] === s) next++; const out = path.slice(); let steps = 0;
  const go = (at, k) => { if (k === n) return true; if (++steps > 60000) return false; for (const t of z.L[at]) { const q = z.order.indexOf(t); if (seen[t] || (q >= 0 && q !== next)) continue; seen[t] = 1; out.push(t); if (q >= 0) next++; if (go(t, k + 1)) return true; if (q >= 0) next--; out.pop(); seen[t] = 0; } return false; };
  return go(path[path.length - 1], path.length) ? out : null;
}
const mayStep = (z, path, t) => { const at = path[path.length - 1]; if (path.includes(t) || !z.L[at].includes(t)) return false; const q = z.order.indexOf(t); return q < 0 || q === z.order.filter(s => path.includes(s)).length; };
