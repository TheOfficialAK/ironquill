// Screenshots for iq-m5-063 (gear in your hands, and care for the hurt) at phone size, 402x874 at 3x: a hero's slot
// list, give and swap, the heroes in each armour band close up (gloves and boots), Raise the Fallen mid-fight, a friendly
// telegraph, a bandaged hero's line, the Charter's GEAR switch, a ranger kiting (and how often the ranged stand within
// two paces of a melee foe: printed, the same fights before and after).
// Usage: node tools/shots63.cjs <outdir> [prefix] [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots63', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8872', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
// a guild with gear to choose from: the founders at the hall, a few pieces in the stash, the cleric at level 20
const SETUP = `const g = q.guild, I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), r = R.rng(631);
  { let k = 0; while (q.run && !q.run.result && k++ < 400) q.step(400); const T = g.realm.trip; if (T){ T.phase = 'home'; T.place = 'hall'; } q.hud.showResult = null; }      // the Company home at the hall, where the stash is
  const names = Object.keys(g.heroes), byCls = c => names.find(n => g.heroes[n].cls === c);
  for (const n of names){ const h = g.heroes[n]; h.lv = Math.max(h.lv || 1, 22); h.injuredUntil = 0; }
  for (const [slot, kind, rar, cls] of [['weapon', 'sword', 'rar', 'knight'], ['weapon', 'axe', 'epi', 'knight'], ['chest', 'plate', 'unc', 'knight'], ['helm', 'plate', 'rar', 'knight'], ['gloves', 'leather', 'rar', 'ranger'], ['boots', 'cloth', 'epi', 'cleric']]){
    const it = I.makeItem(r, 22, 0, rar, {slot, kind}); it.uid = 'i' + (g.nextItem++); g.stash.push(it); }
  names.forEach((n, i) => { const it = I.makeItem(r, 22, 0, ['unc', 'rar', 'epi', 'rar'][i % 4], {slot: 'amulet', kind: 'amulet'}); it.uid = 'i' + (g.nextItem++); g.heroes[n].gear.amulet = it; });
  return {knight: byCls('knight'), ranger: byCls('ranger'), mage: byCls('mage'), cleric: byCls('cleric')};`;
// the run's heroes dressed in the three bands (and a legendary set), stood in a row
const BANDS = `const run = q.run, I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), r = R.rng(77);
  const AK = {knight: 'plate', ranger: 'leather', mage: 'cloth', cleric: 'cloth'}, B = [[150, 'unc'], [300, 'rar'], [560, 'epi'], [620, 'leg']];
  run.heroes.forEach((h, i) => { const [p, rar] = B[i % 4]; for (const slot of ['helm', 'chest', 'gloves', 'boots']){ const it = I.makeItem(r, 30, 0, rar === 'leg' ? 'epi' : rar, {slot, kind: AK[h.cls]}); it.power = p; it.rar = rar; h.gear[slot] = it; } h._lk = null; });
  const c = run.heroes[0]; run.heroes.forEach((h, i) => { h.x = c.x + (i - 1.5)*1.8; h.y = c.y - (i - 1.5)*1.8; h.px = h.x; h.py = h.y; h.path = null; });`;
const SHOTS = [
  ['slot-list', `const N = await (async () => { ${SETUP} })(); q.hud.modal = null; q.hud.open({k: 'ghero', name: N.knight}); await wait(300); q.hud.modal.pop = {k: 'slot', id: 'weapon'}; q.hud.modal.slot = 'weapon'; await wait(500);`],
  ['give-swap', `const g = q.guild, n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'cleric'); q.hud.showResult = null; q.hud.modal = null; q.hud.open({k: 'ghero', name: n}); await wait(300); q.hud.modal.pop = {k: 'slot', id: 'amulet', sub: 'swap'}; await wait(500);`],
  ['stash-keep', `q.hud.modal = null; q.hud.open({k: 'stash', page: 0}); const it = q.guild.stash.find(z => z.slot === 'gloves') || q.guild.stash[0]; if (it){ q.hud.sel = it.uid; q.hud.keepMode = it.uid; } await wait(500);`],
  ['care-svc', `const g = q.guild, T = g.realm.trip; T.phase = 'home'; T.place = 'saltmere'; g.gold = Math.max(g.gold, 500); q.hud.sel = null; q.hud.keepMode = null; q.hud.modal = null; q.hud.open({k: 'svc', place: 'saltmere', svc: 'apothecary', via: 'person'}); await wait(500);`],
  ['charter-gear', `q.hud.modal = null; q.hud.open({k: 'guild', tab: 'charter'}); await wait(500);`],
  ['bands', `q.hud.modal = null; q.testRun({seed: 11, site: 'palewatch'}); q.setSpeed(0); ${BANDS} q.zoom(3, 'run'); await wait(1200);`],
  ['bands-page', `const g = q.guild, n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'knight'), I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'), r = R.rng(5);
    for (const slot of ['helm', 'chest', 'gloves', 'boots']){ const it = I.makeItem(r, 30, 0, 'epi', {slot, kind: 'plate'}); it.power = 560; g.heroes[n].gear[slot] = it; }
    q.hud.modal = null; q.hud.open({k: 'ghero', name: n}); await wait(600);`],
  ['revive', `const g = q.guild, cl = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'cleric'); g.heroes[cl].lv = 24; g.heroes[cl].loadout = ['c_rise', 'c_mend']; g.heroes[cl].loadoutSet = true;
    q.hud.modal = null; const run = q.testRun({seed: 23, site: 'palewatch', weather: null}); q.setSpeed(0); let done = false, downed = false;
    for (let k = 0; k < 20000 && !done && !run.result; k++){ q.step(1); const c = run.heroes.find(h => h.cls === 'cleric'), near = run.foes.some(f => f.alive && Math.hypot(f.x - c.x, f.y - c.y) < 6);
      if (!downed && near){ const v = run.heroes.find(h => h !== c && !h.downed && Math.hypot(h.x - c.x, h.y - c.y) < 5); if (v){ v.hp = 0; v.downed = true; downed = true; } }
      if (c.revived) done = true; }
    console.log('revive', done); q.zoom(2.2, 'run'); await wait(380);`],
  ['telegraph', `q.hud.modal = null; const run = q.testRun({seed: 41, site: 'palewatch'}); q.setSpeed(0); const T = await import('/src/view/skillfx.js'); let hit = null;
    for (let k = 0; k < 30000 && !hit && !run.result; k++){ const n0 = run.events.length; q.step(1); hit = run.events.slice(n0).find(e => e.type === 'skill' && T.teleOf(e.sid)); }
    console.log('telegraph', hit && hit.sid); q.zoom(2, 'run'); await wait(160);`],
  ['bandaged', `const g = q.guild, C = await import('/src/sim/care.js'), CO = await import('/src/sim/company.js'); if (q.run && !q.run.result) for (let k = 0; k < 400 && !q.run.result; k++) q.step(400); q.advance(3);
    q.hud.showResult = null; const T = g.realm.trip; T.phase = 'home'; T.place = 'town'; const n = (T.party || []).find(m => !g.heroes[m].graveUntil || g.heroes[m].graveUntil < g.clock);
    const h = g.heroes[n]; h.care = null; h.injuredUntil = g.clock + 10*75; const K = C.fixCare(g); K.dress = 3; K.draught = 1; C.careHour(g);
    q.hud.modal = null; q.hud.open({k: 'roster'}); await wait(600);`],
  ['kite', `q.hud.modal = null; const run = q.testRun({seed: 52, site: 'palewatch'}); q.setSpeed(0); let t = 0;
    for (let k = 0; k < 40000 && !run.result; k++){ q.step(1); const rg = run.heroes.find(h => h.cls === 'ranger' && !h.downed), f = rg && run.foes.filter(f => f.alive && f.aware).length > 2; if (f && ++t > 120) break; }
    q.zoom(1.6, 'run'); await wait(500);`]];
// how close the ranged stand to melee foes: the share of fighting time a ranger or mage is within two paces of one
const KITE = `const out = []; const H = await import('/src/sim/run.js');
  for (const [seed, site] of [[52, 'palewatch'], [61, 'sexton'], [73, 'orra'], [88, 'palewatch'], [94, 'bell']]){ let near = 0, fight = 0; const run = q.testRun({seed, site}); q.setSpeed(0);
    for (let k = 0; k < 60000 && !run.result; k++){ q.step(1); for (const h of run.heroes){ if (h.downed || (h.cls !== 'ranger' && h.cls !== 'mage')) continue; const fo = run.foes.filter(f => f.alive && f.aware && f.kind !== 'cage');
      if (!fo.length) continue; fight++; if (fo.some(f => !((f.k || {}).proj) && Math.hypot(f.x - h.x, f.y - h.y) < 2)) near++; } }
    out.push({seed, site, won: run.result && run.result.won, near: +(near/Math.max(1, fight)).toFixed(3)}); }
  return out;`;
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); else if (/^(revive|telegraph)/.test(m.text())) console.log('  ' + m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e).split('\n')[0]); } }
  if (!ONLY || ONLY.includes('kitecount')){ try { const k = await p.evaluate(async js => { const q = window.__iq; return await (new Function('q', 'return (async () => {' + js + '})()'))(q); }, KITE); console.log('kite (share of fighting time the ranged stand within 2 paces of a melee foe):', JSON.stringify(k)); } catch (e){ console.log('kitecount error', String(e).split('\n')[0]); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
