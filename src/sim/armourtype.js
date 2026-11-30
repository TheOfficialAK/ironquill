/* Armour by type (iq-m5-242; the user, 11 Nov: "every piece of equipment should have its own visual design that appears
   on the hero, particularly armour and weapons"). Every helm, chest piece, pair of gloves and pair of boots has a type: how
   it is made, and so how it looks on the hero (tools/art/armour242.py draws each one in every calling's cut).
   - the type is read from the piece itself: its base word narrows it (a Hauberk is mail or scale, a Visor a sallet or a
     great helm, Sandals are sandals), then a hash of its name, power and affixes picks within that, so two rare cuirasses
     differ and the same piece always looks the same; never a die of the sim's streams, so no result changes;
   - a new piece keeps it as `it.at` (sim/items.js makeItem), an older one is read by the same hash, so old saves show theirs;
   - look and words only: no number of the game reads it (the item card says "Worn as a brigandine" with its tip).
   Pools by the armour's kind: plate for the knight and the paladin, leather for the ranger, rogue, bard and berserker,
   cloth for the mage, warlock and cleric (sim/items.js KIT). */
export const POOL = {plate: ['mail', 'scale', 'brig', 'plate'], leather: ['leather', 'studded', 'padded', 'gambeson', 'hide'], cloth: ['robes', 'vest', 'mantled']};
export const HELMS = {plate: ['coif', 'kettle', 'nasal', 'sallet', 'great'], leather: ['hood', 'cap', 'pelt'], cloth: ['hood', 'cowl', 'circlet', 'hat']};
/* the north's own (the Armoury Plan's G19): a piece found or bought in a northern region is made one of these about half
   the time (northType, by its own hash); kept apart from POOL and HELMS so no older piece's look moves */
export const NORTH_POOL = {plate: ['lamellar'], leather: ['parka', 'felt'], cloth: ['feather']};
export const NORTH_HELMS = {leather: ['goggled']};
const ARMOUR = ['helm', 'chest', 'gloves', 'boots'];
/* a base word in the name narrows the type to what that thing is */
const HINT = {
  chest: {Hauberk: ['mail', 'scale'], Cuirass: ['scale', 'brig', 'plate'], Jerkin: ['leather', 'padded', 'gambeson', 'hide'], Brigandine: ['studded'], Robe: ['robes', 'mantled'], Vestment: ['vest', 'mantled']},
  helm: {Helm: ['coif', 'kettle', 'nasal'], Visor: ['sallet', 'great'], Hood: ['hood', 'pelt'], Cap: ['cap'], Circlet: ['circlet'], Cowl: ['hood', 'cowl', 'hat']},
  gloves: {Wraps: ['robes'], Mitts: ['vest', 'mantled']},
  boots: {Slippers: ['robes', 'mantled'], Sandals: ['vest']}};
/* each type's words, by slot: [as worn, what it is] */
export const WORDS = {
  chest: {mail: ['a mail hauberk', 'Rings of iron riveted shut, to the thigh, under a surcoat.'], scale: ['a coat of scales', 'Small plates laced on in rows like a fish\'s scales, to the thigh.'],
    brig: ['a brigandine', 'Iron plates riveted inside a coat of velvet, over a mail skirt.'], plate: ['a harness of plate', 'A breastplate, a fauld of lames, steel on the arms and thighs.'],
    leather: ['a leather jerkin', 'A jerkin of boiled leather, laced up the front.'], studded: ['a studded jerkin', 'Leather set with iron studs over small plates.'],
    padded: ['a padded jack', 'A jacket quilted thick with linen and wool.'], gambeson: ['a gambeson', 'A long quilted coat with a standing collar, split for riding.'],
    hide: ['hide and fur', 'Rough hide with the fur left on at the hem.'], robes: ['robes', 'A long robe with wide sleeves and a cord at the waist.'],
    lamellar: ['lamellar', 'Rows of small steel plates laced together with cord, to mid-thigh, the north\'s way.'], parka: ['a sealskin parka', 'Sleek sealskin trimmed with fur at the throat, cuffs and hem, cut to its wearer\'s trade.'],
    felt: ['a felt coat', 'A long coat of thick cream felt, its borders stepped in colour, sashed at the waist.'], feather: ['a feather mantle', 'A robe under a mantle of feathers laid in rows: owl, raven or swan.'],
    vest: ['vestments', 'A chasuble over the robe, its orphrey and the stole\'s ends below.'], mantled: ['a mantled robe', 'A robe under a fringed shoulder mantle, its hood lying behind.']},
  helm: {coif: ['a mail coif', 'A hood of mail over the head and neck, the face open.'], kettle: ['a kettle hat', 'A broad-brimmed iron hat over a mail coif.'],
    nasal: ['a nasal helm', 'A pointed steel cap with a bar down over the nose.'], sallet: ['a sallet', 'A swept steel helm with a sight and a flared tail.'],
    great: ['a great helm', 'A flat-topped helm closed all round, a sight and breaths.'], hood: ['a hood', 'A hood of cloth or leather.'],
    cap: ['a cap', 'A close cap; a bard wears a beret, a berserker an iron-banded cap.'], pelt: ['a pelt', 'A beast\'s pelt worn over the head and shoulders.'],
    cowl: ['a cowl', 'A deep cowl that shades the face.'], circlet: ['a circlet', 'A band of metal round the brow.'],
    hat: ['a hat', 'A tall hat; a cleric\'s is a mitre, a mage\'s a pointed hat.'], goggled: ['a goggled cap', 'A fur-lined cap with ear flaps, brass goggles pushed up on the brow.']},
  gloves: {mail: ['mail mittens'], scale: ['scaled gloves'], brig: ['riveted gloves'], plate: ['plate gauntlets'], leather: ['leather gloves'], studded: ['studded gloves'],
    padded: ['quilted gloves'], gambeson: ['wrapped gloves'], hide: ['fur-cuffed gloves'], robes: ['linen wraps'], vest: ['silk gloves'], mantled: ['ringed gloves'],
    lamellar: ['laced gauntlets'], parka: ['sealskin mitts'], felt: ['felt mittens'], feather: ['down-cuffed gloves']},
  boots: {mail: ['mail chausses'], scale: ['scaled boots'], brig: ['splinted boots'], plate: ['plate sabatons'], leather: ['leather boots'], studded: ['studded boots'],
    padded: ['quilted boots'], gambeson: ['wrapped boots'], hide: ['fur boots'], robes: ['slippers'], vest: ['sandals'], mantled: ['laced shoes'],
    lamellar: ['laced greaves'], parka: ['sealskin mukluks'], felt: ['curled felt boots'], feather: ['feather-topped boots']}};
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
/* the types a piece may take: its kind's pool, narrowed by the base word in its name */
export function choicesOf(it){
  if (!it || !ARMOUR.includes(it.slot)) return null;
  const pool = (it.slot === 'helm' ? HELMS : POOL)[it.kind]; if (!pool) return null;
  const H = HINT[it.slot] || {}, nm = it.bn || it.name || '';
  for (const w of Object.keys(H)) if (nm.includes(w)){ const c = H[w].filter(t => pool.includes(t)); if (c.length) return c; }
  return pool;
}
/* the piece's type by its own make: the same piece always the same */
export function deriveType(it){
  const C = choicesOf(it); if (!C) return null;
  const key = `${it.bn || it.name}|${it.power}|${(it.affixes || []).map(a => a.st + ':' + a.v).join(',')}`;
  return C[hash(key) % C.length];
}
/* a northern piece's type: about half the time one of the north's own for its kind and slot, else as any other */
export function northType(it){
  const C = choicesOf(it); if (!C) return null;
  const N = (it.slot === 'helm' ? NORTH_HELMS : NORTH_POOL)[it.kind], h = hash(`${it.bn || it.name}|${it.power}|north`);
  return N && h % 2 === 0 ? N[(h >>> 1) % N.length] : deriveType(it);
}
const isNorth = it => ((it.slot === 'helm' ? NORTH_HELMS : NORTH_POOL)[it.kind] || []).includes(it.at);
/* the type: kept on the piece, else read the same way (older pieces) */
export function typeOf(it){
  const C = choicesOf(it); if (!C) return null;
  if (it.at && isNorth(it)) return it.at;      // (a northern make, G19)
  if (it.atHouse && it.at && ((it.slot === 'helm' ? HELMS : POOL)[it.kind] || []).includes(it.at)) return it.at;      // another guild's house kit, worn by all its people alike (iq-m5-276, sim/rivalhall.js)
  return it.at && C.includes(it.at) ? it.at : deriveType(it);
}
/* "Worn as a brigandine" (the item card), and its tip */
export function typeWord(it){ const t = typeOf(it); if (!t) return null; const W = (WORDS[it.slot] || {})[t]; return W ? W[0] : null; }
export const TYPE_TIPS = {
  armourType: {title: 'How it is made', what: 'Every helm, chest piece, pair of gloves and pair of boots is made one way or another: mail, scales, a brigandine or plate; leather, studs, quilting or hide; robes, vestments or a mantle; a coif, a sallet, a hood, a circlet.', forWhat: 'How the piece looks on the hero who wears it. It changes nothing in a fight: the numbers on the card are what count.', page: 'reading',
    how: 'Each piece is made its own way when found, bought or forged, and keeps it; its name hints at it (a Hauberk is mail or scales). Lamellar, sealskin parkas, felt coats, feather mantles and goggled caps are found or bought only in the north. To change a look, give a hero a piece made another way on their page.'}};
const cap = w => w.replace(/^an? /, '').replace(/^./, c => c.toUpperCase());
for (const slot of ['chest', 'helm']) for (const [t, [w, d]] of Object.entries(WORDS[slot])) TYPE_TIPS['atype:' + t] = {title: cap(w), what: d, forWhat: 'How the piece looks on the hero who wears it; it changes nothing in a fight.', how: TYPE_TIPS.armourType.how, page: 'reading'};
/* the card's tip for a piece's type (gloves and boots share the general one) */
export const typeTip = it => it.slot === 'chest' || it.slot === 'helm' ? 'atype:' + typeOf(it) : 'armourType';
