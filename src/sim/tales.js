/* Rumours that are sometimes wrong (iq-m5-188; the design "Rumours that are sometimes wrong", signed off 8 Nov, 17A, 18A
   and 19A, all as recommended; docs/designs/m5-designs.md). The user: "rumours that are sometimes wrong, and when wrong
   can turn out worse or better than told".
   A rumour that names a dungeon (a keeper's, the towns' talk, a friend's) carries a tale of what is inside: how well it
   is held, or a hoard in it. About one tale in four is off, one in ten from a firm source (a trusted friend, the Map
   Room); when off, worse and better about equally often. Only the tale's details can be off: a site's grade and level,
   once charted, are never wrong (nothing here touches them). The truth is settled from the sim's own stream when the
   tale is first told (the realm's seed, the site, the tale's number), so the same rumour turns out the same way whenever
   it is checked, and nothing is counted for the player.
   It plays in the Company's next contract there (trip.js contractOpts: opts.tale): a worse garrison is a little tougher
   on its floors (sim/run.js spawnFoe, not its master; sim/away.js the same in the summary model), a better one a little
   softer; a hoard already taken pays less, a richer cache more (sim/guild.js settle). On the way in a ranger or rogue,
   a Vigilant eye, the Map Room's charts or a scholars' survey may see through it (SPOTTED IT), and the Steward weighs
   a worse truth before the lair door (a little warier there). Once the Company has been, the tale is settled in the
   quest book's LEGENDS (view/hud.js legendsPage): as told, worse than told, or better than told. Never a trap the party
   cannot fall back from: the door, the fall back and the at-level band are as before.
   State: g.realm.tales = {n, list: [{id, site, kind, claim, src, firm, place, day, truth, set?, spot?, by?}]}. */
import { rng, hashSeed } from './rng.js';
import { siteById, dayNo } from './realm.js';
import { placeById } from './world.js';
import { isScout } from './classes.js';
import { wayK } from './roomways.js';      /* a room given over to one of its two paths (29 Dec) */
import { touchK } from './touches.js';      // the Map Room's finishing touches (the owner, 12 Dec)

export const TALE = {off: .25, firm: .1, keep: 24,
  hold: {worse: {hp: 1.1, dmg: 1.05}, better: {hp: .9, dmg: .95}},      // the floors' foes (never the master), as a real run feels them
  hoard: {worse: .8, better: 1.25},      // the haul's gold
  away: {worse: .94, better: 1.05},      // the summary model's odds against each guardian, for a garrison's tale
  door: .92,      // a worse truth spotted: the Steward reads the lair door warier
  spot: {scout: .35, vigilant: .2, maproom: .1, survey: .45, cap: .85}};
/* who said it, and how sure (19A) */
export const SOURCES = {barkeep: ['a barkeep\'s tale', 0], trader: ['a trader\'s word', 0], smith: ['a smith\'s word', 0], priest: ['a priest\'s word', 0], keeper: ['a keeper\'s word', 0],
  talk: ['talk in town', 0], traveller: ['a traveller\'s word', 0], friend: ['a trusted friend\'s word', 1], maproom: ['the Map Room\'s survey', 1]};
/* what a tale can claim (18A: the details only) */
export const CLAIMS = {hold: ['it is only lightly held these days', 'there are not many of them left in it', 'it is crawling with them, worse than ever'],
  hoard: ['there is still a hoard in it nobody has found', 'the last party there never reached its strongbox', 'it was robbed bare years ago']};
export const TRUTH_WORDS = {hold: {told: 'As told.', worse: 'Worse than told: a stronger garrison than they said.', better: 'Better than told: fewer and weaker on its floors than they said.'},
  hoard: {told: 'As told.', worse: 'Worse than told: the hoard was already taken.', better: 'Better than told: a richer cache than they said.'}};
const fixT = g => { const R = g.realm; return R.tales || (R.tales = {n: 0, list: []}); };
/* the truth of a tale (pure: the same seed, site and number always give the same) */
export function taleTruth(seed, site, n, firm){ const r = rng(hashSeed('taletruth', seed >>> 0, site, n)); return r() < (firm ? TALE.firm : TALE.off) ? (r() < .5 ? 'worse' : 'better') : 'told'; }
export const openTale = (g, siteId) => (((g.realm || {}).tales || {}).list || []).find(t => t.site === siteId && t.set == null) || null;
/* a keeper's trade as the tale's source */
export const keeperSrc = svc => /inn|tavern|alehouse|mead/.test(svc || '') ? 'barkeep' : /smith|forge|armour/.test(svc || '') ? 'smith' : /temple|shrine|chapel/.test(svc || '') ? 'priest' : /market|merchant|shop|trader|general/.test(svc || '') ? 'trader' : 'keeper';
/* a rumour names a dungeon: its tale is told (once while one is open there); returns the tale's words for the rumour, or
   '' when one is already told. Lasting or short-lived, charted or not */
export function tellTale(g, s, src, place){
  if (!g || !g.realm || !s || s.gone) return '';
  const T = fixT(g); if (openTale(g, s.id)) return '';
  const n = ++T.n, r = rng(hashSeed('taleclaim', g.realm.seed >>> 0, s.id, n)), kind = r() < .55 ? 'hold' : 'hoard', firm = (SOURCES[src] || SOURCES.talk)[1];
  const claim = CLAIMS[kind][Math.floor(r()*CLAIMS[kind].length)];
  T.list.push({id: n, site: s.id, kind, claim, src: SOURCES[src] ? src : 'talk', firm, place: place || null, day: dayNo(g), truth: taleTruth(g.realm.seed, s.id, n, firm)});
  trimTales(T);
  return ` They say ${claim}${firm ? '' : ', though nobody seemed sure'}.`;
}
function trimTales(T){ const done = T.list.filter(t => t.set != null); if (done.length > TALE.keep){ const drop = new Set(done.slice(0, done.length - TALE.keep).map(t => t.id)); T.list = T.list.filter(t => !drop.has(t.id)); } if (T.list.length > TALE.keep*3) T.list.splice(0, T.list.length - TALE.keep*3); }
/* the Company's contract there (trip.js contractOpts): the open tale and whether someone sees through it on the way in */
export function taleFor(g, s, party, survey){
  const t = openTale(g, s.id); if (!t) return null;
  const out = {id: t.id, kind: t.kind, truth: t.truth, spot: false, by: null};
  if (t.truth === 'told') return out;
  const H = n => (g.heroes || {})[n], P = (party || []).filter(H), S = TALE.spot, who = [];
  if (survey) who.push(['the scholars\' survey', S.survey]);
  const sc = P.find(n => isScout(H(n).cls) || H(n).cls === 'ranger'); if (sc) who.push([sc, S.scout]);
  const vg = P.find(n => (H(n).traits || []).includes('vigilant')); if (vg) who.push([vg, S.vigilant]);
  if (((g.rooms || {}).maproom || 0) >= 2) who.push(['the Map Room\'s charts', S.maproom + touchK(g, 'taleSpot')]);      // (its surveyor's instruments, sim/touches.js)
  const p = Math.min(S.cap, who.reduce((a, [, q]) => a + q, 0) + (who.length ? wayK(g, 'spot') : 0)), r = rng(hashSeed('talespot', g.realm.seed >>> 0, s.id, t.id));
  if (who.length && r() < p){ out.spot = true; out.by = who.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0][0]; }
  return out;
}
/* the haul's gold as the tale had it (sim/guild.js settle, before it is booked) */
export const taleGold = tale => tale && tale.kind === 'hoard' && tale.truth !== 'told' ? TALE.hoard[tale.truth] : 1;
/* the floors' foes as the tale had it (sim/run.js spawnFoe) */
export const taleFoe = tale => tale && tale.kind === 'hold' && tale.truth !== 'told' ? TALE.hold[tale.truth] : null;
/* the contract is settled (sim/guild.js settle): the Company has seen for itself, and the tale is settled in place */
export function settleTale(g, run){
  const o = run.ropts && run.ropts.tale; if (!o || run.squadName || !g.realm) return null;
  const t = ((g.realm.tales || {}).list || []).find(q => q.id === o.id && q.set == null); if (!t) return null;
  t.set = dayNo(g); if (o.spot){ t.spot = 1; t.by = o.by; }
  const s = siteById(t.site), nm = s ? s.name : 'the dungeon';
  const text = t.truth === 'told' ? `The tale of ${nm} was true, as ${SOURCES[t.src][0]} had it.` : `${o.spot ? `SPOTTED IT: ${o.by} saw through the tale of ${nm} on the way in. ` : ''}${t.truth === 'worse' ? `${nm} was worse than told: ${t.kind === 'hold' ? 'a stronger garrison than they said' : 'the hoard was already taken'}.` : `${nm} was better than told: ${t.kind === 'hold' ? 'fewer and weaker on its floors than they said' : 'a richer cache than they said'}.`}`;
  const R = g.realm; R.feed.push({day: dayNo(g), text, good: t.truth === 'better', bad: t.truth === 'worse' && !o.spot}); if (R.feed.length > 60) R.feed.splice(0, R.feed.length - 60);
  return t;
}
/* once a day: a tale of a place now gone can never be settled; it is put away */
export function talesDay(g){ const T = (g.realm || {}).tales; if (!T) return; for (const t of T.list) if (t.set == null){ const s = siteById(t.site); if (!s || s.gone){ t.set = dayNo(g); t.gone = 1; } } trimTales(T); }
/* the quest book's lines for a tale: where it was heard and from whom, what it said, and how it turned out */
export function taleLines(g, t){
  const s = siteById(t.site), P = t.place && placeById(t.place), src = (SOURCES[t.src] || SOURCES.talk)[0];
  const head = `${src[0].toUpperCase() + src.slice(1)}${P ? ` in ${P.name}` : ''}: ${t.claim}${t.firm ? '' : ' (not sure of it)'}.`;
  const end = t.set == null ? 'Not yet seen for themselves.' : t.gone ? 'The place is gone now: nobody will know.' : TRUTH_WORDS[t.kind][t.truth] + (t.spot ? ` SPOTTED IT: ${t.by} saw through it on the way in.` : '');
  return {name: s ? s.name : 'A place now gone', head, end, settled: t.set != null, truth: t.set != null && !t.gone ? t.truth : null};
}
/* the rumours the guild has heard, open ones first then the latest settled; never counted */
export function heardTales(g){ const L = (((g.realm || {}).tales || {}).list || []).slice(); return L.filter(t => t.set == null).reverse().concat(L.filter(t => t.set != null).reverse()); }
/* the policing's eyes */
export function taleFaults(g){
  const out = [], T = (g.realm || {}).tales; if (!T) return out; const open = {};
  for (const t of T.list){ if (t.truth !== taleTruth(g.realm.seed, t.site, t.id, t.firm)) out.push(`tale ${t.id}: its truth changed`);
    if (!TRUTH_WORDS[t.kind] || !SOURCES[t.src]) out.push(`tale ${t.id}: unknown kind or source`);
    if (t.set == null){ if (open[t.site]) out.push(`${t.site}: two tales open`); open[t.site] = 1; } }
  return out;
}
export const TALE_TIPS = {
  tale: {title: 'Rumours of dungeons', what: 'What people say of a dungeon: how well it is held, or a hoard in it. Most are true; some are off, as often worse as better.',
    forWhat: 'A hint of the next contract there: a worse truth is a little harder or pays less, a better one easier or more. A charted grade or level is never wrong.',
    how: 'Heard from keepers, the towns\' talk and friends (a friend\'s word and the Map Room\'s are surest). Kept in the quest book\'s LEGENDS, settled once the Company has been.'}};
