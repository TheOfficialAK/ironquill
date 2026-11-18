// Shots of Alastair, Master Emeritus, and his family in the Guild Quarter (iq-m5-321): Alastair with Osric in the great hall,
// helm off, Dawnwarden propped by his chair; the high table at dinner (Alastair in the high seat, Brann beside him in his
// own chair, Jasmine and Jovane at the side table); their house beyond the east wall by day and night (walls down at the
// usual zoom, closer and whole); Jovane exploring near her mother with Hesta by them; the family kept in their house with
// the guards inside its door while raiders are at the hall. Phone size at deviceScaleFactor 2. Needs Playwright and a
// local server.   node tools/shots321.cjs <dir> [port] [names]   (names: hall,dinner,house,jovane,hide)
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/alastair321', PORT = process.argv[3] || process.env.PORT || '19682', ONLY = (process.argv[4] || 'hall,dinner,house,jovane,hide').split(',');
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  const shot = async (name, clip) => { await p.screenshot(Object.assign({path: `${OUT}/${name}.png`}, clip ? {clip} : {})); console.log('shot', name); };
  const quarter = () => p.evaluate(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(0); q.advance(1);      /* (a new guild: the Company at home in the hall, kept there below) */ q.hud.modal = null;
    const g = q.guild, H = await import('/src/sim/hall.js'), R = await import('/src/sim/realm.js'), HH = await import('/src/sim/household.js');
    for (const id of Object.keys(H.ROOMS)) g.rooms[id] = 4; g.realm.rank = 'B'; g.project = null; g.realm.welcomed = true; { const HOME = {phase: 'home', place: 'hall', party: Object.keys(g.heroes).slice(0, 4), restUntil: 1e12}; Object.defineProperty(g.realm, 'trip', {get: () => HOME, set(){}, configurable: true}); } if (g.squads) g.squads.list = [];      /* (the Company held at home for the shots, so Brann is at table: a tool's pin, never the game's) */
    const L = HH.fixHousehold(g), roles = ['novice', 'porter', 'cook', 'clerk', 'courier', 'scout', 'aide', 'apprentice', 'groom', 'gardener']; L.list.length = 0;
    for (let k = 0; k < 14; k++) L.list.push({id: L.n++, name: ['Ada', 'Bram', 'Cora', 'Dun', 'Elsie', 'Finn', 'Greta', 'Hal', 'Ivy', 'Jory', 'Kit', 'Lena', 'Milo', 'Nan'][k] + ' Reed', role: roles[k % roles.length], since: 1, state: 'home', by: 'you'});
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300);
    q.advance(1); q.setSpeed(0); q.hud.open({k: 'hallmap'}); await wait(3000); });
  /* the Quarter played on headless to a time of day (the realm's own clock held), then drawn */
  const at = (hour, settle) => p.evaluate(async ([hour, settle]) => { const q = window.__iq, g = q.guild, H = q.hall, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    const C = await import('/src/sim/company.js'); const keepHome = () => { if (!g.realm.trip || g.realm.trip.phase !== 'home' || g.realm.trip.place !== 'hall'){ g.realm.trip = {phase: 'home', place: 'hall', party: Object.keys(g.heroes).slice(0, 4), restUntil: g.clock + 1e7}; g.realm.next = null; if (g.squads) g.squads.list = []; for (const h of Object.values(g.heroes)) h.injuredUntil = 0; g.realm.rejoin = []; g.realm.loans = []; } }; keepHome(); const away = new Set(C.awayNames(g));
    const want = Math.floor(g.clock/R.DAY)*R.DAY + (hour - 1)*75; g.clock = want > g.clock ? want : want + R.DAY; q.setSpeed(0);
    for (let k = 0; k < (settle || 600); k++){ g.clock += .15; if (k % 5 === 0){ keepHome(); H.sync(g, away); } H.tick(g, .1); }
    q.setSpeed(0); await wait(2500); }, [hour, settle]);
  const on = (id, z, card, dx, dy) => p.evaluate(async ([id, z, card, dx, dy]) => { const q = window.__iq, H = q.hall, w = H.walkers.get(id), wait = ms => new Promise(r => setTimeout(r, ms)); if (!w) return null;
    q.zoom(z, 'hall'); H.cam = [w.x + (dx || 0), w.y + .5 + (dy || 0)]; await wait(1600); let I = null; if (card){ q.hud.onNpc(id); await wait(900); I = H.personInfo(id, q.guild); }
    return {name: w.name, doing: H.doingOf(w), card: I && I.now, sword: H.sword}; }, [id, z, card, dx, dy]);
  /* played on until a moment comes: the whole family and Brann seated at the high table, or Alastair sat with Osric */
  const until = (what) => p.evaluate(async (what) => { const q = window.__iq, g = q.guild, H = q.hall; q.setSpeed(0); const C = await import('/src/sim/company.js'); const keepHome = () => { if (!g.realm.trip || g.realm.trip.phase !== 'home' || g.realm.trip.place !== 'hall'){ g.realm.trip = {phase: 'home', place: 'hall', party: Object.keys(g.heroes).slice(0, 4), restUntil: g.clock + 1e7}; g.realm.next = null; if (g.squads) g.squads.list = []; for (const h of Object.values(g.heroes)) h.injuredUntil = 0; g.realm.rejoin = []; g.realm.loans = []; } }; keepHome(); const away = new Set(C.awayNames(g).concat(window.__keepAway || []));
    const W = id => H.walkers.get(id), sat = (id, type) => { const w = W(id); return w && w.seated && !w.glide && (!type || w.seated.type === type); };
    const ok = () => { const a = W('f_alastair'); if (!a) return false;
      if (/^dinner/.test(what)){ if (!(sat('f_alastair', 'f_throne') && sat('Brann', 'masterchair') && sat('f_jasmine') && sat('f_jovane', 'highchair'))) return false;
        const row = Math.floor(H.highSeat()[1]), at = (g.company.members || []).filter(n => { const w = W(n); return w && w.seated && !w.glide && w.seated.type === 'chair' && w.seated.cell[1] === row; }).length;
        return at >= (what === 'dinner:full' ? 2 : 1); }
      if (what === 'jovane'){ const j = W('f_jovane'), m = W('f_jasmine'); return !!(j && m && !j.seated && !j.glide && !(j.job && j.job.act === 'sleep') && !Object.keys(H.L.rooms).some(r => H.inRoom([j.x, j.y], r)) && Math.hypot(j.x - m.x, j.y - m.y) < 4); }
      if (what === 'osric') return a.seated && !a.glide && /Osric/.test((a.job && a.job.words) || ''); return true; };
    let k = 0; for (; k < 9000 && !ok(); k++){ g.clock += .15; if (k % 5 === 0){ keepHome(); H.sync(g, away); } H.tick(g, .1); } q.setSpeed(0); await new Promise(r => setTimeout(r, 1500)); return k; }, what);
  const close = () => p.evaluate(() => { const q = window.__iq; q.hud.npc = null; });
  const room = (z, dx, dy) => p.evaluate(async ([z, dx, dy]) => { const q = window.__iq, H = q.hall, Q = H.L.rooms.quarters; if (!Q) return null; q.zoom(z, 'hall'); H.cam = [Q.x + Q.w/2 + (dx || 0), Q.y + Q.h/2 + 1 + (dy || 0)]; await new Promise(r => setTimeout(r, 2000));
    return [...H.walkers.values()].filter(w => H.inRoom([w.x, w.y], 'quarters')).map(w => `${w.name}: ${H.doingOf(w)}`); }, [z, dx, dy]);
  await quarter();
  if (ONLY.includes('hall')){ await at(9.2, 300); console.log('waited', await until('osric')); console.log('osric', JSON.stringify(await on('f_alastair', 1.5, true, 0, 1.2))); await shot('hall_with_osric'); await close(); }
  /* the high table at dinner, full (a Company of six) and half full (two of the Company eating down the hall), at the
     usual zoom and close: everyone seated squarely behind the board */
  if (ONLY.includes('dinner')) for (const fill of (process.env.FILL || 'full,half').split(',')){
    await p.evaluate(fill => { const g = window.__iq.guild, F = ['Brann', 'Wren', 'Odrin', 'Brynja'], rest = Object.keys(g.heroes).filter(n => !F.includes(n));
      window.__keepAway = fill === 'full' ? [] : ['Wren', 'Odrin']; }, fill);      /* (half full: two of the Company out of the hall) */
    for (let tries = 0; tries < 3; tries++){ await at(13.2, 200);
      await p.evaluate(async () => { const q = window.__iq, g = q.guild, H = q.hall, C = await import('/src/sim/company.js');      /* (the Quarter's first look at dinner, iq-m5-297: everyone found at what their day has them doing, then settling in) */
        for (const w of H.walkers.values()){ if (w.seated) H.seats && H.seats.free(w.id); w.seated = null; w.seatGo = null; w.glide = null; w.job = null; w.path = null; }
        H.settled = false; H.sync(g, new Set(C.awayNames(g).concat(window.__keepAway || []))); });
      const w0 = await until('dinner:' + fill); console.log('waited', fill, w0); if (w0 < 9000) break; if (process.env.DBG) console.log(await p.evaluate(() => { const q = window.__iq, g = q.guild, H = q.hall; return (g.company.members || []).map(n => { const w = H.walkers.get(n); return n + ': ' + (w ? H.doingOf(w) + ' ' + (w.seated ? w.seated.type : '-') : 'none') + ' inj ' + ((g.heroes[n] || {}).injuredUntil > g.clock); }).join(' | '); })); }      /* (a day whose dinner seats them all: the next day's when not) */
    const r = await p.evaluate(async () => { const q = window.__iq, H = q.hall, hs = H.highSeat(); q.zoom(2.6, 'hall'); H.cam = [hs[0] - .5, hs[1] + 1.2]; await new Promise(r => setTimeout(r, 1800));
      return [...H.walkers.values()].filter(w => w.seated && Math.floor(w.seated.y) === Math.floor(hs[1]) || /^f_(jasmine|jovane)$/.test(w.id)).map(w => `${w.name}: ${w.seated ? w.seated.type : '-'}: ${H.doingOf(w)}`); });
    console.log('dinner', fill, JSON.stringify(r)); await shot(`high_table_${fill}_close`);
    await p.evaluate(async () => { const q = window.__iq, H = q.hall, hs = H.highSeat(); q.zoom(1.4, 'hall'); H.cam = [hs[0] - .5, hs[1] + 2.5]; await new Promise(r => setTimeout(r, 1800)); }); await shot(`high_table_${fill}_usual`); }
  if (ONLY.includes('house')){ await at(23.5, 700); console.log('house night', JSON.stringify(await room(1))); await shot('house_night_usual');
    await room(1.8, -2.5, -2); await shot('house_night_close');
    await at(8.15, 300); console.log('house breakfast', JSON.stringify(await room(1.8, 1, 0))); await shot('house_breakfast');
    await room(.6); await shot('house_whole'); }
  if (ONLY.includes('jovane')){ for (const [h, n] of [[9.4, 'a'], [15.9, 'b'], [16.6, 'c']]){ await at(h, 500); await until('jovane'); const r = await on('f_jovane', 1.6, true); console.log('jovane', n, JSON.stringify(r)); await shot('jovane_exploring_' + n); await close(); } }
  if (ONLY.includes('infirmary')){ await at(10.2, 300); for (const [z, n] of [[1.8, 'infirmary_floor'], [1.1, 'infirmary_whole']]){ await p.evaluate(async z => { const q = window.__iq, H = q.hall, R = H.L.rooms.infirmary; q.zoom(z, 'hall'); H.cam = [R.x + R.w/2, R.y + R.h/2 + 1]; await new Promise(r => setTimeout(r, 2000)); }, z); await shot(n); } }
  if (ONLY.includes('hide')){ await at(14.5, 300);
    await p.evaluate(() => { const g = window.__iq.guild; g.realm.raids = g.realm.raids || {}; g.realm.raids.live = {start: g.clock, end: g.clock + 1e6, test: true, name: 'The Grey Wolves', cols: ['#5a6a7a', '#e8e0c8'], by: -1}; });      /* (a raid under way, for the Quarter's view only: no inputs, nothing fought) */
    await at(14.9, 900); console.log('hide', JSON.stringify(await room(1.6, 0, 1))); await shot('house_raid_hiding');
    await p.evaluate(() => { const g = window.__iq.guild; g.realm.raids.live = null; }); }
  await b.close();
})();
