/* Ask first (iq-m5-406; the user, 12 Dec: "removing anyone from the party 5 or 6 slot has confirmation first", then
   "actually any important changes always request"). One card in the game's own style for every change the player makes
   that is hard to take back or costs a good deal: it says what will happen in plain words, then the act's own button
   and CANCEL. Nothing changes until the act's button is tapped; CANCEL, or a tap outside the card, leaves the guild as it
   was. Time stands still while it is up (hud.deciding), as for every decision card.
   Only for the player's own taps: nothing the game does by itself (a death, a wound, a contract's end, the Steward's
   choices) ever asks. Quick changes that are put back in a tap (a job, a skill slot, a lock, a queue's order) never ask.
   Changes that already have their own confirm keep it: DISMISS's hold, letting one of the household or a master go, GIVE
   IT UP on a quest, NEW GAME's hold.
   There is no "don't ask again": every change that asks is one that cannot be taken back in a tap (the user's rule).
   View only: the act runs the same sim call its button always ran. The list of every change that asks: ASK_FIRST. */
import { nine } from '../gfx/draw.js';
import { text as T, wrap, fit } from '../gfx/font.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', GOLD = '#f2c55e', RED = '#ff9a8a';

/* every change that asks first, and where its button is (kept for the check, tools/police/askfirst406.mjs) */
export const ASK_FIRST = {
  seatEmpty: 'THE COMPANY › a seat\'s EMPTY: the hero leaves the Company',
  seatChange: 'THE COMPANY › a seat\'s CHANGE, then the hero chosen: the one in the seat leaves the Company',
  sellRare: 'THE STASH › a piece › SELL, for a rare or finer piece, a set piece, a unique, a tempered piece or one with gems',
  salvageRare: 'THE STASH › a piece › SALVAGE, for the same pieces',
  path: 'A hero\'s page › TAKE THE PATH OF …: a path is for good',
  build: 'A room › START BUILDING: the gold and materials are spent at once',
  finish: 'A fully built room › FINISHING TOUCHES › its price: ordered at once',
  treasury: 'THE TREASURY and TREASURY II › BUY, BUILD, FOUND, ENDOW, FUND, GRANT, HIRE, TAKE, HOST, ORDER, RAISE, REBUILD, STUDY, SURVEY',
  stable: 'THE STABLES › BUY a mount',
  maker: 'A maker\'s goods › BUY or SEND BY RUNNER',
  ransom: 'RAIDS AND RANKINGS › PAY THE RANSOM',
  walls: 'RAIDS AND RANKINGS › THE WALLS › RAISE IT',
  sellswords: 'RAIDS AND RANKINGS › HIRE A BAND',
  leave: 'THE WAITING ROOM › LEAVE or CALL IT OFF on an event or a joint run',
  graid: 'A guild raid › CALL IT OFF',
  captain: 'THE MUSTER BOARD › CAPTAIN, then the new captain chosen',
  squadSeat: 'THE SQUAD › an open seat, then a hero of another squad: they leave the squad they serve in',
  partyOut: 'A hero\'s page › REMOVE FROM PARTY: the hero leaves the Company\'s seat or their squad and stays at the hall',
  hireUnneeded: 'THE TAVERN › HIRE, for a calling no squad asked for (the Steward\'s wanted list, sim/wanted.js)'
};
/* the changes that already had their own confirm, left as they are */
export const ASKED_ALREADY = ['DISMISS (hold two seconds)', 'the household\'s LET GO', 'a master\'s LET GO', 'a quest\'s GIVE IT UP', 'NEW GAME (hold)', 'the second save (hold)', 'the lair\'s door (CONFIRM)'];

/* put the card up: o.title (a question, short), o.lines (what will happen), o.yes (the act's button), o.act (the change),
   o.danger (the button in red: someone leaves, something is lost) */
export function askFirst(h, o){
  h.ask = {title: o.title, lines: o.lines || [], yes: o.yes || 'CONFIRM', act: o.act, danger: !!o.danger, modal: h.modal, mode: h.mode};
  h.tipOpen = null; }

/* a button's tap that asks first: fn as it was, run only once confirmed */
export const asking = (h, o, fn) => () => askFirst(h, Object.assign({}, o, {act: fn}));

/* the card, over everything (hud.drawAll, last): the screen dimmed and nothing under it tappable */
export function askCard(h, g, W, H, top){
  const A = h.ask; if (!A) return;
  if (A.mode !== h.mode || A.modal !== h.modal){ h.ask = null; return; }      // (the screen changed under it: nothing was done)
  h.deciding = true;
  const AU = globalThis.__IQ_AUDIT; if (AU){ AU.texts.length = 0; AU.boxes.length = 0; if (AU.fills) AU.fills.length = 0; }      // (what is under the dim is covered: the UI audit)
  g.fillStyle = 'rgba(8,9,11,.66)'; g.fillRect(0, 0, W, H);
  const pw = Math.min(W - 24, 300), px = Math.round((W - pw)/2), iw = pw - 20, rows = [];
  for (const l of wrap(A.title, iw)) rows.push([l, GOLD]);
  if (A.lines.length) rows.push(['', DIM]);
  A.lines.forEach((t, i) => { for (const l of wrap(t, iw)) rows.push([l, i === 0 ? CREAM : DIM]); });
  const BH = Math.max(24, h.thumb ? h.thumb() : 24), bw = Math.floor((pw - 26)/2), ph = rows.length*10 + 16 + BH + 4;
  const py = Math.max((top || 0) + 20, Math.round((H - ph)/2) - 10);
  nine(g, 'slate', px, py, pw, ph, 4); rows.forEach(([l, col], i) => { if (l) T(g, l, px + 10, py + 8 + i*10, col); });
  const by = py + rows.length*10 + 12, oy = by + Math.round((BH - 20)/2), Hs = [];
  const button = (bx, label, col, fn) => { nine(g, 'plate', bx, oy, bw, 20, 4); T(g, fit(label, bw - 8), bx + bw/2, oy + 7, col, 'center'); Hs.push({x: bx, y: by, w: bw, h: BH, fn}); };
  button(px + 10, A.yes, A.danger ? RED : GOLD, () => { h.ask = null; A.act && A.act(); });
  button(px + 16 + bw, 'CANCEL', DIM, () => { h.ask = null; });
  Hs.push({x: px, y: py, w: pw, h: ph, fn: () => {}}, {x: 0, y: 0, w: W, h: H, bg: true, fn: () => { h.ask = null; }});
  h.hits = Hs; }
