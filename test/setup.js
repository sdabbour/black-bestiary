// Puts a well-travelled player on the page, to look at screens with: veteran() gives beasts, clothes and stardust; then show any screen. Nothing is saved while it is loaded.
window.veteran = (n = 8, dust = 400) => {
  save = () => { }; S.sound = false; if (SHOWN.on) SHOWN.stop(); P = newProfile(7); const L = BEAST_IDS.filter(i => BEASTS[i].rarity !== 'rare'); for (let i = 0; i < n; i++) { const id = L[(i * 13) % L.length]; bondBeast(P, id).lv = 1 + i % 5; P.beasts[id] = { seen: 1, beat: 1, bound: 1 }; }
  P.tips = new Proxy({}, { get: () => 1, set: () => true }); P.story = { helped: {}, tries: {}, told: 9, open: 1, home: 2 }; document.querySelectorAll('.catchUp, .startale').forEach(e => e.remove()); P.marrow = dust; P.stats.runs = 3; P.level = 4; P.team = P.bonded.slice(0, 3).map(b => b.uid); for (const id of PIECES) gainPiece(P, id); U.page = null; U.busy = false; show(); if (SHOWN.on) SHOWN.stop(); INSTALL.later && INSTALL.later(); return P.bonded.map(b => b.id).join();
};
// a journey in the given land, with a full team and plenty of trinkets: onRoad('deep', 9)
window.onRoad = (land = 'deep', trinkets = 9) => { startRun(P, P.team, chosen(P)); const r = P.run; enterRegion(P, land); for (const b of P.bonded.slice(3, 5)) r.team.push({ uid: r.uid++, id: b.id, lv: b.lv, from: b.uid }); Object.keys(TRINKETS).slice(0, trinkets).forEach(t => takeTrinket(P, t)); r.node = { t: 'hunt', foes: [BEAST_IDS[40]] }; r.hp = Math.round(maxHp(P) * .5); return r; };
// what you choose from after a fight, and somebody new with no room left
window.onPrize = () => { const r = P.run; r.phase = 'reward'; r.pending = []; r.reward = { xp: 12, marrow: 9, healed: 4, up: 0, elder: null, missed: [], goal: null, spoils: offerSpoils(P) }; show(); };
window.onFull = id => { const r = P.run; onPrize(); r.pending = [id || BEAST_IDS[60]]; show(); };
