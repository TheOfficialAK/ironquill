// Screenshots for more to do in every place (iq-m5-042) at phone size: each signature's own building (shut, by day), each
// signature played in its building with the Company in it (open), the cabinet of curiosities in the archive and its
// sheet, a town's standing in the header with its tip, and the Steward's next-stop card explaining a feast; part 2
// (iq-m5-043): the deep seam's pithead, the hunt lodge and the King's tiltyard (shut, and open with their set pieces), the
// places' own scenes on their maps mid-play, the buildings' sheets (the seam meter, the next hunt, the heralds' board) and
// the journal's LEGENDS page.
// Needs the local server (python3 -m http.server 8765, or PORT=...) and Playwright.
// Usage: node tools/placeshots.cjs <outdir> [name,name,...]
const { chromium } = require('playwright');
const OUT = process.argv[2] || 'shots/places', PORT = process.env.PORT || 8765, ONLY = process.argv[3] ? process.argv[3].split(',') : null;
const want = n => !ONLY || ONLY.includes(n);
/* [file, place, building, set piece, hour, open (a Company hero inside)] */
const SIGS = [['fishmarket', 'saltmere', 'fishhall', 'nightmarket', 3.5, 'The night fish market opens under its lanterns in Saltmere.'], ['eelrun', 'reedmarsh', 'weirs', 'eelrun', 22, 'The eels run at the dark of the moon: all Reedmarsh is out on the weirs with nets and lanterns.'],
  ['talltales', 'town', 'taleroom', 'talltales', 20.5, 'It is tale night at the Drowned Lantern in Greywater: the tale room is packed to the rafters.'],
  ['notables', 'millbrook', 'parlour', 'notables', 20, 'Someone worth meeting has come in off the coach to the parlour at Millbrook.'], ['harvest', 'thornby', 'barn', 'harvest', 15, 'Thornby keeps its Harvest Home: the last sheaf is cut, and there is supper in the harvest barn.'],
  ['fortune', 'dyn_fair_shot', 'fortune', 'fortune', 14, 'The fortune-teller lights her lamp at Hob\'s Midsummer Fair.'],
  // part 2 (iq-m5-043): the deep seam's pithead, the Long Hunt's lodge, the King's tiltyard
  ['seam', 'cinderhold', 'pithead', 'seam', 9, 'The shift bell rings at the pithead of Cinderhold: the Company goes down the deep seam.'], ['longhunt', 'hrimgard', 'lodge', 'longhunt', 6.5, 'Horns at dawn in Hrimgard: the jarl rides out on the Long Hunt into the Frostspine, and the hold\'s hunters with him.'],
  ['lists', 'highmoor', 'tiltyard', 'lists', 11, 'The heralds cry a bout of the King\'s Lists in the tiltyard of Highmoor.'], ['crowning', 'highmoor', 'tiltyard', 'crowning', 15.5, 'The heralds of Highmoor cry the crowning of the King\'s Lists.'],
  // the second batch (iq-m5-047): each place's new building and its set piece (the last number: how far into it the shot is)
  ['courtday', 'highmoor', 'courthall', 'courtday', 11, 'It is court day in Highmoor: the Hall of Petitions opens.', .2], ['launch', 'saltmere', 'shipwrights', 'launch', 12, 'The shipwrights of Saltmere launch a new ship today.', .44],
  ['anviltrial', 'cinderhold', 'anvilhall', 'anviltrial', 11, 'The forgemasters of Cinderhold open the Anvil Trial.', .3], ['saga', 'hrimgard', 'sagahouse', 'saga', 21, 'The skald of Hrimgard tunes his harp in the saga-house.', .3],
  ['stiltraces', 'reedmarsh', 'stiltloft', 'stiltraces', 15, 'It is a feast day in Reedmarsh, and the stilt races are on.', .1], ['regatta', 'town', 'boathouse', 'regatta', 11, 'The Grey regatta is on at Greywater.', .45],
  ['barrowwatch', 'millbrook', 'watchhut', 'barrowwatch', 22.5, 'A lantern goes up on the barrow watch behind the mill at Millbrook.', .3], ['colt', 'thornby', 'coltbarn', 'colt', 10, 'A wild colt is led into the round pen at Thornby.', .2],
  ['wisps', 'fenwick', 'wisphouse', 'wisps', 22.5, 'Lights are moving out on the fen beyond Fenwick.', .3], ['clamp', 'ashby', 'bothy', 'clamp', 21.5, 'The burners of Ashby settle down for the night by their clamps.', .42],
  ['flock', 'coldwater', 'fold', 'flock', 15, 'A storm is coming to Coldwater: the herders whistle the goats down.', .1], ['lifeboat', 'gullhaven', 'lifeboathouse', 'lifeboat', 14, 'A ship is on the rocks off Gullhaven in the storm.', .3],
  ['wake', 'thornby', 'churchhouse', 'wake', 11, 'Thornby keeps its saint\'s day as its wake.', .55], ['prizering', 'dyn_fair_shot', 'prizebooth', 'prizering', 14, 'The fair\'s strongman calls for challengers at the prize ring.', .2]];
(async () => {
  require('fs').mkdirSync(OUT, {recursive: true});
  const b = await chromium.launch(); const c = await b.newContext({viewport: {width: 402, height: 874}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}); const p = await c.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(2500);
  // a travelling fair to stand the fortune-teller's tent in (a changing-world place, as sim/changes.js makes them)
  await p.evaluate(async () => { const W = await import('./src/sim/world.js'); if (!W.placeById('dyn_fair_shot')) W.PLACES.push({id: 'dyn_fair_shot', name: 'Hob\'s Midsummer Fair', kind: 'fair', region: 'heartland', node: 'w3', x: 1720, y: 2080, size: 1, pop: 32, districts: ['fairground'], services: ['market', 'stage', 'arena', 'tavern', 'board'], from: 0, until: 999}); });
  const goTo = async (place, hour, svc, open, piece, text, k0) => p.evaluate(async ([place, hour, svc, open, piece, text, k0]) => { const q = window.__iq, G = q.guild, DAY = 1800;
    q.setSpeed(0); const party = Object.keys(G.heroes).slice(0, 4); G.realm.trip = Object.assign(G.realm.trip || {}, {phase: 'home', place, party, carry: [], arrived: G.clock, readyAt: G.clock + 20*DAY});
    for (const h of Object.values(G.heroes)){ h.duty = 'rest'; h.injuredUntil = 0; }
    const day = Math.floor(G.clock / DAY) + 1; G.clock = day*DAY + hour*DAY/24; G.realm.lastHour = Math.floor(G.clock/(DAY/24)); G.realm.lastDay = Math.floor(G.clock/DAY);
    q.hud.open({k: 'town', place}); await new Promise(r => setTimeout(r, 2500)); for (let i = 0; i < 80 && !(q.town && q.town.place === place && q.town.ready); i++) await new Promise(r => setTimeout(r, 250)); await new Promise(r => setTimeout(r, 1000)); const t = q.town; t.stage.tests.length = 0; for (const [k, A] of t.stage.acts){ t.stage.end(A); t.stage.acts.delete(k); }
    const bd = t.L.bld.find(x => x.svc === svc); if (!bd) return 'no building ' + svc;
    t.cam = [bd.x + bd.w/2 + 1, bd.y + bd.h/2 + 1];
    if (open){ const ws = [...t.walkers.values()].filter(w => w.hero), cells = bd.cells || []; ws.slice(0, 2).forEach((w, i) => { const c0 = cells[Math.floor((i + 1)/3*cells.length)] || [bd.x + 1.5, bd.y + 1.5]; w.x = w.px = c0[0]; w.y = w.py = c0[1]; w.path = null; w.goal = c0.slice(); w.wait = 999; }); }
    if (piece) q.testHappen(piece, {at: 'sig', text, k0: k0 || 0});
    return bd.name; }, [place, hour, svc, open, piece, text, k0]);
  for (const [file, place, svc, piece, hour, text, k0] of SIGS){
    if (want('bld-' + file)){ const r = await goTo(place, 11, svc, false, null); await p.waitForTimeout(2500); await p.screenshot({path: `${OUT}/bld-${file}.png`}); console.log('shot bld-' + file, r); }
    if (want('sig-' + file)){ const r = await goTo(place, hour, svc, true, piece, text, k0); await p.waitForTimeout(9000); await p.evaluate(svc => { const t = window.__iq.town, bd = t.L.bld.find(x => x.svc === svc); if (bd) t.cam = [bd.x + bd.w/2 + 1, bd.y + bd.h/2 + 1]; }, svc); await p.waitForTimeout(1500); await p.screenshot({path: `${OUT}/sig-${file}.png`}); console.log('shot sig-' + file, r); } }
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
  // part 2 (iq-m5-043): the places' own scenes on their maps, mid-play (__iq.testPlaceScene), at phone size
  const SCN = [['scene-seam-breach', 'seam', {branch: 'breach', k: 3}, 9], ['scene-seam-tunnel', 'seam', {branch: 'tunnel', k: 11}, 13], ['scene-seam-shift', 'seam', {k: 1}, 6], ['scene-longhunt', 'longhunt', {k: 2}, 13],
    ['scene-lists', 'lists', {k: 4}, 9], ['scene-legend-wyrm', 'legend', {id: 'rm-wyrm', branch: 'beast'}, 8], ['scene-legend-stag', 'legend', {id: 'cw-stag', branch: 'find'}, 7], ['scene-legend-chapel', 'legend', {id: 'sm-seadoor', branch: 'stranger'}, 7],
    // the third batch (iq-m5-193): a day's sail to Gull Rock: the crossing under sail, the seals on the rocks, the sea cave's fight
    ['gullrock_crossing', 'gullrock', {branch: 'calm', k: 1}, 7], ['gullrock_seals', 'gullrock', {branch: 'calm', k: 30}, 17], ['gullrock_cave', 'gullrock', {branch: 'cave', k: 60}, 32]];
  for (const [file, k, o, secs] of SCN){ if (!want(file)) continue;
    const t = await p.evaluate(async ([k, o]) => { const q = window.__iq; q.hud.tipOpen = null; q.hud.modal = null; q.setSpeed(2); for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; if ((h.lv || 1) < 20){ h.lv = 20; } } return await q.testPlaceScene(k, o); }, [k, o]);
    await p.waitForTimeout(secs*1000); await p.screenshot({path: `${OUT}/${file}.png`}); console.log('shot', file, t); await p.evaluate(() => { window.__iq.setSpeed(0); }); }
  // the buildings' sheets in person: the pithead's seam meter, the hunt lodge's next hunt, the heralds' board
  for (const [file, place, svc, hour] of [['sheet-pithead', 'cinderhold', 'pithead', 11], ['sheet-lodge', 'hrimgard', 'lodge', 11], ['sheet-tiltyard', 'highmoor', 'tiltyard', 11]]){ if (!want(file)) continue;
    const r = await goTo(place, hour, svc, false, null); await p.waitForTimeout(1500);
    await p.evaluate(async ([place, svc]) => { const q = window.__iq, G = q.guild, PS = await import('./src/sim/placescenes.js'); if (svc === 'pithead'){ const S = PS.seamOf(G, place); S.m = 62; S.marks = 2; S.finds = [{day: 9, k: 'a geode'}]; }
      if (svc === 'tiltyard'){ const t = PS.listsTable(G), n = Object.keys(G.heroes)[0]; if (!t.some(e => e.us)){ t.splice(6, 0, {name: n, us: true, cls: G.heroes[n].cls}); t.length = 16; } }
      const t = q.town, b = t.L.bld.find(x => x.svc === svc); q.hud.open({k: 'building', place, id: b ? b.id : svc, service: svc, back: 'town'}); }, [place, svc]);
    await p.waitForTimeout(1200); await p.screenshot({path: `${OUT}/${file}.png`}); console.log('shot', file, r); }
  // the journal's LEGENDS page, with legends heard, looked into and settled
  if (want('journal-legends')){ await p.evaluate(async () => { const q = window.__iq, G = q.guild, LG = await import('./src/sim/legends.js'); const L = G.life || (G.life = {}); L.legends = L.legends || {};
      const set = (id, st, got) => { const lg = LG.legendById(id, G.realm.seed); L.legends[id] = {state: st, where: lg.place, day: 12, name: lg.place, title: lg.name, rumour: lg.rumour, place: lg.place, got}; };
      set('cw-stag', 'true', 'A white stag\'s shed antler goes in the Company\'s pack for the archive\'s cabinet.'); set('rm-bell', 'looking'); set('hm-well', 'heard'); set('gw-bells', 'hoax', 'The town laughs, and so does the Company.'); set('sm-mermaid', 'stranger', 'Nobody in town will talk about it.');
      q.hud.tipOpen = null; q.hud.journalPage = 'legends'; q.hud.open({k: 'guild', tab: 'journal'}); });
    await p.waitForTimeout(1200); await p.screenshot({path: `${OUT}/journal-legends.png`}); console.log('shot journal-legends'); }
  if (errs.length) console.log('errors:', [...new Set(errs)].slice(0, 12).join('\n'));
  await b.close();
})();
