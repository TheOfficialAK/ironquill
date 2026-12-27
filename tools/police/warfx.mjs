// The Ashfall War's field drawn whole (the user, 1 Dec: "the wall must be a solid, continuous line"; "any assets on the map
// should be realistically drawn"): on a dozen seeded fields,
//   runs     the palisade and the wagon line run edge to edge, a section meeting the next, broken only at a gate; Highmoor's
//            wall covers every cell of its line with a stone section, a tower or the gate
//   shadow   every kind of thing on the field and every standing piece of the dressing is drawn by a 3D model that casts a
//            shadow, the war's own wall or engine art (with theirs) or a lit sprite (gfx/depth.js), never by lines or a flat
//            fill; and the dressing's counts hold (decals, wrecks, fires)
// canary(): a run with a cell missing, and a model of only shadowless solids, must each be caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the war field drawn whole', AT = 'src/view/warfx.js';
/* the gaps in a field's runs (pure but for wallPlan): [line, x] each */
export function gapsOf(F0, plan, stones, towers){ const out = [];
  for (const L of [0, 1]){ const S = plan.segs.filter(s => s.line === L).sort((a, b) => a.a[0] - b.a[0]), G = plan.gates.filter(g => g.line === L).map(g => g.x);
    for (let i = 0; i + 1 < S.length; i++){ const b = S[i].b[0], a = S[i + 1].a[0]; if (Math.abs(a - b) > .01 && !G.some(g => g > b - 1 && g < a + 1)) out.push([L, b]); } }
  const have = new Set(stones.map(o => Math.floor(o.x)));
  for (let x = 0; x < F0.W; x++) if (!have.has(x) && Math.abs(x - F0.gateX) > 1 && !towers.some(t => Math.abs(x - t) < 1.5)) out.push([2, x]);
  return out; }
/* a model casts a shadow: some solid of it not marked shadowless */
export const casts = (MODELS, m, v = 0) => { const md = MODELS[m] && MODELS[m](v, 0); return !!md && !md.noShadow && md.solids.some(q => q && !q.noShadow); };
export async function check(){
  const out = [], WF = await imp('src/sim/warfield.js'), WW = await imp('src/view/warwalls.js'), FX = await imp('src/view/warfx.js'), PA = await imp('src/view/propart.js');
  for (let s = 0; s < 12; s++){ const F0 = WF.buildWarField(1000 + s*7919, {season: s % 3 ? 'summer' : 'winter'}), D = FX.dressing(F0);
    const towers = F0.props.filter(p => (p.k === 'tower' || p.k === 'gatehouse') && p.y > F0.wall).map(p => p.x - .5);
    for (const [L, x] of gapsOf(F0, WW.wallPlan(F0), D.wall, towers).slice(0, 3)) out.push(F('error', NAME, `field ${s}: ${['the palisade', 'the wagon line', "Highmoor's wall"][L]} broken at x ${Math.round(x)} with no gate there.`, AT));
    for (const k of new Set(F0.props.map(p => p.k))) if (!FX.FIELD_ART[k]) out.push(F('error', NAME, `the field's "${k}" has no drawing of its own (FIELD_ART).`, AT));
    if (D.decals.length < 600 || D.wrecks.length < 30 || D.fires.length < 10) out.push(F('error', NAME, `field ${s}: dressed thinly (${D.decals.length} marks, ${D.wrecks.length} wrecks, ${D.fires.length} fires).`, AT)); }
  const models = new Set([...Object.values(FX.FIELD_ART).filter(m => !['wall', 'engine', 'sprite'].includes(m)), 'citywall', 'citygate', 'wagon', 'charbones', 'gatewreck', 'tent', 'bigtent', 'barrelstack', 'cratestack', 'drystone', 'chevaux']);
  for (const m of models) if (!casts(PA.MODELS, m)) out.push(F('error', NAME, `the field's model "${m}" casts no shadow.`, AT));
  return out; }
export function canary(){ const F0 = {W: 10, gateX: 5}, plan = {segs: [{line: 0, a: [0, 0], b: [2, 0]}, {line: 0, a: [3, 0], b: [5, 0]}], gates: []};
  const stones = [0, 1, 2, 3, 7, 9].map(x => ({x: x + .5}));
  const g = gapsOf(F0, plan, stones, []), M = {flat: () => ({solids: [{noShadow: true}]})};
  return g.some(([L]) => L === 0) && g.some(([L]) => L === 2) && !casts(M, 'flat'); }
