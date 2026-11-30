// Shots for iq-m5-353 (helper B): the forge's PHOENIX DOWN on MAKE, a chest piece's ASH-FEATHER LINING on WORK, Brann's
// weapon's card with the Phoenix Ember, Brann in a fight with the Ember ready and risen, an explorable sight's fight
// (the Ruin of Wyke Hall), the three new sights on the realm map, and a socketed piece's card after it was replaced.
// node tools/shots353.cjs <dir> <port> [phones]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || 'docs/shots/fix353', PORT = process.argv[3] || '19353';
const ALL = [['16pro', 402, 874]], PHONES = process.argv[4] ? ALL.filter(p => process.argv[4].split(',').includes(p[0])) : ALL;
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  for (const [ph, W, H] of PHONES){ const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    const setup = await p.evaluate(async () => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
      const q = window.__iq, G = q.guild, R = G.realm, I = await import('/src/sim/items.js'), RN = await import('/src/sim/rng.js'), F = await import('/src/sim/forge.js'), r = RN.rng(353);
      q.setSpeed(0); R.welcomed = true; R.seatAsk = null; R.campAsk = null; R.rank = 'C'; R.renown = 16000; G.gold = 48000; Object.assign(G.rooms, {forge: 3});
      G.materials = Object.assign(G.materials || {}, {scrap: 64, dust: 41, essence: 12, ember: 5, down: 9});
      for (const n of G.company.members){ const h = G.heroes[n]; h.lv = 30; for (const s of ['weapon', 'chest']){ const it = I.makeItem(r, 30, 0, 'leg', {slot: s, kind: s === 'weapon' ? (h.cls === 'paladin' ? 'sword' : null) : null}); it.uid = 'i' + (G.nextItem++); it.sockets = [null, null]; h.gear[s] = it; } }
      F.fixForge(G); G.gems = [{id: 'gE', k: 'phoenix', t: 2}, {id: 'g2', k: 'ruby', t: 2}];
      const bw = G.heroes.Brann.gear.weapon; F.setGem(G, bw, G.gems[0]); F.setGem(G, bw, G.gems[0]);
      G.heroes.Brann.gear.chest.lining = 'ash';
      // a replaced piece's card: its gems moved on
      const K = await import('/src/sim/gemkeep.js'), old = I.makeItem(r, 28, 0, 'epi', {slot: 'weapon'}); old.sockets = [{k: 'ruby', t: 1}, {k: 'emerald', t: 2}]; const nu = Object.assign({}, old, {sockets: [null], uid: 'zz'}); K.moveGems(old, nu); old.uid = 'i' + (G.nextItem++); G.stash.push(old); window.__old = old;
      return {brann: !!bw.sockets.find(z => z && z.k === 'phoenix')}; });
    console.log(ph, JSON.stringify(setup));
    const shot = async (name, js, wait) => { await p.evaluate(js); await p.waitForTimeout(wait || 1100); await p.screenshot({path: path.join(DIR, `${name}-${ph}.png`)}); };
    const reset = `const q = window.__iq; q.hud.modal = null; q.hud.sel = null; q.hud.cardOpen = null; q.hud.tipOpen = null; q.hud.note = null;`;
    await shot('forge-make-down', `(() => { ${reset} q.hud.open({k: 'forge', back: 'hallmap', tab: 'make'}); const m = q.hud.modal; m.pg = m.pg || {}; m.pg.forge_make = 9; })()`);
    await shot('forge-lining', `(async () => { ${reset} const GL = await import('/src/view/gearlists.js'), G = q.guild, it = G.heroes[G.company.members[1]].gear.chest; q.hud.open({k: 'forge', back: 'hallmap', tab: 'work'}); q.hud.sel = GL.pieceKey ? GL.pieceKey({it, who: G.company.members[1]}) : null; q.hud.modal.fj = 'line'; })()`);
    await shot('card-ember', `(() => { ${reset} const G = q.guild; q.hud.cardOpen = {it: G.heroes.Brann.gear.weapon, where: 'worn', who: 'Brann'}; })()`);
    await shot('card-moved', `(() => { ${reset} q.hud.cardOpen = {it: window.__old, where: 'stash', who: null}; })()`);
    await shot('fight-ember', `(async () => { ${reset} q.testRun({site: 'palewatch'}); })()`, 9000);
    await shot('fight-risen', `(() => { const run = window.__iq.run; if (run){ const b = run.heroes.find(h => h.name === 'Brann'); if (b){ b.phxRose = true; b.phxAt = run.t; } } })()`, 700);
    await shot('scene-wykehall', `(async () => { ${reset} await q.testScene('explore_manor', 1); })()`, 6000);
    await shot('realm-sights', `(() => { ${reset} q.hud.tabTo && q.hud.tabTo('map'); const M = q.realmMap; if (M && M.glide) M.glide(1389, 1783, 2); })()`, 2500);
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:', errs.slice(0, 5).join(' | ')); else console.log('shots taken, no page errors');
})();
