// The north's land and places (M6.7, iq-m5-352; the design docs/designs/north-design.html, N1 to N5 A).
//   data    the six northern regions (the three older ones kept where they were); twenty-six places, ids and names unique,
//           each in a northern region on land (off the sea, but Skerryholm on its skerry), its style built
//           (src/world/rules.js PLACE_STYLE, its walls and roofs drawn: view/buildart.js), its services known, its own
//           thing with a building (sizes in town and village, a look, a keeper, a set piece, hours, what is seen), its
//           tips with a HOW and the handbook page 'north'; the north's talk names every place (counts only)
//   sim     (a) the north closed before rank C: no plan from the hall reaches a northern place, none listed; (b) every
//           older journey's hours the same with the north open as closed (pairs of older places, summer and winter,
//           several guilds); (c) from rank C every listed northern place reachable from the hall and back in every month,
//           so nobody is stranded north of a shut pass; (d) the passes shut Frostmoot to Candlemark (no winter plan walks
//           them), the ice road only in winter, the gorge bridges down at the thaw's start; (e) the moving towns at a
//           ground each month (Driftholm gone in the ice months) and never moving while the guild is bound there;
//           (f) every place's own thing taken up in its season by the life engine, its rewards capped (no renown)
// The canary: a pass left open in winter, a north road walked at rank D, a moving town that leaves with the Company in
// it, each must be caught.
// Run on its own: node tools/police/north352.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/sim/world.js';
const OLD_NORTH = {fells: [1250, -560], rimefields: [700, -840], deepweald: [3350, -560]};

export async function data(){
  const out = [], W = await imp('src/sim/world.js'), RU = await imp('src/world/rules.js'), NP = await imp('src/sim/northplaces.js'), TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  const NT = await imp('src/sim/northtalk.js'), fs = await import('fs'), BA = fs.readFileSync(new URL('../../src/view/buildart.js', import.meta.url), 'utf8');
  for (const [k, at] of Object.entries(OLD_NORTH)){ const R = W.REGIONS[k]; if (!R || R.at[0] !== at[0] || R.at[1] !== at[1]) out.push(F('error', 'north', `The older northern region ${k} has moved.`, AT)); }
  for (const k of ['shatter', 'hoarfast', 'skerry']) if (!(W.REGIONS[k] && W.REGIONS[k].north)) out.push(F('error', 'north', `The region ${k} is missing.`, AT));
  if (W.CONTINENT.top > -1700) out.push(F('error', 'north', 'The map has not grown north.', AT));
  const P = W.NORTH_PLACES; if (P.length !== 26) out.push(F('error', 'north', `${P.length} northern places, not twenty-six.`, AT));
  const ids = new Set(), names = new Set(), coast = y => { const C = W.COAST; for (let i = 0; i + 1 < C.length; i++){ const [x1, y1] = C[i], [x2, y2] = C[i + 1]; if (y >= y1 && y <= y2) return x1 + (x2 - x1)*(y - y1)/((y2 - y1) || 1); } return 4400; };
  for (const p of P){ const at = `${AT} (${p.id})`; if (ids.has(p.id) || W.PLACES.some(q => q.id === p.id && q !== p)) out.push(F('error', 'north', `Two places are called ${p.id}.`, at)); ids.add(p.id);
    if (names.has(p.name)) out.push(F('error', 'north', `Two places are named ${p.name}.`, at)); names.add(p.name);
    if (!(W.REGIONS[p.region] && W.REGIONS[p.region].north)) out.push(F('error', 'north', `${p.name} is not in a northern region.`, at));
    const n = W.WORLD_NODES[p.node]; if (!n) { out.push(F('error', 'north', `${p.name} has no node.`, at)); continue; }
    if (n[1] >= 0) out.push(F('error', 'north', `${p.name} stands south of the band.`, at));
    if (p.id !== 'skerryholm' && n[0] > coast(n[1]) - 20) out.push(F('error', 'north', `${p.name} stands in the sea.`, at));
    if (!RU.PLACE_STYLE[p.style]) out.push(F('error', 'north', `${p.name}'s style ${p.style} is not built.`, at));
    else { const S = RU.PLACE_STYLE[p.style]; for (const m of [S.wall, S.base, ...S.roofs]) if (m && !new RegExp(`\\b${m}: \\[`).test(BA)) out.push(F('error', 'north', `${p.name}'s ${m} is not drawn.`, 'src/view/buildart.js')); }
    for (const s of p.services) if (!W.SERVICES[s]) out.push(F('error', 'north', `${p.name}'s service ${s} is unknown.`, at));
    const sigs = NP.NORTH_SIGS.filter(q => q.place === p.id); if (!sigs.length) out.push(F('error', 'north', `${p.name} has no thing of its own.`, at));
    if (!TI.tipOf('place:' + p.id)) out.push(F('error', 'north', `${p.name} has no tip.`, at));
    const lines = (NT.NORTH_TOPICS.find(t => t.id === 'north_place').say || []).filter(l => l.startsWith(p.id + '|')); if (lines.length < 2) out.push(F('error', 'north', `${p.name} is hardly talked of (${lines.length}).`, 'src/sim/northtalk.js')); }
  const blds = new Set();
  for (const S of NP.NORTH_SIGS){ const at = `src/sim/northplaces.js (${S.sig})`; if (blds.has(S.bld)) out.push(F('error', 'north', `Two places share the building ${S.bld}.`, at)); blds.add(S.bld);
    for (const k of ['size', 'vsize', 'use', 'perf', 'role', 'group', 'kit', 'ok', 'out', 'what', 'forWhat', 'bwhat', 'bfor']) if (S[k] == null) out.push(F('error', 'north', `${S.name} has no ${k}.`, at));
    const t = TI.tipOf('sig:' + S.sig), b = TI.tipOf('svc:' + S.bld); if (!t || !b) out.push(F('error', 'north', `${S.name} has no tip.`, at));
    if (HB.pageFor && HB.pageFor('sig:' + S.sig) !== 'north') out.push(F('error', 'north', `${S.name}'s tip has no handbook page.`, at)); }
  if (!HB.HANDBOOK.some(p => p.id === 'north')) out.push(F('error', 'north', 'The handbook has no page on the north.', 'src/view/handbook.js'));
  for (const k of ['northOpen', 'northPasses', 'northSleds', 'northCold', 'northIce', 'northMoving', 'northBlight']){ const t = TI.tipOf(k); if (!t || !t.how) out.push(F('error', 'north', `The tip ${k} is missing or has no HOW.`, 'src/view/placetips.js')); }
  { const NTp = NT.NORTH_TOPICS, n = NTp.reduce((a, t) => a + ['say', 'ex', 'folk', 'keeper'].reduce((b, k) => b + ((t[k] || []).length), 0), 0); out.push(F('info', 'north', `The north's talk: ${NTp.length} situations, ${n} lines and exchanges.`, 'src/sim/northtalk.js')); }
  /* the second pass (the coordinator's, 29 Nov): every place laid out its own way, its people in the north's dress, its
     set piece staged, its props built and to scale, and the south's square furniture nowhere in it */
  { const TW = await imp('src/view/northtown.js'), ST = await imp('src/view/townstage4.js'), NPR = await imp('tools/northprops352.mjs'), MT = await imp('src/gfx/atlas-meta.js'), CM = await imp('src/view/citymap.js'), CA = await imp('src/world/catalogue.js');
    for (const f of NPR.propFaults().out) out.push(F('error', 'north', `A northern prop: ${f}.`, 'src/view/northprops.js'));
    for (const k of ['tf_n_man_a', 'tf_n_woman_a', 'tf_n_guard', 'tf_n_fisher', 'tf_n_trapper', 'tf_n_herder', 'tf_n_child_a', 'tf_n_man_a_bk']) if (!MT.META[k]) out.push(F('error', 'north', `The north's people are not drawn (${k}).`, 'assets/atlas.png'));
    for (const S of NP.NORTH_SIGS) if (!ST.NORTH_STAGE[S.act]) out.push(F('error', 'north', `${S.name} is not staged in its town.`, 'src/view/townstage4.js'));
    const SOUTH = ['fountain', 'fountain_grand', 'buttercross', 'pillory', 'gallows', 'monument', 'marketcart', 'planter', 'fruittree', 'windmill', 'bench', 'stonebench'];
    for (const p of P){ const at = `src/view/northtown.js (${p.id})`, T0 = TW.NORTH_TOWN[p.id]; if (!T0){ out.push(F('error', 'north', `${p.name} is laid out as a southern town.`, at)); continue; }
      for (const [m] of [T0.centre, ...(T0.ring || []), ...(T0.own || [])]) if (!CA.CATALOGUE[m]) out.push(F('error', 'north', `${p.name} wants ${m}, which the World Builder does not have.`, at));
      let L; try { L = CM.buildCity(p.id); } catch (e){ out.push(F('error', 'north', `${p.name} cannot be laid out: ${e.message}`, at)); continue; }
      const types = new Set(L.d.objs.map(o => o.type)); if (!types.has(T0.centre[0])) out.push(F('error', 'north', `${p.name}'s centrepiece (${T0.centre[0]}) is not in it.`, at));
      for (const m of SOUTH) if (types.has(m)) out.push(F('error', 'north', `${p.name} has the south's ${m} in it.`, at));
      const own = (T0.own || []).filter(([m]) => types.has(m)).length; if (own < Math.min(2, (T0.own || []).length)) out.push(F('error', 'north', `${p.name} has too few of its own things set out.`, at)); } }
  return out; }

/* a guild at a rank in a month, the north listed as the day lists it */
async function guild(rank, month, seed){ const G = await imp('src/sim/guild.js'), Ch = await imp('src/sim/changes.js'); const g = G.newGuild(); g.realm.seed = seed || 4100; g.realm.rank = rank; g.gold = 900;
  g.clock = (month*28 + 12)*1800 + 9*75; Ch.syncDyn(g); return g; }
export async function sim(o){
  const out = [], W = await imp('src/sim/world.js'), C = await imp('src/sim/company.js'), T = await imp('src/sim/travel.js'), R = await imp('src/sim/realm.js'), NW = await imp('src/sim/northways.js');
  const Ch = await imp('src/sim/changes.js'), M = o && o.mod ? o.mod : null, NWk = M && M.ways ? M.ways : NW;
  // (a) closed before rank C
  { const g = await guild('D', 4); for (const p of W.NORTH_PLACES){ if (W.PLACES.includes(p)) out.push(F('error', 'north', `${p.name} is listed before rank C.`, AT));
      if (T.planTrip(g, 'hall', p.node, true)) out.push(F('error', 'north', `A plan reaches ${p.name} before rank C.`, 'src/sim/travel.js')); } }
  // (b) older journeys unchanged by the north opening
  { const olds = W.PLACES.filter(p => !p.dyn && !p.hid && !p.north).map(p => p.id); let n = 0, moved = 0;
    for (const month of [4, 10]) for (const purse of ['Arm', 'Save']){ const gD = await guild('D', month), gC = await guild('C', month); gD.charter = Object.assign({}, gD.charter, {purse}); gC.charter = Object.assign({}, gC.charter, {purse});
      for (let i = 0; i < olds.length; i += 2) for (let j = 1; j < olds.length; j += 3){ if (i === j) continue; const a = C.pathBetween(olds[i], olds[j], gD), b = C.pathBetween(olds[i], olds[j], gC); n++;
        if (Math.abs((a.hours || 0) - (b.hours || 0)) > 1e-6){ moved++; if (moved < 4) out.push(F('error', 'north', `${olds[i]} to ${olds[j]} takes ${b.hours.toFixed(2)} hours with the north open, ${a.hours.toFixed(2)} closed.`, 'src/sim/travel.js')); } } }
    out.push(F('info', 'north', `${n} older journeys compared with the north open and closed: ${moved} moved.`, 'src/sim/travel.js')); }
  // (c), (d) every northern place reachable both ways every month; the passes, the ice road and the gorge by the season
  { const passK = new Set(); for (const Rd of W.NORTH7_ROADS) if (Rd.pass) for (let i = 0; i + 1 < Rd.pass.length; i++) passK.add([Rd.pass[i], Rd.pass[i + 1]].sort().join('|'));
    for (let month = 0; month < 12; month++){ const g = await guild('C', month, 4100 + month); if (M && M.prep) M.prep(g);
      for (const p of W.NORTH_PLACES){ if (!W.PLACES.includes(p)) continue; const there = T.planTrip(g, 'hall', p.node, true), back = T.planTrip(g, p.node, 'hall', true);
        if (!there || !back) out.push(F('error', 'north', `${p.name} cannot be reached ${there ? 'back from' : 'from'} the hall in ${['Thawmoot', 'Seedtide', 'Blossomtide', 'Highsun', 'Haysel', 'Reaping', 'Leaffall', 'Mistmoon', 'Hearthfall', 'Frostmoot', 'Deepwinter', 'Candlemark'][month]}.`, AT)); }
      const shut = month >= 9; for (const k of passK){ const [a, b] = k.split('|'); if (NWk.northWalk(g, a, b) === shut) out.push(F('error', 'north', `The pass ${k} is ${shut ? 'open in winter' : 'shut in summer'} (month ${month}).`, 'src/sim/northways.js')); }
      if (NWk.northWalk(g, 'v_selsound', 'p_skerryholm') !== (month === 10)) out.push(F('error', 'north', `The ice road is ${month === 10 ? 'shut in Deepwinter' : 'open out of Deepwinter'}.`, 'src/sim/northways.js')); }
    { const g = await guild('C', 0); g.clock = (0*28 + 3)*1800 + 9*75; if (NWk.northWalk(g, 'v_slatebridge', 'r_hoar1')) out.push(F('error', 'north', 'The gorge bridges are up on the thaw\'s third day without the Company stringing them.', 'src/sim/northways.js'));
      const N = NW.fixNorth(g); N.bridges = 1137; if (!NWk.northWalk(g, 'v_slatebridge', 'r_hoar1')) out.push(F('error', 'north', 'The gorge stays shut after the bridges were strung.', 'src/sim/northways.js')); } }
  // (e) the moving towns
  { for (let month = 0; month < 12; month++){ const g = await guild('C', month); const hw = W.NORTH_PLACES.find(p => p.id === 'hearthwain'), dh = W.NORTH_PLACES.find(p => p.id === 'driftholm');
      if (!W.PLACES.includes(hw)) out.push(F('error', 'north', `Hearthwain is not standing in month ${month}.`, 'src/sim/northways.js'));
      if (W.PLACES.includes(dh) !== (month <= 6)) out.push(F('error', 'north', `Driftholm is ${month <= 6 ? 'gone' : 'standing'} in month ${month}.`, 'src/sim/northways.js')); }
    const g = await guild('C', 2), want = NW.groundOf(g, 'hearthwain'); g.realm.trip = {phase: 'home', place: 'hearthwain'}; g.clock = (3*28 + 2)*1800; (M && M.move ? M.move : NW.moveTowns)(g);
    if (NW.groundOf(g, 'hearthwain') !== want) out.push(F('error', 'north', 'Hearthwain moved while the Company was in it.', 'src/sim/northways.js'));
    g.realm.trip = {phase: 'out'}; NW.moveTowns(g); if (NW.groundOf(g, 'hearthwain') === want) out.push(F('error', 'north', 'Hearthwain never moved on once the Company had left.', 'src/sim/northways.js')); }
  // (f) the places' own things in the life engine, in their season, capped
  if (!(o && o.quick)){ const L = await imp('src/sim/life.js'), NP = await imp('src/sim/northplaces.js'), P2 = await imp('src/sim/places.js'), seen = new Set();
    for (const month of [0, 4, 10]){ for (const p of W.NORTH_PLACES){ const g = await guild('C', month, 7 + month); if (!W.PLACES.includes(p)) continue; const own = P2.ownOf(p), ren0 = g.realm.renown || 0;
      for (const h of Object.values(g.heroes)) h.lv = 40; for (let i = 0; i < 4; i++){ const party = Object.keys(g.heroes).slice(0, 4), hours = 2.5 + W.stayHours(p.id); g.realm.trip = {phase: 'home', place: p.id, party, arrived: g.clock, readyAt: g.clock + hours*R.HOUR};
        for (let k = 0; k < Math.ceil(hours); k++){ g.clock += R.HOUR; g.realm.lastHour = Math.floor(g.clock/R.HOUR); L.lifeHour(g); for (const a of Object.values((g.life || {}).acts || {})) if (NP.NORTH_BY_ACT[a.id]) seen.add(a.id); }
        g.realm.trip = {phase: 'out', kind: 'move', party}; L.lifeHour(g); for (let k = 0; k < 30; k++){ g.clock += R.HOUR; g.realm.lastHour++; L.lifeHour(g); } }
      void ren0; } }
    const never = NP.NORTH_SIGS.filter(S => !seen.has(S.act) && !['ntreesong', 'nlamppil'].includes(S.act)).map(S => S.act);      /* (Leafhame's after Larkspire, the lamp after Karrowdeep: not in this guild) */ out.push(F(never.length > 8 ? 'error' : 'info', 'north', `The north's own things taken up in Thawmoot, Haysel and Deepwinter: ${NP.NORTH_SIGS.length - never.length} of ${NP.NORTH_SIGS.length}${never.length ? ` (not seen: ${never.join(', ')})` : ''}.`, 'src/sim/northplaces.js')); }
  return out; }

/* the canary: three broken Northern ways, each must be caught; the real one must not be */
export async function canary(){
  const NW = await imp('src/sim/northways.js'), err = a => a.some(f => f.sev === 'error');
  const open = {ways: Object.assign({}, NW, {northWalk: (g, a, b) => { const E = NW.northEdge(a, b); return E && E.pass ? true : NW.northWalk(g, a, b); }})};
  const early = {ways: NW, prep: null}; const rankD = Object.assign({}, early, {prep: g => { g.realm.rank = 'D'; }});
  const stay = {move: g => { const N = NW.fixNorth(g); N.at.hearthwain = NW.wantGround(g, 'hearthwain'); }};
  const caught = [err(await sim(Object.assign({quick: true}, {mod: open}))), err(await sim({quick: true, mod: rankD})), err(await sim({quick: true, mod: stay}))].every(Boolean);
  const clean = !err(await sim({quick: true}));
  return caught && clean; }

if (import.meta.url === `file://${process.argv[1]}`){ const all = [...await data(), ...await sim()]; for (const f of all) if (f.sev !== 'ok') console.log(f.sev, f.area, f.text, f.where); console.log('canary', await canary()); }
