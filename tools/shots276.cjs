// iq-m5-276, phone-sized: raiding rival halls for the eye. A guild raised to rank C, its warband sent on the strongest
// rival in reach and the raid watched on the rival's own hall (the raiders' dark kits, their colours on the banners), the
// RAIDS sheet's three tabs and the planning, then the Quarter with the War Room's table, the walls at each tier, the
// banners taken hung in the great hall and a raid's aftermath at the gate.
// Usage: node tools/shots276.cjs <outdir> [port] [prefix]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots276', PORT = process.argv[3] || process.env.PORT || '8793', PRE = process.argv[4] || '';
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('page error', e.message); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  const shot = async n => { await p.waitForTimeout(700); await p.screenshot({path: `${OUT}/${PRE}${n}.png`}); console.log('shot', n); };
  // a guild at rank C with a warband to ride
  const ok = await p.evaluate(async () => { const q = window.__iq, g = q.guild, Wb = await import('/src/sim/warband.js'), I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js');
    const r = R.rng(276); g.realm.seatAsk = null; g.realm.welcomed = true; g.realm.rank = 'C'; g.realm.renown = 16000; g.gold = 90000; Object.assign(g.rooms, {barracks: 4, vault: 3, maproom: 4, infirmary: 2});
    for (const [n, h] of Object.entries(g.heroes)){ h.lv = 34; h.gear = I.starterKit(r, h.cls, 34); }
    const CLS = ['knight', 'cleric', 'rogue', 'mage', 'paladin', 'berserker', 'warlock', 'bard'];
    CLS.forEach((cls, i) => { g.heroes['Raider ' + 'ABCDEFGH'[i] + 'son'] = {cls, lv: 34, xp: 0, perks: [], acumen: .6, traits: ['brave'], gear: I.starterKit(r, cls, 34), mood: .2, duty: 'party', joined: 0}; });
    if (!g.realm.trip) g.realm.trip = {phase: 'home', place: 'hall', party: g.company.members.slice(), carry: [], readyAt: g.clock}; else Object.assign(g.realm.trip, {phase: 'home', place: 'hall', readyAt: g.clock});
    const W = Wb.fixWar(g), T = Wb.raidTargets(g).filter(e => !e.why); if (!T.length) return 'no target';
    const tq = T[0].q; W.scouts[tq.id] = {sent: g.clock - 3000, at: g.clock - 1, by: 'you', ready: false}; return tq.name; });
  console.log('target', ok);
  await p.evaluate(() => { window.__iq.advance && window.__iq.advance(75*2); });
  await p.evaluate(() => { const q = window.__iq; q.hud.open({k: 'raids', tab: 'targets'}); }); await shot('raids_targets');
  await p.evaluate(() => { const q = window.__iq, W = q.guild.realm.war, id = Object.keys(W.scouts)[0]; q.hud.open({k: 'raids', tab: 'targets', plan: +id}); }); await shot('raids_plan');
  await p.evaluate(() => { const q = window.__iq; q.hud.open({k: 'raids', tab: 'chest'}); }); await shot('raids_chest');
  // ride, and watch it on their hall
  const at = await p.evaluate(async () => { const q = window.__iq, g = q.guild, Wb = await import('/src/sim/warband.js'), W = g.realm.war, id = +Object.keys(W.scouts)[0], rq = Wb.rivalById(g, id);
    const why = Wb.launchRaid(g, rq); if (why) return why; return W.band.at; });
  console.log('ride', at);
  if (typeof at === 'number'){
    await p.evaluate(at => { const q = window.__iq; q.guild.clock = at + 1; q.hud.modal = null; const ok = q.hud.onWatchWar(at, true); return ok; }, at).then(v => console.log('watch', v)); await p.waitForTimeout(2500); console.log(await p.evaluate(() => { const q = window.__iq; return JSON.stringify([q.hud.modal && q.hud.modal.k, !!q.raidRun, q.hud.mode, q.guild.realm.war.band && q.guild.realm.war.band.live]); })); await shot('raid_gate');
    await p.evaluate(() => { const q = window.__iq; q.setSpeed && q.setSpeed(3); }); await p.waitForTimeout(9000); await shot('raid_inside');
    await p.waitForTimeout(9000); await shot('raid_later');
    await p.evaluate(() => { const q = window.__iq; q.setSpeed && q.setSpeed(1); q.guild.clock = q.guild.realm.war.band ? q.guild.realm.war.band.end + 75 : q.guild.clock; q.advance && q.advance(75); q.hud.open({k: 'raids', tab: 'record'}); }); await shot('raids_record');
    await p.evaluate(() => { const q = window.__iq; q.hud.open({k: 'warrecord'}); }); await shot('war_record');
  }
  // the Quarter: the War Room's table, the walls, the banners taken, a raid's aftermath
  for (const [n, fort] of [['quarter_walls1', 1], ['quarter_walls3', 3]]){
    await p.evaluate(fort => { const q = window.__iq, g = q.guild, W = g.realm.war; W.fort = fort; W.banners = [{by: 1, name: 'A', cols: ['#7a1e1a', '#e8b04a'], charge: 'stag'}, {by: 2, name: 'B', cols: ['#1e2a5a', '#d8d0e0'], charge: 'wolf'}];
      g.realm.raids.after = {at: g.clock, until: g.clock + 1800, lost: true, door: true, by: 'A'}; q.hud.modal = null; q.hud.open({k: 'hallmap'}); }, fort);
    await p.waitForTimeout(2500); await shot(n); }
  await p.evaluate(() => { const q = window.__iq, h = q.hallMap || q.hall; if (h && h.L){ const G = h.L.rooms.gate; h.cam = [G.x + G.w/2, G.y]; } q.zoom && q.zoom(1.6, 'hall'); }); await shot('quarter_gate');
  await p.evaluate(() => { const q = window.__iq, h = q.hallMap || q.hall; if (h && h.L){ const M = h.L.rooms.maproom; h.cam = [M.x + M.w/2, M.y + M.h/2]; } }); await shot('quarter_warroom');
  await p.evaluate(() => { const q = window.__iq, h = q.hallMap || q.hall; if (h && h.L){ const M = h.L.rooms.great; h.cam = [M.x + 2, M.y + M.h/2]; } }); await shot('quarter_banners');
  console.log(errs.length ? `${errs.length} page errors` : 'no page errors');
  await b.close();
})();
