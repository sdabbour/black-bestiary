// The fight screen. Your runes sit in a circle: draw a line through one, two or three of them, then throw the spell at a beast.
// Everything also works by tapping: tap runes, then tap the beast or the middle of the circle.
const FACE = 'the-aurora-dragon', FACE_AT = 'deep'; // the beast on the cover, and where it lives
const tico = f => ico('ty_' + f), tyName = f => REGIONS[f].type;
const tyTag = (f, words) => `<span class="ty" style="--c:${REGIONS[f].c}">${tico(f)}<b>${words || tyName(f)}</b></span>`;
const weakTag = id => { const w = weakOf(id); return `<span class="ty wk" style="--c:${REGIONS[w].c}" data-tip-text="${WHY[typeOf(id)]}. Spells with a ${tyName(w)} rune are 50% stronger against it. Each one also lights a star, which makes it easier to befriend after the fight.">${ico('might', 'arw')}<em>Weak to</em> ${tico(w)}<b>${tyName(w)}</b></span>`; };
const weakSay = f => `${beast(f.id).name} is weak to ${tyName(weakOf(f.id))}, so this spell is 50% stronger. It also lights a star, which makes it easier to befriend after the fight.`; // said of a spell that finds the weak spot
const litStars = n => n ? `<span class="lits" data-tip-text="You lit these stars by hitting its weak spot. After the fight you trace its stars to befriend it, and these are already done for you.">${Array.from({ length: LIT_MAX }, (_, i) => `<i class="${i < n ? 'on' : ''}">${ico('fresh')}</i>`).join('')}</span>` : '';
function viewBattle() {
  const run = P.run, b = run.battle, n = b.foes.length, el = ELDERS[b.foes[0].id]; if (!b.foes[U.target] || b.foes[U.target].dead) U.target = Math.max(0, b.foes.findIndex(f => !f.dead));
  const L = LIVE.on = alive3() && LIVE.start(), kin = run.team.map(t => `<button class="mate sig" id="mate${t.uid}" data-a="sig:${t.uid}" aria-label="${esc(callOf(t))}: ${esc(sigOf(beast(t.id)).name)}" style="--c:${REGIONS[typeOf(t.id)].c}"><span class="face" style="${faceOf(t.id)}">${fig(t, 400)}</span><span class="what">${sigIcons(sigOf(beast(t.id)).e, 2)}</span></button>`), arts = Object.keys(TALENTS).filter(t => TALENTS[t].art && P.talents[t]);
  SCENE_ELDER = !!el && !friendly(run); app().className = `battle duel${el ? ' vsElder' : ''}${L ? ' live' : ''}`;
  app().innerHTML = `<div class="stage" style="background-image:url(${scene(hereAt(run), SCENE_ELDER)})"><header class="hud">${b.goal ? '<div class="goal" id="goal" role="status"></div>' : '<div></div>'}<div class="hudR"><button class="orbBtn" data-a="what" aria-label="What is everything?">${ico('help')}</button><button class="orbBtn" data-a="spells" aria-label="Runes and spells">${ico('book')}</button><button class="orbBtn" data-a="menu" aria-label="Menu">${ico('menu')}</button></div></header><div id="teach" role="status"></div>
    ${el ? `<div class="trueName"><small>True name</small><div>${P.names[el.id].runes.map((r, i) => `<span class="dot q" id="nm${i}"></span>`).join('')}</div></div>` : ''}
    <div class="field"><div class="allies">${run.team.map(t => `<button class="ally" id="ally${t.uid}" data-a="sig:${t.uid}" tabindex="-1" aria-hidden="true"><span class="body">${L ? '' : fig(t, 220)}</span></button>`).join('')}</div><div class="foes n${n}">${b.foes.map(f => `<button class="foe" id="foe${f.i}" data-a="foe:${f.i}" aria-label="${beast(f.id).name}, ${tyName(typeOf(f.id))}, weak to ${tyName(weakOf(f.id))}"><span class="plate"><b class="nm">${n > 1 || el ? '' : tyTag(typeOf(f.id))}${beast(f.id).name}</b>${bar(f.hp, f.max)}<span class="kinds">${el ? tyTag(typeOf(f.id)) : ''}${weakTag(f.id)}${habitChips(f)}${wornOf(f).map(id => `<span class="onIt" data-tip-text="${esc(`It wears the ${CLOTHES[id].n}. Beat it, and that is yours.`)}">${wearPic(id)}</span>`).join('')}<span class="litBox"></span></span><span class="ails"></span></span><span class="intent"></span><span class="body">${L ? '' : fig(f, n > 1 ? 380 : 540)}</span></button>`).join('')}</div></div>
    <div id="banner" aria-live="polite"></div></div>
  <div class="table"><div class="me" id="me">${bar(run.hp, maxHp(P), 'mine')}<span class="ails" id="myAils"></span></div>${arts.length ? `<div class="arts" id="arts">${arts.map(a => btn('art:' + a, TALENTS[a].n, 'mini')).join('')}</div>` : ''}<div class="forge" id="forge" aria-live="polite"></div>
    <div class="altar" id="altar"><div class="kin l">${kin.filter((_, i) => i % 2 === 0).join('')}</div><div class="ring" id="hand"><button class="core" id="core" data-a="speak"></button></div><div class="kin r">${kin.filter((_, i) => i % 2).join('')}</div><button class="corner l" id="swapB" data-a="swap">${ico('swap')}<span>Swap</span></button><button class="corner r" id="endB" data-a="end">${ico('skip')}<span>End turn</span></button></div></div><svg id="thread" aria-hidden="true"></svg><div id="ward" aria-hidden="true"></div><div id="fx"></div>`;
  pitch(); AIR.mount($('.stage'), hereAt(run), 'bottom'); LIVE.mount(); sync(); save(); turnOver(); TEACH.up(); if ($('.lesson')) pitch(); if (U.sel.length) for (const ms of [120, 450, 900]) setTimeout(() => RING.draw(), ms); // runes are still flying to their places
}
// On an upright phone the place fills the whole screen, and the beasts fill the place: each is as big as its own outline allows.
// at: where the middle of each one comes, back: how far behind the front line it stands, w and h: how much of the width and the height it may take.
const PITCH = { 1: [{ at: .66, back: 0, w: .74, h: 1 }], 2: [{ at: .27, back: 0, w: .5, h: .74 }, { at: .75, back: .1, w: .5, h: .74 }], 3: [{ at: .175, back: 0, w: .35, h: .6 }, { at: .5, back: .16, w: .35, h: .6 }, { at: .825, back: 0, w: .35, h: .6 }] };
// Yours stand in a row of their own in front, every one of them in full view, and the foes further back: their feet are level with the backs of yours.
const LINE = { 1: [.2], 2: [.17, .47], 3: [.155, .445, .735], 4: [.135, .38, .625, .87], 5: [.11, .305, .5, .695, .89] }, LINE_H = [0, .31, .3, .28, .26, .24], RISE = .2;
function lineUp(W, front, room) {
  const team = P.run.team, n = Math.min(5, team.length); team.forEach((t, i) => {
    const el = $('#ally' + t.uid + ' .body'), r = ART.rig(t.id), at = LINE[n][Math.min(i, n - 1)], gap = n > 1 ? LINE[n][1] - LINE[n][0] : .4, s = Math.min(LINE_H[n] * [1, 1, 1.2, 1.65][rankOf(t.id)] /* a special beast stands taller than the rest, and a great one towers over them */ * room / r.tall, gap * W * 1.04 / r.wide, W * .42); if (!el) return;
    const mid = 1 - r.left - r.wide / 2 /* yours are mirrored */, e = el.style, a = el.parentNode.style; a.position = 'absolute'; a.left = a.right = a.top = a.bottom = 'auto'; a.left = Math.max(W * .015 - (mid - r.wide / 2) * s, Math.min(W * .985 - (mid + r.wide / 2) * s, at * W - mid * s)).toFixed(1) + 'px'; a.top = (front - s).toFixed(1) + 'px'; a.width = a.height = e.width = e.height = s.toFixed(1) + 'px'; a.zIndex = 12; e.position = 'absolute'; e.left = e.top = '0'; e.margin = '0';
  });
}
function pitch() {
  const D = $('.duel'), st = D && $('.stage', D); if (!st) return; const up = !wide() && innerHeight > innerWidth * 1.1; D.classList.toggle('tall', up); if (!up) { delete st.dataset.floor; for (const e of $$('.ally, .ally .body, .foe .body', st)) for (const k of ['position', 'left', 'right', 'top', 'bottom', 'width', 'height', 'margin', 'zIndex']) e.style[k] = ''; if (LIVE.on && LIVE.list.length && LIVE.cv.isConnected) LIVE.place(); return; }
  const W = st.clientWidth, floor = $('.table', D).offsetTop, foes = P.run.battle.foes, big = D.classList.contains('vsElder'), front = floor - 20, teach = $('#teach'), top = teach && teach.offsetHeight ? teach.offsetTop + teach.offsetHeight + 4 : 0; if (!W || floor < 90) return; D.style.setProperty('--floor', floor + 'px'); D.style.setProperty('--top', top ? top + 'px' : 'max(8px, env(safe-area-inset-top))'); st.dataset.floor = front;
  const under = Math.max(...$$('.plate', st).map(e => e.offsetTop + e.offsetHeight)), roof = Math.max(top, Math.min(under - (foes.length > 1 ? 4 : 14), floor * (foes.length < 2 && floor < 390 ? .09 : .2))), deep = front - roof, rise = deep * RISE, back0 = front - rise, room = back0 - roof; lineUp(W, front, deep);
  // nothing written on the screen may lie over a face: a beast shrinks towards its feet, and steps forward, until its face is clear, if that helps
  foes.forEach(f => { const e = $('#foe' + f.i + ' .intent'); if (!f.dead && !e.innerHTML) e.innerHTML = intentHTML(f); }); const at = st.getBoundingClientRect(), words = $$('.plate .nm, .plate .bar, .plate .kinds, .intent > span', st).map(e => e.getBoundingClientRect()).filter(c => c.width).map(c => [c.left - at.left - 3, c.top - at.top, c.right - at.left + 3, c.bottom - at.top + 3]);
  foes.forEach((f, i) => {
    const q = PITCH[Math.min(3, foes.length)][i], r = ART.rig(f.id), g = big ? 1.28 : 1, most = Math.min(q.w * g * W / r.wide, q.h * (big ? 1.05 : .96) * room / r.tall, W * 1.3), e = $('#foe' + f.i + ' .body').style;
    let t = 0; const lie = s => { const foot = back0 - q.back * (1 - t * .85) * room * .8, bw = s * r.wide, left = bw > W * .97 && !t ? -W * .015 : Math.max(-W * .02, Math.min(W * (1.03 + t * .03) - bw, (q.at + (foes.length < 2 ? t * .16 : 0)) * W - bw / 2)); return [left - r.left * s, foot - s]; };
    const seen = s => { if (!r.brow || !r.mouth) return true; const [x, y] = lie(s), x0 = x + (Math.min(r.brow[0], r.mouth[0]) - .01) * s, x1 = x + (Math.max(r.brow[0], r.mouth[0]) + .03) * s, y0 = y + (r.brow[1] - .02) * s, y1 = y + (r.mouth[1] + .02) * s; return !words.some(c => c[0] < x1 && c[2] > x0 && c[1] < y1 && c[3] > y0); };
    const size = () => most * (1 - t * .55); while (t < 1 && !seen(size())) t = Math.min(1, t + .06); if (!seen(size())) t = foes.length > 1 ? .5 : 0; const s = size(), [x, y] = lie(s);
    e.width = e.height = s.toFixed(1) + 'px'; e.left = x.toFixed(1) + 'px'; e.top = y.toFixed(1) + 'px'; e.zIndex = Math.round(9 - q.back * 10); e.setProperty('--rl', ((r.left + r.wide * .1) * 100).toFixed(1) + '%'); e.setProperty('--rr', ((1 - r.left - r.wide * .9) * 100).toFixed(1) + '%');
  }); if (LIVE.on && LIVE.list.length && LIVE.cv.isConnected) LIVE.place();
}
addEventListener('resize', () => { if ($('.duel')) pitch(); });
// Sleep: it fills up, then the beast misses exactly one turn, then it wakes
const sleepSays = f => f.nap ? 'Asleep. It misses its next turn, then it wakes. Hitting it does not wake it.' : `Sleepy, ${f.drowse} of ${napAt(P, f)}. ${napAt(P, f) - f.drowse} more and it falls asleep, and misses its next turn.`;
const sleepBar = f => f.drowse > 0 && !f.nap ? `<span class="slp" data-tip-text="${sleepSays(f)}" aria-label="${sleepSays(f)}"><i style="width:${Math.min(100, f.drowse / napAt(P, f) * 100)}%"></i>${ico('drowse')}<b>${napAt(P, f) - f.drowse} more to sleep</b></span>` : '';
const intentHTML = f => {
  const b = P.run.battle; if (f.nap) return `<span class="zz" data-tip-text="${sleepSays(f)}" aria-label="${sleepSays(f)}">${ico('drowse')}<b>Asleep</b><small>misses its next turn</small></span>`; if (beast(f.id).rule === 'dark' && b.turn % 2 === 0) return `<span data-tip-text="Too dark to see what it is about to do.">?</span>`;
  const o = forecast(P, f), x = [], few = [o.wind && ico('wind'), ...['burn', 'poison', 'block', 'heal', 'might', 'thorns'].map(k => o[k] && ico(k) + `<i>${o[k]}</i>`), ...['snare', 'strip', 'numb', 'frail', 'shroud', 'drain', 'leech'].map(k => o[k] && ico(k))].filter(Boolean); if (o.wind) x.push('winds up a huge blow for next turn');
  for (const [k, t] of [['burn', 'burns you for #'], ['poison', 'poisons you for #'], ['block', 'shields itself for #'], ['heal', 'heals #'], ['might', 'grows # stronger'], ['thorns', 'grows # thorns']]) if (o[k]) x.push(t.replace('#', o[k]));
  for (const [k, t] of [['snare', 'you draw 1 rune less'], ['strip', 'breaks your shield'], ['numb', 'weakens your spells'], ['frail', 'makes you take more damage'], ['shroud', 'hides from your next hit'], ['drain', 'drains your beasts'], ['leech', 'heals from the damage']]) if (o[k]) x.push(t);
  const cold = o.m.d && !o.total, say = esc([o.total ? `hits you for ${o.per}${o.hits > 1 ? ', ' + o.hits + ' times' : ''}` : '', ...x].filter(Boolean).join(', ') || (f.intent.mv === 'REEL' ? 'is reeling and will miss its turn' : cold ? 'is too cold to hurt you' : 'is waiting')), S1 = say[0].toUpperCase() + say.slice(1) + '.' + (isBig(f) ? ` Hit its weak spot, or set something off, to stop it.` : '');
  return `<span class="${o.total ? 'atk' : ''}${isBig(f) ? ' big' : ''}" data-tip-text="${S1}" aria-label="Next: ${S1}">${o.total ? `${ico('dmg')}<b>${o.per}${o.hits > 1 ? '×' + o.hits : ''}</b>` : cold ? `${ico('chill')}<b>0</b>` : few.length ? '' : ico(f.intent.mv === 'REEL' ? 'numb' : 'hour')}${isBig(f) ? `<span class="ty wk" style="--c:${REGIONS[weakOf(f.id)].c}">Stop ${ico('ty_' + weakOf(f.id))}</span>` : ''}${few.length ? `<small>${few.join('')}</small>` : ''}</span>`;
};
function sync() {
  const run = P.run, b = run.battle; if (!b || !$('#hand')) return; const many = alive(b).length > 1;
  for (const f of b.foes) {
    const e = $('#foe' + f.i); e.classList.toggle('dead', f.dead); e.classList.toggle('won', !!f.won); e.classList.toggle('tgt', !f.dead && f.i === U.target && many); e.disabled = f.dead; $('.intent', e).innerHTML = f.dead ? '' : intentHTML(f); setHp(e, f.hp, f.max); $('.litBox', e).innerHTML = litStars(f.lit);
  }
  setHp($('#me'), run.hp, maxHp(P)); syncAils();
  const still = !b.over && alive(b).length > 0; /* with nobody left to fight, a full ring just waits for the next one: no glow, no chime */
  for (const t of run.team) { const e = $('#mate' + t.uid), s = sigOf(beast(t.id)), c = b.charge[t.uid] || 0, on = still && c >= s.need; if (on && !e.classList.contains('ready') && AU.band) SND.ready(); e.classList.toggle('ready', on); $('#ally' + t.uid).classList.toggle('ready', on); e.style.setProperty('--p', c / s.need); const w = $('.armB', e); if (w) w.classList.toggle('done', (b.armed || {})[t.uid] === b.turn); }
  syncName(); TEACH.hand(null); LIVE.sync(); b.goal && syncGoal(); syncHand();
}
// The four slots of an Elder's true name. A lock means nobody on your team carries that rune.
function syncName() {
  const run = P.run, b = run.battle, el = ELDERS[b.foes[0].id]; if (!el || !$('#nm0')) return; const nm = P.names[el.id], can = nameReach(P);
  nm.runes.forEach((r, i) => { const e = $('#nm' + i), said = b.named.includes(r), known = nm.known.includes(r); e.className = 'dot ' + (said ? 'lit' : known ? 'dimmed' : can[i] ? 'q' : 'q shut'); e.style.setProperty('--c', RUNES[r].c); e.innerHTML = said || known ? glyph(r) : can[i] ? '?' : ico('lock'); e.dataset.tipText = said ? `${RUNES[r].n}. You have spoken it.` : known ? `${RUNES[r].n} is in its name. ${can[i] ? 'Cast it to hurt it.' : 'Nobody with you carries it.'}` : can[i] ? 'One of your runes belongs here. Cast different runes to find it.' : 'None of your beasts carries this rune, so you cannot find it in this fight. You can still win without it.'; });
}
const hotOn = (f, runes) => !!f && strikesWeak(f.id, runes);
// numbers as they will really land: a spell that finds the weak spot is half again as strong
function landing(e, f, runes, k) { const hot = hotOn(f, runes), cut = f ? cutOn(f, runes) : 1, o = { ...e }; if (o.m && k) o.mh = Math.round(3 * k * (hot ? WEAK_HIT : 1) * cut) + P.run.battle.me.might; if (hot) for (const k of 'bBpPcCzZa') if (o[k]) o[k] = Math.round(o[k] * WEAK_HIT); if (o.a) o.a = Math.max(1, Math.round(o.a * cut)); return o; }
// The part of a health bar that is about to go: what your spell takes, and what fire and poison will take.
function soonBar(el, max, burn, poison, id, maybe, now = 0) {
  const B = el && $('.bar', el); if (!B) return; let s = $('.soon', B); const at = +$('.hpn', B).textContent, hit = Math.min(at, now), hp = at - hit, c = coming(hp, burn, poison, id), n = c.burn + c.poison + hit; if (!s) { if (!n) return; s = document.createElement('s'); s.innerHTML = '<u class="sick"></u><u class="fire"></u><u class="blow"></u>'; B.insertBefore(s, $('b', B)); }
  s.className = 'soon' + (maybe ? ' maybe' : '') + (n && n >= at ? ' fatal' : ''); s.style.left = (at - n) / max * 100 + '%'; s.style.width = n / max * 100 + '%'; [c.poison, c.burn, hit].forEach((v, i) => { s.children[i].style.flexGrow = v; });
}
// A new spell shows all the damage it will do. What else it adds stays a surprise.
const DMG_KEYS = 'dGHSam', part = (e, dmg) => Object.fromEntries(Object.entries(e).filter(([k]) => DMG_KEYS.includes(k) === dmg)), hiddenOf = e => part(e, false), shownEff = pv => pv.isNew ? spellEffects(P, { ...pv.sp, bonus: part(pv.sp.bonus, true) }, pv.k) : pv.e;
function syncSoon(e = {}, runes = []) {
  const run = P.run, b = run && run.battle; if (!b) return; const sure = runes.length ? castOf(U.sel) : null; // tried out, so it is exactly what the spell will take
  const aimed = b.foes[U.target], offs = aimed ? setsOff(aimed, runes) : [], all = offs.filter(s => SETOFF[s.id].all).reduce((n, s) => n + s.hit, 0);
  for (let f of b.foes) if (!f.dead) { const on = f.i === U.target, off = on ? setHit(f, runes) : all; if (on) f = afterSet(f, runes); const q = landing(e, f, runes), x = (on && q.b || 0) + (q.B || 0), y = (on && q.p || 0) + (q.P || 0); let hit = Math.max(0, (on && estimate(e, f, runes) || 0) + (q.a || 0) - f.block) + off; if (sure) hit = b.foes[f.i].hp - sure.q.run.battle.foes[f.i].hp; soonBar($('#foe' + f.i), f.max, f.burn + x, f.poison + y, f.id, x + y + hit > 0, hit); }
  soonBar($('#me'), maxHp(P), b.me.burn, b.me.poison);
}
// Fire and poison do nothing the moment you cast, so say when they hurt and how much.
function whenLine(e, f, more) { // more: a new spell, whose bonus is still a surprise
  const b = (e.b || 0) + (e.B || 0), p = (e.p || 0) + (e.P || 0); if (!f || !b && !p) return ''; const B = b && b + f.burn, Q = p && p + f.poison;
  return `<p class="means when">On its turn: ${[B && `${ico('burn')}<b>${B}</b>${more || Q || B < 2 ? '' : `, then ${B >> 1}`}`, Q && `${ico('poison')}<b>${Q}</b>${more || B || Q < 2 ? '' : `, then ${Q - 1}`}`].filter(Boolean).join(' and ')}${more ? ' or more' : ''}</p>`;
}
// Why the number is what it is: everything that makes this spell stronger or weaker, one by one
function whyLine(pv, f, rs, hot) {
  const n = rs.length, L = [P.run.battle.me.boost && ['boost', `next spell ×${BOOST}`, TERMS.boost], n > 1 && ['up', `joined +${n > 2 ? 20 : 10}%`, 'Runes joined into one spell make each other stronger: two by 10%, three by 20%.'], n > 1 && pv.isNew && ['new', 'new +25%', 'A spell is a quarter stronger the first time you ever cast it.'], hot && ['hot', 'weak spot +50%', weakSay(f)], f && f.cracked && ['up', 'cracked +50%', TERMS.cracked], ...(f ? setsOff(f, rs) : []).map(s => { const S = SETOFF[s.id]; return ['set', `${S.on === 'drowse' ? 'sleep' : S.on} ${s.n} × ${S.x}`, S.t]; }), pv.fade < 1 && ['down', `repeat −${Math.round(100 - pv.fade * 100)}%`, TERMS.fade]].filter(Boolean);
  return L.length ? `<p class="why${L.length > 3 ? ' many' : ''}">${L.map(([k, t, tip]) => `<span class="y-${k}" data-tip-text="${esc(tip)}">${t}</span>`).join('')}</p>` : '';
}
// the badges: what each side is under
function syncAils() {
  const run = P.run, me = run.battle.me; for (const f of run.battle.foes) { const e = $('#foe' + f.i); if (e) $('.ails', e).innerHTML = f.dead ? '' : ['block', 'shroud', 'might', 'thorns'].filter(k => f[k]).map(k => chip(k, f[k])).join('') + ailments(f).filter(k => k !== 'drowse').map(k => chip(k, f[k])).join('') + sleepBar(f); if (e) e.classList.toggle('asleep', !!f.nap && !f.dead); }
  if ($('#myAils')) $('#myAils').innerHTML = ['block', 'ward', 'shroud', 'thorns', 'regen', 'might', 'burn', 'poison', 'numb', 'frail', 'snare'].filter(k => me[k]).map(k => chip(k, me[k])).join('') + (me.boost ? mark('boost', ['boost'], '×' + BOOST, EL.x, 'boost') : '');
}
function setHp(e, hp, max) { if (!e) return; const i = $('.bar i', e); if (i) { i.style.width = Math.max(0, hp / max * 100) + '%'; $('.hpn', e).textContent = hp; $('.mxn', e).textContent = max; } }
// What one rune does, as two small pictures and their numbers.
function runeSays(i) {
  const b = P.run.battle, r = b.hand[i].r, f = b.foes[U.target], pv = previewSpell(P, [i]), e = landing(pv.e, f, [r]), o = [], hit = estimate(pv.e, f, [r]); if (hit) o.push(['dmg', hit]); if (e.a) o.push(['all', e.a]); if (e.m) o.push(['dmg', `${Math.round(3 * pv.k * (hotOn(f, [r]) ? WEAK_HIT : 1) * cutOn(f, [r]))}×${e.m}`]);
  if (r === 'star') o.push(['might', '']); if (r === 'echo') o.push(['echo', '']); if (e.i) { const n = f && !f.nap ? forecast(P, f).total : 0; o.push(['block', Math.max(3, Math.round(n * Math.min(.9, e.i / 10))) + (e.g || 0)]); }
  for (const k of 'bBpPcCzZwgtresNnukly') if (e[k] && !(k === 'g' && (e.i || o.length > 1))) o.push([EPIC[k][EPIC[k].length - 1], 'sNnukly'.includes(k) ? '' : e[k]]);
  return o.slice(0, 2).map(([k, n]) => `<i>${ico(k)}${n}</i>`).join('');
}
function syncHand() {
  const run = P.run, b = run.battle, hand = $('#hand'); if (!hand) return; U.sel = U.sel.filter(i => i < b.hand.length); const n = b.hand.length, f = b.foes[U.target], el = ELDERS[b.foes[0].id], nm = el && P.names[el.id], have = new Map($$('.rune:not(.gone)', hand).map(e => [e.dataset.u, e]));
  const fit = U.busy ? {} : partners(); let fresh = 0, prev = $('#core');
  b.hand.forEach((h, i) => {
    let e = have.get('' + h.u); have.delete('' + h.u); const R = RUNES[h.r], k = U.sel.indexOf(i), q = fit[i], a = n === 2 ? (i ? .95 : -.95) : Math.PI * 2 * i / n;
    if (!e) { e = document.createElement('button'); e.dataset.u = h.u; e.style.setProperty('--d', fresh++ * 45 + 'ms'); e.innerHTML = `<span class="gem">${glyph(h.r)}</span><span class="says"></span><span class="hit">${ico('might')}</span><span class="offBox"></span><span class="fitBox"></span>`; e.isNew = 1; }
    e.className = 'rune' + (k >= 0 ? ' on' : '') + (e.isNew ? ' in' : '') + (hotOn(f, [h.r]) ? ' hot' : '') + (q && q.best ? ' best' : '') + (nm && nm.known.includes(h.r) && nm.runes.includes(h.r) && !b.named.includes(h.r) ? ' name' : ''); e.isNew = 0;
    e.dataset.a = 'rune:' + i; e.style.setProperty('--c', R.c); e.style.setProperty('--x', Math.sin(a).toFixed(4)); e.style.setProperty('--y', (-Math.cos(a)).toFixed(4)); e.setAttribute('aria-pressed', k >= 0); e.setAttribute('aria-label', `${R.n}, ${tyName(R.f)}: ${R.t}`); $('.says', e).innerHTML = runeSays(i); $('.fitBox', e).innerHTML = q ? twistIcons(q.e) : ''; { const s = setsOff(f, [h.r])[0], x = $('.offBox', e); x.innerHTML = s ? ico(SETOFF[s.id].on) : ''; x.className = 'offBox' + (s ? ' s-' + SETOFF[s.id].on : ''); }
    if (prev.nextSibling !== e) prev.after(e); prev = e;
  });
  for (const e of have.values()) { e.classList.add('gone'); setTimeout(() => e.remove(), 320); } if (fresh && AU.band) SND.deal(fresh);
  $$('.mate.sig, .ally').forEach(e => e.classList.toggle('hint', U.sel.some(i => e.id === 'mate' + b.hand[i].o || e.id === 'ally' + b.hand[i].o)));
  const pv = U.sel.length ? previewSpell(P, U.sel) : null, F = $('#forge'), over = U.sel.length > b.spells, can = b.spells > 0 && !over && !U.busy; let e0 = {}, rs = [];
  if (pv) {
    rs = pv.sp.runes; e0 = shownEff(pv); const ft = afterSet(f, rs); const w = P.words[pv.sp.key], e = landing(e0, f, rs, pv.k), hot = hotOn(f, rs) && [...'dGSHmabBpPcCzZkl'].some(k => e0[k]), /* a spell that only guards or heals gains nothing from it */ one = U.sel.length === 1, more = pv.isNew && !one && count(hiddenOf(pv.sp.bonus)) > 0, R = RUNES[rs[0]];
    F.innerHTML = `<h3 class="${pv.isNew ? 'new' : ''} ${pv.sp.great && !pv.isNew ? 'great' : ''}">${one ? `${tyTag(R.f)}${R.n}` : pv.isNew ? (w ? 'The word from the stone' : 'A new spell') : pv.sp.name}</h3><div class="chips${setsOff(f, rs).length || habitSays(f, rs) ? ' busy' : ''}">${over ? '' : `${offChips(f, rs)}${effChips(e, estimate(e0, ft, rs))}${more ? surprise(hiddenOf(pv.sp.bonus)) : ''}${habitSays(f, rs)}`}</div>${over ? '' : whyLine(pv, f, rs, hot)}${over ? `<p class="means over">You can use ${b.spells} more ${b.spells === 1 ? 'rune' : 'runes'} this turn.</p>` : whenLine(e, ft, more && [...'bBpP'].some(k => pv.sp.bonus[k])) || (one && !hot && pv.fade === 1 ? `<p class="means">${R.t}</p>` : '')}`;
  } else F.innerHTML = `<p class="coach">${U.busy ? '' : coach()}</p>`;
  syncSoon(e0, rs); const core = $('#core'), sure = pv && can ? castOf(U.sel) : null, total = sure ? sure.dmg : 0; core.className = 'core' + (pv && can ? ' go' : '') + (b.spells < 1 ? ' out' : over ? ' over' : ''); core.disabled = !pv || !can; core.setAttribute('aria-label', pv ? 'Cast' : `${b.spells} runes left this turn`); core.innerHTML = `<b>${pv && can ? 'Cast' : b.spells}</b><small>${pv && can ? total ? ico('dmg') + total : '' : b.spells === 1 ? 'rune left' : 'runes left'}</small>`;
  $('#swapB').disabled = !U.sel.length || !b.redraws || U.busy; $('#swapB').classList.toggle('go', !$('#swapB').disabled); $('#endB').disabled = U.busy; $$('#arts button').forEach(x => { x.disabled = U.busy || b.arts[x.dataset.a.slice(4)]; }); RING.draw();
}
function coach() {
  const b = P.run.battle; if (b.lesson || b.over || !alive(b).length) return ''; { const c = !spent(b) && clashCoach(); if (c) return c; } if (P.run.team.some(t => b.charge[t.uid] >= sigOf(beast(t.id)).need)) return spent(b) ? 'Tap your glowing beast for its big move, or wait.' : 'A beast is glowing. Tap it for its big move.'; if (spent(b)) return '';
  if (ELDERS[b.foes[0].id] && b.turn === 1) { const c = nameReach(P).filter(Boolean).length; return c ? `Your beasts carry ${c === 4 ? 'all 4' : c + ' of the 4'} runes of its name. Each one you find hurts it.` : 'Its name is out of reach this time. Beat it the plain way.'; }
  const f = b.foes[U.target], good = advice()[0], off = f && good && P.stats.runs < 6 && good.ix.flatMap(i => setsOff(f, [b.hand[i].r]).map(s => ({ ...s, r: b.hand[i].r }))).sort((x, y) => y.hit - x.hit)[0]; /* never against what is being suggested */ if (off && off.hit > 9) return `Your ${tyTag(RUNES[off.r].f, RUNES[off.r].n)} rune can set off its ${SET_WORD[SETOFF[off.id].on]}: <b>${SETOFF[off.id].n}, ${off.hit}${SETOFF[off.id].all ? ' to all' : ''}</b>.`;
  return P.stats.runs < 3 || count(P.spells) < 12 ? b.turn % 2 ? 'Join runes for a combo: two are 10% stronger, three are 20%.' : 'Draw a line through runes, then throw it at the beast.' : '';
}

// ---------- the finger ----------
const RING = {
  p: null, ate: 0,
  mid(e) { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width / 2]; },
  runes() { return $$('#hand .rune:not(.gone)'); },
  near(x, y, k) { let b = -1, l = 1e9; this.runes().forEach((e, i) => { const [a, c, r] = this.mid(e), d = Math.hypot(a - x, c - y); if (d < r * k && d < l) { l = d; b = i; } }); return b; },
  free() { const b = P && P.run && P.run.phase === 'battle' && P.run.battle; return b && !b.over && !U.busy && !U.page && $('#modal').hidden && $('#hand') ? b : null; },
  over(x, y) { const t = $('.table').getBoundingClientRect(); return y < t.top - 4 || x < t.left - 4; },
  foeAt(x) { let b = -1, l = 1e9; for (const f of alive(P.run.battle)) { const d = Math.abs(this.mid($('#foe' + f.i))[0] - x); if (d < l) { l = d; b = f.i; } } return b; },
  // a finger may land well outside a rune and still mean it: the nearest one within reach is taken
  down(e) {
    const b = this.free(); if (!b || e.button || this.p) return; const x = e.clientX, y = e.clientY, base = { id: e.pointerId, x, y, x0: x, y0: y, track: [[performance.now(), x, y]] };
    const m = e.target.closest('.mate.ready, .ally.ready'); if (m) { this.p = { ...base, mate: +m.dataset.a.split(':')[1] }; return; }
    if (!e.target.closest('#altar') || e.target.closest('.corner, .mate')) return; const [cx, cy, cr] = this.mid($('#core')); if (Math.hypot(cx - x, cy - y) < cr) return;
    const i = this.near(x, y, 1.75); if (i < 0) return; e.preventDefault(); const had = U.sel.includes(i); this.p = { ...base, i, had, at: i }; if (!had) this.add(i, U.sel.length > 2);
    this.p.hold = setTimeout(() => { if (this.p && !this.p.moved) { const r = this.runes()[i]; if (r) { tip(r, runeCard(i), true); this.p.read = 1; navigator.vibrate && navigator.vibrate(8); } } }, 420);
  },
  add(i, anew) { const h = P.run.battle.hand[i]; if (!h) return; U.sel = anew ? [i] : [...U.sel, i]; SND.pick(h.r); navigator.vibrate && navigator.vibrate(5); syncHand(); TEACH.did('pick'); },
  move(e) {
    const p = this.p; if (!p || e.pointerId !== p.id || !this.free()) return; const a = p.x, c = p.y, x = p.x = e.clientX, y = p.y = e.clientY; p.track.push([performance.now(), x, y]); if (p.track.length > 8) p.track.shift();
    if (!p.moved) { if (Math.hypot(x - p.x0, y - p.y0) < 9) return; p.moved = 1; clearTimeout(p.hold); if (p.read) { hideTip(); p.read = 0; } if (!p.mate && p.had && U.sel[U.sel.length - 1] !== p.i) this.add(p.i, true); }
    const up = this.over(x, y); if (up !== !!p.up) { p.up = up; if (up) SND.tap(); }
    if (up) { const t = this.foeAt(x); if (t >= 0 && t !== U.target) { U.target = t; sync(); } $$('.foe').forEach(f => f.classList.toggle('aimed', f.id === 'foe' + U.target)); }
    else { $$('.foe.aimed').forEach(f => f.classList.remove('aimed')); if (!p.mate) for (let i = 1, n = Math.max(1, Math.ceil(Math.hypot(x - a, y - c) / 8)); i <= n; i++) { const q = this.near(a + (x - a) * i / n, c + (y - c) * i / n, .95); if (q < 0 || q === p.at) { if (q < 0) p.at = -1; continue; } p.at = q; const k = U.sel.indexOf(q); if (k >= 0) { if (k === U.sel.length - 2) { U.sel = U.sel.slice(0, -1); SND.tap(); syncHand(); } } else if (U.sel.length < 3) this.add(q); } }
    this.draw();
  },
  up(e) {
    const p = this.p; if (!p || e.pointerId !== p.id) return; this.p = null; clearTimeout(p.hold); $$('.foe.aimed').forEach(f => f.classList.remove('aimed')); const b = this.free(); if (!b) return this.draw(); const now = performance.now(); if (!p.mate || p.moved) this.ate = now;
    // a quick flick out of the circle counts as a throw, even when the finger lifts early
    const [t0, x0, y0] = p.track.find(q => now - q[0] < 130) || p.track[p.track.length - 1], box = (p.mate ? $('#mate' + p.mate) : $('#hand')).getBoundingClientRect(), far = Math.max(y0 - p.y, x0 - p.x), flick = p.moved && (p.y < box.top + 8 || p.x < box.left - 8) && far > 30 && far / Math.max(1, now - t0) > .45, thrown = p.up || flick;
    if (p.mate) { if (p.moved && thrown) ACT.sig(p.mate); return this.draw(); }
    if (thrown && U.sel.length) { if (b.spells >= U.sel.length) { TEACH.did('throw'); ACT.speak(); return; } kick($('#core'), 'no', 400); SND.blocked(); }
    else if (!p.moved && p.had && !p.read) { U.sel = U.sel.filter(i => i !== p.i); SND.tap(); syncHand(); }
    this.draw();
  },
  drop() { if (this.p) { clearTimeout(this.p.hold); this.p = null; $$('.foe.aimed').forEach(f => f.classList.remove('aimed')); this.draw(); } },
  // the thread: from rune to rune, and on to your finger
  draw() {
    const s = $('#thread'); if (!s) return; const b = P.run && P.run.battle, p = this.p, R = this.runes(), out = []; if (!b) { s.innerHTML = ''; return; }
    const seg = (a, c, col) => out.push(`<path d="M${a[0]} ${a[1]}L${c[0]} ${c[1]}" stroke="${col}" stroke-width="15" opacity=".34"/><path d="M${a[0]} ${a[1]}L${c[0]} ${c[1]}" stroke="${col}" stroke-width="6"/><path d="M${a[0]} ${a[1]}L${c[0]} ${c[1]}" stroke="#fff" stroke-width="2"/>`);
    if (p && p.mate && p.moved) { const a = this.mid($('#mate' + p.mate)), c = REGIONS[typeOf(P.run.team.find(t => t.uid === p.mate).id)].c; seg(a, [p.x, p.y], c); out.push(`<circle cx="${p.x}" cy="${p.y}" r="20" fill="${c}"/><circle cx="${p.x}" cy="${p.y}" r="9" fill="#fff"/>`); s.innerHTML = out.join(''); return; }
    const pts = U.sel.map(i => R[i] && [...this.mid(R[i]), RUNES[b.hand[i].r].c]).filter(Boolean); pts.forEach((q, i) => i && seg(pts[i - 1], q, pts[i - 1][3])); const last = pts[pts.length - 1];
    if (last && p && p.moved && !p.mate) { if (p.up || pts.length < 3) seg(last, [p.x, p.y], last[3]); if (p.up) pts.forEach((q, i) => { const a = i / pts.length * 6.28 + performance.now() / 300, d = pts.length > 1 ? 11 : 0; out.push(`<circle cx="${p.x + Math.cos(a) * d}" cy="${p.y + Math.sin(a) * d}" r="17" fill="${q[3]}" opacity=".85"/>`); }, 0); if (p.up) out.push(`<circle cx="${p.x}" cy="${p.y}" r="9" fill="#fff"/>`); }
    else if (last && pts.length < 3) { const q = R.find(e => e.classList.contains('best')); if (q) { const c = this.mid(q); out.push(`<path class="maybe" d="M${last[0]} ${last[1]}L${c[0]} ${c[1]}" stroke="#fff" stroke-width="2.500" stroke-dasharray="2 9" opacity=".75"/>`); } }
    s.innerHTML = out.join('');
  }
};
document.addEventListener('pointerdown', e => RING.down(e)); document.addEventListener('pointermove', e => RING.move(e)); document.addEventListener('pointerup', e => RING.up(e)); document.addEventListener('pointercancel', () => RING.drop()); addEventListener('resize', () => RING.draw());
// the finger has already been answered, so the click that follows it is not heard twice
document.addEventListener('click', e => { if (e.isTrusted && performance.now() - RING.ate < 420 && e.target.closest && e.target.closest('#altar, .ally, .foe')) { RING.ate = 0; e.stopPropagation(); e.preventDefault(); } }, true);

// ---------- guarding ----------
// The beast that is about to be hit is marked, and a white ring closes in on it as the blow comes. Touch anywhere as the ring crosses the two bands around it:
// on the blue one a bit more than half of the blow gets through, on the gold one only a quarter. Afterwards it says where your tap landed and what it was worth.
const GUARD = {
  at: 0, on: false, got: null, GOOD: [-215, 140], BEST: [-80, 95], k: 1, off: 0,
  // how long after it starts to move does each kind of attack land
  lead(f, mv) { if (!LIVE.on) return S.fast ? 130 : 330; const q = S.fast ? .4 : 1, M = MOVE[biteOf(f.id)], s = M[0] * M[1] * (beast(f.id).elder ? 1.18 : 1) * (S.fast ? .55 : 1); if (mv === 'THUNDER') return 330 * q; if (mv === 'bite' && !TEACH.shows()) return s; const h = mv === 'bite' ? 'breathe' : HOW[mv]; return h === 'breathe' ? (S.fast ? 256 : 400) + 300 * q : h === 'fade' ? 420 * q + s : s; },
  async meet(f, o, i, start) {
    if (!o.per) { await start(); return 0; } const mv = o.m === THUNDER ? 'THUNDER' : o.rune || 'bite', lead = i ? 0 : this.lead(f, mv), first = (P.tips.guard || 0) < 3 || !!P.run.battle.lesson, T = i ? (S.fast ? 330 : 460) : Math.max(lead, (first ? 1400 : beast(f.id).elder ? 760 : 860) * (S.fast ? .75 : 1));
    if (S.autoGuard) { i ? await wait(180) : await start(); return 1; }
    this.k = first ? 1.25 : 1; /* the first few are easier */ this.got = null; this.off = null; this.on = true; this.at = performance.now() + T; if (LIVE.on) { if (!i || !LIVE.victim) LIVE.marked = any(LIVE.mates.slice(0, 3)); } const s = this.shield(T, o, first, i);
    const going = i ? null : new Promise(ok => setTimeout(() => ok(start()), Math.max(0, T - lead))); await new Promise(r => setTimeout(r, T)); if (going) await going; if (this.got === null) await new Promise(r => { this.late = r; setTimeout(r, this.GOOD[1] * this.k - 5); });
    this.on = false; const g = this.got || 0; P.tips.guard = (P.tips.guard || 0) + (g ? 1 : 0); s.className = 'shield g' + g; $('b', s).textContent = g > 1 ? 'Perfect!' : g ? 'Good!' : this.off === null ? 'No tap' : this.off < 0 ? 'Too early' : 'Too late'; return g;
  },
  // how far out the ring is, d milliseconds from the blow. The bands are drawn by the same sum, so what you see is what counts
  R: 46, out(d, T) { return this.R * Math.max(.12, 1 - 2.1 * d / T); },
  shield(T, o, first, again) {
    const W = $('#ward'), v = LIVE.on ? again && LIVE.victim || LIVE.marked : null, a = v ? LIVE.spot(v) : (r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }))(($('.ally .body') || $('.table')).getBoundingClientRect()), w = d => this.out(d * this.k, T), band = (c, [d0, d1]) => { const x = w(d0), y = w(d1); return `<circle class="${c}" r="${((x + y) / 2).toFixed(1)}" stroke-width="${(x - y).toFixed(1)}"/>`; }, far = w(this.GOOD[0]);
    const s = document.createElement('div'); s.className = 'shield'; s.style.left = Math.max(far + 6, first ? 92 : 0, Math.min(innerWidth - Math.max(far + 6, first ? 92 : 0), a.x)) + 'px'; s.style.top = a.y + 'px'; s.style.setProperty('--far', far + 'px');
    s.innerHTML = `<svg viewBox="-170 -170 340 340"><circle class="bk" r="${(far + 3).toFixed(1)}"/>${band('gd', this.GOOD)}${band('pf', this.BEST)}<circle class="rg0" r="150"/><circle class="rg" r="150"/></svg><b>${first ? 'Tap on gold!' : ''}</b><em>${ico('dmg')}${o.per}</em>${first ? '<small><i class="pf"></i>Perfect <i class="gd"></i>Good</small>' : ''}`; for (const x of $$('.shield', W)) x.remove(); W.append(s); this.close(T, s); return s;
  },
  close(T, s) {
    const r = $$('.rg0, .rg', s), t0 = this.at - T, go = () => { if (!s.isConnected) return; const d = this.off !== null ? this.off : performance.now() - this.at; for (const c of r) c.setAttribute('r', this.out(d, T).toFixed(1)); s.firstChild.style.opacity = Math.min(1, (performance.now() - t0) / T * 5); if (!this.on || this.off !== null) return; const b = d / this.k; s.classList.toggle('gold', b > this.BEST[0] && b < this.BEST[1]); s.classList.toggle('blue', b > this.GOOD[0] && b < this.GOOD[1]); requestAnimationFrame(go); }; go();
  },
  tap() {
    if (!this.on || this.got !== null) return; const d = performance.now() - this.at, b = d / this.k, s = $('#ward .shield'); if (b < -330) { if (s) { kick(s, 'early', 250); $('b', s).textContent = 'Wait for it'; } return; } this.off = d; this.got = b > this.BEST[0] && b < this.BEST[1] ? 2 : b > this.GOOD[0] && b < this.GOOD[1] ? 1 : 0;
    if (s) { s.className = 'shield hit g' + this.got; $('b', s).textContent = this.got > 1 ? 'Perfect!' : this.got ? 'Good!' : d < 0 ? 'Too early' : 'Too late'; } if (this.got) { this.got > 1 ? (SND.ready(), SND.steel('shield')) : SND.tap(); navigator.vibrate && navigator.vibrate(this.got > 1 ? [10, 20, 14] : 10); } if (this.late) this.late();
  },
  // what the tap was worth, once the blow has landed
  tell(per, ev) {
    const s = $('#ward .shield'); if (!s || !per) return; const n = ev.reduce((x, e) => x + (e.k === 'dmg' && e.to === 'me' && e.src === 'hit' ? e.n : 0), 0), g = s.classList.contains('g2') ? 2 : s.classList.contains('g1') ? 1 : 0; $('em', s).innerHTML = `${n < per ? `<s>${per}</s> ` : ''}${n ? '−' + n : 'Blocked'}`; const why = $('small', s); if (why) why.remove(); if (!g && (P.tips.guard || 0) < 4) s.insertAdjacentHTML('beforeend', '<small>Tap when the white ring is on the gold</small>'); s.classList.add('paid'); setTimeout(() => s.remove(), (g ? 1000 : 1300) * (S.fast ? .6 : 1));
  }
};
document.addEventListener('pointerdown', () => GUARD.tap(), true); document.addEventListener('keydown', e => { if (GUARD.on && !e.repeat) { GUARD.tap(); if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); } }, true);

// The foes' side of the turn, one step at a time, so that a guard can land between the wind-up and the blow.
async function endIt() {
  if (U.busy || !P.run.battle || P.run.battle.over) return; const b = P.run.battle, all = []; lockTable(); const go = async f => { const ev = [], r = f(ev); all.push(...ev); await playback(ev); return r; };
  try {
    if (await go(ev => turnDown(P, ev))) {
      for (const f of b.foes) {
        if (f.dead) continue; if (b.over) break;
        if (await go(ev => foeWake(P, f, ev))) {
          const ev = [], o = foeAct(P, f, ev); all.push(...ev); const n = o.hits || 0; if (!n) await playback(ev);
          for (let i = 0; i < n && !b.over && !f.dead; i++) { const g = await GUARD.meet(f, o, i, () => playback(ev)); await go(x => { foeHit(P, f, o, g, x); GUARD.tell(o.per, x); }); } await go(x => foeAfter(P, f, o, x));
        }
        if (b.over) break; foeRest(P, f);
      }
    }
    if (!b.over) { const n = all.length; turnUp(P, all); await playback(all.slice(n)); }
  } catch (e) { console.error(e); }
  save(); await settleUp(b);
}
