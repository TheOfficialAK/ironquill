/* The legendary dungeons (docs in world-growth/endgame-plan.md part C and legendary-1-plan.md): twelve vast floors in three
   parts, walked on the epic engine (sim/epic.js) as a journey of kind 'legend', as the Unending's climbs are. Every floor is
   a real contract of one floor, saved as its seed and steps; health carries over from floor to floor; two camps part the
   three legs, and at each the parties push on, or go home and come back to it within LEG.keep days.
   - never the Company alone: a second party of ours or a friendly guild's, a third if he likes (sim/waitroom.js, the
     climb's own muster, rides and lobby);
   - its level follows the levels of the guild's best, never their gear, never falls, and is fixed as they set out;
   - away, a floor under way plays on as any contract does, and then they wait where they stand: the realm goes on.
   Nothing here is offered until a dungeon's `open` says so. State g.realm.legend {sites: {id: {lv, best, clears, shut,
   got}}, party}: missing means none. Nothing here reads a random stream. */
import { LEGEND } from './ownhook.js';
import { EPICS, fixEpics } from './epic.js';
import { dayNo, GRADES, powerCap } from './realm.js';
import { rng, hashSeed } from './rng.js';
import { isHealer } from './classes.js';
import { KARN_GEAR, KARN_IDS, karnPiece, karnSuits } from './karngear.js';
import { makeRenowned } from './items.js';
import { eachHeld } from './renownplay.js';
import { byServed } from './served.js';
import { goods } from './pack.js';
import { addToStash } from './guild.js';

export const LEG = {lead: 2, asc: .4, past: 5, top: 115, near: 10, heads: 4, keep: 14, shut: 28, rest: .3, floor: .45};      // (rest: how much of what they lack is mended on the stair between two floors; floor: nobody begins one under this)
const F = (id, name, part, o) => Object.assign({id, name, part, k: 'deep'}, o);
/* the dungeons: each floor's name and what it is laid as (sim/vast.js kinds where it has one), the camps between */
export const LEGENDS = {
  crucible: {id: 'crucible', gear: {ids: KARN_IDS, of: KARN_GEAR, make: karnPiece, suits: karnSuits}, name: 'The Crucible Under Karn', from: 'cinderhold', after: 'levygate', low: 84, open: false, country: 'ash', region: 'cinder', terrain: 'ash',
    parts: [{set: 'tenement', fams: ['kept']}, {set: 'forge', fams: ['kept', 'poured']}, {set: 'forge', fams: ['poured']}],
    stages: [
      F('stair', 'The Ninth Stair', 1, {words: 'A street of stairs going down between house fronts, and no street lamp on it lit.', boss: {fam: 'kept', form: 'renttaker', name: 'The Rent-Taker'}}), F('court', 'Washing Court', 1, {words: 'Lines of washing seven storeys up, and somebody still taking it in.', boss: {fam: 'kept', form: 'renttaker', name: 'The Rent-Taker'}}), F('landings', 'Two Landings', 1, {words: 'The stair is broken, and each party took its own way across from the other.', vast: 'split', boss: {fam: 'kept', form: 'gaffer', name: 'The Gaffer'}}), F('row', 'The Long Row', 1, {words: 'A covered street, one door after another.', vast: 'row', k: 'master', boss: {fam: 'kept', form: 'knocker', name: 'The Knocker-Up'}}),
      {id: 'chapel', name: 'The works\' chapel', k: 'haven', camp: 1, words: 'Pews pushed back, one good window, and a fire for each party.'},
      F('hoist', 'The Hoist', 2, {words: 'Down in an iron cage, stopping where it liked.', boss: {fam: 'kept', form: 'gaffer', name: 'The Gaffer'}}), F('lofts', 'The Pattern Lofts', 2, {words: 'Racks of wooden shapes, some of them people.', boss: {fam: 'kept', form: 'patternmaker', name: 'The Pattern-Maker'}}), F('chain', 'The Chain Road', 2, {words: 'One party up on the gantry, the other on the casting floor under it.', vast: 'split', boss: {fam: 'kept', form: 'gaffer', name: 'The Gaffer'}}), F('ladle', 'The Ladle Hall', 2, {words: 'The hall where the metal was carried over people\'s heads.', vast: 'hall', k: 'master', boss: {fam: 'kept', form: 'tilter', name: 'The Tilter'}}),
      {id: 'rest', name: 'The tappers\' rest', k: 'haven', camp: 2, words: 'A low brick vault, a warm floor, and a row of clogs by the door.'},
      F('beds', 'The Cooling Beds', 3, {words: 'Castings in rows, set out to cool.', boss: {fam: 'poured', form: 'twincast', name: 'The Twin-Cast'}}), F('sluices', 'Two Sluices', 3, {words: 'A river of metal, and a gate on either side of it.', vast: 'split', boss: {fam: 'poured', form: 'twincast', name: 'The Twin-Cast'}}), F('finishing', 'The Finishing Rooms', 3, {words: 'Faces on shelves, waiting to be fitted.', boss: {fam: 'kept', form: 'patternmaker', name: 'The Pattern-Maker'}}), F('pour', 'The Pour', 3, {words: 'Where it all comes from.', vast: 'hall', k: 'master', boss: {fam: 'poured', form: 'forewoman', name: 'The Forewoman'}})]}};
export const legendId = id => 'legend:' + id;
export const isLegendId = id => String(id || '').startsWith('legend:');
export function fixLegend(g){ const R = g.realm, L = R.legend || (R.legend = {sites: {}}); if (!L.sites) L.sites = {}; return L; }
const siteOf = (g, id) => { const L = fixLegend(g); return L.sites[id] || (L.sites[id] = {lv: 0, clears: 0}); };

/* ---------------------------------------------------------------- how deep it lies: levels, never gear, never back */
/* a hero's level as it counts here: past 100 by the ranks of Ascension, a little each */
const counted = h => { const r = (h.asc && h.asc.rank) || 0; return (h.lv || 1) + LEG.asc*Math.min(10, r) + Math.max(0, Math.floor((r - 10)/LEG.past)); };
export function legendLevel(g, id){ const D = LEGENDS[id], S = siteOf(g, id), C = ((g.company || {}).members || []).map(n => g.heroes[n]).filter(Boolean).map(counted).sort((a, b) => b - a).slice(0, 4);
  const read = C.length ? Math.round(C.reduce((a, b) => a + b, 0)/C.length) + LEG.lead : 0; return Math.min(LEG.top, Math.max(D.low, S.lv || 0, read)); }

/* ---------------------------------------------------------------- who may go */
/* why nobody can set out for it now, or null */
export function legendWhy(g, id){ const D = LEGENDS[id], S = D && siteOf(g, id); if (!D) return 'That dungeon is not known.'; if (!D.open && !LEGEND.trial) return 'The way in has not been found.';
  if (S.shut && dayNo(g) < S.shut) return `Its doors are shut again after the last time, and stay so for about ${S.shut - dayNo(g)} more day${S.shut - dayNo(g) === 1 ? '' : 's'}.`; return null; }
/* whether a party is fit for it: [how many heroes, their callings, their level] -> null, or what it lacks in plain words */
export function legendLacks(g, id, P){ const lv = legendLevel(g, id); if (P.n < LEG.heads) return `${P.n} of them are fit, and it takes ${LEG.heads}`; if (P.lv < lv - LEG.near) return `${Math.ceil(lv - LEG.near - P.lv)} level${Math.ceil(lv - LEG.near - P.lv) === 1 ? '' : 's'} short`;
  if (!(P.cls || []).some(isHealer)) return 'nobody among them heals'; return null; }

/* ---------------------------------------------------------------- the journey, for the epic engine */
function spec(g, id){ const D = LEGENDS[id], stages = D.stages.map((S, i) => { const P = D.parts[(S.part || D.stages.slice(0, i).reverse().find(q => q.part).part) - 1];
    return Object.assign({floors: 1, country: D.country, set: P.set, fams: P.fams, grade: 10, n: D.stages.slice(0, i + 1).filter(q => q.part).length, where: {kind: P.set, terrain: D.terrain, region: D.region}, map: 'gallery', land: {terrain: 'under', region: D.region, open: false}}, S,
      S.k === 'master' ? {boss: S.boss, lair: {fled: 'Both parties fall back the way they came. Nobody is left down there.'}} : S.k === 'haven' ? {stay: 10, map: 'karncamp', land: {terrain: 'under', region: D.region, open: false, camp: S.id}} : {}); });
  return {id: legendId(id), site: id, kind: 'legend', built: true, name: D.name, from: D.from, to: D.from, level: legendLevel(g, id), grade: 10, set: D.parts[0].set, fams: D.parts[0].fams.slice(), where: {kind: D.parts[0].set, terrain: D.terrain, region: D.region},
    giver: {name: 'Osric', look: 'tf_man_d'}, say: '', rescuers: 'the other party', kit: [], rewards: {}, stages}; }
/* registered for a save; a camp kept too long is given back to the dark */
function fill(g){ const E = g.realm.epics, on = E && E.on; for (const id of Object.keys(LEGENDS)){ const k = legendId(id), L = E && E.left && E.left[k]; if (!(on && on.id === k && EPICS[k])) EPICS[k] = spec(g, id);
    if (L && dayNo(g) > L.day + LEG.keep){ delete E.left[k]; tell(g, `Nobody has gone back to ${the(L.havenAt || 'the camp')} in ${the(EPICS[k].name)}. Its people have taken it back, and the next time begins at the top.`); } } }
const tell = (g, text, o) => { const R = g.realm; R.feed = R.feed || []; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
/* a floor's own grade and level: the level fixed as they set out (O.lv) */
const deep = (S, O) => ({grade: Math.min(GRADES.length - 1, 7 + (S.part || 1)), level: O.lv, heat: null, conds: null});      // (its ordinary finds a grade better in each part)
const the = t => t.replace(/^The /, 'the ');
const where = S => ({vast: S.vast || undefined, id: S.id, wits: 3});
/* set out: the level read and kept, the parties beside the Company */
export function startLegend(g, id, party){ const why = legendWhy(g, id); if (why) return why; if (!party || !(party.allies || []).length) return 'It takes two parties at least: the Company and one more.';
  const L = fixLegend(g), S = siteOf(g, id), E = fixEpics(g), k = legendId(id); if (E.on) return 'The Company is on a journey of its own.'; L.party = party; S.lv = legendLevel(g, id); EPICS[k] = spec(g, id); E.go = {id: k, from: LEGENDS[id].from, at: g.clock || 0, watch: true}; return null; }
/* Osric's word at a camp: on, or home and back to it, by how the floors since the last one went and the Charter's care */
function advice(g, O){ const L = O.leg || {down: 0, of: 1}, k = L.down/Math.max(1, L.of), at = {Careful: .25, Steady: .5, Bold: 1}[(g.charter || {}).temperament] || .5; if (!L.of) return {v: 'on', why: 'Osric sees no reason to turn back yet.'};
  return k > at ? {v: 'leave', why: `Osric would go home from here: ${L.down === 1 ? 'one of them was' : `they were ${L.down} times`} struck down since the last rest.`} : {v: 'on', why: L.down ? 'Osric would go on: they were hurt on the way, and not badly.' : 'Osric would go on: nobody was struck down on the way here.'}; }
const begin = (g, O) => { const S = siteOf(g, EPICS[O.id].site); O.lv = S.lv || legendLevel(g, EPICS[O.id].site); O.hp = {}; };
/* the parties beside the Company on a floor: ours as they are now, a guild's as it set out, each no fresher than it left the last */
function allies(g){ const P = fixLegend(g).party; if (!P || !P.allies) return null;
  const L = P.allies.map(a => ({id: a.id, name: a.name, cols: a.cols, own: a.own || undefined, heroes: (a.own ? a.heroes.filter(h => g.heroes[h.name]).map(h => { const H = g.heroes[h.name]; return {name: h.name, cls: H.cls, lv: H.lv || 1, xp: H.xp || 0, perks: (H.perks || []).slice(), acumen: H.acumen, traits: H.traits, sq: a.squad}; }) : a.heroes.map(h => Object.assign({}, h)))})).filter(a => a.heroes.length);
  return L.length ? {allies: L, short: P.allies.some(a => a.short) ? .1 : 0, graid: null} : null; }
/* after a floor: what they take down the stair with them (a little mended on it), our squads grown, the record */
function after(g, O, S, won, run){ const St = siteOf(g, EPICS[O.id].site), R = (run && run.result) || {};
  for (const [n, gr] of Object.entries(R.squadGrow || {})){ const h = g.heroes[n]; if (!h) continue; h.lv = gr.lv; h.xp = gr.xp; h.perks = gr.perks.slice(); }
  { const H = run.heroes || [], down = H.filter(h => h.dead || h.downed || (R.fallen || []).includes(h.name) || (R.injured || []).includes(h.name)).length; O.leg = O.leg || {down: 0, of: 0}; O.leg.down += down; O.leg.of = Math.max(O.leg.of, H.length); }
  O.hp = {}; if (won) for (const h of run.heroes || []){ const f = h.dead ? LEG.floor : Math.max(0, h.hp || 0)/Math.max(1, h.maxHp || 1); O.hp[h.name] = Math.round(Math.max(LEG.floor, f + (1 - f)*LEG.rest)*100)/100; }
  if (won && S.n > (St.best || 0)) St.best = S.n; if (won && S.k === 'master') masterGives(g, O, S, St, run); }
/* its own pieces: a part's master gives one of its part, the first full clear always the last one's. One the guild holds
   already falls again only when it is better than that one. With another guild beside the Company they go turn about, ours
   first; with our own squads all are ours. The strength stops at what a hero of 100 can wear: past it, a deeper visit
   picks the best of more castings. Its own stream, so nothing found elsewhere moves */
export function pieceFor(g, D, part, seed, lv, last){ const G = D.gear, H = byServed(g, Object.keys(g.heroes || {})), ids = G.ids.filter(id => G.of[id].part === part), best = {}; eachHeld(g, it => { if (it && it.karn && ids.includes(it.karn)) best[it.karn] = Math.max(best[it.karn] || 0, it.power || 0); });
  const r = rng(hashSeed('legendgear', seed) >>> 0), L = Math.min(lv, 100), cast = id => { const n = H.find(x => G.suits(id, g.heroes[x].cls)), h = n ? g.heroes[n] : null; let it = null; for (let k = 0; k <= Math.max(0, Math.floor((lv - 100)/5)); k++){ const q = G.make(makeRenowned, r, L, id, h); q.power = Math.min(q.power, powerCap(100, q.rar)); if (!it || q.power > it.power) it = q; } return it; };
  const miss = ids.filter(id => !best[id]), top = ids[ids.length - 1], pick = last && !best[top] ? top : miss.length ? miss[r.int(0, miss.length - 1)] : ids.slice().sort((a, b) => best[a] - best[b])[0];
  const it = cast(pick); return best[pick] && it.power <= best[pick] ? null : it; }
function masterGives(g, O, S, St, run){ const D = LEGENDS[EPICS[O.id].site], P = fixLegend(g).party, guest = ((P && P.allies) || []).find(a => !a.own), last = S.part === D.parts.length, sure = last && !St.clears, turn = St.turn || 0; if (guest) St.turn = turn + 1;
  if (guest && turn % 2 && !sure){ tell(g, `What the master of ${the(S.name)} guarded goes home with ${guest.name} this time. The next is yours.`); return; }
  const it = pieceFor(g, D, S.part, run.seed || S.id, O.lv, last); if (!it) return; it.uid = 'i' + (g.nextItem = (g.nextItem || 1) + 1); St.got = Object.assign({}, St.got, {[it.karn]: dayNo(g)});
  goods(g, it, `from ${the(S.name)}`, x => addToStash(g, x)); tell(g, `${it.name} comes out of ${the(S.name)}, ${it.rar === 'anc' ? 'an ancestral' : it.rar === 'leg' ? 'a legendary' : 'an epic'} piece found nowhere else.`, {good: true}); }
/* the way out is taken by both, beaten or not; a camp reached is kept (sim/epic.js epicLeft) */
const words = {fell: (P, S, O) => `${P.name}: the parties are beaten on ${S.name}. They carry one another back ${O.haven >= 0 ? `to ${the(O.havenAt)}, and home from there` : 'up and out'}. Part of what they found is left behind.`,
  card: (g, O, S, haven) => { const P = EPICS[O.id]; if (!haven) return {title: `${S.name.toUpperCase()} · SAVED`, say: `${S.name} is behind them. They rest a moment on the way down, and the game is saved here.`, opts: [['GO ON DOWN', 'on', 'Both parties go on together.']]};
    const A = LEGEND.advice(g, O); return {title: 'A CAMP · SAVED', say: `The parties are at ${the(S.name)}, rested, the hurt seen to. Going home keeps this camp for about ${LEG.keep} days. ${A.why}`, opts: [['PUSH ON', 'on', 'Down into the next part of it.'], ['GO HOME AND COME BACK', 'leave', 'Out by the way they came; the next time begins from this camp.']]}; },
  left: (P, O) => O.haven >= 0 ? `The parties come home from ${the(P.name)}. Their camp at ${the(O.havenAt)} will keep for about ${LEG.keep} days: going back in begins from there.` : `The parties come home from ${the(P.name)}.`,
  end: (P, O) => `${P.name} is walked to its bottom and up again into daylight, every party of them. Its doors shut behind them, and will stay shut about ${LEG.shut/7} weeks.`};
function done(g, O){ const E = fixEpics(g), St = siteOf(g, EPICS[O.id].site); delete E.done[O.id]; delete E.left[O.id]; St.clears = (St.clears || 0) + 1; St.shut = dayNo(g) + LEG.shut; St.last = dayNo(g); fixLegend(g).party = null; }
LEGEND.fill = fill; LEGEND.deep = deep; LEGEND.where = where; LEGEND.allies = allies; LEGEND.after = after; LEGEND.begin = begin; LEGEND.words = words; LEGEND.done = done; LEGEND.advice = advice;
LEGEND.seed = (g, P, S, tries) => hashSeed('legend', g.realm.seed || 0, P.site, siteOf(g, P.site).clears || 0, S.id, tries || 0, dayNo(g)) >>> 0;

const LT = (title, what, forWhat, how) => ({title, what, forWhat, how, page: 'guildraids'});
export const LEGEND_TIPS = {
  legendGo: LT('Who goes down', 'The parties for one of the realm\'s legendary dungeons: the Company, and one or two more beside it, your own squads or friendly guilds.', 'They walk it together, and on some floors each party has its own way and waits for the other. With your own squads every find is the guild\'s; with another guild its rare pieces go turn about, yours first, and the gold by heads.', 'PICK at least one party that is fit, then gather them. Where nobody is, the page says who is nearest and what they lack. Until they set out, LEAVE in the waiting room calls it off.'),
  legendCamp: LT('A camp on the way down', 'A place inside a legendary dungeon where every party makes its fire, mends and sleeps.', 'From here they push on, or go home. A camp left behind keeps for about two weeks, and the next time begins from it.', 'Reach it by walking the floors above. PUSH ON or GO HOME AND COME BACK on its card; Osric says which he would choose and why. While you are away they wait where they are, and the rest of the realm goes on.')};
