// Screenshots for iq-m5-071 (skills on the hero page; following squads and their own quests) at phone size, 402x874 at
// 3x: the dungeon's hero page with its skills, a skill's popup there, the guild's hero page, the Heroes list's SQUADS with
// FOLLOW, the realm map following a squad on a quest with its card, a squad's card from its pennant, the Company
// sheet's SQUADS tab, and the feed with the squads' quests. Usage: node tools/shots71.cjs <outdir> [port] [only,names]   (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots71', PORT = process.argv[3] || process.env.PORT || '8898', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const HOUR = 75;
// play on until a squad is out on a quest of its own (at most a few game weeks), then follow it
const ONQUEST = `const g = q.guild; let s = null; const co = new Set(g.company.members);
  // (the shots want a squad: three heroes outside the Company on the Squads job, copied from the founders when the roster is short)
  const free = Object.keys(g.heroes).filter(n => !co.has(n)); for (const n of free) g.heroes[n].duty = 'party';
  for (let i = free.length, k = 0; i < 4; i++, k++){ const src = g.heroes[g.company.members[k % g.company.members.length]], nm = ['Gisela Pike', 'Theo Rudd', 'Jinx Orme', 'Hal Brook'][i]; g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(src)), {duty: 'party', injuredUntil: 0}); }
  if ((g.gold || 0) < 500) g.gold = 2000; for (let i = 0; i < 24*90 && !s; i++){ q.advance(${HOUR}); if (q.run && !q.run.result) q.step(4000); s = ((g.squads || {}).list || []).find(z => z.trip && z.trip.sq && g.clock < z.trip.done); }
  if (!s) throw new Error('no squad on a quest'); q.hud.modal = null; q.hud.catchUp = null; q.hud.showResult = null;`;
const SHOTS = [
  ['hero-skills', `const g = q.guild, n = Object.keys(g.heroes)[0]; const r = q.testRun({site: 'palewatch', seed: 7}); q.step(300); q.hud.open({k: 'hero', id: r.heroes.find(h => h.skills && h.skills.length).id}); await wait(900);`],
  ['hero-skill-pop', `const m = q.hud.modal, r = q.run, h = r.heroes.find(z => z.id === m.id); m.skill = h.skills[1].id; m.pop = {k: 'skill', id: h.skills[1].id, live: true}; await wait(700);`],
  ['ghero-skills', `const g = q.guild; q.hud.open({k: 'ghero', name: Object.keys(g.heroes)[0], prev: {k: 'roster'}}); await wait(900);`],
  ['roster-squads', ONQUEST + ` q.hud.open({k: 'roster'}); await wait(500); const m = q.hud.modal; m.pg = m.pg || {}; await wait(500);`],
  ['follow-squad', `const g = q.guild, s = g.squads.list.find(z => z.trip && z.trip.sq) || g.squads.list[0]; q.hud.followSquadOn(s.id); await wait(2500);`],
  ['squad-card', `const g = q.guild, s = g.squads.list.find(z => z.trip && z.trip.sq) || g.squads.list[0]; q.hud.followSquad = null; q.hud.open({k: 'group', unit: {k: 'squad', id: s.id}, back: 'realm'}); await wait(800);`],
  ['company-squads', `q.hud.open({k: 'company', tab: 'squads', back: 'realm'}); await wait(800);`],
  ['feed-sheet', `q.hud.open({k: 'feed', back: 'realm'}); await wait(800);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.setDefaultTimeout(600000); await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  // a guild some weeks in, with more heroes so a squad forms
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
    q.setSpeed(0); for (let k = 0; k < 500; k++){ q.advance(300); if (q.run && !q.run.result){ q.step(4000); } } q.hud.modal = null; q.hud.catchUp = null; });

  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
