// The Long Hunt's balance (round 6, 31 Oct: "a little tougher": a loss now and then, about 1 in 6, and closer fights,
// never a death). The Company rides the hunt many times at each level (four heroes, then three), through the game's own
// sim/placescenes.js huntBegin: how often the beast is brought down, how hurt the Company ends (the mean of each hero's
// health, and the lowest of them), how many go down, and the wounds they come home with (hours, never grave).
// Usage: node tools/hunttest.mjs [runs=24] [levels=10,25,45,70,90]   (SIZES=4,3 for the party sizes)
import { huntBegin, woundOf, PS_TUNE } from '../src/sim/placescenes.js';

const n = +(process.argv[2] || 24), levels = (process.argv[3] || '10,25,45,70,90').split(',').map(Number);
const CAST = [['Brann', 'knight'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'cleric']];
let all = 0, wins = 0, maxAll = 0;
for (const size of (process.env.SIZES || '4,3').split(',').map(Number)) for (const lv of levels){
  const by = {}; for (const b of PS_TUNE.hunt.beasts) by[b] = {n: 0, won: 0, hp: 0, low: 0, down: 0, wound: 0};
  for (let s = 1; s <= n; s++){
    const g = {realm: {seed: 4100 + s*131 + lv}, heroes: {}, charter: null}, names = CAST.slice(0, size).map(([name, cls]) => { g.heroes[name] = {cls, lv, gear: {}, traits: []}; return name; });
    const rec = huntBegin(g, null, 'hrimgard', 24*(30 + s*28) + 9, names), R = rec.res, b = by[rec.beast], ok = !R.lost && R.slain > 0;
    b.n++; b.won += ok ? 1 : 0; const hs = names.map(m => R.hp[m] == null ? 1 : R.hp[m]); b.hp += hs.reduce((a, c) => a + c, 0)/hs.length; b.low += Math.min(...hs); b.down += R.downed.length;
    for (const m of names){ const w = woundOf(R, m); b.wound += w/size; maxAll = Math.max(maxAll, w); }
    all++; wins += ok ? 1 : 0; }
  console.log(`${size} heroes, level ${String(lv).padStart(2)}: ` + Object.entries(by).filter(([, b]) => b.n).map(([k, b]) => `${k} ${b.won}/${b.n} won, hp ${(b.hp/b.n).toFixed(2)} (lowest ${(b.low/b.n).toFixed(2)}), down ${(b.down/b.n).toFixed(1)}, wounds ${(b.wound/b.n).toFixed(1)} h`).join('  |  ')); }
console.log(`all: won ${Math.round(100*wins/all)}% (lost about 1 in ${(all/Math.max(1, all - wins)).toFixed(1)}); the longest wound ${maxAll} h`);
