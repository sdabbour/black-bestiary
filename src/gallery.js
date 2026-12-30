// The gallery. Every beast and every place is a finished picture, made ahead of time in the atelier. This file finds a picture, keeps it and
// hands it out, together with how each part of a beast may move. PICS (where each picture is) and PACKED (whether they are inside this
// file) come from build.mjs; RIGS (the movement) from rigs.js.
const L64 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', RUNZ = [4, 6, 8, 11, 15, 21, 29, 41, 58, 82, 123, 164, 246, 410, 820, 1681], RIG_IDS = Object.keys(RIGS), TILE = 80, ACROSS = 13;
const levels = (s, n) => { const q = new Uint8Array(n); let i = 0; for (const c of s) { const v = L64.indexOf(c); if (v > 47) i += RUNZ[v - 48]; else for (let k = 0; k <= v % 3; k++) q[i++] = v / 3 | 0; } return q; };
const bitsOf = (s, n) => { const q = new Uint8Array(n); for (let i = 0; i < n; i++) q[i] = L64.indexOf(s[i / 6 | 0]) >> 5 - i % 6 & 1; return q; };
const ART = {
  urls: {}, ims: {}, waits: {}, mixes: {}, rigs: {}, cuts: {},
  // where a picture is. Pictures packed into the page are unwrapped the first time they are wanted
  url(n) { if (this.urls[n]) return this.urls[n]; if (!PICS[n]) return BLANK; if (!PACKED) return this.urls[n] = 'art/' + PICS[n]; const b = atob(PICS[n]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return this.urls[n] = URL.createObjectURL(new Blob([u], { type: 'image/webp' })); },
  // a picture ready to be drawn; the promise settles when it is
  load(n) { return this.waits[n] || (this.waits[n] = n.includes('~') ? this.recoat(n.slice(2)) : n.startsWith('b/fuse:') ? this.blend(n.slice(2)) : new Promise((ok, no) => { const im = new Image(); im.onload = () => { this.ims[n] = im; ok(im); }; im.onerror = () => { delete this.waits[n]; no(new Error('no picture ' + n)); }; im.src = this.url(n); })); },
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
  async hang(id, cv, to) { this.mixes[id] = to; const n = 'b/' + id, bl = await new Promise(r => cv.toBlob(r)); this.urls[n] = URL.createObjectURL(bl); this.ims[n] = cv; $$('img[data-art]').forEach(im => { if (im.dataset.art === id) { im.src = this.urls[n]; im.classList.remove('wet'); delete im.dataset.art; } }); return cv; },
  // ---- a coat (see COATS in arms.js): the same painted animal, its light and dark places leaning toward two other colors. Its own markings still show through ----
  async recoat(look) {
    const [id, name] = look.split('~'), A = await this.load('b/' + id), W = A.naturalWidth || A.width, cv = mkCanvas(W, W), g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(A, 0, 0); const I = g.getImageData(0, 0, W, W), d = I.data, [hi, lo] = COATS[name].c.map(c => tint3(...hex(c))), n = new Uint32Array(256); let all = 0, u0 = 0, w0 = 0;
    for (let i = 0; i < d.length; i += 64) if (d[i + 3] > 200) { const c = tint3(d[i], d[i + 1], d[i + 2]); n[c[0] | 0]++; all++; u0 += c[1]; w0 += c[2]; } u0 /= all || 1; w0 /= all || 1; const at = f => { let s = 0, i = 0; while (i < 255 && (s += n[i]) < all * f) i++; return i; }, y0 = at(.06), y1 = Math.max(y0 + 40, at(.94));
    // light and dark keep their places, most of the hue is the coat's, and what set one marking apart from another is kept
    const old = this.mixes[id], to = (r, gr, b) => { const c = tint3(r, gr, b), t = (c[0] - y0) / (y1 - y0), k = Math.max(0, Math.min(1, t)), y = lerp(c[0], lerp(lo[0] * .55, hi[0], k) + (t > 1 ? (t - 1) * 40 : t < 0 ? t * 20 : 0), .62), f = Math.min(1, y / 70), u = lerp(lo[1], hi[1], k) * f * .92 + (c[1] - u0) * .38, w = lerp(lo[2], hi[2], k) * f * .92 + (c[2] - w0) * .38; return [y + 1.402 * w, y - .344 * u - .714 * w, y + 1.772 * u]; };
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const c = to(d[i], d[i + 1], d[i + 2]); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } g.putImageData(I, 0, 0); return this.hang(look, cv, old ? (r, gr, b, k) => to(...old(r, gr, b, k)) : to);
  },

  // ---- how it moves: the shape the living stage expects (see live.js) ----
  rig(id) {
    if (this.rigs[id]) return this.rigs[id]; const own = plainOf(id), r = RIGS[own], N = MESH + 1, NN = N * N, body = beast(own).body, q = levels(r.a, NN * 8), A = new Float32Array(NN * 8); for (let k = 0; k < 8; k++) { let P = Float32Array.from(q.subarray(k * NN, k * NN + NN), v => v / 15); if (k > 0 && k < 4) for (const d of [1, N, 1, N]) P = P.map((v, i) => { const c = d === 1 ? i % N : i / N | 0; return v * .5 + (P[c ? i - d : i] + P[c < MESH ? i + d : i]) * .25; }); for (let i = 0; i < NN; i++) A[i * 8 + k] = P[i]; }
    const at = (u, v) => { const x = clamp1(u) * MESH, y = clamp1(v) * MESH, i = Math.min(MESH - 1, x | 0), j = Math.min(MESH - 1, y | 0), f = x - i, g = y - j, o = []; for (let m = 0; m < 8; m++) o.push(lerp(lerp(A[(j * N + i) * 8 + m], A[(j * N + i + 1) * 8 + m], f), lerp(A[((j + 1) * N + i) * 8 + m], A[((j + 1) * N + i + 1) * 8 + m], f), g)); return o; };
    const on = bitsOf(r.c, MESH * MESH), cells = []; on.forEach((v, i) => { if (v) { const a = (i / MESH | 0) * N + i % MESH; cells.push(a, a + 1, a + N, a + 1, a + N + 1, a + N); } }); const p = r.p, P = i => [p[i * 2], p[i * 2 + 1]];
    let jaw = null, mask = null; const mw = 320; if (r.j) { const [x, y, w, h] = r.j.b, b = bitsOf(r.j.m, w * h), lip = []; mask = new Uint8Array(mw * mw); b.forEach((v, i) => { if (v) mask[(y + (i / w | 0)) * mw + x + i % w] = 255; }); for (let i = 0; i < r.j.l.length; i += 2) lip.push([r.j.l[i], r.j.l[i + 1]]); const thick = ([u, v]) => { const X = Math.round(u * mw), Y = Math.round(v * mw); let t = 0; while (t < 9 && mask[(Y + t + 1) * mw + X]) t++; return t; }; while (lip.length > 4 && thick(lip[0]) < 4) lip.shift(); /* a tongue hanging out is not where the mouth begins */ jaw = { dumb: body === 'treant' || body === 'golem', o: lip[lip.length - 1].slice(), lip, teeth: false, s: r.s, big: { crow: .55, heron: .55, swan: .55, cockatrice: .55, phoenix: .55, griffin: .7, toad: .5, fish: .6, angler: .6, whale: .5 }[body] || .85 }; }
    // where the head is, for beasts without a face to go by
    let hx = 0, hy = 0, hn = 0; const side = [[0, 0], [0, 0]]; for (let i = 0; i < NN; i++) { const x = i % N / MESH, y = (i / N | 0) / MESH; if (A[i * 8] > .7) { hx += x; hy += y; hn++; } for (let w = 0; w < 2; w++) { const k = A[i * 8 + 2 + w]; side[w][0] += k * (x - p[4 + w * 2]); side[w][1] += k; } } const H = hn ? [hx / hn, hy / hn] : [.3, .4], E = r.e.slice().sort((a, b) => a[0] - b[0]), e0 = E[0];
    return this.rigs[id] = { A, at, cells, jaw, mask, mw, body, front: body === 'moth', float: !!r.f, wings: !!r.w, ground: r.g, wide: r.b[0], tall: r.b[1], left: r.b[2], ws: side.map(s => s[0] < 0 ? -1 : 1), piv: { head: P(0), tail: P(1), w0: P(2), w1: P(3), arm: P(4), chest: P(5) },
      eyes: E.map(([u, v, s, ...c]) => ({ u, v, r: s, rx: s * 1.12, col: (this.mixes[id] ? this.mixes[id](...c, 1) : c).map(x => Math.max(0, x) / 255 * 1.12), lid: !LIDLESS.has(body), A: at(u, v) })), mouth: jaw ? jaw.lip[0].slice() : e0 ? [e0[0] - r.s * .9, e0[1] + r.s * .7] : [H[0] - .07, H[1] + .03], brow: e0 ? [e0[0], e0[1] - r.s * 1.2] : [H[0], H[1] - .09], vents: r.v.reduce((l, x, i) => (i % 2 ? l[l.length - 1].push(x) : l.push([x]), l), []) };
  },
  // everything the living stage needs for one beast at one size, or null until its picture is here
  model(id, px) {
    const im = this.get(id), all = this.glows(); if (!im || !all) return null; const W = im.naturalWidth || im.width; px = Math.min(px, W); const cv = mkCanvas(px, px), g = cv.getContext('2d'), rig = this.rig(id), own = plainOf(id), by = id.startsWith('fuse:'); g.imageSmoothingQuality = 'high';
    if (px * 2 <= W) { const h = mkCanvas(W >> 1, W >> 1), q = h.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, W >> 1, W >> 1); g.drawImage(h, 0, 0, px, px); } else g.drawImage(im, 0, 0, px, px);
    const S = 256, glow = mkCanvas(S, S), l = glow.getContext('2d'), i = RIG_IDS.indexOf(own); l.imageSmoothingQuality = 'high'; l.fillStyle = '#000'; l.fillRect(0, 0, S, S); l.drawImage(all, i % ACROSS * TILE, (i / ACROSS | 0) * TILE, TILE, TILE, 0, 0, S, S); const c = RUNES[beast(id).runes[by ? 1 : 0]].c; if (by) { l.globalCompositeOperation = 'color'; l.fillStyle = c; l.fillRect(0, 0, S, S); }
    l.globalCompositeOperation = 'lighter'; for (const e of rig.eyes) { const s = Math.max(4, e.r * S * 2.4); l.globalAlpha = .4; l.drawImage(spark(c), e.u * S - s, e.v * S - s, s * 2, s * 2); } return { cv, glow, rig };
  },
  // the bare shape of a beast, in one color
  cut(id, color, px = 300) { const k = id + color + px; if (this.cuts[k]) return this.cuts[k]; const im = this.get(id); if (!im) return null; const cv = mkCanvas(px, px), g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, px, px); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, px, px); return this.cuts[k] = cv; }
};
// whose body it is, under any coat and any second set of colors
const plainOf = id => { id = bare(id); return id.startsWith('fuse:') ? id.split(':')[1] : id; };
const LIDLESS =new Set(['crab', 'snail', 'jelly', 'kraken', 'beetle', 'moth', 'golem', 'treant', 'fish', 'angler', 'whale']);
const tint3 = (r, g, b) => { const y = .299 * r + .587 * g + .114 * b; return [y, (b - y) * .564, (r - y) * .713]; };
const BLANK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 1 1'/%3E";
// the address of a beast's picture; a fused beast gives a blank until its colors have been worked out
function beastPic(id, px = 300) { if (id.startsWith('fuse:') || id.includes('~')) { const u = ART.urls['b/' + id]; if (!u) ART.load('b/' + id).catch(() => { }); return u || BLANK; } return ART.url((px <= 170 ? 's/' : 'b/') + id); }
const scenePic = (region, W, H, elder = false) => ART.url('p/' + region + (elder ? '-elder' : '') + (W > H * 1.5 || wide() ? '-wide' : ''));
// How a place's picture sits behind the page. On a phone the picture is tall: 760 x 1650 units, with the horizon at hy and the line where beasts stand at floor;
// inside it is the core, the frame that places in LIFE and LIGHT are measured in. floorPx: how far down the element that line should come, in css pixels
// (or data-floor on the element, or else its whole height). Gives back where the core lies. A wide window shows the wide picture, which is all core.
const TALL = { w: 760, h: 1650, zoom: 1.2, hy: 608, floor: 898 };
function sceneFit(el, floorPx, fit = 'bottom') {
  const w = el.clientWidth, h = el.clientHeight, s = el.style; if (wide()) { if (s.backgroundSize) s.backgroundSize = s.backgroundPosition = ''; const k = Math.max(w / 1400, h / 720), coreW = 1400 * k, coreH = 720 * k, ox = (w - coreW) / 2, oy = fit === 'bottom' ? h - coreH : (h - coreH) / 2; return { k, ox, oy, coreW, coreH, coreX: ox, coreY: oy }; }
  const f = floorPx || +el.dataset.floor || h, k = Math.max(w / TALL.w, h / TALL.h, f / TALL.floor), ox = (w - TALL.w * k) / 2, oy = Math.max(h - TALL.h * k, Math.min(0, f - TALL.floor * k)), coreW = 760 * TALL.zoom * k, coreH = 700 * TALL.zoom * k;
  const over = Math.max(0, (getComputedStyle(el).backgroundImage.match(/(url|gradient)\(/g) || []).length - 1), px = v => v.toFixed(1) + 'px'; s.backgroundSize = '100% 100%, '.repeat(over) + px(TALL.w * k) + ' ' + px(TALL.h * k); s.backgroundPosition = '0 0, '.repeat(over) + px(ox) + ' ' + px(oy); // washes laid over the picture still cover the whole element
  return { k, ox, oy, coreW, coreH, coreX: (w - coreW) / 2, coreY: oy + TALL.hy * k - .655 * coreH };
}
// where the light stands in a place's picture, as parts of its width and height, and how big it is as a part of its height
const LIGHT = (region, tall, elder) => { const low = ['forge', 'wild', 'grave'].includes(region); return { x: .5, y: tall ? low ? .335 : .285 : low ? .274 : .214, r: (elder ? .088 : region === 'deep' ? .12 : region === 'veil' ? .105 : .051) * (tall ? 1.17 : 1.38) }; };
