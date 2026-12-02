// iq-m5-354: the vault's hoard at about 33,000 and 300,000 gold, and the treasure room door's guard at night.
// Usage: node tools/shots354.cjs <outdir> [prefix] [port]   (python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/r355', PRE = process.argv[3] || 'after', PORT = process.argv[4] || '19355';
const vault = (gold, tier, rk, z) => `const g = q.guild, HA = await import('/src/sim/hall.js'); for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = Math.min(HA.maxTier(id), ${tier}); g.rooms.vault = ${tier}; g.project = null; g.realm.rank = '${rk}'; g.rank = '${rk}'; const GOLD = ${gold}; g.gold = GOLD;
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 11*D/24; q.advance(1); g.gold = GOLD; if (q.hall){ q.hall.walkers.clear(); q.hall.settled = false; q.hall.key = null; }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(1200); const c = q.hall.L.rooms.chamber;
  q.hall.cam = [c.x + c.w/2, c.y + c.h/2]; q.zoom(${z}, 'hall'); await wait(2500); const V = q.hall.vaultDressed; window.__shotWords = [V ? JSON.stringify(V.read.units) + ' units, placed ' + V.placed.map(o => o.type).join(' ') : 'none'];`;
const door = `const g = q.guild, HA = await import('/src/sim/hall.js'); for (const id of Object.keys(HA.ROOMS)) g.rooms[id] = Math.min(HA.maxTier(id), 3); g.rooms.vault = 3; g.project = null; g.realm.rank = 'C'; g.rank = 'C'; const GOLD = g.gold;
  const h0 = Object.values(g.heroes).find(h => !(g.company.members || []).includes(h.name)) || Object.values(g.heroes)[0]; h0.duty = 'guard';
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 22.5*D/24; q.advance(1); g.gold = GOLD; if (q.hall){ q.hall.walkers.clear(); q.hall.settled = false; q.hall.key = null; }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(1500); q.setSpeed(1); await wait(6000); q.setSpeed(0); const P = q.hall.vaultPost(); q.hall.cam = [P[0], P[1] - 1]; q.zoom(2.5, 'hall'); await wait(1500);
  window.__shotWords = ['post ' + P];`;
const camp = `const g = q.guild; g.realm.rank = 'A'; g.rank = 'A'; g.realm.stable = 3; const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 19*D/24; q.advance(1); q.setSpeed(0);
  q.testCamp({n: 6, kit: {shelter: 'tent', grand: true, stable: 3}, loc: 'meadow', wx: 'clear'}); await wait(3500); window.__shotWords = ['camp'];`;
const SHOTS = [['vault-40k', vault(40000, 3, 'C', 1.5)], ['camp-six', camp]];
(async () => { require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.hud.modal = null; q.guild.realm.welcomed = true; const V = await import('/src/sim/vault.js'), RV = V.fixVault(q.guild); RV.live = null; RV.plan = null; RV.protectUntil = 1e12; setInterval(() => { const A = q.guild.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300); });
  for (const [name, js] of SHOTS){ try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
    await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, JSON.stringify(await p.evaluate(() => window.__shotWords || []))); } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); } }
  if (errs.length) console.log('page errors:', errs.slice(0, 5)); await b.close(); })();
