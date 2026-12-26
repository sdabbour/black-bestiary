// Puts any fight on screen, for looking at. Paste after the game has loaded: stand(['frost-dragon']) or stand(['skybreaker'], 'sky', ['fox-id', ...]).
// Nothing is saved while it is loaded.
window.stand = (foes, region, team) => {
  save = () => { }; if (!P) P = newProfile(7); if (team) { P.bonded = []; P.nextUid = 1; team.forEach(t => bondBeast(P, t)); } const u = P.bonded.slice(0, 3).map(b => b.uid);
  startRun(P, u); const run = P.run; enterRegion(P, region || beast(foes[0]).region); startBattle(P, foes, []); U.page = null; U.busy = false; U.sel = []; U.target = 0; P.tips = new Proxy({}, { get: () => 1, set: () => true }); if (LIVE.met) LIVE.met.add(run.battle); show();
  return foes.join() + ' in ' + run.region;
};
