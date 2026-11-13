// Screenshots for iq-m5-285 (the camp framed, sleepers in their beds, sitters on their seats, the camp struck before
// the Company leaves) at phone size, 402x874 at 2x: the camp by the road at night with four and with six, the camp at
// dawn and in the evening with people at the fire, frames through striking the camp, the forward camp at night, the camp
// inside a long dungeon and the Guild Quarter's barracks at night. Neutral names only (the camp's happenings stay
// private: the quiet hour is shown, never one of them).
// Usage: node tools/shots285.cjs <outdir> [port] [prefix]   (serve the folder first: python3 -m http.server <port>)
//        ONLY=road,six,... to take some of them
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/shots285', PORT = process.argv[3] || process.env.PORT || '19285', PRE = process.argv[4] || 'c285';
const AT = (hour) => `const g = q.guild, D = (await import('/src/sim/realm.js')), day = Math.floor(g.clock / D.DAY) + 1; g.clock = day*D.DAY + ${hour}*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR) - 1; g.realm.lastDay = Math.floor(g.clock/D.DAY); q.setSpeed(0);`;
const CAMP = (hour, o, ms) => `${AT(hour)} q.testCamp(${JSON.stringify(o)}); await wait(${ms || 4000});`;
const FWD = hour => `${AT(hour)} const C = await import('/src/sim/company.js'); q.testCamp(null);
  g.realm.camp = {id: 'camp:greywater', place: 'greywater', at: g.clock - 3*D.DAY, last: g.clock, paidDay: Math.floor(g.clock/D.DAY), setup: 0, daily: 0, stash: [], by: 'player', pt: C.placePt('greywater'), msgDay: Math.floor(g.clock/D.DAY)};
  g.realm.trip = {phase: 'home', place: 'camp:greywater', party: g.company.members.slice(), carry: [], start: g.clock, readyAt: g.clock + 9*D.HOUR};
  q.hud.open({k: 'camp'}); q.setSpeed(1); await wait(500); for (let k = 0; k < 6; k++){ await wait(2500); } q.setSpeed(0); await wait(1200);`;
const NIGHT_IN = `const cond = run => run.busy && run.busy.kind === 'night' && run.busy.phase === 'sleep' && run.busy.t > 40 && !run.busy.inFight && run.heroes.filter(h => h.asleep).length >= 3; let got = null;
  for (let seed = 1; seed <= 6 && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.lv = Math.max(h.lv || 1, 75); }
    q.testRun({seed: seed*131, site: 'hollowmere', pzAvoid: []}); const run = q.run; for (let k = 0; k < 9000 && !run.result; k++){ q.step(8); if (cond(run)){ got = seed; break; } } }
  if (!got) throw new Error('no night found'); const run = q.run, N = run.busy, d = run.d, rm = d.rooms[N.room]; for (let y = rm.y - 2; y <= rm.y + rm.h + 1; y++) for (let x = rm.x - 2; x <= rm.x + rm.w + 1; x++) if (y >= 0 && x >= 0 && y < d.H && x < d.W) run.explored[y*d.W + x] = 1; run.cam = [N.x, N.y];
  for (const f of run.foes) if (!f.alive && q.view.dead) q.view.dead.set(f.id, 9); run.events.length = 0; if (q.view.fx) q.view.fx.length = 0; if (q.view.nums) q.view.nums.length = 0; run.bubbles.length = 0;
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(1.9, 'run'); await wait(3500); if (q.view.fx) q.view.fx.length = 0; if (q.view.nums) q.view.nums.length = 0; await wait(600);`;
const BARRACKS = `const g = q.guild, R = await import('/src/sim/realm.js'); q.testCamp(null); q.setSpeed(0); q.hud.modal = null; if (q.run && !q.run.result) q.step(40000);
  g.rooms.barracks = Math.max(2, g.rooms.barracks || 0); g.hallProject = null; if (g.hall) g.hall.project = null; g.realm.trip = {phase: 'home', place: 'hall', party: g.company.members.slice(), carry: [], start: g.clock, readyAt: g.clock + 30*R.HOUR}; for (const h of Object.values(g.heroes)) h.injuredUntil = 0;
  q.hud.open({k: 'hallmap'}); await wait(800); const M = q.hall; const want = Math.floor(g.clock/R.DAY)*R.DAY + 23.5*R.HOUR; g.clock = want > g.clock ? want : want + R.DAY;
  for (let k = 0; k < 600; k++){ g.clock += .15; if (k % 5 === 0) M.sync(g, new Set()); M.tick(g, .1); }
  const r = M.L.rooms.barracks; M.cam = [r.x + r.w/2, r.y + r.h/2]; q.zoom(2, 'hall'); await wait(2500);`;
/* striking the camp: the test camp asked to break as the sim's own camp does when the Company sets out (__iq.strikeCamp) */
const STRIKE = (ms, first) => `${first ? 'if (!q.strikeCamp()) throw new Error("the camp would not strike");' : ''} q.setSpeed(1); await wait(${ms}); q.setSpeed(0); await wait(300);`;
const SHOTS = [
  ['road', 'the camp by the road at night, four, bedrolls', CAMP(1, {loc: 'meadow', kit: {shelter: 'roll', fire: 1, banner: false, cart: null, mules: 0}, wx: 'clear'})],
  ['six', 'the camp by the road at night, six, tents and wagon', CAMP(23.5, {loc: 'meadow', n: 6, kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: 'clear'})],
  ['eve', 'the camp in the evening, people at the fire', CAMP(20, {loc: 'forest', kit: {shelter: 'tarp', fire: 1, banner: true, cart: 'cart', mules: 1}, wx: 'clear'}, 6000)],
  ['dawn', 'the camp by the road at dawn, people at the fire', CAMP(6.3, {loc: 'meadow', kit: {shelter: 'roll', fire: 1, banner: true, cart: 'cart', mules: 1}, wx: 'clear'}, 6000)],
  ['strike1', 'striking the camp, a few seconds in', STRIKE(5000, true)],
  ['strike2', 'striking the camp, later', STRIKE(8000)],
  ['strike3', 'striking the camp, gathered or setting out', STRIKE(9000)],
  ['forward', 'the forward camp at night', FWD(23.5)],
  ['fwdpack1', 'the forward camp packing up for good, a few seconds in', `if (!q.packCamp()) throw new Error('no forward camp'); q.setSpeed(1); await wait(6000); q.setSpeed(0); await wait(300);`],
  ['fwdpack2', 'the forward camp packing up, later', `q.setSpeed(1); await wait(10000); q.setSpeed(0); await wait(300);`],
  ['dungeon', 'the camp inside a long dungeon', NIGHT_IN],
  ['barracks', 'the Guild Quarter barracks at night', BARRACKS]];
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
    q.setSpeed(0); for (let k = 0; k < 60; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); } q.hud.modal = null; q.hud.catchUp = null; });
  for (const [key, what, js] of SHOTS){ if (ONLY && !ONLY.has(key)) continue; const name = `${PRE}_${key}`;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok', what); }
    catch (e){ console.log(name, 'error', what, String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
