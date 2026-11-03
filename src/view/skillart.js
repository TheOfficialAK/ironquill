/* Skill icons: the hero page's skill tiles (hud.js). Since iq-m5-098 every skill's icon is painted at 24 x 24 from its look
   (view/spellbook.js) by view/skillicons.js, so the icon matches the cast and no two share a picture; this keeps the old
   names the hero page and the policing call. Cosmetic only. */
import { drawIcon, hasIcon } from './skillicons.js';
export const hasSkillIcon = id => hasIcon(id);
/* draw skill id's icon with its top-left at (x, y), each of the old 12 icon pixels s screen pixels (so 12·s square) */
export function drawSkill(g, id, x, y, s){ return drawIcon(g, id, x, y, s || 2); }
