/* Loading a save (iq-m5-131): every build loads and plays on any save an earlier build wrote (tools/savecompat.mjs).
   - a save carries its version (g.saveVer); MIGRATIONS bring an older one up, a step at a time, before fixGuild fills
     whatever else is missing with its defaults (each module's fix* functions, as before)
   - a save from a newer build (a phone still on an older shell) is loaded as it is and keeps its higher version
   - a guild that cannot be read or loaded is never silently replaced: the other copy the game keeps is tried (an older
     build's contract snapshot held the guild too; since iq-m5-145 local storage keeps it once and src/main.js
     recoverLocal tries the copies in IndexedDB, then the cloud's), and only when all fail does a new guild start, with
     the problem said and the unreadable save kept aside (src/main.js keeps it in the backup slot and the save light
     turns red)
   - a contract under way that this build cannot replay from its seed and ticks is ended cleanly: it begins again at
     the dungeon's door (src/main.js startRun), never lost and never a stuck Company
   Pure: no DOM, so the harness runs it in node. */
import { fixGuild } from './guild.js';
import { trimSave } from './trim.js';
import { heroName, namesInUse } from './names.js';
import { SURNAMES } from './people.js';
import { rng, hashSeed } from './rng.js';
import { SETS } from './setdata.js';
import { nameHeld } from './naming.js';
import { lift12 } from './items.js';
import { tidyQuests } from './life.js';      // quests in hand tidied on load (iq-m5-317b)
import { arcsBetween328 } from './arcs.js';
import { retireDragon } from './ashfall.js';      /* the Ashfall War: a roaming dragon retired (save version 9) */      // the story's steps in between (iq-m5-328)
/* every item a guild holds that is a set piece (worn, the stash, the Company's pack, a forward camp's stash) */
export function setPiecesOf(g){ const out = [], add = it => { if (it && typeof it === 'object' && it.set && SETS[it.set.id]) out.push(it); };
  for (const h of Object.values(g.heroes || {})) for (const it of Object.values((h && h.gear) || {})) add(it);
  for (const it of g.stash || []) add(it); for (const it of ((g.company || {}).pack || {}).items || []) add(it); for (const it of ((g.realm || {}).camp || {}).stash || []) add(it);
  return out; }

export const SAVE_VER = 12;
/* each migration brings a save to its version; it takes the parsed guild before fixGuild and changes it in place.
   Write one whenever a field changes meaning or moves (an added field needs none: fixGuild and the fix* functions give
   it its default). Never remove one */
export const MIGRATIONS = {
  // 1 (iq-m5-131): the version is recorded from here on. Saves before it were kept up to date by fixGuild's one-time
  // flags (brynja66c, callings66, gname66e, godhand67e, ...), which stay as they are
  1: () => {},
  // 2 (iq-m5-145, the user's "saves: ok trim"): an older save loses what grows without end and nothing reads (src/sim/
  // trim.js: gone dungeons' records, old finished commissions, the unlearnable books past the log's 40, disbanded
  // guilds' last trips); main.js keeps trimming at every save. The local snapshot's second copy of the guild goes at the
  // next save (src/main.js localSnap)
  2: g => { trimSave(g); },
  // 3 (iq-m5-163, the guild growth's G1): the barracks rises through five tiers and the lodgings open by rank. A barracks
  // tier built keeps its number, so it keeps its beds and gains more (6, 8 and 10 became 8, 12 and 16; beds only grow); a
  // barracks being raised goes on to the same tier; the lodgings start unbuilt. The beds the save had are kept beside it
  // (g.bedsWere) so the policing can hold that none were lost
  3: g => { const R = g.rooms || (g.rooms = {}), t = Math.max(0, Math.min(3, +R.barracks || 0)); R.barracks = t;
    if (g.bedsWere == null) g.bedsWere = [4, 6, 8, 10][t] + (((g.perks || {}).barracks) || 0); },
  // 4 (iq-m5-173, the guild growth's G2): the hold on the beds past the old barracks' is lifted (captains, standing orders,
  // squads paying their own way, the renown pool): the `extra` mark G1 put on a hero who joined into one of them is retired,
  // so every hero may serve in a squad. Nothing else changes: a squad's purse and orders start empty (sim/squads.js
  // fixSquads), the Steward's orders come at the next hour
  4: g => { for (const h of Object.values(g.heroes || {})) if (h && h.extra) delete h.extra; },
  // 5 (iq-m5-190, stress and earned traits): every hero starts at rest, calm, with nothing earned yet; nobody is shaken
  // at the guild (Shaken ends at a camp, sim/stress.js)
  5: g => { for (const h of Object.values(g.heroes || {})){ if (!h || typeof h !== 'object') continue; if (typeof h.stress !== 'number') h.stress = 0; if (!h.earned) h.earned = {honours: [], fear: null, kept: null, found: {}, deeds: {}}; delete h.shaken; } },
  // 6 (iq-m5-302, the Armoury Plan's G6): sets belong to a type of hero. Every set piece the guild holds (worn, in the
  // stash, the Company's pack, a forward camp's stash) records its set's type, and an armour piece the weight it was cut
  // in (it keeps it for whoever wears it; G7's forge refits it). No number moves and nothing comes off: every calling an
  // old set worked for still has it (sim/setdata.js `also`, the policing's "no old bonus lost" and its canary)
  // 7 (iq-m5-304, the Armoury Plan's G8): every rolled legendary and ancestral the guild holds is named once, in the
  // order of its uid, its old name kept for the card's line under it (it.bn); a unique held twice keeps its first and the
  // second becomes a powered legendary with a name of its own (D3A). No number moves but the second unique's power
  7: g => { nameHeld(g); },
  // 8 (iq-m5-328, the story's steps in between): an act's step number moves on past the steps that went in before its
  // waiting step (sim/arcs.js arcsBetween328); an act standing on its waiting step and not begun on it goes back to the
  // first of them. Nothing else moves
  8: g => { arcsBetween328(g); },
  // 9 (the Ashfall War): Ashgrave no longer roams to be hunted, so a dragon roaming in an old save flies off to the Ashgate
  // (a line in the feed); the war is the only way the great beast's mark is met. Nothing else moves
  9: g => { retireDragon(g); },
  // 10 (iq-m5-377): a room project's perk objective is taken on at once; an open one in an old save is accepted now
  // 12 (453, the ranks matter more): every legendary and ancestral anywhere in the save, ours or another guild's, is lifted
  // to what its rank is now worth, with one bonus more (sim/items.js lift12). No piece changes rank, none gets weaker
  12: g => { const seen = new Set(), go = o => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (o.rar && o.slot && Array.isArray(o.affixes)) lift12(o); for (const v of Object.values(o)) go(v); }; go(g); },
  11: g => { renameRepeats(g); },      /* no first or family name twice in the guild (iq-m5-391) */
  10: g => { for (const o of ((g.project || {}).objectives || [])) if (o && o.reward === 'perk' && !o.done) o.accepted = true; },
  6: g => { for (const it of setPiecesOf(g)){ const S = SETS[it.set.id]; it.set.ty = S.type || 'any'; if (['helm', 'chest', 'gloves', 'boots'].includes(it.slot) && !it.cut) it.cut = it.kind; } },
};
export function migrate(g){
  const from = +g.saveVer || 0;
  for (let v = from + 1; v <= SAVE_VER; v++) if (MIGRATIONS[v]) MIGRATIONS[v](g);
  g.saveVer = Math.max(from, SAVE_VER);
  return from;
}
const parse = s => { if (s == null || s === '') return {ok: true, v: null}; try { return {ok: true, v: JSON.parse(s)}; } catch (e) { return {ok: false, err: e.message}; } };
const isGuild = o => !!(o && typeof o === 'object' && !Array.isArray(o) && (o.heroes == null || typeof o.heroes === 'object'));
/* raw: the stored guild (a string); snapRaw: the stored contract snapshot, which keeps a copy of the guild too.
   Returns {guild, source: 'guild' | 'snapshot' | 'new', from, to, migrated, newer, problem} */
export function loadGuild(raw, snapRaw){
  const tries = [], A = parse(raw), B = parse(snapRaw), snapG = B.ok && B.v && B.v.guild;
  if (!A.ok) tries.push('the guild could not be read (' + A.err + ')');
  const cands = [];
  if (A.ok && A.v != null) cands.push(['guild', A.v]);
  if (isGuild(snapG)) cands.push(['snapshot', snapG]);      // (tried only when the first fails)
  if (A.ok && A.v == null && !snapG) return {guild: Object.assign(fixGuild(null), {saveVer: SAVE_VER}), source: 'new', from: SAVE_VER, to: SAVE_VER, migrated: false, newer: false, problem: null};
  for (const [source, g0] of cands){
    if (!isGuild(g0)){ tries.push(`the ${source} copy is not a guild`); continue; }
    try {
      const from = migrate(g0), guild = fixGuild(g0);
      tidyQuests(guild);      /* open quests that can no longer be finished lapse, each with its reason; a legend held out of its place goes back among the LEGENDS (iq-m5-317b; no field changes meaning, so no migration) */
      return {guild, source, from, to: guild.saveVer, migrated: from < SAVE_VER, newer: from > SAVE_VER, problem: tries.length ? tries.join('; ') + `; loaded from the ${source} copy` : null};
    } catch (e){ tries.push(`the ${source} copy did not load (${e.message})`); }
  }
  return {guild: fixGuild(null), source: 'new', from: 0, to: SAVE_VER, migrated: false, newer: false, problem: (tries.join('; ') || 'no save could be loaded') + '; a new guild was started and the old save kept aside'};
}
/* the contract under way: replayed from its seed to the tick it was saved at. (412, an outside review of 411: the replay
   stopped after six seconds of work wherever it had got to and the contract was handed over from there, rewound, and the
   cloud's took those seconds of the screen in one go; a real day-3 save takes about eight in node) It is now a job that is
   only ever handed over whole: replayBegin sets it up, replaySlice plays it on for a slice of time (at least one step),
   and it is done at the saved tick or the contract's end; a slice that moves the contract on not at all ends it as a
   problem (the caller begins the contract again at its door, the save kept aside), never a contract part replayed.
   replayAll runs the slices with a pause between them (main.js: a turn for the screen, never more than RESTORE.slice ms
   of work at a time), and stops with nothing handed over when the caller no longer wants it (still() false: the guild
   changed under it). resumeRun runs the job in one go (the save checks). Each returns the job {run, target, done,
   problem, stuck, cancelled}: run null unless the contract was picked up whole */
export const RESTORE = {slice: 60};
const REPLAY_PROBLEM = m => `the contract could not be picked up where it was (${m}); it begins again at the dungeon's door`;
/* a saved contract that is over (458): the Company is no longer in the dungeon it was fought in, or has gone into another
   since. A finished contract stays in the save till the next one begins, and the launch played the whole of it again unseen,
   minutes of it after a long one, only to let it go: it is let go at once. (An epic's deep is left to the launch, as before) */
export function spentRun(g, s){ const T = g && g.realm && g.realm.trip; return !!(s && s.ropts && T && (T.phase === 'delve' ? T.seed !== s.seed : !(T.phase === 'epic' && T.epicDeep))); }
export function replayBegin(s, ctx, newRun){
  if (!s || s.seed == null || !s.ropts) return {run: null, target: 0, done: true, problem: null, none: true};
  try {
    const run = newRun(Object.assign({seed: s.seed, heard: ctx.heard || [], know: s.know || ctx.know || {}, growth: s.growth || ctx.growth || {}, guild: s.guildStart}, s.ropts));
    run.site = s.site; run.ropts = s.ropts; run.guildStart = s.guildStart || null; run.knowAtStart = s.know || Object.assign({}, ctx.know || {}); run.growthAtStart = s.growth || Object.assign({}, ctx.growth || {});
    const J = {run: null, target: s.ticks || 0, done: false, problem: null, slices: 0, live: run};
    if (run.tick >= J.target || run.result) replayEnd(J);
    return J;
  } catch (e){ return {run: null, target: 0, done: true, problem: REPLAY_PROBLEM(e.message)}; }
}
function replayEnd(J){ const run = J.live; J.live = null; if (run.events) run.events.length = 0; J.run = run; J.done = true; return J; }
export function replaySlice(J, step, now, ms){
  if (J.done) return J;
  const run = J.live, t0 = now(), from = run.tick;
  try { do step(run); while (run.tick < J.target && !run.result && now() - t0 < ms); }
  catch (e){ J.live = null; J.done = true; J.problem = REPLAY_PROBLEM(e.message); return J; }
  J.slices++;
  if (run.tick >= J.target || run.result) return replayEnd(J);
  if (!(run.tick > from)){ J.live = null; J.done = true; J.stuck = true; J.problem = REPLAY_PROBLEM(`it stood still at tick ${run.tick} of ${J.target}`); }
  return J;
}
export async function replayAll(J, step, o = {}){
  const now = o.now || (() => Date.now()), ms = o.ms ?? RESTORE.slice;
  while (!J.done){
    if (o.still && !o.still()){ J.live = null; J.done = true; J.cancelled = true; break; }
    replaySlice(J, step, now, ms); if (o.onSlice) o.onSlice(J);
    if (!J.done && o.pause) await o.pause();
  }
  return J;
}
export function resumeRun(s, ctx, newRun, step){
  const J = replayBegin(s, ctx, newRun); while (!J.done) replaySlice(J, step, () => 0, Infinity);
  return {run: J.run, ticks: J.run ? J.run.tick : 0, problem: J.problem};
}
/* a guild from the cloud (src/net/cloud.js adopt), brought up to date like a local one */
export function adoptGuild(g0){ migrate(g0); return fixGuild(g0); }
/* the launch's new guild from zero (src/main.js wipeForLaunch): from nothing, marked with the wipe's id so every other
   device's older guild gives way to it (src/net/cloud.js settle) */
export function newGuildFromZero(id){ const g = fixGuild(null); g.saveVer = SAVE_VER; g.wipe = id; g.wipedAt = Date.now(); return g; }

/* iq-m5-391: a later-joined hero whose first or family name someone earlier in the guild already has is renamed once,
   everywhere the name is held whole (keys, values, "a|b" pair keys); old text lines keep the old name. Never the
   founders, the Company (seats 5 and 6), a stand-in or anyone in the Company's party on a trip under way. */
export function renameRepeats(g){
  const H = g && g.heroes; if (!H) return 0;
  const C = g.company || {}, T = (g.realm && g.realm.trip) || {};
  const keep = new Set([...Object.keys(SURNAMES), ...(C.members || []), ...Object.values(C.stand || {}), ...Object.values(T.stand || {}), ...(T.party || []), ...(T.carry || [])]);
  const order = Object.keys(H).map((n, i) => [n, i]).sort((a, b) => (SURNAMES[b[0]] ? 1 : 0) - (SURNAMES[a[0]] ? 1 : 0) || ((H[a[0]] || {}).joined || 0) - ((H[b[0]] || {}).joined || 0) || a[1] - b[1]).map(x => x[0]);
  const seen = new Set(), map = {};
  const partsOf = n => { const w = n.split(' '); return [w[0], SURNAMES[n] || w[1]].filter(Boolean); };
  for (const n of order){ if (keep.has(n)) for (const p of partsOf(n)) seen.add(p); }
  for (const n of order){
    if (keep.has(n)) continue;
    if (partsOf(n).some(p => seen.has(p))){
      const used = namesInUse(g); used.parts = new Set([...used.parts, ...seen]);
      const nn = heroName(rng(hashSeed('rename391', (g.realm && g.realm.seed) || 0, n)), (H[n] || {}).cls, used);
      map[n] = nn; for (const p of partsOf(nn)) seen.add(p);
    } else for (const p of partsOf(n)) seen.add(p);
  }
  if (!Object.keys(map).length) return 0;
  const fix = v => { if (typeof v !== 'string') return v; if (map[v]) return map[v];
    if (v.includes('|')){ const w = v.split('|'); if (w.some(x => map[x])){ const u = w.map(x => map[x] || x); return u.length === 2 ? u.sort().join('|') : u.join('|'); } } return v; };
  const walk = o => { if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)){ for (let i = 0; i < o.length; i++){ o[i] = fix(o[i]); walk(o[i]); } return; }
    for (const k of Object.keys(o)){ const v = fix(o[k]); walk(v); const k2 = fix(k); if (k2 !== k){ delete o[k]; o[k2] = v; } else o[k] = v; } };
  walk(g);
  for (const [a, b] of Object.entries(map)) if (H[b]) H[b].name = b;
  g.renamed391 = map;      /* old name -> new, for the save checks */
  return Object.keys(map).length;
}
