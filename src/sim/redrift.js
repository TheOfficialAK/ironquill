/* Red Rifts (the user, 15 Dec: "a 1/10 chance of a dungeon becoming a 'red' rift dungeon where it's 50-100% harder than it's
   thought to be. visually has to be seen it's different, basically like a epic dungeon ... so its bigger, harder with more
   monsters and bosses and rewards more. only for grade 4 above dungeons ... once cleared or failed, have limited to reattempt
   before it just reverts to a regular dungeon"; and, asked whether to show it on the map first: "it's supposed to be a
   surprise and this only can happen to the company. since they generally will be stronger.").
   Not the Hollow Rifts (sim/rifts.js, short-lived dungeons of their own on the map): a Red Rift tears open INSIDE a lasting
   dungeon the Company has gone into.
   - The roll: the Company's own contract, with whoever it asked along (never a squad's run, a quest's dungeon, a guild raid,
     another guild's, or a short-lived site), at a dungeon of Grade IV or higher: one in ten, from the visit's own seed on a stream of its own
     (hashSeed('redrift', ...)), so the realm's other dice are as they were. Nothing tells before the party is inside.
   - How much harder: drawn once for the rift, half again to twice (RED.k). Harder by the game's own measure (as GRADES'
     foeK): every foe's health times k, its blows times the root of k, masters and lieutenants too. Stats only: the same
     rules both sides, no dice on a fight's outcome.
   - Bigger: a floor deeper and built a size grander (ordinary to grand, grand to grandest), RED.more as many foes in its
     rooms, a second lieutenant at every way down and two of them at the master's side (more bosses).
   - Pays more: the usual total of the ordinary foes times RED.pay(k), split across however many there are (the user's split
     rule, 14 Dec); the master and the lieutenants keep their own reward on top (his pick of 15 Dec, "Boss on top"), each
     times RED.pay(k); every rift lieutenant leaves an exalted piece or better, one rank above the epic or better any lieutenant
     leaves (a sure legendary until 453, when Exalted came between the two; sim/run.js bossDown), and finer finds by k. At Grades V and VI the master,
     one time in RED.anc.one (30), leaves an ancestral past the grade's own best (the user, 27 Dec, "Yes, add it"), from a
     draw of its own on the run's seed (sim/run.js dropLoot): never in time away (no rift opens there) or for another guild.
   - Limited tries: once the party has been in (cleared or failed), it is known on the map in red, and the Company has
     RED.tries runs in all before it reverts to its ordinary self; one left unvisited for RED.lapse days closes too.
   Brought up to 446 (27 Dec): an ordinary place's rift is laid large (438), which about doubles its foes, so RED.more crowds
   only a place already large, and none with other parties along (their own crowd fills it); each floor's ordinary foes
   share the usual total of the place as it is (sim/dungeon.js generateFloor), so a rift pays RED.pay on that, not on its
   size; a win's renown is the place's own (no grand step, the rift's lieutenants none), and a loss costs none, as nobody
   chose it (sim/guild.js); told by the summary (time away) nothing opens and no try is spent: what cannot be seen does not
   happen (sim/away.js). */
import { hashSeed } from './rng.js';

export const RED = {grade: 4, chance: 10, k: [1.5, 2], tries: 3, lapse: 30, more: 1.5, floors: 1,
  pay: k => 1 + 1.2*(k - 1),      // half again harder pays 1.6x, twice as hard 2.2x
  find: k => k,
  anc: {grades: [5, 6], one: 30}};      // a rift's master at Grades V and VI: an ancestral one time in 30 (the user, 27 Dec, "Yes, add it"; his "very small chance" pick)
const dayOf = g => Math.floor((g.clock || 0)/1800) + 1;      // (sim/realm.js dayNo: kept here so nothing imports the realm)
export function fixRed(g){ const R = g && g.realm; if (!R) return null; const F = R.redrift || (R.redrift = {}); if (!F.sites) F.sites = {}; if (F.n == null) F.n = 0; return F; }
/* a site's rift now: {k, runs, first, last} while it stands, else null (a lapsed one goes) */
export function redAt(g, site){ const F = g && g.realm && g.realm.redrift; if (!F || !F.sites || !site) return null; const S = F.sites[site.id]; if (!S) return null;
  if (S.runs >= RED.tries || dayOf(g) - (S.last || S.first || 0) > RED.lapse) return null; return S; }
const kOf = seed => { const u = (hashSeed('redrift', 'k', seed) % 1000)/999; return Math.round((RED.k[0] + (RED.k[1] - RED.k[0])*u)*100)/100; };
/* whether this visit meets a rift (sim/trip.js contractOpts): one standing, or one torn open by the roll; null if not */
export function redFor(g, site, seed, company){
  if (!company || !site || site.dyn || (site.grade || 0) < RED.grade) return null;
  const S = redAt(g, site); if (S) return {k: S.k, run: S.runs + 1, tries: RED.tries, known: true};
  if (hashSeed('redrift', site.id, seed) % RED.chance) return null;
  return {k: kOf(seed), run: 1, tries: RED.tries, known: false};
}
/* the contract's options a rift changes (its floor deeper is counted in with the others, sim/trip.js NF): a size grander */
export function redOpts(o, red){ if (!red) return o; o.red = Object.assign({}, red, {grand0: o.grand || 0}); o.grand = Math.min(2, (o.grand || 0) + 1); return o; }
/* after the contract (sim/guild.js settle, the Company's own and played out only): known from now on, a run spent */
export function redAfter(g, run){
  const red = run && run.red; if (!red || !run.site || (run.result && run.result.summary)) return null;
  const F = fixRed(g); if (!F) return null; const day = dayOf(g), won = !!(run.result && run.result.won);
  let S = F.sites[run.site]; if (!S || !red.known){ S = F.sites[run.site] = {k: red.k, runs: 0, first: day, won: 0}; F.n++; }
  S.runs++; S.last = day; if (won) S.won++;
  const left = RED.tries - S.runs, name = run.name || 'the dungeon', pct = Math.round((red.k - 1)*100);
  const text = !red.known ? `A Red Rift tore open inside ${name}: ${pct}% harder than it looked. ${won ? 'The Company came through it' : 'It threw the Company back'}; ${left > 0 ? `${left} more ${left === 1 ? 'try' : 'tries'} before it closes.` : 'it has closed.'}`
    : left > 0 ? `The Red Rift in ${name} ${won ? 'is cleared again' : 'throws the Company back again'}: ${left} more ${left === 1 ? 'try' : 'tries'} before it closes.` : `The Red Rift in ${name} has closed: it is an ordinary dungeon again.`;
  const R = g.realm; R.feed = R.feed || []; R.feed.push({day, text, red: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80);
  if (left <= 0) delete F.sites[run.site];
  return S;
}
/* the rift's lines for a dungeon's card (view/dungeoncard.js) */

export const RED_TIPS = {
  redRift: {title: 'A Red Rift', what: 'Now and then a rift tears open inside a dungeon of Grade IV or higher while the Company is in it: the place turns red, grows a floor deeper and grander, its foes half again to twice as strong, more of them, with more lieutenants.',
    forWhat: 'The hardest surprise in the game, and the richest: more gold and experience, finer finds, and an exalted piece or better from every lieutenant of the rift; at Grades V and VI its master, very rarely, an ancestral piece.',
    how: 'Only the Company meets one, unwarned. Once found it shows red on the map: three runs in all, won or lost, or a month untouched, and it closes. A rift lost costs no renown.', page: 'dungeonkinds'}};
