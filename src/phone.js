// Only in the phone version: keeps a copy of the game on the phone, and fills the whole screen when opened from there. (The Install button is in install.js.)
{
  const alone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Opened from the home screen, an iPhone can report the screen shorter than it is by the height of the clock, leaving an empty strip at the bottom: use the real height there
  const fill = () => { const up = innerHeight > innerWidth, a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), gap = (up ? b : a) - innerHeight, full = alone && apple && innerWidth === (up ? a : b) && gap > 0 && gap <= 80 ? up ? b + 'px' : a + 'px' : '', st = document.documentElement.style; if (st.getPropertyValue('--full') === full) return; document.documentElement.classList.toggle('short', !!full); if (full) { st.setProperty('--full', full); st.setProperty('--foot', `max(env(safe-area-inset-bottom, 0px), ${gap + 6}px)`); } else { st.removeProperty('--full'); st.removeProperty('--foot'); } dispatchEvent(new Event('resize')); };
  addEventListener('resize', fill); fill();
  // A newer version is fetched in the background, here or whenever the game comes back into view, and then offered on the home page (UPDATE, in install.js).
  // A browser only changes over once the old version has nothing left to do, which can take minutes. So nothing waits for that: the tap marks the new copy as taken, and the old version opens it itself (sw.js, made by build.mjs)
  const sw = navigator.serviceWorker, MINE = '__MARK__', watch = r => {
    const newer = async () => { const L = (await caches.keys()).filter(n => n.startsWith('runewild-') && n !== 'runewild-art'); return L.slice(L.indexOf(MINE) + 1).pop(); }; // the copies are in the order they came
    const open = () => location.reload(), change = async n => { setTimeout(open, 3000); try { await (await caches.open(n)).put('taken', new Response('')); } catch (e) { /* then it is used the next time the game is opened from scratch */ } if (r.waiting) r.waiting.postMessage('now'); open(); };
    const offer = async () => { if (!r.active || !r.waiting) return; const n = await newer(); if (n) UPDATE.ready(() => change(n)); else if (r.waiting) r.waiting.postMessage('now'); /* this page is that version already */ }, follow = w => w && w.addEventListener('statechange', offer); let last = Date.now();
    offer(); follow(r.installing); r.addEventListener('updatefound', () => follow(r.installing));
    sw.addEventListener('controllerchange', async () => { if (await newer()) UPDATE.ready(open); }); // it was changed over in another tab
    document.addEventListener('visibilitychange', () => { if (document.hidden || Date.now() - last < 6e5) return; last = Date.now(); r.update().catch(() => { }); });
    return sw.ready;
  };
  if (sw) sw.register('sw.js').then(watch).then(r => { document.documentElement.dataset.kept = 'yes'; setTimeout(() => r.active && r.active.postMessage(navigator.connection && navigator.connection.saveData ? 'some' : 'rest'), 20000); if (navigator.storage && navigator.storage.persist && alone) navigator.storage.persist(); }).catch(() => { });
}
