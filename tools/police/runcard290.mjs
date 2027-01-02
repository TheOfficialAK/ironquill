// Checks for the run cards (iq-m5-290; the user, 14 Nov: "will we see a summary of the run at least like how we do for a
// normal company run"): a squad's contract, a lent hero's day and a Party Finder run, each written as a record when it is
// settled (src/sim/runcards.js) and drawn on its card (src/view/runcardsheet.js, its words src/view/runcardwords.js).
//   data   the tips with a HOW and a page, the handbook's lines and feature, the table of sheets' row, the hud's openings
//          (the feed's line, the hero page, Since you left), the Muster board's LAST RUNS, the offline shell, the trim
//   sim    a played guild: squad contracts and Party Finder runs write records, and a lent hero's day (lent by hand) does;
//          each record's card reads whole (no NaN, undefined, null, Infinity, raw decimals, "..." or an unfilled mark), its
//          feed line opens it; the record stays bounded as written and when a save is trimmed (src/sim/trim.js)
//   sim    determinism: a guild played with the records written ends the same as one played with none written (the
//          realm feed aside: a squad's contract with no line naming it gains one that opens its card)
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
import { player } from './sim.mjs';
import { setupFail } from './honest.mjs';
const imp = f => import(path.join(ROOT, f));
const AT = 'src/sim/runcards.js';
/* a value written with its keys in order (two guilds may build an object's keys in a different order and still be the same) */
const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}' : JSON.stringify(v);
const BAD = /\bNaN\b|\bundefined\b|\bnull\b|Infinity|\[object|\.\.\.|…|\d\.\d{2,}|\+-|-0\b|«|\{\w+\}/;

export async function data(){
  const out = [], add = (t, w, fix) => out.push(F('error', 'runcard', t, w || AT, fix)), RC = await imp(AT);
  for (const [k, t] of Object.entries(RC.RUN_TIPS)) for (const p of ['title', 'what', 'forWhat', 'how', 'page']) if (!t[p]) add(`the tip ${k} has no ${p}`);
  if (!/addTips\(RUN_TIPS\)/.test(read('src/view/tips.js'))) add('the run cards\' tips are not in the glossary', 'src/view/tips.js');
  try { const H = await imp('src/view/handbook.js'), page = id => (H.HANDBOOK || []).find(p => p.id === id) || {};
    if (!H.FEATURES['run cards']) add('no handbook feature for the run cards', 'src/view/handbook.js');
    if (!/LAST RUNS/.test(page('muster').where || '')) add('the Muster board\'s page does not say LAST RUNS', 'src/view/handbook.js');
    if (!/LAST RUN/.test(page('finder').where || '')) add('the Party Finder\'s page does not say LAST RUN', 'src/view/handbook.js');
    if (!/card/.test(page('beyond').what || '')) add('the page on what happens beyond the dungeon does not say the runs leave a card', 'src/view/handbook.js'); } catch (e) { add('the handbook did not load: ' + e.message, 'src/view/handbook.js'); }
  const S = await imp('src/view/sheets.js'); if (!S.SHEETS.runcard) add('the run card has no row in the table of sheets', 'src/view/sheets.js');
  else for (const f of ['feed', 'muster', 'ghero', 'awaysquads']) if (!S.SHEETS.runcard.from.includes(f)) add(`the table of sheets does not say ${f} opens the run card`, 'src/view/sheets.js');
  const hud = read('src/view/hud.js'), mu = read('src/view/mustersheet.js'), sw = read('sw.js'), main = read('src/main.js'), tr = read('src/sim/trim.js');
  if (!/f\.card != null/.test(hud)) add('a feed line about a run does not open its card', 'src/view/hud.js');
  if (!/k: 'runcard', hero: n/.test(hud)) add('the hero page has no LAST RUN', 'src/view/hud.js');
  if (!/k: 'runcard'/.test(read('src/view/awaypage.js'))) add('Since you left does not gather the runs', 'src/view/awaypage.js');
  if (!/runsSince\(guild, C\.runs0\)/.test(main)) add('time away does not keep the runs it settled', 'src/main.js');
  if (!/k: 'runcard', squad: q\.id/.test(mu)) add('the Muster board has no LAST RUNS', 'src/view/mustersheet.js');
  if (!/pruneRuns\(g\)/.test(tr)) add('the trim does not bound the run cards', 'src/sim/trim.js');
  for (const f of ['src/sim/runcards.js', 'src/view/runcardsheet.js', 'src/view/runcardwords.js']) if (!sw.includes(`'${f}'`)) add(`${f} is not in the offline shell`, 'sw.js');
  return out;
}

/* a played guild: records of each kind, their cards whole, their feed lines, the bound */
export async function sim({days = 60, seed = 4100} = {}){
  const out = [], add = (t, w, fix) => out.push(F('error', 'runcard', t, w || AT, fix));
  const RC = await imp(AT), W = await imp('src/view/runcardwords.js'), L = await imp('src/sim/loans.js'), TR = await imp('src/sim/trim.js');
  const {g, advance, M} = await player(seed), { HOUR } = M.Re, kinds = {}; let tagged = 0, made = 0, n0 = 0, lent = false;
  const look = () => { const S = g.realm.runs; if (!S) return; for (let id = n0 + 1; id <= S.n; id++){ made++; if (g.realm.feed.some(f => f.card === id)) tagged++; } n0 = S.n;
    for (const r of S.list){ kinds[r.kind] = (kinds[r.kind] || 0) + 1;
      for (const ln of W.cardWords(g, r)) if (BAD.test(ln.text)) add(`a ${r.kind} card's line reads badly: "${ln.text.replace(/[A-Z][a-z]+/g, 'X').slice(0, 60)}"`, 'src/view/runcardwords.js');
      if (BAD.test(W.lastRunLine(g, r))) add(`a ${r.kind} run's short line reads badly`, 'src/view/runcardwords.js'); }
    const per = new Map(); for (const r of S.list){ const k = r.kind === 'squad' ? 'sq' + r.squad : 'h' + r.who[0].n; per.set(k, (per.get(k) || 0) + 1); }
    if (S.list.length > RC.RUNCARD.max || [...per.values()].some(v => v > RC.RUNCARD.per)) add(`the run cards grew past their bound (${S.list.length} kept)`); };
  for (let h = 0; h < days*24; h++){ advance(HOUR);
    // a lent day by hand once the guild has heroes to lend (the requests to lend are rare since the Party Finder)
    if (!lent && h > 10*24 && L.lendable(g).length){ const riv = ((g.realm.rivals || {}).list || []).find(z => z.alive), site = M.Re.SITES.find(s => s.grade === 1 && !s.dyn);
      if (riv && site && L.startLoan(g, {from: riv.id, guild: riv.name, col: '#7a1e1a', site: site.id, gold: 120})) lent = true; }
    if (h % 24 === 23) look(); }
  look();
  if (!lent) out.push(setupFail('runcard', 'no hero could be lent in the played guild', AT));
  for (const k of ['squad', 'loan', 'finder']) if (!kinds[k]) out.push(k === 'finder' ? F('warn', 'runcard', `no Party Finder run settled in ${days} days of seed ${seed}`, AT) : setupFail('runcard', `no ${k} record in ${days} days of seed ${seed}`, AT));
  if (made && tagged < made) add(`${made - tagged} of ${made} runs had no feed line to open their card`, 'src/sim/squads.js');
  // a record from before this build: none kept, said so
  { const G0 = {realm: {feed: []}, heroes: {}, squads: {list: []}}; if (RC.runsOfSquad(G0, 1).length || RC.runById(G0, 3)) add('a guild with no records reads one'); if (W.lastRunLine(G0, null) !== 'no record kept') add('a run before this build does not say no record was kept', 'src/view/runcardwords.js'); }
  // the bound under the trim: a save stuffed with records comes back within it
  { const G1 = JSON.parse(JSON.stringify(g)), S = RC.fixRuns(G1); const base = S.list[0] || {kind: 'squad', squad: 1, who: [{n: 'X'}]};
    for (let i = 0; i < 300; i++) S.list.push(Object.assign({}, base, {id: ++S.n, squad: i % 7, kind: i % 3 ? 'squad' : 'finder', who: [{n: 'H' + (i % 11)}]}));
    TR.trimSave(G1); if (S.list.length > RC.RUNCARD.max) add(`a trimmed save keeps ${S.list.length} run cards, past ${RC.RUNCARD.max}`, 'src/sim/trim.js'); }
  return out;
}

/* the records change nothing the sim decides: a guild with them written and one with none end the same */
export async function determinism({days = 30, seed = 6100} = {}){
  const out = [], RC = await imp(AT);
  // each guild from the same random stream and clock (the harness draws a new guild's names from Math.random, and a check
  // runs on one seeded stream: the second guild would otherwise start further down it)
  const RN = await imp('src/sim/rng.js');
  const play = async off => { const MR = Math.random, DN = Date.now; RC.RUNCARD.off = off; Math.random = RN.rng(RN.hashSeed('runcard290', seed)); let t = 1.79e12; Date.now = () => (t += 1000);
    try { const {g, advance, M} = await player(seed); for (let h = 0; h < days*24; h++) advance(M.Re.HOUR); return g; } finally { RC.RUNCARD.off = false; Math.random = MR; Date.now = DN; } };
  const a = await play(false), b = await play(true);
  const sig = g => { const c = JSON.parse(JSON.stringify(g, (k, v) => typeof v === 'number' && v > 1e12 ? 0 : v)); delete c.realm.runs; delete c.realm.feed; return canon(c); };      /* (the wall-clock stamps aside) */
  if (!(a.realm.runs && a.realm.runs.n)) out.push(setupFail('runcard', `no run settled in ${days} days of seed ${seed}`, AT));
  if (sig(a) !== sig(b)) out.push(F('error', 'runcard', 'a guild with the run cards written ends differently from one with none: the record changed the sim', AT));
  return out;
}
