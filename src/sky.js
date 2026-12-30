// The sky after a fight: the beast's light goes up and becomes stars. Trace them all with one thread before the clock runs out, and it is yours.
const SKY = {
  cv: null, z: null, path: [], state: 'off', rate: 1,
  async mount(s) {
    const cv = this.cv = $('#skyCv'), me = this.tok = {}, run = P.run, B = beast(s.id); Object.assign(this, { s, B, state: 'load', z: null, path: [], held: false, t: 0, left: s.left ?? 1, going: (P.tips.sky || 0) > 0, /* only the very first time does the clock wait for a finger */ rise: 0, dawn: 0, glow: 0, stuck: 0, bad: {}, bits: [], show: 0, fall: 0, gone: 0, hint: '', last: 0, ground: s.from !== 'sky' });
    this.R = STAR_RULES[B.rarity]; this.col = RUNES[B.runes[0]].c; this.lock = 1; this.size(); requestAnimationFrame(t => this.frame(t, me)); if (s.done) { this.state = s.done; this.show = this.fall = 1; if (s.done === 'lost') this.gone = 1; }
    let img; try { img = this.img = await ART.load('b/' + s.id); } catch (e) { return; } if (this.tok !== me || s.done) return;
    const n = 64, c = mkCanvas(n, n), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(img, 0, 0, n, n); let d = q.getImageData(0, 0, n, n).data, D = []; for (let i = 0; i < n * n; i++) if (d[i * 4 + 3] > 215) D.push({ x: i % n / n, y: Math.floor(i / n) / n });
    const xs = D.map(p => p.x), ys = D.map(p => p.y), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, k = Math.max(w, h); this.box = { x0, y0, k, w: w / k, h: h / k };
    const r = rng32(s.seed), dots = D.map(p => ({ x: (p.x - x0) / k, y: (p.y - y0) / k })); this.z = makeStars(dots, this.R, r, 90) || makeStars(dots, { ...this.R, runes: 0 }, r, 400); if (!this.z) { this.finish(true); return; }
    const z = this.z; this.path = z.answer.slice(0, 1 + Math.ceil((s.lit || 0) * z.S.length * .08)); this.lock = this.path.length; this.runes = z.order.map((_, i) => B.elder ? P.names[s.id].runes[i] : B.runes[i % B.runes.length]); this.size(); SND.strange(); this.state = 'rise';
    const tips = P.tips.sky || 0; if (tips < 3) { P.tips.sky = tips + 1; this.hint = z.order.length ? 'One thread through every star, and the runes in order.' : 'Light every star with one thread.'; } this.tell(this.hint);
  },
  size() {
    const cv = this.cv; if (!cv) return; const W = this.W = cv.clientWidth, H = this.H = cv.clientHeight, d = PACE.sharp(); cv.width = W * d; cv.height = H * d; this.d = d; const low = this.low = H < 500, b = this.box || { w: 1, h: .7 }, foot = low ? 58 : 104;
    const top = low ? 62 : 132, bw = Math.min(W - (low ? 300 : 72), 720), bh = H * (low ? .86 : .69) - top - (low ? 20 : 0), k = this.k = Math.min(bw / b.w, bh / b.h); this.ox = (W - k * b.w) / 2; this.oy = top + (bh - k * b.h) * .5; const under = $('#skyFoot') && parseFloat(getComputedStyle($('#skyFoot')).paddingBottom) || 12; /* the beast lands just above its own name, however far that is lifted */ this.gy = low ? H - 26 : H - foot - 30 - Math.max(0, under - 34); this.land = low ? H - 128 : H - under - (P.run.team.length >= TEAM_MAX ? 272 : 224); this.big = Math.min(W * .44, H * (low ? .4 : .27)) * (this.B && this.B.elder ? 1.35 : 1);
    if (this.z) { let m = 1; this.z.S.forEach((a, i) => this.z.S.forEach((c, j) => { if (j > i) m = Math.min(m, Math.sqrt(dist2(a, c))); })); this.reach = Math.max(17, Math.min(32, m * k * .46)); }
  },
  at(i) { const p = this.z.S[i]; return [this.ox + p.x * this.k, this.oy + p.y * this.k]; },
  tell(t) { const e = $('#skySay'); if (e && e.textContent !== t) { e.textContent = t; } },
  begin() { this.rise = 1; this.state = 'play'; if (!P.tips.skT) { P.tips.skT = 1; this.teach(); } },
  // what everything up here is, one thing at a time. The clock waits meanwhile
  teach() {
    if (this.state !== 'play') return; const z = this.z, timed = !S.unhurried, box = (x, y, r, h = r) => () => ({ getBoundingClientRect: () => { const c = this.cv.getBoundingClientRect(); return { left: c.left + x - r, right: c.left + x + r, top: c.top + y - h, bottom: c.top + y + h, width: r * 2, height: h * 2 }; } }), at = z.S.map((_, i) => this.at(i)), xs = at.map(p => p[0]), ys = at.map(p => p[1]), mid = a => (Math.min(...a) + Math.max(...a)) / 2, half = a => (Math.max(...a) - Math.min(...a)) / 2 + 20, me = this.path[this.path.length - 1], nx = z.order.find(s => !this.path.includes(s)), n = z.order.length, who = esc(beast(this.s.id).name);
    return TOUR.run([
      { at: box(mid(xs), mid(ys), half(xs), half(ys)), n: 'Its stars', t: `Touch every star with one thread, and ${known(this.s.id) ? who : 'this beast'} is yours.` },
      { at: box(...at[me], 24), round: 1, n: this.lock > 1 ? 'Go on from here' : 'Start here', t: `${this.lock > 1 ? 'You hit its weak spot in the fight, so the first stars are done. ' : ''}Put a finger on this star and slide along the dotted lines. You can touch each star only once. Slide back to undo.` },
      nx !== undefined && { at: box(...at[nx], 24), round: 1, n: 'Rune stars', t: n > 1 ? 'These have to be touched in order. This one is next.' : 'Its rune is one of the stars too.' },
      n > 1 && { at: box(this.low ? 40 + (n - 1) * 19 : this.W / 2, this.low ? 78 : 131, (n - 1) * 19 + 18, 17), n: 'The order', t: 'The runes, from first to last. Each one fills in as your thread reaches it.' },
      timed && { at: box(this.W / 2, this.low ? 34 : 85, 30), round: 1, n: 'The clock', t: 'When it reaches 0, the beast slips away. It waits while you read this.' },
      { at: '#skyFoot .row', n: 'Stuck?', t: 'Step back takes the thread back one star. Let it go leaves the beast here and moves on.' }
    ]);
  },
  // ---- moving along the thread ----
  open(t) { return mayStep(this.z, this.path, t); },
  step(t) {
    const p = this.path, z = this.z; if (this.state !== 'play') return false; const at = p.indexOf(t);
    if (at >= 0) { if (at === p.length - 1) return true; const to = Math.max(at + 1, this.lock); if (to === p.length) return false; this.path = p.slice(0, to); this.stuck = 0; SND.star(this.path.length - 1, true); return true; }
    if (!this.open(t)) { this.bad[t] = .45; return false; }
    this.going = true; p.push(t); SND.star(p.length - 1); const [x, y] = this.at(t); this.spray(x, y, this.col, 7); if (this.hint) { this.hint = ''; this.tell(''); } this.stuck = 0;
    if (p.length === z.S.length) this.finish(true); else if (!z.L[t].some(q => this.open(q))) { this.stuck = 1; SND.blocked(); if ((P.tips.back || 0) < 3) { P.tips.back = (P.tips.back || 0) + 1; this.hint = 'No way on. Slide back along the thread.'; this.tell(this.hint); } } return true;
  },
  back() { if (this.state === 'play' && this.path.length > this.lock) this.step(this.path[this.path.length - 2]); },
  hit(x, y) { let b = -1, l = this.reach * 1.25; this.z.S.forEach((_, i) => { const [a, c] = this.at(i), q = Math.hypot(a - x, c - y); if (q < l) { l = q; b = i; } }); return b; },
  down(e) { if (this.state === 'rise') this.begin(); if (this.state !== 'play' || TOUR.on) return; const r = this.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, i = this.hit(x, y); this.held = [x, y]; this.on = -1; if (i >= 0) { this.on = i; this.step(i); } },
  move(e) { if (!this.held || this.state !== 'play') return; const r = this.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, [a, b] = this.held, n = Math.ceil(Math.hypot(x - a, y - b) / 9); for (let i = 1; i <= n && this.state === 'play'; i++) { const q = this.hit(a + (x - a) * i / n, b + (y - b) * i / n); if (q === this.on) continue; this.on = q; if (q < 0) continue; const p = this.path; if (p.includes(q) ? q === p[p.length - 2] : true) this.step(q); } this.held = [x, y]; },
  key(e) { if (this.state !== 'play' || !this.cv.isConnected) return; const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (e.key === 'Backspace') { this.back(); e.preventDefault(); } if (!D) return; e.preventDefault(); const me = this.path[this.path.length - 1], [x, y] = this.at(me); let b = -1, top = .35; for (const t of this.z.L[me]) { if (!this.open(t)) continue; const [a, c] = this.at(t), l = Math.hypot(a - x, c - y), v = ((a - x) * D[0] + (c - y) * D[1]) / l; if (v > top) { top = v; b = t; } } if (b >= 0) this.step(b); },
  // ---- how it ends ----
  async finish(won) {
    const me = this.tok, s = this.s; this.state = won ? 'won' : 'lost'; this.held = false; this.tell(''); $('#skyFoot').innerHTML = ''; skyDone(P, won); save();
    if (won) { SND.great(); await this.ease(650, t => { this.glow = t; }, me); await this.ease(700, t => { this.show = t; }, me); await this.ease(620, t => { this.fall = t; }, me); if (this.tok !== me) return; SND.bind(); CHEER.play({ col: this.col, y: Math.max(.2, (this.land - this.big * .3) / this.H), ms: 1500 }); VOX.say(s.id, 'bow'); this.spray(this.W / 2, this.land, this.col, 34, 2); }
    else { SND.nap(); await this.ease(900, t => { this.dawn = t; }, me); await this.ease(1100, t => { this.gone = t; }, me); }
    if (this.tok === me) skyFoot(true);
  },
  ease(ms, f, me) { const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; ms *= (S.fast ? .4 : 1) / this.rate; return new Promise(ok => { const t0 = performance.now(), go = () => { if (this.tok !== me || !this.cv.isConnected) return; const t = calm ? 1 : Math.min(1, (performance.now() - t0) / ms); f(t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2); t < 1 ? requestAnimationFrame(go) : ok(); }; go(); }); },
  spray(x, y, c, n, k = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (30 + Math.random() * 90) * k; this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: .5 + Math.random() * .5, c }); } },
  // ---- drawing ----
  frame(now, me) {
    if (this.tok !== me || !this.cv.isConnected) return; if (!PACE.due(now, this.last || 0, PACE.hand(now))) { requestAnimationFrame(t => this.frame(t, me)); return; } const dt = Math.max(0, Math.min(.05, (now - (this.last || now)) / 1000)); this.last = now; this.t += dt; const paused = document.hidden || TOUR.on || !$('#modal').hidden;
    if (this.state === 'rise' && (this.rise += dt / .9) >= 1) this.begin();
    if (this.state === 'play' && this.going && !paused && !S.unhurried) { const was = Math.ceil(this.left * this.R.time); this.s.left = this.left = Math.max(0, this.left - dt / this.R.time); const n = Math.ceil(this.left * this.R.time); if (n < was && n <= 10 && n) SND.tock(n); if (!this.left) { this.s.late = 1; this.finish(false); } }
    for (const k in this.bad) if ((this.bad[k] -= dt) <= 0) delete this.bad[k]; for (const b of this.bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 60 * dt; } this.bits = this.bits.filter(b => b.t > 0);
    if (this.cv.clientWidth !== this.W || this.cv.clientHeight !== this.H) this.size(); this.draw(); requestAnimationFrame(t => this.frame(t, me));
  },
  draw() {
    const g = this.cv.getContext('2d'), { W, H, z, t: T, col } = this, light = Math.max(this.dawn, (1 - this.left) ** 2 * .35); g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, W, H);
    const n = g.createLinearGradient(0, 0, 0, H); n.addColorStop(0, `rgba(13,10,46,${.84 - light * .5})`); n.addColorStop(.62, `rgba(20,14,62,${.68 - light * .5})`); n.addColorStop(.86, `rgba(5,4,14,${.32 - light * .25})`); n.addColorStop(1, 'rgba(5,4,14,.75)'); g.fillStyle = n; g.fillRect(0, 0, W, H);
    if (light > .01) { const q = g.createRadialGradient(W / 2, this.gy, 10, W / 2, this.gy, H * .85); q.addColorStop(0, `rgba(255,214,140,${light * .75})`); q.addColorStop(1, 'rgba(255,190,110,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    for (let i = 0; i < 70; i++) { const x = (Math.sin(i * 91.7) * .5 + .5) * W, y = (Math.sin(i * 47.3 + 2) * .5 + .5) * this.gy * .95, a = (.18 + .22 * Math.sin(T * (1 + i % 4) + i)) * (1 - light); if (a <= 0) continue; g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(x, y, .6 + (i % 3) * .4, 0, 7); g.fill(); }
    this.lying(g); if (z) { this.lines(g); this.stars(g); this.order(g); } this.shape(g); this.clock(g); for (const b of this.bits) { g.globalAlpha = Math.min(1, b.t * 2); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, 2.2, 0, 7); g.fill(); } g.globalAlpha = 1;
  },
  // the seconds that are left: a ring that empties round the number, red and beating for the last ten
  clock(g) {
    if (S.unhurried || !this.z || this.fall > 0 || this.gone > 0) return; const T = Math.max(0, this.left * this.R.time), n = Math.ceil(T - .001), hot = n <= 10, x = this.W / 2, y = this.low ? 34 : 85, beat = hot && this.state === 'play' && !calm() ? 1 + .2 * Math.max(0, T % 1 - .6) / .4 : 1, r = (this.low ? 18 : 24) * beat, c = hot ? '#ff6a5a' : '#ffd98a';
    g.save(); g.globalAlpha = Math.min(1, this.rise * 1.5) * (1 - this.glow); g.fillStyle = 'rgba(8,6,20,.86)'; g.beginPath(); g.arc(x, y, r + 3, 0, 7); g.fill(); g.lineWidth = this.low ? 4 : 5; g.strokeStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
    if (this.left > 0) { g.lineCap = 'round'; g.strokeStyle = c; g.shadowColor = c; g.shadowBlur = hot ? 14 : 7; g.beginPath(); g.arc(x, y, r, -Math.PI / 2 - Math.PI * 2 * this.left, -Math.PI / 2); g.stroke(); g.shadowBlur = 0; }
    g.fillStyle = hot ? '#ffb3a8' : '#fff'; g.font = `800 ${Math.round(r * .95)}px ${this.font || (this.font = getComputedStyle(document.body).fontFamily)}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x, y + r * .05); g.restore();
  },
  pic(g, x, y, w, a, flip) { if (!this.img || !this.img.naturalWidth || a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); if (flip) g.scale(-1, 1); g.drawImage(this.img, -w / 2, -w, w, w); g.restore(); },
  feet() { return this.box ? 1 - this.box.y0 - this.box.h * this.box.k : .1; }, // how much empty picture lies under its feet
  lying(g) { if (!this.ground || this.state === 'won' && this.show > 0) return; const w = this.big, x = this.W / 2 + (this.state === 'lost' ? this.gone * (this.W * .5 + w) : 0), up = this.state === 'lost' ? Math.min(1, this.gone * 6) : 0, y = this.gy + w * this.feet() * (.62 + .38 * up) - Math.abs(Math.sin(this.gone * 22)) * 9 * up; g.save(); g.translate(x, y); g.scale(1, .62 + .38 * up); g.translate(-x, -y); this.pic(g, x, y, w, .4 + .6 * up, up > 0); g.restore(); },
  lines(g) {
    const { z, path: p, rise } = this, fade = this.state === 'lost' ? 1 - this.dawn : 1 - this.fall; if (fade <= 0) return; g.save(); g.lineCap = 'round'; const me = p[p.length - 1];
    for (const [a, b] of z.E) { const A = this.at(a), C = this.at(b), can = this.state === 'play' && (a === me && this.open(b) || b === me && this.open(a)); g.globalAlpha = fade * rise * (can ? .85 : .3) + this.glow * fade * .4; g.strokeStyle = can ? '#fff' : '#cfd3ff'; g.lineWidth = can ? 2.4 : 1.6; g.setLineDash(can ? [2, 7] : []); g.lineDashOffset = can ? (a === me ? -1 : 1) * this.t * 22 : 0; g.beginPath(); g.moveTo(...A); g.lineTo(...C); g.stroke(); }
    g.setLineDash([]); if (p.length > 1) for (const [w, a, c] of [[13, .2, this.col], [6, .75, this.col], [2.4, 1, '#fff']]) { g.globalAlpha = a * fade; g.strokeStyle = this.stuck ? w > 3 ? '#ff5a6a' : '#fff' : c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); p.forEach((s, i) => { const [x, y] = this.at(s), j = this.stuck ? Math.sin(this.t * 30 + i) * 1.2 : 0; i ? g.lineTo(x + j, y) : g.moveTo(x + j, y); }); g.stroke(); }
    if (this.held && this.state === 'play' && !this.stuck) { g.globalAlpha = .5; g.strokeStyle = this.col; g.lineWidth = 3; g.beginPath(); g.moveTo(...this.at(me)); g.lineTo(...this.held); g.stroke(); } g.restore();
  },
  stars(g) {
    const { z, path: p, rise } = this, fade = this.state === 'lost' ? 1 - this.dawn : 1 - this.fall, me = p[p.length - 1], next = z.order.find(s => !p.includes(s)); if (fade <= 0) return; g.save();
    z.S.forEach((_, i) => { let [x, y] = this.at(i); const lit = p.includes(i), k = z.order.indexOf(i), end = i === me, can = this.state === 'play' && !lit && this.open(i); if (rise < 1 && this.ground) { const u = Math.max(0, Math.min(1, rise * 1.5 - i / z.S.length * .5)), e = 1 - (1 - u) ** 3; x = lerp(this.W / 2, x, e); y = lerp(this.gy - this.big * .3, y, e); } if (this.bad[i]) x += Math.sin(this.t * 55) * 4;
      const tw = .8 + .2 * Math.sin(this.t * 2.3 + i * 1.7), R = k >= 0 ? 15 : lit ? 7 : 5.5 * tw + 1.5; g.globalAlpha = fade; const q = g.createRadialGradient(x, y, 0, x, y, R * (lit ? 4.4 : 3.2)); q.addColorStop(0, lit ? rgb(this.stuck ? hex('#ff5a6a') : hex(this.col), .8) : 'rgba(225,228,255,.55)'); q.addColorStop(1, 'rgba(180,190,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, R * 4.4, 0, 7); g.fill();
      if (k >= 0) { const c = RUNES[this.runes[k]].c; g.fillStyle = lit ? c : '#0a0818'; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.lineWidth = i === next ? 3 : 1.8; g.strokeStyle = lit ? '#fff' : i === next ? c : rgb(hex(c), .55); g.stroke(); this.rune(g, this.runes[k], x, y, 19, lit ? '#08060f' : i === next ? c : rgb(hex(c), .6)); }
      else { g.fillStyle = '#fff'; g.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, l = j % 2 ? R * .42 : R * 1.35; j ? g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l) : g.moveTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.fill(); }
      if (end && this.state === 'play') { const u = this.t * 1.1 % 1; g.strokeStyle = this.stuck ? '#ff5a6a' : '#fff'; g.lineWidth = 2; g.globalAlpha = fade * (1 - u); g.beginPath(); g.arc(x, y, R + 5 + u * 17, 0, 7); g.stroke(); } else if (can && this.path.length <= this.lock) { g.globalAlpha = fade * .6; g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, R + 6 + Math.sin(this.t * 4) * 2, 0, 7); g.stroke(); } }); g.restore();
  },
  rune(g, r, x, y, w, c) { g.save(); g.translate(x - w / 2, y - w / 2); g.scale(w / 24, w / 24); g.strokeStyle = c; g.lineWidth = 2.6; g.lineJoin = g.lineCap = 'round'; g.stroke(new Path2D(RUNES[r].g)); g.restore(); },
  order(g) { const o = this.z.order, n = o.length; if (!n || this.fall > 0 || this.state === 'lost') return; const done = o.filter(s => this.path.includes(s)).length, gap = 38, y = this.low ? 78 : 131, x0 = this.low ? 40 : this.W / 2 - (n - 1) * gap / 2; o.forEach((s, i) => { const x = x0 + i * gap, c = RUNES[this.runes[i]].c, on = i < done; g.globalAlpha = i <= done ? 1 : .55; g.fillStyle = on ? c : 'rgba(8,6,16,.85)'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.strokeStyle = i === done ? '#fff' : c; g.lineWidth = i === done ? 2.4 : 1.4; g.stroke(); this.rune(g, this.runes[i], x, y, 16, on ? '#08060f' : c); if (i) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - gap + 16, y); g.lineTo(x - 16, y); g.stroke(); } }); g.globalAlpha = 1; },
  shape(g) { if (this.state !== 'won' || !this.img || this.show <= 0) return; const b = this.box || { x0: .1, y0: .1, k: .8, h: .8 }, w0 = this.k / b.k, cx = this.ox - b.x0 * w0 + w0 / 2, cy = this.oy - b.y0 * w0 + w0, f = this.fall, w = lerp(w0, this.big, f), x = lerp(cx, this.W / 2, f), y = lerp(cy, this.land + this.big * this.feet(), f * f) - Math.sin(f * Math.PI) * 46; if (f >= 1) { g.fillStyle = 'rgba(2,1,6,.55)'; g.beginPath(); g.ellipse(x, this.land, w * .34, w * .05, 0, 0, 7); g.fill(); } this.pic(g, x, y + (f >= 1 ? Math.sin(this.t * 2) * 1.5 : 0), w, this.show, false); }
};
function skyFoot(over) {
  const f = $('#skyFoot'), r = P.run; if (!f || !r || !r.sky) return; const s = r.sky[0];
  if (!s.done) f.innerHTML = `<div class="row">${btn('skyLeave', s.from === 'sky' ? 'Leave it' : 'Let it go')}${btn('skyBack', 'Step back')}</div>`;
  else if (s.done === 'won' && r.pending && r.pending.length) { f.innerHTML = guestRow(); kick(f, 'fresh2', 700); }
  else { f.innerHTML = `<p>${s.late ? 'Time ran out. ' : ''}${esc(beast(s.id).name)} slips away.</p><div class="choices">${btn('skyNext', 'Go on', 'big')}</div>`; kick(f, 'fresh2', 700); }
}
function viewSky() {
  const run = P.run, s = run.sky[0]; LIVE.on = false; app().className = 'skyRun'; app().innerHTML = `<div class="skyBox" style="background-image:url(${scene(run.region)})"><canvas id="skyCv" tabindex="0" role="application" aria-label="${esc(beast(s.id).name)} in the stars. Arrow keys move the thread to a neighbouring star, Backspace steps back."></canvas>
    <header class="hud"><div><b>${known(s.id) && s.from !== 'sky' || s.done ? beast(s.id).name : 'A shape in the stars'}</b></div><div class="hudR"><button class="orbBtn" data-a="skyHelp" aria-label="What is everything?">${ico('help')}</button><button class="mini" data-a="menu">Menu</button></div></header><p id="skySay" role="status"></p><div id="skyFoot"></div></div>`; skyFoot(); SKY.mount(s); save();
}
document.addEventListener('pointerdown', e => { if (e.target.id === 'skyCv') { try { e.target.setPointerCapture(e.pointerId); } catch (x) { } SKY.down(e); } }); document.addEventListener('pointermove', e => { if (e.target.id === 'skyCv') SKY.move(e); }); for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, () => { SKY.held = false; });
document.addEventListener('keydown', e => { if (P && P.run && P.run.phase === 'sky' && !U.page && $('#modal').hidden && SKY.z) SKY.key(e); });
