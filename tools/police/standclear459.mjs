// Nobody hidden behind trees where they stand and fight (src/view/standclear.js; 29 Dec 2026, a road fight in the snow with
// pines in front of nearly everybody): every road fight is played in every kind of country, on ground of its own, and for
// every person at every half second it is asked whether a tall tree lies over them. Close to the middle nobody ever is, over
// a whole scene hardly anybody, and what may be walked stays as the scene settled it. The same for the great beasts' fields.
// Canary: the trees left where they grew.
import { F } from './lib.mjs';
import { scene } from './staging459.mjs';
import { hasArt } from '../../src/view/propart.js';
const imp = p => import(new URL('../../' + p, import.meta.url)), AREA = 'nobody hidden behind trees', AT = 'src/view/standclear.js';
const CASES = {ambush: 'any', wolves: 'ok', bear: -1, highwayman: 'any', rivalblock: 1, deserters: 1, toll: 'fight', banditcamp: 'ok', wreck: 'any', hurtknight: 1, poachers: 'fight', waylay: 'ambush', escort: 1};
const LANDS = [['peaks', 'frostspine'], ['farm', 'vellmarch'], ['ash', 'cinder'], ['marsh', 'gloamfen'], ['forest', 'deepweald'], ['hills', 'vellmarch']];
export const LIMIT = {scene: .2, land: .07, near: 6, field: 18};      /* (field: a hunt's fight; whoever runs off into the wood round it is among trees) of people's time in a scene, over a country's scenes, and the cells round the middle where it is never */
async function mods(){ return {R: await imp('src/sim/run.js'), S: await imp('src/sim/scene.js'), G: await imp('src/sim/staging.js'), C: await imp('src/view/standclear.js'), B: await imp('src/sim/beastdata.js')}; }
/* a scene played once: who stood where, and how much of their time behind a tree once the woods stand back */
export function hidden(M, o){ const tr = M.G.trodden(), at = [], Q = M.R.sceneSteps(o, run => { tr.each(run); if (run.tick % 10 === 0) for (const L of [run.heroes, run.foes, run.npcs]) for (const u of L) if (u.alive !== false && !u.hidden) at.push([u.x, u.y]); }); Q.step(Infinity);
  const d = M.R.newScene(o).d, was = d.block.slice(), n = d.props.length + d.objs.length; M.C.standClear(d, o.stage ? tr.list() : null);
  const T = [...d.props, ...d.objs].filter(p => M.C.isTall(p.type)), m = d.spots.mid; const on = o.id === 'beasthunt' ? at.filter(([x, y]) => Math.hypot(x - m[0], y - m[1]) < LIMIT.field) : at; let h = 0, near = 0; for (const [x, y] of on) if (T.some(t => M.C.hides(t, x, y))){ h++; if (Math.hypot(x - m[0], y - m[1]) < LIMIT.near) near++; }
  return {k: on.length ? h/on.length : 0, near, trees: T.length, same: d.block.every((b, i) => b === was[i]) && d.props.length + d.objs.length === n}; }
/* what is drawn as a model has one (a low thing left among them stopped the whole scene being drawn, 29 Dec) */
export const undrawn = d => [...new Set([...d.objs, ...d.low || []].filter(p => !hasArt(p.type)).map(p => p.type))].map(t => `"${t}" has no model to be drawn as.`);
export async function check(o = {}){ const M = await mods(), out = []; let trees = 0; const e = m => out.push(F('error', AREA, m, AT)), by = {}; let n = 0;
  Object.keys(CASES).forEach((id, a) => LANDS.forEach((L, b) => { if (o.few ? (a + b) % 6 : (a + b) % 2) return; n++; const q = scene(M, id, 6133*n + 17, CASES[id], 4 + n % 3); q.land = {terrain: L[0], region: L[1]}; const S = M.G.stagesFor(q, q.map, []); if (S.length && n % 4) q.stage = S[n % S.length];
    const H = hidden(M, q), at = `${id} in ${L.join(', ')}${q.stage ? `, begun "${q.stage.open}" on "${q.stage.lay}"` : ''}`; (by[L.join(', ')] = by[L.join(', ')] || []).push(H.k);
    if (H.k > LIMIT.scene) e(`${at}: people are behind trees ${Math.round(H.k*100)}% of the time.`); if (H.near) e(`${at}: somebody by the middle of it is behind a tree.`); if (!H.same) e(`${at}: what may be walked changed.`); if (!H.trees) e(`${at}: no wood is left round it.`); }));
  for (const [k, v] of Object.entries(by)){ const a = v.reduce((x, y) => x + y, 0)/v.length; if (a > LIMIT.land) e(`${k}: people are behind trees ${Math.round(a*100)}% of the time over its scenes.`); }
  Object.keys(M.B.KINDS).slice(0, o.few ? 2 : 6).forEach((kind, i) => { const K = M.B.KINDS[kind], T = M.B.TIERS[K.tier], q = {seed: 7411 + i*37, id: 'beasthunt', map: K.fields[i % K.fields.length], land: {terrain: 'farm', region: K.homes[0], wx: 'clear', beast: kind}, level: T.lv, party: ['paladin', 'ranger', 'mage', 'berserker', 'cleric'].map((cls, j) => ({name: 'H' + j, cls, lv: T.lv})), luck: 0, grade: T.grade, noMatch: true, foes: [{kind: 'wb_' + kind, n: 1, at: 'set', bo: {}}].concat(M.B.retinueFoes(kind)), vars: {}};
    const H = hidden(M, q); if (H.k > LIMIT.land) e(`the ${kind} on ${q.map}: people are behind trees ${Math.round(H.k*100)}% of the time.`); n++; });
  [['woods', 'wood', 'deepweald', 'weald'], ['road', 'wood', 'deepweald', 'weald'], ['road', 'hills', 'fells', 'alpine'], ['pass', 'hills', 'fells', 'alpine'], ['woods', 'peaks', 'rimefields', 'glacier']].forEach(([map, terrain, region, flora], i) => { const q = scene(M, 'ambush', 881 + i*53, 'any', 4); delete q.stage; q.map = map; q.land = {terrain, region, flora}; const d = M.R.newScene(q).d;
    trees += d.objs.filter(p => M.C.isTall(p.type)).length; M.C.standClear(d, null); n++; for (const m of undrawn(d)) e(`${map} in the ${region}: ${m}`); });
  if (!trees) e('no scene in the woods had a tree with a model of its own to stand back.');
  return out.concat(F('info', AREA, `${n} scenes played.`)); }
export async function canary(){ const M = await mods(); M.C.STAND.on = false; const L = await check({few: true}); M.C.STAND.on = true; const out = L.some(q => q.sev === 'error') ? [] : ['trees left in front of everybody were let through']; if (!undrawn({objs: [{type: 'f_bush'}, {type: 'oak'}]}).length) out.push('a low bush left among the models was let through'); return out; }
