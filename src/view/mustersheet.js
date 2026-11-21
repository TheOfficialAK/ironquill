/* The Muster board (iq-m5-173, the guild growth's G2; the user signed off the proposal on 7 Nov, "ok, all as proposed": C1
   "one sheet: every squad on a line with its captain, where it is, its record and its standing order"). The sim is
   sim/muster.js (captains, the orders, the renown pool, the purses) and sim/squads.js (the squads and the Steward's
   orders). Reached from HEROES, from the Guild screen's MUSTER tile, the Charter and the lodgings (view/sheets.js row 'muster').
   - each squad: its pennant and name, its captain (or the hand that leads one of the first squads), its standing order
     (yours or the Steward's), where it is, its record and its purse; CHANGE ORDER opens the orders for that squad in the
     same sheet (the bar at the foot goes back to the board first);
   - above them: how many squads the beds and the captains allow, how the squads pay their way, and the renown pool.
   Drawn by the UI engine's rules: one page when it fits, else pages with arrows; every line in full. View only but for the
   order the player sets (sim/muster.js setOrder). */
import { whole } from '../sim/numfmt.js';
import { callLine } from '../sim/raidcall.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { fixSquads, squadLine, squadCap, oldCap } from '../sim/squads.js';
import { setCaptain, captainWhy, captainByYou } from '../sim/muster.js';      // the captain you choose (iq-m5-324b)
import { ORDERS, ORDER_KEYS, orderOf, orderByYou, setOrder, canCaptain, captainsOf, poolK, poolSeason, earners, POOL, CAPTAIN, leadLine, orderLine, purseLine } from '../sim/muster.js';
import { titled } from './sheets.js';
import { runsOfSquad } from '../sim/runcards.js';
import { lastRunLine } from './runcardwords.js';      // a squad's last runs, each on its card (iq-m5-290)

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
const money = n => whole(n || 0);
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
export function musterSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, S = fixSquads(G), L = S.list.slice().sort((a, b) => a.id - b.id), save = () => { h.onGuild && h.onGuild(); }, B = [];
  panel(g, x, y, w, ht, 'THE MUSTER BOARD');
  const pick = m.pop != null ? L.find(q => q.id === m.pop) : null; if (m.pop != null && !pick) m.pop = null;
  const cpick = m.cap != null ? L.find(q => q.id === m.cap) : null; if (m.cap != null && !cpick) m.cap = null;
  if (cpick){
    // the captain for one squad (iq-m5-324b): tap one who can lead to choose them, or leave it to the Steward; those who
    // cannot are greyed with why
    B.push(h.tb(g, `The captain of ${cpick.name}. The Steward picks the best lead among those with the knack; one you choose leads until they leave the squad, are gravely wounded or join the Company.`, x + 10, w - 20, DIM, 6, 'captain'));
    const rows = [...cpick.members.map(n => [n, captainWhy(G, cpick, n)]), [null, null]];
    for (const [n, why] of rows){ const hh = n ? G.heroes[n] || {} : null, on = n ? cpick.capt === n : !cpick.capt, line = n ? (why || `${hh.cls} ${hh.lv || 1}${cpick.leader === n ? ', leading now' : ''}`) : 'He picks the best lead among those with the knack, each time the squad is at home.', DL = wrap(line, w - 34), bh = 14 + DL.length*10 + 4;
      B.push({h: bh + 4, draw: by => { g.fillStyle = on ? '#2e4a2a' : '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, bh);
        T(g, n ? n.toUpperCase() : 'LEAVE IT TO THE STEWARD', x + 14, by + 1, why ? FAINT : on ? GOLD : CREAM); DL.forEach((l, j) => T(g, l, x + 14, by + 13 + j*10, why ? FAINT : on ? CREAM : DIM));
        h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: bh, fn: () => { if (why){ h.note = {text: `${n}: ${why}`, t: 0}; return; } const r = setCaptain(G, cpick.id, n); if (r){ h.note = {text: r, t: 0}; return; } save(); h.note = {text: n ? `${n} captains ${cpick.name}.` : `The Steward will pick ${cpick.name}'s captain.`, t: 0}; m.cap = null; }, tip: 'captain'}); }}); }
    h.pagedBlocks(g, 'muster_cap', B, x, y + 14, w, y + ht - 8);
    h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  if (pick){
    // the orders for one squad: tap one to give it, or leave it to the Steward
    B.push(h.tb(g, `Orders for ${pick.name}. A standing order holds until you change it; the Steward's choice follows the Charter day by day.`, x + 10, w - 20, DIM, 6, 'orders'));
    const opts = [...ORDER_KEYS.map(k => [k, ORDERS[k].word, ORDERS[k].line]), [null, 'LEAVE IT TO THE STEWARD', 'He sets it each morning by the Charter: guarding while raiders threaten, hunting, the roads, following the Company.']];
    for (const [k, word, line] of opts){ const on = k ? pick.order === k : !orderByYou(pick), DL = wrap(line, w - 34), bh = 14 + DL.length*10 + 4;
      B.push({h: bh + 4, draw: by => { g.fillStyle = on ? '#2e4a2a' : '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, bh);
        h.tipT(g, word, x + 14, by + 1, on ? GOLD : CREAM, 'left', k ? 'order:' + k : 'orders'); DL.forEach((l, j) => T(g, l, x + 14, by + 13 + j*10, on ? CREAM : DIM));
        h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: bh, fn: () => { setOrder(G, pick.id, k); save(); h.note = {text: k ? `${pick.name} will ${ORDERS[k].say}.` : `The Steward will set ${pick.name}'s orders.`, t: 0}; m.pop = null; }, tip: k ? 'order:' + k : 'orders'}); }}); }
    h.pagedBlocks(g, 'muster_pick', B, x, y + 14, w, y + ht - 8);
    h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const cap = squadCap(G), caps = captainsOf(G).length, e = earners(G), k = poolK(G);
  B.push(h.tb(g, L.length ? `${L.length} squad${L.length === 1 ? '' : 's'}, of the ${cap} the beds and the captains allow now; ${caps ? `${caps} led by a captain` : 'none led by a captain yet'}. The first ${oldCap(G)} may form under their own best hand; every squad past those needs a captain, a hero of level ${CAPTAIN.lv} or more with the knack for leading.`
    : `No squads yet: three heroes outside the Company on the Squads job form one, as many as the beds and the captains allow (${cap} now).`, x + 10, w - 20, DIM, 6, 'muster'));
  B.push(h.tb(g, 'Each squad pays its heroes from its own purse, its takings; the guild keeps its tenth of what they bring home, and pays only what a purse cannot.', x + 10, w - 20, FAINT, 5, 'squadPurse'));
  B.push(h.tb(g, `The renown pool: what the squads bring in renown is one share, so many squads bring about what ${POOL.squads === 1 ? 'one' : POOL.squads} did. ${e > POOL.squads ? `With ${e} out earning, each brings ${Math.round(k*100)}% of a squad's share.` : 'Each squad brings its full share now.'} This season: ${money(poolSeason(G))} renown.`, x + 10, w - 20, FAINT, 6, 'renownPool'));
  { const cl = callLine(G); if (cl) B.push(h.tb(g, cl, x + 10, w - 20, GOLD, 6, 'raidCall')); }      // the Steward's call for a raid (iq-m5-197)
  for (const q of L){ const ow = textWidth('CHANGE ORDER') + 12, LL = wrap(leadLine(G, q), w - 30), OL = wrap(orderLine(q), w - 30), WL = wrap(squadLine(G, q) + (q.trip && q.trip.callHome ? ', then home' : '') + '.', w - 30);
    const QQ = q.quests || {done: 0, gold: 0}, RL = wrap(`${q.record.won} cleared  ·  ${q.record.lost} fell back  ·  ${QQ.done} quest${QQ.done === 1 ? '' : 's'} of their own  ·  ${money(q.record.gold + QQ.gold)} gold`, w - 30), PL = wrap(purseLine(G, q), w - 30);
    const rw = textWidth('LAST RUNS') + 12, RR = runsOfSquad(G, q.id), past = RR.length || (q.record.won + q.record.lost) > 0, XL = past ? wrap(`Last run: ${lastRunLine(G, RR[0])}.`, w - 34 - rw) : [];      /* (iq-m5-290) */
    const cw = textWidth('CAPTAIN') + 12, NL = wrap(q.name.toUpperCase(), w - 44 - ow - cw), nx = (NL.length - 1)*10;      /* (CAPTAIN beside CHANGE ORDER, iq-m5-324b) */      /* (a long name wraps clear of CHANGE ORDER, iq-m5-290) */
    const bh = nx + 16 + (LL.length + OL.length + WL.length + RL.length + PL.length)*10 + (past ? Math.max(22, XL.length*10 + 6) : 0) + 4;
    B.push({h: bh + 4, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, bh);
      g.fillStyle = q.cols[0]; g.fillRect(x + 12, by + 1, 4, 9); g.fillStyle = q.cols[1]; g.fillRect(x + 13, by + 4, 2, 3);
      NL.forEach((l, j) => T(g, l, x + 22, by + 2 + j*10, CREAM)); chip(h, g, x + w - 12 - ow, by - 1, 'CHANGE ORDER', () => { m.pop = q.id; }); h.withTip('orders');
      chip(h, g, x + w - 16 - ow - cw, by - 1, 'CAPTAIN', () => { m.cap = q.id; }); h.withTip('captain');
      let yy = by + 16 + nx; const put = (A, col, tip) => { A.forEach((l, j) => T(g, l, x + 14, yy + j*10, col)); if (tip) h.tipHit(x + 12, yy - 2, w - 28, A.length*10 + 2, tip); yy += A.length*10; };
      put(LL, canCaptain(G.heroes[q.leader]) ? GOLD : DIM, canCaptain(G.heroes[q.leader]) ? 'captain' : 'squads');      /* (a captain's line in gold: iq-m5-324a) */ put(OL, q.raidCall ? '#ff9a8a' : orderByYou(q) ? GOLD : CREAM, q.raidCall ? 'raidCall' : 'order:' + orderOf(q)); put(WL, q.trip ? GREEN : FAINT, 'followSquad'); put(RL, FAINT, 'squadQuests'); put(PL, q.resting && !q.trip ? AMBER : FAINT, 'squadPurse');
      if (past){ XL.forEach((l, j) => T(g, l, x + 14, yy + 6 + j*10, RR.length ? DIM : FAINT)); h.tipHit(x + 12, yy + 4, w - 34 - rw, XL.length*10 + 2, 'runCard');
        chip(h, g, x + w - 12 - rw, yy + 4, 'LAST RUNS', () => h.open({k: 'runcard', squad: q.id, prev: m})); h.hits[h.hits.length - 1].go = 'runcard'; h.withTip('runCard'); } }}); }
  h.pagedBlocks(g, 'muster', B, x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
