// No dead ends (iq-m5-407, the owner, 14 Dec: "how do i add squads to the hunt? its these types of menu that is are
// unintuitive and has a dead end"). A screen either offers the next step or says in plain words why there is none.
//   waitroom(): every squad against another guild's hunt in the waiting room has ADD (it can be there in time), LEAVE (it
//     joined) or its reason; a listing where no squad can be added carries one line that says why (sim/waitroom.js
//     squadOptions, squadWord); ADD then LEAVE work; a hunt setting out says it is too late.
//   calls(): every row of THE WAITING ROOM's CALLS (view/calllists.js) that cannot be acted on says why.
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

export async function calls(){
  const out = [], CL = await imp('src/view/calllists.js'), where = 'src/view/calllists.js callItems';
  const {g, advance, M} = await player(4101); for (let h = 0; h < 40*24; h++) advance(M.Re.HOUR);
  const rows = CL.callItems(g); if (!rows.length) return [setupFail('logic', 'the calls case found no calls to look at.', where)];
  const bare = rows.filter(r => r.group === 'cannot' && !(r.why || '').trim());
  if (bare.length) out.push(F('error', 'logic', `CALLS rows you cannot act on with no reason: ${bare.map(r => r.name).join(', ')}.`, where, 'No dead ends (14 Dec).'));
  out.push(F('info', 'logic', `CALLS: ${rows.length} rows, each one you cannot act on says why.`, where));
  return out; }

if (import.meta.url === `file://${process.argv[1]}`){ for (const f of [...await waitroom(), ...await calls()]) console.log(f.sev, f.area, f.text); }
