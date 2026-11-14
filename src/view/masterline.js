import { textWidth, wrapKeep } from '../gfx/font.js';
/* the dungeon card's second line (iq-m5-289, the user, 14 Nov: "the boss name when in dungeon 'xxxx waits' always line
   breaks which looks half baked"): the level and who waits, in one line when it fits; else the level on its own and the
   master's name with "waits" under it; a name too long for that keeps itself whole under "In its lair", and only a name
   longer than the card itself is wrapped, "waits" never left on its own */
export function masterLines(lv, name, w){ const L = `Lv ${lv}`, N = String(name || 'Its master'), one = `${L}  ·  ${N} waits`;
  if (textWidth(one) <= w) return wrapKeep(one, w, [N]);
  if (textWidth(`${N} waits`) <= w) return [L, ...wrapKeep(`${N} waits`, w, [`${N} waits`, N])];
  const ti = N.indexOf(' the '), title = ti > 0 ? N.slice(ti + 1) : null;      /* (a name longer than the card breaks before its title, "Ashzul" / "the Old Bear of the Barrows", the title kept whole when it fits) */
  return [`${L}  ·  In its lair:`, ...wrapKeep(N, w, [N, ...(title ? [title] : []), ...N.split(', ')])]; }
/* a name in capitals on the fight's card (the master or a lieutenant, view/hud.js bossCard): broken, when it must be,
   before its title, the title kept whole where it fits (iq-m5-289) */
export function nameLines(name, w){ const N = String(name || ''), ti = N.indexOf(' THE '); return wrapKeep(N, w, [N, ...(ti > 0 ? [N.slice(ti + 1)] : []), ...N.split(', ')]); }
