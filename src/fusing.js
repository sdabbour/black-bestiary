// Fusing, on screen: choosing two, what they make, the scene in which they become one, the chart of the great beasts, and taking a beast apart again. The rules are in families.js.
const RANK = ['', 'Fused beast', 'Special beast', 'Great beast'], madeOnce = k => Object.keys(P.hybrids).some(i => kinOf(i) === k), themed = (F, i) => F.theme.includes(BEASTS[i].runes[0]);
// the special or great beast these two would be, as long as you do not have it
const makes = (a, b) => { const id = a !== b && fusedId(a.id, b.id), k = id && kinOf(id); return k && !oneOf(P, id) ? k : null; };
// only a beast with the right body, or a special one, can be half of a special pair together with any other: that keeps this quick with a yard full of beasts
const keyed = b => rankOf(b.id) === 2 || !fused(b.id) && !ELDERS[b.id] && Object.values(FAMILIES).some(F => F.first[beast(b.id).body]);
const specials = () => { const o = []; for (const a of P.bonded.filter(keyed)) for (const b of P.bonded) { const k = makes(a, b); if (k) o.push([a, b, k]); } return o; };
const newKin = () => [...new Set(specials().map(p => p[2]))].filter(k => !madeOnce(k) && !P.tips['k:' + k]); // something you could make now, and have not been told of
// A beast nobody has made yet: its dark shape, with its stars
const SHAPES = {}, darkPic = k => {
  if (!SHAPES[k]) OUTLINE.load(k).then(S => { const n = 340, cv = mkCanvas(n, n), g = cv.getContext('2d'), c = ART.cut(k, '#201b52', n); if (c) g.drawImage(c, 0, 0); OUTLINE.draw(g, k, S.mid * n, S.foot * n, S.tall * n, { c: '#cfd8ff' }); SHAPES[k] = cv.toDataURL(); $$(`img[data-shape="${k}"]`).forEach(e => { e.src = SHAPES[k]; e.classList.remove('wet'); }); }).catch(() => { });
  return `<img class="bp shape ${SHAPES[k] ? '' : 'wet'}" data-shape="${k}" alt="A beast you have not made yet" draggable="false" src="${SHAPES[k] || BLANK}">`;
};

// ---------- the page ----------
const viewFusing = () => {
  const news = newKin(), tab = U.fuseTab || 'two', bar = nav('fuse'); for (const k of news) P.tips['k:' + k] = 1;
  return bar + `<section class="wrap"><h1>Fusing</h1><div class="tabs two">${[['two', 'Fuse two'], ['great', 'Great beasts']].map(([k, t]) => `<button data-a="fuseTab:${k}" class="${tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>${tab === 'two' ? fuseTable() : charts()}</section>`;
};
const fuseSlot = x => x ? `<button class="slot full" data-a="fusePick:${x.uid}" aria-label="Put ${esc(callOf(x))} back">${fig(x, 260)}<b>${esc(callOf(x))}</b><small>Level ${x.lv}</small></button>` : `<div class="slot"><span class="q">?</span></div>`;
function madeSlot(a, b, id) {
  if (!id) return `<div class="slot"><span class="q">?</span></div>`; const r = rankOf(id), k = kinOf(id), met = r < 2 || madeOnce(k);
  return `<div class="slot full out r${r}">${met ? pic(id, '', 260) : darkPic(k)}<b>${met ? beast(id).name : r > 2 ? 'A great beast' : 'Something special'}</b><small class="up">${ico('might')}Level ${Math.max(a.lv, b.lv) + FUSE_UP[r]}</small></div>`;
}
function fuseTable() {
  const L = P.bonded.filter(b => fusable(P, b)), by = u => L.find(x => x.uid === u), done = U.fused && P.bonded.find(x => x.uid === U.fused); U.fuse = U.fuse.filter(by); const [a, b] = U.fuse.map(by), id = a && b ? canFuse(P, a, b) : null, hot = new Set(a && !b ? L.filter(x => makes(a, x)) : a ? [] : specials().flatMap(p => [p[0], p[1]])), poor = P.marrow < FUSE_COST, star = ico('fresh', 'gold');
  // those that have a special partner among your own come first, and the order stays while you choose
  const first = new Set(specials().flatMap(p => [p[0], p[1]])), list = L.slice().sort((x, y) => first.has(y) - first.has(x) || y.lv - x.lv), old = P.bonded.filter(x => fused(x.id));
  const say = !a ? hot.size ? `The ones with a ${star} can become something special.` : L.length < 2 ? 'You need two beasts to fuse.' : 'Choose two. They become one, and stronger.' : !b ? hot.size ? `With a ${star} it becomes something special.` : 'Now choose the other one.' : !id ? 'You have that one already.' : poor ? `You need ${FUSE_COST} stardust, and you have ${P.marrow}. You find it on journeys.` : 'You can separate them again at home, whenever you like.';
  return `<div class="fuseTop">${done ? `<div class="fuseDone r${rankOf(done.id)}"><button data-a="mine:${done.uid}">${fig(done, 460)}</button><div><small>${RANK[rankOf(done.id)]}</small><b>${esc(callOf(done))}</b><span>Level ${done.lv}</span><span class="dots">${beast(done.id).runes.map(runeDot).join('')}</span></div></div>` : `<div class="fuseRow">${fuseSlot(a)}<span class="plus">+</span>${fuseSlot(b)}<span class="plus">=</span>${madeSlot(a, b, id)}</div>
    <p class="fuseSay" role="status"><span>${say}</span></p><div class="row">${btn('fuseGo', `Fuse them <span class="price ${poor ? 'poor' : ''}">${ico('marrow')}${FUSE_COST}</span>`, 'big', !id || poor)}<span class="purse">You have ${ico('marrow')}<b>${P.marrow}</b></span></div>`}</div>
  <div class="grid fuseL">${list.map(x => `<button class="card beast fuseC ${x === a || x === b ? 'on' : ''} ${hot.has(x) ? 'hit' : ''} ${a && !b && x !== a && !canFuse(P, a, x) ? 'no' : ''}" data-a="fusePick:${x.uid}" aria-pressed="${x === a || x === b}" aria-label="${esc(callOf(x))}, level ${x.lv}${hot.has(x) ? '. Makes something special' : ''}" style="--c:${REGIONS[typeOf(x.id)].c}">${hot.has(x) ? `<i class="sp">${star}</i>` : ''}${fig(x, 200)}<b>${esc(callOf(x))}</b><small>Level ${x.lv}</small><span class="dots">${beast(x.id).runes.slice(0, 5).map(runeDot).join('')}</span></button>`).join('')}</div>
  ${old.length ? `<h2>Already fused</h2><p class="dim">Tap one to see who is inside.</p><div class="grid fuseL">${old.map(x => `<button class="card beast fuseC r${rankOf(x.id)}" data-a="mine:${x.uid}" style="--c:${REGIONS[typeOf(x.id)].c}">${fig(x, 200)}<b>${esc(callOf(x))}</b><small>Level ${x.lv}</small></button>`).join('')}</div>` : ''}`;
}

// ---------- the chart: which two make what ----------
const recipe = k => { const F = FAMILIES[GREATS[k].family], L = Object.entries(F.first), own = L.find(x => x[1] === k); return own ? `any ${own[0]} and any ${F.theme.map(r => RUNES[r].n).join(' or ')} beast` : L.map(x => GREATS[x[1]].name).join(' and '); };
const wants = (F, body) => BEAST_IDS.filter(i => body ? BEASTS[i].body === body : themed(F, i));
function charts() { return `<p class="dim">Some pairs become a special beast. Two special beasts of one family become a great beast.</p>${Object.keys(FAMILIES).map(chart).join('')}`; }
function chart(f) {
  const F = FAMILIES[f], all = [...Object.values(F.first), F.great], node = (k, c = '') => madeOnce(k) ? `<button class="famN got ${c}" data-a="entry:${k}">${pic(k, '', c ? 460 : 300)}<b>${GREATS[k].name}</b></button>` : `<span class="famN ${c}">${darkPic(k)}<b>?</b></span>`;
  const need = body => { const L = wants(F, body), own = L.find(i => P.bonded.some(b => b.id === i)), show = own || L.find(known) || L[0]; return `<button class="need ${own ? 'own' : ''}" data-a="who:${f}:${body}"><span>${pic(show, '', 160, !own && !known(show))}</span><small>${body ? 'Any ' + body : `Any ${F.theme.map(r => `<i style="--c:${RUNES[r].c}">${glyph(r)}</i>`).join('')} beast`}</small>${own ? ico('tick') : ''}</button>`; };
  return `<section class="fam"><h2>${F.n} <small>${all.filter(madeOnce).length} of ${all.length}</small></h2>${node(F.great, 'big')}<svg class="famL" viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden="true"><path class="${madeOnce(all[0]) ? 'on' : ''}" d="M49 0L25 14"/><path class="${madeOnce(all[1]) ? 'on' : ''}" d="M51 0L75 14"/></svg><div class="famTwo">${Object.keys(F.first).map(body => `<div>${node(F.first[body])}<div class="needs">${need(body)}<i>+</i>${need('')}</div></div>`).join('')}</div></section>`;
}
function whoSheet(f, body) {
  const F = FAMILIES[f], L = wants(F, body), own = i => P.bonded.some(b => b.id === i); modal(`<h2>${body ? 'Any ' + body : F.theme.map(r => RUNES[r].n).join(' and ') + ' beasts'}</h2><p class="dim">${body ? 'Any one of these will do.' : `Their first rune is ${F.theme.map(r => `${RUNES[r].n}`).join(' or ')}. Any one of them will do.`}</p><div class="grid entries">${L.map(i => known(i) ? `<div class="entry ${own(i) ? 'bound' : ''}">${pic(i, '', 160)}<span>${BEASTS[i].name}</span>${own(i) ? '<small>Yours</small>' : ''}</div>` : `<div class="entry unk" aria-label="Not met yet">${pic(i, '', 160, true)}<span>Not met yet</span></div>`).join('')}</div>`);
}
// in the collection: the chart, and every fusion so far
const fusedBook = () => `${charts()}<h2>All fusions</h2>${count(P.hybrids) ? `<p class="dim"><b>${count(P.hybrids)}</b> so far.</p><div class="grid beasts">${Object.keys(P.hybrids).map(i => beastCard(i)).join('')}</div>` : '<p class="dim">None yet. Any two of your own beasts can be fused.</p>'}`;
// on the beast's own page: who is inside, and the way to let them out
const insideRow = t => !t.of ? '' : `<div class="inside"><span class="two2">${t.of.map(x => fig(x, 160)).join('')}</span><span><small>Made of</small><b>${t.of.map(x => esc(callOf(x))).join(' and ')}</b></span>${P.run ? '' : btn('apart:' + t.uid, U.apart === t.uid ? 'Tap again' : 'Separate', U.apart === t.uid ? 'sure' : '')}${U.apart === t.uid && !P.run ? `<small class="wide">They keep every level it has gained. Fusing them again costs ${FUSE_COST} stardust.</small>` : ''}</div>`;

// ---------- the scene ----------
// It plays on the stage the old story is told on (SHOWN in skytale.js), and everything is measured in its steps.
const starId = id => kinOf(id) || id.split('~')[0], tallOf = (b, id, s, w) => { const S = OUTLINE.made[id]; return S ? Math.min(s, w * S.tall / S.wide / b.big) : s; };
// the painted beast, exactly where its stars would be
function painted(b, id, look, x, y, s, a, flip, sy = 1) { const S = OUTLINE.made[id], im = a > .01 && S && ART.stood(look, 640); if (!im) return; const g = b.g, [X, Y] = b.at(x, y), k = s * b.U * b.big / S.tall; g.save(); g.globalAlpha = Math.min(1, a); g.translate(X, Y); g.scale(flip ? -1 : 1, sy); g.imageSmoothingQuality = 'high'; g.drawImage(im, -S.mid * k, -S.foot * k, k, k); g.restore(); }
// Both turn into their own stars, go round each other and meet. Out of that light a new figure is drawn, star by star, and steps out of it.
function fuseScene(two, n) {
  const r = rankOf(n.id), N = starId(n.id), [A, B] = two.map(t => starId(t.id)), [t1, t2, t3, t4, t5] = [, [.6, 1.9, 2.1, 3.2, 3.8], [1, 2.8, 3.1, 5.4, 6.2], [1.3, 3.6, 4, 7.6, 8.6]][r], S0 = [0, 52, 62, 72][r], notes = [0, 5, 10, 15][r], gold = r > 1 ? '#ffe9a0' : '#cfe0ff', looks = two.map(lookOf), made = lookOf(n); [...looks, made].forEach(l => ART.load('b/' + l).catch(() => { }));
  return {
    d: t5 + .9, still: t5 + 1, skip: t4, stay: true, who: () => [A, B, N], html: `<div class="fuseN r${r}"><small>${RANK[r]}</small><b>${esc(beast(n.id).name)}</b><span>Level ${n.lv}</span></div>`,
    draw(b, t) {
      const g = b.g, [cx, cy] = [0, 34], e1 = between(t, t1, t1 + .45), p = between(t, t1 + .3, t2), lit = between(t, t3, t4); b.sky(r > 2 ? .35 + .65 * lit : .4 + .3 * lit, [cx, cy]);
      if (t < t2 + .05) [[A, looks[0], -1], [B, looks[1], 1]].forEach(([id, look, side]) => {
        const s = tallOf(b, id, 42, 46) * (1 - .86 * p), a = (side < 0 ? Math.PI : 0) - p * p * TAU * .8, R = 25 * (1 - p), x = cx + Math.cos(a) * R, y = lerp(10, cy, p) - Math.sin(a) * R * .55; painted(b, id, look, x, y, s, (1 - e1) * between(t, 0, .35), side < 0, 1 + .012 * Math.sin(t * 4 + side));
        if (e1 > 0) b.fig(id, x, y, s, { a: e1, flip: side < 0, head: -.12 * e1, c: gold }); if (p > .05) { const [X, Y] = b.at(x, y + s * .4 * b.big / b.V); for (let i = 0; i < 2; i++) b.bits.push({ x: X + rnd2(-6, 6), y: Y + rnd2(-6, 6), vx: rnd2(-20, 20), vy: rnd2(-20, 20), t: rnd2(.4, .9) }); b.glow(X, Y, 10 * p, gold, .5 * p); }
      });
      const flare = between(t, t2 - .5, t2) * (1 - between(t, t2 + .1, t2 + .9)); if (flare > 0) { b.glow(...b.at(cx, cy), 46 + 14 * r, gold, flare * .8); b.glow(...b.at(cx, cy), 16 + 5 * r, '#ffffff', flare); }
      b.once(t, .1, () => { VOX.say(two[0].id, 'call', -.3, .7); setTimeout(() => VOX.say(two[1].id, 'call', .3, .7), 420); }); b.once(t, t1, () => SND.strange()); b.once(t, t2, () => { SND.bind(); b.burst(cx, cy - 4, .8 + r * .35); });
      if (t < t3) return; const s = tallOf(b, N, S0 * (b.V < 1.3 ? .84 : 1) /* leave room for its name on a short screen */, 94), y = 5, seen = between(t, t4 + .1, t5), k = Math.min(1, (t - t3) / (t4 - t3)), O = OUTLINE.made[N], beam = between(t, t4 - .2, t4 + .5);
      if (beam > 0 && r > 1) { const [X, Y] = b.at(cx, y + s * .55 * b.big / b.V), R = r > 2 ? 86 : 66, q = b.U * R * (1 + .03 * Math.sin(t)); for (const [v, al] of [[.09, .5], [-.06, .4]]) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = beam * al * (r > 2 ? 1 : .75); g.translate(X, Y); g.rotate(t * v); g.drawImage(ownLight('#ffd98a'), -q, -q, q * 2, q * 2); g.restore(); } }
      const sy = 1 + .008 * Math.sin(t * 2.2) * seen; painted(b, N, made, cx, y, s, seen, false, sy); const f = b.fig(N, cx, y, s, { part: Math.min(1, k * 1.4), more: Math.max(0, (k - .7) / .3), a: 1 - .8 * seen, sy, c: '#dfe6ff' });
      if (f && k < .71 && O) { const q = O.ring[Math.min(O.ring.length - 1, Math.floor(k * 1.4 * O.ring.length))]; b.glow(...f.at(q.u, q.v), 7, '#fff3c4', .95); } // the star that is being drawn
      if (f && seen > 0) for (const [i, [u, v]] of O.rig.vents.entries()) { const on = between(t, t5 + i * .07, t5 + .25 + i * .07); if (on > 0) b.glow(...f.at(u, v), 4.2, '#fff3c4', on * (.65 + .3 * Math.sin(t * 3 + i * 2))); }
      for (let i = 0; i < notes; i++) b.once(t, t3 + (t4 - t3) * i / notes, () => SND.star(i)); b.once(t, t4, () => { r > 1 ? SND.great() : SND.bind(); b.burst(cx, y + 18, r); }); b.once(t, t5 - .25, () => VOX.say(n.id, r > 1 ? 'roar' : 'call')); b.el.classList.toggle('named', t > t5 - .1);
    }
  };
}
// and the other way round
function apartScene(n, two, back) {
  const N = starId(n.id), [A, B] = two.map(t => starId(t.id)), looks = back.map(lookOf), whole = lookOf(n); [...looks, whole].forEach(l => ART.load('b/' + l).catch(() => { }));
  return {
    d: 3.6, still: 3.6, who: () => [A, B, N], html: `<div class="fuseN r0"><b>${back.map(x => esc(callOf(x))).join(' and ')}</b></div>`,
    draw(b, t) {
      const e = between(t, .6, 1), p = between(t, 1.1, 2.3), s = tallOf(b, N, 58, 90); b.sky(.6, [0, 34]); painted(b, N, whole, 0, 7, s, (1 - e) * between(t, 0, .3)); if (t < 1.5) b.fig(N, 0, 7, s, { a: e * (1 - between(t, 1.05, 1.4)), c: '#dfe6ff' });
      if (p > 0) [[A, looks[0], -1], [B, looks[1], 1]].forEach(([id, look, side]) => { const z = tallOf(b, id, 42, 46) * (.3 + .7 * p), x = side * 25 * p, y = lerp(26, 10, p) + Math.sin(p * Math.PI) * 8, seen = between(t, 2.2, 2.8); painted(b, id, look, x, y, z, seen, side < 0); b.fig(id, x, y, z, { a: Math.min(1, p * 2) * (1 - seen), flip: side < 0, c: '#dfe6ff' }); });
      b.once(t, .6, () => SND.strange()); b.once(t, 1.1, () => { SND.bind(); b.burst(0, 30, 1); }); b.once(t, 2.3, () => { VOX.say(two[0].id, 'call', -.3, .7); setTimeout(() => VOX.say(two[1].id, 'call', .3, .7), 320); }); b.el.classList.toggle('named', t > 2.4);
    }
  };
}
// on the home page, while there is something you could make and have not been told of
const fuseRowB = () => { const L = newKin(), k = L[L.length - 1]; if (!k) return ''; const two = specials().find(p => p[2] === k); return `<button class="kinB fuseB" data-a="fuseNow:${two[0].uid}:${two[1].uid}">${darkPic(k)}<span class="kinT"><b>${GREATS[k].rank > 2 ? 'A great beast' : 'Something special'}</b><small>${esc(callOf(two[0]))} and ${esc(callOf(two[1]))} can become one</small></span></button>`; };
Object.assign(YOURS, {
  fuseNow: v => { U.fuse = v.split(':').map(Number); U.fused = null; U.fuseTab = 'two'; U.page = 'fuse'; show(); scrollTo(0, 0); },
  fuseTab: k => { U.fuseTab = k; keepScroll(show); }, who: v => whoSheet(...v.split(':')),
  // choosing one that does not go with the first begins again with that one
  fusePick: u => { u = +u; U.fused = null; const by = x => P.bonded.find(b => b.uid === x), [a, b] = U.fuse; if (U.fuse.includes(u)) U.fuse = U.fuse.filter(x => x !== u); else if (a && !b && !canFuse(P, by(a), by(u))) { const id = fusedId(by(a).id, by(u).id); U.fuse = id ? [a, u] /* it would work, but you have one: that is said */ : [u]; } else U.fuse = [...U.fuse, u].slice(-2); keepScroll(show); },
  fuseGo: async () => {
    if (U.busy) return; const two = U.fuse.map(u => P.bonded.find(b => b.uid === u)), looks = two.map(t => t && { ...t }), n = two.every(Boolean) && fuse(P, ...U.fuse); if (!n) return; U.busy = true; U.fuse = []; U.fused = n.uid; save(); try { await SHOWN.play(fuseScene(looks, n)); } catch (e) { console.error(e); } U.busy = false; if (U.page === 'fuse') { show(); scrollTo(0, 0); }
  },
  apart: async u => {
    u = +u; if (U.busy || P.run) return; if (U.apart !== u) { U.apart = u; return mineSheet(u); } const n = P.bonded.find(b => b.uid === u), look = { ...n }, of = n.of, back = separate(P, u); U.apart = null; if (!back) return; U.busy = true; U.mine = null; U.fused = null; save(); closeModal(); try { await SHOWN.play(apartScene(look, of, back)); } catch (e) { console.error(e); } U.busy = false; keepScroll(show);
  }
});
