// Records the score and effects without playing them, and measures the result. Load after test/listen.html's scripts.
const SR = 32000;
const stats = b => { // peak, loudness, and how the energy splits between low, middle and high
  const L = b.getChannelData(0), R = b.numberOfChannels > 1 ? b.getChannelData(1) : L, n = L.length; let pk = 0, e = 0, bad = 0, lo = 0, hi = 0, a = 0, h = 0; const kL = 1 - Math.exp(-2 * Math.PI * 200 / SR), kH = 1 - Math.exp(-2 * Math.PI * 2500 / SR), w = SR * .4 | 0, win = []; let we = 0;
  for (let i = 0; i < n; i++) { const x = (L[i] + R[i]) / 2, m = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (!Number.isFinite(x)) { bad++; continue; } if (m > pk) pk = m; e += x * x; a += kL * (x - a); h += kH * (x - h); lo += a * a; hi += (x - h) ** 2; we += x * x; if (i % w === w - 1) { win.push(10 * Math.log10(we / w + 1e-12)); we = 0; } }
  const s = win.slice().sort((p, q) => p - q); return { peak: +(20 * Math.log10(pk + 1e-9)).toFixed(1), rms: +(10 * Math.log10(e / n + 1e-12)).toFixed(1), quiet: +s[s.length * .05 | 0].toFixed(1), loud: +s[s.length * .95 | 0].toFixed(1), low: Math.round(100 * lo / e), high: Math.round(100 * hi / e), bad };
};
async function record(secs, f) { const c = new OfflineAudioContext(2, SR * secs, SR), B = new Band(c); B.r = seeded(4); f(B, c); return c.startRendering(); }
const vol = B => { B.music.out.gain.value = Math.pow(.6, 1.7) * 1.5; B.fx.out.gain.value = Math.pow(.8, 1.7) * 1.35; };
const recTheme = (id, lvl, secs, log) => record(secs, B => { vol(B); const t = new Track(B, id, .1, lvl); if (log) t.log = log; t.fill(secs); });
async function measureThemes(ids, secs) { const out = []; for (const id of ids) for (const l of THEMES[id].fight ? [0, 1, 2] : [0]) { const t0 = performance.now(), b = await recTheme(id, l, secs); out.push({ id, l, ...stats(b), ms: Math.round(performance.now() - t0) }); } return out; }
// Which notes sound together? Lists long clashes (a semitone apart, in different parts) and anything outside the scale.
function checkNotes(id, lvl) {
  const T = THEMES[id], log = [], c = new OfflineAudioContext(2, SR, SR), B = new Band(c), t = new Track(B, id, 0, lvl); t.log = log; t.fill(T.steps * T.step * T.chords.length - .01); const N = log.filter(n => n.m), out = N.filter(n => !T.scale.includes(((n.m - T.root) % 12 + 12) % 12)).length; const rub = {}; let rubs = 0, low = 999, high = 0;
  for (const n of N) { low = Math.min(low, n.m); high = Math.max(high, n.m); }
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const a = N[i], b = N[j]; if (Math.abs(a.bar - b.bar) > 1) break; const ov = Math.min(a.t + a.len, b.t + b.len) - Math.max(a.t, b.t); if (ov < .3) continue; const d = Math.abs(a.m - b.m); if (d === 1 || d === 13) { rubs++; const k = `bar ${b.bar} ${a.who}+${b.who}`; rub[k] = +((rub[k] || 0) + ov).toFixed(2); } }
  return { id, lvl, notes: N.length, hits: log.length - N.length, outOfKey: out, range: [low, high], rubs, worst: Object.entries(rub).sort((p, q) => q[1] - p[1]).slice(0, 7).map(x => x.join(' ')) };
}
const checkLines = () => { const bad = []; for (const s in lines) { const t = s.split('|').map(b => b.trim().split(/\s+/).reduce((a, q) => a + +q.split(':')[1], 0)); if (new Set(t).size > 1) bad.push(t.join(',') + '  ' + s.slice(0, 60)); } return bad; };
// Roughly what a laptop or phone speaker lets you hear: everything below 250 Hz taken away.
const heard = b => { const w = 2 * Math.PI * 250 / SR, al = Math.sin(w) / 1.414, c = Math.cos(w), a0 = 1 + al, B0 = (1 + c) / 2 / a0, B1 = -(1 + c) / a0, A1 = -2 * c / a0, A2 = (1 - al) / a0; let e = 0, n = 0; for (let ch = 0; ch < 2; ch++) { const x = b.getChannelData(ch); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const y = B0 * x[i] + B1 * x1 + B0 * x2 - A1 * y1 - A2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; e += y * y; n++; } } return +(10 * Math.log10(e / n + 1e-12)).toFixed(1); };
// How loud each instrument is on its own, and each layer altogether.
async function solo(id, secs = 14) {
  const T = THEMES[id], start = T.steps * T.step * 0, probe = new Track(new Band(new OfflineAudioContext(2, SR, SR)), id, .1, T.fight ? 2 : 0); probe.fill(secs); const names = Object.keys(probe.strips), run = keep => record(secs, B => { vol(B); const t = new Track(B, id, .1, T.fight ? 2 : 0); t.fill(secs); for (const k in t.strips) if (!keep(k)) t.strips[k].disconnect(); });
  const out = await Promise.all(names.map(async k => [k, heard(await run(q => q === k))])); return id + '  ' + out.sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => x.join(' ')).join(' | ');
}
async function levels(ids, secs = 24) { const o = []; for (const id of ids) { const r = [id]; for (const l of THEMES[id].fight ? [0, 1, 2] : [0]) { const b = await recTheme(id, l, secs), s = stats(b); r.push(`L${l} heard ${heard(b)} full ${s.rms} peak ${s.peak} low ${s.low}%`); } o.push(r.join('  ')); } return o.join('\n'); }
// Each effect on its own: how loud, how long it lasts, and its shape across eight bands of pitch.
async function recordFx(f, secs = 3.5) { const keep = [AU.wake, AU.band]; const b = await record(secs, B => { vol(B); AU.wake = () => B; AU.band = B; try { f(); } finally { [AU.wake, AU.band] = keep; } }); return b; }
function shape(b) {
  const x = b.getChannelData(0), n = x.length, w = SR * .05 | 0; let top = 0, last = 0; const env = []; for (let i = 0; i + w < n; i += w) { let e = 0; for (let k = 0; k < w; k++) e += x[i + k] ** 2; e /= w; env.push(e); top = Math.max(top, e); } env.forEach((e, i) => { if (e > top * 1e-4) last = i; });
  const bands = []; for (let f = 90; f < 14000; f *= 2) { const W = 2 * Math.PI * f / SR, al = Math.sin(W) / 2.8, a0 = 1 + al, A1 = -2 * Math.cos(W) / a0, A2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0, e = 0; for (let i = 0; i < n; i++) { const y = al / a0 * (x[i] - x2) - A1 * y1 - A2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; e += y * y; } bands.push(10 * Math.log10(e / n + 1e-10)); }
  const m = bands.reduce((a, c) => a + c) / bands.length; return { loudest: +(10 * Math.log10(top + 1e-12)).toFixed(1), lasts: +((last + 1) * .05).toFixed(2), bands: bands.map(v => +(v - m).toFixed(1)), env: env.slice(0, 20).map(e => Math.max(-40, 10 * Math.log10(e / (top + 1e-12) + 1e-12))) };
}
async function measureFx(list) { const o = []; for (const [n, f] of list) { const b = await recordFx(f), s = shape(b); o.push({ n, peak: stats(b).peak, heard: heard(b), ...s }); } return o; }
