// Screenshots for iq-m5-066b (life steal, seen) at phone size, 402x874 at 3x: each look mid-steal (the berserker's red
// mist and heartbeat flush, the warlock's tendrils, the rogue's crimson sparks, the paladin's golden motes to an ally,
// gear's faint wisp, the Lantern of the Lost's motes) and the berserker in bloodlust.
// Usage: node tools/shots66b.cjs <outdir> [port] [only,names]   (serve the folder first: python3 -m http.server <port>)
// The game is paused for each shot; the view is ticked by hand alongside the sim so the effects are caught part-way.
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots66b', PORT = process.argv[3] || process.env.PORT || '8866', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
// a contract with a chosen line-up (set-up code may give a hero a buff or gear), stepped until a life steal event of a
// style lands on a hero of a calling, then on with the view ticked so the effect is caught at `at` of its life
const FIGHT = (line, style, cls, setup, at, zoom, nth) => `q.hud.modal = null; q.hud.showResult = null; const g = q.guild, names = Object.keys(g.heroes).slice(0, 4);
  const line = ${JSON.stringify(line)}; names.forEach((n, i) => { if (line[i]){ g.heroes[n].cls = line[i]; g.heroes[n].loadout = []; g.heroes[n].loadoutSet = false; g.heroes[n].lv = 30; g.heroes[n].gear = {}; g.heroes[n].injuredUntil = 0; } });
  const run = q.testRun({seed: 31, site: 'palewatch', weather: null}); q.setSpeed(0); run.heroes.forEach(h => { h.skills = (h.skills || []).filter(z => z.kind === 'passive'); }); ${setup || ''}      // (no skills cast: the shot shows the steal, not a spell over it)
  let hit = null, k = 0; const ok = e => e.type === 'leech' && e.style === '${style}' && ${cls ? `(run.heroes.find(h => h.id === e.to) || {}).cls === '${cls}'` : 'true'} && e.n >= 3;
  let seen = 0, landT = -9; for (; k < 60000 && !hit && !run.result; k++){ q.step(1); if (run.events.some(e => e.type === 'land' || e.type === 'skill' || e.type === 'holylight' || e.type === 'heal')) landT = run.t; const e = run.events.find(ok); if (e && run.t - landT > 1.2 && ++seen >= ${nth || 1}) hit = e; }      // (clear of a leap's landing or a cast, the nth)
  const life = {blood: .85, drain: .8, rogue: .5, smite: .85, gear: .55, lantern: .95}['${style}'], left = life*${at || .45};
  for (let t = 0; t < left - 1e-6; t += .05){ q.view.tick(.05); if (t + .05 < left - .02 && (Math.round(t/.05) % 2)) q.step(1); }
  if (hit){ const to = run.heroes.find(h => h.id === hit.to), fo = run.foes.find(f => f.id === hit.from) || to; run.cam = [(to.x + fo.x)/2, (to.y + fo.y)/2]; q.view.cam = null; }      // the camera between the foe and the one healed
  console.log('${style}', hit ? 'n=' + Math.round(hit.n) : 'none', k); q.zoom(${zoom || 3}, 'run'); await wait(700);`;
const LANTERN = `for (const h of run.heroes) h.buffs.push({k: 'leech', v: .15, until: 1e9, sid: 'c_lantern'});`;
const GEAR = `for (const h of run.heroes) if (h.cls === 'knight') h.st.leech = .06;`;
const LUST = `const b = run.heroes.find(h => h.cls === 'berserker'); b.buffs.push({k: 'leech', v: .12, until: 1e9, sid: 'b_thirst'});`;
const SHOTS = [
  ['blood', FIGHT(['knight', 'ranger', 'cleric', 'berserker'], 'blood', 'berserker', '', .55, 3, 3)],
  ['bloodlust', FIGHT(['knight', 'ranger', 'cleric', 'berserker'], 'blood', 'berserker', LUST, .2, 3, 5)],
  ['drain', FIGHT(['knight', 'warlock', 'ranger', 'cleric'], 'drain', 'warlock', '', .5, 2.6)],
  ['rogue', FIGHT(['knight', 'rogue', 'ranger', 'cleric'], 'rogue', 'rogue', '', .3)],
  ['smite', FIGHT(['paladin', 'ranger', 'ranger', 'rogue'], 'smite', null, `run.heroes.forEach(h => { if (h.cls !== 'paladin') h.hp = h.maxHp*.5; });`, .45, 3, 3)],
  ['gear', FIGHT(['knight', 'ranger', 'ranger', 'cleric'], 'gear', 'knight', GEAR, .45)],
  ['lantern', FIGHT(['knight', 'ranger', 'ranger', 'cleric'], 'lantern', 'knight', LANTERN, .5)]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); else if (/^[a-z]+ /.test(m.text())) console.log('  ' + m.text()); });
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
