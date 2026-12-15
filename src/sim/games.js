/* The guild's Games, retired (the menu merges, 15 Dec; the owner: "it's not about odds, it's about equipment and skills").
   The «G» Games (Treasury F1, iq-m5-045) were a festival the guild paid for once a season: a tourney, archery at the butts
   and a melee, each settled by level, gear, calling and a roll of the dice. They are now part of the Guild Tourney
   (sim/tourney.js): its bouts and joust were already fought by the same rules on both sides, and its archery and melee
   (sim/tourneyevents.js) go to the best of the field by their own fighting numbers, no dice. Nothing here can be called
   any more; what an old save holds stays as it was:
   - the Games already held (g.realm.games.held) stay in the save, so the Book of Deeds' laurel deed still counts them,
     and their laurels stay in the trophy hall and their renowned pieces in the stash;
   - Games called and not yet held in an old save are called off once, quietly, and what was paid for them is given back
     (a line in the feed; the Treasury's own tally keeps what it spent, the books show the gold back as Other).
   The exports the rest of the game still reads are kept, each giving what "no Games" means. */
import { whole } from './numfmt.js';
import { earn } from './ledger.js';
import { dayNo } from './realm.js';
import { placeById } from './world.js';
import { TRE_TUNE } from './treasury.js';

export const GAMES = {retired: true};
/* the old events' words (the trophy hall's laurels and the renowned pieces still name them) */
export const EVENTS = [
  {k: 'tourney', name: 'the tourney', laurel: 'Tourney'},
  {k: 'archery', name: 'the archery at the butts', laurel: 'Archery'},
  {k: 'melee', name: 'the melee', laurel: 'Melee'}];
const seasonOf = g => Math.floor((dayNo(g) - 1) / TRE_TUNE.season);
export function fixGames(g){ const R = g.realm; if (!R) return null; const G = R.games || (R.games = {}); if (!Array.isArray(G.held)) G.held = []; if (G.next === undefined) G.next = null; return G; }
export const WHY_NO_GAMES = 'The Games are now the Guild Tourney\'s archery and melee.';
export const gamesPlaces = () => [];
export const whyNotGames = () => WHY_NO_GAMES;
export const hostGames = () => WHY_NO_GAMES;
export const gamesOn = () => false;
/* each hour (sim/treasuryhub.js): Games an old save called and never held are called off, and their cost given back */
export function gamesHour(g){ const G = fixGames(g), N = G && G.next; if (!N) return; G.next = null;
  const back = Math.max(0, Math.round(N.cost || 0)), P = placeById(N.place); if (back) earn(g, back, 'other');
  const F = g.realm.feed; if (F){ F.push({day: dayNo(g), text: `The «G» Games${P ? ` in ${P.name}` : ''} are called off: the Games are now the Guild Tourney's archery and melee.${back ? ` The ${whole(back)} gold paid for them comes back to the coffers.` : ''}`, good: true}); if (F.length > 80) F.splice(0, F.length - 80); } }
export const gamesSceneNow = () => null;
export const stewardGames = () => false;
export const gamesSteer = () => null;
export const lastGames = g => fixGames(g).held.slice(-1)[0] || null;
export { seasonOf as gamesSeason };
