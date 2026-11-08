// Shots for the Heat dial and the commissions (iq-m5-199): the Charter's pages (the dial with its modifiers), a contract
// under Heat (the dungeon's header and the contract's card), the guild board's commissions as pinned notes and the quest
// book's COMMISSIONS group, a met weekly's choice of three.
// Usage: python3 -m http.server <port> (in the checkout), then node tools/shots199.cjs <dir> [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/heat199', PORT = process.argv[3] || process.env.PORT || 8765;
const STATES = [
  ['charter_p0', `q.hud.open({k: 'charter', prev: {k: 'guild'}});`],
  ['charter_p1', `q.hud.open({k: 'charter', prev: {k: 'guild'}}); q.hud.modal.pg = {charter: 1};`],
  ['charter_p2', `q.hud.open({k: 'charter', prev: {k: 'guild'}}); q.hud.modal.pg = {charter: 2};`],
  ['charter_closed', `const R = q.guild.realm, was = R.rank; R.rank = 'F'; q.hud.open({k: 'charter', prev: {k: 'guild'}}); q.hud.modal.pg = {charter: 1}; await w(900); q.shotNow = true; R.rank = was;`],
  ['notices', `q.hud.open({k: 'notices', prev: {k: 'guild'}});`],
  ['notices_p1', `q.hud.open({k: 'notices', prev: {k: 'guild'}}); q.hud.modal.pg = {board: 1};`],
  ['book_quests', `q.hud.open({k: 'quests', back: 'realm'});`],
  ['weekly_choice', `const C = await import('/src/sim/commissions.js'), L = C.fixComm(q.guild).list, wk = L.find(c => c.size === 'w'); if (wk){ wk.got = wk.need; wk.done = (await import('/src/sim/realm.js')).dayNo(q.guild); } q.hud.open({k: 'notices', prev: {k: 'guild'}});`],
  ['contract_heat', `const H = await import('/src/sim/heat.js'), La = await import('/src/sim/ladder.js'), heat = {n: 2, mods: ['mod:cursed', 'hunted']}; q.hud.modal = null;
     q.testRun({site: 'palewatch', seed: 4242, heat, ladder: H.applyHeat(La.planLadder({grade: 3, floors: 4, seed: 4242, site: 'palewatch'}), heat, 4, 4242)}); for (let i = 0; i < 40; i++) q.step(20);`],
  ['contract_card', `q.hud.open({k: 'contract'});`],
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']}), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.addStyleTag({content: `#safe{height:62px !important} #safeb{height:34px !important}`});
  await p.evaluate(() => { window.dispatchEvent(new Event('resize')); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} });
  // a guild some way on: rank C, the dial at 2 with a modifier barred, some days of commissions on the board
  await p.evaluate(async () => { const q = window.__iq, G = q.guild; q.setSpeed(0); G.realm.welcomed = true; G.realm.rank = 'C';
    const H = await import('/src/sim/heat.js'); H.fixHeat(G); H.setHeat(G, 2); H.barMod(G, 'mod:echoing', true);
    for (let h = 0; h < 24*4; h++) q.advance(75); q.hud.modal = null; q.hud.showResult = null; });
  for (const [name, js] of STATES){
    const r = await p.evaluate(async js => { const q = window.__iq, w = ms => new Promise(r => setTimeout(r, ms)); q.hud.note = null;
      await (new Function('q', 'w', 'return (async () => {' + js + '})()'))(q, w); await w(900); return {k: q.hud.modal && q.hud.modal.k, mode: q.hud.mode}; }, js);
    await p.screenshot({path: `${OUT}/${name}.png`});
    console.log(name.padEnd(16), (r.k || '-').padEnd(9), r.mode);
  }
  console.log(errs.length ? 'errors ' + errs.join('\n') : 'no page errors');
  await b.close();
})();
