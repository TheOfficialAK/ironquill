/* HEROES › FINDER: the Party Finder's sheet (iq-m5-211, PF3; the design docs/designs/party-finder.md, "The UI": "a tab
   of the HEROES sheet beside HEROES, STASH, TAVERN and RELICS, two taps from anywhere. It shows who is on the queue, the
   asks open on the wall that fit them, who is out (where, with whom, when home) and the last few runs"). The sim is
   sim/finder.js (finderView and the queue's hand: putOnFinder, takeOffFinder, finderWhy); this file only draws it.
   Since iq-m5-334y in the shared menu pattern (view/finderlists.js): the head (what needs you first), the switch in one
   line, then ASKS FOR A HAND, OUT ON RUNS, ON THE QUEUE, WHO COULD GO, FOR SEVERAL PARTIES (the waiting room) and LAST
   RUNS, each thing a short row.
   Drawn by the UI engine's rules: one page when it fits, else pages with arrows; every line in full. View only but for
   the queue the player sets (sim/finder.js). */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { titled } from './sheets.js';
import { finderView, finderMode, putOnFinder, takeOffFinder, finderWhy, onQueue, queuedByYou, finderRuns } from '../sim/finder.js';

import { whole } from '../sim/numfmt.js';
import { finderHead, finderGroups, modeLine, WHO_CHIPS, WHO_LONG, whoFilter, carryWithout } from './finderlists.js';
export { carryWithout };      // the shared menu pattern (iq-m5-334y)
import { headBox, groupTitle, stickTitles } from './mustersheet.js';
import { whereTag, figure, numsNow, pickRow, pickChips, up } from './pickrow.js';      // the row and the chips every list of heroes to pick shares (433)
import { seatNums } from '../sim/itemread.js';
import { roomView } from '../sim/waitroom.js';
const first = s => String(s).split(' ')[0];
const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)

/* the switch's words (the Charter's PARTY FINDER), for this sheet and the Charter alike */
export const MODE_LINE = {
  off: 'Nobody is put on the queue and the guild posts no offers; you may still put a hero on it yourself.',
  you: 'Only the heroes you put on the queue go out on other guilds\' runs.',
  steward: 'The Steward keeps a few heroes from outside the Company and the squads on the queue, more under a Bold Charter; you may add your own.'};

const isCo = (G, n) => ((G.company && G.company.members) || []).includes(n);

/* iq-m5-334y (the menus' design signed off 25 Nov, the shared pattern M3 A, the sweep M7): the head says what needs you
   first (an ask waiting for your answer and its time left, else who is out and when back, else the asks open) with how
   many may be out at this rank, the Charter's switch in one line with CHARTER beside it; then the groups as short rows
   (view/finderlists.js): ASKS FOR A HAND (a tap on the one waiting opens it: choose who goes, ACCEPT or DECLINE), OUT ON
   RUNS (a tap opens the hero), ON THE QUEUE (TAKE OFF), WHO COULD GO (a tap puts them on, chips to filter once the list is long),
   FOR SEVERAL PARTIES (the waiting room) and LAST RUNS, folded to the newest */
export function finderSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, save = () => { h.onGuild && h.onGuild(); }, say = t => { h.note = {text: t, t: 0}; }, B = [];
  panel(g, x, y, w, ht, 'THE PARTY FINDER');
  { const th = h.heroTabs(g, x, y, w, 'finder'); y += th; ht -= th; }      // HEROES · STASH · TAVERN · RELICS · FINDER
  const HD = finderHead(G), GR = finderGroups(G), RH = Math.max(h.thumb(0, 28), 20);
  const COL = {ok: GOLD, none: FAINT, warn: AMBER}, BAR = {ok: GREEN, none: '#3a404c', warn: AMBER};
  { const bh = headBox(h, g, x, 0, w, HD.title, HD.body, HD.tip, true); B.push({h: bh + 5, draw: by => headBox(h, g, x, by, w, HD.title, HD.body, HD.tip)}); }
  if (HD.ask){ const Q = HD.ask; B.push(h.tbGo(g, `${first(Q.hero)} goes unless you choose another, about ${Q.hours || 0} h away in all. Then ACCEPT or DECLINE.`, x + 10, w - 20, CREAM, 4, 'ANSWER', () => h.open({k: 'request', prev: m}), 'request', 'request')); }
  B.push(h.tbGo(g, modeLine(G), x + 10, w - 20, FAINT, 6, 'CHARTER', () => h.open({k: 'charter', prev: m}), 'charter', 'finderMode'));
  const head = (t, tip, sub) => B.push({h: 16, title: true, draw: by => { const tw = h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); if (sub) T(g, sub, x + 16 + tw, by + 3, FAINT); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  /* a row: r {name, right, sub, why, col, bar, tip}; go a tap on it; act [label, fn, col, tip] a button on its right */
  const row = (r, go, act) => { const aw = act ? Math.max(textWidth(act[0]) + 12, h.thumb()) : 0, rw = textWidth(r.right) + 10, NL = wrap(r.name, w - 34 - rw - (aw ? aw + 6 : 0)), SL = r.sub ? wrap(r.sub, w - 30 - (aw ? aw + 6 : 0)) : [], WL = r.why ? wrap(r.why, w - 30 - (aw ? aw + 6 : 0)) : [];
    const bh = Math.max(act ? RH + 8 : RH - 2, (NL.length + SL.length + WL.length)*10 + 5);
    B.push({h: bh + 3, row: true, draw: by => { g.fillStyle = r.col === 'none' ? '#181b20' : '#252a32'; g.fillRect(x + 8, by, w - 16, bh); g.fillStyle = r.bar || BAR[r.col]; g.fillRect(x + 8, by, 3, bh);
      if (go) h.hits.push(Object.assign({x: x + 8, y: by, w: w - 16 - (aw ? aw + 8 : 0), h: bh, fn: go, tip: r.tip}, r.mine ? {go: 'request'} : {})); else h.tipHit(x + 8, by, w - 16 - (aw ? aw + 8 : 0), bh, r.tip);
      NL.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, r.col === 'none' ? DIM : CREAM)); T(g, r.right, x + w - 14 - (aw ? aw + 6 : 0), by + 3, COL[r.col], 'right');
      SL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + i)*10, FAINT)); WL.forEach((l, i) => T(g, l, x + 15, by + 3 + (NL.length + SL.length + i)*10, r.col === 'warn' ? '#d4a070' : DIM));
      if (act){ const cy = by + Math.round((bh - 14)/2); chip(h, g, x + w - 12 - aw, cy, act[0], act[1], act[2] || GOLD, 14); const hit = h.hits[h.hits.length - 1]; hit.x = x + w - 14 - aw; hit.w = aw + 4; if (act[3]) hit.tip = act[3]; h.tallLast(); } }}); };
  // ASKS FOR A HAND: the one waiting for your answer first, then by time left
  if (GR.asks.length){ head('ASKS FOR A HAND', 'finderAsks');
    for (const r of GR.asks) row(r, r.mine ? (() => { h.open({k: 'request', prev: m}); }) : () => say(r.col === 'none' ? `Nobody of ours fits ${r.name}'s ask now.` : `${r.name}'s ask comes to you to answer when it is the next on the wall and a run is free.`)); }
  // OUT ON RUNS: the soonest home first; a tap opens the hero
  if (GR.out.length){ head('OUT ON RUNS', 'finderRun');
    for (const r of GR.out) row(r, () => h.open({k: 'ghero', name: r.hero, prev: m})); }
  // ON THE QUEUE: who put each on, and why they cannot go now when they cannot
  head('ON THE QUEUE', 'finderQueue', GR.queue.length ? null : 'nobody yet');
  if (!GR.queue.length) B.push(h.tb(g, GR.mode === 'steward' ? 'The Steward puts free heroes on it once a day, or put one on below.' : 'Put a hero on below.', x + 10, w - 20, FAINT, 4));
  for (const r of GR.queue) row(r, () => h.open({k: 'ghero', name: r.name, prev: m}), ['TAKE OFF', () => { if (takeOffFinder(G, r.name)){ save(); say(`${r.name} is off the Party Finder.`); } }, GOLD, 'finderQueue']);
  // WHO COULD GO (433: the swap page's rows): the few to try first, everyone else under the chips, those who cannot last
  { const all = GR.who, long = all.length > WHO_LONG, k = !long ? 'all' : WHO_CHIPS.some(c => c[0] === m.fwho) ? m.fwho : 'best', L = whoFilter(all, k), can = L.filter(c => !c.no), not = L.filter(c => c.no);
    head('WHO COULD GO', 'finderWho', all.some(c => !c.no) ? 'tap to put on' : 'nobody free now');
    if (long) B.push({h: pickChips(h, g, x, 4, w, WHO_CHIPS, k, null, null, true) + 1, draw: by => pickChips(h, g, x, by + 4, w, WHO_CHIPS, k, ck => { m.fwho = ck; }, 'finderFilter')});
    const pick = c => () => { if (c.no){ say(`${c.n} cannot go now: ${c.no}.`); return; } if (putOnFinder(G, c.n, true)){ save(); say(`${c.n} is on the Party Finder.`); } else say(`${c.n} cannot go on the Party Finder now.`); };
    const who = c => { const f = seatNums(c.h.cls)[0]; B.push(pickRow(h, g, x, w, {n: c.n, h: c.h, lv: c.lv, tag: whereTag(G, c.n), mid: figure(f, numsNow(h, c.n)[f]), foot: ['PUT ON', GOLD], no: c.no ? [`Cannot go: ${c.no}.`] : null,
      under: c.mend ? ['Waits on the queue until fit', 'Waits until fit'] : c.alone ? [`Of the Company: ${c.alone}`, up(c.alone), 'Of the Company'] : ['In no squad'], warn: c.alone === 'the Company would wait', why: c.fit ? [`Fits an ask: ${c.fit} want such a hand.`, `${c.fit} want such a hand.`, 'Fits an ask.'] : null,
      pick: pick(c), open: () => h.open({k: 'ghero', name: c.n, prev: m}), tip: 'finderPick'})); };
    if (long && !L.length) B.push(h.tb(g, k === 'best' ? 'Nobody outside the Company is free now. Everyone is under ALL, with why they cannot go.' : 'Nobody of that kind is free now.', x + 10, w - 20, FAINT, 4));
    can.forEach(who); if (not.length) B.push(groupTitle(h, g, x, 'CANNOT GO NOW', 'finderCannot', null, AMBER)); not.forEach(who);
    if (k === 'best' && all.length > L.length) B.push(h.tb(g, `${whole(all.length - L.length)} more under the chips above, those who cannot go last with why.`, x + 10, w - 20, FAINT, 4, 'finderFilter'));
    B.push(h.tbGo(g, 'Heroes in a squad, on a guard post or away from the hall cannot go; change a hero\'s job on the HEROES list.', x + 10, w - 20, FAINT, 4, 'SET DUTIES', () => h.open({k: 'roster', page: 0, prev: h.modal}), 'roster', 'jobs')); }
  // FOR SEVERAL PARTIES: the waiting room (iq-m5-291, 8c), in the same row style
  { let n = 0; try { n = roomView(G).length; } catch (e) { n = 0; }
    head('FOR SEVERAL PARTIES', 'waitingRoom');
    row({name: 'The waiting room', right: n ? `${n} LISTED` : 'OPEN', sub: 'Hunts, giants and joint runs, with who has joined and when each sets out.', col: n ? 'ok' : 'none', tip: 'waitingRoom'}, () => h.open({k: 'waitroom', prev: m})); }
  // LAST RUNS: folded to the newest, a tap on the fold shows them all
  if (GR.log.length){ const open = !!m.flog; head('LAST RUNS', 'finderLog');
    for (const r of open ? GR.log : GR.log.slice(0, 1)) row(r, null);
    if (GR.log.length > 1) row({name: open ? 'Fold them away' : `${GR.log.length - 1} more`, right: open ? 'FOLD' : 'SHOW', sub: '', col: 'none', tip: 'finderLog'}, () => { m.flog = !open; }); }
  h.pagedBlocks(g, 'finder', stickTitles(B), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* the hero page's line (the design's UI: "ON THE FINDER, with PUT ON THE FINDER or TAKE OFF THE FINDER"): blocks for
   hud.js gheroSheet */
export function finderHeroBlocks(h, g, x, w, n){
  const G = h.guild, out = finderRuns(G).find(L => L.name === n), B = [], save = () => { h.onGuild && h.onGuild(); }, say = t => { h.note = {text: t, t: 0}; };
  if (out){ const RL = wrap('OUT ON A RUN: ' + (finderView(G).out.find(o => o.name === n) || {line: ''}).line + '.', w - 20);
    B.push({h: RL.length*10 + 6, draw: by => { RL.forEach((l, i) => T(g, l, x + 10, by + i*10, GREEN)); h.tipHit(x + 8, by - 2, w - 16, RL.length*10 + 2, 'finderRun'); }}); return B; }
  const on = onQueue(G, n), why = on ? null : finderWhy(G, n, true), ok = on || !why || why === 'mending', off = !on && finderMode(G) === 'off';
  const gone = on && finderWhy(G, n, true);      // (on the queue, but away or mending: no guild can take them now)
  const line = on ? `ON THE FINDER (put on by ${queuedByYou(G, n) ? 'you' : 'the Steward'}): ${gone ? `${gone} now, so no guild can take them until they are ${gone === 'mending' || gone === 'mending a grave wound' ? 'well' : 'free again'}` : 'free for another guild\'s run'}.` : off ? 'The Party Finder is switched off on the Charter; you may still put a hero on its queue.' : why && why !== 'mending' ? `Cannot go on the Party Finder now: ${why}.` : isCo(G, n) ? `Of the Company: goes only by your hand. ${carryWithout(G, n) ? 'The rest carry on while they are out.' : 'The Company would wait where it stays until they are back.'}` : 'Free for other guilds\' runs on the Party Finder.';
  if (!on && !ok){ const DL = wrap(`Party Finder: not now, ${why}.`, w - 20);      /* (cannot go: one dim line saying why, no greyed button; iq-m5-334h) */
    B.push({h: DL.length*10 + 4, draw: by => { DL.forEach((l, i) => T(g, l, x + 10, by + i*10, FAINT)); h.tipHit(x + 8, by - 2, w - 16, DL.length*10 + 2, isCo(G, n) ? 'finderCompany' : 'finderQueue'); }}); return B; }
  const LL = wrap(line, w - 20);
  B.push({h: LL.length*10 + 30, draw: by => { LL.forEach((l, i) => T(g, l, x + 10, by + i*10, on ? GOLD : ok ? FAINT : AMBER)); h.tipHit(x + 8, by - 2, w - 16, LL.length*10 + 2, isCo(G, n) && !on ? 'finderCompany' : 'finderQueue');
    const bw = Math.min(w - 20, 190), bx = Math.round(x + w/2 - bw/2), yy = by + LL.length*10 + 4;
    h.button(g, bx, yy, bw, on ? 'TAKE OFF THE FINDER' : 'PUT ON THE FINDER', null, ok ? GOLD : FAINT); h.withTip('finderQueue');
    h.hits[h.hits.length - 1].fn = () => { if (on){ if (takeOffFinder(G, n)){ save(); say(`${n} is off the Party Finder.`); } return; }
      if (!ok){ say(`${n} cannot go now: ${why}.`); return; } if (putOnFinder(G, n, true)){ save(); say(`${n} is on the Party Finder.`); } else say(`${n} cannot go on the Party Finder now.`); }; }});
  return B; }
