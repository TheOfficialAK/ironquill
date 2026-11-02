// Screenshots for iq-m5-077 (the unlock ladder) at phone size, 402x874 at 3x: an elite in its aura, the Burning Lord at
// its great size, a mythic monster, a burning floor's flames, a shrine knelt at, a collapsing hall's run for the stair,
// and the what's-new note on the hall. Each is found by playing contracts with a set plan until the moment comes.
// Usage: node tools/ladshots77.cjs <outdir> [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots77', PORT = process.argv[3] || process.env.PORT || '8897', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const PLAN = (o) => JSON.stringify(Object.assign({grade: 5, mods: [null, null, null, null, null, null, null, null], event: null, auras: ['fire', 'storm'], mythic: null, twist: null, deep: false}, o));
const FIND = (site, plan, cond, zoom, lv, more) => `const cond = ${cond}; let got = null;
  for (const h of Object.values(q.guild.heroes)) h.lv = ${lv || 50};
  for (let seed = 1; seed <= 30 && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; }
    q.testRun(Object.assign({seed: seed*131, site: '${site}', weather: null, pzAvoid: []}, ${plan ? `{ladder: ${plan}}` : '{}'}, ${more || '{}'})); const run = q.run;
    for (let k = 0; k < 3000 && !run.result; k++){ q.step(3); if (cond(run)){ got = seed; break; } } }
  if (!got) throw new Error('not found');
  q.view.fx.length = 0; q.view.nums.length = 0;      // (stepping without drawing piles up what would have faded)
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(900);`;
const vis = `(run, f) => run.visible[Math.floor(f.y)*run.d.W + Math.floor(f.x)]`;
const SHOTS = [
  ['elite-aura', FIND('gloamfen', PLAN({grade: 5, deep: true, auras: ['fire']}), `run => run.foes.some(f => f.aura && !f.kit && f.alive && f.aware && (${vis})(run, f)) && run.inFight`, 1.5)],
  ['burning-lord', FIND('emberforge', PLAN({grade: 6, auras: ['fire', 'hallow']}), `run => run.inFight && run.foes.some(f => f.mythArt && f.alive && f.aware && run.heroes.some(h => Math.hypot(h.x - f.x, h.y - f.y) < 2.5))`, 1.25, 66, `{floors: 1, lts: []}`)],
  ['mythic-monster', FIND('hollowmere', PLAN({grade: 6, mythic: {floor: 0, aura: 'storm'}}), `run => run.foes.some(f => f.mythic && !f.kit && f.alive && f.aware && (${vis})(run, f)) && run.inFight`, 1.5, 66)],
  ['burning-floor', FIND('weeping', PLAN({mods: ['burning', 'burning', 'burning', 'burning', 'burning', null]}), `run => run.lad && run.lad.mod === 'burning' && run.zones.some(z => z.kind === 'floorfire' && z.t > .4)`, 1.4)],
  ['shrine-knelt', FIND('gloamfen', PLAN({event: {kind: 'shrine', floor: 0}}), `run => run.busy && run.busy.kind === 'ladder' && run.busy.ph === 'work' && run.busy.t > 1.6`, 1.5)],
  ['collapsing-hall', FIND('gloamfen', PLAN({mods: ['collapsing', 'collapsing', 'collapsing', 'collapsing', 'collapsing', null]}), `run => run.lad && run.lad.rush && run.lad.rush.t < 34 && run.zones.some(z => z.kind === 'rockfall')`, 1.2)],
  ['whats-new', `const L = await import('/src/sim/ladder.js'); const g = q.guild; L.fixLadder(g); g.realm.ladder.notes = [{grade: 6, items: L.ladderAt(6).map(x => ({name: x.name, what: x.what}))}];
    q.setSpeed(0); q.hud.open({k: 'hallmap'}); q.hall.cam = null; await wait(2500);`]];
// the three mythic masters on their own at four times, by day-dark floor, for the art review (view/mythicart.js)
const SHEET = `const M = await import('/src/view/mythicart.js'); const c = document.createElement('canvas'); c.width = 402; c.height = 300; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99;image-rendering:pixelated;width:402px;height:300px';
  document.body.appendChild(c); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#2a2433'; g.fillRect(0, 0, 402, 300);
  for (let i = 0; i < 3; i++){ g.fillStyle = i % 2 ? '#352e40' : '#30293a'; g.fillRect(i*134, 0, 134, 300); M.drawMythic(g, M.MYTHIC_ART[i], 67 + i*134, 250, 2.6, 1, 1.3 + i, {}); }`;
SHOTS.push(['mythic-masters', SHEET]);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 6).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
