/* Raiders in force (iq-m5-344, 11A), measured: a rival of a given roll raids a guild of a given roll at the same level;
   how many ride, how many defend, and how often the hall holds, with RAID_FORCE on (now) and off (the rule before).
   node tools/raidforce344.mjs [seeds]   (DL=6: the raiders six levels above) */
import { newGuild } from '../src/sim/guild.js';
import { raidDefenders, homeAdvantage, hallTre, vaultTier, wardensAt, warbandSize, fixVault, RAID_FORCE } from '../src/sim/vault.js';
import { raidNeed } from '../src/sim/defence.js';
import { resolveRaid } from '../src/sim/run.js';
import { guildLevel } from '../src/sim/hall.js';
import { starterKit } from '../src/sim/items.js';
import { rng, hashSeed } from '../src/sim/rng.js';

const DL = +(process.env.DL || 0), SEEDS = +(process.argv[2] || 12), CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue', 'berserker', 'warlock', 'bard'];
const clone = o => JSON.parse(JSON.stringify(o));
function guild(n, lv, s){ const g = newGuild(); g.realm.seed = hashSeed('rf', s) >>> 0; fixVault(g); g.rooms.vault = 2; g.rooms.barracks = 5; g.realm.rank = 'B';
  const r = rng(hashSeed('rfk', s)); const names = Object.keys(g.heroes);
  for (let i = names.length; i < n; i++) g.heroes['Hero' + i] = {cls: CLS[i % CLS.length], lv, xp: 0, perks: [], acumen: .6, traits: ['brave'], gear: {}, mood: 0, duty: 'party'};
  for (const h of Object.values(g.heroes)){ h.lv = lv; h.gear = starterKit(r, h.cls, lv); }
  return g; }
function rival(n, lv){ return {id: 9001, name: 'The Test Guild', alive: true, banner: {cols: ['#a33', '#222']}, heroes: Array.from({length: n}, (_, i) => ({cls: CLS[i % CLS.length], lv, name: 'Raider' + i}))}; }
function measure(ours, theirs, lv, on, out){ RAID_FORCE.on = on; let held = 0, rn = 0, dn = 0;
  for (let s = 1; s <= SEEDS; s++){ const g = guild(ours, lv, s), q = rival(theirs, lv + DL), hr = 22;
    const n = warbandSize(g, q, rng(hashSeed('rfn', s))), raiders = q.heroes.slice(0, n).map(h => ({cls: h.cls, lv: h.lv, name: h.name}));
    const away = Object.keys(g.heroes).slice(0, Math.round(ours*out)), defenders = raidDefenders(g, hr, away, raidNeed(raiders));
    const inputs = {seed: hashSeed('rfr', s, ours, theirs) >>> 0, level: guildLevel(g), rank: g.realm.rank, rooms: {...g.rooms}, hall: hallTre(g), vt: vaultTier(g), defenders, wardens: wardensAt(g, hr, !defenders.length), raiders,
      rival: {id: q.id, name: q.name, cols: q.banner.cols}, scouted: true, potions: 4, charter: clone(g.charter || {}), bonds: {}, home: homeAdvantage(g, q, hr)};
    const run = resolveRaid(inputs); if (run.result.won) held++; rn += n; dn += defenders.length; }
  RAID_FORCE.on = true; return {held, rn: rn/SEEDS, dn: dn/SEEDS}; }
const CASES = [[8, 8, 20], [16, 30, 30], [24, 60, 40], [40, 80, 50], [60, 80, 60], [80, 40, 60]];
console.log('ours  theirs  lv  | before: raiders defenders held | now: raiders defenders held');
for (const out of [0, .5, .75]){ console.log(`with ${Math.round(out*100)}% of the roll away from the hall`);
for (const [o, t, lv] of CASES){ const A = measure(o, t, lv, false, out), B = measure(o, t, lv, true, out);
  console.log(`${String(o).padStart(4)}  ${String(t).padStart(6)}  ${String(lv).padStart(2)}  | ${A.rn.toFixed(1).padStart(5)} ${A.dn.toFixed(1).padStart(5)}  ${A.held}/${SEEDS} | ${B.rn.toFixed(1).padStart(5)} ${B.dn.toFixed(1).padStart(5)}  ${B.held}/${SEEDS}`); } }
