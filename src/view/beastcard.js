/* The great beasts' cards (iq-m5-277, M6.2; the M6 design's choices 8b and 12): a decision card over the realm map, the
   town or the hall, time standing still while it waits (hud.deciding), the Steward's call marked in gold and taken if you
   are away (sim/beasts.js beastsHour).
   - The hunt (8b, the Company's first chance): HUNT IT, HUNT WITH SQUADS, LET IT GO.
   - A giant beyond a cleared dungeon (12): COMPANY ALONE, CALL SQUADS, ENLIST A GUILD (greyed with why when no squad is
     free or no guild counts the «G» Friendly).
   - A beast coming for the hall (sim/gatebeast.js): CALL THE COMPANY HOME or LEAVE THEM BE. Nobody answers it for you.
   One card at a time: none while the camp, seat, epic or quest cards are up. */
import { sheetHead } from './ironhead.js';
import { emJoins, EM_SAY } from '../sim/emeritus.js';
import { nine } from '../gfx/draw.js';
import { text as T, wrap } from '../gfx/font.js';
import { askWords, giantWords, answerBeast, answerGiant } from '../sim/beasts.js';
import { gateWords, answerGate } from '../sim/gatebeast.js';
import { questAsk } from '../sim/questlog.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e';
const STEWARD = ' (THE STEWARD\'S CALL)';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)
const busy = h => { const G = h.guild, R = G && G.realm; if (!R || h.catchUp) return true; return !!((R.campAsk && !R.campAsk.answer) || (R.seatAsk && !R.seatAsk.answer) || (R.epics && R.epics.ask && !R.epics.ask.answer) || questAsk(G)); };
/* the card's words and buttons (null when there is none to show) */
const BTN = 22, ROW = 28;      /* a button a thumb's height, a list row's 28 CSS px with the gap (iq-m5-290) */
export function beastAskGeom(h, W, y){ if (busy(h)) return null; const G = h.guild, A = askWords(G), Gt = A ? null : giantWords(G), Gb = A || Gt ? null : gateWords(G); if (!A && !Gt && !Gb) return null;
  const w = Math.min(W - 16, 300), x = Math.round((W - w)/2), Q = A || Gt || Gb, L = wrap(Q.text + (!Gb && emJoins(G, A ? 'beast' : 'giant') ? ` ${EM_SAY.card}` : '') + (Q.why ? ` The Steward: ${Q.why}.` : ''), w - 20);      /* (Alastair rides with them, said beforehand: sim/emeritus.js) */
  const opts = A ? [['HUNT IT', 'alone', true], ['HUNT WITH SQUADS', 'squads', A.squads > 0], ['LET IT GO', 'pass', true]]
    : Gb ? [[Gb.yes, 'come', true], [Gb.no, 'stay', true]]
    : [['COMPANY ALONE', 'alone', true], ['CALL SQUADS', 'squads', Gt.squads > 0], ['ENLIST A GUILD', 'guild', !!Gt.friend]];
  const rows = opts.map(([t, v, ok]) => ({t: t + (v === Q.def ? STEWARD : ''), v, ok, why: ok ? null : v === 'squads' ? 'no squad is at the hall and free' : 'no guild counts the «G» Friendly'}));
  for (const r of rows) r.wl = r.why ? wrap(`(${r.why})`, w - 20) : [];      /* the reason wrapped: a long guild's name never runs past the card (iq-m5-290) */
  const ch = 18 + L.length*10 + 4 + rows.length*ROW + rows.reduce((n, r) => n + r.wl.length*10, 0) + 4;
  return {x, y, w, L, rows, ch, h: ch + 10, A, Gt, Gb, title: Q.title}; }
export function beastAskCard(h, g, W, H, y){ if (h._beastCard === h.hits) return y; const Q = beastAskGeom(h, W, y); if (!Q) return y; h._beastCard = h.hits;      /* (drawn once a frame: a second copy lower down laid its buttons over the first's, iq-m5-330) */ const {x, w, L, rows, ch} = Q, G = h.guild; h.deciding = true;
  panel(g, x, y + 8, w, ch, Q.title); L.forEach((l, i) => T(g, l, x + 10, y + 18 + i*10, CREAM));
  for (let i = h.hits.length - 1; i >= 0; i--){ const z = h.hits[i], mx = z.x + z.w/2, my = z.y + z.h/2; if (mx >= x && mx <= x + w && my >= y + 8 && my <= y + 8 + ch) h.hits.splice(i, 1); }      /* (what lies under the card is not tapped while it waits: a map's mark under it read as a covered button, iq-m5-349) */
  h.hits.unshift({x, y: y + 8, w, h: ch, fn: () => {}, tip: Q.A ? 'greatBeast' : Q.Gb ? 'gateBeast' : 'giantBeyond'});
  let by = y + 18 + L.length*10 + 4;
  for (const r of rows){ const def = r.t.endsWith(STEWARD); nine(g, 'plate', x + 10, by, w - 20, BTN, 4); if (def){ g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 10.5, by + .5, w - 21, BTN - 1); }
    T(g, r.t, x + w/2, by + (BTN - 6)/2, !r.ok ? FAINT : def ? GOLD : CREAM, 'center');
    if (r.ok) h.hits.unshift({x: x + 8, y: by - 3, w: w - 16, h: ROW, tip: Q.A ? 'beastHunt' : Q.Gb ? 'gateCall' : 'giantBeyond', fn: () => {
      if (Q.Gb){ const come = answerGate(G, r.v === 'come'); h.note = {text: come ? 'The Company will be there when it comes.' : 'The Company carries on. The others will hold the gate.', t: 0}; h.onGuild && h.onGuild(); return; }
      const said = Q.A ? answerBeast(G, r.v, 'you') : answerGiant(G, r.v, 'you');
      h.note = {text: said === 'pass' ? 'The guild lets it go. Other guilds will hunt it now.' : said ? 'The Company will go.' : 'The moment has passed.', t: 0}; h.onGuild && h.onGuild(); }});
    else h.hits.unshift({x: x + 8, y: by - 3, w: w - 16, h: ROW, tip: Q.A ? 'beastHunt' : 'giantBeyond', fn: () => { h.note = {text: `Not now: ${r.why}.`, t: 0}; }});      /* (greyed, its tap says why rather than falling through to the card's words, iq-m5-345) */
    by += ROW; for (const l of r.wl){ T(g, l, x + w/2, by - 4, FAINT, 'center'); by += 10; } }
  return y + 8 + ch; }
export { DIM };
