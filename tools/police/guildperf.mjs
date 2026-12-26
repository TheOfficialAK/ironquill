// how every guild has done lately (26 Dec, the user: "i want a page for guild performance as well. like a ranking board as
// before but with proper figures"; src/sim/guildperf.js, RANKINGS in src/view/raidsheet.js):
//   counted  the record holds what each guild really did, ours (the Company and every squad) and theirs the same way: the
//            dungeons cleared and the renown won in it are those that came into the guilds' own counts meanwhile
//   weeks    four weeks and no more, a gone guild dropped; small in the save
//   old      a save from before starts counting that day, with nothing made up
//   ranked   each list in the order of its own figure, places risen and slipped adding up to nothing
// Its canary: a party's clear that never reaches the record must be caught.
import { F, ROOT } from './lib.mjs';
import { player } from './sim.mjs';
const A = 'every guild\'s figures counted the same way', at = 'src/sim/guildperf.js', imp = f => import(ROOT + '/src/' + f);
export async function sim(bent = {}){ const out = [], say = m => out.push(F('error', A, m, at));
  const P = await imp('sim/guildperf.js'), Ri = await imp('sim/rivals.js'), {g, advance} = await player(4100), HOUR = 75, R = g.realm; advance(HOUR);
  const rows = () => Ri.boards(g).renown, key = r => r.you ? 'you' : r.id, mark = () => new Map(rows().map(r => [key(r), {clears: r.clears, renown: r.renown}]));
  /* an older save: no record in it */
  for (let h = 0; h < 6*24; h++) advance(HOUR); delete R.perf; P.perfOf(g);
  if (!R.perf.old || P.perfDays(g) !== 1) say('A save from before does not start counting on the day it is opened.'); for (const r of rows()){ const w = P.perfFor(g, key(r), r.renown); if (w.won || w.lost || w.best || w.up) say(`${r.name} has figures in an older save before anything was counted.`); }
  const was = mark(); for (let h = 0; h < 14*24; h++) advance(HOUR);
  if (bent.missed) for (const D of R.perf.d) for (const c of Object.values(D.r)) if (c[0]) c[0]--;
  let ours = 0, theirs = 0; for (const r of rows()){ const a = was.get(key(r)); if (!a) continue; const w = P.perfFor(g, key(r), r.renown); if (r.you) ours = w.won; else theirs += w.won;
    if (w.won !== r.clears - a.clears) say(`${r.name}: ${w.won} dungeons in the record, ${r.clears - a.clears} cleared.`); if (w.up !== Math.round(r.renown) - Math.round(a.renown)) say(`${r.name}: ${w.up} renown in the record, ${Math.round(r.renown) - Math.round(a.renown)} won.`); }
  if (!ours || !theirs) say(`Nothing to compare: ${ours} clears of ours, ${theirs} of theirs.`);
  if (bent.missed) return out;
  for (const by of ['renown', 'cleared', 'hardest']) for (const span of ['weeks', 'all']){ const L = P.ranked(g, rows(), by, span), f = r => ({renown: span === 'weeks' ? r.wk.up : r.renown, cleared: span === 'weeks' ? r.wk.won : r.clears, hardest: span === 'weeks' ? r.wk.best : r.best})[by];
    if (L.length !== rows().length || L.some((r, i) => i && f(r) > f(L[i - 1]))) say(`The list by ${by}, ${span}, is out of order.`); }
  { const L = P.ranked(g, rows(), 'renown', 'all'); if (L.every(r => r.moved != null) && L.reduce((a, r) => a + r.moved, 0)) say('The places risen and slipped do not add up.'); }
  /* four weeks on, by the other guilds alone */
  for (let h = 0; h < 30*24; h++){ g.clock += HOUR; Ri.rivalsHour(g); }
  const first = Math.min(...R.perf.d.map(D => D.n)); if (R.perf.d.length !== P.PERF.days || P.perfDays(g) !== P.PERF.days || first !== P.perfFrom(g)) say(`The record keeps ${R.perf.d.length} days from ${first}: four weeks were wanted.`);
  const kb = JSON.stringify(R.perf).length/1024; if (kb > 48) say(`The record takes ${kb.toFixed(0)} KB of the save.`);
  return out; }
export const canary = async () => (await sim({missed: true})).some(e => /in the record/.test(JSON.stringify(e))) ? null : 'A clear that never reached the record went unseen.';
if (process.argv[1] && process.argv[1].endsWith('guildperf.mjs')){ for (const f of await sim()) console.log(JSON.stringify(f)); console.log('canary:', await canary() || 'caught'); }
