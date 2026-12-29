// Quest dungeons (iq-m5-058) played on real contracts: each kind at a site of each grade, at-level parties with the
// monster builder's rosters as real contracts have them. Reports how often the quest's aim is met, the escort or captive
// hurt or downed, the time and the win rate (against the same floors without a quest).
// Usage: node tools/questtest.mjs [runs per kind and grade] [grades e.g. 1,3,5] [kinds e.g. rescue,escort] [VERBOSE=1 prints a chronicle]
import { newRun, step } from '../src/sim/run.js';
import { directorRoster, championSpec, fixMonsters, siteBosses } from '../src/sim/monsters.js';
import { SITES, GRADES } from '../src/sim/realm.js';
import { placeWhere } from '../src/sim/puzzles.js';
import { lairBoss } from '../src/sim/questdungeons.js';
import { grandOf } from '../src/sim/trip.js';      // the grand dungeons (iq-m5-126)
const n = +(process.argv[2] || 8), grades = (process.argv[3] || '1,2,3,4,5,6,7,8').split(',').map(Number), kinds = (process.argv[4] || 'none,lair,rescue,escort,relic').split(',');
const SPEC = {
  lair: {kind: 'lair', title: 'Test', boss: {name: 'The Toll-Taker', fam: 'undead', say: 'A coin for the king.'}},
  rescue: {kind: 'rescue', title: 'Test', npc: {name: 'Tam Hollis', role: 'the woodcutter\'s brother', look: 'tf_man_b', cell: 'cage', hp: .6}},
  escort: {kind: 'escort', title: 'Test', npc: {name: 'Father Anselm', role: 'the priest of Fenwick', look: 'tf_priest', does: 'bless', hp: 1}},
  relic: {kind: 'relic', title: 'Test', relic: {name: 'the bones of Saint Orra'}, thieves: 'Grave-robbers in the Cult\'s pay'}};
export function questRun(site, kind, s, opts){
  const G = GRADES[site.grade], gr = site.grade;
  const party = [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']].map(([name, cls]) => ({name, cls, lv: site.level}));
  const lts = Array.from({length: G.floors}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller'), bosses = siteBosses(site, lts.slice(0, G.floors - 1));
  const quest = kind === 'none' ? null : Object.assign({id: 1, way: 'a stair behind a sealed niche'}, SPEC[kind]);
  if (quest && kind === 'lair'){ const sp = lairBoss(site, {src: 'test' + s, boss: quest.boss}); if (sp) bosses.final = sp; }
  const g = {contracts: s}; fixMonsters(g); const ros = directorRoster(g, kind === 'relic' ? Object.assign({}, site, {family: 'cultist'}) : site, s*31 + gr);
  const o = Object.assign({seed: s*7919 + gr, level: site.level, grade: gr, floors: G.floors, finalBoss: bosses.final ? bosses.final.kind : G.final, deathmark: G.deathmark, lts, party,
    monsters: {list: ros.list, champ: championSpec(g, ros)}, bosses, where: placeWhere(site), site: site.id, name: site.name, quest, grand: grandOf(site)}, opts || {}), run = newRun(o); run.ropts = o; return run;      // (a great place is grand, iq-m5-126)
}
if (import.meta.url === 'file://' + process.argv[1]){
  for (const gr of grades){
    const site = SITES.filter(q => q.grade === gr && !q.dyn)[1] || SITES.find(q => q.grade === gr);
    for (const kind of kinds){
      let won = 0, done = 0, hurt = 0, down = 0, t = 0, stuck = 0, missed = 0;
      for (let s = 1; s <= n; s++){
        const run = questRun(site, kind, s);
        while (!run.result && run.t < 12000) step(run);
        if (!run.result){ stuck++; continue; }
        const Q = run.result.quest || {}; if (run.result.won) won++; if (Q.done) done++; if (Q.hurt) hurt++; if (Q.down) down++; if (Q.missed) missed++; t += run.t;
        if (process.env.VERBOSE && s === 1) console.log(run.log.map(l => '  ' + l.text).join('\n'));
      }
      console.log(`grade ${gr} ${kind.padEnd(6)} won ${won}/${n}  aim met ${kind === 'none' ? '-' : done + '/' + n}  hurt ${hurt}  down ${down}  missed ${missed}  stuck ${stuck}  ${(t/n/60).toFixed(1)} min`);
    }
  }
}
