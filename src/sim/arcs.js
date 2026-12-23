/* The Events and Quest Engine, step 3 (round 2, 28 Oct): story arcs. Chains of steps across places, roads and
   dungeons, in the journal on the Guild screen, marked on the realm map, told in the feed, and taken up by the Steward
   by the Charter (Bold: every arc; Steady: the story, the regions, the houses and the Cult; Careful: the story only)
   unless the player picks the Company's next stop.

   The main story (the design plan's five acts, set in this realm): I The Broken Charter (Greywater), II Salt and
   Silt (Gullhaven and Saltmere), III Under the Mountain (the Cinder Reach), IV The Withered Court (the Gloamfen and the
   Ashen Court, where the Steward makes the pact choice by the Charter), V Ashgate (the Frostspine and the Crypt of
   Ash). Then two regional arcs for each region, the three noble houses, the Ashen Cult, a feud with a rival guild,
   and two personal arcs for Company heroes.

   Steps: visit (the Company reaches a place), stay (hours spent in a place), clear (a contract won at a site), road
   (something on the road in a region, told by the event director), rank (the guild's rank), allies (rival guilds won
   round), wait (days), choice (the Steward chooses by the Charter). State: g.arcs. Seeded and deterministic. */
import { noteRecent } from './recent.js';      // RECENT (iq-m5-334z)
import { touchRival } from './rivals.js';
import { rng, hashSeed } from './rng.js';
import { dayNo, siteById, rankIndex, GRADES, SITES } from './realm.js';
import { placeById } from './world.js';
import { addRegard } from './places.js';
import { addRep, HOUSES } from './houses.js';
import { shiftThreat, crusadeOn, CRUSADE } from './cult.js';      // (the crusade fund's spies bring the Cult's tale on sooner)
import { heraldsDown } from './ashcult.js';      // the Cult's web (iq-m5-346)
import { move } from './ledger.js';
import { openQD, qdLive, qdReady, qdFetch, qdJournal, onAdvance } from './questdungeons.js';

const V = (place, text, done, fx) => ({k: 'visit', place, text, done, fx});
const S = (place, hours, text, done, fx) => ({k: 'stay', place, hours, text, done, fx});
const C = (site, text, done, fx, qd) => ({k: 'clear', site, text, done, fx, qd});      // qd: the quest dungeon it leads into (sim/questdungeons.js, iq-m5-058)
const RD = (region, text, done, fx) => ({k: 'road', region, text, done, fx});
const RK = (rank, text, done, fx) => ({k: 'rank', rank, text, done, fx});
const AL = (n, text, done, fx) => ({k: 'allies', n, text, done, fx});
const W = (days, text, done, fx) => ({k: 'wait', days, text, done, fx});
const CH = (text, by, key) => ({k: 'choice', text, by, key});      // key: where the answer is kept (the arc's id when none; a choice in between keeps its own, iq-m5-328)
/* a story epic (iq-m5-219, the epic design's 7B: added on top of the named steps of Acts III to V, so the story runs
   longer): the step waits until the journey is done (sim/epic.js; begun only by the player's yes) */
const EPS = (epic, text, done, fx) => ({k: 'epic', epic, text, done, fx});
/* a step in between (iq-m5-328; the user, 22 Nov: "nothing that fastens the pace, just something in between to do"):
   the story's own work while an act waits on the rank (or the level) its next dungeon wants. Kept to the story's pace
   even when the Company has outgrown the act's grade (storyPaced), told in the quest book with its giver's words, its
   talk keyed by tag (sim/talkbank.js, sim/talkrun.js); its reward only a little gold, standing, regard or mood, never
   renown, XP or levels. done (and fx) may read the save: a function of (g, roll), roll seeded by the realm and the step */
const MID = (step, tag, giver) => Object.assign(step, {mid: true, tag, giver});
const KEPT = g => ((g.arcs || {}).choices || {})['main2:ledger'] === 'Careful';      // Blackhorn's ledger kept quiet (Act II's turning point in between)
const REEVE = {name: 'Merrit Vane', role: 'House Ashcombe\'s harbour-reeve', place: 'saltmere'}, HASK = {name: 'Hask Ember', role: 'an old miner of Cinderhold', place: 'cinderhold'},
  MARRA = {name: 'Marra Cole', role: 'Ashby\'s pit-reeve', place: 'ashby'}, TEASEL = {name: 'Old Teasel', role: 'the stilt-folk\'s cord-keeper', place: 'reedmarsh'},
  SKALD = {name: 'Hallvard Rime-Tongue', role: 'a skald of Hrimgard', place: 'hrimgard'}, WARDEN = {name: 'Brand Ulfsson', role: 'a pass-warden of Coldwater', place: 'coldwater'};
const SAYS = (who, say) => Object.assign({}, who, {say});

export const ARCS = [
  // ---------------------------------------------------------------- the main story
  {id: 'main1', kind: 'main', title: 'I · The Broken Charter', region: 'vellmarch', gr: 1, when: () => true, steps: [
    V('town', 'Take the torn charter found in the ruined hall to the archivist at Greywater\'s temple.', 'At Greywater\'s temple the archivist reads the torn charter and goes quiet: Oswin «O»\'s own hand. He kept a journal, she says, and it went down into the catacombs with his last steward.'),
    C('catacombs', 'Search the Greywater Catacombs for Oswin\'s journal.', 'In the Greywater Catacombs the Company finds a lead-bound journal in a steward\'s coffin: Oswin\'s, with its last four pages torn out.', {renown: 3}),
    S('town', 6, 'Have the journal read at Greywater.', 'Night after night in Greywater the journal gives up its story. Oswin swore to keep the Ashgate shut. The four missing pages went to the four corners of the realm.'),
    RK('E', 'Raise the guild to rank E, so the old houses open their doors again.', 'Rank E. The houses of the realm remember the «G»\'s name.'),
    CH('The houses open their doors again. Decide which the guild calls on first.', {
      Bold: {label: 'HOUSE VARROW, THE KING\'S OWN', text: 'The guild calls first on House Varrow in Highmoor, the king\'s own. Varrow is flattered; the others take note.', fx: {rep: ['varrow', 15]}},
      Steady: {label: 'HOUSE ASHCOMBE OF SALTMERE', text: 'The guild calls first on House Ashcombe in Saltmere, who kept Oswin\'s letters. Ashcombe remembers the courtesy.', fx: {rep: ['ashcombe', 15]}},
      Careful: {label: 'NONE YET', text: 'The guild calls on no house yet and keeps its own counsel. The realm notices a guild that cannot be bought.', fx: {renown: 3}}})],
    reward: {gold: 300, renown: 10}, end: 'The Broken Charter is mended, line by line. The «G» has a purpose again.'},
  {id: 'main2', kind: 'main', title: 'II · Salt and Silt', region: 'heartland', gr: 2, after: 'main1', steps: [
    V('gullhaven', 'Follow a rumour of drowned bells to Gullhaven on the coast.', 'In Gullhaven the fishermen say the drowned bells ring under the water at the full moon, and the men who listen do not come home.'),
    C('bell', 'Silence the Drowned Bell Crypt.', 'The Company silences the drowned bell. Beneath it, wrapped in oilcloth, lies the first of Oswin\'s missing pages.', {renown: 5}),
    V('saltmere', 'Bring word of the drowned cult to House Ashcombe in Saltmere.', 'House Ashcombe hears the Company out in Saltmere. The rival guild Blackhorn, they say, has been paid to look the other way.', {rep: ['ashcombe', 20]}),
    MID(S('saltmere', 12, 'Watch the quay at Saltmere for Blackhorn\'s go-between, as House Ashcombe\'s harbour-reeve asks.', 'On the evening tide Blackhorn\'s go-between comes ashore with a cask that sloshes like no wine should. The drowned cult moves its moon-water by sea, and Blackhorn\'s boats carry it.'),
      'quay', SAYS(REEVE, 'Blackhorn\'s man comes in on the evening tide. Sit on the quay a while, and see what he carries.')),
    MID(C('brinecaves', 'Find the bell-ringers\' cache of moon-water in the Brine Caves and pour it out.', 'In the Brine Caves the bell-ringers\' cache stands in rows of tarred casks. The Company stoves them in, and the moon-water runs away into the sea.', {gold: 60}),
      'moonwater', SAYS(REEVE, 'The casks go to the Brine Caves first. The cult keeps its stock there, out of the tide\'s reach.')),
    MID(RD('heartland', 'Watch the coast road for the cult\'s courier and his sealed letter.', (g, roll) => roll < .5
        ? 'On the coast road {hero} runs the cult\'s courier down and takes his sealed letter: the drowned cult pays Blackhorn\'s hired smugglers in the Smugglers\' Run.'
        : 'On the coast road the cult\'s courier slips away into the dunes with his letter, but {hero} saw which way he rode: north, to the Smugglers\' Run.'),
      'courier', SAYS(REEVE, 'A rider with a sealed letter goes up the coast road every week. Somebody ought to stop him.')),
    MID(C('smugrun', 'Clear the Smugglers\' Run of Blackhorn\'s hired smugglers.', 'The hired smugglers give up the Smugglers\' Run, and in their strongbox lies Blackhorn\'s ledger: every cask and every coin, in a clerk\'s neat hand.', {gold: 80, rep: ['ashcombe', 5]}),
      'ledger', SAYS(REEVE, 'Blackhorn hires smugglers out of a cave up the coast. Turn them out, and bring me whatever they write down.')),
    MID(CH('Blackhorn\'s ledger is the guild\'s. Decide what to do with it.', {
      Bold: {label: 'SHAME BLACKHORN ON THE WALL', text: 'The ledger\'s pages go up on the guilds\' wall for every guild to read. The other guilds think the better of the «G» for it.', fx: {guilds: 2}},
      Steady: {label: 'HAND IT TO HOUSE ASHCOMBE', text: 'The ledger goes to House Ashcombe, who will deal with Blackhorn in their own way. Ashcombe is grateful, and Blackhorn will not forget who gave it to them.', fx: {rep: ['ashcombe', 8]}},
      Careful: {label: 'KEEP IT QUIET', text: 'The guild locks the ledger in its strongroom and says nothing. A thing like that can be useful later.', fx: {mood: .02}}}, 'main2:ledger'),
      'ledger', SAYS(REEVE, 'That ledger could sink Blackhorn. What the «G» does with it is the «G»\'s affair.')),
    C('blackwater', 'Break the drowned cult\'s shrine in the Blackwater Sepulchre, where Mother Silt keeps it.', 'Mother Silt is dead, the drowned cult\'s shrine in the Blackwater Sepulchre is broken, and its moon-water drains into the fen.', {cult: -5},
      {kind: 'lair', boss: {name: 'Mother Silt', fam: 'cultist', say: 'The moon-water rises for us, not for you.'}}),
    CH('The drowned cult\'s shrine lies broken. Decide what becomes of its stones.', {
      Bold: {label: 'BREAK THEM TO GRAVEL', text: 'The shrine\'s stones are broken to gravel and thrown in the fen. The Cult loses a holy place.', fx: {cult: -5}},
      Steady: {label: 'GIVE THEM TO SALTMERE\'S TEMPLE', text: 'The stones go to Saltmere\'s temple, to be blessed and set in its wall. Saltmere is grateful.', fx: {regard: ['saltmere', 6]}},
      Careful: {label: 'SEAL THE SEPULCHRE', text: 'The guild seals the Blackwater Sepulchre with the stones inside. The houses think it wise.', fx: {repAll: 4}}})],
    reward: {gold: 600, renown: 25}, end: 'Salt and Silt: the drowned cult is scattered, and one page of four is home.'},
  {id: 'main3', kind: 'main', title: 'III · Under the Mountain', region: 'cinder', gr: 4, after: 'main2', steps: [
    V('cinderhold', 'Go to Cinderhold, where the miners speak of a warm wind rising from below.', 'In Cinderhold the miners will not go below the ninth level. The wind from the deep shafts is warm, they say, and it smells of rain on hot stone.'),
    MID(S('cinderhold', 8, 'Sit with Hask Ember, the old miner, at the shaft-head while the warm wind blows, and hear what he has seen below.', 'Hask Ember talks till the lamps burn down. The warm wind first broke through in the Clinker Galleries, he says, the summer the old seam fell in.'),
      'warmwind', SAYS(HASK, 'Sit with me at the shaft-head when the wind comes up. You\'ll feel it on your face. Then I\'ll tell you where it started.')),
    MID(C('clinker', 'Go down the Clinker Galleries, where the warm wind first broke through, and find where it comes from.', 'Deep in the Clinker Galleries the Company finds a crack no wider than a hand, breathing warm air out of the rock. Hask\'s chalk mark is beside it, twenty years old.', {gold: 80}),
      'clinker', SAYS(HASK, 'The Clinker Galleries. Mind the third crosscut: that\'s where it breathes.')),
    MID(V('ashby', 'Take Hask\'s lump of warm rock to the assayer at Ashby.', 'The assayer at Ashby turns the rock in his tongs. It stays warm in cold water, and he will not keep it in his shop.'),
      'assay', SAYS(HASK, 'Take this to the assayer in Ashby. It hasn\'t cooled since I brought it up, and that was a month ago.')),
    C('emberdeep', 'Go down the Emberdeep Mine.', 'Deep in Emberdeep the rock is warm as skin. One of the Company comes back up quieter than they went down.', {touch: 1}),
    RD('cinder', 'Cross the Cinder Reach with the warm wind at your backs.', 'On the road across the Cinder Reach, {hero} wakes the Company in the night, sure they heard the gate breathe.'),
    MID(V('ashby', 'Answer Ashby\'s pit-reeve, who has seen smoke over the Hall of the Slag Kings.', 'Ashby\'s pit-reeve takes the Company up the spoil heap at dusk. Smoke rises from the Hall of the Slag Kings, where no fire has burned in two hundred years.'),
      'slagsmoke', SAYS(MARRA, 'Come up the spoil heap at dusk and look east. Then tell me I\'m seeing things.')),
    MID(S('cinderhold', 10, 'Help the mine-masters of Cinderhold stop the old shafts the warm wind rises through.', 'The Company and the mine-masters stop three old shafts with timber and clay. By morning the wind has found a fourth, but the town sleeps easier.', {regard: ['cinderhold', 4]}),
      'shafts', SAYS(HASK, 'The masters want the old shafts stopped. It won\'t hold the wind for long, but it\'ll let folk sleep.')),
    MID(RD('cinder', 'Take the old slag road across the Reach and look at the Slag Kings\' gate.', 'On the slag road {hero} lays a hand on the Slag Kings\' gate. The iron is warm, and somewhere behind it something is hammering.'),
      'slaggate', SAYS(MARRA, 'The old slag road runs right to their gate. Nobody\'s walked it since my grandmother\'s day.')),
    C('slagkings', 'Clear the Hall of the Slag Kings for the second page.', 'In the Hall of the Slag Kings the second page waits on an anvil that has not cooled in two hundred years.', {renown: 10}),
    EPS('ninth', 'Go down past the ninth level with Hask Ember, the old miner, and see what is growing in the warm rock.', 'Below the ninth level the Company sees it with its own eyes: the Hollow, growing in rock as warm as skin.', {renown: 8}),
    CH('The second page is the guild\'s. Decide who keeps it while the Hollow grows.', {
      Bold: {label: 'THE COMPANY CARRIES IT', text: 'The Company carries the second page with it, wrapped in oilcloth. The realm hears the guild does not hide from what it found.', fx: {renown: 6}},
      Steady: {label: 'THE HALL\'S STRONGROOM', text: 'The second page goes into the hall\'s strongroom, under lock and guard. The Company sleeps easier.', fx: {mood: .05}},
      Careful: {label: 'CINDERHOLD\'S MINE-MASTERS', text: 'The mine-masters of Cinderhold keep the second page in their vault, and are honoured to be asked.', fx: {regard: ['cinderhold', 8]}}})],
    reward: {gold: 1000, renown: 40}, end: 'Under the Mountain: the Hollow is growing, and the guild knows it now.'},
  {id: 'main4', kind: 'main', title: 'IV · The Withered Court', region: 'gloamfen', gr: 5, after: 'main3', steps: [
    V('reedmarsh', 'Go to Reedmarsh, where the stilt-folk keep the old court\'s records.', 'The stilt-folk of Reedmarsh keep a tally of the old court in knotted cords. One knot is for Oswin, and it is black.'),
    C('mirefane', 'Find the way to the court through the Mire Fane.', 'Beyond the Mire Fane a causeway of white stone runs west, overgrown and unbroken.'),
    MID(S('reedmarsh', 8, 'Sit with Old Teasel, the stilt-folk\'s cord-keeper, while she unknots the old court\'s tally.', 'Knot by knot Old Teasel reads the tally aloud. The court\'s last clerks fled to the Sunken Priory with its books, the cords say, and never came out.'),
      'cords', SAYS(TEASEL, 'Sit by me while I unpick it. A tally this old tells its story slowly, and only once.')),
    MID(C('priory', 'Go down into the Sunken Priory and bring back what the court\'s clerks wrote.', 'In the Sunken Priory the clerks\' books have rotted to pulp, but one roll in a lead case is whole: the court\'s own account of the white causeway.', {gold: 100}),
      'priory', SAYS(TEASEL, 'The clerks went into the Priory with their books and never came out. What they wrote may still be down there.')),
    MID(RD('gloamfen', 'Pole a flat-boat to the edge of the drowned wood and find where the white causeway begins.', g => KEPT(g)
        ? 'Fen smugglers who once ran casks for Blackhorn hear the «G» keeps his ledger, and pole the Company to the causeway\'s first white stone for nothing, very politely. {hero} finds it under a hand\'s depth of black water.'
        : 'At the edge of the drowned wood {hero} finds the causeway\'s first white stone, under a hand\'s depth of black water.', g => KEPT(g) ? {gold: 40} : null),
      'causeway', SAYS(TEASEL, 'The causeway starts where the alders stand in the water. Pole a flat-boat out there, and look down.')),
    MID(CH('Old Teasel asks what the guild would have done with Oswin\'s black knot in the tally.', {
      Bold: {label: 'CUT THE BLACK KNOT', text: 'The black knot is cut from the cords and burned on the landing. The stilt-folk say the court will remember that too.', fx: {cult: -3}},
      Steady: {label: 'LEAVE THE CORDS AS THEY ARE', text: 'The cords are left as they are, the black knot with them. The stilt-folk think it right that the tally tells the truth.', fx: {regard: ['reedmarsh', 5]}},
      Careful: {label: 'COPY THE TALLY FOR THE HALL', text: 'The guild\'s clerk copies the whole tally, knot by knot, for the hall\'s archive. The Company is the steadier for knowing it.', fx: {mood: .03}}}, 'main4:knot'),
      'knot', SAYS(TEASEL, 'That black knot is your founder\'s. It is not mine to cut, nor to keep. Tell me.')),
    EPS('causeway', 'Walk the white causeway west to the one who knows the truth of the court.', 'At the end of the white causeway Sorrel, a Wealdkin exile, tells the truth: the Ashen Court was once a Wealdkin court, withered by Oswin\'s pact.', {renown: 10}),
    C('ashencourt', 'Read the third page in the Ashen Court.', 'In the Ashen Court the third page tells the truth: Oswin never sealed the gate. He made a pact with what lies beneath it.', {renown: 15}),
    CH('Decide what the guild does with Oswin\'s pact.', {
      Bold: {label: 'BREAK THE PACT BY FORCE', text: 'The Steward decides for the guild: the pact will be broken by force. The Cult loses its master\'s favour, and the houses mutter at the guild\'s pride.', fx: {cult: -15, repAll: -5}},
      Steady: {label: 'KEEP THE PACT SECRET', text: 'The Steward decides for the guild: the pact stays secret until the gate can be faced. Nothing changes, yet.', fx: {renown: 10}},
      Careful: {label: 'RENEW THE PACT', text: 'The Steward decides for the guild: the pact will be renewed and the seal made fast. The houses are relieved; the Cult is not.', fx: {cult: -8, repAll: 8}}})],
    reward: {gold: 1600, renown: 60}, end: 'The Withered Court: the founder\'s secret is the guild\'s now.'},
  {id: 'main5', kind: 'main', title: 'V · Ashgate', region: 'frostspine', gr: 7, after: 'main4', steps: [
    MID(V('hrimgard', 'Go to Hrimgard, where the skalds keep the oldest songs of the Frostspine, and ask which of them sings of Oswin.', 'In Hrimgard\'s long hall an old skald sings of a southern lord who climbed past Wolfsgate with a black blade, and came down without it.'),
      'skald', SAYS(SKALD, 'There is a song of your Oswin. Few want to hear it. Come to the long hall and I will sing it.')),
    MID(S('coldwater', 10, 'Wait out the snow in Coldwater with the pass-wardens and learn the old way up to Oswin\'s Tomb.', 'The pass-wardens of Coldwater draw the old way up in the hearth-ash: past Wolfsgate, along the ridge, to a door cut in the ice. Up there, they say, ash lies on the snow under a clear sky.', {regard: ['coldwater', 4]}),
      'passway', SAYS(WARDEN, 'Nobody goes up in this. Sit by our fire till it clears, and I\'ll show you the way.')),
    MID(C('wolfsgate', 'Clear Wolfsgate, the old toll-fort on the high pass, so the way to the tomb is open.', 'Wolfsgate is the guild\'s. From its broken tower the Company sees the ridge road, and a grey stain on the snow beyond it where the ash has fallen.', {gold: 150}),
      'wolfsgate', SAYS(WARDEN, 'Whatever holds Wolfsgate holds the pass. Clear it, or you\'ll never see the ridge.')),
    MID(RD('frostspine', 'Climb the ridge road towards Oswin\'s Tomb, through ash on the snow.', 'On the ridge road {hero} brushes the snow from a cairn and finds a quill cut in the stone, the «G»\'s own mark, two hundred years old.'),
      'ridge', SAYS(SKALD, 'The song says he left his mark on the ridge, so that whoever came after would know the way. Go and find it.')),
    C('oswin', 'Open Oswin\'s Tomb and recover Kingsbane.', 'Oswin\'s Tomb gives up Kingsbane, the blade he carried to the gate, and the last line of his journal: forgive me.', {renown: 20}),
    C('frostvault', 'Take the fourth page from the Frost Vault.', 'The fourth page lies frozen into the floor of the Frost Vault. With it the journal is whole, and so is the way to the Ash King.', {renown: 20}),
    AL(3, 'Win three rival guilds round to stand with the «G» at the Ashgate.', 'Three rival guilds swear to stand with the «G» when it goes down to the Ashgate.'),
    EPS('ashgate', 'March with the allied guilds over the high pass by Wolfsgate to the Ashgate.', 'The allied guilds hold the Ashgate\'s door, and the way down to the Ash King lies open.', {renown: 15}),
    C('ash', 'The Crypt of Ash: the Deathmark battle against the Ash King.', 'The Ash King falls in the Crypt of Ash. The Ashgate is shut, and this time no pact holds it.', {renown: 50, cult: -30}),
    CH('The Ash King is dead. Decide what becomes of Kingsbane.', {
      Bold: {label: 'THE GUILD KEEPS IT', text: 'Kingsbane stays with the «G», and the realm knows it. Every guild wants to see it.', fx: {renown: 15}},
      Steady: {label: 'IT HANGS IN THE HALL', text: 'Kingsbane hangs over the great hall\'s hearth. The Company drinks under it.', fx: {mood: .1}},
      Careful: {label: 'BURY IT WITH OSWIN', text: 'Kingsbane goes back into Oswin\'s Tomb, with him. The houses call it the right thing.', fx: {repAll: 10}}})],
    reward: {gold: 5000, renown: 200, mainDone: 1}, end: 'Ashgate. The story of the «G»\'s oath is told. The Unending begins.'},

  // ---------------------------------------------------------------- the regions, two each
  {id: 'v_millers', kind: 'region', title: 'The Miller\'s Ghost', region: 'vellmarch', gr: 1, steps: [
    V('millbrook', 'Millbrook\'s miller swears the barrow behind his mill walks at night. Go and hear him out.', 'The miller of Millbrook shows the Company the footprints: bare, cold, and going into the barrow, never out.'),
    C('millers', 'Take Millbrook\'s wise woman into Miller\'s Barrow to bless what lies there.', 'Miller\'s Barrow is quiet. Under the mound the Company finds the miller\'s grandfather, who was never buried there, and Mother Hesk blesses him.', null,
      {kind: 'escort', npc: {name: 'Mother Hesk', role: 'Millbrook\'s wise woman', look: 'tf_elder', home: 'millbrook', does: 'bless'}}),
    S('millbrook', 3, 'Bring the bones back to Millbrook for burial.', 'Millbrook buries the miller\'s grandfather properly. The whole village turns out, and the guild is thanked by name.', {regard: ['millbrook', 10]})],
    reward: {gold: 80, renown: 3}, end: 'The Miller\'s Ghost walks no more.'},
  {id: 'v_roots', kind: 'region', title: 'Roots in the Crypt', region: 'vellmarch', gr: 1, steps: [
    RD('vellmarch', 'Ask on the Vellmarch roads about the woodcutters who went missing near Hollow Oak.', 'A woodcutter on the road tells {hero} the old oak has roots that move, and that his brother went to look.'),
    C('hollowoak', 'Find the woodcutter\'s brother in the Hollow Oak Tomb.', 'In the Hollow Oak Tomb the roots have grown through the coffins. The brother is alive, just: the Company cut him out of them.', null,
      {kind: 'rescue', npc: {name: 'Tam Hollis', role: 'the woodcutter\'s brother', home: 'town', cell: 'roots'}}),
    V('town', 'Bring the woodcutter\'s brother home to Greywater.', 'The woodcutter\'s brother walks into Greywater on his own feet. His family will not hear of the guild paying for anything for a month.', {regard: ['town', 8]})],
    reward: {gold: 100, renown: 4}, end: 'Roots in the Crypt: the woods of Vellmarch are a little safer.'},
  {id: 'h_kingsroad', kind: 'region', title: 'The Kingsroad Toll', region: 'heartland', gr: 2, steps: [
    V('thornby', 'Thornby\'s carters say the dead are taking a toll on the Kingsroad. Hear them out.', 'In Thornby the carters show the Company a cart with its horses gone and its driver\'s coins laid in a neat row on the seat.'),
    C('kingsroad', 'Put down the Toll-Taker in the Kingsroad Catacomb.', 'The Kingsroad Catacomb is cleared. Its toll-taker was a dead man still collecting for a king two hundred years gone.', null,
      {kind: 'lair', boss: {name: 'The Toll-Taker', fam: 'undead', say: 'A coin for the king. Every one of you.'}}),
    V('highmoor', 'Report to House Varrow in Highmoor.', 'House Varrow pays the guild for the Kingsroad and asks to be remembered to it.', {rep: ['varrow', 20]})],
    reward: {gold: 250, renown: 8}, end: 'The Kingsroad Toll is paid in full.'},
  {id: 'h_under', kind: 'region', title: 'Under Highmoor', region: 'heartland', gr: 4, steps: [
    V('highmoor', 'Highmoor\'s cellars are flooding with something that is not water. Go to the capital.', 'In Highmoor the city watch shows the Company a cellar where the floor breathes.'),
    C('highvault', 'Clear the Highmoor Undervault.', 'The Highmoor Undervault is cleared. The breathing stops.'),
    S('highmoor', 4, 'Stay in Highmoor while the city counts its debts.', 'Highmoor\'s council thanks the guild in the square, at length.', {renown: 6})],
    reward: {gold: 500, renown: 12}, end: 'The capital sleeps easier.'},
  {id: 'f_debt', kind: 'region', title: 'The Stilt-Folk\'s Debt', region: 'gloamfen', gr: 3, steps: [
    V('reedmarsh', 'The stilt-folk of Reedmarsh have a debt to settle with the dead. Go and ask.', 'The elders of Reedmarsh owe a debt to their drowned, they say, and the drowned have come to collect.'),
    C('reedcrypt', 'Clear the Reedmarsh Crypt.', 'The Reedmarsh Crypt is quiet. The drowned are paid in the only coin they took.'),
    RD('gloamfen', 'Take the stilt-folk\'s thanks out along the fen roads.', 'On the fen road a stilt-folk boatman ferries the Company for nothing and will not say why. {hero} thinks they know.')],
    reward: {gold: 300, renown: 8}, end: 'The stilt-folk\'s debt is settled.'},
  {id: 'f_bells', kind: 'region', title: 'The Quiet Bells', region: 'gloamfen', gr: 5, steps: [
    V('fenwick', 'Fenwick has not heard its church bells in a month, though they still swing. Go and see.', 'In Fenwick the bells swing on their ropes and make no sound at all.'),
    C('quietbells', 'Take Fenwick\'s priest into the Quiet Bells to bless the silent bell.', 'In the Quiet Bells the Company finds every sound the town has lost, kept in jars; Father Anselm blesses the great bell, and the jars crack open.', null,
      {kind: 'escort', npc: {name: 'Father Anselm', role: 'the priest of Fenwick', home: 'fenwick', does: 'bless'}}),
    V('reedmarsh', 'Carry word of the bells to Reedmarsh.', 'Reedmarsh hears Fenwick\'s bells ring out across the fen for the first time in a month.', {regard: ['reedmarsh', 6]})],
    reward: {gold: 650, renown: 14}, end: 'The bells of Fenwick ring again.'},
  {id: 'c_shift', kind: 'region', title: 'Ashby\'s Lost Shift', region: 'cinder', gr: 4, steps: [
    V('ashby', 'A whole shift of Ashby\'s miners went into the Cinderfield and did not come out. Go to Ashby.', 'The women of Ashby show the Company the tally board: twelve names, chalked in, never chalked out.'),
    C('cinderfield', 'Find the lost shift in the Cinderfield Mausoleum.', 'In the Cinderfield Mausoleum the Company finds the lost shift, alive behind a fall of rock, singing to keep their spirits up, and digs them out.', null,
      {kind: 'rescue', npc: {name: 'Ada Kettle', role: 'foreman of the lost shift', home: 'ashby', cell: 'rockfall'}}),
    V('cinderhold', 'Report the rescue in Cinderhold.', 'Cinderhold\'s mine-masters pay the guild in gold and in the promise of a free forge.', {gold: 200})],
    reward: {gold: 500, renown: 12}, end: 'Ashby\'s lost shift comes home.'},
  {id: 'c_pyre', kind: 'region', title: 'The Black Pyre', region: 'cinder', gr: 7, steps: [
    RD('cinder', 'Follow the black smoke on the Cinder Reach roads.', 'On the road across the Reach, {hero} sees the smoke of the Black Pyre standing straight up into still air.'),
    C('blackpyre', 'Put out the Black Pyre.', 'The Black Pyre is out. Its ash is still warm, and in it is a crown.'),
    V('cinderhold', 'Bring the ash-crown to Cinderhold.', 'Cinderhold\'s smiths melt the ash-crown down in front of the whole town.', {renown: 10})],
    reward: {gold: 1500, renown: 30}, end: 'The Black Pyre burns no more.'},
  {id: 's_rime', kind: 'region', title: 'The Barrow-Kings of Rimehold', region: 'frostspine', gr: 6, steps: [
    V('coldwater', 'Coldwater\'s herders say the barrow-kings ride on stormy nights. Go up to Coldwater.', 'In Coldwater the herders count their goats every morning, and every stormy morning there are fewer.'),
    C('rimehold', 'Lay the barrow-king Hrothgar to rest in the Rimehold Barrows.', 'Hrothgar falls, and the barrow-kings of Rimehold lie down again under the snow.', null,
      {kind: 'lair', boss: {name: 'Hrothgar the Barrow-King', fam: 'undead', say: 'My hall. My snow. My dead.'}}),
    V('hrimgard', 'Carry the news to Hrimgard.', 'Hrimgard\'s jarl drinks to the guild from a horn as long as a sword.', {rep: ['morrandt', 15]})],
    reward: {gold: 1000, renown: 20}, end: 'Rimehold\'s barrow-kings are at rest.'},
  {id: 's_veil', kind: 'region', title: 'Beyond the White Veil', region: 'frostspine', gr: 7, steps: [
    V('hrimgard', 'Hrimgard\'s skalds sing of a hall beyond the White Veil. Go to Hrimgard.', 'Hrimgard\'s oldest skald sings the Company the way through the White Veil, verse by verse.'),
    C('whiteveil', 'Take the old skald through the White Veil to sing the hall open.', 'Beyond the White Veil the Company finds the hall from the song; Old Sigrun sings the last verse at its door, and the song was true.', null,
      {kind: 'escort', npc: {name: 'Old Sigrun', role: 'Hrimgard\'s oldest skald', look: 'tf_elder', home: 'hrimgard', does: 'sing'}}),
    RD('frostspine', 'Come down from the heights.', 'On the long road down from the Frostspine, {hero} hums the skald\'s song and the others take it up.', {mood: .1})],
    reward: {gold: 1500, renown: 30}, end: 'The song of the White Veil has a new verse, about the guild.'},

  // ---------------------------------------------------------------- the noble houses
  {id: 'house_varrow', kind: 'house', title: 'A Varrow Wedding', region: 'heartland', gr: 3, steps: [
    V('highmoor', 'House Varrow asks the guild to guard a wedding in Highmoor.', 'House Varrow\'s steward shows the Company the guest list, and the three names on it nobody invited.'),
    C('barrowdown', 'Clear the Barrow Downs, where the uninvited guests are hiding.', 'On the Barrow Downs the uninvited guests are found, and they will not be coming to the wedding.'),
    S('highmoor', 4, 'Stand guard at the wedding.', 'The Varrow wedding goes off without a single knife drawn. The bride dances with {hero}.', {rep: ['varrow', 40]})],
    reward: {gold: 400, renown: 8}, end: 'House Varrow will not forget the wedding.'},
  {id: 'house_ashcombe', kind: 'house', title: 'Saint Orra\'s Bones', region: 'heartland', gr: 4, steps: [
    V('saltmere', 'House Ashcombe in Saltmere wants a saint\'s relic brought home.', 'House Ashcombe\'s lady shows the Company an empty reliquary and a map with a cross on it.'),
    C('orra', 'Recover Saint Orra\'s bones from the grave-robbers in her Reliquary.', 'Saint Orra\'s bones are recovered from the grave-robbers\' cache in her Reliquary, wrapped in her own banner.', null,
      {kind: 'relic', relic: {name: 'the bones of Saint Orra', owner: {house: 'ashcombe'}}, thieves: 'Grave-robbers in the Cult\'s pay'}),
    RD('heartland', 'Carry the bones back by road.', 'On the road the pilgrims gather behind the Company in a long line, singing. {hero} carries the reliquary the whole way.', {rep: ['ashcombe', 40]})],
    reward: {gold: 600, renown: 10}, end: 'Saint Orra is home in Saltmere.'},
  {id: 'house_morrandt', kind: 'house', title: 'The Tallow-gold Debt', region: 'frostspine', gr: 6, steps: [
    V('hrimgard', 'House Morrandt\'s factor in Hrimgard has a debt to collect from the dead.', 'Morrandt\'s factor shows the Company a ledger two centuries old, and one entry still unpaid.'),
    C('tallow', 'Collect the debt from the Tallow-gold Vaults.', 'The Tallow-gold Vaults pay their debt in full, in gold that is still warm.'),
    W(2, 'Wait while House Morrandt counts it.', 'House Morrandt counts the tallow-gold twice and pays the guild its share.', {rep: ['morrandt', 40]})],
    reward: {gold: 1200, renown: 15}, end: 'The Tallow-gold debt is paid.'},

  // ---------------------------------------------------------------- the Cult, a rival, the Company's own
  {id: 'cult_preacher', kind: 'cult', title: 'The Ash Preacher', region: null, gr: 4, when: g => ((g.realm.cult || {}).threat || 0) >= (crusadeOn(g) ? CRUSADE.preacher : 50) || ((((g.realm.cult || {}).fund) || {}).days || 0) >= CRUSADE.preacherDays || heraldsDown(g) >= 3,      /* (or after a fortnight of crusade in all, whatever the meter reads: the spies find him; the user, 21 Nov; or once the Cult's three Heralds are fallen, sim/ashcult.js, iq-m5-346) */ steps: [
    V('town', 'The Ash Preacher has been seen in Greywater\'s lanes. Go and find out where he sleeps.', 'In Greywater a beggar points the Company to a door in the lanes with ash on its step.'),
    RD(null, 'Follow the preacher\'s trail out of town.', 'On the road {hero} finds the preacher\'s trail: ash handprints on every milestone, pointing east.'),
    C('sixthdawn', 'Corner the Ash Preacher in the Sixth Dawn Sepulchre.', 'The Ash Preacher is cornered in the Sixth Dawn Sepulchre and preaches no more.', {cult: -15},
      {kind: 'lair', boss: {name: 'The Ash Preacher', fam: 'cultist', say: 'Burn with me, and be clean.'}})],
    reward: {gold: 700, renown: 15}, end: 'The Ash Preacher is silenced.'},
  {id: 'rival_feud', kind: 'rival', title: 'A Feud', region: null, gr: 3, when: g => ((g.realm.rivals || {}).list || []).some(q => q.alive && (q.stand || 0) <= -30), steps: [
    RD(null, 'A rival guild has sworn to break the «G». Watch the roads.', 'On the road heroes of {rival} are waiting. Words are said that cannot be taken back.'),
    C('lowkings', 'Beat {rival} to the Low Kings\' Rest.', 'The Company clears the Low Kings\' Rest a day before {rival} arrives to find it empty.', {stand: -10, renown: 8}),
    AL(1, 'Win one rival guild\'s friendship, to show the realm the «G» is not alone.', 'Another guild stands with the «G», and {rival} finds itself short of friends.')],
    reward: {gold: 500, renown: 15}, end: 'The feud is settled, for now.'},
  {id: 'own_touched', kind: 'personal', title: 'The Touched One', region: 'cinder', gr: 5, when: g => !!(g.arcs && g.arcs.touched && g.heroes[g.arcs.touched]), steps: [
    W(3, '{touched} has been strange since Emberdeep. Watch them.', '{touched} talks in their sleep in a language nobody knows.'),
    C('hollowmere', 'Take {touched} down Hollowmere Deep, where the Hollow is close to the surface.', 'In Hollowmere Deep {touched} walks straight to a wall, puts a hand on it, and the wall opens.'),
    V('reedmarsh', 'Have {touched} seen by the stilt-folk\'s wise women in Reedmarsh.', 'The wise women of Reedmarsh look at {touched} for a long time and say it is a gift, of sorts.', {heroMood: .15})],
    reward: {gold: 800, renown: 15}, end: '{touched} carries the Hollow\'s mark, and with it a sense for where the dungeons grow.'},
  {id: 'own_debts', kind: 'personal', title: 'Old Debts', region: 'heartland', gr: 2, when: g => !!heroWith(g, ['greedy', 'proud', 'lucky']), steps: [
    V('saltmere', '{own} owes money to the wrong people in Saltmere. Go and settle it.', 'In Saltmere a moneylender with gold teeth reads out what {own} owes, with interest, and laughs.'),
    S('saltmere', 3, 'Settle {own}\'s debt.', 'The debt is settled, partly in coin and partly in a favour {own} will not talk about.', {gold: -50, heroMood: .1})],
    reward: {renown: 3}, end: '{own} is out of debt, and swears never again.'}
];
const ARC = Object.fromEntries(ARCS.map(a => [a.id, a]));
export const arcById = id => ARC[id];
function heroWith(g, traits){ const C0 = ((g.company || {}).members || []).filter(n => g.heroes[n]); return C0.find(n => (g.heroes[n].traits || []).some(t => traits.includes(t))) || null; }

/* ---------------------------------------------------------------- state */
export function fixArcs(g){ const A = g.arcs || (g.arcs = {}); for (const [k, v] of Object.entries({on: {}, done: {}, choices: {}, lastStart: -9, touched: null})) if (A[k] === undefined) A[k] = v; return A; }
const feed = (g, text, o) => { const R = g.realm; if (!R) return; R.feed.push(Object.assign({day: dayNo(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
const coLevel = g => { const M = ((g.company || {}).members || []).filter(n => g.heroes[n]); return M.length ? M.reduce((a, n) => a + (g.heroes[n].lv || 1), 0) / M.length : 1; };
/* does the Steward follow this tale: the player's word in the quest log first (sim/questlog.js: taken up, or set aside;
   the main story is never set aside), else the Charter's temperament */
/* (the quest rework, iq-m5-111: the Charter's QUESTS switch in place of the temperament: all that suits the Company or
   only paid work, every tale; none, the story only, the rest the player's to take up) */
const takes = (g, a) => { const Q = g.qlog, k = 'arc:' + a.id; if (Q && Q.drop && Q.drop[k] && a.kind !== 'main') return false; if (Q && Q.acc && Q.acc[k]) return true;
  const m = (g.charter || {}).quests || 'all'; return a.kind === 'main' || m !== 'none'; };
/* the story's pace (the user, 3 Nov: "no need to push the story too fast if possible. however the algo decides that"):
   the Steward takes a tale's next step only after a few days on its last one (the story a little longer apart than the
   side tales), so contracts, town work and rest come between; at once when the player pursues it, when the Company
   stands where it wants it, or when the Company has outgrown the tale's grade (then it is finished). The opening of each
   act is unchanged (by the Company's level) */
export const STORY_PACE = {first: 1, gap: 3, side: 2};
export function storyPaced(g, id, here){ const a = ARC[id], st = fixArcs(g).on[id]; if (!a || !st) return false;
  if (g.qlog && g.qlog.track === 'arc:' + id) return true;      // (the pursued quest: sim/questlog.js keeps it as track)
  const s = a.steps[st.step]; if (s && here && s.place === here) return true;
  if (coLevel(g) > GRADES[a.gr].lv[1] && !s.mid) return true;      // (a step in between keeps the story's pace however far the Company has outgrown the act: iq-m5-328)
  return dayNo(g) - st.since >= (st.step === 0 ? STORY_PACE.first : a.kind === 'main' ? STORY_PACE.gap : STORY_PACE.side); }
/* when the Steward will next move a tale on (a day number), for the card's line */
export function storyWhen(g, id){ const a = ARC[id], st = fixArcs(g).on[id]; if (!a || !st) return null; return st.since + (st.step === 0 ? STORY_PACE.first : a.kind === 'main' ? STORY_PACE.gap : STORY_PACE.side); }
export const arcTaken = takes;
/* fill a line's names: the arc's own hero, the touched one, a rival */
function words(g, a, st, text, extra){ const M = ((g.company || {}).members || []).filter(n => g.heroes[n]), v = Object.assign({touched: g.arcs.touched || 'one of the Company', own: (st && st.own) || 'one of the Company', rival: (st && st.rival) || 'a rival guild', hero: M[0] || 'one of the Company'}, extra || {});
  return String(text).replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m); }

/* a tale of the Company's own (kind personal) is its hero's: while they are not in the Company (swapped out, iq-m5-093) or
   not yet with it (on the way back)
   it waits for them, and nothing of it is done without them. Returns their name, or null */
export function ownAway(g, id){ const a = ARC[id]; if (!a || a.kind !== 'personal') return null; const A = fixArcs(g), st = A.on[id] || {}, n = id === 'own_touched' ? A.touched : st.own;
  if (!n || !g.heroes[n]) return null; if (!((g.company || {}).members || []).includes(n)) return n;
  const T = g.realm && g.realm.trip, out = T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall');      // (a member still on the way to the Company: not there yet)
  return out && !(T.party || []).includes(n) && !(T.carry || []).includes(n) ? n : null; }
export const ownWaitWords = n => `It waits for ${n} to be back with the Company: the tale is theirs.`;
/* the step an active arc is on */
export const stepOf = (g, id) => { const st = fixArcs(g).on[id], a = ARC[id]; return st && a ? a.steps[st.step] : null; };
function start(g, a, r){
  const A = fixArcs(g), st = {step: 0, since: dayNo(g), hours: 0};
  if (a.id === 'own_debts') st.own = heroWith(g, ['greedy', 'proud', 'lucky']);
  if (a.id === 'rival_feud'){ const q = ((g.realm.rivals || {}).list || []).filter(x => x.alive && (x.stand || 0) <= -30).sort((x, y) => (x.stand || 0) - (y.stand || 0))[0]; if (q){ st.rival = q.name; st.rivalId = q.id; } }
  A.on[a.id] = st; A.lastStart = dayNo(g); st.beats = [{h: hourNow(g), text: `Word comes to the guild. ${words(g, a, st, a.steps[0].text)}`}];
  feed(g, a.kind === 'main' ? `The story goes on: ${a.title}. ${words(g, a, st, a.steps[0].text)}` : `A new tale for the quest book: "${a.title}". ${words(g, a, st, a.steps[0].text)}`, {good: true, quest: a.id});
  begin(g, a);
}
/* a step that settles itself as soon as it comes up (a rank already held, a choice) */
function begin(g, a){ const s = stepOf(g, a.id); if (!s) return;
  if (s.k === 'clear' && s.qd) openQD(g, 'arc:' + a.id, Object.assign({site: s.site, title: a.title}, s.qd));      // the quest's own dungeon (sim/questdungeons.js)
  if (s.k === 'epic'){ const st = fixArcs(g).on[a.id]; if (st) st.epic = s.epic; if ((((g.realm.epics || {}).done) || {})[s.epic]) advance(g, a.id); return; }      // (a story epic, iq-m5-219: sim/epic.js offers it while st.epic is set)
  if (s.k === 'rank' && rankIndex(g.realm.rank) >= rankIndex(s.rank)) advance(g, a.id);
  else if (s.k === 'choice'){ const A = fixArcs(g), t = (g.charter || {}).temperament || 'Steady';      // a turning point: the player's on a decision card (iq-m5-111), the Charter's call by default
    A.ask = {id: a.id, at: hourNow(g), def: s.by[t] ? t : 'Steady'}; feed(g, `A turning point in "${a.title}": ${words(g, a, A.on[a.id], s.text)} Answer it on its card, or the Steward decides by the Charter.`, {quest: a.id}); } }
const hourNow = g => (g.realm && g.realm.lastHour != null) ? g.realm.lastHour : Math.floor((g.clock || 0)/75);
/* the turning point answered: by the player, or by the Steward after FORK_TUNE.hours (time stands still while its card is
   up, so that is only while the player is away). key: Bold, Steady or Careful (the three ways). Returns the words */
export function answerArc(g, key, by){
  const A = fixArcs(g), Q = A.ask; if (!Q) return null; const a = ARC[Q.id], s = stepOf(g, Q.id); A.ask = null; if (!a || !s || s.k !== 'choice') return null;
  const ch = s.by[key] || s.by[Q.def] || s.by.Steady; A.choices[s.key || a.id] = key in s.by ? key : Q.def;
  const text = by === 'steward' ? ch.text : ch.text.replace(/^The Steward decides for the guild: /, 'You decide for the guild: ');
  noteRecent(g, {k: 'fork', key: 'fork:arc:' + a.id + ':' + (s.key || ''), title: a.title, text: words(g, a, A.on[a.id], s.text), ans: (ch.label || key).toUpperCase(), by: by === 'steward' ? 'steward' : 'you', no: false, ref: {arc: a.id}});      /* RECENT (iq-m5-334z): a choice made is kept to read; it cannot be made again */
  feed(g, text, {quest: a.id}); applyFx(g, ch.fx, a, A.on[a.id]); noteBeat(g, a.id, text); advance(g, a.id, true); return ch.label || key; }
export function arcAskHour(g){ const A = fixArcs(g); if (A.ask && hourNow(g) >= A.ask.at + 4) answerArc(g, A.ask.def, 'steward'); }
export const arcAsk = g => { const A = fixArcs(g), Q = A.ask; if (!Q || !ARC[Q.id]) return null; const s = stepOf(g, Q.id); if (!s || s.k !== 'choice') return null;
  return {id: Q.id, title: ARC[Q.id].title, text: words(g, ARC[Q.id], A.on[Q.id], s.text), def: Q.def, opts: ['Bold', 'Steady', 'Careful'].filter(k => s.by[k]).map(k => ({key: k, label: s.by[k].label || k.toUpperCase(), text: s.by[k].text.replace(/^The Steward decides for the guild: /, '')}))}; };
/* THE STORY SO FAR on a tale's card: what happened, with its day (never a count) */
function noteBeat(g, id, text){ const st = fixArcs(g).on[id]; if (!st) return; const B = st.beats || (st.beats = []); B.push({h: hourNow(g), text}); if (B.length > 10) B.splice(1, 1); }
export const arcBeats = (g, id) => ((fixArcs(g).on[id] || {}).beats || []);
function applyFx(g, fx, a, st, hero){
  if (!fx) return; const R = g.realm, A = fixArcs(g), mul = 1 + Math.max(0, rankIndex(R.rank))*.25;
  if (fx.gold) move(g, Math.max(-g.gold, Math.round(fx.gold*(fx.gold > 0 ? mul : 1))), 'quests', 'other');
  if (fx.renown) R.renown = (R.renown || 0) + fx.renown;
  if (fx.rep) addRep(g, fx.rep[0], fx.rep[1], 'quest');
  if (fx.repAll) for (const k of Object.keys(HOUSES)) addRep(g, k, fx.repAll, 'quest');
  if (fx.cult) shiftThreat(g, fx.cult, 'quest');
  if (fx.regard && g.life && g.life.places){ const rec = g.life.places[fx.regard[0]]; if (rec) addRegard(rec, fx.regard[1]); }
  if (fx.mood) for (const n of ((g.company || {}).members || [])) if (g.heroes[n]) g.heroes[n].mood = Math.min(1, (g.heroes[n].mood || 0) + fx.mood);
  if (fx.heroMood){ const n = (st && st.own) || A.touched; if (n && g.heroes[n]) g.heroes[n].mood = Math.min(1, (g.heroes[n].mood || 0) + fx.heroMood); }
  if (fx.guilds) for (const q of ((R.rivals || {}).list || [])) if (q.alive && (q.stand || 0) > -30) touchRival(g, q, fx.guilds, 'story', 'Read Blackhorn\'s ledger on the wall.');      // (the other guilds a little warmer: Act II's ledger shown, iq-m5-328)
  if (fx.stand && st && st.rivalId){ const q = ((R.rivals || {}).list || []).find(x => x.id === st.rivalId); if (q) touchRival(g, q, fx.stand, 'story', 'Crossed the «G» in a feud.'); }
  if (fx.touch){ const M = ((g.company || {}).members || []).filter(n => g.heroes[n]); if (M.length && !A.touched){ const r = rng(hashSeed('touched', g.realm.seed)); A.touched = M[Math.floor(r()*M.length)]; } }
  if (fx.mainDone){ A.mainDone = dayNo(g); riteAt(g); }
}
/* the rite at the Ashgate (the Ascended rare skills, sim/skills.js): the Company that shut the gate takes it there; any
   hero who later stands with the Company in a won fight at the Crypt of Ash takes it too */
function riteAt(g){
  const got = [];
  for (const n of ((g.company || {}).members || [])){ const h = g.heroes[n]; if (!h) continue; h.rare = h.rare || {}; if (!h.rare.rite){ h.rare.rite = dayNo(g); got.push(n); } }
  if (got.length) feed(g, `At the shut Ashgate, ${got.length > 1 ? got.slice(0, -1).join(', ') + ' and ' + got[got.length - 1] : got[0]} take${got.length > 1 ? '' : 's'} the old rite of the Ascended. At the height of their craft, the rarest skills will open to them.`, {good: true});
}
/* move an arc on a step; told already when quiet */
function advance(g, id, quiet, extra){
  const A = fixArcs(g), st = A.on[id], a = ARC[id]; if (!st || !a) return; const s = a.steps[st.step];
  const roll = rng(hashSeed('arcstep', g.realm.seed, id, st.step))(), done = typeof s.done === 'function' ? s.done(g, roll) : s.done, sfx = typeof s.fx === 'function' ? s.fx(g, roll) : s.fx;      // (a step in between may read the save: iq-m5-328)
  if (!quiet && done){ const t = words(g, a, st, done, extra); feed(g, t, {good: true, quest: id}); noteBeat(g, id, t); }
  if (!quiet || s.k !== 'choice') applyFx(g, sfx, a, st);
  st.step++; st.since = dayNo(g); st.hours = 0; delete st.epic;
  if (st.step >= a.steps.length){ delete A.on[id]; A.done[id] = dayNo(g); applyFx(g, a.reward, a, st); feed(g, `Quest done: "${a.title}". ${words(g, a, st, a.end)}`, {good: true, quest: id}); return; }
  begin(g, a);
}

/* ---------------------------------------------------------------- the day: new arcs, ranks, allies, waiting */
export function arcDay(g){
  if (!g.realm || !g.heroes) return; const A = fixArcs(g), day = dayNo(g), r = rng(hashSeed('arcday', g.realm.seed, day)), lv = coLevel(g);
  // the main story: the next act opens when the last is done and the Company is ready for its grade
  for (const a of ARCS) if (a.kind === 'main' && !A.on[a.id] && !A.done[a.id] && (!a.after || A.done[a.after]) && lv >= GRADES[a.gr].lv[0] - 2){ start(g, a, r); break; }
  // side arcs: one at a time comes up, a few days apart, at most three open, at the right level
  const side = Object.keys(A.on).filter(id => ARC[id].kind !== 'main').length;
  if (side < 3 && day - A.lastStart >= 2 && r() < .35){
    const ok = ARCS.filter(a => a.kind !== 'main' && !A.on[a.id] && !A.done[a.id] && lv >= GRADES[a.gr].lv[0] - 2 && lv <= GRADES[a.gr].lv[1] + 25 && (!a.when || a.when(g)));
    if (ok.length){ const a = ok[Math.floor(r()*ok.length)]; start(g, a, r); } }
  for (const id of Object.keys(A.on)){ const s = stepOf(g, id); if (!s) continue; const st = A.on[id];
    if (s.k === 'rank' && rankIndex(g.realm.rank) >= rankIndex(s.rank)) advance(g, id);
    else if (s.k === 'allies' && ((g.realm.rivals || {}).list || []).filter(q => q.alive && (q.stand || 0) >= 25).length >= s.n) advance(g, id);
    else if (s.k === 'wait' && day - st.since >= s.days) advance(g, id);
    else if (s.k === 'epic'){ st.epic = s.epic; if ((((g.realm.epics || {}).done) || {})[s.epic]){ delete st.epic; advance(g, id); } } }
}
/* each hour the Company is in a place: visits and stays */
export function arcHour(g, place){
  const A = fixArcs(g); for (const id of Object.keys(A.on)){ const s = stepOf(g, id); if (!s || s.place !== place || ownAway(g, id)) continue;
    if (s.k === 'visit') advance(g, id);
    else if (s.k === 'stay' && ++A.on[id].hours >= s.hours) advance(g, id); }
}
/* after a Company contract */
export function arcAfterContract(g, siteId, won){
  if (!won) return; const A = fixArcs(g); if (A.mainDone && siteId === 'ash') riteAt(g);
  for (const id of Object.keys(A.on)){ const s = stepOf(g, id); if (s && s.k === 'clear' && s.site === siteId && !(s.qd && qdLive(g, 'arc:' + id)) && !ownAway(g, id)) advance(g, id); }      // (a quest dungeon's step moves on when its aim is met: arcQdDone)
}
/* a quest dungeon's aim met (sim/questdungeons.js qdSettle): its arc moves on */
onAdvance('arc', (g, id) => { const s = stepOf(g, id); if (s && s.k === 'clear' && s.qd) advance(g, id); });
/* an old save's open clear step with a quest dungeon that never opened: open it now */
export function arcQdFix(g){ const A = fixArcs(g); for (const id of Object.keys(A.on)){ const s = stepOf(g, id); if (s && s.k === 'clear' && s.qd && !qdLive(g, 'arc:' + id)) openQD(g, 'arc:' + id, Object.assign({site: s.site, title: ARC[id].title}, s.qd)); } }
/* on the road: an arc's road step in this region, for the event director to tell (sim/events.js) */
export function arcRoad(g, region){
  const A = fixArcs(g); for (const id of Object.keys(A.on)){ const s = stepOf(g, id), a = ARC[id]; if (s && s.k === 'road' && (!s.region || s.region === region) && takes(g, a)) return {id, say: 'Did you hear that?'}; }
  return null;
}
export function arcRoadDone(g, id, hero){ const s = stepOf(g, id); if (s && s.k === 'road') advance(g, id, false, {hero: hero || 'one of the Company'}); }

/* ---------------------------------------------------------------- for the Steward, the map and the journal */
/* the sites the open arcs want cleared, that the Charter lets the Steward take up */
export function arcSites(g){ const A = fixArcs(g), out = []; const order = Object.keys(A.on).sort((x, y) => (ARC[x].kind === 'main' ? 0 : 1) - (ARC[y].kind === 'main' ? 0 : 1));
  for (const id of order){ const s = stepOf(g, id); if (s && s.k === 'clear' && takes(g, ARC[id]) && storyPaced(g, id) && !ownAway(g, id) && siteById(s.site) && (!s.qd || !qdLive(g, 'arc:' + id) || qdReady(g, qdLive(g, 'arc:' + id)))) out.push(s.site); } return out; }
/* the main story's dungeons open now (what only the Company can do to move forward: sim/company.js questWait) */
export const mainSites = g => { const A = fixArcs(g); return Object.keys(A.on).filter(id => ARC[id].kind === 'main').map(id => stepOf(g, id)).filter(s => s && s.k === 'clear').map(s => s.site); };
/* a place an open arc wants the Company to go to next, if the Charter takes it up */
/* (canTake: an escort is fetched only for a dungeon the Company will then take, sim/company.js questReach; iq-m5-060) */
/* (holds(place or site, main): the forward camp keeps the Company from it, sim/company.js; never the main story) */
export function arcVisit(g, here, canTake, holds){ const A = fixArcs(g), order = Object.keys(A.on).sort((x, y) => (ARC[x].kind === 'main' ? 0 : 1) - (ARC[y].kind === 'main' ? 0 : 1));
  for (const id of order){ const s = stepOf(g, id), a = ARC[id], fetch = s && s.qd ? qdFetch(g, 'arc:' + id) : null;
    if (fetch && takes(g, a) && storyPaced(g, id, here) && fetch !== here && placeById(fetch) && !(holds && (holds(fetch, a.kind === 'main') || holds(qdLive(g, 'arc:' + id).site, a.kind === 'main'))) && (!canTake || canTake(qdLive(g, 'arc:' + id).site))){ const q = qdLive(g, 'arc:' + id); return {place: fetch, why: `to fetch ${q.npc.name} for "${a.title}"`, purpose: {k: 'quest', quest: 'arc:' + id, title: a.title}}; }
    if (!s || (s.k !== 'visit' && s.k !== 'stay') || !takes(g, a) || !storyPaced(g, id, here) || !placeById(s.place) || s.place === here || ownAway(g, id) || (holds && holds(s.place, a.kind === 'main'))) continue;
    return {place: s.place, why: `for "${a.title}"`, purpose: {k: 'quest', quest: 'arc:' + id, title: a.title}}; }
  return null; }
/* the realm map's quest marks: [{id, arc, title, main}] where id is a place or a site */
export function arcMarks(g){ const A = fixArcs(g), out = []; for (const id of Object.keys(A.on)){ const s = stepOf(g, id); if (!s) continue; const where = (s.qd && qdFetch(g, 'arc:' + id)) || s.place || s.site; if (where) out.push({id: where, arc: id, title: ARC[id].title, main: ARC[id].kind === 'main'}); } return out; }
/* the journal: open arcs (the story first) and those done, with the step now and where */
export function journal(g){
  const A = fixArcs(g), open = [], done = [];
  for (const [id, st] of Object.entries(A.on)){ const a = ARC[id], s = a.steps[st.step]; if (!s) continue;
    const where = s.place ? (placeById(s.place) || {}).name : s.site ? (siteById(s.site) || {}).name : s.region ? s.region : null;
    const qw = s.qd ? qdJournal(g, 'arc:' + id) : '';
    const away = ownAway(g, id); open.push({id, kind: a.kind, title: a.title, step: st.step + 1, of: a.steps.length, now: words(g, a, st, s.text) + (qw ? ' ' + qw : '') + (away ? ' ' + ownWaitWords(away) : ''), where, taken: takes(g, a)}); }
  for (const [id, day] of Object.entries(A.done)){ const a = ARC[id]; if (a) done.push({id, kind: a.kind, title: a.title, day, end: words(g, a, null, a.end)}); }
  const rank = k => ({main: 0, region: 1, house: 2, cult: 3, rival: 4, personal: 5})[k];
  open.sort((x, y) => rank(x.kind) - rank(y.kind)); done.sort((x, y) => y.day - x.day);
  return {open, done, choices: A.choices, mainDone: A.mainDone || null};
}
export const KIND_WORD = {main: 'THE STORY', region: 'REGION', house: 'NOBLE HOUSE', cult: 'THE CULT', rival: 'RIVALS', personal: 'THE COMPANY'};

/* ---------------------------------------------------------------- old saves (iq-m5-328, save version 8)
   The steps in between went in before each act's waiting step, so an act's step number moves on past them: an act
   already past where they stand is never pulled back. An act standing on its waiting step goes back to the first step in
   between only if that step was not begun (no contract under way or tried there, its quest dungeon untried, its epic not
   under way); its unbegun quest dungeon is put away, opened again when the act comes back to it. INSERTS: [where in the
   old steps, how many went in] */
export const INSERTS_328 = {main2: [[3, 5]], main3: [[1, 3], [3, 3]], main4: [[2, 4]], main5: [[0, 4]]};
const OLD_328 = {main2: ['blackwater'], main3: ['emberdeep', 'slagkings'], main4: ['causeway'], main5: ['oswin']};
export function arcsBetween328(g){
  const A = g && g.arcs, R = (g && g.realm) || {}; if (!A || !A.on) return;
  for (const [id, ins] of Object.entries(INSERTS_328)){ const st = A.on[id]; if (!st || typeof st.step !== 'number') continue;
    const old = st.step; let add = 0;
    ins.forEach(([at, n], i) => { if (old > at) add += n; else if (old === at){ const what = OLD_328[id][i];
      const T = R.trip || {}, E = R.epics || {}, q = (((R.qd || {}).list) || []).filter(x => x.src === 'arc:' + id && x.state === 'open').slice(-1)[0];
      const begun = T.site === what || T.place === what || T.campAt === what || (q && q.tries > 0) || (E.on && E.on.id === what) || !!((E.done || {})[what]);
      if (begun) add += n; else { if (q) R.qd.list.splice(R.qd.list.indexOf(q), 1); delete st.epic; } } });
    st.step = old + add; }
}
/* the tag of a story step in between now open at this site (a contract there carries it for the dungeon's talk only,
   sim/talkrun.js), else null */
export function storyTagAt(g, siteId){ const A = g && g.arcs; if (!A || !A.on) return null;
  for (const id of Object.keys(A.on)){ const s = stepOf(g, id); if (s && s.mid && s.k === 'clear' && s.site === siteId) return s.tag; } return null; }
/* the story's beat in between going on now, or just done (within days): {tag, act}, for the talk bank */
export function storyBeat(g, days){ const A = g && g.arcs; if (!A || !A.on) return null; const d = dayNo(g);
  for (const id of Object.keys(A.on)){ const a = ARC[id], st = A.on[id]; if (!a || a.kind !== 'main') continue; const s = a.steps[st.step], p = a.steps[st.step - 1];
    if (s && s.mid) return {tag: s.tag, act: id, now: true};
    if (p && p.mid && d - st.since <= (days || 3)) return {tag: p.tag, act: id, now: false}; }
  return null; }
