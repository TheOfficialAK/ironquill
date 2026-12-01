/* What the start page shows of a save (iq-m5-088): the guild's name, rank and date, where the Company is, how far the
   hall has come, its colours and banner, the Company's callings, and which backdrop fits (the user, 3 Nov: "have the
   background follow the save"): C while the Company is inside a dungeon, D while it is on the road by day, B at night
   (game hours 21:00 to 05:00, the Company resting or camped), A otherwise. Kept in localStorage beside the save
   ('ironquill.start', main.js saveGuild) so the start page can paint the right scene before the rest of the game has
   loaded (src/boot.js). Read only: nothing here changes the guild. */
import { placeName } from '../sim/company.js';
import { siteById, dayNo, DAY } from '../sim/realm.js';
import { partyAt } from '../sim/trip.js';
import { hallStage } from '../sim/hallstage.js';
import { guildCols, heraldryOf } from '../sim/heraldry.js';
import { the } from '../sim/words.js';
import { GT } from '../sim/guildname.js';
import { gearLayers } from './gearart.js';      // (the Company's looks as the game draws them, for B: the start page draws them with the rig, view/startheroes.js; restored in iq-m5-125)

export const NIGHT = [21, 5];      // the night's hours on the realm's clock (B, the Founders' Table)
export function startScene(g){
  const T = g.realm && g.realm.trip, hour = Math.floor(((g.clock || 0) % DAY)/(DAY/24));
  if (T && (T.phase === 'delve' || T.phase === 'epic')) return 'lair';      // (an epic journey, iq-m5-187: under the mountain)
  if (T && (T.phase === 'out' || T.phase === 'back')){ const at = partyAt(g); if (!at || at.mode !== 'camp') return 'road'; }
  return hour >= NIGHT[0] || hour < NIGHT[1] ? 'night' : 'dawn';
}
/* where the Company is, in a plain line */
export function startWhere(g){
  const T = g.realm && g.realm.trip;
  if (!T || (T.phase === 'home' && (!T.place || T.place === 'hall'))) return 'The Company is at the hall.';
  if (T.phase === 'home'){ const s = siteById(T.place); return s ? `The Company camps at ${the(s.name)}.` : `The Company is in ${placeName(T.place)}.`; }
  if (T.phase === 'epic') return 'The Company is waiting on its journey: CONTINUE to go on.';      // (iq-m5-187: it waits while you are away)
  if (T.phase === 'delve'){ const s = siteById(T.site); return s ? `The Company is inside ${the(s.name)}.` : 'The Company is inside a dungeon.'; }
  const to = T.dest || T.site, name = to ? (siteById(to) ? the(siteById(to).name) : placeName(to)) : null, at = partyAt(g);
  if (!name) return 'The Company is on the road.';
  return at && at.mode === 'camp' ? `The Company camps by the road to ${name}.` : `The Company is on the road to ${name}.`;
}
export function startSummary(g){
  const C = (g.company && g.company.members) || [];
  return {v: 1, name: g.name || null, mark: GT, rank: (g.realm && g.realm.rank) || 'F', day: dayNo(g), stage: hallStage(g), cols: guildCols(g), design: heraldryOf(g),
    company: C.filter(n => g.heroes[n]).map(n => { const h = g.heroes[n]; let layers = null; try { layers = gearLayers(h).slice(); } catch (e) {} return {cls: h.cls, layers}; }), scene: startScene(g), where: startWhere(g), at: g.at || Date.now(), fresh: !((g.clock || 0) > DAY/3 + 1), tower: !!(g.realm && g.realm.finale && g.realm.finale.seen)};      // (the Unending on the dawn's horizon once risen, R10)      // (a new guild wakes at eight in the morning of its first day, sim/guild.js)
}
