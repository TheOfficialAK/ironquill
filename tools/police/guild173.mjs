// The guild growth's G2 (iq-m5-173; signed off 7 Nov, "ok, all as proposed"): squads at scale. The policing's pass:
//   data  captains (level 20 and the knack) and the squads' cap by the beds and the captains, never past twenty-three;
//         the guild's level from the Company and the longest-serving hands as many as the old barracks held (the Company
//         and the captains were measured and ran away), never moved by a crowd; the six standing orders, the Steward's by
//         the Charter (every squad on contracts below three squads, a guard while raiders come, the player's order kept);
//         the renown pool (one squad's share among however many earn, guard and train never counted); the squads' purses
//         paying their wages first, the guild only the rest; the G1 holds lifted (no `extra` left after loading any save
//         in the corpus); the Muster board's row and its words, every new term's tip with a HOW and its handbook page
//   sim   guilds with a crowd of seasoned heroes played for weeks: nobody in two squads or in a squad and the Company,
//         every squad past the first few under a captain, the squads within their cap, the orders acted on (a squad set
//         to guard or train never sets out, one following the Company a day behind it), purses never below nothing,
//         squads' renown kept to the pool's share, and the continuity engine's word on every squad member
import { F } from './lib.mjs';
import fs from 'fs';
import zlib from 'zlib';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'squads at scale (iq-m5-173)';

/* a guild with a crowd of seasoned heroes on the Squads job (the founders as the Company) */
function crowd(G, H, n, lv, o){
  const g = G.newGuild(); o = o || {}; g.rooms.barracks = 5; g.rooms.bunkhouse = 3; g.rooms.captains = 3; g.rooms.longbarracks = 3; g.rooms.keep = 3; g.realm.rank = o.rank || 'A'; g.rank = g.realm.rank;
  const C = Object.keys(g.heroes); for (const k of C) g.heroes[k].lv = o.co || lv; g.company = {members: C.slice(), seeded: true};
  const CL = ['knight', 'cleric', 'ranger', 'mage', 'paladin', 'berserker', 'rogue', 'warlock', 'bard'];
  for (let k = 0; k < n; k++) g.heroes['Hand' + String(k).padStart(2, '0')] = {cls: CL[k % CL.length], lv: lv + (k % 5), acumen: .5 + (k % 4)*.06, traits: [['brave', 'loyal'], ['lazy', 'greedy'], ['cheerful', 'curious'], ['vigilant', 'pious']][k % 4], xp: 0, perks: [], gear: {}, mood: 0, duty: 'party', hired: 1, came: {by: 'tavern', at: 0}};
  g.rooms.maproom = 3; for (const id of Object.keys(g.realm.sites || {})) g.realm.sites[id].state = 'charted';      // (every site charted, so the squads have contracts to choose)
  return g; }

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/squads.js'));
  const G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), ST = await imp('src/sim/steward.js'), SQ = await imp('src/sim/squads.js'), MU = await imp('src/sim/muster.js'), SV = await imp('src/sim/save.js'), Re = await imp('src/sim/realm.js');
  if (!H.HIRE_PAST) err('The hold on the beds past the old barracks\' is still on (sim/hall.js HIRE_PAST).', 'src/sim/hall.js');
  // captains
  { const h = (lv, ac, tr) => ({lv, acumen: ac, traits: tr || []});
    if (MU.canCaptain(h(19, .8))) err('A hero under level 20 can captain a squad.', 'src/sim/muster.js');
    if (!MU.canCaptain(h(20, .6, ['brave']))) err('A sharp, brave hero of level 20 cannot captain a squad.', 'src/sim/muster.js');
    if (MU.canCaptain(h(40, .56, ['lazy', 'greedy']))) err('A lazy, greedy hero has the knack for leading.', 'src/sim/muster.js'); }
  // the squads' cap: today's with no captains, by the beds and the captains past it, never past twenty-three
  { const g = G.newGuild(); g.rooms.barracks = 3; if (SQ.squadCap(g) !== 4) err(`With no captains and the barracks at tier 3 the squads' cap is ${SQ.squadCap(g)}, not today's 4.`);
    const c = crowd(G, H, 94, 30); if (SQ.squadCap(c) > MU.SQUAD_MAX) err(`The squads' cap is ${SQ.squadCap(c)}, past ${MU.SQUAD_MAX}.`);
    if (SQ.squadCap(c) < 20) err(`A hundred heroes with captains enough run only ${SQ.squadCap(c)} squads (about twenty-three signed off).`);
    const s = crowd(G, H, 40, 30); s.rooms = {barracks: 5}; if (SQ.squadCap(s) > Math.max(SQ.oldCap(s), Math.floor(H.guildBeds(s)/4))) err(`The squads' cap (${SQ.squadCap(s)}) is past what the beds allow (${Math.floor(H.guildBeds(s)/4)}).`); }
  // forming: past the first few, every squad under a captain; nobody in two squads
  { const g = crowd(G, H, 60, 24); g.realm.seed = 99; g.clock = Re.HOUR*30; SQ.squadsHour(g, {});
    const L = g.squads.list.slice().sort((a, b) => a.id - b.id), seen = new Set();
    if (L.length < 10) err(`Sixty seasoned heroes formed only ${L.length} squads.`);
    L.forEach((q, i) => { if (i >= SQ.oldCap(g) && !MU.canCaptain(g.heroes[q.leader])) err(`${q.name}, past the first ${SQ.oldCap(g)}, is led by ${q.leader}, no captain.`);
      for (const n of q.members){ if (seen.has(n)) err(`${n} is in two squads.`); seen.add(n); if (g.company.members.includes(n)) err(`${n} is in a squad and the Company.`); } });
    // the guild's level: the middle of the Company and the longest-serving hands, as many as the old barracks held
    // (sim/hall.js guildLevel; the Company and the captains were measured and ran away): a crowd never moves it
    { const lv0 = H.guildLevel(g); for (let k = 0; k < 40; k++) g.heroes['Green' + k] = {cls: 'knight', lv: 1, traits: [], gear: {}, duty: 'train'};
      if (H.guildLevel(g) !== lv0) err(`Forty green recruits moved the guild's level from ${lv0} to ${H.guildLevel(g)}.`, 'src/sim/hall.js');
      for (let k = 0; k < 40; k++) delete g.heroes['Green' + k];
      const b = G.newGuild(); b.heroes = {A: {lv: 3}, B: {lv: 9}, C: {lv: 5}}; b.company = {members: []}; if (H.guildLevel(b) !== 5) err('A guild within the old beds does not read the middle of its whole roster.', 'src/sim/hall.js'); }
    // the Steward's orders
    SQ.stewardOrders(g); const ord = L.map(q => MU.orderOf(q));
    if (!ord.every(o => MU.ORDERS[o])) err('A squad\'s order is none of the six.', 'src/sim/muster.js');
    if (ord.filter(o => o === 'guard').length) err('The Steward set a squad to guard the hall with no threat to it.');
    g.realm.raids = Object.assign(g.realm.raids || {}, {plan: {by: 1, name: 'x', at: g.clock + Re.DAY}}); SQ.stewardOrders(g);
    if (L.some(q => MU.orderOf(q) === 'guard')) err(`Scouts are watching and the Steward's standing orders set a squad to guard the hall: only his raid call holds squads home (iq-m5-407; ${L.map(q => MU.orderOf(q)).join(', ')}).`, 'src/sim/squads.js');
    g.realm.raids.plan = null;
    MU.setOrder(g, L[0].id, 'train'); SQ.stewardOrders(g); if (MU.orderOf(L[0]) !== 'train' || !MU.orderByYou(L[0])) err('The Steward overrode the player\'s order.');
    MU.setOrder(g, L[0].id, null); if (MU.orderByYou(L[0])) err('Leaving an order to the Steward kept the player\'s.', 'src/sim/muster.js');
    // the pool: one squad's share among those earning; guard and train never counted
    const e = MU.earners(g); if (Math.abs(MU.poolK(g) - Math.min(1, MU.POOL.squads/Math.max(1, e))) > 1e-9) err('The pool\'s share is not one share among the squads earning.', 'src/sim/muster.js');
    for (const q of L) q.order = 'guard'; if (MU.earners(g) !== 0 || MU.poolK(g) !== 1) err('Squads guarding the hall count as earning the pool\'s share.', 'src/sim/muster.js');
    for (const q of L) q.order = null;
    if (MU.POOL.squads > 2) err(`The pool brings ${MU.POOL.squads} squads' shares: many squads must bring about what one or two did.`, 'src/sim/muster.js');
    // purses pay first, the guild the rest
    const q = L[0]; q.purse = 1e6; const due = ST.wagesOf(g), P = ST.squadPays(g, due), sq = q.members.reduce((a, n) => a + (due[n] || 0), 0);
    if (q.members.some(n => (P[n] || 0) !== (due[n] || 0))) err('A squad with a full purse does not pay its own wages.', 'src/sim/steward.js');
    const before = ST.guildWagesDue(g); q.purse = 0; if (ST.guildWagesDue(g) - before !== sq) err('An empty purse does not leave its wages to the guild.', 'src/sim/steward.js');
    q.purse = 1e6; g.contracts = 3; g.gold = 1e7; const gold0 = g.gold, p0 = q.purse; ST.stewardDay(g);
    if (q.purse > p0 - sq + 1) err('The day\'s wages were not taken from the squad\'s purse.', 'src/sim/steward.js');
    if (q.purse > MU.PURSE.days*q.members.reduce((a, n) => a + ST.heroWage(g.heroes[n]), 0) + 1) err('A squad\'s purse holds more than a month of its wages.', 'src/sim/steward.js');
    void gold0;
    // the words on the board
    const MS = MU, { lineFaults } = await import('./sim.mjs');
    for (const z of L){ for (const t of [MS.leadLine(g, z), MS.orderLine(z), MS.purseLine(g, z)]){ const f = lineFaults(t); if (f.length || /\bthe The\b|undefined/.test(t)) err(`The Muster board says "${t}": ${f.join(', ') || 'a slip'}.`, 'src/view/mustersheet.js'); } } }
  // the G2 follow-up (iq-m5-201, the user's answer of 8 Nov): a bed past the old barracks' waits for the Company's next
  // piece as well as the reserve and the next room; the lodgings kept at a lower rate; the Steward's forge work for the
  // Company and the longest-serving hands only
  { const ST = await imp('src/sim/steward.js'), FO = await imp('src/sim/forge.js'), g = crowd(G, H, 40, 30);
    if (!(ST.gearFund(g) > 0)) err('The Company\'s next piece is not kept back before a bed past the old barracks\' (gearFund).', 'src/sim/steward.js');
    if (!(ST.LODGE_UPKEEP > 0 && ST.LODGE_UPKEEP < 1)) err(`The lodgings' upkeep rate is ${ST.LODGE_UPKEEP}, not lowered.`, 'src/sim/steward.js');
    g.rooms.forge = 3; g.charter.purse = 'Arm'; g.duties = g.duties || {}; for (const n of Object.keys(g.heroes).slice(4, 6)) g.heroes[n].duty = 'smith'; g.gold = 1e7; g.gems = []; g.materials = {scrap: 999, dust: 999, essence: 999, ember: 999}; (await imp('src/sim/ledger.js')).earn(g, 300000, 'contracts');      /* (a week's income: the forge's ceiling is a third of it, iq-m5-324b) */
    const IT = (k) => ({uid: 'x' + k, name: 'Test blade', slot: 'weapon', rar: 'rar', power: 60, lv: 30, affixes: [], sockets: []});
    let k = 0; for (const h of Object.values(g.heroes)) h.gear = {weapon: IT(k++)};
    FO.stewardForge(g); if (!((g.forge || {}).queue || []).length) err('The forge check set the Steward no work to judge.', 'tools/police/guild173.mjs');
    const core = new Set(H.coreRoster(g)); g.forge.queue = []; for (const [n, h] of Object.entries(g.heroes)){ h.gear.weapon = Object.assign(IT(k++), core.has(n) ? {rar: 'com'} : {}); } FO.stewardForge(g);      // (nothing left to temper in the core: the rest must be let be)
    const owner = fid => Object.entries(g.heroes).find(([, h]) => Object.values(h.gear || {}).some(it => it && it.fid === fid));
    for (const j of (g.forge || {}).queue || []){ if (!j.fid) continue; const o = owner(j.fid); if (o && !core.has(o[0])) err(`The Steward's forge works on ${o[0]}, outside the Company and the longest-serving hands.`, 'src/sim/forge.js'); } }
  // the named monsters meet the squads as the pool's share (iq-m5-209): one squad meets every one that is due, many squads
  // together about what one did; a plain champion is never taken out
  { const n = (k, champ) => { let c = 0; for (let i = 0; i < 4000; i++) if (SQ.squadMonsters({list: [], champ}, i*7919 + 3, k).champ) c++; return c/4000; };
    if (n(1, {named: 1}) !== 1) err('A lone squad does not meet a named monster that is due.');
    const f = n(1/8, {named: 1}); if (f < .08 || f > .18) err(`Eight squads at work meet a named monster that is due in ${(100*f).toFixed(0)}% of their contracts, not about an eighth.`);
    if (n(1/8, {fam: 'beast'}) !== 1) err('A plain champion is taken out of a squad\'s contract.'); }
  // talk for every new feature (11 Nov): the guild growing is talked about at the hall, by mood, by the staff and on the
  // wall; each situation has its opening lines, answers and lines of its own; on a crowd guild the talk finds it; the
  // talk's old beds the hall's own; every line natural (contracted, short, nothing stagey), counted only
  { const GT = await imp('src/sim/growtalk.js'), MO = await imp('src/sim/mood.js'), WA = await imp('src/sim/wall.js'), NT = await imp('tools/police/naturaltalk.mjs'), at = 'src/sim/growtalk.js';
    for (const k of Object.keys(GT.GROW_SETUP)){ if (!MO.SETUP[k]) err(`The mood engine has no "${k}" family for the guild growing.`, 'src/sim/mood.js'); if (!(GT.GROW_ANSWER[k] || []).length) err(`No answers for the guild growing's "${k}".`, at); if (!(GT.GROW_SAY[k] || []).length) err(`No lines of its own for "${k}" at the hall.`, at); }
    for (const k of ['you_grow', 'you_grow_bad', 'you_captain', 'you_squads']) if (!(WA.WALL_CORE[k] || []).length) err(`The wall has nothing for "${k}".`, 'src/sim/wall.js');
    const g = crowd(G, H, 40, 30); if (GT.oldBedsOf(g) !== H.oldBeds(g)) err(`The talk counts ${GT.oldBedsOf(g)} old beds, the hall ${H.oldBeds(g)}.`, at);
    for (const b of [0, 1, 2, 3]){ const g0 = G.newGuild(); g0.rooms.barracks = b; if (GT.oldBedsOf(g0) !== H.oldBeds(g0)) err(`With the barracks at tier ${b} the talk counts ${GT.oldBedsOf(g0)} old beds, the hall ${H.oldBeds(g0)}.`, at); }
    const now = GT.growNow(g); if (!(now.crowd > 0)) err('A guild far past the old beds is not talked of as filling up.', at);
    if (Object.keys(GT.growNow(G.newGuild())).length) err('A new guild is talked of as growing.', at);
    const lines = [...Object.values(GT.GROW_SETUP).flat().map(x => x[1]), ...Object.values(GT.GROW_ANSWER).flat().map(x => x[1]), ...Object.values(GT.GROW_SAY).flat(), ...Object.values(GT.GROW_STAFF).flat()];
    const bad = lines.filter(t => t.length > NT.MAX_LEN || NT.STIFF.test(t) || NT.STAGEY.test(t) || NT.EXPO.test(t) || NT.FEEL.test(t));
    if (bad.length) err(`${bad.length} of the ${lines.length} lines on the guild growing read stiff, stagey or too long for a bubble (counted only).`, at); }
  // the save: version 4 retires the extra mark; no save in the corpus keeps one
  if (!(SV.SAVE_VER >= 4) || typeof SV.MIGRATIONS[4] !== 'function') err('The save\'s version 4 (the hold lifted) is missing.', 'src/sim/save.js');
  { const root = new URL('../savecorpus/', import.meta.url);
    for (const b of fs.existsSync(root) ? fs.readdirSync(root).sort() : []) for (const f of fs.readdirSync(new URL(b + '/', root)).filter(f => f.endsWith('.json.br'))){
      const S = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(new URL(`${b}/${f}`, root))).toString('utf8')), raw = S.keys && S.keys['ironquill.guild']; if (!raw) continue;
      const g = SV.loadGuild(raw, null).guild; if (Object.values(g.heroes || {}).some(h => h.extra)) err(`${b}/${f}: a hero keeps the "extra" mark after loading.`, 'src/sim/save.js');
      SQ.fixSquads(g); for (const q of (g.squads && g.squads.list) || []) if (!(q.purse >= 0)) err(`${b}/${f}: ${q.name} has no purse after loading.`, 'src/sim/squads.js'); } }
  // the words: every new term has a tip with a HOW and the handbook its page; the board has its row
  { const T = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), SH = await imp('src/view/sheets.js');
    for (const k of ['captain', 'muster', 'orders', 'squadPurse', 'renownPool', ...MU.ORDER_KEYS.map(o => 'order:' + o)]){ const t = T.tipOf(k); if (!t || !t.what || !t.how) err(`The tip "${k}" is missing or has no HOW.`, 'src/view/tips.js'); if (HB.pageFor(k) !== 'muster') err(`The tip "${k}" does not lead to the Muster board's handbook page.`, 'src/view/handbook.js'); }
    if (!HB.HANDBOOK.some(p => p.id === 'muster')) err('The handbook has no page for captains, standing orders and the Muster board.', 'src/view/handbook.js');
    const R = SH.SHEETS.muster; if (!R || R.tab !== 'heroes' || !(R.from || []).includes('roster')) err('The Muster board has no row in view/sheets.js reached from HEROES.', 'src/view/sheets.js'); }
  return out; }

export async function sim(o){
  const out = [], err = (t, w) => out.push(F('error', NAME, t, w || 'src/sim/squads.js')), quick = o && o.quick;
  await imp('src/sim/guild.js'); const { player } = await import('./sim.mjs');
  const H = await imp('src/sim/hall.js'), SQ = await imp('src/sim/squads.js'), MU = await imp('src/sim/muster.js'), Re = await imp('src/sim/realm.js'), Ct = await imp('src/sim/continuity.js');
  for (const [seed, purse, care, days] of quick ? [[1731, 'Build', 'Protect', 30]] : [[1731, 'Build', 'Protect', 60], [1737, 'Arm', 'Balanced', 50]]){
    const {g, advance} = await player(seed); g.charter.purse = purse; g.charter.care = care;
    // a guild some way along, with a crowd of seasoned hands on the Squads job (hired at the hall)
    advance(Re.DAY*20); Object.assign(g.rooms, {barracks: 5, bunkhouse: 3, captains: 2}); g.realm.rank = g.realm.rank === 'F' ? 'D' : g.realm.rank; g.gold += 200000;
    const lv = Math.max(8, H.guildLevel(g)), CL = ['knight', 'cleric', 'ranger', 'mage', 'paladin', 'berserker', 'rogue', 'warlock', 'bard'];
    for (let k = 0; k < 24; k++) g.heroes['Muster' + String(k).padStart(2, '0')] = {cls: CL[k % CL.length], lv: lv + 14 + (k % 6), acumen: .52 + (k % 5)*.05, traits: [['brave', 'loyal'], ['cheerful', 'curious'], ['vigilant', 'pious'], ['strong', 'lazy']][k % 4], xp: 0, perks: [], gear: {}, mood: 0, duty: 'party', hired: Re.dayNo(g), came: {by: 'tavern', at: g.clock}};
    let prev = Ct.snapshot(g), most = 0, breaks = 0, guardOut = 0, followEarly = 0, roadsContract = 0, rn = {sq: 0}, firstBreak = null; const T0 = new Map();
    const end = Re.dayNo(g) + days;
    while (Re.dayNo(g) < end){
      const was = new Map(g.squads.list.map(q => [q.id, !!q.trip])), mark = SQ.companyMark(g);
      const rq0 = g.squads.list.reduce((a, q) => a + (q.record.renown || 0) + ((q.quests || {}).renown || 0), 0);
      advance(Re.HOUR);
      const L = g.squads.list.slice().sort((a, b) => a.id - b.id), seen = new Set(); most = Math.max(most, L.length);
      for (const q of L){
        for (const n of q.members){ if (seen.has(n)) err(`Seed ${seed}: ${n} is in two squads.`); seen.add(n); if (g.company.members.includes(n)) err(`Seed ${seed}: ${n} is in a squad and the Company.`); }
        if (!(q.purse >= 0)) err(`Seed ${seed}: ${q.name}'s purse is ${q.purse}.`, 'src/sim/steward.js');
        if (q.trip && !was.get(q.id) && was.has(q.id)){ const o = q.trip.order || 'contracts';
          if (!MU.ORDERS[o].out && !q.trip.hold) guardOut++;   /* (417: riding out to hold a town against a warned Cult raid is the guard's own call, iq-m5-327) */
          if (o === 'follow' && !(q.trip.behind != null && (q.trip.start || 0) >= q.trip.behind + Re.DAY - 1)) followEarly++;
          if (o === 'roads' && !q.trip.sq) roadsContract++;
          T0.set(q.id, o); } }
      L.forEach((q, i) => { if (!q.trip && i >= SQ.oldCap(g) && !MU.canCaptain(g.heroes[q.leader])) err(`Seed ${seed}: ${q.name} is at home past the first squads with no captain (${q.leader}).`); });
      const rq = g.squads.list.reduce((a, q) => a + (q.record.renown || 0) + ((q.quests || {}).renown || 0), 0); rn.sq += Math.max(0, rq - rq0);
      for (const b of Ct.continuity(g, prev)) if (/squad|Muster/.test(b.text) || /^squad/.test(b.k || '')){ breaks++; if (!firstBreak) firstBreak = `${b.k}: ${b.text}`; }
      prev = Ct.snapshot(g); }
    if (most < 6) err(`Seed ${seed}: a crowd of twenty-four seasoned hands formed at most ${most} squads.`);
    if (guardOut) err(`Seed ${seed}: ${guardOut} times a squad set to guard the hall or train set out.`);
    if (followEarly) err(`Seed ${seed}: ${followEarly} times a squad following the Company set out less than a day behind it.`);
    if (process.env.V) console.log(`seed ${seed}: most squads ${most}, a road squad on a contract ${roadsContract} times`);
    if (breaks) err(`Seed ${seed}: ${breaks} continuity breaks for squads (${firstBreak}).`, 'src/sim/continuity.js');
    // the pool: the squads' renown over the weeks stays within about what one squad's quarter share would bring
    { const per = rn.sq/days, top = 3*Math.pow(Math.max(1, Re.gradeOfLevel(lv + 14)), 1.62)*4; if (per > top) err(`Seed ${seed}: the squads brought ${Math.round(per)} renown a day, past the pool's share (about ${Math.round(top)}).`); }
  }
  return out; }
