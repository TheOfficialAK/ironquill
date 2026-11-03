/* The person in charge (iq-m5-111, the quest rework, C; the user, 3 Nov: tap the person who runs a place and see whether
   there is a conversation or a quest). Every building that serves a town has a keeper: the person who runs it (the
   life engine's population marks them head). While the Company is in that town the player can talk to them (the talk
   card, view/talkcard.js, opened by their name on the building's sheet or the mark over their head in town; time stands
   still while it is up) and ask:
     NEWS     a rumour in their words (sim/life.js keeperNews: a legend not yet heard, a dungeon worth knowing, a named
              beast, the roads, the Cult, a rival); once a visit
     WORK     a quest of their own trade, offered to the player (sim/life.js offerFrom), or "nothing today"; once a visit
     their service, the counter the guild already uses (in person only, as before)
     a quest line: a talk step or a hand-in with them, done now by the Company's first free hero
   Marks over heads (keeperMarks): a gold ! over a keeper with work, a silver ? over someone a quest wants. Givers
   remember the Company (sim/life.js: L.npcs[id].mem: helped, sided against, let down) and their counter prices follow
   (keeperPrice, read by sim/services.js priceK): a season dearer when the guild sided against them, a little cheaper for
   a friend it has helped. The greeting is cosmetic (its own random stream, never the sim's).
   The tap on a keeper in the town scene itself and the walls lowered to peek in belong to a later build; this module
   and hud.openTalk(pid) are its hook. */
import { population, personById, fixLife, relWord, keeperNews, offerFrom, workKinds, talkStepNow, companyHere, QUESTS } from './life.js';
import { placeById, SERVICES } from './world.js';
import { rng, hashSeed } from './rng.js';
import { weatherAt, HOUR } from './realm.js';
import { stepOf, STEPS } from './places.js';

export const KEEPER_TUNE = {work: .5, friend: .97, foe: 1.1, helped: 2};      // work: the share of keepers with work in a given week; friend, foe: their counter's price for a friend the guild helped, or one it sided against (a season)
const hourOf = g => (g.realm && g.realm.lastHour != null) ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR);
const placeOf = pid => pid.slice(0, pid.lastIndexOf(':'));
export const keepersAt = place => population(place).filter(p => p.head && p.work);
export const keeperOf = (place, svc) => population(place).find(p => p.head && p.work === svc) || null;
const talked = (L, pid) => { const T = L.talked || (L.talked = {}), t = T[pid]; return t && t.stay === L.since ? t : (T[pid] = {stay: L.since}); };
/* a keeper has work this week (by their trade, and a seeded share), and has not been asked this visit */
export function hasWork(g, pid){ const L = fixLife(g), p = personById(pid); if (!p || !p.head) return false; if (talked(L, pid).work) return false;
  const wk = Math.floor(hourOf(g)/(24*7)); if (rng(hashSeed('keeperhas', g.realm.seed, pid, wk))() > KEEPER_TUNE.work) return false; return workKinds(g, pid).length > 0; }
/* the town quests that want this person now: [{key, title, line}] */
export function questLinesFor(g, pid){ const L = fixLife(g), out = [];
  for (const q of L.quests){ if (q.state !== 'open') continue; const s = q.steps[q.step]; if (!s || s.npc !== pid || (s.k !== 'talk' && s.k !== 'handin')) continue;
    out.push({key: 'life:' + q.id, title: q.name, line: s.k === 'handin' ? 'COLLECT THE REWARD' : q.kind === 'feud' && q.giver !== pid ? 'HEAR THEIR SIDE' : q.kind === 'debt' ? 'ASK FOR THE MONEY' : q.kind === 'grudge' ? 'MAKE AMENDS' : `ABOUT "${q.name.toUpperCase()}"`}); }
  return out; }
/* the marks over heads in a town: {pid: '!' | '?'} (a quest's ? over a keeper's !) */
export function keeperMarks(g, place){ const out = {}; if (!g || !g.life || companyHere(g) !== place) return out;
  for (const p of keepersAt(place)) if (hasWork(g, p.id)) out[p.id] = '!';
  for (const q of g.life.quests){ if (q.state !== 'open') continue; const s = q.steps[q.step]; if (s && (s.k === 'talk' || s.k === 'handin') && s.npc && placeOf(s.npc) === place) out[s.npc] = '?'; }
  return out; }
/* what the talk card shows: who they are, how they feel, what can be asked */
export function talkState(g, pid){ const L = fixLife(g), p = personById(pid); if (!p) return null; const place = placeOf(pid), P = placeById(place), here = companyHere(g) === place, T = talked(L, pid);
  const N = L.npcs[pid], best = N ? Object.entries(N.rel).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0] : null, rec = L.places[place], st = rec ? stepOf(rec.regard || 0) : 0;
  return {p, place, placeName: P ? P.name : place, here, runs: p.work ? (SERVICES[p.work] || p.work) : null, svc: p.work, feel: best ? `${relWord(best[1])} to ${best[0]}` : null,
    standing: STEPS[st] || 'Strangers', news: !T.news, work: p.head ? (T.work ? 'asked' : hasWork(g, pid) ? 'yes' : 'no') : null, lines: questLinesFor(g, pid), greet: greeting(g, pid), heard: T.heard || null, said: T.said || null}; }
/* ask: 'news' | 'work' | a quest's key (its line). Returns {text, quest?} for the card; the guild changes as the life
   engine says (seeded by the keeper and the stay, so the same answer every time) */
export function askKeeper(g, pid, ask){ const L = fixLife(g), T = talked(L, pid), p = personById(pid); if (!p) return {text: 'They have gone.'};
  if (companyHere(g) !== placeOf(pid)) return {text: `Only while the Company is in ${(placeById(placeOf(pid)) || {name: 'their town'}).name}.`};
  if (ask === 'news'){ if (T.news) return {text: T.heard || 'They have told the Company all they know for now.'}; T.news = true; const n = keeperNews(g, pid); T.heard = `"${n[0].toUpperCase() + n.slice(1)}"`; return {text: T.heard}; }
  if (ask === 'work'){ if (T.work) return {text: T.said || 'Nothing more today.'}; const has = hasWork(g, pid); T.work = true;
    const q = has ? offerFrom(g, pid) : null; T.said = q ? `"I have work, if the guild will have it." ${q.name}.` : '"Nothing today. Try the notice board, or come back in a few days."'; return {text: T.said, quest: q ? 'life:' + q.id : null}; }
  if (String(ask).startsWith('life:')){ const why = talkStepNow(g, ask, pid); return {text: why || 'One of the Company sees to it now.'}; }
  return {text: ''}; }
/* their counter's price (sim/services.js priceK): a season dearer after the guild sided against them, a little cheaper
   for a friend it has helped twice or more */
export function keeperPrice(g, place, svc){ const L = g && g.life; if (!L || !L.npcs) return 1; const p = keeperOf(place, svc); if (!p) return 1; const N = L.npcs[p.id]; if (!N) return 1;
  const H = hourOf(g); let k = 1; if (N.price && N.price.until > H) k *= 1 + N.price.k; if (N.mem && (N.mem.helped || 0) >= KEEPER_TUNE.helped && !(N.price && N.price.until > H && N.price.k > 0)) k *= KEEPER_TUNE.friend; return k; }
/* the greeting: by their trade, the weather, the town's standing and what they remember of the Company (cosmetic: its own
   stream; never moves the guild) */
const OPEN = {smithy: ['Mind the sparks.', 'Steel needs mending?', 'Hot work today.'], forge: ['Mind the sparks.', 'The fires are hot today.'], temple: ['Peace on you.', 'Be welcome here.', 'Sit, if you like.'], shrine: ['Peace on you.', 'Few come up this way.'],
  inn: ['A room, or just a drink?', 'Come in, come in.', 'Boots by the fire.'], tavern: ['What will it be?', 'Ale is fresh today.', 'Find a seat, if you can.'], market: ['Looking or buying?', 'Best prices in town.', 'Fresh in this morning.'],
  stables: ['Mind the mare, she bites.', 'Need a horse looked at?'], library: ['Quietly, please.', 'Mind the books.'], barracks: ['State your business.', 'The watch is listening.'], apothecary: ['Something for the aches?', 'Mind the jars.'],
  docks: ['Tide waits for nobody.', 'Mind the ropes.'], guild: ['The guild hall is open to the guild.', 'Sign the book, if you would.'], bank: ['Coin to change?', 'Count it twice.'], _: ['Good day to you.', 'Welcome.', 'What can I do for the guild?']};
export function greeting(g, pid){ const L = g.life || {}, p = personById(pid); if (!p) return ''; const N = (L.npcs || {})[pid], M = (N && N.mem) || {}, r = rng(hashSeed('greet', pid, Math.floor(hourOf(g)/6)));
  const T = (g.realm && g.realm.trip) || {}, hero = ((T.party || (g.company || {}).members || []).filter(n => g.heroes && g.heroes[n]))[0] || 'friend', W = weatherAt(g).k;
  const mem = M.against ? `You. I have not forgotten whose side the guild took.` : M.letdown ? 'I asked the guild once. Nobody came.' : M.helped ? `${hero}! The guild did right by me last time.` : null;
  const wx = W === 'rain' || W === 'storm' ? 'Come in out of the wet.' : W === 'snow' ? 'Shut the door, the snow gets in.' : W === 'fog' ? 'Fog thick as porridge out there.' : null;
  const open = (OPEN[p.work] || OPEN._)[Math.floor(r()*(OPEN[p.work] || OPEN._).length)];
  return `"${[mem || `${hero}, isn't it? ${open}`, wx].filter(Boolean).join(' ')}"`; }
export { QUESTS };
