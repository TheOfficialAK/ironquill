/* THE CHRONICLE read like a chat (iq-m5-407; the user, 13 Dec: "the chronicle should read like a chat where text sits at
   the bottom and moves up as it fills. and i still think its splits weirdly"): one stream that scrolls, newest at the foot
   and kept there while you read at the foot; a finger drags back up, NEWEST brings you down again. Pages and the floor
   label are gone; each floor is a small divider in the stream as a chat marks its days. Filter chips (ALL, KEY, LOOT,
   FIGHT, TALK, each with its count) replace the tabs. Every line has a small picture of its kind (a star, a coin, crossed
   blades, a word bubble); what a hero says sits in a bubble under their name, as a message. Repeats still fold.
   Before that, cleaned up (iq-m5-405; the user, 12 Dec: "slightly messy chronicle, anyway to clean it up so i can see
   the important stuff. but not lose content"): the contract's log in tabs, ALL · KEY · LOOT · FIGHT · TALK, each line with
   a small mark of its kind (gold the key moments, green loot, red the fight, blue talk), wrapped lines hung under their
   first word, each floor under its FLOOR heading. A line said again in the same form on a floor (the same words with
   only a hero's name or a number changed: "Odrin triggers a spike trap!" eight times) folds into one row at its newest
   place with a ×N, which a tap opens to every line it holds and a second tap folds. Talk is a quieter colour but still
   read in full. Pages open on the newest, as the ticker does; every line in full, never cut.
   The log itself: keepChron puts each line's floor on it and keeps the newest CHRON.keep lines, done from the view when
   a contract's run is made (src/main.js), so the sim's run.js is untouched; nothing in the sim reads run.log. */
import { sheetHead } from './ironhead.js';
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { titled } from './sheets.js';
import { chip } from './header.js';

export const CHRON = {keep: 200};
const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', TALK = '#b0a8c8';
const COL = {bad: '#ff9a8a', gold: GOLD, power: '#f3a85a', warn: '#ffb070', talk: TALK, good: GREEN};
const MARK = {key: GOLD, loot: GREEN, fight: '#e0605a', talk: '#7a8fd8', other: '#5a5470'};
export const CHRON_TABS = [['all', 'ALL', 'chronAll'], ['key', 'KEY', 'chronKey'], ['loot', 'LOOT', 'chronLoot'], ['fight', 'FIGHT', 'chronFight'], ['talk', 'TALK', 'chronTalk']];

/* the run's log keeps each line's floor and the newest CHRON.keep lines (run.js's own push and shift, answered here) */
export function keepChron(run){
  if (!run || !Array.isArray(run.log) || run.log.chron) return run;
  const L = run.log, fl = () => run.floorIdx | 0, AP = Array.prototype;
  for (const e of L) if (e && typeof e === 'object' && e.f == null) e.f = fl();
  Object.defineProperties(L, {
    chron: {value: true},
    push: {value(...es){ for (const e of es) if (e && typeof e === 'object' && e.f == null) e.f = fl(); return AP.push.apply(this, es); }},
    shift: {value(){ return this.length > CHRON.keep ? AP.shift.call(this) : undefined; }}});
  return run; }

/* which tabs a line belongs to (a line can be in more than one; ALL holds every line) */
const KEY_RE = /reaches level|falls\. |\bfalls!|\bis down\b|gravely|the party descends|^floor \d|lair door|waits beyond|retreat|fall back|turns them back|deathmark|set complete|ancestral|legendary|unique|secret|puzzle|lever|vault|the way (on|down) is|opens the|night'?s camp|makes camp|rescue|cage|freed|stands again|goes into|comes in by/i;
const LOOT_RE = /\b(finds?|scoops? up|picks? up|pockets?|bags?|loot|cache|chest|coffer|hoard|gold|puts on|hands the|takes the|stash|haul|relic|gems?|shards?|scroll|key)\b/i;
const FIGHT_RE = /\b(strikes?|hits?|falls|interrupts?|stoops on|lobs|turns the party on|calls the party onto|sees them first|patrol|charges?|blast|slain|kills?|downs?|revives?|heals?|guards?|attacks?|blows?|fights?|ambush|rises?|rise|claw|shrieks|feeds|brand|braces|stirs|traps?|wounds?|bleeds?|poison|curse|taunts?|shield|spell|arrows?)\b/i;
export function chronKinds(l){
  const t = l.text || '', k = new Set();
  if (l.kind === 'talk'){ k.add('talk'); return k; }
  if (l.kind === 'power' || KEY_RE.test(t)) k.add('key');
  if (LOOT_RE.test(t)) k.add('loot');
  if (FIGHT_RE.test(t) || ((l.kind === 'bad' || l.kind === 'warn') && !k.has('loot'))) k.add('fight');
  return k; }
const markOf = K => K.has('key') ? 'key' : K.has('loot') ? 'loot' : K.has('fight') ? 'fight' : K.has('talk') ? 'talk' : 'other';
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* a line's form: its words with the party's names and the numbers taken out, so the same thing said again folds */
function formOf(run){
  const names = [...new Set((run.heroes || []).map(h => h && h.name).filter(Boolean))].sort((a, b) => b.length - a.length);
  const re = names.length ? new RegExp('\\b(' + names.map(esc).join('|') + ')\\b', 'g') : null;
  return l => `${l.kind || ''}|${(re ? l.text.replace(re, '@') : l.text).replace(/\d+(\.\d+)?/g, '#')}`; }

/* the rows of a tab: {f, lines: [entries], form}, a floor's repeats folded at their newest place */
export function chronRows(run, tab){
  const form = formOf(run), L = (run.log || []).filter(l => l && l.text && (tab === 'all' || chronKinds(l).has(tab)));
  const out = []; let i = 0;
  while (i < L.length){ const f = L[i].f; let j = i; while (j < L.length && L[j].f === f) j++;
    const seg = L.slice(i, j), last = new Map(), all = new Map();
    seg.forEach((l, k) => { const fm = form(l); last.set(fm, k); (all.get(fm) || all.set(fm, []).get(fm)).push(l); });
    seg.forEach((l, k) => { const fm = form(l); if (last.get(fm) === k) out.push({f, form: fm, lines: all.get(fm)}); });
    i = j; }
  return out; }

function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); sheetHead(g, x, y, w, title); }      // the head above the sheet, iron and brass (view/ironhead.js, 14 Dec)

/* a small picture of a line's kind, 7 by 7, at (x, y) */
function icon(g, k, x, y){ const c = MARK[k], P = (a, b, w, h, col) => { g.fillStyle = col || c; g.fillRect(x + a, y + b, w, h); };
  if (k === 'key'){ P(3, 0, 1, 7); P(0, 3, 7, 1); P(2, 2, 3, 3); P(3, 3, 1, 1, '#fff2c0'); }                       // a star
  else if (k === 'loot'){ P(2, 0, 3, 7); P(1, 1, 5, 5); P(0, 2, 7, 3); P(3, 2, 1, 3, '#d8f8b8'); }                 // a coin
  else if (k === 'fight'){ for (let i = 0; i < 6; i++){ P(i, i, 1, 1); P(5 - i, i, 1, 1); } P(0, 5, 2, 2, '#c9a24a'); P(4, 5, 2, 2, '#c9a24a'); }   // crossed blades
  else if (k === 'talk'){ P(1, 0, 5, 1); P(0, 1, 7, 3); P(1, 4, 5, 1); P(1, 5, 2, 1); P(1, 6, 1, 1); }          // a word bubble
  else P(2, 2, 3, 3); }
/* a bubble: a rectangle with its corners cut, as the game's pixel plates are */
function bubbleBox(g, x, y, w, h, fill, edge){ g.fillStyle = edge; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2);
  g.fillStyle = fill; g.fillRect(x + 1, y + 1, w - 2, h - 2); }
const SAID = /^([^:]{1,40}): (.+)$/;
const kindCount = (run, k) => k === 'all' ? (run.log || []).filter(l => l && l.text).length : (run.log || []).filter(l => l && l.text && chronKinds(l).has(k)).length;

export function chronSheet(h, g, x, y, w, ht, run){
  const m = h.modal; m.open = m.open || {}; m.sc = m.sc || {};
  const tab = CHRON_TABS.some(t => t[0] === m.tab) ? m.tab : 'all', key = 'chron:' + tab;
  panel(g, x, y, w, ht, 'CHRONICLE');
  /* the filter chips, laid evenly in one row, the one in use lit gold; a tap opens that filter at its newest line */
  let ly = y + 8;
  { const TH = Math.max(16, h.thumb(0) - 6), gap = 4, n = CHRON_TABS.length, cw = Math.floor((w - 20 - gap*(n - 1))/n);
    CHRON_TABS.forEach(([k, lab, tip], i) => { const cx = x + 10 + i*(cw + gap), on = k === tab, c = kindCount(run, k), full = `${lab} ${c}`, txt = textWidth(full) <= cw - 6 ? full : lab;
      nine(g, 'plate', cx, ly, cw, TH, 4); T(g, txt, cx + cw/2, ly + Math.round((TH - 14)/2) + 4, on ? GOLD : DIM, 'center');
      if (on){ g.fillStyle = GOLD; g.fillRect(cx + 4, ly + TH - 3, cw - 8, 1); }
      h.hits.push({x: cx - 1, y: ly - 3, w: cw + 2, h: Math.max(h.thumb(0), TH + 6), fn: () => { m.tab = k; delete m.sc['chron:' + k]; }, tip}); });
    ly += TH + 6; }
  /* THE PARTY under the chips (iq-m5-405): each hero's name opens their page, and BACK comes here again */
  { const G = h.guild || {}, P = (run.heroes || []).filter(q => q && q.ally == null && (G.heroes || {})[q.name]);
    if (P.length){ const TH = h.thumb(0), rows = [[]]; let cx = 0;
      for (const q of P){ const cw = textWidth(q.name) + 12; if (cx && cx + cw > w - 20){ rows.push([]); cx = 0; } rows[rows.length - 1].push([q, cx]); cx += cw + 6; }
      rows.forEach((r, ri) => { for (const [q, ox] of r){ chip(h, g, x + 10 + ox, ly + ri*TH + Math.round((TH - 14)/2) - 4, q.name, () => h.open({k: 'hero', id: q.id, prev: m}), q.dead || q.downed ? '#ff9a8a' : CREAM);
        const z = h.hits[h.hits.length - 1]; z.tip = 'chronName'; if (z.h < TH){ z.y -= (TH - z.h)/2; z.h = TH; } } });
      ly += rows.length*TH - 6; } }
  g.fillStyle = '#3a404c'; g.fillRect(x + 8, ly + 2, w - 16, 1); ly += 6;
  /* the stream: oldest at the top, newest at the foot, each floor a divider in the middle of the column */
  const rows = chronRows(run, tab), floors = rows.some(r => r.f != null), B = [];
  const IW = 12, tx = x + 10 + IW, tw = w - 20 - IW;
  let fl = null;
  for (const r of rows){
    if (floors && r.f !== fl){ fl = r.f; const lab = `DEPTH ${fl + 1}`,      /* (412, the user, 19 Dec: a dungeon's levels read "Depth N" in place of "Floor N") */ lw = textWidth(lab) + 12, lx = Math.round(x + (w - lw)/2);
      B.push({h: 20, draw: by => { g.fillStyle = '#3a404c'; g.fillRect(x + 14, by + 9, lx - x - 18, 1); g.fillRect(lx + lw + 4, by + 9, x + w - 18 - lx - lw, 1);
        bubbleBox(g, lx, by + 3, lw, 13, '#241f30', '#4a4260'); T(g, lab, lx + lw/2, by + 6, GOLD, 'center'); }}); }
    const e = r.lines[r.lines.length - 1], K = chronKinds(e), mk = markOf(K), many = r.lines.length > 1;
    const ok = `${r.f}|${r.form}`, open = many && !!m.open[ok], cnt = many ? `×${r.lines.length}` : '', cw = many ? textWidth(cnt) + 10 : 0;
    const said = e.kind === 'talk' && SAID.exec(e.text);
    if (said){      // a hero's words: the name, then the words in a bubble, as a message
      const TL = wrap(said[2], tw - 10 - cw - (many ? 4 : 0)), bw = Math.min(tw - cw - (many ? 4 : 0), Math.max(...TL.map(textWidth)) + 10), RH = 11 + TL.length*10 + 7;
      B.push({h: RH, draw: by => { icon(g, 'talk', x + 10, by + 1); T(g, said[1], tx, by, '#9fb0f0');
        bubbleBox(g, tx, by + 10, bw, TL.length*10 + 5, '#2a2540', '#454070'); TL.forEach((l, i) => T(g, l, tx + 5, by + 13 + i*10, CREAM));
        if (many) foldPlate(by + 12, by, RH); }});
    } else {
      const col = COL[e.kind] || '#cfc6e4', TL = wrap(e.text, tw - cw - (many ? 4 : 0)), RH = TL.length*10 + 5;
      B.push({h: RH, draw: by => { icon(g, mk, x + 10, by); TL.forEach((l, i) => T(g, l, tx, by + i*10, col)); if (many) foldPlate(by, by, RH); }}); }
    function foldPlate(by, ry, rh){ const bx = x + w - 10 - cw; nine(g, 'plate', bx, by - 3, cw, 13, 4); T(g, cnt, bx + cw/2, by, open ? GOLD : DIM, 'center');
      h.hits.push({x: x + 8, y: ry - 3, w: w - 16, h: rh + 2, fn: () => { m.open[ok] = !m.open[ok]; }, tip: 'chronFold'}); }
    if (open) for (const s of r.lines){ const SL = wrap(s.text, tw - 10);
      B.push({h: SL.length*10 + 2, draw: by => { g.fillStyle = '#3a404c'; g.fillRect(tx + 1, by, 1, SL.length*10); SL.forEach((l, i) => T(g, l, tx + 8, by + i*10, s.kind === 'talk' ? TALK : DIM)); }}); }
  }
  if (!B.length) B.push({h: 12, draw: by => T(g, tab === 'all' ? 'Nothing written yet.' : 'Nothing of this kind yet on this contract.', x + 10, by, FAINT)});
  B.push({h: 4, draw: () => {}});
  const yMax = y + ht - 8, S = h.scrollBlocks(g, key, B, x, ly, w, yMax, {bottom: true});
  /* read further up while new lines come in: NEWEST at the foot takes you down to them and keeps you there */
  if (S && S.max > 0 && S.off < S.max - 24){ const lab = 'NEWEST', bw = textWidth(lab) + 22, bx = Math.round(x + (w - bw)/2), by = yMax - 18;
    nine(g, 'plate', bx, by, bw, 14, 4); T(g, lab, bx + bw/2 - 4, by + 4, GOLD, 'center'); g.fillStyle = GOLD; g.fillRect(bx + bw - 12, by + 5, 5, 1); g.fillRect(bx + bw - 11, by + 6, 3, 1); g.fillRect(bx + bw - 10, by + 7, 1, 1);
    h.hits.unshift({x: bx - 4, y: by - 6, w: bw + 8, h: Math.max(26, h.thumb(0)), fn: () => { S.off = S.max; S.vel = 0; S.stick = true; }, tip: 'chronNewest'}); }
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
