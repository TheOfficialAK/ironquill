// Screenshots for iq-m5-058 (quest dungeons) at phone size, 402x874 at 3x: a named foe's lair with its master, a captive
// freed and walking out with the party, an escort reading or blessing while the party stands guard, the thieves' cache
// opened and the relic recovered, the quest pennant over a quest's own dungeon on the realm map, and that dungeon's sheet.
// Each dungeon shot opens a quest dungeon on the guild (sim/questdungeons.js openQD) and plays contracts there until the
// moment comes. Usage: node tools/questshots58.cjs <outdir> [port] [only,names]   (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots58', PORT = process.argv[3] || process.env.PORT || '8898', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
// open a quest dungeon at a site, then play contracts there seed after seed until cond(run); then stop there
const FIND = (site, spec, cond, zoom) => `const QD = await import('/src/sim/questdungeons.js'), g = q.guild; g.realm.qd = null;
  const cond = ${cond}; let got = null;
  for (let seed = 1; seed <= 30 && !got; seed++){ q.hud.modal = null; g.realm.trip = null; g.realm.qd = null; for (const h of Object.values(g.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    const rec = QD.openQD(g, 'shot:' + seed, Object.assign({site: '${site}', title: 'Roots in the Crypt'}, ${spec})); if (rec && rec.npc && rec.kind === 'escort') rec.npc.at = 'company';
    q.testRun({seed: seed*131, site: '${site}', weather: null, pzAvoid: []}); const run = q.run; if (!run.quest) throw new Error('no quest on the run');
    for (let k = 0; k < 3000 && !run.result; k++){ q.step(4); if (cond(run)){ got = seed; break; } } }
  if (!got) throw new Error('not found');
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(900);`;
const SHOTS = [
  ['lair-named-foe', FIND('kingsroad', `{kind: 'lair', boss: {name: 'The Toll-Taker', fam: 'undead', say: 'A coin for the king. Every one of you.'}}`, `run => run.qd.taunt && run.foes.some(f => f.boss && f.alive && f.aware) && run.inFight && run.t - (run.fightT || (run.fightT = run.t)) > 6`, 1.1)],
  ['captive-freed-walking-out', FIND('hollowoak', `{kind: 'rescue', npc: {name: 'Tam Hollis', role: 'the woodcutter\\'s brother', home: 'town', cell: 'roots'}}`, `run => run.qd.freed && run.qnpc && run.qnpc.st === 'follow' && run.qo && Math.hypot(run.qnpc.x - run.qo.x, run.qnpc.y - run.qo.y) > 2.5 && Math.hypot(run.qnpc.x - run.qo.x, run.qnpc.y - run.qo.y) < 5`, 1.4)],
  ['captive-cage-picking', FIND('palewatch', `{kind: 'rescue', npc: {name: 'Kit Marlow', role: 'the smith\\'s apprentice', home: 'town', cell: 'cage'}}`, `run => run.busy && run.busy.kind === 'quest' && run.busy.ph === 'work' && run.busy.t > 1.5`, 1.5)],
  ['escort-blessing', FIND('millers', `{kind: 'escort', npc: {name: 'Mother Hesk', role: 'Millbrook\\'s wise woman', look: 'tf_elder', home: 'millbrook', does: 'bless'}}`, `run => run.busy && run.busy.kind === 'quest' && run.busy.ph === 'work' && run.busy.t > 2`, 1.5)],
  ['escort-reading', FIND('palewatch', `{kind: 'escort', npc: {name: 'Master Ivo', role: 'a scholar staying in Greywater', look: 'tf_scholar', home: 'town', does: 'read'}}`, `run => run.busy && run.busy.kind === 'quest' && run.busy.ph === 'work' && run.busy.t > 2`, 1.5)],
  ['relic-recovered', FIND('orra', `{kind: 'relic', relic: {name: 'the bones of Saint Orra', owner: {house: 'ashcombe'}}, thieves: 'Grave-robbers in the Cult\\'s pay'}`, `run => run.qo && run.qo.state === 'open' && run.busy && run.busy.kind === 'quest' && run.busy.ph === 'after' && run.busy.t > .3`, 1.5)],
  ['realm-quest-pennant', `const QD = await import('/src/sim/questdungeons.js'), L = await import('/src/sim/life.js'), g = q.guild; g.realm.qd = null; g.realm.trip = null; q.run = null;
    const lf = L.fixLife(g); lf.quests.push({id: 990, kind: 'captive', name: 'Taken by the Cult', giver: 'town:0', place: 'town', steps: [{k: 'clear', site: null, qd: 1}], step: 0, state: 'open', start: 0, until: 1e9});
    const rec = QD.openQD(g, 'life:990', {kind: 'rescue', title: 'Taken by the Cult', open: 'crypt', grade: 1, near: [q.realm.cam ? 0 : 0, 0], until: 999, npc: {name: 'Nell Ashby', role: 'the gatekeeper\\'s daughter', home: 'town', cell: 'cell'}});
    if (!rec) throw new Error('no site'); lf.quests[lf.quests.length - 1].steps[0].site = rec.site; window.__qdSite = rec.site;
    const S = (await import('/src/sim/realm.js')).siteById(rec.site); q.hud.open({k: 'realm'}); q.realm.focus(S.x, S.y); q.zoom(2.6, 'realm'); await wait(1200);`],
  ['quest-dungeon-sheet', `const q2 = window.__iq; q2.hud.open({k: 'site', id: window.__qdSite, back: 'realm'}); await wait(900);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (const h of Object.values(g.heroes)) h.lv = Math.max(h.lv || 1, 30); });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
