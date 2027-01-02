/* The north's own props (M6.7, iq-m5-352, the coordinator's second pass: "every asset of the north is its own, never a
   southern piece renamed"). Each a solid of the props' ray-caster (view/propart.js), built facing +y and turned by the
   placer (turnModel), measured against a person (src/world/rules.js SCALE, a person 25 px). Registered into propart's
   tables by northProps (called at its end), so this file imports nothing of it and no import goes round in a circle.
     whalearch   a whale's jawbones raised as an arch over a way (Whalesend's square, the Skerry Coast's gates)
     whaleribs   a whale's ribs and backbone bleaching on the shingle
     tryworks    the try-works: two iron pots set in a brick hearth, its fire under them and the smoke going up
     flensedeck  the flensing deck: a timber slip with a hand winch, blubber cut in blocks, the long spades, a barrel
     fishrack    a stockfish rack (a hjell): A-frames of poles with cod hung in pairs to dry in the wind
     upboat      a clinker boat drawn up and turned keel-up on trestles for the winter, tarred black
     runestone   a standing stone carved with a band of runes in a serpent's coil, its cuts painted red
     hornstand   a valley horn three men long lying on its trestles, its bell resting on a stone
     sledge      a cargo sledge on curled runners, bundles lashed on it under a hide
     furbale     furs baled and corded on a pallet, a white fox's pelt on top
     lavvu       a herders' tent of hides on a cone of poles, the poles crossing out of its smoke hole
     snowwall    a wind wall of cut snow blocks, a curve of three courses
     icecarve    an ice carving on a snow plinth: a great bear reared up (look 1 a stag, look 2 a swan)
     loghive     hollowed log hives standing on end under bark lids, a rope ladder for the honey hunters
     logpile     the Weald's great logs stacked for the rafts, chained, their sawn ends pale
     glassoven   the glass-blowers' beehive oven of red brick, its glory hole glowing, a blowpipe on its rack
     starshard   star-glass breaking up out of the red grit, a cluster of glassy blades
     starstone   the fallen star itself: a black glassed rock in its scorched pit, fenced, a claim-flag on it
     claimstake  a claim's stake with a rag of flag and a ring of stones, a pick leant on it
     sluicebox   a sluice box on its trestles, riffles across it, a pan and a bucket under its end
     oillamp     a whale-oil lamp in a horn lantern on an iron-bound post (the north's street lamp)
     firebasket  an iron fire basket on a tall tripod, burning (the holds' and the boomtown's lamp)
     eagleperch  the eagle-keepers' perch: a T-post bound with leather, a hooded eagle on it, a bone gauntlet hung below
     hesje       a hay-drying fence of poles and wires, hay hung over it in long sheaves (the Fells' and Skerries' fields)
     turfstack   cut turves stacked to dry, brown sods in courses
     longfire    a long stone-lined hearth in the open, its fire burning down its length
     icepole     a spruce pole planted to mark the ice road, a tuft of its branches left at the top, a red rag
     mootpole    a carved timber moot-post, lumps of amber set in its faces, a ring of seats' stones round it
     armillary   the star-readers' armillary sphere on a red stone pier, its bronze rings
     hidestall   a northern stall: a trestle under a hide awning on crooked poles, its goods by look (furs, fish, amber,
                 star-glass, horn and bone)
     stavecross  a wayside post of the stave halls: a carved post with a dragon-headed bracket and a little shingled roof
   The north's dungeons (M6.8) dress their rooms with these as well and with their own:
     rootknot    great roots out of the wall knotting down into the floor, a bead of amber sap on a cut
     eyrienest   a stormwing's nest of whole branches on a ledge of rock, great feathers and a broken eggshell in it
     icestall    a market stall caught in the ice of a frozen city: its awning and its goods under a clear skin of ice
     oarrack     a ship-howe's rack of oars upright with round shields hung along it, painted in halves
     creelheap   a sea cave's creels and kelp: a willow pot on its side, coiled kelp, shells and a cork float
     lightstone  a standing stone of the lights' ring, its runes lit from inside, rime on its north face
     canopyrail  a canopy walkway's end: a split-log rail lashed to two posts, a lantern hung from it */
export function northProps(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, obox, R5, hh, K} = P;
  Object.assign(MAT, {
    bone: {r: R5('#fbf6e8', '#ece2c8', '#d6c8a6', '#b4a482', '#7e7258'), tex: 'rough'},
    blubber: {r: R5('#f4dcd0', '#dcb8a8', '#bc9080', '#94685a', '#62403a')},
    tarwood: {r: R5('#6a5a4c', '#54463a', '#40342a', '#2e241c', '#1a1410'), tex: 'grain'},
    fur: {r: R5('#c8a880', '#a88862', '#886a48', '#664e34', '#42301e'), tex: 'rough'}, whitefur: {r: R5('#ffffff', '#eef0f2', '#d6dce2', '#b2bac4', '#848c98'), tex: 'rough'},
    hide: {r: R5('#e2c89c', '#c8aa7c', '#a88a60', '#866a46', '#5a4630'), tex: 'rough'},
    redgrit: {r: R5('#d8907a', '#bc705a', '#9a5644', '#784030', '#4e281e'), tex: 'rough'}, redrock: {r: R5('#c87c64', '#a8604a', '#884a38', '#683628', '#42221a'), tex: 'block'},
    starglass: {r: R5('#f2fbff', '#c4ecfa', '#8ccfe8', '#5aa4c8', '#3a7096'), glow: 1}, glassed: {r: R5('#7a7a8c', '#5c5c6e', '#444454', '#30303e', '#1c1c26')},
    rimesnow: {r: R5('#ffffff', '#f2f6fa', '#dce6f0', '#bccada', '#8a9cb2'), tex: 'rough'}, iceclear: {r: R5('#f4fcff', '#d2eef8', '#a8d8ec', '#7ab8d8', '#4e8ab4')},
    amberlump: {r: R5('#fff0b0', '#f8c860', '#e09a30', '#b06c1c', '#704010'), glow: 1}, sodturf: {r: R5('#a8b878', '#84985a', '#667a42', '#4c5c30', '#323e20'), tex: 'rough'},
    redpaint: {r: R5('#e4685a', '#c4483c', '#a0342c', '#7a2620', '#4e1814')},
    feather: {r: R5('#eef0f2', '#ccd0d8', '#a4aab6', '#7a8290', '#4e5664'), tex: 'rough'}, kelp: {r: R5('#8a9a5a', '#6c7c42', '#525e30', '#3a4422', '#242a14'), tex: 'rough'},
    lightrune: {r: R5('#e8fff4', '#a8ffd8', '#68f0bc', '#36c896', '#1a8c6a'), glow: 1}, ringstone: {r: R5('#a8aeb8', '#8a909c', '#6e7480', '#545a66', '#383c48'), tex: 'block'},
    wicker: {r: R5('#c8a874', '#aa8a58', '#8c6e42', '#6c5230', '#46341e'), tex: 'bands'}});
  const BAND = ['leather', 'iron'];
  Object.assign(MODELS, {
    // the north's dungeons (M6.8)
    rootknot: (v) => { const s = [];
      for (let i = 0; i < 4; i++){ const x = .14 + i*.24 + (v & 1)*.04, r0 = 6 - i*.7; let p = [x, .06, 30 - i*4];
        for (let k = 1; k <= 5; k++){ const q = [x + Math.sin(k*1.3 + i)*.12, .06 + k*.13, Math.max(.6, 30 - i*4 - k*6.2)]; s.push(rod(p, q, Math.max(1.4, r0 - k*.8), k % 2 ? 'bark' : 'char')); p = q; } }
      s.push(rod([.5, .06, 40], [.3, .06, 26], 4, 'bark'), rod([.5, .06, 40], [.74, .06, 28], 3.6, 'char'));
      s.push(ell(.5, .55, .5, .42, .26, 2.4, 'earth', {noShadow: true, noLine: true}), sph(.46, .34, 9, 1.4, 'amberlump'), sph(.7, .52, 2, .9, 'amberlump'));
      return {w: 1, h: 1, solids: s}; },
    eyrienest: (v) => { const s = [];
      s.push(ell(1, .52, 0, .96, .44, 7, 'stone', {cut: [box(-1, -1, -20, 4, 3, 0, 'stone')]}));
      s.push(cone(1, .52, .8, .9, 6, 13, 'bark', {cut: [ell(1, .52, 14, .68, .32, 6, 'bark')]}), ell(1, .52, 9, .66, .3, 1.6, 'straw', {noLine: true}));
      for (let k = 0; k < 18; k++){ const a = k/18*Math.PI*2 + v*.4, r0 = .7 + (k % 3)*.06, r1 = .96 - (k % 2)*.08; s.push(rod([1 + Math.cos(a)*r0, .52 + Math.sin(a)*r0*.44, 12 + (k % 3)], [1 + Math.cos(a + .7)*r1, .52 + Math.sin(a + .7)*r1*.44, 6 + (k % 4)], 1.2, k % 5 === 2 ? 'bone' : k % 2 ? 'bark' : 'char')); }
      for (const [x, y, a] of [[.6, .4, .3], [1.3, .62, -.5], [1.1, .3, 1]]) s.push(obox([x, y, 11], [Math.cos(a), Math.sin(a)*.5, .4], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1], 9, 1.6, .35, 'feather'));
      if (!(v & 1)) s.push(ell(1.05, .55, 10.5, .14, .1, 2.6, 'bone', {cut: [box(.9, .3, 11.5, 1.3, .8, 20, 'bone')]}));
      return {w: 2, h: 1, solids: s}; },
    icestall: (v) => { const s = [], ware = ['fur', 'bone', 'amberlump', 'hide'][v & 3];
      s.push(box(.12, .3, 0, 1.88, .7, 12, 'tarwood'), box(.08, .26, 12, 1.92, .74, 13.6, 'oak'));
      for (const x of [.14, 1.86]) s.push(rod([x, .76, 0], [x, .76, 30], .9, 'oak'), rod([x, .2, 0], [x, .2, 34], .9, 'oak'));
      s.push(obox([1, .48, 32], [1, 0, 0], [0, .94, -.34], [0, .34, .94], .98*K, .3*K, .6, 'canvas'));
      for (let i = 0; i < 5; i++) s.push(ell(.36 + i*.32, .5, 14.5, .11, .1, 1.6, ware, {noLine: true}));
      for (let i = 0; i < 9; i++){ const x = .1 + i*.22, l = 4 + ((i*7 + v) % 5)*1.6; s.push(cone(x, .78, .04, 0, 30 - l, 30, 'iceclear', {noLine: true})); }
      s.push(obox([1, .48, 33.2], [1, 0, 0], [0, .94, -.34], [0, .34, .94], .98*K, .3*K, .5, 'rimesnow', {noLine: true}));
      s.push(box(.1, .76, 0, .5, .92, 9, 'iceclear'), box(1.3, .74, 0, 1.9, .92, 6, 'iceclear'), ell(1, .5, 0, 1, .46, 1.4, 'rimesnow', {noShadow: true, noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    oarrack: (v) => { const s = [];
      s.push(box(.06, .1, 0, 1.94, .24, 2.4, 'tarwood'), box(.06, .1, 22, 1.94, .2, 24, 'tarwood'));
      for (let i = 0; i < 7; i++){ const x = .18 + i*.27; s.push(rod([x, .18, 1.2], [x + .02, .16, 40], .7, 'grey'), obox([x + .02, .2, 36], [0, 0, 1], [1, 0, 0], [0, 1, 0], 6, .07*K, .3, 'grey')); }
      const paint = [['redpaint', 'iron'], ['wool', 'redpaint'], ['gold', 'tarwood']][v % 3];
      for (let i = 0; i < 3; i++){ const x = .42 + i*.58; s.push(cyl(x, .3, .23, 14, 15.4, paint[i % 2 ? 1 : 0], {}), sph(x, .32, 14.8, 1.3, 'iron')); }
      return {w: 2, h: 1, solids: s}; },
    creelheap: (v) => { const s = [];
      s.push(rod([.12, .5, 5], [.62, .5, 5], 5, 'wicker', {cut: [rod([.08, .5, 5], [.58, .5, 5], 3.8, 'wicker')]}));
      for (const x of [.16, .3, .44, .58]) s.push(rod([x, .5, 5], [x + .01, .5, 5], 5.6, 'tarwood', {noLine: true, cut: [rod([x - .05, .5, 5], [x + .06, .5, 5], 5, 'tarwood')]}));
      for (let k = 0; k < 5; k++) s.push(rod([.66 + k*.05, .3 + (k % 2)*.4, .4], [.9 - k*.03, .5 + Math.sin(k)*.3, .6], 1.4, 'kelp', {noLine: true}));
      for (const [x, y] of [[.7, .8], [.2, .82], [.84, .22]]) s.push(cone(x, y, .06, .01, 0, 1.6, 'bone', {noLine: true}));
      if (v & 1) s.push(sph(.56, .2, 1.4, 1.4, 'redpaint'));
      s.push(rod([.4, .76, .5], [.9, .9, .5], .5, 'rope', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    lightstone: (v) => { const s = [], h = 34 + (v & 1)*8;
      s.push(obox([.5, .5, h/2], [1, 0, .06], [0, 1, 0], [-.06, 0, 1], .36*K, .2*K, h/2, 'ringstone'), ell(.5, .5, .3, .34, .26, 1.4, 'earth', {noShadow: true, noLine: true}));
      for (let k = 0; k < 6; k++) s.push(box(.42 + (k % 2)*.08, .69, 8 + k*4.6, .5 + (k % 2)*.08, .72, 10.2 + k*4.6, 'lightrune', {noLine: true}));
      s.push(ell(.5, .5, h + .4, .2, .1, 2, 'rimesnow', {noLine: true}), box(.2, .3, 0, .8, .32, h*.7, 'rime', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    canopyrail: (v) => { const s = [];
      for (const x of [.12, 1.88]) s.push(cyl(x, .5, .08, 0, 28, 'bark'), cyl(x, .5, .1, 26, 29, 'bark'));
      s.push(rod([.12, .5, 24], [1.88, .5, 24], 1.8, 'wood'), rod([.12, .5, 13], [1.88, .5, 13], 1.4, 'wood'));
      for (const x of [.12, 1.88]) for (const z of [13, 24]) s.push(cyl(x, .5, .11, z - 1.2, z + 1.2, 'rope', {noLine: true}));
      if (!(v & 1)) s.push(rod([1.2, .5, 24], [1.2, .5, 18], .4, 'rope', {noLine: true}), box(1.15, .45, 13.4, 1.25, .55, 17.8, 'iron'), box(1.17, .47, 14, 1.23, .53, 17, 'glassamber', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    whalearch: (v) => { const s = [], seg = 9;
      // two jawbones, each a long curve of tapering bone from the ground up to meet above the way; the tips lashed
      for (const sd of [-1, 1]) for (let i = 0; i < seg; i++){ const a0 = i/seg, a1 = (i + 1)/seg, x0 = 1 + sd*(.95 - .9*Math.pow(a0, 1.6)), x1 = 1 + sd*(.95 - .9*Math.pow(a1, 1.6));
        const z0 = Math.sin(a0*Math.PI/2)*52, z1 = Math.sin(a1*Math.PI/2)*52, r = 2.8 - a0*1.6; s.push(rod([x0, .5, z0], [x1, .5, z1], r, 'bone')); }
      s.push(cyl(1, .5, .08, 49, 53, 'rope', {noLine: true}), ell(.1, .5, 2, .22, .2, 3, 'stone'), ell(1.9, .5, 2, .22, .2, 3, 'stone'));
      if (v & 1) s.push(rod([1.04, .5, 50], [1.08, .55, 38], .6, 'rope', {noLine: true}), sph(1.08, .55, 37, 1.6, 'iron'));      // a ship's bell hung under it
      return {w: 2, h: 1, solids: s}; },
    whaleribs: (v) => { const s = [];
      s.push(ell(1.5, 1, 1, 1.4, .3, 3, 'bone', {cut: [box(-1, -1, -20, 4, 3, 0, 'bone')]}));      // the backbone half sunk
      for (let i = 0; i < 6; i++){ const x = .5 + i*.4, ht = 18 - Math.abs(i - 2)*2.4, lean = (hh(i, v, 31) - .5)*.1;
        for (const sd of [-1, 1]){ s.push(rod([x, 1 + sd*.12, 2], [x + lean, 1 + sd*.7, ht*.7], 1.5 - i*.08, 'bone'), rod([x + lean, 1 + sd*.7, ht*.7], [x + lean*2, 1 + sd*.62, ht], 1.1, 'bone')); } }
      s.push(ell(2.55, 1.1, 3, .4, .32, 5, 'bone'));      // the skull's stub at the end
      return {w: 3, h: 2, solids: s}; },
    tryworks: (v) => { const s = [];
      s.push(box(.08, .2, 0, 1.92, 1.8, 13, 'brick'), box(.04, .16, 13, 1.96, 1.84, 15, 'stone'));
      for (const x of [.6, 1.4]){ s.push(cyl(x, 1, .34, 9, 16, 'iron', {cut: [cyl(x, 1, .28, 12, 20, 'iron')]}), cyl(x, 1, .29, 13, 13.6, 'blubber', {noLine: true})); }
      s.push(box(.3, 1.8, 1, .9, 1.86, 7, 'ember', {noLine: true}), box(1.1, 1.8, 1, 1.7, 1.86, 7, 'ember', {noLine: true}), box(.2, 1.79, 7, 1.8, 1.82, 8, 'soot', {noLine: true}));      // the fire's mouths
      s.push(box(.1, .2, 15, .5, .6, 34, 'brick'), box(.06, .16, 34, .54, .64, 36, 'soot'));      // the chimney at the back corner
      s.push(cyl(1.75, .45, .2, 0, 9, 'tarwood'), cyl(1.75, .45, .21, 3, 4, 'iron', {noLine: true}));      // a barrel of oil
      return {w: 2, h: 2, solids: s, chim: [[.3, .4, 36, 1], [1, 1, 16, 2]]}; },
    flensedeck: (v) => { const s = [];
      s.push(obox([1.5, 1, 3], [1, 0, 0], [0, 1, 0], [0, 0, 1], 1.45*K, .95*K, 3, 'tarwood'));      // the deck
      for (let i = 0; i < 7; i++) s.push(box(.1 + i*.42, .06, 6, .14 + i*.42, 1.94, 6.4, 'soot', {noLine: true}));
      s.push(cyl(.35, .3, .14, 6, 26, 'oak'), box(.2, .24, 18, .5, .36, 21, 'oak'), rod([.35, .3, 26], [1.8, 1.1, 14], .5, 'rope', {noLine: true}));      // the winch post and its fall
      for (let k = 0; k < 4; k++){ const x = 1.3 + (k % 2)*.5, y = .6 + (k >> 1)*.55; s.push(box(x - .2, y - .16, 6, x + .2, y + .16, 6 + 4 + (k & 1)*2, 'blubber')); }
      s.push(rod([2.7, .3, 6], [2.5, .2, 30], .6, 'oak'), box(2.45, .1, 28, 2.6, .3, 33, 'iron'), rod([2.85, .4, 6], [2.68, .3, 28], .6, 'oak'));      // the flensing spades leant on the rail
      s.push(cyl(2.6, 1.6, .2, 6, 15, 'tarwood'), cyl(2.6, 1.6, .21, 9, 10, 'iron', {noLine: true}));
      return {w: 3, h: 2, solids: s}; },
    fishrack: (v) => { const s = [], m = v & 1 ? 'grey' : 'wood';
      for (const x of [.15, 1.85]){ s.push(rod([x, .2, 0], [x, .5, 30], 1.1, m), rod([x, .8, 0], [x, .5, 30], 1.1, m)); }
      for (const z of [29, 22, 15]) s.push(rod([.05, .5, z], [1.95, .5, z], .8, m));
      for (const z of [29, 22, 15]) for (let i = 0; i < 8; i++){ const x = .3 + i*.2, sw = (hh(i, z, v + 41) - .5)*.06; for (const sd of [-1, 1]) s.push(ell(x + sw, .5 + sd*.1, z - 4, .055, .04, 4, 'fish', {noLine: true})); }
      return {w: 2, h: 1, solids: s}; },
    upboat: (v) => { const s = [];
      for (const x of [.5, 1.5]) s.push(box(x - .06, .25, 0, x + .06, .75, 8, 'wood'), box(x - .1, .2, 8, x + .1, .8, 9, 'wood'));
      s.push(ell(1, .5, 9, .98, .42, 9, 'tarwood', {cut: [box(-1, -1, -10, 3, 2, 9, 'wood')]}), rod([.04, .5, 9], [1.96, .5, 9], 1, 'oak'));
      for (const z of [11, 13.5, 16]) s.push(ell(1, .5, 9, .97, .43, z - 9 + .3, 'black', {noLine: true, cut: [box(-1, -1, -10, 3, 2, z, 'wood'), box(-1, -1, z + .6, 3, 2, 40, 'wood')]}));      // the clinker strakes' lands
      return {w: 2, h: 1, solids: s}; },
    runestone: (v) => { const s = [], m = v & 2 ? 'redrock' : 'crag', ht = 34 + (v & 1)*8;
      s.push(obox([.5, .5, ht/2], [1, 0, 0], [0, 1, 0], [0, 0, 1], 5.2, 2.4, ht/2, m), ell(.5, .5, ht, .32, .15, 3, m));
      for (let i = 0; i < 9; i++){ const z = 6 + i*(ht - 12)/9, x = .5 + Math.sin(i*.8)*.16; s.push(box(x - .05, .34, z, x + .05, .36, z + 2.4, 'redpaint', {noLine: true})); }      // the serpent band down its face, cut and painted
      for (let i = 0; i < 4; i++) s.push(box(.28 + i*.12, .34, ht - 8 - (i & 1)*3, .32 + i*.12, .36, ht - 5, 'redpaint', {noLine: true}));
      s.push(ell(.5, .5, 0, .4, .3, 2, 'lichen', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    hornstand: (v) => { const s = [];
      for (const x of [.6, 1.4]) s.push(rod([x, .3, 0], [x, .5, 10], 1, 'oak'), rod([x, .7, 0], [x, .5, 10], 1, 'oak'));
      for (let i = 0; i < 8; i++){ const a = i/8, b = (i + 1)/8; s.push(rod([.15 + a*1.6, .5, 11 - a*4], [.15 + b*1.6, .5, 11 - b*4], .9 + a*1.6, 'wood')); }
      for (const a of [.2, .45, .7]) s.push(cyl(.15 + a*1.6, .5, (1.2 + a*1.8)/16 + .02, 10.5 - a*4, 12 - a*4, 'bark', {noLine: true}));
      s.push(ell(1.82, .5, 6, .14, .3, 6, 'wood', {cut: [ell(1.86, .5, 6, .1, .26, 5, 'wood')]}), ell(1.85, .5, 1.5, .2, .2, 2, 'stone'));      // the bell on its stone
      return {w: 2, h: 1, solids: s}; },
    sledge: (v) => { const s = [], load = ['hide', 'fur', 'wool', 'tarwood'][v & 3];
      for (const y of [.22, .78]){ s.push(box(.1, y - .04, 0, 1.75, y + .04, 1.5, 'oak'), rod([1.75, y, .8], [1.95, y, 5], .9, 'oak'), rod([1.95, y, 5], [1.85, y, 8], .7, 'oak'));
        for (const x of [.4, 1, 1.5]) s.push(rod([x, y, 1.5], [x, y, 5], .6, 'oak')); }
      s.push(box(.1, .15, 5, 1.7, .85, 6.2, 'wood'), ell(.9, .5, 9, .7, .32, 5, load), rod([.4, .1, 10], [.4, .9, 10], .45, 'rope', {noLine: true}), rod([1.3, .1, 10], [1.3, .9, 10], .45, 'rope', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    furbale: (v) => { const s = [];
      s.push(box(.12, .14, 0, .88, .86, 2, 'wood'));
      for (let k = 0; k < 3; k++) s.push(ell(.5, .5, 4 + k*4, .36 - k*.03, .32 - k*.03, 2.6, ['fur', 'chestnut', 'fur'][(k + v) % 3]));
      s.push(ell(.5, .48, 15, .28, .2, 2, v & 1 ? 'whitefur' : 'fur'), rod([.16, .5, 3], [.16, .5, 13], .45, 'rope', {noLine: true}), rod([.84, .5, 3], [.84, .5, 13], .45, 'rope', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    lavvu: (v) => { const s = [], m = v & 1 ? 'hide' : 'leather', R = z => .93 - z/42*.82, at = (a, z, o = 0) => [1 + Math.cos(a)*(R(z) + o), 1 + Math.sin(a)*(R(z) + o), z];
      s.push(cone(1, 1, .92, .1, 0, 42, m, {cut: [box(.8, 1.5, 0, 1.2, 2.2, 17, m)]}));      // the cover, open on the front
      s.push(box(.82, 1.42, 0, 1.18, 1.7, 15, 'soot', {noLine: true}), box(.92, 1.6, 2, 1.08, 1.74, 9, 'ember', {noLine: true}), box(.84, 1.4, 0, 1.16, 1.9, 1.2, 'hide', {noLine: true}));      // somebody's lamp inside, and a skin on the floor
      for (let k = 0; k < 13; k++){ const a = k/13*Math.PI*2 + .22 + (k % 3)*.07; if (Math.abs(a - Math.PI/2) < .34) continue; s.push(rod(at(a, 0, .015), at(a + .05, 27 + (k*5) % 11, .005), 1.5 - (k % 2)*.4, m, {noLine: true})); }      // it hangs in folds between its poles, deepest at the foot
      s.push(rod(at(Math.PI/2 + .3, 1, .05), at(Math.PI/2 + .16, 17, .03), 2, m), rod(at(Math.PI/2 + .42, 0, .1), at(Math.PI/2 + .22, 14, .06), 1.6, m, {noLine: true}));      // the flap, turned back
      for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2 + .3; s.push(rod([1 + Math.cos(a)*.1, 1 + Math.sin(a)*.1, 38], [1 + Math.cos(a)*.24, 1 + Math.sin(a)*.24, 52], .6, 'wood', {noLine: true})); }
      for (let k = 0; k < 5; k++){ const a = k/5*Math.PI*2 + .9 + (k % 3)*.09; if (Math.abs(a - Math.PI/2) < .34) continue; s.push(rod(at(a, 0, .04), at(a, 41, .02), .55, k % 2 ? 'tarwood' : 'wood', {noLine: true})); }      // a few poles laid over the hides to hold them down
      for (const [a, z, l] of [[.2, 9, .5], [2.3, 14, .4], [5.9, 24, .4], [.6, 30, .3]]) s.push(rod(at(a, z, .03), at(a + l, z + 1.5, .03), .4, 'soot', {noLine: true}));      // where one hide is stitched to the next
      return {w: 2, h: 2, solids: s, chim: [[1, 1, 46, 6]]}; },
    snowwall: (v) => { const s = [];
      for (let c = 0; c < 3; c++) for (let i = 0; i < 5 - c; i++){ const x = .25 + i*.38 + c*.19, y = .55 - Math.sin((x/2)*Math.PI)*.25; s.push(box(x - .18, y - .14, c*6, x + .18, y + .14, c*6 + 5.6, 'rimesnow')); }
      return {w: 2, h: 1, solids: s}; },
    icecarve: (v) => { const s = [], k = v % 3;
      s.push(box(.12, .14, 0, .88, .86, 6, 'rimesnow'));
      if (k === 0){ s.push(ell(.5, .5, 16, .22, .18, 9, 'iceclear'), ell(.5, .46, 27, .16, .14, 5, 'iceclear'), ell(.5, .38, 29, .08, .08, 2, 'iceclear'));      // a bear reared up
        for (const sd of [-1, 1]) s.push(rod([.5 + sd*.18, .44, 22], [.5 + sd*.3, .3, 28], 2, 'iceclear')); }
      else if (k === 1){ s.push(ell(.5, .5, 14, .28, .14, 5, 'iceclear'), rod([.3, .5, 6], [.32, .5, 12], 1.4, 'iceclear'), rod([.7, .5, 6], [.68, .5, 12], 1.4, 'iceclear'), rod([.74, .5, 16], [.82, .5, 24], 1.6, 'iceclear'), ell(.84, .5, 25, .08, .06, 2.4, 'iceclear'));
        for (const sd of [-1, 1]) s.push(rod([.84, .5 + sd*.03, 26], [.74, .5 + sd*.14, 34], .6, 'iceclear')); }      // a stag
      else s.push(ell(.5, .55, 12, .3, .2, 6, 'iceclear'), rod([.3, .55, 14], [.26, .5, 26], 1.8, 'iceclear'), ell(.3, .46, 27, .09, .06, 2, 'iceclear'), ell(.66, .62, 17, .2, .1, 7, 'iceclear'));      // a swan
      return {w: 1, h: 1, solids: s}; },
    loghive: (v) => { const s = [];
      for (const [x, y, h] of [[.3, .35, 18], [.7, .4, 14], [.48, .72, 16]]){ s.push(cyl(x, y, .16, 0, h, 'bark'), cyl(x, y, .2, h, h + 1.6, 'bark'), box(x - .03, y + .14, h*.45, x + .03, y + .17, h*.45 + 1.4, 'soot', {noLine: true})); }
      if (v & 1) for (let i = 0; i < 6; i++) s.push(rod([.88, .2, i*5], [.9, .2, i*5 + 5], .45, 'rope', {noLine: true}), rod([.86, .17, i*5 + 2.5], [.94, .23, i*5 + 2.5], .4, 'oak', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    logpile: (v) => { const s = [];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++){ const y = .2 + i*.2 + r*.1, z = 3 + r*5.4; s.push(rod([.05, y, z], [1.95, y, z], 3, 'bark'), cyl(.04, y, .17, z - 3, z + 3, 'livewood', {noLine: true})); }
      s.push(rod([.6, .1, 0], [.6, .6, 15], .5, 'iron', {noLine: true}), rod([1.4, .1, 0], [1.4, .6, 15], .5, 'iron', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    glassoven: (v) => { const s = [];
      s.push(ell(1, 1, 0, .92, .92, 26, 'brick', {cut: [box(-1, -1, -40, 3, 3, 0, 'brick')]}), cyl(1, 1, .3, 22, 34, 'brick'));
      s.push(ell(1, 1.85, 9, .2, .1, 5, 'ember', {noLine: true}), ell(.35, 1.62, 6, .14, .08, 3, 'ember', {noLine: true}));      // the glory hole and the annealing mouth glowing
      s.push(rod([1.6, 1.9, 0], [1.75, 1.75, 22], .7, 'iron'), sph(1.75, 1.75, 22, 1.4, 'glassamber'));
      return {w: 2, h: 2, solids: s, chim: [[1, 1, 34, 1]]}; },
    starshard: (v) => { const s = [], n = 4 + (v & 3);
      s.push(ell(.5, .5, 0, .44, .38, 3, 'redgrit', {noLine: true}));
      for (let i = 0; i < n; i++){ const a = hh(i, v, 51)*Math.PI*2, d = hh(i, v, 52)*.22, ht = 10 + hh(i, v, 53)*18, x = .5 + Math.cos(a)*d, y = .5 + Math.sin(a)*d;
        s.push(cone(x, y, .1 + hh(i, v, 54)*.08, .015, 0, ht, i % 3 ? 'starglass' : 'iceclear')); }
      return {w: 1, h: 1, solids: s}; },
    starstone: (v) => { const s = [];
      s.push(cyl(1, 1, .95, 0, 2, 'glassed', {cut: [cyl(1, 1, .75, 1, 6, 'glassed')]}), ell(1, 1, 3, .55, .45, 12, 'glassed'), ell(.82, .84, 10, .26, .2, 7, 'skyiron'));
      for (let i = 0; i < 5; i++){ const a = i/5*Math.PI*2; s.push(cone(1 + Math.cos(a)*.6, 1 + Math.sin(a)*.6, .05, .01, 0, 6, 'starglass')); }
      for (const [x, y] of [[.1, .1], [1.9, .1], [.1, 1.9], [1.9, 1.9]]) s.push(rod([x, y, 0], [x, y, 14], .8, 'wood'));
      for (const [a, b] of [[[.1, .1], [1.9, .1]], [[1.9, .1], [1.9, 1.9]], [[1.9, 1.9], [.1, 1.9]], [[.1, 1.9], [.1, .1]]]) s.push(rod([...a, 11], [...b, 11], .45, 'rope', {noLine: true}));
      s.push(rod([1.2, .95, 14], [1.2, .95, 30], .5, 'oak'), box(1.22, .93, 24, 1.55, .97, 30, 'red', {noLine: true}));
      return {w: 2, h: 2, solids: s}; },
    claimstake: (v) => { const s = [];
      for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2; s.push(ell(.5 + Math.cos(a)*.26, .5 + Math.sin(a)*.26, 1.5, .1, .08, 2, 'redrock')); }
      s.push(rod([.5, .5, 0], [.5, .5, 22], .8, 'wood'), box(.52, .48, 16, .82, .52, 21, ['red', 'blue', 'ochre', 'green'][v & 3], {noLine: true}));
      s.push(rod([.25, .3, 0], [.42, .45, 14], .5, 'oak'), box(.36, .38, 13, .5, .52, 14.5, 'iron'));
      return {w: 1, h: 1, solids: s}; },
    sluicebox: (v) => { const s = [];
      for (const x of [.25, 1.75]) s.push(box(x - .05, .3, 0, x + .05, .7, x < 1 ? 10 : 6, 'wood'));
      s.push(obox([1, .5, 8], [1, 0, -.08], [0, 1, 0], [.08, 0, 1], 15.5, 4, 1.2, 'wood'));
      for (let i = 0; i < 5; i++) s.push(box(.45 + i*.25, .3, 9.6 - i*.3, .5 + i*.25, .7, 10.6 - i*.3, 'oak', {noLine: true}));
      s.push(cyl(1.88, .5, .16, 0, 2, 'iron', {cut: [cyl(1.88, .5, .12, 1, 3, 'iron')]}), cyl(1.6, .9, .1, 0, 5, 'wood'));
      return {w: 2, h: 1, solids: s}; },
    oillamp: (v) => { const s = [];
      s.push(box(.42, .42, 0, .58, .58, 26, 'tarwood'), box(.4, .4, 8, .6, .6, 9, 'iron', {noLine: true}), box(.4, .4, 18, .6, .6, 19, 'iron', {noLine: true}));
      s.push(rod([.5, .5, 26], [.5, .2, 27], .6, 'iron'), box(.4, .1, 18, .6, .3, 25, 'lampglass'), gable(.38, .08, .62, .32, 25, 28, 'y', 'iron'));
      return {w: 1, h: 1, solids: s}; },
    firebasket: (v) => { const s = [];
      for (let k = 0; k < 3; k++){ const a = k/3*Math.PI*2; s.push(rod([.5 + Math.cos(a)*.32, .5 + Math.sin(a)*.32, 0], [.5, .5, 24], .8, 'iron')); }
      s.push(cyl(.5, .5, .2, 24, 29, 'iron', {cut: [cyl(.5, .5, .17, 25, 32, 'iron')]}), ell(.5, .5, 28, .16, .16, 2, 'ember', {noLine: true}));
      return {w: 1, h: 1, solids: s, chim: [[.5, .5, 31, 1]]}; },
    eagleperch: (v) => { const s = [];
      s.push(cyl(.5, .5, .08, 0, 30, 'oak'), rod([.32, .5, 30], [.68, .5, 30], .9, 'oak'), cyl(.5, .5, .09, 20, 22, 'leather', {noLine: true}));
      s.push(ell(.45, .5, 36, .17, .14, 7, 'chestnut'), ell(.3, .5, 35, .07, .13, 6, 'leather'), ell(.6, .5, 35, .07, .13, 6, 'leather'), ell(.45, .44, 45, .1, .1, 3.6, v & 1 ? 'pale' : 'chestnut'), ell(.45, .36, 45, .05, .05, 2, 'leather', {noLine: true}), rod([.45, .52, 30], [.45, .7, 26], 1.6, 'chestnut'));      // the eagle, hooded, wings folded, its tail hanging
      s.push(rod([.5, .58, 22], [.56, .64, 14], .5, 'leather', {noLine: true}), ell(.57, .65, 13, .06, .05, 3, 'leather'));
      return {w: 1, h: 1, solids: s}; },
    hesje: (v) => { const s = [];
      for (const x of [.1, 1, 1.9]) s.push(rod([x, .5, 0], [x, .5, 22], .8, 'grey'));
      for (const z of [8, 14, 20]) s.push(rod([.08, .5, z], [1.92, .5, z], .35, 'iron', {noLine: true}));
      for (let i = 0; i < 9; i++){ const x = .2 + i*.2; s.push(ell(x, .5, 16, .1, .14, 6, 'hay', {noLine: i % 2})); }
      return {w: 2, h: 1, solids: s}; },
    turfstack: (v) => { const s = [];
      for (let c = 0; c < 4; c++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++){ if (c === 3 && (i + j) % 2) continue; s.push(box(.12 + i*.38, .14 + j*.36, c*3.4, .46 + i*.38, .46 + j*.36, c*3.4 + 3.2, c === 3 ? 'sodturf' : 'peat')); }
      return {w: 1, h: 1, solids: s}; },
    longfire: (v) => { const s = [];
      for (let i = 0; i < 9; i++){ const x = .15 + i*.21; for (const y of [.25, .75]) s.push(ell(x, y, 1.5, .11, .09, 2.2, 'stone')); }
      s.push(box(.25, .34, 0, 1.75, .66, 1.2, 'char', {noLine: true}));
      for (let i = 0; i < 6; i++) s.push(rod([.35 + i*.24, .35, 1.5], [.45 + i*.24, .65, 3.5], 1, 'char', {noLine: true}));
      for (let i = 0; i < 5; i++) s.push(cone(.4 + i*.3, .5, .1, .01, 2, 7 + (i & 1)*3, 'fire', {noLine: true, noShadow: true}));
      return {w: 2, h: 1, solids: s, chim: [[.6, .5, 10, 1], [1.4, .5, 10, 1]]}; },
    icepole: (v) => { const s = [];
      s.push(ell(.5, .5, 0, .2, .2, 2, 'rimesnow'), cyl(.5, .5, .05, 0, 30, 'bark'));
      for (let i = 0; i < 4; i++){ const a = i*1.7 + v; s.push(rod([.5, .5, 26 + i], [.5 + Math.cos(a)*.18, .5 + Math.sin(a)*.18, 24 + i], .7, 'pine', {noLine: true})); }
      s.push(box(.52, .48, 20, .7, .52, 23, 'red', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    mootpole: (v) => { const s = [];
      for (let i = 0; i < 8; i++){ const a = i/8*Math.PI*2; s.push(ell(1 + Math.cos(a)*.78, 1 + Math.sin(a)*.78, 2, .16, .12, 3, 'stone')); }
      s.push(cyl(1, 1, .2, 0, 44, 'livewood'), cone(1, 1, .24, .2, 0, 6, 'livewood'));
      for (let i = 0; i < 4; i++){ const z = 10 + i*9; s.push(cyl(1, 1, .22, z, z + 1.4, 'carved', {noLine: true}), sph(1 + Math.cos(i)*.18, 1 + Math.sin(i)*.18, z + 4, 1.8, 'amberlump')); }
      s.push(ell(1, 1, 47, .24, .24, 4, 'carved'));
      return {w: 2, h: 2, solids: s}; },
    armillary: (v) => { const s = [];
      s.push(box(.3, .3, 0, .7, .7, 14, 'redrock'), box(.26, .26, 14, .74, .74, 16, 'redrock'));
      const ring = (ax, tilt, rr) => { for (let i = 0; i < 16; i++){ const a0 = i/16*Math.PI*2, a1 = (i + 1)/16*Math.PI*2, P0 = pt(ax, tilt, a0, rr), P1 = pt(ax, tilt, a1, rr); s.push(rod(P0, P1, 1, 'bronze')); } };
      const pt = (ax, tilt, a, rr) => { const c = Math.cos(a)*rr, d = Math.sin(a)*rr; return ax ? [.5 + c, .5 + d*Math.sin(tilt), 28 + d*K*Math.cos(tilt)] : [.5 + d*Math.sin(tilt)*.2, .5 + c, 28 + d*K]; };
      ring(1, Math.PI/2, .44); ring(0, 0, .44); ring(1, .5, .4);
      s.push(rod([.5, .5, 16], [.5, .5, 40], .7, 'bronze'), sph(.5, .5, 28, 2.4, 'gold'));
      return {w: 1, h: 1, solids: s}; },
    hidestall: (v) => { const s = [], k = v & 3, goods = [['fur', 'whitefur', 'chestnut'], ['fish', 'fish', 'seal'], ['amberlump', 'pamber', 'amberlump'], ['starglass', 'glassteal', 'iceclear']][k];
      for (const [x, y] of [[.1, .15], [1.9, .15], [.15, .85], [1.85, .85]]) s.push(rod([x, y, 0], [x + (x < 1 ? .04 : -.04), y, y < .5 ? 30 : 22], .9, 'wood'));
      s.push(obox([1, .5, 26], [1, 0, 0], [0, .9, -.4], [0, .4, .9], .9*K, .45*K, .5, v & 4 ? 'leather' : 'hide'));      // the hide awning, sloped down to the front
      s.push(box(.2, .55, 9, 1.8, .95, 10.5, 'wood'), box(.25, .6, 0, .35, .9, 9, 'wood'), box(1.65, .6, 0, 1.75, .9, 9, 'wood'));      // the trestle
      for (let i = 0; i < 6; i++){ const x = .35 + i*.25, m = goods[i % 3]; s.push(k === 3 ? cone(x, .74, .06, .01, 10.5, 15, m) : ell(x, .75, 12, .11, .13, 1.8, m)); }
      if (k === 0) s.push(obox([1, .2, 18], [1, 0, 0], [0, 0, 1], [0, 1, 0], 12, 7, .3, 'whitefur', {noLine: true}));      // a pelt hung across the back
      if (k === 1) for (let i = 0; i < 6; i++) s.push(ell(.4 + i*.24, .2, 20, .05, .04, 4, 'fish', {noLine: true}));
      /* after x_props_nature (iq-m5-353): a stag's skull and antlers on the front post, the trader's horn lantern on the
         other, a corded crate and a bundle of hides at the trestle's end */
      s.push(ell(1.85, .85, 23.4, .07, .08, 1.6, 'bone'), ell(1.85, .93, 22.6, .04, .05, 1, 'bone'));      // the skull, its muzzle to the street
      for (const sd of [-1, 1]){ s.push(rod([1.85, .85 + sd*.05, 24.4], [1.85, .85 + sd*.22, 28], .5, 'bone'), rod([1.85, .85 + sd*.22, 28], [1.85, .85 + sd*.3, 31], .4, 'bone'), rod([1.85, .85 + sd*.16, 26.6], [1.85, .85 + sd*.26, 27.6], .35, 'bone')); }      // its antlers, tined
      s.push(rod([.15, .85, 21], [.15, .97, 21], .3, 'iron'), box(.11, .94, 16.6, .21, 1.02, 20, 'bone'), box(.12, .95, 17.2, .2, 1.01, 19.4, 'lampglass', {noLine: true}));      // the horn lantern
      s.push(box(-.18, .55, 0, .12, .92, 4.6, 'wood'), box(-.19, .54, 2, .13, .93, 2.6, 'rope', {noLine: true}), ell(2.06, .7, 1.4, .12, .2, 1.4, k === 0 ? 'chestnut' : 'hide'));
      return {w: 2, h: 1, solids: s}; },
    stavecross: (v) => { const s = [];
      s.push(box(.42, .42, 0, .58, .58, 30, 'tarwood'), gable(.26, .26, .74, .74, 30, 36, 'x', 'shingle'));
      s.push(rod([.5, .58, 24], [.5, .9, 28], 1, 'tarwood'), ell(.5, .94, 29, .06, .07, 2.4, 'tarwood'), rod([.5, .97, 30], [.5, 1.02, 32], .5, 'tarwood'));      // the dragon's head bracket
      for (let i = 0; i < 4; i++) s.push(box(.4, .41, 6 + i*5, .6, .43, 8 + i*5, i & 1 ? 'redpaint' : 'ochre', {noLine: true}));
      return {w: 1, h: 1, solids: s}; }});
  if (!MAT.peat) MAT.peat = MAT.earth; if (!MAT.pamber) MAT.pamber = MAT.amberlump;
  Object.assign(MAT, {feltw: {r: R5('#f4eee0', '#e2d8c2', '#c8bca0', '#a89a7c', '#766a52'), tex: 'rough'}, feltg: {r: R5('#cfc4ae', '#b4a68c', '#968870', '#766a54', '#4e4636'), tex: 'rough'},
    feltd: {r: R5('#a89480', '#8a7662', '#6e5c4a', '#544436', '#362a20'), tex: 'rough'}, doorpaint: {r: R5('#f0a060', '#d87a3a', '#b05a26', '#84401a', '#522610')}, doorblue: {r: R5('#7aa8d8', '#5482b8', '#3c6296', '#2a4672', '#1a2c4a')}});
  /* Whalesend's whale-bone furniture (the coordinator's third pass: "whale bones used as fence posts, gate arches and
     benches"): a run of rib posts curving out and back with a tarred rope rail between, and a bench of a driftwood plank on
     two vertebrae */
  Object.assign(MODELS, {
    bonefence: (v) => { const s = [];
      for (const x of [.12, .88]) s.push(rod([x, .5, 0], [x + .03, .5, 7], 1, 'bone'), rod([x + .03, .5, 7], [x + .12*(x < .5 ? -1 : 1), .5, 13], .8, 'bone'));
      s.push(rod([.12, .5, 6.5], [.88, .5, 6.5], .35, 'tarwood', {noLine: true}), rod([.08, .5, 10.5], [.92, .5, 10.5], .35, 'tarwood', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    bonebench: (v) => { const s = [];
      for (const x of [.4, 1.6]) s.push(cyl(x, .5, .24, 0, 2.4, 'bone'), cyl(x, .5, .3, 2.4, 3.6, 'bone'), cyl(x, .5, .22, 3.6, 4.6, 'bone'));      // a vertebra: its body and its wings
      s.push(box(.08, .3, 4.6, 1.92, .7, 6, v & 1 ? 'oak' : 'wood'));
      return {w: 2, h: 1, solids: s, dims: {seat: 6}}; }});
  /* a whale drawn up the slipway to be flensed (Whalesend in the whaling season): the great dark back half stripped, the
     blubber in pale strips laid back from the cut, the ribs showing where it is opened, the tail flukes on the shingle,
     the hauling rope from its tail up to the winch */
  Object.assign(MODELS, {
    whalecarcass: (v) => { const s = [];
      s.push(ell(2.4, 1, 7, 2.05, .78, 8, 'tarwood'), ell(4.3, 1, 5, .62, .5, 5, 'tarwood'));      // the body and the tail stock
      s.push(ell(1.7, 1.12, 11.5, 1.1, .5, 3.2, 'blubber', {noLine: true}), ell(2.6, 1.08, 12.4, .7, .42, 2.4, 'blubber', {noLine: true}));      // the flensed back
      for (let k = 0; k < 5; k++) s.push(rod([1.2 + k*.34, .7, 12], [1.2 + k*.34, 1.44, 12.2], .7, 'bone', {noLine: true}));      // the ribs where it is opened
      s.push(obox([4.95, 1, 1.2], [.2, 1, 0], [0, 0, 1], [1, -.2, 0], .9*K, .9, .28*K, 'tarwood'));      // the flukes
      for (let k = 0; k < 3; k++) s.push(box(1 + k*.9, 1.95, 0, 1.6 + k*.9, 2.25, 1.2, 'blubber', {noLine: true}));      // strips of blubber laid out on the shingle
      s.push(rod([4.9, 1, 3], [5.9, 1.05, 1.2], .5, 'rope', {noLine: true}));
      return {w: 6, h: 3, solids: s}; }});
  /* a reindeer tethered to its stake (the herders' town): a deep-chested body, slender legs, the neck forward and low,
     its antlers branching back; grey-brown with a pale neck and rump; its tether to a stake in the snow */
  Object.assign(MODELS, {
    reindeer: (v) => { const s = [], c = v & 1 ? 'fur' : 'feltd', pale = 'whitefur';
      s.push(ell(1, .5, 15, .56, .2, 5, c), ell(1.48, .5, 17, .16, .15, 5, pale), ell(1.68, .5, 21, .14, .1, 3.2, c), ell(.5, .5, 15.5, .14, .15, 4, pale));
      for (const [x, y] of [[.66, .38], [.66, .62], [1.32, .38], [1.32, .62]]) s.push(rod([x, y, 11], [x + (x > 1 ? .03 : -.03), y, 0], .7, c, {noLine: true}));
      for (const sg of [-1, 1]){ s.push(rod([1.66, .5 + sg*.06, 23], [1.56, .5 + sg*.2, 31], .45, 'bone', {noLine: true}), rod([1.56, .5 + sg*.2, 31], [1.46, .5 + sg*.26, 37], .4, 'bone', {noLine: true}), rod([1.6, .5 + sg*.14, 27], [1.74, .5 + sg*.2, 31], .35, 'bone', {noLine: true})); }
      s.push(rod([1.74, .5, 19], [1.95, .62, 1.2], .3, 'rope', {noLine: true}), box(1.9, .58, 0, 1.98, .66, 4, 'wood', {noLine: true}));
      return {w: 2, h: 1, solids: s}; }});
  /* the herders' dwellings (the coordinator's third pass, 29 Nov: "a moving herders' town should read as round or domed
     felt tents (yurts/lavvu) of human size with their smoke holes, door flaps, lattice or pole frames, hide covers, guy
     ropes"): built on a building's own footprint (w x h tiles) and painted as a building is (view/buildart.js paint
     hands a round spec here): a felt yurt (a low round wall bound with ropes over its lattice, a shallow cone of felt,
     the crown ring and its smoke hole, a painted door in a timber frame, guy ropes pegged out) or a hide lavvu (a tall
     cone on its poles, their tips crossed above the smoke hole, a door flap tied back, its lacings); a chief's yurt a
     little bigger with a second felt layer and a banner pole; snow lying on the roof in winter */
  const tentHouse = (o) => { const {w, h, kind, look, snow, chief, seed} = o, s = [], cx = w/2, cy = h/2, R = Math.min(w, h)/2 - .22, hs = (a, b) => hh(seed | 0, a, b);
    if (kind === 'lavvu'){ const H = 34 + R*K*.55, m = look & 1 ? 'hide' : 'feltd';
      s.push(cone(cx, cy, R, .12, 0, H, m, {cut: [box(cx - .24, cy + R - .5, 0, cx + .24, cy + R + .2, 14, m)]}), box(cx - .22, cy + R - .6, 0, cx + .22, cy + R - .3, 13, 'soot', {noLine: true}));
      for (let k = 0; k < 7; k++){ const a = k/7*Math.PI*2 + .4; s.push(rod([cx + Math.cos(a)*.12, cy + Math.sin(a)*.12, H - 4], [cx + Math.cos(a)*.34, cy + Math.sin(a)*.34, H + 9], .6, 'wood', {noLine: true})); }
      for (let k = 0; k < 3; k++){ const z = 7 + k*(H/4), r0 = R*(1 - z/H) + .02; s.push(cone(cx, cy, r0, R*(1 - (z + 1)/H) + .02, z, z + 1, 'tarwood', {noLine: true})); }
      s.push(rod([cx + .26, cy + R - .2, 12], [cx + .5, cy + R + .1, 1], .5, 'leather', {noLine: true}));      // the flap tied back
      if (snow) s.push(cone(cx, cy, R*.62 + .04, .1, H*.38, H - 3, 'rimesnow', {noLine: true}));
      return {w, h, solids: s, chim: [[cx, cy, H + 2, 1]]}; }
    const fw = ['feltw', 'feltg', 'feltw', 'feltd'][(look | 0) % 4], hw = 15 + R*2.5, rise = R*K*.42 + 4, top = hw + rise, door = (look >> 2) & 1 ? 'doorblue' : 'doorpaint';
    s.push(cyl(cx, cy, R, 0, hw, fw));
    for (const z of [hw*.3, hw*.68]) s.push(cyl(cx, cy, R + .015, z, z + 1, 'rope', {noLine: true}));      // the girth ropes over the lattice
    s.push(cone(cx, cy, R + .16, .3, hw - .5, top, fw === 'feltd' ? 'feltg' : fw));
    if (chief) s.push(cone(cx, cy, R + .19, R*.55, hw - .2, hw + rise*.45, 'feltd', {noLine: true}));      // a second layer of felt round the eaves
    for (let k = 0; k < 4; k++){ const a = k/4*Math.PI*2 + .35; s.push(rod([cx + Math.cos(a)*(R + .2), cy + Math.sin(a)*(R + .2), hw - 1], [cx + Math.cos(a)*(R + .75), cy + Math.sin(a)*(R + .75), 0], .35, 'rope', {noLine: true}), box(cx + Math.cos(a)*(R + .75) - .04, cy + Math.sin(a)*(R + .75) - .04, 0, cx + Math.cos(a)*(R + .75) + .04, cy + Math.sin(a)*(R + .75) + .04, 3, 'wood', {noLine: true})); }
    s.push(cyl(cx, cy, .3, top - 1, top + 2, 'oak'), cyl(cx, cy, .2, top + 1.5, top + 2.2, 'soot', {noLine: true}));      // the crown ring, its smoke hole
    s.push(box(cx - .3, cy + R - .12, 0, cx + .3, cy + R + .1, 14, 'oak'), box(cx - .22, cy + R + .06, 1, cx + .22, cy + R + .12, 12.5, door, {noLine: true}));      // the door in its frame
    if (hs(1, 2) < .5) s.push(cyl(cx, cy, R + .02, hw*.36, hw*.62, 'hide', {noLine: true}));      // a band of hide over the felt
    if (chief) s.push(rod([cx + R + .3, cy - .2, 0], [cx + R + .3, cy - .2, top + 14], .6, 'wood'), box(cx + R + .3, cy - .22, top + 6, cx + R + .34, cy + .5, top + 13, 'redpaint', {noLine: true}));
    if (snow) s.push(cone(cx, cy, R + .12, .34, hw + 1, top + .8, 'rimesnow', {noLine: true}));
    return {w, h, solids: s, chim: [[cx, cy, top + 3, 1]]}; };
  return {tentHouse};
}
/* the northern props, by group, for the catalogue (src/world/catalogue.js), with their footprints and how many ways they
   face; the scale against a person in src/world/rules.js SCALE */
export const NORTH_PROPS = {
  street: {whalearch: [2, 1, 2], whaleribs: [3, 2, 2], tryworks: [2, 2, 4], flensedeck: [3, 2, 2], fishrack: [2, 1, 2], upboat: [2, 1, 2], runestone: [1, 1, 4], hornstand: [2, 1, 2],
    furbale: [1, 1, 0], snowwall: [2, 1, 2], icecarve: [1, 1, 4], loghive: [1, 1, 0], logpile: [2, 1, 2], glassoven: [2, 2, 4], starshard: [1, 1, 0], starstone: [2, 2, 0], claimstake: [1, 1, 0],
    sluicebox: [2, 1, 2], oillamp: [1, 1, 4], firebasket: [1, 1, 0], eagleperch: [1, 1, 4], hesje: [2, 1, 2], turfstack: [1, 1, 0], longfire: [2, 1, 2], icepole: [1, 1, 0], mootpole: [2, 2, 0],
    armillary: [1, 1, 0], hidestall: [2, 1, 4], stavecross: [1, 1, 4], bonefence: [1, 1, 2], bonebench: [2, 1, 2], reindeer: [2, 1, 4], whalecarcass: [6, 3, 2]},
  furniture: {rootknot: [1, 1, 4], eyrienest: [2, 1, 2], icestall: [2, 1, 2], oarrack: [2, 1, 2], creelheap: [1, 1, 4], lightstone: [1, 1, 4], canopyrail: [2, 1, 2]},
  vehicle: {sledge: [2, 1, 4]}, building: {lavvu: [2, 2, 4]}};
export const NORTH_SCALE = {whalecarcass: {h: [.5, 1]}, reindeer: {h: [1.1, 1.7]}, bonefence: {h: [.4, .75]}, bonebench: {h: [.16, .32], across: [2, 2]}, whalearch: {h: [1.36, 2.4]}, whaleribs: {h: [0.42, 1]}, tryworks: {h: [0.94, 1.6]}, flensedeck: {h: [0.77, 1.4]}, fishrack: {h: [0.85, 1.4]}, upboat: {h: [0.42, .9]},
  runestone: {h: [1.02, 2]}, hornstand: {h: [0.3, .6]}, sledge: {h: [0.26, .6]}, furbale: {h: [0.42, .8]}, lavvu: {h: [1.53, 2.4]}, snowwall: {h: [0.51, .9]}, icecarve: {h: [0.94, 1.6]},
  loghive: {h: [0.51, 1.1]}, logpile: {h: [0.51, .9]}, glassoven: {h: [1.02, 1.6]}, starshard: {h: [0.42, 1.1]}, starstone: {h: [0.85, 1.4]}, claimstake: {h: [0.68, 1.1]}, sluicebox: {h: [0.3, .55]},
  oillamp: {h: [0.85, 1.3]}, firebasket: {h: [0.94, 1.4]}, eagleperch: {h: [1.27, 1.9]}, hesje: {h: [0.68, 1.1]}, turfstack: {h: [0.38, .65]}, longfire: {h: [0.21, .55]}, icepole: {h: [0.94, 1.4]},
  mootpole: {h: [1.44, 2.2]}, armillary: {h: [1.1, 1.7]}, hidestall: {h: [0.94, 1.4]}, stavecross: {h: [1.1, 1.6]},
  rootknot: {h: [.9, 1.6]}, eyrienest: {h: [.4, .85]}, icestall: {h: [1.1, 1.7]}, oarrack: {h: [1.2, 1.9]}, creelheap: {h: [.15, .5]}, lightstone: {h: [1.1, 2]}, canopyrail: {h: [.9, 1.4]}};
