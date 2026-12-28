// Draws many short cuts side by side as numbered spectrums, to choose calls by eye: node sound/src/sheet.mjs cuts.json out.png
// cuts.json: [[file, start, length], ...]. Each tile runs 40 Hz to 16 kHz upwards on a log scale; the number in its corner is its place in the list.
import fs from 'fs'; import zlib from 'zlib'; import { load, SR } from './scan.mjs';
const W = 260, H = 150, COLS = 5, N = 1024;
const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];
function fft(re, im) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const a = -2 * Math.PI / l; for (let i = 0; i < n; i += l) for (let k = 0; k < l / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), xr = re[i + k + l / 2] * c - im[i + k + l / 2] * s, xi = re[i + k + l / 2] * s + im[i + k + l / 2] * c; re[i + k + l / 2] = re[i + k] - xr; im[i + k + l / 2] = im[i + k] - xi; re[i + k] += xr; im[i + k] += xi; } }
}
function tile(x) {
  const img = new Float32Array(W * H), hop = Math.max(1, (x.length - N) / W), win = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N));
  for (let c = 0; c < W; c++) {
    const s = Math.floor(c * hop), re = new Float32Array(N), im = new Float32Array(N); for (let i = 0; i < N; i++) re[i] = (x[s + i] || 0) * win[i]; fft(re, im);
    for (let r = 0; r < H; r++) { const f = 40 * Math.pow(16000 / 40, r / (H - 1)), k = Math.round(f / SR * N); img[(H - 1 - r) * W + c] = 10 * Math.log10(re[k] * re[k] + im[k] * im[k] + 1e-12); }
  }
  const top = Math.max(...img); return img.map(v => Math.max(0, Math.min(1, (v - top + 70) / 70)));
}
export function sheet(cuts, out) {
  const rows = Math.ceil(cuts.length / COLS), PW = COLS * (W + 4), PH = rows * (H + 4), px = new Uint8Array(PW * PH * 3).fill(30), cache = {};
  cuts.forEach(([f, at, len], i) => {
    const x = (cache[f] ||= load(f)).subarray(Math.floor(at * SR), Math.floor((at + len) * SR)), t = tile(x), ox = (i % COLS) * (W + 4), oy = Math.floor(i / COLS) * (H + 4);
    for (let y = 0; y < H; y++) for (let c = 0; c < W; c++) { const v = t[y * W + c], p = ((oy + y) * PW + ox + c) * 3; px[p] = 255 * Math.min(1, v * 1.6); px[p + 1] = 255 * Math.max(0, v * 1.6 - .6) ; px[p + 2] = 255 * Math.max(0, .5 - v) * v * 3; }
    String(i).split('').forEach((d, j) => { for (let k = 0; k < 15; k++) if (DIG[d][k] === '1') for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const p = ((oy + 4 + Math.floor(k / 3) * 3 + a) * PW + ox + 4 + j * 12 + (k % 3) * 3 + b) * 3; px[p] = px[p + 1] = px[p + 2] = 255; } });
  });
  const raw = Buffer.alloc((PW * 3 + 1) * PH); for (let y = 0; y < PH; y++) { raw[y * (PW * 3 + 1)] = 0; Buffer.from(px.buffer, y * PW * 3, PW * 3).copy(raw, y * (PW * 3 + 1) + 1); }
  const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4), c = Buffer.alloc(4), td = Buffer.concat([Buffer.from(t), d]); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(PW, 0); hd.writeUInt32BE(PH, 4); hd[8] = 8; hd[9] = 2;
  fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
if (import.meta.url === 'file://' + process.argv[1]) sheet(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), process.argv[3]);
