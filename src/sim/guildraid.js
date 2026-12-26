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
   How it plays (since iq-m5-330b, the user: "every party on the same floors, played live together"): one contract, every
   party in it as real heroes (sim/parties.js): the two outer wings first, each led by its own party to the lever at its
   end, then the Company's own wing down to the heart; everyone fights every fight together, and if the raid turns, every
   party falls back together carrying its own. The haul is shared by heads; renown as a contract of the grade, under the
   usual caps; the floors' foes and the master grow with every party, each counting a little less than the one before.
   The squads' own parties are a hook for later (`GR_HOOKS`). Never a story step; nothing else's dice move. */
import { emJoins, emParty, emRide } from './emeritus.js';      // Alastair in battle (1 Dec)
import { hookNow } from './talkhook.js';      /* told to the talk hook (TK, iq-m5-307) */
import { rng, hashSeed } from './rng.js';
import { rankIndex } from './ranks.js';
import { notePerf } from './guildperf.js';
import { SITES, siteById, blocked } from './realm.js';
import { isGreat } from './trip.js';
import { setNext } from './company.js';
import { pacts, allyParty, allyFighters } from './together.js';
import { waysTo, setWay, homeFrom, huntTripOf } from './squadway.js';      // the guild's own squads in a wing (iq-m5-353)
import { fixSquads } from './squads.js';
import { gainXp, xpUnit, xpShare } from './realm.js';
/* the realm's parts the raid reads, by getters so no import is read before it is ready (the modules import each other) */
export const GRAID_API = {get SITES(){ return SITES; }, get siteById(){ return siteById; }, get blocked(){ return blocked; }, get isGreat(){ return isGreat; }, get setNext(){ return setNext; }, get pacts(){ return pacts; }};

export const GR = {rank: 'B', grade: 5, week: 7, most: 4, party: 4, coMax: 6, heart: 1.3, pWin: {base: .72, per: .04, lo: .25, hi: .95}};
/* the hooks M6.5 left (iq-m5-353): the guild's own squads take a wing (wingParties, launchGraid, graidOpts, graidSettle),
   and a party beside the Company watched live (view/hud.js WATCH A PARTY, view/world.js: the camera follows it) */
export const GR_HOOKS = {squads: 'iq-m5-353', watchWing: 'iq-m5-353'};
const DAYS_S = 1800*24;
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
    .filter(p => Math.abs(p.lv - lv) <= 10).sort((a, b) => (b.ally - a.ally) || Math.abs(a.lv - lv) - Math.abs(b.lv - lv) || a.id - b.id)
    .concat(squadParties(g, sid, lv)); }
/* the guild's own squads that could take a wing (iq-m5-353, GR_HOOKS.squads): three fit or more, near the dungeon's level,
   with a way there by the roads from wherever they are (sim/squadway.js), never one already on a hunt or held for a raid */
export function squadParties(g, sid, lv){
  if (!g.squads || !(g.squads.list || []).length) return [];
  let W = []; try { W = waysTo(g, sid, {}); } catch (e){ return []; }
  return W.filter(e => !huntTripOf(e.q)).map(e => { const hs = e.fit.slice(0, GR.party).map(n => g.heroes[n]).filter(Boolean);
    return {id: 'sq' + e.q.id, squad: e.q.id, name: e.q.name, ally: false, own: true, cls: hs.map(h => h.cls), lv: Math.round(hs.reduce((a, h) => a + (h.lv || 1), 0)/Math.max(1, hs.length)), names: e.fit.slice(0, GR.party), arrive: e.arrive}; })
    .filter(p => p.names.length >= 3 && Math.abs(p.lv - lv) <= 10); }
/* the Steward's proposal: the Company in the first wing, the two best parties in the others */
export function proposeGraid(g, api, sid){ const D = raidOf(api, sid); if (!D) return null; const P = wingParties(g, api, sid);
  return {site: sid, name: D.name, grade: D.grade, wings: D.wings, parties: P.slice(0, 2), choices: P.slice(0, 6)}; }
/* send it: the Company is bound for the dungeon (its next stop), the plan kept until it goes in */
export function launchGraid(g, api, plan){ const why = graidWhy(g, api, plan && plan.site); if (why) return why; if (!plan.parties || plan.parties.length !== 2) return 'Two parties are needed beside the Company';
  if (!api.setNext(g, plan.site)) return 'The Company cannot go there yet'; const G = fixGraid(g);
  G.plan = {site: plan.site, name: plan.name, wings: plan.wings, parties: plan.parties.map(p => Object.assign({}, p)), set: dayOf(g)};
  for (const p of G.plan.parties) if (p.squad != null){ const e = waysTo(g, plan.site, {}).find(x => x.q.id === p.squad);      /* a squad of ours rides there by the roads and waits (iq-m5-353) */
    if (e) p.names = p.names.filter(n => e.fit.includes(n));      // only those fit now: hurt or gear worn past fit since the proposal stay home
    if (!e || p.names.length < 3){ p.gone = true; continue; } const T = setWay(g, e, plan.site, p.names.slice(), hashSeed('graidsquad', e.q.id, (g.clock || 0) | 0) >>> 0, (g.clock || 0) + GR.week*DAYS_S, {graid: plan.site}); p.arrive = T.arrive; }
  hookNow(g, 'graid:set'); feed(g, `A guild raid is set on ${plan.name}: the Company takes ${plan.wings[0]}, ${plan.parties[0].name} ${plan.wings[1]}, ${plan.parties[1].name} ${plan.wings[2]}.`, {good: true}); if (emJoins(g, 'graid')) emRide(g, 'graid', plan.name, feed); return null; }
/* a raid set and never reached goes stale after a week (sim/changes.js worldDay) */
export function graidDay(g){ const G = g.realm && g.realm.graid; if (G && G.plan && dayOf(g) - G.plan.set > GR.week){ feed(g, `The guild raid on ${G.plan.name} has lapsed: the Company never got there, and the other parties went home.`); squadsHome(g, G.plan); G.plan = null; } }
function squadsHome(g, P){ for (const p of (P && P.parties) || []) if (p.squad != null){ const q = (fixSquads(g).list || []).find(z => z.id === p.squad); if (q && huntTripOf(q) && huntTripOf(q).graid) homeFrom(g, q, g.clock || 0); } }
export function cancelGraid(g){ const G = fixGraid(g); if (G.plan){ feed(g, `The guild raid on ${G.plan.name} is called off.`); squadsHome(g, G.plan); G.plan = null; } }

/* the raid in the contract's options (sim/trip.js contractOpts, the Company's only). Since iq-m5-330b (the user: "joint
   runs and guild raids work TOGETHER, not separately") nothing is settled as it sets out: the two parties go in beside
   the Company as real heroes of the run (sim/parties.js), the three wings parts of one shared route (wingAt: the two
   outer wings first, each led by its own party to the lever at its end, then the Company's own wing down to the heart),
   and the master grows with every party at its heart by the parties' own rule. Returns {graid, floors, allies} or null */
export function graidOpts(g, site, seed, NF, lv){
  const G = fixGraid(g), P = G.plan; if (!P || P.site !== site.id) return null;
  const L = (g.realm.rivals && g.realm.rivals.list) || [];
  const here = p => { if (p.squad == null) return true; const q = (fixSquads(g).list || []).find(z => z.id === p.squad), T = q && huntTripOf(q); return !!(T && T.graid === site.id && T.arrive <= (g.clock || 0)); };      /* a squad of ours only once it is there */
  const sqHeroes = p => p.names.filter(n => g.heroes[n]).map(n => ({name: n, cls: g.heroes[n].cls, lv: g.heroes[n].lv || 1, xp: g.heroes[n].xp || 0, perks: (g.heroes[n].perks || []).slice(), acumen: g.heroes[n].acumen, traits: g.heroes[n].traits, sq: p.squad}));
  const allies = P.parties.filter(here).map(p => { const i = P.parties.indexOf(p); if (p.squad != null) return {id: p.id, name: p.name, own: true, squad: p.squad, cols: null, heroes: sqHeroes(p), wing: P.wings[i + 1]};
    const q = L.find(z => z.id === p.id), hs = q && q.alive !== false ? allyFighters(g, q, GR.party) : (p.cls || []).map((c, j) => ({name: `${['A captain', 'A blade', 'An archer', 'A sister'][j] || 'A hero'} of ${p.name.replace(/^The /, '')}`, cls: c, lv: p.lv}));
    return {id: p.id, name: p.name, cols: q && q.banner ? q.banner.cols || null : null, heroes: hs.map(h => ({name: h.name, cls: h.cls, lv: h.lv || p.lv || lv})), wing: P.wings[i + 1]}; });
  const wings = P.parties.map((p, i) => { const A = allies.find(a => a.id === p.id); return {wing: P.wings[i + 1], name: p.name, id: p.id, n: A ? A.heroes.length : 0, cls: A ? A.heroes.map(h => h.cls) : [], lv: p.lv, pulled: null, squad: p.squad != null ? p.squad : undefined, names: p.squad != null && A ? A.heroes.map(h => h.name) : undefined}; });
  return {graid: {name: P.name, wings: P.wings.slice(), parties: wings, fell: 0, round: false, shut: false, together: true}, floors: Math.max(4, NF), allies, bossK: null, meet: null, em: emJoins(g, 'graid') ? emParty(g) : null}; }
/* the raid has ended (sim/guild.js settle, the Company's contract): the week's mark, the record, the feed. The haul is
   already shared by heads with those who came to the heart (sim/meet.js) */
export function graidSettle(g, run){ const G = fixGraid(g), O = run.ropts && run.ropts.graid; if (!O || run.squadName) return null; const R = run.result || {}, day = dayOf(g);
  G.last[run.site] = day; G.plan = null;
  for (const [n, gr] of Object.entries(R.squadGrow || {})){ const h = g.heroes[n]; if (!h) continue; h.lv = gr.lv; h.xp = gr.xp; h.perks = gr.perks.slice(); if (gr.down) h.injuredUntil = Math.max(h.injuredUntil || 0, (g.clock || 0) + DAYS_S); }      /* our squads' heroes in a wing grow and mend as a contract's (iq-m5-353) */
  if (!R.squadGrow){ const lv = (run.ropts && run.ropts.level) || 50, xp = ((R.stats || {}).xp || 0)*xpUnit(lv);      /* the summary model (time away): our squads' heroes in a wing earn as the Company did, the at-level share */
    for (const p of O.parties) if (p.squad != null && p.names) for (const n of p.names){ const h = g.heroes[n]; if (h && xp > 0){ gainXp(h, n, xp*xpShare(h.lv || 1, lv, lv), g); R.squadGrow = R.squadGrow || {}; R.squadGrow[n] = {lv: h.lv}; } } }
  for (const p of O.parties) if (p.squad != null){ const q = (fixSquads(g).list || []).find(z => z.id === p.squad); if (q && huntTripOf(q)) homeFrom(g, q, g.clock || 0); }
  const lv = R.levers || [];      /* (the levers the shared route reached, iq-m5-330b) */
  if (O.together) O.parties.forEach((p, i) => { p.pulled = lv.includes(i + 1) || !!R.won; });
  const rec = {day, site: run.site, name: O.name, won: !!R.won, shut: O.shut, round: O.round, with: O.parties.map(p => ({name: p.name, pulled: p.pulled, squad: p.squad != null ? p.squad : undefined})), ours: undefined}; G.log.push(rec); if (G.log.length > 30) G.log.splice(0, G.log.length - 30);
  const fellW = O.parties.filter(p => !p.pulled).map(p => p.name);
  hookNow(g, O.shut ? 'graid:shut' : R.won ? 'graid:won' : 'graid:lost'); feed(g, O.shut ? `The guild raid on ${O.name} ended at the heart's door: ${fellW.join(' and ')} fell back from their wings, and no lever opened the way.` : R.won ? `The guild raid on ${O.name} is won: the master at its heart is down${O.round ? `, the Company having gone round for ${fellW[0]}'s lever` : ''}.` : `The guild raid on ${O.name} failed ${O.together && lv.length < 2 ? 'in the wings' : 'at the heart'}; every party came out together, carrying its own.`, R.won ? {good: true} : {bad: true});
  rec.ours = Object.keys(R.squadGrow || {}).length || undefined; return rec; }
/* the parties that went in beside the Company (iq-m5-330b): a joint run's pact warmed and its record (sim/waitroom.js
   jointDone, handed in so the modules need not import each other), every guild's standing nudged by how it went, the feed */
export function alliesSettle(g, run, jointDone){ const R = run.result || {}, A = R.allies || [], s = GRAID_API.siteById(run.site), sn = s ? s.name : 'the dungeon', L = (g.realm.rivals && g.realm.rivals.list) || [];
  for (const a of A){ const q = L.find(z => z.id === a.id); if (!q) continue;
    if (a.joint) jointDone(g, q, sn, !!R.won); else q.stand = Math.max(-100, Math.min(100, (q.stand || 0) + (R.won ? 4 : 2)));
    /* what came of it is theirs too (26 Dec): their own trip there ends as the day did, won or lost (a dungeon won beside
       the Company could go down as a beating), and a party that rode to a guild raid with no trip of its own is counted here */
    if (q.trip && q.trip.site === run.site){ if (R.won) q.trip.fwon = true; else q.trip.lost = true; }
    else if (s){ notePerf(g, q.id, !!R.won, s.grade); if (R.won){ q.clears = (q.clears || q.kills || 0) + 1; q.best = Math.max(q.best || 0, s.grade); } else q.lostRuns = (q.lostRuns || 0) + 1; } }
  if (A.length) g.realm.lastTogether = {day: dayOf(g), with: A[0].name, won: !!R.won, raid: !!(run.ropts && run.ropts.graid)};      /* (the talk's only: sim/talkbank.js fought_together) */
  if (A.some(a => a.joint)) feed(g, `${A.map(a => a.name).join(' and ')} ${R.won ? 'fought every floor of' : 'went into'} ${sn} beside the Company${R.won ? ', the haul shared by heads' : ' and came out with it, carrying their own'}.`, R.won ? {good: true} : {});
  return A.length; }
/* the continuity engine's eye: a plan never names a dungeon that is not a raid dungeon, never two parties of one guild */
export function graidFaults(g, api){ const G = g.realm && g.realm.graid, out = []; if (!G || !G.plan) return out; if (!raidOf(api, G.plan.site)) out.push(`a guild raid set on ${G.plan.site}, not a raid dungeon`);
  if ((G.plan.parties || []).length !== 2) out.push('a guild raid without two parties beside the Company'); if (new Set((G.plan.parties || []).map(p => p.id)).size < (G.plan.parties || []).length) out.push('one guild in two wings of a guild raid');
  return out; }

export const GRAID_TIPS = {
  guildRaid: {title: 'A guild raid', what: 'Three parties take one huge dungeon together, wing by wing. A lever at the end of each outer wing opens the way into the heart, where the master waits.', forWhat: 'The biggest fights in the realm, shared with two other guilds\' parties, the haul by heads.', how: `From rank ${GR.rank}, open a grand dungeon's sheet (Grade ${['', 'I', 'II', 'III', 'IV', 'V'][GR.grade]} and up) and press GUILD RAID: the Steward proposes two parties, you change them and send it. Each raid dungeon once a week.`, page: 'guildraids'},
  graidWing: {title: 'A wing and its lever', what: 'Each outer wing is led by its own party, every other party close behind, to a lever at its end. Pulled, the lever opens one of the heart\'s two locks.', forWhat: 'Two levers open the heart; the Company\'s own wing is the way down to it.', how: 'Every party walks the whole route together: the two outer wings, then the Company\'s wing to the heart. If the raid turns, every party falls back together, carrying its own.', page: 'guildraids'},
  watchWing: {title: 'WATCH A PARTY', what: 'In a dungeon shared with other parties, the camera follows one party beside the Company, then the next, then the whole crowd again.', forWhat: 'Watching a wing\'s own party lead the way to its lever, or a squad of the guild in its wing.', how: 'Tap WATCH A PARTY under the dungeon\'s card while parties go in beside the Company (a guild raid or a joint run); tap again for the next.'},
  graidSquad: {title: 'A squad in a wing', what: 'One of the guild\'s own squads takes a wing of a guild raid in place of another guild\'s party.', forWhat: 'A raid with the guild\'s own heroes in every wing: they grow and mend as on a contract of their own.', how: 'On the raid\'s card the Steward offers any squad near the dungeon\'s level that can get there by the roads; once the raid is set it rides there and waits, and goes home when it is done or called off.'},
  graidHeart: {title: 'The heart', what: 'The master\'s hall at the bottom of a raid dungeon, where every party that pulled its lever comes to fight beside the Company.', forWhat: 'A master made strong enough for several parties, and its hoard shared by heads.', how: 'Reached at the end of the Company\'s own wing once the levers are pulled.', page: 'guildraids'}};
