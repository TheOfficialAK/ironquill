// Screenshots for more to do in every place (iq-m5-042) at phone size: each signature's own building (shut, by day), each
// signature played in its building with the Company in it (open), the cabinet of curiosities in the archive and its
// sheet, a town's standing in the header with its tip, and the Steward's next-stop card explaining a feast.
// Needs the local server (python3 -m http.server 8765, or PORT=...) and Playwright.
// Usage: node tools/placeshots.cjs <outdir> [name,name,...]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/places', PORT = process.env.PORT || 8765, ONLY = process.argv[3] ? process.argv[3].split(',') : null;
const want = n => !ONLY || ONLY.includes(n);
/* [file, place, building, set piece, hour, open (a Company hero inside)] */
const SIGS = [['fishmarket', 'saltmere', 'fishhall', 'nightmarket', 3.5, 'The night fish market opens under its lanterns in Saltmere.'], ['eelrun', 'reedmarsh', 'weirs', 'eelrun', 22, 'The eels run at the dark of the moon: all Reedmarsh is out on the weirs with nets and lanterns.'],
  ['talltales', 'town', 'taleroom', 'talltales', 20.5, 'It is tale night at the Drowned Lantern in Greywater: the tale room is packed to the rafters.'],
  ['notables', 'millbrook', 'parlour', 'notables', 20, 'Someone worth meeting has come in off the coach to the parlour at Millbrook.'], ['harvest', 'thornby', 'barn', 'harvest', 15, 'Thornby keeps its Harvest Home: the last sheaf is cut, and there is supper in the harvest barn.'],
  ['fortune', 'dyn_fair_shot', 'fortune', 'fortune', 14, 'The fortune-teller lights her lamp at Hob\'s Midsummer Fair.']];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  // a travelling fair to stand the fortune-teller's tent in (a changing-world place, as sim/changes.js makes them)
  await p.evaluate(async () => { const W = await import('./src/sim/world.js'); if (!W.placeById('dyn_fair_shot')) W.PLACES.push({id: 'dyn_fair_shot', name: 'Hob\'s Midsummer Fair', kind: 'fair', region: 'heartland', node: 'w3', x: 1720, y: 2080, size: 1, pop: 32, districts: ['fairground'], services: ['market', 'stage', 'arena', 'tavern', 'board'], from: 0, until: 999}); });
  const goTo = async (place, hour, svc, open, piece, text) => p.evaluate(async ([place, hour, svc, open, piece, text]) => { const q = window.__iq, G = q.guild, DAY = 1800;
    q.setSpeed(0); const party = Object.keys(G.heroes).slice(0, 4); G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place, party, carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY});
    for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
    const day = Math.floor(G.clock / DAY) + 1; G.clock = day*DAY + hour*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
    q.hud.open({k: 'town', place}); await new Promise(r => setTimeout(r, 2500)); for (let i = 0; i < 80 && !(q.town && q.town.place === place && q.town.ready); i++) await new Promise(r => setTimeout(r, 250)); await new Promise(r => setTimeout(r, 1000)); const t = q.town; t.stage.tests.length = 0; for (const [k, A] of t.stage.acts){ t.stage.end(A); t.stage.acts.delete(k); }
    const bd = t.L.bld.find(x => x.svc === svc); if (!bd) return 'no building ' + svc;
    t.cam = [bd.x + bd.w/2 + 1, bd.y + bd.h/2 + 1];
    if (open){ const ws = [...t.walkers.values()].filter(w => w.hero), cells = bd.cells || []; ws.slice(0, 2).forEach((w, i) => { const c0 = cells[Math.floor((i + 1)/3*cells.length)] || [bd.x + 1.5, bd.y + 1.5]; w.x = w.px = c0[0]; w.y = w.py = c0[1]; w.path = null; w.goal = c0.slice(); w.wait = 999; }); }
    if (piece) q.testHappen(piece, {at: 'sig', text});
    return bd.name; }, [place, hour, svc, open, piece, text]);
  for (const [file, place, svc, piece, hour, text] of SIGS){
    if (want('bld-' + file)){ const r = await goTo(place, 11, svc, false, null); await p.waitForTimeout(2500); await p.screenshot({path: `${OUT}/bld-${file}.png`}); console.log('shot bld-' + file, r); }
    if (want('sig-' + file)){ const r = await goTo(place, hour, svc, true, piece, text); await p.waitForTimeout(9000); await p.evaluate(svc => { const t = window.__iq.town, bd = t.L.bld.find(x => x.svc === svc); if (bd) t.cam = [bd.x + bd.w/2 + 1, bd.y + bd.h/2 + 1]; }, svc); await p.waitForTimeout(1500); await p.screenshot({path: `${OUT}/sig-${file}.png`}); console.log('shot sig-' + file, r); } }
  // a town's own standing in its header, with the tip for its step open
  if (want('standing-tip')){ await goTo('saltmere', 11, 'fishhall', false, null); await p.evaluate(async () => { const q = window.__iq, G = q.guild; const L = G.life || (G.life = {}); L.places = L.places || {}; L.places.saltmere = Object.assign(L.places.saltmere || {visits: 9, price: 1, fest: -1, last: 0}, {regard: 41});
      await new Promise(r => setTimeout(r, 400)); q.hud.tip('pstanding:2', {x: 12, y: 40, w: 80, h: 12}); }); await p.waitForTimeout(800); await p.screenshot({path: `${OUT}/standing-tip.png`}); console.log('shot standing-tip'); }
  // the crier calls the guild's new standing in the square
  if (want('sig-standing')){ await goTo('town', 11, 'taleroom', false, null); await p.evaluate(() => { const q = window.__iq, t = q.town; t.cam = t.L.square.slice(); q.testHappen('standing', {at: 'sig', text: 'The crier of Greywater calls it in the square: the guild are Friends here now.'}); }); await p.waitForTimeout(9000); await p.screenshot({path: `${OUT}/sig-standing.png`}); console.log('shot sig-standing'); }
  // the cabinet of curiosities: in the archive (its sheet open, so the building stands open) and as a sheet
  if (want('cabinet') || want('cabinet-sheet')){ await p.evaluate(async () => { const q = window.__iq, G = q.guild, CU = await import('./src/sim/curios.js');
      G.rooms.archive = Math.max(1, G.rooms.archive || 0); G.realm.trip = {phase: 'home', place: 'hall', party: Object.keys(G.heroes).slice(0, 4), readyAt: G.clock + 9999};
      G.cabinet = []; const ids = Object.keys(CU.CURIOS); for (const id of ids.filter((k, i) => i % 3 === 0).concat(['vm_tankard', 'vm_feather', 'vm_hook', 'vm_pearl', 'vm_chip', 'vm_signet', 'vm_compass', 'vm_badge', 'vm_dolly', 'vm_ferrule'])) if (!G.cabinet.some(c => c.id === id)) G.cabinet.push({kind: 'curio', id, name: CU.CURIOS[id].name, from: `Found by Brann in ${id.startsWith('vm') ? 'Greywater' : 'Saltmere'}`, day: 12});
      CU.newSets(G); { const D = 1800; G.clock = (Math.floor(G.clock / D) + 1)*D + 12.5*D/24; q.advance(1); } q.hud.modal = null; q.hud.open({k: 'hallmap'}); for (let i = 0; i < 40 && !(q.hall.L && q.hall.L.rooms.archive); i++) await new Promise(r => setTimeout(r, 250)); q.hud.open({k: 'room', id: 'archive', back: 'hallmap'}); q.hud.tipOpen = null; const cab = (q.hall.objs || []).find(o => o.type === 'curio_cabinet'), r0 = q.hall.L.rooms.archive; q.hall.cam = cab ? [cab.x + 1.5, cab.y + 4.5] : [r0.x + r0.w/2 + 3, r0.y + r0.h/2 + 5]; q.zoom(2.8, 'hall'); });
    await p.waitForTimeout(3500); if (want('cabinet')){ await p.screenshot({path: `${OUT}/cabinet-archive.png`}); console.log('shot cabinet-archive'); }
    if (want('cabinet-sheet')){ await p.evaluate(() => (window.__iq.hud.tipOpen = null, window.__iq.hud.open({k: 'curios', back: 'hallmap'}))); await p.waitForTimeout(1200); await p.screenshot({path: `${OUT}/cabinet-sheet.png`}); console.log('shot cabinet-sheet'); } }
  // the Steward's next-stop card explaining a feast: the Company in Millbrook, the Eel Run in Reedmarsh coming
  if (want('steward-feast')){ const r = await p.evaluate(async () => { const q = window.__iq, G = q.guild, DAY = 1800, CO = await import('./src/sim/company.js'), PL = await import('./src/sim/places.js');
      q.hud.tipOpen = null; G.realm.next = null; G.realm.feastSteer = null; G.realm.feasts = {}; G.charter.feasts = true; G.realm.trip = {phase: 'home', place: 'millbrook', party: Object.keys(G.heroes).slice(0, 4), carry: [], readyAt: G.clock + 9999};
      let H = Math.floor(G.clock/(DAY/24)); for (let k = 0; k < 24*60; k++){ G.realm.lastHour = H + k; G.clock = (H + k)*DAY/24; const F = CO.stewardFeast(G, 'millbrook'); if (F && !F.here && F.q.k === 'eelrun') break; }
      q.hud.open({k: 'company', tab: 'next', back: 'realm'}); await new Promise(r => setTimeout(r, 1200)); const F = CO.stewardFeast(G, 'millbrook'); return F ? F.why : 'none'; });
    await p.waitForTimeout(800); await p.screenshot({path: `${OUT}/steward-feast.png`}); console.log('shot steward-feast', r); }
  if (errs.length) console.log('errors:', [...new Set(errs)].slice(0, 12).join('\n'));
  await b.close();
})();
