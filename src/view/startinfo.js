/* What the start page shows of a save (iq-m5-088): the guild's name, rank and date, where the Company is, how far the
   hall has come, its colours and banner, the Company's callings, and which backdrop fits (the user, 3 Nov: "have the
   background follow the save"): C while the Company is inside a dungeon, D while it is on the road by day, B at night
   (game hours 21:00 to 05:00, the Company resting or camped), A otherwise. Kept in localStorage beside the save
   ('ironquill.start', main.js saveGuild) so the start page can paint the right scene before the rest of the game has
   loaded (src/boot.js). Read only: nothing here changes the guild. */
import { placeName } from '../sim/company.js';
import { siteById, dayNo, DAY } from '../sim/realm.js';
import { placeById } from '../sim/world.js';
import { partyAt } from '../sim/trip.js';
import { hallStage } from '../sim/hallstage.js';
import { guildCols, heraldryOf } from '../sim/heraldry.js';
import { the } from '../sim/words.js';
import { GT } from '../sim/guildname.js';

export const NIGHT = [21, 5];      // the night's hours on the realm's clock (B, the Founders' Table)
/* iq-m5-400 (the user, 11 Dec: "it should be relation to whats happening in-game for real"): inside a dungeon or on an
   epic journey, the lair; on the road out or back, the Waystone, by day (road) or by night (waynight), or the camp by it
   when the Company has camped for the night (camp; camped by day, the road); otherwise at the hall, by day (hall) or the
   wall walk by night (watch). Staying in a town by night, its square (town, iq-m5-423); camped by night at a dungeon's
   mouth or in the forward camp, the camp too; by day there, or at a fair, the hall's scenes still: they have none of
   their own yet. With the owner's painted pages (23 Dec), the first of these that is true: the Company inside a dungeon
   or on an epic journey (lair); an assault on the hall coming or under way, a guild's or the Cult's, with the Company
   there or on its way home (siege); a great beast hunted by the Company, waiting on your word, or prowling round the
   place it is bound for or stays at (beast); then the road, the camp, the town or the hall. */
const raided = (g, T) => { const R = g.realm.raids; return !!(R && (R.live || R.plan)) && (!T || T.phase === 'back' || (T.phase === 'out' ? T.dest === 'hall' : !T.place || T.place === 'hall')); };
const beastNear = (g, T) => { const B = g.realm.beasts; if (!B) return false; if ((T && T.hunt) || B.ask || (B.hunt && !B.hunt.noCo)) return true; const at = T && (T.phase === 'out' ? T.dest : T.place); return !!at && (B.list || []).some(b => b.near === at && !b.gone); };
export function startScene(g){
  const T = g.realm && g.realm.trip, hour = Math.floor(((g.clock || 0) % DAY)/(DAY/24)), night = hour >= NIGHT[0] || hour < NIGHT[1];
  if (T && (T.phase === 'delve' || T.phase === 'epic')) return 'lair';      // (an epic journey, iq-m5-187: under the mountain)
  if (g.realm && raided(g, T)) return 'siege'; if (g.realm && beastNear(g, T)) return 'beast';
  if (T && (T.phase === 'out' || T.phase === 'back')) return !night ? 'road' : (partyAt(g) || {}).mode === 'camp' ? 'camp' : 'waynight';
  const P = night && T && T.phase === 'home' && T.place && T.place !== 'hall' && (T.place === 'town' ? {} : placeById(T.place));
  if (night && T && T.phase === 'home' && T.place && ((P && P.kind === 'camp') || String(T.place).startsWith('camp:') || siteById(T.place))) return 'camp';
  return P && P.kind !== 'fair' ? 'town' : night ? 'watch' : 'hall';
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
  if (T.waits && siteById(T.site)) return `The Company camps at the mouth of ${the(siteById(T.site).name)}.`;
  return at && at.mode === 'camp' ? `The Company camps by the road to ${name}.` : `The Company is on the road to ${name}.`;
}
export function startSummary(g){
  const C = (g.company && g.company.members) || [];
  return {v: 1, name: g.name || null, mark: GT, rank: (g.realm && g.realm.rank) || 'F', day: dayNo(g), stage: hallStage(g), cols: guildCols(g), design: heraldryOf(g),
    company: C.filter(n => g.heroes[n]).map(n => ({cls: g.heroes[n].cls, name: n})), scene: startScene(g), where: startWhere(g), at: g.at || Date.now(), fresh: !((g.clock || 0) > DAY/3 + 1), tower: !!(g.realm && g.realm.finale && g.realm.finale.seen), look: {full: (g.settings && g.settings.full) ? 1 : 0, text: (g.settings && g.settings.text) || 0}};      // (the Unending on the dawn's horizon once risen, R10)      // (a new guild wakes at eight in the morning of its first day, sim/guild.js)
}
