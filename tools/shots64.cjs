// Screenshots for iq-m5-064 (quests with purpose) at phone size, 402x874 at 3x: the QUESTS log, a quest's card, the
// realm card's next-stop line for a quest (sent there, and tracked), the journal's QUESTS page, heroes in a town about
// the visit's purpose with the follow card and THE COMPANY HERE, three road scenes at their closing moment and their
// closing cards, and the guild wall's threads. A shot of something the build does not have yet logs an error and goes on
// (so the same script takes the before shots).
// Usage: node tools/shots64.cjs <outdir> [port] [only,names]   (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots64', PORT = process.argv[3] || process.env.PORT || '8898', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const DAY = 1800, HOUR = 75;
// a scene played up to a moment: k is how far through (seconds before its end when negative), then the closing card
const SCENE = (id, luck, branch, back, card) => `const t = await q.testScene('${id}', ${luck}, ${branch === null ? 'null' : `'${branch}'`}, ${card ? JSON.stringify(card) : 'null'}); if (t == null) throw new Error('no scene');
  q.setSpeed(0); await wait(400); q.advance(Math.max(1, t - ${back})); await wait(1400);`;
const SHOTS = [
  ['realm', `q.hud.open({k: 'realm'}); await wait(900);`],
  ['realm-goquest', `const QL = await import('/src/sim/questlog.js'), g = q.guild; const e = QL.questLog(g).find(e => ['accepted', 'offered'].includes(e.state) && e.target && (e.target.place || e.target.site) && !e.target.wait);
    if (!e) throw new Error('no quest'); g.qlog.track = null; QL.goQuest(g, e.key); q.hud.open({k: 'realm'}); await wait(900);`],
  ['realm-tracked', `const QL = await import('/src/sim/questlog.js'), g = q.guild; g.realm.next = null; const e = QL.questLog(g).find(e => ['accepted', 'offered'].includes(e.state) && e.target && (e.target.place || e.target.site) && !e.target.wait);
    if (!e) throw new Error('no quest'); QL.trackQuest(g, e.key); q.hud.open({k: 'realm'}); await wait(900);`],
  ['quests-log', `q.hud.open({k: 'quests', back: 'realm'}); await wait(700);`],
  ['quest-card', `const QL = await import('/src/sim/questlog.js'), g = q.guild; const e = QL.questLog(g).find(e => e.tracked) || QL.questLog(g).find(e => e.state === 'accepted'); q.hud.open({k: 'quest', key: e.key, prev: {k: 'quests', back: 'realm'}}); await wait(700);`],
  ['quest-card-offered', `const QL = await import('/src/sim/questlog.js'), g = q.guild; let e = QL.questLog(g).find(e => e.state === 'offered'); if (!e){ const L = await import('/src/sim/life.js'), lf = L.fixLife(g); lf.quests.push({id: 993, kind: 'feud', name: 'Bad Blood', giver: 'town:4', place: 'town', steps: [{k: 'talk', npc: 'town:5'}], step: 0, state: 'offered', start: 0, until: 1e9, text: 'An old feud in Greywater is about to turn to blood.'}); e = QL.questEntry(g, 'life:993'); } q.hud.open({k: 'quest', key: e.key, prev: {k: 'quests', back: 'realm'}}); await wait(700);`],
  ['journal-quests', `q.hud.journalPage = 'quests'; q.hud.open({k: 'guild', tab: 'journal'}); await wait(700);`],
  ['town-purpose-follow', `const g = q.guild, place = 'saltmere', party = g.company.members.filter(n => g.heroes[n]).slice(0, 4);
    for (const n of party){ g.heroes[n].injuredUntil = 0; } g.realm.next = null; if (g.qlog) g.qlog.track = null;
    const day = Math.floor(g.clock / ${DAY}) + 1; g.clock = day*${DAY} + 9*${HOUR}; g.realm.lastHour = Math.floor(g.clock/${HOUR}) - 1; g.realm.lastDay = Math.floor(g.clock/${DAY});
    g.realm.trip = {phase: 'home', place, party, carry: [], stand: {}, arrived: g.clock, readyAt: g.clock + 30*${HOUR}, restUntil: g.clock + 2*${HOUR}, events: [], mods: {}, why: 'stays in Saltmere to restock for the road', purpose: {k: 'restock'}};
    if (g.life){ g.life.place = null; } q.advance(${HOUR}*1.2); q.hud.open({k: 'town', place}); for (let i = 0; i < 80 && !(q.town && q.town.place === place && q.town.ready); i++) await wait(250); await wait(2500);
    const n = party[0]; q.hud.onFollow(n); await wait(3500);`],
  ['town-company-here', `const g = q.guild; q.hud.onFollow(null); q.hud.open({k: 'life', place: 'saltmere', back: 'town'}); await wait(800);`],
  ['scene-ambush-closing', SCENE('ambush', 1, null, 7)],
  ['scene-ambush-card', `q.advance(14); await wait(1600);`],
  ['scene-toll-closing', SCENE('toll', 1, 'pay', 9, {text: 'A toll chain across the road to Greywater. No deal to be had: the Company pays two silver a head and walks on.', gold: -18, renown: 0, mood: -0.01, draughts: 0, hurt: [], detour: 0, luck: -1, lost: false})],
  ['scene-toll-card', `q.advance(14); await wait(1600);`],
  ['scene-hurtknight-closing', SCENE('hurtknight', 1, '1', 12)],
  ['scene-hurtknight-card', `q.advance(16); await wait(1600);`],
  ['scene-shrine-closing', SCENE('shrine', 1, null, 4, {text: 'A wayside shrine on the road to Greywater. The Company stops to pray, and walks on lighter.', gold: 0, renown: 0, mood: 0.04, draughts: 0, hurt: [], detour: 0, luck: 1, lost: false})],
  ['scene-shrine-card', `q.advance(10); await wait(1600);`],
  ['wall', `const g = q.guild; q.hud.showResult = null; q.hud.open({k: 'board', tab: 'wall', back: 'realm'}); await wait(800);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  // a guild some days in: quests taken up and offered, posts on the wall
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
    q.setSpeed(0); for (let k = 0; k < 140; k++){ q.advance(300); if (q.run && !q.run.result){ q.step(4000); } } q.hud.modal = null; q.hud.catchUp = null; });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
