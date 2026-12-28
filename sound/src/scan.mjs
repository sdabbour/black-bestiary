// Finds the calls inside a long field recording: node sound/src/scan.mjs [file or folder ...] [--look DIR]
// Prints each loud stretch (start, length, how far it stands above the background, brightness, pitch), so the clean ones can be picked by number.
// --look DIR draws each file's spectrum with its calls numbered underneath.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
export const SR = 48000;
export const load = f => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', SR, '-f', 'f32le', '-'], { maxBuffer: 1 << 30 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const db = x => 10 * Math.log10(x + 1e-12);
export function calls(x, { hop = .01, gap = .18, over = 10, min = .08 } = {}) {
  const H = Math.round(hop * SR), n = Math.floor(x.length / H), e = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * H; j < (i + 1) * H; j++) s += x[j] * x[j]; e[i] = db(s / H); }
  const floor = [...e].sort((a, b) => a - b)[Math.floor(n * .2)], out = [];
  let a = -1, last = -1;
  for (let i = 0; i <= n; i++) {
    const on = i < n && e[i] > floor + over;
    if (on) { if (a < 0) a = i; last = i; } else if (a >= 0 && (i - last) * hop > gap) { if ((last - a + 1) * hop >= min) out.push([a, last + 1]); a = -1; }
  }
  return out.map(([i, j]) => {
    const s = i * H, l = (j - i) * H, seg = x.subarray(s, s + l); let pk = 0; for (const v of seg) pk = Math.max(pk, Math.abs(v));
    return { at: +(i * hop).toFixed(2), len: +((j - i) * hop).toFixed(2), above: +(Math.max(...e.subarray(i, j)) - floor).toFixed(0), peak: +db(pk * pk).toFixed(1), bright: centroid(seg), hz: pitch(seg) };
  });
}
// spectral centroid by zero crossings and slope: rough but enough to tell a squeak from a growl
function centroid(s) { let zc = 0; for (let i = 1; i < s.length; i++) if ((s[i - 1] < 0) !== (s[i] < 0)) zc++; return Math.round(zc / 2 / (s.length / SR)); }
function pitch(s) {
  const n = Math.min(s.length, 4096), m = s.subarray(Math.floor((s.length - n) / 2)), lo = Math.floor(SR / 1500), hi = Math.floor(SR / 50); let best = 0, bl = 0, z = 0;
  for (let i = 0; i < n; i++) z += m[i] * m[i];
  for (let l = lo; l < hi && l < n / 2; l++) { let c = 0; for (let i = 0; i + l < n; i++) c += m[i] * m[i + l]; if (c > best) { best = c; bl = l; } }
  return best / (z + 1e-9) > .45 ? Math.round(SR / bl) : 0;
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const args = process.argv.slice(2), li = args.indexOf('--look'), look = li >= 0 ? args.splice(li, 2)[1] : null;
  const files = args.flatMap(a => fs.statSync(a).isDirectory() ? fs.readdirSync(a).filter(f => !f.startsWith('.')).map(f => path.join(a, f)) : [a]);
  if (look) fs.mkdirSync(look, { recursive: true });
  for (const f of files) {
    const x = load(f), c = calls(x);
    console.log(`\n${f}  ${(x.length / SR).toFixed(1)}s  ${c.length} calls`);
    c.slice(0, 40).forEach((k, i) => console.log(`  ${String(i).padStart(2)}  ${k.at.toFixed(2).padStart(7)}s  ${k.len.toFixed(2).padStart(5)}s  +${k.above}dB  pk ${k.peak}  zc ${k.bright}  ${k.hz ? k.hz + 'Hz' : ''}`));
    if (look) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-t', '60', '-lavfi', 'showspectrumpic=s=1400x300:legend=1:scale=log:fscale=log:color=intensity', path.join(look, path.basename(f).replace(/\.\w+$/, '') + '.png')]);
  }
}
