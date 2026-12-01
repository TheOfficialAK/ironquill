// R10, U6: guilds together on the climb (docs/designs/finale-design.html "Guilds together", U8 A): a climb hosted in the
// waiting room takes three parties at most and never a Nemesis guild; the Company is held at the Foot until it sets out;
// a floor with other parties is laid a wing a party; a great guild posts and climbs on its own from two weeks after the
// tower rose; every guild in a climb is credited, named together; the boards gain THE SPIRE and THE ROOTS.
// Canary: a climb that takes a fourth party, and a Nemesis guild that climbs beside the Company.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'climbs together';
async function mods(){ return {G: await imp('src/sim/guild.js'), EG: await imp('src/sim/endgame.js'), U: await imp('src/sim/unending.js'), W: await imp('src/sim/waitroom.js'), Ri: await imp('src/sim/rivals.js'),
  RE: await imp('src/sim/realm.js'), C: await imp('src/sim/climb.js'), EP: await imp('src/sim/epic.js'), HOOK: await imp('src/sim/ownhook.js')}; }
function towerGuild(M){ const g = M.G.newGuild(), E = M.EG.fixEnd(g); for (const [k] of M.EG.NEEDS) E.met[k] = 1; E.done = 1; g.clock = 3*M.RE.DAY; M.U.unendingDay(g); M.Ri.rivalsHour(g);
  for (const q of g.realm.rivals.list){ q.rank = 'S'; for (const h of q.heroes) h.lv = 97; }
  g.realm.trip = {phase: 'home', place: M.U.FOOT_ID, party: [], carry: [], arrived: g.clock, restUntil: g.clock, readyAt: g.clock}; return g; }
export function judge(M, g, o = {}){ const out = [], e = (m, w) => out.push(F('error', A0, m, w || 'src/sim/waitroom.js'));
  const why = M.W.hostClimb(g, 'spire', 1); if (why) return out.concat([F('error', A0, `a climb could not be hosted (${why}): the rest could not be checked.`)]);
  const L = g.realm.together.room.find(z => z.k === 'climb' && z.host === 'us');
  for (const c of M.W.inviteChoices(g, L.n)) M.W.invite(g, L.n, c.id);
  if (o.fourth) (L.guests || (L.guests = [])).push({id: 999, name: 'A fourth guild', heroes: []});
  if (M.W.partiesIn(L) > M.W.CLIMB_ROOM.most) e(`a climb holds ${M.W.partiesIn(L)} parties: three at most.`);
  const ids = [L.partner, ...(L.guests || []).map(x => x.id)], L2 = g.realm.rivals.list;
  if (o.nemesis){ const q = L2.find(z => z.id === L.partner); if (q) q.stand = -100; }
  for (const id of ids){ const q = L2.find(z => z.id === id); if (q && M.Ri.standWord(q.stand || 0) === 'Nemesis') e(`${q.name}, who count the guild a Nemesis, climb beside it.`); }
  if (!M.W.climbWaiting(g)) e('the Company is not held at the Foot while its climb waits to set out.', 'src/sim/trip.js');
  // the floor with other parties: a wing a party, every party credited
  const P = {allies: ids.map(id => { const q = L2.find(z => z.id === id); return q ? {id, name: q.name, cols: null, heroes: q.heroes.slice(0, 4).map(h => ({name: h.name, cls: h.cls, lv: h.lv}))} : null; }).filter(Boolean)};
  M.U.fixUnending(g).party = P; const S = M.C.climbStages('spire', 1, 1)[0], A = M.HOOK.CLIMB.allies(g, S, 'spire');
  if (!A || !A.graid || A.graid.wings.length !== P.allies.length + 1) e('a floor with other parties is not laid a wing a party.', 'src/sim/climb.js alliesOf');
  M.EP.fixEpics(g); M.HOOK.CLIMB.after(g, {id: M.C.climbId('spire')}, Object.assign({}, S, {n: 3}), true);
  const R = M.U.fixUnending(g).records.spire;
  for (const a of P.allies) if (!R['q' + a.id] || R['q' + a.id].floor !== 3) e(`${a.name} climbed beside the Company and are not credited with the floor.`, 'src/sim/climb.js after');
  if (!(R.you && (R.you.with || []).length === P.allies.length)) e('the guild\'s record does not name the guilds it climbed with.', 'src/sim/climb.js after');
  const B = M.Ri.boards(g); if (!B.tower || !B.spire.some(r => r.you && r.floor === 3)) e('THE SPIRE\'s board does not show the guild\'s floor.', 'src/sim/rivals.js boards');
  return out; }
export async function data(){ const M = await mods(), g = towerGuild(M), out = judge(M, g);
  // a great guild climbs on its own from two weeks after the tower rose
  const g2 = towerGuild(M); g2.clock += 20*M.RE.DAY;
  for (let d = 0; d < 40 && !Object.keys((g2.realm.unending.records.spire || {})).concat(Object.keys(g2.realm.unending.records.roots || {})).length; d++){ g2.clock += M.RE.DAY; M.W.roomDay(g2); for (let h = 0; h < 24; h++){ g2.clock += M.RE.HOUR; M.W.roomHour(g2); } }
  const R2 = g2.realm.unending.records; if (!Object.keys(R2.spire || {}).length && !Object.keys(R2.roots || {}).length) out.push(F('error', A0, 'no great guild climbed the Unending in forty days.', 'src/sim/waitroom.js climbRoomDay'));
  // the prestige of U8 (the user, 1 Dec): the tower's look only once a warden of that way fell; the crests' wall holds nothing else
  const g3 = towerGuild(M), it = {name: 'A test blade'};
  if (!M.C.setTowerLook(g3, it, 'spire') || it.tlook) out.push(F('error', A0, 'the Spire\'s look laid on a piece before any warden of the Spire fell.', 'src/sim/climb.js setTowerLook'));
  M.U.fixUnending(g3).bands = {spire: [1]}; if (M.C.setTowerLook(g3, it, 'spire') || it.tlook !== 'spire') out.push(F('error', A0, 'the Spire\'s look cannot be laid on a piece once its first warden fell.', 'src/sim/climb.js setTowerLook'));
  const TP = await imp('src/view/trophyplace.js'), R3 = TP.placeTrophies([{site: 'x', name: 'A head', grade: 5, day: 1}], [{id: 'w', where: 'hall', kind: 'plaque', near: 0, hold: 1, crest: true}]);
  if (R3.at.size) out.push(F('error', A0, 'a trophy that is no warden\'s crest hangs on the crests\' wall.', 'src/view/trophyplace.js placeTrophies'));
  return out; }
export async function canary(){ const M = await mods(); return judge(M, towerGuild(M), {fourth: true, nemesis: true}); }
