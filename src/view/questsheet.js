/* The QUESTS log and a quest's card (iq-m5-064, the user's points 1 and 15: "a quest log of accepted and pending
   quests, and the player can send the Company to do one"; "the quest list easy to reach").
   - questBlocks: the log as blocks for pagedBlocks: taken up first (the one in hand and the tracked one at the top), then
     those offered, then the done; each says where, what is needed now and why it matters; a tap opens its card. Never a
     count of steps or of quests.
   - questsSheet: the log as its own sheet, one tap from the realm card (QUESTS) and the JOURNAL tab.
   - questCard: one quest: what it needs now, where, why it matters, who took it up, what stands in the way, and GO HERE
     (the Company's next stop), TRACK (the Steward works on it next), TAKE IT UP or SET ASIDE.
   Drawn by the UI engine's rules (sheets sized to content, pages with arrows, every line in full). Reads the log
   (sim/questlog.js) and calls its actions; draws nothing else and decides nothing. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { questLog, questEntry, acceptQuest, dropQuest, trackQuest, goQuest, stateWord } from '../sim/questlog.js';
import { nextStop } from '../sim/company.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
const STATE_COL = {inhand: GREEN, accepted: CREAM, offered: AMBER, done: DIM, lapsed: FAINT, dropped: FAINT};
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }

/* one entry of the log, tappable */
function entryBlock(h, g, x, w, e, back){
  const tl = wrap(e.title, w - 28), nl = wrap(e.need || '', w - 28), sub = [e.where, e.state === 'offered' ? 'nobody has taken it up' : e.state === 'accepted' || e.state === 'inhand' ? `taken up by ${e.by}` : null].filter(Boolean).join(' · '), wl = sub ? wrap(sub, w - 28) : [];
  const ht = 13 + tl.length*10 + nl.length*10 + wl.length*10 + 6, live = ['inhand', 'accepted', 'offered'].includes(e.state);
  return {h: ht + 3, draw: by => {
    g.fillStyle = e.tracked ? '#2a2418' : e.main && live ? '#241f17' : '#1c1924'; g.fillRect(x + 8, by, w - 16, ht);
    if (e.tracked){ g.fillStyle = GOLD; g.fillRect(x + 8, by, 2, ht); }
    h.tipT(g, e.kind, x + 14, by + 3, e.main ? GOLD : FAINT, 'left', e.tip);
    const sw = e.tracked ? 'TRACKED' : stateWord(e.state); h.tipT(g, sw, x + w - 14, by + 3, e.tracked ? GOLD : STATE_COL[e.state] || DIM, 'right', e.tracked ? 'trackQuest' : 'questState:' + e.state);
    tl.forEach((l, i) => T(g, l, x + 14, by + 13 + i*10, e.main || e.tracked ? GOLD : live ? CREAM : DIM)); const y1 = by + 13 + tl.length*10;
    nl.forEach((l, i) => T(g, l, x + 14, y1 + i*10, live ? CREAM : FAINT)); wl.forEach((l, i) => T(g, l, x + 14, y1 + nl.length*10 + i*10, FAINT));
    h.hits.push({x: x + 8, y: by + 12, w: w - 16, h: ht - 12, fn: () => h.open({k: 'quest', key: e.key, prev: back})}); }};
}
/* the log as blocks: taken up, offered, done (the last few) */
export function questBlocks(h, g, x, w, back){
  const G = h.guild, log = questLog(G), B = [];
  const head = (t, sub, tip) => B.push({h: 16, draw: by => { h.tipT(g, t, x + 10, by + 3, GOLD, 'left', tip); if (sub) T(g, sub, x + 16 + textWidth(t), by + 3, FAINT); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});
  const live = log.filter(e => e.state === 'inhand' || e.state === 'accepted'), offered = log.filter(e => e.state === 'offered'), past = log.filter(e => !['inhand', 'accepted', 'offered'].includes(e.state));
  head('TAKEN UP', live.length ? '' : 'nothing yet: word will come', 'questState:accepted');
  if (!live.length) B.push(h.tb(g, 'People ask the guild for help when the Company stays in their towns, and the story comes with the guild\'s first days.', x + 10, w - 20, FAINT, 4, 'quests'));
  for (const e of live) B.push(entryBlock(h, g, x, w, e, back));
  if (offered.length){ head('OFFERED', 'take one up, or let it lapse', 'questState:offered'); for (const e of offered) B.push(entryBlock(h, g, x, w, e, back)); }
  if (past.length){      // done and lapsed quests folded away until asked for (the user, 1 Nov: they took up too much room); never a count
    const open = !!h.questPastOpen;
    B.push({h: 18, draw: by => { g.fillStyle = '#1c1924'; g.fillRect(x + 8, by, w - 16, 15);
      h.tipT(g, 'DONE AND GONE', x + 14, by + 3, GOLD, 'left', 'questState:done'); T(g, open ? 'HIDE' : 'SHOW', x + w - 14, by + 3, CREAM, 'right');
      h.hits.push({x: x + w/2, y: by, w: w/2 - 8, h: 15, fn: () => { h.questPastOpen = !open; }}); }});
    if (open) for (const e of past.slice(0, 8)) B.push(entryBlock(h, g, x, w, e, back)); }
  return B;
}
export function questsSheet(h, g, x, y, w, ht, closeBtn){
  panel(g, x, y, w, ht, 'QUESTS'); closeBtn();
  h.pagedBlocks(g, 'quests', questBlocks(h, g, x, w, h.modal), x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}

/* a quest's card */
export function questCard(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, e = questEntry(G, m.key), B = [];
  panel(g, x, y, w, ht, 'A QUEST'); closeBtn();
  if (!e){ B.push(h.tb(g, 'That quest is no longer in the log.', x + 10, w - 20, FAINT)); h.pagedBlocks(g, 'quest', B, x, y + 12, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const live = ['inhand', 'accepted', 'offered'].includes(e.state), t = e.target || {}, sect = (s, tip) => B.push({h: 12, draw: by => h.tipT(g, s, x + 10, by + 2, FAINT, 'left', tip)});
  B.push({h: 12, draw: by => { h.tipT(g, e.kind, x + 10, by, e.main ? GOLD : FAINT, 'left', e.tip); h.tipT(g, e.tracked ? 'TRACKED' : stateWord(e.state), x + w - 30, by, e.tracked ? GOLD : STATE_COL[e.state] || DIM, 'right', e.tracked ? 'trackQuest' : 'questState:' + e.state); }});
  B.push(h.tb(g, e.title, x + 10, w - 20, GOLD, 4));
  sect(live ? 'WHAT IT NEEDS NOW' : e.state === 'done' ? 'HOW IT ENDED' : 'WHAT BECAME OF IT'); B.push(h.tb(g, e.need || '', x + 10, w - 20, CREAM, 4));
  if (e.where){ sect('WHERE'); B.push(h.tb(g, e.where, x + 10, w - 20, CREAM, 4)); }
  sect('WHY IT MATTERS', e.tip); B.push(h.tb(g, e.why || '', x + 10, w - 20, DIM, 4));
  if (e.story && e.story !== e.need) B.push(h.tb(g, e.story, x + 10, w - 20, FAINT, 4));
  if (live){ const N = nextStop(G), going = N && N.quest === e.key;
    const st = e.state === 'inhand' ? 'The Company is on it now.' : e.state === 'offered' ? 'Offered: nobody has taken it up yet. Take it up, or let it lapse.'
      : `Taken up by ${e.by}. ${e.tracked ? 'Tracked: the Steward works on it next, once the hall is safe and the wounded are seen to.' : 'The Steward works on it as the Charter allows; TRACK it to have it done next.'}`;
    B.push(h.tb(g, st + (going ? ' It is the Company\'s next stop, as you asked.' : ''), x + 10, w - 20, e.state === 'inhand' ? GREEN : CREAM, 4, 'questState:' + e.state));
    if (t.wait) B.push(h.tb(g, t.wait, x + 10, w - 20, AMBER, 4));
    else if (t.far) B.push(h.tb(g, t.far, x + 10, w - 20, AMBER, 4));
    // the buttons: two to a row
    const btns = [];
    if ((t.place || t.site) && !(t.site && t.wait)) btns.push(['GO HERE', () => goQuest(G, e.key), 'nextStop']);
    btns.push([e.tracked ? 'STOP TRACKING' : 'TRACK', () => trackQuest(G, e.key), 'trackQuest']);
    if (e.state === 'offered') btns.push(['TAKE IT UP', () => acceptQuest(G, e.key), 'questState:accepted']);
    else if (e.canDrop) btns.push(['SET ASIDE', () => dropQuest(G, e.key), 'questState:dropped']);
    for (let i = 0; i < btns.length; i += 2){ const row = btns.slice(i, i + 2), bw = Math.floor((w - 20 - (row.length - 1)*8)/row.length);
      B.push({h: 26, draw: by => row.forEach(([label, fn, tip], j) => { const bx = x + 10 + j*(bw + 8); h.button(g, bx, by, bw, label, null); const hit = h.hits[h.hits.length - 1];
        hit.fn = () => { const said = fn(); h.note = {text: said, t: 0}; h.onGuild && h.onGuild(); }; hit.tip = tip; })}); } }
  h.pagedBlocks(g, 'quest', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
