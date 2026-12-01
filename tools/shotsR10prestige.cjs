// R10 U8: the Unending's prestige on the guild's own places: the great hall's spire (zoomed out, whole), the Roots' violet
// well-head in the square, the realm map's hall icon with its spire, the banner designer's marks, a hero page's titles.
// Usage: node tools/shotsR10prestige.cjs <outdir> [prefix] [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsR10', PRE = process.argv[3] || 'pre', PORT = process.argv[4] || process.env.PORT || '19399';
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; if (q.startTest) q.startTest(null); }); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq, g = q.guild, EG = await import('/src/sim/endgame.js'), FS = await import('/src/sim/finale.js'), U = await import('/src/sim/unending.js'), H = await import('/src/sim/hall.js'), R = await import('/src/sim/realm.js'), LV = await import('/src/sim/livery.js');
    q.hud.catchUp = null; g.realm.welcomed = true; g.realm.rank = 'S'; const E = EG.fixEnd(g); for (const [k] of EG.NEEDS) E.met[k] = 1; E.done = 1; FS.finaleSnap(g, {name: g.name}); FS.finaleSeen(g);
    g.clock = Math.max(g.clock || 0, 4*1200 + 1200*.5); U.unendingDay(g); q.setSpeed(0);
    for (const s of R.SITES) g.realm.sites[s.id] = Object.assign(g.realm.sites[s.id] || {clears: 1, visits: 1, last: null, quietUntil: 0, grown: 0}, {state: 'charted'});
    for (const k of Object.keys(H.ROOMS)) g.rooms[k] = H.maxTier ? H.maxTier(k) : 5;
    const UR = U.fixUnending(g).records; UR.spire.you = {floor: 52, run: 20, day: 2, name: g.name}; UR.roots.you = {floor: 14, run: 14, day: 2, name: g.name};
    const n = (g.company.members || [])[1]; if (n) g.heroes[n].tower = {spire: 52, roots: 14}; LV.setMark(g, 'star', true); LV.setMark(g, 'knot', true); });
  const shot = async (name, js, ms) => { await p.evaluate(js); await p.waitForTimeout(ms || 2500); await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name + ' ok'); };
  const hall = (room, z) => `(async () => { const q = window.__iq; q.hud.modal = null; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 500)); const r = '${room}' === 'well' ? (await import('/src/sim/hallgrid.js')).memorialPlot() : q.hall.L.rooms['${room}']; const x = '${room}' === 'well' ? r.x - 5 : r.x + r.w/2, y = '${room}' === 'well' ? r.y - 4 : r.y + (r.h || 3)/2; q.hall.cam = [x, y]; q.zoom(${z}, 'hall'); q.setSpeed(1); setTimeout(() => q.setSpeed(0), 2000); })()`;
  await shot('spire', hall('great', .5), 4500);
  await shot('well', hall('well', 1.6), 4500);
  await shot('icon', `(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); q.hud.modal = null; q.hud.tabTo && q.hud.tabTo('map'); await new Promise(r => setTimeout(r, 400)); if (q.realm){ q.realm.cam = [R.HALL.x - 10, R.HALL.y]; q.realm.zoom = 4; } })()`, 3000);
  await shot('banner', `(() => { const q = window.__iq; q.hud.modal = {k: 'banner'}; })()`, 1200);
  await shot('hero', `(() => { const q = window.__iq, n = (q.guild.company.members || [])[1]; q.hud.modal = {k: 'ghero', name: n}; })()`, 1200);
  if (errs.length) console.log('ERRORS\n' + errs.slice(0, 8).join('\n')); else console.log('shots ok'); await b.close();
})();
