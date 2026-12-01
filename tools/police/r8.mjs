// R8, the north's epics and elder beasts (M6.12 to M6.14), checked part by part as each lands.
//   N6  each northern epic about doubled to the design's size on every way through it (stages, deep floors, havens); a
//       stage on one way names a choice that offers it; an epic begun before they grew keeps its stage by its id; the
//       talk for the new stages; a master's second fight under its own name
//   N7  the Starfall and Beyond the Hoarfast built: offered only after a great star (the Starfall) and in Deepwinter (the
//       Hoarfast), their trailheads known, a master at the end, the talk and the handbook page
// The canaries: a stage on a way no choice offers (canary()); the Starfall offered with no great star (canaryStar()).
// Run on its own: node tools/police/r8.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const at = 'src/sim/epic.js';
/* the design's sizes (docs/designs/north-design.html section 6): stages, deep floors, havens, each within about a tenth */
export const N6_SIZE = {karrow: [18, 18, 4], bell: [16, 0, 0], greenway: [17, 10, 0], caravan: [15, 9, 0]};
const wayStages = (P, chose) => P.stages.filter(S => !S.way || chose[S.way[0]] === S.way[1]);
const waysOf = P => { const C = P.stages.filter(S => S.choice); if (!C.length) return [{}]; return C[0].choice.opts.map(o => ({[C[0].id]: o[1]})); };
export function wayFaults(EPICS){ const out = [], bad = what => out.push(F('error', 'epics', what, at));
  for (const [id, P] of Object.entries(EPICS)) for (const S of P.stages) if (S.way){ const C = P.stages.find(q => q.id === S.way[0]);
    if (!C || !C.choice || !C.choice.opts.some(o => o[1] === S.way[1])) bad(`${P.name}: ${S.name} is on a way no choice offers.`); }
  return out; }
export async function data(){ await imp('src/sim/guild.js'); const EP = await imp(at), TB = await imp('src/sim/talkbank.js'), out = wayFaults(EP.EPICS), bad = (what, where) => out.push(F('error', 'epics', what, where || at));
  for (const [id, [st, fl, hv]] of Object.entries(N6_SIZE)){ const P = EP.EPICS[id];
    for (const ch of waysOf(P)){ const L = wayStages(P, ch), n = L.length, f = L.reduce((a, S) => a + (S.k === 'deep' || S.k === 'master' ? S.floors || 1 : 0), 0), h = L.filter(S => S.k === 'haven').length, w = JSON.stringify(ch);
      if (Math.abs(n - st) > Math.ceil(st*.12)) bad(`${P.name} ${w}: ${n} stages, the design ${st}.`);
      if (fl && Math.abs(f - fl) > Math.ceil(fl*.12)) bad(`${P.name} ${w}: ${f} deep floors, the design ${fl}.`);
      if (hv && h < hv) bad(`${P.name} ${w}: ${h} havens, the design ${hv}.`);
      if (L.filter(S => S.k === 'master').length < 2) bad(`${P.name} ${w}: its master fights in one phase only.`); } }
  // an epic begun before they grew: its place kept by its stage's id
  for (const [id, old] of [['karrow', 'drowned'], ['bell', 'ridge'], ['greenway', 'larkspire'], ['caravan', 'wind']]){
    const g = {realm: {epics: {on: {id, si: {karrow: 6, bell: 6, greenway: 4, caravan: 6}[id], haven: 1, remember: {[{karrow: 6, bell: 6, greenway: 4, caravan: 6}[id]]: 2}}}}};
    const O = EP.epicOn(g), S = EP.EPICS[id].stages[O.si];
    if (!S || S.id !== old) bad(`${EP.EPICS[id].name}: an epic begun before it grew lands on ${S ? S.id : 'nothing'}, not ${old}.`);
    if (!O.remember[O.si]) bad(`${EP.EPICS[id].name}: an epic begun before it grew loses the master's memory of the Company.`); }
  if (!TB.TOPICS.some(t => t.id === 'epic_grown')) bad('no talk for the northern epics\' new stages.', 'src/sim/talkbank.js');
  return out; }
export async function starFaults(open, g0){ const out = [], bad = what => out.push(F('error', 'epics', what, at)), NP = await imp('src/sim/northplaces.js');
  const g = JSON.parse(JSON.stringify(g0)); g.realm.rank = 'S';
  let none = null, some = null; for (let s = 1; s < 400 && (none == null || some == null); s++){ g.realm.seed = s; const d = Math.floor((g.clock || 0)/(20*60*60)) + 1; if (NP.greatStarSince(g, d, 28) == null){ if (none == null) none = s; } else if (some == null) some = s; }
  g.realm.seed = none; if (open(g, 'starfall')) bad('The Starfall is offered with no great star fallen.');
  g.realm.seed = some; if (!open(g, 'starfall')) bad('The Starfall is not offered after a great star.');
  return out; }
export async function n7(){ await imp('src/sim/guild.js'); const EP = await imp(at), G = await imp('src/sim/guild.js'), W = await imp('src/sim/world.js'), TB = await imp('src/sim/talkbank.js'), HB = await imp('src/view/handbook.js'), out = [], bad = (what, where) => out.push(F('error', 'epics', what, where || at));
  for (const id of ['starfall', 'hoarfast']){ const P = EP.EPICS[id]; if (!P || !P.built){ bad(`${id} is not built.`); continue; }
    if (!(W.HIDDEN_PLACES || []).concat(W.PLACES).some(q => q.id === P.from)) bad(`${P.name}: its trailhead ${P.from} is no place.`);
    if (P.stages[P.stages.length - 1].k === 'master' || !P.stages.some(S => S.k === 'master')) bad(`${P.name}: no master, or nothing after it.`); }
  if (JSON.stringify(EP.EPICS.hoarfast.season) !== '[10]') bad('Beyond the Hoarfast is not Deepwinter only.');
  out.push(...await starFaults(EP.epicOpen, G.newGuild()));
  for (const t of ['great_star', 'epic_north']) if (!TB.TOPICS.some(q => q.id === t)) bad(`no talk ${t}.`, 'src/sim/talkbank.js');
  if (!HB.HANDBOOK.some(p => p.id === 'northepics')) bad('no handbook page for the new northern epics.', 'src/view/handbook.js');
  return out; }
export async function canaryStar(){ await imp('src/sim/guild.js'); const EP = await imp(at), G = await imp('src/sim/guild.js'); return (await starFaults((g, id) => id === 'starfall' || EP.epicOpen(g, id), G.newGuild())).length > 0; }
export async function canary(){ await imp('src/sim/guild.js'); const EP = await imp(at), E = JSON.parse(JSON.stringify({x: EP.EPICS.bell}));
  E.x.stages.find(S => S.id === 'cornice').way = ['shielings', 'nowhere']; return wayFaults(E).length > 0; }
if (import.meta.url === `file://${process.argv[1]}`) Promise.all([data(), n7(), canary(), canaryStar()]).then(([a, b, c, c2]) => { a = a.concat(b); c = c && c2; for (const x of a) console.log(x.sev, x.text); console.log(a.length, 'faults; canary caught:', c); });
