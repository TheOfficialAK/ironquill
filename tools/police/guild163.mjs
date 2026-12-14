// The guild growth's G1 (iq-m5-163; signed off 7 Nov, "ok, all as proposed"): the roster and the lodgings in the game's
// rules. The policing's pass (and, until G2, nobody joins past the old barracks' beds but by the player's hand):
//   data  the beds: the barracks through five tiers (8, 12, 16, 20, 24; four before it is built) and the four lodgings by
//         rank (the Bunkhouse at D, Captains' Row at C, the Long Barracks at B, the Garrison Keep at A, its top tier at S);
//         the most a guild can house at each rank (24 at F and E, 48 at D, 60 at C, 80 at B, 98 at A, 100 at S; 40, 52, 72 and 90 before the Bunkhouse's tiers IV and V of 12 Dec) and never
//         past a hundred with every perk; a closed lodging cannot be started or queued; the guild's level read from the
//         old roster, never the crowd; the retainer (half a wage at home outside the Company and the squads, a guard's post pay
//         counted); the squads held to the old barracks' beds until G2, and the raids' defenders too; the tips and the
//         handbook page; the corpus of older saves: every one keeps at least the beds it had
//   sim   guilds played for months: no hero without a bed, the roster never past a hundred, the Steward's hires never
//         below the reserve, a few a week at most by the Purse, the squads never more than today's cap
import { F } from './lib.mjs';
import { setupFail } from './honest.mjs';      /* a check that cannot set up its case fails (iq-m5-213) */
import fs from 'fs';
import zlib from 'zlib';
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', 'beds (iq-m5-163)', t, w || 'src/sim/hall.js'));
  const G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), ST = await imp('src/sim/steward.js'), SQ = await imp('src/sim/squads.js'), V = await imp('src/sim/vault.js'), SV = await imp('src/sim/save.js');
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!same(H.BEDS.barracks, [4, 8, 12, 16, 20, 24]) || H.maxTier('barracks') !== 5) err(`The barracks' beds are ${H.BEDS.barracks} over ${H.maxTier('barracks')} tiers, not 4 and then 8, 12, 16, 20, 24 over five.`);
  const WANT = {bunkhouse: ['D', [0, 8, 12, 16, 20, 24]], captains: ['C', [0, 4, 8, 12]], longbarracks: ['B', [0, 10, 15, 20]], keep: ['A', [0, 10, 18, 28]], dormer: ['D', [0, 12, 18, 24, 30, 36]]};      // (the Bunkhouse's tiers IV and V, 12 Dec, the player: "can we increase the beds"; the Dormer House, 12 Dec: "i meant reach to get MORE beds easier")
  for (const [id, [rk, beds]] of Object.entries(WANT)){ const R = H.ROOMS[id];
    if (!R || !R.lodging || R.rank !== rk || !same(H.BEDS[id], beds) || H.maxTier(id) !== beds.length - 1) err(`The lodging ${id} is not as signed off (rank ${rk}, beds ${beds.slice(1).join(', ')}).`); }
  if (H.tierRank('keep', 3) !== 'S') err('The Garrison Keep\'s top tier does not wait for rank S.');
  for (const id of Object.keys(H.BEDS)) if (H.ROOMS[id].cost.length !== H.BEDS[id].length - 1) err(`${id}: its costs and its beds do not have the same tiers.`);
  // the most beds open at each rank
  const TOP = {F: 24, E: 24, D: 72, C: 90, B: 100, A: 100, S: 100};      // (12 Dec: the Bunkhouse's tiers IV and V, and the Dormer House's 36 from rank D, its tiers IV at C and V at B)
  for (const [rk, want] of Object.entries(TOP)){ const g = G.newGuild(); g.realm.rank = rk; g.rank = rk;
    for (const id of Object.keys(H.BEDS)){ let t = 0; while (t < H.maxTier(id) && H.tierOpen(g, id, t + 1)) t++; g.rooms[id] = t; }
    g.squads = {list: Array.from({length: 12}, (_, k) => ({id: k + 1, leader: 'Cap' + k, members: ['Cap' + k], record: {}}))};      // (a captain in each of Captains' Row's rooms: an empty one is no bed, the user, 14 Dec: "Captains only")
    if (H.guildBeds(g) !== want) err(`At rank ${rk} the most beds open are ${H.guildBeds(g)}, not ${want}.`);
    if (g.rooms.captains){ const full = H.guildBeds(g); g.squads.list = g.squads.list.slice(0, 1); if (H.guildBeds(g) !== Math.min(H.ROSTER_MAX, full) && full < H.ROSTER_MAX && H.guildBeds(g) >= full) err(`At rank ${rk} Captains' Row's empty rooms are counted as beds (${H.guildBeds(g)}).`, 'src/sim/hall.js'); }
    g.perks.barracks = 6; if (H.guildBeds(g) > H.ROSTER_MAX) err(`Beds past a hundred (${H.guildBeds(g)}) with the barracks' perks.`); }
  // a closed lodging cannot be started or queued
  { const g = G.newGuild(); g.realm.rank = 'E'; g.gold = 1e6; g.materials = {scrap: 999, dust: 999, essence: 999, ember: 999};
    if (H.startProject(g, 'bunkhouse', {}) !== 'rank') err('The Bunkhouse can be started before rank D.');
    if (ST.queueRoom(g, 'keep') !== 'rank') err('The Garrison Keep can be queued before rank A.', 'src/sim/steward.js');
    if (ST.wishList(g).some(w => H.LODGINGS.includes(w.room))) err('The Steward wishes for a lodging its rank has not opened.', 'src/sim/steward.js');
    g.realm.rank = 'A'; g.rooms.keep = 2; if (ST.queueRoom(g, 'keep') !== 'rank' || H.startProject(g, 'keep', {}) !== 'rank') err('The Garrison Keep\'s tier 3 opens before rank S.'); }
  // the guild's level from the Company, never the crowd
  if (!H.HIRE_PAST){ const g = G.newGuild(); const C = Object.keys(g.heroes); for (const n of C) g.heroes[n].lv = 30; g.company = {members: C.slice(), seeded: true};
    for (let k = 0; k < 20; k++) g.heroes['Fresh' + k] = {cls: 'knight', lv: 1, traits: [], gear: {}, duty: 'party', extra: true};
    if (H.guildLevel(g) !== 30) err(`Twenty level 1 recruits past the old beds move the guild's level to ${H.guildLevel(g)} (the old roster is at 30).`);
    const b = {heroes: {A: {lv: 3}, B: {lv: 9}, C: {lv: 5}}}; if (H.guildLevel(b) !== 5) err('A small guild does not read the middle of its roster.'); }
  // the retainer
  { const g = G.newGuild(); const C = Object.keys(g.heroes); for (const n of C) g.heroes[n].lv = 40; g.company = {members: C.slice(), seeded: true}; g.realm.trip = {phase: 'home'};
    g.heroes.Idle = {cls: 'knight', lv: 40, traits: [], gear: {}, duty: 'train'}; g.heroes.Squaddie = {cls: 'cleric', lv: 40, traits: [], gear: {}, duty: 'party'}; g.heroes.Watch = {cls: 'ranger', lv: 40, traits: [], gear: {}, duty: 'guard'};
    g.squads = {list: [{id: 1, members: ['Squaddie'], record: {}}]};
    const W = ST.wagesOf(g), full = ST.heroWage(g.heroes.Idle);
    if (W[C[0]] !== full || W.Squaddie !== full) err('The Company or a squad\'s member is not paid a full wage.', 'src/sim/steward.js');
    if (W.Idle !== Math.round(full*ST.RETAINER)) err(`A hero at home outside a squad draws ${W.Idle}, not half of ${full}.`, 'src/sim/steward.js');
    if (W.Watch !== Math.max(0, Math.round(full*ST.RETAINER) - V.guardWage(g.heroes.Watch))) err('A guard at home is not topped up to the retainer from the post\'s pay.', 'src/sim/steward.js');
    if (!same(ST.onRetainer(g).sort(), ['Idle', 'Watch'])) err(`On the retainer: ${ST.onRetainer(g)} (want Idle and Watch).`, 'src/sim/steward.js'); }
  // the squads and the raids held to the old barracks' beds until G2 and G5 (G2, iq-m5-173, lifts the squads': its own
  // check, tools/police/guild173.mjs; the raids' stay until G5)
  if (!H.HIRE_PAST){ const g = G.newGuild(); g.rooms.barracks = 5; if (SQ.squadCap(g) > 4) err(`The squads' cap is ${SQ.squadCap(g)} with the barracks at tier 5 (today's four, until G2).`, 'src/sim/squads.js');
    if (H.oldBeds(g) !== 10) err('The old beds at the barracks\' top are not 10.');
    for (let k = 0; k < 16; k++) g.heroes['Late' + k] = {cls: 'knight', lv: 5, traits: [], gear: {}, duty: 'party', extra: k >= 6};
    const past = H.pastOldBeds(g); if (past.size !== Object.keys(g.heroes).length - 10 || past.has(Object.keys(g.heroes)[0]) || past.has('Late5')) err('The heroes past the old beds are not the last extras to join.');
    { const o = G.newGuild(); for (let k = 0; k < 8; k++) o.heroes['Old' + k] = {cls: 'knight', lv: 5, traits: [], gear: {}, duty: 'party'}; if (H.pastOldBeds(o).size) err('An older guild past its old beds (no extras marked) has heroes held from the squads.'); }
    }
  else { const g = G.newGuild(); g.rooms.barracks = 5; for (let k = 0; k < 16; k++) g.heroes['Late' + k] = {cls: 'knight', lv: 5, traits: [], gear: {}, duty: 'party'};
    }
  // the save: version 3, and every older save in the corpus keeps its beds
  if (!(SV.SAVE_VER >= 3) || typeof SV.MIGRATIONS[3] !== 'function') err('The save\'s version 3 (the beds) is missing.', 'src/sim/save.js');
  { const root = new URL('../savecorpus/', import.meta.url); let n = 0;
    for (const b of fs.existsSync(root) ? fs.readdirSync(root).sort() : []) for (const f of fs.readdirSync(new URL(b + '/', root)).filter(f => f.endsWith('.json.br'))){
      const S = JSON.parse(zlib.brotliDecompressSync(fs.readFileSync(new URL(`${b}/${f}`, root))).toString('utf8')), raw = S.keys && S.keys['ironquill.guild']; if (!raw) continue;
      const g0 = JSON.parse(raw), was = [4, 6, 8, 10][Math.min(3, (g0.rooms || {}).barracks || 0)] + ((g0.perks || {}).barracks || 0), heroes0 = Object.keys(g0.heroes || {}).length;
      const L = SV.loadGuild(raw, null), g = L.guild; n++;
      if (H.guildBeds(g) < was) err(`${b}/${f}: ${was} beds before, ${H.guildBeds(g)} now.`, 'src/sim/save.js');
      if (((g.rooms || {}).barracks || 0) !== ((g0.rooms || {}).barracks || 0)) err(`${b}/${f}: the barracks' tier changed on loading.`, 'src/sim/save.js');
      if (Object.keys(g.heroes).length !== heroes0) err(`${b}/${f}: a hero was lost on loading.`, 'src/sim/save.js');
      if (!L.from || L.from < 3) { if (g.bedsWere !== was) err(`${b}/${f}: the beds it had (${was}) are not kept beside it.`, 'src/sim/save.js'); } }
    if (!n) out.push(setupFail('beds (iq-m5-163)', 'No saves in the corpus to check the beds on.', 'tools/savecorpus')); }
  // the words: every new term has a tip with a HOW, and the handbook has its page
  { const T = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
    for (const k of ['beds', 'bedsfull', 'lodgings', 'retainer', ...H.LODGINGS.map(id => 'room:' + id)]){ const t = T.tipOf(k); if (!t || !t.what || !t.how) err(`The tip "${k}" is missing or has no HOW.`, 'src/view/tips.js'); }
    if (!HB.HANDBOOK.some(p => p.id === 'lodgings')) err('The handbook has no page for beds, lodgings and the retainer.', 'src/view/handbook.js'); }
  return out; }

export async function sim(o){
  const out = [], err = (t, w) => out.push(F('error', 'beds (iq-m5-163)', t, w || 'src/sim/steward.js')), quick = o && o.quick;
  await imp('src/sim/guild.js'); const { player } = await import('./sim.mjs');
  const H = await imp('src/sim/hall.js'), ST = await imp('src/sim/steward.js'), SQ = await imp('src/sim/squads.js'), Re = await imp('src/sim/realm.js');
  for (const [seed, purse, days] of quick ? [[1631, 'Build', 160]] : [[1631, 'Build', 260], [1637, 'Arm', 220]]){
    const {g, advance} = await player(seed); g.charter.purse = purse; let worst = null, hires = [], last = null, d0 = -1, over = 0;
    while (Re.dayNo(g) < days){ const d = Re.dayNo(g), S = (g.realm || {}).steward || {};
      advance(Re.HOUR);
      const n = Object.keys(g.heroes).length, beds = H.guildBeds(g);
      if (n > beds) over++;
      if (n > H.ROSTER_MAX) err(`Seed ${seed}: ${n} heroes, past a hundred.`, 'src/sim/hall.js');
      if (((g.squads || {}).list || []).length > Math.max(SQ.squadCap(g), ((g.squads || {}).list || []).filter(q => q.trip).length)) err(`Seed ${seed}: more squads than the cap.`, 'src/sim/squads.js');      // (a squad out when a captain left keeps going until it is home)
      const L = (g.realm.steward || {}).lastHire;
      if (L && L !== last && L.day === Re.dayNo(g) && /hired/.test(L.text)){ last = L; hires.push(L.day);
        const slack = 7*Math.max(...Object.values(g.heroes).map(h => ST.heroWage(h))) + 1;
        if (g.gold < ST.reserve(g) - slack) worst = `${Re.dayNo(g)}: gold ${Math.round(g.gold)} against the reserve ${ST.reserve(g)}`; } }
    if (worst) err(`Seed ${seed} (${purse}): the Steward hired below the reserve on day ${worst}.`);
    const wk = {}; for (const d of hires){ const w = Math.floor(d/7); wk[w] = (wk[w] || 0) + 1; }
    const most = Math.max(0, ...Object.values(wk)); if (most > ST.HIRE_WEEK[purse]) err(`Seed ${seed} (${purse}): ${most} hires by the Steward in one week (at most ${ST.HIRE_WEEK[purse]} a week).`);
    if (over > 24) err(`Seed ${seed}: heroes without a bed for ${over} hours.`, 'src/sim/hall.js');
    // until G2 the Steward hires on his own only up to the old barracks' beds (nobody plays these guilds: a tavern hire past
    // them is his)
    if (!ST.HIRE_PAST){ const past = Object.entries(g.heroes).filter(([, h]) => h.extra).map(([n, h]) => `${n} (${(h.came || {}).by || '?'})`); if (past.length) err(`Seed ${seed}: ${past.length} joined past the old barracks' beds on the guild's own before G2: ${past.slice(0, 4).join(', ')}.`); } }
  return out; }
