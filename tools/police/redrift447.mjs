// Red Rifts (sim/redrift.js; the user, 15 Dec: one in ten from Grade IV, half again to twice as hard, bigger, more monsters
// and bosses, richer, seen to be different, a few tries then ordinary again; "a surprise", "only ... the company").
//   data   the numbers as he asked them (Grade IV, one in ten, 1.5 to 2, three tries), never for a squad, a short-lived site or
//          below Grade IV, about one visit in ten over many seeds and the same visit always the same, the tip and the
//          guide's page, both new files in the offline shell; a rift's floor: more foes, its own lieutenants, the master's
//          two at its side, and its ordinary foes sharing the usual total of the place as it is (share never above 1);
//          the summary (time away) opens none and spends no try; every rift lieutenant leaves an exalted piece or better (453)
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'Red Rifts (447)', AT = 'src/sim/redrift.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const RR = await imp(AT), DG = await imp('src/sim/dungeon.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js');
  const R = RR.RED;
  if (R.grade !== 4 || R.chance !== 10 || R.k[0] !== 1.5 || R.k[1] !== 2 || R.tries !== 3) err('A Red Rift\'s numbers are not as he asked (Grade IV, one in ten, half again to twice as hard, three tries).');
  if (DG.RED_MORE !== R.more) err('The floor builder\'s RED_MORE and RED.more differ.', 'src/sim/dungeon.js');
  const g = {clock: 0, realm: {}}, site = id => ({id, grade: 5});
  let n = 0, below = 0, squad = 0, dyn = 0;
  for (let s = 1; s <= 4000; s++){ if (RR.redFor(g, site('s' + (s % 40)), s*7919, true)) n++; if (RR.redFor(g, {id: 'b' + s, grade: 3}, s, true)) below++; if (RR.redFor(g, site('q' + s), s, false)) squad++; if (RR.redFor(g, {id: 'd' + s, grade: 6, dyn: 'rift'}, s, true)) dyn++; }
  if (below) err('A Red Rift opened below Grade IV.'); if (squad) err('A Red Rift opened for a party that is not the Company.'); if (dyn) err('A Red Rift opened in a short-lived site.');
  if (n < 330 || n > 470) err(`Red Rifts open on ${(n/40).toFixed(1)}% of visits, not about one in ten.`);
  for (let s = 1; s <= 50; s++){ const a = RR.redFor(g, site('z'), s, true), b = RR.redFor(g, site('z'), s, true); if (JSON.stringify(a) !== JSON.stringify(b)) { err('The same visit does not always meet the same rift.'); break; }
    if (a && (a.k < R.k[0] || a.k > R.k[1])) { err(`A rift rolled ${a.k}, outside half again to twice.`); break; } }
  // tries: three runs in all, then ordinary again
  const g2 = {clock: 0, realm: {feed: []}}, st = {id: 'w', grade: 6}; let seed = 1; while (!RR.redFor(g2, st, seed, true)) seed++;
  for (let t = 1; t <= R.tries; t++){ const red = RR.redFor(g2, st, t === 1 ? seed : seed + t*100003, true); if (!red || red.run !== t) { err(`The rift's try ${t} of ${R.tries} did not come round.`); break; }
    RR.redAfter(g2, {red, site: st.id, name: 'W', result: {won: t === 1}}); }
  if (RR.redAt(g2, st)) err('A Red Rift stayed open after its three tries.');
  // the tip and the guide's page, the shell
  const T = TIP.tipOf('redRift'); if (!T || !T.how || !T.forWhat) err('The tip redRift has no HOW or no FOR WHAT.', 'src/view/tips.js');
  const P = HB.HANDBOOK.find(p => p.id === 'dungeonkinds'); if (!P) err('No guide page for dungeon sizes and kinds.', 'src/view/handbook.js');
  const SW = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8'); for (const f of [AT, 'src/view/redrift.js']) if (!SW.includes(`'${f}'`)) err(`${f} is not in the offline shell.`, 'sw.js');
  // a rift's floors
  for (const grand of [0, 1, 2]){ const base = {gen: 99, grade: 5, floors: 3, sprawl: true, grand, lts: ['gravecaller', 'sentinel'], final: 'warden'};
    const red = RR.redOpts(Object.assign({}, base), {k: 1.7, run: 1, tries: 3, known: false});
    for (let f = 0; f < 3; f++){ const U = DG.generateFloor(4242 + grand, f, base), D = DG.generateFloor(4242 + grand, f, red), lts = D.foes.filter(q => q.redLt).length;
      if (D.foes.length <= U.foes.length) err(`A rift's floor ${f + 1} (grand ${grand}) holds no more foes than the place's own.`, 'src/sim/dungeon.js');
      if (lts !== (f < 2 ? 1 : 2)) err(`A rift's floor ${f + 1} (grand ${grand}) has ${lts} of the rift's lieutenants, not ${f < 2 ? 1 : 2}.`, 'src/sim/dungeon.js');
      if (!(D.share > 0 && D.share <= 1)) err(`A rift's floor ${f + 1} (grand ${grand}) pays its ordinary foes ${D.share} of a kill, above the place's usual total.`, 'src/sim/dungeon.js'); } }
  const RS = fs.readFileSync(new URL('../../src/sim/run.js', import.meta.url), 'utf8'); if (!RS.includes("f.redLt ? [['leg', .3], ['exa', 1]]")) err('A rift lieutenant does not leave an exalted piece or better, every time (the user, 27 Dec: "Every rift lieutenant").', 'src/sim/run.js');
  if (!(R.anc && R.anc.grades.join() === '5,6' && R.anc.one >= 20 && R.anc.one <= 60)) err('A rift master\'s ancestral is not kept to Grades V and VI, or not rare (one in 20 to 60).');
  if (!/const redAnc = foe\.boss && run\.red && RED\.anc\.grades\.includes\(run\.grade\)/.test(RS)) err('The rift master\'s rare ancestral is not drawn in sim/run.js dropLoot.', 'src/sim/run.js');
  const AW = fs.readFileSync(new URL('../../src/sim/away.js', import.meta.url), 'utf8'); if (!/if \(opts\.red\) opts = Object\.assign/.test(AW)) err('The summary (time away) opens a Red Rift: what cannot be seen does not happen.', 'src/sim/away.js');
  return out; }
