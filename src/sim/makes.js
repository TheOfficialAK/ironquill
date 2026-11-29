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
    what: 'Pale steel, bronze, fur and pale blue cloth, with fur trim, knotwork bands, bone toggles and a lobed pommel.'}
};
export const MAKE_IDS = Object.keys(MAKES);
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
/* a piece's make: where it was found or bought, else read from its own hash; only common to rare pieces wear one */
export function makeOf(it){ if (!it || !['com', 'unc', 'rar'].includes(it.rar)) return null; if (it.rg && MAKES[it.rg]) return it.rg; if (it.rg) return null;
  return MAKE_IDS[hash((it.name || '') + ':' + (it.power || 0) + ':' + (it.slot || '')) % MAKE_IDS.length]; }
export const MAKE_TIPS = () => Object.fromEntries(MAKE_IDS.map(id => [`make:${id}`, {title: MAKES[id].name, what: MAKES[id].what, forWhat: 'Only how the piece looks: where it was made. No number reads it.',
  how: `A common, uncommon or rare piece found or bought in ${({vellmarch: 'the Vellmarch', heartland: 'the Heartland', gloamfen: 'the Gloamfen', cinder: 'the Cinder Reach', frostspine: 'the Frostspine'})[id]} wears its make.`, page: 'names'}]));
