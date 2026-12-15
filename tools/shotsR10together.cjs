// R10, U6: guilds together on the climb: the climb listing in the waiting room (with its lobby and short-share line),
// THE SPIRE's board, the Unending page with HOST A CLIMB, and the Foot's three guild plots in climbing guilds' colours.
// Usage: node tools/shotsR10together.cjs <outdir> [prefix] [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsR10', PRE = process.argv[3] || 'tog', PORT = process.argv[4] || process.env.PORT || '19399';
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; if (q.startTest) q.startTest(null); }); await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => { const q = window.__iq, g = q.guild, EG = await import('/src/sim/endgame.js'), FS = await import('/src/sim/finale.js'), U = await import('/src/sim/unending.js'), W = await import('/src/sim/waitroom.js'), Ri = await import('/src/sim/rivals.js'), C = await import('/src/sim/climb.js'), HK = await import('/src/sim/ownhook.js'), EP = await import('/src/sim/epic.js');
    const wait = ms => new Promise(r => setTimeout(r, ms));
    q.hud.catchUp = null; g.realm.welcomed = true; g.realm.rank = 'S'; const E = EG.fixEnd(g); for (const [k] of EG.NEEDS) E.met[k] = 1; E.done = 1; FS.finaleSnap(g, {name: g.name}); FS.finaleSeen(g);
    g.clock = Math.max(g.clock || 0, 4*1200 + 1200*.55); U.unendingDay(g); q.setSpeed(0); Ri.rivalsHour(g);
    for (const z of g.realm.rivals.list){ z.rank = 'S'; for (const h of z.heroes) h.lv = 97; }
    { const L3 = g.realm.rivals.list.filter(z => z.alive && z.banner); ['raider', 'trader', 'builder'].forEach((w, i) => { if (L3[i]) L3[i].style = w; }); }      // (the three plots a guild of each of three ways: each pavilion its own, view/propart.js)
    // two rivals' records, ours shared with one of them
    const L2 = g.realm.rivals.list.filter(z => z.alive && z.banner), UR = U.fixUnending(g).records; UR.spire['q' + L2[0].id] = {floor: 14, run: 14, day: 2, name: L2[0].name, with: [], sn: (g.themes || {}).n ?? null, sfloor: 14}; UR.roots['q' + L2[1].id] = {floor: 9, run: 9, day: 2, name: L2[1].name, with: [], sn: (g.themes || {}).n ?? null, sfloor: 9};
    U.fixUnending(g).party = {allies: [{id: L2[2].id, name: L2[2].name, heroes: []}]}; EP.fixEpics(g); HK.CLIMB.after(g, {id: C.climbId('spire')}, Object.assign({}, C.climbStages('spire', 1, 1)[0], {n: 6}), true); U.fixUnending(g).party = null;
    g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: U.FOOT_ID, arrived: g.clock, restUntil: g.clock, readyAt: g.clock});
    const why = W.hostClimb(g, 'spire', 1), L = (g.realm.together.room || []).find(z => z.k === 'climb'); if (L){ const ch = W.inviteChoices(g, L.n); if (ch[0]) W.invite(g, L.n, ch[0].id); L.short = true; }
    return {why, n: L ? W.partiesIn(L) : 0}; });
  console.log(JSON.stringify(r));
  const shot = async (name, js, ms) => { await p.evaluate(js); for (let i = 0; i < 8; i++){ await p.mouse.move(100 + i*15, 400); await p.waitForTimeout(ms || 250); } await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name + ' ok'); };
  await shot('room', `(() => { const q = window.__iq; q.hud.modal = {k: 'waitroom', tab: 'calls', pop: {k: 'call', key: 'room:950'}}; })()`);
  await shot('spire', `(() => { const q = window.__iq; q.hud.modal = {k: 'ranks', tab: 'spire'}; })()`);
  await shot('unending', `(() => { const q = window.__iq; q.hud.modal = {k: 'unending'}; })()`);
  await shot('foot', `(async () => { const q = window.__iq, U = await import('/src/sim/unending.js'); q.hud.modal = null; q.hud.open({k: 'town', place: U.FOOT_ID}); })()`, 600);
  await p.evaluate(() => { const q = window.__iq; q.hud.modal = {k: 'town', place: 'unfoot'}; const L = q.town && q.town.L; if (L){ const P = (L.objs || []).filter(o => o.climber != null); if (P[0]){ q.town.cam = [P[0].x - 2, P[0].y - 2]; q.zoom(1.4, 'town'); } window.__plots = P.map(o => [o.x, o.y]); } });
  await shot('plots', `(() => {})()`, 400);
  await shot('plots-all', `(() => { const q = window.__iq, P = window.__plots || []; if (P.length){ const x = P.reduce((a, p) => a + p[0], 0)/P.length, y = P.reduce((a, p) => a + p[1], 0)/P.length; q.town.cam = [x, y]; q.zoom(1, 'town'); } })()`, 600);
  for (let i = 0; i < 3; i++) await shot('plot' + i, `(() => { const q = window.__iq, P = window.__plots || []; if (P[${i}]){ q.town.cam = [P[${i}][0] + 1, P[${i}][1] + 1]; q.zoom(2, 'town'); } })()`, 500);
  if (errs.length) console.log('ERRORS\n' + errs.slice(0, 8).join('\n')); else console.log('shots ok'); await b.close();
})();
