// Shots of the third batch's buildings (iq-m5-189) in their towns at phone size. Needs a local server and Playwright.
// Usage: node tools/shots193bld.cjs <outdir> [port] [names]
const { chromium } = require('playwright');
const OUT = process.argv[2], PORT = process.argv[3] || 8791, ONLY = process.argv[4] ? process.argv[4].split(',') : null;
/* [file, place, building, hour, a hero inside, the camera off the building's middle (cells)] */
const LIST = [['furnacehouse', 'cinderhold', 'furnacehouse', 20, 0, [0, 6]], ['smackhouse', 'saltmere', 'smackhouse', 11, 0, [2, 5]], ['lawhouse', 'hrimgard', 'lawhouse', 11, 0, [-5, -1]], ['droveyard', 'thornby', 'droveyard', 11, 0, [-3, 0]],
  ['beastshow', 'dyn_fair_shot', 'beastwagon', 15, 0], ['sluicehouse', 'millbrook', 'sluicehouse', 11, 0], ['cuttershall', 'cinderhold', 'cuttershall', 11, 1], ['customhouse', 'saltmere', 'customhouse', 22, 0], ['fitter', 'hrimgard', 'fitter', 11, 0], ['icehut', 'hrimgard', 'icehut', 8, 0, [-3, 1]], ['cartyard', 'ashby', 'cartyard', 11, 0], ['militia', 'town', 'militiahall', 11, 1]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 1, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  await p.evaluate(async () => { const W = await import('./src/sim/world.js'); if (!W.placeById('dyn_fair_shot')) W.PLACES.push({id: 'dyn_fair_shot', name: 'Hob\'s Midsummer Fair', kind: 'fair', region: 'heartland', node: 'w3', x: 1720, y: 2080, size: 1, pop: 32, districts: ['fairground'], services: ['market', 'stage', 'arena', 'tavern', 'board'], from: 0, until: 999}); });
  for (const [file, place, svc, hour, open, off] of LIST){ if (ONLY && !ONLY.includes(file)) continue;
    const r = await p.evaluate(async ([place, hour, svc, open, off]) => { const q = window.__iq, G = q.guild, DAY = 1800;
      q.setSpeed(0); const party = Object.keys(G.heroes).slice(0, 4); G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place, party, carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY});
      for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
      const day = Math.floor(G.clock / DAY) + 1; G.clock = day*DAY + hour*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
      q.hud.open({k: 'town', place}); await new Promise(r => setTimeout(r, 2500)); for (let i = 0; i < 80 && !(q.town && q.town.place === place && q.town.ready); i++) await new Promise(r => setTimeout(r, 250)); await new Promise(r => setTimeout(r, 1000));
      const t = q.town, bd = t.L.bld.find(x => x.svc === svc); if (!bd) return 'no building ' + svc; t.cam = [bd.x + bd.w/2 + 1 + off[0], bd.y + bd.h/2 + 1 + off[1]];
      if (open){ const ws = [...t.walkers.values()].filter(w => w.hero), cells = bd.cells || []; ws.slice(0, 2).forEach((w, i) => { const c0 = cells[Math.floor((i + 1)/3*cells.length)] || [bd.x + 1.5, bd.y + 1.5]; w.x = c0[0] + .5; w.y = c0[1] + .5; }); }
      return bd.name; }, [place, hour, svc, open, off || [0, 0]]);
    await p.waitForTimeout(3500); await p.screenshot({path: `${OUT}/bld_${file}.png`}); console.log('shot', file, r); }
  console.log(errs.slice(0, 8).join('\n')); await b.close(); })();
