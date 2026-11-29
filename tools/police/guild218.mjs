// The guild growth's G3, G4 and G5 (iq-m5-218; signed off 7 Nov, "ok, all as proposed"; the defence party added 8 Nov).
//   g3    five tiers for every room but the Map Room (three) and the treasure room (five levels): every tier's cost rising,
//         its words whole, its effect tables five long, gains past tier III small and capped (the training yard 8%, the
//         trophy hall's mood cap 25%, recruits' levels never lifted), a tier IV forge working two orders at once, the
//         great hall's condition on the new scale (steps 1 to 4 as before, the proudest only past every room at tier III),
//         the Steward building tiers IV and V only after every room's tier III, the talk for a room raised
import fs from 'fs';
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the guild growth G3 to G5 (iq-m5-218)';

export async function g3(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/hall.js'));
  const G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), HS = await imp('src/sim/hallstage.js'), ST = await imp('src/sim/steward.js'), FG = await imp('src/sim/forge.js'), TB = await imp('src/sim/talkbank.js');
  for (const id of H.ROOM_ORDER){ const want = id === 'maproom' ? 4 : 5, n = H.maxTier(id);      // (the Map Room's three grades and its fourth tier, the War Room, iq-m5-276)
    if (n !== want) err(`${H.ROOMS[id].name} rises to tier ${n}, not ${want}.`);
    const C = H.ROOMS[id].cost; for (let t = 1; t < C.length; t++) if (!(C[t][0] > C[t - 1][0]) || !(C[t][2] >= C[t - 1][2])) err(`${H.ROOMS[id].name}'s tier ${t + 1} costs no more than its tier ${t}.`);
    for (let t = 0; t <= n; t++){ const e = H.ROOMS[id].eff(t); if (!e || /undefined|NaN|null/.test(e)) err(`${H.ROOMS[id].name}'s words at tier ${t}: "${e}".`); } }
  for (const [k, v] of Object.entries(H.TIER_FX)){ const A = Array.isArray(v) ? [v] : Object.values(v); for (const a of A) if (a.length !== 6) err(`The tier table ${k} has ${a.length} entries, not six (tiers 0 to 5).`); }
  if (H.yardFx(5).xp > .08) err('A tier V training yard gives more than 8% of a contract\'s XP a day.');
  { const g = G.newGuild(); g.rooms.trophy = 5; g.trophies = Array.from({length: 20}, (_, i) => ({id: 't' + i})); if (H.trophyLift(g) > H.TROPHY_CAP + 1e-9) err('The trophy hall lifts mood past its cap.'); }
  { const g = G.newGuild(); g.rooms.tavern = 3; H.tickHall(g, 1); const l3 = Math.max(...(g.recruits || []).map(p => p.lv)); const g5 = G.newGuild(); g5.rooms.tavern = 5; g5.recruitAt = 0; H.tickHall(g5, 1);
    if ((g5.recruits || []).length !== 6) err(`A tier V tavern offers ${(g5.recruits || []).length} recruits, not six.`); }
  // the forge's second hearth
  { const g = G.newGuild(); g.rooms.forge = 4; const F0 = FG.fixForge ? FG.fixForge(g) : g.forge; if (F0){ F0.journeyman = true; F0.queue = [{id: 'a', left: 100}, {id: 'b', left: 100}];
    const sp = FG.smithSpeed(g); if (sp > 0){ H.tickHall(g, 100/sp + .01); if (F0.queue.length) err(`A tier IV forge left ${F0.queue.length} of two equal orders unfinished in one order's time.`, 'src/sim/forge.js'); } } }
  // the great hall on the new scale
  { const g = G.newGuild(); for (const id of H.ROOM_ORDER) g.rooms[id] = Math.min(3, H.maxTier(id)); g.realm.rank = 'D'; g.rank = 'D';
    if (HS.hallCondition(g) !== 4) err(`Every room at tier III at rank D reads condition ${HS.hallCondition(g)}, not 4 (the proudest waits for tiers IV and V).`, 'src/sim/hallstage.js');
    for (const id of H.ROOM_ORDER) g.rooms[id] = H.maxTier(id); g.realm.rank = 'S'; g.rank = 'S'; if (HS.hallCondition(g) !== 5) err('Every room at its top reads less than the proudest hall.', 'src/sim/hallstage.js');
    const y = G.newGuild(); y.rooms.barracks = 1; y.rooms.tavern = 1; y.rooms.infirmary = 1; y.rooms.yard = 1; if (HS.hallCondition(y) !== 1) err('A young guild\'s hall no longer mends as it did (four tiers and rank F: condition 1).', 'src/sim/hallstage.js'); }
  // the Steward: tiers IV and V only once every room the Purse wants is at tier III
  for (const purse of ['Build', 'Arm', 'Save']){ const g = G.newGuild(); g.charter.purse = purse; g.gold = 1e7; g.rooms = {barracks: 3, tavern: 3, infirmary: 3, yard: 3, archive: 3, forge: 3, armoury: 3, chapel: 2, vault: 3, trophy: 3, maproom: 3};
    const W = ST.wishList(g); if (W.some(w => w.tier > 3 && w.room !== 'vault')) err(`Under ${purse} the Steward wants a tier IV while the chapel is still at tier II.`, 'src/sim/steward.js');
    g.rooms.chapel = 3; g.rooms.vault = 5; const W2 = ST.wishList(g); if (!W2.some(w => w.tier === 4)) err(`Under ${purse} with every room at tier III the Steward wants no tier IV.`, 'src/sim/steward.js'); }
  // the talk
  const topic = id => TB.TOPICS.find(T => T.id === id); for (const k of ['tier_up', 'hall_proud']) if (!topic(k) || !(topic(k).say || []).length) err(`No talk for ${k}.`, 'src/sim/talkbank.js');
  for (const k of ['tier_up', 'lodging_up']) for (const l of (topic(k) || {}).say || []) if (/^\{room\}/.test(TB.parseLine(l).text)) err(`A line opens on its room's name: "${k}".`, 'src/sim/talkbank.js');
  if (!(TB.FEATURES['iq-m5-235'] || {}).topics) err('The talk bank does not answer for iq-m5-235.', 'src/sim/talkbank.js');
  return out;
}
//   g4    the look: the Garrison Ward laid out from rank D (never before, unless a lodging stands), inside the grid with a
//         meadow margin, its buildings clear of each other and of the old estate's; one bed a hero in every lodging and
//         the barracks (two a bunk, a loft ladder past what its walls hold); every guild use drawn; the talk for a lodging
export async function g4(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/hallgrid.js'));
  const G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), HG = await imp('src/sim/hallgrid.js'), TB = await imp('src/sim/talkbank.js');
  { const g = G.newGuild(); g.realm.rank = 'E'; g.rank = 'E'; const L = HG.buildHall(g); if (L.rooms.ward) err('The Garrison Ward is laid out before rank D.'); }
  const g = G.newGuild(); g.realm.rank = 'S'; g.rank = 'S'; Object.assign(g.rooms, {barracks: 5, bunkhouse: 3, captains: 3, longbarracks: 3, keep: 3}); const L = HG.buildHall(g), d = L.d;
  if (!L.rooms.ward) err('No Garrison Ward at rank S.');
  const W = HG.WARD; if (W.x + W.w + 6 > HG.QW || W.y + W.h + 6 > HG.QH) err('The Garrison Ward has less than six cells of meadow round it.');
  const B = L.bld.filter(b => b.state !== 'ruin' || true); for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++){ const a = B[i], b = B[j];
    if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) err(`${a.name} and ${b.name} overlap.`); }
  for (const id of ['barracks', ...H.LODGINGS]){ const b = L.bld.find(q => q.id === id); if (!b){ err(`No ${id} on the plan.`); continue; }
    const inB = p => p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h, bunks = d.props.filter(p => p.type === 'f_bunk' && inB(p)).length, loft = d.objs.some(p => p.type === 'loftladder' && inB(p)) || d.props.some(p => p.type === 'loftladder' && inB(p));
    const beds = H.BEDS[id][g.rooms[id]]; if (bunks*2 < beds && !loft) err(`${b.name} holds ${beds} heroes but draws ${bunks*2} beds and no loft.`); }
  const BA = await imp('src/view/buildart.js').catch(() => null);
  if (BA && BA.GUILD_USES) for (const b of L.bld) if (b.svc && !BA.GUILD_USES.includes(b.svc)) err(`${b.name}'s use ${b.svc} has no guild art.`, 'src/view/buildart.js');
  for (const k of ['lodging_up', 'ward_muster']) if (!(TB.TOPICS.find(T => T.id === k) || {}).say) err(`No talk for ${k}.`, 'src/sim/talkbank.js');
  // setting out from the ward (iq-m5-235): every lodging's door reaches the Quarter's way out, and through the ward's gate
  { const P = await imp('src/sim/path.js'), r = L.rooms.gate || L.rooms.great, gx = Math.floor(r.x + r.w/2), gy = Math.floor(r.y + r.h - 1), WG = HG.WARD_GATE;
    for (const id of H.LODGINGS){ const b = L.bld.find(q => q.id === id); if (!b || !b.doors || !b.doors.length) continue; const dr = b.doors[0], dx = dr.x ?? dr[0], dy = dr.y ?? dr[1];
      const p = P.findPath(d, dx, dy, gx, gy); if (!p){ err(`No way from ${b.name}'s door to the Quarter's gate.`); continue; }
      const over = p.find(q => { const x = Math.floor(q[0]), y = Math.floor(q[1]); return (x === W.x - 1 || x === W.x + W.w) && y >= W.y - 1 && y <= W.y + W.h && !(x === W.x - 1 && y >= WG.y && y < WG.y + WG.h); });
      if (over) err(`The way out from ${b.name} crosses the ward's wall at ${Math.floor(over[0])},${Math.floor(over[1])}, not its gate.`); } }
  return out;
}
//   g5    rivals and raids: every rival's roll within five to eighty and its wage never ruining a great guild; the warband
//         four to ten, never more than the rival has; the defence the watch on post and at most eight more; the Steward
//         and the gate wardens in every raid, never downed, falling back to the hall, never settled as heroes; a raid
//         with them replays exactly; the rankings' MEMBERS column and its tip; the talk for each new situation
export async function g5(o){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/vault.js'));
  const G = await imp('src/sim/guild.js'), V = await imp('src/sim/vault.js'), RN = await imp('src/sim/run.js'), RV = await imp('src/sim/rivals.js'), TB = await imp('src/sim/talkbank.js'), TP = await imp('src/view/tips.js').catch(() => null);
  for (const style of ['builder', 'raider', 'trader', 'glory']) for (const rank of ['F', 'C', 'S']) for (let id = 1; id < 30; id += 7){ const w = RV.rivalWant({id, style, rank}); if (w < 5 || w > RV.MEMBERS.max) err(`A ${style} guild of rank ${rank} wants ${w} members (five to eighty).`, 'src/sim/rivals.js'); }
  if (RV.rivalWant({id: 3, style: 'builder', rank: 'S'}) < 60) err('A great builder guild at rank S wants fewer than sixty.', 'src/sim/rivals.js');
  if (RV.rivalWant({id: 3, style: 'glory', rank: 'F'}) > 12) err('A young band wants more than twelve.', 'src/sim/rivals.js');
  // the warband and the defence's limit
  const g = G.newGuild(); g.realm.rank = 'B'; g.rank = 'B'; Object.assign(g.rooms, {barracks: 5, vault: 3});
  for (let k = 0; k < 40; k++) g.heroes['H' + k] = {cls: ['knight', 'cleric', 'ranger', 'mage'][k % 4], lv: 40, acumen: .6, traits: [], xp: 0, perks: [], gear: {}, mood: 0, duty: k < 3 ? 'guard' : 'party'};
  for (const n of [3, 5, 12, 40, 80]){ const q = {heroes: Array.from({length: n}, () => ({cls: 'knight', lv: 40}))}; for (let s = 0; s < 4; s++){ const r = {int: (a, b) => s % 2 ? b : a}, k = V.warbandSize(g, q, r);
    const most = V.RAID_FORCE && V.RAID_FORCE.on ? V.RAID_FORCE.total : V.RAID_TUNE.max;      /* raiders in force (iq-m5-344, 11A): up to four parties, sixteen */
    if (k > n || k > most || (n >= V.RAID_TUNE.min && k < V.RAID_TUNE.min)) err(`A rival of ${n} sends a warband of ${k} (four at least, ${most} at most, never more than it has).`); } }
  for (const hr of [3, 10, 16, 23]){ const D = V.raidDefenders(g, hr, []), post = D.filter(d => d.post === 'guard').length; if (D.length - post > V.RAID_TUNE.bell) err(`At ${hr}:00 ${D.length - post} answer the bell, past ${V.RAID_TUNE.bell}.`);
    const W = V.wardensAt(g, hr); if (W.length !== 3 || !W.some(w => w.name === 'Osric')) err('The Steward and the two gate wardens are not all in the defence party.');
    if (hr >= 6 && hr < 22 && !W.some(w => w.post === 'gate')) err(`At ${hr}:00 no warden is on watch at the gate.`);
    if (W.some(w => g.heroes[w.name])) err('A warden is taken for a hero.'); }
  // played: never downed, falling back, an exact replay
  const defs = V.raidDefenders(g, 12, []), W = V.wardensAt(g, 12), N = o && o.quick ? 6 : 16; let down = 0, back = 0;
  for (let s = 0; s < N; s++){ const inp = {seed: 500 + s, level: 40, rank: 'B', rooms: {...g.rooms}, hall: {}, vt: 3, defenders: JSON.parse(JSON.stringify(defs)), wardens: JSON.parse(JSON.stringify(W)), raiders: Array.from({length: 10}, (_, i) => ({cls: ['knight', 'ranger', 'mage', 'cleric'][i % 4], lv: 46, name: 'R' + i})), rival: {id: 1, name: 'X', cols: ['#a00', '#fff']}, potions: 4, home: {mult: 1.1}};
    const a = RN.resolveRaid(JSON.parse(JSON.stringify(inp))), b = RN.resolveRaid(JSON.parse(JSON.stringify(inp)));
    if (JSON.stringify(a.result) !== JSON.stringify(b.result)) err('A raid with the Steward\'s party does not replay the same.', 'src/sim/run.js');
    const ws = a.heroes.filter(h => h.warden); down += ws.filter(h => h.downed || !h.alive).length; back += ws.filter(h => h.safe).length;
    if (a.result.downed.some(n => W.some(w => w.name === n))) err('A warden is settled as a downed defender.', 'src/sim/run.js'); }
  if (down) err(`The Steward's party was downed ${down} times in ${N} raids (never).`, 'src/sim/run.js');
  if (!back) err(`In ${N} hard raids the Steward's party never fell back (they fight until nearly spent).`, 'src/sim/run.js');
  if (TP && !(TP.TIPS || {}).members) err('No tip for the rankings\' MEMBERS column.', 'src/view/tips.js');
  for (const k of ['ward_after', 'great_guilds']) if (!(TB.TOPICS.find(T => T.id === k) || {}).say) err(`No talk for ${k}.`, 'src/sim/talkbank.js');
  if (!(TB.WARD_SAY.gate || []).length || !(TB.WARD_SAY.fall || []).length) err('No words for the Steward\'s party in a raid.', 'src/sim/talkbank.js');
  // a squad is called home for a raid only if it can be home before the raiders arrive, whoever set its orders (the
  // user, 11 Nov); one that cannot carries on and the feed says so; a called squad goes back to its order after
  { const RC = await imp('src/sim/raidcall.js'), RL = await imp('src/sim/realm.js'), g = G.newGuild(), H1 = RL.HOUR; g.clock = 100*H1; const t = g.clock;
    if ('OWN_REACH' in RC || 'ownTooFar' in RC) err('A squad on your order is still held to a day\'s reach rather than the raid\'s arrival.', 'src/sim/raidcall.js');
    const out = {id: 1, name: 'Out Squad', order: 'roads', trip: {start: t - 10*H1, arrive: t + 5*H1, end: t + 40*H1}}, near = {id: 2, name: 'Near Squad', order: null, trip: {start: t - 2*H1, arrive: t + 6*H1, end: t + 30*H1}};
    const at = t + 8*H1;      // the raiders arrive in eight hours: Out Squad would need ten to turn back, Near Squad two
    if (RC.homeBy(g, out, at)) err('A squad that cannot be home before the raiders arrive is counted as back in time.', 'src/sim/raidcall.js');
    if (!RC.homeBy(g, near, at)) err('A squad that can be home before the raiders arrive is not counted as back in time.', 'src/sim/raidcall.js');
    const mine = Object.assign({}, near, {order: 'roads'}), hb = RC.homeBy(g, mine, at); if (!hb || hb.at > at) err('A squad on your order that can be home in time is held back.', 'src/sim/raidcall.js');
    const src = fs.readFileSync(new URL('../../src/sim/raidcall.js', import.meta.url), 'utf8');
    if (!/cannot be home before the raiders arrive/.test(src)) err('The feed does not say why a squad that cannot be home in time carries on.', 'src/sim/raidcall.js');
    g.squads = {list: [Object.assign({}, mine, {trip: null, raidCall: {by: 'X', at: t, was: 'roads'}})]}; g.realm.raids = {}; RC.raidCallHour(g);
    if (g.squads.list[0].raidCall || g.squads.list[0].order !== 'roads') err('A squad on your order does not go back to it after the raid.', 'src/sim/raidcall.js');
    for (const k of ['raidCall', 'raidCall:on']){ const T = RC.CALL_TIPS[k] || {}; if (!/before the raiders arrive/.test((T.what || '') + (T.how || ''))) err(`The tip ${k} does not say a squad is called only if it can be home before the raiders arrive.`, 'src/sim/raidcall.js'); } }
  return out;
}

/* (iq-m5-334j, the user, 24 Nov: "other (a few) guilds should organically grow as well, currently there's a top guild but
   only one") the field on the long road: a guild played 300 days with no input; at least three other guilds stand at rank
   B or above (sim/rivals.js RIVAL_FORM: a great guild weathers a bad run) */
export async function field(o = {}){
  const out = [], SIM = await imp('tools/police/sim.mjs'), {g, advance, M} = await SIM.player(o.seed || 4100), Re = M.Re;
  const ranks = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
  while (Re.dayNo(g) < (o.days || 300)) advance(Re.HOUR);
  const L = g.realm.rivals.list.filter(q => q.alive && !q.cult), up = L.filter(q => ranks.indexOf(q.rank) >= 4);
  if (up.length < 3) out.push(F('error', NAME, `On day ${o.days || 300} only ${up.length} other guild${up.length === 1 ? '' : 's'} stand at rank B or above (at least three wanted).`, 'src/sim/rivals.js'));
  out.push(F('info', NAME, `Day ${o.days || 300}: ${up.length} other guilds at rank B or above; the top ${L.sort((a, b) => b.renown - a.renown).slice(0, 4).map(q => `${q.name} ${q.rank} ${q.renown}`).join(', ')}.`, 'src/sim/rivals.js'));
  return out; }
