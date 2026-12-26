// A dungeon stirring, the squad sent, and the damage table, on the iPhone 16 Pro (iq-m5-437).
// Usage: node tools/shots437.cjs <dir> [port] [names]   (serve the folder first)
const { chromium } = require('./police/fixedguild.cjs'), fs = require('fs');
const [,, DIR, PORT = '8765', NAMES = ''] = process.argv; fs.mkdirSync(DIR, {recursive: true});
const setup = `const q = window.__iq, G = q.guild, RE = await import('/src/sim/realm.js'), MR = await import('/src/sim/monraid.js'), SQ = await import('/src/sim/squads.js'), V = await import('/src/sim/vault.js'), HA = await import('/src/sim/hall.js');`;
const guild = setup + `G.realm.welcomed = true; G.realm.rank = 'C'; G.realm.renown = 20000; for (const k of Object.keys(HA.ROOMS)) G.rooms[k] = Math.max(G.rooms[k] || 0, 3);
  const src = Object.values(G.heroes), cls = ['knight', 'cleric', 'rogue', 'mage'], nm = ['Hale', 'Osla', 'Tam', 'Ilse', 'Corin', 'Maud', 'Fenn', 'Idony', 'Garrick', 'Sabe', 'Perrin', 'Una', 'Rook', 'Wilda', 'Ansel', 'Nessa'];
  nm.forEach((n, i) => { if (!G.heroes[n]) G.heroes[n] = Object.assign(JSON.parse(JSON.stringify(src[i % 4])), {name: n, cls: cls[i % 4], founder: false, lv: 30 - 7*(i >> 2 === 3), inj: null, job: 'party', sub: null, look: null}); });
  SQ.fixSquads(G).list = ['No Quarter', 'Iron Larks', 'Dawn Patrol', 'Grave Tidings'].map((name, i) => ({id: i + 1, name, members: nm.slice(i*4, i*4 + 4), leader: nm[i*4], readyAt: i === 1 ? G.clock + 5*RE.HOUR : 0, trip: null, wins: 3, runs: 4})); G.squads.n = 5;
  if (Object.values(G.heroes)[8]) G.heroes[nm[9]].inj = {until: G.clock + 30*RE.HOUR, h: 30};
  const s = RE.SITES.find(z => !z.dyn && !z.north && z.grade === 3 && z.node), M = MR.fixMon(G); V.fixVault(G).plan = null; G.realm.beasts && (G.realm.beasts.list = []); G.realm.sites[s.id] = Object.assign({}, G.realm.sites[s.id], {state: 'charted', cleared: Math.max(0, RE.dayNo(G) - 61)}); window.__site = s.id;
  M.stir = {site: s.id, name: s.name, day: RE.dayNo(G), from: G.clock, at: G.clock + 71*RE.HOUR}; q.hud.note = null;`;
const S = [
  ['dungeon', `q.hud.modal = null; if (q.run){} `], ['page', `q.hud.open({k: 'stirsquad'});`], ['site', `q.hud.showPlace(window.__site);`], ['map', `q.hud.modal = {k: 'realm'}; q.hud.glideTo(window.__site);`],
  ['hall', `q.hud.open({k: 'hallmap'});`], ['sent', `const X = await import('/src/sim/stirsquad.js'); window.__why = X.sendStir(G, 1); q.hud.open({k: 'stirsquad'});`], ['sentmap', `q.hud.glideTo(window.__site);`],
  ['horde', `const X = await import('/src/sim/stirsquad.js'); X.stirBack(G); const s = RE.siteById(window.__site); MR.monMarch(G, s); q.hud.open({k: 'realm'}); q.hud.open({k: 'group', unit: {k: 'raiders', id: 'mon'}, back: 'realm'});`],
  ['hordemap', `const P = G.realm.raids.plan, n = Math.round((P.at - P.road.leave)/900); let k = Math.round(n*.45); for (; k < n; k++){ G.clock = P.road.leave + k*900; const A = V.raidersAt(G); if (A && A.mode === 'foot') break; } q.hud.open({k: 'realm'}); q.hud.open({k: 'group', unit: {k: 'raiders', id: 'mon'}, back: 'realm'}); await new Promise(r => setTimeout(r, 1200)); const b = q.hud.hits.find(z => z.tip === 'hordeOnMap'); if (!b) throw new Error('no button'); b.fn();`]];
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log('ERR', String(e).slice(0, 300))); p.on('console', m => m.type() === 'error' && console.log('con', m.text().slice(0, 200)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); const run = js => p.evaluate(async js => (new Function('return (async () => {' + js + '})()'))(), js);
  await run(`try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} const q = window.__iq; q.startTest && q.startTest(null); q.setSpeed(0); q.guild.realm.welcomed = true; let k = 0; while (!q.run && k++ < 300) q.advance(300); q.step(400);`);
  const shot = n => !NAMES || NAMES.split(',').includes(n) ? p.screenshot({path: `${DIR}/${n}.jpg`, type: 'jpeg', quality: 72}) : null;
  // the damage table: a second fight on, then the quiet after it (and the total)
  await run(`const q = window.__iq; q.hud.modal = null; const till = f => { let n = 0; while (q.run && !q.run.result && !f() && n++ < 4000) q.step(5); }; till(() => q.run.inFight); till(() => !q.run.inFight); till(() => q.run.inFight); q.step(120);`); await p.waitForTimeout(4500); await shot('meterfight');
  await run(`const q = window.__iq; let n = 0; while (q.run && !q.run.result && q.run.inFight && n++ < 4000) q.step(5); q.step(60);`); await p.waitForTimeout(4500); await shot('metertotal');
  await run(guild);
  for (const [n, js] of S){ await run(setup + js); await p.waitForTimeout(n === 'hall' ? 6000 : 2500); await shot(n); console.log('shot', n); }
  // the high seat at table with somebody passing behind it: as it was (seatold), and now (seatnew)
  if (!NAMES || NAMES.includes('seat')){ await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); await p.waitForTimeout(3000);
    console.log('seat', await run(`const q = window.__iq; q.setSpeed(0); q.advance(1); const g = q.guild, HA = await import('/src/sim/hall.js'), RE = await import('/src/sim/realm.js'); q.hud.modal = null; for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = 4; g.realm.rank = 'B'; g.project = null; g.realm.welcomed = true; if (g.squads) g.squads.list = [];
      const HOME = {phase: 'home', place: 'hall', party: Object.keys(g.heroes).slice(0, 4), restUntil: 1e12}; Object.defineProperty(g.realm, 'trip', {get: () => HOME, set(){}, configurable: true}); g.clock = 30*RE.DAY + 17*RE.HOUR; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 3000));
      const H = q.hall, sat = () => { const w = H.walkers.get('f_alastair'); return w && w.seated && !w.glide && w.seated.type === 'f_throne' ? w : null; }; let k = 0; for (; k < 9000 && !sat(); k++){ g.clock += .15; if (k % 5 === 0) H.sync(g, new Set()); H.tick(g, .1); if (g.clock > 30*RE.DAY + 20*RE.HOUR) g.clock -= 3*RE.HOUR; }
      const A = sat(); if (!A) return 'never sat'; const w = [...H.walkers.values()].find(z => z !== A && !z.seated && !z.animal && !z.upstairs && !/^f_/.test(z.id)); q.setSpeed(0); H.tick = () => {}; if (w){ w.job = null; w.path = null; w.x = w.px = A.seated.sx - .22; w.y = w.py = A.seated.sy - 1.0; }
      q.zoom(2.6, 'hall'); H.cam = [A.seated.sx - .5, A.seated.sy + 1.2]; window.__TIE = (await import('/src/view/steady.js')).TIE; q.hud.modal = {k: 'hallmap'}; return k + ' ' + (w && w.name);`));
    for (const [n, v] of [['seatold', false], ['seatnew', true]]){ await run(`window.__TIE.pieces = ${v}; const q = window.__iq; q.guild.realm.beasts && (q.guild.realm.beasts.ask = null);`); await p.waitForTimeout(1800); await shot(n); } }
  console.log('why', await run('return window.__why')); await b.close(); })();
