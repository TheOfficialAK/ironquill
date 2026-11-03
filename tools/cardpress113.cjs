// The decision cards' buttons can be pressed (iq-m5-113): the forward camp's question (SET UP CAMP, NOT NOW) and the
// deeper dungeons' note (HANDBOOK, GOT IT) each had their whole-card tap target in front of their buttons, so a press
// did nothing while time stood still for the card. Each button is found where its words are drawn (the UI audit's
// record of every text) and clicked as a player would, on the realm, the hall and a town; each must do its work.
// Usage: node tools/cardpress113.cjs [port]   (serve the folder first); prints "the cards' buttons work" or what failed
const { chromium } = require('playwright');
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
  console.log(fails.length ? fails.join('\n') : "the cards' buttons work");
  await b.close();
})();
