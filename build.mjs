// Packs everything in src/ into one file that needs nothing else: node build.mjs
import fs from 'fs';
const GAME = 'Runewild';
const at = f => new URL('./src/' + f, import.meta.url);
const js = ['spells', 'beasts', 'families', 'things', 'clash', 'clothes', 'story', 'engine', 'advice', 'brush', 'rigs', 'hats', 'soles', 'gallery', 'air', 'life', 'live', 'drama', 'great', 'pace', 'daylight', 'wear', 'falls', 'skytale', 'tale', 'scenes', 'samples', 'sound', 'score', 'ambience', 'cries', 'stars', 'sky', 'shadow', 'spellbook', 'peek', 'goals', 'cheer', 'clashview', 'fight', 'tour', 'lesson', 'yours', 'yard', 'fusing', 'install', 'ui'].map(f => fs.readFileSync(at(f + '.js'), 'utf8')).join('\n').replace(/<\/script/g, '<\\/script');
import vm from 'vm'; new vm.Script(js); // all of it shares one page, so a name may be used once only: this stops here if one is not
// the pictures: beasts (b large, s small), places (p), hats and what hangs on the Peddler's cart (a), coats cut for each beast (c) and what glows. The phone keeps them as files beside the page, named after what is in them;
// the single file for a computer carries them inside itself.
import crypto from 'crypto';
const art = {}; for (const d of ['b', 's', 'p', 'f', 'a', 'c', '']) for (const f of fs.readdirSync(new URL('./art/res/' + d, import.meta.url)).sort()) if (f.endsWith('.webp')) { const data = fs.readFileSync(new URL('./art/res/' + (d ? d + '/' : '') + f, import.meta.url)), n = (d ? d + '/' : '') + f.slice(0, -5); art[n] = { data, file: n.replace('/', '-') + '.' + crypto.createHash('sha256').update(data).digest('hex').slice(0, 8) + '.webp' }; }
// the sounds made ahead of time (sound/src/make.mjs): carried the same way as the pictures
const snd = {}, adir = new URL('./sound/res/', import.meta.url); if (fs.existsSync(adir)) for (const f of fs.readdirSync(adir).sort()) if (f.endsWith('.m4a')) { const data = fs.readFileSync(new URL(f, adir)), n = f.slice(0, -4); snd[n] = { data, file: 'a-' + n + '.' + crypto.createHash('sha256').update(data).digest('hex').slice(0, 8) + '.m4a' }; }
const named = fs.readFileSync(new URL('./src/rigs.js', import.meta.url), 'utf8').match(/^'[^']+'/gm).map(s => s.slice(1, -1)), lost = [...named.flatMap(n => ['b/' + n, 's/' + n]), ...['forge', 'deep', 'wild', 'grave', 'sky', 'veil'].flatMap(r => ['', '-elder', '-night', '-wide', '-elder-wide', '-night-wide'].map(k => 'p/' + r + k)), ...['home', 'home-wide', 'home-morning', 'home-morning-wide'].map(k => 'p/' + k), 'glow'].filter(n => !art[n]);
if (lost.length) { console.error('MISSING PICTURES', lost.length, lost.slice(0, 40).join(' ')); if (!process.argv.includes('--draft')) process.exit(1); }
const pack = (m, inside) => JSON.stringify(Object.fromEntries(Object.entries(m).map(([n, a]) => [n, inside ? a.data.toString('base64') : a.file]))), pics = inside => `const PACKED = ${inside}, PICS = ${pack(art, inside)}, SOUNDS = ${pack(snd, inside)};\n`, HERE = '/*PICTURES*/';
const css = ['style', 'altar', 'yours', 'told', 'story', 'fusing', 'install', 'home'].map(f => fs.readFileSync(at(f + '.css'), 'utf8')).join('');
const html = `<!DOCTYPE html>
<html lang="en" data-style="eclipse">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#08070d">
<title>${GAME}</title>
<style>
${css}</style>
</head>
<body>
<div id="app"></div><div id="modal" hidden></div><div id="tip" role="tooltip" hidden></div>
<script>
'use strict';
const GAME = '${GAME}';
${HERE}${js}</script>
</body>
</html>
`;
const whole = html.replace(HERE, () => pics(true)); fs.writeFileSync(new URL('./Runewild.html', import.meta.url), whole);
console.log('built', (whole.length / 1048576).toFixed(1) + ' MB');

// The phone version: the same game, plus what a phone needs to keep it on the home screen and open it with no signal.
const out = f => new URL('./phone/' + f, import.meta.url), page = html.replace(HERE, () => pics(false))
  .replace('</title>', `</title>
<meta name="robots" content="noindex">
<meta name="apple-mobile-web-app-title" content="${GAME}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">`)
  .replace('</style>', fs.readFileSync(at('phone.css'), 'utf8') + '</style>')
  .replace(/<\/script>\s*<\/body>/, () => fs.readFileSync(at('phone.js'), 'utf8') + '</script>\n</body>');
const files = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-mask.png'];
const mark = crypto.createHash('sha256').update(page); for (const f of files.slice(3)) if (fs.existsSync(out(f))) mark.update(fs.readFileSync(out(f))); const name = 'runewild-' + mark.digest('hex').slice(0, 12);
fs.writeFileSync(out('index.html'), page.replace('__MARK__', name)); fs.mkdirSync(out('art'), { recursive: true }); const shown = [...Object.values(art), ...Object.values(snd)].map(a => a.file); for (const f of fs.readdirSync(out('art'))) if (!shown.includes(f)) fs.unlinkSync(out('art/' + f)); for (const a of [...Object.values(art), ...Object.values(snd)]) if (!fs.existsSync(out('art/' + a.file))) fs.writeFileSync(out('art/' + a.file), a.data);
fs.writeFileSync(out('manifest.webmanifest'), JSON.stringify({ id: './', name: GAME, short_name: GAME, description: 'Draw runes into spells, befriend mythical beasts, and bring back the stars.', start_url: './', scope: './', display: 'standalone', orientation: 'any', background_color: '#08070d', theme_color: '#08070d', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2));
fs.writeFileSync(out('sw.js'), `// Keeps the whole game on the phone. A new version is fetched quietly. It is used when the home page's button is tapped (phone.js), or else the next time the game is opened.
// Pictures live in a drawer of their own: they are named after what is in them, so an update only fetches the ones that changed.
// The names start with runewild-, not bestiary-: the game's first address (/black-bestiary/) kept its copy on the same site, and each must leave the other's alone.
const NAME = '${name}', FILES = ${JSON.stringify(files)}, DRAWER = 'runewild-art', ART = ${JSON.stringify(shown)}.map(f => 'art/' + f);
// the pictures for a phone held sideways are not worth waiting for: the page asks for them (phone.js) once the game has been open a while
// nor are the sounds made ahead of time: until they come, the game builds its sounds as it plays (samples.js)
const LATER = ${JSON.stringify([...Object.entries(art).filter(([k]) => k.endsWith('-wide') || /-(night|morning)$/.test(k) || k.startsWith('a/')).map(([, a]) => a.file), ...Object.values(snd).map(a => a.file)])}.map(f => 'art/' + f);
// and last of all the coats, one for every beast and piece. Somebody who asked their phone to save data gets them one by one, as they are worn
const COATS = ${JSON.stringify(Object.entries(art).filter(([k]) => k.startsWith('c/')).map(([, a]) => a.file))}.map(f => 'art/' + f);
// what to open: this copy, or a newer one whose button was tapped (phone.js) and which has not taken over yet. The copies are in the order they came
const copy = async () => { const L = (await caches.keys()).filter(n => n.startsWith('runewild-') && n !== DRAWER); for (const n of L.slice(L.indexOf(NAME) + 1).reverse()) { const c = await caches.open(n); if (await c.match('taken') && await c.match('index.html')) return c; } return caches.open(NAME); };
const stock = async want => { const c = await caches.open(DRAWER), have = new Set((await c.keys()).map(r => r.url.split('/').pop())), need = want.filter(f => !have.has(f.slice(4))); await Promise.all(Array.from({ length: 6 }, async () => { let f; while ((f = need.shift())) { const r = await fetch(f); if (!r.ok) throw new Error(f); await c.put(f, r); } })); };
self.addEventListener('install', e => e.waitUntil(stock(ART.filter(f => !LATER.includes(f) && !COATS.includes(f))).then(() => caches.open(NAME)).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('message', e => { if (e.data === 'rest' || e.data === 'some') e.waitUntil(stock(LATER).then(() => e.data === 'rest' && stock(COATS)).catch(() => { })); if (e.data === 'now') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const n of await caches.keys()) if (n.startsWith('runewild-') && n !== NAME && n !== DRAWER) await caches.delete(n); const c = await caches.open(DRAWER); for (const r of await c.keys()) if (!ART.includes('art/' + r.url.split('/').pop())) await c.delete(r); await self.clients.claim(); })()));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; const pic = e.request.url.includes('/art/'); e.respondWith((e.request.mode === 'navigate' ? copy() : caches.open(pic ? DRAWER : NAME)).then(async c => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request).then(r => { if (pic && r.ok) c.put(e.request, r.clone()).catch(() => { }); return r; }))); });
`);
console.log('phone version', ((page.length + [...Object.values(art), ...Object.values(snd)].reduce((s, a) => s + a.data.length, 0)) / 1048576).toFixed(1) + ' MB in', Object.keys(art).length + Object.keys(snd).length + files.length - 1, 'files');
