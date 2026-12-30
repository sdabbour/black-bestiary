// Finds where a crown sits on every beast, from its finished picture and its rig, and writes src/hats.js: node art/src/hats.mjs
// Climbs from the brow to the top of the skull, and stops where the outline narrows into ears, horns or a crest. BY_HAND is for the ones that fool it.
import fs from 'fs'; import vm from 'vm'; import { execFileSync } from 'child_process';
const root = new URL('../../', import.meta.url).pathname, G = {}; vm.runInNewContext(fs.readFileSync(root + 'src/rigs.js', 'utf8') + ';G.R = RIGS;', { G });
const N = 320, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// Either [across, down, half as wide, tilt], as parts of the picture, or the name of a beast with the same skull to take it from.
const BY_HAND = JSON.parse(fs.existsSync(root + 'art/src/hats.json') ? fs.readFileSync(root + 'art/src/hats.json', 'utf8') : '{}');
const alpha = id => { const b = execFileSync('dwebp', ['-quiet', '-resize', N, N, '-pam', root + `art/res/b/${id}.webp`, '-o', '-'], { maxBuffer: 1e8 }), i = b.indexOf('ENDHDR\n') + 7; return (x, y) => x < 0 || y < 0 || x >= N || y >= N ? 0 : b[i + (y * N + x) * 4 + 3]; };
const out = {}; for (const id in G.R) {
  const r = G.R[id], a = alpha(id); if (BY_HAND[id]) { out[id] = BY_HAND[id]; continue; } const E = r.e, front = E.length > 1 && Math.abs(E[0][0] - E[1][0]) > .035, s = E.length ? r.s : .07, u0 = E.length ? E.reduce((t, e) => t + e[0], 0) / E.length : r.p[0], v0 = E.length ? Math.min(...E.map(e => e[1])) - r.s * .15 : r.p[1];
  const lo = Math.round((u0 - s * (front ? 1.7 : 1.1)) * N), hi = Math.round((u0 + s * (front ? 1.7 : 1.9)) * N); let x = Math.round(u0 * N), y = Math.round(v0 * N), w0 = 0, top = y, L = lo, R = hi;
  for (; y > 0; y--) { if (a(x, y) < 128) { let k = 0; while (k < 12 && a(x + k, y) < 128 && a(x - k, y) < 128) k++; if (k >= 12) break; x = a(x + k, y) >= 128 ? x + k : x - k; } let l = x, q = x; while (l > lo && a(l - 1, y) >= 128) l--; while (q < hi && a(q + 1, y) >= 128) q++; const w = q - l; if (!w0) w0 = w; if (w < w0 * .5 || (v0 * N - y) > s * N * 1.6) break; top = y; L = l; R = q; x = (l + q) >> 1; }
  const half = clamp((R - L) / 2 / N, s * .5, s * 1.25); out[id] = [(L + R) / 2 / N, top / N + half * .1, half * .95, front ? 0 : -9].map(v => +v.toFixed(3));
}
for (const id in out) if (typeof out[id] === 'string') { const o = G.R[out[id]], r = G.R[id], h = out[out[id]], k = r.e[0] && o.e[0] ? r.s / o.s : 1, A = r.e[0] || r.p, B = o.e[0] || o.p; out[id] = [A[0] + (h[0] - B[0]) * k, A[1] + (h[1] - B[1]) * k, h[2] * k, h[3]].map(v => +v.toFixed(3)); }
fs.writeFileSync(root + 'src/hats.js', `// Where a crown sits on each beast: [across, down, half as wide, tilt], as parts of its picture. Made by art/src/hats.mjs.\nconst HATS = {\n${Object.entries(out).map(([k, v]) => `'${k}': [${v}]`).join(',\n')}\n};\n`); console.log(Object.keys(out).length, 'heads');
