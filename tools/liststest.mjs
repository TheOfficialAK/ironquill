// The King's Lists for every calling (round 6: "every class in the Lists after the balance pass", iq-m5-060). A hero of
// each calling fights bouts at several levels, through the game's own sim/placescenes.js listsBout: the odds the heralds
// give (the same for every calling), how often the hero wins, whether the bout shown on the combat engine ended the way
// the dice said (it must), its length, how hurt the hero ends and the wounds (hours, never grave).
// Usage: node tools/liststest.mjs [bouts=24] [levels=20,45,70,90]
import { newGuild } from '../src/sim/guild.js';
import { listsBout, listsTable, woundOf } from '../src/sim/placescenes.js';
const n = +(process.argv[2] || 24), levels = (process.argv[3] || '20,45,70,90').split(',').map(Number);
const CLS = ['knight', 'ranger', 'mage', 'cleric'];
const tot = {}; let miss = 0, worst = 0;
for (const lv of levels){ const line = [];
  for (const cls of CLS){ let won = 0, odds = 0, t = 0, hp = 0, wound = 0, k = 0;
    for (let s = 1; s <= n; s++){
      const g = newGuild(); g.realm.seed = 7000 + s*97 + lv; const name = 'Tester';
      g.heroes[name] = {cls, lv, gear: {}, traits: [], perks: []};
      listsTable(g); const rec = listsBout(g, null, 'highmoor', 24*(40 + s*3) + 10, name); if (!rec) continue; k++;
      const R = rec.res, w = !!R.duelWon, said = rec.dice; odds += rec.odds; won += w ? 1 : 0; t += rec.time || 0;
      if (said != null && said !== w) miss++;
      hp += R.hp[name] == null ? 1 : R.hp[name]; const wd = woundOf(R, name); wound += wd; worst = Math.max(worst, wd); }
    const T = tot[cls] = tot[cls] || {won: 0, n: 0, odds: 0}; T.won += won; T.n += k; T.odds += odds;
    line.push(`${cls} won ${won}/${k} (odds ${(odds/k).toFixed(2)}), ${(t/k).toFixed(0)} s, hp ${(hp/k).toFixed(2)}, wounds ${(wound/k).toFixed(1)} h`); }
  console.log(`level ${lv}: ` + line.join('  |  ')); }
console.log('all: ' + Object.entries(tot).map(([c, T]) => `${c} ${Math.round(100*T.won/T.n)}% (odds ${Math.round(100*T.odds/T.n)}%)`).join(', ') + `; shown bouts that did not end as the dice said: ${miss}; the longest wound ${worst} h`);
