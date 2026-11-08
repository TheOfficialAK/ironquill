// Shots of life in the Guild Quarter (iq-m5-168): a seat at rank A with a full household and more heroes at home, through
// a day: the morning's chores, the midday meal in the great hall, free time in the afternoon (the pond, the square, the
// training field), the evening by the fire, the night; the old seat in ruins at supper round the campfire; and close-ups
// (cropped at 3x from the screen) of the new things in hand: a rod at the pond, a pipe on a bench, a broom, cards at a
// table. Each shot's tapped card says what they are doing. Needs Playwright and a local server.
// Usage: node tools/shots168.cjs <dir> [port] [names] (names: chores,dinner,free,evening,night,ruin,close)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots168', PORT = process.argv[3] || process.env.PORT || '19682', ONLY = (process.argv[4] || 'chores,dinner,free,evening,night,ruin,close').split(',');
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  const shot = async (name, clip) => { await p.screenshot(Object.assign({path: `${OUT}/${name}.png`}, clip ? {clip} : {})); console.log('shot', name); };
  // the Quarter at a rank: rooms, the household filled, more heroes at home on every duty, a dry day, the Company at home
  const quarter = (rank, tier, helpers, heroes) => p.evaluate(async ([rank, tier, helpers, heroes]) => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null;
    const g = q.guild, H = await import('/src/sim/hall.js'), R = await import('/src/sim/realm.js'), HH = await import('/src/sim/household.js');
    for (const id of Object.keys(H.ROOMS)) g.rooms[id] = tier; g.realm.rank = rank; g.project = null; g.realm.welcomed = true;
    const L = HH.fixHousehold(g), roles = ['novice', 'porter', 'cook', 'clerk', 'courier', 'scout', 'aide', 'apprentice', 'groom', 'gardener']; L.list.length = 0;
    for (let k = 0; k < helpers; k++) L.list.push({id: L.n++, name: ['Ada', 'Bram', 'Cora', 'Dun', 'Elsie', 'Finn', 'Greta', 'Hal', 'Ivy', 'Jory', 'Kit', 'Lena', 'Milo', 'Nan', 'Oswy', 'Pip'][k % 16] + ' Reed', role: roles[k % roles.length], since: 1, state: 'home', by: 'you'});
    const f = Object.values(g.heroes)[0]; for (let k = 0; k < heroes; k++){ const n = ['Aldric', 'Bess', 'Corin', 'Dena', 'Edric', 'Faye', 'Gil', 'Hesta'][k]; g.heroes[n] = Object.assign(JSON.parse(JSON.stringify(f)), {name: n, duty: ['train', 'rest', 'guard', 'smith'][k % 4], traits: [], mood: 0}); }
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    setInterval(() => { const A = g.realm.seatAsk; if (A && !A.answer) A.answer = 'later'; }, 300);      // (a new seat's card would stop the clock: answered later)
    q.advance(1); q.setSpeed(1); q.hud.open({k: 'hallmap'}); await wait(3000); }, [rank, tier, helpers, heroes]);
  // to an hour of the day (the next one), played on a while at speed so everyone is where their day has them
  // (played on quickly by ticking the Quarter itself, as main.js does, then a few seconds at speed for the drawing to catch up)
  const at = (hour, settle) => p.evaluate(async ([hour, settle]) => { const q = window.__iq, g = q.guild, H = q.hall, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    const want = Math.floor(g.clock/R.DAY)*R.DAY + (hour - 1)*75; g.clock = want > g.clock ? want : want + R.DAY; q.setSpeed(0);
    const away = new Set(Object.keys(g.heroes).filter(n => !H.walkers.has(n))); for (let k = 0; k < (settle || 500); k++){ g.clock += .15; if (k % 5 === 0) H.sync(g, away); H.tick(g, .1); }
    q.setSpeed(1); await wait(2500); }, [hour, settle]);
  // the camera on someone doing kind (a job's kind, act or pose), at zoom z; their card opened when they are of the Quarter
  const on = (test, z, card) => p.evaluate(async ([test, z, card]) => { const q = window.__iq, H = q.hall, f = new Function('w', 'J', 'return ' + test), wait = ms => new Promise(r => setTimeout(r, ms));
    const d = H.L.d, open = w => { for (let k = 1; k <= 3; k++){ const i = (Math.floor(w.y) + k)*d.W + Math.floor(w.x) + k; if (d.tiles[i] === 0 || d.tiles[i - 1] === 0 || d.tiles[i - d.W] === 0) return 0; } return 1; };      // (one nothing stands in front of on the screen, first)
    const W = [...H.walkers.values()].filter(w => !w.animal && !w.upstairs && w.job && !(w.path && w.path.length) && f(w, w.job)).sort((a, b) => open(b) - open(a)); if (!W.length) return null; const w = W[0];
    q.zoom(z, 'hall'); H.cam = [w.x, w.y + .5]; await wait(1800); let I = null; if (card && w.staff){ q.hud.onNpc(w.id); await wait(900); I = H.personInfo(w.id, q.guild); } else if (card){ q.hud.onFollow(w.name); await wait(1500); }
    return {name: w.name, doing: H.doingOf(w), card: I && I.now}; }, [test, z, card]);
  const close = () => p.evaluate(() => { const q = window.__iq; q.hud.npc = null; q.hud.onFollow && q.hud.onFollow(null); });
  const crop = {x: 71, y: 270, width: 260, height: 260};
  await quarter('A', 3, 30, 8);
  if (ONLY.includes('chores')){ await at(9);
    for (const [n, t] of [['chores_carry', "J.act === 'use' && /lift|rummage/.test(J.pose) && w.staff && w.staff.hh === 'porter'"], ['chores_sweep', "J.act === 'sweep'"], ['chores_well', "J.act === 'use' && J.pose === 'crank'"], ['chores_forge', "/hammer|use/.test(J.act) && w.staff && /apprentice|s_smith/.test(w.staff.hh || w.staff.id)"]]){
      const r = await on(t, 1.6, true); console.log(n, JSON.stringify(r)); if (r) await shot(n); await close(); } }
  if (ONLY.includes('dinner')){ await at(12.75, 450); const r = await on("J.meal && w.seated && w.x > 0", .9, true); console.log('dinner', JSON.stringify(r)); if (r) await shot('dinner_hall');
    const r2 = await on("J.act === 'serve'", 1.4, true); console.log('serve', JSON.stringify(r2)); if (r2) await shot('dinner_serve'); await close(); }
  if (ONLY.includes('free')){ await at(16.2);
    for (const k of ['fish', 'pipe', 'game', 'chat', 'watch', 'horses', 'read', 'walk', 'dog', 'drink']){ const r = await on(`J.kind === '${k}'`, 1.4, true); console.log('free', k, JSON.stringify(r)); if (r) await shot('free_' + k); await close(); } }
  if (ONLY.includes('evening')){ await at(20.6); for (const k of ['fire', 'drink', 'game']){ const r = await on(`J.kind === '${k}'`, 1.2, true); console.log('evening', k, JSON.stringify(r)); if (r) await shot('evening_' + k); await close(); } }
  if (ONLY.includes('night')){ await at(23.6); const r = await on("J.act === 'sleep' && w.downed", 1.2, false); console.log('night', JSON.stringify(r)); if (r) await shot('night_beds');
    const n = await p.evaluate(() => { const H = window.__iq.hall; return {loft: [...H.walkers.values()].filter(w => w.upstairs).length, beds: [...H.walkers.values()].filter(w => w.downed).length, up: [...H.walkers.values()].filter(w => !w.animal && !w.upstairs && !w.downed).map(w => w.name + ': ' + H.doingOf(w)).slice(0, 6)}; }); console.log('night', JSON.stringify(n));
    const st = await p.evaluate(async () => { const q = window.__iq, H = q.hall, Q = H.QS; if (!Q || !Q.loft) return null; q.zoom(1.6, 'hall'); H.cam = [Q.loft.foot[0] + 1, Q.loft.foot[1]]; await new Promise(r => setTimeout(r, 1500)); return Q.loft; }); if (st) await shot('night_loftstair'); }
  if (ONLY.includes('close')){ await at(16.4);
    for (const k of ['fish', 'pipe', 'game']){ const r = await on(`J.kind === '${k}' && (!J.seat || (w.seated && !w.glide))`, 2.4, false); console.log('close', k, JSON.stringify(r)); if (r) await shot('close_' + k, crop); }
    await at(9.5); const r = await on("J.act === 'sweep'", 2.4, false); console.log('close sweep', JSON.stringify(r)); if (r) await shot('close_sweep', crop); }
  if (ONLY.includes('ruin')){ await p.reload(); await p.waitForFunction(() => window.__iq && window.__iq.guild, null, {timeout: 60000}); await p.waitForTimeout(2000); await quarter('F', 0, 0, 0); await at(19, 450);
    const r = await on("J.phase === 'meal' || J.kind === 'fire'", 1.4, true); console.log('ruin', JSON.stringify(r)); if (r) await shot('ruin_supper'); await close(); await at(23.5);
    const r2 = await on("J.act === 'sleep' && w.downed", 1.4, false); console.log('ruin night', JSON.stringify(r2)); if (r2) await shot('ruin_night'); }
  await b.close();
})();
