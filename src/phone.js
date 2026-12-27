// Only in the phone version: keeps a copy of the game on the phone, and shows how to put it on the home screen.
{
  const alone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); let ask = null, bar = null;
  // Opened from the home screen, an iPhone can report the screen shorter than it is by the height of the clock, leaving an empty strip at the bottom: use the real height there
  const fill = () => { const up = innerHeight > innerWidth, a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), gap = (up ? b : a) - innerHeight, full = alone && apple && innerWidth === (up ? a : b) && gap > 0 && gap <= 80 ? up ? b + 'px' : a + 'px' : '', st = document.documentElement.style; if (st.getPropertyValue('--full') === full) return; document.documentElement.classList.toggle('short', !!full); if (full) { st.setProperty('--full', full); st.setProperty('--foot', `max(env(safe-area-inset-bottom, 0px), ${gap + 6}px)`); } else { st.removeProperty('--full'); st.removeProperty('--foot'); } dispatchEvent(new Event('resize')); };
  addEventListener('resize', fill); fill();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(r => { document.documentElement.dataset.kept = 'yes'; setTimeout(() => r.active && r.active.postMessage('rest'), 20000); if (navigator.storage && navigator.storage.persist && alone) navigator.storage.persist(); }).catch(() => { });
  const say = h => { bar.querySelector('p').innerHTML = h; };
  const offer = () => {
    if (alone || bar) return; bar = document.createElement('div'); bar.className = 'keepBar'; const share = '<svg viewBox="0 0 24 24" aria-label="the Share button"><path d="M12 15V3M8 6.500L12 2.500L16 6.500M8 10H5.500V21H18.500V10H16"/></svg>';
    bar.innerHTML = `<p></p><button class="go" hidden>Install</button><button class="no" aria-label="Close">&times;</button>`; document.body.append(bar); bar.querySelector('.no').onclick = () => bar.remove();
    if (ask) { say('Keep the game on your home screen. It works with no signal.'); const b = bar.querySelector('.go'); b.hidden = false; b.onclick = async () => { ask.prompt(); const r = await ask.userChoice; if (r.outcome === 'accepted') bar.remove(); }; }
    else say(apple ? `Tap ${share} then <b>Add to Home Screen</b>, and start your run from there. It works with no signal.` : 'Open your browser\'s menu and choose <b>Add to Home screen</b>. It works with no signal.');
  };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (bar) { bar.remove(); bar = null; } offer(); }); addEventListener('appinstalled', () => bar && bar.remove());
  if (matchMedia('(pointer: coarse)').matches) setTimeout(offer, 1200);
}
