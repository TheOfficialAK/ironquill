// A shadow under everything that stands (the user, 29 Dec, of the White Downs' picture: "just ensure there's some shadows
// on all the assets as they look shadowless for some like the buildings. i don't need fancy shadow just a static shadow").
// Three gaps held shut, each at the one place every surface shares:
//   pieces    every 3D piece in the catalogue throws one (towns, sights, camps, landings, battlefields and halls lay out
//             nothing else), or hangs, or is told below why not
//   buildings every way of painting one carries what its shade is made of (sv), and the view draws it: the houses built in
//             ranges and the round tents had theirs worked out and never drawn (world.js ownShade)
//   left out  a piece's shade is left undrawn only where the ground really holds it already (view/world.js laidIn,
//             shadeLaid): the sights' small things were called baked on maps that bake none, and stood on bare ground
//   people    a figure whose art is drawn as it is (townsfolk, the household) throws one too (gfx/depth.js castOf)
// `node tools/police/shade458.mjs` prints what it finds.
import { F, read } from './lib.mjs';
import { stubCanvas } from './lush191stub.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NONE = {slagrun: 'glowing slag, run out flat along the ground', trapspikes: 'a plate let into the floor, flush with it until it goes off', px_spanlip: 'the broken bridge\'s edge, hanging over the water'};
export async function check(o = {}){ const undo = stubCanvas(), out = [], say = (t, w) => out.push(F('error', 'shade', t, w)); let n = 0;
  try { const PA = await imp('src/view/propart.js'), C = await imp('src/world/catalogue.js'), WV = await imp('src/view/world.js');
    for (const id of Object.keys(C.CATALOGUE)){ const e = C.entry(id); if (e.k !== 'model' || e.hung || NONE[id]) continue; n++; const md = (o.build || PA.buildModel)(id, 0, 1);
      if (md.noShadow || !md.solids.some(s => !s.noShadow && s.bb[5] > 1)) say(`"${id}" throws no shadow where it stands.`, 'src/view/propart.js'); }
    const laid = o.laid || ((run, d, b) => WV.shadeLaid(b, WV.laidIn(run, d))), b = {x: 4, y: 5, baked: true, B: {obj: true, w: 1, h: 1, hz: 10, sh: {_reach: .5}}}, d = {low: [{type: 'crate', x: 4, y: 5}], raidLow: null};
    if (laid({home: false}, d, b)) say('A small thing on a map that bakes no shade (a sight, a road scene) is left without one.', 'src/view/world.js');
    if (laid({home: true}, d, Object.assign({}, b, {x: 6}))) say('A piece laid beside the baked ones is left without its shade.', 'src/view/world.js');
    if (!laid({home: true}, d, b)) say('A piece the ground already shades is shaded twice.', 'src/view/world.js');
    const built = o.built || WV.ownShade; for (const [w, B] of [['A house built in ranges', {obj: true, sv: [], sh: null}], ['A house of the old kind', {sv: []}]]) if (built(B)) say(`${w} is left to bring a shadow it has not got.`, 'src/view/world.js');
    if (!built({obj: true, sh: {}})) say('A 3D piece\'s own shadow is not drawn.', 'src/view/world.js');
    if (/if \((b\.)?B\.obj\)\{ const sh/.test(read('src/view/world.js'))) say('A building painted as a piece is passed by without its shadow.', 'src/view/world.js');
    const ba = read('src/view/buildart.js').split('\n'); for (const [i, l] of ba.entries()) if (/^\s*return .*burn: null, scar/.test(l) && !/\bsv\b/.test(l)) say(`A building painted at line ${i + 1} carries nothing to make its shade of (sv).`, 'src/view/buildart.js');
    if (/if \(b\.baked\) (return|continue)/.test(read('src/view/world.js'))) say('A shadow is left out by the baked mark alone.', 'src/view/world.js');
    if (!/castOf\(/.test(read('src/view/rig.js').split('function shadowOf')[1].slice(0, 1200))) say('A figure drawn as it is throws no shadow.', 'src/view/rig.js');
  } finally { undo(); }
  out.push(F('info', 'shade', `${n} kinds of piece, each with its shadow.`)); return out; }
/* a piece that throws none and the sights' small things left out again: both must be caught */
export async function canary(){ const r = await check({build: () => ({solids: [{noShadow: true, bb: [0, 0, 0, 1, 1, 9]}]}), laid: (run, d, b) => b.baked, built: B => !!B.obj});
  return r.some(f => /throws no shadow/.test(f.text)) && r.some(f => /has not got/.test(f.text)) && r.some(f => /a sight, a road scene/.test(f.text)); }
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) for (const f of (await check()).slice(0, 20)) console.log(f.sev, f.text);
