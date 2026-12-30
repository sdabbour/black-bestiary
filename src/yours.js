// Your own beasts, on screen: choosing the first one, who comes with you, what each one wears and carries, and who comes home. The rules are in arms.js, the drawing in wear.js.
const leader = () => P.bonded.find(b => b.uid === teamOf(P)[0]) || P.bonded[0]; // the one that stands on the home page
const mineBy = uid => P.run ? P.run.team.find(t => t.uid === +uid) : P.bonded.find(b => b.uid === +uid);
// a picture of a beast in your team, on a button that opens everything about it
const mateB = (t, a, extra = '', aria = '') => `<button class="mate" data-a="${a}" aria-label="${esc(aria || callOf(t) + ', level ' + t.lv)}">${fig(t, 160)}${extra}</button>`;

// ---------- the first one ----------
const viewStart = () => `<section class="starts" style="background-image:url(${scene('veil')})"><h1>Choose your first beast</h1><div class="startL">${Object.keys(STARTERS).map((id, i) => { const B = beast(id), f = typeOf(id); return `<button class="start" data-a="starter:${id}" style="--c:${REGIONS[f].c};--i:${i}">${spot(B.region)}<span class="startP">${pic(id, '', 640)}</span><span class="startT"><b>${B.name}</b>${tyTag(f)}<p>${STARTERS[id].t}</p></span></button>`; }).join('')}</div><p class="later">You can win over the other two on your way.</p></section>`;
async function chooseFirst(id) {
  if (U.busy) return; U.busy = true; const c = $$('.start'); c.forEach(e => e.classList.add(e.dataset.a === 'starter:' + id ? 'taken' : 'left')); SND.bind(); VOX.say(id, 'call'); await wait(1050); U.busy = false; U.starting = false; P = newProfile(undefined, id); setOut();
}

// ---------- who comes with you ----------
function comesRow() {
  const T = teamOf(P).map(u => P.bonded.find(b => b.uid === u)), more = P.bonded.length > T.length && T.length < TEAM_START; if (P.bonded.length < 2) return '';
  return `<div class="comes"><small>Coming with you</small><div>${T.map((t, i) => `<button class="slotB" data-a="team:${i}" style="--c:${REGIONS[typeOf(t.id)].c}" aria-label="${esc(callOf(t))}, level ${t.lv}. Change">${fig(t, 220)}<b>${esc(callOf(t))}</b><i class="swapI">${ico('swap')}</i></button>`).join('')}${more ? `<button class="slotB empty" data-a="team:${T.length}"><span>+</span><b>Add one</b></button>` : ''}</div></div>`;
}
function teamSheet(i) {
  const T = teamOf(P), now = T[i], L = P.bonded.slice().sort((a, b) => (T.includes(b.uid) - T.includes(a.uid)) || b.lv - a.lv);
  modal(`<h2>Who comes with you?</h2><div class="offers whoL">${L.map((t, k) => { const on = T.indexOf(t.uid); return offerCard(`pick:${i}:${t.uid}`, { i: Math.min(k, 8), cls: on >= 0 ? 'here' : '', c: REGIONS[typeOf(t.id)].c, art: fig(t, 160), n: esc(callOf(t)), t: `${tyTag(typeOf(t.id))} <span class="dots">${beast(t.id).runes.map(runeDot).join('')}</span>`, foot: on >= 0 ? `<span class="lvUp">${ico('tick')}</span>` : `<small>Level ${t.lv}</small>` }); }).join('')}</div>${now && T.length > 1 ? `<div class="row">${btn('bench:' + now, `Leave ${esc(callOf(P.bonded.find(b => b.uid === now)))} at home`)}</div>` : ''}`);
}

// ---------- everything about one of them ----------
// U.mine: whose page is open. tab: what is being chosen. look: something tried on that is not yours yet
const LOOKS = { arm: 'Weapon', coat: 'Coat', crown: 'Crown' }, unveiled = () => [...Object.keys(CROWNS).filter(c => crownOpen(P, c)), ...Object.keys(COATS).filter(c => COATS[c].land && coatOpen(P, c))], unseen = () => unveiled().filter(k => !(P.looks || {})[k]);
const howCoat = c => COATS[c].land ? `Clear the ${REGIONS[COATS[c].land].n} to earn this coat.` : COATS[c].cost && !coatOpen(P, c) ? '' : 'Yours to wear.';
const armSays = (t, id) => { const R = rankOf(P, id); return `<b>${armName(id, R || 1)}</b> ${tyTag(armType(id))}<span class="chips">${effChips(armHits(P, t, id, R || 1))}</span>`; };
const tileB = (k, id, art, on, shut, isNew, name) => `<button class="tileB ${on ? 'on' : ''} ${shut ? 'shut' : ''}" data-a="put:${k}:${id}" aria-pressed="${!!on}" aria-label="${esc(name)}">${art}${shut ? ico('lock') : ''}${isNew ? '<em>New</em>' : ''}</button>`;
const TILES = {
  arm: t => tileB('arm', '', '<i class="none"></i>', !t.w, false, false, 'No weapon') + ARM_IDS.map(id => { const have = rankOf(P, id), who = have && [...(P.run ? P.run.team : []), ...P.bonded].find(x => x.w === id && x.uid !== t.uid && !(P.run && x.uid === t.from)); return tileB('arm', id, `${armPic(id, have ? '' : 'dark')}${who ? `<span class="by">${pic(lookOf(who), '', 160)}</span>` : ''}`, t.w === id, false, false, have ? armName(id, have) : 'Not found yet'); }).join(''),
  coat: t => tileB('coat', '', `<i class="hue" style="--a:${RUNES[beast(t.id).runes[0]].c};--b:#2a2348"></i>`, !t.coat, false, false, 'Its own colors') + Object.keys(COATS).map(c => tileB('coat', c, `<i class="hue" style="--a:${COATS[c].c[0]};--b:${COATS[c].c[1]}"></i>`, t.coat === c, !coatOpen(P, c), unseen().includes(c), COATS[c].n)).join(''),
  crown: t => tileB('crown', '', '<i class="none"></i>', !t.crown, false, false, 'No crown') + Object.keys(CROWNS).map(c => tileB('crown', c, `<span class="crownT">${armPic('c-' + c + '-back')}${armPic('c-' + c)}</span>`, t.crown === c, !crownOpen(P, c), unseen().includes(c), CROWNS[c].n)).join('')
};
// what is said about the thing you touched last, or about what it has on
function tileSays(t) {
  const k = U.tabM, id = U.look !== undefined ? U.look : k === 'arm' ? t.w : t[k]; if (k === 'arm') {
    if (!id) return count(P.arms || {}) ? 'No weapon. Tap one to hand it over.' : 'You have no weapons yet. Win them in lairs and in the shadow game.'; if (!rankOf(P, id)) return 'Not found yet. Weapons are won in lairs and in the shadow game.';
    return `<p>${armSays(t, id)}</p><p>${ARMS[id].t} It strikes along with ${esc(callOf(t))}, once each turn.</p>`;
  }
  if (!id) return k === 'coat' ? 'Its own colors.' : 'No crown.'; const T = k === 'coat' ? COATS[id] : CROWNS[id], open = k === 'coat' ? coatOpen(P, id) : crownOpen(P, id);
  if (k === 'coat' && !open && T.cost) return `<p><b>${T.n}</b> You have ${ico('marrow')}${P.marrow} stardust.</p>${btn('buy:' + id, `Buy for ${ico('marrow')}${T.cost}`, '', P.marrow < T.cost)}`; return `<b>${T.n}</b> ${k === 'coat' ? howCoat(id) : open ? `Earned: ${T.t.toLowerCase()}.` : `${T.t} to earn this crown.`}`;
}
function mineSheet(uid, anew) {
  const t = mineBy(uid); if (!t) return; if (anew) { U.mine = t.uid; U.tabM = U.tabM || 'arm'; U.look = undefined; U.naming = false; VOX.say(t.id, 'call'); } const B = beast(t.id), k = U.tabM, tried = { ...t, ...(U.look !== undefined && k !== 'arm' ? { [k]: U.look } : {}) }, news = unseen(), dot = x => x !== 'arm' && news.some(c => (x === 'coat' ? COATS : CROWNS)[c]);
  const top = $('#modal .in'), y = !anew && top ? top.scrollTop : 0;
  modal(`<div class="mine" style="--c:${REGIONS[typeOf(t.id)].c}"><div class="mineTop">${spot(B.region)}${fig(tried, 640, true)}</div>
    ${U.naming ? `<div class="nameRow"><input id="nick" maxlength="16" value="${esc(t.nick || '')}" placeholder="${esc(B.name)}" aria-label="Its name" autocomplete="off" autocapitalize="words" enterkeyhint="done">${btn('named', 'Done')}</div>` : `<button class="nameRow" data-a="rename" aria-label="Rename ${esc(callOf(t))}"><h2>${esc(callOf(t))}</h2>${ico('pen')}</button>`}
    <p class="mineLine">${t.nick ? `<span>${B.name}</span>` : ''}${tyTag(typeOf(t.id))}<span>Level ${t.lv}</span><span class="dots">${B.runes.map(runeDot).join('')}</span></p><p class="mineLine"><span>Big move: <b>${sigOf(B).name}</b></span><span class="chips">${effChips(sigOf(B).e)}</span></p>
    <div class="tabs three">${Object.keys(LOOKS).map(x => `<button data-a="tabM:${x}" class="${k === x ? 'on' : ''}">${LOOKS[x]}${dot(x) ? '<em></em>' : ''}</button>`).join('')}</div><div class="tiles">${TILES[k](t)}</div><div class="tileSay" role="status">${tileSays(t)}</div></div>`); $('#modal .in').scrollTop = y;
  if (k !== 'arm') { P.looks = P.looks || {}; for (const c of news) if ((k === 'coat' ? COATS : CROWNS)[c]) P.looks[c] = 1; } if (U.naming) { const e = $('#nick'); e.focus(); e.select(); }
}
function putOn(k, id) {
  const t = mineBy(U.mine); if (!t) return; U.look = undefined; const ok = k === 'arm' ? !id || rankOf(P, id) > 0 : !id || (k === 'coat' ? coatOpen(P, id) : crownOpen(P, id)); U.tabM = k; if (!ok) { U.look = id; SND.blocked(); return mineSheet(t.uid); }
  if (k === 'arm') { wield(P, t, id || null); id ? SND.steel(ARMS[id].k) : SND.clasp(); } else { dress(P, t, k, id || null); SND.clasp(); } U.dressed = 1; save(); mineSheet(t.uid); const F = $('.mineTop .fig, .mineTop .bp'); kick(F, 'leap');
}
// the page was closed: whatever changed is shown where the beast really stands
function undress() {
  const uid = U.mine, t = uid && P && mineBy(uid); U.mine = null; U.look = undefined; U.naming = false; if (!U.dressed || !t) return; U.dressed = 0; const run = P.run; if (!run) return keepScroll(show); if (TALE_ID[run.phase]) { for (const x of run.team) LIVE.on && LIVE.redress(x); $('#me').innerHTML = myself(); } else if (run.phase !== 'battle' && run.phase !== 'sky' && run.phase !== 'shadow') keepScroll(show);
}

// ---------- winning a weapon ----------
const armCard = (id, a, i) => { const r = rankOf(P, id); return offerCard(a, { i, cls: 'tArm', c: RUNES[ARMS[id].r].c, art: armPic(id), n: armName(id, r + 1), t: `${r ? 'Yours grows stronger.' : ARMS[id].t}<span class="chips">${effChips(armHits(P, { lv: 1 }, id, r + 1))}</span>`, foot: tyTag(armType(id)) }); };
const prizeCards = r => U.carry ? carriers(U.carry) : `<h2>Choose one</h2><p class="lead">A weapon strikes along with the beast that carries it, once each turn.</p><div class="offers">${r.arms.map((id, i) => armCard(id, 'arm:' + i, i)).join('')}${(r.trinkets || []).map((id, i) => trinketCard(id, 'loot:' + i, r.arms.length + i)).join('')}</div>`;
const carriers = id => `<h2>Who carries ${ARMS[id].n}?</h2><div class="offers">${P.run.team.map((t, i) => offerCard('carry:' + i, { i, c: REGIONS[typeOf(t.id)].c, art: fig(t, 160), n: esc(callOf(t)), t: `<span class="dots">${beast(t.id).runes.map(runeDot).join('')}</span>${t.w ? ` Puts away ${ARMS[t.w].n}.` : ''}`, foot: t.w ? armPic(t.w) : '' })).join('')}</div><div class="row">${btn('carry:', 'Back')}</div>`;

// ---------- the end of a journey ----------
function endView(run) {
  const L = run.team.map(t => { const h = (run.home || []).find(x => x.id === t.id && !t.from), b = P.bonded.find(x => x.uid === (t.from || h && h.uid)); return b && { b, isNew: h && h.isNew, up: h ? !h.isNew : (run.grew || []).includes(b.uid) }; }).filter(Boolean), fresh = L.filter(x => x.isNew).length, looks = unseen();
  L.sort((x, y) => !!y.isNew - !!x.isNew); return `<div class="center story homeV">${journeyRow(run)}<h1>${run.won ? 'You made it home' : 'You need a rest'}</h1><p class="lead">${run.won ? `All three lands cleared. Challenge ${run.depth + 1} is open. ${TWISTS[run.depth + 1] || 'The beasts there are tougher still.'}` : 'Your beasts carry you home.'}</p>
    <h2>${fresh ? `${fresh === 1 ? 'A new beast is' : `${fresh} new beasts are`} yours for good` : 'Home together'}</h2><div class="homeL n${L.length}">${L.map((x, i) => `<button class="homeB ${x.isNew ? 'isNew' : ''}" data-a="cameHome:${x.b.uid}" style="--c:${REGIONS[typeOf(x.b.id)].c};--i:${i}">${spot(beast(x.b.id).region)}${fig(x.b, 260, true)}${x.isNew ? '<em>New</em>' : ''}<b>${esc(callOf(x.b))}</b><small>${x.up ? `Level ${x.b.lv - 1} ${ico('might')} ${x.b.lv}` : `Level ${x.b.lv}`}</small></button>`).join('')}</div>${fresh ? '' : '<p class="dim">Every beast still with you when a journey ends is yours to keep. Win them over by tracing their stars.</p>'}
    <div class="tally"><span><b>${run.found.spells}</b> new spells</span><span><b>${run.marrow}</b> stardust</span></div>${looks.length ? `<p class="earned">${looks.slice(0, 5).map(c => CROWNS[c] ? `<span class="crownT">${armPic('c-' + c + '-back')}${armPic('c-' + c)}</span>` : `<i class="hue" style="--a:${COATS[c].c[0]};--b:${COATS[c].c[1]}"></i>`).join('')}<span>New looks for your beasts</span></p>` : ''}
    <div class="row">${btn('goHome', 'Go home', 'big')}${INSTALL.button()}</div></div>`;
}

const YOURS = {
  starter: id => chooseFirst(id), team: i => teamSheet(+i), pick: v => { const [i, u] = v.split(':').map(Number); setTeam(P, i, u); SND.bind(); VOX.say(P.bonded.find(b => b.uid === u).id, 'call'); closeModal(); keepScroll(show); }, bench: u => { benchTeam(P, +u); closeModal(); keepScroll(show); },
  mine: u => mineSheet(u, true), tabM: k => { U.tabM = k; U.look = undefined; mineSheet(U.mine); }, put: v => { const i = v.indexOf(':'); putOn(v.slice(0, i), v.slice(i + 1)); }, buy: c => { if (buyCoat(P, c)) { SND.coins(8); putOn('coat', c); } }, rename: () => { U.naming = true; mineSheet(U.mine); }, named: () => { const e = $('#nick'), t = mineBy(U.mine); if (e && t) { dress(P, t, 'nick', e.value); U.dressed = 1; } U.naming = false; save(); mineSheet(U.mine); },
  arm: i => { const id = P.run.reward.arms[+i], T = P.run.team, own = T.findIndex(t => t.w === id); if (T.length > 1 && own < 0) { SND.steel(ARMS[id].k); U.carry = id; return keepScroll(show); } SND.steel(ARMS[id].k); take(+i, () => { takeArm(P, id, Math.max(0, own)); leaveReward(P); }); },
  carry: i => { const id = U.carry; if (i === '') { U.carry = null; return keepScroll(show); } SND.steel(ARMS[id].k); take(+i, () => { takeArm(P, id, +i); U.carry = null; leaveReward(P); }); },
  goHome: () => { goHome(P); U.page = null; show(); }, cameHome: u => VOX.say(P.bonded.find(b => b.uid === +u).id, 'call')
};
document.addEventListener('keydown', e => { if (e.target.id === 'nick' && e.key === 'Enter') { e.preventDefault(); YOURS.named(); } });
