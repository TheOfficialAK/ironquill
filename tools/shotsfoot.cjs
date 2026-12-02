// The Foot of the Unending and the Unending on the realm map (the user, 2 Dec): the Foot wide and at the usual zoom by day
// and by night (its tents each their own), the record stone's plate tapped (THE UNENDING's records), and the map round the
// Ashgate at zoom 1, 2 and 3 (every dungeon's picture at the one size, the special ones marked, the tower's own picture).
// A late guild, the end game met. Usage: node tools/shotsfoot.cjs <outdir> [prefix] [port]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'docs/shots/foot349', PRE = process.argv[3] || 'after', PORT = process.argv[4] || '8765';
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('ironquill.tips', JSON.stringify({hall: 1, town: 1, tips: 1, realm: 1})); }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const q = window.__iq; if (q.startTest) q.startTest(null); }); await p.waitForTimeout(1500);
  const setup = await p.evaluate(async () => { const q = window.__iq, g = q.guild, EG = await import('/src/sim/endgame.js'), FS = await import('/src/sim/finale.js'), U = await import('/src/sim/unending.js'), R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    q.hud.catchUp = null; g.realm.welcomed = true; g.realm.rank = 'S'; g.clock = Math.max(g.clock || 0, 4*1800 + 1800*.5); for (const s of R.SITES) g.realm.sites[s.id] = Object.assign(g.realm.sites[s.id] || {clears: 1, visits: 1, last: null, quietUntil: 0, grown: 0}, {state: 'charted'});
    for (let s = 1; s < 400; s++){ g.realm.seed = s; if (R.weatherAt(g).k === 'clear') break; }
    const E = EG.fixEnd(g); for (const [k] of EG.NEEDS) E.met[k] = 1; E.done = 1; FS.finaleSnap(g, {name: g.name}); FS.finaleSeen(g);
    g.clock = Math.max(g.clock || 0, 4*1200 + 1200*.5); U.unendingDay(g); q.setSpeed(0);
    q.hud.watchScene = false; q.hud.open({k: 'town', place: U.FOOT_ID}); for (let i = 0; i < 240 && !(q.hud.arriving == null && q.town && q.town.ready && q.town.place === U.FOOT_ID); i++) await wait(250);
    await wait(1500); q.hud.modal = {k: 'town', place: U.FOOT_ID}; const L = q.town.L; return {W: L.d.W, H: L.d.H, guilds: (g.realm.rivals.list || []).filter(z => z.alive && z.banner).length, bld: L.bld.map(b => b.svc).join(' ')}; });
  console.log(JSON.stringify(setup));
  const shot = async (name, js) => { await p.evaluate(js); for (let i = 0; i < 10; i++){ await p.mouse.move(100 + i*15, 400); await p.waitForTimeout(300); } await p.screenshot({path: `${OUT}/${PRE}-${name}.png`}); console.log(name); };
  const day = `q.guild.clock = Math.floor(q.guild.clock/1800)*1800 + 1800*.5; q.guild.realm.lastHour = null; q.advance(1);`, night = `q.guild.clock = Math.floor(q.guild.clock/1800)*1800 + 1800*.94; q.guild.realm.lastHour = null; q.advance(1);`;
  for (const [nm, t] of [['day', day], ['night', night]]){
    await shot(`foot-${nm}-wide`, `(() => { const q = window.__iq, L = q.town.L; ${t} q.town.cam = [L.d.W/2, L.d.H/2]; q.zoom(.75, 'town'); })()`);
    await shot(`foot-${nm}-usual`, `(() => { const q = window.__iq, L = q.town.L; ${t} q.town.cam = [L.d.W/2, L.d.H/2]; q.zoom(1, 'town'); })()`);
    await shot(`foot-${nm}-usual2`, `(() => { const q = window.__iq, L = q.town.L; ${t} q.town.cam = [L.d.W/2, L.d.H/2 + 8]; q.zoom(1.5, 'town'); })()`); }
  { const hit = await p.evaluate(`(() => { const q = window.__iq, L = q.town.L, R = Object.values(L.d.rooms || {}).find(r => r.service === 'recordstone') || (L.d.rooms || []).find && L.d.rooms.find(r => r.service === 'recordstone'); ${day} if (R){ q.town.cam = [R.x + .5, R.y + .5]; q.zoom(2, 'town'); } return !!R; })()`); await p.waitForTimeout(2500);
    const box = await p.evaluate(() => { const t = (window.__iq.hud.tagHits || []).find(t => /^recordstone/.test(String(t.id))); return t && [t.x + t.w/2, t.y + t.h/2, window.__iq.hud.scale || null]; });
    await p.screenshot({path: `${OUT}/${PRE}-stone.png`}); console.log('stone', hit, JSON.stringify(box));
    if (box){ const k = await p.evaluate(() => { const c = document.querySelector('canvas'), r = c.getBoundingClientRect(); return [r.width/c.width*window.devicePixelRatio, r.left, r.top]; }); }
    await p.evaluate(() => { const q = window.__iq, t = (q.hud.tagHits || []).find(t => /^recordstone/.test(String(t.id))), h = t && (q.hud.hits || []).find(z => z.tip === 'recordStone'); if (h && h.fn) h.fn(); else q.hud.open({k: 'unending', back: 'town'}); }); await p.waitForTimeout(1500);
    await p.screenshot({path: `${OUT}/${PRE}-stone-tapped.png`}); console.log('stone-tapped', await p.evaluate(() => JSON.stringify(window.__iq.hud.modal && window.__iq.hud.modal.k))); }
  await p.evaluate(`(() => { const q = window.__iq; ${day} q.hud.modal = null; q.hud.open({k: 'realm'}); })()`); await p.waitForTimeout(2000);
  for (const z of [2, 3, 1]) await shot(`realm-tower-z${z}`, `(async () => { const q = window.__iq, U = await import('/src/sim/unending.js'), T = U.towerOnMap(q.guild); q.realm.follow = false; q.zoom(${z}, 'realm'); const TM = await import('/src/view/towermap.js'); q.realm.focus((T.at[0] + TM.TOWER_SPOT[0])/2, (T.at[1] + TM.TOWER_SPOT[1])/2); })()`);
  console.log(errs.length ? errs.slice(0, 5).join('\n') : 'no page errors'); await b.close(); })();
