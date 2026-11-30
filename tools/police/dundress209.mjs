// A dungeon room's standing furniture by its kind (iq-m5-209, the user's (12) of 11 Nov; view/dundress.js), held:
//   world: floors of every kind (the giant's barrow and grand floors too) at three grades, dressed twice: the same both
//          times and the sim's floor untouched; standing pieces in every kind with that kind's own things among them;
//          each piece against a back wall (the north or the west, the two the eye sees) facing into the room; never on a
//          walk between two doorways the sim's pathfinder takes, nor a cell from a doorway, nor where a night's camp
//          would pitch, nor on a prop, key or chest; a giant's barrow only what is drawn at a giant's size; a density in a
//          band (bare rooms left, no room over the most); every model a catalogue entry, art and a scale rule; the cost
//   live:  real contracts played (their first forty minutes): how long the party stands on a standing piece's cell, walking and in a
//          fight (the pieces are drawn beside the walk, never across it)
// Run on its own: node tools/police/dundress209.mjs [world|live] [n]
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/view/dundress.js';
export const WHERES = [{kind: 'crypt', terrain: 'farm', set: 'crypt'}, {kind: 'mine', terrain: 'hills', set: 'mine'}, {kind: 'crypt', terrain: 'fen', set: 'sewer'}, {kind: 'cave', terrain: 'hills'}, {kind: 'den', terrain: 'wood'},
  {kind: 'crypt', terrain: 'wood', set: 'feyhall'}, {kind: 'crypt', terrain: 'ash', set: 'forge'}, {kind: 'crypt', terrain: 'snow', set: 'frost'}, {kind: 'tower', terrain: 'farm', set: 'fort'}, {kind: 'abbey', terrain: 'farm', set: 'temple'},
  {kind: 'crypt', terrain: 'ash'}, {kind: 'quarry', terrain: 'hills', set: 'quarry'}, {kind: 'wreck', terrain: 'coast', set: 'wreck'}, {kind: 'giant', terrain: 'hills', set: 'giant'},
  ...['crater', 'rootdeep', 'canopy', 'eyrie', 'icecity', 'shiphowe', 'seacave', 'lightsring'].map(set => ({kind: set, terrain: 'snow', set, north: true}))];      // the north's own (M6.8)
/* what each kind must show among its standing pieces (one at least, over the floors sampled) */
export const OWN = {crypt: ['f_sarc', 'f_coffin', 'boneshelf', 'bier', 'f_urn'], mine: ['f_orecart', 'pitprop', 'chainwinch', 'f_orepile'], sewer: ['culvert', 'sluicegate', 'ropecoil'], cave: ['nest', 'f_stalag', 'f_rocks'],
  den: ['nest', 'f_bonepile'], fey: ['f_rock_moss', 'fern', 'f_shrooms'], forge: ['anvil', 'f_quench', 'coalbin', 'grindstone'], frost: ['rimeurn'], fort: ['weaponrack', 'f_table', 'f_barrels', 'shieldrack'],
  temple: ['f_altar', 'f_sarc', 'boneshelf', 'f_urn'], cult: ['f_altar', 'f_cage', 'f_bonepile', 'f_skulls'], quarry: ['stonepile', 'f_rocks'], wreck: ['hullribs', 'ropecoil', 'f_barrels', 'anchor'],
  crater: ['starshard', 'starstone'], rootdeep: ['rootknot', 'loghive', 'logpile'], canopy: ['canopyrail', 'fern', 'loghive'], eyrie: ['eyrienest', 'nest'], icecity: ['icestall', 'icecarve', 'sledge'],
  shiphowe: ['oarrack', 'runestone', 'upboat'], seacave: ['creelheap', 'whaleribs'], lightsring: ['lightstone', 'runestone']};
export const BAND = {room: [.4, 2.2], bare: .3, ms: [40, 150], walkOn: .02, fightOn: .05};
/* every floor sampled, dressed: [{where, grade, grand, d, A}] */
export async function sample(){
  const DG = await imp('src/sim/dungeon.js'), DD = await imp('src/view/dundress.js'), out = [];
  let k = 0; for (const where of WHERES) for (const grade of [1, 4, 7]) for (const grand of [0, 1]){ let d; k++;
    try { d = DG.generateFloor(9300 + grade*17 + k*3, 0, {floors: 3, grade, where, sprawl: true, grand}); } catch (e){ continue; } if (!d) continue;
    const before = floorKey(d), A = DD.dungeonDress(d, where); out.push({where, grade, grand, d, A, before, seed: 9300 + grade*17 + k*3}); }
  return out; }
const floorKey = d => JSON.stringify([Array.from(d.tiles).join(''), d.block ? Array.from(d.block).join('') : '', d.props.map(p => [p.type, p.x, p.y, !!p.solid]), d.decals, d.deco, d.traps.map(t => [t.x, t.y]), d.rooms.map(r => [r.x, r.y, r.w, r.h, r.type])]);
/* the cells a piece stands on */
export const cellsOf = (q, W) => q.model || q.w ? Array.from({length: (q.w || 1)*(q.h || 1)}, (_, j) => (q.y + (q.h > 1 ? j : 0))*W + q.x + (q.w > 1 ? j : 0)) : [Math.floor(q.y)*W + Math.floor(q.x)];
export const standingOf = A => A.props.filter(p => p.group != null).map(p => Object.assign({sprite: true}, p)).concat(A.models.map(m => Object.assign({model: true}, m)));

export async function world(){
  const out = [], DG = await imp('src/sim/dungeon.js'), DD = await imp('src/view/dundress.js'), P = await imp('src/sim/path.js'), C = await imp('src/world/catalogue.js'), R = await imp('src/world/rules.js'),
    PA = await imp('src/view/propart.js'), { META } = await imp('src/gfx/atlas-meta.js');
  // every piece the groups name is drawn: a sprite in the atlas, or a model with its art, its catalogue entry and its scale
  for (const q of DD.GROUPS) for (const id of q.p){ if (id === 'bookcase'){ for (const s of ['f_bookcase_l', 'f_bookcase_r']) if (!META[s]) out.push(F('error', 'world', `The dressing's "${s}" has no art.`, AT)); continue; }
    if (!id.startsWith('m:')){ if (!META[id]) out.push(F('error', 'world', `The dressing's sprite "${id}" has no art.`, AT)); continue; }
    const m = id.slice(2).split('@')[0]; if (!PA.MODELS[C.modelOf(m)]) out.push(F('error', 'world', `The dressing's model "${m}" has no art.`, 'src/view/propart.js'));
    if (!C.entry(m)) out.push(F('error', 'world', `The dressing's model "${m}" has no catalogue entry.`, 'src/world/catalogue.js'));
    if (!R.SCALE[C.modelOf(m)]) out.push(F('error', 'world', `The dressing's model "${m}" has no scale rule.`, 'src/world/rules.js'));
  }
  const S = await sample(); let rooms = 0, bare = 0, pieces = 0, ms = 0, worst = 0, paths = 0; const seen = {}, bad = [];
  for (const F0 of S){ const {d, A, where} = F0, W = d.W, kind = DD.dressKind(where), giant = where.set === 'giant';
    if (floorKey(d) !== F0.before) out.push(F('error', 'world', `Dressing a ${kind} floor changed the floor the sim plays on.`, AT));
    // dressed again from a fresh floor: the same
    const d2 = DG.generateFloor(F0.seed, 0, {floors: 3, grade: F0.grade, where, sprawl: true, grand: F0.grand}), A2 = DD.dungeonDress(d2, where);
    if (JSON.stringify([A2.props, A2.models, A2.decals]) !== JSON.stringify([A.props, A.models, A.decals])) out.push(F('error', 'world', `A ${kind} floor (Grade ${F0.grade}) is dressed differently the second time.`, AT));
    ms += A.ms; worst = Math.max(worst, A.ms); paths += A.paths;
    const at = (x, y) => x < 0 || y < 0 || x >= W || y >= d.H ? 0 : d.tiles[y*W + x];
    const st = standingOf(A); pieces += st.length;
    for (const R0 of A.rooms){ rooms++; if (!R0.pieces) bare++; if (R0.pieces > DD.DUNDRESS.most) bad.push(`room ${R0.id} of a ${kind} floor holds ${R0.pieces} pieces`); }
    // the walks between every two doorways of a room, as the sim's pathfinder takes them
    const onWalk = new Set(), door = new Set();
    for (const rm of d.rooms){ const inR = (x, y) => x >= 0 && y >= 0 && x < W && y < d.H && d.roomOf[y*W + x] === rm.id, ds = [];
      for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++){ if (!inR(x, y)) continue; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(x + dx, y + dy) !== 0 && !inR(x + dx, y + dy)){ ds.push([x, y]); door.add(y*W + x); break; } }
      const mids = []; const left = ds.slice(); while (left.length){ const run = [left.pop()]; for (let k = 0; k < run.length; k++) for (let j = left.length - 1; j >= 0; j--) if (Math.abs(left[j][0] - run[k][0]) + Math.abs(left[j][1] - run[k][1]) === 1){ run.push(left[j]); left.splice(j, 1); } run.sort((a, b) => a[1] - b[1] || a[0] - b[0]); mids.push(run[run.length >> 1]); }
      for (let a = 0; a < mids.length; a++) for (let b = a + 1; b < mids.length; b++){ const p = P.findPath(d, mids[a][0] + .5, mids[a][1] + .5, mids[b][0] + .5, mids[b][1] + .5, {gateOpen: true}); if (p) for (const [px, py] of p){ const i = Math.floor(py)*W + Math.floor(px); if (inR(Math.floor(px), Math.floor(py))) onWalk.add(i); } } }
    for (const q of st){ seen[kind] = seen[kind] || new Set(); seen[kind].add(q.model ? q.type : q.type.startsWith('f_bookcase') ? 'bookcase' : q.type);
      const cs = cellsOf(q, W), where_ = `${q.type} at ${cs.map(i => (i % W) + ',' + Math.floor(i/W)).join(' ')} (${kind}, Grade ${F0.grade}${F0.grand ? ', grand' : ''})`;
      for (const i of cs){ const x = i % W, y = Math.floor(i/W);
        if (d.tiles[i] !== 1 || (d.block && d.block[i]) || (d.chasm && d.chasm[i]) || (d.bridge && d.bridge[i]) || (d.elev && d.elev[i]) || (d.hidden && d.hidden[i])) bad.push(`${where_} stands where nothing may`);
        if (onWalk.has(i)) bad.push(`${where_} stands on a walk between two doorways`);
        for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (door.has(yy*W + xx)){ bad.push(`${where_} stands a step from a doorway`); yy = 1e9; break; }
        if (d.props.some(p => Math.floor(p.x) === x && Math.floor(p.y) === y)) bad.push(`${where_} stands on a prop`);
        // against its wall, facing into the room
        if (q.wall === 'N' && at(x, y - 1) !== 0 || q.wall === 'W' && at(x - 1, y) !== 0) bad.push(`${where_} is not against its wall`); }
      if (q.model){ const f = C.frontOf(q.type, q.v); if (f != null && f !== (q.wall === 'N' ? 0 : 1)) bad.push(`${where_} faces away from the room (front ${f})`);
        if (giant) bad.push(`${where_}: a 3D piece in a giant's barrow, not drawn at a giant's size`); }
      else { if (q.type === 'f_bookcase_l' && q.wall !== 'N' || q.type === 'f_bookcase_r' && q.wall !== 'W') bad.push(`${where_}: a bookcase for the other wall`);
        const e = C.entry(q.type); if (e && e.mirror && !!q.flip !== (q.wall === 'W')) bad.push(`${where_} faces the wall`);
        if (giant && !R.GIANT_SCALE.kinds.includes(q.type) && !q.type.startsWith('f_bookcase')) bad.push(`${where_}: not drawn at a giant's size`); } } }
  for (const b of bad.slice(0, 12)) out.push(F('error', 'world', `A dungeon's standing dressing: ${b}.`, AT));
  if (bad.length > 12) out.push(F('error', 'world', `...and ${bad.length - 12} more standing pieces where they must not be.`, AT));
  // each kind shows its own things
  for (const [kind, own] of Object.entries(OWN)){ const s = seen[kind] || new Set(), have = own.filter(id => s.has(id));
    if (!s.size) out.push(F('error', 'world', `No standing dressing in any ${kind} floor sampled.`, AT));
    else if (have.length < Math.min(2, own.length)) out.push(F('warn', 'world', `The ${kind} floors' standing dressing shows little of its own kind: ${[...s].join(', ')} (wanted ${own.join(', ')}).`, AT)); }
  // the density: not every room full, not bare
  const per = pieces/Math.max(1, rooms), share = bare/Math.max(1, rooms);
  if (per < BAND.room[0] || per > BAND.room[1]) out.push(F('warn', 'world', `The rooms' standing dressing is out of its band: ${per.toFixed(2)} pieces a room (band ${BAND.room.join(' to ')}).`, AT));
  if (share < BAND.bare) out.push(F('warn', 'world', `Too few rooms left bare: ${Math.round(share*100)}% (at least ${BAND.bare*100}%).`, AT));
  // the cost, once a floor (when it is first drawn)
  const mean = ms/Math.max(1, S.length); if (mean > BAND.ms[0]) out.push(F(mean > BAND.ms[1] ? 'error' : 'warn', 'world', `Dressing a floor takes ${mean.toFixed(0)} ms on average (worst ${worst.toFixed(0)} ms).`, AT));
  out.push(F('info', 'world', `Standing dressing by the room's kind (iq-m5-209): ${S.length} floors, ${rooms} rooms, ${per.toFixed(2)} standing pieces a room (${(pieces/Math.max(1, S.length)).toFixed(1)} a floor), ${Math.round(share*100)}% of rooms bare; ${mean.toFixed(1)} ms a floor (worst ${worst.toFixed(0)}), ${(paths/Math.max(1, S.length)).toFixed(0)} walks worked out a floor.`, AT));
  return out;
}

/* real contracts played to their end, every tick: how long the party stands on a standing piece's cell */
export async function live(o){
  const out = [], R = await imp('src/sim/run.js'), RL = await imp('src/sim/realm.js'), GU = await imp('src/sim/guild.js'), TR = await imp('src/sim/trip.js'), DD = await imp('src/view/dundress.js');
  const n = (o && o.n) || 2, now0 = Date.now; Date.now = () => 1.7e12; const g = GU.newGuild(); Date.now = now0;
  let walkT = 0, walkOn = 0, fightT = 0, fightOn = 0, runs = 0, wallT = 0; const worst = [];
  const sites = RL.SITES.filter(s => !s.dyn), pick = []; for (const gr of [1, 3, 5, 7]) for (let s = 0; s < n; s++){ const pool = sites.filter(q => q.grade === gr); if (pool.length) pick.push([pool[(s*3) % pool.length], gr, s]); }
  for (const [site, gr, s] of pick){ const opts = TR.contractOpts(g, site); opts.seed = 4200 + gr*31 + s*7; opts.level = site.level;
    opts.party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = R.newRun(opts); runs++; let d = null, on = null, wall = null, rOn = 0, rT = 0;
    while (!run.result && run.t < (o && o.secs || 2400)){ R.step(run);      // (the first forty minutes or so of each: floors enough)
      if (run.d !== d){ d = run.d; const A = DD.dungeonDress(d, run.where || opts.where); on = new Set(); for (const q of standingOf(A)) for (const i of cellsOf(q, d.W)) on.add(i);
        wall = new Set(); for (let i = 0; i < d.W*d.H; i++) if (d.tiles[i] === 1 && d.roomOf[i] >= 0 && (d.tiles[i - d.W] === 0 || d.tiles[i - 1] === 0)) wall.add(i); }
      for (const h of run.heroes){ if (!h.alive || h.downed) continue; const i = Math.floor(h.y)*d.W + Math.floor(h.x), hit = on.has(i) ? 1 : 0;
        if (run.inFight){ fightT++; fightOn += hit; } else { walkT++; walkOn += hit; rT++; rOn += hit; if (wall.has(i)) wallT++; } } }
    worst.push({site: site.name, gr, share: rT ? rOn/rT : 0}); }
  const ws = walkOn/Math.max(1, walkT), fs = fightOn/Math.max(1, fightT), wb = wallT/Math.max(1, walkT);
  if (ws > BAND.walkOn) out.push(F('error', 'live', `The party walks over the dungeons' standing dressing ${(ws*100).toFixed(1)}% of the time out of a fight (at most ${BAND.walkOn*100}%).`, AT, 'Keep the pieces off the walks the party takes.'));
  if (fs > BAND.fightOn) out.push(F('warn', 'live', `In a fight the party stands on the standing dressing ${(fs*100).toFixed(1)}% of the time (at most ${BAND.fightOn*100}%).`, AT));
  const w = worst.sort((a, b) => b.share - a.share)[0];
  out.push(F('info', 'live', `Standing dressing under foot (iq-m5-209): ${runs} contracts; out of a fight ${(ws*100).toFixed(2)}% of hero-time on a piece's cell (beside a back wall at all: ${(wb*100).toFixed(1)}%), in a fight ${(fs*100).toFixed(2)}%${w ? `; most at ${w.site} (Grade ${w.gr}) ${(w.share*100).toFixed(1)}%` : ''}.`, AT));
  return out;
}

if (import.meta.url === 'file://' + process.argv[1]){ const what = process.argv[2] || 'world';
  const r = what === 'live' ? await live({n: +(process.argv[3] || 2)}) : await world(); for (const f of r) console.log(f.sev, f.text, f.fix || ''); }
