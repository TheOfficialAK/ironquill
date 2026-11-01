// Screenshots for iq-m5-066 (new callings) at phone size, 402x874 at 3x: each calling in a fight mid-skill (the
// berserker's leap and landing, the paladin's heal and aura, the rogue's backstab, the warlock's curse and fiend, the
// bard's song), the hero page of each calling with its skills, the subclass choice, the founders' new look.
// Usage: node tools/shots66.cjs <outdir> [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots66', PORT = process.argv[3] || process.env.PORT || '8866', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
// a contract with a chosen line-up, stepped until an event of a kind happens (then a few ticks more), the camera on it
const FIGHT = (line, until, extra, zoom) => `q.hud.modal = null; q.hud.showResult = null; const g = q.guild, C = await import('/src/sim/classes.js'), names = Object.keys(g.heroes).slice(0, 4);
  const line = ${JSON.stringify(line)}; names.forEach((n, i) => { if (line[i]){ g.heroes[n].cls = line[i]; g.heroes[n].loadout = []; g.heroes[n].loadoutSet = false; g.heroes[n].lv = 30; g.heroes[n].gear = {}; g.heroes[n].injuredUntil = 0; } });
  const run = q.testRun({seed: 31, site: 'palewatch', weather: null}); q.setSpeed(0); let hit = null, k = 0;
  for (; k < 60000 && !hit && !run.result; k++){ const n0 = run.events.length; q.step(1); hit = run.events.slice(n0).find(e => ${until}); }
  ${extra || ''} console.log('${line.join(',')}', hit ? hit.type + (hit.name ? ':' + hit.name : '') : 'none', k); q.zoom(${zoom || 2.4}, 'run'); await wait(1400);`;
const PAGE = cls => `q.hud.modal = null; q.hud.showResult = null; const g = q.guild, n = Object.keys(g.heroes)[0]; g.heroes[n].cls = '${cls}'; g.heroes[n].lv = 34; g.heroes[n].loadout = []; g.heroes[n].loadoutSet = false; const I = await import('/src/sim/items.js'), R = await import('/src/sim/rng.js'); g.heroes[n].gear = I.starterKit(R.rng(34), '${cls}', 34);
  q.hud.open({k: 'ghero', name: n}); await wait(600);`;
const SHOTS = [
  ['leap', FIGHT(['paladin', 'ranger', 'mage', 'berserker'], `e.type === 'leap'`, `for (let j = 0; j < 5; j++) q.step(1);`)],
  ['landing', FIGHT(['paladin', 'ranger', 'mage', 'berserker'], `e.type === 'land'`, `q.step(1);`)],
  ['paladin-heal', FIGHT(['paladin', 'ranger', 'mage', 'berserker'], `e.type === 'holylight'`, `q.step(2);`)],
  ['paladin-skill', FIGHT(['paladin', 'ranger', 'mage', 'berserker'], `e.type === 'skill' && /^p_/.test(e.sid || '')`, `for (let j = 0; j < 8; j++) q.step(1);`)],
  ['berserker-skill', FIGHT(['paladin', 'ranger', 'mage', 'berserker'], `e.type === 'skill' && /^b_/.test(e.sid || '')`, `for (let j = 0; j < 6; j++) q.step(1);`)],
  ['rogue-backstab', FIGHT(['knight', 'rogue', 'mage', 'cleric'], `e.type === 'backstab' || (e.type === 'skill' && /^g_/.test(e.sid || ''))`, `for (let j = 0; j < 4; j++) q.step(1);`)],
  ['warlock-curse', FIGHT(['knight', 'warlock', 'ranger', 'cleric'], `e.type === 'skill' && /^w_/.test(e.sid || '')`, `for (let j = 0; j < 8; j++) q.step(1);`)],
  ['warlock-fiend', FIGHT(['knight', 'warlock', 'ranger', 'cleric'], `e.type === 'fiend'`, `for (let j = 0; j < 3; j++) q.step(1);`)],
  ['bard-song', FIGHT(['knight', 'bard', 'mage', 'cleric'], `e.type === 'song'`, `for (let j = 0; j < 6; j++) q.step(1);`)],
  ['paths', FIGHT(['paladin', 'ranger', 'mage', 'berserker'], `e.type === 'skill'`, `const subs = ['templar', 'beastmaster', 'pyromancer', 'bloodrager']; run.heroes.forEach((h, i) => { h.sub = subs[i]; }); for (let j = 0; j < 30; j++) q.step(1);`, 3)],
  ['founders', `q.hud.modal = null; q.hud.showResult = null; const run = q.testRun({seed: 5, site: 'sexton', weather: null}); q.setSpeed(0); const c = run.heroes[0];
    run.heroes.forEach((h, i) => { h.x = c.x + (i - 1.5)*1.3; h.y = c.y - (i - 1.5)*1.3; h.px = h.x; h.py = h.y; h.path = null; h.facing = 1; }); run.foes.forEach(f => { f.x = 1; f.y = 1; }); q.zoom(3.4, 'run'); await wait(400);`],
  ...['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard'].map(c => ['page-' + c, PAGE(c)]),
  ['subclass', `q.hud.modal = null; q.hud.showResult = null; const g = q.guild, n = Object.keys(g.heroes)[0]; g.heroes[n].cls = 'paladin'; g.heroes[n].lv = 12; g.heroes[n].sub = null; g.heroes[n].subAsked = false;
    q.hud.open({k: 'ghero', name: n}); await wait(300); if (q.hud.modal) q.hud.modal.pop = {k: 'sub'}; await wait(500);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); else if (/^[a-z]+,/.test(m.text())) console.log('  ' + m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e).split('\n')[0]); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
