// Dungeon rooms by kind for the lushness pass (iq-m5-195), called by tools/lushquarter191.cjs: a contract played a while,
// a few seconds in, every room shown, the camera on the party; each shot twice from the same frame (before: the view's
// dressing off, view/dundress.js DUNDRESS.on false; after: on).
// iq-m5-209 (standing furniture by the room's kind): DRESS_KEY=groups (the default now) takes the before with
// DUNDRESS.groups false (iq-m5-195's one or two standing pieces a room) and the after with the groups; DRESS_KEY=on the
// old before (no dressing at all). The camera is put on the room with the most standing pieces (o.room 'best'; 'party'
// for the party), so the same room is shown both times, the party stood in it for its light (o.tries: of that many seeds, the one
// whose best room holds most); more kinds, a grand floor's set piece and the giant's barrow.
const AT = (site, zoom, o) => `const o = ${JSON.stringify(o || {})}; q.hud.modal = null; q.guild.realm.trip = null; for (const h of Object.values(q.guild.heroes)){ h.injuredUntil = 0; h.grave = 0; h.lv = Math.max(h.lv || 1, 30); }
  let run = null; for (let t = 0, best = -1, bestSeed = 707; t <= (o.tries || 0); t++){ const seed = t < (o.tries || 0) ? (o.seed || 707) + t*101 : bestSeed;      // (o.tries: the seed of these whose best room holds most)
    q.testRun(Object.assign({seed, site: '${site}', weather: null, pzAvoid: []}, o.where ? {where: o.where} : {})); run = q.run; if (t === (o.tries || 0)) break;
    const DD = await import('/src/view/dundress.js'), D = DD.dungeonDress(run.d, run.where), by = {}; for (const m of D.models.concat(D.props.filter(p => p.group != null))) by[m.group] = (by[m.group] || 0) + 1;
    const top = Math.max(0, ...Object.values(by)); if (top > best){ best = top; bestSeed = seed; } }
  for (let k = 0; k < 4000 && !run.result && run.t < (o.t || 4); k++) q.step(4);
  if (run.explored) run.explored.fill(1);      // (a shot only: every room seen, so the dressing shows; the contract is not played on)
  if (o.room !== 'party'){ const DD = await import('/src/view/dundress.js'), was = DD.DUNDRESS.groups; DD.DUNDRESS.groups = true; const D = DD.dungeonDress(run.d, run.where); DD.DUNDRESS.groups = was;
    const by = {}; for (const m of D.models.concat(D.props.filter(p => p.group != null))) by[m.group] = (by[m.group] || 0) + 1;
    const pref = o.role ? D.rooms.filter(R => R.role === o.role && by[R.id]).map(R => R.id) : [], ids = Object.keys(by).map(Number).sort((a, b) => by[b] - by[a]);
    const id = pref.length ? pref[0] : ids[o.nth || 0]; const rm = run.d.rooms[id]; const ps = D.models.map(m => [m.x + (m.w || 1)/2, m.y + (m.h || 1)/2, m.group]).concat(D.props.map(q => [q.x, q.y, q.group])).filter(q => q[2] === id), mx = ps.length ? ps.reduce((s, q) => s + q[0], 0)/ps.length : 0, my = ps.length ? ps.reduce((s, q) => s + q[1], 0)/ps.length : 0;
    if (rm){ run.cam = [(mx + rm.cx)/2, (my + rm.cy)/2]; q.view.cam = null; let k = 0; for (const h of run.heroes){ const x = Math.floor((mx + 2*rm.cx)/3) + (k % 2), y = Math.floor((my + 2*rm.cy)/3) + (k >> 1); if (run.d.tiles[y*run.d.W + x] === 1){ h.x = h.px = x + .5; h.y = h.py = y + .5; } k++; }      // (the party stood in the room, so their light shows it; a shot only)
    window.__shotRoom = {id, role: (D.rooms.find(R => R.id === id) || {}).role, pieces: by[id]}; } }
  q.hud.modal = null; q.hud.banner = null; q.setSpeed(0); q.zoom(${zoom}, 'run'); await wait(1800);`;
const SHOTS = [
  ['dungeon-crypt', AT('palewatch', 1.2, {where: {kind: 'crypt', terrain: 'farm', set: 'crypt'}, tries: 8})],
  ['dungeon-mine', AT('hollowmere', 1.2)],
  ['dungeon-sewer', AT('bell', 1.2, {tries: 6})],
  ['dungeon-fey', AT('hobhollow', 1.2)],
  ['dungeon-forge', AT('emberforge', 1.2)],
  ['dungeon-frost', AT('rimevault', 1.2)],
  ['dungeon-fort', AT('brackley', 1.2)],
  ['dungeon-temple', AT('quietbells', 1.2, {tries: 6})],
  ['dungeon-cave', AT('palewatch', 1.2, {where: {kind: 'cave', terrain: 'hills', set: 'crypt'}})],
  ['dungeon-den', AT('palewatch', 1.2, {where: {kind: 'den', terrain: 'wood'}})],
  ['dungeon-cult', AT('palewatch', 1.2, {where: {kind: 'crypt', terrain: 'ash'}})],
  ['dungeon-wreck', AT('gannet', 1.2, {tries: 6})],
  ['dungeon-quarry', AT('palewatch', 1.2, {where: {kind: 'quarry', terrain: 'hills', set: 'quarry'}})],
  ['dungeon-giant', AT('howe', 1, {tries: 8})],
  ['dungeon-grand', AT('blackpyre', 1, {role: 'ossuary'})],
  ['dungeon-guard', AT('ravenscar', 1.2, {role: 'guard', tries: 6})]];
module.exports = async (p, OUT, PRE, ONLY) => { const KEY = process.env.DRESS_KEY || 'groups';
  for (const [name, js] of SHOTS){ if (ONLY && !ONLY.includes(name)) continue;
    try { await p.evaluate(async js => { const q = window.__iq, wait = ms => new Promise(r => setTimeout(r, ms)); await (new Function('q', 'wait', 'return (async () => {' + js + '})()'))(q, wait); }, js);
      const room = await p.evaluate(() => window.__shotRoom || null);
      for (const [on, pre] of [[false, 'before'], [true, 'after']]){ await p.evaluate(async ([on, KEY]) => { (await import('/src/view/dundress.js')).DUNDRESS[KEY] = on; await new Promise(r => setTimeout(r, 900)); }, [on, KEY]);
        await p.screenshot({path: `${OUT}/${pre}-${name}.png`}); }
      await p.evaluate(async KEY => { (await import('/src/view/dundress.js')).DUNDRESS[KEY] = true; }, KEY);
      console.log(name, 'ok', room ? JSON.stringify(room) : ''); }
    catch (e){ console.log(name, 'error', String(e.stack || e).split('\n').slice(0, 4).join(' | ')); } }
};
