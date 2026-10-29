/* The Treasury's clock (iq-m5-045): one daily and one hourly step that move every Treasury item on, called from the
   Steward's day (sim/steward.js stewardDay) and the bases' hour (sim/camps.js basesHour), so the game, time away and
   every harness run them the same way. Each item keeps its own home (sim/treasury.js lists them); this file only calls
   them in order, then lets the Steward make its one Treasury act of the day by the Purse:
     Build: rebuild a burned town, else a town work; a chapter house where the Company stays far from the hall; the Games.
     Arm:   the auction's bids (once a week), a commission from a master, scar care.
     Save:  the crusade fund. */
import { fixTreasury, renownRoom, stewardMay, stewardActed } from './treasury.js';
import { worksDay, stewardWorks } from './works.js';
import { chapterDay, stewardChapter } from './chapter.js';
import { commDay, commHour, stewardCommission } from './forge.js';
import { scarHour, stewardScar } from './town.js';
import { crusadeDay, stewardCrusade } from './cult.js';
import { auctionHour, stewardBids } from './auction.js';
import { gamesHour, stewardGames } from './games.js';
import { hoursFromHall, CAMP_TUNE } from './camps.js';

export function treasuryDay(g){
  if (!g || !g.realm) return; fixTreasury(g); renownRoom(g);
  worksDay(g); chapterDay(g); commDay(g); crusadeDay(g);
  const purse = (g.charter || {}).purse || 'Arm';
  if (purse === 'Build'){ stewardWorks(g) || stewardChapter(g, p => hoursFromHall(g, p) >= CAMP_TUNE.need) || stewardGames(g); }
  else if (purse === 'Arm'){ stewardBids(g) || stewardCommission(g, stewardMay, stewardActed) || stewardScar(g, stewardMay, stewardActed); }
  else if (purse === 'Save') stewardCrusade(g, stewardMay, stewardActed);
}
export function treasuryHour(g){
  if (!g || !g.realm) return;
  scarHour(g); commHour(g); auctionHour(g); gamesHour(g);
}
