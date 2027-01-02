/* Trophy art (round 2, 28 Oct; redrawn as solid mounted trophies in iq-m5-137, the user's point 19, 7 Nov: "trophies
   (beast heads) look flat: realistic, with depth, also in the trophy hall"). Each trophy is modelled, not painted: its
   head built from solids (ellipsoids for the skull, the muzzle, the jaw and the cheeks; chains of spheres for horns,
   antlers, tusks, ears, mandibles and fins) and ray-cast a pixel at a time in the world's one sun from the upper left,
   so every mass has its lit face, its mid tone and its shade in the material's own hue-shifted ramp (fur, bone, horn,
   ivory, iron, stone, hide, chitin, bark, cloth), fur and bark nudged a step along the ramp by a fixed grain (never a new
   colour), glass eyes with a glint, the eyes of the uncanny lit from within (emissive, never outlined), and a coloured
   outline in the deepest shade of what it wraps (the pixel-world-design rules). On a wall it hangs on a carved shield
   board of oak (bevelled rim lit on its upper left and shaded below, the grain, a carved line, a brass plate) and throws
   a soft cast shadow down and to the right on the wall behind it; on a pedestal or as the trophy hall's centrepiece it
   stands on a short turned stand, drawn at twice the detail when it is the centrepiece. A stolen one leaves an empty
   hook on a bare board. Each look is varied by its kind: the beasts' heads (a wolf's, a bear's, a tusker's, the frost elk's), the
   families' (a troll's nose and tusks, a demon's horns, a fey stag's antlers, the brood's eyes and mandibles, a
   lurker's teeth, a giant's beard, a crone's hooked nose, a construct's runes, a wraith in its hood, a cultist's mask),
   the masters' skull, helm and horned skull, and the Champion's Laurel. Drawn once per look and scale into a cached
   canvas. Cosmetic only. */
const SUN = (() => { const v = [-.5, -.7, .6], n = Math.hypot(...v); return v.map(x => x/n); })();
/* the ramps, lightest first (hue-shifted: warm lights, cool darks, never black) */
const MAT = {
  riftglass: ['#f4e8ff', '#c4a4f0', '#8a64c8', '#4e3484'],      // a Hollow Rift's shard (M6.5)
  riftdark: ['#b89ae8', '#6e4ab0', '#3e2a6e', '#22163e'],      // the heart of a Rift of the hardest kind (CG2)
  fur: ['#b8885a', '#8e623c', '#624228', '#3e2a1e'], furgrey: ['#eceef2', '#bcc0cc', '#868ca0', '#525870'], furdark: ['#8e6a4a', '#684832', '#483222', '#2e2018'],
  boar: ['#a28066', '#7a5a44', '#563e2e', '#36271e'], elk: ['#c6ae92', '#977d64', '#68564a', '#40363c'], bone: ['#f4ecd8', '#d4c8aa', '#a6967c', '#6c6054'], horn: ['#ece0c4', '#c0a884', '#8a7252', '#564636'],
  horndark: ['#6a6070', '#4a4252', '#302a38', '#1e1a26'], ivory: ['#fffaf0', '#eae0c8', '#bcac8c', '#7e705c'], iron: ['#d0d4de', '#969eb0', '#626a7e', '#3c4054'],
  stone: ['#c2beb4', '#96928a', '#6c6870', '#46424e'], troll: ['#a4b882', '#7a925c', '#566a42', '#38462e'], demon: ['#e0704e', '#ae4430', '#782c26', '#4c1c20'],
  drowned: ['#a2c8bc', '#729c94', '#4e7070', '#304a54'], cap: ['#e0a070', '#b66c40', '#80462e', '#522c24'], stem: ['#f0e6d0', '#cfc2a6', '#9e9280', '#6a6058'],
  fey: ['#f6f2ea', '#d4cade', '#a094b6', '#665e80'], bark: ['#ae8e5c', '#82663e', '#5a462c', '#3a2a1e'], leaf: ['#b8dc7c', '#7eb052', '#527c3a', '#344e2a'],
  gloom: ['#e2dee6', '#b0aabe', '#7c7694', '#4c4862'], crone: ['#ceba98', '#a28e70', '#766450', '#4c4036'], hair: ['#e0dcd6', '#b0aaa6', '#7c7678', '#4e4a50'],
  chitin: ['#76708a', '#544e66', '#38344a', '#24212e'], lurker: ['#86a694', '#5e7e6c', '#40584c', '#283a32'], giant: ['#e6ba96', '#bc8e6c', '#8e624c', '#5e4036'],
  beard: ['#a4744a', '#7c5434', '#563a24', '#36261a'], cloth: ['#c04a40', '#922f2c', '#64201f', '#3e1618'], hood: ['#625c7a', '#46405a', '#302c40', '#1e1c2a'],
  gold: ['#fff0a8', '#e8bc54', '#ae8232', '#6e4e26'], spirit: ['#d4e8f6', '#9cbcdc', '#6888b0', '#40527e'], ghoul: ['#b0bca2', '#86927a', '#5e6856', '#3e4638'],
  nose: ['#5a4a48', '#3e3234', '#2a2226', '#1a1418'], socket: ['#3a2e34', '#2a2026', '#1e161c', '#140e14'], pink: ['#d89a8e', '#b0706a', '#7e4c4c', '#523234'],
  starglass: ['#f2fbff', '#a8dcf0', '#5aa4c8', '#2e6890'], sealskin: ['#9a9a90', '#6e6e68', '#4a4a48', '#2c2c2e'], aurora: ['#e8fff4', '#98f0c8', '#48b8a0', '#246c6e'],
  drakeskin: ['#e6bf9e', '#c99385', '#8c5c61', '#573c41'], drakebeak: ['#f2cc7e', '#cf9c61', '#9a6a3a', '#5a3c22'], drakecrest: ['#a6ae96', '#7c8670', '#566050', '#363e34'],      // the user's sheets' own colours (2 Dec)
  snapskin: ['#b6a073', '#7f6f49', '#5b4d2d', '#3a301e'], snapbeak: ['#dcdad4', '#a8a6a2', '#76747a', '#46444c'], maw: ['#ec9e9a', '#c06870', '#8a404c', '#56262e'],
  loomfur: ['#805b50', '#523e3d', '#2c262c', '#161410'], loomeye: ['#faefd8', '#dda682', '#a27262', '#623a3c'], loomfang: ['#d09070', '#8a4a3a', '#4a2420', '#261012'],
  cinder: ['#7a6e6e', '#544a4c', '#383034', '#221e24'], wood: ['#b48250', '#8a5e38', '#623f26', '#3e281a'], brass: ['#f6dc8a', '#cca04a', '#906a2e', '#5c4222'], ribbon: ['#e05a4a', '#b03434', '#7a2228', '#4c1820']
};
const FURRY = new Set(['elk', 'fur', 'furgrey', 'furdark', 'boar', 'beard', 'hair', 'bark']);
/* the solids: E ellipsoid; C a chain of spheres [[x, y, z, r], ...] (horns, antlers, ears, tusks); G a glow, lit from within */
const E = (x, y, z, rx, ry, rz, m, o) => Object.assign({t: 'e', c: [x, y, z], r: [rx, ry, rz], m}, o || {});
const C = (pts, m, o) => Object.assign({t: 'c', pts, m}, o || {});
const both = fn => [fn(1), fn(-1)];
const G = (x, y, z, r, col) => ({t: 'e', c: [x, y, z], r: [r, r, r*.6], m: null, glow: col});
const eyes = (x, y, z, r, col) => both(s => col ? G(s*x, y, z, r, col) : E(s*x, y, z, r, r*.85, r*.6, 'nose', {gloss: 1}));
const pointy = (m, x, y, len, out) => both(s => C([[s*x, y, 1, 1.5], [s*(x + out*.5), y - len*.55, .6, 1.05], [s*(x + out), y - len, .2, .45]], m));
const roundEars = (m, x, y, r) => both(s => E(s*x, y, .6, r, r, r*.6, m));
function skull(m, glow){ return [E(0, -1, 1, 4.2, 4.2, 3.6, m), E(0, 2.6, 2.4, 2.8, 1.6, 2.4, m), ...both(s => E(s*1.7, -.9, 3.9, 1.2, 1.1, .5, 'socket')), ...both(s => G(s*1.7, -.9, 4.2, .45, glow)),
  E(0, 1.2, 4.2, .6, .8, .4, 'socket'), C([[-1.6, 3.6, 4.2, .42], [-.55, 3.8, 4.4, .42], [.55, 3.8, 4.4, .42], [1.6, 3.6, 4.2, .42]], 'ivory')]; }
function crown(m){ return [...Array.from({length: 8}, (_, i) => { const a = i/8*Math.PI*2; return E(Math.cos(a)*3.3, -4.2 + Math.sin(a)*.6, 1 + Math.sin(a)*2.6, .9, .7, .7, m); }),
  ...[-2.4, 0, 2.4].map(x => C([[x, -4.6, 3.4, .55], [x, -6.4, 3.2, .3]], m)), G(0, -4.4, 3.9, .4, '255,80,80')]; }
function antlers(m, k){ return both(s => [C([[s*2, -3.6, .4, .8*k], [s*3.6, -6.4, .2, .65*k], [s*4.6, -9.4, 0, .5*k], [s*4.2, -12, 0, .32*k]], m), C([[s*3.6, -6.4, .2, .5*k], [s*6.4, -7.6, 0, .32*k]], m), C([[s*4.4, -8.8, 0, .45*k], [s*2.6, -11, 0, .3*k]], m)]).flat(); }
/* each look's head (its origin the board's middle; x right, y down, z out of the wall) */
const LOOKS = {
  // the Unending's ten wardens (R10 U8): each warden's crest, a carved shield of its band's stuff with its band's device in relief
  'warden:oathstair': () => [E(0, 0, 0, 4.4, 5.4, .8, 'cinder'), E(-1.1, -.4, 1.2, 1.9, 2.6, .6, 'stone'), E(1.3, .5, 1.2, 1.7, 2.4, .6, 'stone'), C([[-.2, -3, 1.6, .25], [.2, -.6, 1.7, .2], [-.1, 2.4, 1.6, .25]], 'socket'), G(0, -.4, 1.9, .6, '255,120,40')],
  'warden:belfries': () => [E(0, 0, 0, 4.4, 5.4, .8, 'wood'), E(0, -.6, 1.6, 2.4, 2.6, 1.4, 'brass'), C([[-2.6, 1.8, 1.6, .6], [0, 2.2, 2, .7], [2.6, 1.8, 1.6, .6]], 'brass'), E(0, 2.6, 2.2, .6, .6, .5, 'iron'), C([[0, -3.4, 1.6, .5], [0, -4.2, 1.4, .35]], 'iron')],
  'warden:gardens': () => [E(0, 0, 0, 4.4, 5.4, .8, 'leaf'), ...[0, 1, 2, 3, 4].map(i => { const a = i/5*Math.PI*2; return E(Math.cos(a)*1.3, -.8 + Math.sin(a)*1.3, 1.3, 1.1, 1, .6, 'cloth'); }), E(0, -.8, 1.8, .7, .7, .5, 'gold'), C([[0, .6, 1.2, .3], [.4, 2.4, 1.2, .3], [-.2, 4, 1.1, .25]], 'bark'), ...both(s => C([[s*.4, 2, 1.2, .2], [s*1.2, 1.6, 1.2, .12]], 'bark'))],
  'warden:cloisters': () => [E(0, 0, 0, 4.4, 5.4, .8, 'stone'), ...Array.from({length: 8}, (_, i) => { const a = i/8*Math.PI*2; return E(Math.cos(a)*2.2, -.4 + Math.sin(a)*2.2, 1.2, .75, .75, .4, ['riftglass', 'cloth', 'leaf', 'gold'][i % 4], {gloss: 1}); }), E(0, -.4, 1.4, 1, 1, .5, 'riftglass', {gloss: 1}), G(0, -.4, 1.8, 1.2, '255,250,220')],
  'warden:stormcrown': () => [E(0, 0, 0, 4.4, 5.4, .8, 'iron'), C([[.8, -3.8, 1.3, .55], [-.6, -1.2, 1.4, .5], [.9, .2, 1.4, .5], [-.8, 3.2, 1.3, .45]], 'gold'), ...both(s => C([[s*2.8, -3.6, 1, .3], [s*3, -5, .9, .2]], 'brass')), G(0, -.4, 1.8, .9, '170,210,255')],
  'warden:underash': () => [E(0, 0, 0, 4.4, 5.4, .8, 'cinder'), ...crown('cinder').map(q => Object.assign({}, q, q.c ? {c: [q.c[0]*.6, q.c[1]*.6 + 2.2, q.c[2]*.4 + 1]} : {}, q.r && !q.glow ? {r: q.r.map(v => v*.6)} : {}, q.pts ? {pts: q.pts.map(([x, y, z, r]) => [x*.6, y*.6 + 2.2, z*.4 + 1, r*.6])} : {})), G(0, .6, 1.6, .7, '255,110,40')],
  'warden:roothalls': () => [E(0, 0, 0, 4.4, 5.4, .8, 'stone'), E(0, -1.2, 1.3, 1.4, 1.2, .8, 'bark'), ...[[-3, 3.6], [-1.4, 4.2], [1.2, 4.2], [3, 3.4], [-3.4, -3], [3.2, -3.4]].map(([x, y]) => C([[0, -1.2, 1.3, .7], [x*.5, (y - 1.2)*.5 - .6, 1.2, .45], [x, y, 1, .25]], 'bark'))],
  'warden:undercroft': () => [E(0, 0, 0, 4.4, 5.4, .8, 'drowned'), C([[-2.8, -3.6, 1.3, .3], [2.6, 3.2, 1.3, .3]], 'wood'), E(2.9, 3.6, 1.3, .6, 1.1, .3, 'wood'), E(0, .2, 1.6, 1.3, 2.8, .7, 'wood'), E(0, .2, 2.2, .9, 2.2, .3, 'socket'), G(1.8, -2, 1.8, .5, '160,255,200')],
  'warden:orchards': () => [E(0, 0, 0, 4.4, 5.4, .8, 'socket'), C([[0, 3.8, 1.2, .5], [0, .6, 1.3, .45], [0, -1.6, 1.3, .35]], 'bone'), ...both(s => C([[0, -.2, 1.3, .3], [s*1.8, -2, 1.2, .25], [s*2.8, -3.4, 1.1, .18]], 'bone')), ...[[-2.8, -1.6], [2.6, -1.4], [-1.4, -3.4], [1.2, -3.6], [0, -2.8]].map(([x, y]) => E(x, y + .6, 1.6, .55, .55, .45, 'bone'))],
  'warden:lightless': () => [E(0, 0, 0, 4.4, 5.4, .8, 'chitin'), E(0, .2, 1.5, 1.4, 2, .9, 'brass'), E(0, .4, 2.1, .9, 1.3, .4, 'gold', {gloss: 1}), C([[0, -2, 1.5, .5], [0, -3.2, 1.4, .3]], 'iron'), G(0, .4, 2.4, 1.4, '255,220,140'), ...[[-2.6, -2.8], [2.6, -3], [-2.8, 2.8], [2.6, 3]].map(([x, y]) => G(x, y, 1, .25, '240,240,255'))],
  'fam:beast': () => [E(0, -.6, 1, 4, 3.8, 3.4, 'fur'), E(0, 1.6, 3.6, 2.3, 1.8, 2.8, 'fur'), E(0, .9, 6.2, .9, .7, .5, 'nose'), E(0, 3, 3.2, 1.8, .9, 1.8, 'fur'), ...pointy('fur', 2.6, -3.4, 4.4, 1.6), ...eyes(1.7, -1, 3.6, .6, null)],
  'hunt:wolf': () => [E(0, -.6, 1, 4.1, 3.9, 3.4, 'furgrey'), E(0, 1.8, 4, 2.2, 1.7, 3.2, 'furgrey'), E(0, 1.1, 7, .9, .7, .5, 'nose'), E(0, 3.2, 3.6, 1.7, .9, 2, 'furgrey'), C([[-1.2, 3.6, 5.2, .35], [1.2, 3.6, 5.2, .35]], 'ivory'), ...pointy('furgrey', 2.7, -3.4, 5, 1.8), ...eyes(1.7, -1, 3.6, .65, '120,190,255')],
  'hunt:bear': () => [E(0, -.4, 1, 4.9, 4.4, 3.8, 'furdark'), E(0, 1.8, 3.8, 2.7, 2, 2.4, 'furdark'), E(0, 1.2, 6, 1.2, .9, .6, 'nose'), E(0, 3.4, 3, 2.2, 1.1, 2, 'furdark'), ...roundEars('furdark', 3.9, -3.9, 1.5), ...eyes(1.9, -.9, 3.9, .6, null)],
  'hunt:boar': () => [E(0, -.6, 1, 4.3, 4, 3.6, 'boar'), E(0, 1.6, 3.6, 2.6, 2, 3, 'boar'), E(0, 1.8, 6.4, 1.5, 1.2, .6, 'pink'), ...both(s => C([[s*1.8, 3, 5, .8], [s*3, 1.6, 5.4, .55], [s*3.4, -.2, 5, .35]], 'ivory')),
    C([[0, -4.6, 1.4, 1.1], [0, -3, 3.2, .9], [0, -5.2, -.6, 1]], 'furdark'), ...pointy('boar', 3, -3, 3, 1.4), ...eyes(1.9, -.9, 3.8, .55, null)],
  'hunt:elk': () => [E(0, -.8, 1, 3.8, 3.6, 3.2, 'elk'), E(0, 2.4, 3.6, 2.2, 2.6, 2.6, 'elk'), E(0, 4.2, 5.2, 1.5, 1.2, .9, 'nose'),      // the frost elk's long head and soft muzzle (iq-m5-192)
    E(0, 4.6, 1.6, 1.4, 1.6, 1.4, 'hair'), ...both(s => E(s*3.6, -2.2, .4, 1.5, .8, .5, 'elk')), ...antlers('horn', 1.15), ...eyes(1.8, -.6, 3.4, .55, null)],
  'fam:troll': () => [E(0, -.4, 1, 4.6, 4.4, 3.8, 'troll'), E(0, 1.2, 4.6, 1.6, 2.1, 1.6, 'troll'), E(0, 3.4, 2.8, 3, 1.4, 2.4, 'troll'), ...both(s => C([[s*1.9, 3.6, 4.4, .6], [s*2.2, 2.2, 4.8, .4]], 'ivory')),
    ...both(s => C([[s*4, -1.2, .8, 1.2], [s*6, -1.8, .2, .8], [s*7.4, -1.4, 0, .4]], 'troll')), ...[[-2.4, -4.2], [0, -4.8], [2.4, -4.2], [-1.2, -4.6], [1.2, -4.6]].map(([x, y]) => E(x, y, 1.6, 1.3, 1, 1, 'leaf')), ...eyes(1.8, -1.2, 3.6, .55, '255,200,90')],
  'fam:undead': () => [E(0, -.8, 1, 4, 4, 3.4, 'ghoul'), E(0, 2.8, 2.4, 2.6, 1.6, 2.2, 'ghoul'), ...both(s => E(s*1.7, -.9, 3.5, 1.1, 1, .5, 'socket')), ...eyes(1.7, -.9, 3.9, .5, '170,255,150'),
    C([[-1.6, 3.6, 4.2, .4], [-.55, 3.8, 4.4, .4], [.55, 3.8, 4.4, .4], [1.6, 3.6, 4.2, .4]], 'bone'), E(0, 1.2, 4.2, .6, .7, .4, 'socket')],
  // a shard of a closed Hollow Rift (M6.5): a cluster of violet crystal splinters grown out of a lump of the Rift's dark
  // stone, the tallest leaning, light caught in their hearts
  'rift:shard': () => [E(0, 3.4, 1.6, 3.6, 1.8, 2.6, 'chitin'), C([[0, 3, 2, 1.3], [-.4, -4.6, 2.6, .9], [-.8, -9.2, 3, .2]], 'riftglass'), C([[1.8, 3, 1.6, .9], [3.2, -2.4, 2, .6], [3.8, -5.6, 2.2, .15]], 'riftglass'),
    C([[-1.8, 3.2, 1.8, .8], [-3.4, -1.4, 2.4, .55], [-4.2, -4, 2.6, .12]], 'riftglass'), C([[.8, 3.4, 3, .6], [1.4, .2, 4, .35], [1.6, -1.6, 4.4, .1]], 'riftglass'), G(-.4, -3, 3.4, .55, '200,150,255'), G(2.8, -1.6, 2.8, .35, '200,150,255')],
  // the heart-shard of a Rift of the hardest kind (CG2, the collections design): one tall spire of the Rift's darkest glass
  // out of a block of its grey stone, a broken iron band bound round its waist, four lesser splinters of violet about it and
  // a cold light deep in its heart; it hangs on its own board in the trophy room where a master's head would
  'rift:hard': () => [E(0, 3.8, 1.4, 4.4, 1.7, 2.8, 'stone'), C([[0, 3, 2, 1.7], [0, -3.4, 2.8, 1.2], [.4, -9.2, 3.2, .6], [.6, -12.2, 3.2, .15]], 'riftdark'),
    ...both(s => C([[s*2.4, 3, 1.8, 1], [s*4, -1.8, 2.3, .7], [s*5, -5.4, 2.5, .2]], 'riftglass')), ...both(s => C([[s*1.4, 3.4, 3.4, .55], [s*2.2, 0, 4.3, .3], [s*2.4, -1.6, 4.5, .1]], 'riftglass')),
    ...Array.from({length: 9}, (_, i) => { const a = i/9*Math.PI*2 + .3; return E(Math.cos(a)*1.9, -1.2 + Math.sin(a)*.4, 2.8 + Math.sin(a)*1.6, .42, .42, .42, 'iron'); }),
    G(0, -4.4, 4.1, .75, '150,90,255'), G(.4, -8.8, 3.8, .4, '220,190,255')],
  gravecaller: () => skull('bone', '160,255,170').concat(both(s => C([[s*2.5, -4, 1.6, .7], [s*3, -6.4, 1, .45]], 'bone')), [C([[0, -4.6, 1.8, .8], [0, -7.4, 1.2, .45]], 'bone')]),
  'fam:barrow': () => skull('bone', '170,210,255').concat(crown('gold')),
  boss: () => skull('bone', '255,190,90').concat(both(s => C([[s*2.8, -3.6, 1, 1.25], [s*4.8, -5.6, .4, 1], [s*5.8, -8.4, 0, .7], [s*5.2, -10.8, 0, .35]], 'horn'))),
  sentinel: () => [E(0, -.6, 1, 4.4, 4.8, 4, 'iron'), E(0, -.6, 4.6, 3.4, .6, .4, 'socket'), ...both(s => G(s*1.4, -.6, 4.9, .45, '255,150,70')), C([[0, -5.6, 1.4, .9], [0, -5.4, -1, .8], [0, -4.8, -2.6, .6]], 'cloth'),
    C([[0, -4.4, 4.2, .4], [0, 2.6, 4.6, .4]], 'iron'), E(0, 3.6, 2.6, 3.6, 1, 2.6, 'iron')],
  'fam:demon': () => [E(0, -.6, 1, 4.2, 4.2, 3.6, 'demon'), E(0, 2.6, 2.8, 2.6, 1.6, 2.2, 'demon'), ...both(s => C([[s*2.4, -3.6, 1.2, 1.2], [s*4.2, -6, .6, .95], [s*5, -8.8, 0, .6], [s*4.4, -10.6, 0, .3]], 'horndark')),
    ...eyes(1.7, -1, 3.6, .6, '255,230,110'), ...both(s => C([[s*1, 3.6, 4.2, .4], [s*.9, 4.6, 4.2, .25]], 'ivory'))],
  'fam:fey': () => [E(0, -.8, 1, 3.4, 3.8, 3, 'fey'), E(0, 1.8, 3.6, 1.8, 1.8, 2.8, 'fey'), E(0, 1.6, 6.2, .7, .55, .4, 'nose'), ...pointy('fey', 2.6, -2.4, 3.6, 2.6), ...antlers('fey', 1), ...eyes(1.5, -1, 3.2, .55, '220,170,255')],
  'fam:sylvan': () => [E(0, -.6, 1, 3.8, 4.2, 3.2, 'bark'), E(0, 2.2, 3, 2.4, 1.8, 2.4, 'bark'), ...antlers('bark', 1.1), ...[[-3, -3.6], [3.2, -3], [-1.4, 3.6], [2, 3.4], [0, -4.2]].map(([x, y]) => E(x, y, 2.4, 1.3, 1, 1, 'leaf')), ...eyes(1.6, -1, 3.4, .55, '170,255,120')],
  // the Unending's families (R10 U7): a gargoyle's horned stone head, a gilded mask with its halo-ring, a brass dome with its one
  // glass eye, grey flesh-stone with mouths and violet veins, a root-laced skull, a pale finned head with lantern eyes
  'fam:watchstone': () => [E(0, -.4, 1, 4.2, 4, 3.4, 'stone'), E(0, 2.8, 2.6, 2.8, 1.4, 2.2, 'stone'), ...both(s => C([[s*2.6, -3, 1, 1.1], [s*3.6, -5.8, .4, .8], [s*3, -8, 0, .45]], 'horndark')), ...both(s => G(s*1.5, -1, 3.8, .45, '255,190,90')), ...both(s => E(s*.9, 3.6, 3.8, .4, .7, .4, 'ivory'))],
  'fam:hallowed': () => [E(0, -.6, 1.4, 3.6, 4.4, 3, 'gold'), C([[-3.6, -2, 0, .35], [0, -6.2, 0, .35], [3.6, -2, 0, .35], [0, 2.4, 0, .35], [-3.6, -2, 0, .35]], 'starglass'), G(0, -.6, 1, 4.8, '255,250,220'), E(0, -.8, 4.2, 2.4, .5, .3, 'socket')],
  'fam:clockwrought': () => [E(0, -.4, 1, 4.4, 4.2, 3.4, 'brass'), E(0, 3, 2.4, 3.6, 1.2, 2, 'brass'), E(1, -.8, 4.2, 1.4, 1.4, .6, 'starglass', {gloss: 1}), G(1, -.8, 4.6, .9, '200,230,255'), ...[-3, -1.5, 0, 1.5, 3].map(x => E(x, -4.6, 1.4, .5, .5, .5, 'iron'))],
  'fam:hollowborn': () => [E(0, -.4, 1, 4.6, 4.2, 3.6, 'stone'), E(0, 2.8, 2.6, 3.2, 1.6, 2.4, 'pink'), ...[[-2, -2.4], [0, -3.4], [2, -2.2]].map(([x, y]) => E(x, y, 3.8, .5, .5, .3, 'socket')), ...[-2.2, 0, 2.2].map(x => C([[x, -4, 3, .25], [x*.6, 1, 3.6, .25]], 'riftglass')), G(0, 2.8, 3.4, .9, '200,120,255')],
  'fam:rootbound': () => skull('bone', '255,190,90').concat([...[-2.6, -.8, 1, 2.8].map(x => C([[x, -4.4, 2, .4], [x*1.2, -1, 3.6, .35], [x*.9, 3, 3.4, .3]], 'bark'))]),
  'fam:moonlost': () => [E(0, -.6, 1.2, 3.4, 4.4, 3, 'drowned'), ...both(s => C([[s*3, -1.6, 1, .9], [s*5.2, -3.4, 0, .4]], 'lurker')), ...both(s => E(s*1.4, -.8, 3.8, .9, .9, .5, 'socket')), ...both(s => G(s*1.4, -.8, 4.2, .7, '230,235,255')), C([[0, -4.8, 1, 1.4], [0, 4, 1, 1.6]], 'hair')],
  'fam:stoked': () => skull('iron', '255,150,60').concat([E(0, 3, 3, 3, 1.3, 2, 'iron'), ...[-1.6, 0, 1.6].map(x => C([[x, 1.8, 4.6, .3], [x, 4.4, 4.6, .3]], 'brass')), G(0, 3.2, 4.2, 1.4, '255,120,40')]),
  'fam:folded': () => skull('bone', '255,220,160').concat([...[[-2.6, -3.8], [-.8, -4.8], [1.2, -4.8], [3, -3.6]].map(([x, y]) => E(x, y, 1.6, 1.7, 1.4, 1.6, 'cloth')), ...both(s => C([[s*2.6, -3, .6, 1.2], [s*5.4, -3.4, .4, 1], [s*6.2, -.2, 1, .8], [s*4.4, 1.2, 1.8, .5]], 'horn')), E(0, 5.4, 2.8, 1.2, 1.3, 1.1, 'brass')]),
  'fam:wicker': () => [E(0, -.4, 1, 3.8, 4.6, 3.2, 'bark'), ...[-3, -1.6, 1.6, 3].map(y => C([[-3.6, y, 2, .4], [0, y + .5, 4.4, .4], [3.6, y, 2, .4]], 'bark')), ...[-2.4, -.8, .8, 2.4].map((x, i) => C([[x, -4.4, 1.4, .5], [x*1.5, -7 - (i % 2), 1, .3]], 'bark')), E(-1.6, 4, 2.6, 1.6, .9, 1, 'leaf'), ...eyes(1.5, -.4, 3.8, .7, '215,255,160')],
  'fam:donor': () => [E(0, -.6, .2, 5.4, 5.4, 1, 'iron'), E(0, -.6, .9, 4.6, 4.6, 1, 'starglass', {gloss: 1}), ...[[-2.6, -3], [2.6, -3], [-3.4, .4], [3.4, .4], [0, -4.4]].map(([x, y]) => G(x, y, 2, 1, x < 0 ? '255,130,140' : '160,190,255')), E(0, 0, 2.2, 2.4, 3.2, 1.4, 'bone'), ...eyes(1, -.4, 3.6, .5, '255,235,170'), C([[-3.6, 3.4, 1.8, .5], [0, 4.6, 2.4, .5], [3.6, 3.4, 1.8, .5]], 'iron')],
  'fam:hauler': () => skull('bone', '170,215,245').concat([E(0, -4, .2, 5, 3.2, 2.6, 'cloth'), ...both(s => C([[s*4.6, -1.6, 1, .9], [s*5, 1.4, 1.2, .8], [s*4.2, 4.2, 1.4, .7]], 'bone')), ...[-1.6, 0, 1.6].map(x => C([[x, 4, 2.2, .5], [x*.9, 7 - Math.abs(x)*.5, 2, .2]], 'bone'))]),
  'fam:wrecker': () => [E(0, -5.4, .6, 4, 1.4, 3, 'iron'), E(0, -.6, 1.2, 3.4, 4.2, 2.8, 'starglass', {gloss: 1}), G(0, -.6, 2.6, 2.4, '255,226,140'), ...[-3, 0, 3].map(x => C([[x, -4.6, 1.6 + (x ? 0 : 1.6), .5], [x*1.1, -.6, 2.2 + (x ? 0 : 1.6), .5], [x, 3.8, 1.6 + (x ? 0 : 1.6), .5]], 'iron')), E(0, 4.6, .8, 4, 1.3, 2.8, 'iron'), C([[0, -6.6, .6, .5], [2, -8.4, .6, .5], [0, -9.6, .6, .4]], 'iron')],
  'fam:kept': () => [E(0, -5.6, .4, 4.4, 1.6, 3.2, 'hood'), E(0, -4.4, 2.2, 5, .7, 2.6, 'hood'), ...skull('bone', '170,190,240'), C([[4.6, -5, 1, .4], [5.4, 0, 1.6, .4]], 'iron'), E(5.4, 2, 1.8, 1.5, 2.1, 1.4, 'starglass', {gloss: 1}), G(5.4, 2, 3, 1.7, '255,200,120')],
  'fam:poured': () => [E(0, -.6, 0, 4.6, 5.8, 3.4, 'iron'), E(-1.8, -1.2, 3, .9, .7, .5, 'hood'), E(1.8, -1.2, 3, .9, .7, .5, 'hood'), C([[0, -6.4, 1.6, .5], [.4, -1, 3.4, .5], [-.6, 2.4, 3.1, .4], [.4, 5, 2.4, .3]], 'iron'), G(.2, .6, 3.6, 1.6, '255,130,50'), G(-1.4, 4, 3, 1, '255,160,70')],
  'fam:petitioner': () => [E(0, -.4, -.8, 5.4, 6.4, 3.4, 'hood'), ...skull('bone', '170,215,255'), ...[-2.6, 0, 2.6].map((x, i) => C([[x, -5.4, 2.4, .5], [x, -7.4 - (i === 1), 2.4, .4]], 'stem')), ...[-2.6, 0, 2.6].map((x, i) => G(x, -8 - (i === 1), 2.6, .5, '255,230,170'))],
  'fam:chalkborn': () => [E(0, -.6, .8, 4.2, 4.4, 3.2, 'ivory'), E(0, 2.8, 2.4, 2.8, 1.5, 2.2, 'ivory'), ...both(s => E(s*1.6, -.8, 3.6, 1, 1.2, .6, 'socket')), ...[-1.6, 0, 1.6].map(x => C([[x, 2.2, 4.2, .3], [x*1.1, 4, 4.2, .2]], 'iron')), ...[-3, -1.6, 0, 1.6, 3].map((x, i) => C([[x, -4.2, .8, .9], [x*1.2, -6 - (i & 1), .8, .3]], 'leaf'))],
  'fam:nixen': () => [E(0, -2.2, 2.3, 2.9, 3.6, 2.7, 'ivory'), E(0, 1, 3.4, 1.5, 1.4, 1.6, 'ivory'), ...both(s => E(s*1.25, -2, 4.9, .9, .8, .6, 'socket')), C([[-.8, .9, 4.9, .3], [.8, .9, 4.9, .3]], 'socket'), ...both(s => C([[s*.5, -5.6, 2.6, 1.4], [s*3, -3, 2.4, 1.3], [s*3.5, 1.6, 2, 1.2], [s*3, 6, 1.6, .6]], 'hood')), ...both(s => C([[s*2.4, -4.6, 3.6, .5], [s*4.2, .4, 3, .5], [s*4, 5, 2.4, .3]], 'hood')), ...[0, 1.26, 2.51, 3.77, 5.03].map(a => E(3 + Math.cos(a)*1.1, -4.6 + Math.sin(a)*1.1, 4.4, .8, .8, .5, 'ivory')), E(3, -4.6, 4.9, .6, .6, .5, 'brass')],
  'fam:heronkin': () => [E(0, -2.6, 2.2, 3.3, 3, 2.8, 'ivory'), C([[0, -1.6, 4, 1.7], [0, 1.6, 5.4, 1.3], [0, 6, 5.8, .5]], 'brass'), ...both(s => E(s*1.5, -2.6, 4.1, .6, .6, .4, 'socket')), ...[-1.4, 0, 1.4].map((x, i) => C([[x*.6, -4.4, 1.6, .5], [x*1.6, -7.4 - (i === 1), .8, .2]], 'hood')), ...[-2.4, -.8, .8, 2.4].map(x => C([[x, .2, 1.6, .5], [x*1.2, 4.6, .8, .2]], 'hood'))],
  'fam:construct': () => [E(0, -.6, 1, 4.6, 4.8, 3, 'stone'), E(0, 3.4, 2.2, 3.6, 1.4, 2.2, 'stone'), E(0, -4.6, 1, 3, 1, 2.4, 'stone'), E(0, 1, 3.8, .8, 1.4, .8, 'stone'),
    ...eyes(1.8, -.8, 3.2, .7, '120,240,255'), G(0, -3, 3.4, .45, '120,240,255'), G(-1.2, -2.6, 3.3, .3, '120,240,255'), G(1.2, -2.6, 3.3, .3, '120,240,255')],
  'fam:drowned': () => [E(0, -.4, 1, 4.8, 4.3, 3.8, 'drowned'), E(0, 2.6, 3.2, 2.8, 1.2, 2.2, 'drowned'), E(0, 2.6, 4.6, 2, .45, .4, 'socket'), ...both(s => C([[s*4.4, -1, .8, 1], [s*6.2, -2.6, .2, .7], [s*7, -.4, 0, .5], [s*6, 1.4, .2, .4]], 'drowned')),
    ...eyes(2, -1, 3.8, .7, '200,255,230')],
  'fam:fungal': () => [E(0, 1.4, 1.6, 3, 3, 3, 'stem'), E(0, -2.6, 1, 6, 2.8, 4.2, 'cap'), ...[[-3, -3.6, 3.4], [2.6, -3.2, 3.6], [0, -4.4, 2.6], [-4.6, -2.4, 2], [4.4, -2.2, 2]].map(([x, y, z]) => E(x, y, z, .9, .7, .6, 'stem')), ...eyes(1.2, 1, 4.2, .5, null), E(0, 3, 4, 1, .4, .3, 'socket')],
  'fam:gloom': () => [E(0, -1, 1, 3.8, 4.8, 3.2, 'gloom'), E(0, 2.6, 2.6, 2.4, 1.6, 2.2, 'gloom'), E(0, 2.4, 4.4, .6, 1.2, .3, 'socket'), ...both(s => E(s*1.6, -1, 3.8, 1, .35, .3, 'gloom'))],
  'fam:crone': () => [...both(s => C([[s*2.8, -3.4, -.4, 1.4], [s*3.6, -.4, -.6, 1.2], [s*3.4, 3, -.6, .9], [s*3, 5.4, -.6, .5]], 'hair')), E(0, -.6, 1, 3.6, 4.2, 3.2, 'crone'), C([[0, .2, 4, .9], [0, 1.6, 5.2, .6], [0, 2.8, 5.4, .4]], 'crone'), E(0, 3.4, 2.4, 2.2, 1.2, 2, 'crone'),
    C([[-2.8, -4, 1.6, 1.4], [0, -4.8, 2, 1.5], [2.8, -4, 1.6, 1.4]], 'hair'), ...eyes(1.5, -1, 3.4, .5, '210,255,140')],
  'fam:wraith': () => [E(0, -.4, -.8, 6, 6.6, 3.6, 'hood'), ...skull('bone', '140,190,255').map(p => p.t === 'e' ? Object.assign({}, p, {c: [p.c[0]*.82, p.c[1]*.82 + .4, p.c[2] + .6], r: p.r.map(v => v*.82)}) : Object.assign({}, p, {pts: p.pts.map(([x, y, z, r]) => [x*.82, y*.82 + .4, z + .6, r*.82])}))],
  'fam:bound': () => [E(0, -.4, 1, 4, 5, 2.4, 'spirit'), E(0, 2.8, 2.6, 2.4, 1.2, 1.4, 'spirit'), ...both(s => E(s*1.6, -1, 3.2, 1, .8, .4, 'socket')), ...eyes(1.6, -1, 3.5, .45, '200,240,255'),
    ...[-3.2, -1.6, 0, 1.6, 3.2].map(x => E(x, 4.6, 2.4, .7, .5, .6, 'iron'))],
  'fam:brood': () => [E(0, -.4, 1, 4.2, 3.4, 3.6, 'chitin'), E(0, 2.4, 3, 2.6, 1.6, 2.2, 'chitin'), ...both(s => C([[s*1.4, 3, 4, .7], [s*2.6, 4.8, 4.4, .5], [s*1.4, 6.2, 4.4, .3]], 'chitin')),
    ...[[-2.2, -1.6, .5], [2.2, -1.6, .5], [-1, -2.2, .4], [1, -2.2, .4], [-1.4, -.6, .35], [1.4, -.6, .35]].map(([x, y, r]) => G(x, y, 3.8, r, '255,90,70')), ...both(s => C([[s*3.4, -2.6, .6, .5], [s*5.4, -5, .2, .35]], 'chitin'))],
  'fam:lurker': () => [E(0, -.8, 1.2, 4, 3.2, 3.6, 'lurker'), E(0, 2.6, 3, 3.6, 1.4, 2.8, 'lurker'), E(0, 1.4, 4.6, 3, .6, .5, 'socket'), ...[-2.4, -1.2, 0, 1.2, 2.4].map(x => C([[x, 1.1, 4.8, .3], [x, 1.9, 4.9, .2]], 'ivory')),
    ...both(s => C([[s*3.8, -2.4, .6, .9], [s*5.6, -3.4, 0, .6], [s*6.4, -1.8, 0, .4]], 'lurker')), ...eyes(2.2, -1.8, 3.6, .6, '255,220,90')],
  'fam:giant': () => [E(0, -1, 1, 4.6, 4.8, 3.8, 'giant'), E(0, 3.4, 2.4, 3.8, 3.2, 2.4, 'beard'), E(0, .8, 4.6, 1.2, 1.4, 1, 'giant'), E(0, -2.6, 3.8, 3, .7, .6, 'beard'), ...roundEars('giant', 4.4, -.6, 1.1), ...eyes(1.6, -1.4, 4, .5, null)],
  'fam:cultist': () => [E(0, -.4, -.8, 6, 6.6, 3.6, 'cloth'), E(0, -.2, 2.2, 3.6, 4.2, 2.4, 'bone'), ...both(s => E(s*1.4, -1, 4.2, .9, .6, .3, 'socket')), ...eyes(1.4, -1, 4.4, .35, '255,130,60'), E(0, 2.4, 4.2, 1.2, .3, .3, 'socket')],
  // the epic quests' four (E4): a crag ram's horned head, a Lightless hunter's eyeless one, a barkhusk's rotting knot, a Rimeborn's snow and ice
  'fam:crag': () => [E(0, -.6, 1, 4, 3.8, 3.4, 'furgrey'), E(0, 1.8, 3.8, 2.2, 1.8, 2.8, 'furgrey'), E(0, 1.2, 6.4, .9, .7, .5, 'nose'), ...both(s => C([[s*2.6, -2.8, 1.6, 1.2], [s*4.8, -3.6, 1, 1], [s*5.8, -1.4, .6, .8], [s*4.8, .6, .8, .6], [s*3.6, -.2, 1.4, .4]], 'horn')), ...eyes(1.7, -.8, 3.6, .55, '240,220,110')],
  'fam:lightless': () => [E(0, -1, 1, 3.6, 4.6, 3.2, 'gloom'), E(0, 2.6, 2.8, 2.6, 1.6, 2.4, 'gloom'), ...pointy('gloom', 3, -1.6, 4, 3), E(0, 2.6, 4.6, 2, .6, .4, 'socket'), ...[-1.4, -.5, .5, 1.4].map(x => C([[x, 2.2, 4.9, .3], [x, 2.9, 5, .2]], 'ivory'))],
  'fam:blight': () => [E(0, -.6, 1, 3.8, 4.4, 3.2, 'bark'), E(0, 2.2, 3, 2.4, 1.8, 2.4, 'bark'), ...antlers('bark', .9), E(0, .4, 3.6, 1.6, 1.2, .5, 'socket'), G(-.6, .2, 4, .5, '200,240,120'), G(.7, .4, 4, .45, '200,240,120'), ...[[-3, 2.4], [3, 1.8]].map(([x, y]) => E(x, y, 2.4, 1.2, .9, .9, 'stem'))],
  'fam:rimeborn': () => [E(0, -.4, 1, 4.2, 4.6, 3.2, 'spirit'), E(0, 2.6, 2.6, 2.6, 1.4, 1.8, 'spirit'), ...both(s => C([[s*2.2, -3.6, 1.4, .8], [s*3.6, -6.6, .8, .55], [s*4.2, -9, .4, .3]], 'spirit')), ...eyes(1.6, -1, 3.5, .5, '120,200,255')],
  // the north's seven (M6.8): a Shardborn's faceted head of star-glass plates and its one cold eye; a Stormwing's hooked
  // beak and swept feathers; a weald beetle's mandibled head under its shell; a Moonborn wolf's grey head with silvered
  // ears; a Gaunt's ice-rimed skull, its jaw hung open; a Finfolk's sealskin hood, whalebone crest and fins; and a light
  // of the Aurora Host, a crown of green flames on a pale face
  'fam:shard': () => [E(0, -.4, 1, 3.6, 4, 3.2, 'cinder'), ...[[-2.4, -2.4], [2.2, -2.8], [0, -4], [-3, .8], [3, 1]].map(([x, y]) => C([[x, y, 2, 1.1], [x*1.3, y*1.4 - 1.4, 2.6, .5], [x*1.4, y*1.5 - 2.8, 2.8, .12]], 'starglass')), G(0, -.6, 4, .9, '150,220,255'), E(0, 2.6, 3, 2.2, 1.2, 2, 'cinder')],
  'fam:storm': () => [E(0, -.6, 1, 4, 4.2, 3.4, 'furgrey'), C([[0, 1.4, 4.4, 1.3], [0, 3.4, 5.6, .9], [0, 5, 5, .5], [0, 5.4, 3.8, .25]], 'horn'), ...both(s => C([[s*2.6, -3, 1.2, 1], [s*4.4, -5.4, .4, .7], [s*5.2, -7.8, 0, .35]], 'furgrey')), ...both(s => C([[s*1.6, -4, 1.6, .8], [s*2.2, -6.6, 1, .4]], 'hood')), ...eyes(1.8, -1, 3.4, .55, '255,210,90')],
  'fam:beetle': () => [E(0, -1.4, 1, 4.6, 4, 3.8, 'chitin'), E(0, 2, 2.8, 3, 2, 2.4, 'bark'), ...both(s => C([[s*1.8, 3.6, 3.4, .9], [s*3.2, 5.6, 3.6, .7], [s*2.6, 7.6, 3.8, .45], [s*1, 8.2, 3.6, .25]], 'horndark')), ...both(s => C([[s*1.2, -3.6, 3, .3], [s*2.6, -6.4, 2, .2]], 'chitin')), ...eyes(2, .4, 3.2, .5, '255,150,60')],
  'fam:moon': () => [E(0, -.6, 1, 4.6, 4.4, 3.8, 'furdark'), E(0, 2.2, 4.2, 2.4, 2.2, 3.4, 'furdark'), E(0, 1.6, 7.4, .9, .7, .5, 'nose'), ...both(s => C([[s*1.3, 3.8, 6, .4], [s*1.3, 4.8, 6.2, .26]], 'ivory')), ...pointy('furgrey', 3, -3.8, 5, 1.8), E(0, -3.6, 2.2, 2, 1.2, 1, 'furgrey'), ...eyes(1.9, -1.1, 4, .65, '220,235,255')],
  'fam:gaunt': () => skull('bone', '150,220,255').concat([E(0, -3.8, 1.4, 3.2, 1.2, 1.4, 'spirit'), ...[-2.4, -1.2, 0, 1.2, 2.4].map(x => C([[x, -4, 1.8, .5], [x, -6.6, 1, .25]], 'spirit')), E(0, 4.6, 2.6, 1.6, .8, 1, 'socket')]),
  'fam:finfolk': () => [E(0, -.6, -.4, 5, 5.6, 3.4, 'sealskin'), E(0, .4, 1.8, 3.2, 3.6, 2.6, 'drowned'), C([[0, -4.4, 1.8, 1], [0, -6.8, 1, .7], [0, -8.6, .2, .4]], 'bone'), ...both(s => C([[s*3.6, -.4, 1, 1], [s*5.6, -1.6, .4, .6], [s*6.4, .4, .2, .4]], 'drowned')), ...eyes(1.5, -.8, 3.6, .55, '170,255,230'), E(0, 2.8, 3.6, 1.4, .4, .3, 'socket')],
  'fam:aurora': () => [E(0, -.2, 1, 3.4, 4, 2.8, 'spirit'), ...[-2.8, -1.4, 0, 1.4, 2.8].map((x, i) => C([[x, -3.4, 1.6, .8], [x*1.1, -6 - (i % 2)*1.4, 1.2, .5], [x*1.15, -8.4 - (i % 2)*1.8, .8, .2]], 'aurora')), G(0, -6, 1.6, 1.2, '120,255,200'), ...eyes(1.4, -.8, 3.2, .55, '180,255,220'), E(0, 2.4, 2.8, 1.8, 1, 1.8, 'spirit')],
  // the great beasts (iq-m5-277, sim/beastdata.js KINDS[].look): each kind's head for the great mount in the hall
  'beast:boar': () => [E(0, -.4, 1, 5.2, 4.6, 4, 'boar'), E(0, 1.8, 4.2, 3, 2.3, 3.4, 'boar'), E(0, 2, 7.2, 1.7, 1.3, .7, 'pink'), ...both(s => C([[s*2.1, 3.4, 5.6, 1], [s*3.6, 1.6, 6, .7], [s*4.2, -.8, 5.6, .45]], 'ivory')),
    ...[-3, -1.5, 0, 1.5, 3].map(x => C([[x, -4.4, 1.6, .5], [x*1.2, -8.2, .6, .25]], 'horn')), ...pointy('boar', 3.4, -3.4, 3.4, 1.6), ...eyes(2.1, -.9, 4.2, .6, '255,120,80')],
  'beast:wolf': () => [E(0, -.6, 1, 4.8, 4.4, 3.8, 'furgrey'), E(0, 2, 4.4, 2.6, 2, 3.8, 'furgrey'), E(0, 1.3, 8, 1, .8, .55, 'nose'), E(0, 3.6, 4, 2, 1, 2.4, 'furgrey'), ...both(s => C([[s*1.4, 4, 6, .45], [s*1.4, 5, 6.2, .3]], 'ivory')), ...pointy('furgrey', 3.1, -3.8, 5.6, 2), ...eyes(2, -1.1, 4, .7, '150,210,255')],
  'beast:serpent': () => [E(0, -.4, 1.2, 4.2, 3.4, 4.2, 'lurker'), E(0, 1.8, 5, 2.8, 1.6, 3.4, 'lurker'), ...[-2.8, -1.4, 0, 1.4, 2.8].map(x => C([[x, -3.2, 1.6, .55], [x, -5.6, .8, .3]], 'leaf')), ...both(s => C([[s*1.2, 2.8, 7.2, .4], [s*1.2, 4, 7.4, .25]], 'ivory')), ...eyes(2.2, -1.2, 4, .65, '210,255,120')],
  // the four lesser beasts of 2 Dec (docs/designs/beasts-more.html), modelled after the user's own sheets and in their
  // colours (the user: "will it work in 3d? since its going to be on a wall"): the Gallows Drake's wrinkled pink-mauve head
  // turned three-quarter out of the shield, its hooked yellow beak jutting, the grey crest along its neck, dark horn spurs
  // and an amber eye; Old Bruin's broad brown head, its muzzle gone grey, round ears and a scar across the brow; the
  // Ironshell's head and neck pushing out, ridged spiky brow, the hooked grey beak open on its pink mouth; Mother Loom's
  // front, her eight pale eyes, the curved fangs on furred jaws and her first leg joints banded red. On the face-on great
  // mount the drake's, the Ironshell's and Mother Loom's are the heads cut from the sheets (view/beastheads.js)
  'beast:drake': () => [C([[-3.6, 5.2, -.4, 2.2], [-2.4, 2.8, .6, 2], [-1, .4, 1.6, 1.9]], 'drakeskin'), ...[[-3.2, 4, 1.4], [-2.2, 2.2, 2.2], [-1.4, 1, 2.8]].map(([x, y, z]) => E(x, y, z, 1.7, .5, 1, 'drakeskin')),
    ...[[-4.8, 3.6], [-4.4, 1.8], [-3.6, .2], [-2.6, -1.2]].map(([x, y]) => C([[x + .8, y + .4, .6, .55], [x - .4, y - .6, .2, .2]], 'drakecrest')), C([[-.6, -3, 1.4, .7], [-2.2, -4.4, .8, .45], [-3.4, -4.8, .4, .22]], 'horndark'),
    E(.4, -1, 2.2, 3, 2.4, 2.4, 'drakeskin'), E(1.4, -2.2, 3, 1.5, .8, 1.1, 'drakeskin'), E(3.6, .4, 3.4, 1.5, .28, .9, 'socket'),
    C([[2.6, -.8, 3.4, 1.4], [4.4, -.4, 4.2, 1.1], [5.8, .4, 4.4, .75], [6.4, 1.6, 4, .45], [5.8, 2.4, 3.6, .22]], 'drakebeak'), C([[2.6, .9, 3, .9], [4.4, 1.2, 3.6, .6], [5.2, 1.4, 3.6, .35]], 'drakebeak'),
    E(1.8, -1.5, 4.1, .8, .45, .5, 'drakeskin'), G(1.8, -1.1, 4.4, .5, '255,176,60')],
  'beast:bear': () => [E(0, -.6, 1, 5, 4.6, 4, 'fur'), E(0, 2, 4.2, 2.6, 2.2, 3.2, 'furgrey'), E(0, 1.4, 7.2, 1.2, .9, .6, 'nose'), ...roundEars('fur', 4, -3.6, 1.4),
    C([[-2.6, -3, 4, .25], [-.6, -1.4, 4.4, .2]], 'pink'), ...both(s => C([[s*1.2, 3.8, 6, .35], [s*1.2, 4.8, 6.1, .22]], 'ivory')), ...eyes(1.9, -1, 4, .5, null)],
  'beast:turtle': () => [C([[0, 5.6, -.4, 2.6], [0, 3.6, 1, 2.4], [0, 1.6, 2, 2.3]], 'snapskin'), ...[[4.6, .6], [3.4, 1.4], [2.4, 2]].map(([y, z]) => E(0, y, z, 2.6, .3, 1.6, 'snapskin')), ...both(s => C([[s*2.4, 4.2, 1.2, .5], [s*3, 4.6, .8, .2]], 'snapskin')),
    E(0, -.8, 2.6, 3.6, 2.6, 3, 'snapskin'), ...both(s => C([[s*.4, -2.8, 4.2, .7], [s*2.2, -2.6, 3.8, .6], [s*3.2, -1.6, 3, .4]], 'snapskin')), ...[-2, -.7, .7, 2].map(x => C([[x, -3.2, 2.6, .55], [x*1.1, -4.4, 2.2, .22]], 'snapskin')),
    E(0, 4.4, 3.2, 2.6, 1, 2, 'snapskin'), E(0, 3.8, 3.8, 2.3, .8, 1.8, 'snapbeak'), E(0, 2.6, 4.6, 2.1, 1.1, 1.6, 'maw'), E(0, 3.2, 4.9, 1.2, .5, 1, 'maw'),
    C([[0, 0, 5.4, 1.3], [0, 1.2, 6.6, 1], [0, 2.6, 6.8, .6], [0, 3.6, 6.2, .3]], 'snapbeak'), ...both(s => C([[s*1.9, .6, 4.6, .7], [s*1.1, 1.5, 5.8, .5]], 'snapbeak')),
    ...both(s => E(s*2.4, -1.4, 3.9, .75, .55, .55, 'snapskin')), ...eyes(2.4, -1.1, 4.3, .45, '255,196,80')],
  'beast:spider': () => [...both(s => C([[s*3.2, .2, 2, 1], [s*5.4, -2.4, 1.6, .85], [s*6.6, -.4, 1.4, .7], [s*6.8, 2.6, 1.2, .5]], 'loomfur')), ...both(s => E(s*5.4, -2.4, 2.3, .9, .5, .6, 'cloth')), ...both(s => E(s*6.7, 1, 2, .6, .4, .5, 'cloth')),
    E(0, -.6, 1, 4.4, 3.8, 3.4, 'loomfur'), ...both(s => C([[s*2.6, 1.6, 3, .7], [s*3, 3.4, 3.4, .5]], 'loomfur')), ...both(s => E(s*1.4, 2.4, 3.4, 1.4, 1.8, 1.4, 'loomfur')),
    ...both(s => C([[s*1.6, 3.8, 4.4, .7], [s*1.4, 5.4, 4.8, .5], [s*.7, 6.6, 4.6, .25]], 'loomfang', {gloss: 1})),
    ...[[-.9, -.6, .95], [.9, -.6, .95], [-2.2, -.2, .6], [2.2, -.2, .6], [-.6, -2, .55], [.6, -2, .55], [-1.7, -1.5, .45], [1.7, -1.5, .45]].map(([x, y, r]) => E(x, y, 4, r, r, r*.75, 'loomeye', {gloss: 1}))],
  'beast:ram': () => [E(0, -.6, 1, 4.4, 4.4, 3.6, 'furgrey'), E(0, 2.4, 3.6, 1.8, 2.2, 2.6, 'fur'), E(0, 4, 4.8, 1, .7, .6, 'nose'),
    ...both(s => C([[s*2.4, -2.6, 2.4, 1.4], [s*4.6, -3.6, 2, 1.25], [s*6, -1.8, 1.8, 1.05], [s*5.6, .8, 2, .85], [s*4, 1.4, 2.4, .62], [s*3.4, .1, 2.8, .42], [s*4.2, -.9, 3, .26]], 'horn')), ...eyes(1.7, -.4, 3.8, .5, null)],
  'beast:oldtusk': () => [E(0, -.8, 1, 5.6, 5.2, 4.4, 'furgrey'), E(0, 2.8, 4.4, 2.1, 3.8, 2.2, 'furgrey'), ...both(s => C([[s*2, 3.6, 5, 1.1], [s*4.4, 6.6, 5.8, .9], [s*6.4, 6.2, 6.6, .62], [s*7, 3.6, 6.8, .38], [s*6.4, 1.6, 6.6, .2]], 'horn')),
    ...roundEars('furgrey', 5.2, -1.6, 2.4), C([[1.8, -2.6, 4.2, .32], [3.4, -5, 5.6, .26], [4.2, -6.4, 6.2, .2]], 'wood'), C([[4.2, -6.4, 6.2, .4], [4.6, -7.1, 6.4, .05]], 'iron'), ...eyes(2.4, -1.2, 4.2, .5, null)],
  'beast:thunderelk': () => [E(0, -.6, 1, 3.8, 4, 3.4, 'elk'), E(0, 2.6, 3.8, 1.8, 2.8, 2.8, 'elk'), E(0, 4.6, 5.2, 1, .8, .7, 'nose'), ...antlers('horn', 1.6),
    ...[[-4.6, -8], [4.6, -8.6], [-2.4, -10.4], [2.6, -10.8]].map(([x, y]) => G(x, y, 1.4, .7, '150,200,255')), ...eyes(1.8, -.8, 3.8, .55, '170,210,255')],
  'beast:skerry': () => [E(0, -.6, 1.2, 3.8, 4.4, 3.4, 'drowned'), E(0, 2.8, 3.2, 2.6, 3.4, 2.4, 'drowned'), E(0, 4.4, 2.6, 2.2, 1, 1.4, 'socket'), ...[-1.6, -.6, .6, 1.6].map(x => C([[x, 3.6, 3.8, .3], [x, 4.4, 3.4, .1]], 'ivory')),
    ...[-2, 0, 2].map((x, i) => C([[x, -3.4, 1.4, 1.1], [x*1.2, -6.4 - i % 2, 1, .6], [x*1.3, -8.4 - i % 2, .6, .2]], 'sealskin')), ...[[-1.8, -2.2], [1.4, -1.8], [.2, -2.8]].map(([x, y]) => E(x, y, 3.6, .5, .5, .4, 'bone')), ...eyes(1.8, -.6, 3.6, .55, '200,255,230')],
  'beast:mammoth': () => [E(0, -.8, 1, 5.4, 5, 4.2, 'furdark'), E(0, 2.6, 4.2, 2, 3.6, 2, 'furdark'), ...both(s => C([[s*2, 3.4, 5, 1], [s*4, 6, 5.8, .8], [s*5.4, 5.4, 6.2, .55], [s*5.6, 3.4, 6, .3]], 'ivory')), ...roundEars('furdark', 5, -1.6, 2.2), ...eyes(2.4, -1.2, 4, .55, null)],
  'beast:gryphon': () => [E(0, -.6, 1, 4, 4.4, 3.6, 'gold'), E(0, 1.4, 4.4, 1.8, 1.6, 2.2, 'gold'), C([[0, 1, 5.4, 1], [0, 2.6, 6.6, .7], [0, 4.2, 6.2, .4]], 'horn'), ...pointy('gold', 2.4, -3.6, 3, 1.2), ...eyes(1.8, -1.2, 3.8, .6, '255,210,90')],
  'beast:treestag': () => [E(0, -.6, 1, 4, 4.2, 3.4, 'bark'), E(0, 2.2, 3.8, 2, 2.4, 2.6, 'bark'), ...antlers('bark', 1.35), ...[[-4, -6], [4.2, -7], [-5.4, -9], [5, -10.4], [0, -5]].map(([x, y]) => E(x, y, .6, 1.4, 1.1, 1, 'leaf')), ...eyes(1.8, -1, 3.8, .55, '170,255,120')],
  'beast:behemoth': () => [E(0, -.4, 1, 5.2, 4.8, 4.2, 'demon'), E(0, 2.4, 4, 3, 2.2, 3, 'demon'), ...both(s => C([[s*3, -3, 1.4, 1.4], [s*5.4, -4.4, .8, 1.1], [s*6.6, -2.4, .4, .7], [s*6.4, -.4, .2, .4]], 'horndark')), ...[[-2, -1.4], [2, -2.2], [0, 3.4]].map(([x, y]) => G(x, y, 4.6, .45, '255,140,60')), ...eyes(2.2, -1, 4.2, .7, '255,170,60')],
  'beast:dragon': () => [E(0, -.8, 1, 4.6, 4.2, 4, 'demon'), E(0, 2.4, 5.2, 2.6, 2, 4.4, 'demon'), E(0, 4, 4.8, 2.4, 1, 3.6, 'demon'), ...both(s => C([[s*2.4, -3.4, 1.2, 1.2], [s*4.2, -6.6, .4, .9], [s*5, -9.6, 0, .55], [s*4.6, -12, 0, .3]], 'horndark')),
    ...both(s => C([[s*4.2, -.4, .6, .8], [s*6.4, -1.2, 0, .55], [s*7.6, .4, 0, .3]], 'horndark')), ...[-2, -.7, .7, 2].map(x => C([[x, 3.2, 7, .3], [x, 4, 7.2, .2]], 'ivory')), G(0, 3.8, 6.6, .7, '255,140,60'), ...eyes(2, -1.2, 4.4, .7, '255,200,60')],
  // the phoenix (iq-m5-337e, P10 A): the grown bird's spread wings, gold-cream with red and orange flight feathers and a
  // flame crest; the Undying Flame's greater, its tail-fire behind. Modelled here as the other heads are; the art build may
  // refine them (docs/m5-living.md, "The phoenix, art to draw")
  'beast:phoenix': () => [E(0, .2, 1, 2.6, 3.6, 2.6, 'gold'), E(0, 2.6, 4, 1.6, 1.4, 1.8, 'gold'), C([[0, 3, 5.4, .7], [0, 4.2, 6, .4]], 'horn'),
    ...both(s => C([[s*2, -.6, 1, 1.4], [s*4.4, -2.6, .6, 1.2], [s*6.6, -4.4, .2, .9], [s*7.8, -6.2, 0, .5]], 'demon')), ...both(s => C([[s*2.2, .8, 1, 1.1], [s*5, .2, .6, .9], [s*7.4, -.6, .2, .5]], 'gold')),
    ...[-1.2, 0, 1.2].map((x, i) => C([[x*.6, 1.4, 3.4, .5], [x, -.4 - i % 2*.6, 3.6, .35], [x*1.4, -2.2, 3.2, .2]], 'demon')), G(0, -1.6, 3.4, .8, '255,170,60'), G(0, .6, 2, 1, '255,120,40'), ...eyes(.9, 2.4, 5, .45, '255,220,120')],
  'beast:flame': () => [E(0, .2, 1, 3, 4, 3, 'gold'), E(0, 2.8, 4.4, 1.8, 1.6, 2, 'gold'), C([[0, 3.2, 6, .8], [0, 4.6, 6.6, .45]], 'horn'),
    ...both(s => C([[s*2.2, -.8, 1, 1.6], [s*5, -3.2, .6, 1.4], [s*7.6, -5.6, .2, 1], [s*9, -8, 0, .6]], 'demon')), ...both(s => C([[s*2.4, 1, 1, 1.2], [s*5.6, .2, .6, 1], [s*8.4, -1, .2, .6]], 'gold')),
    ...[-1.6, -.6, .6, 1.6].map((x, i) => C([[x*.6, 1.6, 3.6, .55], [x, -.6 - i % 2*.8, 3.8, .4], [x*1.5, -2.8, 3.4, .22]], 'demon')), G(0, -2, 3.6, 1, '255,160,50'), G(-1.6, -.4, 2.4, .8, '255,110,30'), G(1.6, -.4, 2.4, .8, '255,110,30'), G(0, .8, 2, 1.2, '255,200,80'), ...eyes(1, 2.6, 5.4, .5, '255,240,160')],
  // the giants beyond the lair (iq-m5-277, sim/beasts.js GIANT_FORMS): each form's own head
  'giant:ossuary': () => [...skull('bone', '138,255,196'), ...both(s => C([[s*3, -3.6, 1.2, 1.1], [s*5, -6.2, .6, .8], [s*5.6, -8.8, .2, .5]], 'horn')), ...both(s => E(s*4.6, 1.8, .4, 1.4, 1.2, 1, 'bone'))],
  'giant:ash': () => [E(0, -.6, 1, 4.4, 4.6, 3.8, 'cinder'), E(0, 2.6, 2.6, 3, 1.8, 2.6, 'cinder'), ...both(s => C([[s*3, -3, 1.2, 1.2], [s*5.6, -5, .6, .9], [s*7, -8, .2, .5]], 'horn')), ...eyes(1.8, -.9, 4, .7, '255,170,60'),
    G(-1.6, 1.6, 4.4, .35, '255,120,40'), G(1.2, -2.8, 4.2, .3, '255,120,40'), G(0, 3.6, 4.6, .5, '255,150,60')],
  'giant:mountain': () => [E(0, -.4, 1, 4.6, 4.8, 3.8, 'stone'), E(0, 3.4, 2.4, 3.4, 2.6, 2.8, 'gloom'), E(0, -4, 1.6, 3.8, 1.6, 2.4, 'leaf'), ...[-2.4, 0, 2.4].map(x => C([[x, 4.6, 2.6, .7], [x*1.1, 7, 2, .5]], 'gloom')), ...eyes(1.8, -.6, 4, .6, '200,230,255')],
  'giant:root': () => [E(0, -.4, 1, 4, 4.6, 3.4, 'bark'), E(0, 2.6, 2.6, 2.6, 1.8, 2.4, 'bark'), ...both(s => [C([[s*1.6, -4, .6, .7], [s*3.6, -7.4, .2, .5], [s*5.4, -9, 0, .3]], 'bark'), E(s*5.4, -9.6, .2, 1.4, 1.1, 1, 'leaf'), E(s*3, -8.6, .6, 1.2, 1, .9, 'leaf')]).flat(), E(0, -7.4, .6, 1.4, 1.2, 1, 'leaf'), ...eyes(1.6, -.6, 3.6, .6, '255,204,74')],
  'giant:engine': () => [E(0, -.4, 1, 4.2, 4.6, 3.6, 'brass'), E(0, -4.6, 1.4, 1, .6, .8, 'iron'), C([[0, -5, 1.4, .4], [0, -8, 1.2, .3]], 'brass'), E(0, -.6, 3.9, 3.2, .7, .4, 'socket'), G(-1.6, -.6, 4.2, .55, '122,224,255'), G(1.6, -.6, 4.2, .55, '122,224,255'),
    ...[-3, -1, 1, 3].map(x => E(x, 3, 3.2, .35, .35, .3, 'iron', {gloss: 1}))],
  'giant:brood': () => [E(0, -.4, 1, 4.6, 4, 3.6, 'chitin'), E(0, 2.2, 2.8, 3, 1.6, 2.6, 'chitin'), ...both(s => C([[s*1.4, 3.4, 4.2, .9], [s*2.6, 5.8, 4, .65], [s*1.6, 7.4, 4.2, .4]], 'horn')), ...[[-2, -1.6], [-.7, -2.2], [.7, -2.2], [2, -1.6], [-1.2, -.4], [1.2, -.4]].map(([x, y]) => G(x, y, 4.3, .4, '255,74,74'))],
  // the Guild Tourney's cup (iq-m5-344): crossed lances behind a gilded shield on the guild's ribbon
  tourney: () => [C([[-5.6, -5.6, 1.2, .5], [5.6, 5.6, 1.2, .35]], 'brass'), C([[5.6, -5.6, 1.2, .5], [-5.6, 5.6, 1.2, .35]], 'brass'), E(-5.8, -5.8, 1.4, .9, .9, .9, 'gold'), E(5.8, -5.8, 1.4, .9, .9, .9, 'gold'),
    E(0, 0, 2.4, 3.6, 4.4, 1.1, 'ribbon'), E(0, -.3, 3.2, 2.8, 3.4, .8, 'gold'), E(0, -.6, 3.9, 1.5, 2, .45, 'ribbon'), E(0, -.8, 4.3, .6, .7, .3, 'gold', {gloss: 1}),
    E(-1, 5.4, 2.2, 1.2, .8, .6, 'ribbon'), E(1, 5.4, 2.2, 1.2, .8, .6, 'ribbon'), C([[-.6, 5.8, 2, .45], [-1.6, 8, 2, .35]], 'ribbon'), C([[.6, 5.8, 2, .45], [1.6, 8, 2, .35]], 'ribbon')],
  laurel: () => [...Array.from({length: 14}, (_, i) => { const a = i/14*Math.PI*2, r = 4.6; return E(Math.cos(a)*r, Math.sin(a)*r*1.05, 1.4, 1.5, .9, .8, i % 3 ? 'leaf' : 'gold'); }), E(-1, 5, 2.2, 1.2, .8, .6, 'ribbon'), E(1, 5, 2.2, 1.2, .8, .6, 'ribbon'),
    C([[-.6, 5.4, 2, .45], [-1.6, 7.6, 2, .35]], 'ribbon'), C([[.6, 5.4, 2, .45], [1.6, 7.6, 2, .35]], 'ribbon')],
  // the north's one-of-a-kind masters (CG4): the three specials and the twelve north-only dungeons', each its own head
  // the Finwife's Daughter (the Tide Halls): a sea-maid's face under a crown of shells, kelp hair falling, pearls at the brow
  'north:tide': () => [E(0, -.4, 1, 3.4, 4, 2.8, 'drowned'), ...both(s => C([[s*2.8, -2.6, .8, 1.1], [s*4, .8, .2, .9], [s*4.6, 4, -.2, .7], [s*4.2, 7, -.4, .45], [s*3.4, 9, -.6, .25]], 'lurker')), ...[-2.4, -.8, .8, 2.4].map((x, i) => C([[x, -3.6, 1.6, .7], [x*1.1, -5.2 - (i % 3 ? .6 : 0), 1.2, .45]], i % 2 ? 'ivory' : 'pink')), ...[-1.6, 0, 1.6].map(x => G(x, -3.2, 3, .35, '240,250,255')), ...eyes(1.3, -.6, 3.4, .5, '170,255,240'), E(0, 2.4, 3.2, 1.1, .4, .3, 'socket')],
  // the Dawn-Eater (the Aurora Vault): a wolf-long spirit head, its jaws open on starlight, a mane of the lights streaming back
  'north:aurora': () => [E(0, -.6, .6, 3.6, 3.8, 3, 'spirit'), E(0, 2, 3.4, 2.2, 1.6, 2.4, 'spirit'), E(0, 3.6, 3.6, 1.8, .8, 1.8, 'socket'), G(0, 3.4, 4.2, .9, '255,250,220'), ...both(s => C([[s*1.4, 3, 4.4, .35], [s*1.2, 4, 4.6, .2]], 'ivory')), ...[-3, -1.5, 0, 1.5, 3].map((x, i) => C([[x, -3.4, 0, .9], [x*1.2, -5.4, -2, .7], [x*1.4, -6.4 - (i % 2), -4.4, .45], [x*1.5, -6.6, -6.6, .2]], 'aurora', {glow: i % 2 ? null : '130,255,200'})), ...both(s => C([[s*2.4, -3, 1.4, .7], [s*3.2, -5.4, .8, .3]], 'spirit')), ...eyes(1.5, -.8, 3.2, .55, '255,240,180')],
  // the Star Below (the Wound in the Shatter): a crowned skull of black star-glass split by a violet light from within, shards bursting out
  'north:wound': () => skull('cinder', '200,140,255').concat([C([[0, -5, 2.6, .3], [.6, -2, 3.8, .25], [-.4, 1, 4.2, .25], [.4, 3.6, 3.8, .2]], 'riftglass', {glow: '200,150,255'}), ...[[-3.6, -3.4], [-1.8, -5], [0, -5.6], [1.8, -5], [3.6, -3.4], [-4.6, 0], [4.6, .4]].map(([x, y], i) => C([[x, y, 1.2, .8], [x*1.3, y*1.3 - 1.6, .6, .45], [x*1.5, y*1.5 - 3, 0, .15]], i % 2 ? 'riftdark' : 'starglass'))]),
  // the Pale Bather (the Steam Hollow): a swollen pale face, wet hair plastered down, a wisp of steam off its brow
  'north:steam': () => [E(0, -.2, 1, 4.4, 4.4, 3.4, 'stem'), ...both(s => E(s*2.2, 1.6, 3.4, 1.6, 1.2, 1, 'stem')), E(0, -3.2, 1.2, 4.2, 1.8, 3, 'hair'), ...both(s => C([[s*3.6, -1.6, 1.6, .9], [s*4.4, 1.6, 1, .6], [s*4.2, 4.4, .6, .35]], 'hair')), ...eyes(1.5, -.6, 4, .45, '220,240,255'), E(0, 2.8, 3.8, 1, .5, .3, 'socket'), ...[-1, .6, 2].map((x, i) => G(x, -6 - i*.8, 1.2 - i*.4, .45 - i*.08, '230,240,250'))],
  // the Ice That Walks (the Creeping Glacier): a blocky head of old blue ice, icicle crown, a cold light deep in it
  'north:glacier': () => [E(0, -.4, 1, 4.4, 4.2, 3.4, 'starglass'), E(0, 2.4, 2.6, 3.2, 1.8, 2.4, 'spirit'), ...[-3.2, -1.6, 0, 1.6, 3.2].map((x, i) => C([[x, -3.8, 1.6, .9], [x, -6 - (i % 2)*1.2, 1.2, .5], [x, -7.6 - (i % 2)*1.6, 1, .15]], 'starglass')), ...both(s => C([[s*3.8, 2.6, 2, .5], [s*4, 5, 1.6, .2]], 'starglass')), G(0, .4, 2.4, 1.4, '150,220,255'), ...eyes(1.6, -.6, 3.8, .6, '200,240,255')],
  // the Lamp of the Sky (the Lightwell): a glass globe for a head in a frame of black iron, the light burning in it
  'north:lightwell': () => [E(0, -.4, 1, 3.8, 3.8, 3.2, 'starglass'), G(0, -.4, 1.6, 2.2, '200,255,230'), G(0, -.4, 2.6, 1, '255,255,240'), ...[-1, 1].map(s => C([[0, -4.4, 1, .45], [s*3, -3, 2.6, .45], [s*3.8, 0, 2.8, .45], [s*3, 3, 2.6, .45], [0, 4.2, 1.6, .45]], 'iron')), C([[0, -4.4, 1, .6], [0, -6.4, .6, .45], [0, -7.4, 0, .3]], 'iron'), E(0, -8, 0, 1.2, .5, 1.2, 'iron')],
  // the Voice in the Glass (the Echoing Deep): a faceted glass mask, a round singing mouth, cracks running from it
  'north:echo': () => [E(0, -.4, 1, 3.8, 4.4, 2.6, 'starglass'), E(0, -.4, 2.8, 2.6, 3.2, 1.2, 'gloom'), ...eyes(1.4, -1.4, 3.8, .45, '210,230,255'), E(0, 2, 3.8, .9, 1, .3, 'socket'), G(0, 2, 4, .4, '160,200,255'), C([[.9, 2.6, 3.6, .18], [2.4, 4, 3, .15], [3.2, 5.2, 2.6, .12]], 'riftdark'), C([[-1.4, -2.8, 3.6, .15], [-2.8, -4.4, 3, .12]], 'riftdark'), ...[-3, 0, 3].map(x => C([[x, -4.4, 1.2, .5], [x*1.1, -6, .6, .2]], 'starglass'))],
  // the Merrow's Captain (the Icebound Merrow): a drowned captain's face, a tricorn hat, a weed-hung beard
  'north:tilt': () => [E(0, -.2, 1, 3.6, 4, 3, 'drowned'), E(0, -3.6, 1, 4.8, 1.2, 3.6, 'hood'), E(0, -4.8, .8, 3.2, 1.6, 2.6, 'hood'), ...both(s => C([[s*4.6, -3.6, 1.2, .7], [s*5.6, -4.6, .8, .4]], 'hood')), C([[-4.4, -3.4, 2.8, .25], [0, -3.2, 4.2, .25], [4.4, -3.4, 2.8, .25]], 'gold'), ...[-2, -.7, .7, 2].map((x, i) => C([[x, 2.4, 3.4, .7], [x*1.1, 4.6, 3, .55], [x*1.15, 6.6 + (i % 2), 2.6, .3]], 'lurker')), ...eyes(1.4, -.6, 3.6, .5, '170,240,230')],
  // the Thing in the Old Hold (the Deep Break): a lightless bulb of a head with a ring of pale eyes and a hanging mouth of feelers
  'north:deepbreak': () => [E(0, -.4, 1, 4.4, 4, 3.4, 'chitin'), ...[[-2.6, -1.8], [-1, -2.8], [1, -2.8], [2.6, -1.8], [-3, .2], [3, .2], [0, -1]].map(([x, y]) => G(x, y, 3.4, .45, '240,240,210')), ...[-1.8, -.6, .6, 1.8].map((x, i) => C([[x, 2.4, 3, .55], [x*1.2, 4.6, 2.8, .4], [x*1.4 + (i % 2 ? .4 : -.4), 6.8, 2.4, .25], [x*1.5, 8.4, 2, .12]], 'gloom'))],
  // the Bone-Singer (Whale Isle): a whale's skull carved with runes, its long jaw, a lit throat
  'north:rising': () => [E(0, -.6, .4, 3.6, 3.2, 3, 'bone'), E(0, 1.8, 3.4, 2.2, 2.4, 3.6, 'bone'), E(0, 3.8, 4.6, 1.8, .6, 2.8, 'ivory'), E(0, 2.6, 4.4, 1.4, .5, 2.2, 'socket'), G(0, 2.6, 5, .5, '150,220,255'), ...both(s => E(s*2.2, -1.2, 2.6, .9, .8, .5, 'socket')), ...[-1.4, 0, 1.4].map(x => G(x, -2.6, 3, .25, '160,230,255')), ...both(s => C([[s*3.2, 1, 1, .6], [s*3.8, 3.4, .4, .3]], 'ivory'))],
  // the Frozen Warlord (the Frozen Field): a helmed gaunt face rimed over, an ice beard, a broken crown on the helm
  'north:thaw': () => skull('spirit', '150,220,255').concat([E(0, -3.2, 1, 4.4, 2.2, 3.8, 'iron'), C([[0, -5.2, 2.2, .5], [0, -1, 4.6, .45]], 'iron'), ...[-2.4, -.8, .8, 2.4].map((x, i) => C([[x, -5, 1.4, .45], [x, -6.6 - (i === 1 ? 1 : 0), 1, .2]], i === 2 ? 'horndark' : 'gold')), ...[-1.6, 0, 1.6].map((x, i) => C([[x, 3.8, 3.2, .6], [x*1.1, 5.8, 2.8, .4], [x*1.2, 7.6 + (i % 2), 2.4, .15]], 'starglass'))]),
  // the Giant's Heart (the Stone Giant): a giant's head of grey stone, a glowing seam split across it, a beard of stones
  'north:heart': () => [E(0, -.6, .6, 4.8, 4.6, 3.6, 'stone'), E(0, 1.6, 3.4, 1.4, 1.6, 1.4, 'stone'), E(0, -3.2, 2.6, 4, .9, 1.4, 'stone'), C([[-3.6, -2, 3.2, .3], [-1.4, -.2, 4, .3], [.6, 1.6, 4.2, .3], [2.8, 3.4, 3.4, .3]], 'demon', {glow: '255,150,80'}), ...eyes(1.8, -1.6, 3.8, .55, '255,180,90'), ...[-2.6, -1, 1, 2.6].map(x => E(x, 4.6, 2.6, 1, .9, .9, 'stone'))],
  // the Queen of the Cloud (the Sky Ruin): a storm-hawk's head, a crown of tall crest feathers, a hooked beak
  'north:wind': () => [E(0, -.6, 1, 3.6, 3.8, 3.2, 'furgrey'), C([[0, .6, 3.6, 1.2], [0, 2.4, 4.8, .8], [0, 3.8, 5.2, .4], [0, 4.8, 4.6, .2]], 'gold'), ...[-2.4, -1.2, 0, 1.2, 2.4].map((x, i) => C([[x, -3.4, .4, .7], [x*1.3, -6 - (i % 2 ? .8 : 1.6), -1.2, .5], [x*1.5, -8.6 - (i % 2 ? .6 : 1.8), -2.4, .2]], i % 2 ? 'horndark' : 'spirit')), ...eyes(1.6, -1, 3.2, .55, '255,230,140'), ...both(s => C([[s*3.6, 0, 0, .9], [s*5, 1.6, -1.2, .5]], 'furgrey'))],
  // the Drowned Precentor (the Drowned Chapel): a drowned priest in a wet hood, mouth open in a hymn, a bell at his throat
  'north:choir': () => [E(0, -.6, -.8, 5.6, 6.2, 3.6, 'hood'), E(0, -.2, 2.2, 3.2, 3.8, 2.4, 'drowned'), E(0, 2.2, 4.4, .8, 1.1, .3, 'socket'), ...eyes(1.3, -.6, 4.4, .45, '170,240,230'), E(0, 5.2, 2.4, 1.2, 1.2, 1, 'brass'), E(0, 6.4, 2.4, .4, .3, .4, 'socket'), C([[0, 3.6, 2.4, .2], [0, 4.2, 2.4, .2]], 'brass'), ...[-1.4, 1.4].map(x => C([[x, 3.4, 3, .3], [x*1.2, 6, 2.6, .2]], 'lurker'))],
  // the Grey Mother (the Moon Hollow): an old she-wolf's grey head, a silver crescent on her brow, her ears notched
  'north:moon': () => [E(0, -.6, 1, 3.8, 3.8, 3.2, 'furgrey'), E(0, 1.8, 3.6, 2, 1.6, 2.8, 'furgrey'), E(0, 3.4, 5.4, .8, .6, .6, 'nose', {gloss: 1}), ...both(s => C([[s*2.4, -3, 1, 1.1], [s*3.2, -5.4, .6, .6], [s*3.4, -6.8, .4, .2]], 'furgrey')), C([[-1.4, -3.6, 3.2, .3], [0, -4.4, 3, .35], [1.4, -3.6, 3.2, .3]], 'iron', {glow: '220,235,255'}), ...eyes(1.5, -.8, 3.6, .55, '220,235,255'), ...both(s => C([[s*1.4, 3.6, 4.6, .3], [s*1.2, 4.6, 4.8, .18]], 'ivory'))],
};
/* the north's masters' own marks (CG4): every northern master's trophy is its family's head with one of these laid on it,
   chosen from the master's site (sim/vault.js NORTH_MARKS), so two masters of a family never hang alike in one region */
const MARKS = {
  crown: () => [-3, -1, 1, 3].map((x, i) => C([[x, -4.4, 1.8, .6], [x*1.08, -6.8 - (i % 3 ? 1 : 0), 1.6, .42], [x*1.12, -8.4 - (i % 3 ? 1.4 : 0), 1.4, .2]], 'gold')).concat([C([[-4, -4, 1.4, .6], [-1.4, -4.6, 1.9, .6], [1.4, -4.6, 1.9, .6], [4, -4, 1.4, .6]], 'gold'), G(0, -4.8, 2.3, .4, '255,90,80')]),
  rime: () => [[-2.6, -4], [0, -4.6], [2.4, -4.2], [-3.8, -2], [3.8, -2.2]].map(([x, y], i) => C([[x, y, 1.4, .6], [x*1.25, y - 2 - (i % 2), 1.6, .3], [x*1.35, y - 3.4 - (i % 2), 1.6, .1]], 'starglass')),
  chains: () => [C([[-4.6, .4, 3.4, .5], [-2.6, 1.4, 4.4, .5], [0, 1.8, 4.8, .5], [2.6, 1.4, 4.4, .5], [4.6, .4, 3.4, .5]], 'iron'), C([[0, 1.8, 4.8, .55], [0, 3.6, 4.4, .45], [0, 5, 4, .35]], 'iron')],
  runes: () => [E(0, -3.2, 3.2, 3.8, .55, .9, 'aurora', {glow: '150,255,210'}), ...[-2.2, 0, 2.2].map(x => G(x, -3.2, 3.9, .35, '200,255,230'))],
  broken: () => [C([[2.6, -3, 1.4, .9], [3.8, -5.4, 1, .6]], 'horndark'), C([[-2.6, -3, 1.4, .9], [-4.4, -5.6, 1, .7], [-5.6, -8.4, .4, .45], [-5.4, -10.6, -.2, .2]], 'horn'), G(3.9, -5.8, 1.2, .25, '255,240,200')],
  crest: () => [-1.6, -.6, .4, 1.4].map((x, i) => C([[x, -4.4, 0, .45], [x*1.6, -7 - i*.3, -1.4, .35], [x*2, -9 - i*.4, -2.6, .12]], i % 2 ? 'cloth' : 'ribbon')),
  nosering: () => [C([[-1, 3.4, 4.6, .3], [-.6, 4.6, 4.9, .3], [.6, 4.6, 4.9, .3], [1, 3.4, 4.6, .3]], 'brass'), G(0, 4.8, 5, .22, '255,230,150')],
  fangs: () => [C([[-4.2, 3, 2.6, .3], [-2.4, 5, 3.6, .3], [0, 5.6, 4, .3], [2.4, 5, 3.6, .3], [4.2, 3, 2.6, .3]], 'cloth'), ...[-3.2, -1.2, 1.2, 3.2].map(x => C([[x, 4.6 + Math.abs(x)*-.3 + 1, 3.8, .4], [x, 6.6 + Math.abs(x)*-.3 + 1, 3.6, .12]], 'ivory'))],
  helm: () => [E(0, -3.2, .6, 4.5, 2.2, 3.9, 'iron'), C([[-4.6, -2.4, .8, .45], [4.6, -2.4, .8, .45]], 'iron'), C([[0, -5.2, 2, .55], [0, -1.6, 4.6, .4]], 'iron')],
  beads: () => [-4, -2.4, -.8, .8, 2.4, 4].map((x, i) => G(x, 2.4 + Math.abs(x)*.5, 3.8 - Math.abs(x)*.3, .5, ['120,200,255', '255,200,120', '200,255,180'][i % 3])),
  warpaint: () => [...both(s => E(s*1.8, .4, 3.9, .5, 1.8, .3, 'pink', {glow: '255,110,90'})), E(0, -2.8, 4, .5, 1.4, .3, 'pink', {glow: '255,110,90'})],
  tines: () => both(s => C([[s*3.4, -2.6, 1, .8], [s*5.4, -4.4, .6, .55], [s*6.4, -7, .2, .35], [s*6.2, -8.8, -.2, .18]], 'ivory')).concat(both(s => C([[s*5.4, -4.4, .6, .4], [s*7.2, -5, .4, .18]], 'ivory')))
};
const partsOf = look => { const [b, m] = String(look).split('@'); const P = LOOKS[trophyLookOf(b)](); return m && MARKS[m] ? P.concat(MARKS[m]()) : P; };
export const TROPHY_MARKS = Object.keys(MARKS);
export const TROPHY_LOOKS = Object.keys(LOOKS);
/* a look the art knows (an unknown family's head is a beast's; anything else the Gravecaller's skull) */
export const trophyLookOf = look => LOOKS[look] ? look : /^(fam|hunt|beast|rift):/.test(String(look)) ? 'fam:beast' : 'gravecaller';
/* a fixed grain (fur, bark) and its strokes: the ramp index nudged by one, never a new colour */
const hash = (x, y) => { let h = (x*374761393 + y*668265263) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h & 1023)/1023; };
const dark = hex => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return `rgb(${Math.round(r*.62)},${Math.round(g*.6)},${Math.min(255, Math.round(b*.68 + 6))})`; };
/* the solids ray-cast: the frontmost surface at each pixel, banded in the sun, outlined in its own deepest shade.
   Returns {col, mat} (W x H) so a canvas or the policing can read it */
export function castPixels(parts, s, W, H, ox, oy){
  const prims = []; for (const p of parts){ if (!p) continue; if (p.t === 'e'){ prims.push(p); continue; }
    for (let i = 0; i + 1 < p.pts.length; i++){ const a = p.pts[i], b = p.pts[i + 1], n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])*2.5));
      for (let k = 0; k <= n; k++){ const t = k/n, r = a[3] + (b[3] - a[3])*t; prims.push({t: 'e', c: [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t], r: [r, r, r], m: p.m, glow: p.glow}); } } }
  const col = new Array(W*H).fill(null), mat = new Array(W*H).fill(null);
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++){ const x = (px + .5 - ox)/s, y = (py + .5 - oy)/s; let best = null, bz = -1e9, bn = null;
    for (const q of prims){ const dx = (x - q.c[0])/q.r[0], dy = (y - q.c[1])/q.r[1], d2 = dx*dx + dy*dy; if (d2 > 1) continue; const dz = Math.sqrt(1 - d2), z = q.c[2] + q.r[2]*dz; if (z > bz){ bz = z; best = q; bn = [dx/q.r[0], dy/q.r[1], dz/q.r[2]]; } }
    if (!best) continue; const i = py*W + px;
    if (best.glow){ col[i] = `rgb(${best.glow})`; mat[i] = 'glow'; continue; }
    const n = Math.hypot(...bn) || 1, N = bn.map(v => v/n), dl = Math.max(0, N[0]*SUN[0] + N[1]*SUN[1] + N[2]*SUN[2]), v = .2 + .8*dl, R = MAT[best.m] || MAT.fur;
    let k = v > .82 ? 0 : v > .6 ? 1 : v > .38 ? 2 : 3;
    if (FURRY.has(best.m)){ const h = hash(px, Math.floor(py/2)); if (h > .78 && k < 3) k++; else if (h < .1 && k > 0) k--; }
    if (best.gloss && dl > .9){ col[i] = '#fff4dc'; mat[i] = 'glint'; continue; }
    col[i] = R[k]; mat[i] = best.m || 'fur'; }
  const fill = col.slice();
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++){ const i = py*W + px; if (col[i]) continue; let m = null;
    for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]){ const x = px + dx, y = py + dy; if (x < 0 || y < 0 || x >= W || y >= H) continue; const j = y*W + x; if (mat[j] && mat[j] !== 'glow' && mat[j] !== 'glint'){ m = mat[j]; break; } }
    if (m) fill[i] = dark((MAT[m] || MAT.fur)[3]); }
  return {col: fill, mat};
}
const canvasOf = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
function paintPixels(g, P, W){ for (let i = 0; i < P.col.length; i++) if (P.col[i]){ g.fillStyle = P.col[i]; g.fillRect(i % W, Math.floor(i/W), 1, 1); } }
/* the carved oak shield board (13 x 15 at 1x): a heater shield, its rim bevelled (lit upper left, shaded lower right),
   the grain across it, a carved line inside the rim, a brass plate and its pins */
function board(g, x0, y0, bare){
  const W = 13, H = 15, R = MAT.wood, half = y => y < 8 ? 6 : Math.max(0, 6 - (y - 7)*.86), inside = (x, y) => y >= 0 && y < H && Math.abs(x - 6) <= half(y) + .01;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (!inside(x, y)) continue; const edgeL = !inside(x - 1, y) || !inside(x, y - 1), edgeR = !inside(x + 1, y) || !inside(x, y + 1);
    const carved = inside(x - 2, y) && inside(x + 2, y) && inside(x, y - 2) && inside(x, y + 2) && !(inside(x - 3, y) && inside(x + 3, y) && inside(x, y - 3) && inside(x, y + 3));
    let k = edgeL ? 0 : edgeR ? 3 : carved ? 2 : 1; if (k === 1 && (y % 4 === 1) && hash(x + 5, y) > .4) k = 2;
    g.fillStyle = bare ? dark(R[k]) : R[k]; g.fillRect(x0 + x, y0 + y, 1, 1); }
  for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++){ if (inside(x, y)) continue; if (inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1) || inside(x, y - 1)){ g.fillStyle = '#24180f'; g.fillRect(x0 + x, y0 + y, 1, 1); } }
  if (!bare){ const B = MAT.brass; g.fillStyle = B[2]; g.fillRect(x0 + 4, y0 + 10, 5, 2); g.fillStyle = B[0]; g.fillRect(x0 + 4, y0 + 10, 5, 1); g.fillStyle = B[3]; g.fillRect(x0 + 4, y0 + 11, 1, 1); g.fillRect(x0 + 8, y0 + 11, 1, 1); }
}
const cache = new Map();
/* a mounted trophy, composited once: the board, the head on it, and the cast shadow of both on the wall (down and to
   the right, soft, in the scene's one shadow colour) */
function mountArt(look, taken){ const key = 'm' + look + (taken ? '!' : ''); let cv = cache.get(key); if (cv) return cv;
  const W = 34, H = 34, BX = 10, BY = 9; cv = canvasOf(W, H); const g = cv.getContext('2d'), fig = canvasOf(W, H), f = fig.getContext('2d'); board(f, BX, BY, taken);
  if (!taken) paintPixels(f, castPixels(partsOf(look), 1, W, H, BX + 6.5, BY + 6), W);
  else { f.fillStyle = '#b8a888'; f.fillRect(BX + 5, BY + 5, 3, 1); f.fillRect(BX + 6, BY + 6, 1, 3); f.fillStyle = '#6a5e4c'; f.fillRect(BX + 5, BY + 8, 1, 1); }      // the empty hook
  const sh = canvasOf(W, H), s = sh.getContext('2d'); s.drawImage(fig, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = 'rgb(20,16,34)'; s.fillRect(0, 0, W, H);
  for (const [dx, dy, a] of [[2, 3, .22], [3, 4, .14], [1, 2, .12]]){ g.globalAlpha = a; g.drawImage(sh, dx, dy); } g.globalAlpha = 1; g.drawImage(fig, 0, 0);
  cache.set(key, cv); return cv; }
/* a trophy standing free on its turned stand (s 2: the centrepiece, at twice the detail) */
function standArt(look, s){ const key = 's' + look + s; let cv = cache.get(key); if (cv) return cv;
  const W = 36*s, H = 34*s, cx = W/2, R = MAT.wood; cv = canvasOf(W, H); const g = cv.getContext('2d');
  g.fillStyle = 'rgba(20,16,34,.3)'; g.beginPath(); g.ellipse(cx + s, H - 2*s, 6*s, 2*s, 0, 0, 7); g.fill();
  for (const [x, y, w, h, k] of [[-5, 0, 10, 2, 1], [-3, -2, 6, 2, 2], [-2, -5, 4, 3, 1], [-3, -6, 6, 1, 0]]){ g.fillStyle = R[k]; g.fillRect(cx + x*s, H - 3*s + y*s, w*s, h*s); g.fillStyle = R[3]; g.fillRect(cx + (x + w - 1)*s, H - 3*s + y*s, s, h*s); g.fillStyle = R[0]; g.fillRect(cx + x*s, H - 3*s + y*s, s, s); }
  paintPixels(g, castPixels(partsOf(look), s, W, H, cx, H - 13*s), W);      // (the jaw on the stand's top)
  cache.set(key, cv); return cv; }
/* a trophy on a wall plaque, the board's centre at (x, y) */
export function drawMount(g, look, x, y, taken){ g.drawImage(mountArt(look, taken), Math.round(x) - 16, Math.round(y) - 16); }
/* a great mount (the M6 design's addition 27: "world bosses' heads go up as great mounts in the trophy room", iq-m5-277): a
   broad carved escutcheon of oak (26 x 30) bound with iron, studded at its rim, a long brass plate under the head, and the
   head itself at twice the detail of a wall plaque; its shadow on the wall. Cached per look */
/* by the beast's tier (CG1, the collections design: the elder ones on the trophy hall's great wall): a lesser beast's or a
   giant's on oak bound in iron, as first built; an elder beast's on dark walnut bound in gilt with a laurel spray either
   side of its plate; the great beast's on black bog-oak bound in gilt, its studs set with fire-red stones */
const BOARD = {lesser: {wood: 'wood', rim: 'iron', stud: null, laurel: false}, giant: {wood: 'wood', rim: 'iron', stud: null, laurel: false},
  elder: {wood: 'walnut', rim: 'gold', stud: null, laurel: true}, great: {wood: 'bogoak', rim: 'gold', stud: ['#ff6a44', '#8a1a10'], laurel: true}};
const BOARD_MAT = {walnut: ['#8e5c38', '#664026', '#482c1a', '#2c1a10'], bogoak: ['#5c4c48', '#403432', '#2c2222', '#1a1414'], laurel: ['#a8d474', '#6e9a42', '#46682a']};
function greatBoard(g, x0, y0, tier, rimFrom){
  const BD = BOARD[tier] || BOARD.lesser, W = 26, H = 30, R = MAT[BD.wood] || BOARD_MAT[BD.wood] || MAT.wood, I = MAT[BD.rim] || MAT.iron, half = y => y < 15 ? 12 : Math.max(0, 12 - (y - 14)*.82), inside = (x, y) => y >= 0 && y < H && Math.abs(x - 12.5) <= half(y) + .01;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (!inside(x, y)) continue; const rim = !inside(x - 2, y) || !inside(x + 2, y) || !inside(x, y - 2) || !inside(x, y + 2), edgeL = !inside(x - 1, y) || !inside(x, y - 1), edgeR = !inside(x + 1, y) || !inside(x, y + 1);
    const carved = !rim && (!inside(x - 4, y) || !inside(x + 4, y) || !inside(x, y - 4) || !inside(x, y + 4)) && (inside(x - 3, y) && inside(x + 3, y) && inside(x, y - 3) && inside(x, y + 3));
    let k, M = R; if (rimFrom != null && (!rim || y < rimFrom)) continue; if (rim){ M = I; k = edgeL ? 0 : edgeR ? 3 : 1; } else { k = carved ? 2 : 1; if (k === 1 && y % 5 === 2 && hash(x + 9, y) > .35) k = 2; if (k === 1 && hash(x, y + 3) > .9) k = 0; }
    g.fillStyle = M[k]; g.fillRect(x0 + x, y0 + y, 1, 1); }
  if (rimFrom != null) return;      /* (only the rim's lower part, drawn again over a head's cut neck) */
  for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++){ if (inside(x, y)) continue; if (inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1) || inside(x, y - 1)){ g.fillStyle = '#24180f'; g.fillRect(x0 + x, y0 + y, 1, 1); } }
  for (const [x, y] of [[2, 1], [12, 0], [23, 1], [1, 10], [24, 10], [5, 22], [20, 22], [12, 28]]){ g.fillStyle = BD.stud ? BD.stud[0] : I[0]; g.fillRect(x0 + x, y0 + y, 1, 1); g.fillStyle = BD.stud ? BD.stud[1] : I[3]; g.fillRect(x0 + x + 1, y0 + y + 1, 1, 1); }      // the studs (iron, or gilt-set stones)
  if (BD.laurel){ const Lc = BOARD_MAT.laurel;      // a laurel spray either side of the plate, lit from the upper left
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++){ const x = 12.5 + s*(8 + k*.7), y = 23 - k*1.6, px = Math.round(x), py = Math.round(y);
      g.fillStyle = Lc[k % 2 ? 1 : 0]; g.fillRect(x0 + px, y0 + py, 1, 1); g.fillStyle = Lc[2]; g.fillRect(x0 + px + s, y0 + py + 1, 1, 1); } }
  const B = MAT.brass; g.fillStyle = B[2]; g.fillRect(x0 + 6, y0 + 21, 14, 3); g.fillStyle = B[0]; g.fillRect(x0 + 6, y0 + 21, 14, 1); g.fillStyle = B[3]; g.fillRect(x0 + 6, y0 + 23, 14, 1);
  for (let x = 8; x < 18; x += 2){ g.fillStyle = B[3]; g.fillRect(x0 + x, y0 + 22, 1, 1); }      // the plate's engraved line
}
function greatArt(look, tier){ const key = 'g' + look + ':' + (tier || ''); let cv = cache.get(key); if (cv) return cv;
  const W = 60, H = 58, BX = 17, BY = 12; cv = canvasOf(W, H); const g = cv.getContext('2d'), fig = canvasOf(W, H), f = fig.getContext('2d'); greatBoard(f, BX, BY, tier);
  const HD = HEADS[look];
  if (HD){ const hx = BX + 13 - Math.round(HD.ax), hy = BY + 18 - HD.ay;      /* a head cut from the user's own trophy sheet: its neck's end (ax, ay) tucked behind the plate and the rim's lower part, the cut shaded in the bitmap */
    for (let j = 0; j < HD.px.length; j++){ const i = HD.px.charCodeAt(j) - 48; if (!i) continue; const x = j % HD.w, y = (j/HD.w) | 0;
      f.fillStyle = HD.pal[i - 1]; f.fillRect(hx + x, hy + y, 1, 1); }
    greatBoard(f, BX, BY, tier, 19); const B = MAT.brass; f.fillStyle = B[2]; f.fillRect(BX + 6, BY + 21, 14, 3); f.fillStyle = B[0]; f.fillRect(BX + 6, BY + 21, 14, 1); f.fillStyle = B[3]; f.fillRect(BX + 6, BY + 23, 14, 1);
    for (let x = 8; x < 18; x += 2){ f.fillStyle = B[3]; f.fillRect(BX + x, BY + 22, 1, 1); } }
  else paintPixels(f, castPixels(partsOf(look), 2, W, H, BX + 13, BY + 11), W);
  const sh = canvasOf(W, H), s = sh.getContext('2d'); s.drawImage(fig, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = 'rgb(20,16,34)'; s.fillRect(0, 0, W, H);
  for (const [dx, dy, a] of [[3, 4, .22], [5, 6, .14], [2, 2, .12]]){ g.globalAlpha = a; g.drawImage(sh, dx, dy); } g.globalAlpha = 1; g.drawImage(fig, 0, 0);
  cache.set(key, cv); return cv; }
export function drawGreatMount(g, look, x, y, tier){ g.drawImage(greatArt(look, tier), Math.round(x) - 30, Math.round(y) - 26); }
/* for the policing (tools/police/coll310.mjs): a great board's pixels by tier, drawn into a plain buffer */
export function greatBoardPixels(tier){ const W = 26, H = 30, px = new Map(), g = {fillStyle: '', fillRect(x, y){ px.set((x | 0) + ',' + (y | 0), this.fillStyle); }}; greatBoard(g, 0, 0, tier); return px; }
/* a trophy standing free: on a pedestal, or (big) as the centrepiece; (x, y) where it stands */
export function drawStanding(g, look, x, y, big){ const s = big ? 2 : 1, cv = standArt(look, s); g.imageSmoothingEnabled = false; g.drawImage(cv, Math.round(x - cv.width/2), Math.round(y - cv.height + 3*s + (big ? 10 : 6))); }      // (the stand's foot on the pedestal's top)
/* the trophy hall's smaller finds (iq-m5-311): a shelf of oak hung on the wall (14 x 28 at 1x), two boards on carved
   brackets, each board's lip lit on top and shaded under, the finds on it modelled as the heads are but small (ray-cast at
   a little over half the plaques' detail), a brass label strip under the lower board; its cast shadow on the wall. Up to
   four finds, two to a board. Cached per set of looks */
function tokenPixels(look){ const key = 't' + look; let P = cache.get(key); if (P) return P; P = castPixels(partsOf(look), .55, 10, 11, 5, 6.2); cache.set(key, P); return P; }
function shelfArt(looks){ const key = 'sh' + looks.join('|'); let cv = cache.get(key); if (cv) return cv;
  const W = 22, H = 34, X0 = 4, R = MAT.wood; cv = canvasOf(W, H); const g = cv.getContext('2d'), fig = canvasOf(W, H), f = fig.getContext('2d');
  for (const [by, k] of [[13, 0], [26, 1]]){      // the two boards: lip lit on top, the board's front, its shade under, the brackets
    f.fillStyle = R[0]; f.fillRect(X0, by, 14, 1); f.fillStyle = R[1]; f.fillRect(X0, by + 1, 14, 1); f.fillStyle = R[3]; f.fillRect(X0, by + 2, 14, 1);
    for (const bx of [X0 + 1, X0 + 11]){ f.fillStyle = R[2]; f.fillRect(bx, by + 3, 2, 1); f.fillRect(bx + (bx > X0 + 5 ? 1 : 0), by + 4, 1, 1); f.fillStyle = R[3]; f.fillRect(bx + 1, by + 3, 1, 1); }
    looks.slice(k*2, k*2 + 2).forEach((lk, i) => { const P = tokenPixels(lk), ox = X0 + 1 + i*6 - 2, oy = by - 11; for (let j = 0; j < P.col.length; j++) if (P.col[j]){ const x = j % 10, y = Math.floor(j/10); f.fillStyle = P.col[j]; f.fillRect(ox + x, oy + y, 1, 1); } }); }
  const B = MAT.brass; f.fillStyle = B[0]; f.fillRect(X0 + 4, 31, 6, 1); f.fillStyle = B[2]; f.fillRect(X0 + 4, 32, 6, 1); f.fillStyle = B[3]; f.fillRect(X0 + 4, 32, 1, 1); f.fillRect(X0 + 9, 32, 1, 1);
  const sh = canvasOf(W, H), s = sh.getContext('2d'); s.drawImage(fig, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = 'rgb(20,16,34)'; s.fillRect(0, 0, W, H);
  for (const [dx, dy, a] of [[2, 3, .22], [3, 4, .12]]){ g.globalAlpha = a; g.drawImage(sh, dx, dy); } g.globalAlpha = 1; g.drawImage(fig, 0, 0);
  cache.set(key, cv); return cv; }
/* a shelf of finds hung on the wall, its middle at (x, y) */
export function drawShelf(g, looks, x, y){ g.drawImage(shelfArt(looks.slice(0, 4)), Math.round(x) - 11, Math.round(y) - 17); }
/* a brass plaque on a pedestal's or the centrepiece's front (iq-m5-311): a plate lit along its top edge, shaded below, its
   engraved line and its two pins, a thin shadow under it; w its width */
export function drawPlaque(g, x, y, w){ const B = MAT.brass, X = Math.round(x - w/2), Y = Math.round(y);
  g.fillStyle = 'rgba(20,16,34,.45)'; g.fillRect(X, Y + 3, w, 1); g.fillStyle = B[2]; g.fillRect(X, Y, w, 3); g.fillStyle = B[0]; g.fillRect(X, Y, w, 1); g.fillStyle = B[3]; g.fillRect(X, Y + 2, w, 1);
  g.fillStyle = B[3]; for (let k = 2; k < w - 2; k += 2) g.fillRect(X + k, Y + 1, 1, 1); g.fillStyle = B[0]; g.fillRect(X, Y + 1, 1, 1); g.fillRect(X + w - 1, Y + 1, 1, 1); }
/* for the policing (tools/police/heroB137.mjs): the solids of a look and the ramps */
export const trophyParts = look => partsOf(look);
export { MAT as TROPHY_MAT };

/* ---------------------------------------------------------------- the trophy hall's new pieces (iq-m5-335l) */
/* an upright box in the iso cell's own frame, rasterised a pixel at a time (u along x, v along y, z up; a cell 32 x 16 on
   screen, as view/world.js iso lays the floor, a unit of z a pixel): its two near faces and its top in a ramp's banded tones,
   lit from the upper left (top lightest, the face towards the lower left mid, the face towards the lower right shaded), its
   edges in the ramp's deeper tones. put(x, y, col) a pixel relative to the origin (u = v = 0 at z = 0); far boxes first */
export const ISO = {w: 16, h: 8};
export function isoBox(put, b, R){ const [u0, u1, v0, v1, z0, h] = b, z1 = z0 + h, A = ISO.w, B = ISO.h;
  const xs = [(u0 - v1)*A, (u1 - v0)*A], ys = [(u0 + v0)*B - z1, (u1 + v1)*B - z0], eu = 1/A, ev = 1/A;
  for (let py = Math.floor(ys[0]); py <= Math.ceil(ys[1]); py++) for (let px = Math.floor(xs[0]); px <= Math.ceil(xs[1]); px++){ const X = px + .5, Y = py + .5;
    let col = null, edge = false;
    { const s = (Y + z1)/B, d = X/A, u = (s + d)/2, v = (s - d)/2; if (u >= u0 && u <= u1 && v >= v0 && v <= v1){ col = R[0]; edge = u - u0 < 1.2*eu || v - v0 < 1.2*ev || u1 - u < eu || v1 - v < ev; } }
    if (!col){ const u = X/A + v1, z = (u + v1)*B - Y; if (u >= u0 && u <= u1 && z >= z0 && z <= z1){ col = R[1]; edge = u - u0 < 1.5*eu || z1 - z < 1; } }
    if (!col){ const v = u1 - X/A, z = (u1 + v)*B - Y; if (v >= v0 && v <= v1 && z >= z0 && z <= z1){ col = R[2]; edge = v - v0 < 1.5*ev || z1 - z < 1; } }
    if (col) put(px, py, edge && R[3] ? (col === R[0] ? R[1] : R[3]) : col); } }
const isoPt = (u, v, z) => [(u - v)*ISO.w, (u + v)*ISO.h - (z || 0)];
/* a canvas drawn by pixels, its origin at (ox, oy) */
function pixCanvas(W, H, ox, oy, fn){ const cv = canvasOf(W, H), g = cv.getContext('2d'), put = (x, y, col) => { if (!col) return; g.fillStyle = col; g.fillRect(Math.round(ox + x), Math.round(oy + y), 1, 1); }; fn(put, g); return cv; }
const STONE = ['#d6d0c2', '#a8a294', '#7c7670', '#4e4a50'], VELVET = ['#9a3a48', '#7a2a38', '#561c2a', '#36121c'], OAK = MAT.wood;
/* a head small, ray-cast at scale s into a W x H box (cached): for the plaques, the cases and the stands */
function tinyPixels(look, s, W, H){ const key = 'tp' + look + s + W; let P = cache.get(key); if (P) return P; P = castPixels(partsOf(look), s, W, H, W/2, H*.56); cache.set(key, P); return P; }
const blit = (put, P, W, x0, y0) => { for (let j = 0; j < P.col.length; j++) if (P.col[j]) put(x0 + j % W, y0 + Math.floor(j/W), P.col[j]); };
/* the cast shadow of a figure canvas on the wall behind it (down and right, soft) */
function withShadow(fig, W, H, steps){ const cv = canvasOf(W, H), g = cv.getContext('2d'), sh = canvasOf(W, H), s = sh.getContext('2d'); s.drawImage(fig, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = 'rgb(20,16,34)'; s.fillRect(0, 0, W, H);
  for (const [dx, dy, a] of steps || [[2, 3, .22], [3, 4, .12]]){ g.globalAlpha = a; g.drawImage(sh, dx, dy); } g.globalAlpha = 1; g.drawImage(fig, 0, 0); return cv; }
/* a lesser master's head on a carved oak roundel (11 x 12): its rim lit on the upper left, a carved ring inside it, a
   small brass plate under the head; the head at three quarters of a large board's detail */
function roundel(put, x0, y0, bare){ const R = OAK, cx = 5, cy = 5.5, inside = (x, y) => ((x - cx)/5.5)**2 + ((y - cy)/6)**2 <= 1;
  for (let y = -1; y <= 12; y++) for (let x = -1; x <= 11; x++){ if (!inside(x, y)){ if (inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1) || inside(x, y - 1)) put(x0 + x, y0 + y, '#24180f'); continue; }
    const eL = !inside(x - 1, y) || !inside(x, y - 1), eR = !inside(x + 1, y) || !inside(x, y + 1), ring = Math.abs(((x - cx)/4)**2 + ((y - cy)/4.5)**2 - 1) < .22;
    let k = eL ? 0 : eR ? 3 : ring ? 2 : 1; if (k === 1 && y % 3 === 1 && hash(x + 2, y) > .5) k = 2; put(x0 + x, y0 + y, bare ? dark(R[k]) : R[k]); }
  if (!bare){ const B = MAT.brass; for (let x = 3; x < 8; x++){ put(x0 + x, y0 + 9, B[x === 3 ? 0 : 2]); } put(x0 + 3, y0 + 9, B[0]); } }
function mountMdArt(look, taken){ const key = 'md' + look + (taken ? '!' : ''); let cv = cache.get(key); if (cv) return cv;
  const W = 28, H = 28, BX = 8, BY = 8, fig = pixCanvas(W, H, 0, 0, put => { roundel(put, BX, BY, taken); if (!taken) blit(put, tinyPixels(look, .74, 20, 20), 20, BX - 4.5, BY - 4.5); else { put(BX + 5, BY + 4, '#b8a888'); put(BX + 5, BY + 5, '#b8a888'); put(BX + 5, BY + 6, '#6a5e4c'); } });
  cv = withShadow(fig, W, H); cache.set(key, cv); return cv; }
export function drawMountMd(g, look, x, y, taken){ g.drawImage(mountMdArt(look, taken), Math.round(x) - 13, Math.round(y) - 13); }
/* a named monster's plaque (8 x 10): a small heater of oak, the head on it at half detail, and under it a brass strip with
   the name's engraved line; on a rail (the front walls) it stands on an oak rail's lit lip */
function plaqueArt(look, taken){ const key = 'pq' + look + (taken ? '!' : ''); let cv = cache.get(key); if (cv) return cv;
  const W = 18, H = 20, X0 = 5, Y0 = 4, R = OAK, half = y => y < 6 ? 3.6 : Math.max(0, 3.6 - (y - 5)*.9), inside = (x, y) => y >= 0 && y < 10 && Math.abs(x - 3.5) <= half(y) + .01;
  const fig = pixCanvas(W, H, 0, 0, put => {
    for (let y = -1; y <= 10; y++) for (let x = -1; x <= 8; x++){ if (!inside(x, y)){ if (inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1) || inside(x, y - 1)) put(X0 + x, Y0 + y, '#24180f'); continue; }
      const eL = !inside(x - 1, y) || !inside(x, y - 1), eR = !inside(x + 1, y) || !inside(x, y + 1); const k = eL ? 0 : eR ? 3 : 1; put(X0 + x, Y0 + y, taken ? dark(R[k]) : R[k]); }
    if (!taken) blit(put, tinyPixels(look, .5, 12, 12), 12, X0 - 2.5, Y0 - 3.5);
    const B = MAT.brass; for (let x = 0; x < 7; x++){ put(X0 + x, Y0 + 11, B[x ? 1 : 0]); put(X0 + x, Y0 + 12, x % 2 ? B[3] : B[2]); } put(X0 - 1, Y0 + 11, '#24180f'); put(X0 + 7, Y0 + 11, '#24180f'); });
  cv = withShadow(fig, W, H, [[1, 2, .24], [2, 3, .12]]); cache.set(key, cv); return cv; }
export function drawPlaqueTrophy(g, look, x, y, taken){ g.drawImage(plaqueArt(look, taken), Math.round(x) - 9, Math.round(y) - 9); }
/* the low rail a front wall's plaques stand on: an oak lip along the wall (side 'S' runs along x, 'E' along y), lit on top */
function railArt(side){ const key = 'rl' + side; let cv = cache.get(key); if (cv) return cv; const s = side === 'E' ? -1 : 1;
  cv = pixCanvas(36, 20, 18, 10, put => { for (let k = -15; k <= 15; k++){ const y = Math.round(k*s/2); put(k, y, OAK[0]); put(k, y + 1, OAK[1]); put(k, y + 2, OAK[3]); }
    for (const k of [-11, 11]){ const y = Math.round(k*s/2); put(k, y + 3, OAK[2]); put(k, y + 4, OAK[3]); } }); cache.set(key, cv); return cv; }
export function drawRail(g, x, y, side){ g.drawImage(railArt(side), Math.round(x) - 18, Math.round(y) - 10); }
/* a glass display case for small finds (one cell): an oak plinth with a lit top edge, deep red velvet inside, the finds
   standing on it in two rows (the back row first), the glass box over them a faint cool tint with its oak corner posts and
   top frame and a glint down its lit face; its contact shadow on the floor. Up to six finds. Slots: each find's middle from
   the cell's middle (x, y) on screen */
const CASE_PH = 9, CASE_TOP = 25, CASE_UV = [.16, .84];
export const CASE_SLOTS = [[-.34, .4], [.4, -.34], [-.1, .66], [.66, -.1], [.16, .16], [.4, .4]].map(([a, b]) => { const [x, y] = isoPt(CASE_UV[0] + a*.68 + .1, CASE_UV[0] + b*.68 + .1, CASE_PH); return [Math.round(x), Math.round(y - 8 - 5)]; });
function caseArt(looks){ const key = 'cs' + looks.join('|'); let cv = cache.get(key); if (cv) return cv;
  const W = 40, H = 54, OX = 20, OY = 32, [U0, U1] = CASE_UV, P = isoPt;
  cv = pixCanvas(W, H, OX, OY, (put, g) => { g.fillStyle = 'rgba(20,16,34,.32)'; g.beginPath(); g.ellipse(OX + 2, OY + 9, 13, 5.5, 0, 0, 7); g.fill();
    isoBox(put, [U0, U1, U0, U1, 0, CASE_PH], [OAK[1], OAK[1], OAK[2], OAK[3]]);
    isoBox(put, [U0 + .05, U1 - .05, U0 + .05, U1 - .05, CASE_PH, .01], VELVET);
    const order = looks.map((lk, i) => [lk, CASE_SLOTS[i]]).sort((a, b) => a[1][1] - b[1][1]);
    for (const [lk, [sx, sy]] of order) blit(put, tinyPixels(lk, .44, 11, 11), 11, sx - 5.5, sy + 8 - 6);
    const gl = 'rgba(196,226,240,.15)';
    for (let z = CASE_PH; z <= CASE_TOP; z++) for (let k = 0; k <= 40; k++){ const t = k/40; for (const [u, v] of [[U0 + (U1 - U0)*t, U1], [U1, U0 + (U1 - U0)*t]]){ const [x, y] = P(u, v, z); g.fillStyle = gl; g.fillRect(Math.round(OX + x), Math.round(OY + y), 1, 1); } }
    for (const [u, v] of [[U0, U1], [U1, U1], [U1, U0]]) for (let z = CASE_PH; z <= CASE_TOP; z++){ const [x, y] = P(u, v, z); put(x, y, OAK[u === U1 && v === U1 ? 1 : 2]); }
    for (let k = 0; k <= 48; k++){ const t = k/48; for (const [u, v] of [[U0 + (U1 - U0)*t, U0], [U0 + (U1 - U0)*t, U1], [U0, U0 + (U1 - U0)*t], [U1, U0 + (U1 - U0)*t]]){ const [x, y] = P(u, v, CASE_TOP); put(x, y, v === U0 || u === U0 ? OAK[1] : OAK[0]); } }
    for (let z = CASE_PH + 3; z <= CASE_TOP - 3; z++){ const u = U0 + .12 + (z - CASE_PH)*.025, [x, y] = P(u, U1, z); put(x, y, 'rgba(255,255,255,.5)'); } });
  cache.set(key, cv); return cv; }
export function drawCase(g, looks, x, y){ g.drawImage(caseArt(looks.slice(0, 6)), Math.round(x) - 20, Math.round(y) - 8 - 32); }      // (x, y the cell's middle: the art's origin is its top corner, 8 above)
/* the shard case (iq-m5-336b; view/trophyplace.js SHARDS): a glass case like the others, its tray lined in midnight velvet,
   every Hollow Rift's shard the guild holds set upright on it in rows of four, the back row first; past twelve the rest laid
   heaped in the tray's front, a glint of each. Slots: each shown shard's middle from the cell's middle (x, y) on screen */
const SHARD_VELVET = ['#3c4a8c', '#2c3670', '#1e2652', '#141a38'];
export const SHARD_SLOTS = Array.from({length: 12}, (_, i) => { const a = (i % 4)/3, b = Math.floor(i / 4)/2, [x, y] = isoPt(CASE_UV[0] + .07 + a*.54, CASE_UV[0] + .07 + b*.54, CASE_PH); return [Math.round(x), Math.round(y - 8 - 4)]; });
function shardArt(n){ const key = 'sh' + Math.min(n, 40); let cv = cache.get(key); if (cv) return cv;
  const W = 40, H = 54, OX = 20, OY = 32, [U0, U1] = CASE_UV, P = isoPt, show = Math.min(12, n);
  cv = pixCanvas(W, H, OX, OY, (put, g) => { g.fillStyle = 'rgba(20,16,34,.32)'; g.beginPath(); g.ellipse(OX + 2, OY + 9, 13, 5.5, 0, 0, 7); g.fill();
    isoBox(put, [U0, U1, U0, U1, 0, CASE_PH], [OAK[1], OAK[1], OAK[2], OAK[3]]);
    isoBox(put, [U0 + .05, U1 - .05, U0 + .05, U1 - .05, CASE_PH, .01], SHARD_VELVET);
    const px = tinyPixels('rift:shard', .3, 8, 8), order = SHARD_SLOTS.slice(0, show).map((q, i) => [q, i]).sort((a, b) => a[0][1] - b[0][1]);
    for (const [[sx, sy]] of order) blit(put, px, 8, sx - 4, sy + 8 - 5);
    for (let k = 0; k < Math.min(10, n - show); k++){ const [hx, hy] = P(U0 + .14 + (k % 5)*.11, U1 - .1 - (k % 2)*.05, CASE_PH + 1); put(hx, hy, ['#c8b4ff', '#8a6ce0', '#6a4cb0'][k % 3]); put(hx + 1, hy, '#3a2a6a'); }      // the rest heaped in the tray's front
    const gl = 'rgba(196,226,240,.15)';
    for (let z = CASE_PH; z <= CASE_TOP; z++) for (let k = 0; k <= 40; k++){ const t = k/40; for (const [u, v] of [[U0 + (U1 - U0)*t, U1], [U1, U0 + (U1 - U0)*t]]){ const [x, y] = P(u, v, z); g.fillStyle = gl; g.fillRect(Math.round(OX + x), Math.round(OY + y), 1, 1); } }
    for (const [u, v] of [[U0, U1], [U1, U1], [U1, U0]]) for (let z = CASE_PH; z <= CASE_TOP; z++){ const [x, y] = P(u, v, z); put(x, y, OAK[u === U1 && v === U1 ? 1 : 2]); }
    for (let k = 0; k <= 48; k++){ const t = k/48; for (const [u, v] of [[U0 + (U1 - U0)*t, U0], [U0 + (U1 - U0)*t, U1], [U0, U0 + (U1 - U0)*t], [U1, U0 + (U1 - U0)*t]]){ const [x, y] = P(u, v, CASE_TOP); put(x, y, v === U0 || u === U0 ? OAK[1] : OAK[0]); } }
    for (let z = CASE_PH + 3; z <= CASE_TOP - 3; z++){ const u = U0 + .12 + (z - CASE_PH)*.025, [x, y] = P(u, U1, z); put(x, y, 'rgba(255,255,255,.5)'); } });
  cache.set(key, cv); return cv; }
export function drawShardCase(g, n, x, y){ g.drawImage(shardArt(n), Math.round(x) - 20, Math.round(y) - 8 - 32); }
/* a tiered stand (one cell): three oak steps rising to the back, a head on each, the highest at the back; its shadow */
const STEPS = [[.14, .86, .14, .4, 15], [.14, .86, .4, .63, 10], [.14, .86, .63, .86, 5]];
export const STAND_SLOTS = STEPS.map(([u0, u1, v0, v1, h]) => { const [x, y] = isoPt((u0 + u1)/2, (v0 + v1)/2, h); return [Math.round(x), Math.round(y - 8 - 6)]; });
function standTierArt(looks){ const key = 'st' + looks.join('|'); let cv = cache.get(key); if (cv) return cv;
  const W = 40, H = 52, OX = 20, OY = 32;
  cv = pixCanvas(W, H, OX, OY, (put, g) => { g.fillStyle = 'rgba(20,16,34,.3)'; g.beginPath(); g.ellipse(OX + 2, OY + 9, 13, 5.5, 0, 0, 7); g.fill();
    STEPS.forEach((b, i) => { isoBox(put, [b[0], b[1], b[2], b[3], 0, b[4]], OAK); const lk = looks[i]; if (lk){ const [sx, sy] = STAND_SLOTS[i]; blit(put, tinyPixels(lk, .78, 16, 16), 16, sx - 8, sy + 8 - 9); } }); });
  cache.set(key, cv); return cv; }
export function drawTierStand(g, looks, x, y){ g.drawImage(standTierArt(looks.slice(0, 3)), Math.round(x) - 20, Math.round(y) - 8 - 32); }
/* the gate's arch (a beast's skull over the gate): two squared oak posts at the gate's ends on stone footings and a heavy
   lintel across, lit on top; the great head hung at its middle. w: the gate's width in cells */
function gateArt(w){ const key = 'ga' + w; let cv = cache.get(key); if (cv) return cv; const pc = w/2 - .3, hw = .16, Z = 60, W = Math.ceil((pc + .5)*ISO.w*2) + 16, H = Z + 14 + Math.ceil((pc + .5)*ISO.h*2) + 12, OX = Math.round(W/2), OY = Z + 10 + Math.ceil((pc + .5)*ISO.h);
  cv = pixCanvas(W, H, OX, OY, (put, g) => { for (const s of [-1, 1]){ const [x, y] = isoPt(s*pc, 0, 0); g.fillStyle = 'rgba(20,16,34,.28)'; g.beginPath(); g.ellipse(OX + x + 3, OY + y + 2, 7, 3, 0, 0, 7); g.fill(); }
    const post = s => { const u = s*pc; isoBox(put, [u - hw - .06, u + hw + .06, -hw - .06, hw + .06, 0, 7], STONE); isoBox(put, [u - hw, u + hw, -hw, hw, 7, Z - 7], OAK); };
    post(-1); isoBox(put, [-pc - .3, pc + .3, -hw, hw, Z, 7], OAK); post(1); });
  cv.oy = OY; cache.set(key, cv); return cv; }
export function drawGateArch(g, look, x, y, w, tier, stone){ if (!stone){ const cv = gateArt(w); g.drawImage(cv, Math.round(x - cv.width/2), Math.round(y) - cv.oy); }      /* (stone: the estate's stone gate from rank C carries the head on its own arch, view/estategate.js) */ if (look) drawGreatMount(g, look, x, y - 56, tier); }      /* (no look: the head is drawn as its model, view/trophy3d.js) */
/* a giant's jaw by the well: the head stood on a squat dressed-stone plinth, its plate in brass */
function plinthArt(){ let cv = cache.get('plinth'); if (cv) return cv; cv = pixCanvas(40, 36, 20, 16, (put, g) => { g.fillStyle = 'rgba(20,16,34,.3)'; g.beginPath(); g.ellipse(22, 25, 14, 6, 0, 0, 7); g.fill(); isoBox(put, [.16, .84, .16, .84, 0, 8], STONE); }); cache.set('plinth', cv); return cv; }
export function drawJaw(g, look, x, y){ g.drawImage(plinthArt(), Math.round(x) - 20, Math.round(y) - 8 - 16); drawStanding(g, look, x, y - 10, true); drawPlaque(g, x - 5, y + 2, 9); }
/* the phoenix's brazier under its great mount (iq-m5-353; the design's P10 A: "the Undying Flame's brazier with its ember that
   lights the room"): a wrought-iron bowl on three splayed legs, banded light from the upper left, its rim lit by what burns
   in it; in it an ember that never goes out, its flames flickering each on its own phase, a few sparks rising, and its
   light thrown about the wall and floor (stronger for the Undying Flame's). View only. (x, y): the bowl's foot on the screen */
import { HEADS } from './beastheads.js';      /* the four lesser beasts' heads cut from the user's sheets (tools/art/heads354.py) */
import { takeGlow } from './fxbudget.js';      /* the brazier's glow from the frame's light budget (iq-m5-355) */
const IRON = ['#8a8490', '#5e5864', '#3e3a46', '#26222c'], FL = ['255,246,200', '255,206,110', '255,140,50', '200,70,30'];
export function drawPyreBrazier(g, x, y, now, great){ const X = Math.round(x), Y = Math.round(y), k = great ? 1.35 : 1;
  g.save(); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(20,16,34,.35)'; g.beginPath(); g.ellipse(X, Y + 1, 9, 3, 0, 0, Math.PI*2); g.fill();      /* its contact shadow */
  const leg = (dx, c) => { g.fillStyle = c; g.fillRect(X + dx, Y - 7, 1, 7); g.fillRect(X + dx + (dx < 0 ? -1 : dx > 0 ? 1 : 0), Y - 1, 1, 1); };
  leg(-5, IRON[1]); leg(5, IRON[2]); leg(0, IRON[3]);
  g.fillStyle = IRON[2]; g.fillRect(X - 7, Y - 10, 15, 3); g.fillStyle = IRON[1]; g.fillRect(X - 7, Y - 10, 7, 1); g.fillStyle = IRON[3]; g.fillRect(X - 6, Y - 7, 13, 1);      /* the bowl: lit left, shaded under */
  for (const dx of [-5, -1, 3]) { g.fillStyle = IRON[0]; g.fillRect(X + dx, Y - 9, 1, 1); }      /* rivets catching the light */
  g.fillStyle = 'rgb(120,40,24)'; g.fillRect(X - 5, Y - 11, 11, 1); g.fillStyle = 'rgb(255,150,60)'; g.fillRect(X - 3, Y - 11, 7, 1);      /* the coals */
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++){ const fx = X - 4 + i*2, h = (5 + 3*Math.sin(now*9 + i*1.7) + (i === 2 ? 3 : 0))*k; for (let j = 0; j < h; j++){ const q = j/h, c = FL[Math.min(3, Math.floor(q*4))];
      g.fillStyle = `rgba(${c},${(.85 - q*.5).toFixed(2)})`; g.fillRect(fx + Math.round(Math.sin(now*7 + i + j*.6)*(q > .5 ? 1 : 0)), Y - 12 - j, 1, 1); } }
  for (let i = 0; i < 3; i++){ const ph = (now*.7 + i/3) % 1; g.fillStyle = `rgba(${FL[1]},${(1 - ph).toFixed(2)})`; g.fillRect(X - 2 + i*2 + Math.round(Math.sin(now*3 + i)*2), Y - 16 - ph*16*k, 1, 1); }
  const fl = .8 + .2*Math.sin(now*6.3) + .08*Math.sin(now*17), r = 34*k*fl, ga = takeGlow(r, 1), gr = g.createRadialGradient(X, Y - 14, 1, X, Y - 14, r);
  gr.addColorStop(0, `rgba(255,170,80,${(.42*fl*ga).toFixed(3)})`); gr.addColorStop(.5, `rgba(255,120,50,${(.12*ga).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,100,40,0)'); g.fillStyle = gr; g.fillRect(X - r, Y - 14 - r, r*2, r*2);
  g.restore(); }
