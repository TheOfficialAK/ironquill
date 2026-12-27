/* The climb (R10, FN-U3; docs/designs/finale-design.html section 3 "A climb", U6 A, U7 A, U9 A): the Spire up and the Roots
   down, played on the epic engine (sim/epic.js) as a journey of kind 'climb': every floor a real contract of one grand
   floor (a deep, saved as its seed and ticks, so a climb left halfway resumes where it was); every fifth floor a landing
   (a haven: the party mends, restocks and sleeps, the climb is saved, LEAVE FOR NOW takes the Keepers' rope lift down);
   every tenth floor its band's warden's hall (a master). Each floor about one level harder than the one below; floors 1
   to 10 read as Grade VIII, 11 to 20 as IX, 21 and up as X; each band adds one of the ladder's floor conditions (three
   at most, all of them on every floor of the band). A party that all goes down is carried to its last landing by the
   Keepers of the Stair and the climb ends there (a share of the finds left, a day lost). The record: the highest floor
   whose stair a party reached, and the longest climb in one go. The Company's climb holds while you are away and the
   realm goes on (main.js beginAway). Stages are made as the climb goes, so it never ends. Nothing here reads a random
   stream: every floor is seeded by the tower, the season and the floor. */
import { CLIMB } from './ownhook.js';
import { EPICS, fixEpics, epicOn } from './epic.js';
import { dayNo, gainXp, xpNeed, perLevel, DAY } from './realm.js';
import { fitted1 } from './callsquads.js';
import { LINE } from './defence.js';
import { isHealer, isFront } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { landingAt } from './landingmap.js';
import { SETS } from './setdata.js';
import { dropPiece, missingOf, noteFound } from './sets.js';
import { goods } from './pack.js';
import { addToStash } from './guild.js';
import { towerOpen, fixUnending, FOOT_ID } from './unending.js';

export const CLIMB_TUNE = {lv0: 95, band: 10, landing: 5, ahead: 12, conds: {spire: ['echoing', 'burning', 'cursed'], roots: ['dark', 'flooded', 'cursed']}};
export const WAYS = {spire: {name: 'The Spire', up: true, country: 'fells', set: 'temple', fams: ['cultist', 'bound', 'wraith'], where: {kind: 'temple', terrain: 'peaks', region: 'frostspine'}},
  roots: {name: 'The Roots', up: false, country: 'under', set: 'rootdeep', fams: ['cultist', 'undead', 'brood'], where: {kind: 'cave', terrain: 'under', region: 'frostspine'}}};
/* the bands (the design's tables): ten floors each, each its own country, families, hazard, set piece and warden. The tower's
   own families (the Watchstones, the Hallowed, the Clockwrought) and each band's own walls wait on their art (U4); until
   then a band's slots are filled by the families the design names beside them, on the nearest setting */
export const BANDS = {spire: [
  {key: 'oathstair', name: 'The Oathstair', fams: ['cultist', 'bound'], set: 'temple', hz: 'ash', piece: 'Oswin\'s broken seal', warden: {name: 'The Oathbreaker', fam: 'cultist'},
    what: 'The Ashgate\'s own black stone, Oswin\'s oath carved on every door, ash drifting upwards.'},
  {key: 'belfries', name: 'The Belfries', fams: ['crone', 'watchstone'], set: 'fort', hz: 'bells', piece: 'the Bell of Nine Tongues', warden: {name: 'The Bellwarden', fam: 'crone'},
    what: 'Open bell chambers, great bronze bells on oak frames, galleries over the drop.'},
  {key: 'gardens', name: 'The Hanging Gardens', fams: ['sylvan', 'fey'], set: 'feyhall', hz: 'thorns', piece: 'the upward fountain', warden: {name: 'The Gardener', fam: 'fey'},
    what: 'Overgrown terraces in cloud, waterfalls that fall upward, roots through broken urns.'},
  {key: 'cloisters', name: 'The Glass Cloisters', fams: ['hallowed', 'wraith'], set: 'temple', hz: 'beams', piece: 'the Rose Window that turns with the hour', warden: {name: 'The False Saint', fam: 'bound'},
    what: 'Stained-glass halls, coloured light falling in lances.'},
  {key: 'stormcrown', name: 'The Stormcrown', fams: ['construct', 'clockwrought'], set: 'forge', hz: 'lightning', piece: 'the Lightning Forge', warden: {name: 'The Stormcrown Colossus', fam: 'construct'},
    what: 'Copper roofs, lightning rods, rain driven sideways.'},
  // bands 6 to 10 (R10 U7, the design's table; their families and wardens drawn from the user's sheets)
  {key: 'heights', name: 'The Frozen Heights', fams: ['rimeborn', 'wraith'], set: 'frost', hz: 'blackice', piece: 'the Frozen Choir', warden: {name: 'The Cantor of Rime', fam: 'rimeborn'},
    what: 'Rime on every surface, icicle curtains, a frozen choir in its stalls.'},
  {key: 'orrery', name: 'The Orrery', fams: ['clockwrought', 'construct'], set: 'forge', hz: 'rings', piece: 'the Great Orrery', warden: {name: 'The Astronomer', fam: 'clockwrought'},
    what: 'Brass rings and spheres turning through the halls, floors that rotate.'},
  {key: 'shattered', name: 'The Shattered Sky', fams: ['giant', 'watchstone'], set: 'fort', hz: 'chainway', piece: 'the Chainway', warden: {name: 'The Sky-Chained Giant', fam: 'giant'},
    what: 'Floating islands of broken masonry joined by chains and plank bridges.'},
  {key: 'sunward', name: 'The Sunward Court', fams: ['hallowed', 'undead'], set: 'temple', hz: 'glare', piece: 'the Empty Throne', warden: {name: 'The King Above', fam: 'hallowed'},
    what: 'Gold leaf and blinding white, empty thrones, a court of gilded dead kings.'},
  {key: 'crown', name: 'The Crown', fams: ['hallowed', 'watchstone', 'clockwrought', 'bound'], set: 'temple', hz: 'crownstorm', piece: 'the Starfall Lantern', warden: {name: 'The Warden of the Spire', fam: 'hallowed'},
    what: 'Above every cloud, stars by day, the realm a map far below.'}],
  roots: [
  {key: 'underash', name: 'The Under-Ash', fams: ['cultist', 'undead'], set: 'forge', hz: 'ashfall', piece: 'the Ash King\'s empty forge', warden: {name: 'The Last Ashen Knight', fam: 'undead'},
    what: 'The Crypt of Ash\'s deeper halls, cinders still warm, the Ash King\'s broken works.'},
  {key: 'roothalls', name: 'The Root Halls', fams: ['rootbound', 'brood'], set: 'rootdeep', hz: 'roots', piece: 'the Heartroot', warden: {name: 'The Rootmother', fam: 'brood'},
    what: 'Masonry split by grey roots as thick as towers.'},
  {key: 'undercroft', name: 'The Drowned Undercroft', fams: ['drowned', 'lurker'], set: 'sewer', hz: 'tide', piece: 'the coffin barge', warden: {name: 'The Ferryman Below', fam: 'drowned'},
    what: 'Black water, coffins floating on their chains.'},
  {key: 'orchards', name: 'The Bone Orchards', fams: ['barrow', 'gloom'], set: 'crypt', hz: 'bonefruit', piece: 'the orchard\'s gate', warden: {name: 'The Harvester', fam: 'barrow'},
    what: 'Trees of bone in rows, fruit that rattles.'},
  {key: 'lightless', name: 'The Lightless Deep', fams: ['lightless', 'gloom'], set: 'karrow', hz: 'deepdark', country: 'deepdark', piece: 'the Lamp of the First Miner', warden: {name: 'The Unseen', fam: 'lightless'},
    what: 'No light at all but the party\'s lamps and the eyes in the dark.'},
  {key: 'lungs', name: 'The Hollow\'s Lungs', fams: ['hollowborn', 'fungal'], set: 'rootdeep', hz: 'lungs', piece: 'the great lung', warden: {name: 'The Breath of the Hollow', fam: 'hollowborn'},
    what: 'Chambers that breathe, walls that swell and sink.'},
  {key: 'veins', name: 'The Furnace Veins', fams: ['demon', 'cultist'], set: 'forge', hz: 'lava', piece: 'the Vein Forge', warden: {name: 'The Lord of the Veins', fam: 'demon'},
    what: 'Rivers of molten rock, the old forges of the Hollow.'},
  {key: 'mirror', name: 'The Mirror Dark', fams: ['fey', 'wraith'], set: 'feyhall', hz: 'mirror', piece: 'the mirror lake', warden: {name: 'The Other Company', fam: 'fey', mirror: true},
    what: 'Halls of black glass where reflections walk on their own.'},
  {key: 'cistern', name: 'The Moon Cistern', fams: ['moonlost', 'drowned'], set: 'sewer', hz: 'moonpull', piece: 'the moon in the water', warden: {name: 'The Moon\'s Bride', fam: 'moonlost'},
    what: 'A vast still lake reflecting the Hollow\'s own moon.'},
  {key: 'heart', name: 'The Heart of the Hollow', fams: ['hollowborn', 'rootbound', 'moonlost', 'lightless'], set: 'rootdeep', hz: 'heartbeat', piece: 'the Hollow\'s heart', warden: {name: 'The Warden of the Roots', fam: 'hollowborn'},
    what: 'Living stone, veins of violet light, the underworld itself.'}]};
/* each warden's own form, drawn from the user's sheets at its prompt's size (tools/art/r10tower.py; view/rigdata.js NATIVE):
   [sprite, its size, the times a person's pixels it holds]. The Other Company is the party's own reflections: no sheet. */
export const WARDEN_ART = {oathstair: ['mtw_oathbreaker', 2.6], belfries: ['mtw_bellwarden', 2.6], gardens: ['mtw_gardener', 2.6], cloisters: ['mtw_falsesaint', 2.6],
  stormcrown: ['mtw_stormcrown', 3.1], heights: ['mtw_cantor', 2.6], orrery: ['mtw_astronomer', 2.6], shattered: ['mtw_skychained', 3.1], sunward: ['mtw_kingabove', 2.6], crown: ['mtw_spire', 3.1],
  underash: ['mtw_ashenknight', 2.6], roothalls: ['mgc_tw_rootmother', 2.3], undercroft: ['mtw_ferryman', 2.6], orchards: ['mtw_harvester', 2.6], lightless: ['mtw_unseen', 2.6],
  lungs: ['mtw_breath', 3.1], veins: ['mtw_veinlord', 2.6], cistern: ['mtw_moonbride', 2.6], heart: ['mtw_roots', 3.1]};
for (const way of Object.keys(BANDS)) for (const B of BANDS[way]){ const A = WARDEN_ART[B.key]; if (A){ B.warden.art = A[0]; B.warden.size = A[1]; } }
export const bandAt = (way, n, sn) => { const L = BANDS[way] || [], b = bandOf(n); if (!L.length) return null; return b > FAR.from ? farBand(way, b, sn) : L[Math.min(L.length - 1, b - 1)]; };
/* the far reaches (U5 A, U9): past the tenth band each band joins two earlier bands' countries under a new sky (up) or a new
   dark (down), its warden built for that pairing (the monster builder makes it from the first band's family, under its
   own name) and its set piece its own; the order of every pairing under every sky laid from the season's seed (the user,
   27 Dec: the lands past floor 100 in a new order each season), so a pair under a sky never comes twice in a season, two
   bands running never share their first country, and every guild meets the same reaches in the same order until the tower
   turns. With no season (the tools, and a climb begun before iq-m5-450) the one old order */
export const FAR = {from: 10, skies: {spire: [['Starless', 'a starless black'], ['Aurora', 'the aurora\'s green curtains'], ['Eclipse', 'a sun gone black at noon'], ['Thunderhead', 'the inside of a thunderhead'], ['Comet', 'a comet\'s long tail'], ['Moonset', 'a moon too near and too large']],
  roots: [['Hollow', 'a hollow dark that swallows sound'], ['Ember', 'a dark lit only by embers in the rock'], ['Tidal', 'a dark that rises and falls like a tide'], ['Bone-Lit', 'a dark lit by the bones\' pale glow'], ['Root-Choked', 'a dark knotted with roots'], ['Weeping', 'a dark that drips without end']]}};
const farOrder = {};
function farList(way, sn){ const id = way + ':' + (sn ?? ''); if (farOrder[id]) return farOrder[id]; const L = BANDS[way], out = [];
  for (let a = 0; a < L.length; a++) for (let b = 0; b < L.length; b++) if (a !== b) for (let k = 0; k < FAR.skies[way].length; k++) out.push([a, b, k]);
  const r = rng((sn == null ? hashSeed('unending', 'far', way) : hashSeed('unending', 'far', way, sn)) >>> 0); for (let i = out.length - 1; i > 0; i--){ const j = Math.floor(r()*(i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  if (sn != null) for (let i = 1; i < out.length; i++) if (out[i][0] === out[i - 1][0]){ const j = out.findIndex((q, k) => k > i && q[0] !== out[i][0]); if (j > 0) [out[i], out[j]] = [out[j], out[i]]; }
  return (farOrder[id] = out); }
export function farBand(way, b, sn){ const F = farList(way, sn), i = (b - FAR.from - 1) % F.length, lap = Math.floor((b - FAR.from - 1)/F.length), [ai, bi, k] = F[i], A = BANDS[way][ai], B = BANDS[way][bi], [sky, skyWhat] = FAR.skies[way][k], strip = t => t.replace(/^The /, '');
  const name = `The ${sky} ${strip(A.name)}${lap ? ' ' + (lap + 1) : ''}`;      /* (a lap past every pairing, 1,200 floors on, gets a number) */
  return {key: `far:${A.key}:${B.key}:${k}:${lap}`, crest: A.key, far: true, name, fams: [A.fams[0], B.fams[0]], set: A.set, hz: B.hz, country: A.country || B.country,
    piece: `${B.piece} in the ${strip(A.name)}`, warden: {name: `The ${sky} ${strip(A.warden.name)} of the ${strip(B.name)}`, fam: A.warden.fam},
    what: `${A.what.replace(/\.$/, '')}, and ${B.what.charAt(0).toLowerCase() + B.what.slice(1).replace(/\.$/, '')}, all under ${skyWhat}.`}; }
export const floorGrade = n => n <= 10 ? 8 : n <= 20 ? 9 : 10;
export const floorLevel = n => CLIMB_TUNE.lv0 + n;
export const bandOf = n => Math.floor((n - 1)/CLIMB_TUNE.band) + 1;
/* the conditions of a floor's band: one more each band, three at most */
export const bandConds = (way, n) => CLIMB_TUNE.conds[way].slice(0, Math.min(3, bandOf(n)));
export const floorWord = (way, n) => `${WAYS[way].name.toUpperCase()} · FLOOR ${n}`;
/* the stages from floor a to floor b: a floor each (its warden's hall on the tenth), a landing after every fifth */
export function climbStages(way, a, b, sn){ const W = WAYS[way], out = [];
  for (let n = a; n <= b; n++){ const master = n % CLIMB_TUNE.band === 0, B = bandAt(way, n, sn);
    const land = layout => ({terrain: 'under', region: 'frostspine', layout, tower: {way, n, kind: W.where.kind, terrain: W.where.terrain, region: W.where.region, band: B ? B.key : null, crest: B && B.crest, set: B ? B.set : W.set}});      // where its scenes play: the stair itself (iq-m5-450, sim/landingmap.js)
    out.push({id: 'f' + n, n, k: master ? 'master' : 'deep', name: master ? `${B ? B.warden.name + '\'s hall' : 'The warden\'s hall'} · floor ${n}` : `${W.name} · floor ${n}`, floors: 1, country: (B && B.country) || W.country, set: B ? B.set : W.set, where: W.where, map: 'landing', land: land(null),
      band: B ? B.key : null, crest: B && B.crest, fams: B ? B.fams.slice() : null, hz: B ? B.hz : null,
      grade: floorGrade(n), level: floorLevel(n), conds: bandConds(way, n), boss: master ? (B ? Object.assign({}, B.warden) : {fam: W.fams[(bandOf(n) - 1) % W.fams.length], name: `The Warden of floor ${n}`}) : null,
      lair: master ? {fled: 'The Company falls back down the stair, the warden\'s roar following them.'} : null});
    if (n % CLIMB_TUNE.landing === 0){ const LK = landingAt(way, n, sn); out.push({id: 'l' + n, n, k: 'haven', name: `The landing at floor ${n}`, country: W.country, keeper: LK.keeper, map: 'landing', land: land(LK.layout), words: 'The Keepers\' landing: a fire, cots, the rope lift down.'}); } }
  return out; }
/* where a climb may start: floor 1, or the first floor of any band whose warden the guild has felled (U7 A) */
export function startsFor(g, way){ const U = fixUnending(g), O = (U.bands || {})[way] || [], k = (U.resume || {})[way];
  return [...new Set([1].concat(O.map(b => b*CLIMB_TUNE.band + 1), k ? [k] : []))].sort((a, b) => a - b); }
/* away mid-climb (sim/epic.js epicStep): the floor after the last landing reached is kept to start from again */
function leave(g, O){ const P = EPICS[O.id], H = O.haven >= 0 ? P.stages[O.haven] : null; if (!H || !H.n) return; const U = fixUnending(g); U.resume = Object.assign({}, U.resume, {[P.way]: H.n + 1}); }
export const climbId = way => 'climb:' + way;
/* the season whose lands a climb meets: from the moment one is begun, the season it set out in (a tower that turns mid-climb changes no
   land under the party's feet; one begun before iq-m5-450 has none kept and holds to the old order), else the season now */
function climbSeason(g, way){ const E = (g.realm || {}).epics || {}, id = climbId(way); return (E.on && E.on.id === id) || (E.go && E.go.id === id) ? ((fixUnending(g).startSn || {})[way] ?? null) : seasonOf(g); }
/* the epic engine's spec for a climb (registered at runtime, as a hero's own quest is: sim/epic.js fixEpics) */
function spec(g, way){ const U = fixUnending(g), W = WAYS[way], from = ((U.start || {})[way]) || 1, sn = climbSeason(g, way);
  return {id: climbId(way), kind: 'climb', built: true, name: W.name, way, from: FOOT_ID, to: FOOT_ID, level: floorLevel(from), grade: floorGrade(from), set: W.set, fams: W.fams.slice(), where: W.where,
    giver: {name: 'the Keepers of the Stair', look: 'tf_man_d'}, say: W.up ? 'The stair goes up past the clouds. Nobody has seen the top. Climb as high as you dare; we will be at every landing.' : 'The roots go down past anything we have names for. Go as deep as you dare; we will be at every landing.',
    rescuers: 'the Keepers of the Stair', kit: [], rewards: {}, startFloor: from, stages: climbStages(way, from, from + CLIMB_TUNE.ahead, sn)}; }
/* registered when the tower stands; while a climb is on, its stages are made on ahead so it never runs out */
function fill(g){ if (!towerOpen(g)) return; const E = g.realm.epics, O = E && E.on;
  for (const way of Object.keys(WAYS)){ const id = climbId(way), P = EPICS[id];
    if (!P || !(O && O.id === id)) EPICS[id] = spec(g, way);
    else if (O.si > P.stages.length - 8){ const last = P.stages[P.stages.length - 1].n; P.stages.push(...climbStages(way, last + 1, last + CLIMB_TUNE.ahead, climbSeason(g, way)).filter(S => !(S.k === 'haven' && S.n === last))); } }
  if (E && E.left) for (const way of Object.keys(WAYS)) delete E.left[climbId(way)]; }      /* (a climb always starts afresh at the Foot: floor 1 or an opened band) */
/* a floor's contract (sim/epic.js epicDeepOpts): its own grade, level and band's conditions as Heat lays them */
function deepOf(S){ return {grade: S.grade, level: S.level, hz: S.hz || null, conds: (S.conds || []).slice(), heat: S.conds && S.conds.length ? {n: S.conds.length, mods: S.conds.map(c => 'mod:' + c), climb: true} : null}; }
/* after a floor (sim/epic.js epicAfterDeep): the record, the band opened by its warden, the longest climb */
function after(g, O, S, won, run){ const U = fixUnending(g), AL = (U.party && U.party.allies) || [], R0 = (run && run.result) || {};
  for (const [n, gr] of Object.entries(R0.squadGrow || {})){ const h = g.heroes[n]; if (!h) continue; h.lv = gr.lv; h.xp = gr.xp; h.perks = gr.perks.slice(); if (gr.down) h.injuredUntil = Math.max(h.injuredUntil || 0, (g.clock || 0) + DAY); }      /* our squads' heroes on the climb grow and mend as the Company's (iq-m5-403, as a guild raid's) */
  if (S && S.n && CLIMB.oddAfter) CLIMB.oddAfter(g, EPICS[O.id].way, S, run, EPICS[O.id].name);      /* (who was met on the stair, sim/towerodd.js) */
  if (!won || !S || !S.n) return; const P = EPICS[O.id], way = P.way, key = 'you';
  O.climbed = (O.climbed || 0) + 1; const R = U.records[way] || (U.records[way] = {}), cur = R[key] || {floor: 0, run: 0};
  const withN = AL.map(a => a.name), ownN = AL.filter(a => a.own).flatMap(a => a.heroes.map(h => h.name));
  for (const nm of (O.party || []).concat(ownN)){ const h = g.heroes[nm]; if (!h) continue; const T = h.tower || (h.tower = {}); const was = towerTitles(h).length; if (S.n > (T[way] || 0)) T[way] = S.n; const now = towerTitles(h); if (now.length > was){ const t = now[now.length - 1]; g.realm.feed.push({day: dayNo(g), text: `${nm} is ${t.title} now: floor ${t.floor} of ${WAYS[t.way].name} reached.`, good: true}); } }      /* (the hero's titles of the Unending, U8) */
  if (S.n > cur.floor){ R[key] = Object.assign({}, cur, {floor: S.n, day: dayNo(g), name: g.name || null, with: withN}); noteStone(g, way, S.n); }
  seasonBest(g, R[key], S.n); for (const a of AL) if (!a.own) credit(g, way, 'q' + a.id, a.name, S.n, ['«G»'].concat(withN.filter(n => n !== a.name)));
  if (O.climbed > (R[key].run || 0)) R[key].run = O.climbed;
  if (S.k === 'master' && S.band){ const tr = g.trophies || (g.trophies = []); if (!tr.some(t => t.site === 'warden:' + S.band)) tr.push({site: 'warden:' + S.band, name: `The crest of ${(S.boss && S.boss.name) || 'a warden of the Unending'}, ${WAYS[way].name}, floor ${S.n}`, grade: Math.min(8, S.grade), day: dayNo(g), look: 'warden:' + (S.crest || S.band)}); }      /* (each warden's crest for the trophy room, R10 U8) */
  if (S.k === 'master'){ const b = bandOf(S.n), op = U.bands || (U.bands = {}); op[way] = [...new Set((op[way] || []).concat([b]))].sort((a, c) => a - c);
    g.realm.feed.push({day: dayNo(g), text: `${P.name}: the warden of floor ${S.n} falls. The guild may start a climb at floor ${S.n + 1} from now on.`, good: true}); towerSetDrop(g, way, S); } }
/* the Unending's marks (G26): a warden felled now and then leaves a piece of its way's set, one the guild lacks first; the
   bad-luck protection only here, on the wardens: sure by the fourth warden in a row that left nothing (the design leaves
   the numbers open: the rough middle of the other sets', MARKS). From its own stream, so the fight is unchanged. */
export const MARKS = {p: .35, dry: 3, sets: {spire: 'spiremarks', roots: 'rootmarks'}};
export function towerSetDrop(g, way, S){ const U = fixUnending(g), id = MARKS.sets[way], dry = U.markDry || (U.markDry = {}), d = dry[way] || 0;
  const r = rng(hashSeed('marks', g.realm.seed || 0, way, S.n, d) >>> 0); if (d < MARKS.dry && r() >= MARKS.p){ dry[way] = d + 1; return null; }
  dry[way] = 0; const miss = missingOf(g, id), p = miss.length ? miss[Math.floor(r()*miss.length)] : Math.floor(r()*SETS[id].pieces.length);
  const it = dropPiece({set: id, p}, hashSeed('marks', way, S.n, p), S.level || floorLevel(S.n), 0); if (g.nextItem != null) it.uid = 'i' + (g.nextItem++);
  noteFound(g, id, p, it.name); goods(g, it, 'the warden\'s hall', x => addToStash(g, x)); return it; }
function noteStone(g, way, floor){ const U = fixUnending(g), L = U.stone, q = L.find(s => s.key === 'you' && s.way === way);
  if (q){ q.floor = floor; q.day = dayNo(g); } else L.push({key: 'you', way, floor, day: dayNo(g), name: '«G»'}); }
/* the season's best beside the all-time one (the realm's themed season, sim/themes.js: the boards' THIS SEASON) */
const seasonOf = g => (g.themes && g.themes.n != null) ? g.themes.n : null;
function seasonBest(g, r, n){ if (!r) return; const sn = seasonOf(g); if (r.sn !== sn){ r.sn = sn; r.sfloor = 0; } if (n > (r.sfloor || 0)) r.sfloor = n; }
/* a record credited to a guild in a climb (every guild in it, named together, U8 A) */
function credit(g, way, key, name, n, withN){ const U = fixUnending(g), R = U.records[way] || (U.records[way] = {}), cur = R[key] || {floor: 0, run: 0};
  if (n > cur.floor){ R[key] = Object.assign({}, cur, {floor: n, day: dayNo(g), name, with: withN || []}); const L = U.stone, q = L.find(s => s.key === key && s.way === way); if (q){ q.floor = n; q.day = dayNo(g); } else L.push({key, way, floor: n, day: dayNo(g), name}); }
  seasonBest(g, R[key], n); }
/* the parties beside the Company on a floor (sim/epic.js epicDeepOpts): its allies, and on an ordinary floor a wing a party
   (sim/parties.js wingAt, the guild raid's route: each outer wing led by its party to a lever, then the Company's wing to the
   floor's end); a warden's hall every party together, laid large for the crowd */
export const CLIMB_WINGS = {spire: ['the middle stair', 'the east stair', 'the west stair'], roots: ['the middle shaft', 'the east shaft', 'the west shaft']};
/* a squad of ours on the climb (iq-m5-403): its heroes as they are now, each floor (grown on the last, the fallen gone) */
const ownHeroes = (g, a) => a.heroes.filter(h => g.heroes[h.name]).map(h => { const H = g.heroes[h.name]; return {name: h.name, cls: H.cls, lv: H.lv || 1, xp: H.xp || 0, perks: (H.perks || []).slice(), acumen: H.acumen, traits: H.traits, sq: a.squad}; });
function alliesOf(g, S, way){ const U = fixUnending(g), P = U.party; if (!P || !P.allies || !P.allies.length || !WAYS[way]) return null;
  const allies = P.allies.map(a => ({id: a.id, name: a.name, cols: a.cols, own: a.own || undefined, heroes: a.own ? ownHeroes(g, a) : a.heroes.map(h => Object.assign({}, h))})).filter(a => a.heroes.length), wings = S && S.k === 'deep' ? CLIMB_WINGS[way].slice(0, allies.length + 1) : null;
  return {allies, short: P.allies.some(a => a.short) ? CLIMB_SHORT.k : 0, graid: wings ? {name: WAYS[way].name, wings, parties: allies.map((a, i) => ({wing: wings[i + 1], name: a.name, id: a.id, n: a.heroes.length, cls: a.heroes.map(h => h.cls), lv: a.heroes[0] ? a.heroes[0].lv : 0, pulled: null})), fell: 0, round: false, shut: false, together: true, climb: true} : null}; }
export const CLIMB_SHORT = {k: .1};      // a Rival or raiding guild beside the Company keeps a tenth more than its heads' share
/* a climb worked out without being played (a great guild's own, or ours sent with one; sim/waitroom.js climbSettle), with no
   chance in it: the same rule for every guild. The party is what its heroes are worth (climbWorth: level, gear, path
   and skills, less with nobody in front or nobody who heals), each floor asks what its level, its band's conditions, a
   warden or a surprise make of it, and takes that much out of them; they turn back at the floor that would take more than
   they have left, or once a day's climbing is spent. Every guild in it credited, ours named; our heroes' XP at a floor's pace */
const ODD_TOLL = {ambush: 'They are ambushed', hunted: 'Something stalks them'};
export const CLIMB_SUM = {day: 12, base: 1.4, k: 3.5, cond: .3, heads: .06, warden: .8, wind: .8, kit: .35};      // (wind: what a party has in it for a day's climb; kit: how far better or worse gear moves them)
/* what a floor takes out of a party of this worth: 0 nothing, 1 all of it */
export function floorTakes(way, f, S, odd){ return 1/(1 + Math.exp(CLIMB_SUM.base + CLIMB_SUM.k*(S - floorLevel(f)*Math.log(1.035)) - CLIMB_SUM.cond*bandConds(way, f).length - (f % CLIMB_TUNE.band === 0 ? CLIMB_SUM.warden : 0) - (odd ? CLIMB_SUM.cond : 0))); }
/* what a party is worth on the stair, in levels' own measure (0 a floor of its own level in a great guild's usual gear): each
   hero's level and what their gear, path and skills add to it (sim/callsquads.js fitted1), less with nobody in front or
   nobody who heals; more heads past four help a little */
export function climbWorth(heroes){ if (!heroes.length) return -9; const n = heroes.length, C = heroes.map(h => h.cls || 'knight');
  return heroes.reduce((a, h) => a + (h.lv || 1)*Math.log(1.035) + CLIMB_SUM.kit*Math.log(fitted1(h)), 0)/n + (C.some(isHealer) ? 0 : Math.log(LINE.lone)) + (C.some(isFront) ? 0 : Math.log(LINE.lone)) + Math.max(0, n - 4)*CLIMB_SUM.heads/CLIMB_SUM.k; }
export function climbReach(g, way, from, heroes){ const S = climbWorth(heroes); let n = from - 1, left = CLIMB_SUM.wind, why = null;
  for (let k = 0; k < CLIMB_SUM.day; k++){ const f = n + 1, X = CLIMB.oddAt ? CLIMB.oddAt(f, floorSeed(g, way, f, 0)) : null, odd = ODD_TOLL[X] || null;      /* (the same surprise the Company would meet there, sim/towerodd.js) */
    left -= floorTakes(way, f, S, odd); if (left < 0){ why = odd ? `${odd} on floor ${f} and they turn back.` : f % CLIMB_TUNE.band === 0 ? `Its warden on floor ${f} is more than they have left for, and they turn back.` : `Floor ${f} is more than they have left for, and they turn back.`; break; } n = f; }
  return {top: n, why}; }
export function climbSummary(g, way, from, heroes, ids, ours){ const {top: n, why} = climbReach(g, way, from, heroes);
  const L = ((g.realm.rivals || {}).list || []), names = ids.map(id => (L.find(q => q.id === id) || {}).name).filter(Boolean).concat(ours ? ['«G»'] : []);
  if (n >= from){ for (const id of ids){ const q = L.find(z => z.id === id); if (q) credit(g, way, 'q' + id, q.name, n, names.filter(x => x !== q.name)); }
    if (ours){ credit(g, way, 'you', g.name || null, n, names.filter(x => x !== '«G»')); for (const nm of ours){ const h = g.heroes[nm]; if (h) gainXp(h, nm, (n - from + 1)*.2*xpNeed(h.lv || 1)/perLevel(h.lv || 1), g); } }
  }
  const who = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  g.realm.feed.push({day: dayNo(g), text: n >= from ? `${who} climb ${WAYS[way].name} from floor ${from} to floor ${n}.${why ? ' ' + why : ''}` : `${who} set out up ${WAYS[way].name} and are turned back on floor ${from}.`, good: !!ours && n >= from});
  if (g.realm.feed.length > 80) g.realm.feed.splice(0, g.realm.feed.length - 80);
  return {floors: Math.max(0, n - from + 1), top: n}; }
/* the titles a climb earns (U8): at floors 10, 25, 50, 75 and 100 each way, the hero's best floor kept on them (h.tower) */
export const TITLES = {spire: [[10, 'of the Tenth Stair'], [25, 'the Cloudwalker'], [50, 'the Skybound'], [75, 'the Starreacher'], [100, 'of the Hundredth Height']],
  roots: [[10, 'of the Tenth Depth'], [25, 'the Rootwalker'], [50, 'the Deepbound'], [75, 'the Hollowheart'], [100, 'of the Hundredth Deep']]};
export function towerTitles(h){ const T = (h && h.tower) || {}, out = []; for (const way of Object.keys(TITLES)) for (const [n, title] of TITLES[way]) if ((T[way] || 0) >= n) out.push({way, floor: n, title}); return out; }
/* a hero's highest title each way, for the hero page, the Hall of Fame and the townsfolk */
export const bestTitles = h => Object.keys(TITLES).map(way => towerTitles(h).filter(t => t.way === way).pop()).filter(Boolean);
CLIMB.bands = BANDS; CLIMB.fill = fill; CLIMB.deep = deepOf; CLIMB.after = after; CLIMB.leave = leave; CLIMB.allies = alliesOf;
/* start a climb: the way and its first floor; the Company sets out from the Foot once it rests there (sim/epic.js epicStarts) */
export function climbWhy(g, way, from){ if (!towerOpen(g)) return 'The Unending does not stand yet.'; if (!WAYS[way]) return 'No such way.';
  if (!startsFor(g, way).includes(from)) return 'A climb starts at floor 1, at a band whose warden the guild has felled, or after the last landing reached.';
  if (epicOn(g)) return 'The Company is already on a journey.'; const T = g.realm.trip; if (!T || T.phase !== 'home' || T.place !== FOOT_ID) return 'The Company climbs from the Foot of the Unending: send it there first.'; return null; }
export function startClimb(g, way, from, party){ const why = climbWhy(g, way, from); if (why) return why; const U = fixUnending(g); U.start = Object.assign({}, U.start, {[way]: from}); U.startSn = Object.assign({}, U.startSn, {[way]: seasonOf(g)}); U.party = party && party.allies && party.allies.length ? party : null;      /* (the other guilds' parties beside the Company on every floor, R10 U6) */
  const E = fixEpics(g); EPICS[climbId(way)] = spec(g, way); E.go = {id: climbId(way), from: FOOT_ID, at: g.clock || 0, watch: true}; return null; }
/* the record board: the guild's best each way and its longest climb */
export function climbRecords(g){ const U = fixUnending(g); return Object.keys(WAYS).map(way => { const r = (U.records[way] || {}).you || null; return {way, name: WAYS[way].name, floor: r ? r.floor : 0, run: r ? r.run || 0 : 0, day: r ? r.day : null, with: r ? r.with || [] : [], opened: ((U.bands || {})[way] || []).slice()}; }); }
const CT = (title, what, forWhat, how) => ({title, what, forWhat, how, page: 'unending'});
export const CLIMB_TIPS = {
  towerLook: CT('The tower\'s look', 'The Spire\'s starlit sheen or the Roots\' violet glow laid on a piece of gear, front and back.', 'A look only: the piece does not change, in a fight or in its worth.', 'Fell the first warden up the Spire or down the Roots; then LOOK on any piece\'s card turns it on, from one to the other, and off again, free.'),
  towerTitle: CT('A title of the Unending', 'A name a hero earns in the tower: at floors 10, 25, 50, 75 and 100 up the Spire or down the Roots.', 'Prestige only: told on the hero page, in the Hall of Fame and by townsfolk; it changes nothing in a fight.', 'Climb with the hero in the Company to that floor or past it.'),
  climbTogether: CT('A climb with other guilds', 'Up to three parties on one climb of the Unending: the Company and other guilds\' heroes, a wing a party on every ordinary floor (each outer wing led by its own party to a lever, then the Company\'s), every party together in a warden\'s hall.', 'Harder floors climbed with more hands; the record is shared by every guild in it, named together; the haul is shared by heads.', 'THE UNENDING\'s page: CLIMB FROM FLOOR (or GO DOWN) opens WHO CLIMBS, where you pick up to two parties, your own squads or other guilds. Or join a great guild\'s climb in the waiting room (HEROES, FINDER) with the Company, a squad or heroes you send. Never with a guild that counts you a Nemesis.'),
  climbMuster: CT('Who climbs', 'The Company and up to two more parties for one climb of the Unending: your own squads and other guilds, each free one with PICK, each that cannot come with the reason why.', 'Your squads\' heroes earn the climb\'s XP and its titles, in their own gear; a guild beside you shares the record and the haul by heads. The Steward suggests the strongest free parties, but the choice is yours, or none.', 'THE UNENDING\'s page: CLIMB FROM FLOOR or GO DOWN FROM FLOOR. PICK and DROP, STEWARD\'S PICKS or CLEAR, then the button at the foot.'),
  spireBoard: CT('The Spire\'s board', 'Every guild\'s highest floor up the Spire, this season and all time.', 'Where the guild stands in the Unending against the others.', 'Climb higher than before, alone or with other guilds. A record made together counts for every guild in it.'),
  rootsBoard: CT('The Roots\' board', 'Every guild\'s deepest floor down the Roots, this season and all time.', 'Where the guild stands in the Unending against the others.', 'Go deeper than before, alone or with other guilds. A record made together counts for every guild in it.'),
  towerSeason: CT('This season', 'The best floor a guild has reached since the realm\'s season turned (every four weeks). Every floor is laid anew then, and the lands past floor 100 come in a new order.', 'A fresh race each season, beside the all-time records.', 'Climb in this season: the column starts empty when the season turns.'),
  climb: CT('A climb', 'The Company going up the Spire or down the Roots, floor by floor: every floor a contract, a landing every fifth, a warden every tenth, and now and then a surprise floor that is not what the stair promised.', 'Records, titles and the realm\'s songs; gold, materials and XP at a contract\'s pace, never power.', 'At the Foot of the Unending, CLIMB THE SPIRE or GO DOWN TO THE ROOTS on THE UNENDING page. It starts at floor 1, or at a band whose warden the guild has felled. At a landing, LEAVE FOR NOW takes the Keepers\' lift down. While you are away the Company never stays on the stair: it rides the lift down at the next landing and goes on with its usual work, and the floor after that landing is kept to start from again.'),
  landing: CT('A landing', 'Every fifth floor: the Keepers\' fire and a dry place to lie down, the rope lift down.', 'The party mends, restocks and sleeps; the climb is saved.', 'Reach it by clearing the floor before. LEAVE FOR NOW at a landing ends the climb for now, safely.'),
  warden: CT('A warden', 'The master of every tenth floor\'s hall, its band\'s own.', 'Fell it and the next band opens: a climb may start there from then on.', 'Climb to the tenth floor of a band and win the fight in the warden\'s hall.'),
  climbRecord: CT('The climb\'s record', 'The highest floor whose stair a party reached, each way, and the longest climb in one go.', 'The guild\'s standing in the Unending, cut on the record stone and kept in the Hall of Fame.', 'Climb higher or deeper than before. A fall carries the party down to its last landing and ends the climb there.')};
/* The tower's look on a piece (R10, U8 1A, the user, 1 Dec): from the guild's first warden felled up the Spire any piece may
   take its starlit sheen, from the first down the Roots its violet glow; free, changed any time on the item card, a look only
   (view/gearart.js TOWER_LOOK): nothing in the fight or the piece's worth reads it. */
export const towerLookOpen = (g, way) => !!(((fixUnending(g).bands || {})[way] || []).length);
export function setTowerLook(g, it, way){ if (!it) return 'No piece.'; if (way && !towerLookOpen(g, way)) return 'Earned when the guild fells its first warden ' + (way === 'spire' ? 'up the Spire.' : 'down the Roots.');
  if (way) it.tlook = way; else delete it.tlook; return null; }
/* the next look on the card's button: none, then each opened way in turn */
export function nextTowerLook(g, it){ const L = [null, ...['spire', 'roots'].filter(w => towerLookOpen(g, w))], i = L.indexOf(it.tlook || null); return L[(i + 1) % L.length]; }
/* a floor's seed (U9): by the realm, the tower's way, the season and the floor, so a floor is the same for everyone in a
   season and the same replayed, and laid afresh when the tower turns with the themed season (sim/themes.js) */
export const floorSeed = (g, way, n, tries) => hashSeed('unending', g.realm.seed || 0, way, seasonOf(g) ?? 0, n, tries || 0) >>> 0;
CLIMB.seed = (g, P, S, tries) => S && S.n ? floorSeed(g, P.way, S.n, tries) : null;
