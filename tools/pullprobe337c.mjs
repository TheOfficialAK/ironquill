const R = process.cwd() + '/';
const TM = await import(R + 'tools/police/tactics.mjs'), RO = await import(R + 'tools/realopts.mjs'), RN = await import(R + 'src/sim/run.js');
const NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Ivo', 'Tam'];
const L4 = [TM.LINEUPS[0], TM.LINEUPS[1], TM.LINEUPS[3], TM.LINEUPS[7]];
const A = globalThis.__IQ_TAC = {};
const grades = (process.argv[2] || '3,5,4,6').split(',').map(Number);
for (const gr of grades) for (const [li, L] of L4.entries()){ const temper = 'Careful';
  const site = RO.gradeSites(gr)[li % 2] || RO.gradeSites(gr)[0], seed = 5200 + gr*29 + li*11 + 1;
  const o = Object.assign(RO.realOpts(site, seed, 2), {seed, party: L.map((cls, i) => ({name: NAMES[i], cls, lv: site.level})), guild: {charter: {temperament: temper, edicts: ['doors']}}});
  const run = RN.newRun(o); while (!run.result && run.t < 900) RN.step(run);
}
const r = A.ratios || []; console.log('ratios', r.length, 'over1.15', r.filter(x => x[0] >= 1.15).length, 'max', Math.max(...r.map(x => x[0])));
console.log('why', JSON.stringify(A.why)); console.log('doors', (A.doors || []).map(d => d.kind + ':' + d.ratio.toFixed(2)).join(' '));
