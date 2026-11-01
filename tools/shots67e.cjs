// Screenshots for iq-m5-067e (the guild is Godhand; Oswin's family name the realm's own) at phone size, 402x874 at 3x:
// the Guild screen and its Charter with the default name, the feed with the archivist's line naming Oswin, the journal,
// the wall, the realm map's hall, and an old save still called Ironquill loaded (it reads Godhand, Oswin by the realm).
// Usage: node tools/shots67e.cjs <outdir> [port] [only,names]   (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots67e', PORT = process.argv[3] || process.env.PORT || '8898', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const oswinLine = `const g = q.guild; g.realm.feed.push({day: Math.floor(g.clock / 1800), text: 'At Greywater\\'s temple the archivist reads the torn charter and goes quiet: Oswin «O»\\'s own hand.'},
  {day: Math.floor(g.clock / 1800), text: 'M: This crypt was sealed by Oswin «O». Look, his seal.'});`;
const SHOTS = [
  ['guild', `q.hud.open({k: 'guild'}); await wait(700);`],
  ['charter', `q.hud.open({k: 'guild', tab: 'charter'}); await wait(700);`],
  ['feed-oswin', oswinLine + `q.hud.open({k: 'feed', back: 'realm'}); await wait(800);`],
  ['journal', `q.hud.journalPage = null; q.hud.open({k: 'guild', tab: 'journal'}); await wait(800);`],
  ['wall', `const g = q.guild, W = await import('/src/sim/wall.js'), L = g.realm.rivals.list.filter(z => z.alive);
    for (const [i, k] of [[0, 'you_good'], [1, 'you_bad'], [2, 'raid_lost'], [3, 'you_rank']]) W.wallPost(g, L[i % L.length], k, {site: "Sexton's Cellar", town: 'Greywater', rank: g.realm.rank, cls: 'mage'});
    q.hud.open({k: 'board', tab: 'wall', back: 'realm'}); await wait(800);`],
  ['realm-hall', `q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(500); const R = await import('/src/sim/realm.js'); q.realm.focus(R.HALL.x, R.HALL.y); q.zoom(3, 'realm'); await wait(2200);`],
  ['ranks', `q.hud.open({k: 'ranks'}); await wait(700);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
    q.setSpeed(0); for (let k = 0; k < 140; k++){ q.advance(300); if (q.run && !q.run.result){ q.step(4000); } } q.hud.modal = null; q.hud.catchUp = null; q.hud.showResult = null; });
  const shoot = async (list, pre) => { for (const [name, js] of list){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${pre}${name}.png`}); console.log(pre + name, 'ok', await p.evaluate(() => [window.__iq.guild.name, window.__iq.guild.realm.founder].join(' / '))); }
    catch (e){ console.log(pre + name, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } } };
  await shoot(SHOTS, '');
  // an old save, still called Ironquill, with Oswin Ironquill baked into its feed: loaded, it reads Godhand and the realm's Oswin
  await p.evaluate(() => { const q = window.__iq, g = JSON.parse(JSON.stringify(q.guild)); g.name = 'Ironquill'; delete g.gname66e; delete g.godhand67e; delete g.realm.founder;
    g.realm.feed.push({day: 3, text: 'At Greywater\'s temple the archivist reads the torn charter and goes quiet: Oswin Ironquill\'s own hand.'}, {day: 4, text: 'Their raid on the Ironquill hall was beaten off.'});
    localStorage.setItem('ironquill.guild', JSON.stringify(g)); });
  await p.reload(); await p.waitForTimeout(3000);
  await p.evaluate(() => { const q = window.__iq; q.setSpeed(0); q.hud.modal = null; q.hud.catchUp = null; q.hud.showResult = null; });
  await shoot([SHOTS[0], ['feed', `q.hud.open({k: 'feed', back: 'realm'}); await wait(800);`]], 'oldsave-');
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
