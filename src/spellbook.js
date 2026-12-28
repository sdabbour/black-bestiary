// The spellbook, and the small signs in a fight that show which runes go well together.
const TWIST_WORD = { a: 'damage to all', b: 'burn', B: 'burn all', p: 'poison', P: 'poison all', c: 'chill', C: 'chill all', z: 'sleep', Z: 'sleep for all', k: 'crack', l: 'bleed', y: 'worse burn and poison', g: 'a shield', w: 'armor', t: 'thorns', r: 'healing', e: 'healing', s: 'hiding', n: 'a rune', N: 'a rune next turn', u: 'charge', v: 'strength', o: 'a cleanse', i: 'a shield', d: 'damage', G: 'damage', H: 'damage', S: 'damage', m: 'quick hits' };
const twistChips = e => Object.keys(e).filter(k => EPIC[k]).sort((a, b) => e[b] * EFF_WORTH[b] - e[a] * EFF_WORTH[a]).slice(0, 3).map(k => mark(EKIND[k] || (k === 'm' ? 'dmg' : 'misc'), EPIC[k], '?', 'Adds ' + TWIST_WORD[k])).join('');
// what a new spell will add, before anyone has tried it: one small promise, not a list
const surprise = e => `<span class="chip s-new" data-tip-text="A new spell adds something extra. Cast it to find out how much.">+ ${twistIcons(e)}<b class="n">?</b><span class="w">?</span></span>`;
const twistIcons = e => [...new Set(Object.keys(e).filter(k => EPIC[k]).sort((a, b) => e[b] * EFF_WORTH[b] - e[a] * EFF_WORTH[a]).flatMap(k => EPIC[k]))].slice(0, 2).map(k => ico(k)).join('');
// How much a spell is worth right now: blocking matters when something is about to hit you, healing when you are hurt.
function worthNow(pv) {
  const b = P.run.battle, f = b.foes[U.target], many = alive(b).length, need = Math.max(0, incoming(P) - b.me.block - b.me.ward), e = pv.e; let v = 0;
  for (const k in e) { let w = EFF_WORTH[k] * e[k]; if ('giw'.includes(k)) w = Math.min(e[k], need) * 1.1 + (k === 'w' ? e[k] * .4 : 0); if (k === 'a') w = e[k] * many; if ('BPCZ'.includes(k)) w = e[k] * many * 1.2; if (k === 'e' || k === 'r') w = Math.min(e[k], maxHp(P) - P.run.hp) * 1.2; v += w; }
  const rs = pv.sp.runes, hot = hotOn(f, rs), off = f ? setsOff(f, rs) : [], d = f ? (estimate(e, afterSet(f, rs), rs) || 0) + setHit(f, rs) : 0; v *= f ? (1 + cutOn(f, rs)) / 2 : 1; if (hot) v = v * 1.35 + 3;
  for (const s of off) v += s.hit * (SETOFF[s.id].all ? many : 1) * .8 + Math.min(s.guard, need) - s.n; if (f && isBig(f) && (hot || off.length)) v += forecast(P, f).total * .8; if (f && rs.length > 2 && hasHabit(P, f, 'touchy')) v -= f.P * SNAP; return v + (d && f && d >= f.hp + f.block ? 14 : 0);
}
// With a rune picked, every other rune shows what joining it would add, and the best partner glows.
function partners() {
  const b = P.run.battle, sel = U.sel; if (!sel.length || sel.length > 2 || b.spells < sel.length + 1) return {}; const out = {}; let best = null;
  b.hand.forEach((h, i) => { if (sel.includes(i)) return; const pv = previewSpell(P, [...sel, i]), v = worthNow(pv); let e = pv.sp.bonus; if (sel.length === 2) { const had = spellOf(sel.map(j => b.hand[j].r)).bonus; e = {}; for (const k in pv.sp.bonus) { const x = pv.sp.bonus[k] - (had[k] || 0); if (x > .4) e[k] = x; } } out[i] = { e, isNew: pv.isNew, stir: pv.sp.great && pv.isNew }; if (!best || v > best.v) best = { v, i }; });
  if (best && P.stats.runs < 3) out[best.i].best = true; return out; // after two journeys the best partner is yours to find
}
const combos = (n, k) => { const o = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { if (k === 2) o.push([a, b]); else for (let c = b + 1; c < n; c++) o.push([a, b, c]); } return o; };
function handSpells() {
  const b = P.run.battle, seen = new Set(), known = [], fresh = []; for (const ix of [...combos(b.hand.length, 2), ...combos(b.hand.length, 3)].filter(ix => ix.length <= b.spells)) { const k = spellKey(ix.map(i => b.hand[i].r)); if (seen.has(k)) continue; seen.add(k); const pv = previewSpell(P, ix), o = { ix, pv, v: worthNow(pv) }; pv.isNew ? ix.length === 2 && fresh.push(o) : known.push(o); }
  const by = (x, y) => y.v - x.v; return { known: known.sort(by), fresh: fresh.sort(by) };
}
const spellSum = k => { const sp = spellOf(k.split('+')), e = addEff(addEff({}, sp.base), sp.bonus); for (const x in e) e[x] = Math.round(e[x]); return e; };
const spellRow = (rs, name, chips, o = {}) => `<${o.a ? 'button data-a="' + o.a + '"' : 'div'} class="sbRow ${o.cls || ''}"><span class="dots">${rs.map(runeDot).join('')}</span><span class="what"><b>${name}</b><span class="chips">${chips}</span></span></${o.a ? 'button' : 'div'}>`;
function spellList() {
  const all = Object.keys(P.spells).filter(k => k.includes('+')), pick = U.bookRune, worth = k => effWorth(spellSum(k)), size = k => k.split('+').length, great = k => GREAT_WORDS[k] ? 'great' : '', row = k => spellRow(k.split('+'), spellOf(k.split('+')).name, effChips(spellSum(k)), { cls: great(k) });
  const wheel = `<div class="wheel" role="group" aria-label="Show spells with one rune">${RUNE_IDS.map(r => `<button data-a="bookRune:${r}" class="${pick === r ? 'on' : ''}" aria-pressed="${pick === r}" aria-label="${RUNES[r].n}" style="--c:${RUNES[r].c}">${glyph(r)}</button>`).join('')}</div>`;
  if (!pick) { const L = all.sort((a, b) => worth(b) - worth(a)); return `${wheel}<p class="dim">${L.length ? `<b>${L.length}</b> ${L.length === 1 ? 'spell' : 'spells'} found, strongest first. Tap a rune to see what goes with it.` : 'Nothing yet. Tap a rune to see what it adds to the others.'}</p><div class="sbList">${L.slice(0, 80).map(row).join('')}</div>${L.length > 80 ? '<p class="dim">Tap a rune to see the rest.</p>' : ''}`; }
  const pairs = RUNE_IDS.map(r => spellKey([pick, r])).map(k => ({ k, on: P.spells[k], v: effWorth(PAIR[k].e) })).sort((a, b) => !!b.on - !!a.on || b.v - a.v), other = k => { const q = k.split('+'); q.splice(q.indexOf(pick), 1); return q[0]; }, tri = all.filter(k => size(k) === 3 && k.split('+').includes(pick)).sort((a, b) => worth(b) - worth(a));
  return `${wheel}<div class="runeRow big">${runeDot(pick)}<div><b>${RUNES[pick].n}</b><p>${RUNES[pick].t}</p></div></div><h3>With one other rune <small>${pairs.filter(p => p.on).length} of 24 found</small></h3><div class="sbList">${pairs.map(p => p.on ? row(p.k) : spellRow([pick, other(p.k)], 'Not cast yet', twistChips(PAIR[p.k].e), { cls: 'unspoken' })).join('')}</div>${tri.length ? `<h3>With two other runes <small>${tri.length} found</small></h3><div class="sbList">${tri.slice(0, 60).map(row).join('')}</div>` : ''}`;
}
function bookSheet() {
  const b = P.run && P.run.phase === 'battle' && P.run.battle, hand = b && b.spells > 1 && b.hand.length > 1; if (!hand && U.bookTab !== 'guide') U.bookTab = 'all'; const tab = U.bookTab || 'hand';
  const seen = (e, o) => effChips(landing(e, b.foes[U.target], o.pv.sp.runes), estimate(e, b.foes[U.target], o.pv.sp.runes)) + (hotOn(b.foes[U.target], o.pv.sp.runes) ? `<span class="chip s-hot">${ico('might')}</span>` : ''); let body; if (tab === 'guide') body = typeWheel() + runeGuide(); else if (tab === 'hand') { const { known, fresh } = handSpells(), row = (o, i) => spellRow(o.pv.sp.runes, o.pv.isNew ? 'Not cast yet' : o.pv.sp.name, o.pv.isNew ? seen(spellEffects(P, { ...o.pv.sp, bonus: {} }, o.pv.k), o) + surprise(o.pv.sp.bonus) : seen(o.pv.e, o) + (o.pv.fade < 1 ? `<span class="chip s-fade">Fading ${Math.round(o.pv.fade * 100)}%</span>` : ''), { a: 'ready:' + o.ix.join(), cls: (o.pv.isNew ? 'unspoken' : '') + (i === 0 ? ' best' : '') });
    body = `${known.length ? `<h3>You know these</h3><div class="sbList">${known.slice(0, 12).map(row).join('')}</div>` : ''}${fresh.length ? `<h3>New spells</h3><div class="sbList">${fresh.slice(0, 8).map((o, i) => row(o, known.length ? 1 : i)).join('')}</div>` : ''}<p class="dim">Best for this moment first. Tap one to pick up its runes.</p>`; } else body = spellList();
  modal(`<div class="tabs two">${[hand && ['hand', 'Good now'], ['guide', 'Runes'], ['all', 'Spells']].filter(Boolean).map(([k, t]) => `<button data-a="bookTab:${k}" class="${tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>${body}`); $('#modal .sheet').classList.add('book');
}
const inBook = () => !$('#modal').hidden && $('#modal .book');
