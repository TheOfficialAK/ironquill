/* A recruit along to learn (the user, 27 Dec: "if company decides to go farm a low level dungeon how to make it
   'interesting'", then "Yes, build all of it"). In a dungeon well below the Company (company.js easyRun, more than four
   levels under it) one of the guild's green heroes may come along, on top of the Company's own seats:
     - Who: at the hall, fit, outside the Company, with no post, their level from `under` below the dungeon's to `over`
       above it. One in a squad may go while the squad rests; it waits for them, as it waits for any of its own.
     - How chosen: on the dungeon's page, under WHO COMES WITH YOU. The Steward marks the one it would help most; the pick is
       the player's, and the same button takes it back until the Company goes in. Only under THE STEWARD'S CALL does he
       send one himself.
     - The road is sim/rejoin.js's (an entry with `learn`): with the Company when it sets out from the hall, else alone by
       the roads; waited for at the mouth as a party asked along is (sim/bring.js BRING). Home the same way after.
     - Inside (sim/run.js learnHold): they walk with the Company and never lead; in an ordinary fight the Company stands
       ready a few paces back and lets them take it, and steps in the moment it turns: `hp` of their health left, more than
       `foes` on them, `secs` gone, a leader of any kind there, or a foe on one of the Company, who fights back at once. They are not counted when the monsters are
       made ready for the party's size, and take no share of the gold.
     - What they learn: the contract's XP by the usual share, `xk` as much for doing the fighting; a find that suits them is
       theirs to wear, as for anyone in the party.
     - If they fall: carried out like any of the Company, mended as usual, never lost.
   R.learn: {site, name, out (set off), in (inside), by 'you' | 'steward', lv0} or null. No dice. */
import { HOUR, DAY, dayNo, siteById, siteLevel } from './realm.js';
import { easyRun, setNext, companyPlace, fixCompany, keptWith } from './company.js';
import { trueHealer } from './classes.js';
import { the } from './words.js';
import { fixRejoin, rejoinOf, sendHome, sendToMend, trek } from './rejoin.js';
import { reversePath } from './travel.js';
import { lendable } from './loans.js';
import { bringWhy, BRING } from './bring.js';
import { isRift } from './rifts.js';
import { injured } from './hall.js';
import { partyEntry } from './guild.js';
import { callsMode } from './callboard.js';

export const LEARN = {under: 8, over: 3, xk: 1.5};      /* how the Company holds back for them is the run's own (sim/run.js LEARN) */
const R_ = g => g.realm, clock = g => g.clock || 0;
const hrs = h => { const n = Math.max(1, Math.round(h)); return `${n} hour${n === 1 ? '' : 's'}`; };
const feed = (g, text, good) => { R_(g).feed.push({day: dayNo(g), text, good: !!good}); };
const squadWith = (g, n) => ((g.squads && g.squads.list) || []).find(q => (q.members || []).includes(n)) || null;
const entry = (g, L) => { const q = L && rejoinOf(g, L.name); return q && q.learn ? q : null; };

/* why nobody may come to learn at a dungeon, or null */
export function learnWhy(g, siteId){ const s = siteById(siteId), why = bringWhy(g, siteId); if (why) return why;
  if (isRift(s)) return 'a Rift is no place to learn';
  return easyRun(g, siteId) ? null : 'this one needs all of the Company\'s care. A recruit learns where it has little to fear'; }
/* the recruit picked for a dungeon, or null */
export const learnAt = (g, siteId) => { const L = R_(g) && R_(g).learn; return L && L.site === siteId && g.heroes[L.name] ? L : null; };
/* the Company's way there: the clock it arrives, whether it is on the road */
function way(g, siteId){ const T = R_(g).trip, road = !!(T && T.site === siteId && T.phase === 'out'); if (road) return {road, at: T.end};
  const from = companyPlace(g) || 'hall', at = Math.max(clock(g), (T && T.phase === 'home' && T.readyAt) || 0); return {road, dep: at, at: at + trek(g, from, siteId).h*HOUR}; }
/* the heroes who could learn there, those who can first, the greenest first: [{name, cls, lv, hours, waits, can, why, word, picked, best}] */
export function learnChoices(g, siteId){ const s = siteById(siteId); if (!s) return [];
  const sl = siteLevel(g, s), L = learnAt(g, siteId), q = entry(g, L), C = new Set(fixCompany(g).members), free = new Set(lendable(g, true)), W = way(g, siteId), h1 = trek(g, 'hall', siteId).h, leave = W.road ? clock(g) : W.dep, waits = Math.max(0, leave + h1*HOUR - Math.max(W.at, clock(g)))/HOUR, out = [];
  for (const [n, h] of Object.entries(g.heroes)){ const lv = h.lv || 1, picked = !!(L && L.name === n); if (C.has(n) || (!picked && (lv > sl + LEARN.over || lv < sl - LEARN.under))) continue;
    const sq = squadWith(g, n), why = picked ? null : injured(g, h) || h.graveUntil ? 'mending' : h.duty === 'guard' ? 'on a guard post' : !free.has(n) ? sq && sq.trip ? 'out with their squad' : 'away from the hall' : sq && sq.raidCall ? 'kept home to hold the hall' : waits > BRING.wait ? `too far behind, and the Company waits ${BRING.wait/24} days there at most` : null;
    out.push({name: n, cls: h.cls, lv, picked, can: !why, why, hours: picked && q ? Math.max(0, (q.end - clock(g))/HOUR) : h1, waits: picked && q ? Math.max(0, q.end - Math.max(W.at, clock(g)))/HOUR : waits, word: sq && !picked ? `${sq.name} would wait for them` : ''}); }
  out.sort((a, b) => (b.picked - a.picked) || (b.can - a.can) || a.lv - b.lv || (a.name < b.name ? -1 : 1));
  const best = out.find(c => c.can && !c.picked && c.waits <= BRING.ask && !c.word) || out.find(c => c.can && !c.picked && c.waits <= BRING.ask); if (best && !L) best.best = true;
  return out; }

/* BRING ALONG and LEAVE AT HOME: one button. Returns what to say */
export function toggleLearner(g, siteId, name){ const s = siteById(siteId), R = R_(g), L = learnAt(g, siteId), T = R.trip;
  if (L && L.name === name){ const on = !!entry(g, L); if (L.in) return `${name} is inside with the Company already.`; clearLearner(g, true); return on ? `${name} turns for home.` : `${name} stays at the hall.`; }
  const why = learnWhy(g, siteId); if (why) return `Nobody can come to learn: ${why}.`;
  const c = learnChoices(g, siteId).find(z => z.name === name); if (!c || !c.can) return c ? `${name}: ${c.why}.` : `${name} would learn nothing there.`;
  if (R.learn) clearLearner(g, true);
  const road = !!(T && T.site === siteId && T.phase === 'out'); if (!road && !(R.next && R.next.place === siteId)) setNext(g, siteId, true);
  R.learn = {site: siteId, name, out: false, by: 'you'}; if (road) send(g, R.learn);
  return road ? `${name} sets out for ${s.name}: about ${hrs(c.hours)}.` : `${name} will come to learn. They set out when the Company does.`; }
/* off by the roads: in the Company's own file when it leaves from the hall, else alone */
function send(g, L){ const T = R_(g).trip, co = T && T.site === L.site && T.phase === 'out' && T.from === 'hall' && T.start === g.clock, J = co ? {path: T.path} : trek(g, 'hall', L.site);
  fixRejoin(g).push({name: L.name, phase: 'road', from: 'hall', to: L.site, start: g.clock, end: co ? T.end : g.clock + J.h*HOUR, path: J.path, learn: true, withCo: co || undefined}); L.out = true; }
/* the pick dropped: whoever is on the road walks back the way they came, from where they are */
export function clearLearner(g, quiet){ const L = R_(g).learn, q = entry(g, L); R_(g).learn = null; if (!q) return; const t = clock(g);
  if (q.phase === 'road' && t < q.end){ const left = q.end - t, gone = Math.max(HOUR/2, t - q.start); Object.assign(q, {path: reversePath(q.path), from: q.to, to: 'hall', start: t - left, end: t + gone, home: true}); delete q.learn; delete q.withCo; if (!quiet) feed(g, `${L.name} turns back for the hall.`); return; }
  goHome(g, L, `${L.name} takes leave of the Company`); }
/* home from the dungeon's mouth */
function goHome(g, L, line){ const F = fixRejoin(g), i = F.findIndex(q => q.name === L.name); if (i >= 0) F.splice(i, 1); sendHome(g, L.name, L.site, line); }

/* ------------------------------------------------------------------ the journey (sim/trip.js) */
export function learnDepart(g, siteId){ const R = R_(g); if (R.learn && R.learn.site !== siteId) clearLearner(g); const L = R.learn;
  if (L){ if (L.out) return; const c = learnWhy(g, siteId) ? null : learnChoices(g, siteId).find(z => z.name === L.name), h = g.heroes[L.name];
    if (!c || injured(g, h) || !lendable(g, true).includes(L.name)){ R.learn = null; feed(g, `${L.name} cannot come to ${siteById(siteId).name} after all.`); return; }
    send(g, L); feed(g, `${L.name} goes along to ${siteById(siteId).name} to learn beside the Company.`, true); return; }
  if (learnWhy(g, siteId)) return; const b = learnChoices(g, siteId).find(c => c.best); if (!b) return;
  if (callsMode(g) === 'steward'){ if ((R.raids || {}).plan) return; R.learn = {site: siteId, name: b.name, out: false, by: 'steward'}; send(g, R.learn); feed(g, `The Steward sends ${b.name} (level ${b.lv}) along to ${siteById(siteId).name} to learn: an easy road for the Company, so they take the easier fights and learn half as much again.`, true); return; }
  feed(g, `An easy road for the Company: the Steward suggests ${b.name} (level ${b.lv}) go along to ${siteById(siteId).name} to learn. Still time to bring them, on its page.`); }
/* why a hero outside the Company is with it, or on the way there, in words for their page (view/hud.js): {head, say, tip}, or null.
   One along to learn, one standing in for a member who is mending, one who keeps an empty seat or a newcomer's */
export function withCoWhy(g, n){ const T = R_(g).trip, L = R_(g).learn, C = fixCompany(g); if (C.members.includes(n)) return null;
  if (L && L.name === n && L.out){ const s = siteById(L.site), at = s ? the(s.name) : 'its dungeon', who = L.by === 'steward' ? 'The Steward sent them' : 'You sent them', h = g.heroes[n];
    return {head: L.in ? 'With the Company, to learn' : 'Off to learn with the Company', tip: 'learner', say: `${who} along to learn${L.in ? '' : ` at ${at}`}. ${h && trueHealer(h.cls) ? 'They tend the Company\'s wounds' : 'The Company lets them take the easier fights'}, and they learn half as much again.${L.in ? '' : ` LEAVE AT HOME on its page turns them back until the Company goes in.`}`}; }
  if (!T || !(T.party || []).includes(n) || (T.phase === 'home' && (T.place || 'hall') === 'hall') || !keptWith(g).has(n)) return null;
  const m = (Object.entries(T.stand || {}).find(([, s]) => s === n) || [])[0], k = (Object.entries(C.hand || {}).find(([, s]) => s === n) || [])[0];
  return {head: 'With the Company, standing in', tip: 'standIn', say: m ? `Standing in for ${m} until they are back with the Company.` : k ? `Keeping the seat for ${k}, who is on the way to the Company.` : 'Standing in where the Company has an empty seat, until you give it to somebody.'}; }
/* the Company at the mouth: {names, hours} while it waits for them, or null */
export function learnWaits(g, T){ const L = learnAt(g, T.site), q = entry(g, L); if (!q || q.end <= clock(g)) return null; const by = T.end + ((L.by === 'steward' ? BRING.ask : BRING.wait) + BRING.grace)*HOUR; return clock(g) >= by ? null : {names: L.name, hours: (Math.min(by, q.end) - clock(g))/HOUR}; }
/* everyone goes in */
export function learnIn(g, T){ const L = R_(g).learn, q = entry(g, L); if (!L || L.site !== T.site) return; if (!q || q.end > clock(g) + 1){ feed(g, `The Company goes in without ${L.name}, who never reached the mouth in time.`); clearLearner(g, true); return; }
  L.in = true; L.lv0 = (g.heroes[L.name] || {}).lv || 1; Object.assign(q, {phase: 'wait', from: q.to, path: null}); delete q.withCo; }
/* their entry in the contract's options (sim/trip.js contractOpts), or null */
export const learnerIn = (g, siteId) => { const L = learnAt(g, siteId); return L && L.in ? Object.assign(partyEntry(g, L.name, LEARN.xk), {by: L.by}) : null; };      /* (by: who sent them, for the word as they go in, sim/run.js) */
/* the contract over (sim/trip.js tripBack): the hurt stay with the Company till they mend, the gravely hurt go to the healers, the rest set out for home */
export function learnBack(g, T){ const L = R_(g).learn; if (!L || !L.in || L.site !== T.site) return; const h = g.heroes[L.name], F = fixRejoin(g), s = siteById(L.site); R_(g).learn = null; if (!h) return;
  const up = (h.lv || 1) - (L.lv0 || 1), said = up > 0 ? `${L.name} comes out of ${s.name} at level ${h.lv}, ${up === 1 ? 'a level' : `${up} levels`} up` : `${L.name} has learned a little at ${s.name}`; R_(g).taught = {name: L.name, site: L.site, up, down: injured(g, h), day: dayNo(g)};
  if (!injured(g, h)) return goHome(g, L, said);
  const i = F.findIndex(q => q.name === L.name); if (i >= 0) F.splice(i, 1);
  if (h.graveUntil && h.injuredUntil - g.clock > DAY*1.1) return void sendToMend(g, L.name, L.site, true);
  T.carry = [...new Set([...(T.carry || []), L.name])]; feed(g, `${said}, but hurt: the Company looks after them until they can walk home.`); }
/* once an hour (sim/camps.js basesHour): a run that is off sends them home */
export function learnHour(g){ const R = R_(g), L = R.learn, T = R.trip; if (!L) return; if (!g.heroes[L.name]){ R.learn = null; return; }
  const q = entry(g, L); if (fixCompany(g).members.includes(L.name)){ if (q) delete q.learn; R.learn = null; return; }      /* (given a seat meanwhile: of the Company now, and on the way to it) */
  if (L.out ? !(T && T.site === L.site && (T.phase === 'out' || T.phase === 'delve')) : !(R.next && R.next.place === L.site)){ clearLearner(g); return; }
  if (q && q.withCo && T.phase === 'out') Object.assign(q, {path: T.path, start: T.start, end: T.end}); }      /* (in its file: held up, or sent round, with it) */
/* the continuity engine's eye */
export function learnFaults(g){ const L = R_(g) && R_(g).learn, out = []; if (!L) return out; if (!siteById(L.site)) out.push(`${L.name} set to learn at ${L.site}, not a dungeon`);
  if (g.heroes[L.name] && L.out && !entry(g, L)) out.push(`${L.name} is with the Company to learn and on no road there`); return out; }
