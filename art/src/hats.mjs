// Finds where a hat sits on every beast, how wide it is and how far it leans, and writes src/hats.js: node art/src/hats.mjs
// The heads are measured on the models themselves (skulls.cpp), so a hat follows the skull and not the ears, and leans as the head does. It takes a few minutes, and only when a model has changed.
// hats.json is for the heads that have no skull to measure (a crab, a jellyfish, a snail), as [across, down, half as wide, lean], and for small changes to the others:
// head: which of its heads, for a beast with several; back and up: farther along or above the skull; wide: times as wide; lean: more degrees.
import fs from 'fs'; import vm from 'vm'; import { execFileSync, spawn } from 'child_process';
const root = new URL('../../', import.meta.url).pathname, src = root + 'art/src/', out = src + 'out/', G = {}, read = f => fs.readFileSync(root + 'src/' + f + '.js', 'utf8'), age = f => fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0;
vm.runInNewContext(['spells', 'beasts', 'families', 'rigs'].map(read).join('\n') + ';G.ids = Object.keys(RIGS); G.body = id => beast(id).body;', { G, console });
const HAND = JSON.parse(fs.readFileSync(src + 'hats.json', 'utf8')), FRONT = new Set(['owl', 'crab', 'jelly']); // these look at you

execFileSync('zsh', [src + 'build.sh'], { stdio: 'inherit' }); const tool = out + 'skulls', list = out + 'skulls.txt';
if (age(tool) < Math.max(age(src + 'skulls.cpp'), age(out + 'zoo'))) execFileSync('zsh', ['-c', `clang++ -std=c++17 -O3 -ffast-math -mcpu=native -w "${src}skulls.cpp" $(ls "${out}"*.o | grep -v zoo.o) -lz -o "${tool}"`], { stdio: 'inherit' });
if (age(list) < age(tool)) { const run = L => new Promise((ok, no) => { let s = ''; const p = spawn(tool, L); p.stdout.on('data', d => s += d); p.on('close', c => c ? no(Error('skulls: ' + c)) : ok(s)); }); fs.writeFileSync(list, (await Promise.all([0, 1, 2].map(k => run(G.ids.filter((_, i) => i % 3 === k))))).join('')); }
const HEADS = JSON.parse('{' + fs.readFileSync(list, 'utf8').trim().split('\n').join(',') + '}');

const place = {}; for (const id of G.ids) {
  const o = HAND[id] || {}, front = FRONT.has(G.body(id)) ? [1] : []; if (Array.isArray(o)) { place[id] = [...o, ...front]; continue; }
  const h = (HEADS[id] || [])[o.head || 0]; if (!h) throw Error(`${id} has no skull to measure: give it a place in hats.json`);
  // line: the top of the skull in the picture, step by step from between the eyes to the nape, with how high it is above the eyes and how wide. The crown of the head is the middle of its highest part
  const L = h.line.slice(0, 7), high = Math.max(...L.map(q => q[2])), T = L.map((q, i) => i).filter(i => L[i][2] >= high - .007), lean = Math.atan2(h.up[0], -h.up[1]) * 180 / Math.PI;
  // the farther the head hangs, the farther back it sits, or it would slide off over the brow
  const at = Math.max(0, Math.min(6, T.reduce((t, i) => t + i, 0) / T.length + .5 + Math.max(0, -lean - 10) / 10 + (o.back || 0))), i = Math.min(5, Math.floor(at)), k = at - i;
  const up = .02 + Math.max(0, .08 - high) * .6 + (o.up || 0), wide = Math.min(.12, Math.max(...L.map(q => q[3]).filter(w => w < .13))) * 1.12 * (o.wide || 1); // clear of the eyes, and a little wider than the skull, for the fur
  place[id] = [...[0, 1].map(j => +(L[i][j] * (1 - k) + L[i + 1][j] * k + h.up[j] * up).toFixed(3)), +(wide * h.unit).toFixed(3), Math.round(lean * .85 + (o.lean || 0)), ...front];
}
fs.writeFileSync(root + 'src/hats.js', `// Where a hat sits on each beast: [across, down, half as wide, lean], as parts of its picture and in degrees, and 1 if the beast looks at you. Made by art/src/hats.mjs.\nconst HATS = {\n${Object.entries(place).map(([k, v]) => `'${k}': [${v}]`).join(',\n')}\n};\n`); console.log(Object.keys(place).length, 'heads');
