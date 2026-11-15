/* THE RUN: a run's summary card (iq-m5-290, the user, 14 Nov: "will we see a summary of the run at least like how we do
   for a normal company run"). A squad's contract, a lent hero's day and a hero's Party Finder run, each on one card in the
   style of the Company's own results card (view/hud.js results): who went, with their callings and levels and the XP each
   gained; where and when; won or beaten back and on which floor, a fall back, a turn at the lair door or a rescue; the
   gold to the guild and to the squad's purse, or the fee and the share of the haul; the renown; THE HAUL's rows with
   where each piece went (a tap opens its card); the wounds and when each mends; a named monster met or slain; the standing
   gained with the other guild. Read from the record the sim wrote as it was settled (sim/runcards.js); a run from before
   this build says no record was kept.
   Opened (view/sheets.js row 'runcard'): from the realm feed's line about the run (m.id), a squad's LAST RUNS on the
   Muster board (m.squad), a hero's LAST RUN on their page (m.hero), Since you left's runs (m.id). With more than one run
   kept, EARLIER and LATER step between them, newest first. One page when it fits, else pages by arrows; every line in
   full. View only. */
import { whole } from '../sim/numfmt.js';
import { nine, blit } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { itemIcon } from './gearart.js';
import { findLive } from '../sim/haul.js';
import { runById, runsOfSquad, runsOfHero, RUN_KINDS } from '../sim/runcards.js';
import { titled } from './sheets.js';
import { haulRows } from './hud.js';
import { cardWords } from './runcardwords.js';

const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888';
const RCOL = {com: '#bdb6cc', anc: '#ffcf5a', leg: '#f39a48', epi: '#d08af0', rar: '#6aaef4', unc: '#7fd06a'};
function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }
/* the runs a sheet shows, newest first */
export function runsFor(G, m){ if (m.id != null){ const r = runById(G, m.id); return r ? [r] : []; }
  if (m.squad != null) return runsOfSquad(G, m.squad); if (m.hero) return runsOfHero(G, m.hero); return []; }
export function runCardSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, list = runsFor(G, m), B = [];
  const i = Math.max(0, Math.min(list.length - 1, m.i || 0)), r = list[i];
  panel(g, x, y, w, ht, r ? RUN_KINDS[r.kind] || 'THE RUN' : 'THE RUN');
  if (!r){
    const who = m.squad != null ? (((G.squads || {}).list || []).find(q => q.id === m.squad) || {}).name : m.hero;
    B.push(h.tb(g, `No record kept${who ? ` of ${who}'s runs` : ' of this run'}. Runs settled before this build were not written down; the next one will be.`, x + 10, w - 20, DIM, 6, 'runCard'));
    h.pagedBlocks(g, 'runcard', B, x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); return; }
  if (list.length > 1){ const lw = textWidth('LATER') + 12, mid = i === 0 ? 'the newest' : `${i === 1 ? 'one' : whole(i)} before the newest`;
    B.push({h: 22, draw: by => { if (i < list.length - 1){ chip(h, g, x + 10, by, 'EARLIER', () => { m.i = i + 1; if (m.pg) m.pg.runcard = 0; }); h.withTip('runCard'); }
      if (i > 0){ chip(h, g, x + w - 10 - lw, by, 'LATER', () => { m.i = i - 1; if (m.pg) m.pg.runcard = 0; }); h.withTip('runCard'); }
      T(g, `Run kept: ${mid}`, x + w/2, by + 4, FAINT, 'center'); }}); }
  for (const ln of cardWords(G, r)){
    if (ln.tag === 'head'){ const HL = wrap(ln.text, w - 24); B.push({h: HL.length*11 + 4, draw: by => { HL.forEach((l, j) => T(g, l, x + 12, by + j*11, ln.col)); h.tipHit(x + 8, by - 2, w - 16, HL.length*11 + 2, ln.tip); }}); continue; }
    if (ln.tag === 'label'){ B.push({h: 13, draw: by => { h.tipT(g, ln.text, x + 12, by + 2, ln.col, 'left', ln.tip); }}); continue; }
    B.push(h.tb(g, ln.text, x + 12, w - 24, ln.col, 2, ln.tip)); }
  // THE HAUL, as the Company's card has it: each piece and where it went; a tap opens its card
  B.push({h: 13, draw: by => { h.tipT(g, 'THE HAUL', x + 12, by + 2, FAINT, 'left', 'haul'); }});
  const rows = haulRows(G, (r.haul || []).filter(z => z && z.it));      /* (a record's row without its piece is left out) */
  if (!rows.length && !(r.hauln > 0)) B.push(h.tb(g, r.kind === 'loan' ? 'A day\'s work for pay: the other guild keeps what it finds.' : 'Nothing worth carrying out this time.', x + 12, w - 24, FAINT, 2, 'haul'));
  for (const q of rows){ const nl = wrap(q.name, w - 54), dl = wrap(q.line, w - 54), bh = Math.max(22, h.thumb ? h.thumb(0, 28) + 2 : 30, (nl.length + dl.length)*10 + 4);
    B.push({h: bh, draw: by => { blit(g, 'sslot', x + 12, by); if (q.it.rar !== 'com') blit(g, 'sring_' + q.it.rar, x + 12, by); blit(g, itemIcon(q.it), x + 13, by + 1);
      nl.forEach((l, j) => T(g, l, x + 38, by + 1 + j*10, RCOL[q.it.rar] || CREAM)); dl.forEach((l, j) => T(g, l, x + 38, by + 1 + (nl.length + j)*10, q.col));
      h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: bh, fn: () => h.tip({item: findLive(G, q.it) || q.it, who: q.who || null, where: 'haul'}), tip: 'haul'}); }}); }
  if ((r.hauln || 0) > rows.length) B.push(h.tb(g, `and ${whole(r.hauln - rows.length)} plainer piece${r.hauln - rows.length === 1 ? '' : 's'}`, x + 38, w - 50, FAINT, 2));
  h.pagedBlocks(g, 'runcard', B, x, y + 14, w, y + ht - 8);
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
