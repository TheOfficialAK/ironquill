// Screenshots of the Guild Quarter rework, part 2 (iq-m5-336b; after iq-m5-336a's tool; the user's Q1 A and Q2 A of 25 Nov, and of 26 Nov the
// lodge's loft and the living rooms' furniture): the great hall, the Barracks, the tavern room, the infirmary, the forge and
// the armoury at tiers I, III and V, close (walls down) and zoomed out (whole); the household lodge's living room and its
// loft by day and at night with the household asleep up on it; the Quarter zoomed out at a low and a high stage; on the
// iPhone 16 Pro (402x874 at 2x).
// Usage: node tools/shots336a.cjs <outdir> [prefix] [port] [only,names]   (Playwright; python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/quarter336b', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19842', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard', 'bunkhouse', 'captains', 'longbarracks', 'keep'];
const RANK = {1: 'E', 2: 'D', 3: 'C', 4: 'B', 5: 'S'};
/* the guild's rooms at a tier (its rank to match, so the great hall's condition follows), the household, the hour; the
   Quarter opened and the camera on a room at a zoom */
const at = (t, room, z, hour, hh, cam) => `const g = q.guild, HA = await import('/src/sim/hall.js'), HH = await import('/src/sim/household.js');
  for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = Math.min(HA.maxTier(id), ${t}); g.project = null; g.realm.rank = '${RANK[t] || 'C'}';
  const H = HH.fixHousehold(g); H.list = []; for (let i = 0; i < ${hh || 0}; i++) H.list.push({id: 900 + i, name: 'Helper ' + String.fromCharCode(65 + i), role: ['porter', 'cook', 'novice', 'groom', 'gardener', 'clerk'][i % 6], since: 0, state: 'home', by: 'steward'});
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour}*D/24; const RL = await import('/src/sim/realm.js'); for (let s = 1; s < 400; s++){ g.realm.seed = s; if (RL.weatherAt(g).k === 'clear') break; } q.advance(1); if (${hh || 0} >= 0 && '${room}' === 'trophy'){ const TR = await import('/tools/trophy335lset.mjs'); g.trophies = TR.makeTrophies(${t*30}, RL); }
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; }
  { const LD = await import('/src/sim/ladder.js'); for (let k = 0; k < 20 && LD.nextNote(g); k++) LD.dropNote(g); }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(900); const r = q.hall.L.rooms['${room}'] || q.hall.L.rooms.great;
  q.hall.cam = ${cam ? JSON.stringify(cam) : '[r.x + r.w/2 + .5, r.y + r.h/2 + .5]'}; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${hour >= 20 || hour < 5 ? 6500 : 3500}); q.setSpeed(0); await wait(400);
  window.__shotWords = [...q.hall.walkers.values()].filter(w => w.staff && !w.staff.fam && !w.staff.mason).map(w => (w.staff.hh ? 'household: ' : 'staff: ') + q.hall.doingOf(w));`;
const SHOTS = [];
for (const [room, c] of [['trophy', [23, 15]], ['archive', [44, 16]], ['chapel', [74, 15]], ['vault', [38, 53]], ['maproom', [71, 29]], ['yard', [22, 72]], ['mess', [79, 92]], ['bunkhouse', [92, 113]], ['keep', [76, 114]], ['lodge', [22, 100]]])
  for (const t of [1, 2, 3, 4]){ SHOTS.push([`${room}-t${t}`, at(t, room, 1.4, 11, 14, c)]); if (t % 2 === 0) SHOTS.push([`${room}-t${t}-whole`, at(t, room, .55, 11, 14, c)]); }
SHOTS.push(['lodge-night-t3', at(3, 'lodge', 2.2, 2, 14, [20, 98])], ['lodge-night-t4', at(4, 'lodge', 2.2, 2, 14, [20, 98])], ['vault-door-night', at(3, 'vault', 2.2, 22, 0, [38, 56])]);
for (const t of [1, 2, 3, 4]) SHOTS.push([`quarter-t${t}`, at(t, 'great', .42, 11, 0, [52, 50])]);
SHOTS.push(['trophy-t4-close', at(4, 'trophy', 2.2, 11, 0, [21, 14])], ['trophy-t4-shards', at(4, 'trophy', 2.8, 11, 0, [24, 17])], ['trophy-t5-court', at(5, 'trophy', 1.4, 11, 0, [28, 15])], ['trophy-t3-beasts', at(3, 'trophy', 1.6, 11, 0, [14, 16])],
  ['chapel-t3-garth', at(3, 'chapel', 1.4, 11, 0, [82, 15])], ['yard-t5', at(5, 'yard', 1.4, 11, 0, [16, 71])], ['ward-t3', at(3, 'bunkhouse', .9, 11, 0, [92, 108])], ['lodge-loft-close', at(3, 'lodge', 3, 2, 14, [18, 97])]);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(async () => { const q = window.__iq, R = await import('/src/sim/realm.js');
    try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
    q.hud.modal = null; q.guild.realm.welcomed = true; const g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; }
    const V = await import('/src/sim/vault.js'), RV = V.fixVault(g); RV.live = null; RV.plan = null; RV.protectUntil = 1e12; if (g.realm.cult) g.realm.cult.threat = 0; });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue;
    try {
      await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`});
      const words = await p.evaluate(() => window.__shotWords || []), tally = {}; for (const w of words) tally[w] = (tally[w] || 0) + 1;
      console.log(name, 'ok', Object.keys(tally).length ? JSON.stringify(tally) : '');
    } catch (e) { console.log(name, 'error', String(e).split('\n')[0]); }
  }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
