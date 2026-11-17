/* A hero's calling and path in one place (iq-m5-315, the user, 17 Nov: the path taken at level 10 was shown only as a
   "PATH:" line on the guild's hero page). Every surface that names a hero's calling names the path beside it the same
   way: "Paladin · Templar". Before level 10 there is no path word. Words only: nothing here changes the hero. */
import { SUBS, heroSub } from '../sim/subclasses.js';

export const PATH_COL = '#e8c0ff';      // the path's own colour, as the hero page's old PATH line had it
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
/* the calling's word, the path's word (or null), and the two together */
export function callingParts(h){ const sb = heroSub(h); return {cls: cap(h && h.cls), sub: sb ? SUBS[sb][0] : null, id: sb}; }
export function callingLine(h){ const p = callingParts(h); return p.sub ? `${p.cls} · ${p.sub}` : p.cls; }
