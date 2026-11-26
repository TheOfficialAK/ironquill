// A trophy hall that shows its trophies (iq-m5-335l; signed off 25 Nov, T1 A, T2 A, T3 A). On view/trophyplace.js and the hall
// view's placing (view/hallmap.js trophyPlacement, trophySpots), the Quarter laid out headless:
//   data  with 6, 40, 120 and 250 trophies at trophy hall tiers I to V (and a stolen one): nothing in the chest while any
//         spot that could hold it is free; no spot holding more than it can, nor two spots on one place; every trophy shown
//         once or in the chest; the aisle from the door to the grand piece clear of every case, stand, podium and the chest;
//         the finest nearest the door (of a kind, a finer trophy never further from it than a lesser one); every trophy
//         named in TROPHIES with its place; the chest drawn with the count the list gives; the tip with a HOW
// Run on its own: node tools/police/trophy335l.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/view/trophyplace.js';

/* a guild with n trophies and its trophy hall at a tier, laid out by the hall view */
export async function hallWith(tier, n, o){ o = o || {}; await imp('src/sim/guild.js');
  const Q = await imp('tools/police/quarter168.mjs'), R = await imp('src/sim/realm.js'), TS = await imp('tools/trophy335lset.mjs'), HM = await imp('src/view/hallmap.js');
  const g = await Q.quarterGuild(o.rank || 'S', 5, {heroes: 1}); g.rooms.trophy = tier; g.trophies = TS.makeTrophies(n, R);
  if (o.heroes){ const W = await imp('src/sim/wings.js'); W.fixWings(g).heroes = {start: 0, done: 1}; }
  if (o.stolen){ const t = g.trophies.shift(); g.realm.raids = g.realm.raids || {}; g.realm.raids.stolen = [{name: 'the Gilded Horn', trophy: t, until: (g.clock || 0) + 1e6}]; }
  const hm = new HM.HallMap(); hm.sync(g, new Set()); return {g, hm}; }
/* the faults in a placing: P the placing (view/trophyplace.js placeTrophies with its spots and list), L the layout, S what is drawn */
export async function judge(P, L, S){ const TP = await imp(AT), TR = await imp('src/view/trophyread.js'), bad = [];
  const free = s => (P.items.get(s.id) || []).length < s.hold, accepts = (s, t) => TP.PREF[TP.trophyClass(t)].includes(s.kind === 'rack' ? 'board' : s.kind) && !(t.taken && !(/^(board|plaque|rail)$/.test(s.kind) && s.where === 'hall'));
  for (const t of P.chest){ const s = P.spots.find(s => free(s) && accepts(s, t)); if (s){ bad.push(`${t.name} waits in the chest while ${s.id} could hold it`); break; } }
  for (const s of P.spots) if ((P.items.get(s.id) || []).length > s.hold){ bad.push(`${s.id} holds ${(P.items.get(s.id) || []).length}, more than its ${s.hold}`); break; }
  { const seen = new Map(); for (const s of P.spots){ const k = s.floor ? `floor ${Math.floor(s.x)},${Math.floor(s.y)}` : `${s.x.toFixed(2)},${s.y.toFixed(2)}@${s.lift}`; if (seen.has(k)){ bad.push(`${s.id} and ${seen.get(k)} are on one place (${k})`); break; } seen.set(k, s.id); } }
  { const keys = P.list.map(TR.trophyKey), shown = [...P.at.keys()]; if (new Set(shown).size !== shown.length) bad.push('a trophy is shown twice');
    for (const t of P.list){ const k = TR.trophyKey(t), on = P.at.has(k), inC = P.chest.includes(t), un = P.unshown.includes(t); if ((on ? 1 : 0) + (inC ? 1 : 0) + (un ? 1 : 0) !== 1){ bad.push(`${t.name} is ${on && inC ? 'both shown and in the chest' : 'neither shown nor in the chest'}`); break; } }
    void keys; }
  // the aisle: the door's columns, from the door to the far wall, clear of every floor piece
  { const T = L.rooms.trophy, B = (L.bld || []).find(b => b.id === 'trophy'), dc = ((B && B.doors) || []).map(q => q[0]);
    if (P.tier && T && dc.length){ const on = S.filter(t => !t.wall && t.k !== 'gate' && t.k !== 'mount' && t.k !== 'great').concat((P.podiums || []).map(p => Object.assign({k: 'podium'}, p)));
      for (const t of on){ const c = Math.floor(t.x), r = Math.floor(t.y); if (dc.includes(c) && r >= T.y && r < T.y + T.h){ bad.push(`a ${t.k} stands in the aisle at ${c},${r}`); break; } } } }
  // the finest nearest the door: of a class and a kind, in the trophy hall, a finer trophy never further than a lesser one
  if (!P.quarter){ const by = new Map(); for (const t of P.list){ const a = P.at.get(TR.trophyKey(t)); if (!a || a.spot.where !== 'hall') continue; const k = TP.trophyClass(t) + '|' + a.spot.kind; (by.get(k) || by.set(k, []).get(k)).push([t, a.spot.near]); }
    for (const [k, arr] of by){ arr.sort((a, b) => TP.finestFirst(a[0], b[0])); for (let i = 1; i < arr.length; i++) if (arr[i][1] < arr[i - 1][1] - 1e-6 && TP.fameOf(arr[i][0]) < TP.fameOf(arr[i - 1][0])){ bad.push(`${k}: ${arr[i][0].name} (less fine) hangs nearer the door than ${arr[i - 1][0].name}`); break; } } }
  // TROPHIES: every trophy named with its place, the counts adding up, the chest drawn with the same count
  { const names = new Set(Object.values(TP.PLACE_NAME).concat(['TAKEN (AN EMPTY HOOK IN THE TROPHY HALL)']));
    for (const t of P.list){ const w = TP.placeName(P, t); if (!names.has(w)){ bad.push(`TROPHIES gives ${t.name} no place (${w})`); break; } }
    const N = TP.placeCounts(P), sum = Object.values(N).reduce((a, v) => a + v, 0); if (sum !== P.list.length - P.unshown.length) bad.push(`TROPHIES counts ${sum} of ${P.list.length - P.unshown.length}`);
    const ch = S.find(t => t.k === 'chest'); if (P.chest.length && (!ch || ch.n !== P.chest.length)) bad.push(`the chest shows ${ch ? ch.n : 'nothing'}, the list ${P.chest.length}`); if (!P.chest.length && ch) bad.push('a chest stands with nothing in it'); }
  return bad; }

export async function data(){ const out = [], TI = await imp('src/view/tips.js'), counts = {};
  for (const tier of [1, 2, 3, 4, 5]) for (const n of [6, 40, 120, 250]){ const {hm} = await hallWith(tier, n, {heroes: n >= 250, stolen: n === 40}), P = hm.trophyPlacement(), S = hm.trophySpots(); P.podiums = hm.podiumSpots();
    for (const b of await judge(P, hm.L, S)) out.push(F('error', 'the trophy hall', `Tier ${tier}, ${n} trophies: ${b}.`, AT));
    if (n === 250) counts[tier] = P.spots.filter(s => s.where === 'hall').reduce((a, s) => a + s.hold, 0);
    if (n === 6 && P.chest.length) out.push(F('error', 'the trophy hall', `Tier ${tier}: six trophies and ${P.chest.length} in the chest.`, AT));
    if (n === 40 && P.chest.length) out.push(F('error', 'the trophy hall', `Tier ${tier}: forty trophies and ${P.chest.length} in the chest.`, AT)); }
  for (let t = 2; t <= 5; t++) if (counts[t] < counts[t - 1]) out.push(F('error', 'the trophy hall', `Tier ${t} holds fewer (${counts[t]}) than tier ${t - 1} (${counts[t - 1]}).`, AT));
  if (!(counts[1] >= 40)) out.push(F('error', 'the trophy hall', `A tier I trophy hall holds only ${counts[1]}.`, AT));
  { const t = TI.tipOf('trophyList'); if (!t || !t.how) out.push(F('error', 'the trophy hall', 'TROPHIES has no tip with a HOW.', 'src/view/tips.js')); }
  if (!out.length) out.push(F('info', 'the trophy hall', `Every trophy placed, the finest nearest the door, the chest only for what nothing can hold (the trophy hall holds ${Object.entries(counts).map(([t, c]) => `${c} at tier ${t}`).join(', ')}).`, AT));
  return out; }

/* the canary: a trophy sent to the chest with a board free, a spot made to hold two, and a case set in the aisle must be caught */
export async function canary(){ const {hm} = await hallWith(3, 40), P = hm.trophyPlacement(), S = hm.trophySpots(), TR = await imp('src/view/trophyread.js'); P.podiums = hm.podiumSpots();
  const clean = !(await judge(P, hm.L, S)).length;
  const t = P.list[0], a = P.at.get(TR.trophyKey(t)), Q = Object.assign({}, P, {at: new Map(P.at), items: new Map(P.items), chest: P.chest.concat([t])}); Q.at.delete(TR.trophyKey(t)); Q.items.set(a.spot.id, Q.items.get(a.spot.id).filter(x => x !== t));
  const A = (await judge(Q, hm.L, S)).some(b => /waits in the chest|chest shows/.test(b));
  const s = P.spots.find(s => s.hold === 1 && (P.items.get(s.id) || []).length === 1), Q2 = Object.assign({}, P, {items: new Map(P.items)}); Q2.items.set(s.id, Q2.items.get(s.id).concat([P.list[1]]));
  const B = (await judge(Q2, hm.L, S)).some(b => /more than/.test(b));
  const T = hm.L.rooms.trophy, dc = (hm.L.bld.find(b => b.id === 'trophy').doors || [])[0], C = (await judge(P, hm.L, S.concat([{k: 'case', x: dc[0] + .5, y: T.y + 2.5}]))).some(b => /aisle/.test(b));
  return clean && A && B && C; }

if (import.meta.url === `file://${process.argv[1]}`){ for (const f of await data()) console.log(f.sev, f.text); console.log('canary', await canary()); }
