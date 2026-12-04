// Screenshots for iq-m5-100 (the Company's camp, watchable) at phone size, 402x874 at 3x: each locale by day and by
// night, rain and snow, the early kit and the late kit, a camp at a dungeon, the carried wounded, several happenings
// mid-play, the realm card's WATCH chip and the camp's card. The files are numbered (camp_01.png ...) and the list of what
// each shows goes to <outdir>/index.txt for the builder only: the user asked that the happenings stay unknown to them
// (3 Nov: "keep it private"), so no file name gives one away.
// Usage: node tools/campshots100.cjs <outdir> [port]   (serve the folder first: setsid python3 -m http.server <port>)
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/campshots100', PORT = process.argv[3] || process.env.PORT || '8931';
const DAY = 1800, HOUR = 75;
// at an hour of the day (the clock set straight, the camp a made-up one shown in place of the real: __iq.testCamp)
const AT = (hour, o, secs) => `const g = q.guild, day = Math.floor(g.clock / ${DAY}) + 1; g.clock = day*${DAY} + ${hour}*${HOUR}; g.realm.lastHour = Math.floor(g.clock/${HOUR}) - 1; g.realm.lastDay = Math.floor(g.clock/${DAY});
  q.setSpeed(0); q.testCamp(${JSON.stringify(o)}); await wait(${secs || 2500});`;
const SHOTS = [
  ['meadow, day, early kit', AT(14, {loc: 'meadow', kit: {shelter: 'roll', fire: 1, banner: false, cart: null, mules: 0}, wx: 'clear'})],
  ['meadow, night, early kit', AT(23, {loc: 'meadow', kit: {shelter: 'roll', fire: 1, banner: false, cart: null, mules: 0}, wx: 'clear'})],
  ['forest, evening, lean-tos', AT(19, {loc: 'forest', kit: {shelter: 'tarp', fire: 1, banner: true, cart: 'cart', mules: 0}, wx: 'cloud', month: 7})],
  ['forest, night, lean-tos, autumn', AT(1, {loc: 'forest', kit: {shelter: 'tarp', fire: 1, banner: true, cart: 'cart', mules: 0}, wx: 'clear', month: 7})],
  ['fen, day, tents', AT(11, {loc: 'fen', kit: {shelter: 'tent', fire: 2, banner: true, cart: 'cart', mules: 1}, wx: 'fog'})],
  ['fen, night', AT(0, {loc: 'fen', kit: {shelter: 'tent', fire: 2, banner: true, cart: 'cart', mules: 1}, wx: 'fog'})],
  ['coast, day, tents', AT(15, {loc: 'coast', kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: 'clear'})],
  ['coast, night', AT(22, {loc: 'coast', kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: 'clear'})],
  ['mountains, day, overhang', AT(13, {loc: 'mountain', kit: {shelter: 'tarp', fire: 1, banner: true, cart: null, mules: 0}, wx: 'cloud'})],
  ['mountains, night', AT(2, {loc: 'mountain', kit: {shelter: 'tarp', fire: 1, banner: true, cart: null, mules: 0}, wx: 'clear'})],
  ['Frostspine snow, day', AT(12, {loc: 'snow', snow: true, kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: 'snow', sev: 2, month: 10})],
  ['Frostspine snow, night, snowing', AT(23, {loc: 'snow', snow: true, kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: 'snow', sev: 3, month: 10})],
  ['Cinder Reach, day', AT(10, {loc: 'cinder', kit: {shelter: 'tent', fire: 2, banner: true, cart: 'cart', mules: 1}, wx: 'cloud'})],
  ['Cinder Reach, night', AT(21, {loc: 'cinder', kit: {shelter: 'tent', fire: 2, banner: true, cart: 'cart', mules: 1}, wx: 'clear'})],
  ['meadow, rain at night, under canvas', AT(2, {loc: 'meadow', kit: {shelter: 'tarp', fire: 1, banner: true, cart: 'cart', mules: 0}, wx: 'rain', sev: 3})],
  ['late kit, six, two carried wounded', 'q.guild.realm.stable = 3; q.guild.realm.rank = "A"; ' + AT(20, {loc: 'meadow', n: 6, carry: '__CARRY__', kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2, colt: 1}, wx: 'clear'})],
  ['dungeon camp, crypt', AT(16, {loc: 'forest', site: 'crypt', siteKind: 2, kit: {shelter: 'tent', fire: 2, banner: true, cart: 'cart', mules: 0}, wx: 'cloud'})],
  ['dungeon camp, cave, night', AT(23, {loc: 'mountain', site: 'crypt', siteKind: 0, kit: {shelter: 'tarp', fire: 1, banner: true, cart: null, mules: 0}, wx: 'clear'})],
  ['happening mid-play 1', AT(19, {loc: 'meadow', id: 'supper', kit: {shelter: 'tarp'}, wx: 'clear'}, 6000)],
  ['happening mid-play 2', AT(23, {loc: 'forest', id: 'eyes', kit: {shelter: 'tarp'}, wx: 'clear'}, 5000)],
  ['happening mid-play 3', AT(20, {loc: 'meadow', id: 'pedlar', kit: {shelter: 'tent'}, wx: 'clear'}, 9000)],
  ['happening mid-play 4', AT(1, {loc: 'forest', id: 'bandits', kit: {shelter: 'tent'}, wx: 'clear'}, 9000)],
  ['happening mid-play 5', AT(22, {loc: 'fen', id: 'fireflies', kit: {shelter: 'tarp'}, wx: 'clear', month: 4}, 6000)],
  ['happening mid-play 6', AT(23, {loc: 'snow', snow: true, id: 'aurora', kit: {shelter: 'tent'}, wx: 'clear', month: 10}, 9000)],
  ['happening mid-play 7', AT(6, {loc: 'meadow', id: 'drill', kit: {shelter: 'roll'}, wx: 'clear'}, 7000)],
  ['realm card WATCH chip (a real camp)', `const g = q.guild; q.testCamp(null); q.setSpeed(0);
    for (let k = 0; k < 200 && !q.campWatch(); k++){ if (q.run && !q.run.result) q.step(4000); q.advance(60); }
    if (!q.campWatch()) throw new Error('the Company never camped'); q.hud.arrived = null; q.hud.open({k: 'realm'}); await wait(1500);`],
  ['the real camp watched', `q.hud.open({k: 'bivouac'}); await wait(2500);`]];
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
    q.setSpeed(0); for (let k = 0; k < 60; k++){ q.advance(300); if (q.run && !q.run.result){ q.step(4000); } } q.hud.modal = null; q.hud.catchUp = null; });
  const idx = []; let n = 0;
  const ONLY = process.env.ONLY ? process.env.ONLY.split(",").map(Number) : null;
  for (const [what, js0] of SHOTS){ n++; if (ONLY && !ONLY.includes(n)) continue; const name = `camp_${String(n).padStart(2, '0')}`, js = js0.replace('"__CARRY__"', 'Object.keys(q.guild.heroes).slice(4, 6)');
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); idx.push(`${name}  ${what}`); console.log(name, 'ok'); }
    catch (e){ idx.push(`${name}  ${what}  (error)`); console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 3).join(' | ')); } }
  // frame time with the camp shown, against the forward camp's view
  const ft = await p.evaluate(async () => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); q.testCamp({loc: 'forest', kit: {shelter: 'tent', fire: 2, banner: true, cart: 'wagon', mules: 2}, wx: 'rain', sev: 2}); await wait(1500);
    const t = []; let last = performance.now(); await new Promise(r => { let k = 0; const f = () => { const now = performance.now(); t.push(now - last); last = now; if (++k < 120) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); t.sort((a, b) => a - b); return {median: t[60], p90: t[108]}; });
  console.log('frame ms (camp)', ft); fs.writeFileSync(`${OUT}/index.txt`, idx.join('\n') + '\n');
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
