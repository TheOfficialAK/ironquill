// R6 U6, the chunky berserker (signed off 22 Nov: a mix): Brynja always; of other berserkers about half, by a hash of the
// name (view/herolook.js isBrute), the same name the same answer every time; only a berserker; the rig's own family for
// it (view/rigdata.js BRUTE, FAMILY.brute, PROP.cuts.brute) broader and a row shorter, its arms and hand moved out; every
// southern axe and sword a berserker holds has its oversized twin (`_bru`, tools/art/r6weapons.py). Canary: a lookup
// that makes nobody chunky must be caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'the chunky berserker';
export function judge(isBrute, lookOf, RD, META){
  const out = [], e = (m, w) => out.push(F('error', A0, m, w || 'src/view/herolook.js isBrute'));
  if (!isBrute('Brynja') || !(lookOf('Brynja', 'berserker') || {}).brute) e('Brynja is not chunky as a berserker.');
  if ((lookOf('Brynja', 'paladin') || {}).brute) e('the chunky cut shows on a hero who is not a berserker.');
  let n = 0; for (let i = 0; i < 1000; i++){ const nm = 'Test' + i + ' Name' + (i*7919 % 1000); if (isBrute(nm) !== isBrute(nm)) e(`${nm}: the same name gave two answers.`); n += isBrute(nm) ? 1 : 0; }
  if (n < 420 || n > 580) e(`${n} of 1,000 berserker names are chunky: about half are wanted.`);
  const H = RD.FAMILY.hero, B = RD.FAMILY.brute;
  if (!B || !RD.BRUTE || !RD.PROP.cuts.brute) e('the rig has no family for the chunky berserker.', 'src/view/rigdata.js');
  else {
    if (RD.PROP.cuts.brute.length <= RD.PROP.cuts.hero.length) e('the chunky berserker is not shorter in the body than a hero.', 'src/view/rigdata.js PROP.cuts.brute');
    if (B.hand[0] !== H.hand[0] + RD.BRUTE.out || B.arm[0] !== H.arm[0] + RD.BRUTE.out) e('the chunky berserker\'s arm and hand are not moved out with his shoulders.', 'src/view/rigdata.js FAMILY.brute');
    if (RD.BRUTE.cols.filter(c => c < 0).length !== RD.BRUTE.out || RD.BRUTE.cols.filter(c => c > 0).length !== RD.BRUTE.out) e('the chunky berserker\'s spread is not even either side.', 'src/view/rigdata.js BRUTE');
  }
  const miss = Object.keys(META).filter(k => /^hw_berserker_(axe_(war|beard|dane)|sword_(long|broad|arming|estoc|falchion|sabre))_(com|unc|rar|epi|leg|anc)_[123]$/.test(k) && !META[k + '_bru']);
  if (miss.length) e(`${miss.length} berserker weapons have no oversized twin (${miss.slice(0, 3).join(', ')}).`, 'tools/art/r6weapons.py');
  return {out, n};
}
export async function data(){
  const H = await imp('src/view/herolook.js'), RD = await imp('src/view/rigdata.js'), { META } = await imp('src/gfx/atlas-meta.js');
  const r = judge(H.isBrute, H.lookOf, RD, META);
  return r.out.length ? r.out : [F('note', A0, `${r.n} of 1,000 berserker names chunky, Brynja always; the rig's own family and every oversized twin present.`, 'src/view/herolook.js')]; }
export async function canary(){
  const H = await imp('src/view/herolook.js'), RD = await imp('src/view/rigdata.js'), { META } = await imp('src/gfx/atlas-meta.js');
  return judge(() => false, () => ({}), RD, META).out.length ? [] : [F('error', 'canary', 'the chunky berserker: nobody chunky was not caught.', 'tools/police/brute346.mjs')]; }
