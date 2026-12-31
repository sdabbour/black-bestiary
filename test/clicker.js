// Plays the real page by pressing its buttons at random. Paste into the console, or load after the game.
window.__log = { errors: [], screens: {}, runs: 0, clicks: 0, wins: 0, bound: 0, wait: 0 };
{ const ce = console.error; console.error = (...a) => { __log.errors.push('logged: ' + String(a[0] && a[0].stack || a[0]).slice(0, 300)); ce(...a); }; }
window.addEventListener('error', e => __log.errors.push(e.message + ' @' + e.lineno)); window.addEventListener('unhandledrejection', e => __log.errors.push('promise: ' + (e.reason && e.reason.stack || e.reason)));
{ const o = window.setTimeout; window.setTimeout = (f, ms, ...a) => o(f, Math.min(ms || 0, 1), ...a); window.__real = o; }
// encounters are acted out in real time: hurry them
{ const run = TALE.run; TALE.run = function (i, r) { const p = run.call(this, i, r); this.rate = 60; return p; }; }
SKY.rate = 60; SHADE.rate = 60; SHOWN.rate = 60;
window.__play = async (ms, styles = ['eclipse']) => {
  const end = performance.now() + ms, r = a => a[Math.floor(Math.random() * a.length)], tick = () => new Promise(f => __real(f, 0)); S.sound = !!window.__loud; S.unhurried = false; let stuck = 0, last = '';
  while (performance.now() < end && __log.errors.length < 5) {
    await tick(); YARD.rush = true; if (SHOWN.on) { SHOWN.stop(); __log.shown = (__log.shown || 0) + 1; } { const c = document.querySelector('.catchUp'); if (c) { c.click(); __log.caughtUp = 1; } } if (TOUR.on) { __log.tours = (__log.tours || 0) + 1; TOUR.stop(); } if (typeof GUARD !== 'undefined' && GUARD.on && Math.random() < .3) { GUARD.at = performance.now() + Math.random() * 300 - 150; GUARD.tap(); __log.guards = (__log.guards || 0) + 1; } if (U.busy) { if (++__log.wait > 60000) { __log.errors.push('busy for ever'); break; } continue; } __log.wait = 0; const run = P && P.run, key = !P ? U.starting ? 'starting' : 'welcome' : U.page ? U.page + (U.page === 'book' ? ':' + U.tab : '') : run ? run.phase : 'den'; __log.screens[key] = (__log.screens[key] || 0) + 1;
    const bad = document.querySelector('#app').innerText.match(/undefined|NaN|\[object|null/); if (bad) { __log.errors.push('bad text on ' + key + ': ' + document.querySelector('#app').innerText.slice(Math.max(0, bad.index - 60), bad.index + 40)); }
    const open = document.querySelector('#modal'); if (!open.hidden) { // a sheet is open: dress someone, change who comes along, or close it
      const all = [...open.querySelectorAll('[data-a]')].filter(e => !e.disabled && !/^(quit|export|import|wipe|sound|fast|saver|guard|practice)/.test(e.dataset.a)), e = Math.random() < .25 ? null : r(all); __log.sheets = (__log.sheets || 0) + 1; const t = open.innerText.match(/undefined|NaN|\[object|null/); if (t) __log.errors.push('bad text in a sheet: ' + open.innerText.slice(Math.max(0, t.index - 60), t.index + 40)); if (e) e.click(); else closeModal();
    } else if (run && run.phase === 'battle' && !U.page) {
      const b = run.battle, sg = document.querySelector('.sig.ready'); __log.sets = P.sets; if (sg) sg.click(); else if (b.spells && b.hand.length) { let best, bv = -1; for (let k = 0; k < 9; k++) { const n = Math.min(b.spells, 1 + Math.floor(Math.random() * 3)), ix = [...b.hand.keys()].sort(() => Math.random() - .5).slice(0, n), v = effWorth(previewSpell(P, ix).e) / Math.pow(ix.length, .7); if (v > bv) { bv = v; best = ix; } } for (const i of best) document.querySelectorAll('.rune:not(.gone)')[i].click(); if (Math.random() < .5) document.querySelector('[data-a=speak]').click(); else r([...document.querySelectorAll('.foe:not(.dead)')]).click(); } else document.querySelector('[data-a=end]').click();
    } else if (run && run.phase === 'sky' && !U.page && !document.querySelector('#skyFoot .choices, #skyFoot .kneels')) { // trace it properly most of the time, sometimes let the sun come up, sometimes walk away
      if (SKY.state === 'rise') { SKY.rise = 1; SKY.state = 'play'; } if (SKY.state !== 'play') { if (++stuck > 4000) { __log.errors.push('stuck in the sky: ' + SKY.state); break; } continue; } stuck = 0; const q = Math.random();
      if (q < .1) { SKY.going = true; SKY.left = .0001; } else if (q < .16) document.querySelector('[data-a=skyLeave]').click(); else if (q < .3) { const o = SKY.z.L[SKY.path[SKY.path.length - 1]].filter(t => SKY.open(t)); if (o.length) SKY.step(r(o)); else SKY.back(); } else { while (!finishFrom(SKY.z, SKY.path)) SKY.back(); for (const t of finishFrom(SKY.z, SKY.path).slice(SKY.path.length)) SKY.step(t); }
    } else if (run && run.phase === 'shadow' && !U.page && !document.querySelector('[data-a=shadowOn]')) {
      if (SHADE.state !== 'aim') { if (++stuck > 4000) { __log.errors.push('stuck in a shadow fight: ' + SHADE.state); break; } continue; } stuck = 0; let b = null; for (let i = 0; i < 12; i++) { const a = Math.max(-1, Math.min(1, SHADE.sun + (Math.random() * 2 - 1) * SHADE.PULL)), o = SHADE.outcome(SHADE.list, a), v = o.deal - o.me; if (!b || v > b.v) b = { v, a }; } SHADE.aim = b.a; SHADE.turn();
    } else {
      if (Math.random() < .04) S.style = r(styles); const all = [...document.querySelectorAll('#app [data-a]')].filter(e => !e.disabled && !/^(style|page:help|export|import|wipe|sound|fast|menu|mate|entry|quit)/.test(e.dataset.a)); let c = all; if (run && run.phase !== 'end' || key === 'den' && Math.random() < .5) c = all.filter(e => !/^page|^team|^mine/.test(e.dataset.a) || Math.random() < .1); const e = r(c.length ? c : all); if (!e) { __log.errors.push('no way on from ' + key); break; }
      if (e.dataset.a === 'goHome') { __log.runs++; __log.wins += run.won; } if (e.dataset.a === 'bind') __log.bound++; e.click();
    }
    __log.clicks++;
  }
  return JSON.stringify(__log);
};
