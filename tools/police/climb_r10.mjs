// R10, the climb (docs/designs/finale-design.html U5 A, U6 A, U7 A, U9 A): every floor one stage a level harder than the one
// below, a landing after every fifth, a warden's hall on every tenth, one more condition a band (three at most); a climb
// starts at floor 1 or at a band whose warden the guild has felled; a felled warden opens its band and a floor reached is the
// record; a climb holds only itself while you are away. Canaries: a felled warden that opens nothing, and a climb that holds
// the whole game while away.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'the climb';
async function mods(){ return {C: await imp('src/sim/climb.js'), U: await imp('src/sim/unending.js'), EP: await imp('src/sim/epic.js'), EG: await imp('src/sim/endgame.js'), G: await imp('src/sim/guild.js'), HOOK: await imp('src/sim/ownhook.js'), HZ: await imp('src/sim/towerhaz.js'), MON: await imp('src/sim/monsters.js'), SET: await imp('src/sim/settings.js')}; }
export function judge(M, o = {}){ const out = [], e = (m, w) => out.push(F('error', A0, m, w || 'src/sim/climb.js'));
  for (const way of Object.keys(M.C.WAYS)){ const S = M.C.climbStages(way, 1, 30), fl = S.filter(s => s.k !== 'haven');
    fl.forEach((s, i) => { if (s.n !== i + 1) e(`${way}: floor ${i + 1} is missing or out of order.`);
      if (i && s.level !== fl[i - 1].level + 1) e(`${way}: floor ${s.n} is not one level harder than the floor below.`);
      if ((s.k === 'master') !== (s.n % 10 === 0)) e(`${way}: floor ${s.n} ${s.k === 'master' ? 'is a warden\'s hall off the tenth' : 'is the tenth with no warden'}.`);
      const want = Math.min(3, Math.ceil(s.n/10)); if ((s.conds || []).length !== want) e(`${way}: floor ${s.n} has ${(s.conds || []).length} conditions, not ${want}.`); });
    for (const n of [5, 10, 15, 20, 25, 30]){ const i = S.findIndex(s => s.id === 'f' + n); if (!S[i + 1] || S[i + 1].k !== 'haven') e(`${way}: no landing after floor ${n}.`); } }
  // the bands: each its hazard played and drawn, its families and setting real, its warden of its own
  const fs = o.fs, drawn = fs ? fs.readFileSync(new URL('../../src/view/towerfx.js', import.meta.url), 'utf8') : '';
  for (const [way, L] of Object.entries(M.C.BANDS)) for (const B of L){ if (!M.HZ.HZ[B.hz]) e(`${B.name}: its hazard ${B.hz} is not played.`, 'src/sim/towerhaz.js');
    for (const f of B.fams) if (!M.MON.FAMILIES[f]) e(`${B.name}: no family ${f}.`); if (!M.SET.SETTINGS[B.set]) e(`${B.name}: no setting ${B.set}.`);
    if (!B.warden || !B.warden.name || !M.MON.FAMILIES[B.warden.fam]) e(`${B.name}: its warden has no name or family.`); }
  if (fs) for (const k of (fs.readFileSync(new URL('../../src/sim/towerhaz.js', import.meta.url), 'utf8').match(/kind: '([a-z]+)', shape/g) || []).map(q => q.slice(7, -8))) if (!drawn.includes(`'${k}'`)) e(`the hazard's mark ${k} has no look of its own.`, 'src/view/towerfx.js');
  // the sim: the tower stands, a warden felled opens its band, a floor reached is the record
  const g = M.G.newGuild(), E = M.EG.fixEnd(g); for (const [k] of M.EG.NEEDS) E.met[k] = 1; E.done = 1; g.clock = 3*1200;
  if (!M.U.towerOpen(g)) return out.concat([F('error', A0, 'the tower does not stand the day after the end game was met: the climb could not be checked.', 'src/sim/unending.js')]);
  M.EP.fixEpics(g); const id = M.C.climbId('spire'), P = M.EP.EPICS[id]; if (!P){ e('no climb of the Spire registered once the tower stands.'); return out; }
  const O = {id}, warden = P.stages.find(s => s.k === 'master'), after = o.after || M.HOOK.CLIMB.after;
  after(g, O, warden, true);
  const starts = M.C.startsFor(g, 'spire'); if (!starts.includes(11)) e(`a felled warden of floor 10 opens nothing: a climb starts only at ${starts.join(', ')}.`);
  const R = M.C.climbRecords(g).find(r => r.way === 'spire'); if (!R || R.floor !== 10) e(`the record reads floor ${R ? R.floor : 'none'} after the warden of floor 10 fell.`);
  if (M.C.climbWhy(g, 'spire', 21) == null) e('a climb may start at floor 21 before its band\'s warden is felled.');
  // time away: an absence mid-climb ends the stint at the next point between floors, the Company free, the floor after its last landing kept
  const EE = g.realm.epics; EE.on = {id, si: 5, haven: 5, havenAt: 'the landing at floor 5', way: [], remember: {}, party: Object.keys(g.heroes).slice(0, 4), cur: {k: 'rest', until: 0}, bud: {warm: 1, light: 1, food: 1}, paid: {}, queue: [], held: true};
  g.realm.trip = {phase: 'epic', place: null, party: EE.on.party.slice(), carry: []}; (o.away || M.EP.climbAwayStart)(g); M.EP.epicStep(g);
  if (M.EP.epicOn(g)) e('an absence mid-climb leaves the Company on the stair: it should ride the lift down and get on with its life.', 'src/sim/epic.js epicStep');
  else { if (g.realm.trip.place !== M.U.FOOT_ID) e('after an absence mid-climb the Company is not at the Foot.', 'src/sim/epic.js epicLeft');
    if (!M.C.startsFor(g, 'spire').includes(6)) e('after an absence mid-climb the floor after its last landing is not kept to start from.', 'src/sim/climb.js leave'); }
  if (M.EP.epicHolds(g)) e('a climb holds the whole game while you are away.', 'src/sim/epic.js epicHolds');
  // the far reaches (U9): past the tenth band each band two earlier countries under its own sky, a pair under a sky never twice
  for (const way of Object.keys(M.C.WAYS)){ const seen = new Set(), far = o.far || M.C.farBand, n = Math.min(120, M.C.BANDS[way].length*(M.C.BANDS[way].length - 1)*M.C.FAR.skies[way].length);
    for (let b = M.C.FAR.from + 1; b <= M.C.FAR.from + n; b++){ const B = far(way, b), k = B.key.split(':').slice(1, 4).join(':'); if (seen.has(k)) e(`${way}: the far reaches repeat a pairing under the same sky at band ${b}.`, 'src/sim/climb.js farBand'); seen.add(k);
      if (!B.warden || !M.MON.FAMILIES[B.warden.fam] || B.fams.some(f => !M.MON.FAMILIES[f]) || !M.SET.SETTINGS[B.set] || !M.HZ.HZ[B.hz]) e(`${way}: the far band ${B.name} has a warden, family, setting or hazard that does not exist.`, 'src/sim/climb.js farBand'); }
    const S = M.C.climbStages(way, 101, 110).find(s => s.k === 'master'); if (!S || !S.crest) e(`${way}: floor 110's warden has no crest.`); }
  // the Unending's marks (G26, D2 A): their power only on a floor of the Unending, and a warden's piece sure by the fourth dry warden
  { const AF = o.af, h = {pwK: {spireUp: .02}}, A = {fire(){}}, f = {team: 1, hp: 10, maxHp: 10};
    if (AF){ if (AF.armDeal({}, h, f, 'melee', 100, false, A).dmg !== 100) e('the Spire-Climber\'s Marks act outside the Unending.', 'src/sim/armouryfx.js towerK');
      if (AF.armDeal({tower: {way: 'spire', felled: 3}}, h, f, 'melee', 100, false, A).dmg !== 106) e('the Spire-Climber\'s Marks do nothing on a floor of the Spire.', 'src/sim/armouryfx.js towerK'); }
    const g3 = M.G.newGuild(); let got = 0; for (let b = 1; b <= 4; b++) if ((o.drop || M.C.towerSetDrop)(g3, 'roots', {n: b*10, level: 100})) got++;
    if (!got) e('four wardens of the Roots felled in a row and not one piece of the Root-Delver\'s Marks.', 'src/sim/climb.js towerSetDrop'); }
  // the seasons (U9): a floor the same for everyone in a season, laid afresh when the tower turns
  const g2 = {realm: {seed: 7}, themes: {n: 3}}, a = M.C.floorSeed(g2, 'spire', 12), b = M.C.floorSeed(g2, 'spire', 12); g2.themes.n = 4; const c = M.C.floorSeed(g2, 'spire', 12);
  if (a !== b || (!o.sameSeason && a === c)) e('a floor is not the same within a season, or the same again after the tower turns.', 'src/sim/climb.js floorSeed');
  return out; }
export async function data(){ const M = await mods(), out = judge(M, {fs: await import('node:fs'), af: await imp('src/sim/armouryfx.js')});
  return out.length ? out : [F('note', A0, 'floors a level apart, landings every fifth, wardens every tenth, conditions by band; a felled warden opens its band; an absence takes the Company down, its last landing kept.', 'src/sim/climb.js')]; }
export async function canary(){ const M = await mods(), out = [];
  if (!judge(M, {after: () => {}}).length) out.push(F('error', 'canary', 'the climb: a felled warden that opens nothing was not caught.', 'tools/police/climb_r10.mjs'));
  if (!judge(M, {far: () => M.C.farBand('spire', 11)}).length) out.push(F('error', 'canary', 'the climb: far reaches that repeat one pairing were not caught.', 'tools/police/climb_r10.mjs'));
  if (!judge(M, {drop: () => null}).length) out.push(F('error', 'canary', 'the climb: wardens that never leave a piece of their marks were not caught.', 'tools/police/climb_r10.mjs'));
  if (!judge(M, {away: () => {}}).length) out.push(F('error', 'canary', 'the climb: a Company left on the stair while away was not caught.', 'tools/police/climb_r10.mjs'));
  return out; }
