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
import { warchestDay, stewardWarchest } from './warchest.js';      // fortifications, insurance and the war chest (iq-m5-276)
import { fixTreasury, renownRoom, stewardMay, stewardActed, trePrice, trePay } from './treasury.js';
import { worksDay, stewardWorks, rebuildHelpHour, rebuildCallHour } from './works.js';
import { prosperityDay, prosperityHour } from './prosperity.js';      // town works that matter (iq-m5-341)
import { chapterDay, stewardChapter } from './chapter.js';
import { commDay, commHour, stewardCommission } from './forge.js';
import { scarHour, stewardScar } from './town.js';
import { crusadeDay, stewardCrusade } from './cult.js';
import { auctionHour, stewardBids, stewardRelicBid } from './auction.js';
import { gamesHour, stewardGames } from './games.js';
import { hoursFromHall, CAMP_TUNE } from './camps.js';
import { villagesDay, villagesHour, stewardVillage, stewardEndow, fixVillages, villageSpots, VILLAGE_TUNE } from './villages.js';
import { roadsDay, stewardRoads } from './roads.js';
import { monumentsDay, stewardMonuments } from './monuments.js';
import { wingsDay, stewardWings, fixWings, WING_ORDER, WING_TUNE } from './wings.js';
import { estatesDay, stewardEstates, fixEstates, estatePlaces, ESTATE_TUNE } from './estates.js';
import { liveryHour, stewardLivery, DECOR_ORDER, whyNotDecor } from './livery.js';
import { hallStage } from './hallgrid.js';
import { maxTier } from './hall.js';      // a room's top tier, for its finishing touches (iq-m5-341)
import { treOpen } from './treasury.js';
import { trainersHour, stewardTrainer } from './trainers.js';
import { wishesDay, stewardWishes, stewardSmallWish } from './wishes.js';
import { squiresDay, squiresHour, stewardSquires } from './squires.js';
import { scholarsDay, stewardScholars } from './scholars.js';
import { venturesHour, stewardVentures } from './ventures.js';
import { HOUSES, PATRON, patronAct, whyNotPatron, patronOpen, nextHost, fixHouses } from './houses.js';

export function treasuryDay(g){
  if (!g || !g.realm) return; fixTreasury(g); renownRoom(g);
  worksDay(g); prosperityDay(g); chapterDay(g); commDay(g); crusadeDay(g);
  villagesDay(g); roadsDay(g); monumentsDay(g); wingsDay(g); estatesDay(g); wishesDay(g); squiresDay(g); scholarsDay(g); warchestDay(g);      // (the war chest: walls finished, insurance renewed, iq-m5-276)
  const purse = (g.charter || {}).purse || 'Arm';
  if (purse !== 'Arm' && stewardSmallWish(g)) return;      // a hero's small wish, on any Purse (round 6; the larger ones by Arm or your hand)
  if (purse === 'Build'){ stewardWorks(g) || stewardWarchest(g) || stewardChapter(g, p => hoursFromHall(g, p) >= CAMP_TUNE.need) || stewardGames(g)
    || stewardWings(g) || stewardMonuments(g) || stewardRoads(g) || stewardEstates(g) || stewardVillage(g) || stewardLivery(g, maxTier) || stewardEndow(g, buildPending); }
  else if (purse === 'Arm'){ stewardBids(g) || stewardCommission(g, stewardMay, stewardActed) || stewardScar(g, stewardMay, stewardActed)
    || stewardWishes(g) || stewardTrainer(g) || stewardSquires(g) || stewardScholars(g); }
  else if (purse === 'Save') stewardRelicBid(g) || stewardWarchest(g) || stewardCrusade(g, stewardMay, stewardActed) || stewardPatron(g) || stewardVentures(g);      // a relic lot a season for the guild's keeping first (iq-m5-127)
}
export function treasuryHour(g){
  if (!g || !g.realm) return;
  scarHour(g); commHour(g); auctionHour(g); gamesHour(g); rebuildCallHour(g); rebuildHelpHour(g); prosperityHour(g);
  villagesHour(g); liveryHour(g); trainersHour(g); squiresHour(g); venturesHour(g);
}

/* is anything of the Build Purse's big buys still to come (round 6: late Build gold endows the guild's own villages only
   once these are bought): a village to found, a wing to raise, an estate, a piece of decor */
export function buildPending(g){
  if (treOpen(g, 'village') && fixVillages(g).length < VILLAGE_TUNE.max && villageSpots(g).length) return true;
  if (treOpen(g, 'wings') && hallStage(g) >= WING_TUNE.stage && WING_ORDER.some(k => !fixWings(g)[k])) return true;
  if (treOpen(g, 'estates') && Object.keys(fixEstates(g)).length < ESTATE_TUNE.max && estatePlaces(g).length) return true;
  if (treOpen(g, 'livery') && DECOR_ORDER.some(k => !whyNotDecor(g, k) || whyNotDecor(g, k) === 'Not enough gold.')) return true;
  return !treOpen(g, 'village');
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
