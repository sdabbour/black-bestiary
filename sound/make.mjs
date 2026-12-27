// Makes every sound in the workshop and keeps the finished ones in audio/: node sound/make.mjs [name-prefix ...] [--look DIR]
// Each recipe is [how many takes, (random) => samples]. Takes differ a little, so a sound heard twice in a row is never quite the same.
// Every take is brought to the same felt loudness; how loud each one plays in the game is set in src/samples.js.
// --look DIR also draws each take's spectrum there, to check by eye.
import fs from 'fs'; import { execFileSync } from 'child_process'; import os from 'os'; import path from 'path';
import { rng, finish, level, wav, SR } from './dsp.mjs';
import { FIRE } from './fire.mjs';
const ALL = { ...FIRE };
const args = process.argv.slice(2), li = args.indexOf('--look'), look = li >= 0 ? args.splice(li, 2)[1] : null, only = args;
const out = new URL('../audio/', import.meta.url).pathname, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'runewild-sound-'));
fs.mkdirSync(out, { recursive: true }); if (look) fs.mkdirSync(look, { recursive: true });
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
let made = 0, bytes = 0;
for (const [name, [takes, fn]] of Object.entries(ALL)) {
  if (only.length && !only.some(p => name.startsWith(p))) continue;
  for (let i = 0; i < takes; i++) {
    const t0 = Date.now(), x = level(finish(fn(rng(hash(name) + i * 7919))), -16), w = path.join(tmp, `${name}-${i}.wav`), f = path.join(out, `${name}-${i}.m4a`);
    fs.writeFileSync(w, wav(x));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', w, '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', f]);
    if (look) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', w, '-lavfi', 'showspectrumpic=s=640x240:legend=0:scale=log:fscale=log:color=intensity', path.join(look, `${name}-${i}.png`)]);
    made++; bytes += fs.statSync(f).size; console.log(name + '-' + i, (x.length / SR).toFixed(2) + 's', (fs.statSync(f).size / 1024).toFixed(1) + ' KB', Date.now() - t0 + 'ms');
  }
}
fs.rmSync(tmp, { recursive: true });
// the list the listening page (test/listen.html) reads, since it plays them straight from audio/
fs.writeFileSync(path.join(out, 'list.json'), JSON.stringify(fs.readdirSync(out).filter(f => f.endsWith('.m4a')).sort()));
 console.log(made, 'sounds,', (bytes / 1024).toFixed(0), 'KB');
