// Fetches the field recordings the beasts' voices are cut from into sound/src/raw/ (kept out of git): node sound/src/fetch.mjs
// Where each comes from, and on what terms, is in sound/src/SOURCES.md. Files already there are skipped.
import fs from 'fs'; import path from 'path';
const RAW = new URL('raw/', import.meta.url).pathname, UA = { 'User-Agent': 'RunewildSoundFetch/0.1 (game sound workshop)' };
const NPS = ['bearcubs', 'bighorn-ram', 'canada-geese', 'chickens', 'coyote-chase', 'elk', 'pigfrog', 'spotted-owl'];
// Yellowstone pages, and which of each page's recordings (in the order they appear, counted from 1)
const YELL = { 'bison-2': 'sounds-bison', 'bison-3': 'sounds-bison', 'commonloon-1': 'sounds-commonloon', 'coyote-1': 'sounds-coyote', 'elk-1': 'sounds-elk', 'elk-7': 'sounds-elk', 'goldeneagle-1': 'sounds-goldeneagle', 'grizzlysounds-1': 'grizzlysounds', 'grizzlysounds-2': 'grizzlysounds', 'magpiesounds-1': 'magpiesounds', 'raven-1': 'sounds-raven', 'redfox-1': 'sounds-redfox', 'sandhillcrane-1': 'sounds-sandhillcrane', 'wolves-2': 'sounds-wolves', 'wolves-3': 'sounds-wolves' };
const BSB = ['0098', '0372', '0429', '0458', '0459', '0460', '0474', '0486', '0511', '0658', '0817', '0819', '0860', '0880', '0903', '0941', '1060', '1073', '1377', '3616'];
const COMMONS = { fws: ['27alligator2bellow.ogg', 'Littleblueheronfishes.ogg', 'Loons.ogg', 'Rattlesnake.ogg', 'Tundra_swans.ogg'], cm: ['Elephant_voice_-_trumpeting.ogg', 'Fennec_Singing.ogg'] };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, tries = 6) { for (let k = 0; k < tries; k++) { const r = await fetch(url, { headers: UA }); if (r.ok) return Buffer.from(await r.arrayBuffer()); if (r.status !== 429) throw new Error(r.status + ' ' + url); await sleep(20000 * (k + 1)); } throw new Error('still refused: ' + url); }
const mp3s = async page => [...new Set((await get(page)).toString().match(/https:\/\/www\.nps\.gov\/nps-audiovideo[^"]*\.mp3/g) || [])].sort();
async function save(rel, url) { const f = path.join(RAW, rel); if (fs.existsSync(f) && fs.statSync(f).size) return; fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, await get(typeof url === 'function' ? await url() : url)); console.log(rel); }
for (const a of NPS) await save(`nps/${a}.mp3`, async () => (await mp3s(`https://www.nps.gov/subjects/sound/sounds-${a}.htm`))[0]);
for (const [n, p] of Object.entries(YELL)) await save(`yell/${n}.mp3`, async () => (await mp3s(`https://www.nps.gov/yell/learn/photosmultimedia/${p}.htm`))[+n.split('-').pop() - 1]);
for (const id of BSB) await save(`bsb/${id}.mp3`, `https://bigsoundbank.com/UPLOAD/mp3/${id}.mp3?v=d`);
for (const [dir, files] of Object.entries(COMMONS)) for (const f of files) { await save(`${dir}/${f}`, `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}`); await sleep(3000); }
