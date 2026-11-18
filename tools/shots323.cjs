// Screenshots for iq-m5-323 (the forward camp redesigned, one line to one place, no "undefined" on the map) at phone
// size, 402x874 at 2x: the realm map at Highmoor with the Company on the road in, a forward camp there and the pursued
// quest in Highmoor (one dotted line, its hours at the end, the camp outside the walls); the same with the quest
// somewhere further on (its road on from where the Company is); the forward camp's scene by day and by night.
// Usage: node tools/shots323.cjs <outdir> [port] [prefix]   (serve the folder first: python3 -m http.server <port>)
//        ONLY=realm,realm2,day,night to take some of them
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/shots323', PORT = process.argv[3] || process.env.PORT || '19323', PRE = process.argv[4] || 'c323';
const AT = (hour) => `const g = q.guild, D = (await import('/src/sim/realm.js')), day = Math.floor(g.clock / D.DAY) + 1; g.clock = day*D.DAY + ${hour}*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR) - 1; g.realm.lastDay = Math.floor(g.clock/D.DAY); q.setSpeed(0);`;
const CAMP = `const C = await import('/src/sim/company.js'); q.testCamp(null);
  g.realm.camp = {id: 'camp:highmoor', place: 'highmoor', at: g.clock - 3*D.DAY, last: g.clock, paidDay: Math.floor(g.clock/D.DAY), setup: 0, daily: 0, stash: [], by: 'player', pt: C.campPt('highmoor'), msgDay: Math.floor(g.clock/D.DAY)};`;
const QUEST = where => `const L = await import('/src/sim/life.js'), QL = await import('/src/sim/questlog.js'), lf = L.fixLife(g); lf.quests = lf.quests.filter(z => z.id !== 993);
  lf.quests.push({id: 993, kind: 'letter', name: "A Rival's Wager", giver: 'town:3', place: 'town', steps: [{k: 'visit', place: '${where}'}], step: 0, state: 'open', start: 0, until: 1e9, by: 'player', text: 'A wager to settle.'});
  QL.trackQuest(g, 'life:993');`;
const ROAD = `const path = C.pathBetween('town', 'highmoor', g), hrs = C.legHours(g, path);
  g.realm.next = null; g.realm.trip = {phase: 'out', kind: 'move', dest: 'highmoor', path, legs: path.legs, start: g.clock - hrs*.8*D.HOUR, end: g.clock + hrs*.2*D.HOUR, party: g.company.members.slice(), carry: [], events: []};
  const pt = C.placePt('highmoor'); q.hud.open({k: 'realm'}); q.realm.setZoom(2); q.realm.follow = false; q.realm.cam = [pt[0] + 10, pt[1] + 50]; await wait(2500);`;
const FWD = `${CAMP} g.realm.trip = {phase: 'home', place: 'camp:highmoor', party: g.company.members.slice(), carry: [], start: g.clock, readyAt: g.clock + 9*D.HOUR};
  q.hud.open({k: 'camp'}); q.setSpeed(1); await wait(500); for (let k = 0; k < 6; k++){ await wait(2500); } q.setSpeed(0); await wait(1200);`;
const SHOTS = [
  ['realm', 'the realm map at Highmoor: the Company on the road in, the forward camp, the pursued quest in Highmoor', `${AT(13)} ${CAMP} ${QUEST('highmoor')} ${ROAD}`],
  ['realm2', 'the same, the pursued quest further on at Saltmere', `${AT(13)} ${CAMP} ${QUEST('saltmere')} ${ROAD} q.zoom(1, 'realm'); const sp = C.placePt('highmoor'); q.realm.cam = [sp[0] + 120, sp[1] + 60]; await wait(2500);`],
  ['realmnight', 'the realm map at Highmoor by night, the Company resting at the forward camp', `${AT(22.5)} ${CAMP} g.realm.trip = {phase: 'home', place: 'camp:highmoor', party: g.company.members.slice(), carry: [], start: g.clock, readyAt: g.clock + 9*D.HOUR}; const pt = C.placePt('highmoor'); q.hud.open({k: 'realm'}); q.realm.setZoom(2); q.realm.follow = false; q.realm.cam = [pt[0] + 10, pt[1] + 50]; await wait(400); if (q.realm.campSpot){ const sp = q.realm.campSpot(g.realm.camp); q.realm.cam = [sp[0], sp[1] + 30]; } await wait(2500);`],
  ['realmcamp', 'the realm map: the forward camp outside Highmoor by day, close', `${AT(13)} ${CAMP} g.realm.trip = {phase: 'home', place: 'highmoor', party: g.company.members.slice(), carry: [], start: g.clock, readyAt: g.clock + 9*D.HOUR}; q.hud.open({k: 'realm'}); q.realm.setZoom(2); q.realm.follow = false; await wait(400); const sp = q.realm.campSpot ? q.realm.campSpot(g.realm.camp) : g.realm.camp.pt; q.realm.cam = [sp[0], sp[1] + 30]; await wait(2500);`],
  ['day', 'the forward camp by day', `${AT(14)} ${FWD}`],
  ['night', 'the forward camp at night', `${AT(23.5)} ${FWD}`],
  ['dayfar', 'the forward camp by day, zoomed out', `${AT(14)} ${FWD} const CF = await import('/src/view/campframe.js'), z0 = [CF.CAMP_FRAME.zMin, CF.CAMP_FRAME.zMax]; CF.CAMP_FRAME.zMin = CF.CAMP_FRAME.zMax = .8; q.campMap.cc.key = null; await wait(3000); CF.CAMP_FRAME.zMin = z0[0]; CF.CAMP_FRAME.zMax = z0[1];`],
  ['nightfar', 'the forward camp at night, zoomed out', `${AT(23.5)} ${FWD} const CF = await import('/src/view/campframe.js'), z0 = [CF.CAMP_FRAME.zMin, CF.CAMP_FRAME.zMax]; CF.CAMP_FRAME.zMin = CF.CAMP_FRAME.zMax = .8; q.campMap.cc.key = null; await wait(3000); CF.CAMP_FRAME.zMin = z0[0]; CF.CAMP_FRAME.zMax = z0[1];`],
  ['guard', 'the forward camp by day, a guard tapped: their card', `${AT(10)} ${FWD} q.hud.onNpc('guard2'); await wait(800);`]];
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
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.hud.modal = null; await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok', what); }
    catch (e){ console.log(name, 'error', what, String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
