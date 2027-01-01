// Shadow fights: a stop of their own on the road. You drag the sun and step your beasts about, and the shadows do the fighting once you say so. Nothing here is shared with the rune fights.
const SHADE = (() => {
// ---- the rules, with nothing drawn ----
// The ground is a plane: x runs left to right, d is distance from you (1 near, 2.6 far).
// a is where the sun stands, -1 far left to 1 far right. Every creature throws a shadow away from it.
const FIELD = { x: 1.05, d0: 1.12, d1: 2.3, gap: .36 }, PULL = .8, STEP = .5, TOUCH = .25;
const lean = a => ({ x: -a * 2.6, d: -(.45 + .51 * (1 - Math.abs(a))) }); // where a shadow points, for each unit of height
const clampTo = (v, a, b) => Math.max(a, Math.min(b, v));
function shadows(list, a) {
  const v = lean(a), live = list.filter(c => c.hp > 0 || c.mine), out = new Map(), along = c => c.x * v.x + c.d * v.d;
  for (const side of [true, false]) {
    const own = live.filter(c => c.mine === side).sort((p, q) => along(p) - along(q)); // nearest the sun first, so shadows can pour on from one to the next
    for (const c of own) out.set(c.id, { c, tall: c.h, pow: c.pow, of: [c], into: null, hits: [] });
    for (const c of own) {
      const s = out.get(c.id); s.x = c.x + v.x * s.tall; s.d = c.d + v.d * s.tall; let near = null;
      for (const o of live) { if (o === c) continue; const t = meets(c, s, o); if (t < 0) continue; if (o.mine === side) { if (!near || t < near.t) near = { t, o }; } else s.hits.push({ o, t }); }
      if (near) { const n = out.get(near.o.id); if (!n.of.includes(c) && !s.of.includes(near.o)) { s.into = near.o; s.hits = s.hits.filter(h => h.t < near.t); s.x = near.o.x; s.d = near.o.d; n.of = [...n.of, ...s.of]; n.tall += s.tall * .75; n.pow = Math.round((n.pow + s.pow) * 1.35); } }
    }
  }
  return [...out.values()];
}
// how far along its length a shadow meets a creature's feet, or -1
function meets(c, s, o, wide = TOUCH) {
  const X = s.x - c.x, D = (s.d - c.d) * .8, px = o.x - c.x, pd = (o.d - c.d) * .8, L = X * X + D * D, t = clampTo((px * X + pd * D) / L, 0, 1);
  return t > .08 && Math.hypot(px - X * t, pd - D * t) < wide ? t : -1;
}
function outcome(list, a) { // who is bitten, and for how much, if you let go now
  const sh = shadows(list, a), hurt = new Map(); let me = 0; const blow = (s, o) => { hurt.set(o.id, (hurt.get(o.id) || 0) + s.pow); };
  const mine = sh.filter(s => s.c.mine), theirs = sh.filter(s => !s.c.mine); for (const s of mine) for (const h of s.hits) blow(s, h.o);
  const dead = new Set(list.filter(c => !c.mine && c.hp - (hurt.get(c.id) || 0) <= 0).map(c => c.id));
  // a merged shadow whose makers fell loses their share, so work the foes' shadows out again without the dead
  const left = shadows(list.filter(c => !dead.has(c.id)), a).filter(s => !s.c.mine), bites = []; for (const s of left) for (const h of s.hits) { me += s.pow; bites.push([s, h.o]); }
  return { sh, mine, theirs, left, hurt, dead, me, bites, deal: [...hurt].reduce((n, [id, v]) => n + Math.min(v, list.find(c => c.id === id).hp), 0) };
}
const clear = (list, c, x, d) => Math.abs(x) <= FIELD.x && d >= FIELD.d0 && d <= FIELD.d1 && list.every(o => o === c || (o.hp <= 0 && !o.mine) || Math.hypot(o.x - x, (o.d - d) * .8) >= FIELD.gap);
// the free spot nearest to where a finger wants a creature: no further than a step from where it began the turn, and around the others, not into them
function slide(list, c, x, d) {
  const x0 = c.ox ?? c.x, d0 = c.od ?? c.d; for (let i = 0; i < 6; i++) {
    x = clampTo(x, -FIELD.x, FIELD.x); d = clampTo(d, FIELD.d0, FIELD.d1); for (const o of list) { if (o === c || o.hp <= 0 && !o.mine) continue; let X = x - o.x, D = (d - o.d) * .8, l = Math.hypot(X, D); if (l >= FIELD.gap) continue; if (l < .001) { X = c.x - o.x || .01; D = (c.d - o.d) * .8; l = Math.hypot(X, D) || .01; } x = o.x + X / l * FIELD.gap * 1.002; d = o.d + D / l * FIELD.gap * 1.002 / .8; }
    const r = Math.hypot(x - x0, d - d0); if (r > STEP) { x = x0 + (x - x0) / r * STEP; d = d0 + (d - d0) / r * STEP; }
  }
  for (const k of [1, .8, .6, .4, .2]) { const X = lerp(c.x, x, k), D = lerp(c.d, d, k); if (clear(list, c, X, D)) { c.x = X; c.d = D; return; } }
}
function place(list, c, rnd) { for (let i = 0; i < 200; i++) { const x = (c.mine ? -.15 : .15) * 2 + (rnd() * 2 - 1) * .95, d = FIELD.d0 + rnd() * (FIELD.d1 - FIELD.d0); if (clear(list, c, x, d)) { c.x = x; c.d = d; return; } } c.x = c.mine ? -1 : 1; c.d = 1.8; }
function walkFoes(list, a, rnd) { // foes step to where their shadows will reach you and yours will not reach them
  const moved = []; for (const c of list) { if (c.mine || c.hp <= 0) continue; const x0 = c.x, d0 = c.d; let best = null;
    for (let i = 0; i < 16; i++) { const an = rnd() * 6.283, r = i ? STEP * (.35 + rnd() * .65) : 0, x = x0 + Math.cos(an) * r, d = d0 + Math.sin(an) * r; if (!clear(list, c, x, d)) continue; c.x = x; c.d = d; const o = outcome(list, a), v = o.me * 1 - (o.hurt.get(c.id) || 0) * .3 + rnd() * 7; if (!best || v > best.v) best = { v, x, d }; }
    c.x = best ? best.x : x0; c.d = best ? best.d : d0; moved.push([c, x0, d0]); }
  return moved;
}
const powerOf = h => Math.round(9.5 - h * 5); // short beasts throw short shadows but bite harder
// ---- what is going on ----
const GOLD = '#ffd86b', MINE = '#7df0d0', FOE = '#ff5a6a', calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, anyN = Math.random;
let V = 0, DT = 0, sunTo = 0, les = 0, out2 = null, joinedYet = false, HP = 40, out = 0, stop = 0, felt = 0, cv = null, g = null, W = 0, H = 0, K = 1, foot = 20, list = [], sun = 0, sunShown = 0, hp = HP, hpShown = HP, state = 'off', drag = null, view = null, T = 0, region = 'veil', col = '#fff', back = null, ghosts = [], bits = [], pops = [], shake = 0, turns = 0, hint = 1, dawn = 0, me = null, last = 0, left = 0, span = 20;
let rate = 1; const speed = () => (S.fast ? 1.8 : 1) * rate, wait = ms => new Promise(r => { const e = me; setTimeout(() => { if (e === me) r(); }, ms / speed()); }), // whatever was going on stops for good when you leave
  ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, sfx = (k, ...a) => { try { SND[k] && SND[k](...a); } catch (e) { } }, tell = t => { const e = $('#shSay'); if (e && e.textContent !== t) e.textContent = t; };
// The clock: so many seconds to aim in every turn, fewer on the harder levels. At 0 the shadows strike from wherever they are. It waits while anything is being explained, and for anyone who has turned the clocks off.
const SECONDS = 20, timed = () => !les && !S.unhurried, LATE = 5;
function clock(dt) {
  const b = $('#shGo'); if (!b) return; const on = state === 'aim' && timed(); b.classList.toggle('timed', on); if (!on) { delete b.dataset.n; return; }
  if (!TOUR.on && !U.page && $('#modal').hidden) { const was = Math.ceil(left); left = Math.max(0, left - dt); const n = Math.ceil(left); if (n < was && n && n <= LATE) sfx('tock', n); } const n = Math.ceil(left);
  if (b.dataset.n !== '' + n) { b.dataset.n = n; b.classList.toggle('late', n <= LATE); } b.style.setProperty('--t', (left / span).toFixed(3)); if (!left && !TOUR.on) { P.tips.shClock = 1; turn(); }
}
const coachUp = () => {
  const b = $('#shGo'), v = view, on = state === 'aim' && v, hits = on ? v.deal : 0, taken = on ? v.me : 0; if (b) { const h = `<b>${hits ? 'Strike for ' + hits : on ? 'Wait a turn' : 'Strike'}</b><small class="${taken ? 'bad' : ''}">${taken ? `They bite ${hits ? 'back ' : ''}for ${taken}` : on && list.some(c => !c.mine) ? 'They cannot reach you' : ''}</small>`; if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; } b.classList.toggle('go', hits > 0); b.classList.toggle('rest', !on); b.disabled = !on; }
  if (!on) return tell(''); if (les === 1) return tell(hits ? 'Your shadow is touching it. Now tap Strike.' : 'Drag the sun to the left, until your shadow reaches the foe.'); if (les === 2) return tell(hits && !taken ? 'It cannot reach you, and you can reach it. Strike!' : !taken ? hits ? '' : 'Safe! Now move the sun, or tap Wait and see where it goes.' : 'Its shadow is on you. Drag your beast out of it.');
  if (timed() && !P.tips.shClock) return tell('There is a clock now. At 0, the shadows strike by themselves.');
  tell(hint > 1 ? '' : hits ? '' : turns % 2 ? 'Your beasts can each take a step too. Drag one.' : 'Drag the sun until your shadows touch a foe.');
};
// ---- the ground, seen from a little above ----
const Q = 1.2, baseY = () => -.267 * V, G = () => 2.615 * V, at = (x, d) => { const z = d + Q; return [W / 2 + x * .93 * W / z, baseY() + G() / z, 2.32 / z]; }, back2 = (X, Y) => { const z = G() / (Y - baseY()); return [(X - W / 2) * z / (.93 * W), z - Q]; };
const size = () => Math.min(W * .3, V * .3), edge = () => V * .415, low = () => H < 500, sunAt = a => { const r = Math.min(W, H) * (W < H ? .105 : .085); return [W / 2 + a * W * .41, Math.max(H * .17, 56 + r) + H * (low() ? .09 : .125) * a * a, r]; }; // it always hangs clear of the row of buttons
// ---- pictures ----
const sils = {}, unit = 158;
function silOf(id, mine) { // a tight black cut-out of a beast with a colored edge, and its eyes kept apart so they can open. A merged shadow is plainly both of them: the second rises behind the first
  const key = id + mine; if (sils[key]) return sils[key]; const [a, b] = id.startsWith('fuse:') ? id.split(':').slice(1) : [id], A = ART.rig(a), B = b && ART.rig(b), k = b ? .82 : 1, dx = b ? A.wide * .3 : 0, dy = b ? A.tall * .3 : 0, x1 = Math.max(A.wide, b ? dx + B.wide * k : 0), tall = Math.max(A.tall, b ? dy + B.tall * k : 0), w = Math.ceil(x1 * unit) + 12, h = Math.ceil(tall * unit) + 8, L = { w, h, tall: h / unit, wide: w / unit }, ims = [a, b].map(q => q && ART.cut(q, mine ? MINE : FOE, 316)), dark = [a, b].map(q => q && ART.cut(q, mine ? '#04070f' : '#120309', 316));
  if (!ims[0] || b && !ims[1]) return { ...L, out: mkCanvas(w, h), eyes: mkCanvas(w, h) }; // its picture is still on the way
  const lay = (q, im, X, Y) => { if (b) q.drawImage(im[1], 6 + (dx - B.left * k) * unit + X, h - 4 - (dy + B.ground * k) * unit + Y, unit * k, unit * k); q.drawImage(im[0], 6 - A.left * unit + X, h - 4 - A.ground * unit + Y, unit, unit); };
  const out = mkCanvas(w, h), o = out.getContext('2d'); o.globalAlpha = .8; for (let i = 0; i < 8; i++) lay(o, ims, Math.cos(i * .785) * 2.6, Math.sin(i * .785) * 1.1); o.globalAlpha = 1; lay(o, dark, 0, 0);
  const eyes = mkCanvas(w, h), e = eyes.getContext('2d'); for (const [R, X, Y, z] of [[A, 6 - A.left * unit, h - 4 - A.ground * unit, unit], ...(b ? [[B, 6 + (dx - B.left * k) * unit, h - 4 - (dy + B.ground * k) * unit, unit * k]] : [])]) for (const y of R.eyes) for (const [r, q] of [[2.6, .25], [1.7, .5], [.95, 1]]) { e.globalAlpha = q; e.fillStyle = q === 1 ? '#fff' : mine ? MINE : FOE; e.beginPath(); e.arc(X + y.u * z, Y + y.v * z, Math.max(2.4, y.r * z) * r, 0, 7); e.fill(); }
  return sils[key] = { ...L, out, eyes };
}
const plain = id => id.startsWith('fuse:') ? id.split(':')[1] : id, whole = id => kinOf(id) || id; /* a special beast is one beast here, whatever it was made of */ // a merged beast that merges again brings its first half
const shapeOf = s => { const ids = [...new Set(s.of.map(c => c.beast))]; const old = ids.find(id => ELDERS[id]); if (old) return old; return ids.length > 1 && plain(ids[0]) !== plain(ids[1]) ? both('fuse:' + plain(ids[1]) + ':' + plain(ids[0])) : ids[0]; };
const both = id => (hybridOf(id), id);
const nameOf = id => id.startsWith('fuse:') ? id.split(':').slice(1).map(x => beast(x).name.replace(/^The /, '')).join(' & ') : beast(id).name;
// ---- the backdrop: everything that does not move with the sun ----
function paintBack() {
  const w = Math.ceil(W / 2), h = Math.ceil(H / 2), m = mkCanvas(w, h), q = m.getContext('2d'), R = REGIONS[region], c = hex(R.c), dk = hex(R.c2), e = edge() / 2, im = q.createImageData(w, h), D = im.data; col = R.c;
  for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) { let v;
    if (y < e) { const n = fbm(x / h * 5 + 3, y / h * 11, 4), t = y / e; v = mix(mix(dk, '#04030a', .72), mix(dk, c, .28), t * t * .8 + (n - .5) * .5 * (.4 + t)); }
    else { const z = G() / (y * 2 - baseY()), X = (x * 2 - W / 2) * z / (.93 * W), f = cells(X * 2.5 + 9, z * 2.5), crack = smooth(.01, .08, f[1] - f[0]), n = fbm(X * 7 + 4, z * 7, 4), near = (y - e) / (h - e); v = mix(mix(dk, '#0a0812', .35), c, .1 + .2 * n + (f[2] - .5) * .1).map(u => u * (.3 + .7 * crack) * (.55 + near * .5)); }
    D[o] = v[0]; D[o + 1] = v[1]; D[o + 2] = v[2]; D[o + 3] = 255; }
  q.putImageData(im, 0, 0); const r = rng32(hashStr(region)); for (let i = 0; i < 150; i++) { q.fillStyle = `rgba(255,255,255,${.15 + r() * .6})`; const s = r() ** 5 * 1.3 + .4; q.fillRect(r() * w, r() ** 1.4 * e * .85, s, s); }
  const ridges = [0, 1, 2].map(j => { const p = []; for (let i = 0; i <= 90; i++) { const x = i / 90, n = fbm(x * (3 + j * 2.4) * Math.max(1, W / H) + j * 31 + hashStr(region) % 90, j * 7, 5); p.push([x * W, edge() - H * (.15 - j * .045) * Math.max(0, n * 1.9 - .42) - (2 - j) * H * .012]); } return { p, f: rgb(mix(mix(dk, '#06040c', .45 + j * .2), c, .1 - j * .03)) }; });
  const halo = mkCanvas(640, 640), l = halo.getContext('2d'), I = l.createImageData(640, 640), d = I.data, hot = mix(c, '#ffffff', .72); for (let y = 0, o = 0; y < 640; y++) for (let x = 0; x < 640; x++, o += 4) { const X = (x - 320) / 64, Y = (y - 320) / 64, s = Math.hypot(X, Y); if (s < 1 || s > 5) continue; const ca = X / s, sa = Y / s, ray = fbm(ca * 3 + 9, sa * 3 + 9 + s * .1, 3), a = Math.exp(-(s - 1) * 5) + Math.exp(-(s - 1) * 1.15) * (ray * 1.5) ** 3 * .75, u = Math.min(1, a) * (1 - smooth(3.4, 5, s)), z = mix(c, hot, Math.min(1, a * 1.3)); d[o] = z[0]; d[o + 1] = z[1]; d[o + 2] = z[2]; d[o + 3] = 255 * u; }
  l.putImageData(I, 0, 0); back = { m, ridges, halo };
}
let lit = null, litAt = 9, litT = 0; function light() {
  if (!lit || lit.width !== cv.width || lit.height !== cv.height) { lit = mkCanvas(cv.width, cv.height); litAt = 9; } if (Math.abs(sunShown - litAt) > .0004 || out > 0 || T - litT > .12 || T < litT) { litAt = sunShown; litT = T; const was = g; g = lit.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, W, H); lightUpon(); g = was; } g.drawImage(lit, 0, 0, W, H);
}
function lightUpon() {
  const [x, y, r] = sunAt(sunShown), c = hex(col); g.drawImage(back.m, 0, 0, W, H); g.save(); g.globalCompositeOperation = 'lighter';
  const sk = g.createRadialGradient(x, y, r, x, y, W * .6 + H * .2); sk.addColorStop(0, rgb(c, .34)); sk.addColorStop(.4, rgb(c, .1)); sk.addColorStop(1, rgb(c, 0)); g.fillStyle = sk; g.fillRect(0, 0, W, edge()); const k = 1 + Math.sin(T * 1.3) * .015; g.translate(x, y); g.rotate(T * .01); g.drawImage(back.halo, -r * 5 * k, -r * 5 * k, r * 10 * k, r * 10 * k); g.restore();
  const di = g.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); di.addColorStop(0, '#0d0a16'); di.addColorStop(1, '#030207'); g.fillStyle = di; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  if (out > 0) { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, '#ffffff'); s.addColorStop(.7, '#fff3c4'); s.addColorStop(1, '#ffd774'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = '#05030b'; g.beginPath(); g.arc(x + out * r * 1.7, y - out * r * 1.4, r * 1.02, 0, 7); g.fill(); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; g.globalCompositeOperation = 'source-over'; g.globalAlpha = out * .85; const z = r * (2.4 + out * 2.6); g.drawImage(spark('#ffc65a'), x - z, y - z, z * 2, z * 2); g.restore(); g.beginPath(); g.arc(x, y, r, 0, 7); }
  g.lineWidth = 1.6; g.strokeStyle = rgb(mix(c, '#ffffff', .8), .9); g.stroke();
  for (const { p, f } of back.ridges) { g.beginPath(); g.moveTo(0, edge() + 4); p.forEach(q => g.lineTo(q[0], q[1])); g.lineTo(W, edge() + 4); g.closePath(); g.fillStyle = f; g.fill(); const q = g.createRadialGradient(x, edge() - H * .1, 0, x, edge() - H * .1, W * .42); q.addColorStop(0, rgb(mix(c, '#ffffff', .6), .95)); q.addColorStop(.4, rgb(c, .4)); q.addColorStop(1, rgb(c, 0)); g.beginPath(); p.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.lineWidth = 1.6; g.strokeStyle = q; g.stroke(); }
  g.save(); g.beginPath(); g.rect(0, edge(), W, H); g.clip(); g.globalCompositeOperation = 'lighter'; g.translate(x, edge()); g.scale(1, .62); const pool = g.createRadialGradient(0, 0, 0, 0, 0, W * .5 + H * .25); pool.addColorStop(0, rgb(mix(c, '#ffffff', .35), .62)); pool.addColorStop(.3, rgb(c, .3)); pool.addColorStop(1, rgb(c, 0)); g.fillStyle = pool; g.fillRect(-W * 2, 0, W * 4, H * 2); g.restore();
}
function reach() { // how far the sun may be pulled this turn
  if (state !== 'aim' || (drag && drag.c)) return; const lo = Math.max(-1, sun - PULL), hi = Math.min(1, sun + PULL); g.save(); g.lineCap = 'round'; for (let i = 0; i <= 26; i++) { const a = lerp(lo, hi, i / 26), [x, y] = sunAt(a), o = Math.hypot(x - sunAt(sunShown)[0], y - sunAt(sunShown)[1]) < sunAt(0)[2] * 1.5 ? 0 : drag ? .9 : .55; g.globalAlpha = o; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, i % 26 ? 2.1 : 5, 0, 7); g.fill(); }
  if (!drag) { const [x, y, r] = sunAt(sunShown), k = r * 1.32 + (calm() ? 0 : Math.sin(T * 3) * 2.5); g.globalAlpha = .95; g.lineJoin = 'round'; for (const [s, w, q] of [[-1, 8, '#1a0d20'], [-1, 3.5, '#fff'], [1, 8, '#1a0d20'], [1, 3.5, '#fff']]) { g.strokeStyle = q; g.lineWidth = w; if (s < 0 ? sunShown <= lo + .02 : sunShown >= hi - .02) continue; g.beginPath(); g.moveTo(x + s * k, y - 7); g.lineTo(x + s * (k + 7), y); g.lineTo(x + s * k, y + 7); g.stroke(); } } g.restore();
}
// ---- shadows ----
function castShadow(s, o = {}) {
  const id = shapeOf(s), L = o.look || silOf(id, s.c.mine), F = at(s.c.x, s.c.d), tip = at(s.x, s.d), up = o.up || 0, v = lean(o.a ?? sunShown), n = Math.hypot(v.x, v.d), ww = L.wide * size() * F[2] / (.93 * W / (s.c.d + Q)) * (s.of.length > 1 ? 1.25 : 1), px = -v.d / n * ww / 2, pd = v.x / n * ww / 2, a1 = at(s.c.x + px, s.c.d + pd), a0 = at(s.c.x - px, s.c.d - pd);
  let Ux = a1[0] - a0[0], Uy = a1[1] - a0[1], Vx = tip[0] - F[0], Vy = tip[1] - F[1], fx = F[0], fy = F[1];
  if (up) { const to = o.to, big = L.tall * size() * F[2] * (s.of.length > 1 ? 1.75 : 1.25), wide = L.wide / L.tall * big, l0 = Math.hypot(Vx, Vy), a = Math.atan2(Vy, Vx), dir = Vx >= 0 ? -1 : 1; let da = -Math.PI / 2 - a; if (dir < 0 && da > 0) da -= 2 * Math.PI; if (dir > 0 && da < 0) da += 2 * Math.PI; if (Math.abs(da) > Math.PI * 1.2) da -= Math.sign(da) * 2 * Math.PI; const an = a + da * up, le = lerp(l0, big, up); fx = lerp(fx, to[0], up); fy = lerp(fy, to[1], up); Vx = Math.cos(an) * le; Vy = Math.sin(an) * le; Ux = lerp(Ux, wide * (o.flip ? -1 : 1), up); Uy = lerp(Uy, 0, up); }
  g.save(); g.transform(Ux / L.w, Uy / L.w, -Vx / L.h, -Vy / L.h, fx - Ux / 2 + Vx, fy - Uy / 2 + Vy); g.globalAlpha = o.alpha ?? .86; g.drawImage(L.out, 0, 0); g.globalAlpha = (o.eyes ?? 0) * (o.alpha ?? 1); if (g.globalAlpha > .01) { g.globalCompositeOperation = 'lighter'; g.drawImage(L.eyes, 0, 0); } g.restore();
}
function ring(c, tint, a = 1, r = .5) { const [x, y, s] = at(c.x, c.d), w = size() * s * r; g.save(); g.globalAlpha = a; g.strokeStyle = tint; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, w, w * .3, 0, 0, 7); g.stroke(); g.globalAlpha = a * .25; g.fillStyle = tint; g.fill(); g.restore(); }
function body(c) {
  const [x, y, s] = at(c.x, c.d), p = ART.stood(c.beast, 360), low = ART.rig(c.beast).soles ? ART.rig(c.beast).ground : .955, z = size() * s * (c.grow ?? 1), bob = calm() ? 0 : Math.sin(T * 1.7 + c.seed) * .012, lift = ART.rig(c.beast).float ? z * (.1 + bob * 2) : 0, step = c.cheer ? Math.abs(Math.sin(T * 7 + c.seed)) * z * .13 : c.walk ? Math.abs(Math.sin(T * 13)) * z * .04 : 0;
  g.save(); g.globalAlpha = c.fade ?? 1; const pad = g.createRadialGradient(0, 0, 0, 0, 0, 1), tint = hex(c.mine ? MINE : FOE); pad.addColorStop(0, rgb(tint, .75)); pad.addColorStop(.55, rgb(tint, .38)); pad.addColorStop(1, rgb(tint, 0)); g.save(); g.translate(x, y); g.scale(z * .5, z * .13); g.fillStyle = pad; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); g.fillStyle = 'rgba(2,1,6,.55)'; g.beginPath(); g.ellipse(x, y, z * .3, z * .055, 0, 0, 7); g.fill(); g.globalAlpha = c.fade ?? 1; g.translate(x + (c.jolt || 0), y - lift - step); if (c.asleep) { g.translate(0, z * .02); g.scale(1.06, .74 + Math.sin(T * 1.4 + c.seed) * .02); } g.scale(c.face * (1 - bob) * (1 + (c.sink || 0) * .35), (1 + bob) * (1 - (c.sink || 0) * .85)); if (p) g.drawImage(p, -z / 2, -z * low, z, z); if (p && c.flash > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = c.flash; g.drawImage(p, -z / 2, -z * low, z, z); g.drawImage(p, -z / 2, -z * low, z, z); } g.restore();
}
function bar(x, y, w, h, v, loss, tint) { g.fillStyle = 'rgba(4,3,10,.85)'; g.beginPath(); g.roundRect(x - 2, y - 2, w + 4, h + 4, (h + 4) / 2); g.fill(); const f = Math.max(0, v) * w; if (f > 1) { g.fillStyle = tint; g.beginPath(); g.roundRect(x, y, f, h, h / 2); g.fill(); } if (loss > 0 && f > 0) { const l = Math.min(f, loss * w); g.globalAlpha = .55 + .45 * Math.sin(T * 9); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x + f - l, y, l, h, h / 2); g.fill(); g.globalAlpha = 1; } }
function word(t, x, y, s, c) { g.save(); g.textAlign = 'center'; g.font = `700 ${s}px "Baskerville","Iowan Old Style",Georgia,serif`; const w = g.measureText(t).width / 2 + 8; x = Math.max(w, Math.min(W - w, x)); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(3,2,8,.9)'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); g.restore(); }
function headOf(c) { const [x, y, s] = at(c.x, c.d); return [x, y - silOf(c.beast, c.mine).tall * size() * s * (c.asleep ? .76 : 1) - 14 * s - (ART.rig(c.beast).float ? size() * s * .1 : 0)]; }
function paintAll() {
  g.setTransform(K, 0, 0, K, 0, 0); if (!back) return; g.save(); if (shake > .2 && !calm()) g.translate((anyN() - .5) * shake, (anyN() - .5) * shake); light(); reach();
  const aim = state === 'aim', v = view, live = list.filter(c => c.mine || c.hp > 0 || (c.fade ?? 0) > 0);
  if (v) { const all = [...v.theirs, ...v.mine]; for (const s of all) { if (s.c.hp <= 0 && !s.c.mine) continue; const busy = ghosts.some(q => q.s.c === s.c), hot = s.hits.length > 0, A = s.c.sh || (s.c.sh = { x: s.x, d: s.d, al: 0, mix: 0, e: 0 }), k = calm() ? 1 : 1 - Math.exp(-DT * 17), to = (n, v) => { A[n] += (v - A[n]) * k; }; to('x', s.x); to('d', s.d); to('al', busy ? .12 : hot ? .95 : s.into ? .62 : s.c.mine ? .5 : .4); to('mix', s.of.length > 1 ? 1 : 0); to('e', aim && hot && !busy ? 1 : s.of.length > 1 ? .4 : 0);
      const o = { alpha: A.al * (s.c.grow ?? 1), eyes: A.e * (aim && hot ? .7 + .3 * Math.sin(T * 6 + s.c.seed) : 1) }, q = { ...s, x: A.x, d: A.d }; if (s.of.length > 1) A.look = s.of; if (A.mix < .98) castShadow({ ...q, of: [s.c] }, { ...o, alpha: o.alpha * (1 - A.mix) }); if (A.mix > .02 && A.look) castShadow({ ...q, of: A.look }, { ...o, alpha: o.alpha * A.mix }); }
    if (aim) { for (const [id] of v.hurt) ring(list.find(c => c.id === id), v.dead.has(id) ? GOLD : MINE, .75 + .25 * Math.sin(T * 6)); const seen = new Set(); for (const [, o] of v.bites) if (!seen.has(o.id)) { seen.add(o.id); ring(o, FOE, .75 + .25 * Math.sin(T * 6)); } } }
  if (aim && !drag && (les === 2 || !les && turns > 0 && hint < 2)) for (const c of list) if (c.mine) ring(c, '#ffffff', .3 + .2 * Math.sin(T * 3));
  if (drag && drag.c) { const c = drag.c; g.save(); g.beginPath(); for (let i = 0; i <= 40; i++) { const p = at(clampTo(c.ox + Math.cos(i / 20 * Math.PI) * STEP, -FIELD.x - .1, FIELD.x + .1), clampTo(c.od + Math.sin(i / 20 * Math.PI) * STEP, FIELD.d0 - .05, FIELD.d1 + .05)); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.fillStyle = 'rgba(125,240,208,.13)'; g.fill(); g.setLineDash([5, 7]); g.lineWidth = 2; g.strokeStyle = 'rgba(190,255,236,.8)'; g.stroke(); g.restore(); }
  if (aim) for (const c of list) if (c.mine && Math.hypot(c.x - c.ox, c.d - c.od) > .06) { const a = at(c.ox, c.od), b = at(c.x, c.d); g.save(); g.setLineDash([2, 7]); g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = 'rgba(125,240,208,.7)'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.restore(); }
  const row = [...live.map(c => [c.d, () => body(c)]), ...ghosts.map(q => [q.o.d - .02, () => { castShadow(q.s, { up: q.up, to: q.to, alpha: q.alpha, eyes: 1, flip: q.flip, a: q.a }); }])].sort((p, q) => q[0] - p[0]); for (const [, f] of row) f();
  for (const c of live) { if (c.mine || c.hp <= 0 || c.quiet) continue; const [x, y] = headOf(c), w = Math.max(40, size() * .36 * at(c.x, c.d)[2]); bar(x - w / 2, y, w, 7, c.shown / c.max, aim && v ? (v.hurt.get(c.id) || 0) / c.max : 0, FOE); }
  if (state !== 'won') for (const c of live) if (c.mine && !c.quiet) { const [x, y] = headOf(c), b = y + 1 + (calm() ? 0 : Math.sin(T * 2.4 + c.seed) * 2); g.fillStyle = MINE; g.strokeStyle = 'rgba(4,7,15,.9)'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 7, b - 9); g.lineTo(x + 7, b - 9); g.lineTo(x, b); g.closePath(); g.stroke(); g.fill(); }
  // what would happen if you struck now, in numbers: gold for a foe that would fall
  if (aim && v) { for (const [id, n] of v.hurt) { const c = list.find(q => q.id === id), [x, y] = headOf(c), dead = v.dead.has(id); word('-' + n, x, y - 8, dead ? 25 : 20, dead ? GOLD : MINE); } const sum = new Map(); for (const [s, o] of v.bites) sum.set(o, (sum.get(o) || 0) + s.pow); for (const [o, n] of sum) { const [x, y] = headOf(o); word('-' + n, x, y + 4, 19, FOE); } }
  for (const b of bits) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, b.t / b.life); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r * (.4 + b.t / b.life), 0, 7); g.fill(); g.restore(); }
  for (const p of pops) { g.save(); g.globalAlpha = Math.min(1, p.t * 2.5); word(p.text, p.x, Math.max(120, p.y), p.s, p.c); g.restore(); }
  g.restore();
  const w = Math.min(340, W * .78), y = H - foot - 22; if (state !== 'lost' && state !== 'won') { const q = g.createLinearGradient(0, H - foot - 100, 0, H); q.addColorStop(0, 'rgba(4,3,10,0)'); q.addColorStop(.6, 'rgba(4,3,10,.72)'); q.addColorStop(1, 'rgba(4,3,10,.9)'); g.fillStyle = q; g.fillRect(0, H - foot - 100, W, foot + 100); const risk = aim && v ? v.me : 0; bar(W / 2 - w / 2, y, w, 20, hpShown / HP, risk / HP, hpShown / HP < .3 ? '#e2654f' : '#58c98a'); word(`${Math.max(0, Math.round(hpShown))}/${HP}`, W / 2, y + 15.5, 15, '#ffffff'); if (risk) word('-' + risk, W / 2 + w / 2 - 20, y + 16, 17, '#ff9aa2'); }
  if (aim && !drag && !TOUR.on && (les === 1 && !(view && view.deal) || les === 2 && view && view.me || !les && hint < 2 && !turns)) { const p = calm() ? .7 : Math.min(1, T * .55 % 1.35), c = les === 2 && list.find(q => q.mine), w = c && at(lerp(c.ox, (out2 || [c.ox])[0], ease(p)), lerp(c.od, (out2 || [0, c.od])[1], ease(p))), r = 22, [x, y] = c ? [w[0], w[1] - size() * .2] : sunAt(les ? -.52 * ease(p) : Math.sin(T * 1.6) * .5); g.save(); g.globalAlpha = .9; g.lineWidth = 3; g.strokeStyle = g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y + r * .2, 15, 0, 7); g.stroke(); g.globalAlpha = .3; g.fill(); g.restore(); }
  if (dawn > 0) { g.fillStyle = `rgba(3,2,7,${dawn})`; g.fillRect(0, 0, W, H); }
}
// ---- playing ----
const look = () => { view = list.length ? outcome(list, sunShown) : null; if (state === 'aim') { coachUp(); meetJoin(); } if (!drag || !view) return; const n = view.hurt.size + view.dead.size * 2; if (n > felt) { sfx('graze', n + 1); navigator.vibrate && navigator.vibrate(6); } felt = n; };
const anchor = () => { left = span; sun = sunTo = sunShown; for (const c of list) { c.ox = c.x; c.od = c.d; } }, box = (x, y, w, h) => ({ getBoundingClientRect: () => { const b = cv.getBoundingClientRect(); return { left: b.left + x, top: b.top + y, right: b.left + x + w, bottom: b.top + y + h, width: w, height: h }; } });
const boxOf = c => { const [x, y, s] = at(c.x, c.d), z = size() * s, h = silOf(c.beast, c.mine).tall * z; return box(x - z * .45, y - h, z * .9, h + z * .1); };
const STOPS = () => { const m = list.filter(c => c.mine), f = list.filter(c => !c.mine), [x, y, r] = sunAt(sunShown); return [
  { at: () => box(x - r, y - r, r * 2, r * 2), round: 1, n: 'The sun', t: 'Drag it along its track. Every shadow swings to the other side.' },
  { at: () => m[0] && boxOf(m[0]), n: m.length > 1 ? 'Your beasts' : 'Your beast', t: 'Yours stand on green. Their shadows bite any foe they touch. You can drag each of them one step a turn, too.' },
  { at: () => f[0] && boxOf(f[0]), n: 'A foe', t: 'Foes stand on red, with their health above them. Their shadows bite you in the same way, so keep out of them.' },
  { at: '#shGo', n: 'Strike', t: (timed() ? 'Nothing happens until you tap this, or until the clock on it reaches 0. ' : 'Nothing happens until you tap this. ') + 'It tells you first what you will do to them, and what they will do to you. Yours bite first, and a foe that falls does not bite back.' }]; };
const JOIN = 'When one of your shadows falls on another of your beasts, the two become one. It reaches further and bites <b>35% harder</b>. Foes can do it too.';
async function teach(all) { if (TOUR.on || state !== 'aim') return; drag = null; await TOUR.run(all ? [...STOPS(), { at: () => box(W * .05, V * .5, W * .9, V * .38), n: 'Joining shadows', t: JOIN }] : STOPS(), all ? 'Got it' : 'Try it'); coachUp(); }
// the first time two of yours become one, say what that is
function meetJoin() { if (les || joinedYet || P.tips.join || TOUR.on || drag || !view) return; const s = view.mine.find(s => s.of.length > 1); if (!s) return; joinedYet = true; P.tips.join = 1; setTimeout(() => { if (state === 'aim' && !drag) TOUR.run([{ at: () => boxOf(s.c), n: 'Two shadows, one beast', t: JOIN }]); }, 350); }
const faceUp = () => { for (const c of list) { const o = list.filter(o => o.mine !== c.mine && (o.mine || o.hp > 0)).sort((p, q) => Math.hypot(p.x - c.x, p.d - c.d) - Math.hypot(q.x - c.x, q.d - c.d))[0]; if (o) c.face = o.x < c.x ? 1 : -1; } };
const tween = (ms, f) => new Promise(done => { const e = me; let t = 0; const id = { step(dt) { t = Math.min(1, t + dt * 1000 * speed() / ms); f(t); if (t >= 1) { tweens.delete(id); if (e === me) done(); } } }; tweens.add(id); }), tweens = new Set();
const spray = (x, y, c, n = 16) => { for (let i = 0; i < n; i++) { const a = anyN() * 6.28, v = 60 + anyN() * 240, life = .3 + anyN() * .5; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: 1.5 + anyN() * 3, c, t: life, life }); } };
const being = (id0, mine, i) => { const id = whole(id0), h = .3 + .58 * Math.min(1, silOf(id, mine).tall); return { id: (mine ? 'm' : 'f') + i, i, beast: id, mine, h, pow: powerOf(h) + (id.startsWith('fuse:') || GREATS[id] || ELDERS[id] ? 2 : 0) + (mine ? 0 : 2), hp: 22, max: 22, shown: 22, seed: anyN() * 9, face: mine ? -1 : 1, flash: 0 }; };
async function strike(s, o, i) { // the shadow gets up, bites, and lies down again
  const T1 = at(o.x, o.d), side = s.c.x < o.x ? -1 : 1, q = { s, o, up: 0, alpha: .92, a: sunShown, flip: side < 0, to: [T1[0] + side * size() * T1[2] * .34, T1[1] + 2] }, joined = s.of.length > 1; ghosts.push(q); sfx('foley', joined ? 'growl' : 'whoosh', 0, joined ? 1 : .6);
  if (joined && !i) { const n = nameOf(shapeOf(s)); pops.push({ text: n, x: Math.max(90, Math.min(W - 90, q.to[0])), y: q.to[1] - silOf(shapeOf(s), s.c.mine).tall * size() * 1.75 * T1[2] - 12, vy: 0, t: 1.5, s: W < 600 ? 18 : 23, c: s.c.mine ? MINE : FOE }); }
  await tween(joined ? 430 : 300, t => { q.up = ease(t); }); const home = q.to[0]; await tween(120, t => { q.to[0] = home - side * size() * .3 * t * T1[2]; });
  const [hx, hy] = headOf(o), last = s.c.mine && o.hp - s.pow <= 0 && !list.some(c => !c.mine && c !== o && c.hp > 0); o.flash = .9; stop = calm() ? 0 : last ? .26 : joined ? .1 : .055; shake = last ? 18 : joined ? 13 : 6; navigator.vibrate && navigator.vibrate(last ? 45 : 15); sfx('foley', 'bite', 0, 1); s.c.mine ? sfx('hit', s.pow) : sfx('hurt', s.pow); spray((T1[0]), (hy + T1[1]) / 2, s.c.mine ? MINE : FOE, joined ? 34 : 16); pops.push({ text: '-' + s.pow, x: T1[0] + (anyN() - .5) * 20, y: hy - 4, vy: -34, t: 1, s: joined ? 34 : 25, c: '#fff' });
  if (s.c.mine) { o.hp -= s.pow; } else hp -= s.pow; await tween(200, t => { o.jolt = Math.sin(t * 20) * 7 * (1 - t); }); o.jolt = 0; await tween(200, t => { q.up = 1 - ease(t); q.alpha = .92 * (1 - t * .6); }); ghosts.splice(ghosts.indexOf(q), 1);
}
async function turn() {
  if (state !== 'aim' || TOUR.on) return; drag = null; sunShown = sunTo; look(); state = 'strike'; sun = sunShown; turns++; if (timed()) P.tips.shClock = 1; coachUp(); if (turns > 1) hint = Math.max(hint, turns > 2 ? 2 : 1); look(); const v = view; const vol = async L => { await Promise.all(L.map(async ([s, o, i], j) => { await wait(j * 170); await strike(s, o, i); })); };
  await vol(v.mine.flatMap(s => s.hits.map((h, i) => [s, h.o, i]))); const dead = list.filter(c => !c.mine && c.hp <= 0 && !c.gone); if (dead.length) { sfx('die'); for (const c of dead) { const [x, y, s] = at(c.x, c.d); c.quiet = 1; spray(x, y - size() * s * .3, FOE, 26); spray(x, y - size() * s * .2, '#ffffff', 8); } await tween(520, t => { for (const c of dead) { c.fade = 1 - t; c.sink = ease(t); } }); for (const c of dead) c.gone = true; list = list.filter(c => !c.gone); } if (les === 1 && !list.some(c => !c.mine)) return second(); look();
  await vol(view.theirs.flatMap(s => s.hits.map((h, i) => [s, h.o, i]))); if (hp <= 0) return over(false);
  if (!list.some(c => !c.mine)) return over(true);
  const mv = (les === 1 ? [] : walkFoes(list, sun, anyN)).map(([c, x0, d0]) => ({ c, x0, d0, x1: c.x, d1: c.d })); if (mv.some(m => m.x0 !== m.x1)) { sfx('walk', 3); for (const m of mv) { m.c.walk = 1; m.c.x = m.x0; m.c.d = m.d0; if (m.x1 !== m.x0) m.c.face = m.x1 < m.x0 ? 1 : -1; } await tween(620, t => { for (const m of mv) { m.c.x = lerp(m.x0, m.x1, ease(t)); m.c.d = lerp(m.d0, m.d1, ease(t)); } look(); }); for (const m of mv) m.c.walk = 0; }
  if (les === 2) les = 3; if (les === 3) { les = 0; hint = 1; P.tips.shTour = 1; } anchor(); faceUp(); state = 'aim'; look();
}
// ---- the first time: one foe that is easy to reach, then one whose shadow you have to step out of ----
function first(mine) {
  const c = being(mine, true, 0), v = lean(-.5), len = Math.hypot(v.x, v.d) * c.h, t = clampTo(.46 / len, .72, 1); c.x = -.36; c.d = 1.82; const f = being(P.run.shadow.foes[0], false, 0); f.x = Math.min(FIELD.x, c.x + v.x * c.h * t); f.d = Math.max(FIELD.d0, c.d + v.d * c.h * t); f.hp = f.max = f.shown = c.pow; les = 1; return [c, f];
}
async function second() {
  les = 2; const c = list.find(q => q.mine), f = being(P.run.shadow.foes[1] || P.run.shadow.foes[0], false, 1), v = lean(sun); await wait(260); f.hp = f.max = f.shown = c.pow * 2; for (const t of [.8, .7, .95, .6]) { f.x = clampTo(c.x - v.x * f.h * t, -FIELD.x, FIELD.x); f.d = clampTo(c.d - v.d * f.h * t, FIELD.d0, FIELD.d1); if (Math.hypot(f.x - c.x, (f.d - c.d) * .8) >= FIELD.gap && outcome([...list, f], sun).me) break; }
  await ART.load('b/' + f.beast).catch(() => { }); f.grow = calm() ? 1 : 0; f.quiet = 1; list.push(f); faceUp(); sfx('foley', 'whoosh', 0, .3); await tween(340, t => { f.grow = ease(t); }); f.quiet = 0; anchor();
  out2 = null; for (const r of [.3, .4, .48]) for (let i = 0; i < 16 && !out2; i++) { const x = c.ox + Math.cos(i * .3927) * r, d = c.od + Math.sin(i * .3927) * r; if (!clear(list, c, x, d)) continue; c.x = x; c.d = d; if (!outcome(list, sun).me) out2 = [x, d]; } c.x = c.ox; c.d = c.od; state = 'aim'; look(); // out2: the way out, for the finger to point
}
async function over(won) { P.tips.shTour = 1; les = 0;
  if (won) { // the eclipse ends, and the sun comes out over your beasts
    state = 'won'; view = null; tell(''); await wait(180); sfx('win'); for (const c of list) c.cheer = calm() ? 0 : 1; list.forEach((c, i) => setTimeout(() => { try { VOX.say(c.beast, 'call', 0, .6); } catch (e) { } }, 250 + i * 160)); const a0 = sunShown, t = tween(calm() ? 60 : 1300, q => { out = ease(q); sunShown = lerp(a0, 0, out); }), e = me;
    await Promise.all([t, CHEER.play({ title: 'The sun returns!', col: '#ffd774', y: sunAt(0)[1] / H, ty: .38, ms: 2300 / rate })]); if (e !== me) return; shadowDone(P, true); show(); return;
  }
  sfx('lose'); state = 'lost'; await tween(900, t => { dawn = t * .72; }); shadowDone(P, false); save(); shadowFoot();
}
const beastUnder = (X, Y) => list.filter(c => c.mine).map(c => { const [x, y, s] = at(c.x, c.d), z = size() * s, h = silOf(c.beast, true).tall * z; return [c, Math.hypot((X - x) / (z * .5), (Y - (y - h * .45)) / Math.max(24, h * .62))]; }).filter(p => p[1] < 1).sort((p, q) => p[1] - q[1])[0];
// ---- hands ----
function down(e) { if (state !== 'aim' || drag || TOUR.on) return; const [X, Y] = spot(e), [ox, oy, or] = sunAt(sunShown), n = Math.hypot(X - ox, Y - oy) < or ? null : beastUnder(X, Y); drag = n ? { c: n[0], x0: n[0].x, d0: n[0].d, sx: X, sy: Y } : { sx: X, sy: Y, a0: sunTo }; felt = 0; sfx('tap'); }
function move(e) { if (!drag) { cv.style.cursor = state === 'aim' ? 'grab' : 'default'; return; } cv.style.cursor = 'grabbing'; const [X, Y] = spot(e);
  if (drag.c) { const o = at(drag.x0, drag.d0), [x, d] = back2(o[0] + X - drag.sx, Math.max(edge() + 4, o[1] + Y - drag.sy)); slide(list, drag.c, x, d); look(); }
  else { const lo = Math.max(-1, sun - PULL), hi = Math.min(1, sun + PULL), a = drag.a0 + (X - drag.sx) / (W * .41), end = a <= lo || a >= hi; if (end && !drag.end) { sfx('tap'); navigator.vibrate && navigator.vibrate(8); } drag.end = end; sunTo = clampTo(a, lo, hi); } }
function up(e) { if (!drag) return; const d = drag; drag = null; if (d.c) sfx('walk', 1); faceUp(); look(); }
function key(e) { if (state !== 'aim' || drag || (e.target.closest && e.target.closest('button'))) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { sunTo = clampTo(sunTo + (e.key === 'ArrowLeft' ? -.04 : .04), Math.max(-1, sun - PULL), Math.min(1, sun + PULL)); e.preventDefault(); } else if (e.key === 'Enter' || e.key === ' ') { turn(); e.preventDefault(); } }
const spot = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
// ---- coming and going ----
function fit() { if (!cv || !cv.isConnected) return; W = cv.clientWidth; H = cv.clientHeight; K = PACE.sharp(); cv.width = W * K; cv.height = H * K; const f = $('#shFoot'); foot = f ? f.offsetHeight || 12 : 12; V = Math.max(H * .72, H - Math.max(0, foot - 14)); paintBack(); }
function frame(t, tok) {
  if (tok !== me || !cv.isConnected) return; if (!PACE.due(t, last, PACE.hand(t))) { requestAnimationFrame(q => frame(q, tok)); return; } let dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (stop > 0) { stop -= dt; dt = 0; } /* a blow is held for a moment */ T += dt; DT = dt; if (state === 'aim' && sunShown !== sunTo) { sunShown = calm() || Math.abs(sunTo - sunShown) < .0008 ? sunTo : sunShown + (sunTo - sunShown) * (1 - Math.exp(-dt * 26)); look(); } for (const w of [...tweens]) w.step(dt); clock(dt); shake *= Math.pow(.002, dt); hpShown += (hp - hpShown) * Math.min(1, dt * 9);
  for (const c of list) { c.shown += (c.hp - c.shown) * Math.min(1, dt * 9); c.flash = Math.max(0, (c.flash || 0) - dt * 4); } for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 500 * dt; } bits = bits.filter(b => b.t > 0); for (const p of pops) { p.t -= dt * speed(); p.y += p.vy * dt; } pops = pops.filter(p => p.t > 0);
  paintAll(); requestAnimationFrame(q => frame(q, tok));
}
async function mount(s) {
  const tok = me = {}, run = P.run; cv = $('#shCv'); g = cv.getContext('2d'); tweens.clear(); region = run.region; list = []; ghosts = []; bits = []; pops = []; drag = view = null; sun = sunShown = sunTo = shake = turns = out = stop = felt = les = 0; joinedYet = false; span = left = Math.round(SECONDS * levelOf(run).clock); HP = 40 + 10 * run.trinkets.filter(x => TRINKETS[x].m.hp).length; hp = hpShown = HP; dawn = 1; last = 0; state = 'load'; fit(); requestAnimationFrame(t => frame(t, tok));
  if (s.done) { state = 'lost'; dawn = .72; return; } const tips = P.tips.shade || 0; hint = tips < 4 ? 1 : 2; if (tips < 4) P.tips.shade = tips + 1;
  const r = rng32(s.seed); if (!P.tips.shTour) list = first(run.team[0].id); else run.team.forEach((t, i) => { const c = being(t.id, true, i); place(list, c, r); list.push(c); const id = s.foes[i]; if (id) { const f = being(id, false, i); place(list, f, r); list.push(f); } });
  await Promise.all(list.map(c => ART.load('b/' + c.beast).catch(() => { }))); if (tok !== me) return; faceUp(); for (const c of list) { c.grow = calm() ? 1 : 0; c.quiet = 1; } look(); await tween(450, t => { dawn = 1 - t; });
  if (!calm()) await Promise.all([...list].sort((p, q) => p.mine - q.mine || p.d - q.d).map(async (c, i) => { await wait(i * 90); if (tok !== me) return; sfx('foley', 'whoosh', 0, .25); await tween(300, t => { c.grow = t < .7 ? t / .7 * 1.1 : 1.1 - (t - .7) / .3 * .1; }); })); for (const c of list) c.quiet = 0; anchor(); state = 'aim'; look(); if (les === 1) teach();
}
addEventListener('resize', () => setTimeout(fit, 120));
return { set rate(v) { rate = v; }, mount, down, move, up, key, turn, teach, rules: { outcome, shadows, place, walkFoes, slide, being, FIELD, PULL, STEP }, get state() { return state; }, get left() { return left; }, set left(v) { left = v; }, get list() { return list; }, get hp() { return hp; }, sunAt, at, outcome, get sun() { return sun; }, set aim(a) { sunTo = sunShown = a; look(); }, PULL };
})();
function shadowFoot() {
  const s = P.run.shadow, F = $('#shFoot'); if (!F) return; F.innerHTML = s && s.done ? `<p>The dark had more teeth.</p><div class="chips"><span class="chip big s-hurt">${ico('heal')}-${s.lost}</span></div>${btn('shadowOn', 'Go on', 'big')}` : '<button id="shGo" class="btn big rest" data-a="shGo" disabled><b>Strike</b><small></small></button>';
}
function viewShadow() {
  const run = P.run; LIVE.on = false; app().className = 'skyRun'; app().innerHTML = `<div class="skyBox shBox"><canvas id="shCv" tabindex="0" role="application" aria-label="A shadow fight. Arrow keys drag the sun, Enter strikes. Your beasts' shadows bite whatever they touch."></canvas>
    <header class="hud"><div><b>The low sun</b></div><div class="hudR"><button class="orbBtn" data-a="shHelp" aria-label="What is everything?">${ico('help')}</button><button class="mini" data-a="menu">Menu</button></div></header><p id="shSay" role="status"></p><div id="shFoot"></div></div>`; shadowFoot(); SHADE.mount(run.shadow); save();
}
document.addEventListener('pointerdown', e => { if (e.target.id === 'shCv') { try { e.target.setPointerCapture(e.pointerId); } catch (x) { } SHADE.down(e); } }); document.addEventListener('pointermove', e => { if (e.target.id === 'shCv') SHADE.move(e); }); for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => { if (P && P.run && P.run.phase === 'shadow') SHADE.up(e); });
document.addEventListener('keydown', e => { if (P && P.run && P.run.phase === 'shadow' && !U.page && $('#modal').hidden) SHADE.key(e); });
