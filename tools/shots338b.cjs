// Screenshots for the fixes of 338b (the user's points of 28 Nov, from the live game): the status strip always two lines
// (the hall, the realm map and a dungeon with a long name), the great hall's hearths, the high table at dinner with heroes
// at home beyond the Company, the staff going to bed and asleep in the lodge, the gate kept in a storm, the forward camp's
// guards, and Since you left; on the iPhone 16 Pro (402x874 at 2x) and, for the strip, the 16 Pro Max (440x956).
// Before/after: serve each tree on its own port and run this against both with two prefixes.
// Usage: node tools/shots338b.cjs <outdir> [prefix] [port] [only,names]   (Playwright; python3 -m http.server <port>)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/fix338b', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19871', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'armoury', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
const WX = k => `{ const R = await import('/src/sim/realm.js'); for (let s = 1; s < 800; s++){ g.realm.seed = s; if (R.weatherAt(g).k === '${k}') break; } }`;
/* the guild at rank S with every room at tier 3, heroes at home past the Company (copies of a founder at rest, two squads
   whose captains are of a captain's level), the clock at an hour, the camera on a room or the gate */
const hall = (cam, z, hour, wx, extra, ms) => `const g = q.guild, HA = await import('/src/sim/hall.js');
  for (const id of ${JSON.stringify(ROOMS)}) if (HA.ROOMS[id]) g.rooms[id] = 3; g.project = null; g.realm.rank = 'S'; g.rank = 'S';
  const base = g.heroes[g.company.members[0]]; for (const n of Object.keys(g.heroes)) if (/^Shotman /.test(n)) delete g.heroes[n];
  const made = []; for (let i = 0; i < ${extra || 0}; i++){ const n = 'Shotman ' + String.fromCharCode(65 + i); g.heroes[n] = Object.assign(JSON.parse(JSON.stringify(base)), {duty: 'rest', mood: .2, lv: 24, injuredUntil: 0}); made.push(n); }
  g.squads = g.squads || {list: []}; g.squads.list = []; for (let s = 0; s*4 < made.length && s < 2; s++){ const m = made.slice(s*4, s*4 + 4); g.squads.list.push({id: s + 1, leader: m[0], members: m, record: {won: 0, lost: 0, gold: 0, renown: 0}, purse: 0, trip: null}); }
  { const CO = await import('/src/sim/company.js'); CO.fixCompany(g).opened = 6; g.realm.seatAsk = null; g.realm.trip = {phase: 'home', place: 'hall', party: g.company.members.slice(), carry: [], start: g.clock, readyAt: g.clock + 1e6}; }
  { const BE = await import('/src/sim/beasts.js'), B = BE.fixBeasts(g); if (B){ B.list = []; B.ask = null; B.giant = null; B.next = 1e9; } }      /* (no beast's card over the shot) */
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + ${hour}*D/24; q.advance(1); ${WX(wx || 'clear')}
  if (q.hall && q.hall.walkers){ q.hall.walkers.clear(); q.hall.settled = false; }
  q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(800); const cam = ${JSON.stringify(cam)}, r = typeof cam === 'string' ? q.hall.L.rooms[cam === 'warden' ? 'gate' : cam] : null;
  q.hall.cam = r ? [r.x + r.w/2 + .5, r.y + (cam === 'great' ? 4 : r.h/2) + .5] : cam; q.zoom(${z}, 'hall'); q.setSpeed(1); await wait(${ms || 5000}); q.setSpeed(0); await wait(300);
  if (cam === 'warden'){ const wd = [...q.hall.walkers.values()].find(w => w.staff && /^s_ward/.test(w.staff.id) && w.job && w.job.wet) || [...q.hall.walkers.values()].find(w => w.staff && w.staff.act === 'patrol'); if (wd){ q.hall.cam = [wd.x, wd.y]; await wait(1200); } }
  const co = new Set(g.company.members), caps = new Set(g.squads.list.map(s => s.leader)), high = [];
  for (const w of q.hall.walkers.values()) if (w.seated && w.seated.of && w.seated.of.high) high.push(w.name + (co.has(w.name) ? ' (Company)' : caps.has(w.name) ? ' (captain)' : w.staff ? ' (staff)' : ' (OTHER)'));
  const gone = [...q.hall.walkers.values()].filter(w => w.upstairs && w.job && w.job.act === 'ownroom').map(w => w.name), gate = [...q.hall.walkers.values()].filter(w => w.staff && /^s_ward/.test(w.staff.id)).map(w => w.name + ': ' + q.hall.doingOf(w));
  window.__shotNote = JSON.stringify({high, vanished: gone, gate});`;
const run = site => `const g = q.guild; ${WX('clear')} q.testRun({site: '${site}'}); q.setSpeed(1); await wait(2500); q.setSpeed(0); await wait(300);`;
const realm = `const g = q.guild; ${WX('clear')} q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(2500);`;
const camp = hour => `const g = q.guild, D = (await import('/src/sim/realm.js')), C = await import('/src/sim/company.js'), day = Math.floor(g.clock / D.DAY) + 1; g.clock = day*D.DAY + ${hour}*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR) - 1; g.realm.lastDay = Math.floor(g.clock/D.DAY); ${WX('clear')}
  g.realm.camp = {id: 'camp:highmoor', place: 'highmoor', at: g.clock - 3*D.DAY, last: g.clock, paidDay: Math.floor(g.clock/D.DAY), setup: 0, daily: 0, stash: [], by: 'player', pt: C.campPt('highmoor'), msgDay: Math.floor(g.clock/D.DAY)};
  g.realm.trip = {phase: 'home', place: 'camp:highmoor', party: g.company.members.slice(), carry: [], start: g.clock, readyAt: g.clock + 9*D.HOUR};
  q.hud.open({k: 'camp'}); q.setSpeed(1); for (let k = 0; k < 8; k++) await wait(2500); q.setSpeed(0); await wait(800);
  const M = q.campMap; window.__shotNote = M ? JSON.stringify([...M.walkers.values()].filter(w => w.role === 'guard').map(w => [w.name, w.duty, Math.round(w.x*10)/10, Math.round(w.y*10)/10])) : '';`;
const away = `const g = q.guild; ${WX('clear')} q.hud.modal = null; q.away(6*3600); for (let k = 0; k < 60 && !(q.hud.modal && q.hud.modal.k === 'away'); k++) await wait(500); await wait(600);`;
const SHOTS = [
  ['strip-hall', hall('great', 1, 11)], ['warden-night', hall('warden', 1.5, 0.7)], ['strip-realm', realm], ['strip-dungeon-long', run('gannet')], ['strip-dungeon', run('palewatch')],
  ['hearth-great', hall('great', 1.3, 11)], ['hearth-great-close', hall('great', 2, 11)],
  ['hightable-dinner', hall('great', 2, 18.95, 'clear', 12, 9000)],
  ['staff-bedtime', hall('lodge', 1.4, 22.2, 'clear', 0, 9000)], ['staff-asleep', hall('lodge', 1.4, 1, 'clear', 0, 6000)],
  ['gate-storm', hall('warden', 1.6, 10, 'storm', 0, 7000)],
  ['camp-day', camp(13)], ['camp-night', camp(23)],
  ['away', away]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  for (const [phone, vw, vh] of [['16pro', 402, 874], ['16promax', 440, 956]]){
    const c = await b.newContext({viewport: {width: vw, height: vh}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500);
    await p.evaluate(() => localStorage.clear()); await p.reload();
    await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    await p.evaluate(async () => { const q = window.__iq;
      try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {}
      q.hud.modal = null; q.guild.realm.welcomed = true; const g = q.guild;
      const V = await import('/src/sim/vault.js'), RV = V.fixVault(g); RV.live = null; RV.plan = null; RV.protectUntil = 1e12; if (g.realm.cult) g.realm.cult.threat = 0; });
    for (const [name, js] of SHOTS){ if (ONLY && !ONLY.some(o => name.startsWith(o))) continue; if (phone !== '16pro' && !name.startsWith('strip')) continue;
      try {
        await p.evaluate(() => { window.__shotNote = ''; });
        await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
        await p.screenshot({path: `${OUT}/${PRE}-${phone}-${name}.png`});
        console.log(phone, name, 'ok', await p.evaluate(() => window.__shotNote || ''));
      } catch (e) { console.log(phone, name, 'error', String(e).split('\n')[0]); }
    }
    if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
    await c.close();
  }
  await b.close();
})();
