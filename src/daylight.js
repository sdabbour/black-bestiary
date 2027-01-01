// The light of the place. The beasts are drawn into the picture behind them: its sun burns along their edges, its sky and ground color them, its air
// comes between, their shadows fall toward you, and what grows in front hides their feet. All of it is read off the picture itself, so it fits any place.
const DAY = { // sun: the color of the light; air: how much of it lies between; wet: how well the floor mirrors; cast: how dark the shadows fall; ex: how bright a coat looks here
  forge: { sun: ['#ffc777', '#ff9a4a'], air: .1, wet: 0, cast: .74, ex: [.92, .8] }, deep: { sun: ['#bfe8ff', '#8fe8f4'], air: .16, wet: .2, cast: .66, ex: [.82, .78] }, wild: { sun: ['#fff0b4', '#ffe08c'], air: .12, wet: 0, cast: .62, ex: [.94, .8] },
  grave: { sun: ['#ffd184', '#ffc060'], air: .1, wet: 0, cast: .68, ex: [.94, .82] }, sky: { sun: ['#fff0cc', '#ffe6a8'], air: .1, wet: .2, cast: .6, ex: [1, .84] }, veil: { sun: ['#ffd0ea', '#ffb0ec'], air: .14, wet: .3, cast: .74, ex: [.9, .82] },
  home: { sun: ['#ffdca4', '#ffdca4'], air: .06, wet: 0, cast: .5, ex: [.94, .94] } };
const STARLIT = { sun: ['#d6e2ff', '#d6e2ff'], air: .08, cast: .42, ex: [.92, .92] }, SUNRISE = { sun: ['#ffd9a0', '#ffd9a0'], air: .08, cast: .6, ex: [1, 1] }; // any of them once the stars are back
const NEAR = { tall: [731.8, 258.9], wide: [.7, .3] }; // which strip of a place's frame the foreground picture covers: from where, how much (tall in units of 1650, wide as parts)
Object.assign(LIVE, {
  day: null,
  // reads the light off the picture behind the stage
  async dawn(st = $('.stage'), region = P.run && hereAt(P.run), el = SCENE_ELDER && !!$('.duel')) {
    if (!this.on || !st || !region) return; const w = wide(), D = el === 'morning' ? { ...DAY.home, ...SUNRISE } : isNight(region, el) && region !== 'home' ? { ...DAY[region], ...STARLIT } : DAY[region], tail = placeName(region, el) + (w ? '-wide' : ''), im = await ART.load('p/' + tail).catch(() => null); if (!im || !st.isConnected || !this.gl || this.lost) return;
    const W = st.clientWidth, H = st.clientHeight, F = sceneFit(st), pw = w ? F.coreW : TALL.w * F.k, ph = w ? F.coreH : TALL.h * F.k, N = 64, a = mkCanvas(N * 4, N * 4), g = a.getContext('2d'); if (!W || !H) return; g.imageSmoothingQuality = 'high'; g.drawImage(im, F.ox / W * N * 4, F.oy / H * N * 4, pw / W * N * 4, ph / H * N * 4);
    const cv = mkCanvas(N, N * 2), q = cv.getContext('2d', { willReadFrequently: true }), tiny = mkCanvas(8, 8), t = tiny.getContext('2d'); q.imageSmoothingQuality = t.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, N, N); t.drawImage(cv, 0, 0, N, N, 0, 0, 8, 8); q.drawImage(tiny, 0, N, N, N);
    const d = q.getImageData(0, 0, N, N).data, px = []; const fl = (+st.dataset.floor || H) / H; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; if (y / N < fl + .1) px.push([d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, y / N / fl]); } const lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, mean = l => [0, 1, 2].map(k => l.reduce((s, c) => s + c[k], 0) / Math.max(1, l.length)), even = c => { const l = Math.max(.02, lum(c)); return c.map(v => Math.min(1.7, Math.max(.45, v / l))); };
    const by = px.slice().sort((x, y) => lum(x) - lum(y)), dark = mean(by.slice(0, by.length >> 3)), sky = even(mean(px.filter(c => c[3] < .62))), gnd = even(mean(px.filter(c => c[3] > .84))), L = LIGHT(region, !w, el === true), gl = this.gl, sun = hex(D.sun[el === true ? 1 : 0]).map(v => v / 255);
    if (this.day && this.day.tex) gl.deleteTexture(this.day.tex); const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.activeTexture(gl.TEXTURE0);
    this.day = { tex, st, W, H, D, el, night: isNight(region, el), region, sky, gnd, dark, sun, at: [F.coreX + F.coreW * L.x, F.coreY + F.coreH * L.y], r: L.r * F.coreH }; this.grass(st, tail, F, w); wake();
  },
  // what stands between you and them
  grass(st, tail, F, w) { let e = $('.near', st); const n = 'f/' + tail; if (!PICS[n]) return; if (!e) { e = document.createElement('i'); e.className = 'near'; this.cv.after(e); this.foreT = ''; } const [y, h] = NEAR[w ? 'wide' : 'tall'], W = w ? F.coreW : TALL.w * F.k, U = w ? F.coreH : F.k; e.style.backgroundImage = `url(${ART.url(n)})`; e.style.backgroundSize = `${W.toFixed(1)}px ${(h * U).toFixed(1)}px`; e.style.backgroundPosition = `${F.ox.toFixed(1)}px ${(F.oy + y * U + (w ? 0 : st.clientHeight * .045)).toFixed(1)}px`; this.fore = e; } /* on an upright phone the plants stand a little lower, so that they do not hide your own beasts */,
  // before anything is drawn in a frame
  daylit(w, h) {
    const gl = this.gl, u = this.u, d = this.day, on = d && d.st.isConnected; if (on && (Math.abs(d.W - w) > 2 || Math.abs(d.H - h) > 2) && !d.re) { d.re = 1; this.dawn(d.st, d.region, d.el); } gl.uniform1f(u.lit, on ? 1 : 0); gl.uniform2f(u.res, this.cv.width, this.cv.height); if (!on) return; const [x, y] = this.seen(...d.at); gl.uniform2f(u.sun, x / w, y / h); gl.uniform3f(u.sunc, ...d.sun); gl.uniform3f(u.sky, ...d.sky); gl.uniform3f(u.gnd, ...d.gnd); gl.uniform3f(u.dark, ...d.dark); gl.uniform1f(u.expo, d.D.ex[d.el === true ? 1 : 0]); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, d.tex); gl.activeTexture(gl.TEXTURE0);
    if (this.fore && this.fore.isConnected) { const c = this.cam, t = Math.abs(c.z - 1) < .0006 && Math.abs(c.sx) + Math.abs(c.sy) < .3 ? '' : `translate3d(${(c.sx * 1.12).toFixed(2)}px,${(c.sy * 1.12).toFixed(2)}px,0) scale(${(1 + (c.z - 1) * 1.12).toFixed(4)})`; if (t !== this.foreT) this.fore.style.transform = this.foreT = t; }
  },
  // how a beast stands in it
  stands(a, h) { const d = this.day, u = this.u, gl = this.gl, back = clamp1(((this.deep || h) - a.home.y) / h * 6); gl.uniform1f(u.flip, a.ally ? -1 : 1); gl.uniform1f(u.haze, d ? d.D.air * (a.ally ? .1 : .15 + back * .6) : 0); gl.uniform1f(u.stand, a.m.rig.float ? 0 : 1 - clamp1(a.p.up * 3)); },
  // its shadow, thrown toward you by the light behind it, and on a wet floor its likeness
  thrown(a, w, h) {
    const d = this.day; if (!d || !d.st.isConnected || S.saver) return; /* saving battery, the soft shadow under it is enough */ const R = a.m.rig, p = a.p, k = (1 - p.ghost) * a.born * (1 - clamp1(p.up * 1.2) * .6); if (k < .03) return; const lean = Math.max(-.75, Math.min(.75, (a.pos.x - d.at[0]) / w * 1.5)), [X, Y] = this.seen(a.pos.x, a.pos.gy), s = a.home.s * this.cam.z, foot = [X, Y - s * (.017 + (R.soles && R.soles.deep || 0))] /* under coils it begins in the middle of them, not at their near edge */, c = d.D.cast * (d.el === true ? .85 : 1);
    if (d.D.wet && !p.spin) this.beast(a, null, { foot, sh: 0, len: -.92, mode: 10, gain: d.D.wet * k }); this.beast(a, null, { foot, sh: lean, len: -(a.ally ? .3 : .44), mode: 9, gain: c * k * (R.float ? .6 : 1) }); if (!R.float) this.beast(a, null, { foot, sh: lean * .3, len: -.09, mode: 9, gain: Math.min(1, c * k * 1.15) });
  },
  // the light burns behind them: drawn first, so that it never lies over a beast
  spill(w, h) { const d = this.day; if (!d || d.night || !d.st.isConnected) return; const gl = this.gl, u = this.u, [x, y] = this.seen(...d.at), r = Math.max(w, h) * .34; this.plain(); gl.uniform1f(u.mode, 11); gl.uniform1f(u.gain, d.el === true ? .16 : .2); gl.uniform4f(u.m, r * 2, 0, 0, r * 2); gl.uniform2f(u.at, x, y); this.quad([[0, -.5, -1, -1], [1, -.5, 1, -1], [0, .5, -1, 1], [1, .5, 1, 1]].map(q => [q[0], q[1], ...Array(8).fill(0), q[2], q[3]])); }
});
{
  const was = LIVE.mount, cover = LIVE.cover; LIVE.mount = function () { was.call(this); if (this.on && $('.stage')) this.dawn(); };
  // the first page and the home page: one beast, alive, in its place
  LIVE.cover = function () { if ($('.coverBeast')) { cover.call(this); if (this.on) this.dawn($('.coverArt'), FACE_AT, false); } else if ($('.denBeast .bp')) this.host($('.hero'), $('.denBeast .bp'), leader(), 'home'); };
  // (LIVE.host, for one beast at home, and LIVE.crowd, for several, are in yard.js)
}
