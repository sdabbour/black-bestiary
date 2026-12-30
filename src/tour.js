// Pointing at things. The page goes dim, one thing on it stays lit, and a card beside it says its name and what it is for. A touch anywhere goes on to the next.
// A stop is { at: what to light (a selector, or a function that finds it), n: its name, t: what it is for, pad }. Stops with nothing to point at are left out.
const TOUR = {
  on: false, end: null,
  find: s => { const e = typeof s.at === 'function' ? s.at() : $(s.at); if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? r : null; },
  // done: what the last touch says. The promise settles when the last card has been read, or the tour was left
  run(stops, done = 'Got it') {
    this.stop(); const L = stops.filter(s => s && this.find(s)); if (!L.length) return Promise.resolve(false); this.on = true; hideTip(); const e = this.el = document.createElement('div'); e.id = 'tour'; e.innerHTML = `<i class="dim"></i><i class="lit"></i><div class="tourC" role="dialog" aria-live="polite"></div>`; document.body.append(e); let i = 0, t0 = 0;
    return new Promise(ok => {
      const show = () => {
        const s = L[i], r = this.find(s); if (!r) { if (++i < L.length) return show(); return fin(true); } const p = s.pad ?? 6, H = innerHeight, W = innerWidth, lit = $('.lit', e), c = $('.tourC', e), round = s.round, x = Math.max(3, r.left - p), y = Math.max(3, r.top - p), w = Math.min(W - 3, r.right + p) - x, h = Math.min(H - 3, r.bottom + p) - y;
        const a = round ? w / 2 : Math.min(16, w / 2, h / 2), b = round ? h / 2 : Math.min(16, w / 2, h / 2), arc = (dx, dy) => `a${a} ${b} 0 0 1 ${dx} ${dy}`; lit.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${a}px/${b}px`;
        $('.dim', e).style.clipPath = `path(evenodd, "M0 0H${W}V${H}H0Z M${x + a} ${y}h${w - 2 * a}${arc(a, b)}v${h - 2 * b}${arc(-a, b)}h${2 * a - w}${arc(-a, -b)}v${2 * b - h}${arc(a, -b)}Z")`; c.innerHTML = `<h3>${s.n}</h3><p>${s.t}</p><div>${L.length > 8 ? `<span class="tourN">${i + 1} of ${L.length}</span>` : L.length > 1 ? `<span class="tourD">${L.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</span>` : ''}${L.length > 3 ? '<button class="tourX">Skip</button>' : ''}<b>${i < L.length - 1 ? 'Next' : done}</b></div>`;
        const ch = c.offsetHeight, below = y + h + 14, above = y - ch - 14, wide2 = innerWidth > 760; let top = below + ch < H - 8 ? below : above > 8 ? above : Math.max(8, Math.min(H - ch - 8, y + h / 2 - ch / 2)); if (y > H * .5 && above > 8) top = above; c.style.top = top + 'px'; c.style.left = Math.max(12, Math.min(W - c.offsetWidth - 12, wide2 ? x + w / 2 - c.offsetWidth / 2 : (W - c.offsetWidth) / 2)) + 'px'; kick(c, 'fresh2', 600); t0 = performance.now();
      };
      const fin = v => { if (this.end !== fin) return; this.end = null; this.on = false; removeEventListener('resize', show); e.classList.add('off'); setTimeout(() => e.remove(), 200); ok(v); }; this.end = fin; addEventListener('resize', show);
      const next = () => { if (performance.now() - t0 < 260) return; SND.page(); if (++i < L.length) show(); else fin(true); }; this.next = next; e.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); if (ev.target.closest('.tourX')) { SND.tap(); return fin(false); } next(); }); for (const k of ['pointerup', 'click']) e.addEventListener(k, ev => { ev.preventDefault(); ev.stopPropagation(); }); show();
    });
  },
  stop() { if (this.end) this.end(false); }
};
document.addEventListener('keydown', e => { if (!TOUR.on || e.repeat) return; if (e.key === 'Escape') { TOUR.stop(); e.stopImmediatePropagation(); } else if ([' ', 'Enter', 'ArrowRight'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); TOUR.next(); } }, true);

// ---------- what everything in a fight is ----------
const aFoe = q => { const f = P.run.battle.foes[U.target], i = f && !f.dead ? U.target : P.run.battle.foes.findIndex(x => !x.dead); return () => i < 0 ? null : q ? $(`#foe${i} ${q}`) : $('#foe' + i); };
const SPOTS = {
  foe: () => ({ at: aFoe('.plate .bar'), n: 'Its health', t: `Bring this to nothing to beat ${esc(beast(P.run.battle.foes[Math.max(0, U.target)].id).name)}.` }),
  next: () => { const f = P.run.battle.foes[U.target], o = f && !f.dead && !f.nap ? forecast(P, f) : null; return { at: aFoe('.intent > span'), n: 'What it does next', t: o && o.total ? `When your turn ends, it hits you for <b>${o.per}</b>${o.hits > 1 ? `, ${o.hits} times over` : ''}. You see its move before you choose yours.` : 'Its next move, so you can plan for it. A number on red is a hit on you.' }; },
  weak: () => { const f = P.run.battle.foes[U.target], w = f && weakOf(f.id); return f && { at: aFoe('.wk'), n: 'Its weak spot', t: `Every beast is weak to one type. ${tyTag(w)} runes hit this one <b>50% harder</b>. In your hand they carry the ${ico('might')} arrow.` }; },
  habit: () => { const f = P.run.battle.foes[U.target], h = f && habitsIn(P, f.id)[0]; return h && { at: aFoe('.hb'), n: `Its habit: ${HABITS[h].n}`, t: HABITS[h].t }; },
  stars: () => ({ at: aFoe('.lits'), n: 'Stars', t: 'Each hit on a weak spot lights one. After the fight you trace its stars to win it over, and these are already done.' }),
  ails: () => { const f = P.run.battle.foes[U.target], k = f && ailments(f)[0]; return k && { at: aFoe('.ails'), n: 'What it is under', t: k === 'drowse' ? sleepSays(f) : TERMS[k] || '' }; },
  runes: () => ({ at: '#hand', round: 1, pad: 2, n: 'Your runes', t: 'Each one is a small spell. The picture and the number under it say what it does. Hold a finger on one to read all about it.' }),
  left: () => ({ at: '#core', round: 1, n: 'Runes left', t: `You can use <b>${USES + (mods(P).spells || 0) + gifted(P, 'undertow')} runes</b> each turn, together or one by one. The rest stay in your hand.` }),
  combo: () => ({ at: '#hand', round: 1, pad: 2, n: 'Combos', t: 'Draw through two or three runes to join them into one spell. Two make each other <b>10%</b> stronger, three <b>20%</b>, and a spell you have never cast before is <b>25%</b> stronger still.' }),
  kin: () => ({ at: '.kin.l .mate', round: 1, pad: 4, n: 'Your beast and its big move', t: 'Every rune belongs to one of your beasts. Using it fills the ring around that beast, and so does every beast you beat. When the ring is full, tap the beast.' }),
  onIt: () => { const f = P.run.battle.foes.find(x => !x.dead && wornOf(x).length); return f && { at: `#foe${f.i} .onIt`, n: 'It is wearing something', t: `Beat it, and the ${CLOTHES[wornOf(f)[0]].n} is yours.` }; },
  me: () => ({ at: '#me .bar', n: 'Your health', t: 'One bar for all of your beasts, and it lasts the whole journey. At nothing, the journey ends.' }),
  swap: () => ({ at: '#swapB', n: 'Swap', t: 'Pick runes you do not want, then tap this to trade them in. Once each turn.' }),
  end: () => ({ at: '#endB', n: 'End turn', t: 'Your turn ends by itself when your runes are used up. Tap this to end it sooner.' }),
  goal: () => ({ at: '#goal', n: 'The goal', t: 'Manage this and you choose a reward after the fight.' }),
  name: () => ({ at: '.trueName', n: 'Its true name', t: 'Four runes, hidden. Every one of them you cast hurts the Elder, and all four bring it to its knees.' }),
  book: () => ({ at: '[data-a=spells]', n: 'Your spellbook', t: 'Every spell you have found, what sets off what, and what each rune does.' })
};
const fightTour = () => { if (U.busy || TOUR.on || RING.p) return; clearTimeout(overT); U.sel = []; syncHand(); TOUR.run(['foe', 'next', 'weak', 'habit', 'onIt', 'stars', 'ails', 'name', 'goal', 'runes', 'left', 'combo', 'kin', 'me', 'swap', 'end', 'book'].map(k => SPOTS[k]())).then(() => turnOver()); };
