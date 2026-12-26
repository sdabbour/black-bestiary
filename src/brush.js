// Brushes: colors, lines, noise and small canvases that everything drawn on the page shares.
const rng32 = seed => { const o = { rng: seed | 0 }; return () => rnd(o); };
const lerp = (a, b, t) => a + (b - a) * t;
const hex = c => c.length === 4 ? [1, 2, 3].map(i => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const rgb = (a, al = 1) => `rgba(${a.map(v => Math.max(0, Math.min(255, Math.round(v)))).join(',')},${al})`;
const mix = (a, b, t) => { const A = Array.isArray(a) ? a : hex(a), B = Array.isArray(b) ? b : hex(b); return A.map((v, i) => lerp(v, B[i], t)); };
const trace = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
const stroke = (g, pts, w, col) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const glyph = (r, cls = '') => `<svg class="gl ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${RUNES[r].g}"/></svg>`;
const NT = (() => { const r = rng32(7331), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();
const vn = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), p = x - X, q = y - Y, u = p * p * (3 - 2 * p), v = q * q * (3 - 2 * q), r0 = (Y & 255) << 8, r1 = ((Y + 1) & 255) << 8, c0 = X & 255, c1 = (X + 1) & 255, a = NT[r0 + c0], b = NT[r0 + c1], c = NT[r1 + c0], d = NT[r1 + c1]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y, o = 4) => { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s / n; };
const smooth = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };
const CELL = [0, 0, 0]; // distance to the nearest point, to the second nearest, and a number for the nearest cell
const cells = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); let f1 = 9, f2 = 9, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = (((Y + j) & 255) << 8) + ((X + i) & 255), a = X + i + .15 + NT[k] * .7 - x, b = Y + j + .15 + NT[(k + 7919) & 65535] * .7 - y, d = a * a + b * b; if (d < f1) { f2 = f1; f1 = d; id = NT[(k + 311) & 65535]; } else if (d < f2) f2 = d; } CELL[0] = Math.sqrt(f1); CELL[1] = Math.sqrt(f2); CELL[2] = id; return CELL; };
const SECOND = { forge: '#ffd27a', deep: '#9ff0ee', wild: '#f4f09a', grave: '#ff9f8a', sky: '#ffe6a8', veil: '#ff9fdc' };
let ROUGH = null;
const rough = g => { if (!ROUGH) { ROUGH = mkCanvas(512, 512); const c = ROUGH.getContext('2d'), im = c.createImageData(512, 512), d = im.data; const r = rng32(77), low = (x, y) => fbm(x * .03, y * .03, 3) + vn(x * .012, y * .16) * .35 - .67; for (let i = 0, y = 0; y < 512; y++) for (let x = 0; x < 512; x++, i += 4) { const p = Math.min(1, x / 90), q = Math.min(1, y / 90), v = lerp(lerp(low(x + 512, y + 512), low(x, y + 512), p), lerp(low(x + 512, y), low(x, y), p), q) * 1.1 + (vn(x * .29 + y * .17, y * .29 - x * .17 + 99) - .5) * .4 + (r() - .5) * .34; d[i] = d[i + 1] = d[i + 2] = v > 0 ? 255 : 0; d[i + 3] = Math.min(255, Math.abs(v) * 520); } c.putImageData(im, 0, 0); } return g.createPattern(ROUGH, 'repeat'); };
