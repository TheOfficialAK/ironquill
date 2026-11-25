/* HEROES › FINDER: the Party Finder's sheet (iq-m5-211, PF3; the design docs/designs/party-finder.md, "The UI": "a tab
   of the HEROES sheet beside HEROES, STASH, TAVERN and RELICS, two taps from anywhere. It shows who is on the queue, the
   asks open on the wall that fit them, who is out (where, with whom, when home) and the last few runs"). The sim is
   sim/finder.js (finderView and the queue's hand: putOnFinder, takeOffFinder, finderWhy); this file only draws it.
     - the switch (the Charter's PARTY FINDER) and how many may be out at once, with CHARTER beside it;
     - a request waiting (its leading line and ANSWER, as the tab's card leads with it: view/waits.js kind 'finder');
     - OUT ON RUNS: each hero out, where, with whom, when back, in the other guild's colour;
     - ON THE QUEUE: each hero, who put them there, why they cannot go now when they cannot, TAKE OFF;
     - PUT ON THE FINDER: the heroes who may go (the Company's own only by your hand, with whether the Company carries on
       without them), PUT ON;
     - ASKS ON THE WALL: the open asks, the guild, what it wants, the level, the site and the fee;
     - LAST RUNS: what each came home with.
   Drawn by the UI engine's rules: one page when it fits, else pages with arrows; every line in full. View only but for
   the queue the player sets (sim/finder.js). */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { titled } from './sheets.js';
import { finderView, finderMode, FINDER_MODES, putOnFinder, takeOffFinder, finderWhy, isOnFinderRun, onQueue, queuedByYou, finderRuns, canCarryOn, WANT_WORD, picksFor } from '../sim/finder.js';
import { className } from '../sim/classes.js';
import { injured } from '../sim/hall.js';
import { siteById } from '../sim/realm.js';

import { whole } from '../sim/numfmt.js';
const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
const money = n => whole(n || 0);
const siteName = id => (siteById(id) || {name: 'a dungeon'}).name;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }

/* the switch's words (the Charter's PARTY FINDER), for this sheet and the Charter alike */
export const MODE_LINE = {
  off: 'Nobody is put on the queue and the guild posts no offers; you may still put a hero on it yourself.',
  you: 'Only the heroes you put on the queue go out on other guilds\' runs.',
  steward: 'The Steward keeps a few heroes from outside the Company and the squads on the queue, more under a Bold Charter; you may add your own.'};

/* the Company's own: would the rest carry on without this hero (three or more left, with someone who heals and someone
   who tanks), or wait where it stays */
export function carryWithout(G, n){ const C = ((G.company && G.company.members) || []).filter(z => G.heroes[z]), out = new Set(finderRuns(G).map(L => L.name));
  const left = C.filter(z => z !== n && !out.has(z) && !injured(G, G.heroes[z])); return canCarryOn(G, left); }
const isCo = (G, n) => ((G.company && G.company.members) || []).includes(n);
const who = (G, n) => { const h = G.heroes[n] || {}; return `${n}, ${className(h.cls)} of level ${h.lv || 1}`; };

export function finderSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, V = finderView(G), mode = V.mode, save = () => { h.onGuild && h.onGuild(); }, say = t => { h.note = {text: t, t: 0}; }, B = [];
  panel(g, x, y, w, ht, 'THE PARTY FINDER');
  { const th = h.heroTabs(g, x, y, w, 'finder'); y += th; ht -= th; }      // HEROES · STASH · TAVERN · RELICS · FINDER
  const head = (label, tip) => B.push({h: 16, draw: by => { h.tipT(g, label, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  // the switch and the cap
  B.push(h.tbGo(g, `PARTY FINDER: ${FINDER_MODES[mode]}. ${MODE_LINE[mode]} Change it on the Charter.`, x + 10, w - 20, DIM, 4, 'CHARTER', () => h.open({k: 'charter', prev: m}), 'charter', 'finderMode'));
  B.push(h.tb(g, `Up to ${V.cap} of the guild may be out on runs at once at rank ${G.realm.rank}; ${V.out.length ? `${V.out.length} out now` : 'none out now'}.`, x + 10, w - 20, FAINT, 6, 'finderCap'));
  // a request waiting: the line the tab's card leads with, and its button
  { const WT = h.waits().find(z => z.id === 'finder'); if (WT) B.push({h: h.waitLine(g, 0, 0, w - 20, WT, true), draw: by => h.waitLine(g, x + 10, by, w - 20, WT)}); }
  // OUT ON RUNS
  if (V.out.length){ head('OUT ON RUNS', 'finderRun');
    for (const o of V.out){ const L = finderRuns(G).find(z => z.name === o.name) || {}, TL = wrap(o.line + '.' + (o.comp ? (carryWithout(G, o.name) ? ' The Company carries on meanwhile.' : ' The Company waits where it stays until they are back.') : ''), w - 30);
      B.push({h: TL.length*10 + 4, draw: by => { g.fillStyle = L.col || DIM; g.fillRect(x + 10, by + 1, 3, 6); TL.forEach((l, i) => T(g, l, x + 17, by + i*10, GREEN)); h.tipHit(x + 8, by - 2, w - 16, TL.length*10 + 2, o.comp ? 'finderCompany' : 'finderRun'); }}); } }
  // ON THE QUEUE
  head('ON THE QUEUE', 'finderQueue');
  if (!V.queue.length) B.push(h.tb(g, mode === 'steward' ? 'Nobody yet: the Steward puts free heroes on it once a day, or put one on below.' : 'Nobody yet: put a hero on below.', x + 10, w - 20, FAINT, 4));
  for (const e of V.queue){ const tw = textWidth('TAKE OFF') + 12, NL = wrap(who(G, e.name), w - 34 - tw), WL = wrap(`${e.you ? 'Put on by you' : 'Put on by the Steward'}${e.why ? `; cannot go now: ${e.why}` : '; free to go'}.`, w - 34 - tw), bh = Math.max((NL.length + WL.length)*10 + 6, h.thumb ? h.thumb(0) : 0);      /* a row a thumb's height, so its button is (iq-m5-290) */
    B.push({h: bh + 3, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by - 2, w - 16, bh);
      NL.forEach((l, i) => T(g, l, x + 14, by + 1 + i*10, CREAM)); WL.forEach((l, i) => T(g, l, x + 14, by + 1 + (NL.length + i)*10, e.why ? AMBER : FAINT)); h.tipHit(x + 8, by - 2, w - 22 - tw, bh, 'finderQueue');
      chip(h, g, x + w - 12 - tw, by + 1, 'TAKE OFF', () => { if (takeOffFinder(G, e.name)){ save(); say(`${e.name} is off the Party Finder.`); } }); h.withTip('finderQueue'); }}); }
  // PUT ON THE FINDER: the Company's own (only by your hand), then the rest who may go
  { const C = ((G.company && G.company.members) || []).filter(n => G.heroes[n]), rest = Object.keys(G.heroes || {}).filter(n => !C.includes(n)).sort((a, b) => ((G.heroes[b].lv || 1) - (G.heroes[a].lv || 1)) || (a < b ? -1 : 1));
    const cand = [...C, ...rest].filter(n => !onQueue(G, n) && !isOnFinderRun(G, n)).map(n => ({n, why: finderWhy(G, n, true)})).filter(c => isCo(G, c.n) || !c.why || c.why === 'mending');
    head('PUT ON THE FINDER', 'finderQueue');
    if (!cand.length) B.push(h.tb(g, 'Nobody else is free to go now.', x + 10, w - 20, FAINT, 4));
    for (const c of cand){ const co = isCo(G, c.n), ok = !c.why || c.why === 'mending', tw = textWidth('PUT ON') + 12;
      const sub = co ? (c.why ? `Of the Company, and cannot go now (${c.why}).` : `Of the Company: goes only by your hand. ${carryWithout(G, c.n) ? 'The rest carry on while they are out.' : 'The Company would wait where it stays until they are back.'}`) : c.why === 'mending' ? 'Mending: may wait on the queue until fit.' : 'Free to go.';
      const NL = wrap(who(G, c.n), w - 34 - tw), SL = wrap(sub, w - 34 - tw), bh = Math.max((NL.length + SL.length)*10 + 6, h.thumb ? h.thumb(0) : 0);      /* a row a thumb's height, so its button is (iq-m5-290) */
      B.push({h: bh + 3, draw: by => { g.fillStyle = '#16131e'; g.fillRect(x + 8, by - 2, w - 16, bh);
        NL.forEach((l, i) => T(g, l, x + 14, by + 1 + i*10, ok ? CREAM : DIM)); SL.forEach((l, i) => T(g, l, x + 14, by + 1 + (NL.length + i)*10, ok ? FAINT : AMBER)); h.tipHit(x + 8, by - 2, w - 22 - tw, bh, co ? 'finderCompany' : 'finderQueue');
        chip(h, g, x + w - 12 - tw, by + 1, 'PUT ON', () => { if (!ok){ say(`${c.n} cannot go now: ${c.why}.`); return; } if (putOnFinder(G, c.n, true)){ save(); say(`${c.n} is on the Party Finder.`); } else say(`${c.n} cannot go on the Party Finder now.`); }, ok ? GOLD : FAINT); h.withTip('finderQueue'); }}); }
    B.push(h.tbGo(g, 'Heroes in a squad, on a guard post or away from the hall cannot go; change a hero\'s job on the HEROES list.', x + 10, w - 20, FAINT, 4, 'SET DUTIES', () => h.open({k: 'roster', page: 0, prev: h.modal}), 'roster', 'jobs')); }
  // ASKS ON THE WALL
  head('ASKS ON THE WALL', 'finder');
  if (!V.asks.length) B.push(h.tb(g, mode === 'off' ? 'None open now.' : 'None open now: guilds post their asks on the wall as they plan their trips.', x + 10, w - 20, FAINT, 4));
  for (const A of V.asks){ const Q = G.realm.request, mine = Q && Q.kind === 'finder' && Q.ask === A.id, aw = mine ? textWidth('ANSWER') + 12 : 0;
    const fits = mine ? Q.picks || [] : picksFor(G, A), s = A.offer ? `${A.guild} will take one of ours on a run at ${siteName(A.site)} (Grade ${ROMAN[A.grade] || A.grade}), a share of the haul by heads.`
      : `${A.guild} wants ${WANT_WORD[A.want] || 'a hand'} of level ${A.lv} or better for a run at ${siteName(A.site)} (Grade ${ROMAN[A.grade] || A.grade}): ${money(A.fee)} gold and a share of the haul by heads.`;
    const warn = [A.short ? 'They may short the share.' : '', A.young ? 'A young guild for a hard site.' : ''].filter(Boolean).join(' ');
    const TL = wrap(s + (warn ? ' ' + warn : ''), w - 30 - aw), FL = wrap(fits.length ? `Of ours, ${fits.slice(0, 3).join(', ')}${fits.length > 3 ? ' and others' : ''} would fit.` : 'Nobody of ours fits it now.', w - 30 - aw), bh = (TL.length + FL.length)*10 + 4;
    B.push({h: bh + 3, draw: by => { g.fillStyle = A.col || DIM; g.fillRect(x + 10, by + 1, 3, 6); TL.forEach((l, i) => T(g, l, x + 17, by + i*10, CREAM)); FL.forEach((l, i) => T(g, l, x + 17, by + (TL.length + i)*10, fits.length ? FAINT : DIM)); h.tipHit(x + 8, by - 2, w - 22 - aw, bh, 'finder');
      if (mine){ chip(h, g, x + w - 12 - aw, by, 'ANSWER', () => h.open({k: 'request', prev: m})); h.hits[h.hits.length - 1].go = 'request'; h.withTip('request'); } }}); }
  // LAST RUNS
  if (V.log.length){ head('LAST RUNS', 'finderRun');
    for (const L of V.log){ const t = L.fell ? `${L.name} with ${L.guild} at ${siteName(L.site)}: the run fell through; ${money(L.gold)} gold for the trouble.`
      : `${L.name} with ${L.guild} at ${siteName(L.site)}: ${L.won ? 'won' : 'beaten back'}; ${money(L.gold)} gold${L.short ? ' (they shorted the share)' : ''}, ${money(L.xp)} XP${L.piece ? `, ${L.piece} for the stash` : ''}.`;
      B.push(h.tb(g, t, x + 10, w - 20, L.won ? DIM : FAINT, 3, 'finderRun')); } }
  // the waiting room: hunts, giants and joint runs for several parties (iq-m5-291, 8c)
  B.push(h.tbGo(g, 'Hunts, giants and joint runs for several parties, with who has joined and when each sets out, are in the waiting room.', x + 10, w - 20, DIM, 6, 'THE WAITING ROOM', () => h.open({k: 'waitroom', prev: m}), 'waitroom', 'waitingRoom'));
  h.pagedBlocks(g, 'finder', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* the hero page's line (the design's UI: "ON THE FINDER, with PUT ON THE FINDER or TAKE OFF THE FINDER"): blocks for
   hud.js gheroSheet */
export function finderHeroBlocks(h, g, x, w, n){
  const G = h.guild, out = finderRuns(G).find(L => L.name === n), B = [], save = () => { h.onGuild && h.onGuild(); }, say = t => { h.note = {text: t, t: 0}; };
  if (out){ const RL = wrap('OUT ON A RUN: ' + (finderView(G).out.find(o => o.name === n) || {line: ''}).line + '.', w - 20);
    B.push({h: RL.length*10 + 6, draw: by => { RL.forEach((l, i) => T(g, l, x + 10, by + i*10, GREEN)); h.tipHit(x + 8, by - 2, w - 16, RL.length*10 + 2, 'finderRun'); }}); return B; }
  const on = onQueue(G, n), why = on ? null : finderWhy(G, n, true), ok = on || !why || why === 'mending', off = !on && finderMode(G) === 'off';
  const line = on ? `ON THE FINDER (put on by ${queuedByYou(G, n) ? 'you' : 'the Steward'}): free for another guild's run.` : off ? 'The Party Finder is switched off on the Charter; you may still put a hero on its queue.' : why && why !== 'mending' ? `Cannot go on the Party Finder now: ${why}.` : isCo(G, n) ? `Of the Company: goes only by your hand. ${carryWithout(G, n) ? 'The rest carry on while they are out.' : 'The Company would wait where it stays until they are back.'}` : 'Free for other guilds\' runs on the Party Finder.';
  if (!on && !ok){ const DL = wrap(`Party Finder: not now, ${why}.`, w - 20);      /* (cannot go: one dim line saying why, no greyed button; iq-m5-334h) */
    B.push({h: DL.length*10 + 4, draw: by => { DL.forEach((l, i) => T(g, l, x + 10, by + i*10, FAINT)); h.tipHit(x + 8, by - 2, w - 16, DL.length*10 + 2, isCo(G, n) ? 'finderCompany' : 'finderQueue'); }}); return B; }
  const LL = wrap(line, w - 20);
  B.push({h: LL.length*10 + 30, draw: by => { LL.forEach((l, i) => T(g, l, x + 10, by + i*10, on ? GOLD : ok ? FAINT : AMBER)); h.tipHit(x + 8, by - 2, w - 16, LL.length*10 + 2, isCo(G, n) && !on ? 'finderCompany' : 'finderQueue');
    const bw = Math.min(w - 20, 190), bx = Math.round(x + w/2 - bw/2), yy = by + LL.length*10 + 4;
    h.button(g, bx, yy, bw, on ? 'TAKE OFF THE FINDER' : 'PUT ON THE FINDER', null, ok ? GOLD : FAINT); h.withTip('finderQueue');
    h.hits[h.hits.length - 1].fn = () => { if (on){ if (takeOffFinder(G, n)){ save(); say(`${n} is off the Party Finder.`); } return; }
      if (!ok){ say(`${n} cannot go now: ${why}.`); return; } if (putOnFinder(G, n, true)){ save(); say(`${n} is on the Party Finder.`); } else say(`${n} cannot go on the Party Finder now.`); }; }});
  return B; }
