/* SINCE YOU LEFT (2 Jan, the user: "just summarize and have a breakdown if i tap in further, otherwise it's a tall page"):
   one screen. What to watch, how long it was, then the Company, what needs him and the squads, each summed up on one plate, and
   the guild's gold and levels. A tap on a plate opens its breakdown: THE COMPANY'S CONTRACTS with their hauls, THE SQUADS squad
   by squad (each opens its runs' cards) with the lent days and Party Finder runs, LEVELS GAINED. Losses are named on the first
   page, never left behind a count; a fight is never told as so many won of so many. awayRead is pure: the policing reads the
   very facts (tools/police/awaypage466.mjs). View only. Rows: view/sheets.js 'away', 'awaycompany', 'awaysquads', 'awaylevels'. */
import { nine, blit } from '../gfx/draw.js';
import { text as T, textWidth, wrap, fit, splitLines } from '../gfx/font.js';
import { sheetHead } from './ironhead.js';
import { titled } from './sheets.js';
import { ON_BRASS } from '../gfx/iron.js';
import { chip } from './header.js';
import { itemIcon } from './gearart.js';
import { RCOL } from './itemcard.js';
import { haulRows } from './hud.js';
import { lastRunLine } from './runcardwords.js';
import { whole } from '../sim/numfmt.js';
import { onDay } from '../sim/calendar.js';
import { runById, bestOf } from '../sim/runcards.js';
import { raidReplay } from '../sim/vault.js';
import { findLive } from '../sim/haul.js';
import { IN_KINDS, OUT_KINDS } from '../sim/ledger.js';
import { nightLine, nightLast, nightSum, nightOn } from '../sim/nightorders.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a8a', AMBER = '#ffb070';
const andl = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || '';
const s1 = (n, one, many) => `${whole(n)} ${n === 1 ? one : many || one + 's'}`;
const uniq = L => [...new Set(L)];
/* names told once each, with how often: "Grave Tidings (twice)" */
const often = L => uniq(L).map(n => { const k = L.filter(m => m === n).length; return k === 1 ? n : `${n} (${k === 2 ? 'twice' : `${k} times`})`; });
/* the first few of a list and how many more */
const few = (L, n) => { const U = uniq(L); return U.length <= n + 1 ? andl(U) : `${U.slice(0, n).join(', ')} and ${U.length - n} more`; };

/* everything the page tells, read from the report and the runs' cards (those let go meanwhile too, Rp.cut) */
export function awayRead(G, Rp){
  const now = G.clock || 0, log = Rp.log || [], runs = (Rp.runs || []).map(id => runById(G, id)).filter(Boolean).concat(Rp.cut || []).sort((a, b) => a.id - b.id);
  const hurtNow = ns => uniq(ns).filter(n => G.heroes[n] && Math.max(G.heroes[n].injuredUntil || 0, G.heroes[n].graveUntil || 0) > now).map(n => (G.heroes[n].graveUntil || 0) > now ? `${n} (badly)` : n);
  const co = {log, cleared: log.filter(e => e.won).map(e => e.name), back: log.filter(e => !e.won), gold: log.reduce((a, e) => a + (e.gold || 0), 0), best: bestOf(log.flatMap(e => e.haul || [])), fallen: log.flatMap(e => e.fallen || []), hurt: hurtNow((G.company || {}).members || [])};
  const by = new Map(); for (const r of runs) if (r.kind === 'squad'){ let q = by.get(r.squad); if (!q) by.set(r.squad, q = {id: r.squad, name: r.squadName, runs: []}); q.name = r.squadName || q.name; q.runs.push(r); }
  const sum = L => ({cleared: L.filter(r => r.won).map(r => r.siteName), back: L.filter(r => !r.won && !r.rescue), out: L.filter(r => !r.won && r.rescue), gold: L.reduce((a, r) => a + (r.gold || 0), 0), best: bestOf(L.flatMap(r => r.haul || [])), wounded: uniq(L.flatMap(r => (r.wounds || []).map(w => w.n))), fallen: uniq(L.flatMap(r => r.fallen || []))});
  const squads = [...by.values()].map(q => Object.assign(q, sum(q.runs), {card: q.runs.some(r => !r.cut)})), sq = sum(runs.filter(r => r.kind === 'squad')), others = runs.filter(r => r.kind !== 'squad');
  squads.sort((a, b) => (b.back.length + b.out.length ? 1 : 0) - (a.back.length + a.out.length ? 1 : 0));      /* (those that came home beaten first, as he would ask of them first) */
  return {co, squads, sq: Object.assign(sq, {hurt: hurtNow(runs.flatMap(r => (r.wounds || []).map(w => w.n)))}), others, gold: runs.reduce((a, r) => a + (r.gold || 0), 0), beaten: others.filter(r => !r.won)}; }

const BEST = 'Best find: ', bestLine = it => [BEST + it.name, RCOL[it.rar] || CREAM];
/* the gold and the best find, on one line when they fit */
const took = (words, it, w, col = CREAM) => it && textWidth(`${words} ${BEST}${it.name}`) <= w ? [[`${words} ${BEST}${it.name}`, RCOL[it.rar] || CREAM]] : [[words, col]].concat(it ? [bestLine(it)] : []);
const laid = (lines, w) => lines.flatMap(([t, c]) => wrap(t, w).map(l => [l, c]));
/* a plate's lines; the best find's name in its rarity's colour, its label plain */
const put = (g, LL, x, y) => LL.forEach(([l, c], i) => { const n = l.indexOf(BEST), a = n < 0 ? '' : l.slice(0, n + BEST.length), k = a ? T(g, a, x, y + i*10, DIM) : 0; T(g, l.slice(a.length), x + k, y + i*10, c); });
/* a plate that opens more: its name and lines, a coloured edge, the whole of it the button. lines: [[text, colour]] */
function plate(h, g, x, w, name, lines, col, tip, fn, go){ const bw = w - 20, LL = laid(lines, bw - 16), bh = Math.max(14 + LL.length*10 + 2, h.thumb(0));
  return {h: bh + 4, plate: true, draw: by => { g.fillStyle = '#252a32'; g.fillRect(x + 10, by, bw, bh); g.fillStyle = col; g.fillRect(x + 10, by, 2, bh); T(g, name, x + 17, by + 4, GOLD); T(g, '›', x + w - 16, by + 4, GOLD, 'right');
    put(g, LL, x + 17, by + 14); h.hits.push({x: x + 10, y: by, w: bw, h: bh, fn, go, tip}); }}; }

/* thin: with more to tell than one screen holds, fewer of the waits are written out (the rest keep their tabs' dots), then the lists
   on the Company's and the levels' plates are shorter: their breakdowns tell it all */
export function awayPage(h, g, x, y, w, ht, thin = 0){
  const G = h.guild, Rp = G.realm.report, am = h.modal; if (!Rp){ h.modal = {k: 'realm'}; return; }
  const B = [], R = awayRead(G, Rp), tb = (t, col, tip, after = 3) => B.push(h.tb(g, t, x + 10, w - 20, col, after, tip)), into = k => () => h.open({k, prev: am}), chip1 = b => B.push(Object.assign(b, {chip: true}));
  /* the best of it to watch, first (view/gonereel.js; the user, 28 Dec); once seen, what is going on now, by the director */
  if (h.gone && h.gone.r === Rp && h.gone.n){ const V = h.gone, bh = Math.max(20, h.thumb(0)), aw = textWidth('AGAIN') + 18;
    const btn = (by, bx, bw, label, main, fn, tip) => { nine(g, 'plate', bx, by, bw, bh, 4, main ? 'brass' : null); T(g, fit(label, bw - 6), bx + bw/2, by + Math.round(bh/2) - 3, main ? ON_BRASS : CREAM, 'center'); h.hits.push({x: bx, y: by, w: bw, h: bh, fn, tip}); };
    B.push({h: bh + 6, draw: by => { if (Rp.seen){ btn(by, x + 10, w - 24 - aw, 'WATCH WHAT IS ON NOW', true, () => { h.open({k: 'hallmap'}); h.setDirect(true); }, 'director'); btn(by, x + w - 10 - aw, aw, 'AGAIN', false, () => h.onWatchGone(), 'whileGone'); }
      else btn(by, x + 10, w - 20, V.want ? 'GETTING IT READY' : 'WATCH THE BEST OF IT', true, () => h.onWatchGone(), 'whileGone'); }}); }
  { const span = v => v < 1 ? s1(Math.max(1, Math.round(v*60)), 'minute') : v < 48 ? s1(Math.round(v), 'hour') : s1(Math.round(v/24), 'day'), gd = Rp.lived != null ? Rp.lived*3 : Rp.days || 0;
    tb(`Away ${span(Rp.hours)}. ${gd < 1 ? s1(Math.max(1, Math.round(gd*24)), 'hour') : s1(Math.round(gd), 'day')} passed in the realm.`, GOLD, 'sinceYouLeft'); }
  if (Rp.rank) tb(`The guild is now rank ${Rp.rank}!`, GOLD, 'renown');
  { const C = R.co, L = []; if (C.cleared.length) L.push([`Cleared ${few(often(C.cleared), thin > 2 ? 1 : 3)}.`, CREAM]);
    for (const e of C.back) L.push([`Turned back from ${e.name} at depth ${e.floors}.`, AMBER]);
    if (C.fallen.length) L.push([`Lost in Deathmark battles: ${andl(C.fallen)}.`, RED]);
    if (!C.log.length) L.push(['No dungeon finished while you were away.', DIM]); else L.push(...took(`${whole(C.gold)} gold.`, C.best, w - 36));
    if (C.hurt.length) L.push([`Still hurt: ${andl(C.hurt)}.`, AMBER]);
    if (Rp.inside || Rp.door) L.push([Rp.inside ? 'They are still in a dungeon: the rest plays as you watch.' : 'They have just reached their next dungeon, for you to watch.', GREEN]);
    if (C.log.length) B.push(plate(h, g, x, w, 'THE COMPANY', L, C.back.length || C.fallen.length ? AMBER : GREEN, 'contract', into('awaycompany'), 'awaycompany')); else for (const [t, c] of L) tb(c === DIM ? `The Company: ${t.replace(/^N/, 'n')}` : t, c, 'contract'); }
  /* raids on the hall, as the feed tells them, to watch again and back to this page */
  for (const [t, ok, at] of Rp.raids || []){ if (at != null && raidReplay(G, at)){ chip1(h.tbGo(g, t, x + 10, w - 20, ok ? GREEN : RED, 4, 'WATCH', () => h.onWatchRaid(at, {k: 'away', prev: {k: 'hallmap'}}), null, 'raidReplay')); } else tb(t, ok ? GREEN : RED, 'raidReplay'); }
  /* what needs him: the first few with their buttons, the rest by their dots */
  { const W = h.waits(); if (W.length){ B.push({h: 12, title: true, draw: by => h.tipT(g, 'NEEDS YOU', x + 10, by + 2, FAINT, 'left', 'waits')}); const nw = Math.max(1, 3 - thin); for (const wt of W.slice(0, nw)) chip1({h: h.waitLine(g, 0, 0, w - 20, wt, true), draw: by => h.waitLine(g, x + 10, by, w - 20, wt)});
    if (W.length > nw) tb(`${s1(W.length - nw, 'more thing')} ${W.length === nw + 1 ? 'waits' : 'wait'} where a tab shows a dot.`, FAINT, 'waits'); } }
  /* his orders for the night: what came of them, or how they stand (sim/nightorders.js; Rp.night: the one done meanwhile) */
  { const NL = nightLast(G), nd = Rp.night && NL && NL.id === Rp.night, on = nightOn(G); if (nd || on) chip1(h.tbGo(g, `Your orders for the night: ${nd ? nightSum(NL).replace(/^The /, 'the ') : nightLine(G).replace(/^./, c => c.toLowerCase())}`, x + 10, w - 20, nd && NL.met === false ? AMBER : GREEN, 4, 'OPEN', into('night'), 'night', 'nightLast')); }
  if (R.squads.length || R.others.length){ const S = R.sq, L = [], nb = S.back.length + S.out.length, told = (V, verb) => uniq(V.map(r => r.squad)).length <= 2 && V.length <= 2 ? V.map(r => `${r.squadName} ${verb} ${r.siteName}`).join('; ') : null;
    if (S.cleared.length) L.push([`${s1(S.cleared.length, 'dungeon')} cleared by ${s1(R.squads.filter(q => q.cleared.length).length, 'squad')}.`, CREAM]);
    if (S.back.length){ const t = told(S.back, 'from'); L.push([`Turned back: ${t || andl(often(S.back.map(r => r.squadName)))}.`, AMBER]); }
    if (S.out.length){ const t = told(S.out, 'from'); L.push([`Carried out: ${t || andl(often(S.out.map(r => r.squadName)))}.`, RED]); }
    if (S.fallen.length) L.push([`Lost: ${andl(S.fallen)}.`, RED]);
    if (R.others.length){ const who = uniq(R.others.map(r => (r.who[0] || {}).n)); L.push([`${few(who, 3)} worked for other guilds${R.beaten.length ? `; beaten back: ${andl(often(R.beaten.map(r => (r.who[0] || {}).n)))}` : ''}.`, R.beaten.length ? AMBER : CREAM]); }
    L.push(...took(`${whole(R.gold)} gold for the guild.`, S.best, w - 36)); if (S.wounded.length && !S.hurt.length) L.push([`${s1(S.wounded.length, 'hero was', 'heroes were')} hurt and ${S.wounded.length === 1 ? 'has' : 'have'} mended since.`, CREAM]); if (S.hurt.length) L.push([`Still hurt: ${few(S.hurt.filter(n => /badly/.test(n)).concat(S.hurt.filter(n => !/badly/.test(n))), Math.max(4, S.hurt.filter(n => /badly/.test(n)).length))}.`, AMBER]);
    B.push(plate(h, g, x, w, R.squads.length ? 'THE SQUADS' : 'WORK FOR OTHER GUILDS', L, nb || R.beaten.length || S.fallen.length ? AMBER : GREEN, 'squads', into('awaysquads'), 'awaysquads')); }

  /* the guild: the gold in plain words (the user, 30 Oct: "+-95 gold" was unclear), its renown, its people */
  { const K = Rp.books, m = v => whole(Math.abs(v)), top = side => Object.entries((K || {})[side] || {}).filter(([, v]) => Math.round(v) > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => (side === 'i' ? IN_KINDS : OUT_KINDS)[k].toLowerCase()).join(' and '), net = Rp.gold || 0;
    const end = net > 0 ? `The coffers are ${m(net)} gold up` : net < 0 ? `The coffers are ${m(net)} gold down` : 'The coffers are where they were';
    tb(K && (K.inT || K.outT) ? `${end}: ${m(K.inT)} came in${K.inT ? ` (${top('i')})` : ''}, ${m(K.outT)} went out${K.outT ? ` (${top('o')})` : ''}.` : `${end}.`, net < 0 ? AMBER : CREAM, 'ledger');
    const lost = R.co.log.reduce((a, e) => a + Math.max(0, -(e.renown || 0)), 0), rn = Math.round(Rp.renown || 0); if (rn || lost) tb(`Renown ${rn >= 0 ? 'up' : 'down'} ${whole(Math.abs(rn))}${lost ? `, after ${whole(lost)} lost with the dungeons the Company turned back from` : ''}.`, rn < 0 ? AMBER : CREAM, 'renown'); }
  if (Rp.rooms) tb('Building work went on at the hall.', DIM, 'hall');
  if ((Rp.gone || []).length) tb(`No longer with the guild: ${andl(Rp.gone)}.`, AMBER, 'heroes');
  { const V = Rp.levels || [], co = (G.company || {}).members || [], mine = V.filter(([n]) => co.includes(n)), say = L => L.map(([n, a, b]) => `${n} ${a} > ${b}`).join('  ·  ');
    if (V.length && V.length <= 4) tb(say(V), GREEN, 'level'); else if (V.length) B.push(plate(h, g, x, w, 'LEVELS GAINED', [[mine.length && thin < 3 ? `New levels: ${andl(mine.map(([n, , b]) => `${n} ${b}`).concat(V.length > mine.length ? [`${whole(V.length - mine.length)} more of the guild`] : []))}.` : `${whole(V.length)} heroes of the guild.`, GREEN]], GREEN, 'level', into('awaylevels'), 'awaylevels')); }
  /* room between a line's small button and a plate next to it, which is a button from edge to edge: each keeps a thumb's tap */
  { const sp = Math.round(h.thumb()*.3); B.forEach((b, i) => { const q = B[i + 1]; if (b.plate && q && q.chip) b.h += sp; else if (b.chip && q && q.plate){ const d = q.draw; q.h += sp; q.draw = by => d(by + sp); } }); }
  { const TT = (am._tap || {}).away || [], tot = B.reduce((a, b, i) => a + Math.max(b.h, TT[i] || 0), 0); if (thin < 3 && tot > (h.sheetFull || 1e9) - 22) return awayPage(h, g, x, y, w, ht, thin + 1); }
  nine(g, 'slate', x, y, w, ht); sheetHead(g, x, y, w, titled('SINCE YOU LEFT', w - 20, textWidth));
  h.pagedBlocks(g, 'away', B, x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}});
}

const sheet = (h, g, x, y, w, ht, name, key, fill) => { const Rp = h.guild.realm.report; if (!Rp){ h.modal = {k: 'realm'}; return; } const B = [];
  nine(g, 'slate', x, y, w, ht); sheetHead(g, x, y, w, titled(name, w - 20, textWidth)); fill(B, Rp); h.pagedBlocks(g, key, B, x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}}); };

/* every contract the Company finished, each day's under its date, its haul folded under it (iq-m5-158) */
export function awayCompany(h, g, x, y, w, ht){ sheet(h, g, x, y, w, ht, 'THE COMPANY\'S CONTRACTS', 'awaycompany', (B, Rp) => { const G = h.guild; let day = null;
  (Rp.log || []).forEach((e, ei) => { if (e.day !== day){ day = e.day; const d = onDay(e.day, G).toUpperCase(); B.push({h: 13, title: true, draw: by => T(g, d, x + 10, by + 2, FAINT)}); }
    const hl = (e.haul || []).length, open = h.awayHaul === ei, lb = open ? 'FOLD' : 'HAUL', cw = hl ? textWidth(lb) + 12 : 0, nl = wrap(e.name, w - 26 - (cw ? cw + 6 : 0)), sub = wrap(`${e.won ? 'Cleared' : `Turned back at depth ${e.floors}`} with ${whole(e.gold || 0)} gold`, w - 30 - cw);
    B.push({h: Math.max((nl.length + sub.length)*10 + 4, hl ? h.thumb(0, 28) : 0), draw: by => { nl.forEach((l, i) => T(g, l, x + 14, by + i*10, CREAM)); sub.forEach((l, i) => T(g, l, x + 14, by + (nl.length + i)*10, e.won ? GREEN : AMBER));
      if (hl){ chip(h, g, x + w - 10 - cw, by + 2, lb, () => { h.awayHaul = open ? null : ei; }); h.withTip('haul'); } }});
    if (open) for (const r of haulRows(G, e.haul)){ const L = wrap(`${r.name}: ${r.line}`, w - 50), bh = Math.max(L.length*10 + 2, h.thumb(0, 28)); B.push({h: bh + 2, draw: by => { blit(g, itemIcon(r.it), x + 22, by - 4, .5); g.fillStyle = RCOL[r.it.rar]; g.fillRect(x + 22, by + 4, 2, 2);
      splitLines(g, L, `${r.name}: ${r.line}`, r.name.length + 1, x + 32, by, 10, RCOL[r.it.rar], r.col); h.hits.push({x: x + 18, y: by - 2, w: w - 28, h: bh, fn: () => h.tip({item: findLive(G, r.it) || r.it, who: r.who || null, where: 'haul'}), tip: 'haul'}); }}); }
    if (open && e.hauln > hl) B.push({h: 11, draw: by => T(g, `and ${s1(e.hauln - hl, 'plainer piece')}`, x + 32, by, FAINT)}); }); }); }

/* squad by squad, those that came home beaten first, each opening its runs' cards; then the lent days and Party Finder runs */
export function awaySquads(h, g, x, y, w, ht){ sheet(h, g, x, y, w, ht, 'THE SQUADS WHILE YOU WERE AWAY', 'awaysquads', (B, Rp) => { const G = h.guild, am = h.modal, R = awayRead(G, Rp);
  const row = (name, lines, col, go) => { const bw = w - 20, LL = laid(lines, bw - 16), bh = Math.max(14 + LL.length*10 + 2, go ? h.thumb(0) : 0), nm = wrap(name, bw - 26);
    B.push({h: bh + (nm.length - 1)*10 + 4, row: true, draw: by => { const H = bh + (nm.length - 1)*10; g.fillStyle = '#252a32'; g.fillRect(x + 10, by, bw, H); g.fillStyle = col; g.fillRect(x + 10, by, 2, H); nm.forEach((l, i) => T(g, l, x + 17, by + 4 + i*10, go ? GOLD : CREAM)); if (go) T(g, '›', x + w - 16, by + 4, GOLD, 'right');
      put(g, LL, x + 17, by + 4 + nm.length*10); if (go) h.hits.push({x: x + 10, y: by, w: bw, h: H, fn: () => h.open(Object.assign({k: 'runcard', prev: am}, go)), go: 'runcard', tip: 'runCard'}); else h.tipHit(x + 10, by, bw, H, 'runCard'); }}); };
  for (const q of R.squads){ const L = []; if (q.back.length) L.push([`Turned back from ${andl(often(q.back.map(r => r.siteName)))}.`, AMBER]); if (q.out.length) L.push([`Carried out of ${andl(often(q.out.map(r => r.siteName)))}.`, RED]); if (q.fallen.length) L.push([`Lost: ${andl(q.fallen)}.`, RED]);
    if (q.cleared.length) L.push([`Cleared ${andl(often(q.cleared))}.`, CREAM]); L.push(...took(`${whole(q.gold)} gold for the guild.`, q.best, w - 36, DIM)); if (q.wounded.length) L.push([`Hurt: ${andl(q.wounded)}.`, AMBER]);
    row(q.name, L, q.back.length || q.out.length || q.fallen.length ? AMBER : GREEN, q.card ? {squad: q.id} : null); }
  if (R.others.length) B.push({h: 15, title: true, draw: by => h.tipT(g, 'WORK FOR OTHER GUILDS', x + 10, by + 3, FAINT, 'left', 'runCard')});
  for (const r of R.others){ const n = (r.who[0] || {}).n || 'A hero', L = [[lastRunLine(G, r).replace(/^./, c => c.toUpperCase()) + '.', r.won ? CREAM : AMBER]]; L.push(...took(`${whole(r.gold)} gold for the guild.`, bestOf(r.haul), w - 36, DIM)); if ((r.wounds || []).length) L.push([`Hurt: ${andl(r.wounds.map(z => z.n))}.`, AMBER]);
    row(n, L, r.won ? GREEN : AMBER, r.cut ? null : {id: r.id}); } }); }

/* who gained levels: the Company, then the rest of the guild */
export function awayLevels(h, g, x, y, w, ht){ sheet(h, g, x, y, w, ht, 'LEVELS GAINED', 'awaylevels', (B, Rp) => { const co = (h.guild.company || {}).members || [], V = Rp.levels || [];
  for (const [t, L] of [['THE COMPANY', V.filter(([n]) => co.includes(n))], ['THE REST OF THE GUILD', V.filter(([n]) => !co.includes(n))]]) if (L.length){ B.push({h: 13, title: true, draw: by => T(g, t, x + 10, by + 2, FAINT)});
    for (const [n, a, b] of L) B.push({h: 11, draw: by => { T(g, n, x + 14, by, CREAM); T(g, `${a} > ${b}`, x + w - 14, by, GREEN, 'right'); h.tipHit(x + 10, by - 1, w - 20, 11, 'level'); }}); } }); }
