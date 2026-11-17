/* What the treasure room truly holds, read (iq-m5-311; the user, 17 Nov: "does it ever get filled? it looks barren half the
   time"). Pure and read only: nothing here writes to the save. The safe reserve's table lives here so the raids'
   reckoning (sim/vault.js safeGold) and the room's dressing (view/vaultdress.js) and its talk (sim/talkbank.js) read the
   same numbers. The guild's gold is measured in its own money (a unit that grows with the guild's level, as the reserve
   does), so a fresh guild's few hundred and an old guild's hoard both read as what they are to it. */
import { powerAt } from './realm.js';
import { guildLevel, lockSlotsAt } from './hall.js';

/* the safe reserve by the treasure room's level, in units of the guild's money (sim/vault.js safeGold) */
export const SAFE = [0, 1, 2.5, 5, 9, 15];
export const goldUnit = g => 1000 * powerAt(guildLevel(g)) / 720;
/* {t, unit, gold, safe, reserve, open, f, locked, slots, stash, raided} */
export function vaultFill(g){
  const t = Math.min(5, (g.rooms || {}).vault || 0), unit = goldUnit(g), gold = Math.max(0, g.gold || 0), safe = Math.round(SAFE[t] * unit), reserve = Math.min(gold, safe), open = Math.max(0, gold - safe);
  const stash = g.stash || [], locked = stash.filter(it => it.locked).length, slots = lockSlotsAt(t), A = ((g.realm || {}).raids || {}).after;
  return {t, unit, gold, safe, reserve, open, f: open / unit, locked, slots, stash: stash.length, raided: !!(A && A.lost && (g.clock || 0) < A.until)};
}
/* the room in a word, for the talk: raided (a raid took its share in the last day or two), full (the open gold many times
   the reserve), thin (next to nothing in it), locked (every lock slot holding a piece), else null */
export function fillWord(g){ const F = vaultFill(g);
  if (F.raided) return 'raided';
  if (F.f >= 40 && F.gold > 0) return 'full';
  if (F.gold < F.unit * .6) return 'thin';
  if (F.t >= 1 && F.locked >= F.slots) return 'locked';
  return null; }
