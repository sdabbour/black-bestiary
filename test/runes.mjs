// How strong is each rune? Plays first runs with three commons that share it.
import { G, play } from './sim.mjs';
const N = +process.argv[2] || 50, part = +process.argv[3] || 0, parts = +process.argv[4] || 1, out = []; // node test/runes.mjs 60 0 4 = first quarter of the runes
for (const r of G.RUNE_IDS.filter((_, i) => i % parts === part)) { let reg = 0, st = 0, w = 0, t = 0, f = 0; for (let i = 0; i < N; i++) { const p = G.newProfile(i * 331 + 7); p.bonded = []; for (const id of G.BEAST_IDS.filter(b => G.BEASTS[b].runes[0] === r).slice(0, 3)) p.bonded.push({ uid: p.nextUid++, id, lv: 1 }); p.level = 4; const x = play(p, false); reg += x.region + Math.min(1, x.step / 6) * !x.won; w += x.won; t += x.turns; f += x.fights; } out.push([r, +(reg / N).toFixed(2), Math.round(100 * w / N), +(t / f).toFixed(1)]); }
out.sort((a, b) => b[1] - a[1]); console.log(out.map(o => o[0].padEnd(7) + ' regions ' + o[1] + '  win ' + o[2] + '%  turns ' + o[3]).join('\n'));
