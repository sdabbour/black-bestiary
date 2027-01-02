// Your own beasts, on screen: choosing the first one, who comes with you, what each one wears, and who comes home. The rules are in clothes.js, the drawing in wear.js.
const leader = () => P.bonded.find(b => b.uid === teamOf(P)[0]) || P.bonded[0]; // the one that stands on the home page
const mineBy = uid => P.run ? P.run.team.find(t => t.uid === +uid) : P.bonded.find(b => b.uid === +uid);
// a picture of a beast in your team, on a button that opens everything about it
const mateB = (t, a, extra = '', aria = '') => `<button class="mate" data-a="${a}" aria-label="${esc(aria || callOf(t) + ', level ' + t.lv)}">${fig(t, 160)}${extra}</button>`;

// ---------- the first one ----------
// The page you choose it on, and the first night, are in yard.js.

// ---------- who comes with you ----------
// one beast to choose, on a card. a: what choosing it does. on: it is with you already
const whoCard = (a, t, k, on) => offerCard(a, { i: Math.min(k, 8), cls: on ? 'here' : '', c: REGIONS[typeOf(t.id)].c, art: fig(t, 160), n: esc(callOf(t)), t: `${tyTag(typeOf(t.id))} <span class="dots">${beast(t.id).runes.map(runeDot).join('')}</span>`, foot: on ? `<span class="lvUp">${ico('tick')}</span>` : `<small>Level ${t.lv}</small>` });
// from the yard: somebody else in place i
function teamSheet(i) {
  const T = teamOf(P), now = T[i], L = P.bonded.slice().sort((a, b) => (T.includes(b.uid) - T.includes(a.uid)) || b.lv - a.lv);
  modal(`<h2>Who comes with you?</h2><div class="offers whoL">${L.map((t, k) => whoCard(`pick:${i}:${t.uid}`, t, k, T.includes(t.uid))).join('')}</div>${now && T.length > 1 ? `<div class="row">${btn('bench:' + now, `Leave ${esc(callOf(P.bonded.find(b => b.uid === now)))} at home`)}</div>` : ''}`);
}
// from a beast's own page: it comes along, or stays at home. With three already coming, one of them stays instead
const withB = t => P.run || P.bonded.length < 2 || inTeam(t) && teamOf(P).length < 2 ? '' : `<button class="withB" data-a="bring:${t.uid}">${inTeam(t) ? 'Leave at home' : 'Bring along'}</button>`;
function bring(u) {
  const T = teamOf(P), t = mineBy(u); if (T.includes(u)) benchTeam(P, u); else if (T.length < TEAM_START) setTeam(P, T.length, u); else return modal(`<h2>Who stays at home instead of ${esc(callOf(t))}?</h2><div class="offers whoL">${T.map((x, k) => whoCard(`pick:${k}:${u}`, mineBy(x), k)).join('')}</div>`);
  if (inTeam(t)) { SND.bind(); VOX.say(t.id, 'call'); } save(); keepScroll(show); mineSheet(u);
}

// ---------- no room left ----------
// Somebody new wants to come and the team is full. The new one is at the top, the whole team stands in one row under it, and whoever you tap is told about below, in the same words: nothing here needs scrolling, however much they wear.
const roomCard = (t, art, n, more = '') => `<span class="roomP">${art}</span><div><b>${n}</b><p class="mineLine">${tyTag(typeOf(t.id))}<span>Level ${t.lv}</span></p><span class="dots">${beast(t.id).runes.map(runeDot).join('')}</span><span class="roomN">${sigOf(beast(t.id)).name}</span></div><div class="chips">${effChips(sigOf(beast(t.id)).e)}</div>${more}`;
let roomAt = 0; // when it opened: a second tap on the button that opened it must not let anybody go
function roomSheet() {
  const run = P.run, id = run.pending && run.pending[0]; if (!id) return; roomAt = performance.now();
  modal(`<div class="room"><div class="roomH"><button class="backB" data-a="close"><i></i>Back</button><h2>Who makes room?</h2></div><div class="roomC isNew">${roomCard({ id, lv: 1 + run.regionNo }, pic(id, '', 260), `${beast(id).name} <em>New</em>`)}</div><div class="roomL" role="group" aria-label="Your team">${run.team.map((t, i) => `<button data-a="roomPick:${i}" aria-pressed="false" aria-label="${esc(callOf(t))}, level ${t.lv}" style="--c:${REGIONS[typeOf(t.id)].c}">${fig(t, 160)}<i>${t.lv}</i></button>`).join('')}</div><div class="roomC roomD" role="status"><p class="dim">Tap the one who makes room.</p></div><div class="roomGo">${btn('swap:', 'Swap', 'big', true)}${btn('roomNo', `${pic(id, '', 160)}Let it go`)}</div></div>`);
}
function roomPick(i) {
  const team = P.run.team, t = team[i], D = $('.roomD'), go = $('.roomGo .big'); if (!t || !D) return; $$('.roomL button').forEach((b, k) => b.setAttribute('aria-pressed', k === i)); SND.tap();
  D.scrollTop = 0; D.innerHTML = roomCard(t, fig(t, 260), esc(callOf(t)), `<p class="roomT2">${t.from ? 'It will wait for you at home.' : 'You met on this journey, so it will go its own way.'}</p>${wornOf(t).filter(w => CLOTHES[w].m).map(w => `<p class="term">${wearPic(w)}<span>${perkOf(w)}</span></p>`).join('')}`); D.classList.toggle('more', D.scrollHeight > D.clientHeight + 2); go.disabled = false; go.dataset.a = 'swap:' + i;
}
const roomB = () => `<div class="choices">${btn('room', 'Choose who makes room', 'big')}${btn('bindOnly', 'Keep my team')}</div>`;

// ---------- everything about one of them ----------
// U.mine: whose page is open. tab: the head or the body. look: something tried on that is not yours yet
const unseen = () => PIECES.filter(id => owned(P, id) && !(P.looks || {})[id]), inTeam = t => P.run ? P.run.team.includes(t) : teamOf(P).includes(t.uid);
// where a piece you do not have is to be found
const whereIs = id => { const C = CLOTHES[id]; return C.ok ? `${C.how} to earn it.` : C.land ? `The Elders of the ${REGIONS[C.land].n} keep it. Beat one of them.` : `Wild beasts wear it now and then: beat one that does. The Peddler sells it too, for ${ico('marrow')}${C.cost}.`; };
const tileB = (k, id, art, o = {}) => `<button class="tileB ${o.on ? 'on' : ''}" data-a="put:${k}:${id}" aria-pressed="${!!o.on}" aria-label="${esc(o.n)}${o.isNew ? ', new' : ''}">${art}${o.by ? `<span class="by">${pic(o.by.id, '', 160)}</span>` : ''}${o.isNew ? '<em>New</em>' : ''}</button>`;
function tiles(t, k) {
  const ids = PIECES.filter(id => CLOTHES[id].g === k), have = ids.filter(id => owned(P, id)), news = unseen();
  return tileB(k, '', '<i class="none"></i>', { on: !t[k], n: 'Nothing' }) + [...have, ...ids.filter(id => !have.includes(id))].map(id => { const own = have.includes(id), by = own && wearer(P, id); return tileB(k, id, wearPic(id, own ? '' : 'dark'), { on: U.look === undefined ? t[k] === id : U.look === id, by: by !== t ? by : null, isNew: news.includes(id), n: own ? CLOTHES[id].n : `Not found yet: ${CLOTHES[id].n}` }); }).join('');
}
// what is said about the piece you touched last, or the one it has on
function tileSays(t) {
  const k = U.tabM, id = U.look !== undefined ? U.look : t[k]; if (!id) return PIECES.some(x => CLOTHES[x].g === k && owned(P, x)) ? 'Tap something to put it on.' : `You have ${{ head: 'no hats', neck: 'nothing for the neck', body: 'no coats' }[k]} yet. The dark ones are still out there. Tap one to see where.`; const C = CLOTHES[id];
  return `<p><b>${C.n}</b> ${perkOf(id)}</p><p class="dim">${!owned(P, id) ? whereIs(id) : C.ok ? `Earned: ${C.how.toLowerCase()}.` : ''}</p>`;
}
// the pots of dye, for what it has on. Tap a color to hold it up against the piece; one you have paid for goes on at once
function inks(t) {
  const id = U.look === undefined && t[U.tabM]; if (!id || !owned(P, id)) return ''; const on = potsOf(P, id).on, c = dyeOf(id), got = hasDye(P, id, c);
  return `<div class="inks" role="group" aria-label="Color">${DYES.map((d, i) => `<button class="ink ${i === c ? 'on' : ''} ${i ? hasDye(P, id, i) ? 'has' : '' : 'own'}" data-a="ink:${i}" aria-label="${d.n}" aria-pressed="${i === on}" ${i ? `style="--k:${d.c}"` : ''}><i></i></button>`).join('')}</div>${got ? '' : btn('dye', `Dye it ${DYES[c].n.toLowerCase()} ${price(DYE_COST)}`, '', P.marrow < DYE_COST)}`;
}
function ink(c) {
  const t = mineBy(U.mine), id = t && t[U.tabM]; if (!id || P.run) return; if (hasDye(P, id, c)) { tint = null; dye(P, id, c); SND.foley('rustle'); U.dressed = 1; save(); } else { tint = { id, c }; SND.tap(); } mineSheet(t.uid);
}
function dyeIt() {
  const t = mineBy(U.mine), k = tint; if (!t || !k) return; if (!dye(P, k.id, k.c)) return SND.blocked(); tint = null; SND.coins(4); SND.clasp(); U.dressed = 1; save(); mineSheet(t.uid); kick($('.mineTop .fig'), 'leap');
}
// on a journey there is nothing to change: what it has on, and what that does
const wornLines = t => `<div class="onNow">${wornOf(t).map(id => `<p class="term">${wearPic(id)}<span><b>${CLOTHES[id].n}</b> ${perkOf(id)}</span></p>`).join('')}<p class="dim">You dress your beasts at home, between journeys.</p></div>`;
const seen = ids => { P.looks = P.looks || {}; for (const id of ids) P.looks[id] = 1; };
function mineSheet(uid, anew) {
  const t = mineBy(uid); if (!t) return; if (anew) { tint = null; U.mine = t.uid; U.tabM = U.tabM || 'head'; U.look = undefined; U.naming = false; U.apart = null; VOX.say(t.id, 'call'); } const B = beast(t.id), k = U.tabM, bare1 = k !== 'head' && noCoat(plainOf(t.id)), tried = { ...t, ...(U.look !== undefined ? { [k]: U.look } : {}) }, news = unseen();
  const top = $('#modal .in'), y = !anew && top ? top.scrollTop : 0;
  modal(`<div class="mineS" style="--c:${REGIONS[typeOf(t.id)].c}"><div class="mineH"><button class="backB" data-a="close"><i></i>Back</button>${U.naming ? `<div class="nameRow"><input id="nick" maxlength="16" value="${esc(t.nick || '')}" placeholder="${esc(B.name)}" aria-label="Its name" autocomplete="off" autocapitalize="words" enterkeyhint="done">${btn('named', 'Done')}</div>` : `<button class="nameRow" data-a="rename" aria-label="Rename ${esc(callOf(t))}"><h2>${esc(callOf(t))}</h2>${ico('pen')}</button>`}</div><div class="mineTop" style="--fit:${roomForHats(t.id)}">${spot(B.region)}${fig(tried, 640)}${withB(t)}</div><div class="mineB">
    <p class="mineLine">${t.nick ? `<span>${B.name}</span>` : ''}${tyTag(typeOf(t.id))}${P.run ? `<span>Level ${t.lv}</span>` : ''}<span class="dots">${B.runes.map(runeDot).join('')}</span></p>${insideRow(t)}${P.run ? '' : `<div class="upRow">${btn('raise:' + t.uid, `Level ${t.lv} ${ico('might')} ${t.lv + 1} ${price(PRICE.level(t.lv))}`, '', P.marrow < PRICE.level(t.lv))}<small class="purse">You have ${ico('marrow')}<b>${P.marrow}</b></small></div>`}
    ${P.run ? wornLines(t) : `${sides('tabM', Object.keys(PLACES).map(x => [x, PLACES[x], news.some(id => CLOTHES[id].g === x) ? NEW : '']), k)}${bare1 ? `<div class="tileSay" role="status">${k === 'neck' ? 'This one has no neck to put anything round.' : 'No coat was ever cut for a body like this one.'} Hats fit it well.</div>` : `<div class="tileSay" role="status">${tileSays(t)}</div>${inks(t)}<div class="tiles">${tiles(t, k)}</div>`}`}<p class="mineLine bigM"><span>Big move: <b>${sigOf(B).name}</b></span><span class="chips">${effChips(sigOf(B).e)}</span></p></div></div>`); $('#modal .in').scrollTop = y; footing($('.mineTop .fig'), tried);
  if (!P.run) seen(news.filter(id => CLOTHES[id].g === k)); if (U.naming) { const e = $('#nick'); e.focus(); e.select(); }
}
function putOn(k, id) {
  const t = mineBy(U.mine); if (!t) return; tint = null; U.look = undefined; U.tabM = k; if (id && !owned(P, id)) { U.look = id; SND.blocked(); return mineSheet(t.uid); }
  wear(P, t, k, id || null); SND.foley('rustle'); SND.clasp(); U.dressed = 1; save(); mineSheet(t.uid); kick($('.mineTop .fig'), 'leap');
}
// the page was closed: whatever changed is shown where the beast really stands
function undress() {
  const uid = U.mine, t = uid && P && mineBy(uid); U.mine = null; U.look = undefined; U.naming = false; tint = null; if (!U.dressed || !t) return; U.dressed = 0; const run = P.run; if (!run) return keepScroll(show); if (TALE_ID[run.phase]) $('#me').innerHTML = myself(); else if (run.phase !== 'battle' && run.phase !== 'sky' && run.phase !== 'shadow') keepScroll(show);
}

// ---------- where they live ----------
// all of your beasts, those who come with you first
const kin = () => { const T = teamOf(P), k = t => T.includes(t.uid) ? T.indexOf(t.uid) : 9; return P.bonded.slice().sort((a, b) => k(a) - k(b) || b.lv - a.lv); };
// For now each one has a tile. One day they are to run about and play in a wild refuge: that takes the place of `refuge`, and nothing else has to change.
const refuge = () => `<div class="kinL">${kin().map((t, i) => `<button class="homeB" data-a="mine:${t.uid}" style="--c:${REGIONS[typeOf(t.id)].c};--i:${Math.min(i, 9) * .4}" aria-label="${esc(callOf(t))}, level ${t.lv}">${spot(beast(t.id).region)}${fig(t, 320)}<b>${esc(callOf(t))}</b><small>${P.bonded.length > 1 && inTeam(t) ? '<i class="withU">With you</i>' : ''}Level ${t.lv}</small></button>`).join('')}</div>`;
// what was found and not looked at yet
const newRow = () => { const L = unseen(); return L.length ? `<p class="earned">${L.slice(0, 5).map(id => wearPic(id)).join('')}<span>New to wear</span></p>` : ''; };
const viewBeasts = () => room('beasts', 'Your beasts', `${newRow()}<p class="dim">${P.bonded.length > 1 ? 'Tap one to dress it, name it or bring it along.' : 'Tap it to dress it or name it.'}</p>${refuge()}<p class="dim">Every beast still with you when a journey ends stays yours.</p>`);

// ---------- something new to wear ----------
// a wild beast that wore something was beaten: what it wore stays behind, and comes to you. An Elder that no coat fits still gives up the one it kept
const wonFrom = (run, i) => { const f = run.battle.foes[i], land = i === 0 && run.node.t === 'elder' && elderHas(P, run.region); return [...new Set([...wornOf(f), land].filter(id => id && !owned(P, id)))]; };
async function dropped(F, id) {
  const e = F && $('.body', F); if (!e) return; const r = e.getBoundingClientRect(), d = document.createElement('div'); d.className = 'dropP'; d.innerHTML = `${wearPic(id)}<b>${CLOTHES[id].n}</b><small>To put on at home</small>`; d.style.left = Math.max(90, Math.min(innerWidth - 90, r.left + r.width / 2)) + 'px'; d.style.top = r.top + r.height * .5 + 'px'; toFx(d); SND.chest(); await wait(S.fast ? 900 : 1500); d.classList.add('off'); SND.clasp(); setTimeout(() => d.remove(), 460); await wait(260);
}

// ---------- the Peddler's cart ----------
const cartOpen = () => P.stats.runs > 0 && !!P.tips.lesson, goods = () => rackOf(P);
// A page of its own at home. On a journey, where you meet the Peddler, it is a sheet
function shopBody() {
  const L = goods(); return `<div class="shop"><div class="shopTop">${spot('veil')}${pic('the-nine-tailed-kitsune', '', 380)}<span class="mar">${ico('marrow')}<b>${P.marrow}</b></span></div>${P.run ? "<h2>The Peddler's cart</h2>" : ''}<p class="saidBy">“${peddlerSays(P)}”</p><p class="dim">${L.length ? P.run ? 'Clothes for beasts. What you buy will be waiting at home.' : 'Clothes for beasts. What you buy waits under Your beasts. There are new ones after every journey.' : 'You have bought every single thing there was.'}</p><div class="offers">${L.map((id, i) => { const c = CLOTHES[id].cost, own = owned(P, id), poor = !own && P.marrow < c; return pieceCard(id, 'buy:' + id, i, undefined, own ? `<span class="lvUp">${ico('tick')}</span>` : `<span class="price ${poor ? 'poor' : ''}">${ico('marrow')}${c}</span>`).replace('<button ', `<button ${own || poor ? 'disabled' : ''} `); }).join('')}</div></div>`;
}
const shopSheet = () => modal(shopBody());
function buy(id) {
  if (!buyPiece(P, id)) return SND.blocked(); SND.coins(8); SND.clasp(); save(); const m = $('#mar') || $('.hudR .mar b'); if (m) m.textContent = P.marrow; if (P.run) shopSheet(); else keepScroll(show); const e = $$('.shop .offer')[goods().indexOf(id)]; if (e) kick($('.wearP', e), 'leap');
}

// ---------- the end of a journey ----------
function endView(run) {
  const L = run.team.map(t => { const h = (run.home || []).find(x => x.id === t.id && !t.from), b = P.bonded.find(x => x.uid === (t.from || h && h.uid)); return b && { b, isNew: h && h.isNew, up: h ? !h.isNew : (run.grew || []).includes(b.uid) }; }).filter(Boolean), fresh = L.filter(x => x.isNew).length;
  L.sort((x, y) => !!y.isNew - !!x.isNew); return `<div class="center story homeV">${journeyRow(run)}<h1>${run.won ? 'You made it home' : 'You need a rest'}</h1><p class="lead">${run.won ? `All three lands cleared on ${levelOf(run).n}.${LEVELS[hardOf(run) + 1] ? ` If that was too easy, try ${LEVELS[hardOf(run) + 1].n} next. It pays more.` : ''}` : 'Your beasts carry you home.'}</p>
    <h2>${fresh ? `${fresh === 1 ? 'A new beast is' : `${fresh} new beasts are`} yours for good` : 'Home together'}</h2><div class="homeL n${L.length}">${L.map((x, i) => `<button class="homeB ${x.isNew ? 'isNew' : ''}" data-a="cameHome:${x.b.uid}" style="--c:${REGIONS[typeOf(x.b.id)].c};--i:${i}">${spot(beast(x.b.id).region)}${fig(x.b, 260)}${x.isNew ? '<em>New</em>' : ''}<b>${esc(callOf(x.b))}</b><small>${x.up ? `Level ${x.b.lv - 1} ${ico('might')} ${x.b.lv}` : `Level ${x.b.lv}`}</small></button>`).join('')}</div>${fresh ? '' : '<p class="dim">Every beast still with you when a journey ends is yours to keep. Win them over by tracing their stars.</p>'}
    <div class="tally"><span><b>${run.found.spells}</b> new spells</span><span><b>${run.marrow}</b> stardust</span></div>${newRow()}
    <div class="row">${btn('goHome', 'Go home', 'big')}${INSTALL.button()}</div></div>`;
}

const YOURS = {
  raise: u => { const b = mineBy(+u); if (!raise(P, b)) return; SND.level(); U.dressed = 1; save(); mineSheet(b.uid); kick($('.mineTop .fig'), 'leap'); }, room: () => { if (!U.busy) roomSheet(); }, roomPick: i => roomPick(+i), roomNo: () => { if (performance.now() - roomAt < 600 || !P.run.pending || !P.run.pending.length) return; closeModal(); ACT.bindOnly(); }, starter: id => chooseFirst(id), team: i => teamSheet(+i), bring: u => bring(+u), pick: v => { const [i, u] = v.split(':').map(Number); setTeam(P, i, u); SND.bind(); VOX.say(P.bonded.find(b => b.uid === u).id, 'call'); closeModal(); keepScroll(show); }, bench: u => { benchTeam(P, +u); closeModal(); keepScroll(show); },
  mine: u => mineSheet(u, true), tabM: k => { U.tabM = k; tint = null; U.look = undefined; mineSheet(U.mine); }, put: v => { const i = v.indexOf(':'); putOn(v.slice(0, i), v.slice(i + 1)); }, shop: () => { SND.foley('rustle'); shopSheet(); }, buy,
  ink: c => ink(+c), dye: () => dyeIt(), rename: () => { U.naming = true; mineSheet(U.mine); }, named: () => { const e = $('#nick'), t = mineBy(U.mine); if (e && t) { rename(P, t, e.value); U.dressed = 1; } U.naming = false; save(); mineSheet(U.mine); },
  goHome: () => { goHome(P); U.page = null; show(); }, cameHome: u => VOX.say(P.bonded.find(b => b.uid === +u).id, 'call')
};
document.addEventListener('keydown', e => { if (e.target.id === 'nick' && e.key === 'Enter') { e.preventDefault(); YOURS.named(); } });
