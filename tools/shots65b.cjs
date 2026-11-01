// Screenshots for iq-m5-065b (bodies take up space) at phone size, 402x874 at 3x, taken the same way on the build before
// and after so the two can be set side by side:
//   corridor   the party walking a floor out of a fight, caught where two of them meet in a narrow place (before: one
//              walks through the other; after: one steps aside or the two squeeze past shoulder to shoulder), with a
//              strip of four frames a third of a second apart
//   ring       four melee heroes (paladin, berserker, rogue, knight) on a floor's master or lieutenant: a ring at reach
//   street     Highmoor's round market and the streets off it after a minute of town life
// Usage: node tools/shots65b.cjs <outdir> [port] [prefix] [only,names]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots65b', PORT = process.argv[3] || process.env.PORT || '8866', PRE = process.argv[4] || '', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const LINEUP = line => `const g = q.guild, names = Object.keys(g.heroes).slice(0, 4), line = ${JSON.stringify(line)};
  names.forEach((n, i) => { if (line[i]){ g.heroes[n].cls = line[i]; g.heroes[n].loadout = []; g.heroes[n].loadoutSet = false; g.heroes[n].lv = 30; g.heroes[n].gear = {}; g.heroes[n].injuredUntil = 0; } });`;
const CORRIDOR = `q.hud.modal = null; q.hud.showResult = null; ${LINEUP(['knight', 'ranger', 'mage', 'cleric'])}
  const run = q.testRun({seed: 23, site: 'palewatch', weather: null}); q.setSpeed(0);
  const st = () => run.heroes.filter(h => h.alive && !h.downed); let k = 0, hit = null;
  for (; k < 40000 && !run.result; k++){ q.step(1); if (run.inFight || run.busy || run.t < 8) continue;
    const H = st(); for (let i = 0; i < H.length && !hit; i++) for (let j = i + 1; j < H.length && !hit; j++){ const a = H[i], b = H[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      const narrow = [[1, 0], [0, 1]].some(([ux, uy]) => { const cx = (a.x + b.x)/2, cy = (a.y + b.y)/2, w = c => run.d.tiles[Math.floor(c[1])*run.d.W + Math.floor(c[0])] !== 1; return !w([cx + ux*1.2, cy + uy*1.2]) && !w([cx - ux*1.2, cy - uy*1.2]); });
      if (d < .42 && narrow) hit = [a, b, d]; } if (hit) break; }
  if (hit){ run.cam = [(hit[0].x + hit[1].x)/2, (hit[0].y + hit[1].y)/2]; q.view.cam = null; console.log('corridor', hit[0].name, hit[1].name, hit[2].toFixed(2), 't=' + run.t.toFixed(1)); } else console.log('corridor none', k);
  q.zoom(3, 'run'); await wait(600);`;
const STRIP = i => `const run = q.run; for (let n = 0; n < 7; n++){ q.step(1); q.view.tick(.05); } run.cam = null; await wait(250);`;
const RING = `q.hud.modal = null; q.hud.showResult = null; ${LINEUP(['paladin', 'berserker', 'rogue', 'knight'])}
  const run = q.testRun({seed: 41, site: 'palewatch', weather: null}); q.setSpeed(0); let k = 0, at = null;
  for (; k < 60000 && !run.result; k++){ q.step(1); const B = run.foes.find(f => f.alive && (f.kit || f.boss || f.lt) && f.aware); if (!B) continue;
    const near = run.heroes.filter(h => h.alive && !h.downed && Math.hypot(h.x - B.x, h.y - B.y) < 1.6); if (near.length >= 3 && run.t > (at || 0)){ if (!at){ at = run.t + 4; continue; } break; } }
  const B = run.foes.find(f => f.alive && (f.kit || f.boss || f.lt)); if (B){ run.cam = [B.x, B.y]; q.view.cam = null; console.log('ring', B.name, 't=' + run.t.toFixed(1), run.heroes.map(h => Math.hypot(h.x - B.x, h.y - B.y).toFixed(2)).join(' ')); } else console.log('ring none');
  for (let i = 0; i < 6; i++) q.view.tick(.05); q.zoom(3, 'run'); await wait(600);`;
const STREET = `q.hud.modal = null; q.hud.open({k: 'town', place: 'highmoor'}); q.setSpeed(1);
  for (let i = 0; i < 400 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(100);
  const c = q.town; q.zoom(2.2, 'town'); const R = c.L.round; c.cam = (R && R.c ? R.c : c.L.square).slice(); c.cam[1] += 3; await wait(60000);`;
const SHOTS = [['corridor', CORRIDOR], ['corridor_b', STRIP(1)], ['corridor_c', STRIP(2)], ['corridor_d', STRIP(3)], ['ring', RING], ['street', STREET]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); else if (/^[a-z]+ /.test(m.text())) console.log('  ' + m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js'); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e).split('\n')[0]); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
