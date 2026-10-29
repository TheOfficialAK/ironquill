/* The Treasury's clock (iq-m5-045; Treasury II, iq-m5-046): one daily and one hourly step that move every Treasury item
   on, called from the Steward's day (sim/steward.js stewardDay) and the bases' hour (sim/camps.js basesHour), so the
   game, time away and every harness run them the same way. Each item keeps its own home (sim/treasury.js lists them);
   this file only calls them in order, then lets the Steward make its one Treasury act of the day by the Purse:
     Build: rebuild a burned town, else a town work; a chapter house where the Company stays far from the hall; the Games;
            then Treasury II: a new wing, a statue (or the founders' memorial), the roads, an estate, a village, decor.
     Arm:   the auction's bids (once a week), a commission from a master, scar care; then a hero's wish, a famous
            trainer, a squire, the scholars and cartographers.
     Save:  the crusade fund; then patronage of a sworn house, a trade venture.
   Patronage's pay is here (its home is sim/houses.js, which keeps clear of the Treasury's books). */
import { fixTreasury, renownRoom, stewardMay, stewardActed, trePrice, trePay } from './treasury.js';
import { worksDay, stewardWorks } from './works.js';
import { chapterDay, stewardChapter } from './chapter.js';
import { commDay, commHour, stewardCommission } from './forge.js';
import { scarHour, stewardScar } from './town.js';
import { crusadeDay, stewardCrusade } from './cult.js';
import { auctionHour, stewardBids } from './auction.js';
import { gamesHour, stewardGames } from './games.js';
import { hoursFromHall, CAMP_TUNE } from './camps.js';
import { villagesDay, villagesHour, stewardVillage } from './villages.js';
import { roadsDay, stewardRoads } from './roads.js';
import { monumentsDay, stewardMonuments } from './monuments.js';
import { wingsDay, stewardWings } from './wings.js';
import { estatesDay, stewardEstates } from './estates.js';
import { liveryHour, stewardLivery } from './livery.js';
import { trainersHour, stewardTrainer } from './trainers.js';
import { wishesDay, stewardWishes } from './wishes.js';
import { squiresDay, squiresHour, stewardSquires } from './squires.js';
import { scholarsDay, stewardScholars } from './scholars.js';
import { venturesHour, stewardVentures } from './ventures.js';
import { HOUSES, PATRON, patronAct, whyNotPatron, patronOpen, nextHost, fixHouses } from './houses.js';

export function treasuryDay(g){
  if (!g || !g.realm) return; fixTreasury(g); renownRoom(g);
  worksDay(g); chapterDay(g); commDay(g); crusadeDay(g);
  villagesDay(g); roadsDay(g); monumentsDay(g); wingsDay(g); estatesDay(g); wishesDay(g); squiresDay(g); scholarsDay(g);
  const purse = (g.charter || {}).purse || 'Arm';
  if (purse === 'Build'){ stewardWorks(g) || stewardChapter(g, p => hoursFromHall(g, p) >= CAMP_TUNE.need) || stewardGames(g)
    || stewardWings(g) || stewardMonuments(g) || stewardRoads(g) || stewardEstates(g) || stewardVillage(g) || stewardLivery(g); }
  else if (purse === 'Arm'){ stewardBids(g) || stewardCommission(g, stewardMay, stewardActed) || stewardScar(g, stewardMay, stewardActed)
    || stewardWishes(g) || stewardTrainer(g) || stewardSquires(g) || stewardScholars(g); }
  else if (purse === 'Save') stewardCrusade(g, stewardMay, stewardActed) || stewardPatron(g) || stewardVentures(g);
}
export function treasuryHour(g){
  if (!g || !g.realm) return;
  scarHour(g); commHour(g); auctionHour(g); gamesHour(g);
  villagesHour(g); liveryHour(g); trainersHour(g); squiresHour(g); venturesHour(g);
}

/* ---------------------------------------------------------------- patronage's price and pay (P1; sim/houses.js) */
export const patronCost = (g, act) => trePrice(g, PATRON[act].base, 1, 500);
export const whyNotPatronAct = (g, k, act) => whyNotPatron(g, k, act, patronCost(g, act));
export const doPatron = (g, k, act, by) => patronAct(g, k, act, patronCost(g, act), (G, n, text) => trePay(G, n, 'patron', text), by);
/* the Steward (Save): for each sworn house without its title, the ball it hosts next, else the dowry, else a gift */
export function stewardPatron(g){
  for (const k of Object.keys(HOUSES)){ if (!patronOpen(g, k) || fixHouses(g).titles && fixHouses(g).titles[k] != null) continue;
    const act = ['ball', 'dowry', 'gift'].find(a => !whyNotPatronAct(g, k, a) || whyNotPatronAct(g, k, a) === 'Not enough gold.'); if (!act) continue;
    if (!stewardMay(g, 'patron', patronCost(g, act))) return false; if (doPatron(g, k, act, 'steward')) return false; stewardActed(g); return true; }
  return false;
}
export { nextHost };
