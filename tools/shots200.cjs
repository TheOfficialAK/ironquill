// iq-m5-200, phone-sized (the user, 8 Nov: "when heroes leave locations they should gather then walk out the entrance not
// just disappear suddenly from the map"): the Company in Saltmere sent on its way with the camera on the gate, shot as
// it breaks off, gathers, waits and walks out through the gate; then the Guild Quarter the same. Each shot prints what
// the follow card would say for each of the Company. The clock is only ever moved forward.
// Usage: node tools/shots200.cjs <outdir> [port] [views]   views: town,hall
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots200', PORT = process.argv[3] || process.env.PORT || '8877', VIEWS = (process.argv[4] || 'town,hall').split(',');
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  const shot = async name => { await p.screenshot({path: `${OUT}/${name}.png`}); const s = await p.evaluate(() => { const q = window.__iq, m = q.hud.inHall ? q.hall : q.town; return [...m.walkers.values()].filter(w => w.leave).map(w => `${w.name}: ${w.leave.words}`).join('; '); }); console.log('shot', name, '|', s || '(none leaving)'); };
  const stay = async (place) => p.evaluate(async place => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    const want = Math.floor(g.clock/R.DAY)*R.DAY + 11*75; g.clock = want > g.clock ? want : want + R.DAY;
    const party = (g.company && g.company.members || Object.keys(g.heroes)).slice(0, 4);
    g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place, party, carry: [], arrived: g.clock, readyAt: g.clock + 30*R.DAY});
    q.setSpeed(1); q.hud.modal = null; if (place === 'hall') q.hud.open({k: 'hallmap'}); else { q.hud.open({k: 'town', place}); q.zoom(1.2, 'town'); }
    for (let i = 0; i < 240 && (place === 'hall' ? !q.hall.L : true) && (place === 'hall' || !(q.town && q.town.ready && q.hud.arriving == null)); i++) await wait(250); await wait(6000); }, place);
  const go = () => p.evaluate(() => { const q = window.__iq, T = q.guild.realm.trip; T.phase = 'out'; T.readyAt = 0; });
  if (VIEWS.includes('town')){
    await stay('saltmere'); await p.evaluate(() => { const t = window.__iq.town, G = t.L.gate; t.cam = [G[0] - 3, G[1] - 4]; });
    await p.waitForTimeout(800); await shot('town_before'); await go();
    // (shot as each step comes: breaking off, gathering, gathered and waiting, out in file, gone)
    const phase = () => p.evaluate(() => { const t = window.__iq.town, G = (t._leave || [])[0]; return G ? G.phase + (G.phase === 'gather' && G.ready ? '-ready' : '') : 'gone'; });
    await p.waitForTimeout(1500); await shot('town_break'); await p.waitForTimeout(8000); await shot('town_gather');
    for (const [want, n] of [['gather-ready', 'town_wait'], ['out', 'town_out'], ['gone', 'town_gone']]){ for (let k = 0; k < 200 && (await phase()) !== want; k++) await p.waitForTimeout(250); if (n === 'town_out') await p.waitForTimeout(1500); await shot(n); } }
  if (VIEWS.includes('hall')){
    await stay('hall'); await p.evaluate(() => { const h = window.__iq.hall, A = h.leaveA(); h.cam = [A.gate[0] - 3, A.gate[1] - 4]; });
    await p.waitForTimeout(800); await shot('hall_before'); await go();
    for (const [ms, n] of [[1500, 'hall_break'], [6000, 'hall_gather'], [4000, 'hall_out'], [5000, 'hall_gone']]){ await p.waitForTimeout(ms); await shot(n); } }
  await b.close();
})();
