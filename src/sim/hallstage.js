/* How far the guild's seat has come (iq-m5-036), kept apart from hallgrid.js so the start page (view/startpage.js,
   iq-m5-088) can draw the hall as the save has it before the rest of the game has loaded. hallgrid.js re-exports it. */
import { rankIndex } from './ranks.js';
export const rankOf = g => Math.max(0, rankIndex(((g || {}).realm || {}).rank || (g && g.rank) || 'F'));
/* how far the great hall has been mended: 0 (the ruin a new guild moves into) to 5 (proud). Every room tier built counts,
   and each rank counts for one (a step every four) */
/* (iq-m5-163: the barracks counts to its old top, tier 3, and the lodgings not at all, so the great hall looks as it did
   until the guild growth's G3 reads every room on its new five tiers) */
const LODGE = new Set(['bunkhouse', 'captains', 'longbarracks', 'keep']), CAP = {barracks: 3};
export function hallCondition(g){ const R = (g && g.rooms) || {}; let t = 0; for (const [id, v] of Object.entries(R)) if (!LODGE.has(id)) t += Math.min(v || 0, CAP[id] || 99); return Math.max(0, Math.min(5, Math.floor((t + rankOf(g)) / 4))); }
/* the guild's seat in four stages: 0 the old seat in ruins (the founders camp in the great hall's one standing corner),
   1 the hall restored (ranks E to D), 2 the grounds (ranks C to B), 3 the seat of the guild (ranks A to S). The great
   hall's own state holds a stage back until it is mended enough for it (the realm map's icon, the Guild screen) */
export const STAGES = ['The old seat in ruins', 'The hall restored', 'The grounds', 'The seat of the guild'];
export function hallStage(g){ const c = hallCondition(g), r = rankOf(g); if (c === 0) return 0;
  return Math.min(r <= 2 ? 1 : r <= 4 ? 2 : 3, 1 + Math.floor(c/2)); }
