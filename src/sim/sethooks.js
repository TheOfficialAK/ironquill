/* Hooks the item sets hand to the systems that feed them (iq-m5-353): the great beasts (a part brought home for
   beastcraft) and the Hollow Rifts (a Rift set's piece in place of the sure piece). sim/sets.js fills them as it loads,
   so sim/beasts.js and sim/rifts.js need not import it (that would close a loop through sim/steward.js). */
export const SETHOOK = {beastPart: null, riftSetPiece: null};
