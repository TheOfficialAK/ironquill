/* THE CHRONICLE, cleaned up (iq-m5-405; the user, 12 Dec: "slightly messy chronicle, anyway to clean it up so i can see
   the important stuff. but not lose content"): the contract's log in tabs, ALL · KEY · LOOT · FIGHT · TALK, each line with
   a small mark of its kind (gold the key moments, green loot, red the fight, blue talk), wrapped lines hung under their
   first word, each floor under its FLOOR heading. A line said again in the same form on a floor (the same words with
   only a hero's name or a number changed: "Odrin triggers a spike trap!" eight times) folds into one row at its newest
   place with a ×N, which a tap opens to every line it holds and a second tap folds. Talk is a quieter colour but still
   read in full. Pages open on the newest, as the ticker does; every line in full, never cut.
   The log itself: keepChron puts each line's floor on it and keeps the newest CHRON.keep lines, done from the view when
   a contract's run is made (src/main.js), so the sim's run.js is untouched; nothing in the sim reads run.log. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { titled } from './sheets.js';
import { chip } from './header.js';

export const CHRON = {keep: 200};
const CREAM = '#e8e2f2', DIM = '#a39cba', FAINT = '#6f6888', GOLD = '#f2c55e', GREEN = '#8fd46a', TALK = '#8f88ad';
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

function panel(g, x, y, w, h, title){ nine(g, 'slate', x, y, w, h); title = titled(title, w, textWidth);
  if (title){ const tw = textWidth(title) + 16, tx = Math.round(x + (w - tw)/2); nine(g, 'plate', tx, y - 8, tw, 13, 4); T(g, title, tx + tw/2, y - 5, CREAM, 'center'); } }

export function chronSheet(h, g, x, y, w, ht, run){
  const m = h.modal; m.pg = m.pg || {}; m.open = m.open || {};
  const tab = CHRON_TABS.some(t => t[0] === m.tab) ? m.tab : 'all', key = 'chron:' + tab;
  if (m.pg[key] == null) m.pg[key] = 1e9;      // pages open on the newest
  panel(g, x, y, w, ht, 'CHRONICLE');
  h.tabs(g, x + 10, y + 8, w - 20, CHRON_TABS, tab, k => { m.tab = k; m.pg['chron:' + k] = 1e9; });
  /* THE PARTY under the tabs (iq-m5-405): each hero's name opens their page, and BACK comes here again. On the names
     in the lines themselves a tap would grow every line to a thumb's height and spread the chronicle thin, so the names
     stand here once, a thumb's tap each */
  let ly = y + 30;
  { const G = h.guild || {}, P = (run.heroes || []).filter(q => q && q.ally == null && (G.heroes || {})[q.name]);
    if (P.length){ const TH = h.thumb(0), rows = [[]]; let cx = 0;
      for (const q of P){ const cw = textWidth(q.name) + 12; if (cx && cx + cw > w - 20){ rows.push([]); cx = 0; } rows[rows.length - 1].push([q, cx]); cx += cw + 6; }
      rows.forEach((r, ri) => { for (const [q, ox] of r){ chip(h, g, x + 10 + ox, ly + ri*TH + Math.round((TH - 14)/2) - 4, q.name, () => h.open({k: 'hero', id: q.id, prev: m}), q.dead || q.downed ? '#ff9a8a' : CREAM);
        const z = h.hits[h.hits.length - 1]; z.tip = 'chronName'; if (z.h < TH){ z.y -= (TH - z.h)/2; z.h = TH; } } });
      ly += rows.length*TH - 2; } }
  const rows = chronRows(run, tab), floors = rows.some(r => r.f != null), B = [], seen = [];
  const KW = 12, tx = x + 10 + KW, tw = w - 20 - KW;
  let fl = null;
  for (const r of rows){
    if (floors && r.f !== fl){ fl = r.f; const n = fl + 1;
      B.push({h: 16, title: true, draw: by => { T(g, `FLOOR ${n}`, x + 10, by + 4, GOLD); g.fillStyle = '#3a3448'; g.fillRect(x + 12 + textWidth(`FLOOR ${n}`), by + 7, w - 22 - textWidth(`FLOOR ${n}`), 1); seen.push(n); }}); }
    const e = r.lines[r.lines.length - 1], K = chronKinds(e), mk = MARK[markOf(K)], col = COL[e.kind] || '#cfc6e4', many = r.lines.length > 1;
    const ok = `${r.f}|${r.form}`, open = many && !!m.open[ok], cnt = many ? `×${r.lines.length}` : '', cw = many ? textWidth(cnt) + 10 : 0;
    const TL = wrap(e.text, tw - cw - (many ? 4 : 0)), RH = TL.length*10 + 3, fn = r.f;
    B.push({h: RH, draw: by => { g.fillStyle = mk; g.fillRect(x + 11, by + 1, 4, 4);
      TL.forEach((l, i) => T(g, l, tx, by + i*10, col));
      if (many){ const bx = x + w - 10 - cw; nine(g, 'plate', bx, by - 3, cw, 13, 4); T(g, cnt, bx + cw/2, by, open ? GOLD : DIM, 'center');
        h.hits.push({x: x + 8, y: by - 3, w: w - 16, h: RH + 2, fn: () => { m.open[ok] = !m.open[ok]; }, tip: 'chronFold'}); }
      if (fn != null) seen.push(fn + 1); }});
    if (open) for (const s of r.lines){ const SL = wrap(s.text, tw - 10);
      B.push({h: SL.length*10 + 2, draw: by => { g.fillStyle = '#3a3448'; g.fillRect(tx + 1, by, 1, SL.length*10); SL.forEach((l, i) => T(g, l, tx + 8, by + i*10, s.kind === 'talk' ? TALK : DIM)); }}); }
  }
  if (!B.length) B.push({h: 12, draw: by => T(g, tab === 'all' ? 'Nothing written yet.' : 'Nothing of this kind yet on this contract.', x + 10, by, FAINT)});
  h.pagedBlocks(g, key, B, x, ly + 12, w, y + ht - 8);
  // the floors this page shows, under the tabs (a page that starts mid-floor still says which floor it is)
  { const F = [...new Set(seen)].sort((a, b) => a - b), lab = F.length > 1 ? `Floors ${F[0]} to ${F[F.length - 1]}, newest at the foot` : F.length ? `Floor ${F[0]}, newest at the foot` : 'Newest at the foot';
    T(g, lab, x + 10, ly, FAINT); }
  h.hits.push({x, y, w, h: ht, fn: () => {}});
}
