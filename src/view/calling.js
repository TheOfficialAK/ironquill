/* A hero's calling and path in one place (iq-m5-315, the user, 17 Nov: the path taken at level 10 was shown only as a
   "PATH:" line on the guild's hero page). Every surface that names a hero's calling names the path beside it the same
   way: "Paladin · Templar". Before level 10 there is no path word. Since iq-m5-319 a hero in their path's higher form
   (level 40, sim/pathforms.js) shows the form in the path's place (the design's option B): "Paladin · Sunwarden", the
   path's own name on the hero page's second line and in the tip. Words only: nothing here changes the hero. */
import { SUBS, heroSub } from '../sim/subclasses.js';
import { formOf, FORMS } from '../sim/pathforms.js';

export const PATH_COL = '#e8c0ff';      // the path's own colour, as the hero page's old PATH line had it
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
/* the calling's word, the path's (or its higher form's) word or null, the tip it opens, and the path's own name when a
   form stands in its place */
export function callingParts(h){ const sb = heroSub(h), fp = formOf(h);
  return {cls: cap(h && h.cls), sub: fp ? FORMS[fp][0] : sb ? SUBS[sb][0] : null, id: sb, form: !!fp, path: sb ? SUBS[sb][0] : null, tip: fp ? 'form:' + fp : sb ? 'sub:' + sb : null}; }
export function callingLine(h){ const p = callingParts(h); return p.sub ? `${p.cls} · ${p.sub}` : p.cls; }
/* the line under the guild's hero page's top line, for a hero in a form: "Lightwarden's higher form" */
export const formLine = h => { const p = callingParts(h); return p.form ? `${p.path}'s higher form` : null; };
