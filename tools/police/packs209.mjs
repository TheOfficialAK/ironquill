// Checks for iq-m5-209, the user's answer (11) of 11 Nov: "draw packs and bedrolls on the Company's heroes while they
// travel: on the road, on the realm map's walkers and in road scenes. They come off in towns, the hall and dungeons."
//   data   every calling has its kit (view/travelkit.js KIT_OF), four kinds, each drawn from the front (behind the body,
//          and its straps over the chest) and from behind (whole), either way it faces; drawn in the kit's own ramps (no
//          pure black, no colour outside them), from behind clear of the head and the weapon hand, the straps on the
//          chest; the light from the screen's left whichever way the hero faces; a modest cost (fills a hero a frame);
//          the realm map's walkers (view/realmart.js person, opt.kit) drawn with and without it in every facing
//   static only the Company's own road wears it: the world view draws it only for the heroes travellers(run) gives, which
//          only main.js marks (a road scene's run, never a place's own scene nor one beyond the dungeon); the realm map
//          gives it only to the Company's file and its lone travellers; view only (nothing in src/sim reads it), and no
//          town, Guild Quarter, dungeon or camp view marks a run
//   live   the gate itself: a road scene's run marked gives its heroes (and through a frame made from it), not its
//          people of the road, not a downed hero; unmarked, a contract's, a town's, the hall's or a camp's run gives none
// Run on its own: node tools/police/packs209.mjs
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
const imp = f => import(path.join(ROOT, f));
const TK = 'src/view/travelkit.js';

/* a canvas that records what is filled */
function recorder(){ const fills = []; const g = {fillStyle: '', canvas: {width: 400}, fillRect(x, y, w, h){ fills.push({x, y, w, h, c: g.fillStyle}); }}; return {g, fills}; }
const hex = c => /^#[0-9a-f]{6}$/i.test(c);
const lum = c => { const v = parseInt(c.slice(1), 16); return .3*(v >> 16) + .59*(v >> 8 & 255) + .11*(v & 255); };

export async function data(){
  const out = [], M = await imp(TK), { CALLINGS } = await imp('src/sim/classes.js');
  // every calling covered, four kinds, each used
  for (const c of CALLINGS) if (!M.KIT_OF[c]) out.push(F('error', 'packs', `The calling ${c} has no kit of its own (KIT_OF): it would wear the rucksack by default.`, TK));
  if (M.KITS.length < 3 || M.KITS.length > 5) out.push(F('error', 'packs', `There are ${M.KITS.length} kinds of kit; the brief is three or four, modest.`, TK));
  for (const k of M.KITS) if (!Object.values(M.KIT_OF).includes(k)) out.push(F('warn', 'packs', `The kit ${k} is worn by no calling.`, TK));
  const legal = new Set(), src = read(TK); for (const m of src.matchAll(/'(#[0-9a-f]{6})'/gi)) legal.add(m[1].toLowerCase());
  let most = 0;
  for (const cls of CALLINGS) for (const fc of [1, -1]) for (const view of ['front', 'back']){
    const kind = M.kitOf(cls), e = {id: 'h' + cls, name: cls, cls}, bx = 200, by = 100, RG = {view, x: bx, y: by, body: [0, 0], rot: 0};
    const U = recorder(), O = recorder();
    M.noteView(e, {view, body: [0, 0], x: bx, y: by}); M.packUnder(U.g, e, bx, by, fc, 1); M.packOver(O.g, e, bx, by, fc, 1, RG);
    const tag = `${cls} (${kind}) from the ${view}, facing ${fc > 0 ? 'right' : 'left'}`;
    if (view === 'front' && !U.fills.length) out.push(F('error', 'packs', `${tag}: nothing drawn behind the body (the roll's ends, a pack's top).`, TK));
    if (view === 'front' && !O.fills.length) out.push(F('error', 'packs', `${tag}: no straps over the chest.`, TK));
    if (view === 'back' && U.fills.length) out.push(F('error', 'packs', `${tag}: drawn under the figure from behind too (it would be hidden, and doubled).`, TK));
    if (view === 'back' && O.fills.length < 10) out.push(F('error', 'packs', `${tag}: the pack is not drawn whole from behind.`, TK));
    most = Math.max(most, U.fills.length + O.fills.length);
    for (const f of [...U.fills, ...O.fills]){ const c = String(f.c).toLowerCase();
      if (!hex(c) || !legal.has(c)) { out.push(F('error', 'packs', `${tag}: a colour outside the kit's ramps (${f.c}).`, TK)); break; }
      if (lum(c) < 18) { out.push(F('error', 'packs', `${tag}: near-black ${c}; outlines are a deep shade of the material.`, TK)); break; } }
    // where it lies, in the figure's own pixels (dx forward, dy up from the foot)
    const fig = f => ({x0: fc > 0 ? f.x - bx : bx - (f.x + f.w - 1), x1: fc > 0 ? f.x + f.w - 1 - bx : bx - f.x, y0: f.y - by, y1: f.y + f.h - 1 - by});
    if (view === 'back') for (const f of O.fills){ const b = fig(f);
      if (b.y0 < -20) { out.push(F('error', 'packs', `${tag}: drawn over the head (row ${b.y0}).`, TK)); break; }
      if (b.x1 > 6 && b.y1 > -17) { out.push(F('error', 'packs', `${tag}: drawn where the weapon hand is (column ${b.x1}).`, TK)); break; }
      if (b.x0 < -8 || b.y1 > -5) { out.push(F('error', 'packs', `${tag}: off the back (columns ${b.x0}..${b.x1}, rows ${b.y0}..${b.y1}).`, TK)); break; } }
    if (view === 'front') for (const f of O.fills){ const b = fig(f); if (b.x0 < -4 || b.x1 > 6 || b.y0 < -18 || b.y1 > -8){ out.push(F('error', 'packs', `${tag}: a strap off the chest (columns ${b.x0}..${b.x1}, rows ${b.y0}..${b.y1}).`, TK)); break; } }
    // one light from the upper left on the screen: a box's screen-left column no darker than its right one
    if (view === 'back'){ const rows = new Map(); for (const f of O.fills) if (f.w === 1 && f.h > 1) (rows.get(f.y) || rows.set(f.y, []).get(f.y)).push(f);
      for (const [, fs] of rows){ if (fs.length < 2) continue; fs.sort((a, b) => a.x - b.x); const L = fs[0], R = fs[fs.length - 1]; if (R.x - L.x >= 4 && lum(L.c) < lum(R.c) - 1){ out.push(F('error', 'packs', `${tag}: lit on the right and shaded on the left (the light is from the screen's upper left).`, TK)); break; } } } }
  if (most > 90) out.push(F('warn', 'packs', `A hero's kit takes ${most} fills a frame; keep it modest.`, TK));
  // the realm map's walkers: a kit changes the sprite in every facing, and none without it
  try { const A = await imp('src/view/realmart.js');
    for (const cls of CALLINGS) for (const face of ['r', 'f', 'b']){ const look = `${cls}|||3`, a = A.person(look, 'walk', face, 0, null), b = A.person(look, 'walk', face, 0, {kit: M.kitOf(cls)});
      if (a === b) out.push(F('error', 'packs', `The realm map's ${cls} heading ${face}: the same sprite with the kit and without (the memo's key).`, 'src/view/realmart.js')); } }
  catch (err) { if (!/Image|document|canvas|OffscreenCanvas/i.test(String(err))) out.push(F('error', 'packs', `The realm map's walkers could not be drawn: ${err.message}`, 'src/view/realmart.js')); }
  out.push(F('info', 'packs', `${CALLINGS.length} callings in ${M.KITS.length} kinds of kit, each drawn from the front and from behind either way, at most ${most} fills a hero a frame.`, TK));
  return out; }

export async function staticCheck(){
  const out = [], W = read('src/view/world.js'), MJ = read('src/main.js'), RM = read('src/view/realmmap.js'), RA = read('src/view/realmart.js'), T = read(TK);
  // the world view: drawn only for travellers(run)
  if (!/const TRV = travellers\(run\)/.test(W)) out.push(F('error', 'packs', 'The world view no longer asks travellers(run) who wears the kit.', 'src/view/world.js'));
  for (const m of W.matchAll(/pack(Under|Over)\(/g)){ const line = W.slice(W.lastIndexOf('\n', m.index), W.indexOf('\n', m.index)); if (!/\bkit\b/.test(line)) out.push(F('error', 'packs', `pack${m[1]} drawn without the travellers' gate.`, 'src/view/world.js')); }
  // who marks a run: only main.js's road scene, never a place's own scene nor one beyond the dungeon
  const marks = []; for (const f of ['src/main.js', 'src/view/world.js', 'src/view/citymap.js', 'src/view/hallmap.js', 'src/view/campmap.js', 'src/view/campwatch.js', 'src/view/dungeoncamp.js', 'src/view/hud.js']){ const s = read(f); for (const m of s.matchAll(/markTravel\(/g)) marks.push([f, s.slice(m.index, s.indexOf('\n', m.index))]); }
  if (marks.length !== 1 || marks[0][0] !== 'src/main.js') out.push(F('error', 'packs', `markTravel is called ${marks.length} times (${marks.map(m => m[0]).join(', ')}); only main.js's road scene may mark a run.`, 'src/main.js'));
  else if (!/!N\.place/.test(marks[0][1]) || !/beyond/.test(marks[0][1])) out.push(F('error', 'packs', 'The road scene is marked without leaving out a place\'s own scene and one beyond the dungeon.', 'src/main.js'));
  if (!/beyond: true/.test(MJ)) out.push(F('error', 'packs', 'A scene watched beyond the dungeon (watchBeyond) is no longer told apart from the Company\'s road.', 'src/main.js'));
  // the realm map: the Company's file and its lone travellers only
  const uses = [...RM.matchAll(/kit: kitOf\(/g)].length; if (uses < 2 || uses > 4) out.push(F('error', 'packs', `The realm map gives the kit ${uses} times; it is the Company's file (on foot, the hurt walking) and those rejoining it.`, 'src/view/realmmap.js'));
  if (!/o\.kit \|\| ''/.test(RA)) out.push(F('error', 'packs', 'The realm map\'s person memo no longer keys on the kit (a walker with a pack would share a sprite with one without).', 'src/view/realmart.js'));
  // view only
  if (/^import /m.test(T.replace(/^\/\*[\s\S]*?\*\//, '')) && /from '\.\.\/sim\//.test(T)) out.push(F('error', 'packs', 'The travel kit reads the sim: it must decide from what is drawn only.', TK));
  const { srcFiles } = await import('./lib.mjs'); for (const f of srcFiles('src/sim')) if (/travelkit/.test(read(f))) out.push(F('error', 'packs', `${f} reads the travel kit: it is view only.`, f));
  return out; }

export async function live(){
  const out = [], M = await imp(TK);
  const hero = n => ({id: n, name: n, cls: 'knight', team: 0}), A = hero('Brann'), B = Object.assign(hero('Wren'), {cls: 'ranger'}), D = Object.assign(hero('Odrin'), {downed: true}), npc = {id: 'n1', name: 'pedlar', npc: true, layers: ['tf_man_a']};
  const scene = {heroes: [A, B, D], npcs: [npc], scene: {id: 'pedlar'}}, frame = Object.assign(Object.create(scene), {heroes: [...scene.heroes, npc], home: true});
  if (M.travellers(scene)) out.push(F('error', 'packs', 'A road scene wears the kit before it is marked.', TK));
  M.markTravel(scene, true); const H = M.travellers(frame);
  if (!H || H !== scene.heroes) out.push(F('error', 'packs', 'A marked road scene\'s frame (made from it by Object.create) does not give its own heroes.', TK));
  else { if (!M.wearsKit(A, H, frame) || !M.wearsKit(B, H, frame)) out.push(F('error', 'packs', 'The Company on its road does not wear the kit.', TK));
    if (M.wearsKit(npc, frame.heroes, frame) || M.wearsKit(npc, H, frame)) out.push(F('error', 'packs', 'A person met on the road wears the Company\'s kit.', TK));
    if (M.wearsKit(D, H, frame)) out.push(F('error', 'packs', 'A downed hero is drawn with the kit.', TK)); }
  M.markTravel(scene, false); if (M.travellers(frame)) out.push(F('error', 'packs', 'A scene marked not travelling (a place\'s own) still wears the kit.', TK));
  for (const [what, run] of [['a contract', {heroes: [A], floorIdx: 0}], ['a town', {heroes: [A], town: true, home: true}], ['the Guild Quarter', {heroes: [A], home: true}], ['the camp by the road', {heroes: [A], camp: true}]])
    if (M.travellers(run) || M.travellers(Object.create(run))) out.push(F('error', 'packs', `${what} wears the kit.`, TK));
  const ek = {heroes: [A], epicKit: {rope: true}}; M.markTravel(ek, true); if (M.wearsKit(A, M.travellers(ek), ek)) out.push(F('error', 'packs', 'An epic journey\'s own pack (view/epickit.js) is doubled by the travel kit.', TK));
  return out; }

if (import.meta.url === `file://${process.argv[1]}`){
  const all = [...await data(), ...await staticCheck(), ...await live()];
  for (const f of all) console.log(f.sev.toUpperCase(), f.area, f.text);
  console.log(all.filter(f => f.sev === 'error').length ? 'packs: FAIL' : 'packs: pass'); }
