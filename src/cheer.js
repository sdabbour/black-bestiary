// Winning. A held moment before the game moves on: rays, gold leaf, your beasts calling out, and a fanfare. A touch moves it along.
const CHEER = {
  el: null, end: null,
  // sparks thrown up from a point, and leaf drifting down after them. With no title it plays over the page and holds nothing up
  play({ title = '', sub = '', col = '#ffcf5a', big = false, y = .36, ty = y, ms = 1700 } = {}) {
    this.stop(); const quiet = calm(), e = this.el = document.createElement('div'), life = (quiet ? 900 : ms) * (S.fast ? .55 : 1); e.id = 'cheer'; e.className = (title ? 'said' : '') + (big ? ' big' : ''); e.style.setProperty('--c', col); e.style.setProperty('--y', ty * 100 + '%'); e.style.setProperty('--ry', y * 100 + '%'); e.setAttribute('role', 'status');
    e.innerHTML = `<canvas></canvas>${title ? `<div class="cheerT"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div>` : ''}`; document.body.append(e); if (!quiet) this.draw(e, $('canvas', e), col, big, y, life);
    return new Promise(ok => { const t0 = performance.now(), done = () => { if (this.end !== done) return; this.end = null; clearTimeout(T); e.classList.add('off'); setTimeout(() => e.remove(), 320); ok(); }, T = setTimeout(done, life); this.end = done; if (title) e.addEventListener('pointerdown', () => performance.now() - t0 > 350 && done()); });
  },
  stop() { if (this.end) this.end(); },
  draw(e, cv, col, big, y, life) {
    const k = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight, g = cv.getContext('2d'), gold = ['#ffe9a8', '#ffcf5a', '#ffffff', col], ps = [], X = W / 2, Y = H * y; cv.width = W * k; cv.height = H * k; let last = performance.now(), t = 0;
    for (let i = 0; i < (big ? 110 : 64); i++) { const a = Math.random() * TAU, v = rnd2(120, big ? 620 : 460); ps.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 420, d: 1.5, s: rnd2(1.5, 4.5), c: any(gold), life: rnd2(.6, 1.3), t: 0 }); }
    for (let i = 0; i < (big ? 70 : 36); i++) ps.push({ leaf: 1, x: Math.random() * W, y: rnd2(-H * .35, -10), vx: rnd2(-18, 18), vy: rnd2(110, 230), g: 0, d: 0, s: rnd2(3.5, 7.5), c: any(gold), life: 4, t: 0, r: Math.random() * TAU, vr: rnd2(2, 6) });
    const go = now => {
      if (!e.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); const out = Math.max(0, 1 - Math.max(0, t - life / 1000 + .1) * 3), inn = Math.min(1, t * 4), R = Math.min(W, H) * (big ? 1.15 : .8) * (.55 + .45 * (1 - (1 - inn) ** 3));
      g.globalCompositeOperation = 'lighter'; g.save(); g.translate(X, Y); g.globalAlpha = .55 * inn * out; g.rotate(t * .22); g.drawImage(rays(col), -R, -R, R * 2, R * 2); g.rotate(-t * .38); g.globalAlpha *= .7; g.drawImage(rays('#ffcf5a'), -R * .8, -R * .8, R * 1.6, R * 1.6); g.restore();
      const f = Math.max(0, 1 - t * 3.2); if (f) { const s = W * (1.3 - f * .5); g.globalAlpha = f * .75; g.drawImage(spark(col), X - s, Y - s, s * 2, s * 2); }
      for (const p of ps) { p.t += dt; if (p.t > p.life) continue; p.vy += p.g * dt; const q = Math.exp(-p.d * dt); p.vx *= q; p.vy *= q; p.x += p.vx * dt; p.y += p.vy * dt; const a = Math.min(1, (p.life - p.t) * 3) * out; g.globalAlpha = a;
        if (p.leaf) { p.r += p.vr * dt; g.globalCompositeOperation = 'source-over'; g.save(); g.translate(p.x + Math.sin(p.r * .7) * 14, p.y); g.rotate(p.r * .5); g.scale(1, .25 + .75 * Math.abs(Math.cos(p.r))); g.fillStyle = p.c; g.beginPath(); g.moveTo(0, -p.s); g.quadraticCurveTo(p.s * .9, 0, 0, p.s); g.quadraticCurveTo(-p.s * .9, 0, 0, -p.s); g.fill(); g.restore(); g.globalCompositeOperation = 'lighter'; }
        else g.drawImage(spark(p.c), p.x - p.s * 2.4, p.y - p.s * 2.4, p.s * 4.8, p.s * 4.8); }
      requestAnimationFrame(go);
    }; requestAnimationFrame(go);
  },
  // the end of an ordinary fight, or an Elder's
  fight(b) {
    const run = P.run, old = b.foes.find(f => beast(f.id).elder), met = b.goal && goalState(run) === 'met', title = old ? `${beast(old.id).name} is beaten` : !b.hurt && b.turn > 1 ? 'Untouched!' : b.turn === 1 ? 'In one turn!' : 'Victory!';
    SND.win(!!old); if (navigator.vibrate) navigator.vibrate(old ? [30, 60, 30, 60, 90] : [20, 50, 40]);
    if (LIVE.on) LIVE.mates.forEach((a, i) => setTimeout(() => { if (!LIVE.on || !LIVE.mates.includes(a)) return; VOX.say(a.id, 'call', LIVE.ear(a), .6); if (!a.run) LIVE.play(a, 'hop'); }, 260 + i * 170));
    return this.play({ title, sub: met ? `${ico(GOAL[b.goal.k][0])}${goalWords(b.goal)}${ico('chestOpen')}` : '', col: REGIONS[run.region].c, big: !!old, ms: old ? 2900 : 1700 });
  }
};
// numbers that run up to what you won
function tallyUp() {
  const L = $$('[data-up]'); if (!L.length) return; L.forEach((e, i) => { const n = +e.dataset.up; e.removeAttribute('data-up'); if (calm() || S.fast) return; const s = v => { e.textContent = '+' + v; }, t0 = performance.now() + 220 + i * 260; s(0); let was = 0;
    const go = now => { if (!e.isConnected) return; const k = Math.max(0, Math.min(1, (now - t0) / 620)), v = Math.round(n * (1 - (1 - k) ** 2)); if (v !== was) { was = v; s(v); } if (k < 1) requestAnimationFrame(go); else kick(e.parentNode, 'leap'); }; requestAnimationFrame(go); });
  if (!calm() && !S.fast) setTimeout(() => SND.coins(8), 480);
}
