/* The QUESTS sheet and a quest's card (iq-m5-064), reworked (iq-m5-111, the quest rework; the user, 3 Nov: "quests need a
   rework, its pretty vague in terms of management and what can or should be done for the quest", "accept all").
   - questBlocks: the log in groups, PURSUING (one at most), IN HAND, WAITING (each with its reason in a chip), OFFERED
     (with the giver's day), then DONE AND GONE folded away; each entry one tap from its card. Never a count.
   - questsSheet: the one quest book (iq-m5-176): the log, THE STORY, LEGENDS and THE END GAME as its tabs (the
     Company's card, the pursued banner, a keeper's card, the Guild screen's THE STORY and a town's QUESTS HERE lead here).
   - questCard: the giver with a portrait and their own words, NOW, WHAT IT TAKES, THE TERMS, BY WHEN, THE STORY SO FAR,
     a choice ahead or waiting, the Steward's line (OSRIC), and one main button by state: ACCEPT, HAGGLE, FOR GOODWILL,
     NOT FOR US; PURSUE NOW or WHEN IT SUITS; GIVE IT UP (its cost said first).
   Drawn by the UI engine's rules (sheets sized to content, pages with arrows, every line in full). Reads the log
   (sim/questlog.js) and calls its actions; decides nothing itself. */
import { questBack } from '../sim/takeback.js';      // a choice taken back (439)
import { undoBlocks } from './takeback.js';
import { sendBlocks } from './sightcard.js'; import { sightById, sightPt } from '../sim/sights.js';
import { setKnown, openShow } from './setshow.js';
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { questLog, questEntry, acceptQuest, declineQuest, dropQuest, giveUpCost, pursueQuest, whenSuits, haggle, chooseFork, GROUPS } from '../sim/questlog.js';
import { personById } from '../sim/life.js';
import { portrait } from './portrait.js';
import { commBlocks } from './commsheet.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)
import { hoursTo, fromOf } from './nextstop.js';
import { placeName } from '../sim/company.js';
import { buyBack, heldBy } from '../sim/theft.js';      // a stolen piece won back (413)
import { layAmbush, ambushWhyNot } from '../sim/rivals.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070', SILVER = '#c8d0e0';
const GROUP_COL = {pursuing: GOLD, inhand: GREEN, waiting: AMBER, offered: SILVER, past: FAINT};
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
/* one entry of the log, tappable */
const waitsIn = e => e.group === 'inhand' && e.state !== 'inhand' && e.target && (e.target.wait || e.target.far);
const chipOf = e => e.group === 'waiting' || waitsIn(e) ? e.chip || 'WAITING' : e.group === 'pursuing' ? 'PURSUING' : e.group === 'offered' ? (e.due && e.due.word ? e.due.word.toUpperCase() : 'OFFERED') : e.group === 'past' ? (e.state === 'done' ? 'DONE' : e.state === 'dropped' ? 'GIVEN UP' : 'LAPSED') : e.state === 'inhand' ? 'ON IT NOW' : 'WHEN IT SUITS';

/* the book's groups (iq-m5-334u; the menus' design signed off 25 Nov, the shared pattern M3 A): PURSUING, NEEDS YOUR
   ANSWER (offered, or a choice waiting on its card), IN HAND, WAITING, then DONE AND GONE folded away. Read from the
   log's own groups (sim/questlog.js); never a count of what is left */
export const BOOK_GROUPS = [['pursuing', 'PURSUING', 'questGroup:pursuing'], ['answer', 'NEEDS YOUR ANSWER', 'questGroup:answer'], ['inhand', 'IN HAND', 'questGroup:inhand'], ['waiting', 'WAITING', 'questGroup:waiting'], ['past', 'DONE AND GONE', 'questGroup:past']];
export const bookGroup = e => e.group === 'past' ? 'past' : e.group === 'pursuing' ? 'pursuing' : e.group === 'offered' || e.ask ? 'answer' : e.group === 'waiting' || waitsIn(e) ? 'waiting' : 'inhand';
const KIND_SAY = {'THE STORY': 'The story', REGION: 'A tale of the region', 'NOBLE HOUSE': 'A noble house', 'THE CULT': 'The Cult', RIVALS: 'A rival guild', 'THE COMPANY': 'The Company\'s own'};      /* (a tale with no giver: what kind of tale) */
const GROUP_BAR = {pursuing: GOLD, answer: SILVER, inhand: GREEN, waiting: AMBER, past: FAINT};
/* the place a quest needs (or its giver's) and the hours there by the roads */
function whereOf(G, e){ const t = e.target || {}, id = t.place || t.site || (e.giver && e.giver.place) || null; let name = e.where || (e.giver && e.giver.placeName) || null;
  if (!name && id){ try { name = placeName(id); } catch (er) { name = null; } }
  let hrs = null; if (id && e.group !== 'past'){ try { hrs = hoursTo(G, fromOf(G), id); } catch (er) { hrs = null; } }
  return {name, hrs: hrs == null ? '' : hrs === 0 ? (t.sight ? 'close by' : 'here') : hrs < 24 ? `${Math.max(1, Math.round(hrs))} h` : `${(hrs/24).toFixed(1)} days`}; }
/* a row's three parts: the title, by-when on the right, the giver and the place with its hours below, and a third line
   only with a reason it matters now */
export function rowParts(G, e){
  const k = bookGroup(e), W = whereOf(G, e);
  const right = k === 'past' ? chipOf(e) : e.ask ? 'CHOOSE' : e.due && e.due.date ? `by ${e.due.date}` : k === 'answer' ? 'ACCEPT?' : e.due && e.due.none ? 'no limit' : '';
  const who = e.giver ? e.giver.name : e.kind ? KIND_SAY[e.kind] || e.kind.charAt(0) + e.kind.slice(1).toLowerCase() : null;
  const sub = [who, W.name, W.hrs].filter(Boolean).join(' · ');
  const why = k === 'past' ? e.need || '' : e.ask ? 'A choice waits on its card.' : k === 'waiting' ? (e.target && (e.target.wait || e.target.far)) || '' : k === 'answer' ? (e.terms && e.terms.length ? `Offered: ${e.terms.slice(0, 2).join(', ')}.` : 'Offered: take it up or let it lapse.')
    : e.state === 'inhand' ? 'The Company is on it now.' : e.due && e.due.late ? 'Late already.' : '';
  return {k, right, sub, why}; }
function entryBlock(h, g, x, w, e, back){
  const G = h.guild, P = rowParts(G, e), live = e.group !== 'past', rw = P.right ? textWidth(P.right) + 10 : 0, RH = h.thumb ? Math.max(h.thumb(0, 28), 20) : 20;
  const tl = wrap(e.title, w - 30 - rw), sl = P.sub ? wrap(P.sub, w - 30) : [], wl = P.why ? wrap(P.why, w - 30) : [];
  const ht = Math.max(RH - 2, 4 + (tl.length + sl.length + wl.length)*10 + 3), col = P.k === 'answer' && e.ask ? GOLD : GROUP_BAR[P.k];
  return {h: ht + 3, row: true, draw: by => {
    g.fillStyle = P.k === 'pursuing' ? '#2a2418' : e.main && live ? '#241f17' : live ? '#252a32' : '#181b20'; g.fillRect(x + 8, by, w - 16, ht);
    g.fillStyle = col; g.fillRect(x + 8, by, 3, ht);
    tl.forEach((l, i) => T(g, l, x + 15, by + 3 + i*10, e.main || P.k === 'pursuing' ? GOLD : live ? CREAM : DIM));
    if (P.right) T(g, P.right, x + w - 14, by + 3, P.k === 'answer' ? GOLD : e.due && e.due.late ? AMBER : live ? DIM : FAINT, 'right');
    const y1 = by + 3 + tl.length*10; sl.forEach((l, i) => T(g, l, x + 15, y1 + i*10, live ? DIM : FAINT));
    const y2 = y1 + sl.length*10; wl.forEach((l, i) => T(g, l, x + 15, y2 + i*10, P.k === 'waiting' ? AMBER : P.k === 'answer' ? SILVER : FAINT));
    h.hits.push({x: x + 8, y: by, w: w - 16, h: ht, fn: () => h.open({k: 'quest', key: e.key, prev: back}), tip: e.tip}); }};
}
/* the log as blocks, in its groups */
export function questBlocks(h, g, x, w, back, place){
  const G = h.guild, here = e => !place || (e.giver && e.giver.place === place) || (e.target && e.target.place === place), log = questLog(G).filter(here), B = [];
  const head = (t, tip) => B.push({h: 16, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a404c'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  const live = log.filter(e => e.group !== 'past');
  if (!live.length){ head('QUESTS', 'quests'); B.push(h.tb(g, place ? 'Nothing in hand here. People ask the guild for help when the Company stays in their town.' : 'Nothing yet. People ask the guild for help when the Company stays in their towns, and the story comes with the guild\'s first days.', x + 10, w - 20, FAINT, 4, 'quests')); }
  for (const [k, word, tip] of BOOK_GROUPS){ if (k === 'past') continue; const L = live.filter(e => bookGroup(e) === k); if (!L.length) continue;
    head(word, tip); for (const e of L) B.push(entryBlock(h, g, x, w, e, back)); }
  const past = log.filter(e => e.group === 'past');
  if (past.length){      // done and lapsed quests folded away until asked for (the user, 1 Nov: they took up too much room); never a count
    const open = !!h.questPastOpen;
    const SH = Math.max(18, h.thumb ? h.thumb() + 2 : 18); B.push({h: SH, draw: by => { by += Math.round((SH - 18)/2); g.fillStyle = '#252a32'; g.fillRect(x + 8, by, w - 16, 15);
      h.tipT(g, 'DONE AND GONE', x + 14, by + 3, GOLD, 'left', 'questGroup:past'); T(g, open ? 'HIDE' : 'SHOW', x + w - 14, by + 3, CREAM, 'right');
      h.hits.push({x: x + w/2, y: by + 8 - (SH - 2)/2, w: w/2 - 8, h: SH - 2, fn: () => { h.questPastOpen = !open; }}); }});
    if (open) for (const e of past.slice(0, 8)) B.push(entryBlock(h, g, x, w, e, back)); }
  return B;
}
/* the one quest book (iq-m5-176, the UI redesign's C1; the user, 7 Nov, "all as proposed"): QUESTS, THE STORY, LEGENDS and
   THE END GAME as tabs of one sheet (the journal's pages before), and COMMISSIONS on a tab of their own (iq-m5-334u: they
   took half the quests' page). Opened by QUESTS on the Company's card, the pursued banner, a keeper's card, THE STORY on
   the Guild screen (on its STORY tab) and a town's QUESTS HERE, where it is kept to that town (m.place: its quests and
   legends; EVERY QUEST shows the whole book) */
export const BOOK_TABS = [['quests', 'QUESTS', 'quests'], ['comm', 'COMMISSIONS', 'commissions'], ['story', 'THE STORY', 'journal'], ['legends', 'LEGENDS', 'legends'], ['endgame', 'THE END GAME', 'endGame']];
const SHORT_TAB = {story: 'STORY', endgame: 'END GAME', comm: 'COMMISS.'};
/* the tabs as wide as the sheet allows: the full words, else the short ones */
export function bookTabs(w, place){ const L = place ? BOOK_TABS.filter(t => t[0] !== 'comm') : BOOK_TABS, need = L0 => L0.reduce((a, t) => a + textWidth(t[1]) + 10, 0) + 4*(L0.length - 1);
  if (need(L) <= w) return L; const S = L.map(t => [t[0], t[0] === 'comm' ? 'COMMISSIONS' : SHORT_TAB[t[0]] || t[1], t[2]]); if (need(S) <= w) return S; return L.map(t => [t[0], SHORT_TAB[t[0]] || t[1], t[2]]); }
export function questsSheet(h, g, x, y, w, ht, closeBtn){
  const m = h.modal, place = m.place || null, TABS = bookTabs(w - 20, place), want = m.tab || m.page, pg = TABS.some(t => t[0] === want) ? want : 'quests';      // (m.tab: the sheet's height eases between the tabs, as every sheet's)
  panel(g, x, y, w, ht, place ? 'QUESTS HERE' : 'QUESTS'); closeBtn();
  h.tabs(g, x + 10, y + 10, w - 20, TABS, pg, k => { m.tab = k; m.page = null; }); const y1 = y + 32, h1 = ht - 32;
  if (pg === 'story') h.storyPage(g, x, y1, w, h1);
  else if (pg === 'legends') h.legendsPage(g, x, y1, w, h1, place);
  else if (pg === 'endgame') h.endGamePage(g, x, y1, w, h1);
  else if (pg === 'comm'){ const B = commBlocks(h, g, x, w, () => { h.onGuild && h.onGuild(); }); h.pagedBlocks(g, 'bookcomm', B, x, y1, w, y + ht - 8); }
  else { const B = questBlocks(h, g, x, w, m, place);
    if (place) B.push({h: 26, draw: by => { h.button(g, x + 10, by + 2, w - 20, 'EVERY QUEST', null); h.hits[h.hits.length - 1].fn = () => { m.place = null; }; h.hits[h.hits.length - 1].tip = 'quests'; }});
    h.pagedBlocks(g, 'quests', B, x, y1, w, y + ht - 8); }
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* the buttons, two to a row (one when alone); fn returns the line for the note */
function buttons(h, g, x, w, B, list){ for (let i = 0; i < list.length; i += 2){ const row = list.slice(i, i + 2), bw = Math.floor((w - 20 - (row.length - 1)*8)/row.length);
  B.push({h: 26, draw: by => row.forEach(([label, fn, tip, col], j) => { const bx = x + 10 + j*(bw + 8); h.button(g, bx, by, bw, label, null, col); const hit = h.hits[h.hits.length - 1];
    hit.fn = () => { const said = fn(); if (said) h.note = {text: said, t: 0}; h.onGuild && h.onGuild(); }; hit.tip = tip; })}); } }
/* a section's label */
const sect = (h, g, x, B, s, tip) => B.push({h: 13, draw: by => h.tipT(g, s, x + 10, by + 3, FAINT, 'left', tip)});
/* a choice's options, one to a row with what each means under it (the card and the decision card) */
export function choiceBlocks(h, g, x, w, B, key, ask, after){
  for (const o of ask.opts){ const ml = wrap(o.means || '', w - 24), def = o.id === ask.def, lab = wrap(o.label, w - 30), two = lab.length > 1;
    B.push({h: 24 + (two ? 10 : 0) + ml.length*10 + 4, draw: by => { const bh = two ? 30 : 20; nine(g, 'plate', x + 10, by, w - 20, bh, 4); if (def){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 10.5, by + .5, w - 21, bh - 1); }
      lab.forEach((l, i) => T(g, l, x + w/2, by + 7 + i*10, def ? GOLD : CREAM, 'center'));
      h.hits.push({x: x + 10, y: by, w: w - 20, h: bh, fn: () => { const said = chooseFork(h.guild, key, o.id); if (said) h.note = {text: said, t: 0}; h.onGuild && h.onGuild(); if (after) after(); }, tip: 'questChoice'});
      ml.forEach((l, i) => T(g, l, x + 12, by + bh + 3 + i*10, DIM)); }}); } }

/* a quest's card */
export function questCard(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, e = questEntry(G, m.key), B = [];
  panel(g, x, y, w, ht, 'A QUEST'); closeBtn();
  if (!e){ B.push(h.tb(g, 'That quest is no longer in the log.', x + 10, w - 20, FAINT)); h.pagedBlocks(g, 'quest', B, x, y + 12, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const live = ['inhand', 'accepted', 'offered'].includes(e.state), t = e.target || {}, word = chipOf(e);
  B.push({h: 12, draw: by => { h.tipT(g, e.kind, x + 10, by, e.main ? GOLD : FAINT, 'left', e.tip); h.tipT(g, word, x + w - 30, by, GROUP_COL[e.group] || DIM, 'right', e.group === 'waiting' || waitsIn(e) ? 'questWait' : 'questGroup:' + e.group); }});
  B.push(h.tb(g, e.title, x + 10, w - 20, GOLD, 4));
  // the giver: a portrait, who they are, and their own words
  if (e.giver){ const z = w >= 260 ? 2 : 1, PW = 32*z, PH = 36*z, tx = x + 10 + PW + 10;      /* (the giver at the portrait's full size where the card is wide, iq-m5-334h) */
    const p = personById(e.giver.id) || e.giver.folk, sub = wrap([`${e.giver.role} of ${e.giver.placeName}${e.giver.runs ? `, keeps the ${e.giver.runs}` : ''}`, e.giver.feel].filter(Boolean).join(' · '), x + w - 10 - tx), say = e.say ? wrap(`"${e.say}"`, x + w - 10 - tx) : [];
    const ph = Math.max(PH + 2, 12 + sub.length*10 + say.length*10 + 2), gx = e.state === 'done' ? 'smile' : e.state === 'lapsed' || e.state === 'failed' ? 'frown' : live ? 'worried' : 'neutral';      // the giver's face by how the quest stands (iq-m5-185)
    B.push({h: ph + 4, draw: by => { portrait(g, p, x + 10, by, 2*z, null, {expr: gx}); h.tipHit(x + 8, by - 2, PW + 4, PH + 4, 'questGiver'); T(g, e.giver.name, tx, by, CREAM); sub.forEach((l, i) => T(g, l, tx, by + 10 + i*10, FAINT));
      say.forEach((l, i) => T(g, l, tx, by + 12 + sub.length*10 + i*10, DIM)); }}); }
  else B.push(h.tb(g, e.why || '', x + 10, w - 20, DIM, 4, e.tip));
  // a choice waiting now
  if (live && e.ask){ sect(h, g, x, B, 'A CHOICE TO MAKE', 'questChoice'); B.push(h.tb(g, e.ask.text, x + 10, w - 20, CREAM, 4)); choiceBlocks(h, g, x, w, B, e.key, e.ask); }
  if (e.src === 'set' && e.set && setKnown(G, e.set)) B.push({h: 26, draw: by => { const bw = Math.min(w - 20, 170); h.button(g, Math.round(x + w/2 - bw/2), by + 2, bw, 'SEE THE SET', null, GOLD); h.hits[h.hits.length - 1].fn = () => openShow(h, e.set); h.withTip('setShow'); }});      /* its showpiece (24 Dec, view/setshow.js) */
  if (live){ sect(h, g, x, B, 'NOW', 'questNow'); B.push(h.tb(g, e.now || '', x + 10, w - 20, CREAM, 2));
    if (t.wait) B.push(h.tb(g, t.wait, x + 10, w - 20, AMBER, 2, 'questWait')); else if (t.far) B.push(h.tb(g, `${t.far}.`, x + 10, w - 20, AMBER, 2, 'questWait')); B.push({h: 2, draw: () => {}}); }
  // the buttons, by state, right under NOW (the owner, 14 Dec: never after the story so far)
  if (live){ const L = [];
    if (e.src === 'theft' && (m.confirm === 'theftbuy' || m.confirm === 'theftambush')){ const S = e.theft, q = heldBy(G, S.id);      // a stolen piece (sim/theft.js, 413): the confirm first
      if (m.confirm === 'theftbuy'){ B.push(h.tb(g, `Pay the fence ${S.price} gold for ${e.terms[0]}? The guild keeps ${G.gold - S.price} gold.`, x + 10, w - 20, AMBER, 4));
        L.push([`PAY ${S.price} GOLD`, () => { m.confirm = false; return buyBack(G, S.id, 'you'); }, 'theftFence', AMBER], ['NOT NOW', () => { m.confirm = false; return null; }, 'theftFence']); }
      else if (q){ B.push(h.tb(g, `Lay an ambush for ${q.name}? On the Company's next journey it falls on a party of theirs, with the hero who holds ${e.terms[0]}. Win the fight and it comes back. Either way they will hate the guild for it, and the other guilds think a little less of it.`, x + 10, w - 20, AMBER, 4));
        L.push(['LAY THE AMBUSH', () => { m.confirm = false; return layAmbush(G, q) || `The Company will lie in wait for the next party of ${q.name} it meets on the road.`; }, 'theftHeld', AMBER], ['NOT NOW', () => { m.confirm = false; return null; }, 'theftHeld']); }
      else m.confirm = false; }
    else if (m.confirm){ B.push(h.tb(g, giveUpCost(G, e.key) || '', x + 10, w - 20, AMBER, 4)); L.push(['GIVE IT UP', () => { m.confirm = false; return dropQuest(G, e.key); }, 'questGiveUp', AMBER], ['KEEP IT', () => { m.confirm = false; return null; }, 'questGiveUp']); }
    else if (e.src === 'epic'){ if (e.state !== 'inhand') L.push(['TAKE IT ON', () => acceptQuest(G, e.key), 'epicAsk']); if (e.state === 'offered') L.push(['NOT YET', () => declineQuest(G, e.key), 'epicAsk', DIM]); if (e.state === 'inhand') L.push(['THE WAY SO FAR', () => { h.open({k: 'epic', prev: h.modal}); return null; }, 'epicWay']); }      // an epic journey (iq-m5-187): only your yes begins one
    else if (e.src === 'theft'){ const S = e.theft, q = S.state === 'rival' ? heldBy(G, S.id) : null, A = G.realm && G.realm.ambush, laid = !!(q && A && A.id === q.id);
      if (S.canBuy) L.push(['BUY IT BACK', () => { m.confirm = 'theftbuy'; return null; }, 'theftFence']);
      if (q && !laid){ const why = ambushWhyNot(G, q); if (why) B.push(h.tb(g, why, x + 10, w - 20, AMBER, 2)); else L.push(['LAY AN AMBUSH', () => { m.confirm = 'theftambush'; return null; }, 'theftHeld']); }
      if (t.place) L.push(e.tracked ? ['WHEN IT SUITS', () => whenSuits(G, e.key), 'questSuits'] : ['PURSUE NOW', () => pursueQuest(G, e.key), 'questPursue']); }
    else if (e.src === 'sight') B.push(...sendBlocks(h, g, x, w, sightById(e.sight)));      // (sim/sightasks.js)
    else if (e.state === 'offered'){ L.push(['ACCEPT', () => acceptQuest(G, e.key), 'questAccept']);
      if (e.src === 'life' && !e.haggled && e.terms && e.terms.some(s => / gold$/.test(s))) L.push(['HAGGLE', () => haggle(G, e.key), 'questHaggle'], ['FOR GOODWILL', () => haggle(G, e.key, 'goodwill'), 'questHaggle']);
      L.push(['NOT FOR US', () => declineQuest(G, e.key), 'questDecline', DIM]); }
    else { L.push(e.tracked ? ['WHEN IT SUITS', () => whenSuits(G, e.key), 'questSuits'] : ['PURSUE NOW', () => pursueQuest(G, e.key), 'questPursue']);
      if (e.canDrop) L.push(['GIVE IT UP', () => { m.confirm = true; return null; }, 'questGiveUp', DIM]); }
    { const U = questBack(G, e.key); if (U && !m.confirm) B.push(...undoBlocks(h, g, x, w, 'TAKEN UP', U, 'Handed back.', 'questAccept')); }
    buttons(h, g, x, w, B, L); }
  else { sect(h, g, x, B, e.state === 'done' ? 'HOW IT ENDED' : 'WHAT BECAME OF IT'); B.push(h.tb(g, e.need || '', x + 10, w - 20, CREAM, 4)); }
  if (live && e.needs && e.needs.length){ sect(h, g, x, B, 'WHAT IT TAKES', 'questNeeds');
    for (const n of e.needs){ const [k, v] = Array.isArray(n) ? n : ['', n];      /* (a bare line has no label: never read letter by letter) */ const lw = textWidth(k) + 8, vl = wrap(v, w - 24 - lw); B.push({h: vl.length*10 + 2, draw: by => { T(g, k, x + 12, by, FAINT); vl.forEach((l, i) => T(g, l, x + 12 + lw, by + i*10, CREAM)); }}); }
    B.push({h: 2, draw: () => {}}); }
  if (e.terms && e.terms.length){ sect(h, g, x, B, 'THE TERMS', 'questTerms'); B.push(h.tb(g, e.terms.join(', ') + '.', x + 10, w - 20, GOLD, 2));
    const hg = {up: ['Haggled up: the giver met the guild halfway.', GREEN], no: ['Haggled over: the giver bristled, and the terms stand.', FAINT], goodwill: ['For goodwill: no gold, and twice the friendship.', GREEN]}[e.haggled];
    if (hg) B.push(h.tb(g, hg[0], x + 10, w - 20, hg[1], 2)); B.push({h: 2, draw: () => {}}); }
  if (live && e.due){ sect(h, g, x, B, e.due.answer ? 'ANSWER BY' : 'BY WHEN', 'questDue');
    if (e.due.none) B.push(h.tb(g, e.due.none, x + 10, w - 20, DIM, 4));
    else { B.push(h.tb(g, `${e.due.answer ? '' : 'Before '}${e.due.date}  ·  ${e.due.word}`, x + 10, w - 20, e.due.late ? AMBER : CREAM, 1)); if (e.due.after) B.push(h.tb(g, e.due.after, x + 10, w - 20, DIM, 4)); } }
  if (e.beats && e.beats.length){ sect(h, g, x, B, 'THE STORY SO FAR', 'questBeats');
    for (const b of e.beats.slice(-6)){ const dw = textWidth(b.date) + 6, bl = wrap(b.text, w - 24 - dw); B.push({h: bl.length*10 + 2, draw: by => { T(g, b.date, x + 12, by, FAINT); bl.forEach((l, i) => T(g, l, x + 12 + dw, by + i*10, DIM)); }}); }
    B.push({h: 2, draw: () => {}}); }
  if (live && e.ahead){ sect(h, g, x, B, 'A CHOICE AHEAD', 'questChoice'); B.push(h.tb(g, e.ahead, x + 10, w - 20, CREAM, 4)); }
  if (e.chosen) B.push(h.tb(g, `Chosen: ${e.chosen.toLowerCase()}.`, x + 10, w - 20, FAINT, 4));
  if (e.osric){ const ol = wrap(`OSRIC: "${e.osric}"`, w - 24); B.push({h: ol.length*10 + 8, draw: by => { g.fillStyle = '#211d2b'; g.fillRect(x + 8, by - 2, w - 16, ol.length*10 + 4); g.fillStyle = GOLD; g.fillRect(x + 8, by - 2, 2, ol.length*10 + 4); ol.forEach((l, i) => T(g, l, x + 12, by + i*10, CREAM)); h.tipHit(x + 8, by - 2, w - 16, ol.length*10 + 4, 'questOsric'); }}); }
  if (live){ const tw = e.target || {}, lq = tw.sight ? sightPt(sightById(tw.sight)) : (tw.place || tw.site) || (e.giver && e.giver.place); if (lq && lq !== 'hall') B.push(h.mapBlock(g, x, w, lq)); }      /* (iq-m5-296) SHOW ON MAP: the map glides there, its sheet with GO HERE NEXT */
  h.pagedBlocks(g, 'quest', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
