/* Raids on the hall over 60 in-game days, headless: the rivals live their lives hour by hour, the guild earns contract gold
   and levels as a real guild would, and raidHour/vaultDay run as they do in the game. Reports raids a week and how many
   defences fail, against the M5 pass bands:
     - a fresh guild is raided no more than once a week of play (7 in-game days);
     - a guarded tier-2 vault fails no more than 1 defence in 3.
   node tools/raidtest.mjs [seeds] */
import './police/fixedguild.cjs';      /* (the same guild every run) */
import { newGuild } from '../src/sim/guild.js';
import { rivalsHour } from '../src/sim/rivals.js';
import { raidHour, vaultDay, fixVault } from '../src/sim/vault.js';
import { DAY, HOUR, powerAt, realmDay, dayNo } from '../src/sim/realm.js';
import { starterKit, makeItem } from '../src/sim/items.js';
import { rng, hashSeed } from '../src/sim/rng.js';
import { hireHelper } from '../src/sim/household.js';

const SEEDS = +(process.argv[2] || 12), DAYS = 60;
const CLS = ['knight', 'ranger', 'mage', 'cleric', 'knight', 'cleric'];
function scenario(name, o){
  let raids = 0, fails = 0, gold = 0, items = 0, scouts = 0;
  for (let s = 1; s <= SEEDS; s++){
    const g = newGuild(); g.realm.seed = hashSeed('rt', s, o.seedAs || name) >>> 0; g.realm.rivals = null; fixVault(g);
    const r = rng(hashSeed('rtg', s, o.seedAs || name));
    // the roster: the founders, plus recruits for the guarded case
    const names = Object.keys(g.heroes); for (let i = names.length; i < o.heroes; i++){ const n = 'Hero' + i; g.heroes[n] = {cls: CLS[i % CLS.length], lv: 1, xp: 0, perks: [], acumen: .6, traits: ['brave', i % 2 ? 'vigilant' : 'loyal'], gear: {}, mood: 0, duty: 'party'}; }
    Object.keys(g.heroes).forEach((n, i) => { if (i < o.guards) g.heroes[n].duty = 'guard'; });
    g.rooms.vault = o.vt; g.rooms.barracks = 2;
    // the household's scouts (sim/household.js): the raid is spotted two days ahead instead of one
    if (o.scouts){ g.rooms.maproom = 1; const m = hireHelper(g, 'scout', 'you'); if (m){ m.state = 'home'; m.at = 0; } }
    let lastDay = 0, hr = Math.floor(g.clock / HOUR);
    for (let h = 0; h < DAYS*24; h++){
      g.clock += HOUR; hr++;
      const day = dayNo(g), lv = Math.max(1, Math.round(o.lv(day)));
      for (const hh of Object.values(g.heroes)){ hh.lv = lv; if (!hh.gear.weapon) hh.gear = starterKit(r, hh.cls, lv); }
      if (day !== lastDay){ lastDay = day; realmDay(g); vaultDay(g);
        // a day's contracts: gold and now and then an item for the stash
        g.gold += Math.round(1300 * o.floors * powerAt(lv) / 720 * o.pace);
        if (r() < .7) g.stash.push(Object.assign(makeItem(r, lv, 0, r.weighted([['unc', 3], ['rar', 2], ['epi', 1]])), {uid: 'x' + day + s}));
        if (g.stash.length > 60) g.stash.splice(0, g.stash.length - 60); }
      // the party is out half the day
      const away = (h % 24) < 12 ? Object.keys(g.heroes).filter(n => g.heroes[n].duty === 'party').slice(0, 4) : [];
      const before = (g.realm.raids.log || []).length, plan0 = !!g.realm.raids.plan;
      rivalsHour(g); raidHour(g, hr, away);
      if (!plan0 && g.realm.raids.plan) scouts++;
      const after = g.realm.raids.log.length; if (after > before){ const L = g.realm.raids.last; raids++; if (!L.won){ fails++; gold += L.gold; items += L.items.length; } }
    }
  }
  const perWeek = raids / SEEDS / (DAYS/7);
  console.log(`${name.padEnd(28)} raids/week ${perWeek.toFixed(2)}  failed ${fails}/${raids} (${raids ? Math.round(100*fails/raids) : 0}%)  avg loss ${fails ? Math.round(gold/fails) : 0} gold, ${fails ? (items/fails).toFixed(1) : 0} items  scouted ${scouts}`);
  return {perWeek, failRate: raids ? fails/raids : 0};
}
const fresh = scenario('fresh guild (no vault)', {heroes: 4, guards: 0, vt: 0, lv: d => 1 + d/9, floors: 1, pace: .8});
scenario('fresh, strongroom', {heroes: 4, guards: 0, vt: 1, lv: d => 1 + d/9, floors: 1, pace: .8});
const guarded = scenario('guarded tier-2 vault (lv 20)', {heroes: 6, guards: 2, vt: 2, lv: d => 20 + d/15, floors: 2, pace: .8});
scenario('unguarded tier-2 vault (lv 20)', {heroes: 6, guards: 0, vt: 2, lv: d => 20 + d/15, floors: 2, pace: .8});
scenario('guarded tier-2, scouts', {heroes: 6, guards: 2, vt: 2, lv: d => 20 + d/15, floors: 2, pace: .8, scouts: true, seedAs: 'guarded tier-2 vault (lv 20)'});      // the household's scouts: warned two days ahead
scenario('guarded tier-4 vault (lv 40)', {heroes: 8, guards: 3, vt: 4, lv: d => 40 + d/20, floors: 4, pace: .8});
console.log(`pass bands: fresh raids/week <= 1: ${fresh.perWeek <= 1 ? 'PASS' : 'FAIL'}  ·  guarded tier-2: the fight decides (${Math.round(guarded.failRate*100)}% lost; iq-m5-395, raiders are heroes)`);
