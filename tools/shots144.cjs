// Screenshots for iq-m5-144 (the user's points 10, 15 and 21, 7 Nov) at phone size, 402x874 at 3x:
//   sleepers in each kind of camp (the forward camp, the Company's camp by the road with bedrolls, lean-tos and tents, a
//   camp at a dungeon, the camp inside a long dungeon, groups camped by the road on the realm map at the dead of night),
//   the build queue (the ROOMS tab's plate, a room's sheet with ADD TO YOUR QUEUE, the queue's own sheet), and a lent hero
//   (on the road on the realm map, their card, at the dungeon with the other guild, the day watched).
// Usage: node tools/shots144.cjs <outdir> [port]   (serve the folder first: python3 -m http.server <port>)
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/shots144', PORT = process.argv[3] || process.env.PORT || '19360';
const AT = (hour) => `const g = q.guild, D = (await import('/src/sim/realm.js')), day = Math.floor(g.clock / D.DAY) + 1; g.clock = day*D.DAY + ${hour}*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR) - 1; g.realm.lastDay = Math.floor(g.clock/D.DAY); q.setSpeed(0);`;
const CAMP = (hour, o, ms) => `${AT(hour)} q.testCamp(${JSON.stringify(o)}); await wait(${ms || 4000});`;
const FWD = hour => `${AT(hour)} const C = await import('/src/sim/company.js'); q.testCamp(null);
  g.realm.camp = {id: 'camp:greywater', place: 'greywater', at: g.clock - 3*D.DAY, last: g.clock, paidDay: Math.floor(g.clock/D.DAY), setup: 0, daily: 0, stash: [], by: 'player', pt: C.placePt('greywater'), msgDay: Math.floor(g.clock/D.DAY)};
  g.realm.trip = {phase: 'home', place: 'camp:greywater', party: g.company.members.slice(), carry: [], start: g.clock, readyAt: g.clock + 9*D.HOUR};
  q.hud.open({k: 'camp'}); q.setSpeed(1); await wait(500); for (let k = 0; k < 6; k++){ await wait(2500); } q.zoom(2.2, 'camp'); await wait(1500); q.setSpeed(0);`;
const NIGHT_IN = `const cond = run => run.busy && run.busy.kind === 'night' && run.busy.phase === 'sleep' && run.busy.t > 40 && !run.busy.inFight && run.heroes.filter(h => h.asleep).length >= 3; let got = null;
  for (let seed = 1; seed <= 6 && !got; seed++){ q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.lv = Math.max(h.lv || 1, 75); }
    q.testRun({seed: seed*131, site: 'hollowmere', pzAvoid: []}); const run = q.run; for (let k = 0; k < 9000 && !run.result; k++){ q.step(8); if (cond(run)){ got = seed; break; } } }
  if (!got) throw new Error('no night found'); const run = q.run, N = run.busy, d = run.d, rm = d.rooms[N.room]; for (let y = rm.y - 2; y <= rm.y + rm.h + 1; y++) for (let x = rm.x - 2; x <= rm.x + rm.w + 1; x++) if (y >= 0 && x >= 0 && y < d.H && x < d.W) run.explored[y*d.W + x] = 1; run.cam = [N.x, N.y];
  for (const f of run.foes) if (!f.alive && q.view.dead) q.view.dead.set(f.id, 9); run.events.length = 0; if (q.view.fx) q.view.fx.length = 0; if (q.view.nums) q.view.nums.length = 0; run.bubbles.length = 0;
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(1.9, 'run'); await wait(3500); if (q.view.fx) q.view.fx.length = 0; if (q.view.nums) q.view.nums.length = 0; await wait(600);`;
const QUEUE = `const S = await import('/src/sim/steward.js'), g = q.guild; g.gold = Math.max(g.gold, 2400); g.hallQueue = []; S.queueRoom(g, 'chapel'); S.queueRoom(g, 'forge'); S.queueRoom(g, 'chapel'); S.queueRoom(g, 'yard'); q.setSpeed(0);`;
const LEND = `{ const Ri = await import('/src/sim/rivals.js'), RL = await import('/src/sim/realm.js'), Hh = await import('/src/sim/hall.js'), g = q.guild; q.setSpeed(0); q.testCamp(null);
  if (!Object.keys(g.heroes).some(n => !g.company.members.includes(n) && !(g.heroes[n].injuredUntil > g.clock))){ g.gold += 6000; const r = (g.recruits || []).length ? Hh.hire(g, 0) : 'none'; if (r !== 'ok'){ const f = g.heroes[g.company.members[1]]; g.heroes['Tamsin Reed'] = Object.assign(JSON.parse(JSON.stringify(f)), {gear: {}, duty: 'party', injuredUntil: 0, came: {by: 'start'}}); } }
  if (!(g.realm.loans || []).length){ const r = g.realm.rivals.list.find(z => z.alive), s = RL.SITES.find(z => !z.gone && g.realm.sites[z.id] && g.realm.sites[z.id].state === 'charted' && z.id !== 'crypt');
    g.realm.request = {from: r.id, name: r.name, col: r.banner.cols[0], kind: 'lend', until: g.clock + 6*RL.HOUR, site: s.id, gold: 400, text: ''}; Ri.answerRequest(g, true, () => {}, () => null); }
  if (!(g.realm.loans || []).length) throw new Error('nobody could be lent'); }`;
const LOOK = phase => `{ const L = (await import('/src/sim/loans.js')), RL = await import('/src/sim/realm.js'), g = q.guild; for (let k = 0; k < 400 && g.realm.loans[0] && g.realm.loans[0].phase !== '${phase}'; k++) q.advance(RL.HOUR/4);
  const Ln = g.realm.loans[0]; if (!Ln) throw new Error('the loan ended'); ${phase === 'out' ? 'for (let k = 0; k < 4; k++) q.advance(RL.HOUR/4);' : ''} const A = L.loanAt(g, Ln); q.hud.showResult = null; q.hud.open({k: 'realm'}); await wait(400); const M = q.realmMap; M.follow = false; M.glide = null; M.focus(A.pt[0], A.pt[1]); q.zoom(3, 'realm'); await wait(2500); }`;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',').map(Number)) : null;
const SHOTS = [
  ['forward camp at 23:30, the Company asleep', FWD(23.5)],
  ['forward camp at 22:15, turning in', FWD(22.25)],
  ['the Company\'s camp by the road, bedrolls, 01:00', CAMP(1, {loc: 'meadow', kit: {shelter: 'roll', fire: 1, banner: false, cart: null, mules: 0}, wx: 'clear'})],
  ['the Company\'s camp, lean-tos, 02:00', CAMP(2, {loc: 'forest', kit: {shelter: 'tarp', fire: 1, banner: true, cart: 'cart', mules: 0}, wx: 'clear'})],
  ['the Company\'s camp, tents, 23:00', CAMP(23, {loc: 'coast', kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: 'clear'})],
  ['a camp at a dungeon, night', CAMP(0, {loc: 'mountain', site: 'crypt', siteKind: 0, kit: {shelter: 'roll', fire: 1, banner: true, cart: null, mules: 0}, wx: 'clear'})],
  ['the hall: the ROOMS tab with the queue plate', `${QUEUE} q.hud.open({k: 'guild', tab: 'hall', back: 'hallmap'}); await wait(1200);`],
  ['a room\'s sheet: ADD TO YOUR QUEUE', `q.hud.open({k: 'room', id: 'tavern', back: 'hallmap'}); await wait(1200);`],
  ['the build queue\'s sheet', `q.hud.open({k: 'buildq'}); await wait(1200);`],
  ['a lent hero on the road (realm map)', `{ ${AT(9)} } ${LEND} ${LOOK('out')}`],
  ['a lent hero\'s card', `const g = q.guild, Ln = g.realm.loans[0]; q.hud.open({k: 'group', unit: {k: 'loan', id: Ln.id}, back: 'realm'}); await wait(1200);`],
  ['the lent hero at the dungeon with the other guild', LOOK('job')],
  ['the lent hero\'s card with WATCH THEM WORK', `const g = q.guild, Ln = g.realm.loans[0]; q.hud.open({k: 'group', unit: {k: 'loan', id: Ln.id}, back: 'realm'}); await wait(1200);`],
  ['the day watched', `const g = q.guild, Ln = g.realm.loans[0], e = (g.realm.beyond.list || []).find(z => z.id === Ln.beyond); q.hud.modal = null; if (!q.watchBeyond(e)) throw new Error('could not watch'); await wait(9000);`],
  ['the lent hero on the way home', `${LOOK('back')}`],
  ['groups camped by the road at the dead of night, asleep in bedrolls (realm map)', `{ const L = (await import('/src/sim/loans.js')), RL = await import('/src/sim/realm.js'), g = q.guild; let A = null;
    for (let k = 0; k < 800; k++){ const Ln = g.realm.loans[0]; if (!Ln){ ${LEND} continue; } A = L.loanAt(g, Ln); const hr = (g.clock % RL.DAY)/RL.HOUR; if (A.mode === 'camp' && (hr >= 22.5 || hr < 4)) break; A = null; q.advance(RL.HOUR/4); }
    if (!A) throw new Error('never camped at night'); q.hud.showResult = null; q.hud.open({k: 'realm'}); await wait(400); const M = q.realmMap; M.follow = false; M.glide = null; M.focus(A.pt[0], A.pt[1]); q.zoom(4, 'realm'); q.hud.arrived = null; q.hud.banner = null; await wait(2500); q.hud.arrived = null; q.hud.banner = null; await wait(300); }`],
  ['the realm map\'s sleepers drawn at 8x (sleeping in a bedroll, each cloth; the wounded lying; one sat up on watch)', `const A = await import('/src/view/realmart.js'), cv = document.createElement('canvas'); cv.width = 402; cv.height = 300; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.fillStyle = '#3e5a2c'; c.fillRect(0, 0, 402, 300);
    const L = ['knight|||1', 'ranger|||2', 'mage|||3', 'cleric|||4'], put = (sp, x, y) => { const im = sp.c || sp.cv || sp.img || sp; c.drawImage(im, x, y, im.width*6, im.height*6); };
    L.forEach((lk, i) => put(A.sleeping(lk, i), 10 + i*98, 20)); put(A.lying('ranger|||2'), 10, 120); put(A.person('knight|||1', 'sit', 'r', 0), 140, 110);
    cv.style.cssText = 'position:fixed;left:0;top:200px;width:402px;height:300px;z-index:99;image-rendering:pixelated'; cv.id = 'zz144'; document.body.appendChild(cv); await wait(300);`],
  ['the camp inside a long dungeon', `{ const e = document.getElementById('zz144'); if (e) e.remove(); } ${NIGHT_IN}`]];
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
    q.setSpeed(0); for (let k = 0; k < 60; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); } q.hud.modal = null; q.hud.catchUp = null; });
  const idx = []; let n = 0;
  for (const [what, js] of SHOTS){ n++; const name = `e144_${String(n).padStart(2, '0')}`; if (ONLY && !ONLY.has(n)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); idx.push(`${name}  ${what}`); console.log(name, 'ok', what); }
    catch (e){ idx.push(`${name}  ${what}  (error)`); console.log(name, 'error', what, String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } }
  fs.writeFileSync(`${OUT}/index.txt`, idx.join('\n') + '\n');
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
