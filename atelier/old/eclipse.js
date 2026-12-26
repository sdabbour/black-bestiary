// Eclipse, the game's main art style. Beasts are sculpted here rather than inked:
//   1. every part of the skeleton is pressed into a height map, so limbs sink into shoulders and necks into chests
//   2. each part gets a material (fur, scale, feather, shell, membrane...) that carves detail into that surface
//   3. the surface is lit by the eclipse behind it, a cold light in front, and whatever on the beast is glowing
//   4. hair, feathers, claws, teeth and eyes are laid on top, colored by the light where they grow

// ---------- noise ----------
const NT = (() => { const r = rng32(7331), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();
const vn = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), p = x - X, q = y - Y, u = p * p * (3 - 2 * p), v = q * q * (3 - 2 * q), r0 = (Y & 255) << 8, r1 = ((Y + 1) & 255) << 8, c0 = X & 255, c1 = (X + 1) & 255, a = NT[r0 + c0], b = NT[r0 + c1], c = NT[r1 + c0], d = NT[r1 + c1]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y, o = 4) => { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s / n; };
const smooth = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * (3 - 2 * t); };
const CELL = [0, 0, 0]; // distance to the nearest point, to the second nearest, and a number for the nearest cell
const cells = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); let f1 = 9, f2 = 9, id = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = (((Y + j) & 255) << 8) + ((X + i) & 255), a = X + i + .15 + NT[k] * .7 - x, b = Y + j + .15 + NT[(k + 7919) & 65535] * .7 - y, d = a * a + b * b; if (d < f1) { f2 = f1; f1 = d; id = NT[(k + 311) & 65535]; } else if (d < f2) f2 = d; } CELL[0] = Math.sqrt(f1); CELL[1] = Math.sqrt(f2); CELL[2] = id; return CELL; };

// ---------- what things are made of ----------
const COAT = { fox: 'fur', wolf: 'fur', cat: 'fur', hare: 'fur', stag: 'fur', ram: 'wool', boar: 'fur', bear: 'fur', rat: 'fur', ape: 'fur', bat: 'fur', moth: 'fur', lizard: 'scale', drake: 'scale', fish: 'scale', angler: 'wet', toad: 'wart', snail: 'wet', turtle: 'hide', beetle: 'chitin', crab: 'chitin', crow: 'feather', heron: 'feather', owl: 'feather', jelly: 'jelly', horse: 'fur', lion: 'fur', griffin: 'fur', sphinx: 'fur', cerberus: 'fur', manticore: 'fur', chimera: 'fur', minotaur: 'fur', baku: 'fur', hippocamp: 'fur', seal: 'fur', qilin: 'scale', longdragon: 'scale', ring: 'scale', naga: 'scale', hydra: 'scale', wyvern: 'scale', faerie: 'scale', whale: 'wet', kraken: 'wet', phoenix: 'feather', roc: 'feather', cockatrice: 'feather', swan: 'feather', golem: 'rock', treant: 'bark', wisp: 'spirit' };
const HAIR = { fox: 6.5, wolf: 7, cat: 4, hare: 4.6, stag: 3.2, ram: 3.4, boar: 6, bear: 7, rat: 4, ape: 8, bat: 5, moth: 5, horse: 2.8, lion: 4, griffin: 4, sphinx: 3, cerberus: 6, manticore: 4, chimera: 4, minotaur: 5, baku: 4, hippocamp: 2.8, seal: 2.2 };
const HOOF = new Set(['stag', 'ram', 'boar', 'horse', 'qilin', 'minotaur', 'hippocamp']), PAWS = new Set(['fox', 'wolf', 'cat', 'hare', 'bear', 'rat', 'lizard', 'drake', 'turtle', 'lion', 'griffin', 'sphinx', 'cerberus', 'manticore', 'chimera', 'baku', 'hydra']), CLAWS = new Set(['lizard', 'drake', 'turtle', 'hydra', 'bear', 'manticore']), SLIT = new Set(['fox', 'cat', 'lizard', 'drake', 'wyvern', 'hydra', 'longdragon', 'naga', 'ring', 'cockatrice']), BAR = new Set(['ram', 'toad']), TEETH = new Set(['wolf', 'bear', 'lizard', 'drake', 'boar', 'lion', 'cerberus', 'manticore', 'chimera', 'wyvern', 'hydra', 'longdragon', 'ring', 'angler']), FANGY = new Set(['drake', 'wyvern', 'hydra', 'cerberus', 'longdragon']), WHISK = new Set(['fox', 'cat', 'rat', 'hare', 'lion', 'seal', 'manticore']);
const NOSTRIL = new Set(['horse', 'hippocamp']);
const ORB = new Set(['beetle', 'jelly', 'snail', 'crab', 'moth', 'wisp', 'golem', 'treant']), TIP = new Set(['fox', 'wolf', 'cerberus']), SKINNY = new Set(['rat']);
const FURRY = new Set(['fur', 'wool']);
const LEGEND = { rock: 'rock', bark: 'bark', fire: 'fire', cap: 'cap', stem: 'bone', coral: 'coral', tower: 'tower', sail: 'web', ice: 'ice', flag: 'cloth', tusk: 'horn', farhorn: 'horn', fang: 'fang' }; // things only an Elder carries
function stuff(p, body) {
  const coat = COAT[body] || 'fur', r = p.role; if (p.mat) return p.mat; if (p.arm) return 'plume'; if (LEGEND[r]) return LEGEND[r];
  if (r === 'horn') return 'horn'; if (r === 'pale') return COAT[body] === 'feather' && p.z < 5.6 ? 'feather' : 'bone'; if (r === 'gold' || r === 'moss' || r === 'mouth' || r === 'lamp') return r; if (r === 'mane') return coat === 'feather' ? 'feather' : coat === 'spirit' ? coat : 'fur';
  if (r === 'shell') return body === 'beetle' ? 'elytra' : body === 'snail' ? 'spiral' : 'plate';
  if (p.ribs && r !== 'shell') return r === 'fin' ? 'web' : body === 'moth' ? 'dust' : coat === 'feather' || FURRY.has(coat) && body !== 'bat' ? 'plume' : 'web';
  return coat;
}
// how far forward each layer sits
const depthOf = z => z < 2 ? (z - 2) * 12 : (z - 2) * 5;

// Extra anatomy that only this style is detailed enough to show.
const grown = {};
function grow(id) {
  if (grown[id]) return grown[id]; const o = creature(id), B = beast(id), body = B.body, c = Object.assign(Object.create(Beastie.prototype), o, { parts: o.parts.slice(), R: rng32(o.seed ^ 77), eyes: o.eyes.slice(), lines: o.lines.slice(), fissures: o.fissures.slice() }), R = c.R, h = c.head, looks = new Set(B.looks), n0 = c.parts.length;
  const along = (sp, a, b, n, f) => { for (let i = 0; i < n; i++) { const t = lerp(a, b, n > 1 ? i / (n - 1) : 0), s = sp[Math.min(sp.length - 1, Math.floor(t * sp.length))]; f(s, t, i); } };
  // a spine standing off the upper side of a tube, leaning back
  const spine = (s, len, z, role = 'horn', lean = .5, o = {}) => { const up = s.ny > 0 ? -1 : 1, nx = s.nx * up, ny = s.ny * up, x = s.x + nx * s.r * .82, y = s.y + ny * s.r * .82, w = len * .3; c.poly([[x - s.tx * w, y - s.ty * w], [x + nx * len + s.tx * len * lean, y + ny * len + s.ty * len * lean], [x + s.tx * w * 1.2, y + s.ty * w * 1.2]], role, z, o); };
  const tail = c.parts.find(p => p.role === 'tail' && p.sp), neck = c.parts.find(p => p.role === 'body' && p.z === 3 && p.sp), head = c.parts.find(p => p.role === 'head' && p.z === 5 && p.sp), S = h.s;
  const crestline = n => { const o = { hue: 'acc' }; if (neck) along(neck.sp, .3, .88, n, s => spine(s, 6.5, 2.9, 'horn', .6, o)); if (!looks.has('spikes')) along(c.torso.sp, .1, .92, n + 1, (s, t) => spine(s, 7 + Math.sin(t * 3) * 3, 1.9, 'horn', .6, o)); if (tail) along(tail.sp, .15, .82, n, (s, t) => spine(s, 6 - t * 3, .9, 'horn', .6, o)); };
  if (body === 'drake') {
    for (const [d, r, z] of [[4, 'far', 4.7], [0, 'horn', 5.3]]) { c.tube([[h.x + S * .45 + d, h.y - S * .55, S * .24], [h.x + S * 1.25 + d, h.y - S * 1.15, S * .19], [h.x + S * 2.3 + d, h.y - S * 1.1, S * .1], [h.x + S * 2.9 + d, h.y - S * 1.5, .4]], r, z, { seg: 1 }); c.tube([[h.x + S * .75 + d, h.y - S * .1, S * .16], [h.x + S * 1.5 + d, h.y - S * .2, S * .1], [h.x + S * 2 + d, h.y - S * .5, .3]], r, z); }
    for (let i = 0; i < 3; i++) c.tube([[h.x + S * (.5 - i * .35), h.y + S * (.62 + i * .05), S * .13], [h.x + S * (.95 - i * .4), h.y + S * (1.15 + i * .04), .3]], 'horn', 4.95); c.tube([[h.x - h.sn * .9, h.y + S * .02, S * .12], [h.x - h.sn * .84, h.y - S * .42, .3]], 'horn', 5.2);
    crestline(6); if (tail) { const e = tail.sp[tail.sp.length - 1]; c.poly([[e.x - e.tx * 4, e.y - e.ty * 4], [e.x + e.tx * 3 + e.nx * 7, e.y + e.ty * 3 + e.ny * 7], [e.x + e.tx * 16, e.y + e.ty * 16], [e.x + e.tx * 3 - e.nx * 7, e.y + e.ty * 3 - e.ny * 7]], 'horn', 1.1); }
  }
  if (body === 'lizard' || body === 'wyvern') crestline(body === 'lizard' ? 8 : 6);
  if (body === 'wyvern' || body === 'hydra') for (const [X, Y, q, on] of c.heads || [[h.x, h.y, S]]) for (const [d, r] of [[4, 'far'], [0, 'horn']]) c.tube([[X + q * .45 + d, Y - q * .5, q * .22], [X + q * 1.2 + d, Y - q * 1.05, q * .17], [X + q * 2.2 + d, Y - q * 1.1, .5]], r, r === 'far' ? 3.4 : 5.35, { on: X === h.x ? 'head' : 'neck', w: .7 });
  if (body === 'lizard') for (let i = 0; i < 4; i++) c.tube([[h.x + S * .5, h.y + S * (.5 - i * .34), S * .2], [h.x + S * 1.2, h.y + S * (.75 - i * .5), S * .14], [h.x + S * 1.7, h.y + S * (.85 - i * .62), .4]], 'mane', 4.9, { mat: 'scale' });
  if (body === 'hydra' || body === 'ring' || body === 'longdragon') along(c.torso.sp, .08, body === 'hydra' ? .92 : .9, body === 'hydra' ? 7 : 22, s => spine(s, body === 'hydra' ? 8 : 7, 1.9, 'mane', .8, { hue: 'acc', mat: 'fur' }));
  if (body === 'crab') for (const p of o.parts) if (p.sp && p.z >= 3.1 && p.z <= 3.2) { const s0 = p.sp[0].x < 0 ? -1 : 1; along(p.sp, .3, .85, 5, s => { const d = p.role === 'horn' ? -s0 : s0, u = Math.sign(s.nx * d) || 1; c.poly([[s.x + s.nx * u * s.r * .8 - s.tx * 1.4, s.y + s.ny * u * s.r * .8 - s.ty * 1.4], [s.x + s.nx * u * (s.r + 3), s.y + s.ny * u * (s.r + 3)], [s.x + s.nx * u * s.r * .8 + s.tx * 1.4, s.y + s.ny * u * s.r * .8 + s.ty * 1.4]], 'horn', p.z + .02); }); }
  if (body === 'beetle') for (const d of [0, 6]) c.tube([[-54 + d * .4, -34 + d * .5, 3.4], [-66 + d * .3, -32 + d, 2.8], [-73 + d * .5, -24 + d, .4]], 'horn', d ? 1.9 : 3.6);
  // jaws: a lower jaw hung a little open, so the head reads as a head
  if (head && ['wolf', 'bear', 'drake', 'lizard', 'boar', 'fox', 'wyvern', 'lion', 'cerberus', 'manticore', 'chimera', 'hydra', 'longdragon', 'ring'].includes(body)) c.tube([[h.x + S * .1, h.y + S * .52, S * .42], [h.x - h.sn * .4, h.y + S * .72, S * .26], [h.x - h.sn * .86, h.y + S * .74, S * .13]], 'head', 4.85, { jaw: 1 });
  for (let i = n0; i < c.parts.length; i++) c.parts[i].extra = 1; if (typeof MAJESTY !== 'undefined' && MAJESTY[id]) { MAJESTY[id](c, h); if (c.eyes.some(e => o.eyes.includes(e)) === false) c.parts = c.parts.filter(p => !p.brow); } c.parts.sort((a, b) => a.z - b.z); let b = [1e9, 1e9, -1e9, -1e9]; for (const p of c.parts) for (const [x, y] of p.p) b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; c.box = b;
  for (const p of c.parts) if (p.ribs && !p.sp) p.q = p.role === 'shell' ? p.p : membrane(p, stuff(p, body), R);
  return grown[id] = c;
}
// Straight-cut wings become stretched skin: curved in between the bones, a little frayed.
function membrane(p, m, R) {
  const [o] = p.ribs, n = p.p.length, out = []; if (m === 'dust' || m === 'plume') { let q = p.p; for (let k = 0; k < 3; k++) q = q.flatMap((a, i) => { const b = q[(i + 1) % q.length]; return [[a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]]; }); return q; }
  for (let i = 0; i < n; i++) { const a = p.p[i], b = p.p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.hypot(mx - o[0], my - o[1]) || 1, rx = (o[0] - mx) / d, ry = (o[1] - my) / d, across = 1 - Math.abs(((b[0] - a[0]) * rx + (b[1] - a[1]) * ry) / (l || 1)), sag = d > 14 ? l * .2 * across : 0, m2 = Math.max(2, Math.ceil(l / 2.2)); for (let j = 0; j < m2; j++) { const t = j / m2, w = Math.sin(t * Math.PI) * sag, f = j && d > 14 ? (R() - .5) * 1.1 * across : 0; out.push([lerp(a[0], b[0], t) + rx * (w + f), lerp(a[1], b[1], t) + ry * (w + f)]); } } return out;
}
let POOL = null; // big scratch arrays, reused between beasts of the same size
const pool = n => POOL && POOL.n === n ? POOL : POOL = { n, th: new Float32Array(n).fill(-1), tt: new Float32Array(n), tu: new Float32Array(n), ts: new Int32Array(n), tc: new Float32Array(n) };
const lin = c => (Array.isArray(c) ? c : hex(c)).map(v => Math.pow(v / 255, 1.9));

function sculpt(c, body, W, k, ox, oy) {
  const n = W * W, S = { W, k, H: new Float32Array(n).fill(-999), P: new Int16Array(n).fill(-1), T: new Float32Array(n), U: new Float32Array(n), I: new Int32Array(n).fill(-1), C: new Float32Array(n), smp: [], mats: [], lens: [] }, { H, P, T, U, I, C, smp } = S, { th, tt, tu, ts, tc } = pool(n), ik = 1 / k;
  const mk = mkCanvas(W, W), mg = mk.getContext('2d', { willReadFrequently: true });
  c.parts.forEach((p, pi) => {
    const z0 = depthOf(p.z), mat = stuff(p, body), solid = p.role === 'body' || p.role === 'limb' || p.role === 'head' || p.role === 'tail'; S.mats[pi] = mat; let x0 = W, y0 = W, x1 = 0, y1 = 0;
    if (p.sp && !p.dome) {
      const flat = p === c.torso ? .62 : p.role === 'head' || p.role === 'body' ? .8 : .95, sp = p.sp; let len = 0;
      for (let i = 0; i < sp.length - 1; i++) {
        const A = sp[i], B = sp[i + 1], d = Math.hypot(B.x - A.x, B.y - A.y), m = Math.max(1, Math.ceil(d / Math.max(.45, Math.min(A.r, B.r) * .07 + .3)));
        for (let j = 0; j < m; j++) {
          const q = j / m, r = lerp(A.r, B.r, q), X = lerp(A.x, B.x, q) * k + ox, Y = lerp(A.y, B.y, q) * k + oy, R = Math.max(.55, r * k), R2 = R * R, Ro = R + .5, Ri = Math.max(0, R - .5) ** 2, tx = A.tx, ty = A.ty, nx = A.nx, ny = A.ny, sid = smp.length / 5, L = len + d * q; smp.push(tx, ty, nx, ny, r);
          const ya = Math.max(0, Math.ceil(Y - Ro)), yb = Math.min(W - 1, Math.floor(Y + Ro)); if (ya < y0) y0 = ya; if (yb > y1) y1 = yb;
          for (let y = ya; y <= yb; y++) {
            const dy = y - Y, h = Math.sqrt(Math.max(0, Ro * Ro - dy * dy)), xa = Math.max(0, Math.ceil(X - h)), xb = Math.min(W - 1, Math.floor(X + h)); if (xa < x0) x0 = xa; if (xb > x1) x1 = xb;
            for (let x = xa, o = y * W + xa; x <= xb; x++, o++) { const dx = x - X, d2 = dx * dx + dy * dy, cov = d2 < Ri ? 1 : Ro - Math.sqrt(d2); if (cov > tc[o]) tc[o] = cov; const hh = d2 < R2 ? Math.sqrt(R2 - d2) * ik * flat : 0; if (hh > th[o]) { th[o] = hh; ts[o] = sid; tt[o] = L + (dx * tx + dy * ty) * ik; tu[o] = (dx * nx + dy * ny) / R; } }
          }
        }
        len += d;
      }
      S.lens[pi] = len; const kb = solid ? 3.2 : .7;
      for (let y = y0; y <= y1; y++) for (let x = x0, o = y * W + x0; x <= x1; x++, o++) {
        const cv = tc[o]; if (cv <= 0) continue; const hn = th[o] + z0, g = H[o]; let take = P[o] < 0 || C[o] < .35 && cv > C[o];
        if (!take && cv > .5) { const d = hn - g; if (d > kb) take = true; else if (d > -kb) { const e = .5 + .5 * d / kb; H[o] = lerp(g, hn, e) + kb * e * (1 - e); if (d > 0) { P[o] = pi; T[o] = tt[o]; U[o] = tu[o]; I[o] = ts[o]; } } }
        if (take) { H[o] = hn; P[o] = pi; T[o] = tt[o]; U[o] = tu[o]; I[o] = ts[o]; } C[o] += Math.min(1, cv) * (1 - C[o]); tc[o] = 0; th[o] = -1;
      }
    } else {
      // a flat piece: wing, plate, ear, spike. Its height comes from the distance to its edge.
      const b = boxOf(p.p); x0 = Math.max(0, Math.floor(b[0] * k + ox) - 1); y0 = Math.max(0, Math.floor(b[1] * k + oy) - 1); x1 = Math.min(W - 1, Math.ceil(b[2] * k + ox) + 1); y1 = Math.min(W - 1, Math.ceil(b[3] * k + oy) + 1); const w = x1 - x0 + 1, h = y1 - y0 + 1; if (w < 1 || h < 1) return;
      mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(x0, y0, w, h); mg.setTransform(k, 0, 0, k, ox, oy); trace(mg, p.q || p.p); mg.fillStyle = '#fff'; mg.fill(); const im = mg.getImageData(x0, y0, w, h).data, D = new Float32Array(w * h); let mx = 1;
      for (let i = 0; i < w * h; i++) D[i] = im[i * 4 + 3] > 127 ? 1e4 : 0;
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (D[i]) D[i] = Math.min(D[i], (x ? D[i - 1] : 0) + 1, (y ? D[i - w] : 0) + 1, (x && y ? D[i - w - 1] : 0) + 1.414, (y && x < w - 1 ? D[i - w + 1] : 0) + 1.414);
      for (let y = h - 1, i = w * h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--, i--) if (D[i]) { const e = y < h - 1; D[i] = Math.min(D[i], (x < w - 1 ? D[i + 1] : 0) + 1, (e ? D[i + w] : 0) + 1, (e && x < w - 1 ? D[i + w + 1] : 0) + 1.414, (e && x ? D[i + w - 1] : 0) + 1.414); if (D[i] > mx) mx = D[i]; }
      const dome = p.role === 'shell' || p.dome, thin = p.ribs && !dome, deep = Math.min(30, mx * ik * .85), or = p.ribs && !dome ? p.ribs[0] : null, sharp = p.role === 'horn' || p.role === 'gold' || p.role === 'fang' || p.role === 'rock' || p.role === 'ice';
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
        const al = im[i * 4 + 3] / 255; if (al <= 0) continue; const o = (y + y0) * W + x + x0, d = D[i], ux = (x + x0 - ox) * ik, uy = (y + y0 - oy) * ik, e = 1 - Math.min(1, d / mx); const hh = dome ? deep * Math.sqrt(Math.max(0, 1 - e * e)) : thin ? Math.min(2.4, d * ik) * .5 : sharp ? d * ik * (p.role === 'rock' ? .85 : 1.1) : Math.min(4, d * ik) * .75;
        if (al > .5 || P[o] < 0) { H[o] = (P[o] < 0 ? z0 : Math.max(z0, H[o] + .8)) + hh; P[o] = pi; if (or) { T[o] = Math.hypot(ux - or[0], uy - or[1]); U[o] = Math.atan2(uy - or[1], ux - or[0]); } else { T[o] = uy; U[o] = ux; } I[o] = -1; } C[o] += al * (1 - C[o]);
      }
    }
  });
  return S;
}

// ---------- carving, lighting ----------
// yellow goes green in the shade, so it is painted a little nearer to gold
const gilt = q => { const [r, g, l] = hex(q); return r > 200 && g > r * .78 && g < r && l < r * .5 ? '#' + mix(q, '#ff9a2a', .3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('') : q; };
function eclipseBeast(id, W, wantGlow) {
  const c = grow(id), B = beast(id), body = B.body, [bx0, by0, bx1, by1] = c.box, R = rng32(c.seed), coat = COAT[body];
  const bulk = B.elder ? 1 : BULK[body] || .96, k = Math.min(W * .87 / (bx1 - bx0), W * .87 / (by1 - by0)) * bulk, ox = W / 2 - (bx0 + bx1) / 2 * k, oy = W * (c.float ? .5 : .945) - (c.float ? (by0 + by1) / 2 : by1) * k, ik = 1 / k, n = W * W;
  const S = sculpt(c, body, W, k, ox, oy), { H, P, T, U, I, C, smp, mats, lens } = S, tor = c.parts.indexOf(c.torso), [a, b] = c.pal.map(gilt);
  // colors
  const night = '#3a2468', base = lin(mix(a, night, .07)), acc = lin(mix(b, night, .04)), deepC = lin(mix(a, night, .42)), pale = lin(mix('#fff3e0', a, .14)), horn = lin(mix('#fff0cd', b, .14)), gold = lin('#f7b733'), mossC = lin(mix('#6cbf46', b, .15)), maw = lin('#8f2c45'), stone = lin(mix('#c3c0d6', a, .3)), snow = lin('#f6fbff'), wood = lin(mix('#b07b48', a, .1)), heart = lin('#fff0b0'), flameC = lin('#ff9a3a'), coal = lin('#ef4e24'), coralC = lin(mix('#ff8a78', b, .15)), redC = lin('#e2554a'), under = lin(mix('#fff1dc', a, .3)), HUE = { acc, pale, gold, deep: deepC, under, horn, wood, moss: mossC, snow, base, comb: lin('#f0524a') }, hue = c.parts.map(p => HUE[p.hue]);
  const hot = lin(mix(a, '#ffffff', .3)), hot2 = lin(mix(b, '#ffffff', .35)), eyeC = mix(b, '#ffffff', .25), glowC = lin(mix(b, '#ffffff', .12)), ember = lin(mix(b, '#fff0b8', .5)), starC = lin(mix(b, '#ffffff', .62));
  // things that glow, in one layer for the pattern and one (small and soft) for the light it throws
  const mc = mkCanvas(W, W), mg = mc.getContext('2d', { willReadFrequently: true }); mg.fillStyle = '#000'; mg.fillRect(0, 0, W, W); mg.setTransform(k, 0, 0, k, ox, oy); for (const m of c.marks) { const q = boxOf(m.p), w = Math.max(q[2] - q[0], q[3] - q[1]) / 2; if (w < 8 && !m.star) { const x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2; trace(mg, spline(Array.from({ length: 10 }, (_, i) => { const e = i / 9 * 6.2832, r = w * (.92 + (i % 9 ? R() * .16 : .08)); return [x + Math.cos(e) * r * 1.05, y + Math.sin(e) * r * .95, 1]; }), 1).map(p => [p.x, p.y])); } else trace(mg, m.p); mg.fillStyle = m.star ? '#f0f' : '#f00'; mg.fill(); } mg.lineCap = 'round'; mg.lineJoin = 'round'; mg.globalCompositeOperation = 'lighter'; const jag = (q, n, j) => { for (let s = 0; s < n; s++) { const o = [q[0]]; for (let i = 1; i < q.length; i++) { const [x, y] = q[i - 1], [u, v] = q[i], l = Math.hypot(u - x, v - y) * j; o.push([(x + u) / 2 + (R() - .5) * l, (y + v) / 2 + (R() - .5) * l], q[i]); } q = o; } return q; }, crack = (q, w) => { for (let i = 1; i < q.length; i++) stroke(mg, [q[i - 1], q[i]], Math.max(.35, w * (1 - i / q.length * .8) * (.6 + R() * .7)), '#0f0'); };
  for (const f of c.fissures) { crack(spline(f.map(p => [...p, 1]), 2).map(p => [p.x, p.y]), 2.1); } const mark = mg.getImageData(0, 0, W, W).data;
  const lw = Math.max(24, W >> 3), lc = mkCanvas(lw, lw), lg = lc.getContext('2d', { willReadFrequently: true }), lk = lw / W; lg.globalCompositeOperation = 'lighter';
  const lamp = (x, y, r, col, al) => { const X = (x * k + ox) * lk, Y = (y * k + oy) * lk, q = lg.createRadialGradient(X, Y, 0, X, Y, r * k * lk); q.addColorStop(0, rgb(col, al)); q.addColorStop(.35, rgb(col, al * .38)); q.addColorStop(1, rgb(col, 0)); lg.fillStyle = q; lg.fillRect(X - r * k * lk, Y - r * k * lk, 2 * r * k * lk, 2 * r * k * lk); };
  for (const e of c.eyes) lamp(e.x, e.y, e.r * 3 + 4, eyeC, .1 * (e.dim || 1)); for (const p of c.parts) if (p.role === 'lamp') { const q = boxOf(p.p); lamp((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, p.glow || 58, mix(b, '#fff', .4), p.glow && p.glow < 40 ? .7 : 1); } else if (p.role === 'fire') { const q = boxOf(p.p); lamp((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 12 + Math.max(q[2] - q[0], q[3] - q[1]) * .9, hex(a), .34); } for (const f of c.fissures) for (const [x, y] of f) lamp(x, y, 17, hex(b), .3); const lb = mkCanvas(W, W), lbg = lb.getContext('2d', { willReadFrequently: true }); lbg.imageSmoothingQuality = 'high'; lbg.fillStyle = '#000'; lbg.fillRect(0, 0, W, W); lbg.drawImage(lc, 0, 0, W, W); const light = lbg.getImageData(0, 0, W, W).data;
  // materials: carve the height and pick the color
  const webs = {}, AL = new Float32Array(n * 3), GL = new Float32Array(n), SP = new Float32Array(n), TR = new Float32Array(n), Hd = new Float32Array(n), hoof = HOOF.has(body), sid = c.parts.map(p => p.role), seg = c.parts.map(p => !!p.seg);
  for (let y = 0, o = 0; y < W; y++) for (let x = 0; x < W; x++, o++) {
    const pi = P[o]; if (pi < 0) continue; let m = mats[pi]; const t = T[o], u = U[o], s = I[o], role = sid[pi], X = (x - ox) * ik, Y = (y - oy) * ik; let r = 6, belly = 0, q = u; if (s >= 0) { r = smp[s * 5 + 4]; belly = u * (smp[s * 5 + 2] * -.35 + smp[s * 5 + 3] * .94); q = Math.asin(u < -1 ? -1 : u > 1 ? 1 : u) * r; }
    let h = 0, sh = 1, col = base, sp = .1, gl = 0, tr = 0; const lim = role === 'limb' || role === 'far', end = s >= 0 && lens[pi] ? t / lens[pi] : 0;
    if (hoof && lim && s >= 0 && lens[pi] - t < 6.5) m = 'hoof'; else if (m === 'feather' && s >= 0 && r < 3.6 && role !== 'mane') m = 'horn'; else if (m === 'fur' && role === 'tail' && SKINNY.has(body)) m = 'hide';
    if (m === 'fur' || m === 'wool') {
      const n1 = vn(t * .16 + pi * 9, q * .5), n2 = vn(t * .4, q * 1.5 + pi * 5); h = n1 * .8 + n2 * .25; sh = .84 + n1 * .24 + n2 * .1; if (m === 'wool' && !lim && role !== 'head') { const f = cells(X / 5.4, Y / 5.4); h = (1 - f[0]) * 3; sh = .78 + (1 - f[0]) * .32; col = pale; }
      if (belly > .15 && role !== 'far') col = belly > .75 ? under : [lerp(base[0], under[0], (belly - .15) / .6), lerp(base[1], under[1], (belly - .15) / .6), lerp(base[2], under[2], (belly - .15) / .6)]; if (lim && end > .5) { const v = smooth(.5, .8, end); col = [lerp(col[0], deepC[0], v), lerp(col[1], deepC[1], v), lerp(col[2], deepC[2], v)]; } if (role === 'tail' && end > .72 && TIP.has(body)) col = pale; if (role === 'mane') col = acc; if (role === 'far') sh *= .78;
    } else if (m === 'scale') {
      const z = Math.max(1.15, Math.min(3.3, r * .2)); if (belly > .42) { const f = t / (z * 1.5), e = f - Math.floor(f); h = Math.sin(e * 3.1416) * .6; sh = .78 + .26 * smooth(0, .3, e); col = under; sp = .35; }
      else { const A = t / z, row = Math.floor(A), bb = q / z + (row & 1) * .5, fb = bb - Math.floor(bb) - .5, fa = A - row, d = Math.sqrt(fb * fb * 3.4 + (fa - .42) * (fa - .42) * 1.5), id = NT[((row & 255) << 8) + (Math.floor(bb) & 255)]; h = (1 - smooth(.18, .66, d)) * z * .34 + fa * z * .1; sh = (1 - .34 * smooth(.42, .68, d)) * (.9 + id * .2); sp = .55; if (id > .9) col = acc; if (lim && end > .62) col = deepC; }
      if (role === 'far') sh *= .78; if (role === 'mane') col = acc;
    } else if (m === 'wet' || m === 'wart') {
      const f1 = fbm(X * .1 + 3, Y * .1, 3), f2 = vn(X * 1.1, Y * 1.1); h = f1 * 1.5 + f2 * .1; sh = .86 + f1 * .24; sp = .7; const bv = smooth(.16, .5, belly); col = role === 'fin' ? acc : bv > 0 ? [lerp(base[0], under[0], bv), lerp(base[1], under[1], bv), lerp(base[2], under[2], bv)] : base; if (m === 'wart' && belly < .3) { const f = cells(X / 11, Y / 11), w = f[2] > .4 ? 1 - smooth(.2, .26 + f[2] * .06, f[0]) : 0; if (w > 0) { h += w * .8; col = [lerp(col[0], glowC[0], w), lerp(col[1], glowC[1], w), lerp(col[2], glowC[2], w)]; gl = w * .3; } }
      if (seg[pi]) { const e = Math.sin(t * 1.25); h += e * .7; sh *= .93 + .08 * e; } if (role === 'far') sh *= .78;
    } else if (m === 'chitin') {
      const f1 = fbm(X * .16, Y * .16, 3), f = cells(X / 1.7, Y / 1.7); h = f1 * 1.1 - (1 - smooth(.1, .34, f[0])) * .12; sh = .84 + f1 * .3; sp = .95; if (seg[pi]) { const e = Math.sin(t * .75); h += e * 1.2; sh *= .9 + .12 * e; } if (lim && s >= 0) { const e = Math.abs(Math.sin(end * 9.4)); sh *= .8 + .22 * smooth(0, .22, e); } if (belly > .45) col = under;
      if (role === 'far') sh *= .76;
    } else if (m === 'hide') { const f = cells(X / 2.3, Y / 2.3); h = (1 - f[0]) * .5; sh = .84 + smooth(.03, .2, f[1] - f[0]) * .18; sp = .3; if (belly > .3) col = under; if (role === 'far') sh *= .78; }
    else if (m === 'horn' || m === 'hoof') { const v = vn(t * .2, q * 2.6 + pi), e = seg[pi] ? Math.sin(t * 1.5) : 0; h = v * .3 + e * .9; sh = .86 + v * .14 + e * .1; col = m === 'hoof' ? gold : horn; sp = 1.1; if (role === 'far' || role === 'farhorn') sh *= .74; if (role === 'horn' && body === 'mantis') col = acc; }
    else if (m === 'bone') { const f1 = fbm(X * .35, Y * .35, 4), v = Math.abs(vn(X * .16 + 40, Y * .16) - .5); h = f1 * .5 - (v < .03 ? .5 : 0); sh = .92 + f1 * .1; col = v < .026 ? gold : pale; sp = .9; }
    else if (m === 'gold') { h = vn(X * .9, Y * .9) * .5; sh = .9 + vn(X * .5, Y * .5) * .2; col = gold; sp = 1.6; }
    else if (m === 'moss') { const f1 = fbm(X * .55, Y * .55, 4); h = f1 * 3; sh = .62 + f1 * .72; col = mossC; }
    else if (m === 'mouth') { sh = .55 + vn(X * .4, Y * .8) * .5; col = maw; sp = .9; h = vn(X * .3, Y * .9) * 1.2; const q1 = c.parts[pi].maw; if (q1) { const d = Math.hypot((X - q1[0]) / q1[2], (Y - q1[1]) / q1[3]), e = Math.sin(d * 26); h += e * 1.6 - (1 - d) * 5; sh = (.12 + smooth(.25, 1, d) * .9) * (.8 + e * .25); gl = smooth(.42, .05, d) * 0 + (1 - smooth(.05, .42, d)) * 1.1; if (gl > .02) col = [lerp(maw[0], ember[0], Math.min(1, gl)), lerp(maw[1], ember[1] * .3, Math.min(1, gl)), lerp(maw[2], ember[2] * .3, Math.min(1, gl))]; } }
    else if (m === 'fang') { const v = vn(X * .7, Y * .7); h = v * .4; sh = .8 + v * .45; col = pale; sp = 1; }
    else if (m === 'lamp') { col = hot2; gl = 2.6; }
    else if (m === 'rock') { const f = cells(X / 8 + 3.1, Y / 10 + 1.7), e = f[1] - f[0], f1 = fbm(X * .4, Y * .4, 3); const rd = s >= 0 ? .3 : 1; h = (f[2] * 3.4 + smooth(0, .12, e) * 1.1) * rd + f1 * 1.5 * rd; sh = (.72 + f[2] * .3 + f1 * .12) * (.8 + .2 * smooth(.01, .08, e)); col = stone; sp = .3; const q1 = c.parts[pi]; if (q1.snow && Y < q1.top + q1.high * (.2 + vn(X * .16, 3) * .3) + f[2] * 5) { col = snow; sh = .75 + f1 * .5; h += 1.4; sp = .6; } }
    else if (m === 'bark') { const v = Math.abs(vn(t * .22 + pi, q * 1.7) - .5), v2 = vn(t * .5, q * 3 + pi); h = Math.min(1, v * 6) * 1.1 + v2 * .5; sh = .6 + Math.min(1, v * 6) * .32 + v2 * .16; col = wood; sp = .12; }
    else if (m === 'fire') { const f1 = fbm(X * .3 + 5, Y * .13, 3), lick = vn(X * .5, Y * .16 + 9), w = s >= 0 ? Math.min(1, end * .75 + Math.abs(u) * .55 + (f1 - .5) * .9) : .3 + (f1 - .5); const z = w < .18 ? 0 : w > .8 ? 1 : (w - .18) / .62; col = z < .5 ? [lerp(heart[0], flameC[0], z * 2), lerp(heart[1], flameC[1], z * 2), lerp(heart[2], flameC[2], z * 2)] : [lerp(flameC[0], coal[0], z * 2 - 1), lerp(flameC[1], coal[1], z * 2 - 1), lerp(flameC[2], coal[2], z * 2 - 1)]; gl = (1.05 - z * .5) * (.45 + lick * .8); sh = .8; sp = 0; }
    else if (m === 'cap') { const [cx, cy, cr] = c.parts[pi].cap, rx = (X - cx) / cr, ry = (Y - cy) / cr; if (ry > -.05 + rx * rx * .12) { const v = Math.sin(Math.atan2(rx, .55) * 58); h = v * .9; sh = .34 + v * .2; col = glowC; gl = .3 + v * .16; } else { const f = cells(X / (cr * .3) + pi, Y / (cr * .26)), w = 1 - smooth(.16, .34, f[0]), f1 = fbm(X * .2, Y * .2, 3); h = w * 1.6 + f1 * 1.4; sh = .5 + f1 * .6; col = w > .3 ? glowC : base; if (w > .3) { gl = .2; sh = .9; } sp = .7; } }
    else if (m === 'coral') { const f = cells(X / 1.5, Y / 1.5); h = (1 - f[0]) * .9; sh = .55 + (1 - f[0]) * .5; col = coralC; sp = .3; }
    else if (m === 'tower') { const row = Math.floor(Y / 5), bx = (X + (row & 1) * 3.4) / 6.8, e = Math.min(Math.abs(Y / 5 - Math.round(Y / 5)), Math.abs(bx - Math.round(bx)) * 1.3), id2 = NT[((row & 255) << 8) + (Math.floor(bx) & 255)]; h = smooth(.02, .12, e) * .9; sh = (.5 + id2 * .35) * (.5 + .5 * smooth(.01, .1, e)); col = Math.floor(Y / 17) & 1 ? pale : redC; if (X > 36.5 && X < 41.5 && (Math.abs(Y + 112) < 4.4 || Math.abs(Y + 88) < 4.4)) { col = hot2; gl = 1.2; } }
    else if (m === 'ice') { h = vn(X * .5, Y * .2) * .8; sh = .8 + vn(X * .6, Y * .2) * .4; col = snow; sp = 1.6; tr = .22; }
    else if (m === 'cloth') { const v = Math.sin(X * .7 + Y * .1); h = v * 1.2; sh = .7 + v * .2; col = redC; }
    else if (m === 'plate') {
      const z = body === 'crab' ? 9 : 15, f = cells(X / z + 5.2, Y / z + 2.7), e = f[1] - f[0], ring = Math.sin(f[0] * 34 + vn(X * .3, Y * .3) * 3); h = smooth(0, .22, e) * 2.4 + (1 - f[0]) * 1.6 + ring * .22; sh = (.74 + .26 * smooth(.02, .15, e)) * (.9 + f[2] * .18 + ring * .03); sp = .6; if (e < .06) { col = acc; sh = .95; } h += fbm(X * .5, Y * .5, 2) * .8;
    } else if (m === 'spiral') {
      const [cx, cy, cr] = c.parts[pi].spiral, dx = X - cx, dy = Y - cy, ro = Math.hypot(dx, dy) / cr, an = Math.atan2(dy, dx), w = (1.32 * Math.log(Math.max(.02, ro)) * 1.9 - an / 6.2832), e = w - Math.floor(w), gr = Math.sin(an * 34 + ro * 16 + vn(X * .3, Y * .3) * 3); h = Math.sin(e * 3.1416) * (2 + ro * 4) + gr * .16; sh = (.72 + .36 * Math.sin(e * 3.1416)) * (.96 + gr * .04); if (e > .55 && e < .76) col = acc; sp = .7;
    } else if (m === 'elytra') { const oo = c.parts[pi].ribs[0], an = Math.atan2(Y - oo[1], X - oo[0]), l = Math.hypot(X - oo[0], Y - oo[1]), v = Math.sin(an * 46), pit = Math.sin(l * 1.7) * Math.max(0, v); h = v * .5 - pit * .5; sh = .9 + v * .06 - pit * .06 + vn(X * .1, Y * .1) * .16; sp = 1.35; }
    else if (m === 'web') {
      const w = webs[pi] || (webs[pi] = webOf(c.parts[pi])); let f = .5; for (let j = 0; j < w.a.length - 1; j++) { const A = w.a[j], B = w.a[j + 1]; let z = u - A, d = B - A; z -= 6.28319 * Math.round(z / 6.28319 - .25 * Math.sign(d)); d -= 6.28319 * Math.round(d / 6.28319); if (d && z / d >= 0 && z / d <= 1) { f = z / d; break; } }
      const cr = fbm(X * .2, Y * .2, 3), bow = Math.sin(f * 3.1416), rt = Math.min(1, t / w.l), wr = Math.sin(t * .42 + bow * 2.6 + cr * 4) * bow; h = -bow * (2 + rt * 9) + cr * .45 + wr * .45; sh = .62 + cr * .2 + wr * .05 + rt * .2; const mt = smooth(.32, .5, vn(X * .06 + 3, Y * .06) * .7 + cr * .3) * (.35 + rt * .65); col = [lerp(base[0], acc[0], mt), lerp(base[1], acc[1], mt), lerp(base[2], acc[2], mt)]; tr = (.02 + bow * (.1 + rt * .42) * (.5 + cr) + smooth(.75, 1, rt) * .12) * (.35 + mt * .65) * (role === 'far' ? .45 : 1); sp = .4;
          }
    else if (m === 'dust') {
      const p = c.parts[pi], cr = fbm(X * .16, Y * .16, 3), w = t * .11 + cr * 1.6, e = w - Math.floor(w); h = vn(X * 2, Y * 2) * .3; sh = .84 + vn(X * 1.6, Y * .5) * .2; col = e < .28 ? acc : e < .4 ? pale : base; tr = .16; if (p.disc) { const d = Math.hypot(X - p.disc[0], Y - p.disc[1]) / p.disc[2]; if (d < 1.35) { col = d < .32 ? lin('#2a1a4e') : d < .62 ? hot2 : d < .85 ? deepC : d < 1.1 ? pale : base; sh = 1; gl = d >= .32 && d < .62 ? .5 : 0; tr = 0; if (d < .24 && X < p.disc[0] && Y < p.disc[1]) { col = pale; gl = .6; } } }
    } else if (m === 'feather' || m === 'plume') { const v = vn(X * .25, Y * .25); h = v * .6; sh = .86 + v * .18; if (role === 'pale') col = under; else if (belly > .4) col = under; if (role === 'mane') col = acc; sp = .3; if (role === 'far') sh *= .78; }
    else if (m === 'jelly') { const an = Math.atan2(Y + 84, X), v = Math.sin(an * 15), cr = fbm(X * .12, Y * .12, 3); h = v * .8 + cr * 1.5; sh = .55 + cr * .25 + v * .06; tr = .06 + cr * .22 + Math.max(0, v) * .1; if (cr > .6) col = acc; sp = .9; }
    else if (m === 'spirit') { const f1 = fbm(X * .06 + 5, Y * .035, 3), w = Math.min(1, s >= 0 ? Math.abs(u) * .75 + (f1 - .4) * .8 : .6); const v0 = Math.min(1, .36 + w * 1.1); col = [lerp(1, base[0], v0), lerp(.98, base[1], v0), lerp(.94, base[2], v0)]; if (end > .55) { const v = smooth(.55, 1, end); col = [lerp(col[0], acc[0], v), lerp(col[1], acc[1], v), lerp(col[2], acc[2], v)]; } gl = .42; sh = .9; sp = 0; }
    else if (m === 'banded') { const e = Math.abs(Math.sin((Y + Math.abs(X + 31) * .35) * .62)); h = e * 1.4; sh = .82 + e * .2; col = e > .45 ? gold : deepC; sp = 1.2; }
    else if (m === 'skin') { sh = 1; col = under; sp = .4; h = vn(X * .2, Y * .2) * .3; }
    else if (m === 'petal') { sh = .92 + vn(X * .6, Y * .6) * .16; col = acc; sp = .3; }
    else if (m === 'curl') { const f = cells(X / 5, Y / 5); h = (1 - f[0]) * 2.4; sh = .82 + (1 - f[0]) * .28; col = pale; }
    else if (m === 'crystal') { const v = Math.floor(vn(X * .14 + pi * 3, 2) * 4) / 4, e = (T[o] - 0) * .02; h = v * 3; sh = .8 + v * .5; col = v > .5 ? hot2 : acc; sp = 1.9; tr = .3; gl = .16; }
    if (hue[pi] && (col === base || col === mossC || col === coralC || col === acc || col === under || col === pale || col === stone || col === gold || col === horn || m === 'fur' && belly <= .15)) col = hue[pi];
    if (pi === tor || c.parts[pi].lit) { const i = o * 4, mk = mark[i] / 255, fi = mark[i + 1] / 255; if (mk > .05) { const v = mk * .94, q = mark[i + 2] > 128 ? starC : glowC; col = [lerp(col[0], q[0], v), lerp(col[1], q[1], v), lerp(col[2], q[2], v)]; sh = lerp(sh, .7 + sh * .35, v); gl = Math.max(gl, v * (q === starC ? .5 : .16)); } if (fi > .05) { gl = Math.max(gl, fi * 1.5); h -= fi * 2; col = [lerp(col[0], ember[0], fi), lerp(col[1], ember[1], fi), lerp(col[2], ember[2], fi)]; sh = lerp(sh, 1, fi); } }
    const i = o * 3; AL[i] = col[0] * sh; AL[i + 1] = col[1] * sh; AL[i + 2] = col[2] * sh; GL[o] = gl; SP[o] = sp; TR[o] = tr; Hd[o] = H[o] + h;
  }
  // a blurred copy of the height tells how deep in a crease each point is
  const bl = blurHeight(H, P, W, Math.max(2, Math.round(3.2 * k))), out = mkCanvas(W, W), g = out.getContext('2d', { willReadFrequently: true }), im = g.createImageData(W, W), D = im.data, F = new Float32Array(n * 3), top = by0, tall = by1 - by0;
  for (let y = 0, o = 0; y < W; y++) for (let x = 0; x < W; x++, o++) {
    if (P[o] < 0) continue; const h = Hd[o], hl = x && P[o - 1] >= 0 ? Hd[o - 1] : H[o] - 9, hr = x < W - 1 && P[o + 1] >= 0 ? Hd[o + 1] : H[o] - 9, hu = y && P[o - W] >= 0 ? Hd[o - W] : H[o] - 9, hd = y < W - 1 && P[o + W] >= 0 ? Hd[o + W] : H[o] - 9;
    // a neighbor far in front belongs to something else, so it does not bend this surface
    const lim = 5 + 2 * ik; let gx = hl > h + lim ? hr - h : hr > h + lim ? h - hl : (hr - hl) * .5, gy = hu > h + lim ? hd - h : hd > h + lim ? h - hu : (hd - hu) * .5; gx *= k; gy *= k; gx = gx < -7 ? -7 : gx > 7 ? 7 : gx; gy = gy < -7 ? -7 : gy > 7 ? 7 : gy;
    const nl = 1 / Math.sqrt(gx * gx + gy * gy + 1), nx = -gx * nl, ny = -gy * nl, nz = nl, i = o * 3, Y = (y - oy) * ik, up = c.float ? 1 : smooth(0, tall * .6, -Y) * .3 + .7;
    const ao = 1 / (1 + Math.max(0, bl[o] - H[o] - .4) * .13), key = Math.max(0, nx * -.5 + ny * -.58 + nz * .64), sky = .5 - ny * .5, e1 = 1 - nz, back = e1 * e1 * smooth(-.25, .75, nx * -.32 - ny * .95) * 2.5, back2 = e1 * e1 * e1 * smooth(.1, .8, nx) * .75, hv = Math.max(0, nx * -.29 + ny * -.34 + nz * .9), h2 = hv * hv, h8 = h2 * h2 * h2 * h2, spc = (h8 * h8 * h8 * .9 + h8 * .1) * SP[o] * ao;
    const q = o * 4, li = 1.5 * ao; const dif = (.31 + key * key * .32 + key * .74) * ao * up;
    for (let j = 0; j < 3; j++) { const al = AL[i + j]; F[i + j] = al * (dif * (j === 2 ? 1.14 : j === 0 ? .98 : 1) + sky * sky * .4 * ao * up * (.45 + hot[j] * .6) + light[q + j] / 255 * li) + (back * .5 * hot[j] + back2 * .5 * hot2[j]) * (.3 + ao * .7) * (.4 + up * .6) + spc * (.35 + hot[j] * .5) * up + TR[o] * (.5 + e1 * 2.4) * (.35 + al * 2.2) * glowC[j] * 1.5 * up + GL[o] * AL[i + j] * 1.5 + light[q + j] / 255 * spc * .8; }
  }
  for (let o = 0; o < n; o++) { const al = C[o]; if (al <= 0) continue; const i = o * 3, d = o * 4; for (let j = 0; j < 3; j++) D[d + j] = 255 * Math.pow(1 - Math.exp(-F[i + j] * 1.8), .64); D[d + 3] = al * 255; }
  g.putImageData(im, 0, 0);
  dress(g, c, body, S, D, { R, k, ox, oy, ik, a, b, eyeC, accT: mix(b, '#fff8ec', .12).map(v => v * .96) });
  // what stands behind the beast: its shadow on the ground and the light bleeding round its edge
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.shadowColor = rgb(mix(a, '#ffffff', .1), .42); g.shadowBlur = W * .045; const cp = mkCanvas(W, W); cp.getContext('2d').drawImage(out, 0, 0); g.drawImage(cp, 0, 0); g.shadowBlur = 0; g.shadowColor = 'transparent';
  if (!c.float && wantGlow !== 'live') for (const [w, al] of [[.5, .5], [.36, .55]]) { const cx = W / 2, cy = by1 * k + oy - W * .004, rw = (bx1 - bx0) * k * w, q = g.createRadialGradient(0, 0, 0, 0, 0, rw); q.addColorStop(0, `rgba(12,6,34,${al * .8})`); q.addColorStop(1, 'rgba(12,6,34,0)'); g.save(); g.translate(cx, cy); g.scale(1, .085); g.fillStyle = q; g.beginPath(); g.arc(0, 0, rw, 0, 7); g.fill(); g.restore(); }
  g.globalCompositeOperation = 'source-over'; let glow = null;
  if (wantGlow) { const w = W >> 1, gc = mkCanvas(w, w), gg = gc.getContext('2d'); gg.setTransform(k / 2, 0, 0, k / 2, ox / 2, oy / 2); gg.globalCompositeOperation = 'lighter'; const spot = (x, y, r, col, al) => { const q = gg.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgb(col, al)); q.addColorStop(.3, rgb(col, al * .4)); q.addColorStop(1, rgb(col, 0)); gg.fillStyle = q; gg.fillRect(x - r, y - r, r * 2, r * 2); }; for (const e of c.eyes) spot(e.x, e.y, e.r * 5 + 3, eyeC, .8); for (const p of c.parts) if (p.role === 'lamp') { const q = boxOf(p.p); spot((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, p.glow ? p.glow * .75 : 46, mix(b, '#fff', .35), .9); } else if (p.role === 'fire') { const q = boxOf(p.p); spot((q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 6 + Math.max(q[2] - q[0], q[3] - q[1]) * .7, hex(a), .5); } for (const f of c.fissures) for (const [x, y] of f) spot(x, y, 11, hex(b), .34); if (wantGlow === 'live') return { cv: out, glow: gc, rig: rigOf(c, S, out, W, k, ox, oy, body, id, gc) }; glow = gc.toDataURL(); }
  return { url: out.toDataURL(), glow };
}
const webOf = p => { const [o, e] = p.ribs; return { a: e.map(q => Math.atan2(q[1] - o[1], q[0] - o[0])), l: Math.max(...e.map(q => Math.hypot(q[0] - o[0], q[1] - o[1]))) }; };
function blurHeight(H, P, W, r) {
  // two box blurs over a floor that sits just behind the beast
  let A = new Float32Array(W * W), B = new Float32Array(W * W); for (let i = 0; i < A.length; i++) A[i] = P[i] < 0 ? -12 : H[i]; const w = 2 * r + 1;
  for (let pass = 0; pass < 2; pass++) for (const v of [0, 1]) { for (let j = 0; j < W; j++) { const st = v ? W : 1, o0 = v ? j : j * W; let s = A[o0] * (r + 1); for (let i = 0; i < r; i++) s += A[o0 + Math.min(W - 1, i) * st]; for (let i = 0; i < W; i++) { s += A[o0 + Math.min(W - 1, i + r) * st]; B[o0 + i * st] = s / w; s -= A[o0 + Math.max(0, i - r) * st]; } } [A, B] = [B, A]; }
  return A;
}

// ---------- hair, feathers and small parts ----------
function dress(g, c, body, S, D, o) {
  const { W, H, P, T, U, I, C, smp, mats, lens } = S, { R, k, ox, oy, ik, a, b, eyeC } = o, parts = c.parts, at = (x, y) => { const X = Math.round(x), Y = Math.round(y); return X < 0 || Y < 0 || X >= W || Y >= W ? -1 : Y * W + X; }, px = i => [D[i * 4], D[i * 4 + 1], D[i * 4 + 2]], amp = (q, f, add = 0) => `rgb(${Math.min(255, q[0] * f + add) | 0},${Math.min(255, q[1] * f + add) | 0},${Math.min(255, q[2] * f + add) | 0})`;
  const hot = mix(a, '#ffffff', .4);
  // which way things grow at a point: along the limb, away from the nose, a little down
  const flow = i => { const pi = P[i], s = I[i], p = parts[pi]; if (s < 0) return p.role === 'head' || p.role === 'far' ? [.12, -1] : [.6, .5]; const q = s * 5, rev = p.role === 'head' && p.z === 5 || p.role === 'body' && p.z >= 2.5 ? -1 : 1, u = U[i], x = smp[q] * rev + smp[q + 2] * u * .55, y = smp[q + 1] * rev + smp[q + 3] * u * .55 + (p.role === 'mane' || p.role === 'tail' ? .12 : .3), l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const order = (list) => { const key = new Float64Array(list.length); list.forEach((i, j) => { const p = parts[P[i]], rev = p.role === 'head' && p.z === 5 || p.role === 'body' && p.z >= 2.5 ? -1 : 1; key[j] = p.z * 1e4 - (I[i] < 0 ? -T[i] : T[i] * rev); }); return list.map((i, j) => j).sort((x, y) => key[x] - key[y]).map(j => list[j]); };
  const scatter = (step, ok) => { const l = []; for (let y = 0; y < W; y += step) for (let x = 0; x < W; x += step) { const i = at(x + R() * step, y + R() * step); if (i >= 0 && P[i] >= 0 && C[i] > .6 && ok(i)) l.push(i); } return order(l); };
  const furry = i => FURRY.has(mats[P[i]]) && !(body === 'rat' && parts[P[i]].role === 'tail') && !(HOOF.has(body) && I[i] >= 0 && (parts[P[i]].role === 'limb' || parts[P[i]].role === 'far') && lens[P[i]] - T[i] < 6.5);
  const mossy = i => mats[P[i]] === 'moss';
  const roots = scatter(Math.max(1.7, .66 * k), i => furry(i) || mossy(i)), L0 = (HAIR[body] || 5) * k;
  for (const i of roots) {
    const p = parts[P[i]], m = mossy(i), role = p.role, x = i % W, y = i / W | 0; let [dx, dy] = flow(i), l = L0 * (role === 'tail' ? 1.35 : role === 'mane' ? 1.7 : role === 'limb' || role === 'far' ? .55 : role === 'head' ? (p.sp ? .42 : .3) : 1) * (.55 + R() * .8); if (m) { l = k * (2 + R() * 3); const q = R() * 6.28; dx = Math.cos(q); dy = Math.sin(q) * .7 - .4; }
    const w = Math.max(.8, k * (m ? .5 : .34) * (.6 + R() * .8)), j = (R() - .5) * .5, ex = x + (dx - dy * j) * l, ey = y + (dy + dx * j) * l, q = at(ex, ey); if (q >= 0 && P[q] >= 0 && P[q] !== P[i] && parts[P[q]].z > p.z + .3 && H[q] > H[i] + 1) continue;
    const col = px(i), bright = R(); g.fillStyle = amp(col, .86 + bright * .28, bright > .9 ? 10 : 0); g.beginPath();
    if (mats[P[i]] === 'wool' && role !== 'head' && role !== 'limb' && role !== 'far') { g.strokeStyle = amp(col, .84 + bright * .28); g.lineWidth = w * 1.1; const r = k * (1.1 + R() * 1.5), s = R() * 6.28; g.arc(x, y, r, s, s + 3.6); g.stroke(); continue; }
    const cx = x + dx * l * .5 - dy * j * l * .1, cy = y + dy * l * .5 - Math.abs(dx) * l * .06, vx = -dy * w * .5, vy = dx * w * .5; g.moveTo(x + vx, y + vy); g.quadraticCurveTo(cx + vx, cy + vy, ex, ey); g.quadraticCurveTo(cx - vx, cy - vy, x - vx, y - vy); g.fill();
  }
  // body feathers, like shingles
  if (mats.includes('feather')) {
    for (const i of scatter(Math.max(2.6, 2.1 * k), i => (mats[P[i]] === 'feather' || mats[P[i]] === 'plume') && (I[i] < 0 || smp[I[i] * 5 + 4] >= 3.6) && parts[P[i]].role !== 'tail')) {
      const p = parts[P[i]], x = i % W, y = i / W | 0, head = p.role === 'head' || p.role === 'pale' || p.role === 'mane', [dx, dy] = flow(i), l = k * (head ? 3.4 : 6.4) * (.8 + R() * .4) * (p.role === 'mane' ? 1.8 : 1), w = l * .36, q = at(x + dx * l, y + dy * l); if (q >= 0 && P[q] >= 0 && parts[P[q]].z > p.z + .3) continue; plumeAt(x, y, dx, dy, l, w, px(i), .9 + R() * .2);
    }
  }
  function plumeAt(x, y, dx, dy, l, w, col, f) {
    const nx = -dy, ny = dx, ex = x + dx * l, ey = y + dy * l; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + dx * l * .2 + nx * w, y + dy * l * .2 + ny * w, x + dx * l * .8 + nx * w, y + dy * l * .8 + ny * w, ex, ey); g.bezierCurveTo(x + dx * l * .8 - nx * w, y + dy * l * .8 - ny * w, x + dx * l * .2 - nx * w, y + dy * l * .2 - ny * w, x, y); g.fillStyle = amp(col, f); g.fill(); g.lineWidth = Math.max(.6, k * .16); g.strokeStyle = amp(col, f * 1.14, 8); g.stroke(); if (k > 2) { g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.strokeStyle = amp(col, f * .82); g.stroke(); }
  }
  // long flight feathers
  const blade = (x0, y0, x1, y1, w, col, f, bend = .12) => {
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, pt = (t, s) => { const v = Math.sin(t * 3.1416) * bend * l, e = w * Math.pow(Math.sin(Math.min(1, t * 1.04 + .04) * 3.1416 * .94), .55) * s; return [x0 + ux * l * t + nx * (v + e), y0 + uy * l * t + ny * (v + e)]; };
    g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(...pt(i / 10, 1)); for (let i = 10; i >= 0; i--) g.lineTo(...pt(i / 10, -.72)); g.closePath(); const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, amp(col, f * .8)); q.addColorStop(1, amp(col, f)); g.fillStyle = q; g.fill();
    g.lineWidth = Math.max(.5, k * .1); g.strokeStyle = amp(col, f * .84); g.beginPath(); const nb = Math.min(26, l / (k * 1.5) | 0); for (let i = 1; i < nb; i++) { const t = i / nb, m = pt(t, 0), u = pt(Math.min(1, t + .07), .92), v = pt(Math.min(1, t + .07), -.66); g.moveTo(...m); g.lineTo(...u); g.moveTo(...m); g.lineTo(...v); } g.stroke();
    g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(...pt(i / 10, 0)); g.lineWidth = Math.max(.6, k * .24); g.strokeStyle = amp(col, f * 1.2, 14); g.stroke(); g.beginPath(); for (let i = 1; i <= 10; i++) g.lineTo(...pt(i / 10, uy * nx > 0 || ny < 0 ? 1 : -.72)); g.lineWidth = Math.max(.7, k * .26); g.strokeStyle = rgb(mix(col, '#ffffff', .5), .5 * f); g.stroke();
  };
  const X = v => v * k + ox, Y = v => v * k + oy;
  parts.forEach((p, pi) => {
    if (mats[pi] === 'plume' && p.ribs) {
      const [or0, ends] = p.ribs, far = p.role === 'far' ? .78 : 1, arm = p.arm, root = t => { if (!arm) return or0; const f = t * (arm.length - 1), i = Math.min(arm.length - 2, Math.floor(f)); return [lerp(arm[i][0], arm[i + 1][0], f - i), lerp(arm[i][1], arm[i + 1][1], f - i)]; }, along = t => { const f = t * (ends.length - 1), i = Math.min(ends.length - 2, Math.floor(f)); return [lerp(ends[i][0], ends[i + 1][0], f - i), lerp(ends[i][1], ends[i + 1][1], f - i)]; }, bc = hex(a).map(v => v * .97 + 6), ac = o.accT, tint = arm ? [ac, bc.map((v, j) => lerp(v, ac[j], .55)), bc, bc.map(v => Math.min(255, v * 1.02 + 12))] : [bc.map((v, j) => lerp(v, ac[j], .75)), bc.map((v, j) => lerp(v, ac[j], .3)), bc, bc], bow = c.rainbow && arm ? ['#ff6f61', '#ffb84d', '#f7e463', '#6fdc8c', '#59b8ff', '#9a86ff', '#e58bff'] : null;
      let arc = 0; for (let i = 1; i < ends.length; i++) arc += Math.hypot(ends[i][0] - ends[i - 1][0], ends[i][1] - ends[i - 1][1]); const wide1 = Math.max(1, arc / 82); for (const [row, n, len, from, w0] of [[0, 15, 1.1, .3, 3.1], [1, 15, .72, .16, 3.2], [2, 13, .5, .06, 3.3], [3, 11, .32, 0, 3.2]]) { const w = w0 * lerp(1, wide1, [1, .72, .5, .34][row]); for (let i = n - 1; i >= 0; i--) { const t = (i + .5) / n, e = along(t), or = root(t), jit = 1 + (R() - .5) * .05; blade(X(lerp(or[0], e[0], arm ? from * .5 : from)), Y(lerp(or[1], e[1], arm ? from * .5 : from)), X(lerp(or[0], e[0], len * jit)), Y(lerp(or[1], e[1], len * jit)), w * k * (row ? .85 : 1), bow && row < 2 ? mix(bow[Math.min(6, t * 7 | 0)], '#ffffff', row * .25) : tint[row], far * (.84 + row * .04 + R() * .1), row ? .05 : .07); } }
    }
    if (mats[pi] === 'feather' && p.role === 'tail' && p.sp) { const s = p.sp[0], e = p.sp[p.sp.length - 1], i = at(X(lerp(s.x, e.x, .5)), Y(lerp(s.y, e.y, .5))), col = i >= 0 && P[i] >= 0 ? px(i) : [60, 55, 80]; for (let j = 0; j < 6; j++) { const t = (j / 5 - .5), ex = e.x + e.tx * 8 + e.nx * t * (e.r + 5) * 2, ey = e.y + e.ty * 8 + e.ny * t * (e.r + 5) * 2; if (body === 'phoenix') break; blade(X(s.x + s.nx * t * s.r), Y(s.y + s.ny * t * s.r), X(ex), Y(ey), 3.4 * k, col, .92 + R() * .16, .02); } }
    if ((mats[pi] === 'web' || mats[pi] === 'dust') && p.ribs) {
      // bones of the wing, and the veins between them
      const [or, ends] = p.ribs, far = p.role === 'far' ? .4 : 1, main = g, lay = mkCanvas(W, W); g = lay.getContext('2d', { willReadFrequently: true }); g.setTransform(k, 0, 0, k, ox, oy); g.lineCap = 'round';
      for (let e = 0; e < ends.length - 1; e++) for (let j = 1; j < 7; j++) { const t = j / 7, A = [lerp(or[0], ends[e][0], t), lerp(or[1], ends[e][1], t)], B = [lerp(or[0], ends[e + 1][0], t + .06), lerp(or[1], ends[e + 1][1], t + .06)], M = [(A[0] + B[0]) / 2 + (R() - .5) * 7, (A[1] + B[1]) / 2 + (R() - .5) * 7]; g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(...M, ...B); g.lineWidth = .35 + R() * .3; g.strokeStyle = rgb(mix(b, '#ffffff', .25), .34 * far); g.stroke(); if (R() < .7) { const q = [lerp(A[0], B[0], .5), lerp(A[1], B[1], .5)]; stroke(g, [M, [q[0] + (R() - .5) * 12, q[1] + (R() - .5) * 12]], .3, rgb(mix(b, '#ffffff', .25), .28 * far)); } }
      const thick = mats[pi] === 'dust' ? .6 : 1; for (const e of ends) { const sag = (R() - .5) * 5, q = spline([[...or, 1.7 * thick], [lerp(or[0], e[0], .5) + sag, lerp(or[1], e[1], .5) - 2.5, 1.15 * thick], [...e, .3]], 2); trace(g, tubePoly(q)); g.fillStyle = rgb(mix('#3a2468', p.hue === 'acc' ? b : a, .55), Math.min(1, far + .35)); g.fill(); for (let i = 1; i < q.length; i++) stroke(g, [[q[i - 1].x - .4, q[i - 1].y - .45], [q[i].x - .4, q[i].y - .45]], q[i].r * .5, rgb(hot, .55 * far));  } { const im = g.getImageData(0, 0, W, W), d = im.data; for (let i = 0; i < P.length; i++) if (P[i] !== pi) d[i * 4 + 3] = 0; g.putImageData(im, 0, 0); g = main; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(lay, 0, 0); }
      if (mats[pi] === 'dust') { const q = p.q || p.p, m = q.length; g.lineWidth = Math.max(.6, k * .22); for (let i = 0; i < m; i++) { const [x0, y0] = q[i], [x1, y1] = q[(i + 1) % m], l = Math.hypot(x1 - x0, y1 - y0), s = Math.sign(area(q)), nx = (y1 - y0) / l * s, ny = -(x1 - x0) / l * s; for (let t = 0; t < l; t += .7) { const f = t / l, x = lerp(x0, x1, f), y = lerp(y0, y1, f), h = 1.5 + R() * 2.2; g.strokeStyle = rgb(mix(R() < .5 ? hot : hex(b), '#3a2468', R() * .25), .7); g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + nx * h + (R() - .5)), Y(y + ny * h + .5)); g.stroke(); } } }
    }
  });
  g.setTransform(k, 0, 0, k, ox, oy); g.lineCap = 'round'; g.lineJoin = 'round';
  // paws
  if (PAWS.has(body)) for (const p of parts) if ((p.role === 'limb' || p.role === 'far') && p.sp && !p.ribs) { const e = p.sp[p.sp.length - 1]; if (e.y < -14 || e.r < 1.6) continue; const f = p.role === 'far' ? .5 : 1, n = 3; for (let j = 0; j < n; j++) { const x = e.x - e.r * .95 + j * e.r * .62, y = e.y + e.r * .42; stroke(g, [[x + e.r * .34, y - e.r * .7], [x + e.r * .26, y + e.r * .35]], .7, `rgba(44,22,70,${.5 * f})`); if (!CLAWS.has(body)) continue; g.beginPath(); g.moveTo(x - e.r * .05, y - e.r * .1); g.quadraticCurveTo(x - e.r * .75, y - e.r * .1, x - e.r * .8, y + e.r * .62); g.quadraticCurveTo(x - e.r * .35, y + e.r * .3, x + e.r * .12, y + e.r * .3); g.closePath(); g.fillStyle = rgb(mix('#fff0d2', '#5a4478', .06 + (1 - f) * .7), 1); g.fill(); stroke(g, [[x - e.r * .1, y - e.r * .02], [x - e.r * .66, y + e.r * .12]], .4, rgb(hot, .8 * f)); } }
  // mouth, teeth, nose, whiskers
  const bony = parts.some(p => p.role === 'pale' && p.z > 5.6), h = c.head;
  c.lines.forEach((l, li) => {
    if (l.hot) { stroke(g, l.pts, l.w * 1.25, rgb(mix('#ff3a4a', b, .2))); return; } if (l.w < 1.25 && !l.z) return; if (l.z) { stroke(g, l.pts, 1, 'rgba(58,24,66,.8)'); return; }
    const sm = spline(l.pts.map(p => [...p, 1]), 1); for (let i = 1; i < sm.length; i++) stroke(g, [[sm[i - 1].x, sm[i - 1].y], [sm[i].x, sm[i].y]], l.w * (li ? .55 : 1.1 - .75 * i / sm.length), 'rgba(58,24,66,.85)'); stroke(g, sm.slice(0, sm.length * .7 | 0).map(p => [p.x + .2, p.y + l.w * .7]), .35, rgb(hot, .26));
    if (l.pts.length === 3 && FANGY.has(body) && !bony && l.w > 1.25) for (const q of [.16, .3]) { const p = sm[Math.floor(sm.length * q)], z = h.s * (q < .2 ? .2 : .13); g.beginPath(); g.moveTo(p.x - z * .5, p.y - .2); g.quadraticCurveTo(p.x - z * .1, p.y + z, p.x - z * .1, p.y + z * 1.7); g.quadraticCurveTo(p.x + z * .5, p.y + z * .7, p.x + z * .5, p.y - .2); g.closePath(); g.fillStyle = '#fff6e2'; g.fill(); }
  });
  for (const [nx, ny, hs] of [...(c.blobNose && !bony ? [[...c.blobNose, h.s]] : []), ...(c.noses || [])]) {
    const r = hs * .2; if (!FURRY.has(COAT[body]) || NOSTRIL.has(body)) { g.fillStyle = 'rgba(48,22,64,.8)'; g.beginPath(); g.ellipse(nx + r * 1.5, ny - r * .3, r * .5, r * .28, -.5, 0, 7); g.fill(); continue; }
    const q = g.createRadialGradient(nx - r * .3, ny - r * .5, 0, nx, ny, r * 1.5); q.addColorStop(0, '#7d5a86'); q.addColorStop(1, '#3a2050'); g.fillStyle = q; g.beginPath(); g.ellipse(nx + r * .4, ny + r * .2, r * 1.05, r * .8, -.2, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(nx + r * .1, ny - r * .2, r * .36, r * .15, -.3, 0, 7); g.fill();
  }
  if (WHISK.has(body) && !bony) { const x = h.x - h.sn * .72, y = h.y + h.s * .42; for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : .8, an = -.55 + i * .2; g.beginPath(); g.moveTo(x + (i % 3) * 1.6, y + (i - 3) * .35); g.quadraticCurveTo(x + 6 * s, y + an * 7 - 1, x + 17 * s, y + an * 17 + 3); g.lineWidth = .28; g.strokeStyle = rgb(mix(hot, '#ffffff', .4), .6); g.stroke(); } }
  // a lantern: glass, a white-hot heart, a colored edge
  for (const p of parts) if (p.role === 'lamp') { const q = boxOf(p.p), x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2, r = (q[2] - q[0]) / 2, d = g.createRadialGradient(x - r * .1, y + r * .1, 0, x, y, r * 1.25); d.addColorStop(0, '#ffffff'); d.addColorStop(.3, rgb(mix(b, '#ffffff', .7))); d.addColorStop(.7, rgb(hex(b))); d.addColorStop(1, rgb(mix(b, '#3a2468', .35))); trace(g, p.p); g.fillStyle = d; g.fill(); for (let i = 0; i < 9; i++) { const an = R() * 6.28; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(an) * r * .5 + (R() - .5) * 4, y + Math.sin(an) * r * .5, x + Math.cos(an + .5) * r * .95, y + Math.sin(an + .5) * r); g.lineWidth = .3; g.strokeStyle = 'rgba(255,255,255,.5)'; g.stroke(); } g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(x - r * .4, y - r * .5, r * .22, r * .12, -.7, 0, 7); g.fill(); }
  // eyes: big, bright and wet, with a catch of light in each
  const orb = ORB.has(body), line = rgb(mix('#24123c', a, .1));
  for (const e of c.eyes) {
    const r = e.r, side = e.side || (c.front ? (e.x < c.head.x - .5 ? -1 : e.x > c.head.x + .5 ? 1 : 0) : 1), ry = r * 1.06, rx = r * (e.round ? 1 : 1.12); g.save(); g.translate(e.x, e.y);
    if (e.kohl) { g.strokeStyle = line; g.lineWidth = r * .34; g.beginPath(); g.moveTo(side * -rx, 0); g.quadraticCurveTo(side * rx, r * .4, side * rx * 2.1, -r * .2); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(0, r * .1, rx * 1.34, ry * 1.32, 0, 0, 7); g.fill(); g.fillStyle = line; g.beginPath(); g.ellipse(0, 0, rx * 1.16, ry * 1.14, 0, 0, 7); g.fill();
    g.save(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.clip();
    if (orb) { const q = g.createRadialGradient(0, r * .3, 0, 0, 0, r * 1.15); q.addColorStop(0, rgb(mix(b, '#3a2468', .45))); q.addColorStop(1, '#1d0f36'); g.fillStyle = q; g.fillRect(-rx - 1, -ry - 1, rx * 2 + 2, ry * 2 + 2); }
    else {
      const q = g.createLinearGradient(0, -ry, 0, ry); q.addColorStop(0, rgb(mix(e.col || eyeC, '#3a2468', .5))); q.addColorStop(.5, rgb(mix(e.col || eyeC, '#3a2468', .08))); q.addColorStop(1, rgb(mix(e.col || eyeC, '#ffffff', .6))); g.fillStyle = q; g.fillRect(-rx - 1, -ry - 1, rx * 2 + 2, ry * 2 + 2);
      g.fillStyle = '#1a0b2e'; g.beginPath(); if (BAR.has(body) || e.slit) g.ellipse(0, r * .05, r * .66, r * .36, 0, 0, 7); else if (SLIT.has(body)) g.ellipse(-r * .08, 0, r * .34, r * .84, 0, 0, 7); else g.arc(-r * .06, r * .04, r * .6, 0, 7); g.fill();
    }
    g.fillStyle = 'rgba(30,12,52,.22)'; g.beginPath(); g.ellipse(0, -ry * 1.1, rx * 1.3, ry * .5, 0, 0, 7); g.fill(); g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-r * .34, -r * .36, r * .3, r * .34, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(r * .32, r * .42, r * .15, 0, 7); g.fill();
    if (!orb && side) { g.strokeStyle = line; g.lineWidth = r * .3; g.beginPath(); g.moveTo(-side * rx * 1.1, -ry * .35); g.quadraticCurveTo(0, -ry * 1.75, side * rx * 1.1, -ry * .42); g.lineTo(side * rx * 1.3, -ry * .56); g.stroke(); } g.restore();
  }
}
