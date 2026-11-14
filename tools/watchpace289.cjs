// A watched scene plays at the game's own pace (iq-m5-289, the user, 14 Nov: "a playback of a squads instance looked sped
// up. that should not be. of any instance"). In the real game, with the Company camped at a dungeon (where the clock runs
// four times faster, main.js campPace), each kind of happening beyond the dungeon still on offer is watched from its note
// for a few real seconds at 1x, and its scene's own seconds are measured against the real seconds passed: the pace must
// be the game's own at 1x (PACE, the same a contract keeps), never the camp's. A camp with nothing watched is measured
// first, to show the setup really runs fast. Prints one line a kind and "watched scenes keep the game's pace".
// Run: node tools/watchpace289.cjs <port>
const { chromium } = require('playwright');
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
  const notes = [{kind: 'rescue', won: true, by: 'bearers', byName: null}, {kind: 'cultraid', won: false, night: true, where: 'Thornby', sub: 'The watch of Thornby'}, {kind: 'lend', won: false, rival: 'The Gilded Horn', sub: 'With the Gilded Horn'}];
  for (const [i, n] of notes.entries()){
    const ok = await p.evaluate(([n, party, i]) => window.__iq.watchBeyond(Object.assign({id: 9000 + i, seed: 4242 + i, party, lv: 12, grade: 3, fam: 'undead', land: {terrain: 'farm', region: 'vellmarch'}}, n)), [n, party, i]);
    if (!ok){ bad++; lines.push(`FAIL ${n.kind}: the scene would not open`); continue; }
    await p.waitForTimeout(1200); const m = await measure();
    if (m.scene == null){ bad++; lines.push(`FAIL ${n.kind}: no scene on screen`); continue; }
    const off = Math.abs(m.scene - 1) > TOL; if (off) bad++;
    lines.push(`${off ? 'FAIL' : 'ok  '} ${n.kind}: the scene at ${m.scene.toFixed(2)}x the game's own pace at 1x (campPace ${m.pace})`);
    await p.evaluate(() => { window.__iq.hud.open({k: 'realm'}); }); await p.waitForTimeout(400); }
  for (const e of errs.slice(0, 5)){ bad++; lines.push(`FAIL page error: ${e.slice(0, 200)}`); }
  console.log(lines.join('\n')); console.log(bad ? `${bad} watched scenes run off the game's pace` : 'watched scenes keep the game\'s pace');
  await b.close(); process.exit(bad ? 1 : 0);
})();
