// iq-m5-403, team-ups (the user, 12 Dec: "for the unending and the ashfall war, we can team up with other guilds or my
// own squads right? please ensure the UI is intuitive and makes sense and doesnt limit us from the intended experience",
// and "there can be suggested for these, but always allow me to choose"):
//   WHO CLIMBS (sim/waitroom.js climbChoices, hostClimb): every squad and guild offered, each that cannot come with its
//   reason; the Steward's suggestion two at most, each with a word; any free party may be picked instead, or none; a
//   squad picked climbs as the guild's own party (its real heroes, sq set), grows and earns titles (sim/climb.js after),
//   is never credited as another guild, and rides home once the climb is over (climbSquadsHome).
//   WHO RIDES (sim/ashfall.js ashChoices, setAshMuster, warInputs): the war takes exactly the squads and guilds picked,
//   the Steward's suggestion while nothing is picked; five guilds at most, a Rival or Nemesis refused with its reason;
//   nothing changes once the war has begun. Every hero on the field fights by their own gear, path and passives (the item
//   card's reckoning, sim/run.js heroFight via ashfall.js warFight; another guild's in the kit its rank wears), never
//   their calling's numbers alone (the user: "it's not about odds right it's about equipment and skills etc").
// Canary: a squad's heroes on the climb not marked as the guild's own, a war that ignores the line-up picked, and war heroes
// who fight on their calling alone.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'team-ups';
async function mods(){ return {G: await imp('src/sim/guild.js'), EG: await imp('src/sim/endgame.js'), U: await imp('src/sim/unending.js'), W: await imp('src/sim/waitroom.js'), Ri: await imp('src/sim/rivals.js'),
  RE: await imp('src/sim/realm.js'), WR: await imp('src/sim/war.js'), IT: await imp('src/sim/items.js'), RNG: await imp('src/sim/rng.js'), C: await imp('src/sim/climb.js'), EP: await imp('src/sim/epic.js'), HOOK: await imp('src/sim/ownhook.js'), SQ: await imp('src/sim/squads.js'), AS: await imp('src/sim/ashfall.js')}; }
function heroes(M, g, ids){ const base = g.heroes[Object.keys(g.heroes)[0]], S = M.SQ.fixSquads(g);
  for (const [id, name, lv, n, trip] of ids){ const ms = Array.from({length: n}, (_, i) => { const nm = `${name.split(' ')[1]} ${String.fromCharCode(65 + i)}`; g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(base)), {name: nm, lv, duty: 'party'}); return nm; });
    S.list.push({id, name, leader: ms[0], members: ms, trip: trip || null, readyAt: 0, record: {won: 0, lost: 0, gold: 0, renown: 0}, purse: 0, order: 'contracts'}); } }
function towerGuild(M){ const g = M.G.newGuild(), E = M.EG.fixEnd(g); for (const [k] of M.EG.NEEDS) E.met[k] = 1; E.done = 1; g.clock = 3*M.RE.DAY; M.U.unendingDay(g); M.Ri.rivalsHour(g);
  for (const q of g.realm.rivals.list){ q.rank = 'S'; for (const h of q.heroes) h.lv = 97; }
  heroes(M, g, [[1, 'The Lanterns', 100, 4], [2, 'The Saplings', 40, 3]]);
  g.realm.trip = {phase: 'home', place: M.U.FOOT_ID, party: [], carry: [], arrived: g.clock, restUntil: g.clock, readyAt: g.clock}; return g; }
export function climbJudge(M, g, o = {}){ const out = [], e = (m, w) => out.push(F('error', A0, m, w || 'src/sim/waitroom.js climbChoices'));
  const C = M.W.climbChoices(g, 'spire', 1), sq1 = C.choices.find(c => c.key === 'sq1'), sq2 = C.choices.find(c => c.key === 'sq2');
  if (!sq1 || !sq2) return [F('error', A0, 'WHO CLIMBS does not offer the guild\'s own squads.')];
  for (const c of C.choices) if (!c.why === !c.line) e(`${c.name} on WHO CLIMBS has ${c.why ? 'both a reason and a line' : 'neither a line nor the reason it cannot come'}.`);
  if (sq1.why) e(`a fit squad at the floors' level cannot climb: ${sq1.why}`); if (!sq2.why || !/level/i.test(sq2.why)) e('a squad far below the floors\' level is offered with no reason why it cannot climb.');
  if (C.suggest.length > 2) e(`the Steward suggests ${C.suggest.length} parties: two at most climb beside the Company.`);
  for (const k of C.suggest){ const c = C.choices.find(z => z.key === k); if (!c || c.why || !c.sugWhy) e(`the Steward's pick ${k} is not free to come or carries no reason.`); }
  if (!M.W.hostClimb(g, 'spire', 1, ['sq1', 'g1', 'g2', 'g3'].slice(0, 3).concat(C.choices.filter(c => c.k === 'guild' && !c.why).slice(0, 2).map(c => c.key)))) e('a climb of four parties beside the Company was posted.', 'src/sim/waitroom.js hostClimb');
  if (!M.W.hostClimb(g, 'spire', 1, ['sq2'])) e('a squad that cannot come was taken on a climb.', 'src/sim/waitroom.js hostClimb');
  const other = C.choices.find(c => c.k === 'guild' && !c.why && !C.suggest.includes(c.key));
  if (!other) return out.concat([F('error', A0, 'no guild outside the Steward\'s suggestion is free: the free choice could not be checked.')]);
  const why = M.W.hostClimb(g, 'spire', 1, ['sq1', other.key]); if (why) return out.concat([F('error', A0, `your own pick of a squad and a guild the Steward did not suggest was refused (${why}).`, 'src/sim/waitroom.js hostClimb')]);
  const L = g.realm.together.room.find(z => z.k === 'climb' && z.host === 'us');
  if (!L || L.partner !== other.id) e('the guild picked is not the one that climbs.', 'src/sim/waitroom.js hostClimb');
  if (!L || !L.ours.squads.some(s => s.id === 1)) e('the squad picked is not riding to the Foot.', 'src/sim/waitroom.js hostClimb');
  for (let i = 0; i < 300 && M.W.climbWaiting(g); i++){ g.clock += M.RE.HOUR; M.W.roomHour(g); }
  const P = M.U.fixUnending(g).party, A = P && (P.allies || []).find(a => a.own && a.squad === 1);
  if (o.noSq && A) for (const h of A.heroes) delete h.sq;
  if (!A) return out.concat([F('error', A0, 'the squad picked did not climb beside the Company.', 'src/sim/waitroom.js climbGo')]);
  const q = M.SQ.fixSquads(g).list.find(z => z.id === 1), S0 = Object.assign({}, M.EP.EPICS['climb:spire'].stages[0], {n: 10});
  const AL = M.HOOK.CLIMB.allies(g, S0, 'spire'), mine = AL && AL.allies.find(a => a.own);
  if (!mine || mine.heroes.some(h => h.sq !== 1) || A.heroes.some(h => h.sq !== 1) || mine.heroes.map(h => h.name).sort().join() !== q.members.slice().sort().join()) e('the squad\'s heroes on the climb are not the squad\'s own heroes, marked as the guild\'s.', 'src/sim/climb.js alliesOf');
  const n0 = q.members[0], lv0 = g.heroes[n0].lv;
  M.HOOK.CLIMB.after(g, {id: 'climb:spire', party: []}, S0, true, {result: {squadGrow: {[n0]: {lv: lv0 + 1, xp: 0, perks: [], down: false}}}});
  if (g.heroes[n0].lv !== lv0 + 1) e('a squad hero\'s growth on the climb is lost.', 'src/sim/climb.js after');
  if (!((g.heroes[n0].tower || {}).spire >= 10)) e('a squad hero who climbed floor 10 has no record of it for the tower\'s titles.', 'src/sim/climb.js after');
  if ((M.U.fixUnending(g).records.spire || {}).qsq1) e('the guild\'s own squad is credited as another guild.', 'src/sim/climb.js after');
  g.realm.epics.on = null; g.realm.epics.go = null; M.W.roomHour(g); const T = q.trip;
  if (T && T.climbing) e('a squad stays on the tower after the climb is over.', 'src/sim/waitroom.js climbSquadsHome');
  // none picked, at the Foot: the Company climbs alone at once
  const g2 = towerGuild(M), w2 = M.W.hostClimb(g2, 'spire', 1, []);
  if (w2 || !(g2.realm.epics && g2.realm.epics.go) || M.W.climbWaiting(g2)) e(`the Company alone at the Foot did not set out at once (${w2 || 'it waits'}).`, 'src/sim/waitroom.js hostClimb');
  return out; }
function warGuild(M){ const g = M.G.newGuild(); g.clock = 3*M.RE.DAY; M.Ri.rivalsHour(g);
  heroes(M, g, [[1, 'The Lanterns', 90, 3], [2, 'The Riders', 90, 3, {site: M.RE.SITES[0].id, start: 0, arrive: 9e9, done: 9e9, end: 9e9}]]);
  const L = g.realm.rivals.list; L[0].stand = -60; L[1].stand = 40; L[2].stand = 20; return g; }
export function warJudge(M, g, o = {}){ const out = [], e = (m, w) => out.push(F('error', A0, m, w || 'src/sim/ashfall.js'));
  const parties = () => { if (o.ignore) M.AS.fixAsh(g).muster = null; return M.AS.warInputs(g).groups.filter(p => p.kind === 'party' && p.name !== 'the Company').map(p => p.name).sort(); };
  const C = M.AS.ashChoices(g), nm = k => C.choices.find(c => c.key === k).name, L = g.realm.rivals.list;
  for (const c of C.choices) if (!c.why === !c.line) e(`${c.name} on WHO RIDES has ${c.why ? 'both a reason and a line' : 'neither a line nor the reason it cannot come'}.`, 'src/sim/ashfall.js ashChoices');
  if (!C.choices.find(c => c.key === 'g' + L[0].id).why) e('a guild that counts the guild a Rival is offered to ride for it.', 'src/sim/ashfall.js ashChoices');
  if (!C.suggest.includes('sq1') || C.suggest.includes('sq2')) e('the Steward\'s suggestion is not every squad at home.', 'src/sim/ashfall.js ashChoices');
  const sug = C.suggest.map(nm).filter(n => !/^The (Lanterns|Riders)$/.test(n) || n === 'The Lanterns').sort();
  if (parties().join('|') !== sug.join('|')) e('with nothing picked, the war does not take the Steward\'s suggestion.', 'src/sim/ashfall.js warInputs');
  const free = C.choices.filter(c => c.k === 'guild' && !c.why && !C.suggest.includes(c.key)).slice(0, 2);
  if (M.AS.setAshMuster(g, free.map(c => c.key))) e('your own pick of guilds the Steward did not suggest was refused.', 'src/sim/ashfall.js setAshMuster');
  if (parties().join('|') !== free.map(c => c.name).sort().join('|')) e('the war does not take exactly the squads and guilds picked.', 'src/sim/ashfall.js warInputs');
  if (!M.AS.setAshMuster(g, ['g' + L[0].id])) e('a Rival guild was taken into the line-up.', 'src/sim/ashfall.js setAshMuster');
  if (!M.AS.setAshMuster(g, C.choices.filter(c => c.k === 'guild' && !c.why).slice(0, 6).map(c => c.key))) e('six guilds were taken: five at most.', 'src/sim/ashfall.js setAshMuster');
  if (M.AS.setAshMuster(g, []) || parties().length) e('CLEAR still sends squads or guilds.', 'src/sim/ashfall.js warInputs');
  M.AS.setAshMuster(g, null); if (parties().join('|') !== sug.join('|')) e('STEWARD\'S PICKS does not bring the suggestion back.', 'src/sim/ashfall.js setAshMuster');
  M.AS.fixAsh(g).war = {inputs: {groups: []}}; if (!M.AS.setAshMuster(g, [])) e('the line-up changed after the war began.', 'src/sim/ashfall.js setAshMuster'); M.AS.fixAsh(g).war = null;
  // gear decides: two of the Lanterns, the same calling and level, one in legendary kit and one in nothing of their own
  M.AS.setAshMuster(g, ['sq1'].concat(free.map(c => c.key))); const [a, b] = ['Lanterns A', 'Lanterns B'], cls = g.heroes[a].cls; g.heroes[b].cls = cls;
  g.heroes[a].gear = M.IT.lootKit(M.RNG.rng(7), cls, 90, 8, () => 'leg'); g.heroes[b].gear = {};
  const I = M.AS.warInputs(g), hs = I.groups.flatMap(z => z.heroes || []);
  if (o.flat) for (const h of hs) delete h.fight;
  for (const h of hs) if (!h.emeritus && !h.fight) e(`${h.name} rides to the war with no numbers of their own: a calling's alone.`, 'src/sim/ashfall.js warInputs');
  const W = M.WR.newWar(1, I), A = W.heroes.find(h => h.name === a), B = W.heroes.find(h => h.name === b);
  if (!A || !B || !(A.dps > B.dps*1.1) || !(A.hp > B.hp)) e('a hero in legendary kit fights no better in the war than one of the same calling and level in the common kit.', 'src/sim/war.js warHero');
  const gs = I.groups.filter(z => z.guild); if (!gs.length) e('no guild rode in the kit check.'); else if (JSON.stringify(gs) !== JSON.stringify(M.AS.warInputs(g).groups.filter(z => z.guild))) e('another guild\'s heroes come to the war in a different kit each time.', 'src/sim/ashfall.js guildWarHero');
  return out; }
export async function data(){ const M = await mods(); return climbJudge(M, towerGuild(M)).concat(warJudge(M, warGuild(M))); }
export async function canary(){ const M = await mods(); return [climbJudge(M, towerGuild(M), {noSq: true}).length > 0, (() => { const g = warGuild(M); return warJudge(M, g, {ignore: true}).length > 0; })(), warJudge(M, warGuild(M), {flat: true}).length > 0]; }
