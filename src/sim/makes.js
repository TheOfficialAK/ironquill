/* The south's regional makes (iq-m5-353, the Armoury Plan's G18; docs/designs/gear-design.html section 6): a common,
   uncommon or rare piece remembers where it was found or bought (it.rg, set by sim/run.js newItem and sim/services.js
   shelf) and wears that region's make: two material ramps, a trim colour, a small mark (view/namelook.js draws it). An
   older piece reads a make from a hash of itself, as armour types do. Look only: no number reads it. The card says the
   make with a tip ("Fen-work"). Pure data and helpers. */
export const MAKES = {
  vellmarch: {name: 'Vellmarch make', short: 'Vellmarch make', metal: ['#2a2c30', '#4c5056', '#767c84', '#a6acb2'], cloth: ['#2a2c30', '#4a4c50', '#6e7074', '#9a9ca0'], trim: '#9a9c98', mark: 'ring',
    what: 'Grey iron, oak, grey wool and grave-linen; plain and sober, with pewter buckles and a ring pommel.'},
  heartland: {name: 'Heartland make', short: 'Heartland make', metal: ['#3a3e48', '#6a7080', '#a0a8b8', '#dce2ec'], cloth: ['#1e2a5a', '#2e4290', '#4a64c0', '#8aa2e4'], trim: '#d8b048', mark: 'bar',
    what: 'Bright steel, brass and wool in royal blue or red, with heraldic bars, piping and a wheel pommel.'},
  gloamfen: {name: 'Fen-work', short: 'Fen-work', metal: ['#161a14', '#2a3026', '#444c3c', '#6a7458'], cloth: ['#1e2418', '#363e2a', '#565e40', '#7e8a5a'], trim: '#4aa07a', mark: 'stud',
    what: 'Blackened bog-iron, oiled leather, eel-skin and reed weave, with verdigris studs and grips bound in eel-skin.'},
  cinder: {name: 'Cinder-forged', short: 'Cinder-forged', metal: ['#141214', '#28221f', '#3e322a', '#66493a'], cloth: ['#2a1a14', '#4a2c1e', '#6e4228', '#9a5c34'], trim: '#e07a3a', mark: 'rivet',
    what: 'Soot-black iron, slag-rust and thick leather, with copper rivets, ember-orange trim and a flat, hammer-struck pommel.'},
  frostspine: {name: 'Frostspine make', short: 'Frostspine make', metal: ['#3a4a58', '#6a8294', '#a2bccc', '#e0f0f8'], cloth: ['#2a4060', '#40628a', '#6a90b8', '#a8c8e4'], trim: '#c89a5a', mark: 'knot',
    what: 'Pale steel, bronze, fur and pale blue cloth, with fur trim, knotwork bands, bone toggles and a lobed pommel.'},
  // the north's six (the Armoury Plan's G19, M6.11d): each region's own materials, never a southern make renamed
  fells: {name: 'Fell-made', short: 'Fell-made', metal: ['#2c3238', '#4e5862', '#76828c', '#a8b2ba'], cloth: ['#24303e', '#3a4c62', '#587088', '#86a0b8'], trim: '#c8b894', mark: 'feather',
    what: 'Slate-blue felt and wool, horn and dull steel, with horn toggles and a chough\'s black feather.'},
  rimefields: {name: 'Rimefield felt', short: 'Rimefield felt', metal: ['#3a3430', '#5e5650', '#8a8078', '#beb4aa'], cloth: ['#5a1a1e', '#8e2a2c', '#c24a40', '#ecd8c0'], trim: '#e8dcc4', mark: 'bell',
    what: 'Red and cream felt, deerhide and rime-deer antler, with bone toggles, small bells and curled toes.'},
  deepweald: {name: 'Wealdkin', short: 'Wealdkin', metal: ['#2a2218', '#4a3c26', '#6e5a36', '#9a8450'], cloth: ['#1e2c16', '#34482a', '#566e3a', '#86a058'], trim: '#e0a03a', mark: 'leaf',
    what: 'Living wood, bark, leaf and amber, with leaf-shaped guards, bark scales and moss at the seams.'},
  shatter: {name: 'Shatter-struck', short: 'Shatter-struck', metal: ['#14161e', '#262a3a', '#3e4560', '#6a78a0'], cloth: ['#3a2a22', '#6a4634', '#9a6646', '#cab090'], trim: '#a2d0ff', mark: 'bead',
    what: 'Blue-black skyiron, star-glass, red rock dust and raw canvas, with riveted plates, glass beads and skyiron flecks.'},
  hoarfast: {name: 'Hoarfast', short: 'Hoarfast', metal: ['#4a4438', '#7a7262', '#b0a690', '#e8e0cc'], cloth: ['#2e2418', '#4a3a28', '#6a563c', '#94805e'], trim: '#f0ead8', mark: 'rune',
    what: 'Whalebone, walrus ivory, sealskin and turf-brown wool, with cut runes and bone plates laced on.'},
  skerry: {name: 'Skerry', short: 'Skerry', metal: ['#3a4448', '#62727a', '#94a6ac', '#d0dce0'], cloth: ['#141618', '#262a2c', '#3e4446', '#5e6668'], trim: '#e8e2d2', mark: 'rope',
    what: 'Tarred leather, sealskin, sea-silver and walrus ivory, with rope work and an ivory pommel.'},
  // the lands west and south (sim/newlands.js), each its own
  downs: {name: 'Downs-made', short: 'Downs-made', metal: ['#30343a', '#5a6068', '#8a929a', '#c2c8cc'], cloth: ['#5a5446', '#8a8270', '#b8b09c', '#ece6d6'], trim: '#a8402e', mark: 'crook',
    what: 'Undyed fleece, horn and chipped black flint set in bright iron, with brick-red stitching and a shepherd\'s crook for a pommel.'},
  sound: {name: 'Sound-made', short: 'Sound-made', metal: ['#1e2a2a', '#3e5450', '#6e8a82', '#b8ccc2'], cloth: ['#1c1a18', '#3a322a', '#6a5038', '#a07a4c'], trim: '#d8b04a', mark: 'rope',
    what: 'Tarred sailcloth, wet green bronze and rope the colour of tea, with a brass tally on it and a whipped cord grip.'},
  meres: {name: 'Mere-made', short: 'Mere-made', metal: ['#2c3438', '#4e5c62', '#7e9096', '#c0d0d2'], cloth: ['#182a22', '#2c4a38', '#4e7050', '#9ab07a'], trim: '#e6d6a8', mark: 'leaf',
    what: 'Plaited birch bark, otter fur and pine-green wool, on steel that has been kept in goose grease, with pale stitching and a carved alder grip.'}
};
export const MAKE_IDS = Object.keys(MAKES);
const SOUTH_IDS = MAKE_IDS.slice(0, 5);      /* (an older piece with no region reads a southern make, as before the north's) */
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
/* a piece's make: where it was found or bought, else read from its own hash; only common to rare pieces wear one */
export function makeOf(it){ if (!it || !['com', 'unc', 'rar'].includes(it.rar)) return null; if (it.rg && MAKES[it.rg]) return it.rg; if (it.rg) return null;
  return SOUTH_IDS[hash((it.name || '') + ':' + (it.power || 0) + ':' + (it.slot || '')) % SOUTH_IDS.length]; }
export const MAKE_TIPS = () => Object.fromEntries(MAKE_IDS.map(id => [`make:${id}`, {title: MAKES[id].name, what: MAKES[id].what, forWhat: 'Only how the piece looks: where it was made. No number reads it.',
  how: `A common, uncommon or rare piece found or bought in ${({vellmarch: 'the Vellmarch', heartland: 'the Heartland', gloamfen: 'the Gloamfen', cinder: 'the Cinder Reach', frostspine: 'the Frostspine', fells: 'the High Fells', rimefields: 'the Rimefields', deepweald: 'the Deepweald', shatter: 'the Shatter', hoarfast: 'the Hoarfast', skerry: 'the Skerry Coast', downs: 'the White Downs', sound: 'the Grey Sound', meres: 'the Hundred Meres'})[id]} wears its make.`, page: 'names'}]));
