/* Twice the art: the field zone's new pieces (see ./index.js for an entry's fields). Data only. Their 3D models are in
   src/view/more/field.js; they are laid view-only past a road scene's edge and round the hunts' ground (the Long Hunt's
   valley, a great beast's battlefield) by src/world/scenedress209.js fieldDress, by the countries their biomes name, never
   on a cell the scene is played on. The open fields away from the towns: the woods' windfalls, the moors' boulders and
   tors, the old stones and the ruins in the wilds, the hunters' gear, the wayside, the fords, the desert's grit, the
   north's ice, the coast's wrecks, the fen's bog oak and what a fight in the open leaves. Rock, trees, drifts and bones
   are nature and need no use; what people made says who will use it once the world lives (life) and, as nobody walks out
   past a scene's edge yet, why nobody does now (exempt). */
const F = ['field'];
const WOOD = ['wood', 'weald', 'field', 'hills'], MOOR = ['hills', 'alpine'], OPEN = ['field', 'wood', 'hills', 'weald', 'alpine', 'fen'], ICE = ['glacier', 'snow'];
const later = what => 'out in the open country past a scene\'s edge (' + what + '); nobody walks out there until the living world, so nobody is sent to it yet';
// n(foot, cm, biomes, more): a piece of nature (no use); m(g, foot, cm, biomes, life, what, more): a made thing, exempt till the world lives
const n = (foot, cm, biomes, o) => Object.assign({g: 'nature', foot, turns: 4, cm, front: [0, 'free'], biomes, zones: F}, o || {});
const m = (g, foot, cm, biomes, life, what, o) => Object.assign({g, foot, turns: 4, cm, front: [0, 'free'], biomes, zones: F, life, exempt: later(what)}, o || {});
export const FIELD = {
  /* ---- the woods: windfall, brake and ring */
  fx_fallenoak: n([3, 1], [135, 150], WOOD, {life: {use: 'sit', n: 3}}),
  fx_rootplate: n([2, 1], [175, 190], WOOD),
  fx_fallenbirch: n([3, 1], [105, 125], ['wood', 'weald', 'hills', 'fen', 'alpine', 'snow'], {life: {use: 'sit', n: 2}}),
  fx_fallenpine: n([4, 1], [75, 88], ['snow', 'alpine', 'hills', 'wood', 'weald'], {life: {use: 'sit', n: 3}}),
  fx_mossylog: n([2, 1], [38, 44], ['wood', 'weald', 'fen'], {life: {use: 'sit', n: 2}}),
  fx_snagstump: n([1, 1], [125, 145], ['wood', 'weald', 'hills', 'fen']),
  fx_hollowlog: n([2, 1], [66, 74], ['wood', 'weald']),
  fx_windthrow: n([3, 3], [180, 210], ['wood', 'weald', 'hills'], {solo: true}),
  fx_bramble: n([1, 1], [80, 88], ['field', 'wood', 'hills'], {life: {use: 'gather', n: 1}}),
  fx_bramblebank: n([2, 2], [84, 98], ['field', 'wood', 'hills'], {life: {use: 'gather', n: 2}}),
  fx_fernbrake: n([1, 1], [66, 77], ['wood', 'weald', 'hills', 'fen']),
  fx_fernbank: n([2, 1], [82, 92], ['wood', 'weald', 'hills', 'fen']),
  fx_fairyring: n([2, 2], [32, 36], ['field', 'wood', 'weald'], {life: {use: 'gather', n: 1}}),
  fx_brackets: n([1, 1], [42, 46], ['wood', 'weald', 'fen'], {life: {use: 'gather', n: 1}}),
  fx_logpile: m('street', [2, 1], [97, 107], ['wood', 'weald', 'hills', 'snow'], {use: 'work', n: 2}, 'the woodcutters\' trunks waiting for the haul'),
  fx_charclamp: m('set', [2, 2], [103, 113], ['wood', 'weald', 'hills'], {use: 'tend', n: 2}, 'the burners\' clamp, watched and its vents stopped'),
  fx_anthill: n([1, 1], [66, 74], ['wood', 'weald', 'alpine']),
  fx_beaverdam: n([3, 1], [55, 63], ['wood', 'weald', 'fen', 'hills']),
  fx_beaverlodge: n([2, 2], [93, 103], ['wood', 'weald', 'fen', 'hills']),
  fx_gnawed: n([1, 1], [186, 206], ['wood', 'weald', 'fen', 'hills']),
  fx_snag: n([1, 1], [305, 340], ['wood', 'weald', 'fen', 'hills', 'snow', 'alpine']),
  fx_struck: n([1, 1], [233, 257], ['field', 'wood', 'hills', 'weald']),
  /* ---- the moors: boulders, tors and outcrops */
  fx_boulderfield: n([3, 2], [107, 120], ['hills', 'alpine', 'field', 'wood', 'snow']),
  fx_boulders: n([2, 2], [115, 127], ['hills', 'alpine', 'wood', 'weald', 'field']),
  fx_erratic: n([2, 2], [215, 238], ['hills', 'alpine', 'field', 'glacier']),
  fx_tor: n([3, 3], [270, 315], MOOR, {solo: true}),
  fx_outcrop: n([2, 2], [104, 116], ['hills', 'alpine', 'wood', 'field']),
  fx_crag: n([3, 2], [305, 340], ['hills', 'alpine', 'snow'], {solo: true}),
  fx_scree: n([2, 1], [23, 27], ['hills', 'alpine', 'snow', 'ash']),
  fx_rockpile: n([1, 1], [50, 56], ['field', 'hills', 'wood']),
  fx_splitrock: n([2, 1], [276, 305], ['hills', 'wood', 'alpine', 'weald']),
  fx_flatrock: n([1, 1], [29, 33], ['hills', 'field', 'alpine', 'wood'], {life: {use: 'sit', n: 2}}),
  fx_waycairn: m('decor', [1, 1], [140, 155], ['hills', 'alpine', 'snow', 'glacier'], {use: 'pray', n: 1}, 'a stone added by each traveller who passes'),
  fx_logan: n([1, 1], [174, 192], MOOR),
  /* ---- the old stones and the ruins in the wilds */
  fx_menhir: m('set', [1, 1], [225, 249], ['hills', 'field', 'wood', 'alpine'], {use: 'pray', n: 1}, 'touched for luck by the country folk'),
  fx_stonering: m('set', [4, 4], [205, 233], ['hills', 'field', 'alpine'], {use: 'pray', n: 6}, 'the old rites kept at the turn of the year', {solo: true}),
  fx_dolmen: m('set', [2, 2], [145, 161], ['hills', 'field', 'wood'], {use: 'pray', n: 2}, 'an old tomb, its offerings left on the capstone'),
  fx_fallenstone: m('decor', [2, 1], [37, 41], ['hills', 'field', 'wood', 'alpine'], {use: 'sit', n: 2}, 'sat on by shepherds'),
  fx_towerstub: m('set', [3, 3], [350, 420], ['hills', 'field', 'wood', 'ash', 'fen', 'alpine'], {use: 'gather', n: 2}, 'its fallen stone carted off for walls', {solo: true}),
  fx_aqueduct: m('set', [4, 1], [400, 448], ['field', 'hills', 'ash'], null, 'the old empire\'s water channel, dry for an age', {solo: true}),
  fx_aqupier: m('set', [1, 1], [319, 353], ['field', 'hills', 'ash'], null, 'a lone pier of the old water channel'),
  fx_ruinwall: m('set', [3, 1], [166, 187], ['field', 'hills', 'wood', 'alpine'], {use: 'gather', n: 1}, 'its stones taken for the field walls'),
  fx_ruinarch: m('set', [2, 1], [256, 284], ['field', 'hills', 'wood', 'ash'], null, 'a gateway with nothing either side'),
  fx_drums: m('decor', [1, 1], [88, 99], ['field', 'hills', 'ash'], {use: 'sit', n: 1}, 'a broken column sat on'),
  fx_fallencol: m('decor', [3, 1], [74, 82], ['field', 'hills', 'ash'], {use: 'sit', n: 3}, 'a fallen column sat on'),
  fx_ruinfloor: m('set', [2, 2], [73, 88], ['field', 'hills', 'wood'], null, 'a villa\'s mosaic under the turf'),
  fx_burntfarm: m('set', [4, 3], [273, 301], ['field', 'wood', 'hills'], {use: 'gather', n: 3}, 'burnt out in a raid, its folk gone; salvaged by the neighbours', {solo: true}),
  fx_burntbarn: m('set', [3, 2], [219, 243], ['field', 'wood', 'hills'], {use: 'gather', n: 2}, 'burnt out, its timbers salvaged'),
  fx_wreckcart: m('vehicle', [2, 1], [84, 92], ['field', 'wood', 'hills', 'fen', 'ash'], {use: 'gather', n: 2}, 'tipped off the road, its sacks picked over'),
  fx_brokenwheel: m('decor', [1, 1], [99, 109], ['field', 'wood', 'hills', 'fen', 'ash'], null, 'a cart wheel leant on a stone'),
  /* ---- the hunt */
  fx_hide: m('set', [2, 1], [140, 154], ['wood', 'weald', 'hills', 'fen', 'field', 'snow'], {use: 'work', n: 2}, 'the hunters crouched in it watching the run'),
  fx_deerstand: m('set', [1, 1], [295, 325], ['wood', 'weald', 'hills', 'field'], {use: 'work', n: 1}, 'a hunter up on it at dawn'),
  fx_dryrack: m('furniture', [2, 1], [137, 151], ['wood', 'weald', 'hills', 'snow', 'alpine'], {use: 'work', n: 2}, 'venison strips hung and turned over the smudge'),
  fx_hideframe: m('furniture', [1, 1], [151, 167], ['wood', 'weald', 'hills', 'snow', 'alpine', 'glacier'], {use: 'work', n: 1}, 'a hide scraped in its frame'),
  fx_snareline: m('street', [3, 1], [84, 92], ['wood', 'weald', 'hills', 'field', 'snow'], {use: 'tend', n: 1}, 'the snares walked and reset at first light'),
  fx_trophypost: m('decor', [1, 1], [260, 287], ['wood', 'weald', 'hills', 'snow', 'alpine'], {use: 'gather', n: 2}, 'the lodge\'s tally, a new notch cut after each hunt'),
  fx_feeder: m('furniture', [1, 1], [160, 176], ['wood', 'weald', 'hills', 'field', 'alpine'], {use: 'tend', n: 1}, 'filled with hay for the deer in the hard months'),
  fx_cache: m('home', [1, 1], [266, 294], ['snow', 'glacier', 'alpine', 'weald'], {use: 'work', n: 1}, 'the meat climbed up to and stowed out of the wolves\' reach'),
  fx_carcass: n([2, 1], [50, 70], ['hills', 'alpine', 'ash', 'snow', 'field', 'wood']),
  /* ---- the wayside */
  fx_shrine: m('decor', [1, 1], [173, 191], ['field', 'wood', 'hills', 'alpine', 'weald', 'fen'], {use: 'pray', n: 1}, 'a traveller stopping to leave an offering'),
  fx_shrinestone: m('set', [2, 1], [200, 220], ['field', 'wood', 'hills', 'alpine', 'weald'], {use: 'pray', n: 2}, 'knelt at on the step, a candle lit'),
  fx_ragtree: m('decor', [1, 1], [180, 208], ['field', 'wood', 'hills', 'fen', 'weald'], {use: 'pray', n: 1}, 'a rag tied on for a wish or a cure'),
  fx_milestone: m('street', [1, 1], [69, 77], OPEN.concat(['ash', 'snow']), null, 'the leagues to the next town cut in its face'),
  fx_boundstone: m('street', [1, 1], [130, 144], OPEN.concat(['ash']), null, 'two lords\' marks at the edge of their lands'),
  fx_gibbet: m('set', [2, 2], [315, 349], ['field', 'wood', 'hills', 'fen', 'ash'], null, 'an empty cage at the crossroads, a warning', {solo: true}),
  fx_springtrough: m('street', [2, 1], [106, 118], ['field', 'wood', 'hills', 'alpine', 'weald'], {use: 'draw', n: 2}, 'water drawn and horses watered'),
  fx_stile: m('street', [1, 1], [86, 95], ['field', 'hills', 'wood'], null, 'climbed over by the folk on the field paths'),
  fx_reststone: m('street', [2, 1], [51, 57], ['field', 'hills', 'wood', 'fen'], {use: 'sit', n: 2}, 'the bearers\' rest on the old corpse road'),
  /* ---- fords and bridges */
  fx_steppers: m('street', [3, 1], [29, 33], ['field', 'wood', 'hills', 'weald', 'fen', 'alpine'], null, 'stepped across by whoever fords there'),
  fx_collapsed: m('set', [4, 2], [145, 160], ['field', 'wood', 'hills', 'weald', 'fen'], null, 'its middle arch fallen in, nobody crosses', {solo: true}),
  fx_bridgeend: m('set', [2, 1], [80, 88], ['field', 'wood', 'hills', 'weald', 'fen', 'snow'], null, 'a span gone downstream, nobody crosses'),
  /* ---- the desert's grit (the Cinder Reach's dry plain, the Shatter) */
  fx_termite: n([1, 1], [266, 294], ['ash']),
  fx_termites: n([2, 2], [226, 250], ['ash']),
  fx_rockarch: n([3, 1], [323, 361], ['ash'], {solo: true}),
  fx_hoodoo: n([1, 1], [253, 279], ['ash']),
  fx_hoodoos: n([2, 2], [218, 242], ['ash']),
  fx_butte: n([3, 3], [304, 338], ['ash'], {solo: true}),
  fx_dune: n([3, 2], [96, 108], ['ash']),
  fx_skull: n([2, 1], [154, 170], ['ash', 'glacier']),
  fx_thorn: n([1, 1], [70, 87], ['ash', 'hills']),
  fx_spiny: n([1, 1], [54, 213], ['ash']),
  fx_vent: n([1, 1], [57, 64], ['ash'], {light: {k: 'fire', z: 2, sched: 'always'}}),
  fx_lavaflow: n([3, 2], [55, 66], ['ash']),
  /* ---- the north's ice */
  fx_iceridge: n([3, 1], [101, 119], ICE),
  fx_frozenfall: n([2, 1], [281, 327], ['glacier', 'snow', 'alpine']),
  fx_seracs: n([2, 2], [262, 290], ['glacier']),
  fx_drift: n([2, 1], [67, 76], ['snow', 'glacier', 'alpine']),
  fx_snowrock: n([1, 1], [93, 103], ['snow', 'glacier', 'alpine']),
  fx_frozenlog: n([2, 1], [64, 70], ['snow', 'glacier', 'alpine'], {life: {use: 'sit', n: 2}}),
  fx_tusks: n([2, 1], [139, 153], ICE),
  fx_sledwreck: m('vehicle', [2, 1], [43, 47], ICE, {use: 'gather', n: 1}, 'broken on a rock, its furs picked over'),
  /* ---- the coast (the Skerry Coast's shore, a fjord's) */
  fx_midden: n([2, 2], [50, 56], ['snow']),
  fx_wreckribs: m('set', [4, 2], [157, 173], ['snow'], {use: 'gather', n: 2}, 'a ship\'s bones on the shore, its iron picked out', {solo: true}),
  fx_wreckbow: m('set', [2, 2], [159, 175], ['snow'], {use: 'gather', n: 1}, 'a boat sunk in the sand, its planks taken for firewood'),
  fx_driftwood: n([2, 1], [48, 53], ['snow'], {life: {use: 'gather', n: 2}}),
  fx_seastack: n([2, 2], [400, 441], ['snow'], {solo: true}),
  fx_anchor: m('decor', [1, 1], [101, 111], ['snow'], null, 'an old anchor sunk in the shingle'),
  fx_kelpheap: n([1, 1], [43, 47], ['snow'], {life: {use: 'gather', n: 1}}),
  fx_whalebones: n([3, 1], [105, 116], ['snow']),
  /* ---- the fen */
  fx_bogoak: n([3, 1], [73, 81], ['fen'], {life: {use: 'gather', n: 2}}),
  fx_tussocks: n([2, 2], [55, 75], ['fen']),
  fx_trackway: m('street', [3, 1], [27, 29], ['fen'], null, 'the old causeway, sunk and broken'),
  fx_pollard: n([1, 1], [253, 280], ['fen', 'field', 'wood'], {life: {use: 'gather', n: 1}}),
  fx_peathag: n([2, 1], [84, 96], ['fen']),
  /* ---- fights in the open */
  fx_abatis: m('set', [3, 1], [100, 117], ['wood', 'weald', 'hills', 'field', 'fen', 'snow'], null, 'an ambush\'s barricade left across an old track'),
  fx_battlemound: m('set', [2, 2], [101, 111], OPEN.concat(['ash', 'snow']), {use: 'pray', n: 2}, 'the fallen of a fight buried, mourned at'),
  fx_swordgrave: m('decor', [1, 1], [115, 127], OPEN.concat(['ash', 'snow', 'glacier']), {use: 'pray', n: 1}, 'a single fighter\'s grave'),
  fx_wrack: n([1, 1], [42, 46], OPEN.concat(['ash', 'snow', 'glacier']))
};
