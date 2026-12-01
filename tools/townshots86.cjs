// Every town at phone size (iq-m5-086, the user, 3 Nov: "get the world builder to take a pass at every town to ensure
// each town (or new towns) is up to standard"): for each lasting place and for the new places the changing world makes (a
// new village, the guild's own village, a caravan, a war camp, a fair), the square, the main street, a service street, the
// edge, the river or the harbour, the town zoomed out, and the square, the main street and the water at night; and each
// place's own: Highmoor's palace and arena, Saltmere's quays, Reedmarsh's training yard and landing, a village's signature
// building and shrine. Before/after: serve each tree on its own port and run this against both with another prefix.
// Needs Playwright and the local server.
// Usage: node tools/townshots86.cjs <outdir> [prefix] [port] [places] [views]
//   places: comma list of place ids (default every place); views: comma list (default every view)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/towns86', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '8862';
const ONLY = process.argv[5] ? process.argv[5].split(',') : null, VIEWS = process.argv[6] ? process.argv[6].split(',') : null;
const LASTING = ['town', 'highmoor', 'saltmere', 'cinderhold', 'hrimgard', 'reedmarsh', 'millbrook', 'thornby', 'fenwick', 'ashby', 'coldwater', 'gullhaven'];
// the new places, as the changing world and the guild's villages make them (src/sim/changes.js, src/sim/villages.js)
const NEW = [
  {id: 'ts_v', name: 'Brightwell', kind: 'village', region: 'heartland', node: 'town', size: 1, pop: 18, districts: ['green'], services: ['inn', 'shrine', 'board'], dyn: 'village', x: 0, y: 0},
  {id: 'ts_vf', name: 'Mirewick', kind: 'village', region: 'gloamfen', node: 'reedmarsh', size: 1, pop: 18, districts: ['green'], services: ['inn', 'shrine', 'board', 'docks'], dyn: 'village', x: 0, y: 0},
  {id: 'ts_gv', name: 'Oathstead', kind: 'village', region: 'heartland', node: 'town', size: 1, pop: 30, districts: ['green'], services: ['inn', 'tavern', 'smithy', 'market', 'temple', 'board', 'stables', 'bakery'], dyn: 'village', guild: true, stage: 2, grows: [0, 0], endow: ['stables', 'bakery'], x: 0, y: 0},
  {id: 'ts_c', name: 'The Pell caravan', kind: 'camp', region: 'vellmarch', node: 'town', size: 1, pop: 16, districts: ['camp'], services: ['tradepost', 'market', 'stables', 'board'], dyn: 'caravan', x: 0, y: 0},
  {id: 'ts_w', name: 'House Morrandt\'s war camp', kind: 'camp', house: 'morrandt', region: 'heartland', node: 'town', size: 1, pop: 22, districts: ['camp'], services: ['barracks', 'smithy', 'temple', 'board'], dyn: 'war', x: 0, y: 0},
  {id: 'ts_f', name: 'Rook\'s Fair', kind: 'fair', region: 'heartland', node: 'town', size: 1, pop: 30, districts: ['fairground'], services: ['market', 'stage', 'arena', 'tavern', 'board'], dyn: 'fair', x: 0, y: 0}];
const at = hour => `{ const g = q.guild, D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour}*D/24; q.advance(1); }`;
const open = place => `q.hud.watchScene = false; q.hud.open({k: 'town', place: '${place}'}); for (let i = 0; i < 160 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === '${place}'); i++) await wait(250); await wait(1500); q.hud.modal = {k: 'town', place: '${place}'};`;
const look = (find, z) => `{ const L = q.town.L, B = L.bld, R = L.rooms || {}; const c = (${find})(L, B, R); if (!c) return 'none'; q.town.cam = c; q.zoom(${z}, 'town'); await wait(1200); for (let i = 0, ok = 0; i < 80 && ok < 4; i++){ await wait(200); ok = q.town.skipped ? 0 : ok + 1; } await wait(400); }`;      // (until everything in view is painted)
// where each view looks
const F = {
  square: `L => L.square.slice()`,
  main: `L => L.gate ? [(L.square[0] + L.gate[0])/2, (L.square[1] + L.gate[1])/2] : null`,
  service: `(L, B) => { for (const s of ['smithy', 'forge', 'inn', 'tavern', 'apothecary', 'bakery', 'temple', 'shrine', 'tradepost', 'barracks']){ const b = B.find(b => b.svc === s && b.spec); if (b) return [b.x + b.w/2, b.y + b.h + 1.5]; } return null; }`,
  edge: `(L, B) => { if (L.grow && L.grow.rect){ const r = L.grow.rect; return [r.x + r.w/2, r.y + r.h/2]; } const s = L.square; let best = null, bd = -1; for (const b of B) if (b.svc === 'home'){ const d = Math.hypot(b.x - s[0], b.y - s[1]); if (d > bd){ bd = d; best = b; } } return best && [best.x + best.w/2, best.y + best.h/2]; }`,
  water: `(L, B, R) => { if (R.docks) return [R.docks.x + R.docks.w/2, R.docks.y + R.docks.h/2]; const b = (L.bridges || [])[0]; if (b) return [b.x + b.w/2, b.y + b.h/2]; const d = L.d; let n = 0, sx = 0, sy = 0; for (let i = 0; i < d.W*d.H; i++) if (d.tiles[i] === 2){ n++; sx += i % d.W; sy += (i / d.W) | 0; } return n > 20 ? [sx/n, sy/n] : null; }`,
  palace: `(L, B) => { const b = B.find(b => b.grand === 'palace' || b.svc === 'castle'); return b && [b.x + b.w/2, b.y + b.h/2]; }`,
  arena: `(L, B, R) => { const a = R.arena || R.lists; return a && [a.x + a.w/2, a.y + a.h/2]; }`,
  cathedral: `(L, B) => { const b = B.find(b => b.grand === 'cathedral'); return b && [b.x + b.w/2, b.y + b.h/2]; }`,
  yard: `(L, B, R) => { const a = R.yard || R.training; return a && [a.x + a.w/2, a.y + a.h/2]; }`,
  signature: `(L, B) => { for (const s of ['barn', 'parlour', 'taleroom', 'weirs', 'fishhall', 'churchhouse', 'coltbarn', 'fold', 'wisphouse', 'watchhut', 'lifeboathouse', 'bothy', 'lodge', 'sagahouse', 'shipwrights', 'stiltloft', 'boathouse', 'courthall']){ const b = B.find(b => b.svc === s); if (b) return [b.x + b.w/2, b.y + b.h + 1]; } return null; }`,
  shrine: `(L, B) => { const b = B.find(b => b.svc === 'shrine' || b.svc === 'temple'); return b && [b.x + b.w/2, b.y + b.h + 1]; }`};
const DAY = [['square', 1.6], ['main', 1.6], ['service', 1.6], ['edge', 1.3], ['water', 1.4], ['palace', 1.1], ['arena', 1.3], ['cathedral', 1.1], ['yard', 1.6], ['signature', 1.6], ['shrine', 1.6], ['wide', .8], ['z1', 1], ['z2', 2], ['q1', 1], ['q2', 2]];      // (z1, z2: the main street at the game's 1x and 2x; q1, q2 the square's)
const NIGHT = [['square', 1.6], ['main', 1.6], ['water', 1.4]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async NEW => { const q = window.__iq, R = await import('/src/sim/realm.js'), W = await import('/src/sim/world.js'), CH = await import('/src/sim/changes.js');
    q.hud.modal = null; const D = CH.fixDyn(q.guild);      // (the new places as the changing world keeps them, so its sync keeps them too)
    const REF = {ts_v: 'thornby', ts_vf: 'fenwick', ts_gv: 'gullhaven', ts_c: 'millbrook', ts_w: 'thornby', ts_f: 'millbrook'};      // (each by a real place's road node, as the changing world puts them by a road)
    for (const n0 of NEW){ if (D.places.some(x => x.id === n0.id)) continue; const n = Object.assign({}, n0), ref = W.PLACES.find(x => x.id === REF[n.id]); n.node = ref.node; const RN = R.NODES[n.node]; n.x = RN[0] + 7; n.y = RN[1] + 5; D.places.push(n); } CH.syncDyn(q.guild);
    const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } q.setSpeed(1); }, NEW);
  const ids = (ONLY || LASTING.concat(NEW.map(n => n.id)));
  const run = async (js, file) => { try { const r = await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); try { return await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); } catch (e) { return 'ERR ' + String(e.stack).split('\n').slice(0, 4).join(' | '); } }, js); if (typeof r === 'string' && r.startsWith('ERR')){ console.log(file, r); return; }
      if (r === 'none') return; if (file){ await p.screenshot({path: file}); console.log(file.split('/').pop(), 'ok'); } } catch (e) { console.log(file, 'error', String(e).split('\n')[0]); } };
  for (const id of ids){
    await run(at(11) + open(id), null);
    for (const [v, z] of DAY){ if (VIEWS && !VIEWS.includes(v)) continue; await run(look(F[v === 'wide' || v === 'q1' || v === 'q2' ? 'square' : v === 'z1' || v === 'z2' ? 'main' : v], z), `${OUT}/${PRE}-${id}-${v}.png`); }
    if (VIEWS && !VIEWS.some(v => v.startsWith('night'))) continue;
    await run(at(21.5) + 'await wait(1500);', null);
    for (const [v, z] of NIGHT){ if (VIEWS && !VIEWS.includes('night-' + v)) continue; await run(look(F[v], z), `${OUT}/${PRE}-${id}-night-${v}.png`); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
