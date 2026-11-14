// Shots for iq-m5-289 (the user's points of 14 Nov), for the eye: the quest book's ways in (the Company's card on the map,
// its town, its camp, under the dungeon's card, the Guild screen's QUESTS tile, HEROES), the dungeon card's master read
// whole (a long name and the longest), the carry-out (a rescue's litters, the Cult's beaten watch carried over shoulders,
// the dungeon's own fall back) and the hero page's INSTINCTS.
// Run: node tools/shots289.cjs <dir> [port] [names,comma,separated]
const { chromium } = require('playwright');
const dir = process.argv[2] || 'docs/shots/ui289', port = process.argv[3] || process.env.PORT || 8765, only = (process.argv[4] || '').split(',').filter(Boolean);
const wait = ms => new Promise(r => setTimeout(r, ms));
const SHOTS = [
  ['quests-map-company', async q => { q.hud.open({k: 'realm', co: true}); }],
  ['quests-map', async q => { q.hud.open({k: 'realm'}); }],
  ['quests-town', async q => { const G = q.guild; q.setSpeed(0); G.realm.trip = {phase: 'home', place: 'town', party: G.company.members.slice(), carry: [], stand: {}, start: G.clock - 3000, arrived: G.clock, restUntil: G.clock + 450, readyAt: G.clock + 450, events: [], mods: {}, why: 'rests at the Drowned Lantern'}; q.hud.tabTo('company'); for (let k = 0; k < 120 && !q.townReady('town'); k++) await wait(500); await wait(2500); }],
  ['quests-guild', async q => { q.hud.open({k: 'guild'}); }],
  ['quests-heroes', async q => { q.hud.open({k: 'roster'}); }],
  ['quests-book', async q => { q.hud.open({k: 'quests'}); }],
  ['dungeon-quests', async q => { q.testRun({seed: 4242, site: 'palewatch'}); q.step(40); q.hud.modal = null; q.hud.toast = null; }],
  ['dungeon-master', async q => { q.testRun({seed: 4242, site: 'millers'}); q.step(40); q.hud.modal = null; q.hud.toast = null; q.run.level = 13; q.run.bossName = 'Ashzul the Bone Lord'; }],
  ['dungeon-master-long', async q => { q.testRun({seed: 4242, site: 'millers'}); q.step(40); q.hud.modal = null; q.hud.toast = null; q.run.level = 34; q.run.bossName = 'Ashzul the Old Bear of the Barrows'; }],
  ['hero-instincts', async q => { q.testRun({seed: 4242, site: 'palewatch'}); q.step(40); q.hud.toast = null; q.hud.open({k: 'hero', id: q.run.heroes[0].id}); }],
  ['carry-fallback', async q => { q.testRun({seed: 4242, site: 'palewatch'}); q.step(120); q.hud.modal = null; q.hud.toast = null; const r = q.run, H = r.heroes; H[1].downed = true; H[1].hp = 0; H[3].downed = true; H[3].hp = 0; H[3].x = H[2].x + 1.2; H[3].y = H[2].y + .4; H[1].x = H[0].x - 1; H[1].y = H[0].y + .6; r.state = 'lost'; r.endT = 99; r.fellBack = true; }],
  ...['village', 'rival'].map(by => ['carry-rescue-' + by, async (q, by) => { const G = q.guild, party = Object.keys(G.heroes).slice(0, 4).map(n => ({name: n, cls: G.heroes[n].cls, lv: G.heroes[n].lv || 1}));
    q.watchBeyond({id: 7700 + by.length, kind: 'rescue', seed: 31, party, lv: 12, grade: 2, won: true, by, byName: by === 'rival' ? 'The Iron Wolves' : null, land: {terrain: 'farm'}, where: 'the Barrow of Ashes', sub: 'Out of the Barrow of Ashes'});
    for (let k = 0; k < 160; k++){ await wait(250); const S = q.sceneRun && q.sceneRun.scene; if (S && S.carrying && S.beats[S.bi] && S.beats[S.bi][0] === 'bear' && q.sceneRun.heroes.some(h => h.borneBy && Math.hypot(h.x - h.px, h.y - h.py) > 0)) { await wait(2500); break; } } }, by]),
  ['carry-cultraid', async q => { const G = q.guild, party = Object.keys(G.heroes).slice(0, 4).map(n => ({name: n, cls: G.heroes[n].cls, lv: Math.max(1, (G.heroes[n].lv || 1) - 6)}));
    q.watchBeyond({id: 7801, kind: 'cultraid', seed: 44, party, lv: 8, grade: 3, won: false, night: false, land: {region: 'vellmarch'}, where: 'Millbrook', sub: 'The watch of Millbrook'});
    for (let k = 0; k < 400; k++){ await wait(250); const S = q.sceneRun && q.sceneRun.scene; if (S && S.carrying && S.phase !== 'fight' && q.sceneRun.heroes.some(h => h.borneBy)) { await wait(3000); break; } } }],
];
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3})).newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${port}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 180000});
  await p.evaluate(() => { const q = window.__iq; q.startTest && q.startTest(); q.guild.realm.welcomed = true; }); await wait(1500);
  await p.evaluate(() => { const q = window.__iq, G = q.guild; for (let i = 0; i < 24*6; i++) q.advance(75); for (const h of Object.values(G.heroes)) h.lv = Math.max(h.lv || 1, 14); });
  for (const [name, fn, arg] of SHOTS){ if (only.length && !only.includes(name)) continue;
    await p.evaluate(n => { const q = window.__iq; q.setSpeed(n === 'quests-town' ? 0 : 1); q.hud.showResult = null; }, name);
    await p.evaluate(`(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (${fn.toString()})(q, ${JSON.stringify(arg ?? null)}); })()`); await wait(900);
    if (/^(dungeon|hero|carry-fallback)/.test(name)) await p.evaluate(() => window.__iq.setSpeed(0));
    await wait(500); await p.screenshot({path: `${dir}/${name}.png`}); console.log('shot', name);
    await p.evaluate(() => { const q = window.__iq; q.setSpeed(1); q.hud.open({k: 'realm'}); }); await wait(300); }
  for (const e of errs.slice(0, 5)) console.log('page error:', e.slice(0, 300));
  await b.close();
})();
