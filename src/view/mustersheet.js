/* The Muster board (iq-m5-173, the guild growth's G2; the user signed off the proposal on 7 Nov, "ok, all as proposed": C1
   "one sheet: every squad on a line with its captain, where it is, its record and its standing order"). The sim is
   sim/muster.js (captains, the orders, the renown pool, the purses) and sim/squads.js (the squads and the Steward's
   orders). Reached from HEROES, from the Guild screen's MUSTER tile, the Charter and the lodgings (view/sheets.js row 'muster').
   iq-m5-334r, the menus' design signed off 25 Nov (M3 A, M4 A; the second sheet of the sweep, after NEXT STOP): the board
   in the shared pattern of every list sheet (view/nextstop.js the reference):
   - the head line: a gold box with how many squads, how many a captain leads, and who sets the orders; the long words
     that stood on top are in its tip (a tap) and the handbook;
   - groups by standing order (TAKE CONTRACTS · WORK THE ROADS · HUNT FOR THE BESTIARY · GUARD THE HALL · TRAIN · FOLLOW
     THE COMPANY), then HEROES IN NO SQUAD with each one's job and whose choice keeps them out;
   - a squad's row: its pennant, name and size, its order on the right (gold yours, grey the Steward's), a second line of
     who leads it, what it is doing and its purse; a tap opens THE SQUAD (squadSheet below): its members (each MOVE, the
     sim's moveToSquad), CAPTAIN, CHANGE ORDER, CALL HOME, FOLLOW and LAST RUNS.
   The orders and the captain for one squad are chosen in the same sheet (m.pop, m.cap; a member's squad m.mv: the bar at
   the foot puts them away first), on the board or the squad's card. View only but for what the player sets through the
   sim's own calls (sim/muster.js setOrder, setCaptain; sim/squads.js moveToSquad, recall). */
import { sheetHead } from './ironhead.js';
import { whole } from '../sim/numfmt.js';
import { askFirst } from './askfirst.js';      // a new captain asked first (iq-m5-406)
import { callLine } from '../sim/raidcall.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { CLASS_INFO, HEAL_AT, fills } from '../sim/classes.js';
import { fixSquads, squadLine, squadCap, squadSize, squadOf, sqPinOf, moveToSquad, moveWhy, lead, recall, seatsOf, seatPicks, newSquadWhy } from '../sim/squads.js';
import { setCaptain, captainWhy, knack } from '../sim/muster.js';      // the captain you choose (iq-m5-324b)
import { ORDERS, orderOf, orderByYou, setOrder, canCaptain, captainsOf, poolSeason, ledBy, leadLine, orderLine, purseLine } from '../sim/muster.js';
import { titled } from './sheets.js';
import { PART_CHIPS, partsOf, squadLoss, squadUnder, whereTag, figure, numsNow, underChip, pickRow, pickChips } from './pickrow.js';      // the row and the chips every list of heroes to pick shares (433)
import { seatNums } from '../sim/itemread.js';
import { runsOfSquad } from '../sim/runcards.js';
import { lastRunLine } from './runcardwords.js';      // a squad's last runs, each on its card (iq-m5-290)
import { callSquadBack, squadBack } from '../sim/takeback.js';      // CALL HOME taken back (439)
import { backBlock } from './takeback.js';
import { fixCompany } from '../sim/company.js';
import { ROLES, fitsRole, squadNeeds, stewardWanted, squadWantLine } from '../sim/wanted.js';      // what each squad lacks, rolled up (the owner, 14 Dec)
import { loanOf } from '../sim/loans.js';
import { rejoinOf } from '../sim/rejoin.js';
import { injured } from '../sim/hall.js';
import { HOUR } from '../sim/realm.js';
import { fullName } from '../sim/people.js';
import { callingLine } from './calling.js';
import { drawPortrait } from './gearart.js';
import { heroLayers } from './world.js';
import { says, mid, whyLine } from '../sim/squadnames.js';
import { nightLine } from '../sim/nightorders.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070', RED = '#ff9a8a';
const money = n => whole(n || 0);
/* the board's groups, in the design's order, and each order's short word for a row's right */
export const ORDER_GROUPS = ['contracts', 'roads', 'bestiary', 'guard', 'train', 'follow'];
export const ORDER_SHORT = {contracts: 'CONTRACTS', roads: 'ROADS', bestiary: 'BESTIARY', guard: 'GUARD', train: 'TRAIN', follow: 'FOLLOW'};
export const JOB_WORD = {party: 'SQUADS', train: 'TRAIN', build: 'BUILD', smith: 'SMITH', rest: 'REST', guard: 'GUARD'};
const ORDER_JOBS = ['party', 'train', 'build', 'smith', 'guard', 'rest'];
const first = n => String(n).split(' ')[0];
const upFirst = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
/* the head line (the shared pattern's first rule): a gold box, its title and one plain line; a tap on it opens the tip
   with the rest (its HOW and the handbook page), the ? at its corner says so. Returns its height */
export function headBox(h, g, x, y, w, title, body, tip, measure){
  const qw = tip ? textWidth('?') + 10 : 0, tl = wrap(title, w - 32 - qw), bl = body ? wrap(body, w - 32) : [], bh = (tl.length + bl.length)*10 + 10;
  if (measure) return bh;
  g.fillStyle = '#231d12'; g.fillRect(x + 8, y, w - 16, bh); g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 8.5, y + .5, w - 17, bh - 1);
  tl.forEach((l, i) => T(g, l, x + 15, y + 5 + i*10, GOLD)); bl.forEach((l, i) => T(g, l, x + 15, y + 7 + (tl.length + i)*10, CREAM));
  if (tip){ T(g, '?', x + w - 16, y + 5, GOLD, 'right'); h.tipHit(x + 8, y, w - 16, bh, tip); }
  return bh; }
/* a squad's second line: who leads it, what it is doing now and its purse */
export function squadSub(G, q){ const now = squadLine(G, q) + (q.trip && q.trip.callHome ? ', then home' : '');
  return `${ledBy(G, q)}  ·  ${now.charAt(0).toLowerCase() + now.slice(1)}  ·  purse ${money(q.purse)} g${q.resting && !q.trip ? ', resting after a loss' : ''}`; }
/* the board's groups (pure: the policing reads them): [order, title, tip, squads], in the design's order */
export function musterGroups(G){ const L = fixSquads(G).list.slice().sort((a, b) => a.id - b.id), out = [];
  for (const k of ORDER_GROUPS){ const qs = L.filter(q => orderOf(q) === k); if (qs.length) out.push([k, ORDERS[k].word, 'order:' + k, qs]); }
  return out; }
/* the heroes in no squad (outside the Company), by job, then level */
export function noSquadHeroes(G){ const co = new Set(fixCompany(G).members), inSq = new Set(fixSquads(G).list.flatMap(q => q.members));
  return Object.keys(G.heroes).filter(n => !co.has(n) && !inSq.has(n)).sort((a, b) => ORDER_JOBS.indexOf(G.heroes[a].duty || 'party') - ORDER_JOBS.indexOf(G.heroes[b].duty || 'party') || (G.heroes[b].lv || 1) - (G.heroes[a].lv || 1) || a.localeCompare(b)); }
/* whose choice keeps a hero out of the squads, in words */
export function whyNoSquad(G, n){ const hh = G.heroes[n] || {}, pin = sqPinOf(hh), d = hh.duty || 'party';
  { const L = loanOf(G, n); if (L) return L.kind === 'finder' ? `out on a Party Finder run with ${L.guild || 'another guild'}, back on their own` : `lent to ${L.guild || 'another guild'}, back on their own`; }
  { const rq = rejoinOf(G, n); if (rq) return rq.phase === 'mend' || rq.phase === 'healers' ? 'mending with the healers away from the hall' : 'on the road back'; }
  if (pin === 'none') return 'kept out of the squads by you';
  if (pin !== 'auto') return 'joins the squad you chose when it is back';
  if (d !== 'party') return `your pick of job keeps them at the hall`;
  return 'waits for a squad with room: the Steward places them'; }

/* one squad's row on the board and on HEROES (view/hud.js): pennant, name and size, its order on the right, the second
   line; o.chip a button at the right (HEROES' FOLLOW) */
export function squadRow(h, g, x, w, q, onTap, o = {}){
  const G = h.guild, k = orderOf(q), rt = ORDER_SHORT[k], yours = orderByYou(q), rc = q.raidCall ? RED : yours ? GOLD : DIM;
  const cw = o.chip ? textWidth(o.chip) + 12 : 0, rw = textWidth(rt) + 8, NL = wrap(`${q.name}  ·  ${q.members.length}`, w - 40 - Math.max(rw, cw + 6)), SL = wrap(squadSub(G, q), w - 40 - (cw ? cw + 6 : 0));
  const bh = Math.max((NL.length + SL.length)*10 + 6, h.thumb(0) + 2, cw ? 34 : 0);
  return {h: bh + 3, row: true, draw: by => {
    g.fillStyle = '#252a32'; g.fillRect(x + 8, by - 2, w - 16, bh); g.fillStyle = q.raidCall ? RED : yours ? GOLD : '#4a4458'; g.fillRect(x + 8, by - 2, 3, bh);
    g.fillStyle = '#2a2418'; g.fillRect(x + 14, by + 1, 1, 13); g.fillStyle = q.cols[0]; g.fillRect(x + 15, by + 1, 5, 9); g.fillStyle = q.cols[1]; g.fillRect(x + 16, by + 4, 3, 3);
    NL.forEach((l, i) => T(g, l, x + 25, by + 1 + i*10, CREAM)); T(g, rt, x + w - 14, by + 1, rc, 'right');
    SL.forEach((l, i) => T(g, l, x + 25, by + 1 + (NL.length + i)*10, q.resting && !q.trip ? AMBER : q.trip ? GREEN : DIM));
    h.hits.push({x: x + 8, y: by - 2, w: w - 16 - (cw ? cw + 8 : 0), h: bh, fn: onTap, tip: 'squadCard'});
    if (o.chip){ chip(h, g, x + w - 12 - cw, by + bh - 17, o.chip, o.fn); h.withTip(o.tip); h.tallLast(); } }}; }

/* the orders for one squad (m.pop) and its captain (m.cap), on the board or on the squad's card */
function orderPicker(h, g, x, y, w, ht, q, m, key){ const G = h.guild, save = () => { h.onGuild && h.onGuild(); }, B = [];
  B.push(h.tb(g, `Orders for ${mid(q.name)}. A standing order holds until you change it; the Steward's choice follows the Charter day by day.`, x + 10, w - 20, DIM, 6, 'orders'));
  const opts = [...ORDER_GROUPS.map(k => [k, ORDERS[k].word, ORDERS[k].line]), [null, 'LEAVE IT TO THE STEWARD', 'He sets it each morning by the Charter: guarding while raiders threaten, hunting, the roads, following the Company.']];
  for (const [k, word, line] of opts){ const on = k ? q.order === k : !orderByYou(q), DL = wrap(line, w - 34), bh = 14 + DL.length*10 + 4;
    B.push({h: bh + 4, draw: by => { g.fillStyle = on ? '#2e4a2a' : '#252a32'; g.fillRect(x + 8, by - 2, w - 16, bh);
      h.tipT(g, word, x + 14, by + 1, on ? GOLD : CREAM, 'left', k ? 'order:' + k : 'orders'); DL.forEach((l, j) => T(g, l, x + 14, by + 13 + j*10, on ? CREAM : DIM));
      h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: bh, fn: () => { setOrder(G, q.id, k); save(); h.note = {text: k ? `${q.name} will ${ORDERS[k].say}.` : `The Steward will set the orders of ${mid(q.name)}.`, t: 0}; m.pop = null; }, tip: k ? 'order:' + k : 'orders'}); }}); }
  h.pagedBlocks(g, key + '_pick', B, x, y + 14, w, y + ht - 8); }
/* the captain's choice (433: the swap page's rows): those who could lead, the surest hand first, then the Steward's own pick,
   then those who cannot, each with why */
export function captainRows(G, q){ const L = q.members.filter(n => G.heroes[n]).map(n => ({n, h: G.heroes[n], why: captainWhy(G, q, n)})), by = (a, b) => knack(b.h) - knack(a.h) || (b.h.lv || 1) - (a.h.lv || 1);
  return {can: L.filter(r => !r.why).sort(by), not: L.filter(r => r.why).sort(by), next: q.members.filter(n => canCaptain(G.heroes[n])).sort((a, b) => lead(G.heroes[b]) - lead(G.heroes[a]))[0] || null}; }
function captainPicker(h, g, x, y, w, ht, q, m, key){ const G = h.guild, save = () => { h.onGuild && h.onGuild(); }, B = [], C = captainRows(G, q);
  B.push(h.tb(g, `The captain of ${mid(q.name)}. The Steward picks the best lead among those with the knack; one you choose leads until they leave the squad, are gravely wounded or join the Company.`, x + 10, w - 20, DIM, 6, 'captain'));
  if (q.trip) B.push(h.tb(g, 'The squad is out: change its captain once it is home.', x + 10, w - 20, AMBER, 6, 'captCannot'));
  const tap = (n, why, on) => () => { if (why){ h.note = {text: `${n}: ${why}`, t: 0}; return; } if (on){ m.cap = null; return; }
    const go = () => { const r = setCaptain(G, q.id, n); if (r){ h.note = {text: r, t: 0}; return; } fixSquads(G); save(); h.note = {text: n ? `${n} captains ${mid(q.name)}.` : `The Steward will pick a captain for ${mid(q.name)}.`, t: 0}; m.cap = null; };
    if (!n || !q.leader || q.leader === n){ go(); return; }      /* (a new captain over the one leading now asks first, iq-m5-406) */
    askFirst(h, {title: `Make ${n} captain of ${mid(q.name)}?`, lines: [`${q.leader} stops leading it. The squad keeps its name.`], yes: 'MAKE CAPTAIN', act: go}); };
  const row = r => { const on = q.capt === r.n, now = q.leader === r.n; B.push(pickRow(h, g, x, w, {n: r.n, h: r.h, lv: r.h.lv || 1, on, tag: now ? {tag: 'LEADS NOW', col: GOLD} : whereTag(G, r.n), mid: {word: `knack ${whole(knack(r.h)*100)}`, col: r.why ? DIM : GREEN}, foot: [on ? 'chosen by you' : '', GOLD],
    no: r.why ? [q.trip ? 'Once the squad is home.' : r.why] : null, under: [`${upFirst((CLASS_INFO[r.h.cls] || {}).part)}${now ? '' : `, under ${first(q.leader || q.name)} now`}`, upFirst((CLASS_INFO[r.h.cls] || {}).part)], why: r.n === C.next && !on ? ['The Steward would pick them.'] : null,
    pick: tap(r.n, r.why, on), open: () => h.open({k: 'ghero', name: r.n, prev: m}), tip: 'captRow'})); };
  if (C.can.length){ B.push(groupTitle(h, g, x, 'COULD LEAD IT', 'captRow', 'you choose', GOLD)); C.can.forEach(row); }
  { const on = !q.capt, DL = wrap('He picks the best lead among those with the knack, each time the squad is at home.', w - 34), bh = 14 + DL.length*10 + 6;
    B.push({h: bh + 4, row: true, draw: by => { nine(g, 'plate', x + 8, by - 2, w - 16, bh, 4); if (on){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 8.5, by - 1.5, w - 17, bh - 1); }
      T(g, 'LEAVE IT TO THE STEWARD', x + 14, by + 2, on ? GOLD : CREAM); DL.forEach((l, j) => T(g, l, x + 14, by + 13 + j*10, on ? CREAM : DIM)); h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: bh, fn: tap(null, null, on), tip: 'captain'}); }}); }
  if (C.not.length){ B.push(groupTitle(h, g, x, q.trip ? 'NOT WHILE THEY ARE OUT' : 'CANNOT LEAD YET', 'captCannot', null, AMBER)); C.not.forEach(row); }
  h.pagedBlocks(g, key + '_cap', stickTitles(B), x, y + 14, w, y + ht - 8); }
/* a squad's open seat (433, the swap page's rows): everyone outside the squad, read once: rows with what the page shows and
   `best` the names suggested, each with why. Those suggested are the Steward's (sim/squads.js seatPicks: heroes in no squad
   only), what the squad wants first; a hero in another squad is under the chips, never suggested (13 Dec) */
export const SEAT = {card: 3, best: 5};      // suggested on the squad's card, and on the page of its own
export function seatList(h, q){
  const G = h.guild, ck = [q.id, Math.floor((G.clock || 0)/HOUR), G.realm.rank, fixSquads(G).list.map(z => `${z.id}${z.trip ? 'o' : ''}:${z.seats}:${z.members.length}`), Object.entries(G.heroes).map(([n, z]) => `${n}${z.duty}${z.sqPin}`)].join('|');
  if (h._seat && h._seat.ck === ck && h._seat.G === G) return h._seat.S;      // (fifty heroes read once an hour of the game or a change of who serves where, never a frame)
  const asks = squadNeeds(G, q).asks.slice().sort((a, b) => (b.hard || b.role === 'cleric') - (a.hard || a.role === 'cleric')), wants = c => asks.findIndex(a => fitsRole(c, a.role)), at = c => { const i = wants(c); return i < 0 ? asks.length : i; };
  const rows = Object.keys(G.heroes).filter(n => !q.members.includes(n)).map(n => { const hh = G.heroes[n], s = squadOf(G, n);
    return {n, h: hh, lv: hh.lv || 1, no: moveWhy(G, n, q.id), num: numsNow(h, n), parts: partsOf(hh.cls), w: whereTag(G, n), squad: s ? s.name : null, out: !!(s && s.trip), loss: squadLoss(G, n)}; });
  const best = seatPicks(G, q, Object.keys(G.heroes).length).map(n => rows.find(r => r.n === n)).filter(r => r && !r.no).sort((a, b) => at(a.h.cls) - at(b.h.cls)).slice(0, SEAT.best);
  for (const r of best){ const i = wants(r.h.cls); r.why = i >= 0 ? [`The squad wants this: ${ROLES[asks[i].role].why}.`, `Wanted: ${ROLES[asks[i].role].why}.`] : ['One of the nearest to the squad\'s level.']; }
  const S = {rows, best}; h._seat = {ck, G, S}; return S; }
/* the work a hero leaves when a squad takes them */
const LEAVES = {train: 'leaves training', build: 'leaves the building work', smith: 'leaves the forge', guard: 'leaves the guard', rest: 'leaves their rest'};
function seatRow(h, g, x, w, q, r, k, why){ const G = h.guild, m = h.modal, job = LEAVES[r.h.duty], mine = r.h.sqPin === q.id;      // (mine: chosen already, on their way here)
  const pick = () => { if (r.no){ h.note = {text: r.no, t: 0}; return; } if (mine){ h.note = {text: `${r.n} is on the way to ${mid(q.name)} already.`, t: 0}; return; } const now = squadOf(G, r.n), go = () => { h.note = {text: moveToSquad(G, r.n, q.id), t: 0}; h.onGuild && h.onGuild(); };
    if (!now){ go(); return; }      /* (from no squad nobody is left short: no need to ask, as before) */
    askFirst(h, {title: `Move ${r.n} to ${mid(q.name)}?`, lines: [`${first(r.n)} leaves ${mid(now.name)}${now.trip ? ' when it is back' : ''}, and that seat stays open for you to fill.`, r.loss ? r.loss[1] : ''].filter(Boolean), yes: `MOVE ${first(r.n).toUpperCase()}`, act: go}); };
  const wait = r.out || !r.w.now ? 'joins once back' : q.trip ? 'joins when it is back' : 'joins at once';
  return pickRow(h, g, x, w, {n: r.n, h: r.h, lv: r.lv, tag: r.w, mid: figure(k, r.num[k]), foot: [wait, FAINT], no: r.no ? [r.no] : null, on: mine && !r.no, under: mine ? ['Chosen by you for this seat', 'Chosen by you'] : r.squad ? squadUnder(r) : job ? [`In no squad, ${job}`, upFirst(job)] : ['In no squad'], warn: !!r.loss, why, pick, open: () => h.open({k: 'ghero', name: r.n, prev: m}), tip: 'seatRow'}); }
/* the page of its own (m.seat): the suggested, then everyone else by what they do in a fight, those refused last */
function seatPicker(h, g, x, y, w, ht, q, m){ const B = [], S = seatList(h, q), tab = m.sp || 'best', own = r => seatNums(r.h.cls)[0], open = squadSize(h.guild) - q.members.length;
  let ly = y + 14; ly += headBox(h, g, x, ly, w, open === 1 ? 'Who fills the open seat?' : `Who fills the ${open} open seats?`, `${q.name}: ${q.members.map(first).join(', ')}.`, 'seatBest') + 5;
  ly = pickChips(h, g, x, ly, w, PART_CHIPS, tab, k => { m.sp = k; }, 'seatChips');
  if (tab === 'best'){ B.push(groupTitle(h, g, x, 'BEST FOR THE SEAT', 'seatBest', S.best.length ? 'you choose' : null, GOLD)); for (const r of S.best) B.push(seatRow(h, g, x, w, q, r, own(r), r.why));
    if (!S.best.length) B.push(h.tbGo(g, 'Nobody free fits this seat. The others are under the chips above, and the tavern may have one.', x + 10, w - 20, FAINT, 4, 'TAVERN', () => h.open({k: 'recruits', prev: m}), 'recruits', 'seatBest'));
    const left = S.rows.length - S.best.length; if (left > 0) B.push(h.tb(g, `${whole(left)} more ${left === 1 ? 'hero is' : 'heroes are'} under the chips above, by what they do in a fight.`, x + 10, w - 20, FAINT, 4, 'seatChips')); }
  else { const U = underChip(S.rows, tab);
    if (U.can.length) B.push(groupTitle(h, g, x, U.title, 'seatChips', U.sub)); for (const r of U.can) B.push(seatRow(h, g, x, w, q, r, U.key(r)));
    if (U.not.length) B.push(groupTitle(h, g, x, 'CANNOT TAKE THIS SEAT', 'seatCannot', null, AMBER)); for (const r of U.not) B.push(seatRow(h, g, x, w, q, r, U.key(r)));
    if (!U.L.length) B.push(h.tb(g, 'Nobody outside this squad does this.', x + 10, w - 20, FAINT, 4, 'seatChips')); }
  h.pagedBlocks(g, `seat_${tab}`, stickTitles(B), x, ly, w, y + ht - 8); }
/* MOVE TO SQUAD for one member (m.mv), on the squad's card: the squads, no squad, or the Steward's to place */
function movePicker(h, g, x, y, w, ht, n, m){ const G = h.guild, hh = G.heroes[n], S = fixSquads(G), now = squadOf(G, n), pin = sqPinOf(hh), SZ = squadSize(G), save = () => { h.onGuild && h.onGuild(); }, B = [];
  B.push(h.tb(g, `Where should ${first(n)} serve? Your choice is kept until you change it; the Steward never moves them.`, x + 10, w - 20, DIM, 6, 'moveSquad'));
  const opts = S.list.map(q => [q.id, q.name, `${q.members.length} of ${SZ}${q.trip ? ', out on a contract: joins when it is back' : ''}${q === now ? ' · serving here now' : ''}`, q.members.length >= SZ && !q.members.includes(n)])
    .concat([['none', 'NO SQUAD', 'Kept at the hall for its work: training, building, the forge or rest, by their job.', false], ['auto', 'THE STEWARD DECIDES', 'He places them in a squad with room, healers first where one is short.', false]]);
  for (const [id, nm, sub, full] of opts){ const L = wrap(full ? `${sub}. Full.` : sub, w - 34), on = pin === id, bh = 14 + L.length*10 + 4;
    B.push({h: bh + 4, draw: by => { g.fillStyle = on ? '#2e4a2a' : '#252a32'; g.fillRect(x + 8, by - 2, w - 16, bh);
      T(g, nm.toUpperCase(), x + 14, by + 1, full ? FAINT : on ? GOLD : CREAM); L.forEach((l, j) => T(g, l, x + 14, by + 13 + j*10, full ? FAINT : on ? CREAM : DIM));
      h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: bh, fn: () => { const said = moveToSquad(G, n, id); m.mv = null; h.note = {text: said, t: 0}; save(); }, tip: 'moveSquad'}); }}); }
  h.pagedBlocks(g, 'squad_mv', B, x, y + 14, w, y + ht - 8); }
/* a group's title never ends a page alone: it is kept with what follows it, up to its first row (pageSplit's keep) */
export function stickTitles(B){ let n = 0;
  for (let i = 0; i < B.length; i++){ if (!B[i].title || B[i].keep) continue; const k = 'title' + (n++); let j = i;
    while (j < B.length && !B[j].keep && B[j].title){ B[j].keep = k; j++; }
    if (j < B.length && !B[j].keep) B[j].keep = k; i = j; }
  return B; }
export const groupTitle = (h, g, x, title, tip, sub, col) => ({h: 15, title: true, draw: by => { const tw = h.tipT(g, title, x + 10, by + 3, col || FAINT, 'left', tip); if (sub) T(g, sub, x + 16 + tw, by + 3, FAINT); }});

export function musterSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, L = fixSquads(G).list.slice().sort((a, b) => a.id - b.id), B = [];
  panel(g, x, y, w, ht, 'THE MUSTER BOARD');
  const pick = m.pop != null ? L.find(q => q.id === m.pop) : null; if (m.pop != null && !pick) m.pop = null;
  const cpick = m.cap != null ? L.find(q => q.id === m.cap) : null; if (m.cap != null && !cpick) m.cap = null;
  if (cpick){ captainPicker(h, g, x, y, w, ht, cpick, m, 'muster'); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  if (pick){ orderPicker(h, g, x, y, w, ht, pick, m, 'muster'); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  if (m.mv && !G.heroes[m.mv]) m.mv = null;
  if (m.mv){ movePicker(h, g, x, y, w, ht, m.mv, m); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }      /* (MOVE a hero in no squad: no dead end, the owner, 14 Dec) */
  // the head line: how many squads, how many a captain leads, who sets the orders (the rest in its tip)
  const cap = squadCap(G), caps = captainsOf(G).length, mine = L.filter(orderByYou).length;
  const title = L.length ? `${L.length} SQUAD${L.length === 1 ? '' : 'S'} OF ${cap}  ·  ${caps} WITH A CAPTAIN` : `NO SQUADS YET  ·  ROOM FOR ${cap}`;
  const why = newSquadWhy(G);      /* (why no new squad forms, said on the board: the owner, 14 Dec) */
  const body = (why ? why + ' ' : '') + (L.length ? (mine ? `Your orders hold for ${mine === L.length ? 'every squad' : `${mine} of them`}; the Steward sets the rest each morning.` : 'The Steward sets their orders each morning by the Charter. Tap a squad to see its heroes.')
    : why ? '' : 'Three heroes outside the Company on the Squads job form one.');
  let ly = y + 12; ly += headBox(h, g, x, ly, w, title, body, 'muster') + 4;
  { const cl = callLine(G); if (cl) B.push(h.tb(g, cl, x + 10, w - 20, GOLD, 6, 'raidCall')); }      // the Steward's call for a raid (iq-m5-197)
  if (L.length) B.push(h.tbGo(g, nightLine(G) || 'Going away for a while? Give the squads one thing to go after.', x + 10, w - 20, nightLine(G) ? GREEN : DIM, 6, 'FOR THE NIGHT', () => h.open({k: 'night', prev: m}), 'night', 'nightOrders'));
  if (L.length) B.push(h.tbGo(g, `The Steward: ${stewardWanted(G).line}`, x + 10, w - 20, GOLD, 6, 'TAVERN', () => h.open({k: 'recruits', prev: m}), 'recruits', 'wanted'));      // the squads' wanted list (sim/wanted.js)
  for (const [, word, tip, qs] of musterGroups(G)){ B.push(groupTitle(h, g, x, word, tip));
    for (const q of qs) B.push(squadRow(h, g, x, w, q, () => h.open({k: 'squad', id: q.id, prev: m}))); }
  // the heroes in no squad, each with their job and whose choice keeps them out
  const NS = noSquadHeroes(G);
  if (NS.length){ B.push(groupTitle(h, g, x, 'HEROES IN NO SQUAD', 'noSquad'));
    for (const n of NS){ const d = G.heroes[n].duty || 'party'; B.push(heroRow(h, g, x, w, n, {right: JOB_WORD[d], rcol: GOLD, sub: upFirst(whyNoSquad(G, n)), rtip: 'job:' + d, chip: 'MOVE', chipTip: 'moveSquad', chipFn: () => { m.mv = n; }, open: () => h.open({k: 'ghero', name: n, prev: m})})); } }
  B.push(h.tb(g, `The renown pool this season: ${money(poolSeason(G))} renown, from every squad together.`, x + 10, w - 20, FAINT, 2, 'renownPool'));
  h.pagedBlocks(g, 'muster', stickTitles(B), x, ly, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* a hero's row on the squad's card and the board's HEROES IN NO SQUAD: the face icon (their gear on it, as on HEROES),
   name, level and calling, one state on the right, a second line; o.chip a button at the right instead of the state */
export function heroRow(h, g, x, w, n, o){
  const G = h.guild, hh = G.heroes[n], lv = hh.lv || 1, chipW = o.chip ? textWidth(o.chip) + 12 : 0, rw = o.right ? textWidth(o.right) + 8 : 0, room = w - 52 - Math.max(chipW ? chipW + 6 : 0, rw);
  const NL = wrap(fullName(n, hh), room), CL = wrap(`LV ${lv} ${callingLine(hh)}`, room), SL = o.sub ? wrap(o.sub, w - 52 - (chipW ? chipW + 6 : 0)) : [], bh = Math.max(26, (NL.length + CL.length + SL.length)*10 + 6, h.thumb(0) + 2);
  return {h: bh + 3, row: true, draw: by => {
    g.fillStyle = '#252a32'; g.fillRect(x + 8, by - 2, w - 16, bh);
    g.fillStyle = '#121418'; g.fillRect(x + 10, by, 22, 24); drawPortrait(g, heroLayers({cls: hh.cls, gear: hh.gear || {}, name: n}), x + 13, by + 4, 2);
    NL.forEach((l, i) => T(g, l, x + 38, by + 1 + i*10, CREAM)); CL.forEach((l, i) => T(g, l, x + 38, by + 1 + (NL.length + i)*10, FAINT));
    if (o.right) T(g, o.right, x + w - 14, by + 1, o.rcol || DIM, 'right');
    SL.forEach((l, i) => T(g, l, x + 38, by + 1 + (NL.length + CL.length + i)*10, o.scol || DIM));
    h.hits.push({x: x + 8, y: by - 2, w: w - 16 - (chipW ? chipW + 8 : 0), h: bh, fn: o.open, tip: o.rtip || null});
    if (o.chip){ chip(h, g, x + w - 12 - chipW, by + Math.round(bh/2) - 8, o.chip, o.chipFn); h.withTip(o.chipTip); h.tallLast(); } }}; }

/* THE SQUAD (iq-m5-334r): one squad's card from the board or HEROES: who leads it, its order, its purse, its record and
   last runs, CAPTAIN, CHANGE ORDER, CALL HOME and FOLLOW; then its heroes, each MOVE (to another squad), a tap their page */
export function squadSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, q = fixSquads(G).list.find(z => z.id === m.id);
  if (!q){ panel(g, x, y, w, ht, 'THE SQUAD'); h.pagedBlocks(g, 'squad', [h.tb(g, 'This squad has disbanded: its heroes wait at the hall for a new one.', x + 10, w - 20, FAINT, 4, 'squads')], x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  panel(g, x, y, w, ht, q.name.toUpperCase());
  if (m.mv && !G.heroes[m.mv]) m.mv = null;
  if (m.cap != null){ captainPicker(h, g, x, y, w, ht, q, m, 'squad'); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  if (m.pop != null){ orderPicker(h, g, x, y, w, ht, q, m, 'squad'); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  if (m.mv){ movePicker(h, g, x, y, w, ht, m.mv, m); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  if (m.seat && q.members.length >= squadSize(G)){ m.seat = null; m.sp = null; }      // (the last seat filled: back to the squad)
  if (m.seat){ seatPicker(h, g, x, y, w, ht, q, m); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const save = () => { h.onGuild && h.onGuild(); }, B = [], k = orderOf(q), SZ = squadSize(G);
  let ly = y + 12; ly += headBox(h, g, x, ly, w, `${q.members.length} OF ${SZ} HEROES  ·  ${ORDERS[k].word}`, upFirst(squadLine(G, q) + (q.trip && q.trip.callHome ? ', then home' : '')) + '.', 'squadCard') + 4;
  const line = (text, col, tip, btn, fn, btip, go) => { const bw = btn ? textWidth(btn) + 12 : 0, L = wrap(text, w - 30 - bw), bh = Math.max(L.length*10 + 4, btn ? h.thumb(0) + 2 : 0);
    B.push({h: bh + 2, draw: by => { L.forEach((l, i) => T(g, l, x + 10, by + Math.round((bh - L.length*10)/2) + 1 + i*10, col)); h.tipHit(x + 8, by, w - 24 - bw, bh, tip);
      if (btn){ chip(h, g, x + w - 10 - bw, by + Math.round(bh/2) - 7, btn, fn); if (go) h.hits[h.hits.length - 1].go = go; h.withTip(btip); h.tallLast(); } }}); };
  line(leadLine(G, q), canCaptain(G.heroes[q.leader]) ? GOLD : DIM, canCaptain(G.heroes[q.leader]) ? 'captain' : 'squads', 'CAPTAIN', () => { m.cap = q.id; }, 'captain');
  line(whyLine(q), FAINT, 'squadCard', 'RENAME', () => { h.onSquadRename && h.onSquadRename(q.id); }, 'squadCard');      /* (iq-m5-404) */
  line(orderLine(q), q.raidCall ? RED : orderByYou(q) ? GOLD : CREAM, q.raidCall ? 'raidCall' : 'order:' + k, 'CHANGE ORDER', () => { m.pop = q.id; }, 'orders');
  line(purseLine(G, q), q.resting && !q.trip ? AMBER : FAINT, 'squadPurse');
  { const wl = squadWantLine(G, q); if (wl) line(`The Steward: ${wl}`, GOLD, 'wanted', 'TAVERN', () => h.open({k: 'recruits', prev: m}), 'recruits', 'recruits'); }      // what it lacks (sim/wanted.js)
  if (q.trip && q.trip.sq) line(`Their own work: ${q.trip.sq.title}. It pays the guild a share and moves none of the Company's quests.`, DIM, 'squadQuests');
  { const QQ = q.quests || {done: 0, gold: 0}; line(`${q.record.won} cleared  ·  ${q.record.lost} fell back  ·  ${QQ.done} quest${QQ.done === 1 ? '' : 's'} of their own  ·  ${money(q.record.gold + QQ.gold)} gold`, FAINT, 'squadQuests'); }
  { const RR = runsOfSquad(G, q.id), past = RR.length || (q.record.won + q.record.lost) > 0;      /* (iq-m5-290) */
    if (past) line(`Last run: ${lastRunLine(G, RR[0])}.`, RR.length ? DIM : FAINT, 'runCard', 'LAST RUNS', () => h.open({k: 'runcard', squad: q.id, prev: m}), 'runCard', 'runcard'); }
  // CALL HOME and FOLLOW, side by side
  { const canCall = !!(q.trip && !q.trip.recalled && q.trip.raid == null && !q.trip.callHome), bw = Math.floor((w - 26)/2);
    const CL = canCall ? [] : wrap(!q.trip ? 'At the hall.' : q.trip.recalled ? 'Turned back: on the road home.' : 'Comes home once this contract is done.', bw - 4);      /* (nothing to press: said in plain words, the owner, 14 Dec) */
    B.push({h: Math.max(26, CL.length*10 + 6), draw: by => {
      if (canCall){ h.button(g, x + 10, by + 2, bw, 'CALL HOME', null, GOLD); const z = h.tallLast(); z.tip = 'callHome';
        z.fn = () => { callSquadBack(G, q); const back = q.trip.recalled; save(); h.note = {text: back ? `${says(q.name, 'turns')} back for the hall.` : `${says(q.name, 'comes')} home once this contract is done.`, t: 0}; }; }
      else { CL.forEach((l, i) => T(g, l, x + 12, by + Math.round((24 - CL.length*10)/2) + 2 + i*10, FAINT)); h.tipHit(x + 10, by + 2, bw, 22, 'callHome'); }
      h.button(g, x + 16 + bw, by + 2, bw, 'FOLLOW', null, GOLD); { const z = h.tallLast(); z.tip = 'followSquad'; z.fn = () => h.followSquadOn(q.id); } }}); }
  { const U = squadBack(G, q); if (U) B.push(backBlock(h, g, x, w, 'CALLED HOME', U, `${says(q.name, 'goes')} on again.`, 'callHome')); }
  // its heroes: a tap their page, MOVE at the right
  B.push(groupTitle(h, g, x, 'ITS HEROES', 'moveSquad'));
  for (const n of q.members){ const hh = G.heroes[n]; if (!hh) continue; const hurt = injured(G, hh), lead = q.leader === n;
    const state = hurt ? 'Wounded' : lead ? (canCaptain(hh) ? 'The captain' : 'Leads it') : 'Fit';
    B.push(heroRow(h, g, x, w, n, {sub: `${state}${sqPinOf(hh) === q.id ? ', placed here by you' : ''}${m.who === n ? ', the one you tapped' : ''}`, scol: hurt ? AMBER : lead ? GOLD : DIM, chip: 'MOVE', chipTip: 'moveSquad', chipFn: () => { m.mv = n; }, open: () => h.open({k: 'ghero', name: n, prev: m})})); }
  // a seat the rank opened, yours to fill (iq-m5-407): the Steward suggests heroes in no squad, you ADD one or leave it open
  // a seat the Steward keeps filled shows too, with who could fill it now or why nobody is (no dead end: the owner, 14 Dec)
  { const open = SZ - q.members.length, kept = q.members.length < seatsOf(G, q); if (open > 0){
    const S = seatList(h, q), P = S.best.slice(0, SEAT.card); B.push(groupTitle(h, g, x, open === 1 ? 'AN OPEN SEAT' : `${open} OPEN SEATS`, 'moveSquad', kept ? 'the Steward fills it' : 'yours to fill'));
    const must = q.members.length + 1 >= HEAL_AT && !q.members.some(n => G.heroes[n] && fills(G.heroes[n].cls, 'healer'));      // (five strong or more takes a healer: the owner, 14 Dec)
    if (must) line(`A squad of ${HEAL_AT} or more takes someone who heals: a Cleric, or a Paladin at the least. Only they can fill this seat.`, AMBER, 'moveSquad');
    if (!P.length) line(must ? 'No Cleric or Paladin is free to suggest. Hire one, or MOVE one here from where they are.' : kept ? `The Steward fills ${open === 1 ? 'this seat' : 'these seats'} from free heroes on the Squads job; nobody is free now. MOVE a hero here from another squad if you want one.` : 'Nobody is free to suggest: every hero is in a squad or the Company. Nobody leaves a squad to fill this seat; MOVE a hero here yourself if you want one.', FAINT, 'moveSquad');
    else { line(kept ? `The Steward fills ${open === 1 ? 'this seat' : 'these seats'} from free heroes on the Squads job each hour, or tap one now${q.trip ? ' (they join when the squad is back)' : ''}.` : `The Steward suggests heroes in no squad. Nobody leaves another squad for it; it stays open until you tap one${q.trip ? ' (they join when the squad is back)' : ''}.`, DIM, 'moveSquad');
      for (const r of P) B.push(seatRow(h, g, x, w, q, r, seatNums(r.h.cls)[0], r.why)); }
    const left = S.rows.length - P.length; if (left > 0) line(`${whole(left)} more ${left === 1 ? 'hero' : 'heroes'}, by what they do in a fight, with who cannot and why.`, FAINT, 'seatChips', 'SEE ALL', () => { m.seat = true; m.sp = P.length ? 'best' : 'all'; }, 'seatChips'); } }
  h.pagedBlocks(g, 'squad', stickTitles(B), x, ly, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
