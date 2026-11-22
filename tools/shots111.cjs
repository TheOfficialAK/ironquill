// Screenshots for iq-m5-111 (the quest rework) at phone size, 402x874 at 3x: the grouped QUESTS sheet, an offered quest's
// card (giver, portrait, terms, ANSWER BY, the Steward's line, ACCEPT / HAGGLE / FOR GOODWILL / NOT FOR US), a quest in hand
// with THE STORY SO FAR and PURSUE NOW, a choice on its card and on the decision card, the pursued banner and road on the
// realm map with the marks by kind, the Charter's QUESTS switch, a keeper's card (news, work), the building sheet's TALK and
// the marks over heads in a town, a turning point of the story. Usage: node tools/shots111.cjs <outdir> [port] [only,names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots111', PORT = process.argv[3] || process.env.PORT || '8898', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const DAY = 1800, HOUR = 75;
const STAY = place => `const g = q.guild, place = '${place}', party = g.company.members.filter(n => g.heroes[n]).slice(0, 4);
    for (const n of party){ g.heroes[n].injuredUntil = 0; } g.realm.next = null;
    const day = Math.floor(g.clock / ${DAY}) + 1; g.clock = day*${DAY} + 10*${HOUR}; g.realm.lastHour = Math.floor(g.clock/${HOUR}) - 1; g.realm.lastDay = Math.floor(g.clock/${DAY});
    g.realm.trip = {phase: 'home', place, party, carry: [], stand: {}, arrived: g.clock, readyAt: g.clock + 30*${HOUR}, restUntil: g.clock + 2*${HOUR}, events: [], mods: {}, why: 'stays in town'};
    if (g.life){ g.life.place = null; } q.advance(${HOUR}*1.2);`;
const SHOTS = [
  ['quests-sheet', `q.hud.open({k: 'quests', back: 'realm'}); await wait(700);`],
  ['quest-offered', `const QL = await import('/src/sim/questlog.js'), g = q.guild; let e = QL.questLog(g).find(e => e.state === 'offered' && e.src === 'life');
    if (!e){ const L = await import('/src/sim/life.js'), lf = L.fixLife(g), H = Math.floor(g.clock/${HOUR}); const giver = L.population('town').find(p => p.head && p.work === 'smithy') || L.population('town')[0];
      lf.quests.push({id: 994, kind: 'letter', name: 'A Letter to Deliver', giver: giver.id, place: 'town', steps: [{k: 'visit', place: 'saltmere'}], step: 0, state: 'offered', start: H, until: H + 60, text: 'A sealed letter for someone in Saltmere.', words: {place: 'Greywater', place2: 'Saltmere'}, terms: {gold: L.termsGold(g, 'letter')}, beats: [{h: H, text: giver.name + ' asks the guild for help: a sealed letter for someone in Saltmere.'}]}); }
    e = QL.questLog(g).find(e => e.state === 'offered' && e.src === 'life') || QL.questLog(g).find(e => e.state === 'offered'); q.hud.open({k: 'quest', key: e.key, prev: {k: 'quests', back: 'realm'}}); await wait(700);`],
  ['quest-haggled', `const QL = await import('/src/sim/questlog.js'), g = q.guild, e = QL.questLog(g).find(e => e.state === 'offered' && e.src === 'life'); QL.haggle(g, e.key); q.hud.open({k: 'quest', key: e.key, prev: {k: 'quests', back: 'realm'}}); await wait(700);`],
  ['quest-inhand', `const QL = await import('/src/sim/questlog.js'), g = q.guild, e = QL.questLog(g).find(e => e.src === 'life' && ['accepted', 'inhand'].includes(e.state) && (e.beats || []).length > 1) || QL.questLog(g).find(e => ['accepted', 'inhand'].includes(e.state)); q.hud.open({k: 'quest', key: e.key, prev: {k: 'quests', back: 'realm'}}); await wait(700);`],
  ['quest-story', `const QL = await import('/src/sim/questlog.js'), g = q.guild, e = QL.questLog(g).find(e => e.main && e.state !== 'done') || QL.questLog(g).find(e => e.src === 'arc'); q.hud.open({k: 'quest', key: e.key, prev: {k: 'quests', back: 'realm'}}); await wait(700);`],
  ['quest-choice-card', `const L = await import('/src/sim/life.js'), lf = L.fixLife(q.guild); lf.quests.push({id: 993, kind: 'feud', name: 'Bad Blood', giver: 'town:4', place: 'town', steps: [{k: 'talk', npc: 'town:5'}, {k: 'talk', npc: 'town:4'}], step: 1, state: 'open', start: 0, until: 1e9, by: 'you', text: 'An old feud in Greywater is about to turn to blood.', other: 'town:5', words: {place: 'Greywater'}, terms: {gold: 0}, beats: [{h: 10, text: 'The guild hears both sides.'}], ask: {at: Math.floor(q.guild.clock/${HOUR}), def: 'peace'}});
    q.hud.open({k: 'realm'}); await wait(900);`],
  ['quest-choice-on-card', `q.hud.open({k: 'quest', key: 'life:993', prev: {k: 'quests', back: 'realm'}}); await wait(700);`],
  ['quest-pursued-realm', `const L = await import('/src/sim/life.js'), QL = await import('/src/sim/questlog.js'), g = q.guild; QL.chooseFork(g, 'life:993', 'peace'); const e = QL.questLog(g).find(e => ['accepted', 'inhand'].includes(e.state) && e.target && (e.target.place || e.target.site) && !e.target.wait); if (e) QL.pursueQuest(g, e.key); q.hud.open({k: 'realm'}); await wait(1200);`],
  ['charter-quests', `q.hud.open({k: 'guild', tab: 'charter'}); await wait(500); q.hud.pages = q.hud.pages || {}; await wait(400);`],
  ['town-keepers', `${STAY('town')} q.hud.open({k: 'town', place: 'town'}); for (let i = 0; i < 80 && !(q.town && q.town.place === 'town' && q.town.ready); i++) await wait(250); await wait(3000);`],
  ['building-talk', `const L = await import('/src/sim/life.js'); const p = L.population('town').find(p => p.head && p.work === 'smithy') || L.population('town').find(p => p.head); q.hud.open({k: 'building', place: 'town', service: p.work, back: 'town'}); await wait(700);`],
  ['talk-card', `const L = await import('/src/sim/life.js'); const p = L.population('town').find(p => p.head && p.work === 'smithy') || L.population('town').find(p => p.head); q.hud.openTalk(p.id); await wait(700);`],
  ['talk-news', `const K = await import('/src/sim/keepers.js'), L = await import('/src/sim/life.js'); const p = L.population('town').find(p => p.head && p.work === 'smithy') || L.population('town').find(p => p.head); const A = K.askKeeper(q.guild, p.id, 'news'); q.hud.modal.said = A.text; await wait(700);`],
  ['turning-point', `const A = await import('/src/sim/arcs.js'), g = q.guild; A.fixArcs(g); g.arcs.on.main4 = {step: A.arcById('main4').steps.map(s => s.k).lastIndexOf('choice'), since: 0, hours: 0, beats: [{h: 1, text: 'In the Ashen Court the third page tells the truth.'}]}; g.arcs.ask = {id: 'main4', at: Math.floor(g.clock/${HOUR}), def: 'Steady'}; q.hud.open({k: 'realm'}); await wait(900);`]];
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
