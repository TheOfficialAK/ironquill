// The tower's floors (448, src/view/towerlife.js, towerring.js): the far wall opens onto the outside only where it may: on
// the far side, clear of passages, alcoves and other gaps, the same each time a floor is seen, more of it towards a band's
// warden; the land outside stands still while time passes; pennants and what was left behind only from records the guilds
// really hold; and the floor the sim walks is not touched. What a hall holds stands together, no more than one piece in five singly. Canaries: a gap over a passage, a pennant nobody earned, pieces all alone.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the tower\'s floors', RING = 'src/view/towerring.js', LIFE = 'src/view/towerlife.js';
const mods = async () => ({C: await imp('src/sim/climb.js'), D: await imp('src/sim/dungeon.js'), R: await imp('src/view/towerring.js'), L: await imp('src/view/towerlife.js'), DD: await imp('src/view/dundress.js')});
const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const floorOf = (M, way, n, seed) => { const S = M.C.climbStages(way, n, n)[0], arena = S.k === 'master', where = {kind: S.where.kind, set: S.set, terrain: S.where.terrain, band: S.band, way, n, warden: arena};
  return {S, where, d: M.D.generateFloor(seed, 0, {floors: 1, grade: S.grade, final: arena, lts: [], sprawl: true, grand: 2, big: 0, where})}; };
export function judge(M, o = {}){ const out = [], e = (m, w) => out.push(F('error', AREA, m, w || RING)); let halls = 0, pieces = 0, alone = 0; const low = [], high = [];
  for (const way of ['spire', 'roots']) for (let b = 0; b < 10; b++) for (const i of [1, 5, 9, 10]){ const n = b*10 + i, at = `${way} floor ${n}`; let X; try { X = floorOf(M, way, n, 500 + n); } catch (x){ e(`${at}: could not be laid to check: ${String(x.message).slice(0, 120)}`); continue; }
    const {d, where} = X, was = JSON.stringify([Array.from(d.tiles), d.rooms, d.props]), K = M.R.ringOf({where, d}, d); if (!K) { e(`${at}: no round wall found.`); continue; } halls++; const H = o.holes ? o.holes(K) : K.holes;
    if (!H.length) e(`${at}: nothing opens onto the outside.`); if (i === 1) low.push(H.length); if (i === 9) high.push(H.length);
    H.forEach((O, j) => { if (apart(O.th, -.75*Math.PI) > 55*Math.PI/180) e(`${at}: a gap in the near wall, where it would hide the hall.`);
      if (K.gaps.some(([a, q]) => apart(O.th, a) < q + O.half)) e(`${at}: a gap runs into a passage.`); if (H.some((q, k) => k > j && apart(O.th, q.th) < O.half + q.half)) e(`${at}: two gaps run into one another.`); });
    for (const a of K.hang) if (H.some(O => apart(O.th, a) < O.half)) e(`${at}: a pennant would hang in a gap.`);
    const again = floorOf(M, way, n, 500 + n), K2 = M.R.ringOf({where: again.where, d: again.d}, again.d); if (JSON.stringify(K2.holes.map(O => [O.th, O.hw])) !== JSON.stringify(K.holes.map(O => [O.th, O.hw]))) e(`${at}: opens elsewhere each time it is seen.`);
    // who has been here: only from the records held
    const L = [{id: 7, alive: true, banner: {cols: ['#a00', '#fff'], charge: 'tower'}}, {id: 9, alive: true, banner: {cols: ['#0a0', '#fff'], charge: 'ship'}}], rec = {7: {floor: n}, 9: {floor: n - 1}}, g = {realm: {unending: {records: {[way]: rec}}, rivals: {list: L}}};
    const N = (o.sight || M.L.towerSight)({where, d}, g, 12); if (!N || N.been.map(q => q.key).join() !== '7') e(`${at}: pennants hang for ${N ? N.been.length : 'no'} guilds where one has climbed so far.`, LIFE);
    if (!M.L.leftOn(d)) e(`${at}: a guild's best climb ended here and nothing shows it.`, LIFE);
    const N2 = M.L.towerSight({where: again.where, d: again.d}, {realm: {}}, 12); if (N2.been.length || N2.left) e(`${at}: a floor nobody has climbed shows someone's marks.`, LIFE);
    try { const P = M.DD.dungeonDress(d, where).models.filter(m => !/^(tc_|dx_rubble|cx_|ropecoil)/.test(m.type) && d.roomOf[m.y*d.W + m.x] === 0); if (!where.warden) for (const m of P){ pieces++; if (o.alone || !P.some(q => q !== m && Math.hypot(q.x - m.x, q.y - m.y) < 3.7)) alone++; if ([[0, -1], [0, -2], [-1, 0], [-2, 0], [-1, -1]].every(([x, y]) => d.tiles[(m.y + y)*d.W + m.x + x])) e(`${at}: ${m.type} stands out in the open.`, 'src/view/dundress.js'); } } catch (x){ e(`${at}: could not be dressed: ${String(x.message).slice(0, 120)}`, 'src/view/dundress.js'); }
    if (JSON.stringify([Array.from(d.tiles), d.rooms, d.props]) !== was) e(`${at}: the view changes the floor the sim walks.`, LIFE); }
  const sum = L => L.reduce((a, q) => a + q, 0); if (sum(high) <= sum(low)) e('the wall is no more open near a warden than low in the band.');
  if (alone > pieces*.2) e(`${alone} of the ${pieces} pieces round the halls stand singly.`, 'src/view/dundress.js');      // (his word, 27 Dec: "misplaced")
  if (halls < 80) e(`only ${halls} of 80 floors could be read.`); return out; }
export async function data(){ return judge(await mods()); }
export async function canary(){ const M = await mods(), a = judge(M, {holes: K => K.holes.map((O, i) => i ? O : Object.assign({}, O, {th: K.gaps.length ? K.gaps[0][0] : 1}))}), b = judge(M, {sight: (r, g, h) => { M.L.towerSight(r, g, h); return {been: [{key: 7}, {key: 9}]}; }, alone: true});
  return a.some(x => /passage|near wall/.test(x.msg || x.message || JSON.stringify(x))) && b.some(x => /pennants hang for 2/.test(JSON.stringify(x))) && b.some(x => /stand singly/.test(JSON.stringify(x))) ? a : []; }
