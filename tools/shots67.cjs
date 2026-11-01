// Screenshots for iq-m5-067 (a fuller world) at phone size, 402x874 at 3x: each new dungeon setting on its floor, a
// party of another guild met inside a dungeon, a WATCH scene of something beyond the dungeon, the hero page with the
// Company's pack. Usage: node tools/shots67.cjs <outdir> [port] [only,names]   (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots67', PORT = process.argv[3] || '8802', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const RUN = (site, ticks, zoom, extra) => `q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
  const S = (await import('/src/sim/realm.js')).siteById('${site}'); for (const h of Object.values(q.guild.heroes)) h.lv = S.level;
  q.testRun({seed: 4242, site: '${site}', weather: null, pzAvoid: []}); const run = q.run; q.guild.clock = Math.floor(q.guild.clock/1800)*1800 + 1800*12/24;
  for (let k = 0; k < ${ticks} && !run.result; k++){ q.step(4); if (run.inFight && k > ${Math.round(ticks*.5)}) break; }
  ${extra || ''} q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(4500);`;
const SHOTS = [
  ['ref-crypt', RUN('gallows', 300, 1.1)], ['ref-crypt7', RUN('kingsgrave', 300, 1.1)], ['set-fort', RUN('brackley', 300, 1.1)], ['set-quarry', RUN('gorsedown', 300, 1.1)], ['set-feyhall', RUN('hobhollow', 300, 1.1)], ['set-temple', RUN('wendel', 300, 1.1)],
  ['set-wreck', RUN('merrow', 300, 1.1)], ['set-sewer', RUN('sinks', 300, 1.1)], ['set-mine', RUN('coldiron', 300, 1.1)], ['set-forge', RUN('emberforge', 300, 1.1)], ['set-forge-noair', `const SL = await import('/src/view/settinglook.js'); SL.AIR.forge = null; ` + RUN('emberforge', 300, 1.1)],
  ['set-giant', RUN('giantsbarrow', 300, 1.1)], ['set-frost', RUN('rimevault', 300, 1.1)],
  ['meet-rival', `q.hud.modal = null; q.guild.realm.trip = null; let got = null; const R = await import('/src/sim/realm.js');
    for (let seed = 1; seed < 60 && !got; seed++){ q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = 30; }
      q.testRun({seed: seed*131, site: 'ravenscar', weather: null, pzAvoid: [], meet: {kind: 'trade', who: 'rival', name: 'The Silver Keys', cols: ['#c8c8d8', '#3a4a8a'], n: 3, lv: 30, floor: 0, temper: 'trader'}}); const run = q.run;
      for (let k = 0; k < 3000 && !run.result; k++){ q.step(4); const M = run.meet; if (M && M.met && run.strangers.some(s => s.alive) && run.t - M.metT > 1.2){ got = seed; break; } } }
    if (!got) throw new Error('no meeting'); const s = q.run.strangers.find(z => z.alive); q.run.cam = [s.x, s.y]; q.hud.modal = null; q.setSpeed(0); q.zoom(1.5, 'run'); await wait(4500);`],
  ['meet-turn', `q.hud.modal = null; q.guild.realm.trip = null; let got = null;
    for (let seed = 1; seed < 60 && !got; seed++){ q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = 30; }
      q.testRun({seed: seed*137, site: 'ravenscar', weather: null, pzAvoid: [], meet: {kind: 'turn', who: 'hunter', name: 'Corvin Ash', n: 2, lv: 30, floor: 0, temper: 'cutthroat'}}); const run = q.run;
      for (let k = 0; k < 3000 && !run.result; k++){ q.step(4); const M = run.meet; if (M && M.turned && run.inFight && run.t - M.metT > 2){ got = seed; break; } } }
    if (!got) throw new Error('no fight'); q.hud.modal = null; q.setSpeed(0); q.zoom(1.5, 'run'); await wait(4500);`],
  ['watch-beyond', `const g = q.guild, W = await import('/src/sim/beyond.js'); q.hud.modal = null; const hs = Object.keys(g.heroes).slice(0, 4); const e = W.noteBeyond(g, {kind: 'squad', seed: 77, party: W.snapParty(g, hs), lv: 30, grade: 4, fam: 'drowned', won: true, land: {terrain: 'marsh'}, where: 'The Saltmere Sumps', sub: 'A squad at The Saltmere Sumps', line: 'test'}); q.hud.open({k: 'realm'}); await wait(800); q.watchBeyond(e); await wait(1500); for (let k = 0; k < 30; k++){ q.advance(2); await wait(60); } q.setSpeed(0); await wait(1200);`],
  ['hero-pack', `const g = q.guild, P = await import('/src/sim/pack.js'), I = await import('/src/sim/items.js'), Cu = await import('/src/sim/curios.js'); const pk = P.fixPack(g); const r = (await import('/src/sim/rng.js')).rng(5); for (let k = 0; k < 5; k++) pk.items.push(I.makeItem(r, 20, 1, ['rar', 'epi', 'leg', 'unc', 'com'][k])); const cu = Object.keys(Cu.CURIOS)[3]; pk.items.push(Object.assign({kind: 'curio', id: cu}, Cu.CURIOS[cu])); pk.gems.push({gem: {k: 'ruby', t: 1}}, {gem: {k: 'onyx', t: 0, fam: 'undead'}}); pk.relics.push({id: Object.keys((await import('/src/sim/relics.js')).RELICS)[2], from: 'test'});
    q.hud.modal = null; const n = Object.keys(g.heroes)[0]; q.hud.open({k: 'ghero', name: n}); await wait(1400);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForFunction(() => window.__iq, null, {timeout: 120000}); await p.waitForTimeout(1500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; const R = await import('/src/sim/realm.js');
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
