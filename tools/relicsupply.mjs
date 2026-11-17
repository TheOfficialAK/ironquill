// The relics' supply on the long road (round 6, 31 Oct: "ensure there's enough relics to go around so we don't end up
// with no more relics in the travels + the auction"). One guild played with no input for years of game time, as time
// away plays it; every so many days a line: how many relics the guild holds (and its podiums), how many rivals and the
// Cult hold, how many are free in each share (the road's: dungeons, quests and legends; the dealers': the auction),
// the relics found since the last line by each way, and the guild's luck at a new find. For the developer only: the
// game never shows how many remain.
// Usage: node tools/relicsupply.mjs [days=4500] [step=500] [seed=4100] [purse]
import { player } from './police/sim.mjs';
import { RELICS, freeRelics, holders, relicLuck, podiums, relicShare } from '../src/sim/relics.js';

const DAYS = +(process.argv[2] || 4500), STEP = +(process.argv[3] || 500), SEED = +(process.argv[4] || 4100), PURSE = process.argv[5] ? process.argv[5].charAt(0).toUpperCase() + process.argv[5].slice(1).toLowerCase() : null;
const {g, advance, M} = await player(SEED), Re = M.Re;
if (PURSE) g.charter.purse = PURSE;
const ways = {}, lots = {offered: 0, us: 0, rivals: 0, none: 0}; let seenSale = null, last = 0; const counted = new Set();
const tell = () => { const H = holders(g), byR = Object.values(H).filter(v => v !== 'guild' && v !== 'cult').length, cult = Object.values(H).filter(v => v === 'cult').length;
  console.log(`day ${Re.dayNo(g)}: rank ${g.realm.rank}; guild ${(g.relics.owned || []).length} (podiums ${podiums(g)}), rivals ${byR}, Cult ${cult}; free on the road ${freeRelics(g, 'road').length}, free for the dealers ${freeRelics(g, 'block').length}; luck ${relicLuck(g).toFixed(2)}; found by ${Object.entries(ways).map(([k, v]) => `${k} ${v}`).join(', ') || 'nothing yet'}; auction relic lots ${lots.offered} (guild ${lots.us}, rivals ${lots.rivals}, unsold ${lots.none})`); };
while (Re.dayNo(g) < DAYS){ advance(Re.HOUR);
  for (const o of (g.relics.owned || [])) if (!counted.has(o.id + o.day)){ counted.add(o.id + o.day); const w = /auction/i.test(o.from) ? 'auction' : /quest|"|legend/i.test(o.from) ? 'quests and legends' : /last hall/i.test(o.from) ? 'the Rifts' : /squad|brought it out/i.test(o.from) ? 'dungeons' : 'other'; ways[w] = (ways[w] || 0) + 1; }
  const S = g.realm.auction && g.realm.auction.results && g.realm.auction.results.slice(-1)[0];
  if (S && S !== seenSale){ seenSale = S; for (const q of S.lots) if (q.k === 'relic'){ lots.offered++; if (q.winner === 'us') lots.us++; else if (q.winner) lots.rivals++; else lots.none++; } }
  if (Re.dayNo(g) - last >= STEP){ last = Re.dayNo(g); tell(); } }
const shares = {road: 0, block: 0, beast: 0, rift: 0}; for (const id of Object.keys(RELICS)) shares[relicShare(g, id)]++;
console.log(`relics in all ${Object.keys(RELICS).length}: road ${shares.road}, dealers ${shares.block}, the elder beasts' own ${shares.beast} (CG1), the Rifts' own ${shares.rift} (CG2)`);
