// Cinderhold at phone size (iq-m5-085, the user, 3 Nov: "for the cinder looking town ... looks cheaply drawn"): the
// square, a forge street, the deep seam's pithead, the river and a bridge, the whole town zoomed out, and the square and
// the forges at night; Greywater's square by day beside it for comparison. Before/after: serve each tree on its own port
// and run this against both. Needs Playwright and the local server.
// Usage: node tools/cindershots85.cjs <outdir> [prefix] [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/cinder', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8768', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const at = hour => `const g = q.guild, D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour}*D/24; q.advance(1);`;
const open = place => `q.hud.watchScene = false; q.hud.open({k: 'town', place: '${place}'}); for (let i = 0; i < 120 && !(q.hud.arriving == null && q.town && q.town.ready); i++) await wait(250); await wait(1200); q.hud.modal = {k: 'town', place: '${place}'};`;
const look = (find, z) => `const L = q.town.L, B = L.bld; const c = (${find})(L, B); if (c) q.town.cam = c; q.zoom(${z}, 'town'); await wait(2200);`;
const SQUARE = `L => L.square.slice()`;
const FORGE = `(L, B) => { const b = B.find(b => b.svc === 'forge') || B.find(b => b.svc === 'smithy'); return b && [b.x + b.w/2, b.y + b.h + 1]; }`;
const PIT = `(L, B) => { const b = B.find(b => b.svc === 'pithead'); return b && [b.x + b.w/2, b.y + b.h/2]; }`;
const BRIDGE = `L => { const b = (L.bridges || [])[0]; return b && [b.x + b.w/2, b.y + b.h/2]; }`;
const MINE = `L => { const m = L.d.props.filter(p => p.type === 'f_minehead'); const p = m[Math.floor(m.length/2)]; return p && [p.x, p.y + 4]; }`;
const ANVIL = `(L, B) => { const b = B.find(b => b.svc === 'anvilhall'); return b && [b.x + b.w/2, b.y + b.h/2]; }`;
const SHOTS = [
  ['square', at(11) + open('cinderhold') + look(SQUARE, 1.6)],
  ['forge', look(FORGE, 1.6)],
  ['pithead', look(PIT, 1.6)],
  ['anvil', look(ANVIL, 1.6)],
  ['mines', look(MINE, 1.3)],
  ['bridge', look(BRIDGE, 1.6)],
  ['wide', look(SQUARE, .8)],
  ['night-square', at(21.5) + `await wait(1500);` + look(SQUARE, 1.6)],
  ['night-forge', look(FORGE, 1.6)],
  ['night-pithead', look(PIT, 1.6)],
  ['night-wide', look(SQUARE, .8)],
  ['grey-square', at(11) + open('town') + look(SQUARE, 1.6)],
  ['realm', at(11) + `q.hud.open({k: 'realm'}); await wait(1500); const R = await import('/src/sim/realm.js'), Wo = await import('/src/sim/world.js'), P = Wo.PLACES.find(p => p.id === 'cinderhold'), n = R.NODES[P.node]; q.realm.setZoom(4); q.realm.focus(n[0], n[1]); q.realm.follow = false; await wait(3500);`],
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js');
    q.hud.modal = null;
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } q.setSpeed(1); });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name) && !['square', 'night-square', 'grey-square'].includes(name)) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      if (!ONLY || ONLY.includes(name)){ await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); }
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
