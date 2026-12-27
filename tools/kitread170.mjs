// The kit Companies carry into contracts (iq-m5-170, the equipment spec's 3B): one guild played on the long road with no
// input (tools/police/sim.mjs player), and at each contract's start the Company's kit read the way a master reads it
// (sim/run.js partyKit: offence and defence from gear, gems, perks and scars, 1.0 a hero in plain gear at the contract's
// level), by grade, against the plain starter kit of tools/gradetest.mjs. What KIT_AT in sim/run.js is set from (452).
// Usage: node tools/kitread170.mjs [days=600] [seed=4100]   (STARTER=1 prints only the starter kit's read by grade)
import { player } from './police/sim.mjs';
import { newRun, partyKit } from '../src/sim/run.js';
import { SITES, GRADES } from '../src/sim/realm.js';
const DAYS = +(process.argv[2] || 600), SEED = +(process.argv[3] || 4100);
const by = {}, add = (gr, k, gap) => { const b = by[gr] || (by[gr] = {n: 0, off: 0, def: 0, gap: 0}); b.n++; b.off += k.off; b.def += k.def; b.gap += gap; };
const st = {};
for (let gr = 1; gr <= 8; gr++){ const site = SITES.find(s => s.grade === gr && !s.dyn); let o = 0, d = 0;
  for (let s = 1; s <= 6; s++){ const run = newRun({seed: s*7919 + gr, level: site.level, grade: gr, floors: 1, party: [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}))}); const k = partyKit(run); o += k.off; d += k.def; }
  st[gr] = {off: o/6, def: d/6}; }
if (!process.env.STARTER){
  const {g, advance, M, hooks} = await player(SEED), Re = M.Re, Tr = M.Tr, G = M.G;
  hooks.delve.push(T => { const site = Re.siteById(T.site); if (!site) return; const o = Tr.contractOpts(g, site), gs = G.startOf(g, site, T.party);
    const run = newRun(Object.assign({seed: T.seed, guild: gs}, o)); const lv = run.heroes.reduce((a, h) => a + (h.lv || 1), 0) / run.heroes.length; add(site.grade, partyKit(run), lv - site.level); });
  while (Re.dayNo(g) < DAYS) advance(Re.HOUR);
}
console.log('grade  starter off/def   Company off/def (n, level gap)');
for (let gr = 1; gr <= 8; gr++){ const b = by[gr], S = st[gr];
  console.log(`  ${gr}    ${S.off.toFixed(3)} / ${S.def.toFixed(3)}     ${b ? `${(b.off/b.n).toFixed(3)} / ${(b.def/b.n).toFixed(3)}  (${b.n}, ${(b.gap/b.n).toFixed(1)})` : '-'}`); }
