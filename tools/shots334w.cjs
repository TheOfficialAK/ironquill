// BUILD and YOUR BUILD QUEUE in the shared pattern (iq-m5-334w): the HALL tab's BUILD sheet with a room going up (its
// stage, its objectives), with nothing going up (what can be started now), and the queue's own sheet, with a guild some
// weeks in at rank C: rooms at every tier, lodgings open, a queue of five.
// node tools/shots334w.cjs <dir> <port> [prefix] [phones]   (run against origin/main with the prefix "before")
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || 'shots', PORT = process.argv[3] || '19337', PRE = process.argv[4] || '';
const ALL = [['16pro', 402, 874], ['17promax', 440, 956]], PHONES = process.argv[5] ? ALL.filter(p => process.argv[5].split(',').includes(p[0])) : ALL;
(async () => { fs.mkdirSync(DIR, {recursive: true}); const b = await chromium.launch(), errs = [];
  for (const [ph, W, H] of PHONES){ const c = await b.newContext({viewport: {width: W, height: H}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    const setup = await p.evaluate(async () => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
      const q = window.__iq; q.setSpeed(0);
      for (let k = 0; k < 30; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); }
      q.hud.modal = null; q.hud.catchUp = null;
      const G = q.guild, R = G.realm, HL = await import('/src/sim/hall.js'), S = await import('/src/sim/steward.js');
      R.welcomed = true; R.seatAsk = null; R.campAsk = null; R.rank = 'C'; R.renown = Math.max(R.renown, 16000); G.gold = 6200;
      G.rooms = {barracks: 3, tavern: 2, infirmary: 1, yard: 2, forge: 3, armoury: 0, chapel: 1, vault: 2, trophy: 0, archive: 1, maproom: 3, bunkhouse: 1};
      G.materials = Object.assign(G.materials || {}, {scrap: 64, dust: 41, essence: 12, ember: 5});
      G.project = null; HL.startProject(G, 'infirmary', {materials: true}); if (G.project){ G.project.done = G.project.days*.55; G.project.objectives[0].accepted = true; }
      G.hallQueue = []; for (const r of ['armoury', 'chapel', 'trophy', 'captains', 'yard']) S.queueRoom(G, r);
      return {gold: G.gold, project: G.project && G.project.room, queue: G.hallQueue.length}; });
    console.log(ph, JSON.stringify(setup));
    const shot = async (name, js) => { await p.evaluate(js); await p.waitForTimeout(1100); await p.screenshot({path: path.join(DIR, `${PRE}${name}-${ph}.png`)}); };
    const reset = `const q = window.__iq; q.hud.modal = null; q.hud.sel = null; q.hud.cardOpen = null; q.hud.tipOpen = null; q.hud.note = null;`;
    const pg = (key, n) => `(() => { const m = window.__iq.hud.modal; m.pg = m.pg || {}; m.pg['${key}'] = ${n}; })()`;
    await shot('build', `(() => { ${reset} q.hud.open({k: 'build', back: 'hallmap'}); })()`);
    await shot('build-p2', pg('build', 1));
    await shot('buildq', `(() => { ${reset} q.hud.open({k: 'buildq', prev: {k: 'build', back: 'hallmap'}}); })()`);
    await shot('buildq-p2', pg('buildq', 1));
    await shot('build-idle', `(() => { ${reset} const G = q.guild; G.project = null; G.gold = 26000; q.hud.open({k: 'build', back: 'hallmap'}); })()`);
    await shot('build-idle-p2', pg('build', 1));
    await c.close(); }
  await b.close(); if (errs.length) console.log('page errors:', errs.slice(0, 5).join('\n')); console.log('shots in', DIR); })();
