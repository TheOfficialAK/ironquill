/* The new places on today's map (world-growth/new-places.md; src/sim/newplaces.js): the pieces made for them and nowhere
   else, data only (src/world/more/index.js says what each field is); their models are in src/view/more/places.js.
   Sallowbar's lifting bridge is drawn by src/view/liftbridge.js (its posts alone stand on the ground); Hartsmend's pens
   stand about its mending house, their beasts alive at their ease. */
const Z = ['town'];
export const PLACES_MORE = {
  // Sallowbar: the king's bar
  px_liftpost: {g: 'decor', foot: [1, 1], turns: 0, cm: [380, 440], front: [0, 'free'], zones: Z, exempt: 'a post of the lifting bridge\'s frame'},
  px_liftlintel: {g: 'decor', foot: [1, 8], turns: 0, cm: [420, 520], b: 'walk', front: [0, 'free'], zones: Z, exempt: 'the lifting bridge\'s head beam, walked under'},
  px_liftbeam: {g: 'decor', foot: [8, 1], turns: 0, cm: [440, 1200], b: 'walk', front: [0, 'free'], zones: Z, exempt: 'the lifting bridge\'s balance beam, overhead'},
  px_liftleaf: {g: 'decor', foot: [5, 6], turns: 0, cm: [20, 800], b: 'walk', front: [0, 'free'], zones: Z, exempt: 'the lifting bridge\'s leaf on its way up'},
  px_liftleafup: {g: 'decor', foot: [2, 6], turns: 0, cm: [600, 800], b: 'walk', front: [0, 'free'], zones: Z, exempt: 'the lifting bridge\'s leaf stood on end'},
  px_barge: {g: 'decor', foot: [3, 6], turns: 0, cm: [380, 520], b: 'walk', front: [0, 'free'], zones: Z, exempt: 'an ore barge going by on the river'},
  // Hartsmend: the menders' beasts and the wire they take up
  px_fawnpen: {g: 'set', foot: [3, 2], turns: 4, cm: [70, 130], front: [0, 'free'], solo: true, zones: Z, life: {use: 'mend', n: 2},
    use: ['tend', .4, 'the hurt fawn fed and looked over', {by: 'beast-mender', folk: true}]},
  px_foxhutch: {g: 'set', foot: [2, 1], turns: 4, cm: [60, 110], front: [0, 'free'], zones: Z, life: {use: 'mend', n: 1},
    use: ['tend', .4, 'the bandaged fox and the hedgehog given their water', {by: 'beast-mender', folk: true}]},
  px_owlpost: {g: 'decor', foot: [1, 1], turns: 4, cm: [120, 170], front: [0, 'free'], zones: Z, life: {use: 'mend', n: 1}, exempt: 'an owl with a mending wing: looked at, never touched'},
  px_wirerack: {g: 'decor', foot: [2, 1], turns: 4, cm: [150, 215], front: [0, 'lane'], zones: Z, exempt: 'the snares and traps the menders have taken up, hung where all can see'}
};
