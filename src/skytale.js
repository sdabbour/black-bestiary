// What the stars show. A beast's outline is drawn as stars joined by lines, and it can move: that is how the old story is told, a piece at a time, after an Elder's own stars have been traced.
// The same outlines hang in the sky over your house for every Elder you have helped (yard.js). The words are in story.js.
const hexed = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
// what an outline alone would leave out: a stag's antlers, the Moth's body and feelers, and the eyes on its wings
const INSIDE = {
  'white-hart': { lines: [[[.375, .3], [.425, .26], [.452, .205], [.452, .165], [.425, .1], [.388, .022]], [[.442, .235], [.407, .15]], [[.42, .262], [.4, .165]], [[.395, .285], [.353, .182]], [[.425, .1], [.38, .055]], [[.365, .325], [.325, .24], [.294, .172]], [[.36, .328], [.302, .252]]], dots: [] },
  'wondrous-stag': { lines: [[[.35, .45], [.4, .41], [.455, .375], [.5, .32], [.52, .27], [.505, .205], [.483, .17], [.455, .07]], [[.505, .205], [.49, .105]], [[.483, .175], [.449, .142]], [[.48, .35], [.443, .226]], [[.41, .405], [.366, .263]], [[.3, .465], [.255, .38], [.229, .31]], [[.305, .46], [.27, .322]], [[.315, .455], [.3, .372]], [[.345, .445], [.318, .338]]], dots: [] },
  lampmoth: { lines: [[[.245, .145], [.37, .44], [.13, .285]], [[.37, .44], [.42, .56], [.48, .7], [.535, .86]]], dots: [[.26, .43], [.68, .37], [.25, .7], [.7, .67]] } };
const OUTLINE = {
  made: {}, waits: {},
  // the outline of a beast's picture as a ring of some forty points, each with what part of the body it belongs to
  load(id) {
    return this.waits[id] || (this.waits[id] = ART.load('b/' + id).then(im => {
      const n = 84, c = mkCanvas(n, n), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(im, 2, 2, n - 4, n - 4); const d = g.getImageData(0, 0, n, n).data, on = (x, y) => x >= 0 && y >= 0 && x < n && y < n && d[(y * n + x) * 4 + 3] > 120;
      // the largest single shape, so that loose sparks and drops are left out
      const lab = new Int32Array(n * n); let best = 0, top = 0, k = 0; for (let i = 0; i < n * n; i++) { if (lab[i] || !on(i % n, i / n | 0)) continue; k++; let m = 0; const q = [i]; lab[i] = k; while (q.length) { const j = q.pop(), x = j % n, y = j / n | 0; m++; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (on(x + a, y + b) && !lab[j + a + b * n]) { lab[j + a + b * n] = k; q.push(j + a + b * n); } } if (m > top) { top = m; best = k; } }
      const is = (x, y) => x >= 0 && y >= 0 && x < n && y < n && lab[y * n + x] === best, D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]; let s = lab.indexOf(best), x = s % n, y = s / n | 0, dir = 0; const x0 = x, y0 = y, L = [];
      for (let i = 0; i < 1400; i++) { L.push([x, y]); let f = -1; for (let j = 0; j < 8; j++) { const e = (dir + 6 + j) % 8; if (is(x + D[e][0], y + D[e][1])) { f = e; break; } } if (f < 0) break; dir = f; x += D[f][0]; y += D[f][1]; if (x === x0 && y === y0 && L.length > 4) break; }
      const m = L.length, soft = L.map((_, i) => [0, 1].map(a => (L[(i + m - 1) % m][a] + L[i][a] * 2 + L[(i + 1) % m][a]) / 4)), thin = e => { const keep = new Set([0, m >> 1]), cut = (a, b) => { let far = -1, w = e; const [ax, ay] = soft[a], [bx, by] = soft[b % m], l = Math.hypot(bx - ax, by - ay) || 1; for (let i = a + 1; i < b; i++) { const v = Math.abs((bx - ax) * (ay - soft[i][1]) - (ax - soft[i][0]) * (by - ay)) / l; if (v > w) { w = v; far = i; } } if (far > 0) { keep.add(far); cut(a, far); cut(far, b); } }; cut(0, m >> 1); cut(m >> 1, m); return [...keep].sort((a, b) => a - b); };
      let e = .7, K = thin(e); while (K.length > 44 && e < 5) K = thin(e += .15); const rig = ART.rig(id), ring = K.map((i, j) => { const u = (soft[i][0] - 1.5) / (n - 4), v = (soft[i][1] - 1.5) / (n - 4); return { u, v, w: rig.at(u, v), s: .7 + (j * .618 % 1) * .7 }; });
      const at = ([u, v]) => ({ u, v, w: rig.at(u, v), s: 1 }), in1 = INSIDE[id] || { lines: [], dots: [] }, inner = in1.lines.map(l => l.map(at)), dots = in1.dots.map(at), eye = rig.eyes[0] && { u: rig.eyes[0].u, v: rig.eyes[0].v, w: rig.at(rig.eyes[0].u, rig.eyes[0].v), s: 1.3 }, us = ring.map(p => p.u), vs = ring.map(p => p.v);
      return this.made[id] = { ring, inner, dots, eye, rig, c: hexed(mix(REGIONS[typeOf(id)].c, '#ffffff', .35)), mid: (Math.min(...us) + Math.max(...us)) / 2, foot: Math.max(...vs), tall: Math.max(...vs) - Math.min(...vs), wide: Math.max(...us) - Math.min(...us) };
    }));
  },
  // where a point is once the beast has moved. o: head, tail, wing, arm: how far each has turned
  turn(S, p, o) {
    let { u, v } = p; const R = S.rig, by = (k, piv, a) => { const t = p.w[k] * a; if (!t) return; const c = Math.cos(t), s = Math.sin(t), x = u - piv[0], y = v - piv[1]; u = piv[0] + x * c - y * s; v = piv[1] + x * s + y * c; };
    if (o.wing) { if (R.front) for (const k of [2, 3]) { const q = R.piv[k === 2 ? 'w0' : 'w1']; u = q[0] + (u - q[0]) * (1 - .62 * o.wing * p.w[k]); } else { by(2, R.piv.w0, o.wing * .5 * (R.ws[0] || 1)); by(3, R.piv.w1, o.wing * .5 * (R.ws[1] || 1)); } } if (o.tail) by(1, R.piv.tail, o.tail); if (o.arm) by(4, R.piv.arm, o.arm); if (o.head) by(0, R.piv.head, o.head); return [u, v];
  },
  // draws one. x, y: where its feet are, s: how tall it is, both in pixels. flip: looking right. a: how bright. part: how much of the line has been drawn, more: how much of what is inside it. t: the time, for the twinkling
  draw(g, id, x, y, s, o = {}) {
    const S = this.made[id], a = o.a ?? 1; if (!S || a <= .01) return null; const k = s / S.tall, f = o.flip ? -1 : 1, sy = o.sy || 1, rot = (o.rot || 0) * f, cr = Math.cos(rot), sr = Math.sin(rot), at = p => { const [u, v] = this.turn(S, p, o), X = (u - S.mid) * k * f, Y = (v - S.foot) * k * sy; return [x + X * cr - Y * sr, y + X * sr + Y * cr]; }, P0 = S.ring.map(at), n = P0.length, part = o.part ?? 1, more = o.more ?? (part >= 1 ? 1 : 0), some = l => l.slice(0, Math.max(1, Math.ceil(l.length * more))), m = part >= 1 ? n : Math.floor(part * n), w = Math.max(.8, Math.min(2.2, s / 120)), c = o.c || S.c;
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round'; if (part >= 1) { g.beginPath(); P0.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = c; g.globalAlpha = a * .1; g.fill(); }
    for (const [lw, al, col] of [[w * 3.4, .16, c], [w, .8, hexed(mix(c, '#ffffff', .4))]]) { g.globalAlpha = a * al; g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); for (let i = 0; i <= m; i++) { if (i === n + 1) break; const p = P0[i % n]; i ? g.lineTo(...p) : g.moveTo(...p); } if (more > 0) for (const l of S.inner) some(l).map(at).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }
    const t = o.t || 0, dot = (p, r, al) => { g.globalAlpha = a * al; g.drawImage(spark(c), p[0] - r * 3.4, p[1] - r * 3.4, r * 6.8, r * 6.8); g.globalAlpha = Math.min(1, a * al * 1.2); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(p[0], p[1], r * .55, 0, TAU); g.fill(); }; P0.forEach((p, i) => { if (i <= m) dot(p, w * 1.5 * S.ring[i].s, .7 + .3 * Math.sin(t * (1.4 + i % 4 * .4) + i * 2.1)); });
    if (more > 0) for (const l of S.inner) some(l).forEach(p => dot(at(p), w * 1.2, .8)); if (part >= 1) { S.dots.forEach((p, i) => dot(at(p), w * 2.1, .7 + .3 * Math.sin(t * 1.6 + i * 1.7))); }
    let eye = null; if (S.eye) { eye = at(S.eye); if (part >= 1) dot(eye, w * 2, 1); } g.restore(); return { eye, at: (u, v) => at({ u, v, w: S.rig.at(u, v) }), mouth: at({ u: S.rig.mouth[0], v: S.rig.mouth[1], w: S.rig.at(...S.rig.mouth) }), top: y - s * sy };
  }
};
const between = (t, a, b) => smooth(a, b, t), sway = (t, f, a = 1, p = 0) => Math.sin(t * f + p) * a;

// ---------- the pieces ----------
// Everything is measured in steps: 100 of them across, nought in the middle, and up from the ground. d: how long it lasts. who: whose outlines it needs. draw: b is the stage (SHOWN), t the seconds gone by.
const STAIRS = { x: -43, y: 5, n: 9, w: 6.9, h: 6.6 }, stairAt = q => { const p = Math.max(0, Math.min(1, q)) * STAIRS.n, i = Math.min(STAIRS.n - 1, Math.floor(p)), f = p - i; return [STAIRS.x + p * STAIRS.w + 2, STAIRS.y + (i + between(f, .15, .7)) * STAIRS.h + Math.sin(Math.min(1, f / .8) * Math.PI) * 1.1]; }, LAMP = [29, STAIRS.y + STAIRS.n * STAIRS.h], CROWD = [['furnace', -38, 34, 17], ['cauldron', -30, 14, 14], ['undertow', -38, 60, 10], ['briar', -16, 35, 12], ['vulture', -17, 58, 17], ['marrowmaw', 36, 33, 17], ['skybreaker', 14, 57, 17], ['pincer', 32, 13, 11], ['thousandcap', 11, 34, 13], ['nobody', 37, 60, 13]];
const PIECES_SHOWN = [
  { // they took turns. The first to go up is the one whose stars you have just traced
    d: 9.6, who: h => [h === LAST_ELDER ? 'crag' : h, ...['vulture', 'briar', 'undertow'].filter(x => x !== h).slice(0, 2)],
    draw(b, t, [A, B, C]) {
      const go = (id, t0, t1, first) => { const e = first ? between(t, .5, 1.6) : between(t, t0 - .5, t0), q = (t - t0) / (t1 - t0), [x, y] = stairAt(q), s = first ? lerp(64, 21, e) : 21, fly = ART.rig(id).wings || ART.rig(id).float, off = between(t, t1 + .25, t1 + .9), hop = q > 0 && q < 1; if (off >= 1 || t < t0 - .6) return; const r = b.fig(id, first ? lerp(0, x, e) : x, (first ? lerp(12, y, e) : y) + (fly && hop ? 2.5 : 0), s, { a: (first ? 1 : e) * (1 - off), flip: !first || e > .4, wing: fly ? sway(t, 9, .5) : 0, arm: hop ? sway(q * STAIRS.n * TAU, 1, .32) : 0, head: hop ? -.12 : -.3 * between(t, t1, t1 + .3), rot: hop && !fly ? sway(q * STAIRS.n * TAU, 1, .05) : 0 }); if (r && e >= 1 && t < t1 + .2) b.glow(...r.mouth, 7, '#ffe9a8', .9); };
      b.sky(between(t, 4.1, 5.2) * (1 - between(t, 5.4, 5.9) * .7) + between(t, 6.7, 7.2) * .7 * (1 - between(t, 7.4, 7.7) * .7) + between(t, 8.5, 8.9) * .5, LAMP); b.stairs(between(t, .7, 1.7)); const lit = Math.max(between(t, 4, 4.3) * (1 - between(t, 5.4, 5.9)), between(t, 6.6, 6.8) * (1 - between(t, 7.4, 7.7)), between(t, 8.4, 8.6)); b.lamp(...LAMP, lit, between(t, 1.2, 1.8));
      go(A, 1.7, 4, true); go(B, 5.4, 6.6); go(C, 7.4, 8.4); b.once(t, 4, () => { SND.great(); b.burst(...LAMP); }); b.once(t, 6.6, () => { SND.star(8); b.burst(...LAMP, .6); }); b.once(t, 8.4, () => { SND.star(11); b.burst(...LAMP, .8); }); for (let i = 0; i < STAIRS.n; i++) b.once(t, 1.7 + i * .255, () => SND.star(i));
    }
  },
  { // it did not want to go
    d: 8, who: () => [LAST_ELDER],
    draw(b, t, [M]) {
      const L = [6, 58], path = [[0, 26, 60], [1.2, 24, 60], [2.6, -10, 66], [3.2, -8, 60], [4.2, -28, 34], [4.8, -29, 33], [5.9, -8, 58], [6.7, -9, 57], [8, -40, 20]], i = Math.max(0, path.findIndex(p => p[0] > t) - 1), p = path[i], n = path[i + 1] || p, e = between(t, p[0], n[0]), x = lerp(p[1], n[1], e), y = lerp(p[2], n[2], e) + sway(t, 2.6, 1.4), back = t > 4.4 && t < 6.6 || t < 1.9 && t > 0;
      b.sky(1, L); b.lamp(...L, 1, 1, true); const r = b.fig(M, x, y - 9, 22, { a: 1 - between(t, 7.2, 8), wing: .35 + sway(t, 8.5, .35), rot: back ? -.12 : .16 }); if (r && Math.hypot(x - L[0], y - L[1]) < 26) b.glow(...b.at(x, y), 9, '#ffe9a8', .35); b.once(t, .3, () => SND.strange()); b.once(t, 4.5, () => SND.star(3)); b.once(t, 5.9, () => SND.star(7));
    }
  },
  { // it ate the lamp, and every star went out
    d: 8.4, who: () => [LAST_ELDER],
    draw(b, t, [M]) {
      const L = [0, 52], eat = between(t, 1.6, 3), out = between(t, 2.8, 5.2), off = between(t, 5.6, 8), x = lerp(lerp(13, 1, between(t, .2, 1.3)), 62, off * off), y = lerp(L[1] + 4, 22, off) + sway(t, 2.6, 1.2) * (1 - eat * .6);
      b.sky(1 - out, L, true); b.lamp(...L, 1 - eat, 1 - off * .5, true); const r = b.fig(M, x, y - 13, 28, { wing: lerp(.3 + sway(t, 8, .3), 1.05, between(t, 1.1, 1.8) * (1 - between(t, 4.8, 5.6))) + (t > 5.4 ? sway(t, 9, .3) : 0), rot: off * .2 }); b.glow(...b.at(x, y - 3), 10 + sway(t, 3, 1), '#ffd98a', eat * .85); b.glow(...b.at(x, y - 3), 26, '#ffcf7a', eat * .3);
      b.once(t, 1.7, () => SND.star(10)); b.once(t, 2.9, () => SND.nap()); b.once(t, 5.6, () => SND.strange());
    }
  },
  { // they could not agree, and went home one by one. The Crag stayed on the stairs
    d: 9.6, who: () => [...CROWD.map(c => c[0]), 'crag'],
    draw(b, t, ids) {
      b.sky(0, [0, 70]); b.lamp(1, 74, 0, between(t, 0, .8), true); CROWD.forEach(([id, x, y, s], i) => { const t0 = .3 + i * .16, a = between(t, t0, t0 + .5), g0 = 4.3 + (i * .618 % 1) * 2.1, off = between(t, g0, g0 + 1.8), side = x < 0 ? -1 : 1, say = between(t, 1.9, 2.1) * (1 - between(t, 3.9, 4.2)) * Math.max(0, sway(t, 5.2, 1, i * 1.9)); b.fig(id, x + side * off * 46, y - off * 4, s * (1 - off * .2), { a: a * (1 - off), flip: off > .02 ? side > 0 : side < 0, head: -.35 * say, arm: off > 0 && off < 1 ? sway(t, 9, .35, i) : -.2 * say, wing: .3 * say + (off > 0 ? sway(t, 8, .3) : 0) }); b.once(t, 2 + i * .19, () => i % 3 || SND.star(i, true)); b.once(t, g0, () => i % 2 || SND.star(9 - i, true)); });
      const c = between(t, 5.2, 6.4), up = between(t, 7.4, 8.2); b.stairs(c, .5); b.fig('crag', lerp(1, -30, c), lerp(9, 5, c), lerp(15, 19, c), { a: between(t, 1.4, 2), flip: true, sy: lerp(1, .84, between(t, 6.4, 7)), head: -.4 * up });
    }
  },
  { // where it is now
    d: 7.6, who: () => [LAST_ELDER, 'nobody'],
    draw(b, t, [M, C]) {
      b.sky(0, [0, 50]); [[31, 1, .09], [24, -1, .13], [17.5, 1, .2]].forEach(([r, d, v], i) => b.ring(0, 51, r, t * v * d, 22 - i * 4, between(t, .2 + i * .35, 1.1 + i * .35))); const a = between(t, 1.6, 2.6), g = 1 + sway(t, 2, .12); b.fig(M, 0, 42 + sway(t, 1.6, .8), 17, { a, wing: .95 + sway(t, 1.6, .06) }); b.glow(...b.at(0, 49), 9 * g, '#ffd98a', a * .8); b.glow(...b.at(0, 49), 30 * g, '#ffcf7a', a * .26);
      b.fig(C, 0, 1, 20, { a: between(t, 2.8, 3.6), sy: lerp(1, .86, between(t, 4.4, 5)), tail: sway(t, 1.7, .22), head: -.3 * between(t, 5.2, 5.7) * (1 - between(t, 6.6, 7)), flip: t > 5 }); b.once(t, .3, () => SND.strange()); b.once(t, 3, () => VOX.say(C, 'call', 0, .5));
    }
  }
];
// the end of it: the Moth goes up, and is the light
const LAST_SHOWN = {
  d: 15, who: () => ELDER_IDS.slice(), says: [[0, 0], [3.6, 1], [8.6, 2]],
  draw(b, t) {
    const q = (t - 1.6) / 6.6, [x, y] = stairAt(q), hop = q > 0 && q < 1, open = between(t, 9.2, 10), up = between(t, 8.3, 9.2), mx = lerp(x + 3, LAMP[0], up), my = lerp(y + 12, LAMP[1] + 4, up);
    b.sky(between(t, 9.8, 12), LAMP); b.stairs(between(t, 0, 1.2) * (1 - between(t, 12.4, 13.4) * .7)); b.lamp(...LAMP, 0, between(t, .8, 1.6) * (1 - open)); b.fig('crag', x - between(t, 8.4, 9) * 7, y, 22, { flip: true, a: between(t, .6, 1.4), arm: hop ? sway(q * STAIRS.n * TAU, 1, .35) : 0, head: hop ? -.12 : -.45 * up }); const wide1 = between(t, 9.4, 11.4), moth = () => b.fig(LAST_ELDER, mx, my - 4 - wide1 * 6 + sway(t, 2, .5), 15 + wide1 * 13, { c: open > .5 ? '#fff4d8' : null, a: between(t, .9, 1.7), wing: lerp(.95 + (hop ? sway(t, 6, .06) : 0), sway(t, 2.2, .1), open) }); if (open <= 0) moth();
    b.glow(...b.at(mx, my + 3), 9 + open * 24 - wide1 * 12, '#ffe2a0', (.75 + open * .25 - wide1 * .3) * between(t, .9, 1.7)); b.glow(...b.at(mx, my + 3), 26 + open * 90, '#ffd98a', .24 + open * .42 - wide1 * .2); if (open > 0) moth();
    // and all twelve of them are up there
    ELDER_IDS.filter(e => e !== LAST_ELDER).forEach((id, i) => { const a = between(t, 10.6 + i * .22, 11.5 + i * .22), [X, Y] = [[-39, 93], [-20, 97], [1, 95], [-31, 75], [-11, 77], [21, 100], [40, 98], [-38, 55], [8, 26], [27, 20], [38, 38]][i]; if (a > 0) b.fig(id, X, Y - 6, 12, { a: a * .9, part: a, tail: sway(t, 1.3, .1, i) }); b.once(t, 10.6 + i * .22, () => SND.star(i)); });
    for (let i = 0; i < STAIRS.n; i++) b.once(t, 1.7 + i * .73, () => SND.star(i, true)); b.once(t, 9.7, () => { SND.great(); b.burst(...LAMP, 2); VOX.say(LAST_ELDER, 'call'); });
  }
};

// ---------- showing one ----------
const SHOWN = {
  on: false, tok: null, rate: 1,
  // k: which piece, or 'last'. from: the Elder that has just been traced. Settles when it is over; a touch goes on
  async play(k, from) {
    const S = k.draw ? k /* a scene of its own (fusing.js) */ : k === 'last' ? LAST_SHOWN : PIECES_SHOWN[k], ids = S.who(from || 'vulture'), me = this.tok = {}, says = k.draw ? [[0, '']] : k === 'last' ? S.says.map(([t, i]) => [t, LAST_TOLD[i]]) : [[0, PIECES_TOLD[k]]]; await Promise.all(ids.map(i => OUTLINE.load(i).catch(() => null))); if (this.tok !== me) return;
    const e = document.createElement('div'); e.className = 'startale'; e.setAttribute('role', 'dialog'); e.innerHTML = `<canvas></canvas><p aria-live="polite"></p>${S.html || ''}<small>Tap to go on</small>`; document.body.append(e); this.on = true; const cv = $('canvas', e), p = $('p', e); Object.assign(this, { el: e, cv, g: cv.getContext('2d'), did: new Set(), bits: [], T: 0 }); void e.offsetWidth; e.classList.add('in');
    const still = calm(); let said = -1; await new Promise(ok => {
      const t0 = performance.now(); let was = t0, over = false; const end = () => { if (over) return; over = true; e.removeEventListener('pointerdown', tap); removeEventListener('keydown', key, true); ok(); }, go = () => { if (performance.now() - t0 < 450) return; if (S.skip > this.T && !still) this.T = S.skip; /* first to the part worth seeing */ else end(); }, tap = ev => { ev.preventDefault(); ev.stopPropagation(); go(); }, key = ev => { if (![' ', 'Enter', 'Escape'].includes(ev.key)) return; ev.preventDefault(); ev.stopImmediatePropagation(); go(); }; this.end = end; e.addEventListener('pointerdown', tap); addEventListener('keydown', key, true); for (const n of ['pointerup', 'click']) e.addEventListener(n, ev => { ev.preventDefault(); ev.stopPropagation(); });
      const frame = () => { if (over || !e.isConnected) return end(); const now = performance.now(), dt = Math.min(.06, (now - was) / 1000) * this.rate; was = now; if (!document.hidden) this.T = still ? S.still || S.d * .8 : this.T + dt * (S.fast ? 1.6 : 1); this.dt = dt; const n = says.filter(s => s[0] <= this.T).length - 1; if (n !== said) { said = n; p.textContent = says[n][1]; kick(p, 'fresh2', 900); } this.clear(); try { S.draw(this, this.T, ids); } catch (x) { console.error(x); return end(); } this.spray(dt); if (this.T > S.d) e.classList.add('done'); if (this.T > S.d + (still || S.stay ? 1e9 : 3.4)) return end(); requestAnimationFrame(frame); }; frame();
    });
    e.classList.remove('in'); e.classList.add('off'); setTimeout(() => e.remove(), 480); this.on = false; this.end = null; await wait(260);
  },
  stop() { if (this.end) this.end(); },
  clear() { const { cv, g } = this, W = this.W = cv.clientWidth, H = this.H = cv.clientHeight, d = PACE.sharp(); if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); this.U = Math.min(W / 100, H * .66 / 100); this.V = Math.min(1.42, H * .62 / 100 / this.U); /* on an upright phone there is more room upwards than across */ this.big = Math.min(1.34, this.V); this.oy = H * .72; },
  at(x, y) { return [this.W / 2 + x * this.U, this.oy - y * this.U * this.V]; },
  once(t, at, f) { const k = at.toFixed(3) + f; if (t >= at && !this.did.has(k)) { this.did.add(k); if (t - at < .4 && !calm()) f(); } },
  fig(id, x, y, s, o) { return OUTLINE.draw(this.g, id, ...this.at(x, y), s * this.U * this.big, { t: this.T, ...o }); },
  glow(x, y, r, c, a) { if (a <= 0) return; const g = this.g, s = r * this.U; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(spark(c), x - s, y - s, s * 2, s * 2); g.restore(); },
  // the stars of the whole sky. k: how many of them are lit, spreading out from a point (or, going out, starting from there)
  sky(k, from, out) { const { g, W, H, T } = this, [fx, fy] = this.at(...from), far = Math.hypot(W, H) * .75; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 190; i++) { const x = (Math.sin(i * 91.7) * 43758.5 % 1 + 1) % 1 * W, y = ((Math.sin(i * 47.3 + 2) * 24634.6 % 1 + 1) % 1) ** 1.15 * H * .82, d = Math.hypot(x - fx, y - fy) / far, a = out ? between(d, (1 - k) * 1.3 - .16, (1 - k) * 1.3) : 1 - between(d, k * 1.3 - .16, k * 1.3 + .001); if (a <= .01 || k <= 0) continue; const r = .7 + (i % 7 === 0 ? 1.5 : i % 3 * .35); g.globalAlpha = a * (.55 + .35 * Math.sin(T * (1 + i % 4 * .5) + i)); if (r > 1.6) g.drawImage(spark(i % 2 ? '#cfe0ff' : '#ffe9c8'), x - r * 4, y - r * 4, r * 8, r * 8); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.restore(); },
  joined(P, a, c = '#cfd8ff') { const g = this.g; g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; for (const [w, k] of [[4, .12], [1.3, .7]]) { g.globalAlpha = a * k; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); } P.forEach((p, i) => { const r = i % 2 ? 4 : 6; g.globalAlpha = a * (.65 + .3 * Math.sin(this.T * 1.7 + i * 2)); g.drawImage(spark(c), p[0] - r, p[1] - r, r * 2, r * 2); }); g.restore(); },
  stairs(k, a = 1) { if (k <= 0) return; const P = [this.at(STAIRS.x, STAIRS.y)]; for (let i = 0; i < STAIRS.n; i++) { P.push(this.at(STAIRS.x + i * STAIRS.w, STAIRS.y + (i + 1) * STAIRS.h), this.at(STAIRS.x + (i + 1) * STAIRS.w, STAIRS.y + (i + 1) * STAIRS.h)); } P.push(this.at(41, LAMP[1])); this.joined(P.slice(0, Math.max(2, Math.ceil(P.length * k))), a * Math.min(1, k * 2)); },
  // the lamp on its post, or hung in the air
  lamp(x, y, lit, a = 1, hung = false) { if (a <= 0) return; const P = [[-2.6, 5], [-2, 1.6], [2, 1.6], [2.6, 5], [0, 8], [-2.6, 5], [2.6, 5]].map(([u, v]) => { const [X, Y] = this.at(x, y); return [X + u * this.U * 1.35, Y - (v + 1) * this.U * 1.35]; }); if (lit > 0) { const f = 1 + sway(this.T, 7, .04) + sway(this.T, 11, .03); const [X, Y] = this.at(x, y), at = [X, Y - 4.6 * this.U * 1.35]; this.glow(...at, 34 * f, '#ffd98a', lit * .42 * a); this.glow(...at, 12 * f, '#fff3cf', lit * .95 * a); } this.joined(P, a, lit > .5 ? '#ffe9b8' : '#aab4e0'); if (!hung) { const [X, Y] = this.at(x, y); this.joined([[X, Y], [X, Y - 3.5 * this.U]], a); } },
  ring(x, y, r, turn, n, k) { if (k <= 0) return; const P = Array.from({ length: Math.ceil(n * k) + 1 }, (_, i) => { const a = turn - Math.PI / 2 + i / n * TAU, [X, Y] = this.at(x, y), R = r * this.U * Math.min(1.45, this.big * 1.1); return [X + Math.cos(a) * R, Y - Math.sin(a) * R]; }); this.joined(P, .85 * k, '#d9c6ff'); },
  burst(x, y, k = 1) { const [X, Y] = this.at(x, y + 4); for (let i = 0; i < 44 * k; i++) { const a = Math.random() * TAU, v = (20 + Math.random() * 120) * k * this.U / 4; this.bits.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: .7 + Math.random() * .8 }); } this.bits.push({ x: X, y: Y, vx: 0, vy: 0, t: 1, wave: 60 * k }); },
  spray(dt) { const g = this.g; g.save(); g.globalCompositeOperation = 'lighter'; for (const b of this.bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .985; b.vy *= .985; if (b.t <= 0) continue; if (b.wave) { g.globalAlpha = b.t * .6; g.strokeStyle = '#fff0c8'; g.lineWidth = 2 + b.t * 5; g.beginPath(); g.arc(b.x, b.y, (1 - b.t) * b.wave * this.U, 0, TAU); g.stroke(); continue; } g.globalAlpha = Math.min(1, b.t * 1.4); g.drawImage(spark('#ffe2a0'), b.x - 4, b.y - 4, 8, 8); } g.restore(); this.bits = this.bits.filter(b => b.t > 0); }
};
// a piece that is due is shown once; closing the game in the middle of it means it is shown again at home
async function tellDue(from) { const k = duePiece(P); if (k < 0) return false; await SHOWN.play(k, from); if (P && duePiece(P) === k) { P.story.told = k + 1; save(); } return true; }

// ---------- what an Elder does, seen in the fight ----------
// what is said when it comes: what it is doing here, or, once you have helped it, that it knows you
const elderSays = id => isHelped(P, id) ? FRIEND : TROUBLE[id].why, friendly = run => !!(run && run.node && run.node.friend);
// what its land looks like once it has stopped: night, for the ones who were keeping it away
const lookAfter = id => (NIGHT_OF[ELDERS[id].region] || id) === id ? 'night' : 'day';
MOVE.nod = [1900, .5, [[0, REST], [.18, { sy: 1.03, head: -.2 }], [.42, { sy: .84, head: .72, rot: .08, arm: .5, lean: .1, eye: .8 }], [.68, { sy: .84, head: .74, rot: .08, arm: .5, lean: .1, eye: 1 }], [1, REST]]]; // a bow, and up again
MOVE.sag = [1700, .72, [[0, REST], [.2, { sy: .92, head: .4, wing: .2, tail: .3 }], [.5, { sy: .83, head: .66, arm: .3, wing: .42, lean: -.05, eye: .7 }], [.62, { sy: .85, head: .58, eye: .3 }], [.76, { sy: 1.09, head: -.42, jaw: 1.1, arm: -.4, wing: -.42, glow: 1.5 }], [.88, { sy: 1.05, head: -.32, jaw: .9, glow: 1 }], [1, REST]]];
// halfway through: it tires, and whatever it is holding up slips for a moment. Then it heaves it back
async function slips(to) {
  const f = P.run.battle.foes[to], st = $('.stage'), T = TROUBLE[f.id], q = S.fast ? .6 : 1, a = LIVE.on && $('.battle.live') && LIVE.foe(to); if (!T || !st) return; const w = document.createElement('i'), line = document.createElement('p'), look = lookAfter(f.id); w.className = 'glimpse'; w.style.backgroundImage = `url(${scene(P.run.region, look)})`; for (const k of ['backgroundSize', 'backgroundPosition']) w.style[k] = st.style[k]; const far = $('.far', st); far ? far.after(w) : st.prepend(w); if (a) LIVE.backs = [...LIVE.backs, w]; await ART.load('p/' + placeName(P.run.region, look) + (wide() ? '-wide' : '')).catch(() => { });
  if (a) { LIVE.lookAt(a, 1.12, 16); LIVE.play(a, 'sag'); VOX.say(f.id, 'hurt', LIVE.ear(a), .5); } SND.strange(); line.className = 'midSay'; line.setAttribute('role', 'status'); line.textContent = T.mid; app().append(line); void w.offsetWidth; w.classList.add('in'); app().classList.add('slipping'); await wait(1250 * q);
  w.classList.remove('in');  SND.sig(beast(f.id).runes[0]); if (a) { VOX.say(f.id, 'roar', LIVE.ear(a), .8); LIVE.bellow(a, 4, RUNES[beast(f.id).runes[0]].c); LIVE.jolt(1); } kick(st, 'quake', 600); await wait(1150 * q); if (a) LIVE.easy(26); line.classList.add('off'); app().classList.remove('slipping'); await wait(240 * q); setTimeout(() => line.remove(), 200); setTimeout(() => { w.remove(); LIVE.backs = LIVE.backs.filter(e => e !== w); }, 500);
}
// its stars are traced: the light it was holding up goes, the real ones come out, and the lines you have just drawn tell what happened long ago
async function letGo(K, me) {
  const id = K.s.id, last = id === LAST_ELDER, name = placeName(P.run.region, false) + (wide() ? '-wide' : ''), e = document.createElement('i'), p = document.createElement('p'), here = () => K.tok === me && K.cv.isConnected; e.className = 'skyNew'; await ART.load('p/' + name).catch(() => { }); if (!here()) return; e.style.backgroundImage = `url(${ART.url('p/' + name)})`; K.cv.before(e); void e.offsetWidth; e.classList.add('in'); SND.great(); await K.ease(1500, t => { K.clear = t; }, me); if (!here()) return;
  if (!last) { p.className = 'letGo'; p.setAttribute('role', 'status'); p.textContent = TROUBLE[id].after; K.cv.after(p); await touched(3600); p.classList.add('off'); setTimeout(() => p.remove(), 400); }
  while (here() && await tellDue(id)) ; if (here() && last) await SHOWN.play('last');
}
// a while, or until a finger comes down
const touched = ms => new Promise(ok => { const t0 = performance.now(), end = () => { clearTimeout(t); removeEventListener('pointerdown', tap, true); removeEventListener('keydown', tap, true); ok(); }, tap = () => performance.now() - t0 > 500 && end(), t = setTimeout(end, ms * (S.fast ? .7 : 1)); addEventListener('pointerdown', tap, true); addEventListener('keydown', tap, true); });
// what is wrong in a land you could go to next, said on its door
const wrongIn = r => { const e = P.run && P.run.wait && P.run.wait[r]; return e && !isHelped(P, e) ? TROUBLE[e].wrong : ''; };
// the pieces seen so far, to see again (Collection, Elders)
const piecesRow = () => { const n = P.story ? P.story.told : 0, end = isHelped(P, LAST_ELDER); return n || end ? `<div class="pieces"><h2>What the stars have shown you <small>${n + (end ? 1 : 0)} of ${PIECE_AT.length + 1}</small></h2>${PIECES_TOLD.slice(0, n).map((t, i) => `<button data-a="piece:${i}">${ico('fresh')}<span>${t}</span></button>`).join('')}${end ? `<button data-a="piece:last">${ico('fresh')}<span>${LAST_TOLD[0]}</span></button>` : ''}</div>` : `<p class="dim">${helpedN(P)} of ${ELDER_IDS.length} helped. When an Elder's stars are back, they sometimes show what happened here long ago.</p>`; };
