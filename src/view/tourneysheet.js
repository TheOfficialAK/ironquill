/* THE GUILD TOURNEY (iq-m5-344, design 10A; the sim is sim/tourney.js). One sheet, paged, never scrolled:
   - who picks the four (THE STEWARD'S, MINE, STAY OUT), when the next tourney is, the four who would ride (or why none),
     and with MINE the heroes free at the hall to tap in and out;
   - this season's tourney as it stands: the field, the bouts fought and who won them;
   - the past tourneys, the cups and the banners won. View only: every change goes through the sim's functions. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { titled } from './sheets.js';
import { tiltyardArt, fourCards, bracketArt } from './tourneyart.js';      // the tiltyard, the four and the bracket drawn (iq-m5-403)
import { guildCols } from '../sim/heraldry.js';
import { tourneyView, setTourneyMode, togglePick, TOURNEY_MODES, TOURNEY_WORD, ROUND_WORD, TOURNEY } from '../sim/tourney.js';
import { onDay } from '../sim/calendar.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', AMBER = '#ffb070';
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
const say = (h, text) => { h.note = {text, t: 0}; };
const btn = (h, g, x, y, w, label, fn, col, tip) => { h.button(g, x, y, w, label, null, col); const b = h.hits[h.hits.length - 1]; b.fn = fn; if (tip) b.tip = tip; };
const head = (h, g, x, w, label, tip) => ({h: 16, draw: by => { h.tipT(g, label, x + 10, by + 3, GOLD, 'left', tip); g.fillStyle = '#3a3448'; g.fillRect(x + 10, by + 13, w - 20, 1); }});

export function tourneySheet(h, g, x, y, w, ht, closeBtn){
  const G = h.guild; panel(g, x, y, w, ht, 'THE GUILD TOURNEY'); closeBtn();
  h.pagedBlocks(g, 'tourney', tourneyBlocks(h, g, x, w, G), x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}}); }
function tourneyBlocks(h, g, x, w, G){ const V = tourneyView(G), B = [];
  const cols = guildCols(G).slice(0, 2), aw = w - 20;      /* (iq-m5-403) Highmoor's tiltyard as the season stands, at the sheet's head */
  B.push({h: 96, draw: by => { g.drawImage(tiltyardArt(aw, 92, {seed: (G.realm && G.realm.seed) | 0, state: V.art, ours: cols, field: V.banners8}), x + 10, by); }});
  B.push(h.tb(g, 'Once a season in the King\'s tiltyard at Highmoor, eight guilds send four heroes each. The bouts are four against four, fought until one side yields; nobody is hurt for long. Both sides fight by the same rules: gear, skills, levels and tactics decide each bout, never luck. Each bout won pays the King\'s purse; the champion takes three times more, a cup for the trophy hall, a banner for the hall and the title to defend.', x + 10, w - 20, DIM, 6, 'tourney'));
  if (V.open && (V.purse || V.holder)) B.push(h.tb(g, `${V.purse ? `A bout won by the four who would ride pays ${V.purse} gold; the title, ${V.purse*TOURNEY.purse.champ} more.` : ''}${V.holder ? `${V.purse ? ' ' : ''}Holders of the title: ${V.holder}.` : ''}`, x + 10, w - 20, CREAM, 4, 'tourney'));      /* (iq-m5-403) */
  if (!V.open){ B.push(h.tb(g, `The Guild Tourney opens to the «G» at rank ${TOURNEY.rank}.`, x + 10, w - 20, FAINT, 4, 'tourney')); return B; }
  B.push(h.tb(g, `The next: ${V.name}, ${onDay(V.next, G)}${V.days > 0 ? `, in ${V.days} day${V.days === 1 ? '' : 's'}` : ', today'}. The heralds cry it a week before; the four ride three days before.`, x + 10, w - 20, CREAM, 6, 'tourney'));
  B.push(head(h, g, x, w, 'WHO PICKS THE FOUR', 'tourneyFour'));
  B.push({h: 26, draw: by => { const bw = Math.floor((w - 20 - 12)/3); TOURNEY_MODES.forEach((k, i) => btn(h, g, x + 10 + i*(bw + 6), by, bw, TOURNEY_WORD[k], () => { setTourneyMode(G, k); h.onGuild && h.onGuild(); }, V.mode === k ? GOLD : DIM, 'tourneyFour')); }});
  B.push(h.tb(g, V.ours.names ? `Would ride now: ${V.ours.names.join(', ')}.` : `Nobody would ride now: ${V.ours.why}.`, x + 10, w - 20, V.ours.names ? CREAM : AMBER, 6, 'tourneyFour'));
  { const four = (C0 => C0 && C0.ours && !C0.done ? C0.ours.names : V.ours.names)(V.cur); if (four && four.length) B.push({h: 80, draw: by => fourCards(g, G, four, x + 10, by, w - 20, {ours: cols})}); }      /* the four, as they ride (iq-m5-403) */
  if (V.mode === 'you'){ B.push(h.tb(g, `Tap a hero free at the hall to choose them (four at most); any not free when they ride are filled by the Steward. Chosen: ${V.pick.length ? V.pick.join(', ') : 'nobody yet'}.`, x + 10, w - 20, DIM, 4, 'tourneyFour'));
    const L = V.free.concat(V.pick.filter(n => !V.free.includes(n)));
    for (let i = 0; i < L.length; i += 2){ const row = L.slice(i, i + 2);
      B.push({h: 24, draw: by => { const bw = Math.floor((w - 26)/2); row.forEach((n, j) => { const on = V.pick.includes(n), H = G.heroes[n] || {};
        btn(h, g, x + 10 + j*(bw + 6), by, bw, `${n.split(' ')[0].toUpperCase()} ${H.lv || 1}`, () => { const why = togglePick(G, n); if (why) say(h, why); }, on ? GOLD : V.free.includes(n) ? DIM : FAINT, 'tourneyFour'); }); }}); }
    if (!L.length) B.push(h.tb(g, 'Nobody is free at the hall now: the Company keeps to its journey, and guards, squads and the wounded stay.', x + 10, w - 20, FAINT, 4)); }
  const C = V.cur;
  if (C){ B.push(head(h, g, x, w, C.done ? 'THIS SEASON\'S TOURNEY' : 'THIS SEASON\'S FIELD', 'tourney'));
    B.push(h.tb(g, `${C.field.map(f => f.name).join(', ')}${C.ours ? ', and the «G»' : ''}.${C.ours ? ` For the «G»: ${C.ours.names.join(', ')}.` : C.why ? ` The «G» sends nobody: ${C.why}.` : ''}`, x + 10, w - 20, DIM, 4, 'tourney'));
    if (C.order && C.order.length) B.push({h: 74, draw: by => g.drawImage(bracketArt(w - 20, 70, C.order, C.rounds), x + 10, by)});      /* the bracket drawn (iq-m5-403) */
    for (const r of C.rounds) B.push(h.tb(g, `${ROUND_WORD[r.round].charAt(0).toUpperCase() + ROUND_WORD[r.round].slice(1)}: ${r.a} against ${r.b}; ${r.winner} won.`, x + 10, w - 20, r.us ? (r.won ? GREEN : AMBER) : FAINT, 2, 'tourney'));
    if (C.done && C.champName) B.push(h.tb(g, C.champ === 'us' ? 'The «G» are champions!' : `Champions: ${C.champName}.`, x + 10, w - 20, C.champ === 'us' ? GOLD : CREAM, 4, 'tourney')); }
  if (V.log.length){ B.push(head(h, g, x, w, 'PAST TOURNEYS', 'tourney'));
    for (const e of V.log) B.push(h.tb(g, `${onDay(e.day, G)}: ${e.champ ? `${e.us ? 'the «G»' : e.champ} champions` : 'called off'}${e.went.length ? `; the «G»'s four ${e.best === 'champions' ? 'won it' : e.best ? `went out in ${e.best}` : 'rode'}` : ''}.`, x + 10, w - 20, e.us ? GOLD : FAINT, 2, 'tourney')); }
  if (V.banners.length){ B.push(head(h, g, x, w, `BANNERS WON (${V.banners.length})`, 'tourney'));
    for (const b of V.banners) B.push(h.tb(g, `${b.name}: ${b.names.join(', ')}.`, x + 10, w - 20, CREAM, 2, 'tourney')); }
  return B; }
