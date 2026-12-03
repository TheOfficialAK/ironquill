/* What each building objective and each commission really asks (iq-m5-369): tips read from the code's own tests
   (sim/hall.js OBJECTIVES, sim/run.js stats, sim/commissions.js KINDS), shown on tap on the BUILD sheet and the board. */
import { KINDS } from '../sim/commissions.js';

const ONE = 'It counts within one contract only: a contract that falls short starts the count again next time, though the sheet keeps the best so far.';
const REWARD = 'The reward is shown under it: either 40% of the build done at once, or a lasting perk for the room once it stands.';
const O = (title, what, forWhat, how) => ({title, what, forWhat: forWhat + ' ' + REWARD, how, page: 'hall'});

export const OBJ_TIPS = {
  'obj:caches': O('Three hidden caches', 'A hidden cache is a loose stone or a moving flagstone a hero spots while the party walks a dungeon; the chronicle says "spots a hidden cache".', ONE,
    'Rangers, rogues and other sharp-eyed heroes spot more. Once you accept it, the Steward has the party search a little more. Longer dungeons give more chances.'),
  'obj:search': O('Twenty-five searches', 'Every chest, crate, barrel, body or pile a hero goes over in a dungeon counts as one search, whatever it holds.', ONE,
    'The Charter\'s search edict and Curious heroes search more; once accepted the Steward leans that way too. Long, sprawling dungeons have the most to search.'),
  'obj:flawless': O('A lieutenant, nobody falling', 'Kill a lieutenant (a master\'s second, met on deeper floors) without any hero of the party being knocked down during that fight.', 'One clean lieutenant fight in any contract does it.',
    'Go in at or above the dungeon\'s level, with a healer and a tank. A party that is strong for the grade does it easily.'),
  'obj:warden': O('Defeat the Bone Warden', 'Offered only for a room\'s second tier and above. Met only when the Company slays the Bone Warden itself, the old master who keeps the Crypt of Ash, Oswin\'s Tomb and the Ashgate.', 'One kill of the Bone Warden does it.',
    'Send the Company to a dungeon the Bone Warden keeps, when it is strong enough: its site sheet names its master.'),
  'obj:slay': O('A hundred and fifty foes', 'Every foe killed in one contract counts, from the smallest to the master.', ONE,
    'Big, deep dungeons hold the most foes; a grand dungeon or a long one at a high grade is the place for it.'),
  'obj:saints': O('Three perfect strokes of luck', 'Each time a hero\'s luck comes up its very best on a check (a dodge, a save against a trap or curse, spotting something, a puzzle), shown as LUCKY!, SHRUGS IT OFF, SPOTTED IT and the like, it counts once.', ONE,
    'Pure luck: about one check in twenty comes up best. Long contracts with many traps, puzzles and hidden things give the most chances.')
};

const COMM_HOW = {
  rain: 'It depends on the weather when the Company sets out; the Steward leans to commissions when it costs little.',
  won: 'Any dungeon cleared by the Company or a squad counts.', puzzle: 'Puzzles come in most dungeons from Grade I; sprawling ones hold more.',
  elites: 'Elites are the tougher, stronger foes among a dungeon\'s ordinary ones; any the Company or a squad puts down counts.', gem: 'Gems drop in Grade III dungeons and deeper.',
  curio: 'Curios turn up while the Company stays in towns or travels the roads.', tavern: 'The Company\'s heroes go to a tavern on their own while they stay in a town.',
  squad: 'Any squad on its own contract counts.', heat: 'Turn the Heat dial on the Charter above 0.',
  master: 'Only a master of the named kind counts, and only if no hero falls in that fight.', standing: 'Work, feasts and quests in a town raise its standing.',
  clears: 'Four clears by the Company, over any contracts while it is on the board.', top: 'Pick a dungeon of the highest grade your rank allows.',
  puzzles: 'Five solved over any contracts while it is on the board.', squads: 'Three clears by any of the guild\'s squads.'};

export const COMM_TIPS = Object.fromEntries(Object.entries(KINDS).map(([k, K]) => ['comm:' + k, {title: 'Commission', what: K.what,
  forWhat: `${K.need > 1 ? 'It can be met over several contracts while it stays on the board. ' : ''}It pays goods (gold, materials, a gem, supplies or a book), never XP or renown.`,
  how: COMM_HOW[k] + ' PIN puts it first among the Steward\'s picks.', page: 'commissions'}]));
