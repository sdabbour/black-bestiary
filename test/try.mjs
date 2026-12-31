// Makes Try-Stars.html: the built game with a save of its own, which has all that it takes to make the Stars family. Run node build.mjs first, then node test/try.mjs.
// It never touches the save you play with. "Start over" in Settings, and opening it again, gives you everything back.
import fs from 'fs'; import { G } from './sim.mjs';
const file = f => new URL('../' + f, import.meta.url), swap = (s, a, b) => { if (s.split(a).length !== 2) throw Error('looked for this once in the built game: ' + a); return s.replace(a, () => b); };
const beasts = [['emberfox', 5], ['silver-stag', 4], ['mosskin', 4], ['glimmer-mouse', 3], ['comet-kitsune', 3], ['night-carp', 3], ['frost-dragon', 2], ['ironbristle', 3]];
const p = G.newProfile(7, 'emberfox'); p.bonded = beasts.map(([id, lv], i) => ({ uid: i + 1, id, lv })); p.nextUid = beasts.length + 1; p.team = [1, 2, 3]; p.level = 6; p.marrow = 400; p.stats.runs = 5;
for (const [id] of beasts) p.beasts[id] = { seen: 1, beat: 1, bound: 1 }; for (const id in G.CLOTHES) if (G.CLOTHES[id].cost) p.clothes[id] = 1;
p.tips = { lesson: 1, shade: 1 }; p.story = { helped: {}, tries: {}, told: 0, open: 1 };
const KEY = 'runewild-try-stars', page = fs.readFileSync(file('Runewild.html'), 'utf8');
fs.writeFileSync(file('Try-Stars.html'), swap(swap(page, "const SAVE_KEY = 'black-bestiary';", `const SAVE_KEY = '${KEY}';`), '\n<script>\n', `\n<script>if (!localStorage.getItem('${KEY}')) localStorage.setItem('${KEY}', ${JSON.stringify(JSON.stringify({ P: p }))});</script>\n<script>\n`));
console.log('Try-Stars.html');
