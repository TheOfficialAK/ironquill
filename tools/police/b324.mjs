// iq-m5-324b, the gameplay items of 21 Nov, held by checks:
//   night  nights inside a dungeon by the realm's clock: no camp begins between 09:00 and 17:00 unless worn, the waking
//          words say morning only between the realm's dawn and noon, and the realm's clock and the dungeon's run at one
//          pace (main.js: the same campPace for both), the summary model's nights read the same waking day
//   gear   the gear order (founders, seats 5 and 6, the rest), a piece held for an away member never fitted on another,
//          the stash's one standard (no piece kept that is no real upgrade nor a spare), the rider out to the Company's
//          next stop (never into a dungeon, never with gear in your hands), a squad's find that beats one of the Company's
//          pieces home for them, the pack's line never a bare "For"
//   guild  squads of four, five at rank C, six at rank A; a captain you choose kept and refused with why; the captain's
//          edge small; the forge's ceiling a third of the week's income and the reserve; the forward camp never sends the
//          Company home for being out a while; CHANGE DESTINATION turns it where it stands; a cleared Rift gone at once;
//          the household lodge's beds follow the household
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';
import { readFileSync } from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'iq-m5-324b';
const src = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');

export async function night(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/dungeoncamp.js'));
  const D = await imp('src/sim/dungeoncamp.js'), R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), TR = await imp('src/sim/trip.js'), RO = await imp('tools/realopts.mjs'), A = await imp('src/sim/away.js');
  // one pace for the realm's clock and the dungeon's (the user saw 18:10 on the realm and "morning" below)
  { const m = src('src/main.js'); if (!/acc \+= dt \* speed \* PACE \* campPace\(\)/.test(m)) err('The dungeon\'s clock does not run at the realm\'s pace (main.js: the run\'s steps must use campPace(), as hallTime does).', 'src/main.js'); }
  if (D.nightsIn(10*RL.HOUR, A.NIGHT_AWAY) !== 0 || D.nightsIn(40*RL.HOUR, A.NIGHT_AWAY) < 2) err('The summary model\'s nights no longer match a waking day.', 'src/sim/away.js');
  const party = lv => [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv}));
  let nights = 0, words = 0;
  for (const [gr, hour] of [[6, 8], [7, 13], [6, 19], [4, 11]]){ const site = RL.SITES.find(s => s.grade === gr && !s.dyn && TR.grandOf(s)) || RL.SITES.find(s => s.grade === gr && !s.dyn); if (!site) continue;
    const op = RO.realOpts(site, 7300 + gr*7 + hour, 3), run = R.newRun(Object.assign({}, op, {seed: 7300 + gr*7 + hour, party: party(site.level), clock0: 3*RL.DAY + hour*RL.HOUR}));
    let was = null; const A0 = {standing: () => run.heroes.filter(h => h.alive && !h.downed && !h.dead)};
    while (!run.result && run.t < 40000){ const worn0 = D.worn(run, A0); R.step(run); const N = run.busy && run.busy.kind === 'night' ? run.busy : null;
      if (N && !was){ nights++; const hr = D.realmHour(run); if (hr >= 9 && hr < 17 && !worn0) err(`${site.name}: a night camp made at ${hr.toFixed(1)} by the realm's clock, the party not worn.`); }
      for (const e of run.events) if (e.type === 'nightwake'){ const hr = D.realmHour(run), L = run.log[run.log.length - 1]; words++; const t = (L && (L.text || L.t || L)) + '';
        if (/Morning/.test(t) && !(hr >= D.DCAMP.dawn - .5 && hr < 12)) err(`${site.name}: "Morning" said at ${hr.toFixed(1)} by the realm's clock.`); }
      was = N; } }
  if (!nights) out.push(setupFail(NAME, 'No contract given the realm\'s clock made camp inside.', 'src/sim/dungeoncamp.js'));
  out.push(F('info', NAME, `Nights by the realm's clock: ${nights} made, ${words} woken.`, 'src/sim/dungeoncamp.js'));
  return out;
}

/* a guild with its Company and some hands at home */
async function guildWith(o){ const G = await imp('src/sim/guild.js'), g = G.newGuild(); g.realm.rank = o.rank || 'C'; g.rank = g.realm.rank;
  for (const n of Object.keys(g.heroes)) g.heroes[n].lv = o.lv || 20;
  const CL = ['ranger', 'mage', 'paladin', 'berserker', 'cleric', 'knight'];
  for (let k = 0; k < (o.hands || 6); k++) g.heroes['Hand' + k] = {cls: CL[k % CL.length], lv: o.lv || 20, acumen: .6, traits: ['brave', 'loyal'], gear: {}, duty: 'party', perks: [], xp: 0, mood: 0};
  g.company = {members: Object.keys(g.heroes).filter(n => !/^Hand/.test(n)), seeded: true}; return g; }

export async function gear(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/gearfirst.js'));
  const G = await imp('src/sim/guild.js'), GF = await imp('src/sim/gearfirst.js'), IT = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js'), RN = await imp('src/sim/run.js'), CO = await imp('src/sim/couriers.js'), PK = await imp('src/sim/pack.js');
  const g = await guildWith({lv: 20}), r = RNG.rng(RNG.hashSeed('b324gear'));
  const order = GF.gearOrder(g); if (order.slice(0, 4).join() !== ['Brann', 'Wren', 'Odrin', 'Brynja'].join() || !/^Hand/.test(order[order.length - 1])) err(`The gear order is ${order.slice(0, 5).join(', ')}...: the founders first, then seats 5 and 6, then the rest.`);
  // a piece that is an upgrade for an away founder is held for them: a hand at home of the same calling never takes it
  { const it = IT.makeItem(r, 22, 2, 'epi', {slot: 'weapon', kind: IT.KIT.ranger.weapon[0]}); it.uid = 'tst1'; g.stash.push(it);
    g.heroes.Wren.gear = {}; g.heroes.Hand0.gear = {};
    g.realm.trip = {phase: 'out', kind: 'move', from: 'hall', dest: 'town', party: g.company.members.slice(), carry: [], start: g.clock, end: g.clock + 4*1800/24, path: [[0, 0], [1, 1]], legs: null, events: [], mods: {}};
    const H = GF.holdsOf(g); if (H.get('tst1') !== 'Wren') err(`An epic bow, an upgrade for Wren away with the Company, is not held for her (${H.get('tst1') || 'nobody'}).`);
    G.stewardEquip(g); if (g.heroes.Hand0.gear.weapon && g.heroes.Hand0.gear.weapon.uid === 'tst1') err('A hand at home took the bow held for Wren while the Company was away.', 'src/sim/guild.js');
    if (!g.stash.some(q => q.uid === 'tst1')) err('The bow held for Wren left the stash with nobody to wear it.', 'src/sim/guild.js');
    // the rider: by the Steward, out to the Company's next stop, the pieces into the pack and worn
    const now = g.clock; g.gold = 50000; g.realm.couriers = null; CO.couriersHour(g); const rd = ((g.realm.couriers || {}).list || []).find(c => c.kind === 'rider');
    if (!rd) err('The Steward sent no rider with the bow held for Wren while the Company was away.', 'src/sim/couriers.js');
    else { if (rd.place !== 'town') err(`The rider rides for ${rd.place}, not the Company's next stop.`, 'src/sim/couriers.js');
      g.realm.trip = Object.assign(g.realm.trip, {phase: 'home', place: 'town'}); g.clock = rd.end + 1; CO.couriersHour(g);
      const w = g.heroes.Wren.gear.weapon; if (!w || w.name !== it.name) err('The rider reached the Company and Wren did not put on the bow.', 'src/sim/couriers.js'); }
    g.clock = now;
    // never with gear in your hands
    const g2 = await guildWith({lv: 20}); g2.charter.fitGear = 'none'; g2.heroes.Wren.gear = {}; const it2 = Object.assign({}, it, {uid: 'tst2'}); g2.stash.push(it2); g2.realm.trip = Object.assign({}, g.realm.trip, {phase: 'out', dest: 'town'}); g2.gold = 50000; g2.realm.couriers = null; CO.couriersHour(g2);
    if (((g2.realm.couriers || {}).list || []).some(c => c.kind === 'rider' && c.by === 'steward')) err('The Steward sent a rider with gear left in your hands on the CHARTER.', 'src/sim/couriers.js');
    // never into a dungeon: at the camp it waits till they are out
    const g3 = await guildWith({lv: 20}); g3.heroes.Wren.gear = {}; g3.stash.push(Object.assign({}, it, {uid: 'tst3'}));
    g3.realm.trip = {phase: 'delve', kind: 'contract', site: 'palewatch', party: g3.company.members.slice(), carry: [], start: 0, end: 0, events: [], mods: {}}; g3.gold = 50000; g3.realm.couriers = null; CO.couriersHour(g3);
    const r3 = ((g3.realm.couriers || {}).list || []).find(c => c.kind === 'rider'); if (r3){ g3.clock = r3.end + 1; CO.couriersHour(g3); if (r3.state === 'done' || g3.heroes.Wren.gear.weapon) err('The rider handed gear over to the Company inside a dungeon.', 'src/sim/couriers.js'); } }
  // the stash's one standard: a common piece far below everyone goes; the card says why one is kept
  { const g4 = await guildWith({lv: 30}); for (const n of Object.keys(g4.heroes)) g4.heroes[n].gear = IT.starterKit(r, g4.heroes[n].cls, 30);
    for (let k = 0; k < 20; k++){ const q = IT.makeItem(r, 8, 1, 'com', {slot: 'chest'}); q.uid = 'junk' + k; g4.stash.push(q); }
    G.clearStash(g4); const left = g4.stash.filter(q => /^junk/.test(q.uid)).length;
    if (left > 0) err(`The stash kept ${left} common pieces far below everyone's gear: nobody's upgrade, nobody's spare.`, 'src/sim/guild.js');
    const P = GF.stashPlan(g4); for (const q of g4.stash) if (!q.locked && !P.has(q.uid) && !q.maker && !q.set) err(`${q.name} stays in the stash with no reason to keep it.`, 'src/sim/guild.js'); }
  // a squad's find that beats one of the Company's goes home for them
  { const s = src('src/sim/guild.js'); if (!/squadFindsHome\(g, run\)/.test(s)) err('A squad\'s finds are not sent home for the Company first.', 'src/sim/guild.js'); }
  // the pack's line: never a bare "For"
  { const g5 = await guildWith({lv: 12}); g5.realm.trip = {phase: 'home', place: 'town', party: g5.company.members.slice(), carry: [], events: [], mods: {}};
    const it = IT.makeItem(r, 15, 2, 'rar', {slot: 'weapon', kind: IT.KIT.berserker.weapon[0]}); const w = PK.packWhy(g5, it);
    if (w && /^for \w+$/i.test(w)) err(`The pack's line for a piece reads "${w}" with no why.`, 'src/sim/pack.js'); }
  return out;
}

export async function guild(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/squads.js'));
  const SQ = await imp('src/sim/squads.js'), MU = await imp('src/sim/muster.js'), FO = await imp('src/sim/forge.js'), CO = await imp('src/sim/company.js'), TR = await imp('src/sim/trip.js'), RL = await imp('src/sim/realm.js'), HG = await imp('src/sim/hallgrid.js');
  // squads by rank
  for (const [rk, n] of [['E', 4], ['D', 4], ['C', 5], ['B', 5], ['A', 6], ['S', 6]]){ const g = await guildWith({rank: rk}); if (SQ.squadSize(g) !== n) err(`At rank ${rk} a squad holds ${SQ.squadSize(g)}, not ${n}.`); }
  // captains: chosen by you, refused with why, the edge small
  { const g = await guildWith({lv: 24, hands: 8}); g.squads = {list: [{id: 1, name: 'Test Squad', leader: 'Hand0', members: ['Hand0', 'Hand1', 'Hand2', 'Hand3'], trip: null, record: {won: 0, lost: 0, gold: 0, renown: 0}, cols: ['#fff', '#000'], purse: 0}], nextId: 2};
    g.heroes.Hand3.lv = 12; const why = MU.captainWhy(g, g.squads.list[0], 'Hand3'); if (!why || !/level/i.test(why)) err('A hero under level 20 was not refused as a captain with why.', 'src/sim/muster.js');
    const ok = MU.setCaptain(g, 1, 'Hand1'); if (ok && MU.captainWhy(g, g.squads.list[0], 'Hand1') == null) err(`A level 24 hero with the knack could not be chosen captain: ${ok}.`, 'src/sim/muster.js');
    if (!ok){ if (!MU.captainByYou(g.squads.list[0])) err('A captain you chose is not marked as yours.', 'src/sim/muster.js');
      g.company.members.push('Hand1'); MU.keepCaptain(g, g.squads.list[0]); if (g.squads.list[0].capt) err('A captain who joined the Company is still the squad\'s chosen captain.', 'src/sim/muster.js'); }
    for (const q of [{leader: 'Hand0'}]){ const k = MU.captainK(g, q); if (k > MU.CAPT.odds + 1e-9) err(`A captain's edge is ${k}, past ${MU.CAPT.odds}.`, 'src/sim/muster.js'); } }
  // the forge's ceiling
  { const g = await guildWith({}); const W = FO.forgeWeek(g); if (FO.forgeMay(g, W.cap + 1)) err('The forge may spend past a third of the week\'s income.', 'src/sim/forge.js');
    if (Math.abs(FO.FORGE_CAP.share - 1/3) > .05) err(`The forge's ceiling is ${FO.FORGE_CAP.share} of the week's income (about a third).`, 'src/sim/forge.js'); }
  // the forge while the Charter saves (the user, 21 Nov): never a master let go by the Purse, the journeyman may go, no
  // Steward work unless the switch is on, your own order goes ahead
  { const LG = await imp('src/sim/ledger.js'), mk = async () => { const g = await guildWith({lv: 30}); g.rooms.forge = 3; g.charter.purse = 'Save'; g.gold = 1e7; g.gems = []; g.materials = {scrap: 999, dust: 999, essence: 999, ember: 999};
      for (const n of Object.keys(g.heroes).slice(4, 6)) g.heroes[n].duty = 'smith'; let k = 0; for (const h of Object.values(g.heroes)) h.gear = {weapon: {uid: 'fw' + k++, name: 'Test blade', slot: 'weapon', rar: 'rar', power: 60, lv: 30, affixes: [], sockets: []}};
      const F = FO.fixForge(g); F.masters = Object.keys(FO.MASTERS).slice(0, 2); F.journeyman = true; return g; };
    const g = await mk(); FO.forgeDay(g); const F = FO.fixForge(g);
    if (F.masters.length !== 2) err(`Under Save a master was let go by the Purse (${F.masters.length} of 2 left).`, 'src/sim/forge.js');
    if (F.queue.some(j => j.by === 'steward')) err('Under Save the Steward ordered forge work with the switch off.', 'src/sim/forge.js');
    const g2 = await mk(); LG.earn(g2, 300000, 'contracts'); FO.setSaveForge(g2, true); FO.stewardForge(g2); if (!FO.fixForge(g2).queue.some(j => j.by === 'steward')) err('Under Save with the switch on the Steward ordered no forge work within the week\'s ceiling.', 'src/sim/forge.js');
    const g3 = await mk(); const n0 = Object.keys(g3.heroes)[0], it = g3.heroes[n0].gear.weapon, r = FO.order(g3, 'temper', it, {who: n0, by: 'you'}); if (r) err(`Under Save your own order at the forge was refused: ${r}.`, 'src/sim/forge.js');
    if (!FO.forgeSaveLine(g3) || !/no forge work/.test(FO.forgeSaveLine(g3))) err('The forge does not say why the Steward orders no work while the Charter saves.', 'src/sim/forge.js'); }
  // the forward camp keeps the Company: never home for being out a while
  { const g = await guildWith({}); g.realm.camp = {id: 'camp:saltmere', place: 'saltmere', at: 0}; CO.fixCompany(g).since = 9;
    const N = CO.stewardNext(g, 'camp:saltmere', true); if (N && N.place === 'hall' && /out a while/.test(N.why || '')) err('At the forward camp the Steward sends the Company home for being out a while.', 'src/sim/company.js'); }
  // CHANGE DESTINATION: turns where it stands
  { const g = await guildWith({}); const P = CO.pathBetween('hall', 'saltmere', g); if (!P || P.length < 2) out.push(setupFail(NAME, 'No road from the hall to Saltmere to turn on.', 'src/sim/trip.js'));
    else { const legs = (P.legs || []).map(L => Object.assign({}, L, {mode: 'foot'})); g.realm.trip = {phase: 'out', kind: 'move', from: 'hall', dest: 'saltmere', party: g.company.members.slice(), carry: [], start: 0, end: 20*RL.HOUR, path: P, legs: legs.length ? legs : null, events: [], mods: {}}; g.clock = 10*RL.HOUR;
      const r = TR.changeDest(g, 'town'); const T = g.realm.trip;
      if (r !== 'ok') err(`CHANGE DESTINATION on the road did not turn the Company (${r}).`, 'src/sim/trip.js');
      else { if (T.dest !== 'town' || T.start !== g.clock) err('CHANGE DESTINATION did not set out for the new place from now.', 'src/sim/trip.js');
        const a = T.path[0], b = P[0]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1) err('CHANGE DESTINATION started back at the hall, not where the Company stood.', 'src/sim/trip.js'); } }
    const gd = await guildWith({}); gd.realm.trip = {phase: 'delve', kind: 'contract', site: 'palewatch', party: gd.company.members.slice(), events: [], mods: {}}; if (TR.changeDest(gd, 'town') === 'ok') err('CHANGE DESTINATION turned the Company inside a dungeon.', 'src/sim/trip.js'); }
  // NEXT STOP on the road turns the Company at once, never on to the old place first (iq-m5-407, the user, 14 Dec)
  { const g = await guildWith({}); const P = CO.pathBetween('hall', 'saltmere', g);
    if (P && P.length > 1){ const legs = (P.legs || []).map(L => Object.assign({}, L, {mode: 'foot'})); g.realm.trip = {phase: 'out', kind: 'move', from: 'hall', dest: 'saltmere', party: g.company.members.slice(), carry: [], start: 0, end: 20*RL.HOUR, path: P, legs: legs.length ? legs : null, events: [], mods: {}}; g.clock = 10*RL.HOUR;
      const r = TR.pickNow(g, 'town'), T = g.realm.trip;
      if (r !== 'ok' || T.dest !== 'town' || T.start !== g.clock) err(`A NEXT STOP pick on the road did not turn the Company at once (${r}, heading for ${T.dest}).`, 'src/sim/trip.js');
      const g2 = await guildWith({}); g2.realm.trip = Object.assign({}, g.realm.trip, {dest: 'saltmere', start: 0, end: 20*RL.HOUR, path: P, legs: legs.length ? legs : null}); g2.clock = 10*RL.HOUR; g2.realm.next = {place: 'town', set: g2.clock};
      const w = TR.pickWait(g2); if (w && /once it reaches/.test(w)) err(`NEXT STOP still says the Company goes after reaching the old place: "${w}".`, 'src/sim/trip.js'); } }
  // a cleared Rift gone at once; the lodge's beds
  { const s = src('src/sim/rifts.js'); if (!/s\.rift\.paid = true; s\.gone = /.test(s)) err('A cleared Rift is not gone at once.', 'src/sim/rifts.js'); }
  for (const n of [4, 12]){ const g = await guildWith({}); g.rooms = {great: 3, barracks: 3, tavern: 3, forge: 2, infirmary: 2, archive: 2, vault: 2}; const hh = g.realm.household || (g.realm.household = {}); hh.list = Array.from({length: n}, (_, i) => ({id: i, role: 'porter', name: 'P' + i}));
    const d = HG.buildHall(g), L = d.rooms && d.rooms.lodge, P = (d.d && d.d.props) || [];
    if (!L || L.state !== 'built'){ out.push(setupFail(NAME, 'The household lodge is not raised in the test guild.', 'src/sim/hallgrid.js')); continue; }
    const beds = P.filter(p => p.type === 'f_bunk' && p.x >= L.x && p.x < L.x + L.w && p.y >= L.y && p.y < L.y + L.h).length;
    if (beds < Math.min(8, n)) err(`A household of ${n} has ${beds} beds in the lodge.`, 'src/sim/hallgrid.js'); }
  return out;
}

/* resources first (the user, 21 Nov): whenever the founders and others both want a limited thing, a founder never waits
   behind one outside the Company, and seats 5 and 6 never behind the rest; amounts never change, only the order */
export async function served(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/served.js'));
  const SV = await imp('src/sim/served.js'), SK = await imp('src/sim/skills.js'), RNG = await imp('src/sim/rng.js'), WI = await imp('src/sim/wishes.js'), CA = await imp('src/sim/care.js'), GF = await imp('src/sim/gearfirst.js');
  const mk = async () => { const g = await guildWith({lv: 30, hands: 6}); g.heroes.Hand0.cls = 'ranger'; g.heroes.Hand0.lv = 60; g.heroes.Seat5 = {cls: 'ranger', lv: 50, acumen: .6, traits: [], gear: {}, duty: 'party', perks: [], xp: 0}; g.company.members.push('Seat5'); return g; };
  { const g = await mk(); if (SV.servedTier(g, 'Wren') !== 0 || SV.servedTier(g, 'Seat5') !== 1 || SV.servedTier(g, 'Hand0') !== 2) err('The order of service is not founders, then seats 5 and 6, then the rest.');
    const o = GF.gearOrder(g); if (o.indexOf('Seat5') > o.indexOf('Hand0') || o.indexOf('Wren') > o.indexOf('Seat5')) err('The gear order puts the rest before seats 5 and 6, or them before a founder.', 'src/sim/gearfirst.js'); }
  // a skill book of the ranger's: Wren (a founder) before Seat5 (seat 5) before Hand0 (higher in level, outside the Company)
  { const g = await mk(); const r = SK.gainBook(g, RNG.rng(11), 'a test', 'ranger'); if (r && r.who !== 'Wren') err(`A ranger's skill book went to ${r.who} before Wren, a founder.`, 'src/sim/skills.js');
    const g2 = await mk(); delete g2.heroes.Wren; g2.company.members = g2.company.members.filter(n => n !== 'Wren'); const r2 = SK.gainBook(g2, RNG.rng(11), 'a test', 'ranger'); if (r2 && r2.who !== 'Seat5') err(`A ranger's skill book went to ${r2.who} before seat 5.`, 'src/sim/skills.js'); }
  // the Steward's wish: a founder's newer wish before an older one outside the Company
  { const g = await mk(); g.realm.rank = 'C'; const L = WI.fixWishes(g); L.push({id: 'Hand0:1', hero: 'Hand0', kind: Object.keys(WI.WISHES)[0], day: 1, until: 999, cost: 10, state: 'open'}, {id: 'Brann:5', hero: 'Brann', kind: Object.keys(WI.WISHES)[0], day: 5, until: 999, cost: 10, state: 'open'});
    const w = WI.openWishes(g).sort((a, b) => SV.servedTier(g, a.hero) - SV.servedTier(g, b.hero) || a.day - b.day)[0]; if (w.hero !== 'Brann') err('The Steward would grant a wish outside the Company before a founder\'s.', 'src/sim/wishes.js');
    const src0 = src('src/sim/wishes.js'); if ((src0.match(/servedTier\(g, a\.hero\)/g) || []).length < 2) err('The Steward\'s wishes are not taken in the order of service.', 'src/sim/wishes.js'); }
  // one field dressing, two wounded with the Company: the founder first
  { const g = await mk(); g.realm.trip = {phase: 'home', place: 'town', party: ['Seat5', 'Brann', 'Wren', 'Odrin', 'Brynja'], carry: [], events: [], mods: {}}; const K = CA.fixCare(g); K.dress = 1; K.draught = 0;
    for (const n of ['Seat5', 'Brann']) g.heroes[n].injuredUntil = (g.clock || 0) + 20*75; CA.careHour(g);
    if (!(g.heroes.Brann.care && g.heroes.Brann.care.dressed) || (g.heroes.Seat5.care && g.heroes.Seat5.care.dressed)) err('The only field dressing went to seat 5 before Brann, a founder.', 'src/sim/care.js'); }
  // the rest read in the order of service (static: forge work and gems, commissions, scar care, the shop, tomes, trainers)
  { const need = [['src/sim/forge.js', /rank\.get\(a\.n\)/, 'forge work'], ['src/sim/forge.js', /servedTier\(g, n\)/, 'commissions'], ['src/sim/town.js', /byServed\(g, Object\.keys\(g\.heroes\)\)/, 'scar care'], ['src/sim/town.js', /servedEntries\(g\)\)\{ if \(!canUse/, 'the Steward\'s shopping'],
      ['src/sim/skills.js', /servedTier\(g, a\[0\]\) - servedTier\(g, b\[0\]\) \|\| \(b\[1\]\.lv \|\| 1\) - \(a\[1\]\.lv \|\| 1\)\)\[0\]/, 'mastery tomes'], ['src/sim/trainers.js', /servedEntries\(g\)/, 'trainers\' lessons'], ['src/sim/care.js', /byServed\(g, withCo\(g\)\)/, 'care supplies']];
    for (const [f, re, what] of need) if (!re.test(src(f))) err(`${what} is not handed out in the order of service.`, f); }
  return out; }

if (import.meta.url === 'file://' + process.argv[1]){ for (const k of (process.argv[2] || 'night,gear,guild,served').split(',')){ const r = await ({night, gear, guild, served})[k](); for (const f of r) console.log(k, f.sev, f.text); } }
