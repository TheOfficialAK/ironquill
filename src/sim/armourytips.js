/* Tips for the Armoury Plan's southern part (iq-m5-353, G10 to G18): every new unique, named epic, masterwork, base,
   make, the beastcraft and the Great Hunt, the Rift sets and a rival guild's arms, each with a HOW (the standing rule:
   how it is got, what you can do, what the guild does on its own). Added by view/tips.js. The sets' own (iset:<id>)
   come from sim/sets.js setTips. */
import { UNIQUES } from './uniquedata.js';
import { NAMED, MASTERWORKS } from './renowned.js';
import { MAKE_TIPS } from './makes.js';
import { siteById } from './realm.js';
import { placeById, NORTH_PLACES } from './world.js';
const REGION = {vellmarch: 'the Vellmarch', heartland: 'the Heartland', gloamfen: 'the Gloamfen', cinder: 'the Cinder Reach', frostspine: 'the Frostspine',
  fells: 'the High Fells', rimefields: 'the Rimefields', deepweald: 'the Deepweald', shatter: 'the Shatter', hoarfast: 'the Hoarfast', skerry: 'the Skerry Coast', downs: 'the White Downs'};      // (the north's, G20)
const DEED = {lists: 'win the crowning of the King\'s Lists at Highmoor', anvil: 'win the Anvil Trial', fair: 'go to the Harvest Fair in Greywater, where now and then one of the Company is crowned',
  regatta: 'win the Grey regatta', hunt: 'bring down the Long Hunt\'s beast', 'games:tourney': 'win the Guild Tourney as champions', 'games:archery': 'win the archery at the Guild Tourney',
  'games:melee': 'win the melee at the Guild Tourney', 'games:all': 'win the cup, the archery and the melee at one Guild Tourney', auction: 'win a lot at the Highmoor auction for the first time'};
const fill = (s, U) => { const [, v, unit] = U[6]; return s.replace(/\{v\}/g, unit === 'pc' ? (v >= 1 ? 'all' : Math.round(v*100) + '%') : unit === 's' ? `${v} seconds` : 'much'); };
export function armouryTips(){
  const T = {
    uniquePiece: {title: 'Uniques', what: 'A legendary or ancestral piece of its own design and name, with a power seen in the fight.', forWhat: 'Each does one thing no other piece does.',
      how: 'About one legendary in five and one ancestral in three is a unique: the base it was rolled on keeps its own (a flail its Tollbreaker), and in a region\'s dungeons now and then that region\'s own. The guild never holds one twice.', page: 'named'},
    namedEpic: {title: 'Named epics', what: 'An epic piece with its own name and design, one affix sure at a good roll and a small quirk of its own.', forWhat: 'No stronger than an epic can be, and plainly a thing from somewhere.',
      how: 'Each master of twenty southern dungeons has its own, likeliest on the guild\'s first clear; ten more are won by doing (the Lists, the Anvil Trial, the regatta, the Tourney\'s archery and melee and the like). Called RENOWNED! on the floor. Never twice.', page: 'named'},
    masterwork: {title: 'Masterworks', what: 'An epic piece by a known maker, their mark on it, one affix sure and a small quirk.', forWhat: 'The best a town\'s workshops make, in that country\'s style.',
      how: 'Ten stand by the door of a great town\'s armoury, market or forge, bought in person with the Company there; all of them turn up now and then in their maker\'s region from Grade II, in place of an epic find. Called MASTERWORK! on the floor.', page: 'named'},
    quirk: {title: 'A quirk', what: 'A small stat a named epic or masterwork has besides its affixes.', forWhat: 'It makes the piece itself: small, inside what any base gives.', how: 'Read it on the piece\'s card. Nothing to do: it comes with the piece.', page: 'named'},
    rivalArms: {title: 'A rival guild\'s arms', what: 'The own arms of one of six great guilds, in its colours, kept on a stand in its vault.', forWhat: 'Against that guild only, its wearer deals a fifth more and takes a fifth less.',
      how: 'Raid that guild\'s hall: a won raid finds its arms half the time. They ride to take them back, and a raid of theirs that wins carries them home again.', page: 'named'},
    beastcraft: {title: 'Beastcraft', what: 'The Lesser Hunt and the Elder Hunt: sets made at the forge from the great beasts\' parts.', forWhat: 'Their powers act against great beasts and giants.',
      how: 'Help kill a great beast and the Company brings home a part of it (a quill, a fang, a scale). The forge makes its piece (MAKE, BEASTCRAFT) for gold, an ember shard and iron scrap; the Steward does it for a Company hero who lacks it.', page: 'beastcraft'},
    greatHunt: {title: 'The Great Hunt', what: 'The Company\'s own set: the great beasts\' prizes, worn across the party, count together.', forWhat: 'Two worn among the Company: less harm from great beasts and giants. Four: the party\'s first blows of such a fight strike critically. Six: the beast\'s fury comes later.',
      how: 'Bring down great beasts and wear their prizes. Only in beast hunts and giants\' fights, so nothing else changes.', page: 'beastcraft'},
    riftSet: {title: 'Rift sets', what: 'Five sets of four that come only out of the Hollow Rifts, and the Hollow Regalia from the hardest.', forWhat: 'Their powers read the floor\'s conditions, so they work under Heat too.',
      how: 'Clear Hollow Rifts: now and then the sure piece is one of them, more often the set the themed season leans to; each comes round again every year. The Hollow Regalia only from the hardest Rifts, from rank A.', page: 'sets'},
    makeLook: {title: 'A region\'s make', what: 'How a common, uncommon or rare piece was made: in its region\'s metals, cloth and trim.', forWhat: 'Only its look.', how: 'Pieces found or bought in a region wear its make; older ones read one from themselves.', page: 'marks'}
  };
  for (const [id, U] of Object.entries(UNIQUES)) T['unique:' + id] = {title: U[0], what: `A unique ${U[1] || U[5]}: ${U[8]}.`, forWhat: fill(U[2], U),
    how: U[3] ? `Now and then a legendary or ancestral ${U[3].toLowerCase()} is this one. Never held twice.` : U[4] ? `Only in ${REGION[U[4]]}'s dungeons: now and then a unique rolled there is this one. Never held twice.` : `Now and then a legendary or ancestral ${U[5]} is this one. Never held twice.`, page: 'named'};
  for (const [id, D] of Object.entries(NAMED)){ const s = D.site && siteById(D.site);
    T['named:' + id] = {title: D.name, what: `A named epic: ${D.look}.`, forWhat: `Its quirk: ${D.qk[2]}, a small stat besides its affixes.`, how: s ? `The master of ${s.name} leaves it, likeliest on the guild's first clear. Never held twice.` : `${DEED[D.deed] ? DEED[D.deed].replace(/^./, c => c.toUpperCase()) : 'Win it by doing'} for it. Never held twice.`, page: 'named'}; }
  for (const [id, M] of Object.entries(MASTERWORKS)){ const P = M.place && (placeById(M.place) || NORTH_PLACES.find(q => q.id === M.place));      // (a northern town's stand before the north opens, G20)
    T['mw:' + id] = {title: M.name, what: `A masterwork by ${M.maker}: ${M.look}.`, forWhat: `Its quirk: ${M.qk[2]}, a small stat besides its affixes.`, how: `${P ? `On the stand by the door of ${P.name}'s ${M.svc}, bought in person; and ` : ''}${P ? 'now' : 'Now'} and then in place of an epic found in ${REGION[M.region]}, from Grade II. Never held twice.`, page: 'named'}; }
  return Object.assign(T, MAKE_TIPS());
}
