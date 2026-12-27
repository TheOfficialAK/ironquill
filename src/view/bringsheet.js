/* WHO COMES WITH YOU (438, sim/bring.js): every party that could go into a dungeon beside the Company, the guilds Friendly
   or allied and the guild's own squads, each with its level, how many heroes, how far it is and what it would leave undone
   or why it cannot come. INVITE and CALL OFF are one button, until the Company goes in (the user, 26 Dec). Opened from a
   dungeon's page and from the card a large dungeon raises (view/togethersheet.js); row 'bring' in view/sheets.js. Paged,
   never scrolled. View only: every answer goes through the sim. */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { siteById, siteLevel } from '../sim/realm.js';
import { grandOf } from '../sim/trip.js';
import { learnAt, learnChoices, learnWhy, toggleLearner } from '../sim/learner.js';
import { className } from '../sim/classes.js';
import { bringChoices, bringWhy, bringAt, hostedAt, toggleBring, roomFor } from '../sim/bring.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff8a7a';
/* how big a dungeon is, in a word: '' (the usual size), LARGE or GRAND; its tip */
export const sizeWord = s => { const n = s ? grandOf(s) : 0; return n > 1 ? 'GRAND' : n ? 'LARGE' : ''; };
export const sizeTip = s => grandOf(s) > 1 ? 'grandDungeon' : 'largeDungeon';
/* its name's plate on the realm map (447; the user, 27 Dec: "maybe different colour text frame or something? not too eye
   catching"): a hair of pewter round a large one's, a grand one's a step brighter with a stud at each corner. Pewter
   means nothing else there: gold is a quest and the Company, red danger, violet new tenants, the guilds have their own */
export const SIZE_FRAME = ['', '#7d8798', '#aeb8c8'];
export function sizeFrame(g, x, y, w, h, n){ g.fillStyle = SIZE_FRAME[Math.min(2, n)]; for (const r of [[x, y, w, 1], [x, y + h - 1, w, 1], [x, y + 1, 1, h - 2], [x + w - 1, y + 1, 1, h - 2]]) g.fillRect(...r);
  if (n > 1) for (const [a, b] of [[x - 1, y - 1], [x + w - 1, y - 1], [x - 1, y + h - 1], [x + w - 1, y + h - 1]]) g.fillRect(a, b, 2, 2); }
/* a party's second line: who they are, how far, how long the Company would wait at the mouth for them (447), and what coming
   costs them */
export const bringLine = c => { const far = c.hours == null || (c.picked && c.hours < .5) ? '' : c.hours < 1 ? 'under an hour away' : `${Math.round(c.hours)} hour${Math.round(c.hours) === 1 ? '' : 's'} away`;
  const w = Math.round(c.waits || 0), wait = w < 1 ? '' : `you'd wait ${w} hour${w === 1 ? '' : 's'}`;
  return c.can ? [`${c.n} hero${c.n === 1 ? '' : 'es'}`, far, wait, c.word].filter(Boolean).join(', ') : c.why; };
/* the word on the dungeon page's own button */
export const bringLabel = (G, id) => { const B = bringAt(G, id), n = (B ? B.picks.length : 0) + hostedAt(G, id).length; if (learnAt(G, id) && !n) return 'WITH YOU: A RECRUIT'; return n ? `WITH YOU: ${n === 1 ? 'ONE PARTY' : 'TWO PARTIES'}` : 'WHO COMES WITH YOU'; };
/* the dungeon page's word on a recruit along to learn (sim/learner.js), or '' */
export const learnLine = (G, id) => { const L = learnAt(G, id); return L ? `${L.name} ${L.out ? 'is coming' : 'will come'} to learn` : !learnWhy(G, id) && learnChoices(G, id).some(c => c.can) ? 'a recruit may come to learn' : ''; };
export const say = (h, text) => { h.note = {text, t: 0}; h.onGuild && h.onGuild(); };

export function bringSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, s = siteById(m.site), B = [], tb = (t, col, tip, after) => B.push(h.tb(g, t, x + 10, w - 20, col, after == null ? 4 : after, tip));
  nine(g, 'slate', x, y, w, ht); sheetHead(g, x, y, w, 'WHO COMES WITH YOU');
  const done = () => { h.pagedBlocks(g, 'bring', B, x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); };
  if (!s){ tb('That dungeon is gone.', FAINT, 'bringAlong'); return done(); }
  tb(`${s.name}, level ${siteLevel(G, s)}${sizeWord(s) ? `, a ${sizeWord(s).toLowerCase()} dungeon` : ''}`, GOLD, 'bringAlong', 2);
  const why = bringWhy(G, s.id); if (why){ tb(`Nobody can be asked along: ${why}.`, RED, 'bringAlong'); return done(); }
  const room = roomFor(s), C = bringChoices(G, s.id), host = hostedAt(G, s.id), T0 = G.realm.trip, road = T0 && T0.site === s.id && T0.phase === 'out';
  tb(`${room === 1 ? 'One party' : 'Up to two parties'} may go in beside the Company. ${road ? 'They ride for the mouth at once, and everyone goes in together.' : 'Asking one makes this the Company\'s next stop; they set out when it does.'}`, DIM, 'bringAlong', 6);
  if (host.length) tb(`Already coming on a joint run: ${host.join(', ')}.`, GREEN, 'jointRun', 6);
  const rows = (title, L, none, tip) => { tb(title, GOLD, tip, 2); if (!L.length) tb(none, FAINT, tip, 6);
    for (const c of L){ const label = c.picked ? 'CALL OFF' : 'INVITE', cw = c.can || c.picked ? textWidth('CALL OFF') + 22 : 0, N = wrap(`${c.name}, level ${c.lv}`, w - 30 - cw), D = wrap(bringLine(c), w - 30 - cw), hh = Math.max(cw ? h.thumb() : 0, (N.length + D.length)*10 + 9);
      B.push({h: hh + 3, draw: by => { g.fillStyle = c.picked ? '#24382a' : '#252a32'; g.fillRect(x + 8, by - 1, w - 16, hh); if (c.col){ g.fillStyle = c.col; g.fillRect(x + 8, by - 1, 2, hh); }
        N.forEach((l, k) => T(g, l, x + 14, by + 5 + k*10, c.picked ? GREEN : c.can ? CREAM : FAINT)); D.forEach((l, k) => T(g, l, x + 14, by + 5 + (N.length + k)*10, c.can ? DIM : FAINT));
        if (cw){ chip(h, g, x + w - 14 - textWidth(label) - 12, by + 3, label, () => say(h, toggleBring(G, s.id, c.key)), c.picked ? RED : GOLD); h.withTip(tip); }
        h.tipHit(x + 8, by - 1, w - 16 - cw, hh, tip); }}); }
    B.push({h: 4, draw: () => {}}); };
  rows('OTHER GUILDS', C.filter(c => !c.own), 'No guild is Friendly enough to ask yet. Help other guilds, and they will come.', 'bringGuild');
  rows('YOUR SQUADS', C.filter(c => c.own), 'The guild has no squad to send. Make one on THE MUSTER BOARD.', 'bringSquad');
  tb('A RECRUIT TO LEARN', GOLD, 'learner', 2);      // (sim/learner.js: one green hero, in a dungeon well below the Company)
  { const no = learnWhy(G, s.id), C2 = no ? [] : learnChoices(G, s.id), can = C2.filter(c => c.can), shut = C2.length - can.length;
    if (no || !can.length) tb(no ? `${no[0].toUpperCase()}${no.slice(1)}.` : shut ? `${shut === 1 ? 'The one hero' : `All ${shut} heroes`} who could learn here ${shut === 1 ? 'is' : 'are'} hurt, on guard or away.` : 'Nobody in the guild is green enough to learn here.', FAINT, 'learner', 6);
    else { tb('The Company stands back and lets them take the ordinary fights. On top of any party you ask.', DIM, 'learner', 4);
      for (const c of can.slice(0, 6)){ const label = c.picked ? 'LEAVE AT HOME' : 'BRING', cw = textWidth('LEAVE AT HOME') + 22, N = wrap(`${c.name}, ${className(c.cls)}, level ${c.lv}`, w - 30 - cw), D = wrap([c.best ? 'the Steward\'s pick' : '', bringLine({can: true, n: 0, hours: c.hours, waits: c.waits, word: c.word}).replace(/^0 heroes(, )?/, '')].filter(Boolean).join(', '), w - 30 - cw), hh = Math.max(h.thumb(), (N.length + D.length)*10 + 9);
        B.push({h: hh + 3, draw: by => { g.fillStyle = c.picked ? '#24382a' : '#252a32'; g.fillRect(x + 8, by - 1, w - 16, hh); N.forEach((l, k) => T(g, l, x + 14, by + 5 + k*10, c.picked ? GREEN : CREAM)); D.forEach((l, k) => T(g, l, x + 14, by + 5 + (N.length + k)*10, DIM));
          chip(h, g, x + w - 14 - textWidth(label) - 12, by + 3, label, () => say(h, toggleLearner(G, s.id, c.name)), c.picked ? RED : GOLD); h.withTip('learner'); h.tipHit(x + 8, by - 1, w - 16 - cw, hh, 'learner'); }}); } }
    B.push({h: 4, draw: () => {}}); }
  tb('Call a party off any time before the Company goes in: it costs no standing. The haul is shared by heads, and the monsters come in greater numbers for a greater party.', FAINT, 'bringAlong');
  done();
}
