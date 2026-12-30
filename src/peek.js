// Press and hold: on a phone there is no hovering, so holding a finger on anything in a fight explains it. Slide along the runes to read each one.
const EFF_TERM = { b: 'burn', B: 'burn', p: 'poison', P: 'poison', c: 'chill', C: 'chill', z: 'drowse', Z: 'drowse', k: 'cracked', l: 'bleed', g: 'block', w: 'ward', t: 'thorns', r: 'regen', s: 'shroud', u: 'charge', v: 'might' };
const termLines = ks => [...new Set(ks)].filter(k => TERMS[k]).map(k => { const [a, ...b] = TERMS[k].split(': '); return `<p class="term">${ICON[k] ? ico(k) : ''}<span><b>${a}</b> ${b.join(': ')}</span></p>`; }).join('');
function runeCard(i) { // one rune in your hand: what it does, whose it is, and what it would do with the others you hold
  const b = P.run.battle, h = b.hand[i]; if (!h) return ''; const R = RUNES[h.r], own = P.run.team.find(t => t.uid === h.o), pv = previewSpell(P, [i]), e = spellEffects(P, { ...pv.sp, bonus: {} }, pv.k), seen = new Set(), mates = [];
  b.hand.forEach((o, j) => { if (j === i || seen.has(o.r)) return; seen.add(o.r); const k = spellKey([h.r, o.r]), known = P.spells[k]; mates.push(`<span class="goes" style="--c:${RUNES[o.r].c}">${runeDot(o.r)}<span><b>${known ? spellOf([h.r, o.r]).name : RUNES[o.r].n}</b><small>adds ${Object.keys(PAIR[k].e).filter(x => TWIST_WORD[x]).slice(0, 2).map(x => TWIST_WORD[x]).join(' and ')}</small></span></span>`); });
  return `<div class="peekTop" style="--c:${R.c}"><span class="orb">${glyph(h.r)}</span><span><b>${R.n}</b>${tyTag(R.f)}<span>${R.t}</span></span></div><div class="chips">${effChips(landing(e, b.foes[U.target], [h.r]), estimate(e, b.foes[U.target], [h.r]))}</div>${hotOn(b.foes[U.target], [h.r]) ? `<p class="term hotT">${ico('might')}<span><b>Weak spot.</b> ${WHY[typeOf(b.foes[U.target].id)]}.</span></p>` : ''}${setsOff(b.foes[U.target], [h.r]).map(s => `<p class="term hotT">${ico(SETOFF[s.id].on)}<span><b>${SETOFF[s.id].n}, ${s.hit}.</b> ${SETOFF[s.id].t}</span></p>`).join('')}${termLines(Object.keys(e).map(k => EFF_TERM[k]).filter(Boolean))}${own ? `<p class="term own">${fig(own, 160)}<span>Using it charges <b>${esc(callOf(own))}</b>${own.w && ARMS[own.w] ? (P.run.battle.armed || {})[own.uid] === P.run.battle.turn ? `. <b>${ARMS[own.w].n}</b> has struck this turn` : ` and brings out <b>${ARMS[own.w].n}</b>` : ''}</span></p>` : ''}${mates.length ? `<div class="goesWith"><small>Together with</small>${mates.join('')}</div>` : ''}`;
}
function foeCard(i) {
  const f = P.run.battle.foes[i]; if (!f || f.dead) return ''; const t = document.createElement('div'); t.innerHTML = intentHTML(f); const says = t.querySelector('[data-tip-text]'), on = ['block', 'shroud', 'might', 'thorns', ...ailments(f)].filter(k => f[k]);
  return `<div class="peekTop"><span><b>${beast(f.id).name}</b><span>${f.hp} of ${f.max} health</span></span></div><p class="term">${ico('wind')}<span><b>Next</b> ${esc(says ? says.dataset.tipText : '')}</span></p><p class="term"><span>${tyTag(typeOf(f.id))} ${weakTag(f.id)}<br>${WHY[typeOf(f.id)]}. Spells with a ${tyName(weakOf(f.id))} rune are 50% stronger against it. Each one also lights a star, which makes it easier to befriend after the fight.</span></p>${habitsIn(P, f.id).map(h => `<p class="term">${ico(HABITS[h].i)}<span><b>${HABITS[h].n}</b> ${HABITS[h].t}</span></p>`).join('')}${ELDERS[f.id] ? `<p class="term">${ico('crownOf')}<span>${ELDER_RULES[ELDERS[f.id].rule]}</span></p>` : ''}${termLines(on)}`;
}
function mateCard(uid) {
  const t = P.run.team.find(x => x.uid === uid), s = sigOf(beast(t.id)), c = P.run.battle.charge[uid] || 0;
  return `<div class="peekTop">${fig(t, 160)}<span><b>${esc(callOf(t))}</b><span>Big move: ${s.name}</span></span></div><div class="chips">${effChips(s.e)}</div><p class="term">${ico('charge')}<span>${c >= s.need ? 'Ready. Tap it to use its big move.' : `<b>${c} of ${s.need}</b> charge. Every beast you beat gives it 1, and so does each of its own runes: ${beast(t.id).runes.map(runeDot).join('')}`}</span></p>${t.w && ARMS[t.w] ? `<div class="term">${armPic(t.w)}<span><b>${armName(t.w, rankOf(P, t.w))}</b> Strikes along with it, the first time each turn you use one of its runes.<span class="chips">${effChips(armHits(P, t))}</span></span></div>` : ''}`;
}
function cardFor(t) { // what to say about the thing under a finger
  if (!t || !t.closest) return null; const q = t.closest('[data-tip],[data-tip-text]'), said = q && (q.dataset.tipText ? esc(q.dataset.tipText) : TERMS[q.dataset.tip]);
  if (P && P.run && P.run.phase === 'battle' && !U.page && $('#modal').hidden) {
    const r = t.closest('.rune'), m = t.closest('.sig, .ally'), f = t.closest('.foe'); if (r) return [r, runeCard(+r.dataset.a.split(':')[1])]; if (m) return [m, mateCard(+m.dataset.a.split(':')[1])]; if (said) return [q, said]; if (f) return [$('.plate', f), foeCard(+f.dataset.a.split(':')[1])];
  }
  return said ? [q, said] : null;
}
const PEEK = {
  t: 0, on: null, from: null, ate: false,
  show(el) { const c = cardFor(el); if (!c || !c[1]) return false; if (this.on === c[0]) return true; this.on = c[0]; tip(...c, true); $$('.held').forEach(e => e.classList.remove('held')); c[0].classList.add('held'); if (!P.tips.held) { P.tips.held = 1; } return true; },
  hide() { clearTimeout(this.t); if (this.on) { this.on.classList.remove('held'); this.on = null; hideTip(); } },
  down(e) { this.ate = false; this.hide(); if (e.pointerType === 'mouse' || !P) return; this.from = [e.clientX, e.clientY]; const el = e.target; if (el.closest && el.closest('#hand')) return; this.t = setTimeout(() => { if (this.show(el)) { this.ate = true; SND.tap(); navigator.vibrate && navigator.vibrate(8); } }, 480); },
  move(e) { if (!this.from) return; if (this.ate) { const el = document.elementFromPoint(e.clientX, e.clientY), r = el && el.closest('.rune'); if (r) this.show(r); } else if (Math.hypot(e.clientX - this.from[0], e.clientY - this.from[1]) > 11) clearTimeout(this.t); },
  up() { clearTimeout(this.t); this.from = null; } // the card stays up after you let go, until you touch something else
};
document.addEventListener('pointerdown', e => PEEK.down(e), true); document.addEventListener('pointermove', e => PEEK.move(e)); for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, () => PEEK.up());
document.addEventListener('click', e => { if (PEEK.ate) { PEEK.ate = false; e.stopPropagation(); e.preventDefault(); } }, true); // holding is for reading, so it does not also press the button
document.addEventListener('contextmenu', e => { if (!e.target.closest('textarea, input')) e.preventDefault(); });
// with a mouse, resting on a rune for a moment shows the same card
let restT; document.addEventListener('mouseover', e => { if (!matchMedia('(hover: hover)').matches) return; clearTimeout(restT); const r = e.target.closest && e.target.closest('.rune'); if (r) restT = setTimeout(() => { if (r.isConnected && r.matches(':hover')) { const c = cardFor(r); c && c[1] && tip(...c, true); } }, 550); });
document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('.rune')) { clearTimeout(restT); if (!PEEK.on) hideTip(); } });
