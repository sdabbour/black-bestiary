// Finds what every beast stands on and writes src/soles.js: node art/src/soles.mjs
// The eye the beasts were painted from is close to the ground, so a foot nearer to you sits higher in the picture than one farther away. The game sets them all down on the same ground (stands, in gallery.js)
// and lays a shadow under each, and for that it has to know where they are. They are measured on the models themselves (soles.cpp). It takes half a minute, and only when a model has changed.
import fs from 'fs'; import vm from 'vm'; import { execFileSync, spawn } from 'child_process';
const root = new URL('../../', import.meta.url).pathname, src = root + 'art/src/', out = src + 'out/', G = {}, read = f => fs.readFileSync(root + 'src/' + f + '.js', 'utf8'), age = f => fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0;
vm.runInNewContext(['spells', 'beasts', 'families', 'rigs'].map(read).join('\n') + ';G.ids = Object.keys(RIGS).filter(i => !RIGS[i].f);', { G, console });
// how far above the lowest point a foot may be and still be standing, as a part of the picture. Higher than that, it is a paw held up. Some tortoises lie on their bellies with their feet beside them
const HIGH = .019, OWN = { cauldron: .04 };
// a snake lies in coils, and they are made to be seen from a little above already (naga, in roster/creep.cpp). So it is not set down, only given its shadow, all along the near edge of the coils:
// [the middle of them, half as wide, the lowest point, 0, how deep the ground under them looks], read off the pictures
const COILS = { 'garden-naga': [.508, .325, .945, 0, .062], 'quicksilver-naga': [.508, .318, .945, 0, .06] };

execFileSync('zsh', [src + 'build.sh'], { stdio: 'inherit' }); const tool = out + 'soles', list = out + 'soles.txt';
if (age(tool) < Math.max(age(src + 'soles.cpp'), age(out + 'zoo'))) execFileSync('zsh', ['-c', `clang++ -std=c++17 -O3 -ffast-math -mcpu=native -w "${src}soles.cpp" $(ls "${out}"*.o | grep -v zoo.o) -lz -o "${tool}"`], { stdio: 'inherit' });
if (age(list) < age(tool)) { const run = L => new Promise((ok, no) => { let s = ''; const p = spawn(tool, L); p.stdout.on('data', d => s += d); p.on('close', c => c ? no(Error('soles: ' + c)) : ok(s)); }); fs.writeFileSync(list, (await Promise.all([0, 1, 2].map(k => run(G.ids.filter((_, i) => i % 3 === k))))).join('')); }
const FEET = JSON.parse('{' + fs.readFileSync(list, 'utf8').trim().split('\n').join(',') + '}'), n = (x, d = 3) => +x.toFixed(d);
const all = G.ids.filter(id => FEET[id]).map(id => [id, COILS[id] ? [COILS[id]] : FEET[id].filter(f => f[5] < (OWN[id] || HIGH)).map(([a, b, , v, z]) => [n((a + b) / 2), n((b - a) / 2), n(v), n(z, 2)])]).filter(q => q[1].length);
fs.writeFileSync(root + 'src/soles.js', `// What each beast stands on: for every foot on the ground, [across, half as wide, down, how near to you], as parts of its picture. Made by art/src/soles.mjs.\nconst SOLES = {\n${all.map(([k, v]) => `'${k}': ${JSON.stringify(v)}`).join(',\n')}\n};\n`); console.log(all.length, 'beasts on their feet');
