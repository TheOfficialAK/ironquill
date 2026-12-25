/* The Ashen Cult's web (iq-m5-346; the user's sign-off of 28 Nov, C1A and C2A).
   C1A, faces and places: the Cult is a hierarchy the guild uncovers. Over it the Ash Preacher (the Cult's arc in
   sim/arcs.js, his lair the act's end); under him three Heralds, each holding a region; under each Herald its cells.
   - Cells are places on the realm map: an ash camp, a hidden shrine, a burned village the Cult holds. Each is a real
     contract (a short-lived dungeon of the Cult's own folk, at about the Company's level), kept out of the transient
     dungeons' own cap. Left alone a cell grows (its ash spreads wider over the land round it, and the land's towns pay a
     little more), and once full grown it raises a new cell close by. Cleared, it is gone.
   - Every cell of a Herald's the guild clears is a clue: a mark first, then the Herald's name, then the way to the
     Herald's stronghold, a dungeon with its own master (the monster builder's own, sim/monsters.js bossSpec, whose name
     is the Herald's). Nothing ever says how many cells are left, nor how many clues it takes.
   - A Herald fallen: their cells scatter, their captives walk home, a guild they turned comes back to itself. With all
     three fallen the Ash Preacher has nowhere left to hide, and his hunt opens (sim/arcs.js cult_preacher). Once he is
     silenced the web is ended.
   C2A, schemes to watch and stop: a cell now and then sets a scheme going, told in the feed with its time and the way to
   stop it; one ignored lands.
   - crops:    the harvest of a region burns, and the towns there pay more for a while (sim/life.js prices ease back);
   - pilgrims: pilgrims taken on the road and held in a pen of the Cult's (a rescue, sim/questdungeons.js); not freed in
               time, they are carried to the Herald and freed only when the Herald falls;
   - caravan:  a merchants' caravan to be fallen on as it moves on; the Company staying with it rides out with it (an
               escort), else its goods are lost and the towns near it pay more;
   - curse:    a dungeon cursed so that it fills with the ashen dead (the dead walk its floors under its own master until
               the guild clears it);
   - recruit:  a rival guild turned towards the Cult (its standing with the guild falls); a guild that counts the «G» a
               friend will not turn, and one turned comes back when its Herald falls;
   - strike:   the guild's own village or a work it is paying for set back a few days; the Company there, it is beaten off.
   Every scheme is stopped by clearing the cell behind it in time; some have a way of their own as above.
   Hard but fair: nobody is lost for good; what lands costs time, gold, standing and mood, and mends.
   Every roll on the web's own stream (hashSeed('ash', ...)), so the realm's other dice are as they were. State:
   g.realm.ash {heralds, schemes, next, n, log, over}. */
import { rng, hashSeed } from './rng.js';
import { rankIndex } from './ranks.js';
import { SITES, NODES, GRADES, siteById, dayNo, DAY, HOUR, gradeOfLevel, gradeTop, mapReach, TRANSIENT_FLOORS } from './realm.js';
import { REGIONS, PLACES, placeById } from './world.js';
import { bossSpec } from './monsters.js';
import { shiftThreat, squadBlow, CULT } from './cult.js';
import { openQD, qdById, onAdvance } from './questdungeons.js';
import { earn } from './ledger.js';
import { addRegard } from './places.js';

export const ASH = {rank: 'D', regions: ['heartland', 'gloamfen', 'cinder', 'vellmarch', 'frostspine'], first: [2, 6], spawn: [5, 9], grow: [5, 7], top: 3, raise: 6,
  perHerald: 4, total: 9, nameAt: 2, holdAt: 6, push: .08, pushCap: .4, clear: 2, fallen: 8, scatter: 2, ash: [0, 40, 58, 76], price: .005,
  scheme: {every: [6, 10], live: 2, days: [4, 6]}, escort: {gold: 160, renown: 12}, strike: 4, recruit: 15, friend: 40, ransom: 6};
export const CELL_KINDS = {
  camp: {art: 'ashcamp', word: 'an ash camp', names: ['The Ash Camp at {w}', 'The Cinder Tents by {w}', 'The Grey Camp under {w}', 'The Smouldering Camp at {w}'],
    blurb: 'Grey tents round a fire that never goes out, the ground about it ashen. A cell of the Ashen Cult camps here.'},
  shrine: {art: 'ashshrine', word: 'a hidden shrine', names: ['The Ash Shrine of {w}', 'The Hidden Altar at {w}', 'The Ember Stones of {w}', 'The Black Hearth of {w}'],
    blurb: 'A ring of soot-black stones round an altar that smokes day and night, hidden off the road. A cell of the Ashen Cult keeps it.'},
  burnt: {art: 'ashburnt', word: 'a burned village', names: ['The Burned Hamlet of {w}', 'Ashen {w}', 'The Cinder Steading at {w}', 'The Charred Farms of {w}'],
    blurb: 'A hamlet the Cult burned and kept: roofless walls, ash in the lanes, and hooded folk where the farmers were.'}};
const WHERE = ['Hollin Down', 'Crowsfoot', 'Gallows Hill', 'Redwater', 'Cold Barrow', 'Thornmere', 'the Old Mill', 'Wether Lea', 'Blackford', 'Harrow End', 'Sedgecombe', 'the Grey Cross', 'Fallowfield', 'Brindle Wood'];
export const SCHEME_KINDS = {
  crops: {word: 'burn the harvest', tip: 'schemeCrops'}, pilgrims: {word: 'take pilgrims on the road', tip: 'schemePilgrims'}, caravan: {word: 'fall on a caravan', tip: 'schemeCaravan'},
  curse: {word: 'curse a dungeon', tip: 'schemeCurse'}, recruit: {word: 'turn a rival guild', tip: 'schemeRecruit'}, strike: {word: 'strike at the guild\'s own', tip: 'schemeStrike'}};
const PILGRIMS = ['Brother Aldric', 'Sister Wenna', 'Mother Ysolde', 'Father Corwin', 'Brother Tamsin', 'Sister Ilse', 'Father Osgar', 'Sister Maude'];

const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text, col: CULT.cols[1]}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
const H_ = g => Math.floor((g.clock || 0)/HOUR);
const posOf = P => P.x != null ? [P.x, P.y] : NODES[P.node] || null;      /* a place's spot on the map (the lasting ones by their node) */
const regionName = k => (REGIONS[k] || {}).name || 'the realm';
export function fixAsh(g){ const R = g && g.realm; if (!R) return null; const A = R.ash || (R.ash = {});
  if (!A.heralds || typeof A.heralds !== 'object') A.heralds = {}; if (!Array.isArray(A.schemes)) A.schemes = []; if (!Array.isArray(A.log)) A.log = [];
  if (A.n == null) A.n = 0; if (A.next == null) A.next = -1; if (A.over === undefined) A.over = null; return A; }
/* the web is open from rank D until the Ash Preacher is silenced */
export const preacherDone = g => !!(((g.arcs || {}).done || {}).cult_preacher);
export const ashOpen = g => !!(g && g.realm && rankIndex(g.realm.rank || 'F') >= rankIndex(ASH.rank) && !preacherDone(g));
export const isCell = s => !!(s && s.dyn === 'cell' && s.cell);
export const isHold = s => !!(s && s.dyn === 'hold' && s.hold);
export const liveCells = (g, reg) => SITES.filter(s => isCell(s) && !s.gone && (!reg || s.cell.herald === reg));
const heralds = g => Object.values(fixAsh(g).heralds);
/* the Cult's cell nearest a town, within reach on the map, with its Herald (412, the user 19 Dec: the notice of a raid on a
   town says why the Cult is there): {s, H} or null */
export function cellNear(g, P, reach = 320){ const at = P && posOf(P); if (!at || !g || !g.realm || !g.realm.ash) return null; let best = null;
  for (const s of liveCells(g)){ const d = Math.hypot(s.x - at[0], s.y - at[1]); if (d <= reach && (!best || d < best.d)) best = {s, d}; }
  return best ? {s: best.s, H: fixAsh(g).heralds[best.s.cell.herald] || null} : null; }
/* the Heralds fallen (sim/arcs.js: all three, and the Ash Preacher's hunt opens) */
export const heraldsDown = g => g && g.realm && g.realm.ash ? heralds(g).filter(H => H.fallen != null).length : 0;
/* a Herald's own name and title, from the master the monster builder makes for their stronghold */
export function heraldSpec(H, grade){ const hs = grade == null && siteById(H.sid); if (hs) return bossSpec(hs);
  const R0 = REGIONS[H.reg] || {}; return bossSpec({id: H.sid, family: 'cultist', grade: grade || 4, terrain: ({marsh: 'marsh', ash: 'ash', peaks: 'peaks'})[R0.ground] || 'farm'}); }
export const heraldName = H => (heraldSpec(H) || {name: 'the Herald'}).name;
/* how the guild knows a Herald now: by name once learned, else only as the Herald of their region */
export const heraldWord = H => H.clue >= ASH.nameAt ? `${heraldName(H)}, Herald of ${regionName(H.reg)}` : `the Herald of ${regionName(H.reg)}`;
/* the Company's level, the middle of its members */
function coLevel(g){ const M = ((g.company && g.company.members) || []).map(n => g.heroes[n]).filter(Boolean).map(h => h.lv || 1).sort((a, b) => a - b);
  return M.length ? M[Math.floor(M.length/2)] : Math.max(1, ...Object.values(g.heroes || {}).map(h => h.lv || 1)); }
const topGrade = g => Math.max(1, Math.min(8, mapReach(g), gradeTop(g.realm.rank || 'F')));
function setLevel(s, lv, r, off){ const b = GRADES[s.grade].lv; s.level = Math.max(b[0], Math.min(b[1] - 1, lv + off + r.int(-1, 1))); }

/* ---------------------------------------------------------------- once a game day (sim/changes.js worldDay)
   api: {openSite, busy, rivals, touchRival} from sim/changes.js */
export function ashDay(g, api){
  const A = fixAsh(g), R = g.realm; if (!A || !R) return; const day = dayNo(g);
  if (preacherDone(g) && A.over == null && !Object.keys(A.heralds).length){ A.over = -1; return; }      /* (a save whose Preacher fell before the web was known: nothing to tell) */
  if (preacherDone(g) && A.over == null){ A.over = day; for (const s of liveCells(g)) scatter(g, s, day, api, true); A.schemes = A.schemes.filter(S => S.done); feed(g, 'With the Ash Preacher silenced, the Cult\'s web comes apart: its cells break camp and its people slip away into the towns.', {good: true}); return; }
  if (!ashOpen(g)) return;
  const r = rng(hashSeed('ash', R.seed >>> 0, day));
  if (!Object.keys(A.heralds).length){ const regs = ASH.regions.filter(k => REGIONS[k]).slice(), pick = [];
    while (pick.length < 3 && regs.length) pick.push(regs.splice(r.int(0, regs.length - 1), 1)[0]);
    for (const k of pick) A.heralds[k] = {reg: k, sid: `ashhold_${k}_${(R.seed >>> 0).toString(36)}`, clue: 0, fallen: null, next: day + r.int(ASH.first[0], ASH.first[1]), held: [], turned: []};
    A.next = day + r.int(ASH.scheme.every[0], ASH.scheme.every[1]); }
  const lv = coLevel(g), top = topGrade(g), gg = Math.max(1, Math.min(top, gradeOfLevel(lv)));
  // the Herald's cells: one comes when a Herald holds none; each grows, and a full-grown one raises another near it
  for (const H of heralds(g)){ if (H.fallen != null){ for (const s of liveCells(g, H.reg)) if (day >= (s.cell.scatter || 0)) scatter(g, s, day, api); continue; }
    const mine = liveCells(g, H.reg);
    if (!mine.length && day >= (H.next || 0)){ const s = openCell(g, api, r, H, null, gg, lv); H.next = day + r.int(ASH.spawn[0], ASH.spawn[1]); if (s) feed(g, `Word comes of the Ashen Cult in ${regionName(H.reg)}: ${s.name}, ${CELL_KINDS[s.cell.kind].word} of its people. The land round it is going grey.`, {bad: true}); }
    for (const s of mine){ const c = s.cell;
      if (c.size < ASH.top && day >= c.growAt){ c.size++; c.growAt = day + r.int(ASH.grow[0], ASH.grow[1]); if (c.size >= ASH.top) c.raiseAt = day + ASH.raise;
        feed(g, c.size >= ASH.top ? `${s.name} is full grown now: its ash lies thick on the fields round it, and its people go out on the roads.` : `${s.name} grows: more tents, more fires, and the ash spreading further round it.`, {bad: true}); }
      else if (c.size >= ASH.top && day >= (c.raiseAt || Infinity)){ c.raiseAt = day + ASH.raise;
        if (liveCells(g, H.reg).length < ASH.perHerald && liveCells(g).length < ASH.total){ const n = openCell(g, api, r, H, s, gg, lv); if (n) feed(g, `Left alone, ${s.name} has sent its people out to raise another: ${n.name}.`, {bad: true}); } } }
    // ash on the land: the nearest town to a grown cell pays a little more (sim/life.js eases prices back each day)
    for (const s of mine){ if (s.cell.size < 2) continue; const P = nearTown(s, ASH.ash[s.cell.size]*3); if (P){ const rec = placeRec(g, P.id); rec.price = Math.min(1.25, rec.price + ASH.price*s.cell.size); } } }
  // the strongholds: one found stands until it is taken
  for (const H of heralds(g)){ if (H.fallen != null || H.clue < ASH.holdAt) continue; const s = siteById(H.sid); if (s && !s.gone) continue; openHold(g, api, r, H, gg, lv); }
  // the schemes: those come due land or are stopped; a new one now and then
  for (const S of A.schemes) if (!S.done && day >= S.at) settleScheme(g, S, day, api);
  A.schemes = A.schemes.filter(S => !S.done || day - S.done < 30).slice(-12);
  if (day >= A.next){ A.next = day + r.int(ASH.scheme.every[0], ASH.scheme.every[1]); if (A.schemes.filter(S => !S.done).length < ASH.scheme.live) launchScheme(g, api, r, day); }
}
function placeRec(g, id){ const L = g.life || (g.life = {}), PL = L.places || (L.places = {}); return PL[id] || (PL[id] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}); }
function nearTown(s, reach){ let best = null; for (const P of PLACES){ const at = posOf(P); if (P.dyn || P.late || P.kind === 'camp' || P.kind === 'fair' || !at) continue; const d = Math.hypot(at[0] - s.x, at[1] - s.y); if (d <= reach && (!best || d < best.d)) best = {P, d}; } return best && best.P; }
/* a new cell of a Herald's, in their region (or near the cell that raised it) */
function openCell(g, api, r, H, from, gg, lv){
  const kind = r.pick(Object.keys(CELL_KINDS)), K = CELL_KINDS[kind], near = from ? [from.x, from.y] : (REGIONS[H.reg] || {at: [1500, 1500]}).at, grade = Math.max(1, gg - (r() < .8 ? 1 : 0));      /* (most a grade under the Company: a cell is the Cult's rank and file) */
  const name = r.pick(K.names).replace('{w}', r.pick(WHERE)), A = fixAsh(g), day = dayNo(g);
  const s = api.openSite(g, 'cell', {r, near, grade, family: 'cultist', cult: true, until: day + 999, name: SITES.some(q => q.name === name) ? name + ' ' + r.int(2, 9) : name, blurb: K.blurb, floors: TRANSIENT_FLOORS(grade)});
  if (!s) return null; setLevel(s, lv, r, -1);
  s.cell = {herald: H.reg, kind, art: K.art, size: 1, born: day, growAt: day + r.int(ASH.grow[0], ASH.grow[1]), raiseAt: null, n: ++A.n};
  A.log.push({day, k: 'cell', site: s.name, reg: H.reg}); if (A.log.length > 40) A.log.splice(0, A.log.length - 40);
  return s; }
function openHold(g, api, r, H, gg, lv){
  let grade = Math.max(1, Math.min(topGrade(g), gg)); const day = dayNo(g), sp = heraldSpec(H, 4);
  if (grade === 3 && (heraldSpec(H, 3) || {}).name !== (sp || {}).name) grade = topGrade(g) >= 4 ? 4 : 2;      /* (the Herald keeps the name the guild learned: a Grade III master may stand on another frame) */
  const s = api.openSite(g, 'hold', {r, near: (REGIONS[H.reg] || {at: [1500, 1500]}).at, grade, family: 'cultist', cult: true, id: H.sid, until: day + 999,
    name: `The Herald's Hold in ${regionName(H.reg)}`, blurb: `Where ${sp ? sp.name : 'the Herald'} keeps the Ashen Cult's court in ${regionName(H.reg)}: a burned keep, its halls full of the Cult's best. Its master is the Herald.`, floors: GRADES[grade].floors});
  if (!s) return null; setLevel(s, lv, r, 0); s.hold = {herald: H.reg};
  feed(g, `The last of the clues points the way: ${heraldWord(H)}, holds court in ${s.name}. Take it, and the Herald falls.`, {bad: true, urgent: true}); return s; }
/* a cell broken up: gone from the map (a fallen Herald's, or the web ended) */
function scatter(g, s, day, api, quiet){ if (s.gone || (api && api.busy && api.busy(s.id))) return; s.gone = day; if (!quiet) feed(g, `${s.name} breaks camp: with its Herald gone, its people scatter into the hills.`, {good: true}); }

/* ---------------------------------------------------------------- a contract there settled (sim/guild.js settle): the
   Company's or a squad's, watched or settled while away */
/* the Company's blow in full; a squad's a tenth as far, weighed by the size of what it broke (a cell by how far it had
   grown), under the squads' daily cap (412, sim/cult.js squadBlow) */
const cultBlow = (g, run, d, k, why) => run && run.squadName ? squadBlow(g, d, k, why) : shiftThreat(g, d, why);
export function ashSettle(g, run){
  const s = run && run.site && siteById(run.site); if (!s || !run.result || !run.result.won) return null; const A = fixAsh(g); if (!A) return null; const day = dayNo(g), who = run.squadName || 'The Company';
  // a cursed dungeon cleared of its ashen dead
  { const st = g.realm.sites[s.id]; if (st && st.ashen){ st.ashen = null; feed(g, `${who} cleared the ashen dead out of ${s.name}: the curse is broken.`, {good: true}); } }
  if (isCell(s) && !s.gone){ const H = A.heralds[s.cell.herald]; s.gone = day; cultBlow(g, run, -ASH.clear, (s.cell.size || 1)/2, `${who} broke ${s.name}`);
    A.log.push({day, k: 'cleared', site: s.name, by: run.squadName || null});
    for (const S of A.schemes) if (!S.done && S.cell === s.id) stopScheme(g, S, day, `${who} broke ${s.name} in time`);
    let line = `${who} broke ${s.name}: the Cult's people there are scattered, and the ash will wash out of the fields.`;
    if (H && H.fallen == null){ H.clue = Math.min(ASH.holdAt, (H.clue || 0) + 1);
      if (H.clue === 1) line += ` Among the ashes, a letter sealed with a Herald's mark: the Cult in ${regionName(H.reg)} answers to a Herald.`;
      else if (H.clue === ASH.nameAt) line += ` A captured cultist gives up a name at last: ${heraldName(H)}, Herald of ${regionName(H.reg)}.`;
      else if (H.clue < ASH.holdAt) line += ` A half-burned map among the tents: ${heraldName(H)}'s court lies somewhere in ${regionName(H.reg)}.`; }
    feed(g, line, {good: true}); return {cell: s.id}; }
  if (isHold(s) && !s.gone){ const H = A.heralds[s.hold.herald]; s.gone = day; if (!H || H.fallen != null) return null; H.fallen = day; cultBlow(g, run, -ASH.fallen, 1, `${who} brought down a Herald`);
    for (const c of liveCells(g, H.reg)) c.cell.scatter = day + ASH.scatter;
    for (const S of A.schemes) if (!S.done && S.reg === H.reg) stopScheme(g, S, day, `its Herald is fallen`);
    feed(g, `${heraldName(H)}, Herald of ${regionName(H.reg)}, has fallen in ${s.name}. The Cult in ${regionName(H.reg)} has lost its head.`, {good: true});
    for (const p of H.held || []){ const rec = placeRec(g, p.home); addRegard(rec, ASH.ransom); feed(g, `${p.name} and the pilgrims the Cult carried off are freed from the Herald's hold, and walk home to ${(placeById(p.home) || {name: 'their town'}).name}.`, {good: true}); }
    H.held = [];
    for (const id of H.turned || []){ const q = (((g.realm.rivals || {}).list) || []).find(z => z.id === id); if (q && q.ashen){ q.ashen = null; feed(g, `${q.name} have turned their backs on the Cult now its Herald is fallen.`); } }
    H.turned = [];
    if (heraldsDown(g) >= 3) feed(g, 'All three Heralds are fallen. The Ash Preacher has nowhere left to hide: the hunt for him can begin.', {good: true, urgent: true});
    return {herald: H.reg}; }
  return null;
}

/* ---------------------------------------------------------------- the schemes */
function launchScheme(g, api, r, day){
  const A = fixAsh(g), cells = liveCells(g).filter(s => !A.schemes.some(S => !S.done && S.cell === s.id)); if (!cells.length) return null;
  const cell = r.pick(cells), H = A.heralds[cell.cell.herald], last = (A.schemes[A.schemes.length - 1] || {}).k;
  const opts = [];
  const towns = PLACES.filter(P => { const at = posOf(P); return !P.dyn && !P.late && P.kind !== 'camp' && P.kind !== 'fair' && at && Math.hypot(at[0] - cell.x, at[1] - cell.y) < 700; });
  if (towns.length) opts.push(['crops', 3], ['pilgrims', 2]);
  const caravans = PLACES.filter(P => P.dyn === 'caravan' && (P.until || 0) > day + 1);
  if (caravans.length) opts.push(['caravan', 2]);
  const dungeons = SITES.filter(s => !s.dyn && !s.gone && (g.realm.sites[s.id] || {}).state === 'charted' && !(g.realm.sites[s.id] || {}).ashen && !api.busy(s.id) && Math.hypot(s.x - cell.x, s.y - cell.y) < 600);
  if (dungeons.length) opts.push(['curse', 2]);
  const rivals = ((api.rivals && api.rivals()) || []).filter(q => q.alive && !q.cult && !q.ashen);
  if (rivals.length) opts.push(['recruit', 1.5]);
  const own = ownTargets(g); if (own.length) opts.push(['strike', 2]);
  const W = opts.filter(([k]) => k !== last); if (!W.length) return null;
  const k = r.weighted(W), days = r.int(ASH.scheme.days[0], ASH.scheme.days[1]), S = {id: ++A.n, k, cell: cell.id, cellName: cell.name, reg: H.reg, from: day, at: day + days, done: null};
  let say;
  if (k === 'crops'){ const P = r.pick(towns); S.place = P.id; S.region = P.region || H.reg;
    say = `The Ashen Cult means to burn the harvest round ${P.name}: men from ${cell.name} are seen in the fields at dusk. Within ${days} days the crops burn, unless ${cell.name} is broken first.`; }
  else if (k === 'pilgrims'){ const P = r.pick(towns), who = r.pick(PILGRIMS); S.place = P.id; S.who = who;
    const q = openQD(g, 'ash:' + S.id, {kind: 'rescue', open: 'crypt', near: [cell.x, cell.y], grade: cell.grade, family: 'cultist', until: S.at + 2, title: `The pilgrims of ${P.name}`,
      cause: `The Cult holds its captives in a pen near ${cell.name}.`, npc: {name: who, role: 'leader of the pilgrims', home: P.id, cell: 'cage'}});
    if (q){ S.qd = q.id; S.qsite = q.site; const qs = siteById(q.site); say = `Pilgrims on the road out of ${P.name} have been taken by the Ashen Cult, ${who} among them, and penned in ${qs ? qs.name : 'a crypt nearby'}. Within ${days} days they are carried off to the Herald, unless the Company frees them or ${cell.name} is broken.`; }
    else say = `Pilgrims on the road out of ${P.name} have been taken by the Ashen Cult, ${who} among them, and held in ${cell.name}. Within ${days} days they are carried off to the Herald, unless ${cell.name} is broken first.`; }
  else if (k === 'caravan'){ const P = r.pick(caravans); S.place = P.id; S.at = Math.min(S.at, P.until); const d2 = Math.max(1, S.at - day);
    say = `Cultists from ${cell.name} are watching ${P.name}: they mean to fall on it when it moves on, within ${d2} day${d2 === 1 ? '' : 's'}. The Company staying with it would ride out beside it as its escort; breaking ${cell.name} first stops it too.`; }
  else if (k === 'curse'){ const s = dungeons.slice().sort((a, b) => Math.hypot(a.x - cell.x, a.y - cell.y) - Math.hypot(b.x - cell.x, b.y - cell.y))[0]; S.site = s.id; S.siteName = s.name;
    say = `Ash-priests from ${cell.name} have been seen at the mouth of ${s.name}, chanting. Within ${days} days they will have cursed it, and the ashen dead will walk its halls, unless ${cell.name} is broken first.`; }
  else if (k === 'recruit'){ const L = rivals.slice().sort((a, b) => (a.stand || 0) - (b.stand || 0)), q = r() < .6 ? L[0] : r.pick(L); S.rival = q.id; S.rivalName = q.name;
    say = `The Ashen Cult has sent its people among ${q.name}, with gold and promises. Within ${days} days they turn, unless ${cell.name} is broken first; a guild that counts the «G» a friend would never listen.`; }
  else { const T = r.pick(own); Object.assign(S, T);
    say = `The Ashen Cult means to strike at the guild's own: ${T.what}. Within ${days} days its people from ${cell.name} come with torches, unless ${cell.name} is broken first or the Company is there to meet them.`; }
  A.schemes.push(S); A.log.push({day, k: 'scheme', kind: k, site: cell.name}); if (A.log.length > 40) A.log.splice(0, A.log.length - 40);
  feed(g, say, {bad: true, urgent: true, scheme: S.id}); return S;
}
/* the guild's own a strike could reach: its villages still growing, the works it is paying for */
function ownTargets(g){ const out = [], day = dayNo(g), D = (g.realm.dyn || {}).places || [];
  for (const p of D) if (p.guild && (p.grows || []).some(d => d > day)) out.push({target: 'village', place: p.id, what: `its barns in ${p.name}, the guild's own village`});
  for (const [pid, L] of Object.entries(g.realm.works || {})) for (const w of L || []) if (w && w.done == null && w.kind !== 'chapterhouse' && w.until != null){ const P = placeById(pid); if (P) out.push({target: 'work', place: pid, work: w.id, what: `the guild's works in ${P.name}`}); }
  return out; }
function stopScheme(g, S, day, why){ S.done = day; S.stopped = true; if (S.qd != null){ const q = qdById(g, S.qd); if (q && q.state === 'open'){ q.state = 'done'; q.closed = day; if (q.npc && q.npc.at === 'cell') q.npc.at = 'safe'; const s = siteById(q.site); if (s) s.until = Math.min(s.until || day, day); } }
  const P = S.place && placeById(S.place);
  feed(g, ({crops: `The Cult's men are gone from the fields round ${P ? P.name : 'the town'}: ${why}, and the harvest is safe.`, pilgrims: `${S.who} and the pilgrims of ${P ? P.name : 'the town'} are free and on their way home: ${why}.`,
    caravan: `${P ? P.name : 'The caravan'} rolls on unharmed: ${why}.`, curse: `The ash-priests at ${S.siteName} are gone: ${why}, and no curse was laid.`, recruit: `${S.rivalName} sent the Cult's people packing: ${why}.`,
    strike: `The Cult's raid on the guild's own never came: ${why}.`})[S.k], {good: true}); }
/* schemes that came due while the Company was days inside, settled as it comes out (a contract settled unseen moves the clock by all its days at
   once, so the daily round never saw the day itself; watched, there is nothing left to do here) */
export function ashDue(g, api){ const A = fixAsh(g); if (!A || !ashOpen(g)) return; const day = dayNo(g); for (const S of A.schemes) if (!S.done && day >= S.at) settleScheme(g, S, day, api); }
/* a scheme come due: the way it was stopped, else it lands */
function settleScheme(g, S, day, api){
  const A = fixAsh(g), cell = siteById(S.cell), H = A.heralds[S.reg], P = S.place && placeById(S.place), T = g.realm.trip, here = !!(T && T.phase === 'home' && T.place === S.place);
  if (!cell || cell.gone){ stopScheme(g, S, day, `${S.cellName} is gone`); return; }
  S.done = day;
  if (S.k === 'crops'){ const reg = (P && P.region) || S.region; for (const Q of PLACES) if (!Q.dyn && Q.region === reg){ const rec = placeRec(g, Q.id); rec.price = Math.min(1.25, rec.price + .08); }
    feed(g, `The Ashen Cult burned the harvest round ${P ? P.name : 'the towns'}: smoke over ${regionName(reg)} for a day, and bread and goods dearer there for a while.`, {bad: true}); }
  else if (S.k === 'pilgrims'){ const q = S.qd != null ? qdById(g, S.qd) : null;
    if (q && q.state === 'done' && !(q.npc && q.npc.at === 'cell')){ S.stopped = true; return; }      // freed by the Company already (onAdvance below)
    if (q && q.state === 'open'){ q.state = 'lapsed'; q.closed = day; if (q.npc) q.npc.at = 'safe'; const s = siteById(q.site); if (s) s.until = Math.min(s.until || day, day); }
    if (H) (H.held = H.held || []).push({name: S.who, home: S.place});
    feed(g, `The Cult has carried ${S.who} and the pilgrims of ${P ? P.name : 'the town'} off to its Herald. They are alive; they will be freed when ${H ? heraldWord(H) : 'the Herald'} falls.`, {bad: true}); }
  else if (S.k === 'caravan'){ if (here){ S.stopped = true; const party = (T.party || []).filter(n => g.heroes[n]); earn(g, ASH.escort.gold, 'quests'); g.realm.renown = (g.realm.renown || 0) + ASH.escort.renown; shiftThreat(g, -2, 'the Company beat off the Cult at a caravan');
      feed(g, `The Cult fell on ${P ? P.name : 'the caravan'} as it moved on, and the Company rode beside it as its escort: the cultists were beaten off${party.length ? ` by ${party[0]} and the rest` : ''}, and the merchants paid ${ASH.escort.gold} gold in thanks.`, {good: true}); return; }
    const D = g.realm.dyn; if (D && D.post && D.post.stock) delete D.post.stock[S.place];
    const N = P ? nearTown(P, 500) : null; if (N){ const rec = placeRec(g, N.id); rec.price = Math.min(1.25, rec.price + .04); }
    feed(g, `The Ashen Cult fell on ${P ? P.name : 'the caravan'} on the road: its wagons were looted and its guards sent running. Nobody was killed${N ? `, but ${N.name} goes short of what it carried` : ''}.`, {bad: true}); }
  else if (S.k === 'curse'){ const st = g.realm.sites[S.site]; if (st) st.ashen = {day, by: S.reg};
    feed(g, `The ash-priests have laid their curse on ${S.siteName}: the ashen dead walk its halls now, until the guild clears them out.`, {bad: true}); }
  else if (S.k === 'recruit'){ const q = ((api.rivals && api.rivals()) || []).find(z => z.id === S.rival); if (!q || !q.alive){ S.stopped = true; return; }
    if ((q.stand || 0) >= ASH.friend){ S.stopped = true; feed(g, `${q.name} would not listen to the Cult: they count the «G» a friend, and sent its people packing.`, {good: true}); return; }
    q.ashen = {day, by: S.reg}; if (H) (H.turned = H.turned || []).push(q.id); if (api.touchRival) api.touchRival(g, q, -ASH.recruit, 'cult', 'Listened to the Ashen Cult.');
    feed(g, `${q.name} have listened to the Ashen Cult: they think worse of the «G» now, and carry the Cult's gold. They may come back to themselves if their Herald falls.`, {bad: true}); }
  else if (S.k === 'strike'){ if (here){ S.stopped = true; shiftThreat(g, -2, 'the Company beat off a strike'); feed(g, `The Cult came with torches for the guild's own in ${P ? P.name : 'the village'}, and found the Company there: they were beaten off.`, {good: true}); return; }
    if (S.target === 'village'){ const p = ((g.realm.dyn || {}).places || []).find(z => z.id === S.place); if (p && p.grows) p.grows = p.grows.map(d => d > day ? d + ASH.strike : d); }
    else { const w = ((g.realm.works || {})[S.place] || []).find(z => z && z.id === S.work && z.done == null); if (w){ w.until += ASH.strike*24; if (w.due != null) w.due += ASH.strike*24; } }
    feed(g, `The Ashen Cult struck at ${S.what}: fires in the night, and the work set back about ${ASH.strike} days. Nobody was killed.`, {bad: true}); }
 
}
/* the Company freed the pilgrims from the Cult's pen (sim/questdungeons.js qdSettle) */
onAdvance('ash', (g, id) => { const S = (fixAsh(g) || {schemes: []}).schemes.find(z => z.id === +id); if (!S || S.done) return; S.done = dayNo(g); S.stopped = true; shiftThreat(g, -2, 'the Company freed the Cult\'s captives'); });
/* a dungeon cursed (sim/trip.js contractOpts: the ashen dead walk its floors under its own master) */
export const ashCursed = (g, s) => !!(s && g && g.realm && (g.realm.sites[s.id] || {}).ashen);

/* ---------------------------------------------------------------- the Steward */
/* his lean in sim/realm.js pickContract: a cell a little, one behind a scheme more, a Herald's hold and a pen of captives
   most; purpose: a reason of its own to go past the usual distance */
export function ashLean(g, s){ const A = g && g.realm && g.realm.ash; if (!A || !s || s.gone) return {sc: 0, purpose: false};
  if (isHold(s)) return {sc: 3, purpose: true};
  if (A.schemes.some(S => !S.done && S.qsite === s.id)) return {sc: 4, purpose: true};
  if (isCell(s)) return A.schemes.some(S => !S.done && S.cell === s.id) ? {sc: 3, purpose: true} : {sc: .5, purpose: false};
  return {sc: 0, purpose: false}; }
/* the Steward's steer (sim/company.js stewardNext): to stand with a caravan or the guild's own place the Cult means to
   strike, when the Company can be there in time; or to stay there till it is past */
export function ashSteer(g, from, api){
  const A = g && g.realm && g.realm.ash; if (!A || !api) return null; const day = dayNo(g), H = (g.clock || 0)/HOUR;
  for (const S of A.schemes){ if (S.done || (S.k !== 'caravan' && S.k !== 'strike') || !S.place) continue; const P = placeById(S.place); if (!P) continue;
    const due = (S.at - 1)*24; if (H >= due + 23) continue;
    if (from === S.place) return {place: from, wait: true, why: S.k === 'caravan' ? `stays with ${P.name} to ride out beside it against the Cult` : `stays in ${P.name} to meet the Cult's torches`};
    const hrs = api.hours(from || 'hall', S.place); if (!(hrs > 0) || hrs > 12 || H + hrs > due + 12) continue;
    return {place: S.place, why: S.k === 'caravan' ? `to escort ${P.name}: the Cult means to fall on it` : `to stand with ${P.name}: the Cult means to strike there`}; }
  return null; }

/* ---------------------------------------------------------------- what the cult adds to its own rise (sim/cult.js cultDay) */
export const ashPush = g => { const A = g && g.realm && g.realm.ash; if (!A) return 0; return Math.min(ASH.pushCap, liveCells(g).reduce((a, s) => a + ASH.push*s.cell.size, 0)); };
/* the realm map's ash round each cell: [{x, y, r}] (map units) */
export const ashOnMap = g => liveCells(g).filter(s => g.realm.sites[s.id] && g.realm.sites[s.id].state === 'charted').map(s => ({x: s.x, y: s.y, r: ASH.ash[s.cell.size] || ASH.ash[1], id: s.id}));

/* ---------------------------------------------------------------- words for the sheets */
const sizeWord = n => ['', 'small yet', 'grown', 'full grown, its ash thick on the land'][n] || 'small yet';
const left = (g, S) => { const d = Math.max(0, S.at - dayNo(g)); return d <= 0 ? 'today' : d === 1 ? 'within a day' : `within ${d} days`; };
export function schemeLine(g, S){ const P = S.place && placeById(S.place), K = SCHEME_KINDS[S.k];
  const how = S.k === 'pilgrims' && S.qsite ? `free them in ${(siteById(S.qsite) || {name: 'the pen'}).name}, or break ${S.cellName}` : S.k === 'caravan' ? `stay with the caravan, or break ${S.cellName}` : S.k === 'strike' ? `be there, or break ${S.cellName}` : S.k === 'recruit' ? `break ${S.cellName}, or be their friend` : `break ${S.cellName}`;
  const what = S.k === 'crops' ? `to burn the harvest round ${P ? P.name : 'a town'}` : S.k === 'pilgrims' ? `to carry off ${S.who} and the pilgrims of ${P ? P.name : 'a town'}` : S.k === 'caravan' ? `to fall on ${P ? P.name : 'a caravan'}` : S.k === 'curse' ? `to curse ${S.siteName}` : S.k === 'recruit' ? `to turn ${S.rivalName}` : `to strike at ${S.what}`;
  return {text: `${what.charAt(0).toUpperCase() + what.slice(1)}, ${left(g, S)}. To stop it: ${how}.`, tip: K ? K.tip : 'scheme'}; }
/* a cell's or a hold's lines on its site sheet (view/hud.js siteSheet), or null */
export function ashLines(g, s){ const A = g && g.realm && g.realm.ash; if (!A) return null;
  if (isCell(s)){ const H = A.heralds[s.cell.herald], run = A.schemes.filter(S => !S.done && S.cell === s.id).map(S => schemeLine(g, S).text);
    return {title: 'A CELL OF THE ASHEN CULT', tip: 'ashCell', text: `${s.cell.kind === 'camp' ? 'An ash camp' : s.cell.kind === 'shrine' ? 'A hidden shrine' : 'A burned village'}, ${sizeWord(s.cell.size)}. It answers to ${H ? heraldWord(H) : 'a Herald'}. Left alone it grows and raises more; broken, it is gone, and the guild learns more of its Herald.${run.length ? ' Its scheme now: ' + run.join(' ') : ''}`}; }
  if (isHold(s)){ const H = A.heralds[s.hold.herald]; return {title: 'A HERALD\'S STRONGHOLD', tip: 'ashHold', text: `${H ? heraldWord(H) : 'A Herald'} holds court here, its master. Take it and the Herald falls: their cells scatter, their captives go home, and the Cult in ${regionName(s.hold.herald)} loses its head.`}; }
  const st = g.realm.sites[s.id]; if (st && st.ashen) return {title: 'CURSED BY THE CULT', tip: 'ashCursed', text: 'The ashen dead walk its halls, under its own master, until the guild clears it out.'};
  return null; }
/* the web as the guild knows it (view/ashsheet.js): never a count of what is left */
export function ashView(g){ const A = fixAsh(g); if (!A) return null; const day = dayNo(g);
  return {open: ashOpen(g), rank: ASH.rank, over: A.over, preacher: preacherDone(g) ? 'silenced' : heraldsDown(g) >= 3 ? 'hunted' : 'hidden',
    heralds: heralds(g).map(H => ({reg: H.reg, region: regionName(H.reg), word: H.clue > 0 || H.fallen != null ? heraldWord(H) : null, fallen: H.fallen != null, hold: H.clue >= ASH.holdAt && H.fallen == null ? (siteById(H.sid) || {}).name || null : null,
      held: (H.held || []).length > 0, turned: (H.turned || []).length > 0})),
    cells: liveCells(g).filter(s => (g.realm.sites[s.id] || {}).state === 'charted').map(s => ({id: s.id, name: s.name, region: regionName(s.cell.herald), size: sizeWord(s.cell.size)})),
    schemes: A.schemes.filter(S => !S.done).map(S => Object.assign({id: S.id}, schemeLine(g, S))),
    landed: A.schemes.filter(S => S.done && !S.stopped && day - S.done <= 14).length > 0}; }
/* the continuity engine's and the policing's eyes */
export function ashFaults(g){ const out = [], A = g && g.realm && g.realm.ash; if (!A) return out; const live = liveCells(g);
  if (live.length > ASH.total + 3) out.push(`${live.length} Cult cells at once`);
  for (const S of A.schemes) if (!S.done && dayNo(g) > S.at + 1) out.push(`scheme ${S.id} past its time`);
  for (const H of heralds(g)) if (H.fallen != null && live.some(s => s.cell.herald === H.reg && dayNo(g) > (s.cell.scatter || 0) + 3)) out.push(`a fallen Herald's cells linger in ${H.reg}`);
  for (const s of live) if (s.cell.size < 1 || s.cell.size > ASH.top) out.push(`${s.name} at size ${s.cell.size}`);
  return out; }

export const ASH_TIPS = {
  ashWeb: {title: 'The Cult\'s web', what: 'The Ashen Cult as the guild uncovers it: the Ash Preacher over all, three Heralds each holding a region, and their cells on the map.', forWhat: 'Breaking the web pushes the Cult back for good: cells first, then each Herald, then the Preacher himself.', how: `From rank ${ASH.rank}. Break cells (each a contract), and each one broken tells the guild more of its Herald, until their stronghold is found. With the three Heralds fallen the Ash Preacher's hunt opens. NOBLE HOUSES, under THE CULT'S WEB.`, page: 'ashweb'},
  ashCell: {title: 'A cell of the Ashen Cult', what: 'An ash camp, a hidden shrine or a burned village the Cult holds: a short-lived dungeon of the Cult\'s own folk.', forWhat: 'Breaking it scatters its people, pushes the Cult\'s threat back, stops any scheme it runs and teaches the guild about its Herald.', how: 'Send the Company with GO HERE NEXT on its sheet, or let the Steward or a squad take it. Left alone it grows, its ash spreads, and in time it raises another cell.', page: 'ashweb'},
  ashHold: {title: 'A Herald\'s stronghold', what: 'Where one of the Cult\'s three Heralds holds court: a dungeon whose master is the Herald.', forWhat: 'Take it and the Herald falls: their cells scatter, their captives come home, a guild they turned comes back, and the Cult\'s threat falls.', how: 'It is found once enough of that Herald\'s cells are broken. Send the Company with GO HERE NEXT; it stays until it is taken.', page: 'ashweb'},
  ashHerald: {title: 'A Herald of the Cult', what: 'One of the three who hold the Cult\'s regions under the Ash Preacher.', forWhat: 'With all three fallen, the Ash Preacher has nowhere left to hide.', how: 'Break their cells: first a mark, then a name, then the way to their stronghold.', page: 'ashweb'},
  ashCursed: {title: 'A cursed dungeon', what: 'A dungeon the Cult\'s ash-priests cursed: the ashen dead walk its halls under its own master.', forWhat: 'Harder going with the dead in every hall, until it is cleared.', how: 'Clear it once and the curse is broken. Stop the curse before it is laid by breaking the cell behind it.', page: 'ashweb'},
  ashAsh: {title: 'Ash on the land', what: 'The grey that spreads round a cell of the Cult as it grows.', forWhat: 'A grown cell makes the town nearest it a little dearer and the Cult\'s threat rise a little faster.', how: 'Break the cell and the ash washes out of the fields.', page: 'ashweb'},
  scheme: {title: 'A scheme of the Cult', what: 'Something a cell has set going, with a time to it.', forWhat: 'Stopped, nothing comes of it; ignored, it lands.', how: 'Break the cell behind it before its time runs out; some schemes have a way of their own, said in the feed.', page: 'ashweb'},
  schemeCrops: {title: 'The harvest to be burned', what: 'A cell means to burn the crops round a town.', forWhat: 'If it lands, the towns of that region are dearer for a while.', how: 'Break the cell behind it in time.', page: 'ashweb'},
  schemePilgrims: {title: 'Pilgrims taken', what: 'The Cult has taken pilgrims on the road and penned them.', forWhat: 'Freed, they go home and their town remembers it. Not freed in time, they are carried to the Herald and freed only when the Herald falls.', how: 'Send the Company into the Cult\'s pen to free them, or break the cell behind it in time.', page: 'ashweb'},
  schemeCaravan: {title: 'A caravan watched', what: 'Cultists mean to fall on a merchants\' caravan when it moves on.', forWhat: 'Escorted, the merchants pay their thanks; else its goods are looted.', how: 'Have the Company stay at the caravan\'s camp until it moves on (the Steward steers there when it can), or break the cell behind it.', page: 'ashweb'},
  schemeCurse: {title: 'A dungeon to be cursed', what: 'Ash-priests chanting at a dungeon\'s mouth.', forWhat: 'If it lands, the ashen dead fill the dungeon until the guild clears it.', how: 'Break the cell behind it in time.', page: 'ashweb'},
  schemeRecruit: {title: 'A guild to be turned', what: 'The Cult\'s gold and promises among a rival guild.', forWhat: 'If it lands, that guild thinks worse of the «G» until its Herald falls.', how: 'Break the cell behind it in time; a guild that counts the «G» a friend never turns.', page: 'ashweb'},
  schemeStrike: {title: 'A strike at the guild\'s own', what: 'Torches for the guild\'s own village or the works it is paying for.', forWhat: 'If it lands, the work is set back a few days.', how: 'Have the Company there when it comes, or break the cell behind it in time.', page: 'ashweb'}};
