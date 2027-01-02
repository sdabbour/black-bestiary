// Your own yard, at night. It is where the story begins, where you set out from, and where the stars you bring back can be seen: they hang over the house, and so does the figure of every Elder you have helped.
// The words are in story.js, the light in daylight.js, and the outlines in skytale.js.
const bulk = id => { const r = ART.rig(id); return `--rw:${r.wide.toFixed(3)};--rt:${r.tall.toFixed(3)};--mid:${(r.left + r.wide / 2).toFixed(3)}`; }; // how much of its picture a beast fills, for the style sheet
// a few beasts standing about in a place, alive. L: [{ el: the picture that shows where, own: the beast, ally: true if it looks to the right }]
LIVE.crowd = function (st, L, region, look = false) {
  if (!alive3() || !(this.on = this.start())) return false; this.list = []; this.victim = null; this.dusk = this.duskTo = 0; this.backs = []; this.cut(); st.append(this.cv);
  L.forEach(({ el, own, ally }, n) => { const a = { key: 'host' + n, id: own.id, el, ally: !!ally, i: -1, born: 0, seed: 3 + n * 17.3, blink: 2 + n * .7, shut: 0, fid: 1.2 + n * 1.3, run: null, hold: null, armor: 0, armorTo: 0, tint: [0, 0, 0, 0], tintTo: [0, 0, 0, 0], shade: 0, shadeTo: 0, nap: 0, napTo: 0, last: { ...POSE }, gone: false, uid: own.uid }; this.wear(a, own); this.list.push(a); const up = () => { if (!this.on || !this.list.includes(a)) return; if (!a.m) return setTimeout(up, 60); (el.closest('.fig') || el).style.opacity = 0; }; up(); });
  this.look = 0; ART.want(this.list.map(a => a.look)); this.dawn(st, region, look); wake(); return true;
};

const YARD = {
  // where the figures hang: the middle of each one's feet, in the picture's own units (a tall one is 760 by 1650, a wide one 1400 by 720; broad is for a wide one with the sides in full, and the game's name in the middle), in the order they were helped. Clear of the smoke and the tree
  HANG: { tall: [[350, 118], [455, 116], [242, 128], [440, 226], [328, 230], [560, 112], [216, 238], [386, 330], [276, 338], [662, 104], [172, 344], [404, 436]], wide: [[560, 116], [676, 112], [180, 120], [630, 214], [290, 116], [515, 218], [70, 116], [230, 214], [745, 206], [120, 216], [338, 214], [800, 90]], broad: [[455, 112], [165, 118], [565, 108], [60, 216], [675, 114], [270, 112], [165, 220], [785, 106], [60, 114], [455, 214], [60, 318], [165, 322]] },
  layer: null,
  // the sky over the house: only as many stars as you have brought back. Before the first Elder there is not one
  sky(b) {
    const n = helpedN(P), w = b.w, h = b.h; if (!n || !w || !h) return; const T = b.tall, k = T ? b.sh / 840 : b.sw / 1400, X = T ? (w - 760 * k) / 2 : b.ox, Y = T ? b.oy + .655 * b.sh - TALL.hy * k : b.oy, ids = Object.keys(P.story.helped).sort((x, y) => P.story.helped[x] - P.story.helped[y]), low = !$('.yard.home') ? 0 : h > 500 ? 42 : 72, name = 'p/home' + (T ? '' : '-wide'), im = ART.ims[name]; if (!im) { ART.load(name).catch(() => { }); return; }
    for (const i of ids) if (!OUTLINE.made[i]) OUTLINE.load(i).catch(() => { }); const ready = ids.filter(i => OUTLINE.made[i]).length, key = [w, h, T, n, ready, Math.round(X), Math.round(Y), low].join(); if (!this.layer || this.layer.key !== key) this.layer = { ...this.weave(w, h, X, Y, k, T, ids, im, low), key, full: ready === n };
    const L = this.layer, g = b.add(1), t = b.t; for (const [cv, a] of [[L.a, .86 + .14 * Math.sin(t * .7)], [L.b, .3 + .7 * Math.sin(t * 1.1) ** 2], [L.c, .3 + .7 * Math.cos(t * .83 + 1) ** 2]]) { g.globalAlpha = a * b.dim; g.drawImage(cv, 0, 0, w, L.H); }
  },
  // the same sky, not moving, for somebody who has asked their phone for no movement
  still(el, fit) {
    if (!el || alive3() || !helpedN(P)) return; const cv = document.createElement('canvas'), g = cv.getContext('2d'), go = n => { const w = el.clientWidth, h = el.clientHeight, q = Math.min(2, devicePixelRatio || 1); if (!cv.isConnected || !w || !h) return; cv.width = Math.round(w * q); cv.height = Math.round(h * q); g.scale(q, q); this.sky(new Bit({ g, t: 1.4, dim: 1, region: 'home' }, w, h, sceneFit(el, 0, fit), 0)); if (n && !(this.layer && this.layer.full)) setTimeout(() => go(n - 1), 250); }; cv.className = 'air'; el.classList.add('hasAir'); el.prepend(cv); go(40);
  },
  // low: on the home page the figures hang this much lower and closer together, clear of the game's name
  weave(w, h, X, Y, k, T, ids, im, low) {
    const H = Math.min(h, Math.ceil(Y + low + (T ? 520 : 330) * k)), q = Math.min(2, devicePixelRatio || 1), mk = () => { const c = mkCanvas(Math.round(w * q), Math.round(H * q)), g = c.getContext('2d'); g.scale(q, q); g.globalCompositeOperation = 'lighter'; return [c, g]; }, [A, ga] = mk(), [B, gb] = mk(), [C, gc] = mk(), pw = (T ? 760 : 1400) * k, ph = (T ? 1650 : 720) * k, r = rng32(11);
    // only where the picture shows open sky, and not over the smoke, the tree or the roof
    const mw = Math.round(w / 2), mh = Math.round(H / 2), M = mkCanvas(mw, mh), m = M.getContext('2d', { willReadFrequently: true }); m.drawImage(im, X / 2, Y / 2, pw / 2, ph / 2); const I = m.getImageData(0, 0, mw, mh), d = I.data; for (let i = 0; i < d.length; i += 4) { const open = Math.min(d[i + 2] / Math.max(1, d[i + 1]) - 1.22, (d[i + 2] / Math.max(1, d[i]) - 1.7) * .5); d[i + 3] = Math.max(0, Math.min(255, open * 1500)); } m.putImageData(I, 0, 0);
    for (let i = 0, N = 26 * ids.length; i < N; i++) { const x = r() * w, y = r() ** 1.25 * H, s = (.45 + r() * .75) * (i % 13 ? 1 : 1.9), g = [ga, gb, gc][i % 3]; g.globalAlpha = .5 + r() * .5; if (i % 13 === 0) g.drawImage(spark(i % 2 ? '#cfe0ff' : '#ffe9c8'), x - s * 5, y - s * 5, s * 10, s * 10); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
    ids.forEach((id, i) => { const S = OUTLINE.made[id], p = this.HANG[T ? 'tall' : w / h > 1.9 ? 'broad' : 'wide'][i]; if (S && p) OUTLINE.draw(ga, id, X + p[0] * k, Y + low + p[1] * k * (low ? .84 : 1), Math.min(78, 98 * S.tall / S.wide) * k * (low ? .88 : 1), { a: .9, t: i }); }); for (const g of [ga, gb, gc]) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.imageSmoothingQuality = 'high'; g.drawImage(M, 0, 0, A.width, A.height); } return { a: A, b: B, c: C, H };
  },
  // ---------- on screen ----------
  tok: null, hurry: null,
  // waits, unless a touch says to get on with it
  nap(ms, me) { return new Promise(ok => { const t0 = performance.now(), f = () => this.tok !== me || this.rush || performance.now() - t0 >= ms * (S.fast ? .6 : 1) ? ok() : setTimeout(f, 40); f(); }); },
  // what is said in the sky over the house, one line at a time
  say(t) { const e = $('.yardSay'); if (!e) return; const was = $('p.on', e); if (was) { was.classList.remove('on'); setTimeout(() => was.remove(), 700); } if (!t) return; const p = document.createElement('p'); p.textContent = t; e.append(p); void p.offsetWidth; p.classList.add('on'); },
  cast: () => $$('.yardB').map(e => ({ el: $('.bp', e), own: P ? P.bonded.concat(P.run ? P.run.team : []).find(b => b.uid === +e.dataset.uid && b.id === e.dataset.id) || { id: e.dataset.id } : { id: e.dataset.id }, ally: e.classList.contains('flip') })),
  // called by the router after every page
  up() {
    const y = $('.yard'); this.tok = null; if (!y) return; const me = this.tok = {}; this.rush = false; AIR.mount(y, 'home', 'bottom', 1, false); this.still(y, 'bottom'); LIVE.crowd(y, this.cast(), 'home'); if (y.matches('.opening')) this.open(y, me); else if (y.matches('.gate')) this.gate(y, me); else if (y.matches('.last')) this.last(y, me); else this.home();
  },
  // the first night: an empty sky, then three beasts at the edge of the light, and one question
  async open(y, me) {
    const all = () => this.tok === me && y.isConnected; if (calm() || U.lit) { this.rush = true; } y.addEventListener('pointerdown', e => { if (!e.target.closest('.yardB') || !y.classList.contains('o3')) this.rush = true; }); this.say(FIRST_NIGHT.dark); await this.nap(2900, me); if (!all()) return; this.say(FIRST_NIGHT.lost); y.classList.add('o2'); LIVE.on && LIVE.list.forEach((a, i) => setTimeout(() => all() && LIVE.play(a, 'cower', { slow: 1.2 }), 500 + i * 420)); await this.nap(3000, me); if (!all()) return; this.say(''); y.classList.add('o2', 'o3'); U.lit = 1; this.asked = performance.now();
  },
  // both of them at the wall, looking different ways
  async gate(y, me) { this.say(P.run.team.length > 1 ? FIRST_NIGHT.gate : FIRST_NIGHT.gate1); if (calm()) this.rush = true; y.addEventListener('pointerdown', () => { this.rush = true; }); LIVE.on && LIVE.list.forEach((a, i) => setTimeout(() => this.tok === me && LIVE.play(a, 'look'), 700 + i * 900)); await this.nap(2700, me); if (this.tok !== me) return; this.say(FIRST_NIGHT.go); y.classList.add('o3'); },
  // the one you chose stays, and the others go back into the dark
  chosen(id) { for (const e of $$('.yardB')) { const on = e.dataset.id === id, a = LIVE.on && LIVE.list.find(x => x.id === e.dataset.id); e.classList.add(on ? 'taken' : 'left'); if (!a) continue; if (on) LIVE.play(a, 'call'); else { a.hold = { ghost: 1 }; LIVE.play(a, 'fade', { slow: .8, hold: false }); setTimeout(() => { a.gone = true; }, 330); } } },
  // ---------- the last night ----------
  // where the gate is on the screen
  door(y) { const F = sceneFit(y, 0, 'bottom'), [u, v] = wide() ? [724, 512] : [404, 646]; return [F.ox + u * F.k, F.oy + v * F.k]; },
  // one of them goes from where it stands to the gate, or comes back from there: growing smaller with every step
  walk(e, y, back, ms) {
    const r = e.getBoundingClientRect(), c = y.getBoundingClientRect(), [gx, gy] = this.door(y), dx = gx - (r.left - c.left + r.width / 2), dy = gy - (r.bottom - c.top), K = [{ transform: 'none' }, { transform: `translate(${dx * .74}px, ${dy * .55}px) scale(.5)`, offset: .55 }, { transform: `translate(${dx}px, ${dy}px) scale(.13)`, opacity: 1, offset: .94 }, { transform: `translate(${dx * 1.01}px, ${dy * 1.04}px) scale(.09)`, opacity: 0 }]; if (back) K.reverse().forEach((f, i) => { f.offset = [0, .06, .45, 1][i]; });
    const a = LIVE.on && LIVE.list.find(x => x.el === $('.bp', e)); if (a) { a.gone = false; a.hold = null; } const m = e.animate(K, { duration: ms, easing: 'ease-in-out', fill: 'both' }), t0 = performance.now(), beat = 5 + Math.random() * 1.4, step = () => { if (m.playState !== 'running') { if (a) { a.off = [0, 0, 0, 0]; if (!back) a.gone = true; } return; } LIVE.look = 0; if (a && !a.m) ; else if (a) { const p = (performance.now() - t0) / 1000 * beat, fly = a.m.rig.float || a.m.rig.wings; a.off = [0, 0, fly ? .05 + .02 * Math.sin(p) : Math.abs(Math.sin(p)) * .045, Math.sin(p * 2) * .035]; } wake(); requestAnimationFrame(step); }; step(); return m.finished.catch(() => { });
  },
  async last(y, me) {
    const on = () => this.tok === me && y.isConnected, B = $$('.yardB', y), first = B[0], rest = B.slice(1), touch = () => { this.rush = true; }; y.addEventListener('pointerdown', touch); const pause = async ms => { await this.nap(ms, me); this.rush = false; }; if (calm()) { this.say(LAST_NIGHT.join(' ')); y.classList.add('o3'); return; }
    this.say(LAST_NIGHT[0]); B.forEach((e, i) => setTimeout(() => { const a = on() && LIVE.on && LIVE.list[i]; if (a) { LIVE.play(a, 'call'); i % 2 || VOX.say(a.id, 'call', 0, .5); } }, 900 + i * 330)); await pause(4200); if (!on()) return;
    this.say(LAST_NIGHT[1]); const gone = []; for (const e of rest.reverse()) { gone.push(this.walk(e, y, false, 3000)); SND.foley('rustle'); await this.nap(520, me); if (!on()) return; } await this.nap(900, me); const a = LIVE.on && LIVE.list[0]; if (a) { a.ally = !a.ally; LIVE.play(a, 'look'); } await this.nap(1300, me); if (!on()) return; if (a) { VOX.say(a.id, 'bow'); a.ally = !a.ally; } gone.push(this.walk(first, y, false, 3300)); await Promise.race([Promise.all(gone), this.nap(5200, me)]); if (!on()) return; this.rush = false; this.say(''); await pause(1500); if (!on()) return;
    // morning
    y.classList.add('dim'); await wait(900); if (!on()) return; for (const x of $$('.air', y)) x.remove(); AIR.list = AIR.list.filter(m => m.el !== y); y.style.backgroundImage = `url(${scene('home', 'morning')})`; sceneFit(y); y.classList.add('morning'); AIR.mount(y, 'home', 'bottom', 1, 'morning'); if (LIVE.on) LIVE.dawn(y, 'home', 'morning'); await wait(500); y.classList.remove('dim'); await this.nap(1100, me); if (!on()) return; this.say(LAST_NIGHT[2]); SND.great();
    for (const e of B) { for (const m of e.getAnimations()) m.cancel(); this.walk(e, y, true, 2600).then(() => { const x = on() && LIVE.on && LIVE.list.find(q => q.el === $('.bp', e)); if (x) { LIVE.play(x, 'hop'); VOX.say(x.id, 'call', 0, .6); } }); await this.nap(420, me); if (!on()) return; } this.rush = false; await this.nap(2200, me); if (on()) y.classList.add('o3');
  },
  // ---------- at home ----------
  // anything there is still to tell, before you do anything else
  async home() {
    const me = this.tok = {}, st = storyOf(P); if (!st.open) { if (P.stats.runs > 0) await this.catchUp(me); if (this.tok !== me) return; st.open = 1; save(); }
    while (this.tok === me && duePiece(P) >= 0) if (!await tellDue()) break; if (this.tok === me && !$('.startale')) INSTALL.card();
  },
  // for somebody who was playing before there was a story
  catchUp(me) {
    return new Promise(ok => { const e = document.createElement('div'); e.className = 'catchUp'; e.setAttribute('role', 'dialog'); e.innerHTML = CATCH_UP.map((t, i) => `<p style="--i:${i}">${t}</p>`).join('') + '<small>Tap to go on</small>'; document.body.append(e); const t0 = performance.now(), end = ev => { ev.preventDefault(); ev.stopPropagation(); if (performance.now() - t0 < 500) return; if (!e.classList.contains('all') && performance.now() - t0 < 6200) return e.classList.add('all'); removeEventListener('keydown', key, true); e.classList.add('off'); setTimeout(() => e.remove(), 400); ok(); }, key = ev => { if ([' ', 'Enter', 'Escape'].includes(ev.key)) end(ev); }; e.addEventListener('click', end); addEventListener('keydown', key, true); });
  }
};

// ---------- the pages ----------
const yardB = (t, i, o = {}) => `<${o.a ? 'button' : 'span'} class="yardB b${i} ${o.flip ? 'flip' : ''}" ${o.a ? `data-a="${o.a}"` : ''} data-id="${t.id}" data-uid="${t.uid || ''}" ${o.n ? `aria-label="${esc(o.n)}"` : ''} style="--c:${REGIONS[typeOf(t.id)].c};--i:${i};${bulk(t.id)}${o.at ? `;left:${o.at[0]}%;bottom:${o.at[1]}%;--s:${o.at[2]};z-index:${o.at[3]}` : ''}"><span class="yardP">${fig(t, 640)}</span>${o.t || ''}</${o.a ? 'button' : 'span'}>`;
const yardPage = (cls, body) => `<section class="yard ${cls}" style="background-image:url(${scene('home')})"><div class="yardSay" aria-live="polite"></div>${body}</section>`;
const viewStart = () => yardPage('opening', `<h1>${FIRST_NIGHT.who}</h1><div class="lostL">${Object.keys(STARTERS).map((id, i) => yardB({ id }, i, { a: 'starter:' + id, flip: i !== 1, t: `<span class="lostT"><b>${beast(id).name}</b>${tyTag(typeOf(id))}<p>${STARTERS[id].t}</p></span>` })).join('')}</div>`);
const viewGate = () => yardPage('gate n' + Math.min(2, P.run.team.length), `${P.run.team.slice(0, 2).map((t, i) => yardB(t, i, { flip: i > 0 })).join('')}<div class="yardGo">${btn('setOff', 'Set out', 'big')}</div>`);
// where everybody stands on the last night: how far across, how far up, how big, and who is in front. The first is the beast you began with
const STAND = { tall: [[50, 11, 1.12, 9], [21, 24, .8, 7], [80, 25, .8, 6], [50, 33, .62, 4], [17, 38, .54, 3], [84, 39, .54, 2], [36, 43, .44, 1]], wide: [[50, 7, 1.1, 9], [26, 13, .86, 7], [74, 13, .86, 6], [9, 20, .72, 5], [91, 20, .72, 4], [38, 26, .54, 3], [62, 26, .54, 2]] };
const viewLast = () => { const first = P.bonded.find(b => b.id === firstOf(P)) || P.bonded[0], L = [first, ...kin().filter(b => b !== first)].slice(0, 7), Q = STAND[wide() ? 'wide' : 'tall']; return yardPage('last', `${L.map((t, i) => yardB(t, i, { at: Q[i], flip: Q[i][0] < 50 })).join('')}<div class="yardGo">${btn('lastDone', 'Go in', 'big')}</div>`); };

// ---------- how it begins ----------
async function chooseFirst(id) {
  if (U.busy) return; const y = $('.yard.opening'); if (y && (!y.classList.contains('o3') || performance.now() - YARD.asked < 450)) return; /* that touch was meant to hurry the words along */ U.busy = true; YARD.chosen(id); SND.bind(); VOX.say(id, 'call'); await wait(1250); U.busy = false; U.starting = false; P = newProfile(undefined, id); firstNight();
}
// Its stars are on the chart on your wall. Trace them, with no hurry, and it knows you. Then something else comes over the wall (lesson.js)
function firstNight() {
  const f = P.bonded[0]; storyOf(P).open = 1; U.target = 0; U.sel = []; U.page = null; startRun(P, [f.uid], 0); const run = P.run, S1 = STARTERS[f.id]; enterRegion(P, BEASTS[S1.foe].region); run.at = 'home'; run.choices = []; run.pending = []; run.node = { t: 'stars', id: f.id, yard: 1 }; run.sky = [{ id: f.id, from: 'chart', seed: 7 }]; run.phase = 'sky'; show();
}
Object.assign(YOURS, { setOff: () => { delete P.run.at; show(); SND.arrive(P.run.region); }, lastDone: () => { storyOf(P).home = 2; save(); show(); }, piece: k => SHOWN.play(k === 'last' ? k : +k) });
