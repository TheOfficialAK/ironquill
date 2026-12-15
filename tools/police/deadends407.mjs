// No dead ends (iq-m5-407, the owner, 14 Dec: "how do i add squads to the hunt? its these types of menu that is are
// unintuitive and has a dead end"). A screen either offers the next step or says in plain words why there is none.
//   waitroom(): every squad against another guild's hunt in the waiting room has ADD (it can be there in time), LEAVE (it
//     joined) or its reason; a listing where no squad can be added carries one line that says why (sim/waitroom.js
//     squadOptions, squadWord); ADD then LEAVE work; a hunt setting out says it is too late.
//   calls(): every row of THE WAITING ROOM's CALLS (view/calllists.js) that cannot be acted on says why.
//   squads(): the room for squads is honest (the menus audit, 14 Dec: "do an audit of every feature that has a dead end
//     menu"): when the guild has room for more squads than it has, sim/squads.js newSquadWhy gives the reason no new one
//     forms, and says nothing only when the next hour does form one or fills a seat (a played guild, then four free
//     heroes put on the Squads job).
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';
import { player } from './sim.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const at = 'src/sim/waitroom.js squadOptions';

export async function waitroom(){
  const out = [], W = await imp('src/sim/waitroom.js'), Tg = await imp('src/sim/together.js'), Bt = await imp('src/sim/beasts.js'), BD = await imp('src/sim/beastdata.js'), Wd = await imp('src/sim/world.js'), RG = await imp('src/sim/rng.js');
  const {g, advance, M} = await player(4100), HOUR = M.Re.HOUR; for (let h = 0; h < 60*24; h++) advance(HOUR);
  const q = ((g.realm.rivals || {}).list || []).find(z => z.alive), PL = (Wd.PLACES || []).filter(p => p.kind !== 'hall');
  if (!q || !PL.length || !(g.squads || {}).list || !g.squads.list.length) return [setupFail('logic', `the no-dead-ends case found no rival, place or squad (rival ${!!q}, squads ${((g.squads || {}).list || []).length}).`, at)];
  Bt.fixBeasts(g); const b = {id: 9407, kind: Object.keys(BD.KINDS)[0], tier: Object.keys(BD.TIERS)[1], near: PL[3 % PL.length].id, born: g.clock}; g.realm.beasts.list.push(b);
  if (!W.roomOpen(g)) g.realm.rank = 'D'; if (!W.postHunt(g, b, q, RG.rng(407))) return [setupFail('logic', 'the no-dead-ends case could not post a rival hunt in the waiting room.', at)];
  const raw = Tg.fixTogether(g).room.find(z => z.k === 'hunt' && z.beast === b.id), view = () => W.roomView(g).find(z => z.n === raw.n);
  const check = (when) => { const L = view(), SO = W.squadOptions(g, raw.n), bare = SO.filter(o => !o.ok && !o.joined && !(o.why || '').trim());
    if (bare.length) out.push(F('error', 'logic', `${when}: ${bare.map(o => o.name).join(', ')} show${bare.length > 1 ? '' : 's'} no ADD, no LEAVE and no reason under the hunt.`, at, 'No dead ends (14 Dec).'));
    if (SO.length && !SO.some(o => o.ok || o.joined) && !W.squadWord(L, SO)) out.push(F('error', 'logic', `${when}: no squad can join the hunt and the listing does not say why.`, at, 'No dead ends (14 Dec).'));
    return SO; };
  raw.sets = g.clock + 300*HOUR; const S1 = check('With time to spare'), a = S1.find(o => o.ok);
  if (!a) out.push(F('warn', 'logic', 'With 300 hours to spare no squad could reach the hunt; ADD was not exercised.', at));
  else { const r = W.sendSquad(g, raw.n, a.id); if (r) out.push(F('error', 'logic', `ADD on ${a.name} was refused (${r}).`, at));
    const S2 = check('After ADD'); if (!(S2.find(o => o.id === a.id) || {}).joined) out.push(F('error', 'logic', `${a.name} was added but its row does not show it in the hunt (LEAVE).`, at));
    const r2 = W.squadLeave(g, raw.n, a.id); if (r2) out.push(F('error', 'logic', `LEAVE on ${a.name} was refused (${r2}).`, at));
    else if ((W.squadOptions(g, raw.n).find(o => o.id === a.id) || {}).joined) out.push(F('error', 'logic', `${a.name} still shows in the hunt after LEAVE.`, at)); }
  raw.sets = g.clock + HOUR; check('An hour before it sets out');
  raw.go = true; { const L = view(), SO = check('Setting out'); const w = W.squadWord(L, SO);
    if (SO.length && !/too late/i.test(w || '')) out.push(F('error', 'logic', `A hunt already setting out says "${w}" about squads, not that it is too late.`, at, 'No dead ends (14 Dec).')); }
  out.push(F('info', 'logic', `The waiting room's hunts: every one of ${S1.length} squads shows ADD, LEAVE or why not, and a hunt no squad can join says why.`, at));
  return out; }

/* the waiting room made a true one (the owner, 14 Dec: "yes add late join, but also allow invite of other guilds like what
   a true waiting room is", then "Add all three"): a squad that cannot be there by the setting-out can still be added late and
   the fight waits for it; every guild against a hunt of ours shows INVITE or why not, and its answer comes with a reason;
   the suggested lineup is marked, never sent; hunts shared make a guild readier, being left hanging less; the haul is
   shared by the work done */
export async function huntroom(){
  const out = [], W = await imp('src/sim/waitroom.js'), Hn = await imp('src/sim/hunts.js'), Tg = await imp('src/sim/together.js'), Bt = await imp('src/sim/beasts.js'), BD = await imp('src/sim/beastdata.js'), Wd = await imp('src/sim/world.js'), RG = await imp('src/sim/rng.js'), where = 'src/sim/hunts.js huntInviteChoices';
  const {g, advance, M} = await player(4102), HOUR = M.Re.HOUR; for (let h = 0; h < 60*24; h++) advance(HOUR);
  const RV = ((g.realm.rivals || {}).list || []).filter(z => z.alive && !z.cult), PL = (Wd.PLACES || []).filter(p => p.kind !== 'hall');
  if (!RV.length || PL.length < 5 || !((g.squads || {}).list || []).length) return [setupFail('logic', `the waiting-room case found no rival, place or squad (rivals ${RV.length}, squads ${((g.squads || {}).list || []).length}).`, where)];
  const C = await imp('src/sim/company.js'), near = PL.map(p => ({p, h: C.legHours(g, C.pathBetween('hall', p.id, g) || []) || 999})).filter(z => z.h > 2).sort((a, b) => a.h - b.h).map(z => z.p);      /* (the nearest villages: a squad at the hall can be there late, within the day) */
  Bt.fixBeasts(g); const kind = Object.keys(BD.KINDS)[0], tier = Object.keys(BD.TIERS)[1], low = Object.keys(BD.TIERS)[0];
  // late join on another guild's hunt
  const b1 = {id: 9408, kind, tier, near: (near[0] || PL[4 % PL.length]).id, born: g.clock}; g.realm.beasts.list.push(b1); if (!W.roomOpen(g)) g.realm.rank = 'D';
  if (!W.postHunt(g, b1, RV[0], RG.rng(408))) return [setupFail('logic', 'the waiting-room case could not post a rival hunt.', where)];
  const raw = Tg.fixTogether(g).room.find(z => z.k === 'hunt' && z.beast === b1.id); raw.sets = g.clock + HOUR;
  const SO = W.squadOptions(g, raw.n), late = SO.find(o => o.ok && o.late);
  if (SO.some(o => !o.ok && !o.joined && !(o.why || '').trim())) out.push(F('error', 'logic', 'A squad under a hunt an hour from setting out shows no ADD and no reason.', at, 'No dead ends (14 Dec).'));
  if (!late) out.push(F('warn', 'logic', 'No squad needed the late join an hour before the hunt set out; it was not exercised.', at));
  else { const r = W.sendSquad(g, raw.n, late.id); if (r) out.push(F('error', 'logic', `A late ADD of ${late.name} was refused (${r}).`, at));
    else if (!(W.fightAt(raw) > raw.sets)) out.push(F('error', 'logic', `${late.name} was added late but the fight does not wait for it (fight at ${W.fightAt(raw)}, sets ${raw.sets}).`, at, 'Late join (14 Dec).')); }
  // a hunt of ours with its waiting room open
  const b2 = {id: 9409, kind, tier: low, near: (near[1] || PL[2 % PL.length]).id, born: g.clock};      /* (a lesser beast: guilds of the realm's level can answer either way) */ g.realm.beasts.list.push(b2);
  g.realm.beasts.hunt = {id: b2.id, room: {mode: 'invite', sets: g.clock + 20*HOUR, made: g.clock}, start0: g.clock + 20*HOUR, allies: [], called: [], pre: true, by: 'you', at: g.clock, card: true};
  { const q = RV[1] || RV[0]; for (const h of q.heroes || []) h.lv = Math.max(h.lv || 1, 40); q.stand = 50; q.trip = null; q.rank = 'D'; }      /* (one guild able and willing: its answer must be yes, and suggested) */
  const IC = Hn.huntInviteChoices(g), bare = IC.filter(o => !o.ok && !(o.why || '').trim());
  if (!IC.length) out.push(F('error', 'logic', 'A hunt of ours with its waiting room open lists no guild to invite.', where, 'Invite other guilds (14 Dec).'));
  if (bare.length) out.push(F('error', 'logic', `Guilds with no INVITE and no reason: ${bare.map(o => o.name).join(', ')}.`, where, 'No dead ends (14 Dec).'));
  if (!IC.some(o => o.ok && o.pick)) out.push(F('error', 'logic', `${(RV[1] || RV[0]).name}, able and well disposed, is not offered as a suggested guest (${(IC.find(o => o.id === (RV[1] || RV[0]).id) || {}).why || 'not listed'}).`, where, 'Invite other guilds (14 Dec).'));
  if (IC.some(o => o.pick && !o.ok)) out.push(F('error', 'logic', 'A guild that would not come is marked as suggested.', where));
  const no = IC.find(o => !o.ok), yes = IC.find(o => o.ok);
  if (no){ const r = Hn.huntInvite(g, no.id); if (!r || !/decline/i.test(r)) out.push(F('error', 'logic', `Inviting ${no.name}, which would not come, gave "${r}" rather than its answer.`, where));
    if (!(Hn.huntInviteChoices(g).find(o => o.id === no.id) || {}).asked) out.push(F('error', 'logic', `${no.name}'s answer is not kept on its row.`, where)); }
  if (yes){ const r = Hn.huntInvite(g, yes.id); if (r) out.push(F('error', 'logic', `Inviting ${yes.name}, which would come, was refused (${r}).`, where));
    else if (!g.realm.beasts.hunt.allies.some(x => x.id === yes.id)) out.push(F('error', 'logic', `${yes.name} accepted but is not in the hunt.`, where));
    else { const r2 = Hn.huntUninvite(g, yes.id); if (r2) out.push(F('error', 'logic', `DROP on ${yes.name} was refused (${r2}).`, where)); } }
  // standing allies: a hunt shared raises the guild's answer, being left hanging lowers it, by the same rule both ways
  { const q = RV[RV.length - 1], s0 = (Hn.huntInviteChoices(g).find(o => o.id === q.id) || {}).score; Hn.huntWith(q); const s1 = (Hn.huntInviteChoices(g).find(o => o.id === q.id) || {}).score; Hn.huntHang(q); Hn.huntHang(q); const s2 = (Hn.huntInviteChoices(g).find(o => o.id === q.id) || {}).score;
    if (s0 != null && !(s1 > s0 && s2 < s1)) out.push(F('error', 'logic', `Standing allies: ${q.name}'s readiness went ${s0} -> ${s1} after a hunt together -> ${s2} after being left hanging twice.`, where, 'Standing allies (14 Dec).')); }
  // our own hunt's squads: ADD (late or not), LEAVE, or why
  { const S = Hn.huntSquadOptions(g); if (S.some(o => !o.ok && !o.joined && !(o.why || '').trim())) out.push(F('error', 'logic', 'A squad under a hunt of ours shows no ADD and no reason.', 'src/sim/hunts.js huntSquadOptions', 'No dead ends (14 Dec).'));
    const a = S.find(o => o.ok); if (a){ const r = Hn.huntAddSquad(g, a.id); if (r) out.push(F('error', 'logic', `ADD on ${a.name} under our hunt was refused (${r}).`, 'src/sim/hunts.js huntAddSquad'));
      else if (!(Hn.huntSquadOptions(g).find(o => o.id === a.id) || {}).joined) out.push(F('error', 'logic', `${a.name} added to our hunt does not show in it.`, 'src/sim/hunts.js huntAddSquad'));
      else if (Hn.huntDropSquad(g, a.id)) out.push(F('error', 'logic', `LEAVE on ${a.name} under our hunt was refused.`, 'src/sim/hunts.js huntDropSquad')); } }
  // the haul by the work done
  { const mine = Object.keys(g.heroes)[0], sh = Bt.workShare(g, {bt: {rank: {work: [[mine, 30], ['Someone of another guild', 10]]}}}, .5), fb = Bt.workShare(g, {}, .4);
    if (Math.abs(sh - .75) > 1e-9 || fb !== .4) out.push(F('error', 'logic', `The haul's share by the work done came out ${sh} (want 0.75) and ${fb} with no tally (want the heads' 0.4).`, 'src/sim/beasts.js workShare', 'Loot by contribution (14 Dec).')); }
  out.push(F('info', 'logic', `A true waiting room: ${IC.length} guilds each with INVITE or a reason, ${IC.filter(o => o.pick).length} suggested; late join ${late ? 'exercised' : 'not needed'}; standing allies and the work share hold.`, where));
  return out; }

export async function calls(){
  const out = [], CL = await imp('src/view/calllists.js'), where = 'src/view/calllists.js callItems';
  const {g, advance, M} = await player(4101); for (let h = 0; h < 40*24; h++) advance(M.Re.HOUR);
  const rows = CL.callItems(g); if (!rows.length) return [setupFail('logic', 'the calls case found no calls to look at.', where)];
  const bare = rows.filter(r => r.group === 'cannot' && !(r.why || '').trim());
  if (bare.length) out.push(F('error', 'logic', `CALLS rows you cannot act on with no reason: ${bare.map(r => r.name).join(', ')}.`, where, 'No dead ends (14 Dec).'));
  out.push(F('info', 'logic', `CALLS: ${rows.length} rows, each one you cannot act on says why.`, where));
  return out; }

export async function squads(){
  const out = [], Sq = await imp('src/sim/squads.js'), where = 'src/sim/squads.js newSquadWhy';
  const {g, advance, M} = await player(4103), HOUR = M.Re.HOUR; for (let h = 0; h < 20*24; h++) advance(HOUR);
  let looked = 0, quiet = 0, missed = 0; const said = new Set();
  for (let h = 0; h < 40*24; h++){ const S = Sq.fixSquads(g), n0 = S.list.length, seat0 = S.list.reduce((a, q) => a + q.members.length, 0), w = Sq.newSquadWhy(g);
    if (n0 < Sq.squadCap(g)){ looked++; if (w) said.add(w); else quiet++; }
    advance(HOUR);
    if (n0 < Sq.squadCap(g) && !w){ const S1 = Sq.fixSquads(g); if (!(S1.list.length > n0 || S1.list.reduce((a, q) => a + q.members.length, 0) > seat0)) missed++; } }
  if (!looked) out.push(F('warn', 'logic', 'In 40 days the guild never had room for another squad; the reason was not exercised.', where));
  if (missed > Math.max(2, looked*.05)) out.push(F('error', 'logic', `The room for squads said nothing ${missed} times of ${looked} while no squad formed and no seat filled: the player sees room with no reason.`, where, 'No dead ends (14 Dec).'));
  for (const w of said) if (!/[A-Za-z]{3,} [a-z]{2,}.*\.$/.test(w)) out.push(F('error', 'logic', `The reason no squad forms is not a plain sentence: "${w}".`, where));
  // the reason's other side: free heroes enough for a new squad, and it forms within the hour with no reason shown
  { const C = M.Co.fixCompany(g), out1 = Object.keys(g.heroes).find(n => !C.members.includes(n)) || Object.keys(g.heroes)[0], base = JSON.parse(JSON.stringify(g.heroes[out1]));
    const S = Sq.fixSquads(g), inSq = new Set(S.list.flatMap(q => q.members)); for (const q of S.list) q.seats = q.members.length;
    for (const nm of ['Edda', 'Brannoc', 'Ysolde', 'Tamsin']) if (!g.heroes[nm]) g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(base)), {name: nm, duty: 'party', lv: 25, sqPin: undefined});
    const n0 = S.list.length, w = Sq.newSquadWhy(g); advance(HOUR); const n1 = Sq.fixSquads(g).list.length;
    if (n0 < Sq.squadCap(g) && w && n1 > n0) out.push(F('error', 'logic', `With four free heroes on the Squads job a squad formed, yet the reason said "${w}".`, where, 'No dead ends (14 Dec).'));
    if (!w && n1 <= n0) out.push(F('error', 'logic', 'With four free heroes on the Squads job no reason was given and no squad formed.', where, 'No dead ends (14 Dec).')); }
  out.push(F('info', 'logic', `The room for squads: ${looked} hours with room for more, ${looked - quiet} with a reason (${said.size} kinds), ${quiet - missed} with a squad formed or a seat filled the next hour.`, where));
  return out; }

if (import.meta.url === `file://${process.argv[1]}`){ for (const f of [...await waitroom(), ...await huntroom(), ...await calls(), ...await squads()]) console.log(f.sev, f.area, f.text); }
