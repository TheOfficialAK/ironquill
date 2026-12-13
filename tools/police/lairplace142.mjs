// The lair at the end of the way, and dungeon walls built (iq-m5-142; the user's points 4 and 11, 7 Nov). Three layers:
//   world every grade's floors as contracts build them (grand floors, a Company of six): the floor's end (the lair, or
//         the guardian's stair room above it) never a gateway to another room, no loop through it, no room deeper than its
//         door by the walk from the way in; on the lair's floor a barrier on the way stands at its door when it can
//   live  contracts played at a spread of grades: the party never passes the end (stands in it or by its door), walks
//         away and comes back for it once it turns to it
//   data  the built walls: every dungeon look has its style or its rock, every style a ramp of five, the fixtures spaced
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));

export async function world(o){
  const out = [], L = await imp('tools/lairplace142.mjs'), RL = await imp('src/sim/realm.js'), TR = await imp('src/sim/trip.js'), D = await imp('src/sim/dungeon.js'), Z = await imp('src/sim/puzzles.js');
  let n = 0, bad = 0, deep = 0;
  for (const site of L.sites([1, 2, 3, 4, 5, 6, 7, 8], (o && o.quick) ? 1 : 2)) for (const big of [0, 2]) for (let s = 0; s < ((o && o.quick) ? 2 : 3); s++){
    const G = RL.GRADES[site.grade], grand = TR.grandOf(site), bg = big ? TR.bigOf(site, 6) : 0, NF = G.floors + (bg >= 2 ? 1 : 0) + (TR.GRAND_FLOOR(site) ? 1 : 0); if (big && !bg) continue;
    for (let f = 0; f < NF; f++){ const d = D.generateFloor(4200 + s*71 + site.grade*13, f, {floors: NF, grade: site.grade, final: G.final, lts: [], sprawl: true, grand, big: bg, where: Z.placeWhere(site)}), E = L.endFacts(d), where = `${site.name} (grade ${site.grade}, floor ${f + 1}${bg ? ', six' : ''})`; n++;
      if (E.gateway){ bad++; out.push(F('error', 'lair', `${where}: the ${d.lastFloor ? 'lair' : 'guardian\'s stair room'} lets the way through it to other rooms.`, 'src/sim/dungeon.js')); }
      if (E.loop){ bad++; out.push(F('error', 'lair', `${where}: a loop runs through the floor's end.`, 'src/sim/dungeon.js')); }
      if (E.deeper > 1){ deep++; out.push(F('warn', 'lair', `${where}: ${E.deeper} rooms lie deeper than the ${d.lastFloor ? 'lair' : 'stair room'}'s door.`, 'src/sim/dungeon.js')); } } }
  out.push(F('info', 'lair', `Floors built: ${n}; the end a gateway or on a loop ${bad}; rooms beyond it ${deep}.`, 'src/sim/dungeon.js'));
  return out;
}
export async function live(o){
  const out = [], L = await imp('tools/lairplace142.mjs'), log = console.log; let S; console.log = () => {};
  try { S = await L.livePass((o && o.grades) || [2, 5, 8], (o && o.n) || 1, 1); } finally { console.log = log; }
  if (S.passed) out.push(F('error', 'lair', `The party passed the floor's end and came back for it on ${S.passed} of ${S.floors} floors (${S.lair.passed} lairs, ${S.stair.passed} stair rooms): walked back ${(S.backPassed/S.passed).toFixed(0)} paces on average.`, 'src/sim/run.js'));
  out.push(F('info', 'lair', `Contracts played: ${S.runs}; floors turned to their end: ${S.floors}; the end passed first: ${S.passed}; sent to a won key's vault first: ${S.keyErrand || 0}.`, 'src/sim/run.js'));
  return out;
}
export async function data(){
  const out = [], W = await imp('src/view/wallart.js'), ST = await imp('src/sim/settings.js'), RL = await imp('src/sim/realm.js'), Z = await imp('src/sim/puzzles.js'), at = 'src/view/wallart.js';
  for (const [k, S] of Object.entries(W.STYLES)){ if (!S.ramp || S.ramp.length !== 5) out.push(F('error', 'walls', `The ${k} walls want a ramp of five tones.`, at));
    if (S.ramp && S.ramp.some(h => /^#0{6}$/i.test(h))) out.push(F('error', 'walls', `The ${k} walls use pure black.`, at)); }
  // every site's look: a built style, or the natural rock (a barrow, a cave, a den)
  const sites = RL.SITES.filter(s => !s.dyn); for (const s of sites){ const w = Z.placeWhere(s), set = ST.SETTINGS[w.set], st = W.wallStyle(w, set && set.walls);
    if (!st && !['barrow', 'cave', 'den'].includes(w.kind)) out.push(F('error', 'walls', `${s.name}: its walls have no built look.`, at));
    if (st && !W.STYLES[st]) out.push(F('error', 'walls', `${s.name}: its walls' look "${st}" is not drawn.`, at)); }
  // the fixtures spaced: never two within two blocks (a mine's timber sets every other block), never beside the floor's dressing
  for (const k of Object.keys(W.STYLES)){ const G = W.STYLES[k].gap || 2, got = [];
    for (let r = 0; r < 60; r++) for (let c = 0; c < 60; c++){ const f = W.fixtureAt(k, c, r, true, true, (x, y) => x === 30 && y === 30); if (f) got.push([c, r, f.k]); }
    for (const [c, r] of got) if (Math.abs(c - 30) <= 1 && Math.abs(r - 30) <= 1) out.push(F('error', 'walls', `The ${k} walls put a fixture beside the floor's own dressing.`, at));
    for (let i = 0; i < got.length; i++) for (let j = i + 1; j < got.length; j++){ const [a, b] = [got[i], got[j]]; if (Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) <= G){ out.push(F('error', 'walls', `The ${k} walls put two fixtures side by side (${a[2]} and ${b[2]}).`, at)); i = got.length; break; } } }
  for (const k of ['cave', 'den']) if (!W.caveRock({kind: k, terrain: 'hills'})) out.push(F('error', 'walls', `A ${k} has no rock to its walls.`, at));
  return out;
}

if (import.meta.url === 'file://' + process.argv[1]){
  const Ls = process.argv[2] || 'data,world'; for (const k of Ls.split(',')){ const r = await ({data, world, live})[k]({quick: true}); for (const f of r) console.log(k, f.sev, f.text); }
}
