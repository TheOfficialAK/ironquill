/* The Company's file on the road (iq-m5-333, the user: the wagon's file, who rides and who walks): one reading of the
   Company's order on a stretch it walks, shared by the realm map's drawing (view/realmmap.js) and the Company's card
   (view/hud.js partyLine, view/groupsheet.js), so the card says what the map shows. The guild's mount (sim/town.js
   STABLE: 1 the pack mule, 2 the wagon, 3 the guild's own coach): with the wagon the leader walks ahead with the
   standard, two ride its bench, the wounded lie in its bed and the rest walk beside it; with the mule everyone walks and
   the mule carries the packs; in the coach they all ride. Read only. */
import { isTank } from '../sim/classes.js';
import { upAgain } from '../sim/company.js';
const first = n => String(n).split(' ')[0];
export function fileOf(g){ const T = g.realm && g.realm.trip, tier = (g.realm && g.realm.stable) || 0;
  const up = upAgain(g), fighters = ((T && T.party) || []).concat(up).filter(n => g.heroes[n]).sort((a, b) => (isTank(g.heroes[b].cls) ? 1 : 0) - (isTank(g.heroes[a].cls) ? 1 : 0)), bed = ((T && T.carry) || []).filter(n => g.heroes[n] && !up.includes(n));
  { const q = ((g.realm && g.realm.rejoin) || []).find(q => q.withCo && q.phase === 'road'); if (q && g.heroes[q.name] && !fighters.includes(q.name)) fighters.push(q.name); }      /* (a recruit out to learn walks at the end of the file, sim/learner.js) */
  if (tier === 3) return {tier, fighters, lead: null, ride: fighters.slice(), bed, walk: [], beside: []};
  if (tier === 2) return {tier, fighters, lead: fighters[0] || null, ride: fighters.slice(1, 3), bed, walk: fighters.slice(0, 1), beside: fighters.slice(3)};
  return {tier, fighters, lead: fighters[0] || null, ride: [], bed, walk: fighters.slice(), beside: []}; }
/* where a hero is in the file, in words (a figure tapped on the map) */
export function placeIn(F, n){ if (!F) return ''; if (F.tier === 3) return 'riding in the guild\'s coach'; if (F.bed.includes(n)) return F.tier === 2 ? 'lying in the wagon\'s bed, wounded' : 'carried along, wounded';
  if (n === F.lead) return 'leading the way with the standard'; if (F.ride.includes(n)) return 'riding on the wagon\'s bench'; if (F.beside.includes(n)) return 'walking beside the wagon'; return 'walking in the file'; }
/* who rides and who walks, for the Company's card (only when there is something to say: the wagon) */
export function rideWords(g){ const F = fileOf(g); if (F.tier !== 2 || !F.fighters.length) return '';
  const L = a => a.length <= 1 ? a.map(first).join('') : a.slice(0, -1).map(first).join(', ') + ' and ' + first(a[a.length - 1]);
  const parts = []; if (F.ride.length) parts.push(`${L(F.ride)} ${F.ride.length > 1 ? 'ride' : 'rides'} the bench`);
  const walk = F.walk.concat(F.beside); if (walk.length) parts.push(`${L(walk)} ${walk.length > 1 ? 'walk' : 'walks'}`);
  if (F.bed.length) parts.push(`${L(F.bed)} ${F.bed.length > 1 ? 'lie' : 'lies'} in its bed`);
  return parts.join('; '); }
