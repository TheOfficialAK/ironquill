// How road scenes are staged (src/sim/staging.js; his word of 28 Dec 2026: "instances where people walk from left to right to
// start the event, always the same movements in a different skin"): every beginning that fits a scene is played on every kind
// of ground it may stand on. The ground can be crossed, everybody opens on it and nobody inside another, it comes to its
// point before its longest, and plays the same twice; no beginning, ground or way in comes twice running; and choosing one
// leaves alone all a scene settled (the time it holds the Company up, the wounds, who won). Canaries: a wall across the
// ground, a beginning that never ends, the last staging handed out again, and a staging that ends another way let through.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'how scenes are staged', AT = 'src/sim/staging.js';
const mods = async () => ({R: await imp('src/sim/run.js'), S: await imp('src/sim/scene.js'), G: await imp('src/sim/staging.js'), E: await imp('src/sim/events.js'), D: await imp('src/sim/dungeon.js'), N: await imp('src/sim/guild.js')});
const BRANCH = {ambush: ['any'], wolves: ['ok', -1], bear: [-1], highwayman: ['any'], rivalblock: [1], deserters: [1], toll: ['fight'], banditcamp: ['ok'], wreck: ['any'], hurtknight: [1], poachers: ['fight'], waylay: ['ambush'], escort: [1], jointsledge: ['sledge'], jointfirebreak: ['line'], jointcaravan: ['caravan'], beyond_cultraid: ['ok'], beyond_rescue: ['any'], legend: ['find', 'way', 'relic', 'hoax', 'stranger']};
const TROOP = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Sela', 'cleric'], ['Tam', 'rogue']];
export function scene(M, id, seed, b, n = 5, lv = 20){ const S = M.S.sceneSpec(id), num = typeof b === 'number', c = {luck: b === -1 ? -1 : 1, branch: num ? (b < 0 ? null : b) : b, grade: Math.min(8, 1 + Math.floor(lv/12)), cult: false};
  return {seed, id, map: S.map, land: {terrain: 'farm', region: 'vellmarch'}, level: lv, party: TROOP.slice(0, n).map(([name, cls]) => ({name, cls, lv})), luck: c.luck, branch: c.branch, grade: c.grade,
    foes: id === 'waylay' ? ['knight', 'ranger', 'mage', 'cleric'].map(cls => ({kind: 'rival', n: 1, cls, at: 'end'})) : S.foes ? S.foes(c) : [], npcs: S.npcs ? S.npcs(c) : [], vars: {hero: 'Wren', dest: 'Greywater', house: 'House Varrow', rival: 'The Gilded Horn', rivalCols: null}}; }
/* one staging begun and played till its beginning is over */
export function opened(M, o, spoil){ const run = M.R.newScene(o), d = run.d, T = M.D.T, out = [], V = run.scene.open; if (!V) return ['has no beginning of its own']; if (spoil) spoil(run);
  const seen = new Uint8Array(d.W*d.H), at = p => Math.floor(p[1])*d.W + Math.floor(p[0]), Q = [at(d.spots.mid)]; seen[Q[0]] = 1;
  while (Q.length){ const i = Q.pop(); for (const j of [i - 1, i + 1, i - d.W, i + d.W]) if (j >= 0 && j < seen.length && !seen[j] && d.tiles[j] === T.FLOOR && !d.block[j]){ seen[j] = 1; Q.push(j); } }
  for (const k of ['start', 'end']){ let ok = false; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (seen[at([d.spots[k][0] + x, d.spots[k][1] + y])]) ok = true; if (!ok) out.push(`nobody can walk between the middle and its ${k}`); }
  const all = [...run.heroes, ...run.foes.filter(f => !f.hidden), ...run.npcs];
  all.forEach((a, i) => { if (!seen[at([a.x, a.y])]) out.push(`${a.name || a.kind || 'somebody'} opens off the ground that can be walked`); for (const b of all.slice(i + 1)) if (Math.hypot(a.x - b.x, a.y - b.y) < .3) out.push(`${a.name || a.kind} and ${b.name || b.kind} open in the same place`); });
  let n = 0; while (n < 40 && (run.scene.beats[run.scene.bi] || [])[0] !== 'open'){ M.R.sceneStep(run); n++; }
  while (n++ < 700 && (run.scene.beats[run.scene.bi] || [])[0] === 'open') M.R.sceneStep(run);
  if ((run.scene.beats[run.scene.bi] || [])[0] === 'open') out.push('never comes to its point');
  run._sum = run.heroes.map(h => h.x.toFixed(4) + ',' + h.y.toFixed(4)).join(' ') + ' ' + run.scene.open.t.toFixed(2); out.sum = run._sum; return out; }
export function grounds(M, o = {}){ const out = [], e = m => out.push(F('error', AREA, m, AT)); let n = 0, k = 0;
  for (const id of o.ids || Object.keys(M.G.CAUSE)){ if (!BRANCH[id]){ e(`${id} has beginnings but no case here.`); continue; }
    for (const b of BRANCH[id]) for (const open of M.G.CAUSE[id].filter(Boolean)){ const q = scene(M, id, 991*(++k), b), lays = Object.keys(M.G.LAYS).filter(L => M.G.LAYS[L].includes(q.map));
      for (const lay of open === 'water' ? ['pool'] : lays.filter((_, i) => i % 3 === k % 3 || lays.length < 3)){ n++; q.stage = {open, lay, turn: (k + n) % 4, from: null, out: 'off'}; const r = opened(M, q, o.spoil); for (const m of [...new Set(r)]) e(`${id}, begun "${open}" on "${lay}": ${m}.`);
        if (n % 9 === 0 && !o.spoil && opened(M, q).sum !== r.sum) e(`${id}, begun "${open}" on "${lay}", plays another way the second time.`); } } }
  if (n < 20 && !o.ids) e(`only ${n} stagings were played.`);
  return out.concat(F('info', AREA, `${n} beginnings played on their grounds.`)); }
export function repeats(M, o = {}){ const out = [], e = m => out.push(F('error', AREA, m, AT)); const keep = M.G.STAGE.keep;
  for (const id of Object.keys(M.G.CAUSE)){ let mem = []; const map = M.S.sceneSpec(id).map; for (let i = 0; i < 24; i++){ const L = M.G.stagesFor({id, seed: 7919*(i + 1), map}, map, mem), s = o.same && mem.length ? mem[mem.length - 1] : L[0]; if (!s){ e(`${id} has no staging on its own map.`); break; }
      const w = mem[mem.length - 1]; if (w && M.G.CAUSE[id].length > 1 && L.concat(o.same ? s : []).some(q => q.open === w.open)) e(`${id} may begin "${w.open}" twice running.`); if (w && w.turn === s.turn && w.lay === s.lay) e(`${id} comes to the same ground from the same side twice running.`);
      mem = mem.concat(s).slice(-keep); } }
  return [...new Map(out.map(q => [q.text, q])).values()]; }
/* what a scene settled when the Company set out stays as it was, whichever way it is shown */
export function settled(M, o = {}){ const out = [], e = m => out.push(F('error', AREA, m, 'src/sim/events.js')); let staged = 0, n = 0;
  const g = M.N.newGuild(11); g.realm = g.realm || {};
  for (const [id, b] of [['wolves', 'ok'], ['highwayman', 'any'], ['toll', 'fight'], ['ambush', 'any'], ['hurtknight', 1]]){ n++; const q = scene(M, id, 4001*n, b), R = M.R.resolveScene(q).result, ev = {id, at: .5, halt: R.time, hp: R.hp, scene: {o: q, time: R.time, fought: R.fought, end: {lost: o.wrong ? !R.lost : R.lost, duelWon: R.duelWon, downed: R.downed}}}, was = JSON.stringify([ev.halt, ev.hp, ev.scene.fought]);
    g.realm.trip = {events: [ev]}; let k = 0; while (M.E.stageAhead(g, .1) && k++ < 6000); if (k >= 6000) e(`${id}: its staging is never worked out.`);
    if (JSON.stringify([ev.halt, ev.hp, ev.scene.fought]) !== was) e(`${id}: how it is shown changed what it settled.`); if (ev.scene.end) e(`${id}: left half worked out.`);
    if (ev.scene.o.stage){ staged++; const S = M.R.resolveScene(ev.scene.o).result; if (!!S.lost !== !!R.lost || S.duelWon !== R.duelWon || Math.abs(S.downed.length - R.downed.length) > 1) e(`${id}: shown with another end than it settled.`); if (Math.abs(S.time - ev.scene.time) > .06) e(`${id}: its length on the map is not the scene's.`); } }
  if (staged < 3) e(`only ${staged} of ${n} fights found a staging of their own.`);
  return out; }
/* what is watched beyond the road (src/view/beyondscene.js): a town's nights against the Cult, a fallen Company carried out.
   Made ready ahead, each has a ground of its own, ends as its note says, and no note is touched */
export async function beyond(M, o = {}){ const out = [], at = 'src/view/beyondscene.js', e = m => out.push(F('error', AREA, m, at)), BS = await imp('src/view/beyondscene.js'), list = []; let staged = 0;
  for (let i = 0; i < 9; i++){ const lv = 14 + i*5, q = scene(M, 'beyond_cultraid', 3001*(i + 1), 'ok', 3 + i % 4, lv); q.night = true; q.luck = 0; q.land = {region: ['vellmarch', 'frostspine', 'gloamfen'][i % 3]}; const R = M.R.resolveScene(q).result; list.push({kind: 'cultraid', won: !R.lost, o: q, time: R.time, want: R}); }
  for (let i = 0; i < 4; i++) list.push({kind: 'rescue', seed: 71*i, lv: 20, party: scene(M, 'bear', 1, -1, 4 + i % 3).party, by: i % 2 ? 'rival' : 'village', byName: 'The Gilded Horn', land: {region: 'vellmarch'}});
  list.forEach((n, i) => { n.id = i + 1; const w = n.want; delete n.want; const was = JSON.stringify(n), g = {realm: {beyond: {n: 9, list: [n]}}}; let k = 0; while (BS.beyondAhead(g, .1) && k++ < 4000); if (k >= 4000) e(`a ${n.kind} is never made ready.`);
    const S = BS.beyondScene(n); if (!S){ e(`a ${n.kind} has no scene.`); return; } if (JSON.stringify(n) !== was) e(`a ${n.kind}: its note was changed.`); if (S.o.stage) staged++; const R = M.R.resolveScene(S.o).result;
    if (w && (!!R.lost !== (o.wrong ? !w.lost : !!w.lost) || Math.abs(R.downed.length - w.downed.length) > 1)) e(`a ${n.kind} is shown with another end than it had.`); if (!w && (R.lost || R.fought)) e('a rescue goes wrong.'); if (Math.abs(R.time - S.time) > .06) e(`a ${n.kind}: its length is not the scene's.`); });
  if (staged < 9) e(`only ${staged} of ${list.length} found a staging of their own.`); return out; }
export async function check(){ const M = await mods(); return [...grounds(M), ...repeats(M), ...settled(M), ...await beyond(M)]; }
export async function canary(){ const M = await mods(), bad = L => L.some(q => q.sev === 'error'), out = [];
  if (!bad(grounds(M, {ids: ['wolves'], spoil: run => { const d = run.d, x0 = Math.floor((d.spots.start[0] + d.spots.mid[0])/2), y0 = Math.floor((d.spots.start[1] + d.spots.mid[1])/2), X = Math.abs(d.spots.start[0] - d.spots.mid[0]) > Math.abs(d.spots.start[1] - d.spots.mid[1]); for (let i = 0; i < (X ? d.H : d.W); i++) d.block[X ? i*d.W + x0 : y0*d.W + i] = 1; }}))) out.push('a wall across the ground was let through');
  if (!bad(grounds(M, {ids: ['bear'], spoil: run => { Object.defineProperty(run.scene.open, 't', {get: () => 0, set: () => {}}); for (const h of run.heroes) run.scene.open.P[h.id] = {i: 0, w: 0, t: 1e9, v: 1, pts: [[h.x, h.y, 0, 0]]}; }}))) out.push('a beginning that never ends was let through');
  if (!bad(repeats(M, {same: true}))) out.push('the last staging given again was let through');
  const L = settled(M, {wrong: true}); if (!bad(L)) out.push('stagings that end another way were let through');
  if (!bad(await beyond(M, {wrong: true}))) out.push('a night on a town shown with another end was let through');
  return out; }
