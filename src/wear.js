// What a beast wears, drawn. A hat is a picture in two halves that sits on its head and moves with it. A coat was cut for that very beast: its picture lies over the beast's own (see dress in gallery.js).
// The rules are in clothes.js, the pictures come from art/src/clothes.sh, and where each head is from hats.js.
// The ring of each hat in its own picture: its middle, and half its width. f: the same hat with its face to you, for the beasts that look at you
const RIM = {
  laurel: { at: [.504, .526, .42] },
  ember: { at: [.501, .62, .408] },
  antler: { at: [.497, .639, .4] },
  shell: { at: [.5, .57, .4] },
  star: { at: [.498, .617, .414] },
  gold: { at: [.5, .676, .397] },
  jester: { at: [.546, .687, .218], f: [.372, .754, .299] },
  muffs: { at: [.441, .23, .313], f: [.494, .322, .242] },
  wizard: { at: [.5, .743, .227], f: [.5, .728, .226] },
  helm: { at: [.427, .699, .328], f: [.487, .762, .378] },
  straw: { at: [.5, .515, .209] },
  nightcap: { at: [.348, .682, .258], f: [.497, .799, .382] },
  tricorn: { at: [.5, .671, .221], f: [.5, .67, .243] },
  goggles: { at: [.574, .535, .361], f: [.5, .518, .373] },
  toadstool: { at: [.5, .613, .244] },
  bobble: { at: [.5, .84, .338] },
  fairy: { at: [.494, .854, .24], f: [.502, .854, .242] },
  tophat: { at: [.497, .713, .263] },
  party: { at: [.5, .871, .293] },
  beret: { at: [.424, .628, .272] },
  horned: { at: [.519, .772, .355], f: [.5, .678, .214] },
  acorn: { at: [.5, .701, .36] },
  halo: { at: [.5, .756, .369] },
  candles: { at: [.484, .657, .347] },
  egg: { at: [.5, .682, .404] },
  moon: { at: [.5, .709, .426] },
  frost: { at: [.501, .601, .388] },
  flowers: { at: [.506, .518, .348] },
  bow: { at: [.5, .515, .206] }
};
const facing = id => !!(HATS[plainOf(id)] || [])[4];
const dyedAs = id => { const c = dyeOf(id); return c ? '@' + c : ''; }, hatPic = (id, hat, back) => 'a/' + hat + (RIM[hat].f && facing(id) ? '-f' : '') + (back ? '-back' : '') + dyedAs(hat);
// how big a beast may be in a frame, so that the tallest hat on it still fits
const roomForHats = id => Math.min(1, .97 / (1 - Math.min(0, ...Object.keys(RIM).map(k => { const { h, y, w } = hatBox(id, k); return h[1] - y * w * .96; })))).toFixed(3);
const hatBox = (id, hat) => { const h = HATS[plainOf(id)] || [.3, .2, .05, 0], R = RIM[hat], [x, y, k] = R.f && facing(id) ? R.f : R.at; return { h, x, y, w: h[2] / k }; };

// ---------- in another color ----------
// How cloth takes a dye: every color in a piece moves toward the new one, and those that were far apart stay a little apart, so that stripes are still stripes. Gold trimmings and what is white,
// black or gray stay as they are, unless the whole piece is like that.
const hslOf = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; return [d ? 60 * (M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, d ? d / (1 - Math.abs(2 * l - 1) || 1) : 0, l]; };
const apart = (a, b) => ((a - b) % 360 + 540) % 360 - 180; // from one hue to another, the short way round
Object.assign(ART, {
  moods: {},
  // what a piece is like as a whole: its main hue, whether it has gold trimmings on something that is not gold, whether it is all gray, and how deep its color is
  async mood(id) {
    if (this.moods[id]) return this.moods[id]; const im = await this.load('a/' + id), c = mkCanvas(96, 96), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 96, 96); const d = g.getImageData(0, 0, 96, 96).data, sum = f => { let x = 0, y = 0, w = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) continue; const [h, s, l] = hslOf(d[i], d[i + 1], d[i + 2]), k = s > .22 && l > .08 && l < .94 && f(h) ? s : 0, a = h * Math.PI / 180; x += k * Math.cos(a); y += k * Math.sin(a); w += k; } return { h: Math.atan2(y, x) * 180 / Math.PI, w }; };
    const deep = []; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 127) { n++; const M = Math.max(d[i - 1], d[i - 2], d[i - 3]); if (M > 20) deep.push((M - Math.min(d[i - 1], d[i - 2], d[i - 3])) / M); } deep.sort((a, b) => b - a); const all = sum(() => true), rest = sum(h => Math.abs(apart(h, 46)) > 17), trimmed = rest.w > all.w * .3; return this.moods[id] = { h: trimmed ? rest.h : all.h, trimmed, gray: all.w / n < .2, deep: deep[deep.length * .2 | 0] || 0 };
  },
  async dyed(n) {
    const [pic, k] = n.split('@'), id = pic.startsWith('c/') ? pic.split('.').pop() : pic.slice(2).replace(/(-f)?(-back)?$/, ''), D = DYES[k], [im, m] = await Promise.all([this.load(pic), this.mood(id)]), W = im.naturalWidth || im.width, cv = mkCanvas(W, W), g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, W, W); const I = g.getImageData(0, 0, W, W), d = I.data, up = D.l > 1.5, dark = D.l < .6;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue; const R = d[i] / 255, G = d[i + 1] / 255, B = d[i + 2] / 255, M = Math.max(R, G, B), n0 = Math.min(R, G, B), e = M - n0, l = (M + n0) / 2, s = e ? e / (1 - Math.abs(2 * l - 1) || 1) : 0, h = e ? 60 * (M === R ? (G - B) / e + (G < B ? 6 : 0) : M === G ? (B - R) / e + 2 : (R - G) / e + 4) : 0, gold = m.trimmed ? smooth(.3, .45, s) * (1 - smooth(14, 24, Math.abs(apart(h, 46)))) : 0, w = (m.gray ? smooth(.03, .09, l) : dark ? smooth(Math.min(.11, m.deep * .34), Math.min(.19, m.deep * .7), e / (M || 1)) /* white fur stays white: half dyed it would look moth-eaten */ : smooth(.07, .2, s)) * (1 - gold); if (w < .01) continue;
      const H = (D.h + (m.gray ? 0 : apart(h, m.h) * .3) + 360) % 360, S = Math.min(1, m.gray ? D.s * Math.max(s, .55) : s * D.s), L = up ? Math.min(.97, l ** .45 * smooth(.01, .12, l)) : Math.min(.96, dark ? l * D.l + .02 : m.gray ? l * .8 * (D.l || 1) : l * (D.l || 1)), C = (1 - Math.abs(2 * L - 1)) * S, q = H / 60, X = C * (1 - Math.abs(q % 2 - 1)), o = L - C / 2, u = q | 0, r = u === 0 || u >= 5 ? C : u === 1 || u === 4 ? X : 0, v = u === 1 || u === 2 ? C : u === 0 || u === 3 ? X : 0, b = u === 3 || u === 4 ? C : u === 2 || u >= 5 ? X : 0;
      d[i] += ((r + o) * 255 - d[i]) * w; d[i + 1] += ((v + o) * 255 - d[i + 1]) * w; d[i + 2] += ((b + o) * 255 - d[i + 2]) * w;
    }
    g.putImageData(I, 0, 0); return this.show(n, cv);
  }
});

// ---------- on a page ----------
const perkOf = id => CLOTHES[id].m ? modText(CLOTHES[id].m) : 'Just for looks.';
// a piece by itself, as it hangs on the cart or lies in the chest
const wearPic = (id, cls = '') => `<span class="wearP ${cls}">${CLOTHES[id].g === 'head' ? ['-back', ''].map(h => `<img alt="" draggable="false" decoding="async" ${ART.src('a/' + id + h + dyedAs(id))}>`).join('') : `<img alt="" draggable="false" decoding="async" ${ART.src('a/' + id + dyedAs(id))}>`}</span>`;
function hatTag(id, c, back) { const { h, x, y, w } = hatBox(id, c), n = v => (v * 100).toFixed(2) + '%'; return `<img class="hatP" alt="" draggable="false" ${ART.src(hatPic(id, c, back))} style="width:${n(w)};left:${n(h[0] - x * w)};top:${n(h[1] - y * w)};transform-origin:${n(x)} ${n(y)};transform:rotate(${h[3]}deg)">`; }
// a beast with everything it has on. t: anything with an id, and maybe a head and a body
// Where a still figure stands in a landscape (its own page, and the book of beasts), it is set on the ground and given a shadow. Whatever it wore before is shown until the new picture is ready
const STOOD = {};
function footing(box, t) {
  const im = box && $('.bp', box); if (!im) return; const look = lookOf(t), key = t.id + t.uid, tok = STOOD.tok = {}, put = cv => { const o = $('canvas.bp', box); if (o) o.remove(); cv.className = 'bp'; im.style.visibility = 'hidden'; im.after(cv); };
  if (STOOD.key === key && STOOD.cv) put(STOOD.cv); ART.load('b/' + look).then(() => { const cv = STOOD.tok === tok && im.isConnected && ART.footed(look); if (cv) { Object.assign(STOOD, { key, cv }); put(cv); } }).catch(() => { });
}
const fig = (t, px = 220, cls = '') => { const c = RIM[t.head] ? t.head : null; return `<span class="fig ${cls}">${c ? hatTag(t.id, c, true) : ''}${pic(lookOf(t), '', px)}${c ? hatTag(t.id, c) : ''}</span>`; };

// ---------- on the stage ----------
Object.assign(LIVE, {
  sprites: {},
  // a picture ready for the picture machine, or null while it is on its way
  sprite(n) {
    const s = this.sprites[n]; if (s) return s.tex ? s : null; const o = this.sprites[n] = {}; ART.load(n).then(im => {
      if (!this.gl || this.lost || this.sprites[n] !== o) return; const gl = this.gl, cv = mkCanvas(512, 512), g = cv.getContext('2d'), t = gl.createTexture(); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 512, 512); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); o.tex = t; wake();
    }).catch(() => { }); return null;
  },
  // half of its hat: the far half goes behind the head and the near half in front, so ears and horns stand up through it
  hatOn(a, back) {
    if (!a.hat || !RIM[a.hat] || !a.m) return; const s = this.sprite(hatPic(a.id, a.hat, back)); if (!s) return; const gl = this.gl, u = this.u, { h, x, y, w } = hatBox(a.id, a.hat), R = a.m.rig, r = h[3] * Math.PI / 180, k = Math.cos(r), n = Math.sin(r), A = R.eyes[0] ? R.eyes[0].A : R.at(h[0], h[1] + h[2]);
    gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.uniform4f(u.jaw, 0, 0, 0, 0); gl.uniform1f(u.mode, 12); this.quad([[0, 0], [1, 0], [0, 1], [1, 1]].map(([p, q]) => { const dx = (p - x) * w, dy = (q - y) * w; return [h[0] + dx * k - dy * n, h[1] + dx * n + dy * k, ...A, p, q]; }));
  },
  wear(a, t) { a.look = lookOf(t); a.hat = t.head; },
});
