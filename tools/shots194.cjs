// Screenshots for iq-m5-194 (small agreed follow-ups) at phone size, 402x874: the Long Hunt's frost elk on the game's rig
// (walking, at bay, beside the stag and a person: elk-rig), the
// Frost Giants' Howe's rooms with a giant's furniture and doors (and the same room drawn at a person's size, before), the
// realm feed with its WATCH AGAIN plate and the WATCH AGAIN sheet, the Guild Quarter's ground while its chunks are still
// baking (the plain tone, never a checkerboard).
// Usage: node tools/shots194.cjs <outdir> [port] [only,names] [scale]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots194', PORT = process.argv[3] || process.env.PORT || '19194', ONLY = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',') : null, DSF = +(process.argv[5] || 1);
const clean = `q.run && q.run.events && (q.run.events.length = 0); if (q.view.fx) q.view.fx.length = 0; if (q.view.nums) q.view.nums.length = 0; q.hud.banner = null;`;
const leaderRoom = `run => { const L = run.heroes.find(h => h.alive && !h.downed); if (!L) return -1; return run.d.roomOf[Math.floor(L.y)*run.d.W + Math.floor(L.x)]; }`;
// a Howe room with a giant's furniture, seen and quiet
const HOWE = (giant) => `const GS = (await import('./src/world/rules.js')).GIANT_SCALE, K = new Set(GS.kinds); let got = null;
  for (let seed = 1; seed <= 30 && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    q.testRun({seed: seed*101, site: 'howe', weather: null, pzAvoid: []}); const run = q.run;
    for (let k = 0; k < 3000 && !run.result; k++){ q.step(4); const rm = (${leaderRoom})(run); if (rm < 0 || !run.roomSeen[rm]) continue; const R = run.d.rooms[rm];
      const n = run.d.props.filter(p => K.has(p.type) && run.d.roomOf[Math.floor(p.y)*run.d.W + Math.floor(p.x)] === rm).length;
      if (n >= 4 && !run.foes.some(f => f.alive && f.aware)){ got = rm; break; } } }
  if (got == null) throw new Error('no furnished room found');
  { const run = q.run, rm = run.d.rooms[got]; for (let y = rm.y - 2; y <= rm.y + rm.h + 1; y++) for (let x = rm.x - 2; x <= rm.x + rm.w + 1; x++) if (x >= 0 && y >= 0 && x < run.d.W && y < run.d.H) run.explored[y*run.d.W + x] = 1; run.cam = [rm.cx, rm.cy]; }
  ${giant ? '' : 'GS.k = 1;'} ${clean} q.setSpeed(0); q.zoom(1.1, 'run'); await wait(2600); window.__giantK = GS;`;
const BEYOND = `const B = await import('./src/sim/beyond.js'), g = q.guild, names = Object.keys(g.heroes);
  g.realm.beyond = {n: 0, list: []}; const d = Math.floor(g.clock/(${20*60}));
  const add = (e, ago) => { const x = B.noteBeyond(g, e); x.at = g.clock - ago*3600/72*1; x.day = Math.max(0, x.day - Math.floor(ago/24)); };
  add({kind: 'cultraid', seed: 11, party: B.townWatch(2, 14), lv: 14, grade: 2, won: false, night: true, land: {region: 'vellmarch'}, where: 'Millbrook', sub: 'The watch of Millbrook', line: 'The Ashen Cult raided Millbrook.'}, 70);
  add({kind: 'squad', seed: 12, party: B.snapParty(g, names.slice(0, 3)), lv: 12, grade: 2, fam: 'undead', won: true, land: {terrain: 'farm'}, where: 'Reedmarsh Crypt', sub: 'The Grey Pennants at Reedmarsh Crypt', line: 'The Grey Pennants cleared Reedmarsh Crypt.'}, 50);
  add({kind: 'rescue', seed: 13, party: B.snapParty(g, names.slice(0, 4)), lv: 12, grade: 2, won: true, by: 'village', land: {terrain: 'farm'}, where: 'the Barrow of Ashes', sub: 'Out of the Barrow of Ashes', line: 'Bearers from Millbrook carried the Company out of the Barrow of Ashes.'}, 30);
  add({kind: 'squad', seed: 14, party: B.snapParty(g, names.slice(0, 3)), lv: 12, grade: 2, fam: 'beast', won: false, land: {terrain: 'wood'}, where: 'Hob\\'s Hollow', sub: 'The Grey Pennants at Hob\\'s Hollow', line: 'The Grey Pennants fell back from Hob\\'s Hollow.'}, 2);`;
const SHOTS = [
  ['howe-room', HOWE(true)],
  ['howe-room-before', HOWE(false)],
  ['feed-watch', `${BEYOND} q.hud.open({k: 'realm'}); await wait(300); q.hud.open({k: 'feed'}); await wait(900);`],
  ['watch-again', `${BEYOND} q.hud.open({k: 'realm'}); await wait(300); q.hud.open({k: 'feed'}); q.hud.open({k: 'beyond', prev: {k: 'feed'}}); await wait(900);`],
  ['quarter-ground-baking', `const GR = await import('./src/view/ground.js'); q.hud.open({k: 'hallmap'}); await wait(600); GR.GROUND.budget = 0; GR.GROUND.first = 0; GR.GROUND.cvPx = 1; GR.GROUND.bufPx = 1; q.zoom(.8, 'hall'); await wait(1500);`],
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: DSF, hasTouch: true, isMobile: true});
  // the frost elk on the game's own rig: walking, at bay (attacking), and beside a person for its size (tools/rigstrip.html)
  if (!ONLY || ONLY.includes('elk-rig')){ const p = await c.newPage(), set = [{layers: ['mq_beast_elk'], pose: 'walk', n: 6}, {layers: ['mq_beast_elk'], pose: 'attack', n: 6}, {layers: ['mq_fey_stag'], pose: 'walk', n: 6}, {cls: 'knight', pose: 'idle', n: 6}];
    await p.goto(`http://localhost:${PORT}/tools/rigstrip.html?s=elk#` + encodeURIComponent(JSON.stringify(set))); await p.waitForTimeout(3000); await (await p.$('#out')).screenshot({path: `${OUT}/elk-rig.png`}); console.log('elk-rig ok'); await p.close(); }
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1200);
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
    await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
      q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
      for (const h of Object.values(q.guild.heroes)) h.lv = Math.max(h.lv || 1, 80); });
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); }
    if (errs.length) console.log('  page errors:', [...new Set(errs)].slice(0, 6));
    await p.close(); }
  await b.close();
})();
