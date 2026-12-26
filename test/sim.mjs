// Plays whole runs with a simple bot, to check that nothing breaks and the difficulty is fair.
import fs from 'fs'; import vm from 'vm';
const dir = new URL('../src/', import.meta.url).pathname.replace(/%20/g, ' ');
const src = ['spells', 'beasts', 'things', 'engine'].map(f => fs.readFileSync(dir + f + '.js', 'utf8')).join('\n');
let code = src; for (const o of (process.env.SET || '').split(';')) if (o) { const [k, v] = o.split('='); const re = new RegExp('\\b' + k + ' = (\\{[^}]*\\}|\\[[^\\]]*\\]|[\\d.]+)'); if (!re.test(code)) throw new Error('no ' + k); code = code.replace(re, k + ' = ' + v); }
const G = {}; vm.runInNewContext(code + `\nObject.assign(G,{strikesWeak,RUNE_IDS,newProfile,startRun,enterRegion,choosePath,castSpell,previewSpell,redrawRunes,useSig,useArt,endTurn,claimVictory,bindPending,releasePending,skyDone,nextSky,shadowDone,raiseSky,takeSpoil,takeTrinket,leaveReward,finishRun,bondAndLeave,runEvent,eventCost,EVENTS,nextStep,goalState,offerTrinkets,fits,homeOf,TRINKETS,heal,maxHp,learnWord,learnName,buyTalent,fuse,incoming,alive,sigOf,beast,EFF_WORTH,forecast,ELDERS,BEASTS,BEAST_IDS,TALENTS,fuseName,mods})`, { G, console });
const { alive } = G;
const subsets = n => { const o = []; for (let a = 0; a < n; a++) { o.push([a]); for (let b = a + 1; b < n; b++) { o.push([a, b]); for (let c = b + 1; c < n; c++) o.push([a, b, c]); } } return o; };
function value(p, e, f, pv, smart) {
  const b = p.run.battle, inc = G.incoming(p), need = Math.max(0, inc - b.me.block - b.me.ward), many = alive(b).length;
  let v = 0;
  for (const k in e) {
    let w = G.EFF_WORTH[k] * e[k];
    if (k === 'g' || k === 'i' || k === 'w') w = Math.min(e[k], need) * 1.1 + (k === 'w' ? e[k] * .4 : 0);
    if (k === 'a') w = e[k] * many; if ('BPCZ'.includes(k)) w = e[k] * many * 1.2;
    if (k === 'e' || k === 'r') w = Math.min(e[k], G.maxHp(p) - p.run.hp) * 1.2;
    v += w;
  }
  const weak = f && G.strikesWeak(f.id, pv.sp.runes); if (weak && smart !== null) v *= 1.3;
  const d = ((e.d || 0) + (e.a || 0) + (e.G || 0) + (e.H || 0) + (e.S || 0)) * (weak ? 1.5 : 1); if (f && d >= f.hp + f.block) v += 14;
  return v;
}
const rec = {}; const note = (k, n) => { const r = rec[k] = rec[k] || [0, 0]; r[0] += n; r[1]++; };
export function play(p, smart = true) {
  const team = p.bonded.slice().sort((a, b) => b.lv - a.lv).slice(0, 3).map(b => b.uid);
  G.startRun(p, team, 0); const run = p.run; let sigs = 0, guard = 0, fights = 0, turns = 0, casts = 0;
  while (run.phase !== 'end' && guard++ < 4000) {
    if (run.phase === 'region') G.enterRegion(p, run.regions[0]);
    else if (run.phase === 'path') { let i = run.choices.findIndex(c => ['spring', 'cache'].includes(c.t)); if (i < 0) i = run.choices.findIndex(c => c.t === 'event' || c.t === 'stone'); if (i < 0) i = Math.floor(Math.random() * run.choices.length); G.choosePath(p, i); if (run.battle) fights++; }
    else if (run.phase === 'spring') { G.heal(p, G.maxHp(p) * .35); G.nextStep(p); }
    else if (run.phase === 'cache') { G.takeTrinket(p, run.offer[0]); G.nextStep(p); }
    else if (run.phase === 'stone') { G.learnWord(p); G.nextStep(p); }
    else if (run.phase === 'event') { const e = G.EVENTS.find(x => x.id === run.event); let oi = 0; if (G.eventCost(e.o[0]) > p.marrow) oi = e.o.length - 1; G.runEvent(p, oi); for (const id of run.pending || []) G.bindPending(p, id); G.nextStep(p); }
    else if (run.phase === 'shadow') { const ok = Math.random() < (smart ? .92 : .72); G.shadowDone(p, ok); if (!ok) { run.shadow = null; G.nextStep(p); } }
    else if (run.phase === 'sky') { const s = run.sky[0], ok = Math.random() < ({ common: .85, uncommon: .75, rare: .6, elder: .45, hybrid: .7 }[G.beast(s.id).rarity] + Math.min(.2, (s.lit || 0) * .05)) * (smart ? 1 : .8); G.skyDone(p, ok); if (ok) { const id = run.pending[0]; run.team.length < 5 ? G.bindPending(p, id) : G.beast(id).elder ? G.bindPending(p, id, run.team.reduce((b, t, i) => t.lv < run.team[b].lv ? i : b, 0)) : G.releasePending(p, id); } G.nextSky(p); }
    else if (run.phase === 'reward') { for (const id of run.pending.slice()) run.team.length < 5 ? G.bindPending(p, id) : G.releasePending(p, id); if (run.reward.trinkets) { G.takeTrinket(p, run.reward.trinkets[0]); G.leaveReward(p); } else { const sp = run.reward.spoils, h = sp.findIndex(s => s.k === 'heal'); G.takeSpoil(p, h >= 0 && run.hp < G.maxHp(p) * .6 ? h : 0); } }
    else if (run.phase === 'battle') {
      const b = run.battle; if (b.over === 'won') { turns += b.turn; const kk = run.regionNo + run.node.t; note(kk + ' turns', b.turn); note(kk + ' hurt%', 100 * b.hurt / G.maxHp(p)); note(kk + ' marked%', b.hurt > 0 ? 100 : 0); { const g = b.goal; if (g) { const ok = G.goalState(run) === 'met' ? 100 : 0; note(run.regionNo + g.k + ' ' + run.node.t, ok); note('all goals', ok); note('run' + run.regionNo + ' goals', ok); } } note(kk + ' dmg/turn', b.foes.reduce((s, f) => s + f.max, 0) / b.turn); if (Math.random() < (smart === null ? .1 : .3)) b.goal = null; /* a person goes after the goal, this bot does not */ G.claimVictory(p); continue; } if (b.over === 'lost') { G.finishRun(p, false); break; }
      const tgt = alive(b).sort((x, y) => x.hp - y.hp)[0];
      const s = run.team.find(t => b.charge[t.uid] >= G.sigOf(G.beast(t.id)).need); if (s) { G.useSig(p, s.uid, tgt.i); sigs++; continue; }
      if (b.spells > 0 && b.hand.length) {
        let best = null; for (const ix of smart ? subsets(b.hand.length) : subsets(b.hand.length).sort(() => Math.random() - .5).slice(0, smart === null ? 1 : 5)) { const pv = G.previewSpell(p, ix); const v = value(p, pv.e, tgt, pv) / Math.pow(ix.length, smart ? .8 : .5); if (!best || v > best.v) best = { v, ix }; }
        G.castSpell(p, best.ix, tgt.i); casts++; continue;
      }
      G.endTurn(p, () => { const q = Math.random(), [a, c] = smart ? [.4, .85] : smart === null ? [.03, .25] : [.15, .6]; return q < a ? 2 : q < c ? 1 : 0; });
    }
    const bad = JSON.stringify(run).match(/NaN|null,"P"/); if (bad) throw new Error('NaN in state ' + JSON.stringify(run.battle).slice(0, 600));
  }
  if (guard >= 4000) throw new Error('stuck in ' + run.phase);
  const r = { sigs, won: run.won, region: run.regionNo, step: run.step, fights, turns, casts, spells: run.found.spells, beasts: run.recruits.length, diedTo: run.won ? '' : (run.node.foes || []).join(), t: run.node.t };
  G.bondAndLeave(p, run.recruits[0]); for (let k = 0; k < 30; k++) for (const t of ['breath', 'hands', 'voice', 'vigor']) if (p.marks >= G.TALENTS[t].cost + (t === 'voice' || t === 'vigor' ? 0 : 0)) G.buyTalent(p, t);
  return r;
}
if (process.argv[1].endsWith('sim.mjs')) {
  const N = +process.argv[2] || 150, R = +process.argv[3] || 8, agg = Array.from({ length: R }, () => ({ w: 0, reg: 0, f: 0, t: 0, c: 0, g: 0, s: 0, b: 0, lv: 0 })), die = {};
  for (let i = 0; i < N; i++) { const p = G.newProfile(i * 7919 + 1 + (+process.argv[4] || 0)); for (let r = 0; r < R; r++) { const x = play(p, process.env.CASUAL ? (process.env.CASUAL === '2' ? null : false) : true); const a = agg[r]; a.w += x.won; a.reg += x.region; a.f += x.fights; a.t += x.turns; a.c += x.casts; a.g += x.sigs; a.s += x.spells; a.b += x.beasts; a.lv += p.level; if (!x.won) die[x.region + x.t] = (die[x.region + x.t] || 0) + 1; } }
  console.log('run | win% | regions | fights | turns/fight | powers/fight | new spells | beasts bound | level');
  agg.forEach((a, i) => console.log(String(i + 1).padStart(3), '|', (100 * a.w / N).toFixed(0).padStart(3) + '%', '|', (a.reg / N).toFixed(2), '|', (a.f / N).toFixed(1), '|', (a.t / a.f).toFixed(1), '|', (a.g / a.f).toFixed(2), '|', (a.s / N).toFixed(0), '|', (a.b / N).toFixed(1), '|', (a.lv / N).toFixed(1)));
  { const g = {}; for (const k in rec) { const m = /^(\d)(swift|hale|weak|fresh|crown|blow) (\w+)$/.exec(k); if (m) (g[m[2]] = g[m[2]] || {})[m[1] + m[3]] = Math.round(rec[k][0] / rec[k][1]); } if (process.env.V) console.table(g); console.log('goals met', ...['all goals', 'run0 goals', 'run1 goals', 'run2 goals'].map(k => k + ' ' + (rec[k] ? Math.round(rec[k][0] / rec[k][1]) + '%' : '-'))); }
  console.log('deaths', JSON.stringify(die)); if (process.env.V) { const o = {}; for (const k in rec) { if (/goals|swift|hale|weak|fresh|crown |blow/.test(k)) continue; const [a, c] = k.split(' '); (o[a] = o[a] || {})[c] = +(rec[k][0] / rec[k][1]).toFixed(1); } console.table(o); }
}
export { G };
