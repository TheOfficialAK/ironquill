// Numbers on every surface (iq-m5-215, the history audit's recommendation 7 and its prevention kind 5, signed off 11 Nov:
// "one formatter for every player number ... widen the rule to every surface (feed, chronicle, cards, tips, toasts from
// live runs) and to NaN, undefined, null, Infinity, [object, '+-' and '-0'"):
//   data    the one formatter (src/sim/numfmt.js) holds its rule (whole numbers, or one decimal under 10; commas; no
//           "-0"; a bad value reads 0 and is noted), and the older helpers (sim/items.js num and pc, sim/itemread.js
//           pctWord) give exactly what it gives
//   static  no number is grouped by hand outside it (toLocaleString in src/)
//   sim     a guild played for days as time away plays it with the formatter's fault book open: every feed line, the
//           wall, the quests, the results and the ledger's lines read by the raw-number rules; real contracts at five
//           grades: every chronicle line, every toast's piece and the result card's words
//   (cards, tips and toasts on screen: tools/uiaudit.cjs reads every line drawn through the same rules, "words:";
//   every table and tip: tools/police/language.mjs tables)
// Run on its own: node tools/police/numbers215.mjs
import { F, read, srcFiles } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
export const RAW = new Set(['long-decimal', 'raw-value', 'raw-null', 'plus-minus', 'minus-zero']);

export async function data(){
  const out = [], N = await imp('src/sim/numfmt.js'); await imp('src/sim/run.js');
  const I = await imp('src/sim/items.js'), R = await imp('src/sim/itemread.js');
  const want = [[N.num, 0, '0'], [N.num, -0, '0'], [N.num, -.04, '0'], [N.num, 1.26, '1.3'], [N.num, 9.96, '10'], [N.num, 12.4, '12'], [N.num, 1234567.4, '1,234,567'],
    [N.whole, 999.5, '1,000'], [N.whole, -0.4, '0'], [N.gold, 2500000, '2,500,000'], [N.pct, .0123, '1.2%'], [N.pct, .25, '25%'], [N.pct, -.0004, '0%'],
    [N.signed, 3, '+3'], [N.signed, -1.5, '-1.5'], [N.signed, 0, '0'], [N.spct, -.12, '-12%'], [N.num, NaN, '0'], [N.num, undefined, '0'], [N.num, Infinity, '0'], [N.whole, null, '0']];
  const book = globalThis.__IQ_NUMFAULT = []; let bad = 0;
  for (const [f, v, w] of want){ const got = f(v); if (got !== w){ bad++; out.push(F('error', 'language', `The number formatter's ${f.name}(${String(v)}) reads "${got}", not "${w}".`, 'src/sim/numfmt.js')); } }
  if (book.length !== 4) out.push(F('error', 'language', `The formatter noted ${book.length} bad values of the four it was given (NaN, undefined, Infinity, null).`, 'src/sim/numfmt.js bad'));
  globalThis.__IQ_NUMFAULT = null;
  if (N.range(.12, .18, N.pct) !== '12-18%' || N.range(3, 5) !== '3-5' || N.range(4, 4) !== '4') out.push(F('error', 'language', `A range reads "${N.range(.12, .18, N.pct)}" / "${N.range(3, 5)}".`, 'src/sim/numfmt.js range'));
  // the older helpers are the formatter
  let n = 0; for (let k = -2000; k <= 2000; k++){ const v = k*k*k/1e7; n++;
    if (I.num(v) !== N.num(v) || I.pc(v/100) !== N.pct(v/100) || R.pctWord(v/100) !== N.spct(v/100)){ out.push(F('error', 'language', `An older helper gives a number of its own for ${v}: num ${I.num(v)}/${N.num(v)}, pc ${I.pc(v/100)}/${N.pct(v/100)}, pctWord ${R.pctWord(v/100)}/${N.spct(v/100)}.`, 'src/sim/items.js, src/sim/itemread.js')); break; } }
  // the raw-number rules exist and catch their cases
  const L = await imp('tools/police/language.mjs'), ids = new Set(L.WORD_RULES.map(r => r.id));
  for (const id of RAW) if (!ids.has(id)) out.push(F('error', 'language', `The language engine has no "${id}" rule.`, 'tools/police/language.mjs WORD_RULES'));
  for (const [s, id] of [['+-95 gold', 'plus-minus'], ['-0 gold', 'minus-zero'], ['NaN renown', 'raw-value'], ['for undefined', 'raw-value'], ['null gold', 'raw-null'], ['[object Object]', 'raw-value'], ['+0.029947372828 power', 'long-decimal'], ['Infinity days', 'raw-value']])
    if (!L.wordFaults(s, RAW).some(r => r.id === id)) out.push(F('error', 'language', `The rule "${id}" does not catch "${s}".`, 'tools/police/language.mjs'));
  for (const s of ['iq-m5-014', '12-0 at the Lists', '-0.5 a second', '+12-18%', '1,234,567 gold', '3.2%'])
    if (L.wordFaults(s, RAW).length) out.push(F('error', 'language', `A raw-number rule catches the plain "${s}".`, 'tools/police/language.mjs'));
  out.push(F('info', 'language', `One formatter: ${want.length} cases, ${n} values through the older helpers, ${RAW.size} raw-number rules, ${bad} wrong.`, 'src/sim/numfmt.js'));
  return out; }

export async function statics(){
  const out = [];
  for (const f of srcFiles()){ if (f === 'src/sim/numfmt.js') continue; const L = read(f).split('\n');
    L.forEach((l, i) => { const c = l.indexOf('//'), code = c >= 0 && !/['"`][^'"`]*\/\//.test(l.slice(0, c)) ? l.slice(0, c) : l;
      if (/\.toLocaleString\(/.test(code)) out.push(F('error', 'language', 'A number is grouped by hand (toLocaleString): every player number goes through the one formatter.', `${f}:${i + 1}`, 'sim/numfmt.js whole, gold, num or pct.')); }); }
  return out; }

/* every string in a value */
const strings = (v, out = [], d = 0, seen = new Set()) => { if (d > 14 || v == null) return out; if (typeof v === 'string') out.push(v); else if (typeof v === 'object' && !seen.has(v)){ seen.add(v); if (Array.isArray(v)) v.forEach(x => strings(x, out, d + 1, seen)); else for (const x of Object.values(v)) strings(x, out, d + 1, seen); } return out; };

export async function sim(o = {}){
  const out = [], L = await imp('tools/police/language.mjs'), G = await imp('src/sim/guildname.js'), seen = new Set(); let lines = 0;
  const book = globalThis.__IQ_NUMFAULT = [];
  const read1 = (s, where) => { lines++; const t = G.fillGuild(String(s), G.DEFAULT_NAME); for (const R of L.wordFaults(t, RAW)){ const k = R.id + t; if (seen.has(k) || seen.size > 60) continue; seen.add(k); out.push(F('error', 'language', `${where}: a line ${R.says}: "${t.slice(0, 110)}"`, where, 'Write it through sim/numfmt.js.')); } };
  // a guild played for days: the feed, the wall, quests, results, the ledger
  { const { player } = await imp('tools/police/sim.mjs'), { HOUR } = await imp('src/sim/realm.js');
    for (const seed of o.seeds || [2150]){ const P = await player(seed); for (let h = 0; h < (o.days || 10)*24; h++) P.advance(HOUR);
      const g = P.g, R = g.realm || {};
      for (const e of R.feed || []) read1(e.text || e, 'the feed');
      for (const e of R.wall || (g.rivals && g.rivals.wall) || []) read1(e.text || e, 'the wall');
      for (const s of strings(g)) if (/\d|NaN|undefined|null|Infinity|object/.test(s) && / /.test(s)) read1(s, `the save (seed ${seed})`); } }
  // real contracts: the chronicle, every toast's piece, the result
  { const { newRun, step } = await imp('src/sim/run.js'), RO = await imp('tools/realopts.mjs'); let runs = 0;
    const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']];
    for (const [seed, grade] of o.runs || [[11, 1], [23, 2], [37, 3], [41, 5], [53, 7]]){ let run;
      try { const S = RO.gradeSites(grade), site = S[seed % S.length]; run = newRun(Object.assign(RO.realOpts(site, seed), {seed, party: LINE.map(([name, cls]) => ({name, cls, lv: Math.max(1, site.level - 2)}))})); } catch (e){ out.push(F('error', 'language', `A contract for the numbers check could not be built: ${e.message}`, 'tools/police/numbers215.mjs')); continue; }
      runs++; for (let t = 0; t < 40000 && !run.result; t++){ step(run); for (const ev of run.events || []) if (ev && (ev.drop || ev.item)) read1((ev.drop || ev.item).name || '', 'a toast'); }
      for (const l of run.log || []) read1(l.text || l, 'the chronicle');
      for (const s of strings(run.result || {})) read1(s, 'the result card'); }
    out.push(F('info', 'language', `${runs} contracts and a guild's days read for raw numbers: ${lines} lines.`, 'tools/police/numbers215.mjs')); }
  globalThis.__IQ_NUMFAULT = null;
  for (const f of book.slice(0, 8)) out.push(F('error', 'language', `The formatter was handed ${f.v} (${f.how}): a value the game should have had.`, 'src/sim/numfmt.js (the caller)'));
  if (book.length > 8) out.push(F('error', 'language', `...and ${book.length - 8} more bad values handed to the formatter.`, 'src/sim/numfmt.js'));
  return out; }

if (import.meta.url === `file://${process.argv[1]}`){ const r = [...await data(), ...await statics(), ...await sim()]; for (const f of r) console.log(`${f.sev.padEnd(5)} ${f.text}  [${f.where}]`); console.log(r.filter(f => f.sev === 'error').length ? 'FAIL' : 'ok'); }
