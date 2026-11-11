// Screenshots for iq-m5-217 (the equipment spec's G5: item sets) at phone size, 402x874 at 3x: a set piece's card with the
// set's block (two of the Oathbound worn by the paladin: the pieces lit, the two-piece bonus lit, the four-piece dim),
// a whole set's card, the forge's SETS tab with seals, the quest book with a set's quest, and a fight with every hero in
// a whole set (the trims on the heroes, a set power going off).
// Usage: node tools/shots217.cjs <outdir> [prefix] [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots217', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8793', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const HOME = `{ let k = 0; while (q.run && !q.run.result && k++ < 400) q.step(400); const T = q.guild.realm.trip; if (T){ T.phase = 'home'; T.place = 'hall'; } q.hud.showResult = null; q.hud.cardOpen = null; q.hud.tipOpen = null; }`;
const DRESS = `const g = q.guild, I = await import('/src/sim/items.js'), Rg = await import('/src/sim/rng.js'), S = await import('/src/sim/sets.js'), r = Rg.rng(217);
  const want = {paladin: 'oath', ranger: 'rime', mage: 'fen', berserker: 'cinder', knight: 'oath', rogue: 'cinder', cleric: 'dawn', warlock: 'fen', bard: 'rime'};
  for (const n of Object.keys(g.heroes).slice(0, 4)){ const h = g.heroes[n]; h.lv = Math.max(h.lv || 1, 40); h.injuredUntil = 0; if (!h.gear || !h.gear.weapon) h.gear = Object.assign(I.starterKit(r, h.cls, h.lv), h.gear || {});
    const id = want[h.cls] || 'way', np = (globalThis.__SETN || {})[h.cls] ?? 4; for (let p = 0; p < np; p++){ const it = I.makeSetPiece(r, h.lv, 0, id, p); h.gear[I.slotFor(h, it)] = it; S.noteFound(g, id, p, it.name); } h._lk = null; }
  S.fixSets(g).seals.oath = 3; S.fixSets(g).seals.cinder = 4; g.rooms = Object.assign({}, g.rooms, {forge: 2}); g.materials = Object.assign(g.materials || {}, {ember: 3});
  const sp = I.makeSetPiece(r, 40, 0, 'way', 2); sp.uid = 'i' + (g.nextItem++); g.stash.push(sp); S.noteFound(g, 'way', 2, sp.name);`;
const SHOTS = [
  ['card-two', `${HOME} globalThis.__SETN = {paladin: 2}; ${DRESS} const n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'paladin'), h = g.heroes[n], it = Object.values(h.gear).find(z => z && z.set); q.hud.modal = null; q.hud.tip({item: it, who: n}); await wait(700);`],
  ['card-whole', `const g = q.guild, n = Object.keys(g.heroes).find(k => g.heroes[k].cls === 'ranger'), h = g.heroes[n], it = Object.values(h.gear).find(z => z && z.set && z.slot === 'helm') || Object.values(h.gear).find(z => z && z.set); q.hud.tip({item: it, who: n}); await wait(700);`],
  ['card-stash', `const g = q.guild, it = g.stash.find(z => z.set); q.hud.tip({item: it}); await wait(700);`],
  ['forge-sets', `q.hud.cardOpen = null; q.hud.tipOpen = null; q.hud.modal = null; q.hud.open({k: 'forge', tab: 'sets'}); await wait(700);`],
  ['quests', `q.hud.modal = null; q.hud.open({k: 'quests'}); await wait(700);`],
  ['fight-sets', `${HOME} globalThis.__SETN = {}; ${DRESS} q.hud.cardOpen = null; q.hud.modal = null; q.hud.welcome = null; { const T = g.realm.trip || (g.realm.trip = {}); T.phase = 'home'; T.place = 'hall'; T.party = Object.keys(g.heroes).slice(0, 4); } const run = q.testRun({seed: 217, site: 'palewatch'}); q.setSpeed(0); if (!run) return;
    let k = 0; while (k++ < 300 && !run.result) q.step(1); q.zoom(3, 'run'); await wait(900);`],
  ['fight-sets2', `const run = q.run; let k = 0; q.view.fx = []; while (k++ < 6000 && run && !run.result){ q.step(1); if ((q.view.fx || []).some(f => f.k === 'pw')) break; } await wait(300);`]
];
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
    try { const info = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); try { await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); } catch (e) { throw new Error(String(e.stack)); }
        return q.view && q.view.fx ? (q.view.fx || []).filter(f => f.k === 'pw').map(f => f.look).join(',') + ' / ' + (q.view.nums || []).filter(n => n.col === '#f39a48').map(n => n.n).join(',') : ''; }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok', name.startsWith('fight') ? info : ''); }
    catch (e){ console.log(name, 'error', String(e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10).map(e => e.split('\n').slice(0, 3).join(' | ')));
  await b.close();
})();
