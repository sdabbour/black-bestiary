// The gallery. Every beast and every place is a finished picture, made ahead of time in the atelier. This file finds a picture, keeps it and
// hands it out, together with how each part of a beast may move. PICS (where each picture is) and PACKED (whether they are inside this
// file) come from build.mjs; RIGS (the movement) from rigs.js.
const L64 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', RUNZ = [4, 6, 8, 11, 15, 21, 29, 41, 58, 82, 123, 164, 246, 410, 820, 1681], RIG_IDS = Object.keys(RIGS), TILE = 80, ACROSS = 13;
const levels = (s, n) => { const q = new Uint8Array(n); let i = 0; for (const c of s) { const v = L64.indexOf(c); if (v > 47) i += RUNZ[v - 48]; else for (let k = 0; k <= v % 3; k++) q[i++] = v / 3 | 0; } return q; };
const bitsOf = (s, n) => { const q = new Uint8Array(n); for (let i = 0; i < n; i++) q[i] = L64.indexOf(s[i / 6 | 0]) >> 5 - i % 6 & 1; return q; };
const ART = {
  urls: {}, ims: {}, waits: {}, mixes: {}, rigs: {}, cuts: {}, covers: {}, onFeet: new Map(),
  // where a picture is. Pictures packed into the page are unwrapped the first time they are wanted
  url(n) { if (this.urls[n]) return this.urls[n]; if (!PICS[n]) return BLANK; if (!PACKED) return this.urls[n] = 'art/' + PICS[n]; const b = atob(PICS[n]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return this.urls[n] = URL.createObjectURL(new Blob([u], { type: 'image/webp' })); },
  // a picture ready to be drawn; the promise settles when it is
  load(n) { return this.waits[n] || (this.waits[n] = n.includes('~') ? this.dressed(n.slice(2)) : n.includes('@') ? this.dyed(n) : n.startsWith('b/fuse:') ? kinOf(n.slice(2)) ? this.load('b/' + kinOf(n.slice(2))).then(im => this.ims[n] = im) /* it has a picture of its own */ : this.blend(n.slice(2)) : new Promise((ok, no) => { const im = new Image(); im.onload = () => { this.ims[n] = im; ok(im); }; im.onerror = () => { delete this.waits[n]; no(new Error('no picture ' + n)); }; im.src = this.url(n); })); },
  // a beast's picture if it is here already, or null while it is on its way
  get(id) { const n = 'b/' + id; if (this.ims[n]) return this.ims[n]; this.load(n).catch(() => { }); return null; },
  want(ids) { for (const id of ids) this.get(id); this.glows(); },
  glows() { if (!this.ims.glow) this.load('glow').catch(() => { }); return this.ims.glow; },

  // ---- a fused beast: the first one's body, wearing the second one's colors ----
  async blend(id) {
    const [, a, b] = id.split(':'), [A, B] = await Promise.all([this.load('b/' + a), this.load('b/' + b)]), W = A.naturalWidth, cv = mkCanvas(W, W), g = cv.getContext('2d', { willReadFrequently: true }), of = im => { const c = mkCanvas(96, 96), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, 96, 96); const d = q.getImageData(0, 0, 96, 96).data, m = [0, 0, 0], v = [0, 0, 0], L = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) L.push(tint3(d[i], d[i + 1], d[i + 2])); for (const p of L) for (let k = 0; k < 3; k++) m[k] += p[k] / L.length; for (const p of L) for (let k = 0; k < 3; k++) v[k] += (p[k] - m[k]) ** 2 / L.length; return { m, s: v.map(x => Math.sqrt(x) + 2) }; };
    g.drawImage(A, 0, 0); const I = g.getImageData(0, 0, W, W), d = I.data, p = of(A), q = of(B), seed = hashStr(id) % 97, to = (r, gr, bl, k) => { const c = tint3(r, gr, bl), y = lerp(c[0], q.m[0] + (c[0] - p.m[0]) * Math.min(1.25, Math.max(.8, q.s[0] / p.s[0])), .55 * k), u = lerp(c[1], q.m[1] + (c[1] - p.m[1]) * Math.min(1.5, q.s[1] / p.s[1]), k), w = lerp(c[2], q.m[2] + (c[2] - p.m[2]) * Math.min(1.5, q.s[2] / p.s[2]), k); return [y + 1.402 * w, y - .344 * u - .714 * w, y + 1.772 * u]; };
    for (let y = 0, i = 0; y < W; y++) for (let x = 0; x < W; x++, i += 4) { if (!d[i + 3]) continue; const k = .5 + .5 * smooth(.36, .62, vn(x / W * 7 + seed, y / W * 7) * .75 + vn(x / W * 19, y / W * 19 + seed) * .25), c = to(d[i], d[i + 1], d[i + 2], k); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
    g.putImageData(I, 0, 0); return this.hang(id, cv, to);
  },
  // a picture made here and not in the atelier: it takes the place of every blank that was waiting for it
  async hang(id, cv, to) { this.mixes[id] = to; return this.show('b/' + id, cv); },
  // (toBlob may keep a busy page waiting for a second, so whoever can draw the canvas itself gets it at once)
  async show(n, cv) {
    const put = u => { this.urls[n] = u; $$('img[data-art]').forEach(im => { if (im.dataset.art === n) { im.src = u; im.classList.remove('wet'); delete im.dataset.art; } }); };
    this.ims[n] = cv; if (n.startsWith('c/')) return cv; /* cloth is only ever drawn over a beast */ if (cv.width <= 512) put(cv.toDataURL()); else cv.toBlob(b => put(URL.createObjectURL(b))); return cv;
  },
  // what goes into an img: the address of a picture, or a blank that is filled in as soon as the picture has been made
  src(n) { if (!n.includes('@')) return `src="${this.url(n)}"`; if (this.urls[n]) return `src="${this.urls[n]}"`; this.load(n).catch(() => { }); return `src="${BLANK}" data-art="${n}"`; },
  // ---- a beast with clothes on (clothes.js): the cloth was cut for this very beast, and its picture lies over the beast's own, together with the shade it throws ----
  async dressed(look) {
    const [id, ...on] = look.split('~'), [A, ...C] = await Promise.all([this.load('b/' + id), ...on.map(c => this.load('c/' + plainOf(id) + '.' + c))]), W = A.naturalWidth || A.width, cv = mkCanvas(W, W), g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; for (const im of [A, ...C]) g.drawImage(im, 0, 0, W, W);
    // the squares of the moving mesh that nothing but the cloth reaches
    const h = mkCanvas(MESH * 4, MESH * 4), q = h.getContext('2d', { willReadFrequently: true }); for (const im of C) q.drawImage(im, 0, 0, MESH * 4, MESH * 4); const d = q.getImageData(0, 0, MESH * 4, MESH * 4).data, L = new Set(); for (let i = 0; i < d.length / 4; i++) if (d[i * 4 + 3] > 10) L.add((i / (MESH * 16) | 0) * MESH + (i % (MESH * 4) >> 2)); this.covers[look] = L;
    return this.hang(look, cv, this.mixes[id]);
  },

  // ---- how it moves: the shape the living stage expects (see live.js) ----
  rig(id) {
    if (this.rigs[id]) return this.rigs[id]; const own = plainOf(id), r = RIGS[own], N = MESH + 1, NN = N * N, body = beast(own).body, q = levels(r.a, NN * 8), A = new Float32Array(NN * 8); for (let k = 0; k < 8; k++) { let P = Float32Array.from(q.subarray(k * NN, k * NN + NN), v => v / 15); if (k > 0 && k < 4) for (const d of [1, N, 1, N]) P = P.map((v, i) => { const c = d === 1 ? i % N : i / N | 0; return v * .5 + (P[c ? i - d : i] + P[c < MESH ? i + d : i]) * .25; }); for (let i = 0; i < NN; i++) A[i * 8 + k] = P[i]; }
    const at = (u, v) => { const x = clamp1(u) * MESH, y = clamp1(v) * MESH, i = Math.min(MESH - 1, x | 0), j = Math.min(MESH - 1, y | 0), f = x - i, g = y - j, o = []; for (let m = 0; m < 8; m++) o.push(lerp(lerp(A[(j * N + i) * 8 + m], A[(j * N + i + 1) * 8 + m], f), lerp(A[((j + 1) * N + i) * 8 + m], A[((j + 1) * N + i + 1) * 8 + m], f), g)); return o; };
    const on = bitsOf(r.c, MESH * MESH), cells = []; for (const i of this.covers[id] || []) on[i] = 1; if (SOLES[own]) for (let n = 0; n < 4; n++) for (let i = MESH * MESH - 1; i >= MESH * (MESH * .7 | 0); i--) if (on[i - MESH]) on[i] = 1; /* room for feet to be set down */ on.forEach((v, i) => { if (v) { const a = (i / MESH | 0) * N + i % MESH; cells.push(a, a + 1, a + N, a + 1, a + N + 1, a + N); } }); const p = r.p, P = i => [p[i * 2], p[i * 2 + 1]];
    let jaw = null, mask = null; const mw = 320; if (r.j) { const [x, y, w, h] = r.j.b, b = bitsOf(r.j.m, w * h), lip = []; mask = new Uint8Array(mw * mw); b.forEach((v, i) => { if (v) mask[(y + (i / w | 0)) * mw + x + i % w] = 255; }); for (let i = 0; i < r.j.l.length; i += 2) lip.push([r.j.l[i], r.j.l[i + 1]]); const thick = ([u, v]) => { const X = Math.round(u * mw), Y = Math.round(v * mw); let t = 0; while (t < 9 && mask[(Y + t + 1) * mw + X]) t++; return t; }; while (lip.length > 4 && thick(lip[0]) < 4) lip.shift(); /* a tongue hanging out is not where the mouth begins */ jaw = { dumb: body === 'treant' || body === 'golem', o: lip[lip.length - 1].slice(), lip, teeth: false, s: r.s, big: { crow: .55, heron: .55, swan: .55, cockatrice: .55, phoenix: .55, griffin: .7, toad: .5, fish: .6, angler: .6, whale: .5 }[body] || .85 }; }
    // where the head is, for beasts without a face to go by
    let hx = 0, hy = 0, hn = 0; const side = [[0, 0], [0, 0]]; for (let i = 0; i < NN; i++) { const x = i % N / MESH, y = (i / N | 0) / MESH; if (A[i * 8] > .7) { hx += x; hy += y; hn++; } for (let w = 0; w < 2; w++) { const k = A[i * 8 + 2 + w]; side[w][0] += k * (x - p[4 + w * 2]); side[w][1] += k; } } const H = hn ? [hx / hn, hy / hn] : [.3, .4], E = r.e.slice().sort((a, b) => a[0] - b[0]), e0 = E[0];
    return this.rigs[id] = { A, at, cells, jaw, mask, mw, body, front: body === 'moth', float: !!r.f, wings: !!r.w, ground: r.g, wide: r.b[0], tall: r.b[1], left: r.b[2], ws: side.map(s => s[0] < 0 ? -1 : 1), piv: { head: P(0), tail: P(1), w0: P(2), w1: P(3), arm: P(4), chest: P(5) },
      soles: this.soles(own, r), eyes: E.map(([u, v, s, ...c]) => ({ u, v, r: s, rx: s * 1.12, col: (this.mixes[id] ? this.mixes[id](...c, 1) : c).map(x => Math.max(0, x) / 255 * 1.12), lid: !LIDLESS.has(body), A: at(u, v) })), mouth: jaw ? jaw.lip[0].slice() : e0 ? [e0[0] - r.s * .9, e0[1] + r.s * .7] : [H[0] - .07, H[1] + .03], brow: e0 ? [e0[0], e0[1] - r.s * 1.2] : [H[0], H[1] - .09], vents: r.v.reduce((l, x, i) => (i % 2 ? l[l.length - 1].push(x) : l.push([x]), l), []) };
  },
  // ---- its feet on the ground ----
  // The beasts were painted from close to the ground, so the feet nearer to you are higher in the picture than the others. Here every leg is drawn a little longer or shorter, until all
  // of them stand on one ground seen from slightly above, where nearer is lower. Nothing moves above top, and never the face. What would then be under the ground (end) is left out
  soles(own, r) {
    const F = SOLES[own]; if (!F || r.f) return null; const o = F.find(f => f[4]); if (o) return { lies: true, deep: o[4] * 1.3, feet: [-.1, .02, .13, .24, .35, .45, .55, .65, .76, .87, .98, 1.1].map(t => [o[0] - o[1] * Math.cos(t * Math.PI), .05, o[2] - o[4] + o[4] * Math.sin(t * Math.PI)]) }; /* coils lie as they were painted, with a shadow all along their near edge */
    const low = Math.max(0, ...r.e.map(e => e[1] + e[2] * 2.2), ...(r.j ? r.j.l.filter((_, i) => i % 2).map(y => y + .03) : [])), top = Math.min(r.g - .1, Math.max(r.g - Math.min(.3, r.b[1] * .45), low));
    const K = F.map(([u, w, v, z]) => [u, w, (r.g + Math.max(-.02, Math.min(.02, z * .05)) - top) / (v - top)]), at = x => { let s = 0, t = 0; for (const [u, w, k] of K) { const d = Math.max(0, Math.abs(x - u) - w * .6), q = Math.exp(-d * d / .0016) + 1e-5 / (.002 + d * d); s += q; t += q * k; } return t / s; };
    return { top, at, end: () => r.g + .032, feet: F.map(([u, w, v]) => [u, w, top + (v - top) * at(u)]) };
  },
  stands(cv, id) {
    const S = this.rig(id).soles; if (!S || S.lies) return cv; const n = cv.width, o = mkCanvas(n, n), g = o.getContext('2d'), y = Math.round(S.top * n), w = n > 520 ? 2 : 1; g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, n, y, 0, 0, n, y);
    for (let x = 0; x < n; x += w) { const u = (x + w / 2) / n, k = S.at(u), h = Math.min(n - y, S.end(u) * n - y); g.drawImage(cv, x, y, w, h / k, x, y, w, h); } return o;
  },
  // the same for the places that draw a beast themselves (tale.js, shadow.js, fusing.js): its picture with its feet down, or null while it is on its way
  stood(id, px = 480) {
    const im = this.get(id); if (!im || !this.rig(id).soles) return im; const k = id + '|' + px, L = this.onFeet; if (L.has(k)) return L.get(k); const cv = mkCanvas(px, px), g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, px, px);
    const o = this.stands(cv, id); L.set(k, o); if (L.size > 14) L.delete(L.keys().next().value); return o;
  },
  // a still picture of it on the ground, with the shadow of each foot under it
  footed(id, px = 640) {
    const im = this.stood(id, px), R = this.rig(id), cv = mkCanvas(px, px), g = cv.getContext('2d'), y = R.float ? .955 : R.ground, dark = (x, v, rx, ry, a) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i < 7; i++) q.addColorStop(i / 6, `rgba(6,3,14,${((1 - i / 6) ** 1.4 * a).toFixed(3)})`); g.save(); g.translate(x * px, v * px); g.scale(rx * px, ry * px); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    if (!im) return null; g.imageSmoothingQuality = 'high'; dark(R.left + R.wide / 2, y - .008, R.wide * .56, .045, R.float ? .4 : .5); if (R.soles) for (const [x, w, v] of R.soles.feet) { const rx = Math.max(.03, w * 1.5), ry = Math.max(.013, Math.min(.034, rx * .36)); dark(x, v - ry * .25, rx, ry, .85); } g.drawImage(im, 0, 0, px, px); return cv;
  },
  // everything the living stage needs for one beast at one size, or null until its picture is here
  model(id, px) {
    const im = this.get(id), all = this.glows(); if (!im || !all) return null; const W = im.naturalWidth || im.width; px = Math.min(px, W); const cv = mkCanvas(px, px), g = cv.getContext('2d'), rig = this.rig(id), own = plainOf(id), by = rankOf(id) === 1; g.imageSmoothingQuality = 'high';
    if (px * 2 <= W) { const h = mkCanvas(W >> 1, W >> 1), q = h.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, W >> 1, W >> 1); g.drawImage(h, 0, 0, px, px); } else g.drawImage(im, 0, 0, px, px);
    const S = 256, glow = mkCanvas(S, S), l = glow.getContext('2d'), i = RIG_IDS.indexOf(own); l.imageSmoothingQuality = 'high'; l.fillStyle = '#000'; l.fillRect(0, 0, S, S); l.drawImage(all, i % ACROSS * TILE, (i / ACROSS | 0) * TILE, TILE, TILE, 0, 0, S, S); const c = RUNES[beast(id).runes[by ? 1 : 0]].c; if (by) { l.globalCompositeOperation = 'color'; l.fillStyle = c; l.fillRect(0, 0, S, S); }
    l.globalCompositeOperation = 'lighter'; for (const e of rig.eyes) { const s = Math.max(4, e.r * S * 2.4); l.globalAlpha = .4; l.drawImage(spark(c), e.u * S - s, e.v * S - s, s * 2, s * 2); } return { cv: this.stands(cv, id), glow: this.stands(glow, id), rig };
  },
  // the bare shape of a beast, in one color
  cut(id, color, px = 300) { const k = id + color + px; if (this.cuts[k]) return this.cuts[k]; const im = this.get(id); if (!im) return null; const cv = mkCanvas(px, px), g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, px, px); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, px, px); return this.cuts[k] = cv; }
};
// a picture on the page that did not come (a phone in a lift, say) is asked for again, three times, a little later each time
addEventListener('error', e => { const im = e.target, n = im && im.tagName === 'IMG' ? +(im.dataset.again || 0) : 9, u = n < 3 && im.getAttribute('src'); if (!u || !u.startsWith('art/')) return; im.dataset.again = n + 1; setTimeout(() => { if (im.isConnected && im.getAttribute('src') === u) { im.removeAttribute('src'); im.src = u; } }, 700 * 3 ** n); }, true);
const LIDLESS =new Set(['crab', 'snail', 'jelly', 'kraken', 'beetle', 'moth', 'golem', 'treant', 'fish', 'angler', 'whale']);
const tint3 = (r, g, b) => { const y = .299 * r + .587 * g + .114 * b; return [y, (b - y) * .564, (r - y) * .713]; };
const BLANK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 1 1'/%3E";
// the address of a beast's picture; a fused beast gives a blank until its colors have been worked out
function beastPic(id, px = 300) { if (rankOf(id) > 1 && !id.includes('~')) id = kinOf(id); if (id.startsWith('fuse:') || id.includes('~')) { const u = ART.urls['b/' + id]; if (!u) ART.load('b/' + id).catch(() => { }); return u || BLANK; } return ART.url((px <= 170 ? 's/' : 'b/') + id); }
// Which picture of a place is up: its own light, the black sun while an Elder is making trouble there (look: true), or night, once that Elder has been helped (story.js). look can also be 'day' or 'night' outright.
// 'home' is your own yard, where it is night, but for one morning
const isNight = (region, look) => region === 'home' ? look !== 'morning' : look === 'night' || !look && typeof P !== 'undefined' && !!P && nightIn(P, region), placeName = (region, look = false) => region === 'home' ? look === 'morning' ? 'home-morning' : region : region + (look === true ? '-elder' : isNight(region, look) ? '-night' : '');
const scenePic = (region, W, H, look = false) => ART.url('p/' + placeName(region, look) + (W > H * 1.5 || wide() ? '-wide' : ''));
// How a place's picture sits behind the page. On a phone the picture is tall: 760 x 1650 units, with the horizon at hy and the line where beasts stand at floor;
// inside it is the core, the frame that places in LIFE and LIGHT are measured in. floorPx: how far down the element that line should come, in css pixels
// (or data-floor on the element, or else its whole height). Gives back where the core lies. A wide window shows the wide picture, which is all core.
const TALL = { w: 760, h: 1650, zoom: 1.2, hy: 608, floor: 898 };
function sceneFit(el, floorPx, fit = 'bottom') {
  const w = el.clientWidth, h = el.clientHeight, s = el.style; if (wide()) { if (s.backgroundSize) s.backgroundSize = s.backgroundPosition = ''; const k = Math.max(w / 1400, h / 720), coreW = 1400 * k, coreH = 720 * k, ox = (w - coreW) / 2, oy = fit === 'bottom' ? h - coreH : fit === 'top' ? 0 : (h - coreH) / 2; return { k, ox, oy, coreW, coreH, coreX: ox, coreY: oy }; }
  const f = floorPx || +el.dataset.floor || h, k = Math.max(w / TALL.w, h / TALL.h, f / TALL.floor), ox = (w - TALL.w * k) / 2, oy = Math.max(h - TALL.h * k, Math.min(0, f - TALL.floor * k)), coreW = 760 * TALL.zoom * k, coreH = 700 * TALL.zoom * k;
  const over = Math.max(0, (getComputedStyle(el).backgroundImage.match(/(url|gradient)\(/g) || []).length - 1), px = v => v.toFixed(1) + 'px'; s.backgroundSize = '100% 100%, '.repeat(over) + px(TALL.w * k) + ' ' + px(TALL.h * k); s.backgroundPosition = '0 0, '.repeat(over) + px(ox) + ' ' + px(oy); // washes laid over the picture still cover the whole element
  return { k, ox, oy, coreW, coreH, coreX: (w - coreW) / 2, coreY: oy + TALL.hy * k - .655 * coreH };
}
// where the light stands in a place's picture, as parts of its width and height, and how big it is as a part of its height
const LIGHT = (region, tall, elder) => { const low = ['forge', 'wild', 'grave', 'home'].includes(region); return { x: .5, y: tall ? low ? .335 : .285 : low ? .274 : .214, r: (elder ? .088 : region === 'deep' ? .12 : region === 'veil' ? .105 : .051) * (tall ? 1.17 : 1.38) }; };
