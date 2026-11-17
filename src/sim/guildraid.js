/* Guild raids of three parties (M6.5; the M6 design's Part 4, choice 16A, signed off 13 Nov; the details of 15 Nov g1 A,
   g2 A, g3 A). From rank B, three parties take the three wings of one huge dungeon at once; a lever pulled at the end of
   each outer wing opens the way into the heart, where the master waits.
   - Where (g2 A): a handful of raid dungeons of their own, the Deep Wards under the grand dungeons of Grade V and up (the
     master's hall is its heart, its three wings and levers its own), each raided by the guild once a week at most.
   - Who (g1 A): the Company as one party (up to six) and two parties of four from an ally (sim/together.js) or a guild
     from the Party Finder that does not count us Rival or Nemesis. The Steward proposes; you change it and send it.
   - When a wing goes wrong (g3 A): its party falls back carrying its own; the others push on. A lever left unpulled keeps
     the heart shut unless another party goes round for it: the Company does, a floor more of its own way. If two parties
     fall back, the raid ends as a fall back at the heart's door.
   How it plays: the Company's wing and the heart are its own contract, played and watched as any other; the two other
   wings are settled as the raid sets out, from those parties' strength on the raid's own stream, and each wing's party
   that pulled its lever comes down to the heart and fights beside the Company (a friendly party met on the last floor,
   sim/meet.js), the haul shared by heads. Renown as a contract of the grade, under the usual caps; the master is stronger
   for the parties it faces (GR.heart). The squads' own parties and watching the other wings live are hooks for later
   (`GR_HOOKS`). Never a story step; nothing else's dice move. */
import { hookNow } from './talkhook.js';      /* told to the talk hook (TK, iq-m5-307) */
import { rng, hashSeed } from './rng.js';
import { rankIndex } from './ranks.js';
import { SITES, siteById, blocked } from './realm.js';
import { isGreat } from './trip.js';
import { setNext } from './company.js';
import { pacts } from './together.js';
/* the realm's parts the raid reads, by getters so no import is read before it is ready (the modules import each other) */
export const GRAID_API = {get SITES(){ return SITES; }, get siteById(){ return siteById; }, get blocked(){ return blocked; }, get isGreat(){ return isGreat; }, get setNext(){ return setNext; }, get pacts(){ return pacts; }};

export const GR = {rank: 'B', grade: 5, week: 7, most: 4, party: 4, coMax: 6, heart: 1.3, pWin: {base: .72, per: .04, lo: .25, hi: .95}};
export const GR_HOOKS = {squads: null, watchWing: null};
const WINGS = [['the West Gallery', 'the Bell Wing', 'the Drowned Stair'], ['the Ossuary Walk', 'the Long Vault', 'the Weeping Steps'], ['the Iron Cloister', 'the Lamp Hall', 'the Sunken Choir'], ['the Mirror Hall', 'the Root Gate', 'the Hollow Bridge']];
const dayOf = g => Math.floor((g.clock || 0)/1800) + 1;
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayOf(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
export const graidOpen = g => !!(g && g.realm && rankIndex(g.realm.rank || 'F') >= rankIndex(GR.rank));
export function fixGraid(g){ const R = g.realm; if (!R) return null; const G = R.graid || (R.graid = {}); if (!G.last || typeof G.last !== 'object') G.last = {}; if (!Array.isArray(G.log)) G.log = []; if (G.plan === undefined) G.plan = null; return G; }

/* the raid dungeons: the Deep Wards under the grand dungeons of Grade V and up (api: {SITES, isGreat}) */
export function raidDungeons(api){ const by = (a, b) => a.grade - b.grade || (a.id < b.id ? -1 : 1);
  return api.SITES.filter(s => !s.dyn && s.grade >= GR.grade && s.grade <= 8 && api.isGreat(s)).sort(by).slice(0, GR.most).concat(api.SITES.filter(s => !s.dyn && s.grade >= 9).sort(by))      // (and the mythic dungeons, M6.5 1A)
  .map((s, i) => ({site: s.id, name: `The Deep Wards of ${s.name.replace(/^The /, 'the ')}`, grade: s.grade, wings: WINGS[i % WINGS.length]})); }
export const raidOf = (api, sid) => raidDungeons(api).find(d => d.site === sid) || null;
/* why the guild cannot raid this one now, or null */
export function graidWhy(g, api, sid){ if (!graidOpen(g)) return `Guild raids open at rank ${GR.rank}`; const D = raidOf(api, sid); if (!D) return 'Not a raid dungeon';
  const G = fixGraid(g), last = G.last[sid]; if (last != null && dayOf(g) - last < GR.week) return `Raided ${dayOf(g) - last === 0 ? 'today' : 'lately'}: again in ${GR.week - (dayOf(g) - last)} days`;
  if (G.plan) return 'A guild raid is already set'; const why = api.blocked(g, api.siteById(sid)); return why || null; }
/* parties that could take a wing: allies first, then guilds of the Party Finder near the dungeon's level that do not count
   us Rival or Nemesis; four heroes each, their best */
export function wingParties(g, api, sid){
  const s = api.siteById(sid), L = (g.realm.rivals && g.realm.rivals.list) || [], allies = new Set((api.pacts(g) || []).map(p => p.id)), lv = s ? s.level : 50;
  return L.filter(q => q.alive !== false && !q.cult && (q.heroes || []).length >= GR.party && ((q.stand || 0) > -10 || allies.has(q.id))).map(q => { const hs = q.heroes.slice().sort((a, b) => b.lv - a.lv).slice(0, GR.party);
    return {id: q.id, name: q.name, ally: allies.has(q.id), cls: hs.map(h => h.cls), lv: Math.round(hs.reduce((a, h) => a + h.lv, 0)/hs.length)}; })
    .filter(p => Math.abs(p.lv - lv) <= 10).sort((a, b) => (b.ally - a.ally) || Math.abs(a.lv - lv) - Math.abs(b.lv - lv) || a.id - b.id); }
/* the Steward's proposal: the Company in the first wing, the two best parties in the others */
export function proposeGraid(g, api, sid){ const D = raidOf(api, sid); if (!D) return null; const P = wingParties(g, api, sid);
  return {site: sid, name: D.name, grade: D.grade, wings: D.wings, parties: P.slice(0, 2), choices: P.slice(0, 6)}; }
/* send it: the Company is bound for the dungeon (its next stop), the plan kept until it goes in */
export function launchGraid(g, api, plan){ const why = graidWhy(g, api, plan && plan.site); if (why) return why; if (!plan.parties || plan.parties.length !== 2) return 'Two parties are needed beside the Company';
  if (!api.setNext(g, plan.site)) return 'The Company cannot go there yet'; const G = fixGraid(g);
  G.plan = {site: plan.site, name: plan.name, wings: plan.wings, parties: plan.parties.map(p => Object.assign({}, p)), set: dayOf(g)};
  hookNow(g, 'graid:set'); feed(g, `A guild raid is set on ${plan.name}: the Company takes ${plan.wings[0]}, ${plan.parties[0].name} ${plan.wings[1]}, ${plan.parties[1].name} ${plan.wings[2]}.`, {good: true}); return null; }
/* a raid set and never reached goes stale after a week (sim/changes.js worldDay) */
export function graidDay(g){ const G = g.realm && g.realm.graid; if (G && G.plan && dayOf(g) - G.plan.set > GR.week){ feed(g, `The guild raid on ${G.plan.name} has lapsed: the Company never got there, and the other parties went home.`); G.plan = null; } }
export function cancelGraid(g){ const G = fixGraid(g); if (G.plan){ feed(g, `The guild raid on ${G.plan.name} is called off.`); G.plan = null; } }

/* the raid in the contract's options (sim/trip.js contractOpts, the Company's only): the other wings settled from their
   parties' strength on the raid's own stream; who reaches the heart, whether the Company goes round for a lever, and the
   party that fights beside it there. Returns {graid, floors, meet, bossK} or null */
export function graidOpts(g, site, seed, NF, lv){
  const G = fixGraid(g), P = G.plan; if (!P || P.site !== site.id) return null; const r = rng(hashSeed('graid', seed >>> 0, site.id)), K = GR.pWin;
  const wings = P.parties.map((p, i) => { const pw = Math.max(K.lo, Math.min(K.hi, K.base + K.per*(p.lv - lv))); return {wing: P.wings[i + 1], name: p.name, id: p.id, n: p.cls.length, cls: p.cls, lv: p.lv, pulled: r() < pw}; });
  const pulled = wings.filter(w => w.pulled), fell = wings.length - pulled.length;
  const out = {graid: {name: P.name, wings: [P.wings[0]].concat(wings.map(w => w.wing)), parties: wings, fell, round: fell === 1, shut: fell >= 2}, floors: NF + (fell === 1 ? 1 : 0), bossK: pulled.length ? GR.heart : 1, meet: null};
  if (pulled.length){ const cls = pulled.flatMap(w => w.cls).slice(0, 8), lvs = pulled.map(w => w.lv), q0 = pulled[0];
    out.meet = {who: 'rival', id: q0.id, name: q0.name, cols: null, n: cls.length, cls, lv: Math.round(lvs.reduce((a, b) => a + b, 0)/lvs.length), siteLv: lv, temper: 'friendly', head: out.floors - 1 + .2, brawl: false, pace: 1, uid: q0.id, graid: true}; }
  return out;
}
/* the raid has ended (sim/guild.js settle, the Company's contract): the week's mark, the record, the feed. The haul is
   already shared by heads with those who came to the heart (sim/meet.js) */
export function graidSettle(g, run){ const G = fixGraid(g), O = run.ropts && run.ropts.graid; if (!O || run.squadName) return null; const R = run.result || {}, day = dayOf(g);
  G.last[run.site] = day; G.plan = null;
  const rec = {day, site: run.site, name: O.name, won: !!R.won, shut: O.shut, round: O.round, with: O.parties.map(p => ({name: p.name, pulled: p.pulled}))}; G.log.push(rec); if (G.log.length > 30) G.log.splice(0, G.log.length - 30);
  const fellW = O.parties.filter(p => !p.pulled).map(p => p.name);
  hookNow(g, O.shut ? 'graid:shut' : R.won ? 'graid:won' : 'graid:lost'); feed(g, O.shut ? `The guild raid on ${O.name} ended at the heart's door: ${fellW.join(' and ')} fell back from their wings, and no lever opened the way.` : R.won ? `The guild raid on ${O.name} is won: the master at its heart is down${O.round ? `, the Company having gone round for ${fellW[0]}'s lever` : ''}.` : `The guild raid on ${O.name} failed at the heart; everyone came out carrying their own.`, R.won ? {good: true} : {bad: true});
  return rec; }
/* the continuity engine's eye: a plan never names a dungeon that is not a raid dungeon, never two parties of one guild */
export function graidFaults(g, api){ const G = g.realm && g.realm.graid, out = []; if (!G || !G.plan) return out; if (!raidOf(api, G.plan.site)) out.push(`a guild raid set on ${G.plan.site}, not a raid dungeon`);
  if ((G.plan.parties || []).length !== 2) out.push('a guild raid without two parties beside the Company'); if (new Set((G.plan.parties || []).map(p => p.id)).size < (G.plan.parties || []).length) out.push('one guild in two wings of a guild raid');
  return out; }

export const GRAID_TIPS = {
  guildRaid: {title: 'A guild raid', what: 'Three parties take the three wings of one huge dungeon at once. A lever at the end of each outer wing opens the way into the heart, where the master waits.', forWhat: 'The biggest fights in the realm, shared with two other guilds\' parties, the haul by heads.', how: `From rank ${GR.rank}, open a grand dungeon's sheet (Grade ${['', 'I', 'II', 'III', 'IV', 'V'][GR.grade]} and up) and press GUILD RAID: the Steward proposes two parties, you change them and send it. Each raid dungeon once a week.`, page: 'guildraids'},
  graidWing: {title: 'A wing and its lever', what: 'Each party works its own wing to a lever at its end. Pulled, the lever opens one of the heart\'s two locks.', forWhat: 'Two levers open the heart.', how: 'A party that falls back leaves its lever unpulled: the Company goes round for it, a floor more of its own way. If two parties fall back the raid ends at the heart\'s door.', page: 'guildraids'},
  graidHeart: {title: 'The heart', what: 'The master\'s hall at the bottom of a raid dungeon, where every party that pulled its lever comes to fight beside the Company.', forWhat: 'A master made strong enough for several parties, and its hoard shared by heads.', how: 'Reached at the end of the Company\'s own wing once the levers are pulled.', page: 'guildraids'}};
