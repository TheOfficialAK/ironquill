// Screenshots for iq-m5-158 (the equipment spec's G1 and G4: the item card, weapons that differ, the loot moment and
// THE HAUL) at phone size, 402x874 at 3x: the card on a hero's slot, the card open over the hall with its two tabs, the
// frames by rarity, pieces lying on a dungeon's floor under their beams with plates and a call, a lying piece's card,
// THE HAUL at a contract's end, and Since you left's haul folded under a contract.
// Usage: node tools/shotsG1.cjs <outdir> [prefix] [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shotsG1', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8791', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const HOME = `{ let k = 0; while (q.run && !q.run.result && k++ < 400) q.step(400); const T = q.guild.realm.trip; if (T){ T.phase = 'home'; T.place = 'hall'; } q.hud.showResult = null; q.hud.cardOpen = null; q.hud.tipOpen = null; }`;
const STASH = `const g = q.guild, I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), r = R.rng(151);
  for (const n of Object.keys(g.heroes)){ const h = g.heroes[n]; h.lv = Math.max(h.lv || 1, 30); h.injuredUntil = 0; }
  g.stash = g.stash.filter(z => z.slot !== 'weapon');
  for (const [slot, kind, rar, base] of [['weapon', 'mace', 'epi', 'Flail'], ['weapon', 'axe', 'rar', 'War Axe'], ['weapon', 'bow', 'rar', 'Recurve'], ['weapon', 'axe', 'leg', null], ['weapon', 'sword', 'anc', null], ['chest', 'plate', 'epi', null]]){
    const it = I.makeItem(r, 30, 2, rar, {slot, kind}); if (base){ it.base = base; it.name = it.name.replace(/(Longsword|Broadsword|Arming Sword|War Axe|Bearded Axe|Mace|Flail|Longbow|Hunting Bow|Recurve)/, base); } it.uid = 'i' + (g.nextItem++); if (rar === 'epi' && slot === 'weapon') it.sockets = [{k: 'ruby', t: 1}, null]; if (rar === 'anc') it.temper = 2; g.stash.push(it); }`;
const SHOTS = [
  ['card-slot', `${HOME} ${STASH} const n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'paladin'); q.hud.modal = null; q.hud.open({k: 'ghero', name: n}); await wait(300); q.hud.modal.pop = {k: 'slot', id: 'weapon'}; q.hud.modal.slot = 'weapon'; await wait(600);`],
  ['card-open', `const g = q.guild, it = g.stash.find(z => z.rar === 'epi' && z.slot === 'weapon'), n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'paladin'); q.hud.modal = null; q.hud.open({k: 'stash', page: 0}); await wait(200); q.hud.tip({item: it, who: n}); await wait(600);`],
  ['card-worn', `q.hud.cardOpen.tab = 'worn'; await wait(500);`],
  ['card-p2', `q.hud.cardOpen.tab = null; q.hud.cardOpen.pg = 1; await wait(500);`],
  ['card-anc', `const g = q.guild, it = g.stash.find(z => z.rar === 'anc'); q.hud.tip({item: it}); await wait(600);`],
  ['card-leg', `const g = q.guild, it = g.stash.find(z => z.rar === 'leg'); q.hud.tip({item: it}); await wait(600);`],
  ['card-rar', `const g = q.guild, it = g.stash.find(z => z.rar === 'rar' && z.kind === 'bow'); q.hud.tip({item: it}); await wait(600);`],
  ['card-armour', `const g = q.guild, it = g.stash.find(z => z.slot === 'chest'); q.hud.tip({item: it}); await wait(600);`],
  ['floor', `q.hud.cardOpen = null; q.hud.modal = null; const run = q.testRun({seed: 11, site: 'palewatch'}); q.setSpeed(0); for (let k = 0; k < 60; k++) q.step(1); for (const f of run.foes) { f.alive = false; f.aware = false; f.hp = 0; } run.foes = []; for (let k = 0; k < 40; k++) q.step(1); const I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), r = R.rng(9), L = run.heroes[0];
    const P = [[1.6, -1.2, 'rar'], [-1.4, 1.6, 'epi'], [2.4, 1.4, 'leg'], [-.2, 2.8, 'anc']]; let id = 900;
    for (const [dx, dy, rar] of P){ const it = I.makeItem(r, run.level, 1, rar); it.id = id++; it.x = L.x + dx; it.y = L.y + dy; it.taken = false; run.drops.push(it); }
    q.zoom(2.4, 'run'); await wait(500);`],
  ['floor-call', `const run = q.run, I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), L = run.heroes[0], it = I.makeItem(R.rng(4), run.level, 1, 'anc'); it.id = 990; it.x = L.x + 1.2; it.y = L.y + .4; it.taken = false; run.drops.push(it); q.view && (q.view.calls = []); await wait(100); const V = q.views && q.views.run || q.view; if (V && V.calls) for (const c of V.calls) c.t0 -= .5; await wait(200);`],
  ['floor-card', `const run = q.run, it = run.drops.find(d => d.rar === 'epi'); q.hud.tip({item: it, where: 'floor'}); await wait(500);`],
  ['haul', `q.hud.cardOpen = null; const run = q.testRun({seed: 23, site: 'palewatch'}); run.drops = []; for (let k = 0; k < 400 && !run.result; k++) q.step(400); await wait(2500); q.zoom(1, 'run'); await wait(400);`],
  ['haul-card', `const R = q.run.result, h = (R.haul || [])[0]; if (h) q.hud.tip({item: h.it, who: h.who, where: 'haul'}); await wait(500);`],
  ['away-haul', `q.hud.cardOpen = null; q.hud.showResult = null; ${HOME} q.away(6*3600); await wait(4000); for (let k = 0; k < 40 && q.hud.catchUp; k++) await wait(500); const Rp = q.guild.realm.report; const i = Rp ? Rp.log.findIndex(e => (e.haul || []).length) : -1; q.hud.awayHaul = i; q.hud.modal = null; q.hud.open({k: 'awaycompany'}); await wait(600);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e).split('\n')[0]); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10).map(e => e.split('\n').slice(0, 3).join(' | ')));
  await b.close();
})();
