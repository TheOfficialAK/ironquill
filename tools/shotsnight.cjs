// Orders for the night on the iPhone 16 Pro (28 Dec): the page, an order on, the dungeon list, what came of it, Since you left, the hands at work.
// Usage: node tools/shotsnight.cjs <dir> [port] [names]   (serve the folder first)
const { chromium } = require('./police/fixedguild.cjs'), fs = require('fs');
const [,, DIR, PORT = '8765', NAMES = ''] = process.argv; fs.mkdirSync(DIR, {recursive: true});
const setup = `const q = window.__iq, G = q.guild, RE = await import('/src/sim/realm.js'), SQ = await import('/src/sim/squads.js'), HA = await import('/src/sim/hall.js'), N = await import('/src/sim/nightorders.js'), V = await import('/src/sim/vault.js');`;
const guild = setup + `G.realm.welcomed = true; G.realm.rank = 'S'; for (const k of Object.keys(HA.ROOMS)) G.rooms[k] = Math.max(G.rooms[k] || 0, 3); G.gold = 24000;
  const src = Object.values(G.heroes), cls = ['knight', 'cleric', 'rogue', 'mage'], nm = ['Hale', 'Osla', 'Tam', 'Ilse', 'Corin', 'Maud', 'Fenn', 'Idony', 'Garrick', 'Sabe', 'Perrin', 'Una', 'Rook', 'Wilda', 'Ansel', 'Nessa'], LV = [52, 41, 33, 24];
  nm.forEach((n, i) => { if (!G.heroes[n]) G.heroes[n] = Object.assign(JSON.parse(JSON.stringify(src[i % 4])), {name: n, cls: cls[i % 4], founder: false, lv: LV[i >> 2], inj: null, duty: 'party', job: 'party', sub: null, look: null}); });
  SQ.fixSquads(G).list = ['No Quarter', 'Iron Larks', 'Dawn Patrol', 'Grave Tidings'].map((name, i) => ({id: i + 1, name, members: nm.slice(i*4, i*4 + 4), leader: nm[i*4], readyAt: 0, trip: null, cols: [['#a82a24', '#e8d8a0'], ['#2a6a9a', '#e8e8f0'], ['#c08a2a', '#2a2a34'], ['#4a7a3a', '#e8d8a0']][i], runs: 0, wins: 0})); G.squads.n = 5;
  G.heroes.Una.injuredUntil = G.clock + 20*RE.HOUR; for (const s of RE.SITES) if (!s.dyn && !s.north && !s.late && s.node) G.realm.sites[s.id] = Object.assign({state: 'charted', visits: 1}, G.realm.sites[s.id], {clears: s.grade <= 5 ? 1 : 0}); const R = V.fixVault(G); R.plan = R.live = null; R.protectUntil = G.clock + 40*RE.DAY; if (G.realm.beasts) G.realm.beasts.list = []; q.hud.note = null;
  G.project = {room: 'forge', tier: 4, days: 12, done: 4, objectives: []};`;
const S = [['guildscreen', `q.hud.open({k: 'guild'});`], ['page', `q.hud.open({k: 'night'});`], ['one', `q.hud.modal.one = true;`], ['deep', `N.giveNight(G, 'deep'); q.hud.open({k: 'night'});`],
  ['after', `for (let i = 0; i < 24*7 && N.nightOn(G) || (G.realm.night || {}).on; i++){ G.clock += RE.HOUR; SQ.squadsHour(G, {}); } for (const s of RE.SITES) if (s.north || s.late) delete G.realm.sites[s.id]; q.hud.open({k: 'night'});`],
  ['hands', `N.giveNight(G, 'build'); G.clock = Math.floor(G.clock/RE.DAY)*RE.DAY + 10*RE.HOUR; for (const w of SQ.fixSquads(G).list) w.trip = null; q.hud.open({k: 'hallmap'}); q.setSpeed && q.setSpeed(1);`]];
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage(); p.on('pageerror', e => console.log('ERR', String(e).slice(0, 300))); p.on('console', m => { if (m.type() === 'error'){ console.log('con', m.text().slice(0, 300)); if (/frame error/.test(m.text())) process.exitCode = 1; } });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 120000}); const run = js => p.evaluate(async js => (new Function('return (async () => {' + js + '})()'))(), js);
  await run(`try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} const q = window.__iq; q.startTest && q.startTest(null); q.setSpeed(0); q.guild.realm.welcomed = true; let k = 0; while (!q.run && k++ < 300) q.advance(300); q.step(400);`);
  await run(guild);
  for (const [n, js] of S){ await run(setup + js); await p.waitForTimeout(n === 'hands' ? 14000 : 2500); if (!NAMES || NAMES.split(',').includes(n)) await p.screenshot({path: `${DIR}/${n}.jpg`, type: 'jpeg', quality: 80}); console.log('shot', n); }
  await b.close(); })();
