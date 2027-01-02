/* ORDERS FOR THE NIGHT (28 Dec, sim/nightorders.js): one page. On top what is under way with its tick to take it back, or what
   came of the last one; under it the four orders, each with what it gives, what it costs and how it stands now, a tap giving
   it at once; CLEAR ONE DUNGEON opens the few worth naming. How a squad would fare is weighed a little a frame. Paged, never
   scrolled. Rows: view/sheets.js 'night', the Guild screen's row, Since you left. */
import { nine } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { sheetHead } from './ironhead.js';
import { titled } from './sheets.js';
import { undoBlocks } from './takeback.js';
import { siteLevel, GRADES } from '../sim/realm.js';
import { whole } from '../sim/numfmt.js';
import { runById } from '../sim/runcards.js';
import { NIGHTS, NIGHT_KEYS, nightPick, READ_WORD, nightOn, nightLast, nightBack, giveNight, nightWhy, targets, nightRead, deepPlan, strongest, handsRead, restRead, nightSum, nightTotals, nightLine, keepers } from '../sim/nightorders.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a8a', AMBER = '#ffb070';
const RCOLS = {good: GREEN, close: AMBER, back: RED}, dw = d => d < 1 ? `${Math.max(1, Math.round(d*24))} hours` : `${Math.round(d*10)/10} day${Math.round(d*10) === 10 ? '' : 's'}`;
const andl = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || '';
const BUDGET = 5;      /* ms a frame for weighing squads: nothing waits, the words come as they are ready */

export function nightSheet(h, g, x, y, w, ht){
  const G = h.guild, m = h.modal, O = nightOn(G), L = nightLast(G), B = [], t0 = performance.now(); if (h._nr == null || h._nrG !== G){ h._nr = new Map(); h._nrG = G; }
  const tb = (s, col, tip, after = 4) => B.push(h.tb(g, s, x + 10, w - 20, col, after, tip)), title = (s, tip) => B.push({h: 13, title: true, draw: by => h.tipT(g, s, x + 10, by + 2, FAINT, 'left', tip)});
  const done = text => { h.note = {text, t: 0}; h.onGuild && h.onGuild(); };
  /* a squad against a dungeon: the read once weighed, else what it read last, else null (being weighed) */
  const read = (q, s) => { const k = q.id + '|' + s.id; if (performance.now() - t0 < BUDGET){ const r = nightRead(G, q, s); if (h._nr.size > 120) h._nr.clear(); h._nr.set(k, r); return r; } return h._nr.get(k); };
  const reads = r => r === undefined ? ['being weighed', FAINT] : !r ? ['too few fit to go', FAINT] : [READ_WORD[r.k] + (r.k !== 'good' && r.lacks.length ? `: ${andl(r.lacks)}` : ''), RCOLS[r.k]];
  nine(g, 'slate', x, y, w, ht); sheetHead(g, x, y, w, titled('ORDERS FOR THE NIGHT', w - 20, textWidth));

  if (O){ tb(nightLine(G), GOLD, 'night:' + O.k, 3); for (const b of undoBlocks(h, g, x, w, NIGHTS[O.k].word, nightBack(G), 'The order is taken back.', 'night:' + O.k)) B.push(b);
    for (const r of O.runs) B.push(runRow(h, g, x, w, r)); }
  else tb('What should the guild go after while you are gone? One order, for three days in the realm. Give none and it goes on as it always does.', DIM, 'nightOrders', 4);

  if (O && O.k === 'deep'){ title('WHO GOES WHERE', 'night:deep');
    for (const z of deepPlan(G)){ if (!z.site){ tb(`${z.q.name}: no hard dungeon it knows, so it takes its usual work.`, FAINT, 'night:deep', 3); continue; }
      const [rw, rc] = reads(read(z.q, z.site)); B.push(pair(h, g, x, w, `${z.q.name}: ${z.site.name}, level ${siteLevel(G, z.site)}${GRADES[z.site.grade].deathmark ? ', Deathmark' : ''}`, `${rw[0].toUpperCase() + rw.slice(1)}${z.on ? '' : z.out ? ', once it is home' : ''}`, rc, 'night:deep')); } }

  if (L && !O){ title('LAST TIME: ' + NIGHTS[L.k].word, 'nightLast'); tb(nightSum(L), L.met === false ? AMBER : GREEN, 'nightLast', 3);
    if (L.runs.length){ const S = nightTotals(L); tb([`${whole(S.gold + S.purse)} gold earned${S.purse ? `, ${whole(S.purse)} of it theirs` : ''}`, S.finds ? `${S.finds} find${S.finds === 1 ? '' : 's'}` : null].filter(Boolean).join('  ·  '), DIM, 'nightLast', 3); }
    const few = m.all || L.runs.length <= 4 ? L.runs : L.runs.slice(0, 3), rest = L.runs.length - few.length; for (const r of few) B.push(runRow(h, g, x, w, r));
    if (rest) B.push(pair(h, g, x, w, `The other ${rest} ›`, L.runs.slice(3).map(r => r.name).filter((n, i, a) => a.indexOf(n) === i).join(', '), FAINT, 'nightLast', () => { m.all = true; })); }

  title(O ? 'ANOTHER INSTEAD' : 'GIVE AN ORDER', 'nightOrders');
  const pick = nightPick(G, read);
  for (const k of NIGHT_KEYS){ if (O && O.k === k && k !== 'one') continue; const N = NIGHTS[k], why = nightWhy(G, k), open = k === 'one' && m.one && !why, now = why ? null : hint(k), says = pick && pick.k === k ? `The Steward would give this one: ${pick.why[0].toLowerCase() + pick.why.slice(1)}` : null;
    B.push(orderRow(h, g, x, w, N, why, now, 'night:' + k, open, says, () => { if (k === 'one'){ m.one = !m.one; return; } m.one = false; const no = giveNight(G, k); done(no || `Orders given: ${N.say}.`); }));
    if (open){ const q = strongest(G); for (const t of targets(G)){ const on = O && O.site === t.site.id, [rw, rc] = q ? reads(read(q, t.site)) : ['nobody to send', FAINT];
      B.push(pair(h, g, x, w, `${t.site.name}, level ${siteLevel(G, t.site)}${GRADES[t.site.grade].deathmark ? ', Deathmark' : ''}`, `${t.why[0].toUpperCase() + t.why.slice(1)}. ${q ? `${q.name}: ${rw}` : ''}`, rc, 'night:one', on ? null : () => { const no = giveNight(G, 'one', t.site.id); if (!no) m.one = false; done(no || `Orders given: clear ${t.site.name}.`); }, on)); } } }
  { const K = keepers(G); if (K.length) tb(`${andl(K.map(q => q.name))} ${K.length === 1 ? 'keeps the order' : 'keep the orders'} you gave ${K.length === 1 ? 'it' : 'them'} on the Muster board.`, FAINT, 'nightOrders', 2); }
  h.pagedBlocks(g, 'night', B, x, y + 14, w, y + ht - 8); h.hits.push({x, y, w, h: ht, fn: () => {}});

  function hint(k){ if (k === 'deep'){ const P = deepPlan(G).filter(z => z.site), R = P.map(z => read(z.q, z.site)); if (!P.length) return ['No squad knows a hard dungeon yet.', FAINT]; if (R.some(r => r === undefined)) return ['The squads are being weighed.', FAINT];
      const c = w0 => R.filter(r => r && r.k === w0).length, S = [['good', 'up to it'], ['close', 'a close thing'], ['back', 'likely turned back']].filter(z => c(z[0])).map(z => `${c(z[0])} ${z[1]}`); return [`Your squads now: ${S.join(', ') || 'too few fit to go'}.`, c('back') ? AMBER : GREEN]; }
    if (k === 'build'){ const R = handsRead(G); return R ? [`${R.name}, ${R.pct}% raised: ${dw(R.with)} to go instead of ${dw(R.days)}.`, GREEN] : null; }
    if (k === 'rest'){ const R = restRead(G); return [R.hurt || R.worn ? `Now ${[R.hurt ? `${R.hurt} hurt` : null, R.worn ? `${R.worn} strained` : null].filter(Boolean).join(' and ')} among ${R.n}.` : 'Nobody is hurt or strained now.', R.hurt || R.worn ? GREEN : FAINT]; }
    if (O && O.k === 'one') return ['Tap to name another.', FAINT]; const T1 = targets(G)[0]; return T1 ? [`${T1.site.name}: ${T1.why}.`, T1.tip === 'monStir' ? AMBER : GREEN] : null; } }

/* an order: its name, what it is, what it gives and costs, how it stands now; a tap gives it */
function orderRow(h, g, x, w, N, why, now, tip, open, says, fn){ const W = w - 36, P = [[N.line, DIM], [N.gain, GREEN], [N.cost, AMBER]].map(([s, c]) => [wrap(s, W), c]); if (why) P.push([wrap(why, W), FAINT]); else if (now) P.push([wrap(now[0], W), now[1] === FAINT ? FAINT : CREAM]); if (says) P.push([wrap(says, W), GOLD]);
  const n = P.reduce((a, q) => a + q[0].length, 0), bh = 16 + n*10 + 3;
  return {h: bh + 4, row: true, draw: by => { nine(g, 'plate', x + 8, by - 2, w - 16, bh, 4); T(g, N.word, x + 16, by + 3, why ? FAINT : GOLD); if (N === NIGHTS.one && !why) T(g, open ? 'v' : '›', x + w - 16, by + 3, FAINT, 'right'); let ly = by + 14; for (const [l, c] of P) for (const s of l){ T(g, s, x + 16, ly, why && c !== FAINT ? FAINT : c); ly += 10; }
    h.hits.push({x: x + 8, y: by - 2, w: w - 16, h: bh, fn: why ? () => { h.note = {text: why, t: 0}; } : fn, tip}); }}; }
/* two lines about a squad or a dungeon: a tap (where there is one) names it */
function pair(h, g, x, w, a, b, col, tip, fn, on){ const A = wrap(a, w - 40), C = wrap(b, w - 40), n = (A.length + C.length)*10, bh = Math.max(n + 6, fn ? h.thumb(0) + 2 : 0), top = Math.floor((bh - n)/2) - 2;
  return {h: bh + 3, row: true, draw: by => { g.fillStyle = on ? '#2e4a2a' : '#252a32'; g.fillRect(x + 14, by - 2, w - 28, bh); g.fillStyle = col; g.fillRect(x + 14, by - 2, 2, bh); A.forEach((l, i) => T(g, l, x + 20, by + top + i*10, fn ? GOLD : CREAM)); C.forEach((l, i) => T(g, l, x + 20, by + top + (A.length + i)*10, col));
    if (fn) h.hits.push({x: x + 14, y: by - 2, w: w - 28, h: bh, fn, tip}); else h.tipHit(x + 14, by - 2, w - 28, bh, tip); }}; }
/* one run of the night: who, where, how it went; its card while the guild keeps it */
function runRow(h, g, x, w, r){ const hurt = r.hurt + r.grave, s = r.won ? `Cleared, ${whole(r.gold + r.purse)} gold${r.best ? `, ${r.best.name}` : ''}${hurt ? `, ${hurt} hurt` : ''}` : `Turned back${hurt ? `, ${hurt} hurt${r.grave ? `, ${r.grave === hurt ? (hurt === 1 ? 'badly' : 'all badly') : r.grave + ' badly'}` : ''}` : ', nobody hurt'}`;
  return pair(h, g, x, w, `${r.name}: ${r.siteName}`, s, r.won ? GREEN : RED, 'nightLast', runById(h.guild, r.card) ? () => h.open({k: 'runcard', id: r.card, prev: h.modal}) : null); }
