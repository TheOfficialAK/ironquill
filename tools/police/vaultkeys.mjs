// The vault key earned (DUNGEON_GEN 3; the user, 12 Dec: "the vault keys are always randomly found like mid corridor.. isnt it
// supposed to be guarded or something?"):
//   world  floors laid across every kind of place, grade, size and grand step: the key always on its pedestal in a chamber
//          of its own (a room at least KEYGUARD.minW by minH, never a corridor's cell), its keeper (a named elite) in that
//          chamber within a few paces of it, plates never on all four of the pedestal's sides, the pedestal reached from
//          the way in with every barrier open, and the vault's gate reached too, so the vault can always be opened; a
//          floor laid as version 2 (a contract begun before) has no keeper, exactly as it was
//   sim    real contracts played through: the key never taken while its keeper stands, the chronicle names the keeper
//          when it is taken, and the same seed plays the same way
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the vault key earned: its chamber and its keeper (DUNGEON_GEN 3)', AD = 'src/sim/dungeon.js', AK = 'src/sim/keyguard.js', AR = 'src/sim/run.js';
const KINDS = ['crypt', 'mine', 'fort', 'cave', 'temple', 'forge', 'feyhall', 'sewer', 'barrow', 'icecity'];

export async function world(mode){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AD));
  const {generateFloor, T} = await imp(AD), {KEYGUARD} = await imp(AK);
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = N4.concat([[1, 1], [-1, 1], [1, -1], [-1, -1]]);
  const n = mode && mode.full ? 160 : 60; let floors = 0, keyed = 0, plated = 0;
  for (let s = 1; s <= n && out.length < 12; s++) for (let f = 0; f < 3; f++){
    const kind = KINDS[s % KINDS.length], opts = {floors: 3, grade: 1 + s % 10, sprawl: s % 5 !== 0, big: s % 3, grand: s % 4 === 0 ? 2 : s % 7 === 0 ? 1 : 0, where: {kind, terrain: s % 2 ? 'farm' : 'marsh'}, gen: KEYGUARD.gen},
      tag = `${kind}, seed ${s*7919}, floor ${f + 1}`;
    let d; try { d = generateFloor(s*7919, f, opts); } catch (e){ err(`${tag}: the floor could not be laid (${e.message}).`); continue; }
    floors++;
    const k = d.props.find(p => p.key); if (!k){ if (d.vault >= 0) err(`${tag}: a vault with no key on the floor.`); continue; }
    keyed++;
    const kx = Math.floor(k.x), ky = Math.floor(k.y), ri = d.roomOf[ky*d.W + kx], rm = d.rooms[ri];
    if (ri < 0 || !rm){ err(`${tag}: the vault key lies on a corridor's cell (${kx},${ky}), not in a room.`); continue; }
    if (rm.type !== 'key') err(`${tag}: the vault key lies in a ${rm.type} room, not its own chamber.`);
    if (rm.w < KEYGUARD.minW || rm.h < KEYGUARD.minH) err(`${tag}: the key's chamber is ${rm.w}x${rm.h}, a nook the size of a passage (at least ${KEYGUARD.minW}x${KEYGUARD.minH}).`);
    const kp = d.foes.filter(q => q.keeper);
    if (kp.length !== 1) err(`${tag}: ${kp.length} keepers on the floor (one, over its key).`);
    else if (kp[0].room !== ri || Math.hypot(kp[0].x - k.x, kp[0].y - k.y) > 5) err(`${tag}: the keeper stands away from the key (${kp[0].x.toFixed(1)},${kp[0].y.toFixed(1)}).`);
    const plates = d.traps.filter(t => t.keyPlate); if (plates.length) plated++;
    if (plates.length >= 4) err(`${tag}: spike plates on all four of the pedestal's sides.`);
    // reached from the way in with every barrier open: the pedestal, and the vault's gate
    const seen = new Uint8Array(d.W*d.H), solid = new Uint8Array(d.W*d.H), st = Math.floor(d.start[1])*d.W + Math.floor(d.start[0]);
    for (const p of d.props) if (p.solid) solid[Math.floor(p.y)*d.W + Math.floor(p.x)] = 1;
    const q = [st]; seen[st] = 1;
    while (q.length){ const i = q.pop(), x = i % d.W, y = (i / d.W) | 0;
      for (const [dx, dy] of N4){ const j = (y + dy)*d.W + x + dx, t = d.tiles[j]; if (seen[j] || solid[j] || !(t === T.FLOOR || t === T.STAIRS || t === T.SEAL)) continue; seen[j] = 1; q.push(j); } }
    if (!N8.some(([dx, dy]) => seen[(ky + dy)*d.W + kx + dx])) err(`${tag}: the key's pedestal cannot be reached from the way in.`);
    if (!d.gates.length || !d.gates.some(([gx, gy]) => N4.some(([dx, dy]) => seen[(gy + dy)*d.W + gx + dx]))) err(`${tag}: the vault's gate cannot be reached, so the vault could never be opened.`);
  }
  if (keyed < floors/3) err(`Only ${keyed} of ${floors} floors laid a vault and its key.`);
  if (!plated) err(`No floor of ${keyed} laid plates before the key's pedestal (about a third should, KEYGUARD.trapShare).`);
  // a floor laid as version 2 is as it was: no keeper, the key in whichever hall
  for (let s = 1; s <= 8; s++){ const d = generateFloor(s*7919, 1, {floors: 3, grade: 3, sprawl: true, where: {kind: 'crypt', terrain: 'farm'}, gen: 2});
    if (d.foes.some(q => q.keeper) || d.traps.some(t => t.keyPlate)) err(`A floor laid as version 2 (seed ${s*7919}) has a keeper or key plates: a contract begun before would be laid differently.`); }
  return out;
}

export async function sim(mode){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AR));
  const {newRun, step} = await imp(AR), {SITES} = await imp('src/sim/realm.js'), {realOpts} = await imp('tools/realopts.mjs');
  const CLS = {Brann: 'paladin', Wren: 'ranger', Odrin: 'mage', Brynja: 'berserker'}, sites = mode && mode.full ? ['millers', 'catacombs', 'barrowdown'] : ['millers'];
  const play = (site, seed) => { const o = realOpts(site, seed, 1), run = newRun(Object.assign({seed, party: Object.keys(CLS).map(nm => ({name: nm, cls: CLS[nm], lv: Math.max(8, site.level)})), heard: new Set()}, o));
    const said = []; let early = null, keepers = 0, taken = 0, fl = -1;
    while (!run.result && run.t < 30000){ step(run);
      if (run.floorIdx !== fl){ fl = run.floorIdx; if (run.foes.some(f => f.keeper)) keepers++; }
      if (run.keyHeld && run.foes.some(f => f.keeper && f.alive) && !early) early = `floor ${run.floorIdx + 1} at ${Math.round(run.t)} s`;
      for (const e of run.events) if (e.type === 'log' && /takes the vault key/.test(e.text)){ taken++; said.push(e.text); } }
    return {run, said, early, keepers, taken}; };
  for (const id of sites){ const site = SITES.find(s => s.id === id); if (!site){ err(`No site ${id} to play.`); continue; }
    const A = play(site, 4401), tag = `${site.name}, seed 4401`;
    if (!A.run.result) err(`${tag}: the contract never ended.`);
    if (A.early) err(`${tag}: the vault key was taken while its keeper still stood (${A.early}).`);
    if (!A.keepers) err(`${tag}: no floor had a keeper over its key.`);
    for (const s of A.said) if (!/warden|keeper|sexton|ward|steward/.test(s)) err(`${tag}: the chronicle's line does not name the keeper: "${s}".`);
    if (id === sites[0]){ const B = play(site, 4401); if (B.run.t !== A.run.t || B.said.join('|') !== A.said.join('|')) err(`${tag}: the same seed played differently (${Math.round(A.run.t)} s, then ${Math.round(B.run.t)} s).`); } }
  return out;
}
