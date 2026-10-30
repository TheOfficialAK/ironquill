// Screenshots for iq-m5-054 (the sites' masters, road scenes, the other guilds and the groups on the roads).
// Usage: node tools/contentshots.cjs <outdir> [port]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/contentshots', PORT = process.argv[3] || process.env.PORT || 8765;
const SHOTS = [
  ['boss_millers', `q.hud.modal = null; q.testRun({seed: 11, site: 'millers'}); const m = await import('/src/sim/run.js'); const f = q.run.foes.find(f => f.boss); if (f){ const h = q.run.heroes[0]; h.x = f.x - 3; h.y = f.y - 1; } q.step(60);`],
  ['boss_sexton', `q.hud.modal = null; q.testRun({seed: 12, site: 'sexton'}); const f = q.run.foes.find(f => f.boss); if (f){ for (const h of q.run.heroes){ h.x = f.x - 3; h.y = f.y; } } q.step(80);`],
  ['ranks', `q.run = null; for (let h = 0; h < 24*20; h++) q.advance(75); q.hud.open({k: 'ranks', back: 'realm', tab: 'deepest'}); q.hud.note = null;`],
  ['rival', `const z = q.guild.realm.rivals.list.filter(z => z.alive)[0]; z.hist = [{day: 3, kind: 'road', text: 'Blocked the Company on the road.', d: -4}]; q.hud.open({k: 'rival', id: z.id, back: 'realm'});`],
  ['group_rival', `const z = q.guild.realm.rivals.list.filter(z => z.alive && z.heroes.length >= 3)[1]; q.hud.open({k: 'group', unit: {k: 'rival', id: z.id}, back: 'realm'});`],
  ['bestiary', `q.guild.bestiary = q.guild.bestiary || {}; q.guild.bestiary.bosses = {millers: {name: 'Kragath the Coiled Queen', fam: 'beast', kills: 2, last: 9}, sexton: {name: 'Gorzul the Tusked King', fam: 'beast', kills: 1, last: 7}}; q.hud.open({k: 'board', back: 'town', tab: 'beasts'});`],
  ['scene_toll', `q.hud.modal = null; q.testScene && q.testScene('toll');`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} const q = window.__iq; q.setSpeed(0); });
  for (const [name, js] of SHOTS){
    try { await p.evaluate(async js => { const q = window.__iq; await (new Function('q', 'return (async () => {' + js + '})()'))(q); }, js); } catch (e){ console.log(name, 'failed:', e.message.split('\n')[0]); continue; }
    await p.waitForTimeout(700); await p.screenshot({path: `${OUT}/${name}.png`}); console.log('shot', name); }
  if (errs.length) console.log('page errors:', errs.slice(0, 5).join(' | '));
  await b.close();
})();
