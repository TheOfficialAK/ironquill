// The busy places with their furniture in use (iq-m5-155), phone-sized: Greywater's inn of an evening (its common room
// opened), a smithy and a bakery by day, the townsfolk's chores out of doors (a well, a woodstack, the washing line),
// Highmoor's market, Saltmere's tailor, the Guild Quarter's forge, infirmary, armoury, tavern, barracks and archive.
// Called by tools/shots155.cjs.
module.exports = async (b, OUT, PORT) => {
  const c = await b.newContext({viewport: {width: 440, height: 956}, deviceScaleFactor: 2, hasTouch: true, isMobile: true}), p = await c.newPage();
  p.on('pageerror', e => console.log('page error', e.message));
  await p.goto(`http://localhost:${PORT}/?dev=1`); await p.waitForTimeout(1500); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
  const shot = async name => { await p.screenshot({path: `${OUT}/game155_${name}.png`}); console.log('shot', name); };
  const town = async (place, hour) => p.evaluate(async ([place, hour]) => { const q = window.__iq, g = q.guild, R = await import('/src/sim/realm.js'), wait = ms => new Promise(r => setTimeout(r, ms));
    for (let k = 0; k < 400 && R.weatherAt(g).k !== 'clear'; k++) g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY;
    const want = Math.floor(g.clock/R.DAY)*R.DAY + hour*75; g.clock = want > g.clock ? want : want + R.DAY;
    const party = (g.company && g.company.members || Object.keys(g.heroes)).slice(0, 4);
    g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place, party, carry: [], arrived: g.clock, readyAt: g.clock + 30*R.DAY});
    q.setSpeed(1); q.hud.modal = null; q.hud.open({k: 'town', place}); q.zoom(.8, 'town');
    for (let i = 0; i < 240 && !(q.town && q.town.ready && q.hud.arriving == null); i++) await wait(250); }, [place, hour]);
  // the camera on a building (opened as if a hero were in it), or on the busiest piece of a kind out of doors
  const look = async (fn, z, ms) => p.evaluate(async ([fn, z, ms]) => { const q = window.__iq, t = q.town; const r = (0, eval)('(' + fn + ')')(t); if (!r) return 'none';
    t.cam = r.at; q.zoom(z, 'town'); if (r.B){ const idx = t.closed.indexOf(r.B); t.openFor = () => new Set([idx]); } await new Promise(res => setTimeout(res, ms)); return r.what; }, [fn.toString(), z, ms]);
  const B = svc => `t => { const B = (t.bySvc.${svc} || [])[0]; return B ? {at: [B.x + B.w/2, B.y + B.h/2], B, what: B.name || '${svc}'} : null; }`;
  await town('town', 20); console.log(await look(B('inn'), 1.8, 20000)); await shot('inn');
  await town('town', 10); console.log(await look(B('smithy'), 1.9, 7000)); await shot('smithy');
  console.log(await look(B('bakery'), 1.9, 6000)); await shot('bakery');
  console.log(await look(`t => { const ps = (t.L.d.props || []).concat(t.L.d.objs || [], t.L.objs || []); let best = null, bn = -1; for (const o of ps){ if (!/^(well|pump|f_washline|washline|woodstack|coop|trough|rainbarrel)$/.test(o.type)) continue; let n = 0; for (const w of t.walkers.values()) if (w.trade && w.trade.chore && Math.abs(w.x - o.x) + Math.abs(w.y - o.y) < 6) n++; if (n > bn){ bn = n; best = o; } } return best ? {at: [best.x + .5, best.y + .5], what: best.type + ' (' + bn + ' at chores near)'} : null; }`, 2, 9000)); await shot('chores');
  await town('highmoor', 10); console.log(await look(B('market'), 1.4, 12000)); await shot('market');
  await town('saltmere', 9); console.log(await look(B('tailor'), 2, 8000)); await shot('tailor');
  // the Guild Quarter at a late rank: every room raised
  await p.evaluate(async () => { const q = window.__iq, g = q.guild, H = await import('/src/sim/hall.js'), R = await import('/src/sim/realm.js'); for (const id of Object.keys(H.ROOMS)) g.rooms[id] = 3; g.realm.rank = 'A'; g.rank = 'A'; g.realm.welcomed = true; g.realm.trip = Object.assign(g.realm.trip || {}, {phase: 'home', place: 'hall', arrived: g.clock, readyAt: g.clock + 30*R.DAY});
    g.clock = (Math.floor(g.clock/R.DAY) + 1)*R.DAY + 10*75; q.hud.modal = null; q.hud.open({k: 'hallmap'}); await new Promise(r => setTimeout(r, 4000)); });
  for (const [room, name, hr] of [['forge', 'hall_forge', 10], ['infirmary', 'hall_infirmary', 11], ['armoury', 'hall_armoury', 14], ['tavern', 'hall_tavern', 12], ['barracks', 'hall_barracks', 6.7], ['archive', 'hall_archive', 15]]){
    console.log(await p.evaluate(async ([room, hr]) => { const q = window.__iq, h = q.hall, g = q.guild, R = await import('/src/sim/realm.js'); g.clock = Math.floor(g.clock/R.DAY)*R.DAY + hr*75 + (hr*75 < g.clock % R.DAY ? R.DAY : 0);
      const r = h.L.rooms[room]; if (!r) return 'no ' + room; h.cam = [r.x + r.w/2, r.y + r.h/2]; q.zoom(1.7, 'hall'); await new Promise(res => setTimeout(res, 9000)); h.cam = [r.x + r.w/2, r.y + r.h/2];
      return room + ': ' + [...h.walkers.values()].filter(w => w.job && w.job.act === 'use').map(w => w.job.spot.type + ' ' + w.job.pose).join(', '); }, [room, hr])); await shot(name); }
  await c.close(); };
