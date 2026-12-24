// The decision cards' buttons can be pressed (iq-m5-113): the forward camp's question (SET UP CAMP, NOT NOW) and the
// deeper dungeons' note (HANDBOOK, GOT IT) each had their whole-card tap target in front of their buttons, so a press
// did nothing while time stood still for the card. Each button is found where its words are drawn (the UI audit's
// record of every text) and clicked as a player would, on the realm, the hall and a town; each must do its work.
// iq-m5-324a: the seat's question and the lair door tapped with the touchscreen on the four phones too.
// Usage: node tools/cardpress113.cjs [port]   (serve the folder first); prints "the cards' buttons work" or what failed
const { chromium } = require('./police/fixedguild.cjs');
const PORT = process.argv[2] || process.env.PORT || '8765';
(async () => {
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} const q = window.__iq; if (q.startTest) q.startTest(null); q.setSpeed(0); });
  const find = label => p.evaluate(async label => { globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()};
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const A = globalThis.__IQ_AUDIT; A.on = false; globalThis.__IQ_AUDIT = null;
    const t = A.texts.find(z => z.str.trim() === label); if (!t) return null; const k = innerWidth / t.c; return {x: (t.x + t.w/2)*k, y: (t.y + 4)*k}; }, label);
  const fails = [];
  // the camp's question: answered through hud.onCampAnswer (recorded here, the guild left as it was)
  const camp = `const q = window.__iq, G = q.guild; q.hud.modal = null; G.realm.campAsk = {place: 'highmoor', hours: 31, cost: {setup: 240, daily: 12}, stay: 0}; window.__ans = []; if (!window.__onCamp) window.__onCamp = q.hud.onCampAnswer; q.hud.onCampAnswer = v => { window.__ans.push(v); G.realm.campAsk = null; };`;
  const note = `const q = window.__iq, G = q.guild; G.realm.campAsk = null; const L = await import('/src/sim/ladder.js'); L.fixLadder(G); G.realm.ladder.notes = [{grade: 3, items: L.ladderAt(3).map(x => ({name: x.name, what: x.what}))}];`;
  for (const [where, open] of [['realm', `q.hud.open({k: 'realm'});`], ['hall', `q.hud.open({k: 'hallmap'});`]]){
    for (const [label, want] of [['SET UP CAMP', true], ['NOT NOW', false]]){
      await p.evaluate(async js => { await (new Function('return (async () => {' + js + '})()'))(); }, camp + `const q2 = window.__iq; ${open.replace(/q\./g, 'q2.')}`); await p.waitForTimeout(900);
      const at = await find(label); if (!at){ fails.push(`${where}: ${label} not drawn`); continue; }
      await p.mouse.click(at.x, at.y); await p.waitForTimeout(300);
      const ans = await p.evaluate(() => window.__ans); if (ans.length !== 1 || ans[0] !== want) fails.push(`${where}: ${label} pressed, the camp's answer was ${JSON.stringify(ans)}`); }
    for (const label of ['GOT IT', 'HANDBOOK']){
      await p.evaluate(async js => { await (new Function('return (async () => {' + js + '})()'))(); }, note + `const q2 = window.__iq; ${open.replace(/q\./g, 'q2.')}`); await p.waitForTimeout(900);
      const at = await find(label); if (!at){ fails.push(`${where}: ${label} not drawn`); continue; }
      await p.mouse.click(at.x, at.y); await p.waitForTimeout(400);
      const r = await p.evaluate(async () => { const q = window.__iq, L = await import('/src/sim/ladder.js'); return {left: !!L.nextNote(q.guild), modal: q.hud.modal && q.hud.modal.k}; });
      if (label === 'GOT IT' && r.left) fails.push(`${where}: GOT IT pressed, the note is still up`);
      if (label === 'HANDBOOK' && r.modal !== 'handbook') fails.push(`${where}: HANDBOOK pressed, the sheet is ${r.modal}`); } }
  await p.evaluate(() => { const q = window.__iq; if (window.__onCamp) q.hud.onCampAnswer = window.__onCamp; });
  if (errs.length) fails.push('page errors: ' + [...new Set(errs)].slice(0, 3).join(' | '));
  await c.close();
  // (iq-m5-324a, the user, 21 Nov: "neither of two buttons answers a tap") the seat's question (TAKE, CHOOSE, LATER: its card
  // had been put in front of its own buttons since iq-m5-093) and the lair door (GO IN, FALL BACK), each button tapped with
  // the touchscreen, as on the phone, on the four phones; each must give its answer
  for (const [phone, w, h] of [['iPhone 17 Pro', 402, 874], ['iPhone 16 Pro', 402, 874], ['iPhone 16 Pro Max', 440, 956], ['iPhone 17 Pro Max', 440, 956]]){
    const c2 = await b.newContext({viewport: {width: w, height: h}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p2 = await c2.newPage(), e2 = []; p2.on('pageerror', e => e2.push(String(e)));
    await p2.goto(`http://localhost:${PORT}/?dev=1`); await p2.waitForTimeout(1500); await p2.evaluate(() => localStorage.clear()); await p2.reload();
    await p2.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
    await p2.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {} const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; let k = 0; while (!q.run && k++ < 300) q.advance(300); while (q.run && !q.run.result) q.step(200); q.hud.modal = null; q.hud.showResult = null; });
    const find2 = label => p2.evaluate(async label => { globalThis.__IQ_AUDIT = {on: true, texts: [], boxes: [], missing: new Set()};
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const A = globalThis.__IQ_AUDIT; A.on = false; globalThis.__IQ_AUDIT = null;
      const t = A.texts.filter(z => z.str.trim() === label || z.str.trim().startsWith(label + ' ')).pop(); if (!t) return null; const k = innerWidth / t.c; return {x: (t.x + t.w/2)*k, y: (t.y + 4)*k}; }, label);
    const seat = `const G = q.guild, co = await import('/src/sim/company.js'); for (const [cls, n] of [['cleric', 'Ysolde Marrowby'], ['rogue', 'Pell Ashdown']]) if (!G.heroes[n]) G.heroes[n] = {cls, lv: 9, xp: 0, perks: [], acumen: .6, traits: ['brave'], gear: {}, mood: 0, duty: 'party', came: {by: 'start'}};
      G.realm.rank = 'C'; G.realm.renown = Math.max(G.realm.renown || 0, 15000); G.company.opened = 4; G.company.members = G.company.members.slice(0, 4); G.realm.seatAsk = null; co.seatHour(G);
      G.realm.campAsk = null; const ql = await import('/src/sim/questlog.js'); for (let A, k = 0; (A = ql.questAsk(G)) && k < 9; k++) ql.chooseFork(G, A.key, A.def); q.hud.open({k: 'realm'});`;      /* (one card at a time, by design: a quest's choice or the camp's question left from the first contract on this phone's own realm, its seed by the clock, is put first and dims the rest, so the seat's buttons were never drawn on one phone in four; the Steward's call taken for it first, 20 Dec) */
    for (const label of ['TAKE', 'CHOOSE', 'LATER']){
      await p2.evaluate(async js => { const q = window.__iq; await (new Function('q', 'return (async () => {' + js + '})()'))(q); await new Promise(r => setTimeout(r, 600)); }, seat);
      const at = await find2(label); if (!at){ if (label !== 'TAKE') fails.push(`${phone} seat: ${label} not drawn`); continue; }
      await p2.touchscreen.tap(at.x, at.y); await p2.waitForTimeout(300);
      const ans = await p2.evaluate(() => { const A = window.__iq.guild.realm.seatAsk; return A ? A.answer || null : 'gone'; });
      if (!ans || ans === 'gone' && label !== 'TAKE') fails.push(`${phone} seat: ${label} tapped, the seat's question was not answered (${ans})`); }
    const door = `if (!q.run || q.run.result) q.testRun({seed: 4242, site: 'ashfen', level: 2}); q.step(30); q.hud.modal = null; q.hud.toast = null; q.hud.banner = null; const r = q.run; r.state = 'run'; r.bossName = 'Dreera the Silk-Mother'; r.door = {t: 12, call: {word: 'good', back: false}, odds: .7}; r.doorPick = null; r.doorAt = null; q.hud.doorAsk = null;`;
    for (const [label, want] of [['GO IN', 'in'], ['FALL BACK', 'back']]){
      await p2.evaluate(async js => { const q = window.__iq; await (new Function('q', 'return (async () => {' + js + '})()'))(q); await new Promise(r => setTimeout(r, 600)); }, door);
      const at = await find2(label); if (!at){ fails.push(`${phone} lair door: ${label} not drawn`); continue; }
      await p2.touchscreen.tap(at.x, at.y); await p2.waitForTimeout(300);
      { const early = await p2.evaluate(() => window.__iq.run && window.__iq.run.doorPick); if (early) fails.push(`${phone} lair door: ${label} acted before it was confirmed`);      /* (iq-m5-330c: a press asks first) */
        const cf = await find2('CONFIRM'); if (!cf){ fails.push(`${phone} lair door: ${label} tapped, no CONFIRM asked`); continue; } await p2.touchscreen.tap(cf.x, cf.y); await p2.waitForTimeout(300); }
      const got = await p2.evaluate(() => window.__iq.run && window.__iq.run.doorPick); if (got !== want) fails.push(`${phone} lair door: ${label} tapped, the pick was ${got}`); }
    if (e2.length) fails.push(`${phone}: page errors: ` + [...new Set(e2)].slice(0, 3).join(' | '));
    await c2.close(); }
  console.log(fails.length ? fails.join('\n') : "the cards' buttons work");
  await b.close();
})();
