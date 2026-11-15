/* The Guild's Annals (iq-m5-266; the user, 11 Nov: "each ledger season the guild's history is written up as a short
   illustrated page, a storybook of the guild's years"). A ledger season is 28 game days (sim/ledger.js SEASON_DAYS),
   which is one month of the realm's calendar, so each page is a month: what the Company did and where it went, who
   joined, left or was gravely wounded, the masters slain and the raids, epics, rivals' moves, the guild's growth and the
   Treasury's works, and how the coffers stood.
   How: at the start of each month annalsDay (called once a day from sim/changes.js worldDay) keeps a small snapshot of
   the guild (rank, heroes' levels and scars, the Company's seats, rooms, squads, contracts, the Treasury's spending) and
   the places the Company rests in through the month; when the month turns, the page is written from that snapshot
   against the guild as it now stands, with what the save keeps by day (trophies, raids, deeds, epics, rivals' deeds,
   the ledger's month). Written once and fixed: each page keeps its words and the few names its pictures need.
   An older save that had no Annals gets a first page written afterwards from what it keeps, labelled so.
   The words: plain British English, the guild named only through the mark «G», the hidden never counted (no rooms,
   floors, quest steps or anything left to do). The phrasing varies by the page's own hash: no random stream is read,
   so the sim is untouched and the same guild always writes the same pages. Nothing in the sim reads g.realm.annals. */
import { SEASON_DAYS, seasonOfDay } from './ledger.js';
import { siteById, dayNo } from './realm.js';
import { placeById } from './world.js';
import { ROOMS } from './hall.js';
import { monthWord } from './calendar.js';
import { DEEDS } from './deeds.js';
import { EPICS } from './epic.js';
import { TRE_ITEMS } from './treasury.js';
import { IN_KINDS } from './ledger.js';

export const ANNALS = {keep: 60, oldLines: 3, maxLines: 10, places: 4};
const FOUNDERS = ['Brann', 'Wren', 'Odrin', 'Brynja'];
const h32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pick = (key, arr) => arr[h32(key) % arr.length];
const list = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const low = s => s && /^(A|An|The|First|Every|All|Each|One|Two|Three)\s+[a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const theName = n => /^The /.test(n || '') ? 'the ' + n.slice(4) : n;
const nameOf = id => id === 'hall' ? 'the hall' : id === 'town' ? 'Greywater' : String(id || '').startsWith('camp:') ? null : ((placeById(id) || siteById(id) || {}).name || null);
const roomName = k => ((ROOMS[k] || {}).name || k).toLowerCase();

export function fixAnnals(g){ const R = g && g.realm; if (!R) return null; const A = R.annals || (R.annals = {pages: [], cur: null}); if (!Array.isArray(A.pages)) A.pages = []; return A; }
export const annalsPages = g => (((g && g.realm && g.realm.annals) || {}).pages || []);

/* the guild as the month starts (and the places it rests in through the month) */
function snap(g, n, from){ const heroes = {}; for (const [k, h] of Object.entries(g.heroes || {})) heroes[k] = [h.lv || 1, (h.scars || []).length];
  const T = (g.realm.tre || {}).spent || {};
  return {n, from, rank: g.realm.rank || 'F', heroes, co: (((g.company || {}).members) || []).slice(), rooms: Object.assign({}, g.rooms || {}), squads: ((g.squads || {}).list || []).length,
    contracts: g.contracts || 0, tre: Object.assign({}, T), places: []}; }
const restAt = g => { const T = g.realm.trip; return T && T.place ? T.place : null; };

/* once a day (sim/changes.js worldDay) */
export function annalsDay(g){ const A = fixAnnals(g); if (!A) return null; const day = dayNo(g), n = seasonOfDay(day);
  if (!A.cur){ if (!A.pages.length && day > SEASON_DAYS) A.pages.push(reconPage(g, n, day));      // an older save: its first page written from what it keeps
    A.cur = snap(g, n, day); }
  let wrote = null;
  if (A.cur.n !== n){ wrote = writePage(g, A.cur, n*SEASON_DAYS); A.pages.push(wrote); if (A.pages.length > ANNALS.keep*2) A.pages.splice(0, A.pages.length - ANNALS.keep*2); A.cur = snap(g, n, n*SEASON_DAYS + 1); }
  const at = restAt(g), P = A.cur.places; if (at && at !== 'hall' && P[P.length - 1] !== at && P.length < ANNALS.places*2) P.push(at);
  return wrote; }

/* the page for the month the snapshot S began, up to day `to` (the month's last day) */
function writePage(g, S, to){ const from = S.from, inn = d => d >= from && d <= to, key = k => `${g.realm.seed || 0}:${S.n}:${k}`, L = [], pics = {heroes: [], site: null};
  const R = g.realm, heroesNow = g.heroes || {};
  // where the Company went, and how hard it worked
  let places = [...new Set(S.places)].map(nameOf).filter(Boolean).map(theName), more = places.length > ANNALS.places; places.length = Math.min(places.length, ANNALS.places); if (more) places.push('further afield');
  const c = Math.max(0, (g.contracts || 0) - (S.contracts || 0)), work = c === 0 ? null : c === 1 ? 'one contract' : c <= 3 ? 'a few contracts' : c <= 8 ? 'a good many contracts' : 'contract after contract';
  if (places.length) L.push(pick(key('road'), [`The Company's road ran by ${list(places)}.`, `The Company was out by ${list(places)} this month.`, `This month took the Company to ${list(places)}.`]) + (work ? ' ' + pick(key('work'), [`It took on ${work}.`, `There was ${work} to see to.`]) : ''));
  else L.push(work ? `The Company kept close to home, and took on ${work}.` : pick(key('quiet'), ['A quiet month: the Company kept close to the hall.', 'The Company rested this month, and the hall was the better for it.']));
  // masters slain, named foes, laurels
  const T = (g.trophies || []).filter(t => t && inn(t.day || 0)), masters = [], named = [], laurels = [];
  for (const t of T){ const s = String(t.site || ''); if (t.named || s.startsWith('named:')) named.push(t.name); else if (s.startsWith('games:')) laurels.push(t.name); else if (!s.startsWith('epic:')){ const st = siteById(t.site); if (st){ masters.push(theName(st.name)); if (!pics.site) pics.site = st.id; } } }
  const ms = [...new Set(masters)].slice(0, 3);
  if (ms.length) L.push(ms.length === 1 ? pick(key('m1'), [`The master of ${ms[0]} fell to the Company.`, `At ${ms[0]} the master was brought down.`]) : `Masters fell at ${list(ms)}.`);
  if (named.length){ const nm = String(named[0] || '').replace(/^The head of /, '').split(', ')[0]; L.push(named.length > 1 ? `${nm} and other named foes of the guild were slain at last.` : `${nm}, a named foe of the guild, was slain at last.`); }
  for (const t of laurels.slice(0, 1)) L.push(`${t}.`);
  // epics
  const E = (R.epics || {}).done || {};
  for (const id of Object.keys(E)) if (inn(E[id]) && EPICS[id]) L.push(pick(key('ep' + id), [`The Company came home from ${theName(EPICS[id].name)}, an epic journey the guild will tell of for years.`, `${EPICS[id].name} was walked to its end.`]));
  // raids on the hall
  { const RD = (((R.raids || {}).log) || []).filter(r => r && inn(r.day || 0)), held = [...new Set(RD.filter(r => r.won).map(r => r.by))], lost = [...new Set(RD.filter(r => !r.won).map(r => r.by))];
    if (held.length) L.push(`${list(held.slice(0, 3))} raided the hall and ${held.length > 1 ? 'were all' : 'were'} beaten off.`);
    if (lost.length) L.push(`${list(lost.slice(0, 3))} raided the hall and got away with part of its treasure.`); }
  // the warband's raids on other guilds' halls and the truces, from the War Record (iq-m5-276, sim/warband.js noteRecord)
  { const WR = (((R.war || {}).record) || []).filter(e => e && inn(e.day || 0)), won = [...new Set(WR.filter(e => e.kind === 'raid' && e.won).map(e => e.name))], beat = [...new Set(WR.filter(e => e.kind === 'raid' && !e.won).map(e => e.name))], tr = [...new Set(WR.filter(e => e.kind === 'truce').map(e => e.name))];
    if (won.length) L.push(pick(key('wr'), [`The warband rode on the halls of ${list(won.slice(0, 3))} and came home with their gold and their banners.`, `«G»'s warband broke into the halls of ${list(won.slice(0, 3))} and carried off their treasure.`]));
    if (beat.length) L.push(`The warband was beaten off at the halls of ${list(beat.slice(0, 3))}.`);
    if (tr.length) L.push(`A truce was made with ${list(tr.slice(0, 3))}.`); }
  // people: grave wounds, who joined and left, the Company's seats, who grew most
  const grave = Object.keys(heroesNow).filter(k => S.heroes[k] && (heroesNow[k].scars || []).length > S.heroes[k][1]);
  if (grave.length){ L.push(`${list(grave.slice(0, 3))} ${grave.length > 1 ? 'were' : 'was'} carried out gravely wounded, and ${grave.length > 1 ? 'carry the scars' : 'carries the scar'} still.`); pics.heroes.push(...grave.slice(0, 1)); }
  const letGo = [...new Set(S.letGo || [])].filter(k => !heroesNow[k]);      // let go by your hand (sim/dismiss.js, iq-m5-280)
  const joined = Object.keys(heroesNow).filter(k => !S.heroes[k]), left = Object.keys(S.heroes).filter(k => !heroesNow[k] && !letGo.includes(k));
  if (joined.length) L.push(joined.length <= 3 ? `${list(joined)} joined «G».` : `${list(joined.slice(0, 2))} were among the new hands who joined «G».`);
  if (left.length) L.push(left.length <= 2 ? `${list(left)} left the guild.` : `Some hands left the guild, ${list(left.slice(0, 2))} among them.`);
  if (letGo.length) L.push(letGo.length <= 2 ? `${list(letGo)} ${letGo.length > 1 ? 'were' : 'was'} let go from the guild, with thanks for their service.` : `Some hands were let go from the guild, ${list(letGo.slice(0, 2))} among them.`);
  const seats = (((g.company || {}).members) || []).filter(k => !S.co.includes(k) && !FOUNDERS.includes(k));
  if (seats.length) L.push(`${list(seats)} took a seat in the Company.`);
  let best = null; for (const k of Object.keys(heroesNow)) if (S.heroes[k]){ const up = (heroesNow[k].lv || 1) - S.heroes[k][0]; if (up > 0 && (!best || up > best.up)) best = {k, up, lv: heroesNow[k].lv}; }
  if (best && best.up >= 2) L.push(pick(key('lv'), [`${best.k} grew the most, up to level ${best.lv}.`, `Of them all, ${best.k} came on furthest, to level ${best.lv}.`]));
  for (const k of [...(((g.company || {}).members) || []), ...joined]) if (pics.heroes.length < 3 && heroesNow[k] && !pics.heroes.includes(k)) pics.heroes.push(k);
  if (best && !pics.heroes.includes(best.k)) pics.heroes[Math.min(pics.heroes.length, 2)] = best.k;
  // the guild's growth
  if ((R.rank || 'F') !== S.rank) L.push(`«G» rose to rank ${R.rank}.`);
  const raised = [], built = []; for (const [k, t] of Object.entries(g.rooms || {})){ const was = S.rooms[k] || 0; if (t > was){ (was ? built : raised).push(roomName(k)); } }
  if (raised.length) L.push(`The masons raised ${list(raised.slice(0, 3).map(r => 'the ' + r))} on ${raised.length > 1 ? 'their old foundations' : 'its old foundation'}.`);
  if (built.length) L.push(`${cap(list(built.slice(0, 3).map(r => 'the ' + r)))} ${built.length > 1 ? 'were' : 'was'} built up.`);
  const sq = ((g.squads || {}).list || []).length; if (sq > S.squads) L.push(pick(key('sq'), ['More squads took the road under the guild\'s banner.', 'New squads set out under the guild\'s banner.']));
  // the Treasury's works
  const TS = (R.tre || {}).spent || {}, paid = Object.keys(TRE_ITEMS).filter(k => (TS[k] || 0) > (S.tre[k] || 0)).map(k => TRE_ITEMS[k].name.toLowerCase().replace(/^the /, ''));
  if (paid.length) L.push(`The Treasury paid out for ${list(paid.slice(0, 3))}.`);
  // deeds done this month
  const DD = ((g.deeds || {}).done) || {}, dn = DEEDS.filter(d => inn(DD[d.id] || 0)).map(d => d.name);
  if (dn.length) L.push(dn.length === 1 ? `The Book of Deeds took a new line: ${low(dn[0])}.` : `The Book of Deeds filled a little more: ${low(dn[0])}, among others.`);
  // rivals' moves (their own deeds, as the realm heard them)
  const RV = (((R.rivals || {}).list) || []).flatMap(q => (q.deeds || []).filter(d => inn(d.day || 0) && d.text && d.text.length < 120).map(d => /^[A-Z][a-z]+ed\b/.test(d.text) ? `${q.name} ${d.text.charAt(0).toLowerCase()}${d.text.slice(1)}` : d.text.includes(q.name) ? d.text : null)).filter(Boolean);
  if (RV.length) L.push(`Of the other guilds: ${RV[h32(key('rv')) % RV.length].trim().replace(/(\S) The ([A-Z])/g, '$1 the $2').replace(/([^.!?])$/, '$1.')}`);
  // the coffers
  const SP = (((R.steward || {}).seasons) || []).find(s => s.n === S.n);
  if (SP){ const top = Object.entries(SP.i || {}).sort((a, b) => b[1] - a[1])[0], up = (SP.close || 0) >= (SP.open || 0);
    L.push(`${up ? 'The coffers ended the month fuller than they began it' : 'The coffers ended the month lighter than they began it'}${top && top[1] > 0 ? `; most of the gold came from ${(IN_KINDS[top[0]] || 'other things').toLowerCase()}` : ''}.`); }
  for (const re of [/^The Book of Deeds/, /^Of the other guilds/, /^The Treasury/, /squads/, /furthest|grew the most/, /built up/]){ if (L.length <= ANNALS.maxLines) break; const i = L.findIndex(l => re.test(l)); if (i >= 0) L.splice(i, 1); }      // (the least of it gives way first; the coffers stay)
  while (L.length > ANNALS.maxLines) L.splice(L.length - 2, 1);
  return {n: S.n, from, to, title: monthWord(from), lines: L, pics, part: from % SEASON_DAYS !== 1 || undefined}; }

/* an older save's first page: the years before the Annals, from what the guild keeps */
function reconPage(g, n, day){ const L = [], R = g.realm, pics = {heroes: (((g.company || {}).members) || []).slice(0, 3), site: null};
  L.push(`These pages were begun late. What came before is set down here from the guild's records, as best they tell it.`);
  L.push(`${list(FOUNDERS.filter(k => g.heroes && g.heroes[k]))} founded «G» among the ruins of the old seat.`);
  const F = (g.fame || {}).firsts || {}, firsts = Object.keys(F).map(Number).sort((a, b) => a - b);
  if (firsts.length){ const last = F[firsts[firsts.length - 1]]; L.push(`The Company brought down masters in its time, the hardest of them at ${theName(last.name)}.`); const st = siteById(last.site); if (st) pics.site = st.id; }
  const E = (R.epics || {}).done || {}, ep = Object.keys(E).filter(id => EPICS[id]).map(id => theName(EPICS[id].name));
  if (ep.length) L.push(`It walked ${list(ep.slice(0, 2))} to the end.`);
  const others = Object.keys(g.heroes || {}).filter(k => !FOUNDERS.includes(k)); if (others.length) L.push(`Others came to stand with the founders, ${list(others.slice(0, 2))} among them.`);
  L.push(`By the time these pages were begun «G» stood at rank ${R.rank || 'F'}.`);
  return {n: n - 1, from: 1, to: Math.max(1, day - 1), title: 'The years before', lines: L.slice(0, ANNALS.maxLines), pics, recon: true}; }

/* the trim is in sim/trim.js (kept free of this module's imports): the newest ANNALS.keep pages whole, older ones down to ANNALS.oldLines */
export const ANNALS_TIPS = {
  annals: {title: 'The Annals', what: 'The guild\'s story, a page for every month: where the Company went, who joined and who was hurt, the masters slain, the raids, the epics, what rivals did, how the guild grew and how the coffers stood.',
    forWhat: 'A storybook of the guild\'s years, to read back. It gives no boon.', how: 'It writes itself: a new page as each month of the realm\'s calendar ends. Open COLLECTIONS on the Guild screen, then THE ANNALS; PREVIOUS and NEXT turn the pages, newest first.'},
  annalsPage: {title: 'A page of the Annals', what: 'One month of the guild, written up when the month ended and kept as written.', forWhat: 'To remember what happened, and when.', how: 'Turn the pages with PREVIOUS and NEXT.'},
  annalsRecon: {title: 'The years before', what: 'The first page of a guild older than its Annals, set down afterwards from its records.', forWhat: 'So the story starts at the beginning.', how: 'Written by itself the first day the Annals were kept.'}};
