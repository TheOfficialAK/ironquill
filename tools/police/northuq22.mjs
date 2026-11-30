// The north's uniques and named epics (the Armoury Plan's G22): each of the twelve uniques is held to its northern
// region and, where made on one, to its own base; the five new powers (blast, rootSpell, critCrack, darkDmg, wetHeal) play
// in the fight's own hooks on a small fight laid out by hand; each of the twenty-four named epics is a northern master's
// own piece; every piece is drawn (its icon and floor sprite; a weapon in a hand, a worn piece on the body). Every name
// is used once (held for every table by tools/police/armoury353.mjs). Canary: a unique power the fight never reads.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'the north\'s uniques and named epics';
const NORTH = new Set(['fells', 'rimefields', 'deepweald', 'shatter', 'hoarfast', 'skerry']);
export const NAMED22 = ['bellhammer', 'slaterhood', 'hornkingtorc', 'icetombgreaves', 'wolfgateaxe', 'mereicemitts', 'maresbridle', 'wolfjarlmantle', 'beesmoker', 'greyroodstaff', 'oakmootbracers', 'brokenmoon',
  'claimpick', 'mattockhelm', 'assayloupe', 'glasscenser', 'houndseax', 'stonering', 'calvingshield', 'hungerbow', 'smugglerboots', 'flenserknife', 'stavefiddle', 'skaldhelm'];
function fight(){
  const ev = [], h = {id: 1, team: 0, alive: true, x: 0, y: 0, hp: 100, maxHp: 100}, b = {id: 2, team: 0, alive: true, x: 1, y: 0, hp: 40, maxHp: 100};
  const fs = [0, 1, 2].map(i => ({id: 10 + i, team: 1, alive: true, x: 2 + i, y: 0, hp: 50, maxHp: 50}));
  const run = {t: 1, fightNo: 1, dep: 1, heroes: [h, b], foes: fs, events: ev};
  const A = {fire: (who, k) => ev.push({k}), dist: (p, q) => Math.hypot(p.x - q.x, p.y - q.y), hurt: () => {}, blow: () => 10, shove: () => {}, wet: () => true, helps: q => q.kind === 'heal'};
  return {run, h, b, fs, ev, A};
}
export function plays(X, kind, v){
  const {run, h, b, fs, ev, A} = fight(); h.pwK = {[kind]: v};
  switch (kind){
    case 'blast': X.armDeal(run, h, fs[0], 'melee', 100, false, A); return fs[0].reelT > run.t && fs[2].reelT > run.t && ev.some(e => e.k === 'blast');
    case 'rootSpell': X.armDeal(run, h, fs[0], 'fire', 100, false, A); return fs[0].chillT > run.t && !(X.armDeal(run, h, fs[1], 'melee', 100, false, A), fs[1].chillT > run.t);
    case 'critCrack': X.armCrit(run, h, fs[0], false, A); if (fs[0].armCrack > run.t) return false; X.armCrit(run, h, fs[0], true, A); return fs[0].armCrack > run.t;
    case 'darkDmg': { const lit = X.armDeal(Object.assign({}, run, {scene: true}), h, fs[0], 'melee', 100, false, A).dmg; run.lad = {mod: 'lightless'}; const dark = X.armDeal(run, h, fs[1], 'melee', 100, false, A).dmg; return lit === 100 && dark === Math.round(100*(1 + v)); }
    case 'wetHeal': { b.hp = 60; X.armCast(run, h, {kind: 'heal'}, [[b, 40]], A); return b.hp > 60; }
  }
  return true;
}
export async function data(){
  const out = [], U = await imp('src/sim/uniquedata.js'), N = await imp('src/sim/renowned.js'), X = await imp('src/sim/armouryfx.js'), R = await imp('src/sim/realm.js'), C = await imp('src/sim/curios.js'), B = await imp('src/sim/bases.js'), M = (await imp('src/gfx/atlas-meta.js')).META;
  const has = re => Object.keys(M).some(n => re.test(n)); let nu = 0;
  for (const [id, Q] of Object.entries(U.UNIQUES)){ if (!NORTH.has(Q[4])) continue; nu++;
    if (Q[10] && !(B.BASES[Q[10]] && B.BASES[Q[10]].kind === Q[1])) out.push(F('error', A0, `${Q[0]} is made on ${Q[10]}, which is not a ${Q[1]}.`, 'src/sim/uniquedata.js'));
    if (!plays(X, Q[6][0], Q[6][1])) out.push(F('error', A0, `${Q[0]}'s power (${Q[6][0]}) does not do what its card says.`, 'src/sim/armouryfx.js'));
    for (const r of ['leg', 'anc']) for (const n of [`ic_u_${id}_${r}`, `lf_u_${id}_${r}`]) if (!M[n]) out.push(F('error', A0, `${Q[0]} has no ${n}.`, 'tools/art/northuq22.py'));
    if (Q[1] && !has(new RegExp(`^h[wo]_\\w+_u_${id}_leg$`))) out.push(F('error', A0, `${Q[0]} is drawn in no hand.`, 'tools/art/northuq22.py')); }
  if (nu !== 12) out.push(F('error', A0, `${nu} northern uniques, not twelve.`, 'src/sim/uniquedata.js'));
  for (const id of NAMED22){ const D = N.NAMED[id]; if (!D){ out.push(F('error', A0, `${id} is not a named epic.`, 'src/sim/renowned.js')); continue; }
    const s = R.SITES.find(x => x.id === D.site); if (!s || !s.north) out.push(F('error', A0, `${D.name}'s master is not one of the north's.`, 'src/sim/renowned.js'));
    if (N.NAMED_AT[D.site] !== id) out.push(F('error', A0, `${D.name} is not its master's own piece.`, 'src/sim/renowned.js'));
    for (const n of [`ic_n_${id}`, `lf_n_${id}`]) if (!M[n]) out.push(F('error', A0, `${D.name} has no ${n}.`, 'tools/art/northuq22.py')); }
  const perRegion = {}; for (const id of NAMED22){ const s = R.SITES.find(x => x.id === N.NAMED[id].site); if (s){ const r = C.siteRegion(s); perRegion[r] = (perRegion[r] || 0) + 1; } }
  for (const r of NORTH) if (perRegion[r] !== 4) out.push(F('error', A0, `${r} has ${perRegion[r] || 0} named epics, not four.`, 'src/sim/renowned.js'));
  if (!out.length) out.push(F('info', A0, `${nu} northern uniques each in its region on its base, their powers playing; 24 named epics, four a region, each its master's own; every piece drawn.`, 'src/sim/uniquedata.js'));
  return out; }
export async function canary(){ const X = await imp('src/sim/armouryfx.js'); return plays(X, 'blast', 0) ? [F('error', 'canary', 'the north\'s uniques: a blast with no strength was not caught.', 'tools/police/northuq22.mjs')] : []; }
