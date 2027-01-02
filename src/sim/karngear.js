/* The Crucible Under Karn's nine pieces (the first legendary dungeon; world-growth/legendary-1-plan.md, "Drops"): three to
   a part, better the deeper, found nowhere else and never rolled, learned or imprinted. Each is one of a kind to look at
   (tools/art/karngear.py, its own drawing in every hand that holds it, worn, as its icon and on the floor) and each of the
   last six has a power of its own that goes by count or by how the fight stands, never by chance.
   A piece that suits more than one hand is cut for whoever finds it (as: the forms, each a name of the same piece). Data,
   and karnPiece that makes one. The powers are played in sim/armouryfx.js (pour, patience, mould; molten and hookLine were
   there before) and sim/run.js (surefoot). */
export const KARN_GEAR = {
  // ---- the tenements: epic, with a quirk
  doorbell:    {part: 1, rar: 'epi', name: 'The Doorstep Bell', slot: 'trinket', kind: 'trinket', cls: ['cleric', 'bard', 'paladin'], sure: 'heal', qk: ['cdr', .03, 'somebody always answers'], look: 'a brass door bell on its bracket, a rag end tied to the pull so a child could reach'},
  nightlamp:   {part: 1, rar: 'epi', name: 'The Nightshift Lantern', slot: 'offhand', kind: 'tome', base: 'Tome', cls: ['mage', 'warlock', 'cleric'], sure: 'cdr', qk: ['dmg', .03, 'burns the whole shift'], look: 'a pit lamp with wire over its glass and somebody\'s tally on a hook under it'},
  kettleward:  {part: 1, rar: 'epi', name: 'Kettleward', slot: 'offhand', kind: 'shield', base: 'Shield', cls: ['knight', 'paladin'], sure: 'block', qk: ['armour', .03, 'takes a dent and keeps it'], look: 'the lid of a wash-house copper, riveted, with a boot\'s dent beaten back out of it'},
  // ---- the works: legendary
  longhooks:   {part: 2, rar: 'leg', name: 'The Longspan Hooks', slot: 'weapon', kind: 'dagger', base: 'Curved Dagger', cls: ['rogue'], sure: 'crit', pw: 'k_longspan', look: 'a loader\'s hook on a red grip, a few links of the long chain left on it', as: [{slot: 'offhand', kind: 'hatchet', base: 'Hand Axe', cls: ['berserker']}]},
  clinkerskin: {part: 2, rar: 'leg', name: 'Clinkerskin', slot: 'chest', kind: 'plate', cls: ['knight', 'paladin'], sure: 'armour', pw: 'k_clinker', look: 'plate that slag has run over and set on, still lit along its cracks'},
  slagwalkers: {part: 2, rar: 'leg', name: 'Slagwalkers', slot: 'boots', kind: 'plate', cls: null, sure: 'hp', pw: 'k_slag', look: 'boots the metal was walked in till it took the shape of the foot, a seam of it still hot along each sole'},
  // ---- the pour: legendary, and one ancestral
  secondpour:  {part: 3, rar: 'leg', name: 'The Second Pour', slot: 'weapon', kind: 'mace', base: 'War Hammer', cls: ['paladin', 'cleric'], sure: 'dmg', pw: 'k_pour', look: 'a crucible bound to a haft for its head, half full, the metal run down its face and set'},
  gaffer:      {part: 3, rar: 'leg', name: 'Gaffer\'s Patience', slot: 'weapon', kind: 'staff', base: 'Staff', cls: ['mage', 'warlock', 'cleric'], sure: 'dmg', pw: 'k_gaffer', look: 'a glass-blower\'s iron with the gather still turning at its end', as: [{art: 'gafferbow', slot: 'weapon', kind: 'bow', base: 'Longbow', cls: ['ranger'], look: 'a glass-blower\'s iron heated and bent to a bow, a bead of glass alight at each nock'}]},
  mothermould: {part: 3, rar: 'anc', name: 'The Mother-Mould', slot: 'amulet', kind: 'amulet', cls: null, sure: 'hp', pw: 'k_mould', look: 'half of a small clay mould on a cord, the shape of a person in it, and light where the person would be'}};
export const KARN_IDS = Object.keys(KARN_GEAR);
/* the powers, in the library's row (sim/powers.js) */
export const KARN_POWERS = {
  k_longspan: ['The Long Chain', 'any', '', 'hookLine', null, [.15, .18], 'pc', 'The first hit on a master or a lieutenant hooks a chain to it for ten seconds; it takes {v} more from the wearer while the chain holds.', 'has a chain on it', 'line'],
  k_clinker:  ['Slow to Cool', 'any', '', 'molten', null, [.5, .6], 'pc', 'Every tenth blow taken breaks the slag open: foes beside the wearer are burned for {v} of a blow.', 'cracks open and burns', 'fire'],
  k_slag:     ['Walked in Hot', 'any', '', 'surefoot', null, [.05, .06], 'pc', 'Flooded or frozen ground never slows the wearer, who moves {v} quicker everywhere.', 'walks straight over it', 'fire'],
  k_pour:     ['Poured Again', 'any', '', 'pour', null, [.5, .6], 'pc', 'Every fifth blow on the same foe lands again as a ring of metal: it and everything beside it takes {v} of a blow in fire.', 'is poured a second time', 'fire'],
  k_gaffer:   ['Wait for It', 'any', '', 'patience', null, [.8, .95], 'pc', 'After four seconds of a fight without a shot or a spell, the next goes through every foe in line for {v} of a blow each.', 'waited, and it goes through all of them', 'star'],
  k_mould:    ['Cast Over', 'any', '', 'mould', null, [1.2, 1.4], 'pc', 'Once a fight, the first of the party to fall under a third of their health is cast over: the shell takes the next blow whole, then bursts and burns the foes beside them for {v} of a blow.', 'casts {a} over', 'ward']};
const CUT = {knight: 'plate', paladin: 'plate', berserker: 'leather', ranger: 'leather', rogue: 'leather', bard: 'leather', mage: 'cloth', warlock: 'cloth', cleric: 'cloth'};
/* one of them, made for whoever finds it (h, a hero or null); make: sim/items.js makeRenowned, handed in */
export function karnPiece(make, r, level, id, h){ const D0 = KARN_GEAR[id]; if (!D0) return null; const cls = h && h.cls, form = !D0.cls || D0.cls.includes(cls) ? null : (D0.as || []).find(q => q.cls.includes(cls)), D = Object.assign({}, D0, form || {});
  const it = make(r, level, 0, D, {named: (form && form.art) || id, karn: id}, D.slot === 'boots' && cls ? CUT[cls] : null); if (D.pw){ const [lo, hi] = KARN_POWERS[D.pw][5]; it.pw = {id: D.pw, v: Math.round((lo + (hi - lo)*r())*1000)/1000}; } return it; }
/* whom a piece suits, for the finder's choice */
export const karnSuits = (id, cls) => { const D = KARN_GEAR[id]; return !D.cls || D.cls.includes(cls) || (D.as || []).some(q => q.cls.includes(cls)); };
/* the pieces as sim/renowned.js reads a named piece (its look in words, its quirk), the second forms by their own art's name */
export const KARN_NAMED = Object.fromEntries(KARN_IDS.flatMap(id => { const D = Object.assign({site: 'crucible'}, KARN_GEAR[id]); return [[id, D]].concat((D.as || []).filter(q => q.art).map(q => [q.art, Object.assign({}, D, q)])); }));
