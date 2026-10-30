/* Friends in every town (iq-m5-047; the spec docs/m5-places-spec.md `town-friends`, signed off 30 Oct). The townsfolk a
   hero grows close to (the life engine already keeps how each person feels about each hero, g.life.npcs[id].rel) become
   recurring friends: one in each town at most for each hero. A friend comes to the inn when the Company arrives, walks
   a while with their hero (the 'friendwalk' activity), asks a favour now and then (a one-step town quest), gives a bed
   and a meal for nothing and first pick at the market (a tenth off), and sends word of their own life: when they wed or
   fall ill (the lines the life engine's day already writes for the people the guild knows, never twice), and when they
   name a child after their hero. A friend can be hurt when the Cult raids their town, or fall out with their hero (a mood
   hurt); never a lasting loss for the guild.
   It builds on the guild's named friend of iq-m5-042 (at Freemen of the town the head of one service greets the
   Company and brings it local work, g.life.places[id].friend) without doubling it: that one is the guild's friend, and
   is never also one hero's own; heroes' friends are other people.
   State: g.life.friends {hero: {place: {id, name, role, since}}}. Pure data and small sums; the life engine makes and
   keeps the friendships, sim/changes.js tells of a raid. Seeded and deterministic. */
import { placeById } from './world.js';
import { dayNo } from './realm.js';

/* a person as a friend is called: "Tam the beekeeper" (never "Tam the beekeeper, the beekeeper") */
export const friendName = f => f.name.endsWith(' the ' + f.role) ? f.name : `${f.name}, the ${f.role}`;
export const FRIEND_TUNE = {rel: .45, lose: .2, favour: .25, price: .9, mood: .05, child: .05, raid: -.05};
const F = L => L.friends || (L.friends = {});
/* a hero's friend in a place: {id, name, role, since}, or null */
export const friendAt = (L, name, place) => (L && L.friends && L.friends[name] && L.friends[name][place]) || null;
/* every friend of a hero: [{place, id, name, role, since}] */
export const friendsOf = (L, name) => Object.entries((L && L.friends && L.friends[name]) || {}).map(([place, f]) => Object.assign({place}, f));
/* the heroes a person is a friend of: [name] */
export const friendOfWhom = (L, id) => Object.entries((L && L.friends) || {}).filter(([, M]) => Object.values(M).some(f => f.id === id)).map(([n]) => n);
/* how a person's feeling for a hero changed: a friendship begins (rel at FRIEND_TUNE.rel, nobody else's friend there, never
   the guild's own named friend) or ends (rel fallen under FRIEND_TUNE.lose). Returns a line for the log, or null.
   p: the person ({id, name, role}); guildFriend: the place's named friend of the guild (its id) */
export function friendCheck(g, L, name, place, p, rel, guildFriend, feed){
  const P = placeById(place), h = g.heroes[name]; if (!P || !p || !h || P.dyn) return null; const cur = friendAt(L, name, place);
  if (cur && cur.id === p.id && rel < FRIEND_TUNE.lose){ delete F(L)[name][place]; h.mood = Math.max(-1, (h.mood || 0) - .04);
    feed(`${name} and ${p.name} of ${P.name} have fallen out; it will mend, or not.`); return `${name} and ${p.name} have fallen out.`; }
  if (cur || rel < FRIEND_TUNE.rel || p.id === guildFriend || friendOfWhom(L, p.id).length) return null;
  (F(L)[name] || (F(L)[name] = {}))[place] = {id: p.id, name: p.name, role: p.role, since: dayNo(g)}; h.mood = Math.min(1, (h.mood || 0) + FRIEND_TUNE.mood);
  feed(`${name} has a friend in ${P.name} now: ${friendName(p)}.`, true); return `${name} and ${p.name} are friends now.`;
}
/* a raid on a town: the friends there are hurt, and their heroes hear of it */
export function friendsRaided(g, placeId, feed){ const L = g.life; if (!L || !L.friends) return; const P = placeById(placeId);
  for (const [n, M] of Object.entries(L.friends)){ const f = M[placeId], h = g.heroes[n]; if (!f || !h) continue; f.hurt = dayNo(g); h.mood = Math.max(-1, (h.mood || 0) + FRIEND_TUNE.raid);
    feed(`Word from ${P ? P.name : 'a town'}: ${f.name}, ${n}'s friend there, was hurt when the Cult came. ${n} will go and see them when the Company is next there.`); } }
/* a hero of the guild leaves it: their friendships go with them */
export function friendsGone(L, name){ if (L && L.friends) delete L.friends[name]; }
