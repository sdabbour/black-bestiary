// The spellbook, and the small signs in a fight that show which runes go well together.
const TWIST_WORD = { a: 'damage to all', b: 'burn', B: 'burn all', p: 'poison', P: 'poison all', c: 'chill', C: 'chill all', z: 'sleep', Z: 'sleep for all', k: 'crack', l: 'bleed', y: 'worse burn and poison', g: 'a shield', w: 'armor', t: 'thorns', r: 'healing', e: 'healing', s: 'hiding', n: 'a rune', N: 'a rune next turn', u: 'charge', v: 'strength', o: 'a cleanse', i: 'a shield', d: 'damage', G: 'damage', H: 'damage', S: 'damage', m: 'quick hits' };
const twistChips = e => Object.keys(e).filter(k => EPIC[k]).sort((a, b) => e[b] * EFF_WORTH[b] - e[a] * EFF_WORTH[a]).slice(0, 3).map(k => mark(EKIND[k] || (k === 'm' ? 'dmg' : 'misc'), EPIC[k], '?', 'Adds ' + TWIST_WORD[k])).join('');
// what a new spell will add, before anyone has tried it: one small promise, not a list
const surprise = e => `<span class="chip s-new" data-tip-text="A new spell adds something extra. Cast it to find out how much.">+ ${twistIcons(e)}<b class="n">?</b><span class="w">?</span></span>`;
const twistIcons = e => [...new Set(Object.keys(e).filter(k => EPIC[k]).sort((a, b) => e[b] * EFF_WORTH[b] - e[a] * EFF_WORTH[a]).flatMap(k => EPIC[k]))].slice(0, 2).map(k => ico(k)).join('');
// What to suggest is worked out in advice.js, once for each moment of a fight: U.target is who it is thrown at.
const ADV = { key: '', L: [] };
function advice() {
  const b = P.run && P.run.battle; if (!b || b.over || b.spells < 1 || !b.hand.length) return []; const key = U.target + ' ' + P.run.hp + JSON.stringify(b); if (key !== ADV.key) { ADV.key = key; ADV.L = adviseAll(P, U.target); } return ADV.L;
}
const castOf = ix => { const k = ix.slice().sort((x, y) => x - y).join(); return ix.length ? advice().find(o => o.ix.join() === k) : null; }; // what comes of casting exactly these
// Why the first one is first. It is nearly always the hardest hit; when it is not, this says what it does instead.
function whyBest(o) {
  const L = advice(), top = k => L.reduce((x, y) => y[k] > x[k] ? y : x), m = top('hit'), many = alive(P.run.battle).length > 1, mine = q => leftOf(q) - q.run.hp, sum = (q, f) => q.run.battle.foes.reduce((n, x) => n + (x.dead ? 0 : f(x)), 0), more = (k, by = 0) => sum(o.q, x => +x[k]) > sum(m.q, x => +x[k]) + by;
  if (o.won) return 'Wins the fight'; if (o.saves || m.lost) return 'Keeps you alive'; if (o.fell) return o.fell > 1 ? `Beats ${o.fell} of them` : 'Beats one of them'; if (o.stops) return 'Stops the huge blow'; if (o.dmg >= top('dmg').dmg) return 'Most damage'; if (o.hit >= m.hit) return many ? 'Hurts them the most in all' : 'Most damage';
  if (o.then) return o.then.won ? 'Wins the fight in two spells' : o.then.fell ? many ? 'Beats one in two spells' : 'Beats it in two spells' : o.then.set.length ? `Sets up ${SETOFF[o.then.set[0]].n}` : `${o.dmg + o.then.dmg} damage in two spells`;
  if (more('nap')) return 'Puts it to sleep'; if (o.heal > m.heal && P.run.hp < maxHp(P)) return o.dmg ? 'Hits and heals you' : 'Heals you'; if (mine(o.q) < mine(m.q) - 2) return o.dmg ? 'Hits and protects you' : 'Protects you'; if (more('cracked')) return 'Cracks it: hits do 50% more'; if (more('poison')) return 'Its poison goes on for longer'; if (more('burn')) return 'Its burn goes on for longer'; if (more('drowse')) return 'Makes it sleepier'; if (more('bleed')) return 'Makes it bleed: hits do more'; return o.q.run.battle.me.might > m.q.run.battle.me.might ? 'Makes you stronger' : 'Good all round';
}
// With a rune picked, every other rune shows what joining it would add. In the first journeys the runes of the best spell glow as well: all of them, or the rest of the best one that uses what you have picked.
function partners() {
  const b = P.run.battle, sel = U.sel, out = {}; if (b.over || b.spells < 1 || sel.length > 2 || sel.length >= b.spells) return out;
  if (sel.length) b.hand.forEach((h, i) => { if (sel.includes(i)) return; const pv = previewSpell(P, [...sel, i]); let e = pv.sp.bonus; if (sel.length === 2) { const had = spellOf(sel.map(j => b.hand[j].r)).bonus; e = {}; for (const k in pv.sp.bonus) { const x = pv.sp.bonus[k] - (had[k] || 0); if (x > .4) e[k] = x; } } out[i] = { e, isNew: pv.isNew, stir: pv.sp.great && pv.isNew }; });
  if (P.stats.runs < 3 && (sel.length || !b.lesson)) { const o = advice().find(o => sel.every(i => o.ix.includes(i))); if (o) for (const i of o.ix) if (!sel.includes(i)) (out[i] = out[i] || { e: {} }).best = true; }
  return out; // after two journeys the best spell is yours to find, or to look up
}
// the spells in your hand: the best one, then the hardest hitting first
function handSpells() {
  const b = P.run.battle, seen = new Set(), L = advice().filter(o => { const k = o.key = spellKey(o.ix.map(i => b.hand[i].r)); return !seen.has(k) && seen.add(k); }); return [...L.slice(0, 1), ...L.slice(1).sort((x, y) => y.dmg - x.dmg || y.v - x.v)];
}
const spellSum = k => { const sp = spellOf(k.split('+')), e = addEff(addEff({}, sp.base), sp.bonus); for (const x in e) e[x] = Math.round(e[x]); return e; };
const spellRow = (rs, name, chips, o = {}) => `<${o.a ? 'button data-a="' + o.a + '"' : 'div'} class="sbRow ${o.cls || ''}">${o.why ? `<span class="whyB">${o.why}</span>` : ''}<span class="dots">${rs.map(runeDot).join('')}</span><span class="what"><b>${name}</b><span class="chips">${chips}</span></span>${o.tot ? `<span class="tot">${ico('dmg')}${o.tot}</span>` : ''}</${o.a ? 'button' : 'div'}>`;
function spellList() {
  const all = Object.keys(P.spells).filter(k => k.includes('+')), pick = U.bookRune, worth = k => effWorth(spellSum(k)), size = k => k.split('+').length, great = k => GREAT_WORDS[k] ? 'great' : '', row = k => spellRow(k.split('+'), spellOf(k.split('+')).name, effChips(spellSum(k)), { cls: great(k) });
  const wheel = `<div class="wheel" role="group" aria-label="Show spells with one rune">${RUNE_IDS.map(r => `<button data-a="bookRune:${r}" class="${pick === r ? 'on' : ''}" aria-pressed="${pick === r}" aria-label="${RUNES[r].n}" style="--c:${RUNES[r].c}">${glyph(r)}</button>`).join('')}</div>`;
  if (!pick) { const L = all.sort((a, b) => worth(b) - worth(a)); return `${wheel}<p class="dim">${L.length ? `<b>${L.length}</b> ${L.length === 1 ? 'spell' : 'spells'} found, strongest first. Tap a rune to see what goes with it.` : 'Nothing yet. Tap a rune to see what it adds to the others.'}</p><div class="sbList">${L.slice(0, 80).map(row).join('')}</div>${L.length > 80 ? '<p class="dim">Tap a rune to see the rest.</p>' : ''}`; }
  const pairs = RUNE_IDS.map(r => spellKey([pick, r])).map(k => ({ k, on: P.spells[k], v: effWorth(PAIR[k].e) })).sort((a, b) => !!b.on - !!a.on || b.v - a.v), other = k => { const q = k.split('+'); q.splice(q.indexOf(pick), 1); return q[0]; }, tri = all.filter(k => size(k) === 3 && k.split('+').includes(pick)).sort((a, b) => worth(b) - worth(a));
  return `${wheel}<div class="runeRow big">${runeDot(pick)}<div><b>${RUNES[pick].n}</b><p>${RUNES[pick].t}</p></div></div><h3>With one other rune <small>${pairs.filter(p => p.on).length} of 24 found</small></h3><div class="sbList">${pairs.map(p => p.on ? row(p.k) : spellRow([pick, other(p.k)], 'Not cast yet', twistChips(PAIR[p.k].e), { cls: 'unspoken' })).join('')}</div>${tri.length ? `<h3>With two other runes <small>${tri.length} found</small></h3><div class="sbList">${tri.slice(0, 60).map(row).join('')}</div>` : ''}`;
}
function bookSheet() {
  const b = P.run && P.run.phase === 'battle' && P.run.battle, hand = b && !b.over && b.spells > 0 && b.hand.length > 0; if (!hand && !['guide', 'combo'].includes(U.bookTab)) U.bookTab = 'all'; const tab = U.bookTab || 'hand';
  let body; if (tab === 'combo') body = comboGuide(); else if (tab === 'guide') body = typeWheel() + runeGuide(); else if (tab === 'hand') {
    const L = handSpells(), most = L.reduce((x, y) => y.dmg > x.dmg ? y : x), f = b.foes[U.target], rune = u => b.hand.find(h => h.u === u).r;
    const row = (o, i) => {
      const pv = previewSpell(P, o.ix), rs = pv.sp.runes, e = landing(shownEff(pv), f, rs), more = pv.isNew ? hiddenOf(pv.sp.bonus) : {}, why = i ? o === most && o.dmg > L[0].dmg && 'Most damage' : whyBest(o); for (const k of DMG_KEYS) delete e[k];
      return spellRow(rs, pv.isNew && rs.length > 1 ? 'Not cast yet' : pv.sp.name, setsOff(f, rs).map(s => `<span class="chip s-${SETOFF[s.id].on}">${ico(SETOFF[s.id].on)}<span class="w">${SETOFF[s.id].n}</span></span>`).join('') + effChips(e) + (count(more) ? surprise(more) : '') + habitSays(f, rs).replace(/<b class="n">(.*?)<\/b>/g, '<span class="w">$1</span>') + (pv.fade < 1 ? `<span class="chip s-fade">Repeat −${Math.round(100 - pv.fade * 100)}%</span>` : ''), { a: 'ready:' + o.ix.join(), cls: (pv.isNew ? 'unspoken' : '') + (i ? '' : ' best'), tot: o.dmg, why: why && `${why}${!i && o.then ? `<span class="dots">${ico('next')}${o.then.u.map(u => runeDot(rune(u))).join('')}</span>` : ''}` });
    }; body = `<p class="dim">The best for this moment, then the hardest hitting, burn and poison included. Tap one to pick up its runes.</p><div class="sbList good">${L.slice(0, 24).map(row).join('')}</div>`;
  } else body = spellList();
  modal(`<div class="tabs two">${[hand && ['hand', 'Good now'], ['combo', 'Combos'], ['guide', 'Runes'], ['all', 'Spells']].filter(Boolean).map(([k, t]) => `<button data-a="bookTab:${k}" class="${tab === k ? 'on' : ''}">${t}</button>`).join('')}</div>${body}`); $('#modal .sheet').classList.add('book');
}
const inBook = () => !$('#modal').hidden && $('#modal .book');
