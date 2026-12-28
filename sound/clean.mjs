// Takes the steady background out of a field recording (wind, a river, tape hiss), using the file's own quietest moments as the sample of what to remove.
// Spectral gating: each frequency is turned down where it is no louder than the background, and left alone where an animal is calling.
import { SR } from './dsp.mjs';
const N = 2048, HOP = 512;
function fft(re, im, inv = false) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const a = (inv ? 2 : -2) * Math.PI / l, wr = Math.cos(a), wi = Math.sin(a); for (let i = 0; i < n; i += l) { let cr = 1, ci = 0; for (let k = 0; k < l / 2; k++) { const p = i + k, q = p + l / 2, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
}
// how hard to push (over), how far down the background may go (floor), how quickly the gate may open and close across frames (smooth)
export function clean(x, { over = 1.8, floor = .06, smooth = .55, quiet = .15 } = {}) {
  const win = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)), frames = Math.max(1, Math.ceil((x.length - N) / HOP) + 1), H = N / 2 + 1;
  const mags = [], phs = [], en = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    const re = new Float32Array(N), im = new Float32Array(N), s = f * HOP; for (let i = 0; i < N; i++) re[i] = (x[s + i] || 0) * win[i]; fft(re, im);
    const m = new Float32Array(H), p = new Float32Array(H); for (let k = 0; k < H; k++) { m[k] = Math.hypot(re[k], im[k]); p[k] = Math.atan2(im[k], re[k]); en[f] += m[k] * m[k]; }
    mags.push(m); phs.push(p);
  }
  const order = [...en.keys()].sort((a, b) => en[a] - en[b]), q = order.slice(0, Math.max(3, Math.floor(frames * quiet))), noise = new Float32Array(H);
  for (const f of q) for (let k = 0; k < H; k++) noise[k] += mags[f][k] / q.length;
  const out = new Float32Array(x.length + N), norm = new Float32Array(x.length + N), g = new Float32Array(H).fill(1);
  for (let f = 0; f < frames; f++) {
    const re = new Float32Array(N), im = new Float32Array(N), m = mags[f], p = phs[f];
    for (let k = 0; k < H; k++) {
      // neighbouring bins share the decision, which keeps the leftover background from twinkling
      const mm = (m[k] + (m[k - 1] || m[k]) + (m[k + 1] || m[k])) / 3, want = Math.max(floor, 1 - over * noise[k] / (mm + 1e-9));
      g[k] = want > g[k] ? want : g[k] * smooth + want * (1 - smooth);
      const a = m[k] * g[k]; re[k] = a * Math.cos(p[k]); im[k] = a * Math.sin(p[k]); if (k && k < N / 2) { re[N - k] = re[k]; im[N - k] = -im[k]; }
    }
    fft(re, im, true); const s = f * HOP; for (let i = 0; i < N; i++) { out[s + i] += re[i] / N * win[i]; norm[s + i] += win[i] * win[i]; }
  }
  const o = new Float32Array(x.length); for (let i = 0; i < x.length; i++) o[i] = norm[i] > 1e-3 ? out[i] / norm[i] : 0; return o;
}
