// Screenshots for iq-m5-066e (the guild's name everywhere and its banner) at phone size, 402x874 at 3x: the Charter's
// NAME and BANNER rows, the banner designer with a few designs, the Guild Quarter's banners for three designs (zoomed
// out to see the buildings whole), the realm map's hall and the Company's standard, the boards, and after a rename the
// feed, the wall, the journal and a road scene's lines naming the guild.
// Usage: node tools/shots66e.cjs <outdir> [port] [only,names]   (serve the folder first)
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots66e', PORT = process.argv[3] || process.env.PORT || '8898', ONLY = process.argv[4] ? process.argv[4].split(',') : null;
const ROOMS = ['barracks', 'infirmary', 'tavern', 'forge', 'maproom', 'vault', 'archive', 'chapel', 'trophy', 'yard'];
const design = (div, em, cols) => `{ const LV0 = await import('/src/sim/livery.js'); LV0.setHeraldry(q.guild, '${div}', '${em}'); ${cols ? `LV0.fixLivery(q.guild).cols = ${JSON.stringify(cols)};` : ''} }`;
const hall = (cam, z) => `const g = q.guild; for (const id of ${JSON.stringify(ROOMS)}) g.rooms[id] = 3; g.realm.rank = 'A'; g.project = null; const LV = await import('/src/sim/livery.js'), L = LV.fixLivery(g); L.decor.lanes = {start: 0, ready: 0};
  const D = 1800; g.clock = (Math.floor(g.clock / D) + 1)*D + 11*D/24; q.advance(1); q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(700); const r = q.hall.L.rooms[${JSON.stringify(cam)}];
  q.hall.cam = r ? [r.x + r.w/2, r.y + r.h/2 + 2] : ${JSON.stringify(cam)}; q.zoom(${z}, 'hall'); await wait(3800);`;
const realmAtHall = `const g = q.guild, LV = await import('/src/sim/livery.js'), L = LV.fixLivery(g); L.decor.standard = {start: 0, ready: 0}; g.realm.rank = 'A';
  q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(500); const R = await import('/src/sim/realm.js'); q.realm.focus(R.HALL.x, R.HALL.y); q.zoom(4, 'realm'); await wait(2200);`;
const SHOTS = [
  ['charter', `q.hud.open({k: 'guild', tab: 'charter'}); await wait(700);`],
  ['designer-default', `q.hud.open({k: 'banner', prev: {k: 'guild', tab: 'charter'}}); await wait(700);`],
  ['designer-quarterly-wolf', design('quarterly', 'wolf', ['#7a1e24', '#d8dce4']) + `q.hud.open({k: 'banner', prev: {k: 'guild', tab: 'charter'}}); await wait(700);`],
  ['designer-bend-sun', design('bend', 'sun', ['#24502c', '#e8c860']) + `q.hud.open({k: 'banner', prev: {k: 'guild', tab: 'charter'}}); await wait(700);`],
  ['designer-bordure-tower', design('bordure', 'tower', ['#1c1a22', '#e0b040']) + `q.hud.open({k: 'banner', prev: {k: 'guild', tab: 'charter'}}); await wait(700);`],
  ['hall-quill-blue', design('plain', 'quill', ['#1e2a5a', '#e8b04a']) + hall('great', .55)],
  ['hall-pale-stag-crimson', design('pale', 'stag', ['#7a1e24', '#d8dce4']) + hall('great', .55)],
  ['hall-chevron-crown-green', design('chevron', 'crown', ['#24502c', '#e8c860']) + hall('great', .55)],
  ['hall-close-saltire-key', design('saltire', 'key', ['#4a2a6a', '#d0d0dc']) + hall('great', 1.4)],
  ['yard-poles-quarterly-wolf', design('quarterly', 'wolf', ['#7a1e24', '#d8dce4']) + hall('yard', 1.6)],
  ['realm-hall-quarterly-wolf', design('quarterly', 'wolf', ['#7a1e24', '#d8dce4']) + realmAtHall],
  ['realm-hall-pale-stag', design('pale', 'stag', ['#1e2a5a', '#e8b04a']) + realmAtHall],
  ['realm-company-standard', `q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(500); q.hud.tabTo ? q.hud.tabTo('company') : q.hud.onFindCompany && q.hud.onFindCompany(); q.zoom(4, 'realm'); await wait(2200);`],
  ['ranks', `q.hud.open({k: 'ranks'}); await wait(700);`],
  // a rename, then where the name is read
  // lines that name the guild, written under its first name by the game's own calls (a rival's change of heart, wall posts
  // about the guild), then the rename: they read with the new name
  ['before-rename-wall', `const g = q.guild, Ri = await import('/src/sim/rivals.js'), W = await import('/src/sim/wall.js'), RN = await import('/src/sim/rng.js'), L = g.realm.rivals.list.filter(z => z.alive);
    Ri.touchRival(g, L[0], 60, 'story', 'Fought side by side on the road.'); Ri.touchRival(g, L[1], -60, 'raid', 'Their raid was beaten off.');
    for (const [i, k] of [[2, 'you_good'], [3, 'you_bad'], [4, 'raid_lost'], [5, 'you_rank']]) W.wallPost(g, L[i % L.length], k, {site: "Sexton's Cellar", town: 'Greywater', rank: g.realm.rank, cls: 'mage', deed: 'The Broken Charter'}, RN.rng(70 + i));
    q.hud.open({k: 'board', tab: 'wall', back: 'realm'}); await wait(800);`],
  ['before-rename-feed', `q.hud.open({k: 'feed', back: 'realm'}); await wait(800);`],
  ['renamed-feed', `const GN = await import('/src/sim/guildname.js'); GN.renameGuild(q.guild, 'The Silver Hand'); q.hud.open({k: 'feed', back: 'realm'}); await wait(800);`],
  ['renamed-wall', `q.hud.open({k: 'board', tab: 'wall', back: 'realm'}); await wait(800);`],
  ['renamed-journal', `q.hud.journalPage = null; q.hud.open({k: 'guild', tab: 'journal'}); await wait(800);`],
  ['renamed-charter', `q.hud.open({k: 'guild', tab: 'charter'}); await wait(700);`],
  ['renamed-realm', `q.hud.modal = null; q.hud.open({k: 'realm'}); await wait(500); const R = await import('/src/sim/realm.js'); q.realm.focus(R.HALL.x, R.HALL.y); q.zoom(3, 'realm'); await wait(2000);`],
  ['renamed-scene-rivals-a', `const t = await q.testScene('rivals', 1, null, null); q.setSpeed(0); await wait(400); q.advance(1.5); await wait(900);`],
  ['renamed-scene-rivals-b', `q.advance(1.5); await wait(700);`],
  ['renamed-scene-rivals-c', `q.advance(1.5); await wait(700);`],
  ['renamed-scene-block-a', `const t = await q.testScene('rivalblock', 1, 1, null); q.setSpeed(0); await wait(400); q.advance(2); await wait(900);`],
  ['renamed-scene-block-b', `q.advance(1.5); await wait(700);`],
  ['renamed-scene-block-c', `q.advance(1.5); await wait(700);`],
  ['renamed-scene-block-d', `q.advance(2); await wait(700);`], ['renamed-scene-block-e', `q.advance(2); await wait(700);`], ['renamed-scene-block-f', `q.advance(2); await wait(700);`], ['renamed-scene-block-g', `q.advance(2); await wait(700);`],
  ['renamed-scene-rivalcamp', `const t = await q.testScene('rivalcamp', 1, null, null); q.setSpeed(0); await wait(400); q.advance(6); await wait(900);`]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(), c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 3, hasTouch: true, isMobile: true}), p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  // a guild some days in: a feed, wall posts, rivals met
  await p.evaluate(async () => { const q = window.__iq; try { localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); } catch (e) {}
    q.setSpeed(0); for (let k = 0; k < 140; k++){ q.advance(300); if (q.run && !q.run.result){ q.step(4000); } } q.hud.modal = null; q.hud.catchUp = null; q.hud.showResult = null;
    const R = await import('/src/sim/realm.js'), g = q.guild; for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; } });
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${name}.png`}); console.log(name, 'ok'); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } }
  if (errs.length) console.log('page errors:', [...new Set(errs)].slice(0, 10));
  await b.close();
})();
