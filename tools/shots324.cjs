// Screenshots for iq-m5-324 at phone size (402x874 at 2x): the town's tavern with every recruit at its tables (Highmoor's
// eight, paged by the arrows; Greywater's four), the stables' choice of mounts (Hrimgard's and Greywater's), a shop's
// shelf in the capital, and the animals at their ease: the forward camp's horses at their rails and the Guild Quarter's
// paddock, a strip of frames a few seconds apart (each frame a file; python3 tools/strip324.py joins them).
// Usage: node tools/shots324.cjs <outdir> [port] [prefix]   (serve the folder first: python3 -m http.server <port>)
//        ONLY=tavern,tavern2,greytavern,stables,greystables,shop,camp,paddock   W=440 H=956 for the 17 Pro Max
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/shots324', PORT = process.argv[3] || process.env.PORT || '18324', PRE = process.argv[4] || 'c324';
const VW = +(process.env.W || 402), VH = +(process.env.H || 874);
const AT = hour => `const g = q.guild, D = (await import('/src/sim/realm.js')), day = Math.floor(g.clock / D.DAY) + 1; g.clock = day*D.DAY + ${hour}*D.HOUR; g.realm.lastHour = Math.floor(g.clock/D.HOUR) - 1; g.realm.lastDay = Math.floor(g.clock/D.DAY) + 1; q.advance(1);`;
const IN = place => `g.realm.renown = Math.max(g.realm.renown || 0, 20000); g.gold = Math.max(g.gold, 900000); g.realm.trip = {phase: 'home', place: '${place}', party: g.company.members.slice(), carry: [], start: g.clock, readyAt: g.clock + 9*D.HOUR};`;
const SVC = (place, svc, bay) => `q.hud.open({k: 'svc', place: '${place}', svc: '${svc}', via: 'person'}); ${bay ? `q.hud.modal.bay = ${bay};` : ''} await wait(1500);`;
const CAMP = `const C = await import('/src/sim/company.js'); q.testCamp(null);
  g.realm.camp = {id: 'camp:highmoor', place: 'highmoor', at: g.clock - 3*D.DAY, last: g.clock, paidDay: Math.floor(g.clock/D.DAY), setup: 0, daily: 0, stash: [], by: 'player', pt: C.campPt('highmoor'), msgDay: Math.floor(g.clock/D.DAY)};
  g.realm.trip = {phase: 'home', place: 'camp:highmoor', party: g.company.members.slice(), carry: [], start: g.clock, readyAt: g.clock + 9*D.HOUR};
  q.hud.open({k: 'camp'}); q.setSpeed(1); await wait(4000);`;
const PADDOCK = `const H = await import('/src/sim/hall.js'); for (const id of Object.keys(H.ROOMS)) g.rooms[id] = 3; g.realm.rank = 'B'; g.realm.welcomed = true; g.project = null;
  g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: 'hall', arrived: g.clock, readyAt: g.clock + 30*D.DAY});
  q.hud.open({k: 'hall'}); q.hud.modal = null; q.setSpeed(1); await wait(3000); const r = q.hall.L.rooms.paddock || q.hall.L.rooms.court; q.hall.cam = [r.x + r.w/2, r.y + r.h/2]; q.zoom(2, 'hall'); await wait(3000);`;
const SHOTS = [
  ['tavern', 'Highmoor\'s tavern in person: the first tables of eight looking for a guild', `${AT(19)} ${IN('highmoor')} ${SVC('highmoor', 'tavern')}`],
  ['tavern2', 'the same, the next tables by the arrow', `${AT(19)} ${IN('highmoor')} ${SVC('highmoor', 'tavern', 1)}`],
  ['tavern3', 'the same, the last tables', `${AT(19)} ${IN('highmoor')} ${SVC('highmoor', 'tavern', 2)}`],
  ['greytavern', 'Greywater\'s tavern: a town\'s four', `${AT(19)} ${IN('town')} ${SVC('town', 'tavern')}`],
  ['stables', 'Hrimgard\'s stables: two mounts up from on foot to choose from', `${AT(11)} ${IN('hrimgard')} g.realm.stable = 0; ${SVC('hrimgard', 'stables')}`],
  ['stables2', 'Hrimgard\'s stables, the wagon picked', `${AT(11)} ${IN('hrimgard')} g.realm.stable = 0; ${SVC('hrimgard', 'stables')} q.hud.modal.sel = 'mount:2'; await wait(800);`],
  ['greystables', 'Greywater\'s stables: the mule and the wagon', `${AT(11)} ${IN('town')} g.realm.stable = 0; q.hud.open({k: 'stables'}); await wait(1500);`],
  ['shop', 'Highmoor\'s market in person: a capital\'s wide shelf', `${AT(11)} ${IN('highmoor')} ${SVC('highmoor', 'market')}`],
  ['camp', 'the forward camp\'s horses at their rails, frame by frame', `${AT(14)} ${CAMP}`, 8],
  ['paddock', 'the Guild Quarter\'s paddock, frame by frame', `${AT(13)} ${PADDOCK}`, 8]];
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: VW, height: VH}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1&fps=free`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
    q.setSpeed(0); for (let k = 0; k < 60; k++){ q.advance(300); if (q.run && !q.run.result) q.step(4000); } q.hud.modal = null; q.hud.catchUp = null; });
  for (const [key, what, js, frames] of SHOTS){ if (ONLY && !ONLY.has(key)) continue; const name = `${PRE}_${key}`;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.hud.modal = null; await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      if (frames){ for (let i = 0; i < frames; i++){ await p.screenshot({path: `${OUT}/${name}_${i}.png`}); await p.waitForTimeout(700); } console.log(name, 'ok', frames, 'frames', what); }
      else { await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok', what); } }
    catch (e){ console.log(name, 'error', what, String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
