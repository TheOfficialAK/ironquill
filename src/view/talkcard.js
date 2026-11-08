/* The keeper's card (iq-m5-111, the quest rework, C): the person who runs a place, while the Company is in their town.
   A portrait, who they are and how they feel about the Company, their greeting, then ASK ABOUT: NEWS (a rumour, once a
   visit), WORK (a quest of their trade, offered to you, once a visit; a gold ! when they have some), their service (the
   counter the guild already uses), and any quest line with them (hear their side, collect the reward), done now by the
   Company's first free hero. GOODBYE closes it. Time stands still while it is up (hud.deciding). Reads sim/keepers.js
   and calls its askKeeper; decides nothing itself. Opened by hud.openTalk(pid): a keeper's name on a building's sheet,
   or the mark over their head in town. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { talkState, askKeeper } from '../sim/keepers.js';
import { SERVICE_USE } from '../sim/services.js';
import { portrait } from './portrait.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', SILVER = '#c8d0e0';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
export function talkCard(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, S = talkState(G, m.pid), B = []; h.deciding = true;      // a decision card: time waits
  panel(g, x, y, w, ht, S && S.runs ? S.runs.toUpperCase() : 'A WORD'); closeBtn();
  if (!S){ B.push(h.tb(g, 'They are not here now.', x + 10, w - 20, FAINT)); h.pagedBlocks(g, 'talk', B, x, y + 12, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  const sub = wrap([`${S.p.role}${S.runs ? `, keeps the ${S.runs.toLowerCase()}` : ''}`, `${S.placeName}: ${S.standing}`, S.feel].filter(Boolean).join(' · '), w - 64), gl = wrap(S.greet, w - 64);
  B.push({h: Math.max(38, 12 + sub.length*10 + gl.length*10 + 2) + 4, draw: by => { portrait(g, S.p, x + 10, by, 2); h.tipHit(x + 8, by - 2, 36, 38, 'keeper'); T(g, S.p.name, x + 52, by, CREAM);
    sub.forEach((l, i) => T(g, l, x + 52, by + 10 + i*10, FAINT)); gl.forEach((l, i) => T(g, l, x + 52, by + 12 + sub.length*10 + i*10, DIM)); }});
  if (!S.here){ B.push(h.tb(g, `Only while the Company is in ${S.placeName}. From the hall, the courier takes the guild's orders to its services.`, x + 10, w - 20, FAINT, 4)); }
  else {
    if (m.said) B.push(h.tb(g, m.said, x + 10, w - 20, CREAM, 6));
    B.push({h: 13, draw: by => h.tipT(g, 'ASK ABOUT', x + 10, by + 3, FAINT, 'left', 'keeper')});
    const L = [];
    L.push([S.news ? 'NEWS' : 'NEWS (HEARD)', () => { const A = askKeeper(G, m.pid, 'news'); m.said = A.text; }, 'keeperNews', S.news ? GOLD : DIM]);
    if (S.work) L.push([S.work === 'yes' ? 'WORK  !' : S.work === 'asked' ? 'WORK (ASKED)' : 'WORK', () => { const A = askKeeper(G, m.pid, 'work'); m.said = A.text; if (A.quest) h.open({k: 'quest', key: A.quest, prev: m}); }, 'keeperWork', S.work === 'yes' ? GOLD : DIM]);
    if (S.svc && SERVICE_USE[S.svc]) L.push([(S.runs || 'THEIR SERVICE').toUpperCase(), () => h.open({k: 'svc', place: S.place, svc: S.svc, via: 'person', prev: m}), 'services', CREAM]);
    for (const q of S.lines) L.push([q.line, () => { const A = askKeeper(G, m.pid, q.key); m.said = A.text; }, 'keeperQuest', SILVER]);
    L.push(['GOODBYE', () => { h.modal = m.prev || null; if (!h.modal) h.open(m.back ? h.backOf(m) : null); }, 'keeper', DIM]);
    for (const [label, fn, tip, col] of L){ const two = wrap(label, w - 30).length > 1;
      B.push({h: two ? 34 : 24, draw: by => { h.button(g, x + 10, by, w - 20, label, null, col); const hit = h.hits[h.hits.length - 1]; hit.fn = () => { fn(); h.onGuild && h.onGuild(); }; hit.tip = tip; }}); } }
  h.pagedBlocks(g, 'talk', B, x, y + 12, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
