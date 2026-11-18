// The path's second step (iq-m5-319): the hero pages of heroes in their higher forms (the guild's and the dungeon's), a
// HEROES list with the forms in the path's place and the dot, the founders' looks in the Guild Quarter, front and back.
// ALL=1 also shoots the guild's hero page for every one of the 18 forms (a hero's calling and path set to each in turn).
// Serve the folder first (python3 -m http.server <port>).
// Usage: node tools/shots319.cjs <outdir> [prefix] [port] [names]
const { chromium } = require('playwright');
const OUT = process.argv[2] || '/tmp/shots319', PRE = process.argv[3] || 'after', PORT = process.argv[4] || process.env.PORT || '19319', ONLY = process.argv[5] ? process.argv[5].split(',') : null;
const PATHS = {knight: ['guardian', 'warlord'], paladin: ['templar', 'lightwarden'], berserker: ['bloodrager', 'ravager'], ranger: ['beastmaster', 'sharpshooter'], rogue: ['assassin', 'trickster'], mage: ['pyromancer', 'frostweaver'], cleric: ['oracle', 'inquisitor'], warlock: ['demonologist', 'hexblade'], bard: ['skald', 'minstrel']};
const formed = `const g = q.guild, CO = await import('/src/sim/company.js'), PF = await import('/src/sim/pathforms.js'); CO.fixCompany(g); g.realm.trip = null;
  const nat = {paladin: 'lightwarden', ranger: 'beastmaster', mage: 'frostweaver', berserker: 'ravager'};
  for (const n of Object.keys(g.heroes)){ const h = g.heroes[n]; h.lv = 46; h.xp = 0; h.sub = nat[h.cls] || h.sub || null; delete h._lk; } PF.formsHour(g); q.hud.catchUp = null; g.realm.welcomed = true;`;
const Q = [];
Q.push(['heroes-list', formed + `q.hud.modal = null; q.hud.open({k: 'roster'}); await wait(900);`]);
for (const n of ['Brann', 'Wren', 'Odrin', 'Brynja']) Q.push(['ghero-' + n.toLowerCase(), formed + `q.hud.modal = null; q.hud.open({k: 'ghero', name: '${n}'}); await wait(1200);`]);
Q.push(['dungeon-hero', formed + `const r = q.testRun({site: 'palewatch', seed: 319}); q.step(200); q.hud.modal = null; q.hud.open({k: 'hero', id: r.heroes[0].id}); await wait(1200);`]);
Q.push(['dungeon-fight', formed + `const r = q.testRun({site: 'palewatch', seed: 321}); q.hud.modal = null; let k = 0; while (!r.inFight && k++ < 4000) q.step(5); q.step(60); q.setSpeed(0); q.zoom(2, 'run'); await wait(900);`]);
Q.push(['quarter-looks', formed + `q.hud.modal = null; q.hud.open({k: 'hallmap'}); await wait(400); q.zoom(2.6, 'hall'); const L = q.hall.L, rm = L.rooms.great; q.hall.cam = [rm.x + rm.w/2, rm.y + rm.h/2]; q.setSpeed(1); await wait(2400); q.setSpeed(0); await wait(400);`]);
// every form's look on its calling's figure, front and back, three times its size, on a dark sheet (no gear: the plain kit)
Q.push(['looks-sheet', formed + `const W = await import('/src/view/world.js'), RG = await import('/src/view/rig.js'), D = await import('/src/gfx/draw.js'), AM = await import('/src/gfx/atlas-meta.js');
  const cv = document.createElement('canvas'); cv.width = 402; cv.height = 874; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#1a1622'; x.fillRect(0, 0, 402, 874);
  const P = ${JSON.stringify(PATHS)}; let i = 0;
  for (const [cls, two] of Object.entries(P)) for (const p of two){ const col = i % 3, row = Math.floor(i/3), bx = 8 + col*132, by = 6 + row*144; i++;
    for (const back of [0, 1]){ const h = {cls, sub: p, lv: 46, name: 'Look' + cls, gear: {}}, LY = W.heroLayers(h), sx = bx + back*62, sy = by + 8;
      if (!back){ const still = RG.figureStill(LY); if (still) x.drawImage(still, sx, sy, 52*1.15, 80*1.15); }
      else for (const n of LY) D.spr(x, AM.META[n + '_bk'] ? n + '_bk' : n, sx + 30, sy + 84, false, 2.3);
    }
    x.fillStyle = '#e8c0ff'; x.font = '10px monospace'; x.fillText(PF.FORMS[p][0], bx + 4, by + 136); }
  document.body.innerHTML = ''; document.body.appendChild(cv); cv.style.position = 'fixed'; cv.style.left = '0'; cv.style.top = '0'; cv.style.zIndex = 99; await wait(300);`]);
if (process.env.ALL) for (const [cls, two] of Object.entries(PATHS)) for (const p of two) Q.push(['form-' + p, formed + `const h = g.heroes.Brann; h.cls = '${cls}'; h.sub = '${p}'; delete h._lk; delete h.formSeen; PF.formsHour(g); q.hud.modal = null; q.hud.open({k: 'ghero', name: 'Brann'}); await wait(1100);`]);
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch();
  const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; q.setSpeed(0); let k = 0; while (!q.run && k++ < 300) q.advance(300); q.hud.modal = null; });
  for (const [name, js] of Q){ if (ONLY && !ONLY.some(o => name.includes(o))) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name, 'ok'); } catch (e){ console.log(name, 'failed', e.message); } }
  if (errs.length) console.log('page errors:', errs.slice(0, 5).join(' | '));
  await b.close(); })();
