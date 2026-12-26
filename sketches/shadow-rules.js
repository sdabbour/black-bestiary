// Drag the Sun: the rules, with nothing drawn here.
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
function place(list, c, rnd) { for (let i = 0; i < 200; i++) { const x = (c.mine ? -.15 : .15) * 2 + (rnd() * 2 - 1) * .95, d = FIELD.d0 + rnd() * (FIELD.d1 - FIELD.d0); if (clear(list, c, x, d)) { c.x = x; c.d = d; return; } } c.x = c.mine ? -1 : 1; c.d = 1.8; }
function walkFoes(list, a, rnd) { // foes step to where their shadows will reach you and yours will not reach them
  const moved = []; for (const c of list) { if (c.mine || c.hp <= 0) continue; const x0 = c.x, d0 = c.d; let best = null;
    for (let i = 0; i < 9; i++) { const an = rnd() * 6.283, r = i ? STEP * (.35 + rnd() * .65) : 0, x = x0 + Math.cos(an) * r, d = d0 + Math.sin(an) * r; if (!clear(list, c, x, d)) continue; c.x = x; c.d = d; const o = outcome(list, a), v = o.me * 1 - (o.hurt.get(c.id) || 0) * .3 + rnd() * 7; if (!best || v > best.v) best = { v, x, d }; }
    c.x = best ? best.x : x0; c.d = best ? best.d : d0; moved.push([c, x0, d0]); }
  return moved;
}
const powerOf = h => Math.round(9.5 - h * 5); // short beasts throw short shadows but bite harder
if (typeof module !== 'undefined') module.exports = { shadows, outcome, place, walkFoes, clear, powerOf, FIELD, PULL, STEP, clampTo, meets, lean };
