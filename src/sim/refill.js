/* Dungeons that fill up again (iq-m5-188; the design "Dungeons that fill up again", signed off 8 Nov, 15A and 16A, all as
   recommended; docs/designs/m5-designs.md). A lasting dungeon the guild cleared stands quiet for about a week (thin
   pickings while sim/realm.js quietUntil runs, then empty), then fills again and grows as before (realmDay's grown).
   Most times its own kind comes back; about one resettling in four brings new tenants of another family its setting
   breeds (sim/settings.js famsOf), from a lair or the wild close by: they are seen on the move in the feed and the
   towns' news, take a day or three on the road, and only then hold its floors, so nobody appears without travelling.
   They walk its floors in their own looks (trip.js contractOpts gives the roster's main family to them) under the site's
   own master, who keeps its lair, its lore and its trophies (sim/monsters.js siteBosses, untouched). A clear empties it
   again; a contract that fell back leaves it whole (16A, as today). Short-lived dungeons (s.dyn) stay gone; a quest's
   sealed part stays sealed (a quest's own contract keeps its roster); new tenants never count as a first clear.
   Settled from the sim's own stream (the realm's seed, the site, how often it was cleared), so the same clear always
   resettles the same way. The summary model reads the tenants through the roster (sim/away.js summaryMonsters).
   State on the site's record: st.cleared (the day of the last clear), st.fill = {k: 'own' | 'new', day, fam?, from?,
   wild?, at?, told?}. Nothing here is counted for the player. */
import { rng, hashSeed } from './rng.js';
import { SITES, siteById, dayNo } from './realm.js';
import { famsOf } from './settings.js';
import { FAMILIES, famGrade, bossSpec } from './monsters.js';

/* the news of new tenants can be wrong about who they are (iq-m5-265, the user's tick): about one telling in four names
   another family, from its own stream (never the talk's); the true family is never changed, and the Company sees for
   itself when it next goes in (refillAfter). NEWS.wrong the rate */
export const NEWS = {wrong: .25};
export const REFILL = {quiet: 6, jitter: 3, newP: .25, near: 260, travel: [1, 3], speed: 120};      // quiet: days after a clear before it fills (6 to 8); newP: the share of resettlings that bring new tenants; near: how far (map units) a lair may send them from; speed: map units a day on the move
/* each family as tenants, in words: [who they are, a few of them] */
export const TENANT_WORDS = {undead: ['the restless dead', 'a few of the dead'], cultist: ['a cell of the Ashen Cult', 'hooded Cult folk'], beast: ['a pack of grave beasts', 'grave beasts'],
  construct: ['iron guardians of the old smiths', 'old iron walking'], fungal: ['a creeping growth', 'spores on the air'], drowned: ['the drowned', 'the drowned walking'],
  fey: ['the Old Folk', 'lights that move on their own'], demon: ['things out of the pit', 'a smell of brimstone'], barrow: ['barrow dead', 'barrow dead out of their howes'],
  sylvan: ['forest spirits', 'walking trees'], bound: ['bound spirits loosed of their chains', 'loosed spirits'], troll: ['a family of trolls', 'trolls'], giant: ['a giant and its kin', 'a giant\'s tracks'],
  gloom: ['the Sightless', 'the Sightless, feeling their way'], crone: ['a coven of rook-crones', 'rooks by the hundred'], wraith: ['pale spirits', 'cold lights'], brood: ['a spider brood', 'spiders by the thousand'],
  lurker: ['water lurkers', 'something in the black water']};
const WILD = {wood: 'the deep woods', marsh: 'the fen', hills: 'the hills', peaks: 'the high passes', ash: 'the ash wastes', farm: 'the wild country'};
const lasting = s => !!s && !s.dyn && !s.gone;
/* the family that is the site's own kind: its master's, else its setting's commonest */
export function ownKind(s){ if (s.family && FAMILIES[s.family]) return s.family; const b = bossSpec(s); return (b && b.fam) || famsOf(s)[0] || 'undead'; }
/* the families that could move in: those its setting breeds at its grade, other than its own kind */
export function tenantChoices(s){ const own = ownKind(s); return famsOf(s).filter(f => FAMILIES[f] && f !== own && famGrade(f) <= Math.max(1, s.grade || 1)); }
const famsAt = s => s.family && FAMILIES[s.family] ? [s.family] : famsOf(s);
/* where new tenants of a family come from: the nearest lair or dungeon close by that breeds them, else the wild */
export function tenantFrom(s, fam){
  let best = null;
  for (const q of SITES){ if (q.id === s.id || q.gone || q.late || q.x == null || !famsAt(q).includes(fam)) continue; const d = Math.hypot(q.x - s.x, q.y - s.y); if (d > REFILL.near) continue; if (!best || d < best.d || (d === best.d && q.id < best.q.id)) best = {q, d}; }
  return best ? {from: best.q.id, d: best.d} : {wild: WILD[s.terrain] || WILD.farm, d: REFILL.near*.6};
}
/* the resettling of one clear (pure: the same site cleared the same number of times always fills the same way) */
export function resettle(seed, s, clears){
  const r = rng(hashSeed('refill', seed >>> 0, s.id, clears || 0)), quiet = REFILL.quiet + Math.floor(r()*REFILL.jitter), roll = r(), C = tenantChoices(s);
  if (roll >= REFILL.newP || !C.length) return {k: 'own', quiet};
  const fam = C[Math.floor(r()*C.length)], F = tenantFrom(s, fam), days = Math.max(REFILL.travel[0], Math.min(REFILL.travel[1], Math.ceil(F.d / REFILL.speed)));
  return {k: 'new', quiet, fam, from: F.from || null, wild: F.wild || null, days};
}
/* who holds the site now: the tenants' family once they have arrived, else null (its own kind) */
export function tenantsOf(g, s){ const st = g && g.realm && g.realm.sites[s.id], f = st && st.fill; return f && f.k === 'new' && f.at != null && dayNo(g) >= f.at && lasting(s) ? f.fam : null; }
/* new tenants still on the road there (for the towns' news and the site's sheet) */
export function tenantsComing(g, s){ const st = g && g.realm && g.realm.sites[s.id], f = st && st.fill; return f && f.k === 'new' && f.at != null && dayNo(g) < f.at ? f : null; }
/* who the news says they are (pure, by seed, site and clears): the true family three times in four, else another its
   country might send or its own kind */
export function newsSaid(seed, s, clears, fam){ const r = rng(hashSeed('refillnews', seed >>> 0, s.id, clears || 0));
  if (r() >= NEWS.wrong) return fam; const L = famsOf(s).filter(f => FAMILIES[f] && f !== fam); return L.length ? L[Math.floor(r()*L.length)] : fam; }
/* the family the guild has been told of: the truth once seen, else the news (an older record: the truth) */
const told = f => f.seen || !f.said ? f.fam : f.said;
const wordsOf = fam => TENANT_WORDS[fam] || [FAMILIES[fam].plural, FAMILIES[fam].plural];
const fromWords = f => f.from ? (siteById(f.from) || {name: 'a lair close by'}).name : f.wild;
/* the site's sheet's line, once the guild has heard (the feed told it) */
export function heldLine(g, s){
  const st = g.realm.sites[s.id], f = st && st.fill; if (!f || f.k !== 'new' || !lasting(s)) return null;
  const W = wordsOf(told(f));
  return tenantsOf(g, s) ? `${f.seen || !f.said || f.said === f.fam ? 'New tenants' : 'Said to hold it'}: ${W[0]}, come from ${fromWords(f)}, under its old master` : `${cap(W[1])} on the move from ${fromWords(f)}, coming to settle it`;
}
/* the towns' news of them, in a gossip's words */
export function newsLine(g, s){ const st = g.realm.sites[s.id], f = st && st.fill; if (!f || f.k !== 'new' || !lasting(s)) return null; const W = wordsOf(told(f));
  return tenantsOf(g, s) ? `${W[0]} have moved into ${s.name}, come from ${fromWords(f)}; its old master still keeps the lair` : `${W[1]} were seen leaving ${fromWords(f)}, heading for ${s.name}`; }
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
/* the guild's feed, told as they set out and as they arrive (the world's own news) */
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 60) R.feed.splice(0, R.feed.length - 60); };
/* once a day (from sim/realm.js realmDay): cleared dungeons fill again, new tenants set out and arrive */
export function refillDay(g){
  const R = g.realm, day = dayNo(g);
  for (const s of SITES){ if (!lasting(s)) continue; const st = R.sites[s.id]; if (!st || st.state !== 'charted' || !st.clears) continue;
    if (st.cleared == null) st.cleared = st.last || day;      // (a clear from before this build: counted from its last visit)
    const f = st.fill;
    if (!f){ if (day < st.cleared + REFILL.quiet) continue; const P = resettle(R.seed, s, st.clears); if (day < st.cleared + P.quiet) continue;
      if (P.k === 'own'){ st.fill = {k: 'own', day}; continue; }
      st.fill = {k: 'new', day, fam: P.fam, from: P.from, wild: P.wild, at: day + P.days, told: 0, said: newsSaid(R.seed, s, st.clears, P.fam)};
      const W = wordsOf(st.fill.said);
      feed(g, `${cap(W[1])} ${P.from ? `were seen leaving ${fromWords(st.fill)}` : `were seen coming down out of ${P.wild}`}, on the road towards ${s.name}, empty since the guild cleared it.`);
      continue; }
    if (f.k === 'new' && !f.told && day >= f.at){ f.told = 1; const W = wordsOf(told(f));
      feed(g, `${s.name} has new tenants: ${W[0]}, come from ${fromWords(f)}, have settled its halls. Its old master still keeps the lair.`); } }
}
/* a contract there settled (sim/guild.js settleSite): a clear empties it again; a fall back leaves it whole (16A) */
export function refillAfter(g, s, won, company){ const st = g.realm.sites[s.id]; if (!st) return;
  const f = st.fill; if (company && f && f.k === 'new' && f.at != null && dayNo(g) >= f.at && f.said && !f.seen){ f.seen = dayNo(g) || 1;      // the Company has seen for itself
    if (f.said !== f.fam){ feed(g, `The talk of ${s.name}'s new tenants was wrong: not ${wordsOf(f.said)[0]} but ${wordsOf(f.fam)[0]}.`); st.newsWrong = f.seen; } }      /* (kept past the clear for the talk, which read f.seen after a won clear had emptied it: the pre-deploy review, iq-m5-270) */
  if (!won) return; st.cleared = dayNo(g); st.fill = null; }
/* the policing's eyes: what is wrong with the tenants of a guild (nobody holds a site before they travelled there) */
export function refillFaults(g){
  const out = [], R = g.realm, day = dayNo(g);
  for (const s of SITES){ const st = R.sites[s.id], f = st && st.fill; if (!f) continue;
    if (s.dyn && f.k === 'new') out.push(`${s.id}: a short-lived dungeon resettled`);
    if (f.k === 'new'){ if (f.at == null || f.at <= f.day) out.push(`${s.id}: tenants with no journey`); if (!FAMILIES[f.fam] || !famsOf(s).includes(f.fam)) out.push(`${s.id}: tenants its setting does not breed (${f.fam})`); if (f.said && !FAMILIES[f.said]) out.push(`${s.id}: news of an unknown family (${f.said})`); if (f.fam === ownKind(s)) out.push(`${s.id}: new tenants of its own kind`);
      if (day >= f.at && !f.told && R.lastDay === day) out.push(`${s.id}: tenants arrived untold`); } }
  return out;
}
export const REFILL_TIPS = {
  tenants: {title: 'New tenants', what: 'A cleared dungeon does not stay empty. After about a week its own kind comes back; now and then something else moves in from a lair or the wild near by and holds its halls under the old master.',
    forWhat: 'A change of scene and fresh families for the Bestiary in a dungeon the guild knows. The master, its lair and its trophies stay the same, and a repeat clear pays what a repeat clear pays.',
    how: 'Nothing to do: the feed and the towns\' news tell you when tenants are on the move and when they have settled, and the dungeon\'s sheet says who holds it. Clear it again and it empties again; fall back and it stays as it was.'}};
