// Screens, input and playback.
const SAVE_KEY = 'black-bestiary';
let P = null, S = { style: 'eclipse', sound: true, music: .6, fx: .8, amb: .7, fast: false, saver: false }, U = { sel: [], target: 0, busy: false, page: null, tab: null, team: null, fuse: [], open: null, coach: true };
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const app = () => $('#app'), wait = ms => new Promise(r => setTimeout(r, S.fast ? ms * .4 : ms));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ P, S })); INSTALL.kept(); } catch (e) { U.noSave = true; } }
// Beasts have been renamed since the first saves were made, so an older save has its names brought up to date once.
function adopt(o) {
  const to = id => id.startsWith('fuse:') ? 'fuse:' + id.slice(5).split(':').map(x => OLD_IDS[x] || x).join(':') : OLD_IDS[id] || id, walk = v => typeof v === 'string' ? to(v) : Array.isArray(v) ? v.map(walk) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [to(k), walk(x)])) : v;
  P = o.P.ids === 2 ? o.P : { ...walk(o.P), ids: 2 }; S = { ...S, ...o.S, style: 'eclipse' }; if (P.run && P.run.phase === 'end') comeHome(P); // a journey that ended before everyone in it came home
  scarvesToNecks(P); const w = P.run && P.run.reward; if (w && w.arms) { delete w.arms; Object.assign(w, prizes(P)); } // it was saved while choosing a weapon, and there are none any more
}
function load() { try { const o = JSON.parse(localStorage.getItem(SAVE_KEY)); if (o && o.P && o.P.v === SAVE_V) { adopt(o); return true; } } catch (e) { } return false; }

// ---------- small pieces ----------
const TERMS = {
  burn: 'Burn: hurts by this much when its turn starts, then halves.', poison: 'Poison: hurts by this much every turn, and drops by 1 each time.', chill: 'Chill: its next attack does this much less.', drowse: 'Sleepy: this builds up. When it is full, the beast falls asleep, misses its next turn, then wakes. Hitting it does not wake it.',
  cracked: 'Cracked: takes half as much damage again, for this many turns.', bleed: 'Bleed: every hit does this much extra. Drops by 1 each turn.', block: 'Shield: soaks up damage until your next turn.', ward: 'Armor: soaks up damage, and stays until it is used up.',
  thorns: 'Thorns: whatever attacks you takes this much.', regen: 'Healing: heals you by this much at the end of your turn, then halves.', shroud: 'Hidden: the next hit does half.', might: 'Strength: every hit does this much more, all fight long.', numb: 'Weakened: your spells do a quarter less this turn.', frail: 'Frail: you take a quarter more damage.', snare: 'Snared: you draw this many fewer runes next turn.', boost: `The next spell you cast is ${BOOST} times as strong.`,
  charge: 'Charge: using a beast\'s runes fills its big move.', fresh: 'A new spell is stronger the first time you cast it.', fade: 'A spell gets weaker each time you repeat it in the same fight.'
};
const LABEL = { block: 'Shield', ward: 'Armor', shroud: 'Hidden', regen: 'Healing', drowse: 'Sleepy', might: 'Strength', frail: 'Frail', numb: 'Weakened', snare: 'Snared', boost: 'Next spell' };
const cap = s => s[0].toUpperCase() + s.slice(1);
const ICON = {
  hour: 'M5 1h14v3.500c0 3-3.500 5-5 7.500 1.500 2.500 5 4.500 5 7.500V23H5v-3.500C5 16.500 8.500 14.500 10 12 8.500 9.500 5 7.500 5 4.500zM8 4c.4 1.700 2.400 3 4 5 1.600-2 3.600-3.300 4-5z', chest: 'M3 10.500V9c0-3.500 2-5.500 5-5.500h8c3 0 5 2 5 5.500v1.500h-6.500V9h-5v1.500zM3 12.500h6.500V15h5v-2.500H21V21H3zM11 10.500h2V13.500h-2z',
  chestOpen: 'M4 9L3 4.500C5 2 7 1 9 1h7c3 0 5 1.500 5 4v4h-3L16 6H8L6 9zM3 11.500h6.500V14h5v-2.500H21V21H3zM11 6.500l1-2 1 2 2 .5-2 1-1 2-1-2-2-1z', hat: 'M12 1.500c1.500 3 3.500 8 4.500 13.500 3.500.6 5.500 1.700 5.500 3 0 2.200-4.500 3.500-10 3.500S2 20.200 2 18c0-1.300 2-2.400 5.500-3C8.500 9.500 10.500 4.500 12 1.500zM8.500 13.500c2 .8 5 .8 7 0l-.4-1.600c-2 .7-4.200.7-6.200 0z', crownOf: 'M4 19L2 7l6 4 4-8 4 8 6-4-2 12zM5 21h14v2H5z',
  dmg: 'M5 3c1 6 0 11-3 17 5-4 7-10 7-16zM12 2c1 7-1 13-4 19 6-5 8-12 8-18zM19 3c1 6-1 11-4 16 5-4 7-9 7-14z', all: 'M12 1l2 7 7-3-3 6 5 3-6 1 1 7-6-5-6 5 1-7-6-1 5-3-3-6 7 3z', quick: 'M2 8l10-3-4 5zM5 15l13-4-5 6zM11 21l11-3-4 5z',
  block: 'M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5zM12 5.500L7 7.300v2.200h4.200V6zM13 6v3.500h4V7.300zM7 11.300c.1 1.200.4 2.300.9 3.300h3.300v-3.300zM13 11.300v3.300h3c.5-1 .9-2.100 1-3.300z', ward: 'M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5zM12 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 9a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  burn: 'M12 1c1 5 7 7 7 13.500a7 7 0 0 1-14 0C5 11 7.500 9.500 7 6c2.500 1 3.500 2.500 3.500 4.500C12 8.500 13 5 12 1z', poison: 'M12 1c4 6 7.500 9.500 7.500 14a7.500 7.500 0 0 1-15 0C4.500 10.500 8 7 12 1zM9 12.500a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM15 12.500a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM10.500 18v2h3v-2z', bleed: 'M12 1c4 6 7.500 9.500 7.500 14a7.500 7.500 0 0 1-15 0C4.500 10.500 8 7 12 1z',
  chill: 's:M12 2v20M3.300 7l17.400 10M3.300 17L20.700 7M9 3.500l3 3 3-3M9 20.500l3-3 3 3', drowse: 's:M3 9c4 6 14 6 18 0M6 13.500L4 17M12 14.500V19M18 13.500l2 3.500', cracked: 's:M13 2L9 9l5 4-5 9M9 9L4 10M14 13l5-1', thorns: 'M12 1l2.500 7 7-3-3.500 6.500L23 14l-6.500 1 1 7L12 17.500 6.500 22l1-7L1 14l5-2.500L2.500 5l7 3z',
  regen: 'M4 21C3 9 10 4 21 3c0 11-6 17-14 16l7-10-9 12z', heal: 'M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z', shroud: 'M12 2C6 2 4 8 4 14v8l4-3 4 3 4-3 4 3v-8c0-6-2-12-8-12zM9 9a1.600 2 0 1 0 0 4 1.600 2 0 0 0 0-4zM15 9a1.600 2 0 1 0 0 4 1.600 2 0 0 0 0-4z', might: 'M12 1l9 10h-5v4H8v-4H3zM8 17h8v4H8z', boost: 'M12 1l8 7v4l-8-7-8 7V8zM12 8l8 7v4l-8-7-8 7v-4zM12 15l8 7v1h-4l-4-3.500L8 23H4v-1z',
  numb: 's:M12 12a2 2 0 1 1 2 2 5 5 0 1 1 3-6 8 8 0 1 1-12-2', frail: 'M11 20C5 15 2 12 2 8a5 5 0 0 1 8-4l-1 5 4 3-3 3zM14 19l2-4-4-4 1-6a5 5 0 0 1 9 3c0 4-3 7-8 11z', snare: 's:M12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400M12 7l3.500 1.500L17 12l-1.500 3.500L12 17l-3.500-1.500L7 12l1.500-3.500z', strip: 'M11 2L4 5v6c0 5 3 9 7 11l1-6-3-4 4-4zM15 3l1 5-3 4 3 4-2 5c4-2 6-6 6-10V5z',
  drain: 'M12 23l-8-9h5V8h6v6h5zM7 2h10v3H7z', leech: 'M4 2h16l-2 8-2-3-1 9-3 7-3-7-1-9-2 3z', wind: 'M14 1L4 13h6l-2 10L20 9h-7z', draw: 'M6 2h9a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM10.500 7L7 11.500l3.500 4.500 3.500-4.500zM19 6l2 1v12l-2 1z', next: 's:M4 12a8 8 0 1 0 3-6.200M7 2v4h4M12 8v4l3 2', charge: 'M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z', cleanse: 's:M3 14c3-3 6-3 9 0s6 3 9 0M3 19c3-3 6-3 9 0s6 3 9 0M12 2v7M8.500 5.500h7',
  marrow: 'M12 1.500l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1zM5 15l.8 2.200L8 18l-2.200.8L5 21l-.8-2.200L2 18l2.200-.8z',
  ty_forge: 'M12 1c1 5 7 7 7 13.500a7 7 0 0 1-14 0C5 11 7.500 9.500 7 6c2.500 1 3.500 2.500 3.500 4.500C12 8.500 13 5 12 1zM12 13.500c-1.800 1.800-2.800 3-2.800 4.500a2.800 2.800 0 0 0 5.600 0c0-1.500-1-2.700-2.800-4.500z', ty_deep: 'M12 1c4 6 7.500 9.500 7.500 14a7.500 7.500 0 0 1-15 0C4.500 10.500 8 7 12 1zM8 14.500c0 2.600 1.600 4.300 4 4.500v-1.600c-1.500-.2-2.400-1.300-2.400-2.900z',
  ty_wild: 'M21 3C9 3 3 8.500 3 16c0 1.500.3 3 .8 4.200C6 14 10 10.500 16 8.500 11 12 8 15.500 6.300 21c9.700.8 14.700-6 14.700-18z', ty_grave: 'M12 12.500c3 0 6 3.200 6 6 0 1.700-1.200 2.500-2.700 2.500-1.300 0-2-.6-3.300-.6s-2 .6-3.300.6C7.200 21 6 20.200 6 18.500c0-2.800 3-6 6-6zM5 9a2 2.700 0 1 1 0 5.400A2 2.700 0 0 1 5 9zM19 9a2 2.700 0 1 1 0 5.400A2 2.700 0 0 1 19 9zM9 3.500a2 2.900 0 1 1 0 5.800 2 2.900 0 0 1 0-5.800zM15 3.500a2 2.900 0 1 1 0 5.800 2 2.900 0 0 1 0-5.800z',
  ty_sky: 'M7 19a5 5 0 0 1-.6-10A6.500 6.500 0 0 1 19 10.200 4.500 4.500 0 0 1 18.500 19z', ty_veil: 'M15.500 2.500a10 10 0 1 0 6 13.500 8 8 0 0 1-6-13.500zM18 5l.8 2.200L21 8l-2.200.8L18 11l-.8-2.200L15 8l2.200-.8z',
  tick: 's:M4 13l5 5L20 6', pen: 's:M16.500 3l4.500 4.500L9 19.500 3.500 20.500 4.500 15zM14 5.500l4.500 4.500', menu: 's:M4 7h16M4 12h16M4 17h16', swap: 's:M4 9h14l-4-4M20 15H6l4 4', skip: 's:M5 5l8 7-8 7zM18 5v14', lock: 'M12 2a5 5 0 0 0-5 5v3H5v11h14V10h-2V7a5 5 0 0 0-5-5zM9.500 10V7a2.500 2.500 0 0 1 5 0v3z',
  finger: 'M9 2.500a2 2 0 0 1 4 0V10l5.500 1.300a3 3 0 0 1 2.300 3.200L20 19a4 4 0 0 1-4 3.500h-4a4 4 0 0 1-3.200-1.600L4 14.500a1.800 1.800 0 0 1 2.700-2.300L9 14z', paw: 's:M12 11.500c-3 0-5.600 2.800-5.600 5.300 0 1.900 1.400 3 3 3 1.100 0 1.700-.5 2.600-.5s1.500.5 2.600.5c1.600 0 3-1.100 3-3 0-2.500-2.600-5.300-5.600-5.300zM4.600 9.200v1.800M9 4.600v2.400M15 4.600v2.400M19.400 9.200v1.800', rings: 's:M9 17.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11M15 17.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11', star4: 's:M12 3l2.300 6.700L21 12l-6.700 2.300L12 21l-2.300-6.700L3 12l6.700-2.300z', bag: 's:M5.500 8.500h13l1 11.500h-15zM8.500 8.500v-1a3.500 3.500 0 0 1 7 0v1', set: 's:M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5', help: 's:M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.300 9.500a2.700 2.700 0 1 1 4 2.300c-.9.500-1.300 1-1.300 2M12 17v.1', trinket: 'M8 3h8v2l-1 1v3c3.500 1.300 5 4 5 7 0 4-3.500 6-8 6s-8-2-8-6c0-3 1.500-5.700 5-7V6L8 5zM12 12l-3 3.500 3 3.500 3-3.500z',
  book: 's:M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', echo: 's:M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4M7 12a5 5 0 0 1 5-5M4 12a8 8 0 0 1 8-8M17 12a5 5 0 0 1-5 5M20 12a8 8 0 0 1-8 8', fresh: 'M12 1l2.500 8.500L23 12l-8.500 2.500L12 23l-2.500-8.500L1 12l8.500-2.500z', fade: 's:M4 6h16M6 12h12M9 18h6', ail: 'M7 3a5 5 0 1 0 0 10A5 5 0 0 0 7 3zM17 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 13a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z'
};
const ico = (k, c = '') => { const d = ICON[k] || ICON.fresh, s = d.startsWith('s:'); return `<svg class="ic ${s ? 'ln' : ''} ${c}" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${s ? d.slice(2) : d}"/></svg>`; };
const mark = (kind, icons, num, words, tip) => `<span class="chip s-${kind}" ${tip ? `data-tip="${tip}"` : `data-tip-text="${esc(words)}"`} aria-label="${esc(words)}">${icons.map(i => ico(i)).join('')}<b class="n">${num}</b><span class="w">${words}</span></span>`;
const chip = (k, n) => mark(k, [k], n === true ? '' : n, (LABEL[k] || cap(k)) + (n === true ? '' : ' ' + n), k);
const runeDot = r => `<span class="dot" style="--c:${RUNES[r].c}" data-tip-text="${RUNES[r].n}: ${RUNES[r].t}">${glyph(r)}</span>`;
// round portraits come in close on the face, wherever the rig says it is
const faceOf = id => { const r = RIGS[plainOf(id)], E = r.e, n = E.length, h = r.s || .06, u = n ? E.reduce((s, e) => s + e[0], 0) / n + h * .35 : r.p[0] - .05, v = n ? E.reduce((s, e) => s + e[1], 0) / n + h * .55 : r.p[1] - .09, z = n ? Math.max(1.5, Math.min(3, .26 / h)) : 1.7; return `--fx:${((.5 - u * z) * 100).toFixed(1)}%;--fy:${((.46 - v * z) * 100).toFixed(1)}%;--fz:${z.toFixed(2)}`; };
const pic = (id, cls = '', px = 220, sil = false) => { const url = beastPic(id, px), late = url === BLANK; return `<img class="bp ${cls} ${sil ? 'sil' : ''} ${late ? 'wet' : ''}" alt="${sil ? 'Unknown beast' : esc(beast(id).name)}" draggable="false" decoding="async" loading="lazy" style="--rc:${RUNES[beast(id).runes[0]].c}" ${late ? `data-art="b/${id}"` : ''} src="${url}">`; };
const known = id => P.beasts[id] && P.beasts[id].seen > 0;
// In a fight everything is a small drawing and a number. The words come back when you tap one.
const EL = { a: '# damage to all', b: 'Burn #', B: 'Burn all #', p: 'Poison #', P: 'Poison all #', c: 'Chill #', C: 'Chill all #', z: 'Sleepy #', Z: 'All sleepy #', k: 'Crack #', l: 'Bleed #', y: 'Burn, poison and chill +#', g: 'Shield #', w: 'Armor #', t: 'Thorns #', r: 'Healing #', e: 'Heal #', s: 'Hidden #', n: 'Draw #', N: 'Draw # next turn', u: 'Charge #', v: 'Strength #', o: 'Cleanse', i: 'Shield from #0% of its attack', x: `Next spell ×${BOOST}` };
const EKIND = { a: 'dmg', m: 'dmg', d: 'dmg', b: 'burn', B: 'burn', p: 'poison', P: 'poison', c: 'chill', C: 'chill', z: 'drowse', Z: 'drowse', k: 'cracked', l: 'bleed', y: 'poison', g: 'block', w: 'ward', t: 'thorns', r: 'regen', e: 'regen', s: 'shroud', i: 'block', v: 'might', x: 'boost' };
const EPIC = { a: ['all', 'dmg'], B: ['all', 'burn'], P: ['all', 'poison'], C: ['all', 'chill'], Z: ['all', 'drowse'], k: ['cracked'], l: ['bleed'], b: ['burn'], p: ['poison'], c: ['chill'], z: ['drowse'], y: ['ail'], g: ['block'], w: ['ward'], i: ['block'], t: ['thorns'], r: ['regen'], e: ['heal'], s: ['shroud'], n: ['draw'], N: ['next', 'draw'], u: ['charge'], v: ['might'], o: ['cleanse'], x: ['boost'], d: ['dmg'], G: ['dmg'], H: ['dmg'], S: ['dmg'], m: ['quick'] };
const sigIcons = (e, n = 4) => [...new Set(Object.keys(e).flatMap(k => EPIC[k] || []))].slice(0, n).map(k => ico(k)).join('');
function effChips(e, hit) {
  const o = [], d = hit != null ? hit : (e.d || 0) + (e.G || 0) + (e.H || 0) + (e.S || 0); if (d) o.push(mark('dmg', ['dmg'], d, `${d} damage`));
  if (e.m) o.push(mark('dmg', ['quick'], (e.mh || '') + '×' + e.m, e.mh ? `${e.m} quick hits of ${e.mh}` : `${e.m} quick hits`));
  for (const k of 'xaklbBpPcCzZygwitresnNuvo') if (e[k]) o.push(mark(EKIND[k] || 'misc', EPIC[k], k === 'o' ? '' : k === 'x' ? '×' + BOOST : k === 'i' ? e[k] + '0%' : e[k], EL[k].replace('#', e[k]), TERMS[EKIND[k]] && !'ayie'.includes(k) ? EKIND[k] : ''));
  return o.join('');
}
function estimate(e, f, runes) {
  const b = P.run.battle, me = b.me; if (!f || !(e.d || e.G || e.H || e.S)) return null; let d = (e.d || 0);
  if (e.G) d += me.block + me.ward > 0 ? Math.round(e.G / 2) : e.G; if (e.S) d += e.S + 2 * ailments(f).length; if (e.H) d += f.hp < f.max / 2 ? e.H * 2 : e.H;
  if (runes && strikesWeak(f.id, runes)) d = Math.round(d * WEAK_HIT); if (runes) d = Math.max(1, Math.round(d * cutOn(f, runes))); d += me.might + f.bleed; if (f.cracked) d = Math.round(d * 1.5); if (f.shroud) d = Math.ceil(d / 2); if (f.slab) d = Math.ceil(d / 2); if (beast(f.id).rule === 'shell') d = Math.min(18, d); return d;
}
const bar = (hp, max, cls = '') => `<div class="bar ${cls}"><i style="width:${Math.max(0, hp / max * 100)}%"></i><b><span class="hpn">${hp}</span>/<span class="mxn">${max}</span></b></div>`;
const btn = (a, t, cls = '', dis = false) => `<button class="btn ${cls}" data-a="${a}" ${dis ? 'disabled' : ''}>${t}</button>`;
function skin() { const r = P && P.run && P.run.region, Q = r ? REGIONS[r] : { c: '#b9a2ff', c2: '#1d1430' }; document.documentElement.dataset.style = S.style; document.documentElement.style.setProperty('--region', Q.c); document.documentElement.style.setProperty('--region2', Q.c2); if (S.style === 'eclipse') trim(Q.c); }
// Eclipse panels: a stone grain, and a frame with worked corners in the region's color.
let GRAIN = '';
function trim(c) {
  if (!GRAIN) { const v = mkCanvas(192, 192), g = v.getContext('2d'), im = g.createImageData(192, 192), d = im.data; for (let y = 0, i = 0; y < 192; y++) for (let x = 0; x < 192; x++, i += 4) { const k = Math.min(1, x / 24, y / 24), n = (a, b) => .5 + (fbm(a * .16, b * .16, 3) - .5) * .35 + (vn(a * .9, b * .9) - .5) * .5 + (vn(a * .07, b * .9) - .5) * .25, q = lerp(n(x + 192, y), n(x, y), Math.min(1, x / 40)), r = lerp(n(x, y + 192), q, Math.min(1, y / 40)) - .5; d[i] = d[i + 1] = d[i + 2] = r > 0 ? 255 : 0; d[i + 3] = Math.min(26, Math.abs(r) * (r > 0 ? 34 : 80)); } g.putImageData(im, 0, 0); GRAIN = `url(${v.toDataURL()})`; }
  const a = rgb(mix(c, '#8d80ac', .45)).replace(/ /g, ''), b = rgb(mix(c, '#3a3154', .72)).replace(/ /g, ''), q = "<g id='q' fill='none' stroke='" + a + "' stroke-width='1.3'><path d='M2 30V9Q2 2 9 2H30'/><path d='M7 25V13Q7 7 13 7H25' stroke='" + b + "'/><path d='M7 25Q12 21 9 16Q16 18 16 9Q21 12 25 7'/><circle cx='6.6' cy='6.6' r='1.7' fill='" + a + "'/></g>", svg = "<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' width='90' height='90'>" + q + [90, 180, 270].map(r => "<use xlink:href='#q' transform='rotate(" + r + " 45 45)'/>").join('') + "<path d='M30 2H60M30 88H60M2 30V60M88 30V60' stroke='" + b + "' stroke-width='1.3'/></svg>", s = document.documentElement.style;
  s.setProperty('--grain', GRAIN); s.setProperty('--frame', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
}
const wide = () => innerWidth > 760;
const volumes = () => `<div class="vols">${[['music', 'Music'], ['amb', 'Surroundings'], ['fx', 'Effects']].map(([k, n]) => `<label class="vol"><span>${n}</span><input type="range" min="0" max="100" step="5" value="${Math.round(S[k] * 100)}" data-vol="${k}" ${S.sound ? '' : 'disabled'}><output>${Math.round(S[k] * 100)}%</output></label>`).join('')}</div>`;
const scene = (r, elder) => wide() ? scenePic(r, 1400, 720, elder) : scenePic(r, 760, 700, elder);

// ---------- router ----------
// The region's own music, with its fight and Elder layers on top when there is something to fight.
function score() { const r = P && P.run, b = r && r.phase === 'battle' && r.battle, on = b && !b.over ? b.foes.some(f => beast(f.id).elder) ? 2 : 1 : 0, out = r && r.region && r.phase !== 'end', at = [out && (!r.at || on) ? r.region : 'den', on]; /* a fight in your own yard has the music of whatever came over the wall */ MUS.set(...at); AMB.set(out && !r.at ? r.region : 'den', on, r && !U.page ? r.phase : ''); }
// What comes next is shown for a moment, and then you are there. A touch goes at once; an open menu holds everything.
let walkT = 0; const WALK = () => P.run.step >= STEPS ? 3200 : S.fast ? 1500 : 2800;
function walkOn() { const run = P.run, go = () => { if (!P || P.run !== run || run.phase !== 'path' || U.page) return; if (!$('#modal').hidden || document.hidden || TOUR.on) { walkT = setTimeout(go, 600); return; } ACT.path(0); }; walkT = setTimeout(go, WALK()); }
function show() {
  clearTimeout(walkT);
  skin(); score(); hideTip(); SCENE_ELDER = false; const run = P && P.run; let h, cls;
  if (!P) [h, cls] = U.starting ? [viewStart(), 'inYard'] : [viewWelcome(), 'welcome'];
  else if (U.page) [h, cls] = [PAGES[U.page](), 'page p-' + U.page];
  else if (!run && P.story && P.story.home === 1) [h, cls] = [viewLast(), 'inYard'];
  else if (!run) [h, cls] = [viewDen(), 'den'];
  else if (run.phase === 'battle') { viewBattle(); INSTALL.card(); return; }
  else if (run.phase === 'sky') { viewSky(); return; }
  else if (run.phase === 'shadow') { viewShadow(); return; }
  else if (TALE_ID[run.phase]) { viewTale(); return; }
  else if (run.at && run.phase === 'path') [h, cls] = [viewGate(), 'inYard']; // still in your own yard: the way out is through the gate
  else [h, cls] = [frame(RUNVIEW[run.phase]()), 'run r-' + run.phase];
  app().className = cls; app().innerHTML = h; app().scrollTop = 0; save(); tallyUp(); if (run && !U.page && run.phase === 'end' && run.won && !run.cheered) { run.cheered = 1; SND.win(true); CHEER.play({ col: '#ffcf5a', big: true, ms: 2600 }); } if (run && !U.page && run.phase === 'reward' && run.reward.elder && !run.reward.cheered) { run.reward.cheered = 1; save(); SND.win(true); CHEER.play({ col: REGIONS[run.region].c, big: true, ms: 2600 }); } if (run && !U.page && run.phase === 'path' && !run.at) walkOn();
  INSTALL.card(); floors(); AIR.mount($('.coverArt'), FACE_AT); LIVE.cover(); if (run) AIR.mount($('.runMain'), hereAt(run) || 'home', 'center', .4); YARD.up();
}
// where the ground lies in the picture behind each page on a phone, so the horizon sits behind the beasts and not off the screen
// a small window onto a place, for a beast to stand in on a card or a page; .spot in altar.css
const spot = (region, elder) => `<i class="spot" style="background-image:url(${scenePic(REGIONS[region] || region === 'home' ? region : 'veil', 1, 1, elder)})"></i>`;
const spots = () => $$('.spot').forEach(e => sceneFit(e, e.clientHeight * .9));
function floors() { spots(); if (wide()) return; const H = innerHeight; for (const [q, k] of [['.coverArt', .64], ['.runMain', .6], ['.yard', .6]]) { const e = $(q); if (e) { e.dataset.floor = Math.round(H * k); sceneFit(e); } } $$('.door').forEach(e => sceneFit(e, e.clientHeight * 1.15)); }
// Turning a phone, or stretching the window, changes which picture of a place fits: the tall one or the wide one. Swap it where it hangs, without drawing the page again.
let WIDE = wide();
function rehang() {
  const w = wide(); if (w === WIDE) return; WIDE = w; const all = [...Object.keys(REGIONS).flatMap(r => ['', '-elder', '-night'].map(k => 'p/' + r + k)), 'p/home', 'p/home-morning'], from = w ? '' : '-wide', to = w ? '-wide' : '';
  for (const e of $$('[style*="background-image"]')) for (const n of all) { const u = PICS[n + from] && ART.url(n + from); if (u && e.style.backgroundImage.includes(u)) { e.style.backgroundImage = e.style.backgroundImage.replace(u, ART.url(n + to)); if (!e.matches('.spot')) sceneFit(e); break; } }
  floors(); if ($('.duel')) pitch(); for (const m of AIR.list) m.k = 0; LIVE.look = 0; wake();
}
addEventListener('resize', rehang);
function viewWelcome() {
  return `<div class="cover"><div class="coverArt" style="background-image:url(${scene(FACE_AT)})">${pic(FACE, 'coverBeast', 420)}</div>
  <div class="coverText"><h1>${GAME}</h1><p class="lead">Draw runes into spells. Befriend mythical beasts. Bring back the stars.</p>${btn('begin', 'Play', 'big')}${INSTALL.alone && INSTALL.apple ? btn('haveSave', 'I have a save', 'getB') : INSTALL.button()}</div></div>`;
}
const count = o => Object.keys(o).length, boundCount = () => BEAST_IDS.filter(i => P.beasts[i] && P.beasts[i].bound).length;
// ---------- home ----------
// The bar along the bottom is the same on the home page and on every page behind it, and each room keeps its place. A room appears once there is something in it. A dot is something new, a number is talent points to spend
const NEW = '<i class="newDot"></i>';
const ROOMS = () => [['beasts', 'Beasts', 'paw', 1, unseen().length ? NEW : ''], ['fuse', 'Fusing', 'rings', count(P.hybrids) || P.bonded.length > 3, newKin().length ? NEW : ''], ['talents', 'Talents', 'star4', P.level > 1 || count(P.talents) || count(P.relics), P.marks > 0 ? `<i>${P.marks}</i>` : ''], ['book', 'Collection', 'book', 1, ''], ['shop', 'Shop', 'bag', cartOpen(), '']];
const roomBar = on => `<nav class="rooms" aria-label="Pages">${ROOMS().filter(r => r[3] || r[0] === on).map(([k, t, pi, , n]) => `<button data-a="page:${k}" ${on === k ? 'class="on" aria-current="page"' : ''}><span>${ico(pi)}${n}</span>${t}</button>`).join('')}</nav>`;
// a page behind the home page: the way back, its name, and the bar. o.back, o.to: where the way back goes, and what that is called
const room = (on, title, body, o = {}) => `<header class="roomT"><button class="backT" data-a="page:${o.back || ''}"><i></i>${o.to || 'Home'}</button><h1>${title}</h1></header><section class="wrap ${o.cls || ''}">${body}</section>${roomBar(on)}`;
// two or three sides of one page
const sides = (a, L, on) => `<div class="tabs" style="--n:${L.length}">${L.map(([k, t, n]) => `<button data-a="${a}:${k}" class="${on === k ? 'on' : ''}" aria-pressed="${on === k}"><span>${t}${n || ''}</span></button>`).join('')}</div>`;
const levelLine = () => `<div class="level"><b>Level ${P.level}</b><div class="xp"><i style="width:${P.xp / xpFor(P.level) * 100}%"></i></div><span>${P.xp} of ${xpFor(P.level)}</span></div>`;
// Your yard at night, with the beasts that come with you standing in it (yard.js brings them to life). Tap one to send another in its place. Everything else is a page behind the bar
function viewDen() {
  const T = teamOf(P).map(u => P.bonded.find(b => b.uid === u)), solo = P.bonded.length < 2, more = P.bonded.length > T.length && T.length < TEAM_START;
  return yardPage('home n' + T.length, `<div class="homeT"><h1>${GAME}</h1><button class="gear" data-a="page:options" aria-label="Settings">${ico('set')}</button>${UPDATE.button()}</div>
    ${T.map((t, i) => yardB(t, i, { a: solo ? 'mine:' + t.uid : 'team:' + i, flip: i === 1, n: solo ? callOf(t) : `${callOf(t)}, level ${t.lv}. Change` })).join('')}${more ? `<button class="addB b${T.length}" data-a="team:${T.length}"><i>+</i>Add one</button>` : ''}
    <div class="homeGo">${P.tips.lesson ? hardPick() : ''}${btn('descend', 'Play', 'big')}</div>${roomBar('')}`);
}
function beastCard(id, o = {}) {
  const B = beast(id); return `<button class="card beast ${o.on ? 'on' : ''} ${B.rarity}" ${o.a ? `data-a="${o.a}"` : ''} aria-pressed="${!!o.on}">${o.t ? fig(o.t, 220) : pic(id, '', 220)}${tyTag(B.region)}<b>${o.t ? esc(callOf(o.t)) : B.name}</b>${o.lv ? `<span class="lv">Level ${o.lv}</span>` : ''}<span class="dots">${B.runes.map(runeDot).join('')}</span></button>`;
}

// ---------- pages ----------
const PAGES = {
  beasts: () => viewBeasts(),
  talents: () => room('talents', 'Talents', powers('talents') + levelLine() + `<p class="dim">${P.marks > 0 ? `You have <b>${P.marks}</b> ${P.marks > 1 ? 'points' : 'point'} to spend.` : 'You earn a point each level.'}</p><div class="grid talents">${Object.keys(TALENTS).map(t => { const T = TALENTS[t], h = P.talents[t] || 0; return `<button class="card talent ${h >= T.max ? 'done' : ''}" data-a="talent:${t}" ${h >= T.max || P.marks < T.cost ? 'disabled' : ''}><b>${T.n}</b><p>${T.d || modText(T.m)}</p><span class="pips">${Array.from({ length: T.max }, (_, i) => `<i class="${i < h ? 'on' : ''}"></i>`).join('')}</span><small>${h >= T.max ? 'Learned' : T.cost + (T.cost > 1 ? ' points' : ' point')}</small></button>`; }).join('')}</div>`),
  relics: () => room('talents', 'Talents', powers('relics') + `<p class="dim">Every Elder you beat gives you one. Beat it again, even in a friendly match, to make the relic stronger, up to rank 5. Wear up to three.</p><div class="grid talents">${Object.keys(RELICS).map(r => { const k = P.relics[r]; return k ? `<button class="card talent ${P.worn.includes(r) ? 'on' : ''}" data-a="wear:${r}" aria-pressed="${P.worn.includes(r)}"><b>${RELICS[r].n}</b><p>${modText(RELICS[r].m, k)}</p><small>Rank ${k}, from ${ELDERS[r].name}${P.worn.includes(r) ? '. Worn' : ''}</small></button>` : `<div class="card talent locked"><b>Not found</b><p>An Elder of ${REGIONS[ELDERS[r].region].n} keeps it.</p></div>`; }).join('')}</div>`),
  fuse: () => viewFusing(),
  book: () => U.tab ? room('book', SHELF[U.tab][0], BOOK[U.tab](), { back: 'book', to: 'Collection' }) : room('book', 'Collection', shelf()),
  shop: () => room('shop', "The Peddler's cart", shopBody()),
  options: () => room('', 'Settings', `<h2>Sound</h2>${volumes()}<div class="row">${btn('sound', S.sound ? 'Mute everything' : 'Turn sound on')}</div><h2>Play</h2><div class="row">${btn('page:help', 'How to play')}${btn('fast', 'Fast animations: ' + (S.fast ? 'on' : 'off'))}${btn('saver', 'Battery saver: ' + (S.saver ? 'on' : 'off'))}${btn('guard', 'Guarding: ' + (S.autoGuard ? 'automatic' : 'by hand'))}${btn('calm', 'Star and shadow clocks: ' + (S.unhurried ? 'off' : 'on'))}</div>
    ${INSTALL.on ? `<h2>On your home screen</h2><p class="dim">It opens full screen and plays with no signal.</p><div class="row">${INSTALL.button()}</div>` : ''}<h2>Your save</h2><p class="dim">The game saves by itself, on this device. To move it to another one, copy the save here and paste it there.</p><div class="row">${btn('export', 'Copy my save')}${btn('import', 'Load a pasted save')}${btn('wipe', U.wipe ? 'Tap again to erase everything' : 'Start over', 'warn')}</div><textarea id="saveText" aria-label="Save text" placeholder="Paste a save here"></textarea><p id="saveMsg" class="dim" role="status"></p>`),
  help: () => room('', 'How to play', `${P && !P.run ? `<div class="row">${btn('practice', 'Play the first fight again', 'big')}</div>` : ''}${helpBody()}`, { cls: 'help', back: 'options', to: 'Settings' })
};
// relics are a second kind of talent, so they share its page
const powers = on => count(P.relics) ? sides('page', [['talents', 'Talents'], ['relics', 'Relics']], on) : '';
const helpBody = () => `${helpCards()}<h2>Which type beats which</h2>${typeWheel()}<h2>Combos</h2>${comboGuide()}<h2>How beasts behave</h2>${habitGuide()}<h2>What each rune does</h2>${runeGuide()}
    <h2>Keyboard</h2><p>1 to 8 pick runes, Enter casts, Space guards, R swaps the picked runes, E ends the turn, Tab changes target, Z X C V N use big moves, and B opens the spellbook.</p>`;
// how to play, in pictures
const helpCards = () => `<div class="how">${[
  ['finger', 'Cast', 'Draw a line through one, two or three runes, then drag up and let go over a beast. You can use three runes each turn, together or one at a time. The rest stay in your hand.'],
  ['fresh', 'Combos', 'Join two runes for 10% more, three for 20%, and every pair adds something of its own. A spell you have never cast before is 25% stronger.'],
  ['burn', 'Set it off', 'Burn, chill, poison and sleepiness stay on a beast until a later spell with the right type of rune sets them off, all at once. That rune shows a small sign.'],
  ['drowse', 'Sleep', 'Sleepiness builds up. When the bar is full, it falls asleep and misses its next turn, then it wakes. Hitting it does not wake it. The same beast takes more to put to sleep each time.'],
  ['might', 'Hit the weak spot', 'Every beast has a type and a weakness, shown above it. Runes with the arrow hit its weak spot. They are 50% stronger, and each hit lights a star, which makes it easier to befriend after the fight.'],
  ['wind', 'Huge blows', 'Some beasts gather themselves for a huge blow. Hit the weak spot or set something off before it lands, and it never comes.'],
  ['block', 'Guard', 'When a beast attacks, a white ring closes in on the one it is after. Tap as the ring crosses the gold band and only a quarter of the blow gets through. On the blue band, a bit more than half.'],
  ['charge', 'Big moves', 'Using a beast\'s runes fills the ring around it, and so does every beast you beat. When it glows, tap it.'],
  ['fresh', 'Befriend', 'After a fight, trace the beast\'s stars in one unbroken line before the clock runs out, and it joins you. Stars you lit in the fight are already done.'],
  ['star', 'The Elders', 'Each of the twelve Elders is trying to put the dark sky right alone, and doing harm. Beat one, then trace its stars, and it can stop: its land is well again, and its stars hang over your house. If they get away, it goes on as before. Go back, and more of its stars stay lit each time. Once you have helped one, it still likes a match.'],
  ['lock', 'True names', 'Each Elder has a true name of four runes. Every one you cast hurts it. A lock means none of your beasts carries that rune, so you cannot find it this time. You can always win without the name.'],
  ['crownOf', 'Lands', 'Beat the Elder at the end of a land to clear it. Its Elder offers a gift that changes the rules for the rest of that journey. Each Elder keeps a different one.'],
  ['marrow', 'Fusing', 'At home, two beasts can become one that is stronger than both. Some pairs make a special beast with a body and a big move of its own, and two of those can make a great beast. You can separate them again whenever you like.'],
  ['marrow', 'Stardust', 'Fights leave stardust behind. At home it raises a beast by a level, fuses two of them, and buys clothes. On a journey it buys back health between fights, and other prizes to choose from. Each of those costs more the more you use it.'],
  ['might', 'Difficulty', 'Easy, Medium, Hard or Brutal. You choose it above the Play button, before every journey. The harder ones pay more.'],
  ['chest', 'Goals', 'Most fights have a goal. Meet it and you choose a reward afterwards.'],
  ['hat', 'Clothes', 'Some wild beasts wear something. Beat one, and what it wore is yours. There is more in lairs, chests and the shadow game, with the Elders, and on the Peddler\'s cart. You dress them at home, under Your beasts. Many pieces help you while the beast that wears them travels with you.'],
  ['heal', 'If you lose', 'You keep your level, talents, relics, clothes and spells, and every beast that was still with you.']
].map(([i, h, t]) => `<div>${ico(i)}<span><b>${h}</b><p>${t}</p></span></div>`).join('')}</div>`;
const typeWheel = () => `<div class="wheelT">${['deep', 'forge', 'wild', 'grave', 'veil', 'sky'].map(f => { const x = Object.keys(WEAK).find(k => WEAK[k] === f); return `<div>${tyTag(f)}<i>${ico('dmg')}</i>${tyTag(x)}<small>${WHY[x]}</small></div>`; }).join('')}</div>`;
const runeGuide = () => `<div class="guide">${Object.keys(REGIONS).map(f => `<section style="--c:${REGIONS[f].c}"><h3>${tyTag(f)}</h3>${RUNE_IDS.filter(r => RUNES[r].f === f).map(r => `<div class="runeRow">${runeDot(r)}<div><b>${RUNES[r].n}</b><p>${RUNES[r].t}</p></div></div>`).join('')}</section>`).join('')}</div>`;
const seenN = f => BEAST_IDS.filter(f).length;
// What you have found so far: one line for each part, with how far along it is, and a page behind every one. [its name, its picture, how much]
const SHELF = {
  beasts: ['Beasts', () => pic(leader().id, '', 160), () => `${boundCount()} of ${BEAST_IDS.length} befriended`],
  elders: ['Elders', () => { const L = ELDER_IDS.filter(known); return pic(L[L.length - 1] || ELDER_IDS[0], '', 160, !L.length); }, () => `${helpedN(P)} of ${ELDER_IDS.length} helped`],
  lands: ['Lands', () => `<i class="landP" style="background-image:url(${scenePic('wild', 1, 1)})"></i>`, () => `${Object.keys(REGIONS).filter(r => landOf(P, r) >= 0).length} of ${count(REGIONS)} cleared`],
  fused: ['Fused beasts', () => { const L = Object.keys(P.hybrids); return L.length ? pic(L[L.length - 1], '', 160) : darkPic(Object.keys(GREATS)[0]); }, () => count(P.hybrids) ? `${count(P.hybrids)} so far` : 'None yet'],
  spells: ['Spells', () => runeDot('ember'), () => `${count(P.spells)} of ${SPELL_TOTAL.toLocaleString()} found`],
  great: ['Great Spells', () => runeDot('star'), () => `${Object.keys(GREAT_WORDS).filter(k => P.spells[k]).length} of ${count(GREAT_WORDS)} found`],
  combo: ['Combos', () => runeDot('storm'), () => ''],
  guide: ['Runes and types', () => runeDot('moon'), () => ''],
  found: ['Trinkets', () => ico('trinket'), () => `${Object.keys(TRINKETS).filter(t => P.seen['t:' + t]).length} of ${count(TRINKETS)} found`]
};
const shelf = () => `<div class="shelf">${Object.keys(SHELF).map(k => { const [n, art, much] = SHELF[k], m = much(); return `<button data-a="tab:${k}"><span class="shelfP">${art()}</span><b>${n}</b>${m ? `<small>${m}</small>` : ''}<i></i></button>`; }).join('')}</div>${P.stats.runs ? `<p class="dim">You have finished ${P.stats.wins} of ${P.stats.runs} ${P.stats.runs === 1 ? 'journey' : 'journeys'}.</p>` : ''}`;
const BOOK = {
  beasts: () => Object.keys(REGIONS).map(r => { const ids = BEAST_IDS.filter(i => BEASTS[i].region === r); return `<h2 class="tyHead">${tyTag(r)}${REGIONS[r].n} <small>${ids.filter(i => P.beasts[i] && P.beasts[i].bound).length} of ${ids.length}</small></h2><div class="grid entries">${ids.map(i => known(i) ? `<button class="entry ${P.beasts[i].bound ? 'bound' : ''}" data-a="entry:${i}">${pic(i, '', 160)}<span>${BEASTS[i].name}</span></button>` : `<div class="entry unk" aria-label="Not met yet">${pic(i, '', 160, true)}</div>`).join('')}</div>`; }).join(''),
  spells: () => spellList(), combo: () => `<div class="help">${comboGuide()}</div>`, guide: () => typeWheel() + runeGuide(),
  great: () => `<p class="dim">Hidden three-rune spells, far stronger than the rest. Whispering stones and strange meetings give clues. <b>${Object.keys(GREAT_WORDS).filter(k => P.spells[k]).length}</b> of ${count(GREAT_WORDS)} found.</p><div class="grid talents">${Object.keys(GREAT_WORDS).filter(k => P.spells[k] || P.words[k]).sort((a, b) => !!P.spells[b] - !!P.spells[a]).map(k => { const f = P.spells[k], w = P.words[k], rs = k.split('+'); return `<div class="card talent ${f ? 'on' : ''}"><b>${GREAT_WORDS[k].name}</b><span class="dots">${rs.map((r, i) => f || i !== w - 1 ? runeDot(r) : '<span class="dot q">?</span>').join('')}</span><small>${f ? `Cast ${f} time${f > 1 ? 's' : ''}` : 'One rune is missing'}</small></div>`; }).join('')}</div>`,
  elders: () => `${piecesRow()}<div class="grid elders">${Object.keys(ELDERS).map(i => { const E = ELDERS[i], n = P.names[i], k = known(i); return `<div class="card elder ${k ? '' : 'locked'}">${pic(i, '', 260, !k)}<b>${k ? E.name : 'Unknown'}</b>${isHelped(P, i) ? `<span class="helped">${ico('fresh')} Its stars are back</span>` : ''}${k ? `<p>${E.lore}</p>` : ''}${P.beasts[i] && P.beasts[i].beat ? `<p class="keeps"><b>${GIFTS[i].n}.</b> ${GIFTS[i].t}</p>` : ''}<span class="dots">${n.runes.map(r => n.known.includes(r) ? runeDot(r) : '<span class="dot q">?</span>').join('')}</span><small>True name: ${n.known.length} of 4 runes found</small>${k ? `<span class="kinds">${tyTag(E.region)}${weakTag(i)}</span>` : ''}</div>`; }).join('')}</div>`,
  fused: () => fusedBook(), lands: () => landTiles(),
  found: () => `<div class="grid talents">${Object.keys(TRINKETS).map(t => P.seen['t:' + t] ? `<div class="card talent"><b>${TRINKETS[t].n}</b><p>${modText(TRINKETS[t].m)}</p><small>${TRINKETS[t].t}</small></div>` : `<div class="card talent locked"><b>Not found</b></div>`).join('')}</div>`
};
function entryModal(id) {
  const B = beast(id), n = P.beasts[id] || { seen: 1, beat: 0, bound: 1 }, s = sigOf(B), own = !P.run && (P.bonded.find(b => b.id === id) || kinOf(id) && oneOf(P, id)), r = rankOf(id), of = fused(id) ? partsOf(id) : [], in2 = (of.length > 2 ? [`fuse:${of[0]}:${of[1]}`, `fuse:${of[2]}:${of[3]}`] : of).map(i => beast(i).name).join(' and '); VOX.say(id, 'call');
  modal(`<div class="entryBig"><span class="stand">${spot(B.region)}${pic(id, '', 460)}</span><div><h2>${B.name}</h2><span class="kinds">${tyTag(typeOf(id))}${weakTag(id)}</span><p class="lore">${B.lore}</p><div class="chips runesOf">${B.runes.map(r => `<span class="chip" style="--k:${RUNES[r].c}">${glyph(r)}${RUNES[r].n}</span>`).join('')}</div><p>Big move: <b>${s.name}</b></p><div class="chips">${effChips(s.e)}</div><p class="dim">${r ? RANK[r] + `. Made of ${in2 || recipe(id)}.` : `${cap(B.rarity)}. Met ${n.seen}, beaten ${n.beat}, befriended ${n.bound}.`}</p>${own ? `<div class="row">${btn('mine:' + own.uid, 'Name it and dress it')}</div>` : ''}</div></div>`); footing($('.entryBig .stand'), { id });
}
function modal(h) { const m = $('#modal'); m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="in">${h}<button class="x" data-a="close" aria-label="Close">Close</button></div></div>`; m.hidden = false; spots(); }
const closeModal = () => { $('#modal').hidden = true; $('#modal').innerHTML = ''; if (U.mine) undress(); };

// ---------- between fights ----------
function frame(body) {
  const run = P.run, mx = maxHp(P);
  return `<header class="hud"><div><b>${run.at ? 'Your yard' : run.region ? REGIONS[run.region].n : 'Your journey'}</b><span class="steps">${run.region && !run.at ? Array.from({ length: STEPS + 1 }, (_, i) => `<i class="${i < run.step ? 'done' : i === run.step ? 'now' : ''} ${i === STEPS ? 'boss' : ''}"></i>`).join('') : ''}</span></div><div class="hudR"><span class="mar" aria-label="Stardust">${ico('marrow')}<b>${P.marrow}</b></span><button class="mini" data-a="menu">Menu</button></div></header>
  <main class="runMain" style="--scene:url(${scene(hereAt(run) || 'home')})">${body}</main>
  <footer class="pack"><div class="hp">${bar(run.hp, mx, 'mine')}${mendB()}</div><div class="mates">${run.team.map(t => mateB(t, 'mine:' + t.uid, `<span>${t.lv}</span>${kept(t)}`)).join('')}</div><div class="trinks">${haveN(run) > TRINKS_MAX ? trinksB(run) : `${giftTags(run)}${run.trinkets.map(t => `<span class="trk" data-tip-text="${esc(TRINKETS[t].n + ': ' + modText(TRINKETS[t].m))}">${ico(trinkIcon(t))} ${TRINKETS[t].n}</span>`).join('')}`}</div></footer>`;
}
// what stardust buys on the road (the prices are in clash.js)
const price = n => `<span class="price ${P.marrow < n ? 'poor' : ''}">${ico('marrow')}${n}</span>`;
const mendB = () => canBuyHeal(P) ? btn('mend', `${ico('heal')}+${Math.min(maxHp(P) - P.run.hp, Math.round(maxHp(P) * PAID_HEAL))} ${price(PRICE.heal(P.run))}`, 'mend', P.marrow < PRICE.heal(P.run)) : '';
const againB = () => canRollAgain(P) ? `<div class="row">${btn('again', `Show me others ${price(PRICE.again(P.run))}`, '', P.marrow < PRICE.again(P.run))}</div>` : '';
// what you carry on this journey. A few are shown as they are; more than that, and one button opens a list of them all
const TRINKS_MAX = 3, haveN = run => run.trinkets.length + (run.gifts || []).length;
const trinksB = run => `<button class="trk trkAll" data-a="trinks" aria-label="See all ${haveN(run)} trinkets">${run.trinkets.slice(-3).map(t => ico(trinkIcon(t))).join('')}<b>${haveN(run)}</b> trinkets</button>`;
const trinksSheet = () => { const run = P.run, line = (c, art, n, t) => `<div class="trkRow" style="--c:${c}"><i class="gem">${art}</i><span><b>${n}</b><p>${t}</p></span></div>`; modal(`<button class="backB" data-a="close"><i></i>Back</button><h2>What you carry</h2><div class="trkL">${(run.gifts || []).map(g => line(RUNES[GIFTS[g].r].c, glyph(GIFTS[g].r), GIFTS[g].n, GIFTS[g].t)).join('')}${run.trinkets.slice().reverse().map(t => line('#ffe0a0', ico(trinkIcon(t)), TRINKETS[t].n, modText(TRINKETS[t].m))).join('')}</div><p class="dim">They last until this journey ends.</p>`); };
// type and weakness on every path, and a tick when somebody with you can hit it where it hurts
const pathTypes = ids => [...new Set(ids.map(typeOf))].map(f => { const w = WEAK[f], can = P.run.team.some(t => beast(t.id).runes.some(r => RUNES[r].f === w)); return `<span class="kinds">${tyTag(f)}<span class="ty wk ${can ? 'can' : ''}" style="--c:${REGIONS[w].c}">Weak to ${ico('ty_' + w)}<b>${tyName(w)}</b>${can ? ico('tick') : ''}</span></span>`; }).join('');
const PATH = {
  hunt: c => { const B = beast(c.foes[0]), n = P.beasts[c.foes[0]] || {}; return [B.name, n.bound ? 'Already your friend.' : '', B.rarity === 'uncommon' ? 'Fight, uncommon' : 'Fight', 1]; },
  pack: c => [c.foes.length > 2 ? 'Three together' : 'Two together', [...new Set(c.foes)].map(x => beast(x).name).join(' and '), 'Fight', 1],
  lair: c => [beast(c.foes[0]).name, 'Rare and strong.', 'Hard fight', 1],
  elder: c => [ELDERS[c.foes[0]].name, ELDER_RULES[ELDERS[c.foes[0]].rule], c.friend ? 'A friendly match' : 'Elder', 1],
  stars: () => ['A beast on its own', 'It wants no fight. Trace its stars and it joins you.', 'Star puzzle'],
  shadow: () => ['The low sun', 'Drag the sun, and let your shadows bite the foes they touch. Win something to wear or a trinket, or lose some health.', 'Shadow game'],
  spring: () => ['A warm spring', 'Heal, or train a beast.', 'Rest'], cache: () => ['A hidden chest', 'Choose one of three things.', 'Treasure'], stone: () => ['A whispering stone', 'Learn part of a Great Spell, or of the Elder\'s name.', 'Secret'], event: () => ['A strange meeting', 'Who knows?', 'Surprise']
};
const ART_OF = { stars: 'star', spring: 'tide', cache: 'iron', stone: 'echo', event: 'moon' };
const RUNVIEW = {
  region: () => `<div class="center"><h1>Where to next?</h1><p class="dim">${['Three lands, then home.', 'Two more lands, then home.', 'One more land, then home.'][P.run.regionNo]}</p><div class="doors">${P.run.regions.map(r => `<button class="door" data-a="region:${r}" style="--region:${REGIONS[r].c};background-image:url(${scenePic(r, 700, 520)})"><span><b>${REGIONS[r].n}</b><small>${wrongIn(r) || REGIONS[r].t}</small><small class="best">${landSays(r)}</small>${pathTypes(BEAST_IDS.filter(i => BEASTS[i].region === r).slice(0, 1))}</span></button>`).join('')}</div></div>`,
  path: () => `<div class="center">${gainLine(P.run.gain)}<h1>${P.run.step >= STEPS ? isHelped(P, P.run.elder) ? 'It has been waiting for you' : 'The Elder is here' : 'Onward'}</h1>${P.run.step < STEPS ? `<p class="dim">${isHelped(P, P.run.elder) ? '' : `<span class="wrong">${TROUBLE[P.run.elder].wrong}</span> `}${ELDERS[P.run.elder].name} is ${STEPS - P.run.step} ${STEPS - P.run.step === 1 ? 'stop' : 'stops'} from here.</p>` : ''}<div class="paths n1">${P.run.choices.slice(0, 1).map((c, i) => { const [t, d, k, ty] = PATH[c.t](c); return `<button class="path t-${c.t}" data-a="path:${i}">${spot(P.run.region, c.t === 'elder' && !c.friend ? true : c.t === 'shadow' ? 'day' : false)}<span class="kind">${k}</span><span class="art">${c.wears ? fig({ id: c.foes[0], [CLOTHES[c.wears].g]: c.wears }, c.t === 'elder' ? 460 : 260) : c.foes ? c.foes.map(f => pic(f, '', c.t === 'elder' ? 460 : 260)).join('') : c.who ? c.who.map(f => pic(f, '', 260, true)).join('') : glyph(ART_OF[c.t], 'huge')}</span><b>${t}</b>${ty ? pathTypes(c.foes) : ''}${c.wears ? `<p class="wearsL">${wearPic(c.wears)}<span>Beat it, and the <b>${CLOTHES[c.wears].n}</b> is yours.</span></p>` : d ? `<p>${d}</p>` : ''}${c.goal ? goalLine(c.goal) : ''}<i class="walk" style="--ms:${WALK()}ms"></i></button>`; }).join('')}</div></div>`,
  reward: () => {
    const r = P.run.reward, run = P.run; if (r.gifts) return clearedView(r, run); return `<div class="center story">${goalDone(r.goal)}<h1 class="wonT">${run.node.t === 'elder' ? `${ELDERS[run.elder].name} is beaten` : 'You won'}</h1><p class="gains haulUp"><span>${ico('fresh')}<b data-up="${r.xp}">+${r.xp}</b> experience</span><span>${ico('marrow')}<b data-up="${r.marrow}">+${r.marrow}</b> stardust</span>${r.healed ? `<span class="good">${ico('heal')}<b data-up="${r.healed}">+${r.healed}</b> health</span>` : ''}</p>${r.up ? `<p class="lvlUp">Level ${P.level}! <small>A talent point is waiting at home.</small></p>` : ''}
    ${r.elder ? `<div class="card talent on relicGot"><b>${RELICS[r.elder].n}</b><p>${modText(RELICS[r.elder].m, r.rank)}</p><small>Relic, rank ${r.rank}. Yours for good.</small></div>` : ''}${pendingCards()}
    ${run.pending.length ? '' : `<h2>Choose one</h2>${r.trinkets ? trinketCards(r.trinkets, 'loot') : spoilCards(r)}${againB()}`}</div>`;
  },
  end: () => endView(P.run)
};
const wordCard = w => `<div class="card talent wordCard"><b>${w.name}</b><span class="dots big">${w.runes.map((r, i) => i === w.gap ? '<span class="dot q">?</span>' : runeDot(r)).join('')}</span><small>One rune is missing. Added to your collection.</small></div>`;
function pendingCards() {
  const run = P.run, id = run.pending && run.pending[0]; if (!id) return ''; const full = run.team.length >= TEAM_MAX, B = beast(id);
  return `<div class="bindBox"><div class="bindPic">${pic(id, '', 380)}</div><div><h2>${B.name} wants to join you</h2><p class="lore">${B.lore}</p><span class="dots big">${B.runes.map(runeDot).join('')}</span><p><b>${sigOf(B).name}</b></p><div class="chips">${effChips(sigOf(B).e)}</div>${full ? `<p>Your team is full.</p>${roomB()}` : `<div class="row">${btn('bind', 'Bring it along', 'big')}${btn('release', 'Let it go')}</div>`}</div></div>`;
}

// ---------- encounters ----------
// A stage with the scene on it, your beasts beside it, and what you can do about it underneath. TALE does the acting.
const TALE_ID = { event: r => r.event, spring: () => 'spring', cache: () => 'cache', stone: () => 'stone' };
const TALE_TEXT = { spring: ['A warm spring', 'Steam, moss and quiet. Your beasts are already in the water.'], cache: ['A hidden chest', 'Take one.'], stone: ['A whispering stone', 'It knows two secrets, and will tell you one.'] };
const cost = (k, n) => `<span class="cost c-${k}">${ico(k)}${n}</span>`, costs = fx => fx.includes('?') ? '' : fx.split(' ').map(f => { const m = f.match(/^(hp|marrow|max)-(\d+)$/); return m ? cost(m[1] === 'marrow' ? 'marrow' : 'heal', m[2]) : ''; }).join('');
const choice = (a, i, t, extra = '', dis = false) => `<button class="btn choice" data-a="${a}" data-h="${i}" ${dis ? 'disabled' : ''}><span>${t}</span>${extra}</button>`;
const PICKS = {
  event: r => `<div class="choices">${r.event === 'peddler' && goods().some(id => !owned(P, id)) ? `<button class="btn choice shopC" data-a="shop"><span>See the clothes</span><span class="cartL">${goods().filter(id => !owned(P, id)).map(id => wearPic(id)).join('')}</span></button>` : ''}${EVENTS.find(x => x.id === r.event).o.map((x, i) => choice('opt:' + i, i, x[0], costs(x[1]), eventCost(x) > P.marrow)).join('')}</div>`,
  spring: r => `<div class="choices">${choice('rest', 0, 'Rest', `<span class="cost gain">${ico('heal')}+${Math.min(maxHp(P) - r.hp, Math.round(maxHp(P) * .35))}</span>`, r.hp >= maxHp(P))}</div><div class="trainees"><small>or train one</small><div>${r.team.map((t, i) => `<button class="mate" data-a="train:${i}" data-h="1" aria-label="Train ${esc(callOf(t))}, level ${t.lv} to ${t.lv + 1}">${fig(t, 160)}<span class="lv2">${t.lv}</span><em>${ico('might')}</em></button>`).join('')}</div></div>`,
  cache: r => `<div class="offers">${r.offer.map((t, i) => thingCard(t, 'cache:' + i, i, i)).join('')}</div>`,
  stone: () => `<div class="choices">${choice('stone:word', 0, 'Ask about a Great Spell')}${choice('stone:name', 1, `Ask about ${ELDERS[P.run.elder].name}`, '', P.names[P.run.elder].known.length >= 4)}</div>`
};
const TOLD = r => r.phase === 'event' ? r.outcome : r.told;
// what came of it: a picture and a number for each thing, words only where the thing has a name
const GOT = {
  hp: d => `<span class="won ${d.n < 0 ? 'bad' : 'good'}">${ico('heal')}<b>${d.n > 0 ? '+' : ''}${d.n}</b></span>`, max: d => `<span class="won ${d.n < 0 ? 'bad' : 'good'}" data-tip-text="Most health you can have, for this run">${ico('heal')}<b>${d.n > 0 ? '+' : ''}${d.n}</b> max</span>`, marrow: d => `<span class="won ${d.n < 0 ? 'bad' : 'good'}">${ico('marrow')}<b>${d.n > 0 ? '+' : ''}${d.n}</b></span>`, xp: d => `<span class="won good">${ico('fresh')}<b>+${d.n}</b> experience</span>`,
  wear: d => `<span class="won find">${wearPic(d.id)}<span><b>${CLOTHES[d.id].n}</b><small>${perkOf(d.id)} To put on at home.</small></span></span>`,
  trinket: d => `<span class="won find">${ico(trinkIcon(d.id))}<span><b>${TRINKETS[d.id].n}</b><small>${modText(TRINKETS[d.id].m)}</small></span></span>`, sharpen: d => `<span class="won find">${fig(P.run.team.find(t => t.uid === d.uid) || d, 160)}<span><b>${esc(callOf(P.run.team.find(t => t.uid === d.uid) || d))}</b><small>Level ${d.lv - 1} ${ico('might')} ${d.lv}</small></span></span>`, word: (d, o) => o.word ? `<span class="won find"><span class="dots">${o.word.runes.map((r, i) => i === o.word.gap ? '<span class="dot q">?</span>' : runeDot(r)).join('')}</span><span><b>${o.word.name}</b><small>Added to your collection</small></span></span>` : '', name: (d, o) => o.nm ? `<span class="won find"><span class="dots">${runeDot(o.nm.rune)}</span><span><b>${ELDERS[o.nm.elder].name}</b><small>${RUNES[o.nm.rune].n} is in its true name</small></span></span>` : '', beast: () => ''
};
function guestRow() {
  const run = P.run, id = run.pending && run.pending[0]; if (!id) return ''; const B = beast(id), full = run.team.length >= TEAM_MAX;
  return `<div class="kneels"><div class="who"><b>${B.name}</b><span class="dots">${B.runes.map(runeDot).join('')}</span><span class="chips">${effChips(sigOf(B).e)}</span>${id === LAST_ELDER && isHelped(P, id) ? `<p class="byDay">${BY_DAY}</p>` : ''}</div>${full ? roomB() : `<div class="choices">${btn('bind', 'Bring it along', 'big')}${btn('release', 'Let it go')}</div>`}</div>`;
}
function picks() {
  const r = P.run, o = TOLD(r); if (!o) return PICKS[r.phase](r); const d = (o.d || []).map(x => GOT[x.k](x, o)).join(''), n = !(o.d || []).length && (o.got || []).length ? `<span class="won">${o.got.join('. ')}</span>` : '';
  return `${d || n ? `<div class="haul">${d}${n}</div>` : ''}${r.pending && r.pending.length ? guestRow() : `<div class="choices">${btn('next', 'Go on', 'big')}</div>`}`;
}
// what a beast has built up toward its big move, which it keeps between fights
const kept = t => { const n = sigOf(beast(t.id)).need, c = Math.min(n, (P.run.charge || {})[t.uid] || 0); return `<i class="kept ${c >= n ? 'full' : ''}" aria-label="${c} of ${n} charge">${Array.from({ length: n }, (_, i) => `<i class="${i < c ? 'on' : ''}"></i>`).join('')}</i>`; };
const myself = () => { const r = P.run; return `<div class="meTop">${bar(r.hp, maxHp(P), 'mine')}<span class="ails tks">${haveN(r) > TRINKS_MAX + 1 ? trinksB(r) : r.trinkets.map(t => `<span class="tk" data-tip-text="${esc(TRINKETS[t].n + ': ' + modText(TRINKETS[t].m))}">${ico(trinkIcon(t))}</span>`).join('')}</span></div><div class="team">${r.team.map(t => `<button class="mate sig" id="mate${t.uid}" data-a="mine:${t.uid}" aria-label="${esc(callOf(t))}, level ${t.lv}">${fig(t, 160)}<span class="lv2">${t.lv}</span>${kept(t)}</button>`).join('')}</div>`; };
const taleLine = () => { const r = P.run, o = TOLD(r), e = r.phase === 'event' && EVENTS.find(x => x.id === r.event), T = e ? [e.n, e.id === 'peddler' ? `“${peddlerSays(P)}”` : e.t] : TALE_TEXT[r.phase]; return [T[0], o && o.text || T[1]]; };
const guestHTML = L => { const g = TALE.guests()[0]; return g ? `<div class="foe guest" id="foe0"><span class="body">${L ? '' : pic(g.id, '', 420)}</span></div>` : ''; };
function viewTale() {
  const run = P.run, id = TALE_ID[run.phase](run), o = TOLD(run), [h, t] = taleLine(), L = LIVE.on = alive3() && LIVE.start(), fresh = U.fresh && !o; U.fresh = false;
  app().className = 'battle tale t-' + id + (L ? ' live' : ''); app().innerHTML = `<div class="stage" style="background-image:url(${scene(run.region)})"><header class="hud"><div><b>${REGIONS[run.region].n}</b><span class="steps">${Array.from({ length: STEPS + 1 }, (_, i) => `<i class="${i < run.step ? 'done' : i === run.step ? 'now' : ''} ${i === STEPS ? 'boss' : ''}"></i>`).join('')}</span></div><div class="hudR"><span class="mar" aria-label="Stardust">${ico('marrow')}<b id="mar">${P.marrow}</b></span><button class="mini" data-a="menu">Menu</button></div></header>
    <div class="told"><h1>${h}</h1><p aria-live="polite">${t}</p></div>
    <div class="field"><div class="allies">${run.team.map(t => `<button class="ally" id="ally${t.uid}" data-a="mine:${t.uid}" aria-label="${esc(callOf(t))}"><span class="body">${L ? '' : fig(t, 220)}</span></button>`).join('')}</div>${guestHTML(L)}</div></div>
  <div class="table"><div class="me" id="me">${myself()}</div><div class="picks" id="picks">${picks()}</div></div><div id="fx"></div>`;
  app().scrollTop = 0; AIR.mount($('.stage'), run.region, 'bottom'); LIVE.mount(); TALE.mount(id, { act: o ? o.i : undefined, res: o, fresh }); save();
}
// make a choice: the rules decide at once, then the scene plays it, then the result is written down
async function tell(i, f) {
  if (U.busy) return; U.busy = true; hideTip(); const st = $('.stage'), run = P.run, before = P.level, o = f(); save(); const bx = $('#picks'); bx.classList.add('hush'); $$('button', bx).forEach(b => { b.disabled = true; b.classList.toggle('chosen', +b.dataset.h === i && (o.pick === undefined ? b.classList.contains('choice') : true)); });
  if (run.pending && run.pending.length && !$('#foe0')) { $('.field').insertAdjacentHTML('beforeend', guestHTML(LIVE.on)); if (LIVE.on) LIVE.put('f0', run.pending[0], $('#foe0 .body'), false, 0).gone = true; else $('#foe0').classList.add('late'); }
  try { await TALE.run(i, o); } catch (e) { console.error(e); } U.busy = false; if (!P || P.run !== run) return; if ($('.stage') !== st) { if (o.go && run.told === o) nextStep(P); return show(); }
  if (P.level > before) SND.level(); if (o.go) { nextStep(P); return show(); }
  const G = $('#foe0'); G && G.classList.remove('late'); $('.told p').textContent = taleLine()[1]; kick($('.told p'), 'fresh2', 700); $('#me').innerHTML = myself(); $('#mar').counting = 0; $('#mar').textContent = P.marrow; bx.classList.remove('hush'); bx.innerHTML = picks(); kick(bx, 'fresh2', 700); save();
}
document.addEventListener('pointerover', e => { if (!TALE.on) return; const b = e.target.closest && e.target.closest('.picks [data-h]'); TALE.hot = b && !b.disabled ? +b.dataset.h : -1; });
document.addEventListener('focusin', e => { const b = e.target.closest && e.target.closest('.picks [data-h]'); if (TALE.on && b) TALE.hot = +b.dataset.h; });
document.addEventListener('pointerdown', e => { if (TALE.on && TALE.end && e.target.closest('.stage') && !e.target.closest('.hud')) TALE.hurry(); });

// ---------- playing back what happened ----------
function float(to, text, cls, icon) {
  const v = to === 'me' && LIVE.on && LIVE.who('me'), e = v ? v.el : to === 'me' ? $('#me .bar') : $('#foe' + to + ' .body'); if (!e) return; const r = e.getBoundingClientRect(), d = document.createElement('div'); d.className = 'float ' + cls; d.textContent = text; if (icon) d.insertAdjacentHTML('afterbegin', ico(icon));
  const [ox, oy] = v && v.off || [0, 0]; d.style.left = ox + r.left + r.width * (to === 'me' && !v ? .5 : .35 + Math.random() * .3) + 'px'; d.style.top = oy + r.top + (to === 'me' && !v ? -6 : r.height * (.25 + Math.random() * .25)) + 'px'; toFx(d); setTimeout(() => d.remove(), 1100);
}
function burst(to, col, n = 14) { if (alive3()) return; const e = to === 'me' ? $('#me .bar') : $('#foe' + to + ' .body'); if (!e || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const r = e.getBoundingClientRect(); for (let i = 0; i < n; i++) { const d = document.createElement('i'), a = Math.random() * 6.28, l = 30 + Math.random() * 90; d.className = 'spark'; d.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height * .55}px;--x:${Math.cos(a) * l}px;--y:${Math.sin(a) * l - 30}px;--c:${col};animation-delay:${Math.random() * 60}ms`; toFx(d); setTimeout(() => d.remove(), 800); } }
const kick = (e, c, ms = 420) => { if (!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), ms); };
async function banner(h, cls, ms) { const b = $('#banner'); if (!b) return; b.innerHTML = `<div class="ban ${cls}">${h}</div>`; await wait(ms); if (cls.includes('hold')) { b.firstChild && b.firstChild.classList.add('out'); await wait(200); b.innerHTML = ''; } else setTimeout(() => { if (b.firstChild) b.firstChild.classList.add('out'); }, 500); }
// Who a spell or a move is aimed at, read from what it goes on to do.
const aim = (ev, i) => { for (let j = i + 1; j < ev.length && !['cast', 'sig', 'act', 'turn'].includes(ev[j].k); j++) if (typeof ev[j].to === 'number' && ['dmg', 'st', 'nap'].includes(ev[j].k)) return { to: ev[j].to, hits: ev[j].k === 'dmg' }; return { to: 'me', hits: false }; };
const speakers = runes => { const by = (U.by || []).slice(); return runes.map(r => { const i = by.findIndex(h => h.r === r); return i < 0 ? 0 : by.splice(i, 1)[0].o; }); };
const NOTED = { 'Shield broken': () => LIVE.strip(), 'Charge drained': () => LIVE.drain(), Shrouded: () => LIVE.play(LIVE.who('me'), 'fade'), Cleansed: () => { syncAils(); FX.mend(); } };
// how a beast was finished, for the way it falls; and what happens when its light reaches one of yours
function fallen(ev, i, said) {
  const to = ev[i].to, hit = ev.slice(0, i).reverse().find(x => x.k === 'dmg' && x.to === to), more = ev.slice(i + 1).some(x => x.k === 'die'), b = P.run.battle;
  return { rune: hit && { burn: 'ember', poison: 'venom', thorns: 'thorn' }[hit.src] || said[0], more, end: !more && b.foes.every(f => f.dead), lit: a => { const t = P.run && P.run.team.find(x => 'm' + x.uid === a.key), e = t && $('#mate' + t.uid); if (!e) return; const s = sigOf(beast(t.id)), c = b.charge[t.uid] || 0; e.style.setProperty('--p', c / s.need); e.classList.toggle('ready', c >= s.need); kick(e, 'lit', 700); const n = document.createElement('em'); n.className = 'plus1'; n.textContent = '+1'; e.append(n); setTimeout(() => n.remove(), 1300); } };
}
// the rune a foe is about to strike you with, for the sound of it landing: its move's own, or for a plain bite the first it carries
const struckWith = e => { const f = P.run.battle && P.run.battle.foes[e.to]; return e.mv === 'THUNDER' ? 'storm' : RUNES[e.mv] ? e.mv : TEACH.shows() || f && beast(f.id).runes[0]; };
async function playback(ev) {
  let col = '#fff', said = ['bone'], quiet = false; const E = alive3(), L = LIVE.on && $('.battle.live');
  for (let ei = 0; ei < ev.length; ei++) { const e = ev[ei];
    const F = typeof e.to === 'number' ? $('#foe' + e.to) : null;
    if (e.k === 'cast') { if (e.boost && P.run.battle && !P.run.battle.me.boost) $$('#myAils .s-boost').forEach(x => x.remove()); /* it has gone into this spell */ col = RUNES[e.runes[0]].c; said = e.runes; quiet = false; const fresh = e.isNew, A = L && aim(ev, ei), go = () => L ? LIVE.cast(speakers(e.runes), e, A.to) : wait(0); if (E && (!L || e.great && fresh)) FX.sigil(e.runes, e.great && fresh); const g = e.runes.map(r => `<span style="--c:${RUNES[r].c}">${glyph(r)}</span>`).join(''); if (e.great && e.isNew) { SND.great(); await banner(`<span class="gs">${g}</span><b>${e.name}</b><small>A Great Spell</small>`, 'great hold', 1700); await go(); } else if (e.isNew) { SND.cast(e.runes); SND.fresh(); await banner(`<span class="gs">${g}</span><b>${e.name}</b><small>New spell</small>`, 'fresh', L ? 60 : 620); await go(); } else { SND.cast(e.runes); if (L) await go(); else await banner(`<span class="gs">${g}</span><b>${e.name}</b>`, '', 300); } }
    else if (e.k === 'echo') { SND.cast(['echo']); if (L) { const A = aim(ev, ei); LIVE.mates.forEach(a => LIVE.play(a, 'call', { amp: .5 })); HITS.echo(FX, LIVE.spot(LIVE.who(A.to)), .9, RUNES.echo.c); } await wait(260); }
    else if (e.k === 'sig') { col = RUNES[e.rune].c; said = [e.rune]; SND.sig(e.rune); kick($('#mate' + e.uid), 'leap'); if (L && e.uid) { const A = aim(ev, ei); quiet = A.hits; await LIVE.sig(e.uid, e.rune, A.to, A.hits); } else { E && FX.sigil(said); await banner(`<small>${e.by}</small><b>${e.name}</b>`, 'sigban', 600); } }
    else if (e.k === 'lit') { const x = $('.litBox', F); if (x) { x.innerHTML = litStars(e.n); kick($$('i.on', x).pop(), 'spark2', 900); } SND.star && SND.star(e.n); floatOver(F, 'Weak spot!', 'weak', .05); await wait(60); }
    else if (CLASH[e.k]) await CLASH[e.k](e, F);
    else if (e.k === 'guard') { E && FX.guard('me'); if (e.n > 1) { SND.blocked(); kick($('.stage'), 'flashy', 260); } }
    else if (e.k === 'dmg') { if (e.to === 'me') { L && LIVE.hurt('me', e.n, e.src); if (e.n && (e.src === 'burn' || e.src === 'poison')) { badge('me', e.src); float('me', '-' + e.n, e.src === 'poison' ? 'pois' : 'burn'); SND.hit(e.n, e.src); kick($('#me .bar'), 'shake', 300); } else if (e.n) { E && FX.wound(e.n); if (e.src !== 'hit' || !$('#ward .shield')) float('me', '-' + e.n, 'hurt'); SND.hurt(e.n, e.src === 'hit' ? U.struck : e.src === 'thorns' ? 'thorn' : null); kick($('.table'), 'shake', 300); kick(app(), 'flash', 300); } else { E && FX.guard('me'); SND.blocked(); if (e.src === 'hit' && $('#ward .shield')) ; else L ? float('me', '', 'blk', 'block') : float('me', 'Blocked', 'blk'); } setHp($('#me'), e.hp, maxHp(P)); } else { const f = P.run.battle && P.run.battle.foes[e.to]; L && LIVE.hurt(e.to, e.n, e.src); L && !e.n ? float(e.to, '', 'blk', 'block') : float(e.to, e.n || 'Blocked', e.src === 'poison' ? 'pois' : e.src === 'burn' ? 'burn' : e.n > 25 || e.weak ? 'dmg huge' : 'dmg'); e.n ? SND.hit(e.n, e.src, e.src === 'spell' || e.src === 'sig' ? said : null) : SND.blocked(); if (!e.n) E && FX.guard(e.to); if (e.n) { if (E && !quiet) FX.strike(e.to, said, e.n, e.src); quiet = false; L || kick(F, 'hit', 260); burst(e.to, e.src === 'poison' ? '#a8e02a' : e.src === 'burn' ? '#ff6a2b' : col, Math.min(26, 6 + e.n / 2)); } if (f) setHp(F, e.hp, f.max); } syncSoon(); await wait(150); }
    else if (e.k === 'st') { E && FX.status(e.to, e.s); SND.st(e.s, e.to === 'me'); float(e.to, e.s === 'boost' ? '×' + BOOST : '+' + e.n, 'st s-' + e.s, ICON[e.s] ? e.s : 'fresh'); if (e.s === 'burn' || e.s === 'poison') { syncSoon(); await wait(260); } await wait(L ? 110 : 70); }
    else if (e.k === 'heal') { E && FX.mend(); SND.heal(); float('me', '+' + e.n, 'heal', 'heal'); setHp($('#me'), Math.min(maxHp(P), +$('#me .hpn').textContent + e.n), maxHp(P)); await wait(90); }
    else if (e.k === 'fheal') { L && FX.mend(e.to); float(e.to, '+' + e.n, 'heal', 'heal'); const f = P.run.battle && P.run.battle.foes[e.to]; f && setHp(F, e.hp, f.max); await wait(140); }
    else if (e.k === 'note') { const n = /^\+(\d+) next turn$/.exec(e.t); if (L && NOTED[e.t]) { NOTED[e.t](); await wait(240); } else if (n) { float(e.to, '+' + n[1], 'st', 'draw'); await wait(120); } else { float(e.to, e.t, 'st'); await wait(120); } }
    else if (e.k === 'nap') { SND.nap(); if (L) LIVE.nap(e.to); const f = P.run.battle && P.run.battle.foes[e.to]; if (f && f.nap) { $('.intent', F).innerHTML = intentHTML(f); syncAils(); } floatOver(F, 'Falls asleep', 'sleepy', .1); await wait(L ? 640 : 420); if (f && f.nap && !P.tips.nap) { P.tips.nap = 1; await TOUR.run([{ at: () => $('.intent > span', F), n: 'Asleep', t: 'You made it so sleepy that it fell asleep. It misses its <b>next turn</b>, then it wakes up. You can hit it as hard as you like: that does not wake it.' }]); } }
    else if (e.k === 'sleep') { floatOver(F, 'Sleeps through its turn', 'sleepy', .1); if (L) { const a = LIVE.foe(e.to); a && LIVE.dreams(a, 4); } await wait(980); if (L) LIVE.wakeUp(e.to); F.classList.remove('asleep'); $('.intent', F).innerHTML = ''; floatOver(F, 'Wakes up', 'sleepy', .22); await wait(L ? 420 : 300); }
    else if (e.k === 'wake') { if (L) LIVE.wakeUp(e.to); F.classList.remove('asleep'); { const f = P.run.battle && P.run.battle.foes[e.to]; if (f) $('.intent', F).innerHTML = intentHTML(f); } floatOver(F, 'Wakes up', 'sleepy', .22); await wait(160); }
    else if (e.k === 'act') { U.struck = struckWith(e); if (!L && e.mv === 'THUNDER') SND.bolt(); if (L) await LIVE.foeAct(e); else { kick(F, e.atk ? 'lunge' : 'pulse', 420); float(e.to, e.n, 'move'); await wait(330); } }
    else if (e.k === 'die') { if (!L) E && FX.dissolve(F, e.won); F && F.classList.add('dead'); if (e.won && F) F.classList.add('won'); if (!L) e.won ? SND.bind() : SND.die(P.run.battle && beast(P.run.battle.foes[e.to].id).elder); if (L) await LIVE.die(e.to, e.won, fallen(ev, ei, said)); else { float(e.to, 'Beaten', 'move big'); burst(e.to, e.won ? '#ffe9a8' : col, 26); await wait(560); } for (const id of P.run.battle ? wonFrom(P.run, e.to) : []) await dropped(F, id); }
    else if (e.k === 'mid') await slips(e.to);
    else if (e.k === 'revive') { if (L) { const f = P.run.battle.foes[e.to]; await LIVE.again(e.to); setHp(F, e.hp, f.max); } else { float(e.to, 'Back again', 'move big'); await wait(700); } }
    else if (e.k === 'name') { syncName(); SND.fresh(); kick($('.trueName .lit:last-child'), 'spark2', 900); await banner(`<b>${RUNES[e.r].n}</b><small>${e.first ? 'That rune is in its name' : 'It hears its name'}. ${e.n} of 4</small>`, 'fresh', 800); }
    else if (e.k === 'kneel') { SND.great(); L && LIVE.kneel(e.to); await banner(`<b>${e.name}</b><small>You spoke its whole name. It bows its head.</small>`, 'great hold', 1900); }
    else if (e.k === 'level') { SND.level(); float('me', 'Level ' + e.n, 'heal'); const h = $('#me .hpn'); h && setHp($('#me'), Math.min(maxHp(P), +h.textContent + 2), maxHp(P)); if (L) { LIVE.mates.forEach(a => LIVE.play(a, 'swell', { amp: .7 })); HITS.star(FX, LIVE.spot(LIVE.who('me')), .6, '#ffe9a8'); } await wait(300); }
    else if (e.k === 'turn') { await wait(120); }
  }
}
// the runes and buttons rest while things happen
function lockTable() { U.busy = true; U.sel = []; clearTimeout(overT); TEACH.did(); syncHand(); $$('.soon.maybe').forEach(e => e.remove()); }
async function act(fn) {
  if (U.busy) return; U.busy = true; const ev = fn(), b = P.run.battle; save(); lockTable(); try { await playback(ev); } catch (e) { console.error(e); } await settleUp(b);
}
async function settleUp(b) {
  if (b && b.over === 'won') { const at = P.run.at ? 'den' : P.run.region; MUS.set(at, 0); AMB.set(at, 0); b.goal && syncGoal(); await wait(b.goal && goalState(P.run) === 'met' ? 900 : 260); TEACH.next(); TEACH.show(); await CHEER.fight(b); claimVictory(P); } else if (b && b.over === 'lost') { SND.lose(); await wait(500); finishRun(P, false); }
  U.busy = false; if (!P.run || !P.run.battle) return show();
  if (b.foes[U.target] && b.foes[U.target].dead) U.target = b.foes.findIndex(f => !f.dead); TEACH.next(); sync(); TEACH.show(); turnOver();
}
// The turn ends by itself when there is nothing left to cast. If one of your beasts still has its big move ready there is a short pause first, in case you want it.
let overT = 0; const LINGER = 2600, spent = b => b.spells < 1 || !b.hand.length, readyMate = b => P.run.team.some(t => b.charge[t.uid] >= sigOf(beast(t.id)).need);
function turnOver() {
  clearTimeout(overT); const b = P && P.run && P.run.phase === 'battle' && P.run.battle, e = $('#endB'); if (e) e.classList.remove('count'); if (!b || U.page || U.busy || TOUR.on || TEACH.waiting() || b.over && !e || !(spent(b) || b.over)) return;
  const ms = b.over ? 60 : b.lesson ? 1300 : readyMate(b) ? LINGER : 260; if (e && ms === LINGER) { void e.offsetWidth; e.style.setProperty('--ms', ms + 'ms'); e.classList.add('count'); }
  overT = setTimeout(() => { if (P.run && P.run.battle === b && !U.busy) { if (!$('#modal').hidden || document.hidden || RING.p || TOUR.on) turnOver(); else b.over ? act(() => []) : endIt(); } }, ms);
}
for (const k of ['pointerdown', 'keydown']) document.addEventListener(k, () => { if (P && P.run && P.run.phase === 'battle' && !U.busy) setTimeout(turnOver, 30); });

async function meetElder() { if (U.busy) return; if (!LIVE.on) { const f = P.run.battle.foes[0]; return banner(`<b>${beast(f.id).name}</b><small>${elderSays(f.id)}</small>`, 'arrive hold', 3000); } U.busy = true; syncHand(); try { await LIVE.entrance(); } catch (e) { console.error(e); } U.busy = false; if ($('#hand') && P.run && P.run.battle) { sync(); turnOver(); } }
// Setting out: the beasts you chose, then a region and the first fight, drawn at random.
function setOut(practice) {
  const f = (practice || !P.tips.lesson) && (P.bonded.find(b => b.id === firstOf(P)) || P.bonded[0]), team = f ? [f.uid] : teamOf(P); if (!f) P.team = team; U.target = 0; U.sel = []; U.page = null; startRun(P, team, practice ? MEDIUM : chosen(P)); const r = P.run; if (practice) r.practice = 1; if (P.tips.lesson && !practice) { enterRegion(P, r.regions[ri(r, r.regions.length)]); choosePath(P, 0); } else TEACH.begin(); show(); SND.start();
}

// ---------- input ----------
const ACT = {
  haveSave: () => modal(`<div class="getit"><h2>Bring your game</h2><p>Where you played before, open Settings and tap <b>Copy my save</b>. Then paste it here.</p><textarea id="saveText" aria-label="Save text" placeholder="Paste it here"></textarea><p id="saveMsg" class="dim" role="status"></p>${btn('import', 'Load it', 'big')}</div>`),
  update: () => UPDATE.take(), install: () => INSTALL.go(), noGet: () => INSTALL.later(), copyLink: async () => { try { await navigator.clipboard.writeText(location.href.split('#')[0]); $('[data-a=copyLink]').textContent = 'Copied'; } catch (e) { $('[data-a=copyLink]').textContent = location.href.split('#')[0]; } },
  begin: () => { U.starting = true; show(); }, ...YOURS, page: p => { U.page = p || null; U.tab = null; U.fused = null; U.wipe = 0; show(); document.scrollingElement.scrollTop = 0; }, tab: t => { U.tab = t; U.open = null; show(); document.scrollingElement.scrollTop = 0; }, close: closeModal,
  hard: i => setHard(i), descend: () => setOut(), what: () => fightTour(),
  talent: t => { if (buyTalent(P, t)) SND.bind(); keepScroll(show); }, wear: r => { SND.clasp(); P.worn = P.worn.includes(r) ? P.worn.filter(x => x !== r) : [...P.worn, r].slice(-3); keepScroll(show); },
  spells: () => { if (U.busy) return; U.bookTab = 'hand'; U.bookRune = null; bookSheet(); }, bookTab: t => { U.bookTab = t; U.bookRune = null; bookSheet(); }, bookRune: r => { U.bookRune = U.bookRune === r ? null : r; if (inBook()) bookSheet(); else keepScroll(show); }, ready: v => { U.sel = v.split(',').map(Number); closeModal(); const h = P.run.battle.hand[U.sel[0]]; h && SND.pick(h.r); syncHand(); },
  mend: () => { if (!buyHeal(P)) return; SND.heal(); keepScroll(show); }, again: () => { if (U.busy || !rollAgain(P)) return; SND.fresh(); keepScroll(show); }, trinks: () => trinksSheet(), entry: id => entryModal(id), mate: id => { if (id.startsWith('fuse:') || P.beasts[id]) { P.beasts[id] = P.beasts[id] || { seen: 1, beat: 0, bound: 1 }; entryModal(id); } },
  sound: () => { S.sound = !S.sound; AU.toggle(); keepScroll(show); }, guard: () => { S.autoGuard = !S.autoGuard; keepScroll(show); }, calm: () => { S.unhurried = !S.unhurried; keepScroll(show); }, fast: () => { S.fast = !S.fast; keepScroll(show); }, saver: () => { S.saver = !S.saver; keepScroll(show); },
  export: async () => { const t = JSON.stringify({ P, S }), a = $('#saveText'); a.value = t; a.select(); try { await navigator.clipboard.writeText(t); $('#saveMsg').textContent = 'Copied. Paste it into the box on your other device.'; } catch (e) { $('#saveMsg').textContent = 'Select the text above and copy it.'; } },
  import: () => { try { const o = JSON.parse($('#saveText').value); if (!o.P || o.P.v !== SAVE_V) throw 0; adopt(o); AU.volumes(); AU.toggle(); closeModal(); U.page = null; U.team = null; show(); } catch (e) { $('#saveMsg').textContent = 'That is not a save this version can read.'; } },
  wipe: () => { if (!U.wipe) { U.wipe = 1; keepScroll(show); } else { P = null; U = { ...U, page: null, team: null, wipe: 0, fuse: [], starting: false }; localStorage.removeItem(SAVE_KEY); INSTALL.forget(); show(); } },
  menu: () => modal(`<h2>Menu</h2><div class="col snug">${volumes()}${btn('sound2', S.sound ? 'Mute everything' : 'Turn sound on')}${btn('spells', 'Spellbook')}${P.run && haveN(P.run) ? btn('trinks', `Trinkets: ${haveN(P.run)}`) : ''}${btn('fast2', 'Fast animations: ' + (S.fast ? 'on' : 'off'))}${btn('saver2', 'Battery saver: ' + (S.saver ? 'on' : 'off'))}${btn('helpM', 'How to play and rune guide')}${btn('guard2', 'Guarding: ' + (S.autoGuard ? 'automatic' : 'by hand'))}${btn('quit', U.quit ? 'Tap again to go home' : 'End this journey', 'warn')}</div><p class="dim">Saved after every move. You can close the game whenever you like.</p>`),
  guard2: () => { S.autoGuard = !S.autoGuard; save(); ACT.menu(); }, sound2: () => { S.sound = !S.sound; AU.toggle(); save(); ACT.menu(); }, fast2: () => { S.fast = !S.fast; save(); ACT.menu(); }, saver2: () => { S.saver = !S.saver; save(); ACT.menu(); }, helpM: () => modal(`<section class="help"><h1>How to play</h1>${helpBody()}</section>`), quit: () => { if (U.busy) return; if (!U.quit) { U.quit = 1; ACT.menu(); } else { U.quit = 0; closeModal(); finishRun(P, false); show(); } },
  region: r => { enterRegion(P, r); show(); SND.arrive(r); }, path: i => { U.sel = []; U.target = 0; U.fresh = true; SND.walk(); choosePath(P, +i); show(); U.fresh = false; if (P.run.phase === 'event') SND.strange(); else if (P.run.phase === 'stone') SND.murmur(); if (P.run.phase === 'battle') { meetHabits(); if (P.run.battle.foes.some(f => beast(f.id).elder)) { SND.elder(); meetElder(); } else SND.start(); } }, opt: i => tell(+i, () => runEvent(P, +i)), next: () => { if (U.busy) return; nextStep(P); show(); },
  rest: () => tell(0, () => { const n = heal(P, maxHp(P) * .35), r = P.run; return r.told = { i: 0, go: 1, d: [{ k: 'hp', n, at: r.hp, max: maxHp(P) }] }; }), train: i => tell(1, () => { sharpen(P, +i); const r = P.run, t = r.team[+i]; return r.told = { i: 1, go: 1, d: [{ k: 'sharpen', n: 1, uid: t.uid, id: t.id, lv: t.lv }] }; }), cache: i => tell(+i, () => { const r = P.run, t = r.offer[+i]; takeThing(P, t); return r.told = { i: 0, go: 1, pick: +i, d: [{ k: CLOTHES[t] ? 'wear' : 'trinket', n: 1, id: t, at: r.hp, max: maxHp(P) }] }; }),
  stone: k => tell(k === 'word' ? 0 : 1, () => { const w = k === 'word' ? learnWord(P) : learnName(P), r = P.run; return r.told = { i: k === 'word' ? 0 : 1, text: 'You put your ear to it.', d: w ? [{ k, n: 1 }] : [], got: w ? [] : ['You already know everything it had to say'], [k === 'word' ? 'word' : 'nm']: w }; }),
  bind: () => { if (U.busy) return; SND.bind(); VOX.say(P.run.pending[0], 'bow'); bindPending(P, P.run.pending[0]); settled(); }, release: () => { if (U.busy) return; releasePending(P, P.run.pending[0]); settled(); }, swap: i => { if (i === undefined) { const ix = U.sel.slice(); return ix.length ? act(() => redrawRunes(P, ix)) : 0; } if (!P.run.pending || !P.run.pending.length) return; closeModal(); SND.bind(); VOX.say(P.run.pending[0], 'bow'); bindPending(P, P.run.pending[0], +i); settled(); }, bindOnly: () => { bindPending(P, P.run.pending[0]); settled(); },
  skyLeave: () => { if (SKY.state !== 'play' && SKY.state !== 'rise') return; skyDone(P, false); settled(); }, skyBack: () => SKY.back(), skyHelp: () => { SKY.teach(); }, skyNext: () => settled(), shGo: () => SHADE.turn(), shHelp: () => SHADE.teach(true), shadowOn: () => { P.run.shadow = null; nextStep(P); show(); },
  spoil: i => { SND.clasp(); take(+i, () => takeSpoil(P, +i)); }, loot: i => { SND.chest(); take(+i, () => { takeThing(P, P.run.reward.trinkets[+i]); leaveReward(P); }); }, gift: g => { SND.great(); take(P.run.reward.gifts.indexOf(g), () => takeGift(P, g)); }, home: () => { leaveReward(P); show(); },  rune: i => { if (U.busy) return; TEACH.did(); i = +i; const h = P.run.battle.hand[i]; U.sel = U.sel.includes(i) ? U.sel.filter(x => x !== i) : [...U.sel, i].slice(-3); h && SND.pick(h.r); syncHand(); }, foe: i => { if (U.busy) return; U.target = +i; if (U.sel.length && P.run.battle.spells >= U.sel.length) ACT.speak(); else sync(); },
  speak: () => { if (!U.sel.length || U.busy || P.run.battle.spells < U.sel.length) return; const ix = U.sel.slice(); U.by = ix.map(i => P.run.battle.hand[i]); TEACH.cast = U.by.map(h => h.r); act(() => castSpell(P, ix, U.target)); }, end: () => endIt(), skipLesson: () => TEACH.skip(), practice: () => { closeModal(); setOut(true); }, art: a => act(() => useArt(P, a, U.target)),
  sig: u => { u = +u; const t = P.run.team.find(x => x.uid === u), s = sigOf(beast(t.id)); if (U.busy) return; if (P.run.battle.charge[u] >= s.need) act(() => useSig(P, u, U.target)); else tip($('#mate' + u), mateCard(u), true); }
};
const settled = () => { const s = P.run.phase === 'sky' && P.run.sky[0]; if (s && s.from === 'chart') { P.run.sky = null; TEACH.begin(); show(); SND.start(); return; } if (s && !P.run.pending.length) nextSky(P); show(); };
const keepScroll = f => { const y = document.scrollingElement.scrollTop; f(); document.scrollingElement.scrollTop = y; };
let tipT; function hideTip() { const t = $('#tip'); if (t) t.hidden = true; }
function tip(e, h, stay) { const t = $('#tip'), r = e.getBoundingClientRect(); t.innerHTML = h; t.className = stay ? 'peek' : ''; t.hidden = false; const w = t.offsetWidth, hh = t.offsetHeight; t.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; t.style.top = (r.top - hh - 8 > 4 ? r.top - hh - 8 : r.bottom + 8) + 'px'; clearTimeout(tipT); if (!stay) tipT = setTimeout(hideTip, 3800); }
const tipFor = e => { const q = e.target.closest('[data-tip],[data-tip-text]'); return q && [q, q.dataset.tipText ? esc(q.dataset.tipText) : TERMS[q.dataset.tip]]; };
document.addEventListener('click', e => {
  const a = e.target.closest('[data-a]'), t = a && a.classList.contains('foe') && U.sel.length ? null : tipFor(e); if (t && t[1] && !(a && a.classList.contains('card'))) { tip(...t); if (!a || a.classList.contains('foe')) return; if (a.closest('#altar')) hideTip(); }
  if (!a || a.disabled) { if (!t) hideTip(); if (e.target.id === 'modal') closeModal(); return; }
  hideTip(); const s = a.dataset.a, i = s.indexOf(':'), k = i < 0 ? s : s.slice(0, i), v = i < 0 ? undefined : s.slice(i + 1); if (['page', 'tab', 'entry', 'mate', 'next', 'region', 'opt', 'begin', 'helpM'].includes(k)) SND.page(); else if (!['rune', 'speak', 'sig', 'art', 'bind', 'path', 'fuseGo'].includes(k)) SND.tap(); if (k !== 'quit') U.quit = 0; if (k !== 'wipe') U.wipe = 0;
  ACT[k](v);
});
document.addEventListener('input', e => { const k = e.target.dataset.vol; if (!k) return; S[k] = e.target.value / 100; e.target.nextElementSibling.textContent = e.target.value + '%'; AU.volumes(); });
document.addEventListener('change', e => { const k = e.target.dataset.vol; if (!k) return; save(); if (k === 'fx') { SND.cast(['ember', 'bone']); VOX.say('emberfox', 'call'); } });
document.addEventListener('mouseover', e => { if (!matchMedia('(hover: hover)').matches) return; const t = tipFor(e); if (t && t[1]) tip(...t); });
document.addEventListener('mouseout', e => { if (tipFor(e)) hideTip(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); return; } if (!P || !P.run || P.run.phase !== 'battle' || U.page || !$('#modal').hidden || e.metaKey || e.ctrlKey) return; const b = P.run.battle, k = e.key.toLowerCase();
  if (/^[1-8]$/.test(k) && b.hand[k - 1]) ACT.rune(k - 1); else if (k === 'enter' && U.sel.length) { e.preventDefault(); ACT.speak(); } else if (k === 'r' && U.sel.length) ACT.swap(); else if (k === 'e') ACT.end(); else if (k === 'b') ACT.spells();
  else if (k === 'tab') { e.preventDefault(); const al = alive(b).map(f => f.i); U.target = al[(al.indexOf(U.target) + 1) % al.length]; sync(); } else if ('zxcvn'.includes(k) && P.run.team['zxcvn'.indexOf(k)]) ACT.sig(P.run.team['zxcvn'.indexOf(k)].uid);
});
const HAVE = load(), ARRIVE_WITH = INSTALL.arrive(HAVE); if (HAVE && P.run && P.run.battle && P.run.battle.over) P.run.battle.over === 'won' ? claimVictory(P) : finishRun(P, false);
ARRIVE_WITH ? ARRIVE_WITH.then(show) : show();
