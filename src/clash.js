// What makes one turn different from the next: what a spell sets off, and the habits of the beasts it is thrown at. Rules only, no drawing.

// A burn, a chill, poison or sleepiness that is already on a beast is set off by a later spell with a rune of the right type.
// It has to be there before the spell is cast, so it always takes two spells: one to lay it, one to set it off. All of it is used up.
// x: how hard it hits for each point there was. all: it hits every foe. guard: shield for you instead of a hit.
const SETOFF = {
  firestorm: { on: 'burn', by: 'sky', n: 'Firestorm', x: 2.5, all: 1, r: 'ember', t: 'Sky fans the burn: it hits every foe at once.' },
  steam: { on: 'burn', by: 'deep', n: 'Steam', x: 1, guard: 1.5, r: 'tide', t: 'Water turns the burn to steam: a hit, a shield, and the next blow does half.' },
  shatter: { on: 'chill', by: 'sky', n: 'Shatter', x: 2.5, crack: 1, r: 'frost', t: 'Sky shatters the ice: a big hit that cracks its hide.' },
  blast: { on: 'poison', by: 'forge', n: 'Blast', x: 3, r: 'spore', t: 'Fire lights the poison: it does all its harm at once, and more.' },
  ambush: { on: 'drowse', by: 'grave', n: 'Ambush', x: 2.5, r: 'bone', t: 'Spirit pounces on a sleepy or sleeping beast: a big hit that wakes it up.' }
};
// How much there is of it to set off. A beast that is already asleep can still be pounced on: all the sleepiness it took to get there goes off, and it wakes.
const readyOn = (f, k) => f[k] + (k === 'drowse' && f.nap && f.deep || 0);
// what these runes would set off on this beast right now: [{ id, n: how much there was, hit, guard }]
function setsOff(f, runes) {
  const out = [], used = new Set(); if (!f || f.dead) return out;
  for (const id in SETOFF) { const s = SETOFF[id], n = readyOn(f, s.on); if (n > 0 && !used.has(s.on) && runes.some(r => RUNES[r].f === s.by)) { used.add(s.on); out.push({ id, n, hit: Math.round(n * s.x), guard: Math.round(n * (s.guard || 0)) }); } }
  return out;
}

// Habits go by the shape of a beast, so what you learn from one crab is true of every crab. Rare beasts and Elders gather as well.
const HABITS = {
  hide: { n: 'Thick hide', i: 'ward', t: 'One-rune spells do half to it. Join two or more.' },
  quick: { n: 'Quick', i: 'quick', t: 'It slips aside from the first spell each turn, which does half. Lead with a small one.' },
  touchy: { n: 'Touchy', i: 'thorns', t: 'A three-rune spell makes it snap back at you. Keep them smaller.' },
  slick: { n: 'Slippery', i: 'cleanse', t: 'After its turn it shakes off burn, poison, chill and sleepiness. Set them off before then.' },
  gather: { n: 'Charger', i: 'wind', t: 'It gathers itself for a huge blow. Hit its weak spot, or set something off, and the blow never comes.' }
};
const HABIT_OF = {}; for (const [h, bodies] of Object.entries({
  hide: 'turtle beetle crab golem boar snail bear treant ape', quick: 'fox hare moth faerie wisp crow bat rat owl', touchy: 'cat wolf toad naga cockatrice heron manticore baku lizard sphinx',
  slick: 'jelly hippocamp kraken seal fish swan ring whale', gather: 'lion qilin ram drake longdragon phoenix minotaur horse stag griffin roc chimera hydra cerberus wyvern'
})) for (const b of bodies.split(' ')) HABIT_OF[b] = h;
const habitsOf = id => { const B = beast(id), h = B.elder ? [] : [HABIT_OF[B.body]].filter(Boolean); return B.elder || B.rarity === 'rare' ? [...new Set([...h, 'gather'])] : h; };
// what this beast does in this journey: its own habit, and what the harder levels add to it
function habitsIn(p, id) {
  const run = p.run, h = [...habitsOf(id)], B = beast(id); if (run.node && run.node.lesson) return []; if (B.elder) return h;
  if (levelOf(run).charge && B.rarity === 'uncommon' && !h.includes('gather')) h.push('gather');
  if (levelOf(run).second && h.length < 2) { const more = ['hide', 'quick', 'touchy', 'slick'].filter(x => !h.includes(x)); h.push(more[hashStr(B.body + (run.salt || 0)) % more.length]); }
  return h;
}
const hasHabit = (p, f, h) => habitsIn(p, f.id).includes(h);
// how much of a spell's hit gets through a habit
function habitCut(p, f, size, first) { return hasHabit(p, f, 'hide') && size === 1 || hasHabit(p, f, 'quick') && first ? .5 : 1; }
const SNAP = .5, GATHER = { n: 'Gathering', wind: 1 }, CRUSH = { n: 'Full force', d: 2.4 }, REEL = { n: 'Reeling' };
const isBig = f => f.intent && (f.intent.mv === 'CRUSH' || f.intent.mv === 'THUNDER');

// Gifts. Each Elder keeps one, and beating it is the only way to be offered that one first. A gift changes a rule for the rest of the journey.
// r: the rune drawn on its card. needs: runes without which it does nothing, so it is only offered to a team that has one.
const GIFTS = {
  cauldron: { n: 'Standing walls', r: 'stone', t: 'Your shield no longer fades between turns.' },
  furnace: { n: 'Everburning', r: 'ember', t: 'Burn on a beast no longer fades.', needs: ['ember'] },
  undertow: { n: 'Second breath', r: 'tide', t: 'Use one more rune every turn.' },
  pincer: { n: 'Riposte', r: 'mirror', t: 'A perfect guard throws the whole blow back.' },
  briar: { n: 'Open wound', r: 'thorn', t: 'A cracked beast stays cracked until it falls.' },
  thousandcap: { n: 'Deep poison', r: 'venom', t: 'Every beast starts a fight poisoned, and poison on a beast no longer fades.' },
  vulture: { n: 'Head start', r: 'gale', t: 'Your first spell in every fight uses up no runes.' },
  marrowmaw: { n: 'Second helping', r: 'hunger', t: 'One-rune spells are cast twice.' },
  skybreaker: { n: 'Turned thunder', r: 'storm', t: 'When you stop a huge blow, the beast takes it instead.' },
  crag: { n: 'Heavy eyes', r: 'dream', t: 'Beasts fall asleep at half the sleepiness.', needs: ['dream'] },
  lampmoth: { n: 'Slow fuse', r: 'star', t: 'Setting something off uses up only half of it.' },
  nobody: { n: 'Encore', r: 'echo', t: 'Every big move happens again, a little softer.' }
};
const gifted = (p, id) => !!p.run && (p.run.gifts || []).includes(id);
function offerGifts(p) { // the Elder's own first, then two this team can use
  const run = p.run, has = new Set(run.team.flatMap(t => beast(t.id).runes)), left = shuffle(run, Object.keys(GIFTS).filter(g => g !== run.elder && !gifted(p, g))), can = left.filter(g => !GIFTS[g].needs || GIFTS[g].needs.some(r => has.has(r)));
  return [...(gifted(p, run.elder) ? [] : [run.elder]), ...can].slice(0, 3);
}
// ---------- how hard it is ----------
// Four levels, all of them open from the start, chosen at home above the Play button. A journey keeps the one it set out with.
// hp, power: how tough beasts are and how hard they hit. pay: experience and stardust. clock: how long the star and shadow clocks run.
// charge: uncommon beasts gather for huge blows too. second: every beast has a second habit. was: the Challenge this stands for in a copy of the game from before the slider
const LEVELS = [
  { n: 'Easy', hp: .78, power: .72, pay: .8, clock: 1.5, was: 0, t: 'Softer beasts and longer clocks. Pays a fifth less.' },
  { n: 'Medium', hp: 1, power: 1, pay: 1, clock: 1, was: 0, t: 'A fair fight.' },
  { n: 'Hard', hp: 1.25, power: 1.2, pay: 1.3, clock: .8, charge: 1, was: 2, t: 'Tougher beasts, shorter clocks and more huge blows. Pays 30% more.' },
  { n: 'Brutal', hp: 1.55, power: 1.42, pay: 1.7, clock: .65, charge: 1, second: 1, was: 4, t: 'Much tougher beasts, and each has a second habit. Pays 70% more.' }
];
const MEDIUM = 1, levelWas = depth => depth > 2 ? 3 : depth > 0 ? 2 : MEDIUM;
const hardOf = run => LEVELS[run.hard] ? run.hard : levelWas(run.depth || 0) /* a journey begun before the slider */, levelOf = run => LEVELS[hardOf(run)];
const chosen = p => LEVELS[p.hard] ? p.hard : MEDIUM;

// ---------- what stardust is good for ----------
// At home: a level for a beast. On a journey: health between fights, and other prizes to choose from. Each costs more the more you have had of it.
const PRICE = { level: lv => 20 * lv, heal: run => 12 + 8 * (run.healed || 0), again: run => 8 + 6 * (run.rolled || 0) }, PAID_HEAL = .3;
const pay = (p, n) => p.marrow >= n && (p.marrow -= n, true);
function raise(p, b) { if (p.run || !b || !pay(p, PRICE.level(b.lv))) return false; b.lv++; return true; }
const canBuyHeal = p => !!p.run && ['path', 'reward', 'region'].includes(p.run.phase) && !p.run.practice && p.run.hp < maxHp(p);
function buyHeal(p) { const run = p.run; if (!canBuyHeal(p) || !pay(p, PRICE.heal(run))) return 0; run.healed = (run.healed || 0) + 1; return heal(p, maxHp(p) * PAID_HEAL); }
const canRollAgain = p => { const r = p.run && p.run.phase === 'reward' && p.run.reward; return !!(r && (r.spoils || r.trinkets) && !(p.run.pending || []).length); };
function rollAgain(p) { const run = p.run, r = run.reward; if (!canRollAgain(p) || !pay(p, PRICE.again(run))) return false; run.rolled = (run.rolled || 0) + 1; if (r.trinkets) Object.assign(r, prizes(p)); else r.spoils = offerSpoils(p); return true; }
