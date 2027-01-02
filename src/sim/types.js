/* The five types of hero (iq-m5-302, the Armoury Plan's G6; docs/designs/gear-design.html section 2, decision D1C signed
   off 15 Nov): a set belongs to a type of hero, not to two callings. The calling gives a hero their home type from the
   first day; the path taken at level 10 adds a second. A hero wears the sets of both with the full bonus. All nine
   callings and all eighteen paths are placed once (D1C: the Skald a slayer, the Beastmaster a caster).
   Each type's sets act on one thing every member does (the hook the fight already plays); where a type mixes seats, a
   power's words are read for the wearer's seat (SEAT, seatOf), the same size for all.
   Pure data and helpers: imports nothing, so sim/setdata.js, sim/items.js and the views read it alike. */

/* [name, what it means, the callings at home in it, the paths that join it] */
export const TYPES = {
  front:   {name: 'Front line', many: 'the front line', what: 'Stands in the way and takes the blows.', home: ['knight', 'paladin'], paths: ['bloodrager', 'ravager', 'inquisitor']},
  slayer: {name: 'Slayer', many: 'slayers', what: 'Lives by the kill: quick blows, criticals, finishing.', home: ['berserker', 'rogue'], paths: ['templar', 'sharpshooter', 'pyromancer', 'demonologist', 'skald']},
  hunter:  {name: 'Hunter', many: 'hunters', what: 'Picks one mark and brings it down: the first blow, the far shot.', home: ['ranger'], paths: ['assassin', 'frostweaver', 'hexblade']},
  caster:  {name: 'Caster', many: 'casters', what: 'Works through spells, curses, songs and summonings.', home: ['mage', 'warlock'], paths: ['trickster', 'oracle', 'minstrel', 'beastmaster']},
  mender:  {name: 'Mender', many: 'menders', what: 'Keeps the others standing: healing, wards, songs and banners.', home: ['cleric', 'bard'], paths: ['guardian', 'warlord', 'lightwarden']}
};
export const TYPE_IDS = Object.keys(TYPES);
/* each path's own calling (sim/subclasses.js SUBS_OF, written here so this file imports nothing; the policing holds the two alike) */
export const PATH_CALLING = {guardian: 'knight', warlord: 'knight', templar: 'paladin', lightwarden: 'paladin', bloodrager: 'berserker', ravager: 'berserker',
  beastmaster: 'ranger', sharpshooter: 'ranger', assassin: 'rogue', trickster: 'rogue', pyromancer: 'mage', frostweaver: 'mage',
  oracle: 'cleric', inquisitor: 'cleric', demonologist: 'warlock', hexblade: 'warlock', skald: 'bard', minstrel: 'bard'};
export const PATH_NAME = {guardian: 'Guardian', warlord: 'Warlord', templar: 'Templar', lightwarden: 'Lightwarden', bloodrager: 'Bloodrager', ravager: 'Ravager',
  beastmaster: 'Beastmaster', sharpshooter: 'Sharpshooter', assassin: 'Assassin', trickster: 'Trickster', pyromancer: 'Pyromancer', frostweaver: 'Frostweaver',
  oracle: 'Oracle', inquisitor: 'Inquisitor', demonologist: 'Demonologist', hexblade: 'Hexblade', skald: 'Skald', minstrel: 'Minstrel'};
export const CALLING_WORD = {knight: 'knights', paladin: 'paladins', berserker: 'berserkers', ranger: 'rangers', rogue: 'rogues', mage: 'mages', warlock: 'warlocks', cleric: 'clerics', bard: 'bards'};
export const homeType = cls => TYPE_IDS.find(t => TYPES[t].home.includes(cls)) || null;
export const pathType = sub => TYPE_IDS.find(t => TYPES[t].paths.includes(sub)) || null;
/* a hero's path, only when it is one of their own calling's */
export const pathOf = h => h && h.sub && PATH_CALLING[h.sub] === h.cls ? h.sub : null;
/* a hero's types: their home type, and their path's second once they have taken one ({cls} alone: the home type) */
export function typesOf(h){ if (!h) return []; const cls = typeof h === 'string' ? h : h.cls, out = [], a = homeType(cls); if (a) out.push(a);
  const p = typeof h === 'string' ? null : pathOf(h), b = p ? pathType(p) : null; if (b && !out.includes(b)) out.push(b); return out; }
export const isType = (h, t) => typesOf(h).includes(t);
const list = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
/* WORN BY in words: the type, its callings and the paths that join it (the card's line, the tips) */
export function wornByWords(t, also){ const T = TYPES[t]; if (!T) return 'Worn by any hero.';
  const more = (also || []).filter(c => !T.home.includes(c)).map(c => CALLING_WORD[c]);
  return `${T.name}: ${list(T.home.map(c => CALLING_WORD[c]))}; ${list(T.paths.map(p => PATH_NAME[p] + 's'))} by path${more.length ? `; ${list(more)} too, as of old` : ''}.`; }
/* the seat a power's words are read for (each reading the same size; only the words change): how the wearer does harm or good */
export const SEAT = {knight: 'blow', paladin: 'blow', berserker: 'blow', rogue: 'blow', ranger: 'shot', mage: 'cast', warlock: 'cast', cleric: 'heal', bard: 'song'};
export const PATH_SEAT = {pyromancer: 'cast', frostweaver: 'cast', demonologist: 'cast', hexblade: 'cast', oracle: 'heal', inquisitor: 'heal', skald: 'song', minstrel: 'song', lightwarden: 'blow', templar: 'blow', beastmaster: 'shot', sharpshooter: 'shot'};
export const seatOf = h => { const p = pathOf(h); return (p && PATH_SEAT[p]) || SEAT[h && h.cls] || 'blow'; };
export const TYPE_TIPS = () => Object.assign({
  heroTypes: {title: 'Types of hero', what: 'Every hero is of one or two of five types: Front line, Slayer, Hunter, Caster and Mender.', forWhat: 'An item set is made for a type of hero, not for one calling: every hero of its type can wear it whole and gets its full power.',
    how: 'The calling gives a hero their home type from the first day; the path they take at level 10 adds a second. The item card\'s WORN BY line says which types and paths a set is for.', page: 'types'},
  wornBy: {title: 'Worn by', what: 'The type of hero a set is made for, its callings and the paths that join it.', forWhat: 'Only a hero of that type gets the set\'s four-piece power; the two-piece stats count for anyone wearing two pieces.',
    how: 'Read it on any set piece\'s card. A hero\'s path, taken at level 10, adds a second type, and with it more sets to chase.', page: 'types'},
  setHeld: {title: 'Pieces held and missing', what: 'Small pictures of every piece of the set: bright for those the hero on the card wears, dimmer for those the guild has, an amber edge for those found before but not held now, dark for those not found yet.', forWhat: 'To see at a glance how near a hero is to the whole set.',
    how: 'Each set\'s pieces drop from masters in its home region, and its quest dungeon always gives one in the end. The game never says how many clears that takes.', page: 'sets'}
}, Object.fromEntries(TYPE_IDS.map(t => [`htype:${t}`, {title: TYPES[t].name, what: TYPES[t].what, forWhat: `Sets for the ${TYPES[t].name.toLowerCase()} act on what every one of its heroes does in a fight, whatever their calling.`,
  how: `At home in it: ${list(TYPES[t].home.map(c => CALLING_WORD[c]))}. Joined by path at level 10: ${list(TYPES[t].paths.map(p => PATH_NAME[p] + 's'))}.`, page: 'types'}])));
