/* Hollow Rifts (M6.5; the M6 design's Part 4, choice 15A, signed off 13 Nov; the details of 15 Nov, r1 A, r2 A, r3 A and B).
   A Rift is a short-lived dungeon torn open in the realm: it opens for about three days, stacks two to four conditions,
   pays for them, and is never a story step.
   - From rank D one is open at a time, a new one every five to seven game days, near the Company's level; from rank A two
     at once, the second the hardest kind (four conditions). (r1 A)
   - Its conditions are drawn from the unlock ladder's floor conditions and auras, Heat's own list and two of the Rifts' own
     (sim/heat.js RIFT_OWN): two at ranks D and C, three from rank B, four only in the hardest from rank A. Heat never adds
     on top (sim/trip.js). (r2 A)
   - It pays like Heat a condition (about an eighth more gold and materials, finer finds: sim/heat.js heatSettle), hangs a
     Rift shard in the trophy room instead of a master's head, counts for the season's deeds (`R.rifts.clears`, read by the
     turning year when it is built), and every clear gives one sure piece of epic or better, fitted to a member of the
     party (r3, the user: "A + B"). Renown as a contract of its grade, under the usual caps.
   - The Charter's RIFTS (THE STEWARD'S, ASK ME, NEVER): the Steward takes them as he takes other work, or leaves them to
     you, or nobody goes. Squads may take one from rank C. Other guilds run them too: one may close a Rift before the
     Company gets there, and the boards say so.
   - The Armoury Plan's Rift sets (G16) read `it.rift` on the sure piece and `R.rifts.clears`; nothing of gear is built here.
   Every roll here is on the Rifts' own stream (hashSeed('rift', ...)), so the realm's other dice are as they were. */
import { hookNow } from './talkhook.js';      /* told to the talk hook (TK, iq-m5-307) */
import { rng, hashSeed } from './rng.js';
import { rankIndex } from './ranks.js';
import { heatPool, drawMods, heatInfo, RIFT_OWN } from './heat.js';
import { SETHOOK } from './sethooks.js';      /* the Rift sets (iq-m5-353, the Armoury Plan's G16) */

export const RIFT = {rank: 'D', squads: 'C', two: 'A', every: [5, 7], open: 3, conds: {F: 2, E: 2, D: 2, C: 2, B: 3, A: 3, S: 3}, hard: 4,
  rival: .15, leg: {4: 0, 5: .1, 6: .18, 7: .26, 8: .34, 9: .42, 10: .5}, fams: ['undead', 'cultist', 'demon', 'fey', 'construct', 'wraith', 'gloom', 'bound']};
export const RIFTS_MODES = ['steward', 'ask', 'never'];
export const RIFTS_WORDS = {steward: 'THE STEWARD\'S', ask: 'ASK ME', never: 'NEVER'};
export const riftsMode = g => { const m = ((g && g.charter) || {}).rifts; return RIFTS_MODES.includes(m) ? m : 'steward'; };
export const setRiftsMode = (g, m) => { if (RIFTS_MODES.includes(m)){ g.charter = g.charter || {}; g.charter.rifts = m; } };
export const riftsOpen = g => !!(g && g.realm && rankIndex(g.realm.rank || 'F') >= rankIndex(RIFT.rank));
export const isRift = s => !!(s && s.dyn === 'rift' && s.rift);

const dayOf = g => Math.floor((g.clock || 0)/1800) + 1;      // (sim/realm.js dayNo: kept here so nothing imports the realm)
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayOf(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
export function fixRifts(g){
  const R = g.realm; if (!R) return null; const F = R.rifts || (R.rifts = {});
  if (F.n == null) F.n = 0; if (F.next == null) F.next = -1; if (!Array.isArray(F.log)) F.log = []; if (!Array.isArray(F.clears)) F.clears = []; if (F.won == null) F.won = 0;
  return F;
}
/* the Rifts the realm has open now (sim/changes.js keeps them in its list of short-lived sites) */
export const openRifts = (g, SITES) => SITES.filter(s => isRift(s) && !s.gone);
/* how many conditions a Rift of this rank carries; the hardest from rank A carries four */
export const condsFor = (rank, hard) => hard && rankIndex(rank) >= rankIndex(RIFT.two) ? RIFT.hard : RIFT.conds[rank] || 2;
/* the Company's level, the middle of its members (a Rift opens near it) */
function coLevel(g){ const M = ((g.company && g.company.members) || []).map(n => g.heroes[n]).filter(Boolean).map(h => h.lv || 1).sort((a, b) => a - b);
  return M.length ? M[Math.floor(M.length/2)] : Math.max(1, ...Object.values(g.heroes || {}).map(h => h.lv || 1)); }

/* once a game day (sim/changes.js worldDay): other guilds' runs close Rifts, a new one tears open when its day comes.
   api: {SITES, GRADES, gradeOfLevel, topGrade, openSite, rivals} from sim/changes.js, so nothing here imports the realm */
export function riftsDay(g, api){
  if (!riftsOpen(g)) return; const F = fixRifts(g), R = g.realm, day = dayOf(g), r = rng(hashSeed('rift', R.seed >>> 0, day)), live = openRifts(g, api.SITES);
  // another guild runs one (never on its first day, never while the Company or a squad is bound there or inside)
  for (const s of live){ if (day <= s.from || api.busy(s.id) || r() >= RIFT.rival) continue;
    const L = s.level, Q = (api.rivals() || []).filter(q => !q.cult && q.alive !== false && (q.heroes || []).length >= 3).map(q => ({q, lv: q.heroes.reduce((a, h) => a + (h.lv || 1), 0)/q.heroes.length})).filter(o => Math.abs(o.lv - L) <= 8);
    if (!Q.length) continue; const {q} = r.pick(Q); s.gone = day; s.takenBy = q.name; F.log.push({day, k: 'theirs', site: s.name, by: q.name});
    api.rivalDeed(q, `Closed ${s.name}, a Hollow Rift of Grade ${api.roman(s.grade)}.`); if (api.rivalSays) api.rivalSays(q, 'rift_closed', {site: s.name}, r); hookNow(g, 'rift:rival'); feed(g, `${q.name} went into ${s.name} and came out with its hoard; the Rift has closed behind them.`); }
  if (F.next < 0){ F.next = day + r.int(1, 3); return; }      // (a guild new to rank D sees its first within a few days)
  // the ordinary Rift on its own clock; from rank A the hardest kind beside it while it is open (two at once at most)
  const two = rankIndex(R.rank || 'F') >= rankIndex(RIFT.two), plain = live.filter(s => !s.rift.hard), hardDue = two && plain.length === 1 && !live.some(s => s.rift.hard) && day > plain[0].from;
  if (!hardDue && (day < F.next || plain.length)) return;
  const hard = hardDue, lv = coLevel(g), top = api.topGrade(g), grade = Math.max(2, Math.min(top, lv >= api.GRADES[10].lv[0] ? 10 : lv >= api.GRADES[9].lv[0] ? 9 : api.gradeOfLevel(lv)));      // (the mythic grades once open, M6.5 1A)
  const fam = r.pick(RIFT.fams), s = api.openSite(g, 'rift', {r, grade, family: fam, rift: true, until: day + RIFT.open});
  if (!s) return;
  const band = api.GRADES[grade].lv; s.level = Math.max(band[0], Math.min(band[1] - 1, lv + r.int(-1, 1)));
  const n = condsFor(R.rank, hard), pool = heatPool(grade, [], s.floors).concat(Object.keys(RIFT_OWN));
  s.rift = {mods: drawMods(pool, n, s.floors, [], hashSeed('riftmods', R.seed >>> 0, F.n), s.id), hard, n: ++F.n};
  s.name = riftName(r, s, fam); s.blurb = riftBlurb(s);
  if (!hard) F.next = day + r.int(RIFT.every[0], RIFT.every[1]); F.log.push({day, k: 'open', site: s.name, grade});
  if (F.log.length > 40) F.log.splice(0, F.log.length - 40);
  { const Q = (api.rivals() || []).filter(q => !q.cult && q.alive !== false); if (Q.length && api.rivalSays && r() < .5) api.rivalSays(r.pick(Q), 'rift_open', {site: s.name}, r); }
  hookNow(g, 'rift:open'); feed(g, `A Hollow Rift has torn open in ${api.regionName(s)}: ${s.name} (grade ${grade}${hard ? ', the hardest kind' : ''}). It will close within ${RIFT.open} days. Inside: ${condWords(s)}.`, {good: true});
}
const RIFT_NAMES = ['The Hollow at {w}', 'The {a} Rift', 'The Tear by {w}', 'The {a} Hollow', 'The Wound in {w}'], RIFT_A = ['Violet', 'Weeping', 'Starless', 'Hungering', 'Silent', 'Glass', 'Turning', 'Bleak'], RIFT_W = ['the Barrows', 'the Old Mill', 'Crowmoor', 'the Hollow Ash', 'Thornfield', 'the Grey Cross', 'Wether Down', 'the Sallows'];
function riftName(r, s){ return r.pick(RIFT_NAMES).replace('{a}', r.pick(RIFT_A)).replace('{w}', r.pick(RIFT_W)); }
function riftBlurb(s){ return `A tear in the world where the ground has opened on somewhere else: halls that should not be there, and things that came through. It closes within a few days, whether anyone goes in or not.${s.rift.hard ? ' This one is the hardest kind.' : ''}`; }
/* "Cursed, Hunted and Short rations" */
export function condWords(s){ const N = ((s && s.rift && s.rift.mods) || []).map(k => (heatInfo(k) || {name: k}).name);
  return N.length < 2 ? (N[0] || 'nothing more') : N.slice(0, -1).join(', ') + ' and ' + N[N.length - 1]; }

/* the Steward's say (sim/realm.js pickContract): may he take this Rift, and how much he leans to it */
export function stewardRift(g, s){ if (!isRift(s)) return {ok: true, lean: 0}; const m = riftsMode(g); return {ok: m === 'steward', lean: m === 'steward' ? 1.5 : 0}; }
/* nobody sets out for a Rift they cannot be in and done with before it closes (squads, rival guilds): done, the clock
   when they would be out again; a Rift goes on its `until` day, so they must be done the day before */
export const riftInTime = (s, done) => !isRift(s) || Math.floor((done || 0)/1800) + 1 < (s.until || 0);
/* a squad may take one from rank C, unless the Charter says NEVER (sim/squads.js) */
export const squadRift = (g, s) => isRift(s) && riftsMode(g) !== 'never' && rankIndex(g.realm.rank || 'F') >= rankIndex(RIFT.squads);
/* the Rift's conditions as the contract's Heat (sim/trip.js contractOpts): never Heat on top */
export const riftHeat = s => isRift(s) ? {n: s.rift.mods.length, mods: s.rift.mods.slice(), rift: true} : null;

/* a contract in a Rift has ended (sim/guild.js settle, before the haul is put away): the sure piece and the shard */
export function riftSettle(g, run, api){
  const s = run.site && api.siteById(run.site); if (!isRift(s) || !run.result || !run.result.won || s.rift.paid) return null;
  const F = fixRifts(g), r = rng(hashSeed('riftpiece', (g.realm.seed >>> 0), s.id)), names = (run.heroes || []).map(h => h.name).filter(n => g.heroes[n]);
  const who = names.length ? names[Math.floor(r()*names.length)] : null, cls = who ? g.heroes[who].cls : 'knight';
  const slot = r.pick(['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'ring', 'amulet']), want = api.capRarity(s.grade, (q => q < (RIFT.leg[s.grade] || 0) ? 'leg' : q < (RIFT.leg[s.grade] || 0)*.7 + .3 ? 'exa' : 'epi')(r()));
  const rar = want === 'com' || want === 'unc' || want === 'rar' ? 'epi' : want;      // (a sure piece of epic or better, whatever the grade)
  let it = api.makeItem(r, run.level || s.level, Math.max(1, s.floors - 1), rar, {slot, kind: api.kindFor(cls, slot)}); it.power = Math.min(it.power, api.powerCap((run.level || s.level) + 1, it.rar));
  { const sp = SETHOOK.riftSetPiece && SETHOOK.riftSetPiece(g, s, run.level || s.level, Math.max(1, s.floors - 1), who); if (sp){ sp.power = Math.min(sp.power, api.powerCap((run.level || s.level) + 1, sp.rar)); sp.uid = it.uid; it = sp; } }      // now and then a Rift set's piece instead (iq-m5-353, G16)
  it.rift = s.name; it.riftFor = who; if (g.themes && g.themes.id) it.season = g.themes.id;      // (the themed season's Rift set, the Armoury Plan's G16, reads it.season, M6.4)      // (the Armoury Plan's Rift sets, G16, read these)
  run.items.push(it); s.rift.paid = true; s.gone = dayOf(g);      // gone for good once cleared, at once (iq-m5-324b: a cleared Rift stayed on the map, "Cleared 1 time", while the Company camped by it)
  // the trophy: a shard of it, or for the hardest kind its heart-shard on a board of its own (CG2, view/trophyart.js 'rift:hard')
  if (!g.trophies) g.trophies = []; if (!g.trophies.some(t => t.site === s.id)) g.trophies.push(s.rift.hard ? {site: s.id, name: `The heart-shard of ${s.name}, a Rift of the hardest kind`, grade: s.grade, day: dayOf(g), look: 'rift:hard', rift: 'hard'}
    : {site: s.id, name: `A shard of ${s.name}`, grade: s.grade, day: dayOf(g), look: 'rift:shard'});
  if (s.grade === 9) g.realm.mythicIX = (g.realm.mythicIX || 0) + 1;      // (a Rift of Grade IX counts towards Grade X, sim/realm.js mythicTop)
  // the collections (CG2, the collections design signed off 17 Nov): the Hall of Fame's count, noted before the clear below is
  // written; the hardest kind now and then gives up one of the Rifts' own relics (never sure), and a Rift the Company closes
  // now and then one of the Rifts' curios (one at a time, never one held); each on a stream of its own, so the piece is as it was
  const finds = {}; if (api.fameRift) api.fameRift(g, {site: s.name, grade: s.grade, n: s.rift.mods.length, hard: !!s.rift.hard, by: run.squadName || 'company'});
  if (s.rift.hard && api.riftRelic){ const id = api.riftRelic(g, rng(hashSeed('riftrelic', (g.realm.seed >>> 0), s.id))); if (id){ const from = `${run.squadName || 'The Company'} found it in the last hall of ${s.name}`; if (run.squadName) api.gainRelic(g, id, from); else api.relicFound(g, id, from); finds.relic = id; } }
  if (!run.squadName && api.riftCurio){ const c = api.riftCurio(g, rng(hashSeed('riftcurio', (g.realm.seed >>> 0), s.id))); if (c && api.findCurioId(g, c.id, s.id, who, `Found in the last hall of ${s.name}`)) finds.curio = c.name; }
  if (api.markDeed){ api.markDeed(g, 'rift_first'); if (s.rift.hard) api.markDeed(g, 'rift_hard'); if (s.grade >= 9) api.markDeed(g, 'rift_mythic'); }
  if (finds.relic || finds.curio || s.rift.hard) F.finds = Object.assign({day: dayOf(g), site: s.name, hard: !!s.rift.hard}, finds);
  F.won++; F.clears.push({day: dayOf(g), site: s.name, grade: s.grade, n: s.rift.mods.length, hard: !!s.rift.hard, by: run.squadName || 'company'}); if (F.clears.length > 60) F.clears.splice(0, F.clears.length - 60);
  F.log.push({day: dayOf(g), k: 'ours', site: s.name, by: run.squadName || null});
  hookNow(g, run.squadName ? 'squad:won' : 'rift:closed', run.squadName ? {who: (run.heroes || []).map(h => h.name).filter(n => g.heroes[n])} : null); feed(g, `${run.squadName || 'The Company'} closed ${s.name}: ${s.rift.hard ? 'its heart-shard' : 'a shard of it'} for the trophy room, and ${it.name} for ${who || 'the stash'}${finds.curio ? `; and ${finds.curio.replace(/^A /, 'a ').replace(/^An /, 'an ')} for the cabinet` : ''}.`, {good: true});
  if (run.result){ run.result.riftPiece = it.name; if (finds.relic) run.result.riftRelic = finds.relic; if (finds.curio) run.result.riftCurio = finds.curio; }
  return it;
}
/* the site sheet's lines (view/hud.js siteSheet) */
export function riftLines(g, s){ if (!isRift(s)) return null; const left = Math.max(0, (s.until || 0) - dayOf(g));
  return {title: s.rift.hard ? 'A HOLLOW RIFT, THE HARDEST KIND' : 'A HOLLOW RIFT', conds: s.rift.mods.map(k => heatInfo(k) || {name: k, what: ''}),
    when: left <= 0 ? 'It closes today.' : left === 1 ? 'It closes within a day.' : `It closes within ${left} days.`, pays: 'Each condition pays like a step of Heat, a shard for the trophy room and one sure piece of epic or better.', mode: riftsMode(g)}; }
/* the continuity engine's eye: a Rift is never a story step, never open past its time, two at most */
export function riftFaults(g, SITES){ const out = [], day = dayOf(g), live = openRifts(g, SITES);
  if (live.length > 2) out.push(`${live.length} Rifts open at once`);
  for (const s of live){ if (s.quest) out.push(`${s.name} is a quest's dungeon`); if (day > (s.until || 0) + 2) out.push(`${s.name} open past its time`); if (!s.rift.mods.length || s.rift.mods.length > 4) out.push(`${s.name} has ${s.rift.mods.length} conditions`); }
  return out; }

export const RIFT_TIPS = {
  rift: {title: 'A Hollow Rift', what: 'A short-lived dungeon torn open in the realm, with two to four conditions stacked inside it. It closes within about three days.', forWhat: 'Harder going that pays: each condition as a step of Heat, a shard for the trophy room, and one sure piece of epic or better for every clear.', how: `From rank ${RIFT.rank} one opens every five to seven days near the Company's level, two at once from rank ${RIFT.two}. Send the Company with GO HERE NEXT on its sheet, or let the Steward take it under the Charter's RIFTS. Other guilds may close it first.`, page: 'rifts'},
  riftHard: {title: 'The hardest kind of Rift', what: 'From rank A the second Rift open is the hardest kind: four conditions at once.', forWhat: 'The richest of the Rifts for a strong Company.', how: 'It opens on its own beside the other once the guild is rank A. Bar nothing: a Rift\'s conditions are its own.', page: 'rifts'},
  riftsMode: {title: 'RIFTS', what: 'The Charter\'s word on Hollow Rifts: THE STEWARD\'S (he takes them when they suit), ASK ME (only when you send the Company), NEVER (nobody goes, squads included).', forWhat: 'Your say over how often the guild goes into the Rifts.', how: 'On the CHARTER tile of the Guild screen, under RIFTS. Squads may take a Rift from rank C unless it says NEVER.', page: 'rifts'},
  riftShard: {title: 'A Rift shard', what: 'A splinter of a closed Rift, mounted in the trophy room where a master\'s head would hang.', forWhat: 'The guild\'s record of the Rifts it has closed.', how: 'Clear a Hollow Rift: the shard comes home with the haul.', page: 'rifts'},
  riftHeart: {title: 'A Rift\'s heart-shard', what: 'The black heart of a Rift of the hardest kind, a spire of dark crystal bound in iron on its own board in the trophy room.', forWhat: 'The guild\'s record of the hardest Rifts it has closed.', how: 'From rank A close the hardest kind of Hollow Rift (four conditions): its heart-shard comes home with the haul instead of a plain shard.', page: 'rifts'},
  riftPiece: {title: 'A Rift\'s sure piece', what: 'Every Rift cleared gives one piece of epic or better, fitted to someone in the party, legendary more often at the higher grades.', forWhat: 'A sure reward for the harder going.', how: 'Clear a Hollow Rift. It comes home in the haul, marked as the Rift\'s.', page: 'rifts'}};
for (const [k, O] of Object.entries(RIFT_OWN)) RIFT_TIPS['heat:' + k] = {title: O.name, what: O.what, forWhat: 'One of a Hollow Rift\'s own conditions: harder going for more in the packs home.', how: 'Met only inside Hollow Rifts, never on the Heat dial.', page: 'rifts'};
