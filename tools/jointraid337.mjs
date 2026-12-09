/* Several hostile guilds raiding the hall together (iq-m5-337a, the user's P4), measured headless: a guild at rank C with
   its hall, guards and heroes at home at a level, three guilds that count it Rival or Nemesis in its band, and a joint
   raid made to come (JOINT_RAID.p lifted for the measure only), then fought as the game fights it. Prints the raiders'
   share of wins and the takings shared. There is no target share (the user, 26 Nov: the outcome is the fight of the real
   heroes and parties alone): off shifts the raiders' levels against the guild's, to see the fight follow the strength.
   node tools/jointraid337.mjs [seeds] [level] [off] */
import { newGuild } from '../src/sim/guild.js';
import { freshRivals } from '../src/sim/rivals.js';
import { raidHour, fixVault, JOINT_RAID, jointRaidHour } from '../src/sim/vault.js';
import { HOUR, powerAt } from '../src/sim/realm.js';
import { lootKit, makeItem } from '../src/sim/items.js';
import { gradeTop, capRarity } from '../src/sim/realm.js';
import { rng, hashSeed } from '../src/sim/rng.js';

const SEEDS = +(process.argv[2] || 24), LV = +(process.argv[3] || 34), OFF = +(process.argv[4] || 0);
const CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue', 'berserker', 'bard', 'warlock'];
export function measure(seeds, lv, quiet, off){ off = off || 0;
  let raids = 0, lost = 0, gold = 0, guilds = 0, warned = 0, raiders = 0; const p0 = JOINT_RAID.p; JOINT_RAID.p = 1;
  try { for (let s = 1; s <= seeds; s++){
    const g = newGuild(); g.realm.seed = hashSeed('jr337', s) >>> 0; g.realm.rank = 'C'; g.realm.renown = 16000; freshRivals(g.realm); fixVault(g);
    const r = rng(hashSeed('jr337g', s));
    for (let i = Object.keys(g.heroes).length; i < 12; i++) g.heroes['Hero ' + i] = {cls: CLS[i % CLS.length], lv, xp: 0, perks: [], acumen: .6, traits: ['brave'], gear: {}, mood: 0, duty: i < 6 ? 'guard' : 'train'};
    const away = Object.keys(g.heroes).filter((n, i) => i < 4);      // the Company out: eight at home, two on guard
    Object.keys(g.heroes).forEach((n, i) => { if (i >= 4 && i < 8) g.heroes[n].duty = i < 6 ? 'guard' : 'train'; });
    for (const h of Object.values(g.heroes)){ h.lv = lv; h.gear = lootKit(r, h.cls, lv, gradeTop(g.realm.rank), capRarity);      /* (kit as the raiders roll theirs, job 3) */ }
    Object.assign(g.rooms, {vault: 3, barracks: 3, yard: 2, infirmary: 1}); g.gold = Math.round(40000*powerAt(lv)/720);
    for (let k = 0; k < 8; k++) g.stash.push(Object.assign(makeItem(r, lv, 0, 'rar'), {uid: 'jr' + s + k}));
    const L = g.realm.rivals.list.filter(q => q.alive && !q.cult).slice(0, 3);
    for (const q of L){ q.stand = -45 - r.int(0, 20); q.trip = null; for (const h of q.heroes) h.lv = Math.max(1, lv + off + r.int(-3, 3)); }
    for (const q of g.realm.rivals.list) if (!L.includes(q)) q.stand = 30;
    const hr0 = Math.floor(g.clock / HOUR); if (!jointRaidHour(g, hr0, lv, 1)) continue;
    const P = g.realm.raids.plan; if (P.at - g.clock >= 23*HOUR) warned++; guilds += 1 + P.joint.length;
    for (let h = 1; h < 24*6 && !g.realm.raids.last; h++){ g.clock += HOUR; raidHour(g, hr0 + h, away); }
    const out = g.realm.raids.last; if (!out) continue; raids++; raiders += out.raiders || 0; if (!out.won){ lost++; gold += out.gold; } } }
  finally { JOINT_RAID.p = p0; }
  const share = raids ? lost/raids : 0;
  if (!quiet) console.log(`joint raids at level ${lv}${off ? ` (raiders ${off > 0 ? '+' : ''}${off})` : ''}: ${raids} fought, ${guilds} guilds (${raids ? (guilds/raids).toFixed(1) : 0} a raid), ${raids ? (raiders/raids).toFixed(1) : 0} raiders a raid, warned a day ahead ${warned}/${raids}; raiders won ${lost}/${raids} (${Math.round(100*share)}%), takings ${lost ? Math.round(gold/lost) : 0} gold a win`);
  return {raids, lost, share, warned};
}
if (import.meta.url === `file://${process.argv[1]}`) measure(SEEDS, LV, false, OFF);
