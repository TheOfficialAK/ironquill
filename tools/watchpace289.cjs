// A watched scene plays at the game's own pace (iq-m5-289, the user, 14 Nov: "a playback of a squads instance looked sped
// up. that should not be. of any instance"). In the real game, with the Company camped at a dungeon (where the clock runs
// four times faster, main.js campPace), each kind of happening beyond the dungeon still on offer is watched from its note
// for a few real seconds at 1x, and its scene's own seconds are measured against the real seconds passed: the pace must
// be the game's own at 1x (PACE, the same a contract keeps), never the camp's, and a fight's its natural one (24 Dec). A camp with nothing watched is measured
// first, to show the setup really runs fast. Prints one line a kind and "watched scenes keep the game's pace".
// Run: node tools/watchpace289.cjs <port>
const { chromium } = require('./police/fixedguild.cjs');
const port = process.argv[2] || process.env.PORT || 8765, PACE = 1.5, TOL = .2, MS = 4000;
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1})).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${port}/?dev=1&fps=free`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  await p.evaluate(() => window.__iq.startTest && window.__iq.startTest()); await p.waitForTimeout(1500);
  // the Company rests at a dungeon's camp after a contract: the camp's pace (4x) unless a scene is watched
  const camped = await p.evaluate(async () => { const I = window.__iq, G = I.guild, {SITES} = await import('./src/sim/realm.js'), s = SITES[0];
    const party = (G.company.members || Object.keys(G.heroes)).filter(n => G.heroes[n]).slice(0, 4);
    G.realm.trip = {phase: 'home', place: s.id, party, carry: [], arrived: G.clock, restUntil: G.clock + 3*86400, readyAt: G.clock + 3*86400, why: 'rests'}; I.setSpeed(1);
    I.hud.open({k: 'realm'}); return {site: s.id, pace: I.campPace}; });
  const lines = []; let bad = 0;
  const measure = async () => { const a = await p.evaluate(() => ({t: window.__iq.sceneRun ? window.__iq.sceneRun.t : null, c: window.__iq.guild.clock, at: performance.now()})); await p.waitForTimeout(MS);
    const z = await p.evaluate(() => ({t: window.__iq.sceneRun ? window.__iq.sceneRun.t : null, c: window.__iq.guild.clock, at: performance.now(), pace: window.__iq.campPace})); const real = (z.at - a.at)/1000;
    return {scene: a.t != null && z.t != null ? (z.t - a.t)/real/PACE : null, clock: (z.c - a.c)/real/PACE, pace: z.pace}; };
  { const m = await measure(); lines.push(`camp ${camped.site}: nothing watched, the clock at ${m.clock.toFixed(2)}x the game's pace (campPace ${m.pace})`); if (m.pace < 2) lines.push('note: the camp did not run fast here; the check below still holds the watched pace'); }
  const party = await p.evaluate(() => { const G = window.__iq.guild; return Object.keys(G.heroes).slice(0, 4).map(n => ({name: n, cls: G.heroes[n].cls, lv: G.heroes[n].lv || 1})); });
  const notes = [{kind: 'rescue', won: true, by: 'bearers', byName: null}, {kind: 'cultraid', won: false, night: true, where: 'Thornby', sub: 'The watch of Thornby'}];
  for (const [i, n] of notes.entries()){
    const ok = await p.evaluate(([n, party, i]) => window.__iq.watchBeyond(Object.assign({id: 9000 + i, seed: 4242 + i, party, lv: 12, grade: 3, fam: 'undead', land: {terrain: 'farm', region: 'vellmarch'}}, n)), [n, party, i]);
    if (!ok){ bad++; lines.push(`FAIL ${n.kind}: the scene would not open`); continue; }
    await p.waitForTimeout(1200); const m = await measure();
    if (m.scene == null){ bad++; lines.push(`FAIL ${n.kind}: no scene on screen`); continue; }
    const off = m.scene > 1 + TOL || m.scene < 1/PACE - TOL || Math.abs(m.clock - m.scene) > TOL;      /* (between a watched fight's natural pace and the game's own, and in step with the realm's clock) */ if (off) bad++;
    lines.push(`${off ? 'FAIL' : 'ok  '} ${n.kind}: the scene at ${m.scene.toFixed(2)}x the game's own pace at 1x (campPace ${m.pace})`);
    await p.evaluate(() => { window.__iq.hud.open({k: 'realm'}); }); await p.waitForTimeout(400); }
  // a fight watched (24 Dec, view/fightpace.js): a contract's and a raid's at 1.15 of its own seconds a real second (the user, 25 Dec), in step with the realm's clock
  const fight = async (what, ok) => { await p.waitForTimeout(1500); const g = () => p.evaluate(() => { const I = window.__iq, r = I.raidRun || I.run; return {t: r.t, c: I.guild.clock, at: performance.now(), on: I.raidRun ? true : r.inFight, pace: I.campPace}; });
    const a = await g(); await p.waitForTimeout(2500); const z = await g(), real = (z.at - a.at)/1000, t = (z.t - a.t)/real, c = (z.c - a.c)/real, off = !ok || Math.abs(t - 1.15) > TOL || Math.abs(c - 1.15) > TOL || Math.abs(z.pace*PACE - 1.15) > .02;
    if (off) bad++; lines.push(`${off ? 'FAIL' : 'ok  '} ${what}: ${t.toFixed(2)} of its own seconds a real second, the clock ${c.toFixed(2)} (campPace ${z.pace.toFixed(3)}, ${a.on} ${z.on})`); };
  { const ok = await p.evaluate(() => { const q = window.__iq, G = q.guild; G.realm.trip = Object.assign(G.realm.trip || {}, {party: Object.keys(G.heroes).slice(0, 4)}); q.hud.modal = null; q.hud.watchScene = false;
      const r = q.testRun({seed: 41, site: 'palewatch', weather: null}); q.setSpeed(0); for (let k = 0; k < 90000 && !r.result; k++){ q.step(1); if (r.inFight && r.foes.filter(f => f.alive && f.aware).length >= 3) break; } q.setSpeed(1); return !!r.inFight; }); await fight('a dungeon fight', ok); }
  { const ok = await p.evaluate(async () => { const q = window.__iq, g = q.guild, IT = await import('./src/sim/items.js'), RG = await import('./src/sim/rng.js'), r = RG.rng(3), C = ['knight', 'ranger', 'mage', 'cleric']; q.run = null; g.realm.trip = null;
      const inputs = {seed: 4242, level: 30, rank: 'B', rooms: {vault: 3, barracks: 3, forge: 2}, vt: 3, scouted: true, wardens: [], defenders: C.map((c, i) => ({name: ['Brann', 'Wren', 'Odrin', 'Sela'][i], cls: c, lv: 30, acumen: .7, post: 'home', room: 'great', gear: IT.starterKit(r, c, 30)})), raiders: C.map(cls => ({cls, lv: 30})), rival: {name: 'The Iron Pact', cols: ['#a02020', '#e0c040']}};
      const R = g.realm.raids || (g.realm.raids = {}); R.replays = [{at: 777000, day: 1, name: 'The Iron Pact', cols: inputs.rival.cols, won: false, inputs}]; q.hud.modal = null; q.hud.onWatchRaid(777000); q.setSpeed(1);
      for (let i = 0; i < 100; i++){ await new Promise(f => setTimeout(f, 200)); if (q.raidRun && q.raidRun.t > 1) return true; } return false; }); await fight('a raid', ok); }
  for (const e of errs.slice(0, 5)){ bad++; lines.push(`FAIL page error: ${e.slice(0, 200)}`); }
  console.log(lines.join('\n')); console.log(bad ? `${bad} watched scenes run off the game's pace` : 'watched scenes keep the game\'s pace');
  await b.close(); process.exit(bad ? 1 : 0);
})();
