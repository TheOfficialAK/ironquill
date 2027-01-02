// A contract's options as the game builds them (sim/trip.js contractOpts), for the calibration tools (iq-m5-060): the
// encounter director's roster with its champion, the site's own master and lieutenants, the weather below by the site's
// terrain, the puzzles and sprawl by the site's kind. No guild is needed: a fresh bestiary, Steady, nothing remembered.
import { directorRoster, championSpec, fixMonsters, siteBosses } from '../src/sim/monsters.js';
import { SITES, GRADES } from '../src/sim/realm.js';
import { visitWeather } from '../src/sim/trip.js';
import { placeWhere } from '../src/sim/puzzles.js';
import { grandOf } from '../src/sim/trip.js';      // the grand dungeons (iq-m5-126)
import { rng, hashSeed } from '../src/sim/rng.js';
import { planLadder } from '../src/sim/ladder.js';
import { DUNGEON_GEN } from '../src/sim/dungeon.js';      // the floor builder's version (GEN=1 lays the floors as before the art pass of 11 Dec)
export const gradeSites = gr => SITES.filter(s => s.grade === gr && !s.dyn);
export function realOpts(site, seed, contracts){
  const G = GRADES[site.grade], r = rng(hashSeed(site.id, 'lts', 0)), first = r() < .5 ? 'gravecaller' : 'sentinel';
  const lts = Array.from({length: G.floors}, (_, i) => i % 2 ? (first === 'gravecaller' ? 'sentinel' : 'gravecaller') : first);
  const g = {contracts: contracts || 1}; fixMonsters(g); const ros = directorRoster(g, site, seed);
  const bosses = siteBosses(site, G.floors > 1 ? lts.slice(0, G.floors - 1) : []);
  const grand = process.env.GRAND != null ? +process.env.GRAND : grandOf(site);
  return {gen: process.env.GEN ? +process.env.GEN : DUNGEON_GEN, ground: process.env.GROUND === '0' ? undefined : 1, level: site.level, grade: site.grade, floors: G.floors + (grand >= 2 ? 1 : 0), finalBoss: bosses.final ? bosses.final.kind : G.final, deathmark: G.deathmark, lts, name: site.name, site: site.id,
    monsters: {list: ros.list, champ: championSpec(g, ros)}, weather: visitWeather(null, site, seed), bosses, temperament: 'Steady', remember: 0, where: placeWhere(site), pzAvoid: [], ladder: process.env.NOLAD ? null : planLadder({grade: site.grade, floors: G.floors + (grand >= 2 ? 1 : 0), seed, site: site.id}), grand};      // (the grand dungeons, iq-m5-126; GRAND=0 plays them as before)      // (iq-m5-077: the unlock ladder; NOLAD=1 without it)
}
