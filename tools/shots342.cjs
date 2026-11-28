// Fights with weight and the grand vault (iq-m5-342): shots at phone size (402 x 874). A fight shot frame by frame across a
// critical blow and a kill (the numbers only for those, the recoil, the slide, the freeze), and the treasure chamber of a
// poor, a middling and a rich guild (the bars, the racks, the pieces on show, the great vault door). Serve the folder first
// (python3 -m http.server <port>).
// Usage: node tools/shots342.cjs <outdir> [prefix] [port] [fight,vault]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/weight342', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19342', ONLY = process.argv[5] ? process.argv[5].split(',') : ['fight', 'vault'];
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'archive', 'chapel', 'trophy', 'yard'];
const setup = (gold, tier, n) => `const g = q.guild, HA = await import('/src/sim/hall.js'), IT = await import('/src/sim/items.js'), RG = await import('/src/sim/rng.js'), R = await import('/src/sim/realm.js');
  for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = Math.min(3, HA.maxTier(id)); g.rooms.vault = ${tier}; g.realm.rank = 'B'; g.project = null;
  const D = 1800; window.__day0 = window.__day0 || (Math.floor(g.clock / D) + 1)*D; g.clock = window.__day0 + 12*D/24; q.advance(1);
  for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } g.realm.welcomed = true; q.hud.catchUp = null;
  const r = RG.rng(342); g.gold = ${gold}; g.stash = []; for (let k = 0; k < ${n}; k++){ const it = IT.makeItem(r, 40, 0, ['leg', 'epi', 'anc', 'rar', 'unc'][k % 5]); it.uid = 'sh' + k; if (k < 2) it.locked = true; g.stash.push(it); }
  g.realm.raids = g.realm.raids || {}; g.realm.raids.after = null; q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(600);
  const L = q.hall.L, ch = L.rooms.chamber, an = L.rooms.ante || ch, AT = window.__at === 'door' ? ((globalThis.__IQ_VAULT && globalThis.__IQ_VAULT.doorAt) ? [globalThis.__IQ_VAULT.doorAt[0] + .5, globalThis.__IQ_VAULT.doorAt[1] + 1.5] : [an.x + 1, an.y + 2]) : [ch.x + ch.w/2, ch.y + ch.h/2]; q.hall.cam = AT; q.zoom(window.__at === 'door' ? 1.5 : 1.1, 'hall'); q.setSpeed(1); await wait(1800); q.setSpeed(0); await wait(500);`;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; q.guild.realm.welcomed = true; });
  const run = js => p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); return await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
  if (ONLY.includes('fight')) for (const [seed, site] of [[4400, 'palewatch'], [4421, 'palewatch']]){
    // a real contract into its first fight, then live at speed 1, watching for a critical blow or a kill
    await run(`q.hud.watchScene = false; q.hud.modal = null; const r = q.testRun({seed: ${seed}, site: '${site}'}); for (let k = 0; k < 60000 && !r.inFight && !r.result; k++) q.step(1); q.hud.modal = null; q.hud.toast = null;
      const v = q.view; if (!v.__w342){ v.__w342 = true; const ing = v.ingest.bind(v); v.ingest = rr => { for (const e of rr.events){ if (e.type === 'dmg' && e.crit) window.__mark = window.__mark || 'crit'; if (e.type === 'die') window.__mark = window.__mark || 'kill'; } return ing(rr); }; }
      window.__mark = null; q.setSpeed(1);`);
    for (let caught = 0; caught < 2; caught++){ let m = null; for (let t = 0; t < 400 && !(m = await p.evaluate(() => window.__mark)); t++) await p.waitForTimeout(25);
      if (!m){ console.log('fight', seed, 'no crit or kill seen'); break; }
      for (let f = 0; f < 8; f++){ await p.screenshot({path: `${OUT}/${PRE}-fight${seed}-${m}${caught}-f${f}.png`}); await p.waitForTimeout(30); }
      console.log('fight', seed, m, 'frames ok'); await p.evaluate(() => { window.__mark = null; }); await p.waitForTimeout(600); }
    await p.evaluate(() => window.__iq.setSpeed(0)); }
  if (ONLY.includes('vault')) for (const [name, gold, tier, n] of [['poor', 120, 2, 3], ['middling', 60000, 3, 12], ['rich', 6e6, 5, 26]]){
    for (const at of ['chamber', 'door']){ if (at === 'door' && name === 'poor') continue; await p.evaluate(a => { window.__at = a; }, at);
      try { await run(setup(gold, tier, n)); await p.screenshot({path: `${OUT}/${PRE}-vault-${name}${at === 'door' ? '-door' : ''}.png`}); console.log('vault', name, at, 'ok', await p.evaluate(() => JSON.stringify(globalThis.__IQ_VAULT))); } catch (e){ console.log('vault', name, 'failed', e.message); } } }
  if (errs.length) console.log('page errors:', errs.slice(0, 5).join(' | '));
  await b.close(); })();
