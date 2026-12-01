/* The guild's colours and its banner's design, read without the rest of the game (iq-m5-088: the start page draws the
   guild's own banner before anything else has loaded). The livery's eight pairs (bought through the Treasury, H4,
   sim/livery.js) and the design (free, the BANNER tile, view/bannerart.js). livery.js re-exports all of this. Pure. */
export const LIVERY = [
  {id: 'blue', name: 'Blue and gold', cols: ['#1e2a5a', '#e8b04a']}, {id: 'crimson', name: 'Crimson and silver', cols: ['#7a1e24', '#d8dce4']},
  {id: 'green', name: 'Green and gold', cols: ['#24502c', '#e8c860']}, {id: 'black', name: 'Black and gold', cols: ['#1c1a22', '#e0b040']},
  {id: 'purple', name: 'Purple and silver', cols: ['#4a2a6a', '#d0d0dc']}, {id: 'white', name: 'White and red', cols: ['#e8e4dc', '#a02828']},
  {id: 'ember', name: 'Sable and ember', cols: ['#2a2420', '#e06a2a']}, {id: 'sky', name: 'Sky and white', cols: ['#3a6aa0', '#f0f0f0']}];
export const guildCols = g => { const L = (g && g.livery) || {}; return L.cols || LIVERY[0].cols; };
export const HERALDRY_DEFAULT = {div: 'plain', em: 'quill'};
export const HERALDRY_DIVS = ['plain', 'pale', 'fess', 'quarterly', 'bend', 'chevron', 'saltire', 'bordure'];
export const HERALDRY_EMS = ['none', 'quill', 'sword', 'tower', 'stag', 'wolf', 'sun', 'crown', 'key', 'anvil', 'tree', 'raven', 'rose'];
export const HERALDRY_MARKS = ['star', 'knot'];      /* the Unending's marks, added in the banner's upper corners (R10 U8) */
export const heraldryOf = g => { const H = (g && g.heraldry) || {}, marks = (H.marks || []).filter(m => HERALDRY_MARKS.includes(m)); return Object.assign({div: HERALDRY_DIVS.includes(H.div) ? H.div : HERALDRY_DEFAULT.div, em: HERALDRY_EMS.includes(H.em) ? H.em : HERALDRY_DEFAULT.em}, marks.length ? {marks} : {}); };
export const heraldryKey = g => { const H = heraldryOf(g); return H.div + '/' + H.em + (H.marks ? '/' + H.marks.join('') : ''); };
