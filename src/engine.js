// Game rules. No drawing or page code here: everything works on plain, saveable data,
// and every action returns a list of events for the screen to play back.
const SAVE_V = 1;
const STEPS = 5;               // stops in a region before its Elder
const NEW_POWER = 1.25;       // a spell is stronger the first time it is ever spoken
const TEAM_MAX = 5, HAND = 5, HAND_MAX = 8, USES = 3; // USES: how many runes you may use in a turn, in as many spells as you like. The rest stay in your hand

function rnd(o) { o.rng = (o.rng + 0x6D2B79F5) | 0; let t = Math.imul(o.rng ^ (o.rng >>> 15), 1 | o.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const ri = (o, n) => Math.floor(rnd(o) * n);
const pick = (o, a) => a[ri(o, a.length)];
const shuffle = (o, a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(o, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function newProfile(seed = (Date.now() ^ (Math.random() * 1e9)) | 0, first = FIRST) {
  const p = { v: SAVE_V, ids: 2, rng: seed, level: 1, xp: 0, marks: 0, marrow: 0, talents: {}, bonded: [], nextUid: 1, spells: {}, beasts: {}, hybrids: {}, words: {}, names: {}, relics: {}, worn: [], team: [], stats: { runs: 0, wins: 0, best: 0 }, depth: 0, maxDepth: 0, tips: {}, run: null, seen: {}, first, clothes: {} };
  for (const id in ELDERS) {
    const home = RUNE_IDS.filter(r => RUNES[r].f === ELDERS[id].region), away = RUNE_IDS.filter(r => RUNES[r].f !== ELDERS[id].region);
    p.names[id] = { runes: shuffle(p, [...shuffle(p, home).slice(0, 2), ...shuffle(p, away).slice(0, 2)]), known: [] };
  }
  for (const id of [first]) { bondBeast(p, id); p.beasts[id] = { seen: 1, beat: 0, bound: 1 }; }
  p.team = p.bonded.map(b => b.uid);
  return p;
}
function bondBeast(p, id) {
  const has = p.bonded.find(b => b.id === id);
  if (has) { has.lv++; return has; }
  const b = { uid: p.nextUid++, id, lv: 1 }; p.bonded.push(b); return b;
}
const xpFor = lv => Math.round(30 * Math.pow(lv, 1.35));
function gainXp(p, n, ev) {
  p.xp += n;
  while (p.xp >= xpFor(p.level)) { p.xp -= xpFor(p.level); p.level++; p.marks++; if (p.run) { p.run.hp += 2; } ev && ev.push({ k: 'level', n: p.level }); }
}
const beastNote = (p, id) => p.beasts[id] || (p.beasts[id] = { seen: 0, beat: 0, bound: 0 });

function mods(p) {
  const m = {}; const add = (o, x) => { for (const k in o) m[k] = (m[k] || 0) + o[k] * x; };
  for (const t in p.talents) if (TALENTS[t].m) add(TALENTS[t].m, p.talents[t]);
  for (const r of p.worn) if (p.relics[r]) add(RELICS[r].m, p.relics[r]);
  if (p.run) for (const t of p.run.trinkets) add(TRINKETS[t].m, 1);
  if (p.run) for (const t of p.run.team) for (const g in PLACES) if (CLOTHES[t[g]] && CLOTHES[t[g]].m) add(CLOTHES[t[g]].m, 1); // what those beside you have on
  return m;
}
const maxHp = p => 50 + (p.level - 1) * 2 + (mods(p).hp || 0) + (p.run ? p.run.maxBonus : 0);

// ---------- the run ----------
function startRun(p, uids, hard = MEDIUM) {
  const seed = ri(p, 2 ** 31);
  p.stats.runs++;
  p.run = { rng: seed, hard, depth: LEVELS[hard].was /* for a copy of the game from before the slider */, hp: 0, maxBonus: 0, regionNo: 0, region: null, step: 0, trinkets: [], team: [], recruits: [], phase: 'region', battle: null, choices: [], lastQuiet: false, done: [], found: { spells: 0, beasts: 0 }, uid: 1, elder: null, marrow: 0, gifts: [], salt: ri(p, 1e6) };
  const run = p.run;
  for (const u of uids) { const b = p.bonded.find(x => x.uid === u); const t = { uid: run.uid++, id: b.id, lv: b.lv, from: b.uid }; for (const k of ['nick', ...Object.keys(PLACES)]) if (b[k]) t[k] = b[k]; run.team.push(t); }
  run.hp = maxHp(p);
  offerRegions(p);
  if (p.stats.runs === 1) setLands(p, (STARTERS[firstOf(p)] || STARTERS[FIRST]).go.slice());
}
function offerRegions(p) { const run = p.run; run.phase = 'region'; setLands(p, shuffle(run, Object.keys(REGIONS).filter(r => !run.done.includes(r))).slice(0, 2)); }
function enterRegion(p, r) {
  const run = p.run; run.region = r; run.step = 0; run.lastQuiet = false;
  run.elder = run.wait && run.wait[r] || whoWaits(p, r); /* story.js */ run.starsAt = 2 + ri(run, 2); run.shadeAt = rnd(run) < .5 || !p.tips.shade ? 1 : run.starsAt === 2 ? 3 : 4;
  offerPaths(p);
}
const poolOf = (region, rar) => BEAST_IDS.filter(id => BEASTS[id].region === region && rar.includes(BEASTS[id].rarity));
// Six types, one for each region, and each has one weakness. Color means type everywhere in the game.
const WEAK = { forge: 'deep', wild: 'forge', grave: 'wild', veil: 'grave', sky: 'veil', deep: 'sky' };
const WHY = { forge: 'Water puts out Fire', wild: 'Fire burns Wild', grave: 'Wild grows over Spirit', veil: 'Spirit wakes Dream', sky: 'Dream clouds Sky', deep: 'Sky stirs up Water' };
const WEAK_HIT = 1.5, LIT_MAX = 4;
const typeOf = id => beast(id).region, weakOf = id => WEAK[typeOf(id)], strikesWeak = (id, runes) => runes.some(r => RUNES[r].f === weakOf(id));
// Paths lean toward beasts whose weak spot this team can hit.
const canHit = (run, id) => run.team.some(t => strikesWeak(id, beast(t.id).runes));
function pickBeast(run, rar, not = []) {
  let id; for (let i = 0; i < 4; i++) { id = rollBeast(run, rar, not); if (canHit(run, id)) break; } return id;
}
function rollBeast(run, rar, not) {
  const region = rnd(run) < .22 ? pick(run, Object.keys(REGIONS)) : run.region;
  const c = poolOf(region, rar).filter(id => !not.includes(id));
  return pick(run, c.length ? c : poolOf(run.region, rar));
}
// Now and then a wild beast has found something to wear, and every Elder wears what its land is known for until it is yours. Beat one, and what it wore is yours
const DRESSED = .15;
const elderHas = (p, r) => { const id = PIECES.find(k => CLOTHES[k].land === r); return id && !owned(p, id) ? id : null; }; // the piece of a land that its Elders still have
function wornBy(p, c) {
  const run = p.run; if (c.t === 'elder') { const id = elderHas(p, run.region); return id && canWear(c.foes[0], id) ? id : null; } if (c.foes.length > 1) return null; const L = toFind(p).filter(id => canWear(c.foes[0], id)); if (!L.length) return null;
  return !Object.keys(p.clothes || {}).length && run.step > 0 /* the first one never keeps you waiting */ || rnd(run) < DRESSED ? pick(run, L) : null;
}
const STAR_COMMON = .75; // how often a beast on its own, which only wants its stars traced, is a common one
const QUIET = .4; // how often a stop is a quiet one, where one is to be had
function offerPaths(p) {
  const run = p.run; run.phase = 'path'; run.battle = null; run.node = null;
  if (run.step >= STEPS) { const c = { t: 'elder', foes: [run.elder] }, w = wornBy(p, c); if (isHelped(p, run.elder)) c.friend = 1; /* it has nothing left to fight about, but it likes a match */ if (w) c.wears = w; run.choices = [c]; return; }
  const used = [], out = [];
  const hunt = () => { const id = pickBeast(run, rnd(run) < .68 ? ['common'] : ['uncommon'], used); used.push(id); return { t: 'hunt', foes: [id] }; };
  const pack = () => { const a = pickBeast(run, ['common'], used); used.push(a); const b = rnd(run) < .5 ? a : pickBeast(run, ['common'], used); used.push(b); return { t: 'pack', foes: run.regionNo > 0 && rnd(run) < .45 ? [a, b, a] : [a, b] }; };
  const lair = () => { const id = pickBeast(run, ['rare'], used); used.push(id); return { t: 'lair', foes: [id] }; };
  out.push(hunt());
  if (run.step === 0) out.push(hunt());
  else out.push(rnd(run) < .4 ? pack() : rnd(run) < .45 ? lair() : hunt());
  if (!run.lastQuiet && run.step > 0) {
    const quiet = shuffle(run, ['spring', 'stone', 'event', 'event', 'cache']);
    const t = run.hp < maxHp(p) * .45 && rnd(run) < .6 ? 'spring' : quiet[0];
    out.push(t === 'event' ? { t, ev: pick(run, EVENTS.filter(e => e.id !== run.lastEv && (e.id !== 'washing' || lineOf(p).length))).id } : { t });
  } else out.push(rnd(run) < .5 ? pack() : hunt());
  if (run.step === run.starsAt) { const not = run.team.map(t => t.id), want = missing(p).map(L => L.filter(i => !not.includes(i))).filter(L => L.length), rar = rnd(run) < STAR_COMMON ? 'common' : 'uncommon' /* nothing was fought for it, so never a rare one */, lack = want.map(L => L.filter(i => BEASTS[i].rarity === rar)).filter(L => L.length), id = p.stats.runs > 1 && lack.length && rnd(run) < CALLED ? pick(run, pick(run, lack)) /* what you lack for a great beast (families.js) */ : pickBeast(run, [rar], not); out[2] = { t: 'stars', id }; }
  if (run.step === run.shadeAt) out[1] = { t: 'shadow', who: shadowFoes(run) };
  // nobody is asked where to go: one stop is drawn. The stars and the shadows each have their step in every land, and somebody badly hurt who could rest does
  const quiet = out.find(c => !c.foes && c.t !== 'stars' && c.t !== 'shadow'), rest = quiet && quiet.t === 'spring' && run.hp < maxHp(p) * .45, c = run.step === run.starsAt ? out[2] : run.step === run.shadeAt ? out[1] : rest || quiet && rnd(run) < QUIET ? quiet : pick(run, out.filter(x => x.foes));
  if (c.foes) { c.goal = makeGoal(p, c); const w = wornBy(p, c); if (w) c.wears = w; } run.choices = [c];
}
function choosePath(p, i) {
  const run = p.run, c = run.choices[i]; run.node = c; run.gain = null; if (c.foes && c.t !== 'elder' && !c.goal && !c.lesson) c.goal = makeGoal(p, c); run.lastQuiet = !c.foes && c.t !== 'shadow'; const ev = [];
  if (c.foes) startBattle(p, c.foes, ev);
  else if (c.t === 'event') { run.phase = 'event'; run.event = c.ev; run.lastEv = c.ev; run.outcome = null; if (c.ev === 'washing') run.line = shuffle(run, lineOf(p)).slice(0, 3); }
  else if (c.t === 'stars') { beastNote(p, c.id).seen++; raiseSky(p, [{ id: c.id, from: 'sky' }]); }
  else if (c.t === 'shadow') { for (const id of c.who) beastNote(p, id).seen++; run.shadow = { foes: c.who, seed: ri(run, 2 ** 31) }; run.phase = 'shadow'; }
  else run.phase = c.t;
  if (c.t === 'cache') run.offer = offerThings(p, .3);
  return ev;
}
// Trinkets worth showing: things this team can use, and never something from a region that is neither here nor in the team's runes.
const usersOf = (run, id) => { const need = Object.keys(TRINKETS[id].m).filter(k => NEEDS[k]); return need.length ? run.team.filter(t => need.every(k => beast(t.id).runes.some(r => NEEDS[k].includes(r)))) : null; };
function fits(p, id) {
  const run = p.run, m = TRINKETS[id].m, rs = run.team.flatMap(t => beast(t.id).runes), home = homeOf(id);
  for (const k in m) if (NEEDS[k] && rs.filter(r => NEEDS[k].includes(r)).length < (REGIONS[k] ? 2 : 1)) return false;
  if (m.greatPow && !Object.keys(GREAT_WORDS).some(k => p.spells[k])) return false;
  if (m.purePow && new Set(rs).size === rs.length) return false;
  return !home || home === run.region || rs.filter(r => RUNES[r].f === home).length >= 2;
}
function offerTrinkets(p, n) { // the first belongs to the region you are in, the rest suit your team
  const run = p.run, all = shuffle(run, Object.keys(TRINKETS).filter(t => !run.trinkets.includes(t))), good = all.filter(t => fits(p, t)), here = good.find(t => homeOf(t) === run.region), out = here ? [here] : [];
  const mine = good.find(t => t !== here && usersOf(run, t)); if (mine && out.length < n) out.push(mine);
  for (const t of [...good, ...all]) { if (out.length >= n) break; if (!out.includes(t)) out.push(t); }
  return out;
}
const spoilHeal = p => Math.round(maxHp(p) * .25);
function offerSpoils(p) { // something from here, a beast to train, and healing if you need it or a second trinket if you do not
  const run = p.run, hurt = run.hp < maxHp(p) * .75, ts = offerTrinkets(p, hurt ? 1 : 2), low = Math.min(...run.team.map(t => t.lv)), c = run.team.map((t, i) => i).filter(i => run.team[i].lv <= low + 1);
  const out = [ts[0] && { k: 'trinket', id: ts[0] }, { k: 'sharpen', i: pick(run, c) }, hurt ? { k: 'heal', n: spoilHeal(p) } : ts[1] && { k: 'trinket', id: ts[1] }].filter(Boolean);
  if (out.length < 3) { const i = run.team.findIndex((t, i) => i !== out.find(s => s.k === 'sharpen').i); if (i >= 0) out.push({ k: 'sharpen', i }); } return out;
}
// Goals: every fight but an Elder asks for something. Do it, and you get to choose a reward. The goal is on the path before you take it.
const GOAL_N = { swift: { hunt: [2, 3, 3], pack: [3, 4, 4], lair: [4, 4, 5] }, hale: { hunt: [.06, .08, .12], pack: [.08, .13, .22], lair: [.1, .13, .17] }, weak: { hunt: [2, 3, 4], pack: [2, 3, 4], lair: [3, 4, 4] }, fresh: { hunt: [3, 4, 5], pack: [4, 4, 5], lair: [4, 5, 5] }, crown: { hunt: [1, 1, 1], pack: [1, 1, 1], lair: [1, 1, 1] }, blow: { hunt: [.33, .25, .2], pack: [.32, .24, .18], lair: [.28, .2, .16] } };
function makeGoal(p, c, not = []) {
  const run = p.run, r = Math.min(2, run.regionNo), at = k => GOAL_N[k][c.t][r];
  const lose = Math.max(2, Math.round(maxHp(p) * at('hale'))), ks = ['swift', 'hale', 'weak', 'fresh', 'crown', 'blow'].filter(k => k === 'hale' ? run.hp > lose * 2 : k === 'fresh' ? p.stats.runs > 2 : k !== 'weak' || c.foes.every(id => canHit(run, id)));
  const k = pick(run, ks.filter(x => !not.includes(x)));
  return { k, n: k === 'hale' ? run.hp - lose : k === 'blow' ? Math.round(c.foes.reduce((s, id) => s + foeHp(run, id, c.foes.length), 0) * at(k) / 5) * 5 : at(k) };
}
function goalState(run) { // 'open', 'met' or 'lost'
  const b = run.battle, g = b.goal; if (!g) return 'met';
  if (g.k === 'swift') return b.turn > g.n ? 'lost' : b.over === 'won' ? 'met' : 'open'; if (g.k === 'hale') return Math.min(b.low, run.hp) < g.n ? 'lost' : b.over === 'won' ? 'met' : 'open';
  return goalNow(b) >= g.n ? 'met' : b.over ? 'lost' : 'open';
}
const goalNow = b => ({ swift: b.turn, hale: b.low, weak: b.lit || 0, fresh: b.news, crown: b.crown, blow: b.blow }[b.goal.k]);
function takeTrinket(p, id) { const before = maxHp(p); p.run.trinkets.push(id); const d = maxHp(p) - before; if (d > 0) p.run.hp += d; p.seen['t:' + id] = 1; }
// A shadow fight: other beasts, a health bar of its own, and rewards of its own (shadow.js). Losing one costs some health, never the run.
function shadowFoes(run) {
  const mine = run.team.map(t => t.id), bodies = new Set(), out = [], want = Math.min(run.team.length, run.regionNo > 1 ? 4 : 3);
  for (const id of [...shuffle(run, poolOf(run.region, ['common', 'uncommon', 'rare'])), ...shuffle(run, BEAST_IDS)]) { if (out.length >= want) break; if (mine.includes(id) || out.includes(id) || bodies.has(BEASTS[id].body)) continue; bodies.add(BEASTS[id].body); out.push(id); }
  return out;
}
function shadowDone(p, won) {
  const run = p.run, m = mods(p), ev = []; if (!won) { const n = Math.min(run.hp - 1, Math.round(maxHp(p) * .2)); run.hp -= n; run.shadow.done = 'lost'; run.shadow.lost = n; return; }
  const base = 15 * (1 + run.regionNo * .5) * levelOf(run).pay, xp = Math.round(base * (1 + (m.xp || 0) / 100)), marrow = Math.round((base * .7 + ri(run, 4)) * (1 + (m.marrow || 0) / 100)), lv = p.level;
  gainXp(p, xp, ev); p.marrow += marrow; run.marrow += marrow; run.shadow = null; run.pending = []; run.reward = { xp, marrow, healed: 0, up: p.level - lv, elder: null, missed: [], ...prizes(p) }; p.stats.shadows = (p.stats.shadows || 0) + 1; run.phase = 'reward';
}
// something to wear that somebody in the team could have on, or null
const lineOf = p => toFind(p).filter(id => p.run.team.some(t => canWear(t.id, id)));
const offerPiece = (p, chance = 1) => { const L = lineOf(p); return L.length && rnd(p.run) < chance ? pick(p.run, L) : null; };
// three things to choose from: something to wear if there is any left to find, and trinkets
const offerThings = (p, chance = 1) => { const id = offerPiece(p, chance); return id ? [id, ...offerTrinkets(p, 2)] : offerTrinkets(p, 3); };
const takeThing = (p, id) => CLOTHES[id] ? gainPiece(p, id) : takeTrinket(p, id);
const prizes = p => ({ trinkets: offerThings(p, .5) }); // for the harder fights
function nextStep(p) { p.run.step++; p.run.told = null; offerPaths(p); }
const heal = (p, n) => { const run = p.run, b = run.hp; run.hp = Math.min(maxHp(p), run.hp + Math.round(n)); return run.hp - b; };

function learnWord(p) {
  const left = Object.keys(GREAT_WORDS).filter(k => !p.words[k] && !p.spells[k]);
  // Prefer words this team could actually speak.
  const have = new Set(p.run.team.flatMap(t => beast(t.id).runes));
  const near = left.filter(k => new Set(k.split('+')).size > 1 && k.split('+').filter(r => have.has(r)).length >= 2);
  const c = near.length ? near : left; if (!c.length) return null;
  const k = pick(p.run, c); const rs = k.split('+'); p.words[k] = 1 + ri(p.run, 3);
  return { k, name: GREAT_WORDS[k].name, runes: rs, gap: p.words[k] - 1 };
}
function learnName(p) {
  const e = p.run.elder, nm = p.names[e]; const left = nm.runes.filter(r => !nm.known.includes(r));
  if (!left.length) return null; const r = pick(p.run, left); nm.known.push(r); return { elder: e, rune: r };
}
function sharpen(p, i) { p.run.team[i].lv++; }

function runEvent(p, oi) {
  const run = p.run, e = EVENTS.find(x => x.id === run.event), o = e.o[oi], out = { text: o[2], got: [] };
  let fx = o[1]; const m = fx.match(/^(\d+)\?([^:]+):(.+)$/); out.i = oi; out.won = true; out.d = []; const say = (k, n, x) => out.d.push({ k, n, at: run.hp, max: maxHp(p), ...x });
  if (m) { out.won = rnd(run) * 100 < +m[1]; fx = out.won ? m[2] : m[3]; }
  for (const f of fx.split(' ')) {
    if (!f) continue; const q = f.match(/^([a-z]+)([+-]\d+)?$/), k = q[1], n = +q[2] || 0;
    if (k === 'hp') { if (n > 0) { const h = heal(p, n); out.got.push(`Healed ${h} health`); say(k, h); } else { run.hp = Math.max(1, run.hp + n); out.got.push(`Lost ${-n} health`); say(k, n); } }
    else if (k === 'max') { run.maxBonus += n; run.hp = Math.max(1, Math.min(run.hp + Math.max(0, n), maxHp(p))); out.got.push(`${n > 0 ? '+' : ''}${n} max health for this run`); say(k, n); }
    else if (k === 'marrow') { p.marrow = Math.max(0, p.marrow + n); out.got.push(`${n > 0 ? 'Found' : 'Paid'} ${Math.abs(n)} marrow`); say(k, n, { at: p.marrow }); }
    else if (k === 'xp') { gainXp(p, n); out.got.push(`+${n} experience`); say(k, n); }
    else if (k === 'trinket') { const t = offerTrinkets(p, 3)[ri(run, 3)]; if (t) { takeTrinket(p, t); say(k, 1, { id: t }); out.got.push(`Found: ${TRINKETS[t].n}. ${modText(TRINKETS[t].m)}`); } }
    else if (k === 'wear') { const id = run.line && run.line.length ? pick(run, run.line) : offerPiece(p); if (id) { gainPiece(p, id); say(k, 1, { id }); out.got.push(`Found: ${CLOTHES[id].n}`); } else { p.marrow += 25; out.got.push('Found 25 stardust'); say('marrow', 25, { at: p.marrow }); } }
    else if (k === 'word') { const w = learnWord(p); if (w) { out.word = w; say(k, 1); out.got.push(`Part of a Great Word: ${w.name}`); } else out.got.push('You already know every word it had'); }
    else if (k === 'name') { const w = learnName(p); if (w) { out.nm = w; say(k, 1); out.got.push(`${RUNES[w.rune].n} is in the true name of ${ELDERS[w.elder].name}`); } else out.got.push('You already know this name'); }
    else if (k === 'sharpen') { const i = ri(run, run.team.length); sharpen(p, i); say(k, 1, { uid: run.team[i].uid, id: run.team[i].id, lv: run.team[i].lv }); out.got.push(`${beast(run.team[i].id).name} grew stronger`); }
    else if (k === 'beast') { const id = pickBeast(run, ['common', 'uncommon']); beastNote(p, id).seen++; run.pending = [id]; say(k, 1, { id }); out.got.push(`${beast(id).name} wants to come along`); }
  }
  run.outcome = out; return out;
}
const eventCost = o => { const m = o[1].match(/marrow-(\d+)/); return m ? +m[1] : 0; };

// ---------- battle ----------
const HP_BASE = { common: 185, uncommon: 210, rare: 265, elder: 430 }, P_BASE = { common: 24, uncommon: 26, rare: 28, elder: 24 };
const REGION_HP = [1.08, 1.78, 2.66], REGION_P = [1.04, 1.45, 1.95];
// a team of one or two has fewer runes to throw, so what it meets is smaller too
const FEW_HP = [.5, .75], FEW_P = [.7, .85], few = (run, k) => k[run.team.length - 1] || 1;
const foeHp = (run, id, n) => few(run, FEW_HP) * HP_BASE[beast(id).rarity] * REGION_HP[run.regionNo] * (1 + run.step * .05) * levelOf(run).hp * (n > 1 ? (n > 2 ? .5 : .62) : 1);
function makeFoe(p, id, i, n) {
  const run = p.run, B = beast(id);
  const hp = Math.round(foeHp(run, id, n) * (.94 + rnd(run) * .12));
  const P = few(run, FEW_P) * P_BASE[B.rarity] * REGION_P[run.regionNo] * (1 + run.step * .025) * levelOf(run).power * (n > 1 ? (n > 2 ? .5 : .66) : 1);
  const own = shuffle(run, [...new Set(B.runes)]);
  const pattern = B.elder ? [own[0], 'bite', own[1], own[2], 'bite', own[3]] : [own[0], 'bite', own[1 % own.length], ...(own[2] ? [own[2]] : []), 'bite'];
  if (habitsIn(p, id).includes('gather')) pattern.splice(1, 0, 'GATHER'); // early enough that every fight with one sees it
  const f = { i, id, hp, max: hp, P, block: 0, might: 0, thorns: B.rule === 'barbs' ? 3 : 0, shroud: 0, burn: 0, poison: 0, chill: 0, drowse: 0, napAt: B.elder ? NAP_ELDER : NAP_AT, nap: false, cracked: 0, bleed: 0, step: ri(run, 2), pattern, dead: false, slept: false, lit: 0, litAt: -1 };
  if (B.rule === 'slab') f.slab = true;
  return f;
}
function startBattle(p, ids, ev) {
  const run = p.run, m = mods(p), b = run.battle = { turn: 1, foes: [], me: { block: m.block0 || 0, ward: m.ward0 || 0, thorns: m.thorns0 || 0, regen: m.regen0 || 0, shroud: m.shroud0 || 0, might: m.might0 || 0, burn: 0, poison: 0, frail: 0, numb: 0, snare: 0 }, pile: [], discard: [], hand: [], charge: {}, used: {}, arts: {}, spells: USES + (m.spells || 0) + gifted(p, 'undertow') /* runes you may still use this turn */, redraws: 1 + (m.redraw || 0), drawNext: 0, extra: 0, hurt: 0, named: [], u: 1, over: null, goal: run.node && run.node.goal || null, low: run.hp, news: 0, crown: 0, blow: 0, lit: 0, casts: 0 };
  run.phase = 'battle';
  ids.forEach((id, i) => { const f = makeFoe(p, id, i, ids.length); f.burn += m.foeBurn || 0; f.poison += (m.foePoison || 0) + (gifted(p, 'thousandcap') ? 3 : 0); f.chill += m.foeChill || 0; f.cracked += m.foeCrack || 0; f.drowse += m.foeDrowse || 0; b.foes.push(f); beastNote(p, id).seen++; });
  if (run.node && run.node.wears) { const f = b.foes[0]; f[CLOTHES[run.node.wears].g] = run.node.wears; }
  for (const t of run.team) { b.charge[t.uid] = Math.min((run.charge && run.charge[t.uid] || 0) + (m.charge0 || 0), sigOf(beast(t.id)).need); for (const r of beast(t.id).runes) b.pile.push({ u: b.u++, r, o: t.uid }); }
  shuffle(run, b.pile);
  b.foes.forEach(f => planMove(p, f));
  draw(p, HAND + (m.hand || 0) + (m.draw1 || 0), ev);
}
function draw(p, n, ev) {
  const run = p.run, b = run.battle; let got = 0;
  while (n-- > 0 && b.hand.length < HAND_MAX) {
    if (!b.pile.length) { if (!b.discard.length) break; b.pile = shuffle(run, b.discard); b.discard = []; }
    b.hand.push(b.pile.pop()); got++;
  }
  if (got) ev.push({ k: 'draw', n: got });
}
function planMove(p, f) {
  const b = p.run.battle;
  if (f.winding) { f.intent = { mv: f.winding === 'CRUSH' ? 'CRUSH' : 'THUNDER' }; f.winding = false; return; }
  f.intent = { mv: f.pattern[f.step % f.pattern.length] }; f.step++;
}
const BIG = { bite: { n: 'Attack', d: 1 }, THUNDER, GATHER, CRUSH, REEL }, moveOf = f => BIG[f.intent.mv] || MOVES[f.intent.mv];
// A huge blow can be stopped before it lands. The beast loses its turn and its hide is open for the next one.
function breakBlow(p, f, ev) { if (f.dead || !isBig(f)) return; const blow = f.P * moveOf(f).d; f.intent = { mv: 'REEL' }; f.cracked = Math.max(f.cracked, 2); const b = p.run.battle; b.broke = (b.broke || 0) + 1; ev.push({ k: 'break', to: f.i }); if (gifted(p, 'skybreaker')) hurtFoe(p, f, Math.round(blow), { k: 'turned' }, ev, {}); }
// What a foe's next action looks like right now, chill and fervor included.
function forecast(p, f) {
  const run = p.run, me = run.battle.me, m = moveOf(f), o = { n: m.n, rune: MOVES[f.intent.mv] ? f.intent.mv : null, asleep: f.nap, m };
  if (m.d) {
    o.hits = m.x || 1;
    let per = f.P * m.d + f.might;
    if (m.open && !(me.block + me.ward)) per *= 1.5;
    if (beast(f.id).rule === 'scent' && run.hp < maxHp(p) / 2) per *= 1.3;
    if (me.frail) per *= 1.25;
    per -= f.chill / o.hits; if (isBig(f)) per = Math.min(per, maxHp(p) * .85); // however strong it is, a healthy team lives through one
    o.per = Math.max(0, Math.round(per)); o.total = o.per * o.hits;
  } else o.total = 0;
  for (const k of ['block', 'heal', 'burn', 'poison', 'thorns']) if (m[k]) o[k] = Math.max(1, Math.round(f.P * m[k]));
  if (m.might) o.might = Math.max(1, Math.round(f.P * m.might));
  for (const k of ['snare', 'strip', 'numb', 'frail', 'shroud', 'drain', 'wind', 'leech']) if (m[k]) o[k] = m[k];
  return o;
}
const incoming = p => p.run.battle.foes.filter(f => !f.dead && !f.nap).reduce((s, f) => s + forecast(p, f).total, 0);
const alive = b => b.foes.filter(f => !f.dead);
const AILING = new Set(['burn', 'poison', 'chill', 'drowse']);
const ailments = f => ['burn', 'poison', 'chill', 'drowse', 'cracked', 'bleed'].filter(k => f[k] > 0);

function spellPower(p, sp, hand) {
  const run = p.run, b = run.battle, m = mods(p), runes = sp.runes;
  let bonus = (p.level - 1) * .03 + (m.power || 0) / 100;
  if (run.hp < maxHp(p) / 2) bonus += (m.lowPow || 0) / 100;
  bonus += ((sp.size === 1 ? m.soloPow : sp.size === 2 ? m.pairPow : m.triPow) || 0) / 100;
  if (sp.size > 1 && new Set(runes).size === 1) bonus += (m.purePow || 0) / 100;
  if (sp.great) bonus += (m.greatPow || 0) / 100;
  for (const fam of new Set(runes.map(r => RUNES[r].f))) bonus += (m[fam] || 0) / 100;
  const lvs = hand.map(h => (run.team.find(t => t.uid === h.o) || { lv: 1 }).lv);
  bonus += lvs.reduce((s, l) => s + (l - 1) * .08, 0) / lvs.length;
  let k = (1 + bonus) * [1, 1.1, 1.2][sp.size - 1];
  const isNew = !p.spells[sp.key];
  if (isNew) k *= NEW_POWER + (m.newPow || 0) / 100;
  const times = b.used[sp.key] || 0;
  const fade = Math.max(.5, 1 - times * Math.max(.05, .25 - (m.stale || 0) / 100));
  k *= fade; if (b.me.numb) k *= .75; if (b.me.boost) k *= BOOST;
  return { k, isNew, fade };
}
const BOOST = 3; // what a big move that readies your next spell does for it
const SOAK = .7; // shields from spells: enough to blunt a blow, not to forget about it
const NAP_AT = 13, NAP_ELDER = 22; // sleepiness needed before a beast misses a turn
function spellEffects(p, sp, k) {
  const m = mods(p), e = {}; addEff(e, sp.base); addEff(e, sp.bonus);
  for (const x in e) e[x] = FLAT.has(x) ? Math.round(e[x]) : Math.max(1, Math.round(e[x] * k * (x === 'g' || x === 'w' ? SOAK : 1)));
  const plus = (a, mod) => { if (m[mod]) for (const x of a) if (e[x]) e[x] += m[mod]; };
  plus('bB', 'burnX'); plus('pP', 'poisonX'); plus('cC', 'chillX'); plus('zZ', 'drowseX'); plus('l', 'bleedX');
  if (m.blockX) for (const x of 'gw') if (e[x]) e[x] = Math.round(e[x] * (1 + m.blockX / 100));
  return e;
}
function previewSpell(p, idxs) {
  const b = p.run.battle, hs = idxs.map(i => b.hand[i]); if (!hs.length) return null;
  const sp = spellOf(hs.map(h => h.r)), pw = spellPower(p, sp, hs);
  return { sp, ...pw, e: spellEffects(p, sp, pw.k) };
}

const inNeed = p => p.run.node && p.run.node.t === 'elder' && !p.run.node.friend; // an Elder that still needs help
function hurtFoe(p, f, n, src, ev, info) {
  const b = p.run.battle; if (f.dead) return 0;
  if (info && info.runes && strikesWeak(f.id, info.runes)) { if (src.hit) n = Math.round(n * WEAK_HIT); lightUp(p, f, ev, info); src = { ...src, weak: 1 }; }
  if (src.hit && info && info.size) n = Math.max(1, Math.round(n * habitCut(p, f, info.size, info.first && info.first.includes(f.i))));
  if (src.hit) { n += b.me.might + f.bleed; if (f.cracked) n = Math.round(n * 1.5); if (f.shroud > 0) { f.shroud--; n = Math.ceil(n / 2); } if (f.slab) n = Math.ceil(n / 2); }
  if (beast(f.id).rule === 'shell') n = Math.min(18, n);
  let bl = 0;
  if (src.hit && f.block > 0) { bl = Math.min(f.block, n); f.block -= bl; n -= bl; if (f.block === 0) f.slab = false; }
  if (b.lesson && b.lesson < 6) n = Math.min(n, Math.max(0, f.hp - Math.ceil(f.max * .16))); // nothing falls before the first fight has shown you everything
  const over = n - f.hp; f.hp = Math.max(0, f.hp - n);
  ev.push({ k: 'dmg', to: f.i, n, bl, hp: f.hp, src: src.k, weak: src.weak });
  if (src.hit && f.thorns && info && !info.pricked) { info.pricked = true; hurtMe(p, f.thorns, ev, { k: 'thorns' }); }
  if (f.hp <= 0) killFoe(p, f, over, src, ev, info);
  else if (!f.mid && f.hp * 2 <= f.max && ELDERS[f.id] && inNeed(p)) { f.mid = 1; ev.push({ k: 'mid', to: f.i }); } // halfway through, whatever it has been holding up slips (skytale.js)
  return n;
}
// Each spell that finds the weak spot lights one of the beast's stars. They stay lit in the puzzle afterwards.
function lightUp(p, f, ev, info) { const b = p.run.battle; breakBlow(p, f, ev); if (f.litAt === info.no) return; f.litAt = info.no; b.lit = (b.lit || 0) + 1; f.lit = Math.min(LIT_MAX, (f.lit || 0) + 1 + (mods(p).litX || 0)); ev.push({ k: 'lit', to: f.i, n: f.lit }); }
function killFoe(p, f, over, src, ev, info = {}) {
  const run = p.run, b = run.battle, B = beast(f.id), m = mods(p);
  if (B.rule === 'nine' && !f.revived) { f.revived = true; f.hp = Math.round(f.max / 3); ev.push({ k: 'revive', to: f.i, hp: f.hp }); return; }
  f.dead = true; beastNote(p, f.id).beat++; b.crown = src.k === 'sig' && !alive(b).length ? 1 : 0;
  f.won = !!b.kneel || f.lit > 1 || !!(run.node && run.node.friend);
  for (const t of run.team) addCharge(p, t.uid, 1); // its light goes to your beasts
  ev.push({ k: 'die', to: f.i, won: f.won });
  if (m.killHeal) { const h = heal(p, m.killHeal); h && ev.push({ k: 'heal', n: h }); }
}
function hurtMe(p, n, ev, src) {
  const run = p.run, b = run.battle, me = b.me; let bl = 0;
  if (src.hit) {
    if (me.shroud > 0) { me.shroud--; n = Math.ceil(n / 2); ev.push({ k: 'note', to: 'me', t: 'Shrouded' }); }
    const x = Math.min(me.block, n); me.block -= x; n -= x; const y = Math.min(me.ward, n); me.ward -= y; n -= y; bl = x + y;
  }
  run.hp = Math.max(0, run.hp - n); b.hurt += n; b.low = Math.min(b.low === undefined ? run.hp : b.low, run.hp); ev.push({ k: 'dmg', to: 'me', n, bl, hp: run.hp, src: src.k });
  if (run.hp <= 0) b.over = 'lost';
  return n;
}
const napAt = (p, f) => gifted(p, 'crag') ? Math.ceil(f.napAt / 2) : f.napAt;
function addAil(p, f, k, n, ev) {
  if (f.dead || !n) return; f[k] += n; ev.push({ k: 'st', to: f.i, s: k, n });
  if (k === 'drowse' && f.drowse >= napAt(p, f) && !f.nap) { f.nap = true; f.slept = true; f.deep = f.drowse; f.drowse = 0; f.napAt += beast(f.id).elder ? 12 : 9; ev.push({ k: 'nap', to: f.i }); }
}
function gain(p, k, n, ev) { if (!n) return; p.run.battle.me[k] += n; ev.push({ k: 'st', to: 'me', s: k, n }); }

function applyEffects(p, e, ti, src, info, ev) {
  const ail = (x, k, n) => { if (info.runes && n && strikesWeak(x.id, info.runes)) { if (AILING.has(k)) n = Math.round(n * WEAK_HIT); if (!x.dead) lightUp(p, x, ev, info); } addAil(p, x, k, n, ev); };
  const run = p.run, b = run.battle, me = b.me; let f = b.foes[ti];
  const target = () => { if (!f || f.dead) f = alive(b)[0]; return f; };
  if (e.o) { me.burn = me.poison = me.frail = me.numb = me.snare = 0; ev.push({ k: 'note', to: 'me', t: 'Cleansed' }); }
  if (e.v) gain(p, 'might', e.v, ev);
  if (e.i) { const t = target(); const fc = t && !t.nap ? forecast(p, t).total : 0; gain(p, 'block', Math.max(3, Math.round(fc * Math.min(.9, e.i / 10))), ev); }
  if (e.g) gain(p, 'block', e.g, ev); if (e.w) gain(p, 'ward', e.w, ev); if (e.t) gain(p, 'thorns', e.t, ev); if (e.r) gain(p, 'regen', e.r, ev); if (e.s) gain(p, 'shroud', e.s, ev);
  const guard = info.guard ?? (me.block + me.ward);
  const hit = { ...src, hit: true };
  let dmg = 0; const t0 = target();
  if (t0) {
    if (e.d) dmg += e.d;
    if (e.G) dmg += guard > 0 ? Math.round(e.G / 2) : e.G;
    if (e.S) dmg += e.S + 2 * ailments(t0).length;
    if (e.H) dmg += t0.hp < t0.max / 2 ? e.H * 2 : e.H;
    if (dmg) hurtFoe(p, t0, dmg, hit, ev, info);
  }
  if (e.a) for (const x of alive(b)) hurtFoe(p, x, e.a, hit, ev, info);
  if (e.m) for (let i = 0; i < e.m; i++) { const al = alive(b); if (al.length) hurtFoe(p, pick(run, al), Math.max(1, Math.round(3 * (info.k || 1))), hit, ev, info); }
  const t = f && !f.dead ? f : null;
  if (t) for (const [x, k] of [['k', 'cracked'], ['l', 'bleed'], ['b', 'burn'], ['p', 'poison'], ['c', 'chill'], ['z', 'drowse']]) if (e[x]) ail(t, k, e[x]);
  for (const x of alive(b)) for (const [y, k] of [['B', 'burn'], ['P', 'poison'], ['C', 'chill'], ['Z', 'drowse']]) if (e[y]) ail(x, k, e[y]);
  if (e.y && t && !t.dead) for (const a of ailments(t)) addAil(p, t, a, e.y, ev);
  if (e.e) { const h = heal(p, e.e); h && ev.push({ k: 'heal', n: h }); }
  if (e.x) { me.boost = me.boost || 0; gain(p, 'boost', e.x, ev); }
  if (e.u) for (const tm of run.team) addCharge(p, tm.uid, e.u);
  if (e.n) { const n = Math.min(e.n, 4 - b.extra); if (n > 0) { b.extra += n; draw(p, n, ev); } }
  if (e.N) { b.drawNext += e.N; ev.push({ k: 'note', to: 'me', t: `+${e.N} next turn` }); }
}
function addCharge(p, uid, n) { const b = p.run.battle, t = p.run.team.find(x => x.uid === uid); if (t) b.charge[uid] = Math.min(sigOf(beast(t.id)).need, (b.charge[uid] || 0) + n); }

function castSpell(p, idxs, ti) {
  const run = p.run, b = run.battle, ev = []; if (b.over || !idxs.length || idxs.length > Math.min(3, b.spells)) return ev;
  const pv = previewSpell(p, idxs), hs = idxs.map(i => b.hand[i]), { sp, isNew, k } = pv, m = mods(p), boost = b.me.boost > 0; if (boost) b.me.boost--;
  b.hand = b.hand.filter((_, i) => !idxs.includes(i)); if (b.casts || !gifted(p, 'vulture')) b.spells -= idxs.length;
  const info = { runes: sp.runes, size: sp.size, isNew, k, guard: b.me.block + b.me.ward, no: b.casts = (b.casts || 0) + 1, first: b.foes.filter(f => !f.dead && f.slipAt !== b.turn).map(f => f.i) };
  const learned = isNew && p.words[sp.key];
  ev.push({ k: 'cast', name: sp.name, runes: sp.runes, isNew, great: sp.great, to: ti, boost });
  if (isNew) { run.found.spells++; b.news = (b.news || 0) + 1; }
  for (const h of hs) { b.discard.push(h); addCharge(p, h.o, 1); }
  const aimed = b.foes[ti] && !b.foes[ti].dead ? b.foes[ti] : alive(b)[0]; if (aimed) { setOff(p, aimed, sp.runes, ev); aimed.slipAt = b.turn; } if ([...'aBPCZ'].some(x => pv.e[x])) for (const f of alive(b)) f.slipAt = b.turn;
  applyEffects(p, pv.e, ti, { k: 'spell' }, info, ev);
  if (sp.size === 1 && gifted(p, 'marrowmaw') && !b.over && alive(b).length) { ev.push({ k: 'echo' }); applyEffects(p, pv.e, ti, { k: 'spell' }, info, ev); }
  for (let i = 0; i < sp.echoes && !b.over && alive(b).length; i++) {
    const e2 = {}; for (const x in pv.e) if (!FLAT.has(x) || x === 'm') e2[x] = Math.max(1, Math.round(pv.e[x] * .4));
    ev.push({ k: 'echo' }); applyEffects(p, e2, ti, { k: 'spell' }, { ...info, k: k * .6 }, ev);
  }
  if (aimed && !aimed.dead && !b.over && sp.size > 2 && hasHabit(p, aimed, 'touchy')) { ev.push({ k: 'snap', to: aimed.i }); hurtMe(p, Math.round(aimed.P * SNAP), ev, { k: 'snap', hit: true }); }
  bigBlow(b, ev);
  b.used[sp.key] = (b.used[sp.key] || 0) + 1;
  p.spells[sp.key] = (p.spells[sp.key] || 0) + 1;
  if (isNew) { gainXp(p, Math.round((sp.great ? 20 : sp.size) * (1 + (m.xp || 0) / 100)), ev); if (m.newDraw && b.extra < 4) { b.extra++; draw(p, m.newDraw, ev); } }
  speakName(p, sp.runes, ev);
  settle(p, ev); return ev;
}
// Everything on a beast that these runes can set off goes off, before the spell itself lands.
function setOff(p, f, runes, ev) {
  const b = p.run.battle; for (const s of setsOff(f, runes)) {
    const S = SETOFF[s.id]; if (f.dead || !readyOn(f, S.on)) continue; const woke = S.on === 'drowse' && f.nap; f[S.on] = gifted(p, 'lampmoth') && !woke ? s.n >> 1 : 0; if (woke) { f.nap = false; f.deep = 0; } b.sets = (b.sets || 0) + 1; p.sets = p.sets || {}; const isNew = !p.sets[s.id]; p.sets[s.id] = (p.sets[s.id] || 0) + 1;
    ev.push({ k: 'setoff', id: s.id, to: f.i, isNew }); if (woke) ev.push({ k: 'wake', to: f.i }); breakBlow(p, f, ev);
    for (const x of S.all ? alive(b) : [f]) hurtFoe(p, x, s.hit, { k: 'setoff' }, ev, {});
    if (S.crack && !f.dead) addAil(p, f, 'cracked', S.crack, ev); if (s.guard) { gain(p, 'block', s.guard, ev); gain(p, 'shroud', 1, ev); }
  }
}
const bigBlow = (b, ev) => { b.blow = Math.max(b.blow || 0, ev.reduce((s, e) => s + (e.k === 'dmg' && e.to !== 'me' ? e.n : 0), 0)); };
// An Elder's true name is four runes. Each right one hurts it, and all four together bring it to its knees.
const NAME_BITE = .05, nameReach = p => { const have = new Set(p.run.team.flatMap(t => beast(t.id).runes)); return p.names[p.run.elder].runes.map(r => have.has(r)); };
function speakName(p, runes, ev) {
  const b = p.run.battle, f = b.foes.find(x => ELDERS[x.id] && !x.dead); if (!f) return;
  const nm = p.names[f.id];
  for (const r of new Set(runes)) if (nm.runes.includes(r) && !b.named.includes(r)) {
    b.named.push(r); const first = !nm.known.includes(r); if (first) nm.known.push(r);
    f.lit = Math.min(LIT_MAX, (f.lit || 0) + 1); ev.push({ k: 'name', r, first, n: b.named.length }); if (b.named.length < 4) hurtFoe(p, f, Math.round(f.max * NAME_BITE), { k: 'name' }, ev, {}); if (f.dead) return;
  }
  if (b.named.length === 4 && !b.kneel) { b.kneel = true; ev.push({ k: 'kneel', to: f.i, name: beast(f.id).name }); f.nap = true; f.slept = true; f.cracked += 3; f.block = 0; f.slab = false; hurtFoe(p, f, Math.round(f.max * .25), { k: 'name' }, ev, {}); }
}
function redrawRunes(p, idxs) {
  const b = p.run.battle, ev = []; if (b.redraws < 1 || !idxs.length) return ev; b.redraws--;
  const out = b.hand.filter((_, i) => idxs.includes(i)); b.hand = b.hand.filter((_, i) => !idxs.includes(i));
  draw(p, out.length, ev); b.discard.push(...out); const m = mods(p); if (m.redrawBlock) gain(p, 'block', m.redrawBlock, ev); return ev;
}
function useSig(p, uid, ti) {
  const run = p.run, b = run.battle, ev = [], t = run.team.find(x => x.uid === uid), B = beast(t.id), s = sigOf(B); if (b.over || b.charge[uid] < s.need) return ev;
  b.charge[uid] = 0; const m = mods(p), k = (1 + (t.lv - 1) * .1 + (p.level - 1) * .03 + (m.power || 0) / 100) * (1 + run.regionNo * .25);
  const e = {}; for (const x in s.e) e[x] = FLAT.has(x) ? s.e[x] : Math.round(s.e[x] * k);
  ev.push({ k: 'sig', uid, name: s.name, by: B.name, rune: B.runes[0] });
  b.casts = (b.casts || 0) + 1; { const f = b.foes[ti] && !b.foes[ti].dead ? b.foes[ti] : alive(b)[0]; if (f) setOff(p, f, [B.runes[0]], ev); }
  applyEffects(p, e, ti, { k: 'sig' }, { k, runes: [B.runes[0]], no: b.casts }, ev); if (gifted(p, 'nobody') && !b.over && alive(b).length) { ev.push({ k: 'echo' }); const e2 = {}; for (const x in e) e2[x] = FLAT.has(x) ? e[x] : Math.max(1, Math.round(e[x] * .7)); applyEffects(p, e2, ti, { k: 'sig' }, { k, runes: [B.runes[0]], no: b.casts }, ev); } bigBlow(b, ev); if (m.sigBlock) gain(p, 'block', m.sigBlock, ev);
  settle(p, ev); return ev;
}
function useArt(p, id, ti) {
  const run = p.run, b = run.battle, ev = []; if (b.arts[id] || !p.talents[id] || b.over) return ev; b.arts[id] = 1; const f = b.foes[ti];
  ev.push({ k: 'sig', name: TALENTS[id].n, by: 'You', rune: 'echo' });
  if (id === 'hush') { f.nap = true; f.deep = napAt(p, f) >> 1; ev.push({ k: 'nap', to: f.i }); }
  if (id === 'unspool') { const n = Math.max(HAND, b.hand.length); b.discard.push(...b.hand); b.hand = []; draw(p, n, ev); }
  if (id === 'borrow') for (const r of [...new Set(beast(f.id).runes)].slice(0, 3)) if (b.hand.length < HAND_MAX) b.hand.push({ u: b.u++, r, o: 0, tmp: 1 });
  if (id === 'oath') { hurtMe(p, 6, ev, { k: 'oath' }); gain(p, 'might', 3, ev); }
  settle(p, ev); return ev;
}
function settle(p, ev) {
  const b = p.run.battle; b.discard = b.discard.filter(h => !h.tmp);
  if (b.over === 'lost') { ev.push({ k: 'lost' }); return true; }
  if (!alive(b).length) { b.over = 'won'; ev.push({ k: 'won' }); return true; }
  return false;
}
function turnDown(p, ev) { // your side of the turn closes; false if that ended the fight
  const run = p.run, b = run.battle, me = b.me; if (b.over) return false;
  if (me.regen > 0) { const h = heal(p, me.regen); h && ev.push({ k: 'heal', n: h }); me.regen = Math.floor(me.regen / 2); }
  for (const f of alive(b)) { const r = beast(f.id).rule; if (r === 'heat') { me.burn += 2; ev.push({ k: 'st', to: 'me', s: 'burn', n: 2 }); } if (r === 'spread') { me.poison += 1; ev.push({ k: 'st', to: 'me', s: 'poison', n: 1 }); } }
  if (me.burn > 0) { hurtMe(p, me.burn, ev, { k: 'burn' }); me.burn = Math.floor(me.burn / 2); }
  if (me.poison > 0 && !b.over) { hurtMe(p, me.poison, ev, { k: 'poison' }); me.poison--; }
  me.numb = Math.max(0, me.numb - 1); me.frail = Math.max(0, me.frail - 1);
  return !settle(p, ev);
}
function turnUp(p, ev) { // and opens again
  const run = p.run, b = run.battle, me = b.me, m = mods(p);
  for (const e of ev) if (e.k === 'dmg' && e.to !== 'me' && (e.src === 'burn' || e.src === 'poison')) b.blow = Math.max(b.blow || 0, e.n); // a big burn is a big hit too
  if (settle(p, ev)) return ev;
  b.turn++; b.spells = USES + (m.spells || 0) + gifted(p, 'undertow'); b.redraws = 1 + (m.redraw || 0); b.extra = 0;
  if (!gifted(p, 'cauldron')) me.block = Math.floor(me.block * (m.keep || 0) / 100); me.thorns = Math.floor(me.thorns * .7);
  let n = Math.max(1, HAND + (m.hand || 0) - b.hand.length) + b.drawNext - me.snare; b.drawNext = 0; me.snare = 0;
  if (b.foes.some(f => !f.dead && beast(f.id).rule === 'drag') && b.turn % 3 === 0) { n -= 2; ev.push({ k: 'note', to: 'me', t: 'Dragged down' }); }
  ev.push({ k: 'turn', n: b.turn }); draw(p, Math.max(b.hand.length ? 0 : 2, n), ev);
  return ev;
}
// The whole of it at once: `guard` says how well each blow is met (0 not at all, 1 in time, 2 perfectly).
function endTurn(p, guard = () => 0) {
  const b = p.run.battle, ev = []; if (b.over || !turnDown(p, ev)) return ev;
  for (const f of b.foes) {
    if (f.dead) continue; if (foeWake(p, f, ev)) { const o = foeAct(p, f, ev); for (let i = 0; i < (o.hits || 0) && !b.over && !f.dead; i++) foeHit(p, f, o, guard(f, o, i), ev); foeAfter(p, f, o, ev); } if (b.over) break; foeRest(p, f);
  }
  return turnUp(p, ev);
}
// What fire and poison will take when a turn starts. The health bar shows it before it happens.
function coming(hp, burn, poison, id) { const cap = id && beast(id).rule === 'shell' ? 18 : 1e9, a = Math.min(burn, cap, hp); return { burn: a, poison: Math.min(poison, cap, hp - a) }; }
const GUARDED = [1, .6, .25]; // how much of a blow gets through
function foeWake(p, f, ev) { // false if it cannot act
  const b = p.run.battle, B = beast(f.id);
  f.block = B.rule === 'slab' && f.slab ? f.block : 0;
  if (f.burn > 0) { hurtFoe(p, f, f.burn, { k: 'burn' }, ev, {}); if (!gifted(p, 'furnace')) f.burn = Math.floor(f.burn / 2); if (f.dead) return false; }
  if (f.poison > 0) { hurtFoe(p, f, f.poison, { k: 'poison' }, ev, {}); if (!gifted(p, 'thousandcap')) f.poison--; if (f.dead) return false; }
  if (B.rule === 'kiln') { f.block += 6; ev.push({ k: 'st', to: f.i, s: 'block', n: 6 }); }
  if (B.rule === 'static' && b.turn % 2 === 0) { f.might++; ev.push({ k: 'st', to: f.i, s: 'might', n: 1 }); }
  if (f.nap) { f.nap = false; ev.push({ k: 'sleep', to: f.i }); return false; }
  return true;
}
function foeAct(p, f, ev) { // it moves. What it will do is settled here
  const me = p.run.battle.me, o = forecast(p, f), m = o.m; o.dealt = 0; ev.push({ k: 'act', to: f.i, n: m.n, atk: !!o.total, mv: m === THUNDER ? 'THUNDER' : m === GATHER ? 'storm' : m === REEL ? 'REEL' : o.rune || 'bite', big: isBig(f) });
  if (o.strip) { me.block = 0; ev.push({ k: 'note', to: 'me', t: 'Shield broken' }); } return o;
}
function foeHit(p, f, o, grade, ev) {
  const me = p.run.battle.me; if (grade) ev.push({ k: 'guard', n: grade }); if (grade > 1) p.run.battle.perfect = (p.run.battle.perfect || 0) + 1;
  o.dealt += hurtMe(p, Math.round(o.per * GUARDED[grade || 0]), ev, { k: 'hit', hit: true });
  if (grade > 1 && gifted(p, 'pincer')) hurtFoe(p, f, o.per, { k: 'turned' }, ev, {});
  if (me.thorns > 0) hurtFoe(p, f, me.thorns, { k: 'mythorns' }, ev, {});
}
function foeAfter(p, f, o, ev) { // everything else its move does
  const b = p.run.battle, m = o.m, B = beast(f.id); if (b.over || f.dead) return;
  const add = (k, n) => { f[k] += n; ev.push({ k: 'st', to: f.i, s: k, n }); };
  if ((o.leech || B.rule === 'feast') && o.dealt) { const h = Math.min(f.max - f.hp, Math.round(o.dealt * (o.leech ? 1 : .34))); if (h) { f.hp += h; ev.push({ k: 'fheal', to: f.i, n: h, hp: f.hp }); } }
  if (o.block) add('block', o.block); if (o.might) add('might', o.might); if (o.thorns) add('thorns', o.thorns); if (o.shroud) add('shroud', 1);
  if (o.heal) { const h = Math.min(f.max - f.hp, o.heal); f.hp += h; ev.push({ k: 'fheal', to: f.i, n: h, hp: f.hp }); }
  if (o.burn) gain(p, 'burn', o.burn, ev); if (o.poison) gain(p, 'poison', o.poison, ev); if (o.snare) gain(p, 'snare', 1, ev);
  if (o.numb) gain(p, 'numb', 1, ev); if (o.frail) gain(p, 'frail', 1, ev);
  if (o.self) hurtFoe(p, f, Math.round(f.P * m.self), { k: 'self' }, ev, {}); if (f.dead) return;
  if (o.drain) { for (const u in b.charge) b.charge[u] = Math.max(0, b.charge[u] - 1); ev.push({ k: 'note', to: 'me', t: 'Charge drained' }); }
  if (o.wind) f.winding = m === GATHER ? 'CRUSH' : true;
}
function foeRest(p, f) {
  if (f.dead) return; if (hasHabit(p, f, 'slick')) f.burn = f.poison = f.chill = f.drowse = 0; f.chill = Math.floor(f.chill / 2); if (!gifted(p, 'briar')) f.cracked = Math.max(0, f.cracked - 1); f.bleed = Math.max(0, f.bleed - 1);
  if (f.step % f.pattern.length === 0 && beast(f.id).elder) f.might++;
  planMove(p, f);
}

// ---------- after a fight ----------
// The hardest level a land has been cleared on, or -1. Older saves wrote down a Challenge instead, or only the Elders they beat.
const landOf = (p, r) => p.cleared && p.cleared[r] !== undefined ? p.cleared[r] : p.lands && p.lands[r] !== undefined ? levelWas(p.lands[r]) : Object.values(ELDERS).some(e => e.region === r && p.relics[e.id]) ? MEDIUM : -1;
function claimVictory(p) {
  if (p.run.practice) return endPractice(p);
  const run = p.run, b = run.battle, m = mods(p), t = run.node.t, ev = [];
  const base = { hunt: 9, pack: 12, lair: 18, elder: 32 }[t] * (1 + run.regionNo * .5) * levelOf(run).pay;
  const xp = Math.round(base * (1 + (m.xp || 0) / 100)), marrow = Math.round((base * .7 + ri(run, 4)) * (1 + (m.marrow || 0) / 100));
  const lv = p.level, met = t === 'elder' || goalState(run) === 'met'; gainXp(p, xp, ev); p.marrow += marrow; run.marrow += marrow;
  const healed = heal(p, 4 + (m.healAfter || 0));
  run.pending = [];
  const r = run.reward = { xp, marrow, healed, up: p.level - lv, elder: null, missed: [] };
  if (t === 'elder') { const id = run.elder, was = landOf(p, run.region); p.relics[id] = Math.min(5, (p.relics[id] || 0) + 1); if (p.worn.length < 3 && !p.worn.includes(id)) p.worn.push(id); r.elder = id; r.rank = p.relics[id]; r.first = was < 0; r.harder = hardOf(run) > was; (p.cleared = p.cleared || {})[run.region] = Math.max(was, hardOf(run)); (p.lands = p.lands || {})[run.region] = Math.max(p.lands[run.region] || 0, run.depth); heal(p, maxHp(p) * .4); }
  for (const f of b.foes) for (const g in PLACES) if (f[g] && !owned(p, f[g])) gainPiece(p, f[g]); if (t === 'elder' && elderHas(p, run.region)) gainPiece(p, elderHas(p, run.region));
  r.goal = b.goal || null; if (!met) r.none = 1; else if (t === 'elder') r.gifts = run.regionNo < 2 ? offerGifts(p) : []; else if (t === 'lair') Object.assign(r, prizes(p)); else r.spoils = offerSpoils(p);
  run.charge = { ...b.charge }; // what your beasts have built up stays with them until they use it
  run.phase = 'reward'; run.battle = null; raiseSky(p, [...new Set(b.foes.map(f => f.id))].map(id => ({ id, lit: headStart(p, id) + (b.kneel ? LIT_MAX + 2 : Math.max(...b.foes.filter(f => f.id === id).map(f => f.lit || 0))) })));
}
// Beating a beast does not win it over. Its light goes up into the sky, and its stars have to be traced (stars.js, sky.js).
// Every hit on its weak spot, and every rune of an Elder's true name, leaves one of them lit already.
function raiseSky(p, list) { const run = p.run; run.pending = []; run.sky = list.map(s => ({ ...s, seed: run.node.lesson ? 7 : ri(run, 2 ** 31) })); /* everyone's first stars are the same */ run.phase = 'sky'; }
function skyDone(p, won) {
  const run = p.run, s = run.sky[0]; s.done = won ? 'won' : 'lost'; if (s.from === 'chart') return; /* the beast you begin with is yours already */ if (won) run.pending = [s.id];
  if (inNeed(p) && s.id === run.elder && run.node.foes) { storyTraced(p, s.id, won); s.story = won ? 'home' : 'lost'; } // home: this is the moment its trouble ended
}
function nextSky(p) { const run = p.run; run.pending = []; run.sky.shift(); if (run.sky.length) return; run.sky = null; if (run.node.t === 'stars') nextStep(p); else if (run.reward.none) { run.gain = run.reward; nextStep(p); } else run.phase = 'reward'; }
function bindPending(p, id, replace = -1) {
  const run = p.run; run.pending = run.pending.filter(x => x !== id); beastNote(p, id).bound++;
  const t = { uid: run.uid++, id, lv: 1 + run.regionNo };
  if (!run.recruits.includes(id)) { run.recruits.push(id); run.found.beasts++; }
  if (run.team.length < TEAM_MAX) run.team.push(t); else if (replace >= 0) run.team[replace] = t;
}
const releasePending = (p, id) => { p.run.pending = p.run.pending.filter(x => x !== id); };
function takeGift(p, id) { (p.run.gifts = p.run.gifts || []).push(id); leaveReward(p); }
function takeSpoil(p, i) { const s = p.run.reward.spoils[i]; if (s.k === 'trinket') takeTrinket(p, s.id); if (s.k === 'sharpen') sharpen(p, s.i); if (s.k === 'heal') heal(p, s.n); leaveReward(p); }
function leaveReward(p) {
  const run = p.run;
  if (run.node.t === 'elder') { run.done.push(run.region); run.regionNo++; p.stats.best = Math.max(p.stats.best, run.regionNo); if (run.regionNo >= 3) return finishRun(p, true); offerRegions(p); }
  else nextStep(p);
}
const endPractice = p => { p.stats.runs--; p.run = null; }; // playing the first fight again is not a journey
function finishRun(p, won) {
  if (p.run.practice) return endPractice(p); const run = p.run; run.phase = 'end'; run.won = won; run.battle = null;
  if (won) { p.stats.wins++; p.maxDepth = Math.max(p.maxDepth, run.depth + 1); }
  if (run.regionNo >= 1) for (const t of run.team) if (t.from) { const b = p.bonded.find(x => x.uid === t.from); if (b) { b.lv++; (run.grew = run.grew || []).push(b.uid); } }
  comeHome(p);
}
const goHome = p => { p.run = null; };

// ---------- between runs ----------
const talentCost = (p, t) => TALENTS[t].cost;
function buyTalent(p, t) { const T = TALENTS[t], have = p.talents[t] || 0; if (have >= T.max || p.marks < T.cost) return false; p.marks -= T.cost; p.talents[t] = have + 1; return true; }
