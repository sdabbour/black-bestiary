// Putting the game on a home screen. One button everywhere: where the browser lets a page install itself it does so at a tap, and where it does not (every iPhone) it shows the way with pictures
// of the buttons you are about to meet, and an arrow at the first of them. An iPhone gives an app on the home screen a store of its own, so the save goes along in the address it is added with.
const INSTALL = (() => {
  const ua = navigator.userAgent, alone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, ipad = /iPad/.test(ua) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, apple = ipad || /iPhone|iPod/.test(ua), droid = /Android/.test(ua), since = +(/Version\/(\d+)/.exec(ua) || [])[1] || 0;
  const inside = /FBAN|FBAV|FB_IAB|Instagram|\bLine\/|MicroMessenger|Snapchat|TikTok|musical_ly|Bytedance|Twitter for|Pinterest|LinkedInApp|; wv\)/i.test(ua) || apple && !/Safari\//.test(ua);
  // what this browser needs: 'new' is Safari since iOS 26, whose buttons are behind three dots, and 'old' the Safari before it
  const kind = alone ? 'done' : inside ? 'inside' : apple ? /CriOS/.test(ua) ? 'chrome' : /FxiOS|EdgiOS|OPiOS|OPT\/|Ddg|DuckDuckGo|GSA\//.test(ua) ? 'other' : ipad ? 'ipad' : since >= 26 ? 'new' : 'old' : droid ? 'droid' : /Chrome\//.test(ua) ? 'bar' : /Safari\//.test(ua) ? 'dock' : 'none';
  const svg = (d, c = '') => `<svg class="ln ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, SHARE = svg('M12 15V3M8 6.500L12 2.500L16 6.500M8.500 9.500H5.500V21H18.500V9.500H15.500'), DOTS = '<b class="dots3">&#8943;</b>', KEBAB = '<b class="dots3">&#8942;</b>', PLUS = svg('M6 3.500H18A2.500 2.500 0 0 1 20.500 6V18A2.500 2.500 0 0 1 18 20.500H6A2.500 2.500 0 0 1 3.500 18V6A2.500 2.500 0 0 1 6 3.500zM12 8V16M8 12H16'), DOWN = svg('M12 3V15M7.500 10.500L12 15L16.500 10.500M4 16V20.500H20V16');
  const here = () => location.host || 'runewild', bit = (x, on) => `<i class="${on ? 'hit' : ''}">${x}</i>`, addr = `<i class="ad">${here()}</i>`, bar = (...x) => `<span class="mk mkBar">${x.join('')}</span>`, rows = (...x) => `<span class="mk mkRows">${x.map(([t, i, on]) => `<i class="${on ? 'hit' : ''}"><span>${t}</span>${i || ''}</i>`).join('')}</span>`;
  const toHome = rows(['Add Bookmark', ''], ['Add to Home Screen', PLUS, 1]), add = `<span class="mk mkAdd"><span><img src="icon-180.png" alt=""><b>${GAME}</b></span><i class="hit">Add</i></span>`, last = [[toHome, 'Scroll down and tap <b>Add to Home Screen</b>'], [add, 'Tap <b>Add</b>, at the top']];
  const WAY = {
    new: { at: 'br', steps: [[bar(bit('&#8249;'), addr, bit(DOTS, 1)), `Tap <b>${DOTS}</b> down here`], [rows(['Share', SHARE, 1], ['Bookmarks', '']), 'Tap <b>Share</b>'], ...last], or: `No ${DOTS} there? Tap ${SHARE} and go to step 3.` },
    old: { at: 'bc', steps: [[bar(bit('&#8249;'), bit('&#8250;'), bit(SHARE, 1), bit(svg('M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14')), bit(svg('M8 8H20V20H8zM16 8V4H4V16H8'))), `Tap ${SHARE} down here`], ...last] },
    ipad: { at: 'tr', steps: [[bar(addr, bit(SHARE, 1), bit('+')), `Tap ${SHARE} up here`], ...last] },
    chrome: { at: 'tr', steps: [[bar(addr, bit(SHARE, 1)), `Tap ${SHARE} beside the address`], ...last] },
    other: { steps: [[bar(addr, bit(SHARE, 1)), `Open this browser's menu and tap <b>Share</b>`], ...last], or: `Not in the list? Open this page in Safari.` },
    droid: { at: 'tr', steps: [[bar(addr, bit(KEBAB, 1)), `Tap <b>${KEBAB}</b> beside the address`], [rows(['Bookmarks', ''], ['Add to Home screen', DOWN, 1]), 'Tap <b>Install app</b> or <b>Add to Home screen</b>']], or: `Already on your home screen? Open it from there.` },
    bar: { at: 'tr', steps: [[bar(addr, bit(DOWN, 1), bit(KEBAB)), `Click ${DOWN} at the end of the address bar`]], or: 'Not there? It may be installed already. Look among your apps.' },
    dock: { at: 'tr', steps: [[bar(addr, bit(SHARE, 1)), `Click ${SHARE} at the top right`], [rows(['Add Bookmark', ''], ['Add to Dock', PLUS, 1]), 'Click <b>Add to Dock</b>']] },
    none: { steps: [], or: `This browser cannot install it. Open this page in Chrome, Edge or Safari, or just play it here.` }
  };
  const HOLD = 'carry-runewild', MARK = 'runewild-carried', page = () => location.href.split('#')[0];
  const b64 = b => { let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const through = async (b, T) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer());
  const wrap = async () => { const b = new TextEncoder().encode(JSON.stringify({ P, S })); return typeof CompressionStream === 'undefined' ? 'r' + b64(b) : 'z' + b64(await through(b, CompressionStream)); }, unwrap = async t => new TextDecoder().decode(t[0] === 'z' ? await through(un64(t.slice(1)), DecompressionStream) : un64(t.slice(1)));
  return {
    on: !PACKED && !alone, kind, alone, apple, ask: null, shown: false, timer: 0,
    button(cls = '') { return this.on ? btn('install', DOWN + 'Install', 'getB ' + cls) : ''; },
    // the same offer, made by itself: a card that comes down over the first page and the home page. On Android and on a computer it waits until the browser is ready, so its button installs at once
    card() {
      const up = $('#get'), want = this.on && !(S.noGet > Date.now()) && (this.ask || this.apple) && !!$('.cover, .den'); document.body.classList.toggle('offered', want); if (!want || up) { if (up && !want) up.remove(); return; }
      const e = document.createElement('div'); e.id = 'get'; e.innerHTML = `<img src="icon-180.png" alt=""><span><b>${GAME}</b><small>Full screen and offline</small></span>${btn('install', 'Install', 'getGo')}<button class="getNo" data-a="noGet" aria-label="Not now">&#10005;</button>`; document.body.append(e);
    },
    later() { S.noGet = Date.now() + 3 * 864e5; save(); this.card(); }, // not for three days. Until then the button under Play is there
    // the one tap. A browser that can install says so a moment after the page opens; if it has not yet, it is given that moment
    async go() {
      if (!this.ask && /droid|bar/.test(kind) && 'onbeforeinstallprompt' in window && !this.waited) { this.waited = true; modal(`<div class="getit wait"><h2>One moment</h2></div>`); for (let i = 0; i < 24 && !this.ask; i++) await new Promise(r => setTimeout(r, 100)); if (!$('.getit.wait')) return; closeModal(); }
      const a = this.ask; if (!a) return this.guide(); this.ask = null; try { a.prompt(); const r = await a.userChoice; if (r.outcome === 'accepted') this.thanks(); else this.card(); } catch (e) { this.guide(); }
    },
    thanks() { if (!this.on) return; this.on = false; this.card(); $$('.getB').forEach(b => b.remove()); modal(`<div class="getit"><h2>${GAME} is on its way</h2><p>It will be on your home screen in a moment. Open it from there. It plays with no signal.</p></div>`); },
    async guide() {
      const W = WAY[kind] || WAY.none, played = P && P.stats; let h;
      if (kind === 'inside') { h = `<h2>Open it in ${apple ? 'Safari' : 'your browser'} first</h2><p>You are looking at this inside another app, and that cannot put anything on your home screen.</p><a class="btn big" id="getOut" href="${apple ? page().replace(/^http/, 'x-safari-http') : `intent://${page().replace(/^https?:\/\//, '')}#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(page())};end`}">Open in ${apple ? 'Safari' : 'my browser'}</a><p class="dim">Nothing happens? ${btn('copyLink', 'Copy the link')} and paste it in ${apple ? 'Safari' : 'your browser'}.</p>`; }
      else h = `<h2>${apple ? 'Put it on your home screen' : 'Install ' + GAME}</h2>${apple && W.steps.length ? `<p class="byHand">Apple lets no page do this for you. It is ${['', 'one', 'two', 'three', 'four'][W.steps.length]} taps.</p>` : ''}${W.steps.length ? `<ol>${W.steps.map(([m, t]) => `<li>${m}<span>${t}</span></li>`).join('')}</ol>` : ''}${W.or ? `<p class="dim">${W.or}</p>` : ''}<p>${played && apple ? 'Your beasts and everything else come along. ' : ''}It opens full screen and plays with no signal.</p>`;
      modal(`<div class="getit k-${kind}">${h}</div>`); if (W.at) { const e = document.createElement('div'); e.className = 'ptr ' + W.at; e.innerHTML = svg('M12 3V19M5.500 12.500L12 19L18.500 12.500'); $('#modal').append(e); }
      if (apple) { this.shown = true; await this.pack(); }
    },
    // ---- the save goes along ----
    async pack() {
      if (!P) return; try { const z = await wrap(), out = $('#getOut'); if (out) { out.href = out.href.split('#')[0] + '#move=' + z; return; } const m = $('link[rel=manifest]'); if (m) m.remove(); /* with it there, an iPhone opens the address written in it and not this one */ history.replaceState(null, '', page() + '#home=' + z); const c = await caches.open(HOLD); await c.put('save', new Response(z)); } catch (e) { /* the save can still be moved by hand, in Settings */ }
    },
    kept() { if (!this.shown || !this.on) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.pack(), 2500); }, // the game went on after the pictures were shown
    // opened with a save in the address, and with none of its own: a promise of whether it was taken in. #home is only for the home screen, so that a link passed on to a friend gives nobody your game
    arrive(have) {
      const m = /^#(home|move)=([\w-]+)$/.exec(location.hash); if (m) history.replaceState(null, '', page()); let was; try { was = localStorage.getItem(MARK); } catch (e) { } if (have || was || PACKED || (m ? m[1] === 'home' && !alone : !(alone && apple))) return null;
      return (async () => { try { const t = m ? m[2] : await (await (await caches.open(HOLD)).match('save')).text(), o = JSON.parse(await unwrap(t)); if (!o.P || o.P.v !== SAVE_V) return false; adopt(o); localStorage.setItem(MARK, '1'); save(); return true; } catch (e) { return false; } })();
    },
    forget() { if (!PACKED && typeof caches !== 'undefined') caches.delete(HOLD).catch(() => { }); }
  };
})();

// A newer version of the game has been fetched and is waiting (phone.js says so). The home page offers it, and one tap changes over. Left alone, it takes its place the next time the game is opened from scratch
const UPDATE = {
  go: null, button() { return this.go ? '<button class="upB" data-a="update">Update ready</button>' : ''; },
  ready(go) { this.go = go; const u = $('.homeT'); if (u && !$('.upB', u)) u.insertAdjacentHTML('beforeend', this.button()); },
  take() { const go = this.go; if (!go) return; for (const b of $$('.upB')) { b.disabled = true; b.textContent = 'Updating…'; } save(); go(); }
};
if (!PACKED) { addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL.ask = e; INSTALL.card(); }); addEventListener('appinstalled', () => INSTALL.thanks()); }
