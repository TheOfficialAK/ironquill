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
import { placeById } from './world.js';

export const FAME_TUNE = {boon: [[4, .02], [8, .04]], wall: 5};      // the standing boon by the highest grade first cleared; rows on the honours board
const FOUNDER = new Set(FOUNDERS.map(f => f.name));
const name0 = s => (s && s.name) || 'a dungeon now gone';

export function fixFame(g){ if (g.fame && g.fame.heroes) return g.fame; const F = g.fame = {from: dayNo(g), heroes: {}, firsts: {}, deep: null};
  // what the save already holds: each grade's first master from the trophies, the deepest dungeon cleared
  for (const t of (g.trophies || []).slice().sort((a, b) => (a.day || 0) - (b.day || 0))){ if (!t || t.named || String(t.site || '').startsWith('named:') || !t.grade) continue; const s = siteById(t.site);
    if (!F.firsts[t.grade]) F.firsts[t.grade] = {day: t.day || 1, site: t.site, name: name0(s) === 'a dungeon now gone' ? (String(t.name || '').split(', master of ')[1] || name0(s)) : name0(s)};
    if (s){ const fl = floorsOf(s); if (!F.deep || fl > F.deep.floors) F.deep = {floors: fl, site: s.id, name: s.name, day: t.day || 1}; } }
  return F; }
const recOf = (F, n) => F.heroes[n] || (F.heroes[n] = {c: 0, m: 0});

/* after every contract (the Company's and the squads'): each hero's count, the guild's firsts and its deepest floor */
export function fameAfter(g, run){ const F = fixFame(g), R = run.result || {}, s = run.site && siteById(run.site), day = dayNo(g);
  for (const h of run.heroes || []){ if (!h || !g.heroes[h.name]) continue; const q = recOf(F, h.name); q.c++; if (R.won) q.m++; }
  if (!s) return; if (R.won && !F.firsts[s.grade]) F.firsts[s.grade] = {day, site: s.id, name: s.name, by: run.squadName || null};
  const fl = R.floors || 0; if (fl && (!F.deep || fl > F.deep.floors)) F.deep = {floors: fl, site: s.id, name: s.name, day}; }

/* the day a hero joined (founders from the first day) and how many days they have served */
export function servedOf(g, n){ const h = g.heroes[n]; if (!h) return 0; const from = FOUNDER.has(n) ? 1 : h.joined != null ? Math.floor(h.joined/DAY) + 1 : (fixFame(g).from || 1); return Math.max(1, dayNo(g) - from + 1); }
const DEED_WORD = {named: 'slew a named monster', deathmark: 'won a Deathmark battle', champion: 'was crowned in the King\'s Lists', bestiary: 'completed a chapter of the Bestiary'};
/* a hero's honours: their local names, their deeds of legend, the rite */
export function honoursOf(g, n){ const h = g.heroes[n]; if (!h) return []; const out = [];
  for (const e of epithetsOf(h)){ const P = placeById(e.place); out.push(`${n} ${e.form}${P ? ` in ${P.name}` : ''}`); }
  for (const k of Object.keys((h.rare && h.rare.deeds) || {})) if (DEED_WORD[k]) out.push(DEED_WORD[k].replace(/^./, m => m.toUpperCase()));
  if (h.rare && h.rare.rite) out.push('Took the Ascended rite');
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
  honours: {title: 'The honours board', what: 'The guild\'s honours carved and gilded on the great hall\'s wall: its first clears and its heroes\' honours.', forWhat: 'Pride; each new honour is added to the board.', how: 'Win honours and first clears; the board fills by itself. Read it in full in THE HALL OF FAME.'}};
