/* The keeper's card (iq-m5-111, the quest rework, C): the person who runs a place, while the Company is in their town.
   A portrait, who they are and how they feel about the Company, their greeting, then ASK ABOUT: NEWS (a rumour, once a
   visit), WORK (a quest of their trade, offered to you, once a visit; a gold ! when they have some), their service (the
   counter the guild already uses), and any quest line with them (hear their side, collect the reward), done now by the
   Company's first free hero. GOODBYE closes it. Time stands still while it is up (hud.deciding). Reads sim/keepers.js
   and calls its askKeeper; decides nothing itself. Opened by hud.openTalk(pid): a keeper's name on a building's sheet,
   or the mark over their head in town.
   iq-m5-185 (places as scenes, with portraits): a conversation, the keeper's bust on the left and the Company's speaker
   (its first hero in the party) on the right facing them; the keeper's face by what they remember of the guild and the
   town's standing, the hero's by mood; whoever has just spoken moves their lips. */
import { liveDraw } from './framepace.js';      // something alive drawn: no quiet frame next (iq-m5-281)
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { talkState, askKeeper } from '../sim/keepers.js';
import { SERVICE_USE, inPersonOnly } from '../sim/services.js';
import { setNext, nextStop } from '../sim/company.js';      // COMPANY: GO HERE NEXT, as on the realm map's place sheet
import { pickWait } from '../sim/trip.js';
import { placeById } from '../sim/world.js';
import { portrait, heroPortrait } from './portrait.js';
import { heroLayers } from './world.js';
import { exprOfMood } from './bustrig.js';
import { titled } from './sheets.js';      // a sheet's title shows its path (iq-m5-162)

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', SILVER = '#c8d0e0';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
export function talkCard(h, g, x, y, w, ht, closeBtn){
  const G = h.guild, m = h.modal, S = talkState(G, m.pid), B = []; h.deciding = true;      // a decision card: time waits
  panel(g, x, y, w, ht, S && S.runs ? S.runs.toUpperCase() : 'A WORD'); closeBtn();
  if (!S){ B.push(h.tb(g, 'They are not here now.', x + 10, w - 20, FAINT)); h.pagedBlocks(g, 'talk', B, x, y + 12, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  // the two sides: the keeper and the Company's speaker, at twice the size where the card is wide enough
  const t = performance.now()/1000; liveDraw(); if (m.openAt == null) m.openAt = t; if (m.said !== m._said){ m._said = m.said; m.saidAt = t; }
  const N = ((G.life || {}).npcs || {})[m.pid], M = (N && N.mem) || {}, kx = M.against ? 'angry' : M.letdown ? 'wary' : M.helped || /Friends|Freemen|Heroes/.test(S.standing) ? 'smile' : 'neutral';
  const TR = (G.realm && G.realm.trip) || {}, who = ((TR.party || (G.company || {}).members || []).filter(n => G.heroes && G.heroes[n]))[0], hh = who ? G.heroes[who] : null;
  const z = w >= 260 ? 2 : 1, PW = 32*z, PH = 36*z, mw = w - 20 - (hh ? 2 : 1)*(PW + 8), talking = t - (m.said ? m.saidAt : m.openAt) < 1.8;
  const sub = wrap([`${S.p.role}${S.runs ? `, keeps the ${S.runs.toLowerCase()}` : ''}`, `${S.placeName}: ${S.standing}`, S.feel].filter(Boolean).join(' · '), mw), gl = wrap(S.greet, w - 30);
  const hl = hh ? wrap(`with ${who}`, mw) : [];
  B.push({h: Math.max(PH + 4, 12 + sub.length*10 + hl.length*10) + 4, draw: by => { portrait(g, S.p, x + 10, by, 2*z, null, {expr: kx, talk: talking && !!S.here, dir: 1}); h.tipHit(x + 8, by - 2, PW + 4, PH + 4, 'keeper');
    if (hh){ const L = heroLayers({cls: hh.cls, gear: hh.gear || {}, name: who}), hx0 = x + w - 10 - PW; heroPortrait(g, Object.assign({name: who}, hh), L, hx0, by, z, {expr: exprOfMood(hh.mood), dir: -1}); h.tipHit(hx0 - 2, by - 2, PW + 4, PH + 4, 'portraits'); }
    const mx = x + 10 + PW + 8; T(g, S.p.name, mx, by, CREAM); sub.forEach((l, i) => T(g, l, mx, by + 10 + i*10, FAINT)); hl.forEach((l, i) => T(g, l, mx, by + 12 + sub.length*10 + i*10, DIM)); }});
  B.push({h: gl.length*10 + 6, draw: by => { g.fillStyle = '#1c1926'; g.fillRect(x + 10, by - 2, w - 20, gl.length*10 + 3); g.fillStyle = '#1c1926'; g.fillRect(x + 18, by - 5, 5, 3); g.fillRect(x + 19, by - 7, 3, 2); gl.forEach((l, i) => T(g, l, x + 14, by + i*10, DIM)); }});
  if (!S.here){      // the way here, or the courier, never a dead end (the owner, 14 Dec)
    const afar = !inPersonOnly(placeById(S.place)), N = nextStop(G), on = !!(N && N.place === S.place), nm = S.placeName;
    B.push(h.tb(g, `Only while the Company is in ${nm}.${afar ? ' From the hall, the courier takes the guild\'s orders to its services.' : ''}`, x + 10, w - 20, FAINT, 4));
    const BT = [[on ? 'NEXT STOP: CANCEL' : 'COMPANY: GO HERE NEXT', () => { if (!on && !setNext(G, S.place)){ h.note = {text: 'The Company can\'t go there yet.', t: 0}; return; } if (on) setNext(G, null);
      const wt = pickWait(G); h.note = {text: on ? 'The Steward chooses the Company\'s next stop again.' : `The Company goes to ${nm} next${wt ? `; it ${wt}` : ', setting out as soon as it is ready'}.`, t: 0}; }, 'nextStop', on ? '#8fd46a' : GOLD]];
    if (afar) BT.push(['ORDER BY COURIER', () => h.open({k: 'svcs', place: S.place, via: 'courier', prev: m}), 'services', CREAM]);
    for (const [label, fn, tip, col] of BT) B.push({h: 24, draw: by => { h.button(g, x + 10, by, w - 20, label, null, col); const hit = h.hits[h.hits.length - 1]; hit.fn = () => { fn(); h.onGuild && h.onGuild(); }; hit.tip = tip; }}); }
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
