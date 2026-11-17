/* Everyday small talk (TK, iq-m5-307; the talk design's D5 as the user changed it, 17 Nov: "increase the realistic
   chatter and keep it unknown to me, otherwise it all feels scripted"): the talk people make about nothing much, fitted to
   where they are: the Company and the guild's heroes in a town, at the hall, round the camp fire, on the road and in a
   lull deep inside; townsfolk by the kind of place, keepers by their trade, the hall's household, and other guilds' people.
   Drawn beside the situations and the events (sim/chitchat.js, sim/talk.js, the views); nothing light while a friend is
   hurt; said through the talk memory, so nothing is said twice inside its span. Cosmetic: the views' and the banter's own
   streams. Kept private (the user): docs count the lines only. */
import { EVERYDAY } from './talklines/everyday.js';
import { FOLK, KEEPER, HOUSE, GUILD, FOLK_EX } from './talklines/everydayFolk.js';

export const EVERY = {chat: 1.6, ex: .3, folk: .5, keeper: .5, house: .45, guild: .5, run: .35};
const LIGHT = new Set(['merry', 'lively', 'triumphant', 'wry']);
const moodOf = s => { const m = /^([a-z]+)\|/.exec(s); return m ? m[1] : null; };
export const bare = s => String(s).replace(/^([a-z]+\|)+/, '');
const keep = (L, grave) => (L || []).filter(s => !(grave && LIGHT.has(moodOf(s))));
const WHERE = {town: 'town', city: 'town', hall: 'hall', camp: 'camp', bivouac: 'camp', base: 'camp', road: 'road', run: 'dungeon', dungeon: 'dungeon'};
const placeOf = w => EVERYDAY[WHERE[w] || w];

/* a hero's lines here, in their voice (the mood prefix kept for the caller to strip) */
export function everydaySay(where, voice, grave){ const P = placeOf(where); return P ? keep((P.say || {})[voice], grave) : []; }
/* an opener and its answer here, in the opener's voice */
export function everydayEx(where, voice, r, grave){ const P = placeOf(where), L = P ? ((P.ex || {})[voice] || []).filter(x => !(grave && LIGHT.has(moodOf(x[0])))) : []; return L.length ? L[Math.floor(r()*L.length)].map(bare) : null; }
/* townsfolk by the kind of place: port, mining, fen, north, weald by the place's style, else city, town or village */
const STYLE = {port: 'port', mining: 'mining', stilt: 'fen', fen: 'fen', hold: 'north', north: 'north', weald: 'weald', capital: 'city'};
export function folkKind(P){ if (!P) return 'town'; return STYLE[P.style] || (P.kind === 'city' ? 'city' : P.kind === 'village' ? 'village' : 'town'); }
export function folkLine(P, r){ const L = FOLK[folkKind(P)] || FOLK.town; return L && L.length ? bare(L[Math.floor(r()*L.length)]) : null; }
export function folkEx(P, r){ const L = FOLK_EX[folkKind(P)] || FOLK_EX.town; return L && L.length ? L[Math.floor(r()*L.length)].map(bare) : null; }
/* a keeper at work, by the kind of place they keep */
const TRADE = {inn: 'inn', tavern: 'tavern', alehouse: 'tavern', merchant: 'shop', shop: 'shop', post: 'shop', smith: 'smith', smithy: 'smith', armourer: 'smith', temple: 'temple', shrine: 'temple', chapel: 'temple', stables: 'stables', apothecary: 'apothecary', market: 'market', stall: 'market'};
export function keeperLine(kind, r){ const L = KEEPER[TRADE[kind] || kind] || KEEPER.shop; return L && L.length ? bare(L[Math.floor(r()*L.length)]) : null; }
export const houseLine = r => HOUSE.length ? bare(HOUSE[Math.floor(r()*HOUSE.length)]) : null;
export const guildLine = r => GUILD.length ? bare(GUILD[Math.floor(r()*GUILD.length)]) : null;
/* counts for the docs and the checks (never the lines) */
export function everydayCounts(){ let say = 0, ex = 0; for (const P of Object.values(EVERYDAY)){ for (const L of Object.values(P.say || {})) say += L.length; for (const L of Object.values(P.ex || {})) ex += L.length; }
  const n = o => Object.values(o).reduce((a, L) => a + L.length, 0);
  return {places: Object.keys(EVERYDAY).length, say, ex, folk: n(FOLK), folkEx: n(FOLK_EX), keeper: n(KEEPER), house: HOUSE.length, guild: GUILD.length}; }
