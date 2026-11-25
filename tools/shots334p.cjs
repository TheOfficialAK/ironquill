// THE GUILD'S HANDBOOK and the Guild screen grouped down (iq-m5-334p): the handbook's contents, a group, a page, the
// Guild screen and one of its groups, on the iPhone 16 Pro (402 x 874, dsf 2). Usage: node tools/shots334p.cjs <dir> <port> [prefix]
// (run once against a checkout of main for the before shots and once against this one for the after; an older build
// without the groups draws its own contents and Guild screen for the same names)
const { chromium } = require('playwright'), fs = require('fs');
const DIR = process.argv[2], PORT = process.argv[3] || '18690', PRE = process.argv[4] || '';
(async () => {
  fs.mkdirSync(DIR, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.__iq && window.__iq.guild && !(window.__iq.start && window.__iq.start.on), null, {timeout: 180000});
  await p.evaluate(() => { try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1})); } catch (e) {} const q = window.__iq; q.setSpeed(0); q.guild.realm.welcomed = true; });
  const S = {
    hb_contents: `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'handbook', prev: q.hud.modal});`,
    hb_group: `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'handbook', grp: 'heroes', prev: q.hud.modal}); q.hud.modal.pg = {hb_contents: 1};`,
    hb_page: `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'handbook', page: 'skills', prev: q.hud.modal});`,
    guild: `q.hud.modal = null; q.hud.open({k: 'guild'});`,
    guild_group: `q.hud.modal = null; q.hud.open({k: 'guild'}); q.hud.open({k: 'guildgroup', grp: 'run', prev: q.hud.modal}); q.hud.modal.pg = {guildtiles: 1};`};
  for (const [name, js] of Object.entries(S)){
    await p.evaluate(new Function(`return (async () => { const q = window.__iq; ${js} })()`));
    await p.waitForTimeout(900);
    await p.screenshot({path: `${DIR}/${PRE}${name}.png`});
  }
  if (errs.length) console.log('page errors:', errs.slice(0, 5).join(' | '));
  await b.close(); console.log('shots in', DIR);
})();
