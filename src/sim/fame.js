/* The Hall of Fame (iq-m5-191, the collections design, signed off 8 Nov): the guild's own records (its first master
   slain at each grade, its deepest dungeon) and each hero's record (contracts, masters slain, honours, scars, days
   served, and who has served longest). Shown in the COLLECTIONS book of the same name and on the great hall's walls in
   the Guild Quarter (view/hallrooms.js, an honours board); once the hall of heroes wing is built its portraits hang
   there. Retired heroes join it when the Dynasty comes, after the end game.
   What an old save already records is read once (the trophies give the firsts and the deepest cleared); what it never
   kept (each hero's count of contracts and masters) is counted from the day the hall was first kept (g.fame.from), and
   the book says so. Its boon is small and joins the others under one cap (sim/collections.js); never XP or renown.
   Deterministic: written only from sim/guild.js settle. */
import { siteById, floorsOf, DAY, dayNo } from './realm.js';
import { FOUNDERS, SCARS, fullName } from './people.js';
import { epithetsOf } from './epithets.js';
import { bestTitles } from './climb.js';
import { placeById } from './world.js';
import { KINDS as BEAST_KINDS, TIERS as BEAST_TIERS } from './beastdata.js';      // the great beasts' names (CG1)
import { fameLine } from './phoenix.js';      // the phoenix's line: its falls and its risings (iq-m5-337e)

export const FAME_TUNE = {boon: [[4, .02], [8, .04]], wall: 5};      // the standing boon by the highest grade first cleared; rows on the honours board
const FOUNDER = new Set(FOUNDERS.map(f => f.name));
const name0 = s => (s && s.name) || 'a dungeon now gone';

export function fixFame(g){ if (g.fame && g.fame.heroes) return fixFame6(g, g.fame); const F = g.fame = {from: dayNo(g), heroes: {}, firsts: {}, deep: null};
  // what the save already holds: each grade's first master from the trophies, the deepest dungeon cleared
  for (const t of (g.trophies || []).slice().sort((a, b) => (a.day || 0) - (b.day || 0))){ if (!t || t.named || String(t.site || '').startsWith('named:') || !t.grade) continue; const s = siteById(t.site);
    if (!F.firsts[t.grade]) F.firsts[t.grade] = {day: t.day || 1, site: t.site, name: name0(s) === 'a dungeon now gone' ? (String(t.name || '').split(', master of ')[1] || name0(s)) : name0(s)};
    if (s){ const fl = floorsOf(s); if (!F.deep || fl > F.deep.floors) F.deep = {floors: fl, site: s.id, name: s.name, day: t.day || 1}; } }
  return fixFame6(g, F); }
/* M6 as built (CG1, the collections design signed off 17 Nov): the great beasts the guild felled by kind (the giants beyond
   a lair as one kind of their own), the rival halls it raided and won at, and the joint runs worked beside another guild.
   Kept as running counts in g.fame (kinds, halls, joint); an older save's are read back once from what it records (the
   beasts' slain list, the War Record), quietly. Each count is noted before its own record is written (sim/beasts.js,
   sim/warband.js, sim/waitroom.js), so nothing is counted twice. Pride only: no boon */
export const FAME6 = {hallsShown: 6};
function fixFame6(g, F){ if (F.m6) return fixFameRift(g, F); F.m6 = dayNo(g); F.kinds = F.kinds || {}; F.halls = F.halls || {}; F.joint = F.joint || {n: 0, won: 0, first: null, last: null};
  const R = g.realm || {}, B = R.beasts, W = R.war;
  for (const s of (B && B.slain) || []) if (s && s.by === 'you' && s.kind) kindIn(F, s.kind, s.day || 1);
  for (const e of (W && W.record) || []){ if (!e) continue; if (e.kind === 'raid' && e.won && e.id != null) hallIn(F, e.id, e.name, e.day || 1); if (e.kind === 'joint') jointIn(F, e.site, !!e.won, e.day || 1); }
 
  return fixFameRift(g, F); }
/* the Hollow Rifts (CG2, the collections design signed off 17 Nov): how many the guild has closed (the Company's and the
   squads'), how many of the hardest kind, and the hardest closed (the hardest kind first, then the most conditions, then the
   deepest grade). Kept in g.fame.rifts as they happen (sim/rifts.js riftSettle, before its clear is written); an older save's
   read back once from the Rifts' own count and the clears it still keeps, quietly. Pride only: no boon */
function fixFameRift(g, F){ if (F.rf) return F; F.rf = dayNo(g); const R = (g.realm || {}).rifts, X = F.rifts = {n: 0, hard: 0, best: null, first: null};
  for (const c of (R && R.clears) || []) if (c) riftIn(X, c, c.day || 1);
  X.n = Math.max(X.n, (R && R.won) || 0); return F; }
const riftRank = c => (c.hard ? 100 : 0) + (c.n || 0)*12 + (c.grade || 0);
function riftIn(X, c, day){ X.n++; if (c.hard) X.hard++; if (X.first == null) X.first = day; if (!X.best || riftRank(c) > riftRank(X.best)) X.best = {site: c.site, grade: c.grade, n: c.n, hard: !!c.hard, day}; }
export function fameRift(g, c){ const F = fixFame(g); riftIn(F.rifts, c, dayNo(g)); }
/* the Hall of Fame's line for them (view/collectsheet.js): {n, hard, best, first} or null */
export function fameRifts(g){ const X = fixFame(g).rifts; return X && X.n ? X : null; }
function kindIn(F, kind, day){ const k = F.kinds[kind] || (F.kinds[kind] = {n: 0, first: day, last: day}); k.n++; k.last = day; }
function hallIn(F, id, name, day){ const h = F.halls[id] || (F.halls[id] = {name: name || 'a guild', n: 0, first: day, last: day}); h.n++; h.last = day; if (name) h.name = name; }
function jointIn(F, site, won, day){ const J = F.joint; J.n++; if (won) J.won++; if (J.first == null) J.first = day; J.last = {day, site: site || null, won: !!won}; }
/* noted as they happen, each before its own record is written */
export function fameBeast(g, kind){ const F = fixFame(g); kindIn(F, kind, dayNo(g)); }
export function fameHall(g, id, name){ const F = fixFame(g); hallIn(F, id, name, dayNo(g)); }
/* the bottom of the Wound in the Shatter reached (sim/northspecial.js woundSettle, M6.11b): the day, once */
export function fameWound(g){ const F = fixFame(g); if (F.wound == null) F.wound = dayNo(g); }
export function fameJoint(g, site, won){ const F = fixFame(g); jointIn(F, site, won, dayNo(g)); }
/* the Hall of Fame's lines for them (view/collectsheet.js): {kinds: [{kind, name, tier, n, first}], halls: [...], joint} */
export function fame6(g){ const F = fixFame(g), order = [...Object.keys(BEAST_KINDS), 'giant'];
  const kinds = order.filter(k => F.kinds[k]).map(k => ({kind: k, name: k === 'giant' ? 'giants beyond a lair' : BEAST_KINDS[k].name, tier: k === 'giant' ? 'giant' : BEAST_KINDS[k].tier, tierName: k === 'giant' ? 'beyond a lair' : BEAST_TIERS[BEAST_KINDS[k].tier].name, n: F.kinds[k].n, first: F.kinds[k].first}));
  const halls = Object.entries(F.halls).map(([id, h]) => Object.assign({id}, h)).sort((a, b) => b.n - a.n || a.first - b.first).slice(0, FAME6.hallsShown);
  return {kinds, halls, joint: F.joint, phoenix: fameLine(((g.realm || {}).beasts || {}).phx)}; }
const recOf = (F, n) => F.heroes[n] || (F.heroes[n] = {c: 0, m: 0});

/* after every contract (the Company's and the squads'): each hero's count, the guild's firsts and its deepest floor */
export function fameAfter(g, run){ const F = fixFame(g), R = run.result || {}, s = run.site && siteById(run.site), day = dayNo(g);
  for (const h of run.heroes || []){ if (!h || !g.heroes[h.name]) continue; const q = recOf(F, h.name); q.c++; if (R.won) q.m++; }
  if (!s) return; if (R.won && !F.firsts[s.grade]) F.firsts[s.grade] = {day, site: s.id, name: s.name, by: run.squadName || null};
  const fl = R.floors || 0; if (fl && (!F.deep || fl > F.deep.floors)) F.deep = {floors: fl, site: s.id, name: s.name, day}; }

/* the day a hero joined (founders from the first day) and how many days they have served */
export function servedOf(g, n){ const h = g.heroes[n]; if (!h) return 0; const from = FOUNDER.has(n) ? 1 : h.joined != null ? Math.floor(h.joined/DAY) + 1 : (fixFame(g).from || 1); return Math.max(1, dayNo(g) - from + 1); }
const DEED_WORD = {named: 'slew a named monster', deathmark: 'won a Deathmark battle', champion: 'was crowned in the King\'s Lists', bestiary: 'completed a chapter of the Bestiary',
  mythic: 'slew the master of a mythic grade', elder: 'brought down an elder beast', rifthard: 'closed the hardest kind of Rift'};      // (the deeds past Grade VIII, CG2)
/* a hero's honours: their local names, their deeds of legend, the rite */
export function honoursOf(g, n){ const h = g.heroes[n]; if (!h) return []; const out = [];
  for (const e of epithetsOf(h)){ const P = placeById(e.place); out.push(`${n} ${e.form}${P ? ` in ${P.name}` : ''}`); }
  for (const k of Object.keys((h.rare && h.rare.deeds) || {})) if (DEED_WORD[k]) out.push(DEED_WORD[k].replace(/^./, m => m.toUpperCase()));
  if (h.rare && h.rare.rite) out.push('Took the Ascended rite');
  for (const t of bestTitles(h)) out.push(`${n} ${t.title}, floor ${t.floor} of ${t.way === 'spire' ? 'the Spire' : 'the Roots'}`);      /* (titles of the Unending, R10 U8) */
  return out; }
export const scarsOf = (g, n) => (((g.heroes[n] || {}).scars) || []).map(k => SCARS[k] ? SCARS[k][0] : null).filter(Boolean);
/* every hero's record, the longest served first among equals; {name, full, cls, lv, c, m, served, honours, scars} */
export function heroRecords(g){ const F = fixFame(g);
  return Object.keys(g.heroes || {}).map(n => { const h = g.heroes[n], q = F.heroes[n] || {c: 0, m: 0}; return {name: n, full: fullName(n, h), cls: h.cls, lv: h.lv || 1, c: q.c, m: q.m, served: servedOf(g, n), honours: honoursOf(g, n), scars: scarsOf(g, n)}; })
    .sort((a, b) => (FOUNDER.has(b.name) - FOUNDER.has(a.name)) || (b.served - a.served) || (b.lv - a.lv) || (a.name < b.name ? -1 : 1)); }
export function longestServed(g){ let best = null; for (const r of heroRecords(g)) if (!best || r.served > best.served) best = r; return best; }

/* its boon: the guild's fame goes ahead of it into towns, by the highest grade it has first cleared */
export function fameBoon(g){ const F = g.fame; let v = 0; if (F && F.firsts) for (const [gr, b] of FAME_TUNE.boon) if (F.firsts[gr]) v = b; return {gold: 0, mend: 0, standing: v}; }
/* what the great hall's walls show (view/hallrooms.js, view/hallmap.js redresses when it changes): the honours board's
   rows (a row a first clear and a row a hero with an honour, up to the board), and a portrait look for each hero with an
   honour for the hall of heroes wing */
export function wallOf(g){ const F = g.fame; if (!F) return {rows: 0, faces: []}; const H = Object.keys(g.heroes || {}).filter(n => honoursOf(g, n).length);
  const hash = s => { let x = 7; for (const c of String(s)) x = (x*31 + c.charCodeAt(0)) >>> 0; return x; };
  return {rows: Math.min(FAME_TUNE.wall, Object.keys(F.firsts || {}).length + H.length), faces: H.slice(0, 6).map(n => hash(n) % 16)}; }
export const fameKey = g => { const W = wallOf(g); return W.rows + ':' + W.faces.join(','); };

export const FAME_TIPS = {
  fame: {title: 'The Hall of Fame', what: 'The guild\'s own records and every hero\'s: contracts, masters slain, honours, scars and days served.', forWhat: 'Honours hang on the great hall\'s walls in the Guild Quarter, and the portraits in the hall of heroes once that wing is built. The guild\'s first clears raise how quickly towns warm to it.',
    how: 'Open COLLECTIONS on the Guild screen, then THE HALL OF FAME. Records fill by themselves as the guild works.'},
  fameFirst: {title: 'The guild\'s first clears', what: 'The first master the guild slew at each grade, and when.', forWhat: 'A first clear at Grade IV, and again at Grade VIII, makes towns warm to the guild a little quicker.', how: 'Clear a dungeon of a new grade to its master.'},
  fameDeep: {title: 'The deepest dungeon', what: 'The deepest floor any of the guild\'s parties has reached.', forWhat: 'A record kept for pride.', how: 'Go deeper: the higher grades and the grand dungeons run longest.'},
  fameHero: {title: 'A hero\'s record', what: 'Contracts gone on, masters slain, honours won, scars carried and days served.', forWhat: 'Kept for pride, and for the Dynasty after the end game, when heroes retire with honours.', how: 'Every contract counts, the Company\'s and the squads\'. Honours come from local names in towns and deeds of legend.'},
  fameFrom: {title: 'Counted since', what: 'The day the Hall of Fame was first kept. Contracts and masters before it were not written down.', forWhat: 'Firsts and the deepest dungeon were read from the trophies.', how: 'Nothing to do: the counts grow from here.'},
  fameKinds: {title: 'Great beasts by kind', what: 'Every kind of great beast the guild has brought down, how often and when first, and the giants slain beyond a lair.', forWhat: 'A record kept for pride. Each kind\'s head hangs in the trophy room, the elder ones on its great wall.', how: 'Hunt the great beasts when their cards come (HUNT IT or HUNT WITH SQUADS) and win; a giant beyond a cleared dungeon\'s lair counts too.'},
  fameHalls: {title: 'Rival halls raided', what: 'The rival guilds whose halls the warband raided and got away from with their takings, and how often.', forWhat: 'A record kept for pride; the raids themselves are on RAIDS AND RANKINGS, RECORD.', how: 'From rank C, scout a rival hall on RAIDS AND RANKINGS under ALLIES, RIVALS AND CALLS on the Guild screen and ride on it, or let the Steward by the Charter\'s RAIDS; a raid that gets away counts.'},
  fameRifts: {title: 'The Hollow Rifts', what: 'How many Hollow Rifts the guild has closed, the Company\'s and the squads\', how many of them the hardest kind, and the hardest closed.', forWhat: 'A record kept for pride; each Rift closed leaves a shard in the trophy room.', how: 'From rank D send the Company into a Rift with GO HERE NEXT on its sheet, or let the Steward by the Charter\'s RIFTS; the hardest kind opens from rank A.'},
  fameWound: {title: 'The Wound in the Shatter', what: 'The deepest floor the Company has reached in the Wound, the largest dungeon in the game, and the day it reached the bottom.', forWhat: 'A record kept for pride; the bottom is where the Star Below waits.', how: 'Send the Company into the Wound in the Shatter by GO HERE NEXT on its sheet; it takes days, the Company camping inside, and each try goes as deep as it can.'},
  fameJoint: {title: 'Joint runs', what: 'Dungeons the Company worked beside another guild\'s party, each in by its own way, and how many were cleared.', forWhat: 'A record kept for pride; each one warms a pact.', how: 'From rank C, join or host a joint run in HEROES, then FINDER, then THE WAITING ROOM, and send the Company.'},
  honours: {title: 'The honours board', what: 'The guild\'s honours carved and gilded on the great hall\'s wall: its first clears and its heroes\' honours.', forWhat: 'Pride; each new honour is added to the board.', how: 'Win honours and first clears; the board fills by itself. Read it in full in THE HALL OF FAME.'}};
