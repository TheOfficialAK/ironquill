// The handbook, short (iq-m5-329): the contents, Common questions, a page with its key points and GO THERE, a key point's
// tip opened by a tap, and where GO THERE lands, on a 402x874 phone (the iPhone 17 Pro shape). Needs the local server and
// Playwright. Prints each shot's sheet and whether anything on it was cut short.
// Usage: PORT=8765 node tools/shots329.cjs <outdir> [name,name]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots329', ONLY = process.argv[3] ? new Set(process.argv[3].split(',')) : null, PORT = process.env.PORT || 8765;
const SHOTS = [
  ['contents', `q.hud.open({k: 'handbook', back: 'hallmap'});`],
  ['questions', `q.hud.open({k: 'handbook', page: 'questions', back: 'hallmap'});`],
  ['questions2', `q.hud.open({k: 'handbook', page: 'questions', back: 'hallmap'}); q.hud.modal.pg = {hb_questions: 1};`],
  ['company', `q.hud.open({k: 'handbook', page: 'company', back: 'hallmap'});`],
  ['rareskills', `q.hud.open({k: 'handbook', page: 'rareskills', back: 'hallmap'});`],
  ['cult', `q.hud.open({k: 'handbook', page: 'cult', back: 'hallmap'});`],
  ['keytip', `q.hud.open({k: 'handbook', page: 'steward', back: 'hallmap'}); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const h = q.hud.hits.find(z => z.tip === 'reserve'); if (h) q.hud.tip(h.tip, h);`],
  ['gothere', `q.hud.open({k: 'handbook', page: 'steward', back: 'hallmap'}); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const M = await import('/src/view/handbooksheet.js'), H = await import('/src/view/handbook.js'); M.goThere(q.hud, H.pageById('steward'));`],
];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
  await p.addStyleTag({content: '#safe{height:62px !important} #safeb{height:34px !important}'});
  await p.evaluate(() => { window.dispatchEvent(new Event('resize')); try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} }); await p.waitForTimeout(1300);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.hud.modal = null; q.hud.showResult = null; });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.has(name)) continue;
    const r = await p.evaluate(async js => { const q = window.__iq; q.hud.note = null; q.hud.tipClose();
      await (new Function('q', 'return (async () => {' + js + '})()'))(q);
      await new Promise(r => setTimeout(r, 600));
      return {sheet: q.hud.modal && q.hud.modal.k, page: q.hud.modal && q.hud.modal.page, tip: q.hud.tipOpen && q.hud.tipOpen.t.title, tipsHere: q.hud.hits.filter(z => typeof z.tip === 'string').length}; }, js);
    console.log(name.padEnd(11), JSON.stringify(r));
    await p.screenshot({path: `${OUT}/${name}.png`}); }
  if (errs.length) console.log('page errors', errs.slice(0, 5));
  await b.close();
})();
