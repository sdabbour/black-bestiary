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
  fairy: { at: [.494, .854, .24], f: [.502, .854, .242] }
};
const facing = id => (HATS[plainOf(id)] || [0, 0, 0, 1])[3] === 0;
const hatPic = (id, hat, back) => 'a/' + hat + (RIM[hat].f && facing(id) ? '-f' : '') + (back ? '-back' : '');
const hatBox = (id, hat) => { const h = HATS[plainOf(id)] || [.3, .2, .05, 0], R = RIM[hat], [x, y, k] = R.f && facing(id) ? R.f : R.at; return { h, x, y, w: h[2] / k }; };

// ---------- on a page ----------
const perkOf = id => CLOTHES[id].m ? modText(CLOTHES[id].m) : 'Just for looks.';
// a piece by itself, as it hangs on the cart or lies in the chest
const wearPic = (id, cls = '') => `<span class="wearP ${cls}">${CLOTHES[id].g === 'head' ? ['-back', ''].map(h => `<img alt="" draggable="false" decoding="async" src="${ART.url('a/' + id + h)}">`).join('') : `<img alt="" draggable="false" decoding="async" src="${ART.url('a/' + id)}">`}</span>`;
function hatTag(id, c, back) { const { h, x, y, w } = hatBox(id, c), n = v => (v * 100).toFixed(2) + '%'; return `<img class="hatP" alt="" draggable="false" src="${ART.url(hatPic(id, c, back))}" style="width:${n(w)};left:${n(h[0] - x * w)};top:${n(h[1] - y * w)};transform-origin:${n(x)} ${n(y)};transform:rotate(${h[3]}deg)">`; }
// a beast with everything it has on. t: anything with an id, and maybe a head and a body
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
