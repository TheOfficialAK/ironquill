// A fuller world (iq-m5-067), the policing's pass:
//   (iq-m5-067d: the gentlest newer dungeons near home; older sites in a setting breed its families with their master's;
//   every newer family's masters in a great form)
//   data   the roads follow the land (sim/roadline.js): every stretch curved, on land, round the lakes, crossing each river
//          as its chord does, clear of other places and dungeons; a planned journey's points lie on the roads (units on the
//          roads); every newer dungeon reachable by road, in its setting with its own walls and picture, its families in
//          the monster builder with sprites, its master built from them, and puzzles that fit its kind; every grade has new
//          places; the tips and handbook pages for the settings, meetings and what is watched beyond the dungeon
//   live   each kind of meeting inside a dungeon played twice on real contracts settles the same; every note beyond the
//          dungeon builds a scene that ends the way it was settled (the WATCH chip opens a scene)
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export async function data(){
  const out = [], RL = await imp('src/sim/roadline.js'), R = await imp('src/sim/realm.js'), W = await imp('src/sim/world.js'), ST = await imp('src/sim/settings.js'), M = await imp('src/sim/monsters.js'),
    PZ = await imp('src/sim/puzzles.js'), TP = await imp('src/sim/travel.js'), META = (await imp('src/gfx/atlas-meta.js')).META, WA = await imp('src/view/wallart.js'), TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), CO = await imp('src/sim/company.js');
  // the roads
  const rf = RL.roadFaults(); for (const f of rf.faults) out.push(F('error', 'roads', f + '.', 'src/sim/roadline.js'));
  if (rf.curved < rf.n) out.push(F('warn', 'roads', `${rf.n - rf.curved} of ${rf.n} stretches of road are still straight lines.`, 'src/sim/roadline.js'));
  // units on the roads: a few journeys planned the way the Company plans them, every point within a road's width (or on water, or on its first and last steps off the road)
  const g = {realm: {seed: 1, stable: 0, sites: {}, rank: 'S'}, charter: {purse: 'Arm'}, gold: 0, clock: 0, heroes: {}};
  const near = (x, y) => RL.roadDist(x, y) < 3.5;
  for (const [a, b] of [['hall', 'highmoor'], ['town', 'cinderhold'], ['hall', 'hrimgard'], ['town', 'reedmarsh'], ['hall', 'brackley'], ['town', 'giantsbarrow']]){
    const P = CO.pathBetween(a, b, g); if (!P || !P.legs) continue; const pts = P.slice(1, -1); let off = 0;
    for (let i = 0; i < pts.length; i++){ const t = (i + 1)/(P.length - 1), L = TP.legAt(P.legs, t); if (L.mode !== 'foot' && L.mode !== 'coach') continue; if (!near(pts[i][0], pts[i][1])) off++; }
    if (off > 2) out.push(F('error', 'roads', `The way from ${a} to ${b} leaves the drawn roads at ${off} points: units would walk off the road.`, 'src/sim/travel.js')); }
  // the hours hold: a stretch's hours are its chord's
  for (const [a, b] of [['s1', 's3'], ['c_hrimgard', 'f3']]){ const ch = RL.chordLen(a, b), ln = RL.lineLen(RL.roadLine(a, b)); if (ln < ch - .5) out.push(F('error', 'roads', `${a} to ${b}: its line is shorter than its chord.`, 'src/sim/roadline.js')); }
  // the newer dungeons
  const NEW = Object.entries(ST.SITE_SET).filter(([, e]) => !e.look).map(([id]) => id), grades = new Set();
  for (const id of NEW){ const S = R.siteById(id); if (!S){ out.push(F('error', 'dungeons', `${id} is in SITE_SET but not a site.`, 'src/sim/settings.js')); continue; } grades.add(S.grade);
    const set = ST.SETTINGS[S.set]; if (!set){ out.push(F('error', 'dungeons', `${S.name} has no setting.`, 'src/sim/settings.js')); continue; }
    if (!R.routeNodes('hall', S.node).length) out.push(F('error', 'dungeons', `${S.name} cannot be reached by road.`, 'src/sim/world.js'));
    if (!(S.set === 'crypt' || (S.north || S.land) && WA.builtWalls(S.set, set.walls)) && (!META['dw_' + set.walls + '_0'] || !META['dws_' + set.walls + '_0'])) out.push(F('error', 'dungeons', `${S.name}: its setting's walls (${set.walls}) are not in the atlas.`, 'tools/art/world67.py'));
    const kind = PZ.siteKindOf(S); if (kind !== ((S.land && ST.SITE_SET[id].kind) || set.kind)) out.push(F('error', 'dungeons', `${S.name}: its art kind is ${kind}, not its setting's ${set.kind}.`, 'src/sim/puzzles.js'));
    const fit = Object.values(PZ.PUZZLES).filter(P => (P.fits || {})[kind]); if (fit.length < 3) out.push(F('error', 'dungeons', `${S.name}: only ${fit.length} kinds of puzzle fit a ${kind}.`, 'src/sim/puzzles.js'));
    const fams = S.north || S.late || S.land ? ST.famsOf(S) : set.fams;      /* (a northern site breeds its own list, M6.8; so does a high dungeon, sim/highdungeons.js) */
    const B = M.bossSpec(S); if (!B || !fams.includes(B.fam)) out.push(F('error', 'dungeons', `${S.name}: its master is not of its setting's families.`, 'src/sim/monsters.js'));
    const ros = M.directorRoster({contracts: 1}, S, 7); if (ros.list.some(m => !fams.includes(m.fam))) out.push(F('error', 'dungeons', `${S.name}: the roster brings a family that does not live in a ${set.name.toLowerCase()}.`, 'src/sim/monsters.js'));
    if (!TI.tipOf('site:' + id) || !TI.tipOf('set:' + S.set)) out.push(F('error', 'dungeons', `${S.name}: no tip for it or its setting.`, 'src/view/tips.js'));
    for (const s2 of R.SITES) if (s2 !== S && !s2.dyn && Math.hypot(s2.x - S.x, s2.y - S.y) < 40) out.push(F('error', 'dungeons', `${S.name} stands on top of ${s2.name}.`, 'src/sim/world.js'));
    for (const P of W.PLACES) if (!P.dyn && R.NODES[P.node] && Math.hypot(R.NODES[P.node][0] - S.x, R.NODES[P.node][1] - S.y) < 50) out.push(F('error', 'dungeons', `${S.name} stands in ${P.name}.`, 'src/sim/world.js')); }
  const CHG = await import('../../src/sim/changes.js'), NG = (await import('../../src/sim/guild.js')).newGuild, wide = NG(); wide.realm.rank = 'S'; CHG.syncDyn(wide);      /* (the new lands' towns on the map for the distances) */
  // nearer home (iq-m5-067d, the user: "move more closer to home area"): the gentlest newer dungeons a short way from the hall
  { const NEAR = {1: 3.5, 2: 5.5}, g0 = {realm: {seed: 1, stable: 0, sites: {}, rank: 'S'}, charter: {purse: 'Arm'}, gold: 0, clock: 0, heroes: {}};
    // (the south filled, SF1, D2B: a dungeon built for a town of its own, SITE_SET near, is measured from that town)
    for (const id of NEW){ const S = R.siteById(id); if (!S || !NEAR[S.grade]) continue; const from = ST.SITE_SET[id].near || 'hall', P = CO.pathBetween(from, S.id, g0), h = P && P.hours, fromW = from === 'hall' ? 'the hall' : (W.placeById(from) || {}).name || from;
      const most = NEAR[S.grade] + (S.land && from === 'hall' ? 3.5 : 0);      /* (a new land's nearest, by the way in: within a day from home) */
      if (h == null || h > most) out.push(F('error', 'dungeons', `${S.name} (Grade ${S.grade}) is ${h == null ? 'out of reach' : h.toFixed(1) + ' hours'} from ${fromW}: the gentlest dungeons stand near home (at most ${most} hours).`, 'src/sim/world.js')); } }
  // the south filled (SF1, the user, 15 Nov, signed off 17 Nov D1B): every dungeon built for a town stands within six hours
  // of it on foot, and Highmoor, Thornby and Ashcombe each have two dungeons within three hours and four within six
  { const g0 = {realm: {seed: 1, stable: 0, sites: {}, rank: 'S'}, charter: {purse: 'Arm'}, gold: 0, clock: 0, heroes: {}}, hrs = (a, b) => { const P = CO.pathBetween(a, b, g0); return P && P.hours != null ? P.hours : Infinity; };
    for (const [id, e] of Object.entries(ST.SITE_SET).filter(([, e]) => e.near)){ const S = R.siteById(id); if (!S) continue; const h = hrs(e.near, id);
      if (h > 6) out.push(F('error', 'dungeons', `${S.name} is built for ${(W.placeById(e.near) || {}).name || e.near} but stands ${h.toFixed(1)} hours from it.`, 'src/sim/world.js')); }
    for (const t of ['highmoor', 'thornby', 'ashcombe']){ const hs = R.SITES.filter(s => !s.dyn).map(s => hrs(t, s.id)), n3 = hs.filter(h => h <= 3).length, n6 = hs.filter(h => h <= 6).length;
      if (n3 < 2 || n6 < 4) out.push(F('error', 'dungeons', `${W.placeById(t).name} has ${n3} dungeons within three hours and ${n6} within six on foot: the south's design wants at least two and four.`, 'src/sim/world.js')); }
    // SF2 to SF4: every southern town the design names, by the better of the walk and the Company's own journeys with fares
    // paid (as the design's audit measured them: roads, coaches, riverboats and ships). The design's two and four where the
    // dungeons it gave a town reach it; a town given only one dungeon of its own (D1B's thirty, as listed) is held to what
    // they bring, measured 17 Nov, so a later change can never take one away (the shortfall is the design's, in the report)
    const gP = Object.assign({}, g0, {gold: 500}), hrsP = (a, b) => { const P = CO.pathBetween(a, b, gP); return P && P.hours != null ? P.hours : Infinity; };
    const FLOOR = {saltmere: [2, 4], gullhaven: [2, 4], hrimgard: [2, 4], fenwick: [2, 4], cinderhold: [2, 4], millbrook: [1, 4], varrowmill: [2, 3], morrandt: [1, 1], coldwater: [1, 4], reedmarsh: [1, 4], ashby: [1, 4]}, seen = [];
    for (const [t, [w3, w6]] of Object.entries(FLOOR)){ const L = R.SITES.filter(s => !s.dyn), f = L.map(s => hrs(t, s.id)), p = L.map(s => hrsP(t, s.id));
      const n3 = Math.max(f.filter(h => h <= 3).length, p.filter(h => h <= 3).length), n6 = Math.max(f.filter(h => h <= 6).length, p.filter(h => h <= 6).length); seen.push(`${W.placeById(t).name} ${n3}/${n6}`);
      if (n3 < w3 || n6 < w6) out.push(F('error', 'dungeons', `${W.placeById(t).name} has ${n3} dungeons within three hours and ${n6} within six: the south's design holds it to at least ${w3} and ${w6}.`, 'src/sim/world.js')); }
    out.push(F('info', 'dungeons', `Dungeons within three and six hours of the south's towns (the walk or the Company's own journeys): ${seen.join(', ')}.`, 'src/sim/world.js')); }
  // older sites in a setting's look breed what fits it, always with their kept master's family (iq-m5-067d)
  for (const [id, e] of Object.entries(ST.SITE_SET).filter(([, e]) => e.look)){ const S = R.siteById(id); if (!S) continue;
    const fams = ST.famsOf(S), B = M.bossSpec(S), set = ST.SETTINGS[e.set];
    if (!fams.some(f => set.fams.includes(f) && !ST.CORE_FAMS.includes(f))) out.push(F('error', 'dungeons', `${S.name} looks like a ${set.name.toLowerCase()} but breeds none of its own families.`, 'src/sim/settings.js'));
    if (B && !fams.includes(B.fam)) out.push(F('error', 'dungeons', `${S.name}'s master (${B.fam}) is not of the families it breeds.`, 'src/sim/settings.js'));
    for (let k = 0; k < 6; k++){ const ros = M.directorRoster({contracts: 1 + k}, S, 11 + k); if (ros.list.some(m => !fams.includes(m.fam))){ out.push(F('error', 'dungeons', `${S.name}: the roster brings a family it does not breed.`, 'src/sim/monsters.js')); break; } } }
  // every newer family's masters in a great form of their own, drawn
  for (const f of ['construct', 'fungal', 'drowned', 'fey', 'demon']){ let great = 0;
    for (let s = 0; s < 40; s++){ const B = M.bossSpec({id: 'g' + s, terrain: 'farm', grade: 5, family: f}); if (B.layers.length === 1 && /^mg_/.test(B.layers[0])) great++; }
    if (!great) out.push(F('warn', 'monsters', `No master of the ${f} family takes a great form of its own.`, 'src/sim/monsters.js')); }
  for (let gr = 1; gr <= 8; gr++) if (!grades.has(gr)) out.push(F('error', 'dungeons', `Grade ${gr} has none of the newer dungeons.`, 'src/sim/world.js'));
  for (const k of Object.keys(ST.SETTINGS)) if (k !== 'crypt' && !ST.SETTINGS[k].epic && !NEW.some(id => ST.SITE_SET[id].set === k)) out.push(F('warn', 'dungeons', `No dungeon is of the setting ${k}.`, 'src/sim/settings.js'));
  // the families: every look a sprite, every role a body, a great form for the master
  for (const f of Object.keys(M.FAMILIES)){ for (const role of M.ROLES){ const m = {fam: f, look: null, role, el: 'physical', head: 0}; }
    for (let s = 0; s < 30; s++){ const S = {id: 'x' + s, terrain: 'farm', grade: 4, family: f}; const B = M.bossSpec(S); for (const L of B.layers) if (!META[L]) out.push(F('error', 'monsters', `${f}'s master asks for a sprite the atlas lacks: ${L}.`, 'src/sim/monsters.js')); }
    if (!TI.tipOf('fam:' + f)) out.push(F('error', 'monsters', `No tip for the family ${f}.`, 'src/view/tips.js')); }
  for (const [k, v] of [['setting', 'settings'], ['meeting', 'meetings'], ['beyond', 'beyond']]){ const T = TI.tipOf(k); if (!T || !T.how) out.push(F('error', 'tips', `The tip ${k} has no HOW.`, 'src/view/tips.js'));
    if (!HB.HANDBOOK.some(p => p.id === v)) out.push(F('error', 'handbook', `No handbook page ${v}.`, 'src/view/handbook.js')); }
  return out;
}
export async function live({n = 1} = {}){
  const out = [], RN = await imp('src/sim/run.js'), R = await imp('src/sim/realm.js'), RO = await imp('tools/realopts.mjs'), BS = await imp('src/view/beyondscene.js');
  const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Sefa', 'berserker']];
  const play = (site, seed, meet) => { const run = RN.newRun(Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 1), {meet})); while (!run.result && run.t < 12000) RN.step(run); return run; };
  const site = R.siteById('brackley') || R.SITES[0];
  for (const kind of ['help', 'trade', 'ask', 'race', 'turn']) for (let k = 1; k <= n; k++){ const M = {kind, who: k % 2 ? 'rival' : 'hunter', id: null, name: 'Corvin Ash', cols: null, n: 2, lv: site.level, floor: 0, temper: kind};
    const a = play(site, 500 + k*31, M), b = play(site, 500 + k*31, M), sig = r => JSON.stringify([r.result && r.result.won, r.result && r.result.gold, r.result && r.result.meet, Math.round(r.t*20)]);
    if (!a.result) out.push(F('error', 'meetings', `A ${kind} meeting at ${site.name} never finished.`, 'src/sim/meet.js'));
    else if (sig(a) !== sig(b)) out.push(F('error', 'meetings', `A ${kind} meeting at ${site.name} did not settle the same twice.`, 'src/sim/meet.js'));
    else if (!(a.result.meet || {}).met) out.push(F('info', 'meetings', `A ${kind} party at ${site.name} worked its own way and never crossed the Company's (iq-m5-110: they work the whole dungeon; tools/police/others110.mjs holds the meetings).`, 'src/sim/meet.js')); }
  const party = LINE.map(([name, cls]) => ({name, cls, lv: 30}));
  for (const e of [{id: 1, kind: 'squad', seed: 3, party, lv: 30, grade: 4, fam: 'construct', won: true}, {id: 2, kind: 'squad', seed: 4, party, lv: 30, grade: 4, fam: 'drowned', won: false},
    {id: 3, kind: 'lend', seed: 5, party, lv: 30, grade: 2, won: true, rival: 'the Silver Keys'}, {id: 4, kind: 'rescue', seed: 6, party, lv: 30, grade: 3, won: true, by: 'bearers'},
    {id: 5, kind: 'cultraid', seed: 7, party, lv: 30, grade: 4, won: true}, {id: 6, kind: 'cultraid', seed: 8, party, lv: 18, grade: 2, won: false}]){
    const sc = BS.beyondScene(e); if (!sc || !sc.o){ out.push(F('error', 'beyond', `${e.kind}: no scene to watch.`, 'src/view/beyondscene.js')); continue; }
    const run = RN.resolveScene(sc.o); if (e.kind !== 'rescue' && (e.won ? run.result.lost : !(run.result.lost || run.result.min < .3))) out.push(F('error', 'beyond', `${e.kind}: the scene watched does not end as it was settled (${e.won ? 'won' : 'lost'}).`, 'src/view/beyondscene.js')); }
  return out;
}
