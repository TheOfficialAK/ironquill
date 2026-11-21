/* Everyday small talk (TK, iq-m5-307; the talk design's D5 as the user changed it, 17 Nov: "increase the realistic
   chatter and keep it unknown to me, otherwise it all feels scripted"): the talk people make about nothing much, fitted to
   where they are: the Company and the guild's heroes in a town, at the hall, round the camp fire, on the road and in a
   lull deep inside; townsfolk by the kind of place, keepers by their trade, the hall's household, and other guilds' people.
   Drawn beside the situations and the events (sim/chitchat.js, sim/talk.js, the views); nothing light while a friend is
   hurt; said through the talk memory, so nothing is said twice inside its span. Cosmetic: the views' and the banter's own
   streams. Kept private (the user): docs count the lines only. */
import { EVERYDAY } from './talklines/everyday.js';
import { FOLK, KEEPER, HOUSE, GUILD, FOLK_EX } from './talklines/everydayFolk.js';
import { weatherAt } from './realm.js';
import { hourOfClock } from './travel.js';
import { seasonAt, today } from './calendar.js';
import { raidedNow } from './changes.js';
import { annList } from './talkhook.js';
import { friendsSay, friendsEx, FRIENDS } from './talklines/friends.js';      /* friends' talk (iq-m5-326): drawn beside it, every caller hears it */

export const EVERY = {chat: 2.2, ex: .4, folk: .5, keeper: .5, house: .45, guild: .5, run: .45};      /* (iq-m5-326: friends' talk the most of what is said, chat 1.6 to 2.2, ex .3 to .4, run .35 to .45) */
const LIGHT = new Set(['merry', 'lively', 'triumphant', 'wry']);
const moodOf = s => { const m = /^(\{[a-z]+\})?([a-z]+)\|/.exec(s); return m ? m[2] : null; };
export const bare = s => String(s).replace(/^(\{[a-z]+\})?([a-z]+\|)+/, '').replace(/^\{[a-z]+\}/, '');
/* fitted to the moment (the user, 17 Nov: "they should ALSO be better fitted"): a line that fits only some moments leads
   with its tag, {rain}, {night}, {won}...; untagged lines fit any time. ctxOf reads what is true now (weather, hour,
   season, how it went, the place); a line is drawn only when its tag holds */
export const tagOf = s => { const m = /^\{([a-z]+)\}/.exec(String(s)); return m ? m[1] : null; };
export function ctxOf(g, o){ o = o || {}; const C = new Set(); if (!g) return C;
  const w = (o.wx || (weatherAt(g) || {}).k) || 'clear', hr = hourOfClock(g.clock), se = (seasonAt(today(g)) || {}).season;
  if (w === 'rain' || w === 'storm') C.add('rain'); if (w === 'snow' || ((w === 'rain' || w === 'storm') && se === 'winter')) C.add('snow');
  if (se === 'winter' || w === 'snow') C.add('cold'); if (se === 'summer' && w === 'clear' && hr >= 11 && hr < 17) C.add('hot'); if (se) C.add(se);
  if (hr >= 21 || hr < 5) C.add('night'); else if (hr < 8) C.add('dawn'); else C.add('day');
  { const day = today(g), A = annList(g).filter(a => a.day >= day - 1 && /^co:/.test(a.kind)).pop(); if (o.won || (A && A.kind === 'co:won')) C.add('won'); if (o.lost || (A && A.kind === 'co:lost')) C.add('lost'); } if (o.grave || o.hurt) C.add('hurt'); if (o.feast) C.add('feast'); if (o.market) C.add('market');
  if (o.place && raidedNow(g, o.place)) C.add('raided'); if ((((g.realm || {}).cult || {}).threat || 0) >= 60) C.add('cult');
  const gold = g.gold || 0; if (gold > 20000) C.add('rich'); if (gold < 300) C.add('poor');
  return C; }
export const fitsNow = (s, C) => { const t = tagOf(s); return !t || !!(C && C.has(t)); };
export const fitted = (L, C) => (L || []).filter(s => fitsNow(Array.isArray(s) ? s[0] : s, C));
const keep = (L, grave, C) => fitted(L, C).filter(s => !(grave && LIGHT.has(moodOf(s))) && !(!grave && tagOf(s) === 'hurt'));
const WHERE = {town: 'town', city: 'town', hall: 'hall', camp: 'camp', bivouac: 'camp', base: 'camp', road: 'road', run: 'dungeon', dungeon: 'dungeon'};
const placeOf = w => EVERYDAY[WHERE[w] || w];

/* a hero's lines here, in their voice (the mood prefix kept for the caller to strip) */
export function everydaySay(where, voice, grave, C){ const P = placeOf(where); return [...(P ? keep((P.say || {})[voice], grave, C) : []), ...friendsSay(WHERE[where] || where, voice, grave, C)]; }
/* an opener and its answer here, in the opener's voice */
/* (iq-m5-326) friends' exchanges beside, two to four lines: the opener's, then in turn the others'; by their share of the two */
export function everydayEx(where, voice, r, grave, C){ const P = placeOf(where), L = P ? fitted((P.ex || {})[voice], C).filter(x => !(grave && LIGHT.has(moodOf(x[0]))) && !(!grave && tagOf(x[0]) === 'hurt')) : [];
  const w = WHERE[where] || where, F = FRIENDS[w], nf = F ? F.any.ex.length + ((F[voice] || {}).ex || []).length : 0;
  if (nf && r()*(nf + L.length) < nf){ const x = friendsEx(w, voice, r, grave, C); if (x) return x; }
  return L.length ? L[Math.floor(r()*L.length)].map(bare) : null; }
/* townsfolk by the kind of place: port, mining, fen, north, weald by the place's style, else city, town or village */
const STYLE = {port: 'port', mining: 'mining', stilt: 'fen', fen: 'fen', hold: 'north', north: 'north', weald: 'weald', capital: 'city'};
export function folkKind(P){ if (!P) return 'town'; return STYLE[P.style] || (P.kind === 'city' ? 'city' : P.kind === 'village' ? 'village' : 'town'); }
export function folkLine(P, r, C){ const L = fitted(FOLK[folkKind(P)] || FOLK.town, C); return L && L.length ? bare(L[Math.floor(r()*L.length)]) : null; }
export function folkEx(P, r, C){ const L = fitted(FOLK_EX[folkKind(P)] || FOLK_EX.town, C); return L && L.length ? L[Math.floor(r()*L.length)].map(bare) : null; }
/* a keeper at work, by the kind of place they keep */
const TRADE = {inn: 'inn', tavern: 'tavern', alehouse: 'tavern', merchant: 'shop', shop: 'shop', post: 'shop', smith: 'smith', smithy: 'smith', armourer: 'smith', temple: 'temple', shrine: 'temple', chapel: 'temple', stables: 'stables', apothecary: 'apothecary', market: 'market', stall: 'market'};
export function keeperLine(kind, r, C){ const L = fitted(KEEPER[TRADE[kind] || kind] || KEEPER.shop, C); return L && L.length ? bare(L[Math.floor(r()*L.length)]) : null; }
export const houseLine = (r, C) => { const L = fitted(HOUSE, C); return L.length ? bare(L[Math.floor(r()*L.length)]) : null; };
export const guildLine = (r, C) => { const L = fitted(GUILD, C); return L.length ? bare(L[Math.floor(r()*L.length)]) : null; };
/* counts for the docs and the checks (never the lines) */
export function everydayCounts(){ let say = 0, ex = 0; for (const P of Object.values(EVERYDAY)){ for (const L of Object.values(P.say || {})) say += L.length; for (const L of Object.values(P.ex || {})) ex += L.length; }
  const n = o => Object.values(o).reduce((a, L) => a + L.length, 0);
  return {places: Object.keys(EVERYDAY).length, say, ex, folk: n(FOLK), folkEx: n(FOLK_EX), keeper: n(KEEPER), house: HOUSE.length, guild: GUILD.length}; }
