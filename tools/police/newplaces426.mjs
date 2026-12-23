// iq-m5-426, the new places on today's map (the user, 23 Dec: "more in each place and then new places simultaneously"):
// each is somewhere to go, not a picture on the map, and Sallowbar's lifting bridge (src/view/liftbridge.js) never lifts
// with anyone on it nor lets a barge touch it.
//   place   on the map, reached by the roads, its own building standing, its own pieces out of doors, a set piece for each act
//   pace    its lane off the realm's roads and itself marked late, so no dungeon opens by it nor squad reads its board for
//           being new (two lanes near the hall brought rank C a month forward before this was so), and the Steward takes the
//           Company to its fairs only once you have sent it there
//   breach  Breachwall's wall closes by what heroes lay there and never opens again, drawn in every stage (sim/newplaces.js breachOf)
//   market  The Halfspan's stalls stand on the bridge, each with ground before it that joins the town's streets
//   bridge  through ten barges with people crossing all the while: nobody on it off its bearings, no barge under it until it
//           is right up, everyone over in the end (they press on at the bank all the while, as the town's people do)
// Its canary (canary()): the same bridge with nobody held back must be caught.
import { F, ROOT } from './lib.mjs';
const A = 'the new places', AT = 'src/view/liftbridge.js', B = {x: 50, y: 38, w: 5, h: 6, ax: 'x', lift: true};
export async function crossing(LiftBridge, held = true){ const W = 78, H = 78, tiles = new Uint8Array(W*H).fill(1), T = (await import(ROOT + '/src/sim/dungeon.js')).T; tiles.fill(T.FLOOR);
  for (let y = 0; y < H; y++) for (let x = B.x; x < B.x + B.w; x++) if (y < B.y - 1 || y > B.y + B.h) tiles[y*W + x] = T.WATER;
  const walkers = new Map(), city = {walkers, stage: {acts: new Map()}, L: {d: {W, H, tiles}}}, L = new LiftBridge(city, B); L.need = []; L.recheck = () => {}; if (!held) L.hold = () => {};
  let n = 0, seed = 7, on = 0, hit = 0, up = 0, over = 0, worst = 0, was = 0; const r = () => (seed = (seed*1103515245 + 12345) % 2147483648)/2147483648;
  for (let t = 0, dt = 1/30; L.n < 11 && t < 2400; t += dt){
    if (r() < dt*.5){ const e = r() < .5; walkers.set(++n, {id: n, x: e ? 58.5 : 46.5, y: B.y + .5 + r()*5, to: e ? 46 : 59, sp: 1 + r()*.6, since: t}); }
    for (const w of walkers.values()){ w.px = w.x; w.py = w.y; w.x += Math.sign(w.to - w.x)*w.sp*dt; if (Math.abs(w.to - w.x) < .1){ over++; worst = Math.max(worst, t - w.since); walkers.delete(w.id); } }
    L.tick(dt); if (L.k > 0 && [...walkers.values()].some(w => L.on(w.x, w.y))) on++;
    const Q = L.barge; if (Q && L.k < 1 && Q.y + 6 > B.y - 1 && Q.y < B.y + B.h + 1) hit++; if (L.k === 1 && was < 1) up++; was = L.k; }
  return {on, hit, up, over, worst, barges: L.n}; }
export const canary = async () => { const { LiftBridge } = await import(ROOT + '/' + AT), q = await crossing(LiftBridge, false); return q.on ? [F('error', A, 'People on the bridge as it lifts.', AT)] : []; };
export async function data(){ const out = [], bad = (t, at) => out.push(F('error', A, t, at || 'src/sim/newplaces.js')), imp = p => import(ROOT + '/src/' + p);
  const N = await imp('sim/newplaces.js'), W = await imp('sim/world.js'), C = await imp('sim/company.js'), R = await imp('sim/realm.js'), CM = await imp('view/citymap.js'), S4 = await imp('view/townstage4.js'), { LiftBridge } = await imp('view/liftbridge.js');
  for (const id of N.NEW_PLACE_IDS){ const P = W.PLACES.find(p => p.id === id); if (!P){ bad(`${id} is not on the map.`); continue; }
    const way = C.pathBetween('hall', id); if (!way || way.length < 2) bad(`No road reaches ${P.name}.`);
    if (!P.late || R.ROADS.some(w => w.includes(P.node))) bad(`${P.name} is drawn on by the realm's older draws: the pace moves with it.`, 'src/sim/world.js');
    { const g = Object.assign((await imp('sim/guild.js')).newGuild(), {life: {places: {}}}), PL = await imp('sim/places.js'); let was = 0, now = 0; for (let d = 0; d < 360 && !now; d++){ g.clock = d*1800; g.realm.lastHour = d*24; if (!PL.feastsAhead(g.realm.seed, d*24, 48).some(q => q.place === id)) continue;
        const goes = () => ['hall', 'town', 'millbrook', 'thornby', 'highmoor', 'ashcombe', 'saltmere', 'reedmarsh', 'cinderhold', 'fenwick', 'withyholme'].some(at => { const F = C.stewardFeast(g, at); return !!F && !F.here && F.q.place === id; }); g.life.places[id] = {visits: 0}; if (goes()) was++; g.life.places[id] = {visits: 1}; if (goes()) now++; }
      if (was) bad(`The Steward takes the Company to ${P.name} before you ever sent it there.`, 'src/sim/company.js'); if (!now) bad(`The Steward never goes back to ${P.name} for its fairs.`, 'src/sim/company.js'); }
    const L = CM.buildCity(id); for (const b of new Set(N.NEW_SIGS.filter(q => q.place === id).map(q => q.bld))) if (!L.bld.some(q => q.svc === b)) bad(`${P.name} has no ${b}.`, 'src/view/citymap.js');
    if (!L.objs.some(o => /^px_/.test(o.type) && !o.in)) bad(`${P.name} has nothing of its own out of doors.`, 'src/view/citymap.js');
    for (const q of N.NEW_SIGS.filter(q => q.place === id)) if (!S4.NORTH_STAGE[q.act]) bad(`${q.name} at ${P.name} has nothing to watch.`, 'src/view/townstage4.js'); }
  { const g = {realm: {pu: {breach: {n: 0}}}}, B = N.NEW_TUNE.breach, seen = new Set(); let last = -1; for (let n = 0; n <= B.full + 3; n++){ g.realm.pu.breach.n = n; const s = N.breachOf(g).stage; if (s < last) bad('The breach at Breachwall opens again.'); last = s; seen.add(s); }
    if (last !== B.stages || seen.size !== B.stages + 1) bad(`The breach is drawn in ${seen.size} stages and ends at ${last}.`); if (N.breachOf({}).stage !== 0) bad('An older save has the breach half closed.'); if (!CM.buildCity('breachwall').breach) bad('Breachwall has no breach.', 'src/view/citymap.js'); }
  { const g = {realm: {pu: {dig: {n: 0}}}}, B = N.NEW_TUNE.dig, seen = new Set(); let last = -1; for (let n = 0; n <= B.full + 3; n++){ g.realm.pu.dig.n = n; const s = N.digOf(g).stage; if (s < last) bad('The hill falls back on the buried house.'); last = s; seen.add(s); }
    if (last !== B.stages || seen.size !== B.stages + 1) bad(`The buried house is drawn in ${seen.size} stages and ends at ${last}.`); if (N.digOf({}).stage !== 0) bad('An older save has the buried house half dug out.');
    const T = CM.buildCity('turfstead'), M = CM.buildCity('merchantsrise'), n = (L, id) => L.objs.filter(o => o.type === id && !o.in).length; if (!T.dig || n(T, 'px_turfhouse') < 3 || !n(T, 'px_goatfold')) bad('Turfstead is short of its hill, its buried house or its fold.', 'src/view/citymap.js');
    if (n(M, 'px_villa') < 3 || !n(M, 'px_longpool') || !n(M, 'px_feasttable') || !n(M, 'px_easel')) bad('Merchants\' Rise is short of its villas or its garden.', 'src/view/citymap.js'); }
  { const L = CM.buildCity('halfspan'), d = L.d, T = (await imp('sim/dungeon.js')).T, S = L.span, q = [Math.floor(L.gate[1])*d.W + Math.floor(L.gate[0])], D = new Uint8Array(d.W*d.H); D[q[0]] = 1; for (let h = 0; h < q.length; h++) for (const e of [1, -1, d.W, -d.W]){ const j = q[h] + e; if (j >= 0 && j < D.length && !D[j] && d.tiles[j] === T.FLOOR && !d.block[j]){ D[j] = 1; q.push(j); } }
    if (!S || S.stalls.length < 5) bad(`The Halfspan has ${S ? S.stalls.length : 0} stalls on its bridge.`, 'src/view/citymap.js'); else for (const [who, k] of [['buyer', 'front'], ['keeper', 'back']]) if (S.stalls.some(b => !D[Math.floor(b[k][1])*d.W + Math.floor(b[k][0])])) bad(`A stall on The Halfspan has no way to its ${who}'s side.`, 'src/view/citymap.js'); }
  out.push(...(await (await import('./townlife.mjs')).perform({places: ['breachwall'], only: ['breachlay', 'wallwatch'], here: true})), ...(await (await import('./townlife.mjs')).perform({places: ['halfspan'], only: ['spansalvage', 'spanlamp'], here: true})),
    ...(await (await import('./townlife.mjs')).perform({places: ['turfstead'], only: ['digout', 'herddown'], here: true})), ...(await (await import('./townlife.mjs')).perform({places: ['merchantsrise'], only: ['feastwatch', 'portraitsit'], here: true})));
  const q = await crossing(LiftBridge); if (q.on) bad(`Someone was on the lifting bridge off its bearings (${q.on} frames).`, AT); if (q.hit) bad(`A barge met the bridge before it was up (${q.hit} frames).`, AT);
  if (q.up < 9) bad(`The bridge went right up ${q.up} times for ${q.barges} barges.`, AT); if (q.worst > 60) bad(`Someone took ${q.worst.toFixed(0)} s to cross.`, AT);
  out.push(F('info', A, `${N.NEW_PLACE_IDS.length} places; ${q.up} barges under the bar, ${q.over} people over it, the longest wait and walk ${q.worst.toFixed(0)} s.`, AT));
  if (!(await canary()).length) bad('A bridge that lifts with people on it passed: this check no longer sees it.', AT); return out; }
if (process.argv[1] && process.argv[1].endsWith('newplaces426.mjs')) for (const f of await data()) console.log(f.level || f.sev || '', f.text || JSON.stringify(f));
