/* Sights (iq-m5-309, the south filled, SF1; the design docs/designs/south-design.html section 5, D4A, and section 7, D6A).
   Places that are neither towns nor dungeons: somewhere to stop on the way, an hour or two, with something to see or do.
   Each sight stands a short walk off a road the Company travels (a ring of standing stones, an old battlefield, a hermit's
   cell, a white horse cut in a chalk down). The Steward stops at one on the way to somewhere; now and then somebody near by
   asks for the guild at one, and you may send the Company there (457+, sim/sightasks.js). A row with a `scene` is played on
   a map of its own (sim/sightmap.js, sim/sightscenes.js, view/sightview.js) at every stop.

   The stop, as the Steward reckons it when the Company sets out (sightOnWay, called from sim/trip.js beside the road's
   events and kept with them in T.events, so it is planned once and replays exactly):
     - only the Company, never a squad; never on the way to the player's pick, to the healers, a raid, a hunt or an epic;
       never while the hall is threatened, a member is gravely wounded or the wounded travel with it;
     - only where the road passes close: the walk off the road and back at most SIGHT.detour hours, and only where the
       Company is on foot or riding a coach on that stretch (never afloat, never in the night's camp);
     - each sight at most once a month (SIGHT.every days) for the Company, one sight a journey, and then only now and then
       (SIGHT.p by the Charter's Care: the lever that holds the road's pace, with the stop's length, D6A);
     - the stop takes an hour or two (SIGHT.hours) from its own seeded stream, plus the walk there and back: a halt on
       the journey, as a road event's scene is (sim/company.js movedFrac), so the journey's hours are what it was plus that.
   At the sight (sightFire, from sim/trip.js roadEvent when the Company reaches it): the set piece in the feed (what the
   heroes do there: look round, rest, pray, climb, dig, listen), a little mood for the party, and now and then one small
   thing more (SIGHT's caps): the sight's own keepsake for the cabinet (once), a local legend heard (once), or the nearest
   place's regard. Never gold past a few coins, never renown or experience. Draws only from its own seeded streams.

   State (made as needed; old saves load as they were): g.realm.sights = {last: {id: day}, log: [{id, day, to}]}.
   Read by the realm map (view/realmmap.js: each sight drawn, view/realmart.js sightSprite; tapped for its card,
   view/groupsheet.js; the Company drawn walking to it and standing at it during the stop), the Company's card
   (view/hud.js partyLine, coWhere), the talk bank (sim/talkbank.js 'sight') and the tips (SIGHT_TIPS). Kept sound for
   SF2 to SF5: a sight is one row of SIGHTS, its picture one entry of view/realmart.js SIGHT_ART. */
import { rng, hashSeed } from './rng.js';
import { HOUR, dayNo, NODES } from './realm.js';
import { WALK_PX, placeById } from './world.js';
import { legAt } from './travel.js';
import { addRegard } from './places.js';
import { findCurioId, owned } from './curios.js';
import { legendById } from './legends.js';
import { fixLife, hearLegendFrom } from './life.js';
import { stageSight } from './events.js';      // an explorable sight's beasts (SF5, iq-m5-353)
import { earn } from './ledger.js';
import { ASK, askNow, sightAsk, askSettle, askDays, sightState as fixSights } from './sightasks.js';      // somebody near by asks for the guild there

/* the knobs (D6A: the pace is held by how long a stop takes and how often the Steward stops, never by the rewards) */
export const SIGHT = {
  detour: .5,                 // the walk off the road and back, hours at most
  hours: [1, 2],              // the stop itself, hours (from its own stream, in quarter hours)
  every: 28,                  // days before the Company stops at the same sight again (a month)
  p: {Push: .3, Balanced: .45, Protect: .6},      // how often the Steward stops when the road passes one (by the Charter's Care; set by the pace guard, D6A)
  mood: [.03, .06],           // the party's lift
  regard: 2,                  // the nearest place's regard, now and then
  curioP: .3, legendP: .35, regardP: .45,      // the one thing more, each in turn while there is one to give
  log: 12                     // stops remembered (the talk reads the last)
};
/* the sights. x, y on the continent's map (each a short walk off the road it overlooks, on dry ground, off the rivers, the
   roads and the places: tools/police/sights309.mjs); road: the stretch it overlooks; near: the place it is reckoned by
   (its regard, its tip); act: the set piece's verb; keep: its keepsake (sim/places.js PRIZES); legend: a local legend
   heard there (sim/legends.js); say: what the Company does there (the feed), {hero} one of them, {dest} where it is bound */
export const SIGHTS = [
  {id: 'ninemaids', name: 'The Ring of the Nine Maids', kind: 'stones', x: 2531, y: 1992, region: 'heartland', road: ['c_highmoor', 'w4'], on: 'the Saltmere road east of Highmoor', near: 'highmoor', act: 'look', keep: 'sg_maidspebble', legend: 'kb-maids', scene: 'sight_ninemaids',
    asks: [
      {k: 'ram', by: ['Isolde Farrant', 'shepherd'], who: 'A shepherd', short: 'her flock will not cross the ring, and her best ram has gone missing beside it',
        text: 'Isolde Farrant\'s flock will not cross the Ring of the Nine Maids any more, and her best ram has gone in the night. She can hear him, faintly, and cannot tell from where.',
        say: 'They have grazed that rise since my mother\'s time and now not one will cross it. I can hear my ram. I walk toward him and he is behind me.',
        went: 'The Company goes up to the Nine Maids after a lost ram; {hero} follows the sound to a tenth stone lying in the grass, and the turf fallen in beside her.',
        done: 'The ram is home with his flock. Under the tenth stone he fell through on to old steps, and nobody living had known there were any.',
        gift: {way: 'harrowgate', name: 'The Tenth Maid'}},
      {k: 'wolves', again: true, by: ['Isolde Farrant', 'shepherd'], who: 'A shepherd', short: 'wolves are lying up among the Nine Maids and taking lambs',
        text: 'Wolves have taken to lying up among the Nine Maids, where the stones hide them from the road, and they come down on the lambs from there.',
        say: 'They lie behind the stones and wait for dusk. You cannot count them any better than you can count the stones.',
        went: 'The Company climbs to the Nine Maids at a shepherd\'s asking; {hero} sees one of the shadows get up and walk.',
        done: 'The rise is quiet and the flock is back on it. The shepherd shows them how to read ground that has been dug and laid back.', gift: {boon: 'warned'}}],
    what: 'Nine grey stones in a ring on a rise above the Saltmere road east of the capital, leaning as if they had stopped mid-dance. Nobody has ever counted nine twice running.',
    say: ['The Company leaves the Saltmere road for the Ring of the Nine Maids on the rise; {hero} walks round it counting, and gets eight, then nine, then eight again.',
      'On the way to {dest} the Company rests in the lee of the Nine Maids, backs to the warm stone, while {hero} goes from stone to stone with a hand on each.',
      'The Company climbs to the Ring of the Nine Maids and stands in its middle a while, saying nothing much; {hero} swears even the wind goes quiet there.']},
  {id: 'ashlow', name: 'The Battle Field of Ashlow', kind: 'battlefield', x: 1790, y: 2013, region: 'heartland', road: ['w3', 'c_highmoor'], on: 'the Greywater road west of Highmoor', near: 'highmoor', act: 'rest', keep: 'sg_ashlowhead', legend: 'sa-ashlow', scene: 'sight_ashlow',
    asks: [
      {k: 'ring', by: ['Hester Vane', 'widow'], who: 'A widow', short: 'she wants her husband\'s ring laid on his forefathers\' mound, and nobody can read her the stones',
        text: 'Hester Vane\'s husband asked to have his ring laid with his forefathers on Ashlow field. She has the ring, and eyes too old for the marker stones, and there are a great many mounds.',
        say: 'He said the third stone, or the third row. I walked it twice. All I could tell you is which of them are cold.',
        went: 'The Company meets a widow on Ashlow field and goes along the grave mounds a row apiece; {hero} finds the name with a thumb before an eye can.',
        done: 'The ring lies under the right stone. The widow tells them what the old soldiers knew of ground like that: where the pits were dug, and what grows over them.', gift: {boon: 'chart'}},
      {k: 'robbers', again: true, by: ['Hester Vane', 'widow'], who: 'A widow', short: 'somebody is digging in the mounds on Ashlow field',
        text: 'There are spades in the mounds on Ashlow field. Whoever it is works in broad daylight, and has strung something round the diggings for anybody who objects.',
        say: 'They wished me good morning. They stood in him to their knees, and wished me good morning.',
        went: 'The Company comes in on Ashlow field from both hedges at once; {hero} hears the spades before anyone looks up.',
        done: 'The grave is filled and the turf trodden down. The Company keeps the wire that was strung round it, and what it taught them about where to put their feet.', gift: {boon: 'warned'}}],
    what: 'The long field west of the capital where the old kings broke the northern host, its grave mounds in rows and a broken standard still on its pole.',
    say: ['The Company walks the rows of grave mounds on Ashlow field; {hero} straightens the broken standard on its pole and they stand a while with their heads bowed.',
      'On the road to {dest} the Company stops at Ashlow and eats in the shade of the mounds; {hero} turns up a rusted arrowhead in the furrow by the hedge.',
      'The Company crosses Ashlow field from mound to mound; {hero} reads the old marker stones aloud, the names half worn away, and nobody laughs at the slow parts.']},
  {id: 'kellwood', name: 'The Hermit of Kell Wood', kind: 'hermit', x: 1508, y: 1883, region: 'heartland', road: ['v_thornby', 'w3'], on: 'the road south from Thornby', near: 'thornby', act: 'listen', keep: 'sg_hermitcord', legend: 'tb-blacktom', scene: 'sight_kellwood',
    asks: [
      {k: 'bell', by: ['Nell Garrity', 'baker'], who: 'A baker', short: 'the hermit of Kell Wood has not rung his bell for four mornings',
        text: 'The hermit of Kell Wood rings his bell every morning, and the baker of Thornby sets her loaves by it. It has not rung for four days. Her boy went as far as the first trees, saw the hens loose and the door open, and came home.',
        say: 'He has rung it every morning since I was a girl. I burnt two batches before I understood what I was not hearing.',
        went: 'The Company goes into Kell Wood in a line with a few paces between, looking under every bush; {hero} is the first to see the hens.',
        done: 'The ground had gone through beside his spring, and the hermit had gone through with it. He is out, the hole has a good hatch on it, and the stair he fell on runs all the way to the old gallows outside Thornby. The bell rang this morning.', gift: {way: 'thornbygallows', name: 'The Hermit\'s Path'}},
      {k: 'wood', again: true, by: ['Nell Garrity', 'baker'], who: 'A baker', short: 'the hermit of Kell Wood has no wood in, and he will not say so',
        text: 'The hermit of Kell Wood has a cough and no wood cut, and there is a hole in his roof you could put a loaf through. He will not ask anybody. The baker of Thornby is asking for him.',
        say: 'Take him these. Tell him they are yesterday\'s or he will not have them. And see to that roof while he is not looking.',
        went: 'The Company comes to Kell Wood with bread, an axe and a sack of turf; {hero} has been told what to say about the bread.',
        done: 'There is wood stacked to the eaves and the roof is whole. The hermit fed them his own supper in return, and would not let them leave with their packs half empty.', gift: {boon: 'stores'}}],
    what: 'An old man in a cell of wattle and turf in the edge of Kell Wood off the road south of Thornby, with a spring, a bell on a post and more stories than teeth.',
    say: ['The Company rings the bell on the post at the edge of Kell Wood, and the hermit comes out to sit with {hero} by his spring and talk of the road for an hour.',
      'On the way to {dest} the Company takes the hermit of Kell Wood bread and salt; he blesses their boots, every pair, and tells {hero} which inns on the road water their ale.',
      'The hermit of Kell Wood is chopping kindling when the Company comes up; {hero} takes over the axe, and he tells them old tales of the road while they rest.']},
  {id: 'whitehorse', name: 'The White Horse on the Down', kind: 'chalk', x: 2598, y: 1726, region: 'heartland', road: ['h3', 'v_ashcombe'], on: 'the road to Ashcombe', near: 'ashcombe', act: 'climb', keep: 'sg_horsechalk', legend: 'ac-coach', scene: 'sight_whitehorse',
    asks: [
      {k: 'hoof', by: ['Rosamund Thatcher', 'horse warden'], who: 'The horse warden', short: 'the turf has fallen in at the White Horse\'s hoof, and she wants to know what is under it',
        text: 'The turf has dropped at the White Horse\'s forehoof, in the middle of the scouring. The warden has everyone off that leg and wants somebody with a lantern to look down it.',
        say: 'We weed him, we chalk him, we leave him alone. In all that time he never once put a foot through.',
        went: 'The Company comes down off the top of the down on to the White Horse\'s back; {hero} looks into the hole at its hoof and sees a stair.',
        done: 'There are steps cut in the chalk under the White Horse\'s hoof, trodden hollow, going down towards the barrows. The warden means to turf them over again once the Company has been.',
        gift: {way: 'barrowdown', name: 'The Horse\'s Hoof'}},
      {k: 'scour', again: true, by: ['Rosamund Thatcher', 'horse warden'], who: 'The horse warden', short: 'half of Ashcombe is down with a cold and the White Horse wants scouring',
        text: 'It is time the White Horse was scoured, and half of Ashcombe is in bed with a cold. The warden will take any hands that can hold a rake.',
        say: 'There is cider and there is pie, and there is a hundred paces of chalk to tread. In that order, if you like.',
        went: 'The Company walks in along the down and is handed rakes; {hero} is given the tail.',
        done: 'The White Horse is white from ear to tail. Ashcombe will not hear of paying in thanks alone, and the Company goes off with a carter\'s basket of food and good torches.', gift: {boon: 'stores'}}],
    what: 'A great white horse cut in the turf of the down above the Ashcombe road, so old nobody knows who cut it. Ashcombe scours it clean each summer.',
    say: ['The Company climbs the down to the White Horse and walks the length of it; {hero} stands in its eye and waves down at the road.',
      'On the way to {dest} the Company stops below the White Horse and climbs up to help the Ashcombe folk scour the chalk; {hero} weeds the tail till dusk comes on.',
      'The Company sits on the down above the Ashcombe road with the White Horse cut beside them, the whole Heartland laid out below, and {hero} names every road they can see.']},
  // SF2 to SF4 (iq-m5-309): the coast's lighthouse and its black wreck, the march's old beacon, the fen's drowned tower, the
  // Reach's giant of slag
  {id: 'gulllighthouse', name: 'Gullhaven Lighthouse', kind: 'lighthouse', x: 3436, y: 2620, region: 'heartland', road: ['v_gullhaven', 'c_saltmere'], on: 'the coast road north of Gullhaven', near: 'gullhaven', act: 'climb', keep: 'sg_lampglass', legend: 'gh-ship', scene: 'sight_gulllighthouse',
    asks: [
      {k: 'lamp', by: ['Judith Fenn', 'harbourmaster'], who: 'The harbourmaster', short: 'the lighthouse is dark, and three boats are due in round the point',
        text: 'Gullhaven Lighthouse did not light last night. Three boats are due round the point tonight, and the keeper has not come down to say why.',
        say: 'It has not missed a night since my mother was a girl. I have three boats out there steering for something that is not lit. Please run.',
        went: 'The Company crosses the causeway to a dark tower; {hero} finds the keeper sat by the door with his leg broken, still trying to reach the winch.',
        done: 'The lamp is turning, the keeper\'s leg is set, and all three boats came round the point before morning. He has let the Company copy his coast book, with every bad floor and blind stair that sailors ever told him of.', gift: {boon: 'chart'}},
      {k: 'wreckers', again: true, by: ['Judith Fenn', 'harbourmaster'], who: 'The harbourmaster', short: 'men have been asking in Gullhaven which nights the lighthouse is kept by one man alone',
        text: 'A ship heavy with goods is due past Gullhaven, and strangers have been asking which nights the lighthouse has only the one keeper. The harbourmaster would like him to have company.',
        say: 'You do not have to rob a ship if you can put a light out. My grandfather hanged for knowing that.',
        went: 'The Company sits up with the keeper on the lighthouse rock; {hero} is the first to hear boots on the causeway.',
        done: 'The light never so much as blinked, and the ship went by on her way north. Her master sent a boat back in with food and good torches for the Company.', gift: {boon: 'stores'}}],
    what: 'A tall tower banded red and white on a rock off the coast road north of Gullhaven, raised when the old light on Gull Point went dark. A causeway runs out to it at low water, and its keeper is glad of anyone who walks it.',
    say: ['The Company walks out over the causeway to Gullhaven Lighthouse; {hero} climbs the hundred steps with the keeper and comes down saying the sea goes on for ever.',
      'On the way to {dest} the Company stops at the lighthouse on its rock; the keeper shows {hero} how the great lens turns, and gives them all tea out of a tin pot.',
      'The Company sits in the lee of Gullhaven Lighthouse out of the wind, watching the fishing boats come round the point, while {hero} helps the keeper carry oil up the stair.']},
  {id: 'blacksands', name: 'The Wreck on Black Sands', kind: 'wreck', x: 3731, y: 2045, region: 'heartland', road: ['c_saltmere', 'n_brine'], on: 'the strand road north of Saltmere', near: 'saltmere', act: 'look', keep: 'sg_blacknail', legend: 'sc-blackship', scene: 'sight_blacksands',
    asks: [
      {k: 'hold', by: ['Maud Kettering', 'ship\'s chandler'], who: 'A ship\'s chandler', short: 'the storm has broken open the black wreck\'s hold, and there is a light moving in it',
        text: 'The last storm broke open the hold of the wreck on Black Sands. A light has been moving in it after dark, and nobody in Saltmere will go and look but a chandler too old to walk there.',
        say: 'Sixty years they told me not to ask what she carried. Now she is lying open and there is a lantern going up and down in her. So I am asking.',
        went: 'The Company goes out across Black Sands to the open hold; {hero} sees the light stop moving, and then turn towards them.',
        done: 'It was iron that carried the lantern, still keeping its watch over an empty hold. Behind it the Company found where everything had gone: down through her floor, and under the cliffs.',
        gift: {way: 'brinecaves', name: 'The Black Hold'}},
      {k: 'scavengers', again: true, by: ['Maud Kettering', 'ship\'s chandler'], who: 'A ship\'s chandler', short: 'men with knives are stripping the black wreck and robbing whoever walks the strand',
        text: 'Men with knives have camped in the wreck on Black Sands. They strip her by night, and by day they rob whoever walks the strand road.',
        say: 'They sell me her nails by the bucket and I know where they get them. Yesterday it was a carter\'s boots as well.',
        went: 'The Company walks out to the wreck on Black Sands; {hero} counts the men getting up from behind her ribs.',
        done: 'The strand road is open. What the scavengers had put by goes back to Saltmere, and the chandler fills the Company\'s packs from her own shelves.', gift: {boon: 'stores'}}],
    what: 'The black ribs of a great ship on a strand of dark sand below the road north of Saltmere, run aground long before anyone now living. Nobody in Saltmere will say what she carried.',
    say: ['The Company goes down from the strand road to the wreck on the black sands; {hero} walks the length of her keel and counts the ribs, and the tide comes in round their boots.',
      'On the way to {dest} the Company eats on the black sands in the shadow of the wreck, and {hero} climbs up into what is left of her bow to look out to sea.',
      'The Company stands a while by the wreck on Black Sands with the gulls crying over her; {hero} finds a name carved on her stern post, too worn to read.']},
  {id: 'beaconhill', name: 'The Old Beacon Hill', kind: 'beacon', x: 1418, y: 2670, region: 'vellmarch', road: ['v_millbrook', 'w2'], on: 'the Highmoor road out of Millbrook', near: 'millbrook', act: 'climb', keep: 'sg_beaconcoal', legend: 'we-beacon', scene: 'sight_beaconhill',
    asks: [
      {k: 'fire', by: ['Osbert Pellam', 'miller'], who: 'A miller', short: 'the old beacon has been burning at night, and nobody will own to lighting it',
        text: 'The Old Beacon Hill has had a fire on it three nights running. The march turned out for the first one. Nobody in Millbrook lit it, and nobody on the hill has been seen.',
        say: 'If that is lit, you run for the mill and bar the door. That is what it is for. You cannot have it lit for nothing.',
        went: 'The Company climbs the Old Beacon Hill from both sides; {hero} finds a great fire burning and not a soul beside it.',
        done: 'The fire is out and the men who fed it are off the hill. They had been living in its cellar, and at the back of the cellar is a way down that they had been too frightened to try.',
        gift: {way: 'mbhollows', name: 'The Beacon Cellar'}},
      {k: 'watch', again: true, by: ['Osbert Pellam', 'miller'], who: 'A miller', short: 'the beacons are to be tried again, and his lad is up there alone',
        text: 'The march means to try its beacons again, hill to hill, and Millbrook\'s is to be the first. The miller\'s lad has the watch. The miller would sleep better if he had company.',
        say: 'He is a good boy. He will light the hill, or himself. I should like somebody to be there for whichever it is.',
        went: 'The Company climbs the Old Beacon Hill with an armful of wood each; {hero} shows the miller\'s lad how to lay a fire that will take.',
        done: 'Far off, one after another, the other hills answered. The Company sat up by the fire and drew every light on their chart, and what lies between them.', gift: {boon: 'chart'}}],
    what: 'A round green hill above the Highmoor road out of Millbrook, a ring of stones on its crown round the hearth where the march lit its warning fires. From the top you can see three counties.',
    say: ['The Company climbs the Old Beacon Hill above the Highmoor road; {hero} stands in the cold hearth on its crown and looks west to the Grey and east to the capital\'s smoke.',
      'On the way to {dest} the Company rests on the Old Beacon Hill, and {hero} rakes over the old beacon\'s hearth and finds it full of charred oak, as if lit not long ago.',
      'The Company eats on the crown of the Old Beacon Hill with the wind in the grass; {hero} picks out the next beacon hill along the march, and the one after that.']},
  {id: 'drownedtower', name: 'The Drowned Church Tower', kind: 'tower', x: 1646, y: 2940, region: 'gloamfen', road: ['v_millbrook', 'c_reedmarsh'], on: 'the Millbrook road into Reedmarsh', near: 'reedmarsh', act: 'listen', keep: 'sg_towerglass', legend: 'rm-bell', scene: 'sight_drownedtower',
    asks: [
      {k: 'toll', by: ['Merrin Oake', 'ferrywoman'], who: 'A ferrywoman', short: 'the bell in the drowned tower has been tolling with no wind, and the nets come up cut',
        text: 'The bell in the Drowned Church Tower has tolled three nights running with not a breath of wind. Every net set near the pool since has come up cut, and the eel men of Reedmarsh will not go by it after dark.',
        say: 'I have rowed past that tower for thirty years and it never said a word to me. Now it will not be quiet. Somebody has hold of the rope.',
        went: 'The Company goes out along the old boards from behind the drowned tower; {hero} hears the bell stop as they come round it.',
        done: 'The bell is quiet. The rope had been hauled from below, and where it goes down there is a stair inside the wall, dry the whole way, to the crypt under Reedmarsh.', gift: {way: 'reedcrypt', name: 'The Bell Stair'}},
      {k: 'lights', again: true, by: ['Merrin Oake', 'ferrywoman'], who: 'A ferrywoman', short: 'lights over the drowned church are walking the eel men off the boards',
        text: 'There are lights over the pool of the Drowned Church Tower again, low down, about the height of a lantern. Two eel men have followed them off the end of the boards this week. Both were pulled out, and neither will say what he saw.',
        say: 'They look like somebody you know, coming home with a lamp. That is the trouble with them.',
        went: 'The Company goes out to the drowned tower along both its walks, each with a lantern; {hero} is told not to answer anything that calls.',
        done: 'The lanterns are lit along the boards and the pool is black again. The eel men have marked for the Company every soft place in the fen they know of, and how to tell a bad floor from a good one.', gift: {boon: 'warned'}}],
    what: 'A church tower standing alone in a black pool beside the Millbrook road into Reedmarsh, its church sunk under the peat long ago. On still days the fen folk say you can hear it toll.',
    say: ['The Company leaves the Reedmarsh road for the drowned church tower and stands on the boards at the pool\'s edge; {hero} throws a stone in and they listen to it go down a long way.',
      'On the way to {dest} the Company rests by the drowned tower in the fen, and {hero} wades out along the old churchyard wall under the water to touch its stones.',
      'The Company stands by the black pool round the drowned church tower in the quiet; {hero} swears there is a bell somewhere under the water, ringing very slowly.']},
  {id: 'slaggiant', name: 'The Slag Giant', kind: 'slaggiant', x: 2605, y: 1088, region: 'cinder', road: ['v_ashby', 'c_cinderhold'], on: 'the road from Ashby to Cinderhold', near: 'ashby', act: 'look', keep: 'sg_slagbead', legend: 'ch-slagking', scene: 'sight_slaggiant',
    asks: [
      {k: 'eyes', by: ['Harl Cobbin', 'furnace man'], who: 'A furnace man', short: 'there is a light behind the Slag Giant\'s eyes, and nobody lit it',
        text: 'There is a light behind the Slag Giant\'s eyes. It comes and goes, three long and one short, and each time some more iron is gone from the Ashby yards by morning. The furnace men built him solid. There should be nowhere for a light to be.',
        say: 'My grandfather cast his head. It is solid, he always said. So you tell me who is in there.',
        went: 'The Company goes out to the Slag Giant and gets down behind the heaps; {hero} has the best view of his face, and wishes otherwise.',
        done: 'They were iron thieves, and his head was their signal lamp. His left heel is a door, and behind it the old workings go down a long way toward the sulphur. The furnace men say he was always solid, and will go on saying it.', gift: {way: 'sulphur', name: 'The Giant\'s Heel'}},
      {k: 'nest', again: true, by: ['Dorcas Flint', 'stoker'], who: 'A stoker', short: 'something has made a nest in the Slag Giant\'s chest',
        text: 'Something has got into the Slag Giant\'s chest and is living there. Hot cinders come down on the carts as they go between his feet, and two loads of hay have been lost. The carters have started to go round, and it is a long way round.',
        say: 'I would do it myself, only I can feed a fire and I cannot fight one. Clear him out, and I will show you what that hole is meant for.',
        went: 'The Company comes over the tip behind the Slag Giant and goes down between his feet; {hero} is the first to look up.',
        done: 'The beetles are out of him. The stoker has filled his chest with coal and lit it as it was lit when he was new, and the carters stop there now to get warm. They would not hear of the Company going on with empty packs.', gift: {boon: 'stores'}}],
    what: 'A great figure of a man built of furnace slag and clinker on a spoil heap by the road from Ashby to Cinderhold, raised by the furnace men a hundred years ago. Carters leave a lump of coal at his feet for luck.',
    say: ['The Company stops below the Slag Giant on the Cinderhold road; {hero} climbs his spoil heap and leaves a lump of coal at his feet with the carters\' others.',
      'On the way to {dest} the Company rests in the Slag Giant\'s shadow out of the ash wind, and {hero} counts the glassy blue beads of slag that make up his eyes.',
      'The Company stands a while looking up at the Slag Giant on his heap by the road, and {hero} swears his iron hand has moved since the last carter passed.']},
  // the explorable sights (SF5, iq-m5-353): small places the Company walks through, like a dungeon of one room with no
  // master: sometimes a few beasts (fought on the spot as a road scene, sim/events.js stageSight), a cache of a few coins and
  // the place's keepsake; never a contract, never renown or experience. explore: the scene, its foes' family, the odds of them
  {id: 'wykehall', name: 'The Ruin of Wyke Hall', kind: 'manor', x: 1389, y: 1783, region: 'heartland', road: ['v_thornby', 'w3'], on: 'the Thornby road', near: 'thornby', act: 'search', keep: 'sg_manorkey', scene: 'sight_wykehall',
    asks: [
      {k: 'book', by: ['Edith Marlowe', 'seamstress'], who: 'The last steward\'s granddaughter', short: 'somebody is lighting the great hearth in Wyke Hall, and her family\'s house book is still in the cellar',
        text: 'There has been a fire in the great hearth of Wyke Hall these past nights, with no roof over it and nobody living there. The last steward\'s granddaughter asks who, and whether the house book is still in the cellar where he left it.',
        say: 'My grandfather went back in for the silver and always said he should have gone back for the book. Everybody who ever lived there is in it. And now somebody is lighting the fire.',
        went: 'The Company goes up the drive to Wyke Hall and finds the hearth lit under the open sky; {hero} sees an old man get up from beside it and bow.',
        done: 'The house book is home in Thornby, and so is Piers Oakley, who was a boy in that kitchen. He showed them the other end of the cellar: it runs out under the wood.',
        gift: {way: 'hangingwood', name: 'The Wyke Cellars'}},
      {k: 'beasts', again: true, by: ['Tobias Venn', 'carter'], who: 'A carter', short: 'something has denned in the cellars of Wyke Hall and comes out on the Thornby road',
        text: 'Something has denned in the cellars of Wyke Hall again and comes out on the Thornby road at night. Two carts have been turned over within sight of the chimney.',
        say: 'My horse stops at the end of that drive and will not go by. He has never been wrong about a dog or a man yet.',
        went: 'The Company goes in under the broken front of Wyke Hall; {hero} smells them before anybody sees them.',
        done: 'The cellars are empty and the doors are barred. The carter knows every bad board and pit on these roads, and tells them how he knows.', gift: {boon: 'warned'}}],
    explore: {scene: 'explore_manor', fam: 'beast', p: .55, coins: [4, 12]},
    what: 'A manor burnt out in the old wars on the Thornby road, its roof gone and its hall open to the sky, a chimney stack still standing. Things den in the cellars now.',
    say: ['The Company goes up the old drive to Wyke Hall and picks through the burnt rooms; {hero} finds the cellar stair and a draught coming up it.',
      'On the way to {dest} the Company walks through the shell of Wyke Hall, room by roofless room, while {hero} reads the crest over the broken door.',
      'The Company stops at the ruin of Wyke Hall; {hero} climbs the rubble to the great hearth and looks up the chimney at the sky.']},
  {id: 'gullhole', name: 'Gull Hole', kind: 'seacave', x: 3389, y: 2937, region: 'heartland', road: ['n_wreckers', 'n_gulllight'], on: 'the lighthouse road', near: 'gullhaven', act: 'search', keep: 'sg_cavecoin', scene: 'sight_gullhole',
    asks: [      // (what each is asked for, met and given: sim/sightasks.js; the scene's branch is its k)
      {k: 'fisher', by: ['Hild Tarrow', 'netmaker'], who: 'A fisherman\'s sister', short: 'her brother went into Gull Hole for his pots and has not come home',
        text: 'Col Tarrow rowed into Gull Hole for his pots and has not come home. His sister has seen a light in there at low water, and other things walking round it.',
        say: 'My brother went in for his pots at low water and he has not come out. I have seen his light. He knows that rock better than the wreckers did.',
        went: 'The Company goes into Gull Hole after a missing fisherman; {hero} sees his light on a shelf of rock, with the drowned walking under it.',
        done: 'Col Tarrow is home in Gullhaven. He shows them what he sat beside for three days: a stair the wreckers cut, going up into the dark.',
        gift: {way: 'gulllight', name: 'The Wreckers\' Stair'}},
      {k: 'takings', by: ['Osmund Pike', 'reeve'], who: 'The harbour reeve', short: 'an old wreckers\' tally says a last load was never fetched out of Gull Hole',
        text: 'The harbour reeve has an old wreckers\' tally. One load is written in at Gull Hole and never written out. He wants the ship\'s bell for the quay; the stores are the Company\'s to keep.',
        say: 'The tally says one load went into that cave and never came out. Bring me her bell. Whatever else is dry, you keep.',
        went: 'The Company searches Gull Hole at low water for the wreckers\' last load; {hero} finds the tarpaulin under a fall of net and weed.',
        done: 'The bell goes back to Gullhaven\'s quay, and the dry stores go into the Company\'s packs.', gift: {boon: 'stores'}},
      {k: 'drowned', again: true, by: ['Wat Sallis', 'shipwright'], who: 'A boat-builder', short: 'the drowned are walking out of Gull Hole on to the shingle again',
        text: 'The drowned are coming out of Gull Hole on to the shingle after dark, and no boat will land there until somebody goes in and lays them down.',
        say: 'They come up the shingle after dark. No crew will land. Lay them down, and the crews will tell you what they know of this coast.',
        went: 'The Company goes into Gull Hole to lay the drowned to rest; {hero} is the first to hear the gulls stop.',
        done: 'The boats land on the shingle again, and the crews tell the Company what they know of bad ground along this coast.', gift: {boon: 'warned'}}],
    explore: {scene: 'explore_seacave', fam: 'drowned', p: .5, coins: [3, 10]},
    what: 'A sea cave under the headland below the lighthouse road, its floor dry at low water. Wreckers hid their takings here once; the drowned walk in it now and then.',
    say: ['The Company climbs down to the shingle and into Gull Hole at low water; {hero} holds the lantern up to the roof and the whole cave glitters.',
      'On the way to {dest} the Company walks the length of Gull Hole while the tide is out; {hero} finds old iron rings in the rock where boats were tied.',
      'The Company goes into Gull Hole out of the wind; {hero} shouts into the dark and the cave shouts back, twice.']},
  {id: 'stbrede', name: 'St Brede\'s Chapel', kind: 'chapel', x: 1202, y: 2401, region: 'vellmarch', road: ['v_varrow', 'n_brede'], on: 'the Brede road', near: 'varrowmill', act: 'pray', keep: 'sg_chapelglass', scene: 'sight_stbrede',
    asks: [
      {k: 'grave', by: ['Corin Slate', 'sexton'], who: 'A sexton', short: 'there is an empty grave at St Brede\'s, and he did not dig it',
        text: 'There is a grave open in the yard of St Brede\'s Chapel, and the sexton of Varrow Mill dug no grave. The earth has been thrown out of it, not into it, and there are footmarks going to the chapel and none coming back.',
        say: 'I put him down myself, eleven years ago, and I put him down properly. I would like to know what he got up for.',
        went: 'The Company goes in by the yard gate at St Brede\'s with the sexton; {hero} looks over the wall and sees the dead kneeling at the altar.',
        done: 'They were not after anybody. They were trying to lift the altar stone, and under it is the priest\'s own stair down to the saint\'s well. The sexton has laid his man back in his grave, and says he will lie easier for having told somebody.', gift: {way: 'brede', name: 'The Priest\'s Door'}},
      {k: 'vigil', again: true, by: ['Corin Slate', 'sexton'], who: 'A sexton', short: 'it is the saint\'s eve, and nobody in Varrow Mill will sit up in St Brede\'s',
        text: 'On the saint\'s eve somebody has to keep the candles lit in St Brede\'s Chapel until morning. It has always been done. This year nobody in Varrow Mill will do it, and the sexton is too old to do it alone.',
        say: 'It is only sitting. You sit, and you mind the candles, and if anybody comes and stands in the yard you nod to them. That is all it is.',
        went: 'The Company goes in by the west door of St Brede\'s with an armful of candles; {hero} asks the sexton who it is that comes.',
        done: 'The candles burned until morning. People came and stood in the yard, and nobody counted them. One had a good deal to tell the Company about what lies under old stones, and was not there when it got light.', gift: {boon: 'warned'}}],
    explore: {scene: 'explore_chapel', fam: 'undead', p: .45, coins: [2, 8]},
    what: 'A little chapel fallen in on the Brede road, its east gable still standing with an empty window, its yard full of leaning stones. Not everyone in the yard lies still.',
    say: ['The Company steps over the fallen nave of St Brede\'s and stands at the old altar; {hero} lays a hand on the stone and says the saint\'s name.',
      'On the way to {dest} the Company walks the yard of St Brede\'s; {hero} rights a fallen headstone and reads the name on it aloud.',
      'The Company shelters a while under the standing gable of St Brede\'s; {hero} finds a scrap of red glass in the grass where the window was.']},
  /* the north's own (460s on): on the map and asked of once the road north is open (sim/northways.js sightOpen) */
  {id: 'eyreforce', name: 'Eyre Force', kind: 'waterfall', x: 1576, y: -618, region: 'fells', road: ['v_hornhaugh', 'v_slatebridge'], on: 'the road from Hornhaugh to Slatebridge', near: 'slatebridge', act: 'look', keep: 'sg_forceslate', scene: 'sight_eyreforce',
    asks: [
      {k: 'behind', by: ['Hob Lorimer', 'slate-cutter'], who: 'A slate-cutter', short: 'Eyre Force ran dry for an hour, and there was a door behind it',
        text: 'One morning last week the great fall above Slatebridge stopped. It stopped for an hour, and the slate-cutters going up to work saw a door in the rock where the water had been. Then it came back. One of the lads went to have a look, and he has not come home.',
        say: 'I have walked past that water forty years. Forty years, and there is a door in it. And now the lad is behind it, and I cannot make him hear me.',
        went: 'The Company comes up the beck to Eyre Force and cannot hear itself speak; {hero} finds that the ledge goes in behind the water.',
        done: 'Something had made its bed behind the water and would not let the lad past. He is home and has been shouted at. The door is the old way in to Slate Hollow, and the water stops whenever the workings below it fill.', gift: {way: 'slatehollow', name: 'The Way Behind the Water'}},
      {k: 'rope', again: true, by: ['Marnie Croft', 'slate-cutter'], who: 'A slate-cutter', short: 'the hand-rope behind Eyre Force has gone, and the cutters go that way to work',
        text: 'The cutters go to work by the ledge behind Eyre Force, with a hand on a rope the whole way, and the winter has had the rope. A new one wants stringing from both sides at once, and they are short of hands that do not mind getting wet.',
        say: 'You pull from your side, we pull from ours, and we meet in the middle. If you cannot see the person you are pulling to, do not worry. Nobody ever has.',
        went: 'The Company splits at Eyre Force to take the new rope in from both sides of the water; {hero} goes first along the ledge with the end round one wrist.',
        done: 'There is a new rope behind Eyre Force and forty people will get to work dry on one side at least. The cutters told them everything they know about falling stone, which is a good deal.', gift: {boon: 'warned'}}],
    what: 'A beck that comes off the fell in one leap by the road to Slatebridge, over a cliff so undercut that you can walk behind the water and come out on the other side.',
    say: ['The Company goes behind Eyre Force, in at one side and out at the other; {hero} stops in the middle and has to be fetched.',
      'On the way to {dest} the Company stops at the foot of Eyre Force to fill the water skins, and {hero} fills a boot as well.',
      'There is a bow in the spray of Eyre Force when the Company comes by; {hero} walks round it to see whether it moves. It does.']},
  {id: 'whalestrand', name: 'The Whale Strand', kind: 'strandwhale', x: 4224, y: -1194, region: 'skerry', road: ['p_whalesend', 'n_whalestrand'], on: 'the shore track south of Whalesend', near: 'whalesend', act: 'look', keep: 'sg_baleencomb', legend: 'we-whale', scene: 'sight_whalestrand',
    asks: [
      {k: 'tide', by: ['Sidsel Corrin', 'net-mender'], who: 'A net-mender', short: 'a whale has come ashore alive on the Whale Strand, and the tide is hours off',
        text: 'A whale has come ashore on the strand south of Whalesend, and it is alive. The tide left it there at first light and will not be back until evening. Sidsel Corrin and a handful of others are keeping it wet with buckets, and want backs, hands and anything that will hold water.',
        say: 'My grandfather would have rung the bell and fetched the knives. I have fetched a bucket. There are five of us and one is seven years old, so I would be glad of you.',
        went: 'The Company comes over the dune and sees what is lying on the sand; {hero} is halfway down to it before anybody has said a word.',
        done: 'They kept it wet, dug it a pool to lie in, and when the water came back everybody put a shoulder to it. It went. The digging had opened the sand as well: under the strand is the old whalers\' slip, and an arch that goes back into the Old Whaling Hold.', gift: {way: 'whalesendhold', name: 'The Whalers\' Slip'}},
      {k: 'night', again: true, by: ['Tam Rusk', 'old whaler'], who: 'An old whaler', short: 'somebody is drumming whales ashore by night on the Whale Strand',
        text: 'Three nights running there has been drumming under the water off the Whale Strand, and each night the pod is closer in. Somebody means to have it aground by morning and be away with the oil before Whalesend is up. The town will stand in the surf with lanterns and turn the whales, if somebody will see to the drummers.',
        say: 'I know that drum. I beat it myself for eleven years. You put it under the water and it frightens them the one way you have left open. I would like to hear it stop.',
        went: 'The Company comes along the edge of the surf in the dark, towards a row of lanterns and a sound that {hero} can feel through both boots.',
        done: 'The drum is at the bottom of the sound and the whales are back in deep water. The drummers left their chart behind, with every inlet and back way on this coast pricked out on it, and Tam Rusk says the Company may as well have the good of it.', gift: {boon: 'chart'}}],
    what: 'A long pale beach south of Whalesend where the whales have always come in, some to feed and some by mistake. Old ribs stand in the sand at one end.',
    say: ['The Company walks the length of the Whale Strand and back; {hero} stands inside a rib and is not as tall as it is.',
      'On the way to {dest} the Company sits a while above the Whale Strand, and {hero} is the only one looking the right way when something breathes out there.',
      'The tide is a long way out at the Whale Strand; {hero} writes a name in the sand, very large, and will not say whose.']},
  {id: 'whitepools', name: 'The Whitecrown Pools', kind: 'terraces', x: 824, y: -644, region: 'rimefields', road: ['r_saddle', 'v_merefrost'], on: 'the road from Whitecrown Saddle to Merefrost', near: 'merefrost', act: 'look', keep: 'sg_poolrim', scene: 'sight_whitepools',
    asks: [
      {k: 'bathers', by: ['Una Carrick', 'herder'], who: 'A herder', short: 'the herd will not come down to the Whitecrown Pools, and there are strangers in the water',
        text: 'The Merefrost herds come down to the warm ground at the Whitecrown Pools when the nights turn. This year they stand up on the snow and will not come. Una Carrick has been camped there three nights and says there are people sitting in the big pool in the steam, who were not there at supper and are gone by breakfast.',
        say: 'They sit very well. That is what I noticed. Nobody splashes, nobody scratches. I said good evening, and one of them turned its head the whole way round to hear me.',
        went: 'The Company comes to the fire by the Whitecrown Pools at the thick of the steam; {hero} counts the heads in the water, and then counts the Company.',
        done: 'The people in the pool were the drowned of old Merefrost, come up the warm drain to sit out the cold. They have been put back to rest. With the big pool let down there is a stair in it, and the drain goes all the way to the Mere Cellars. The herd was down on the warm ground by morning.', gift: {way: 'merefrostcellars', name: 'The Warm Drain'}},
      {k: 'soak', again: true, by: ['Jonas Birk', 'pool-keeper'], who: 'The keeper of the pools', short: 'a slab has come down over the sluice, and the big pool at Whitecrown is freezing',
        text: 'A slab of the white stone has slid down over the sluice at the Whitecrown Pools and the hot water has nowhere to go. The big pool has ice on it for the first time anybody can remember, and Merefrost has washed its blankets there for three hundred years.',
        say: 'I can shift a bucket. I can shift a drunk. That I cannot shift. Bring six, and bring them with their boots easy to get off, because I pay in hot water.',
        went: 'The Company comes down beside the white terraces to a pool with ice on it; {hero} knocks on the ice and somebody knocks back, but it is only Jonas Birk with a chisel.',
        done: 'The slab is off, the sluice is running, and the big pool at Whitecrown is hot from edge to edge. The Company sat in it to the knees until it was dark, on the orders of the keeper, and was sent off with a hot supper in a pail.', gift: {boon: 'stores'}}],
    what: 'Hot springs that have built themselves a white hill on the road to Merefrost, basin over basin, and spill down it into blue pools that never freeze.',
    say: ['The Company sits round the big pool at Whitecrown with its boots off; it is some time before {hero} can be got to put them on again.',
      'On the way to {dest} the Company stops at the Whitecrown Pools, and {hero} washes a shirt, which freezes on the way back to the road.',
      'Reindeer are lying all over the warm ground at the Whitecrown Pools when the Company comes by; {hero} walks round every one of them.']},
  {id: 'stairoak', name: 'The Stair Oak', kind: 'oak', x: 3564, y: -358, region: 'deepweald', road: ['v_honeyhallow', 'v_woodwards'], on: 'the road from Honeyhallow to Woodwards\' Lodge', near: 'woodwards', act: 'look', keep: 'sg_oakletter', scene: 'sight_stairoak',
    asks: [
      {k: 'post', by: ['Aldith Moss', 'post-keeper'], who: 'The woman who keeps the forest\'s post', short: 'the letters left in the Stair Oak have been going missing',
        text: 'Nobody carries letters in the Deepweald. You leave them on the shelf in the hollow of the Stair Oak, and whoever is going that way takes them on. It has worked for longer than anybody has been alive, and since last month the shelf has been empty every morning.',
        say: 'I do not mind about mine. I know what mine said. But there is a man at the far side of the wood who thinks his daughter has stopped writing.',
        went: 'The Company goes up the stair of the Stair Oak before dark and sits down to wait, and {hero} is told twice to stop breathing so loudly.',
        done: 'They came for the letters with a lantern, and the Company came down on them from the stair. They wanted the ones that say when people will be away from home. In the sack, under the letters, was a woodward\'s old drawing of the back way in to the Woodwards\' Tower.', gift: {way: 'woodwardstower', name: 'The Coppice Hatch'}},
      {k: 'prop', again: true, by: ['Wilf Garrow', 'woodward'], who: 'A woodward', short: 'the Stair Oak\'s great limb is coming down, and the prop is too heavy for the woodwards',
        text: 'The biggest limb on the Stair Oak has started to talk. It has to be held up before the next wind, and there is a prop cut for it, the trunk of a whole young ash. It wants walking upright on two ropes, and the lodge has four people who can pull.',
        say: 'It has dropped two inches since the spring. I know that because I have been lying awake listening to it. It is a mile off, and I can hear it.',
        went: 'The Company takes the ropes either side of the Stair Oak; {hero} is put at the foot of the prop and told not to look up.',
        done: 'The limb is held, and the woodwards say it will see them all buried. They would not hear of the Company going off with what they came with.', gift: {boon: 'stores'}}],
    what: 'The oldest oak in the Deepweald, by the road to Woodwards\' Lodge: hollow, shingled like a roof where its bark has gone, held up on poles, with a stair up to a little room inside it and a shelf at its foot where the forest leaves its letters.',
    say: ['There is a letter for somebody in {dest} on the shelf in the Stair Oak, so the Company takes it on. {hero} does not read it, and says so several times.',
      'The Company goes up the stair of the Stair Oak and stands in the room inside it; {hero} can touch both walls, and does.',
      'It rains on the road to {dest}, but not under the Stair Oak. {hero} walks all the way round it to find where the rain starts.']},
  {id: 'ringingbowl', name: 'The Ringing Bowl', kind: 'glassbowl', x: 2292, y: -256, region: 'shatter', road: ['r_notch2', 'c_starfall'], on: 'the Starfall Road', near: 'mattock', act: 'look', keep: 'sg_glasstear', scene: 'sight_ringingbowl',
    asks: [
      {k: 'tapping', by: ['Dunna Pell', 'glass-picker'], who: 'A glass-picker', short: 'something is tapping under the floor of the Ringing Bowl',
        text: 'The glass-pickers of Mattock\'s Rest work the Ringing Bowl for drops of star-glass, and two of them have not come home from it. There is no sign of them. But if you lie down on the floor of the bowl and keep quiet, something underneath it is tapping.',
        say: 'Nine taps, then it stops, then nine. My brother counts like that when he is frightened. He thinks nobody has noticed.',
        went: 'The Company climbs down into the Ringing Bowl from both sides and everybody lies flat on the glass; {hero} is asked to take off anything that clinks.',
        done: 'There was a hollow under the glass, and the pair of them had gone through the thin part and been sitting in it for two days. They are out. They were not alone down there, they say: the hollow goes on, and it comes out in the Claim Shafts.', gift: {way: 'claimshafts', name: 'The Hollow Under the Glass'}},
      {k: 'heap', again: true, by: ['Jory Tamblyn', 'claim-keeper'], who: 'The keeper of the claims book', short: 'there is a heap in the Ringing Bowl that nobody put there',
        text: 'Every heap of glass at the Ringing Bowl has somebody\'s name on it in the claims book. There is one more heap than there are names. Nobody has touched it, because whoever takes from another picker\'s heap does not work here again, and nobody will say it is theirs.',
        say: 'I have asked everybody. I have asked them twice. It was against the far wall last week. Heaps do not do that.',
        went: 'The Company walks down into the Ringing Bowl at dinner time and sits down to eat beside the heap, since there is nothing to see; {hero} leans on it.',
        done: 'It was not a heap. It is now four heaps, with four names on them, and everybody is pleased. The claims book had a drawing of the shafts in the back of it, and the Company was let copy it.', gift: {boon: 'chart'}}],
    what: 'A bowl of black glass beside the Starfall Road, as wide as a market square. Something fell here long ago, and the splash it made set hard before it could come down. Tap it anywhere and the whole of it rings.',
    say: ['{hero} drops a spoon in the Ringing Bowl, and the Company hears about it all the way to {dest}.',
      'The Company stops at the Ringing Bowl at sundown, when the light comes through the thin glass along the top. {hero} has to be called twice.',
      'The Company eats its dinner in the Ringing Bowl, out of the wind. {hero} asks for the salt, and the bowl asks for it too.']},
  {id: 'iceface', name: 'The Ice Face', kind: 'icefront', x: 1470, y: -1441, region: 'hoarfast', road: ['v_houndsgarth', 'c_frostwold'], on: 'the Hoarfast Way', near: 'houndsgarth', act: 'look', keep: 'sg_harnessbell', scene: 'sight_iceface',
    asks: [
      {k: 'floe', by: ['Kari Ness', 'ice-cutter'], who: 'An ice-cutter', short: 'an old cutter has gone off on a loose cake at the Ice Face',
        text: 'The cutters of Houndsgarth saw their ice out of the lake under the Ice Face. This morning a cake came away with Kari Ness\'s father sitting on it, eating his breakfast. He is in the middle of the black water, he cannot swim, and the edge will not hold anybody who stands up on it.',
        say: 'He says he is quite comfortable. He says that is the best seat on the lake. He has been saying it for four hours and he has stopped shaking, and I do not like that he has stopped shaking.',
        went: 'The Company lays a ladder out over the black water at the Ice Face, and {hero} goes along it on hands and knees while everybody else holds the end.',
        done: 'Ulrik Ness is home by the stove and has been told never to do it again. He says the same of the stove. The cutters filled the Company\'s packs before they would let it go.', gift: {boon: 'stores'}},
      {k: 'tusk', again: true, by: ['Kari Ness', 'ice-cutter'], who: 'An ice-cutter', short: 'something digs at the Ice Face by night, where the mammoth is',
        text: 'There is a mammoth in the Ice Face. It has always been there, and the cutters take their hats off to it. Every morning this week there has been a fresh hole dug in the ice under its feet, a little nearer to it each time, and the dogs in the village will not go down to the lake.',
        say: 'It is ours. I know it is dead. I know it is in the ice. My grandmother told it good night, and so do I, and I want to know what is digging at it.',
        went: 'The Company crosses the lake to the Ice Face after dark without a lantern, and {hero} can hear the digging before anybody can see it.',
        done: 'They were hounds, big ones, gone wild, and digging for meat. When they ran, the last of the ice came down, and the mammoth was wearing a harness. There is a maker\'s plate on it, from the old Houndmaster\'s Kennels, and a drawing of the gate the beasts were led out by.', gift: {way: 'houndkennel', name: 'The Mammoth Gate'}}],
    what: 'The front of the great ice, standing over its own lake beside the Hoarfast Way. The cutters saw their blocks out of the lake at its foot. There is a mammoth in the wall, whole, looking out.',
    say: ['{hero} puts both hands on the Ice Face to see how cold it is, and has to be helped off it.',
      'The Company stops to warm itself at the cutters\' fire under the Ice Face. Everybody says good day to the mammoth. {hero} says it twice.',
      'The ice talks all the while the Company is at the Ice Face. {hero} asks what it is saying, and the cutters say it is saying mind your feet.']}
].filter(S => !['stairoak', 'ringingbowl'].includes(S.id));      // (held back till they look as they should)
export const sightById = id => SIGHTS.find(s => s.id === id) || null;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* where the path passes nearest a point: {d, l} (d map pixels, l the share of the path's length there) */
function nearest(path, x, y){ let L = 0, total = 0; for (let i = 1; i < path.length; i++) total += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  let best = {d: Infinity, l: 0}; if (!total) return best;
  for (let i = 1; i < path.length; i++){ const [x1, y1] = path[i - 1], [x2, y2] = path[i], dx = x2 - x1, dy = y2 - y1, s = Math.hypot(dx, dy);
    const t = s ? clamp(((x - x1)*dx + (y - y1)*dy)/(s*s), 0, 1) : 0, d = Math.hypot(x - x1 - dx*t, y - y1 - dy*t); if (d < best.d) best = {d, l: (L + s*t)/total}; L += s; }
  return best; }
/* the share of the journey's moving time where the path's length share is l, and how it travels there (null: not
   on foot or by coach) */
function timeAt(legs, l){ if (!legs || !legs.length) return {t: l, mode: 'foot'};
  for (const L of legs){ if (L.l1 <= L.l0) continue; if (l >= L.l0 - 1e-6 && l <= L.l1 + 1e-6){ const t = L.t0 + (L.t1 - L.t0)*clamp((l - L.l0)/(L.l1 - L.l0), 0, 1);
    return L.mode === 'foot' || L.mode === 'coach' ? {t, mode: L.mode} : null; } }
  return null; }
/* is the Company free to stop on this journey (o: {pick, mend, carry, why})? */
export function mayStop(g, party, o = {}){ const R = g.realm, now = g.clock || 0;
  if (o.pick || o.mend || o.raid || o.hunt || o.epic) return false;
  if ((o.carry || []).length) return false;      // the wounded travel with it: on to the healers or the camp
  if ((R.raids || {}).plan || (R.raids || {}).live) return false;      // the hall threatened (a rival's raid or the Cult's assault)
  const C = (g.company && g.company.members) || [];
  for (const n of [...new Set([...(party || []), ...C])]){ const h = g.heroes[n]; if (h && (h.injuredUntil || 0) > now && h.graveUntil && h.graveUntil >= h.injuredUntil) return false; }
  if ((R.rejoin || []).some(q => C.includes(q.name) && (q.phase === 'mend' || q.phase === 'healers'))) return false;
  return true; }
/* the sight the Steward stops at on this journey, as a road event to put with the others (or null). path: the planned
   way (its points and legs, as sim/company.js pathBetween and sim/travel.js withNights give them). o.send: the sight the
   Company was sent to (sim/sightasks.js), stopped at for certain; so is one somebody asks for them at, when the way passes */
export function sightOnWay(g, path, party, o = {}){
  if (!path || path.length < 2 || path.door || !(party || []).length || (!o.send && !mayStop(g, party, o))) return null;
  const S0 = fixSights(g), today = dayNo(g), care = (g.charter || {}).care || 'Balanced', p = SIGHT.p[care] != null ? SIGHT.p[care] : SIGHT.p.Balanced;
  const cands = [];
  const NA = askNow(g);
  for (const S of SIGHTS){ if (o.send && S.id !== o.send) continue; const last = S0.last[S.id], ask = NA && NA.S === S; if (!o.send && !ask && last != null && today - last < SIGHT.every) continue;
    const N = nearest(path, S.x, S.y), det = 2*N.d/WALK_PX; if (o.send){ if (path.via != null) N.l = path.via; } else if (det > (ask ? ASK.detour : SIGHT.detour) || N.l < .04 || N.l > .96) continue;
    const at = timeAt(path.legs, N.l) || (o.send ? {t: N.l, mode: 'foot'} : null); if (!at || (!o.send && (at.t < .03 || at.t > .97))) continue; cands.push({S, N, det, at, sure: !!(o.send || ask)}); }
  if (!cands.length) return null;
  cands.sort((a, b) => b.sure - a.sure || a.at.t - b.at.t);
  const c = cands[0], r = rng(hashSeed('sightstop', g.realm.seed, (g.clock || 0) | 0, c.S.id));
  if (r() >= p && !c.sure) return null;
  const [h0, h1] = SIGHT.hours, stay = Math.round((h0 + r()*(h1 - h0))*4)/4, walk = Math.round(c.det/2*HOUR);
  const e = {id: 'sight', sight: c.S.id, at: c.at.t, mf: c.at.t, mode: c.at.mode, detour: 0, halt: Math.round(stay*HOUR) + walk*2, walk, stay: Math.round(stay*HOUR), to: o.to || null, res: {luck: 1}};
  const den = !!(c.S.explore && r() < c.S.explore.p), A = sightAsk(g, c.S), branch = A ? A.A.k : den ? 'den' : 'look';      // what is met there: the ask's own, beasts denning (SF5, iq-m5-353), or nobody
  if (c.S.scene || den){ const X = stageSight(g, c.S, party, hashSeed('sightx', g.realm.seed, (g.clock || 0) | 0, c.S.id), branch);      // a place with a scene of its own is always seen, fight or no fight
    if (X){ e.branch = branch; e.scene = X.scene; e.vars = X.vars; e.won = X.won; if (X.hpOf) e.hpOf = X.hpOf; e.halt = Math.max(e.halt, Math.round(X.scene.time) + walk*2 + 4); } }
  return e;
}
/* the stop's own place in the journey's events (sim/trip.js): put it in order by where it falls on the way */
export function addSight(events, e){ if (!e) return events; events.push(e); events.sort((a, b) => (a.mf != null ? a.mf : a.at) - (b.mf != null ? b.mf : b.at)); return events; }
const pick = (r, a) => a[Math.floor(r()*a.length)];
const listNames = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || 'the Company';
/* the Company reaches the sight (sim/trip.js roadEvent). Where the place has a scene to watch, what came of it is told once
   the scene is over (sightsDue, each step of the journey), never before it has been seen */
export function sightMet(g, T, e){ e.firedAt = g.clock; const S = sightById(e.sight); if (!S || !e.scene) return sightFire(g, T, e);
  T.lastEvent = {text: `At ${S.name.replace(/^The /, 'the ')}`, at: g.clock}; return null; }
export function sightsDue(g, T, all){ for (const e of T.events || []) if (e.sight && e.scene && e.firedAt != null && !e.told && !e.card && (all || g.clock >= e.firedAt + (e.walk || 0) + e.scene.time)) sightFire(g, T, e); }
/* what came of the stop: the set piece, the lift, now and then one thing more, or what was asked for there (sim/sightasks.js) */
export function sightFire(g, T, e){
  if (e.firedAt == null) e.firedAt = g.clock; e.told = true; const S = sightById(e.sight); if (!S) return null;
  const R = g.realm, S0 = fixSights(g), party = (T.party || []).filter(n => g.heroes[n]), r = rng(hashSeed('sightfire', R.seed, (T.start || 0) | 0, S.id));
  const hero = party.length ? pick(r, party) : null, dest = T.kind === 'move' ? ((placeById(T.dest) || {}).name || 'the hall') : 'the contract';
  const NA = sightAsk(g, S), asked = !!(NA && e.branch === NA.A.k), lost = e.won === false;
  const text = [pick(r, S.say)].map(t => asked ? NA.A.went : t)[0].replace(/\{hero\}/g, hero || 'one of them').replace(/\{dest\}/g, dest), extra = [];
  const lift = SIGHT.mood[0] + r()*(SIGHT.mood[1] - SIGHT.mood[0]); for (const n of party){ const h = g.heroes[n]; h.mood = clamp((h.mood || 0) + lift, -1, 1); }
  // one thing more, now and then: the keepsake (once), a legend heard (once), the nearest place's regard
  const what = [];
  if (S.keep && !owned(g, S.keep)) what.push(['keep', SIGHT.curioP]);
  if (S.legend){ const L = fixLife(g), lg = legendById(S.legend, R.seed); if (lg && !(L.legends || {})[lg.id]) what.push(['legend', SIGHT.legendP]); }
  what.push(['regard', SIGHT.regardP]);
  for (const [k, q] of what){ if (r() >= q) continue;
    if (k === 'keep'){ const c = findCurioId(g, S.keep, S.near, hero, `Found at ${S.name.replace(/^The /, 'the ')} by ${hero || 'the Company'}`); if (c){ extra.push(`${c.name.replace(/^./, m => m.toUpperCase())} goes in the Company's pack for the cabinet.`); break; } }
    if (k === 'legend'){ const lg = legendById(S.legend, R.seed), P = lg && placeById(lg.place); if (lg && hearLegendFrom(g, lg, S.near)){ extra.push(`They hear there the tale of ${lg.name.replace(/^The /, 'the ')}${P ? ` from ${P.name}` : ''}: it is in the quest book's LEGENDS now.`); break; } }
    if (k === 'regard'){ const L = fixLife(g), rec = L.places[S.near] || (L.places[S.near] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}); addRegard(rec, SIGHT.regard); extra.push(`${placeById(S.near).name} hears of it kindly.`); break; } }
  if (asked){ if (lost) extra.push('The Company was driven out and came back to the road bruised.'); extra.push(...askSettle(g, S, !lost));
    if (!lost){ const L = fixLife(g), rec = L.places[S.near] || (L.places[S.near] = {visits: 0, regard: 0, price: 1, fest: -1, last: -1}); addRegard(rec, SIGHT.regard*2); } }
  else if (S.explore){ const X = S.explore;      // walked through (SF5): the beasts, the cache, the keepsake
    if (e.scene && e.branch !== 'look') extra.unshift(lost ? `Beasts were denning there and drove the Company out; they came back to the road bruised and empty-handed.` : `Beasts were denning there; the Company put them down and searched the place.`);
    if (!lost){ const coins = X.coins[0] + Math.floor(r()*(X.coins[1] - X.coins[0] + 1)); earn(g, coins, 'other'); extra.push(`A cache in the ruin: ${coins} gold in old coin.`);
      if (S.keep && !owned(g, S.keep) && !extra.some(t => /cabinet/.test(t)) && r() < .5){ const c = findCurioId(g, S.keep, S.near, hero, `Found at ${S.name.replace(/^The /, 'the ')} by ${hero || 'the Company'}`); if (c) extra.push(`${c.name.replace(/^./, m => m.toUpperCase())} goes in the Company's pack for the cabinet.`); } }
    else for (const n of party){ const h = g.heroes[n]; h.mood = clamp((h.mood || 0) - .05, -1, 1); } }
  S0.last[S.id] = dayNo(g); S0.log.push({id: S.id, day: dayNo(g), to: dest, hero, ...(asked ? {ask: e.branch, won: !lost} : {})}); if (S0.log.length > SIGHT.log) S0.log.splice(0, S0.log.length - SIGHT.log);
  if (e.hpOf){ T.mods = T.mods || {}; const H = T.mods.hpOf = T.mods.hpOf || {}; for (const [n, f] of Object.entries(e.hpOf)) H[n] = Math.min(H[n] ?? 1, f); }      // hurt there, they carry it to the dungeon (as sim/events.js fireRoad)
  R.feed.push({day: dayNo(g), text: [text, ...extra].join(' '), good: true, sight: S.id}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80);
  T.lastEvent = {text: `At ${S.name.replace(/^The /, 'the ')}`, at: g.clock};
  e.card = {text, gold: 0, renown: 0, mood: lift, draughts: 0, hurt: Object.entries(e.hpOf || {}).filter(([, f]) => f < .8).map(([n]) => n), detour: 0, luck: e.won === false ? -1 : 1, lost: e.won === false, dest, extra};
  delete T.sight; if (S0.sent && S0.sent.id === S.id) delete S0.sent;
  if (globalThis.__IQ_SIGHT) globalThis.__IQ_SIGHT.push({day: dayNo(g), id: S.id, h: e.halt/HOUR, to: dest});      // (the tools count the stops)
  return text;
}
/* the stop under way now (the Company at the sight, or walking there and back): {e, S, u} (u: clock seconds into it), or null */
export function sightNow(g){ const T = g.realm && g.realm.trip; if (!T || (T.phase !== 'out' && T.phase !== 'back')) return null;
  for (const e of T.events || []) if (e.sight && e.firedAt != null && e.halt && g.clock - e.firedAt < e.halt){ const S = sightById(e.sight); if (S) return {e, S, u: g.clock - e.firedAt}; }
  return null; }
/* where the Company is drawn during the stop, from its point on the road (base, map pixels): walking out to the sight,
   standing by it (a few paces short, on the road's side, so the picture shows), walking back */
export function sightPos(g, base){ const N = sightNow(g); if (!N || !base) return null; const {e, S, u} = N, w = Math.max(1, e.walk || 0);
  const dx = base[0] - S.x, dy = base[1] - S.y, d = Math.hypot(dx, dy) || 1, by = [S.x + dx/d*Math.min(7, d), S.y + dy/d*Math.min(7, d)];
  const k = u < w ? u/w : u > e.halt - w ? (e.halt - u)/w : 1, f = clamp(k, 0, 1);
  return [base[0] + (by[0] - base[0])*f, base[1] + (by[1] - base[1])*f]; }
/* the last stop the Company made, within a few days (the talk bank's) */
export function lastSight(g, days = 3){ const S0 = g.realm && g.realm.sights; if (!S0 || !S0.log || !S0.log.length) return null; const q = S0.log[S0.log.length - 1];
  return dayNo(g) - q.day <= days ? Object.assign({S: sightById(q.id)}, q) : null; }
/* the card's lines (view/groupsheet.js): what it is, where, who asks for the guild there, when the Company last stopped */
export function sightLines(g, S){ const out = [S.what], last = ((g.realm.sights || {}).last || {})[S.id], P = placeById(S.near), N = sightAsk(g, S);
  if (N){ const d = askDays(g, N); out.push({ask: `${N.A.who} of ${P.name} asks for the guild. ${N.A.text}`}); out.push(`It can wait ${d === 1 ? 'one more day' : `${d} more days`}.`); }
  out.push(`Just off ${S.on}${P ? `, not far from ${P.name}` : ''}.`);
  if (last != null){ const ago = dayNo(g) - last; out.push(`The Company was last here ${ago === 0 ? 'today' : ago === 1 ? 'yesterday' : `${ago} days ago`}.`); } else out.push('The Company has not been here yet.');
  return out; }
const roadWords = S => `on ${S.on}`;
/* where on the map (for the tools and the map) */
/* the sight it was sent to and has not reached yet, or null */
export const sightAhead = T => T && T.sight && (T.events || []).some(e => e.sight === T.sight && e.firedAt == null) ? T.sight : null;
export const sightPt = S => [S.x, S.y];
/* the policing's eyes: every sight's road stretch named by real nodes */
export const sightRoadsKnown = () => SIGHTS.every(S => S.road.every(n => NODES[n]));
/* the tips (view/tips.js adds them) */
export const SIGHT_TIPS = Object.assign({
  sights: {title: 'Sights', what: 'Places by the roads that are neither towns nor dungeons: a stone ring, an old battlefield, a hermit\'s cell, a white horse cut in a down. A stop on the way, an hour or two.',
    forWhat: 'Spirits lift, and now and then a keepsake, a legend or a town\'s kind word. Now and then somebody near by asks for the guild at one: what comes of that is found nowhere else, a hidden way into a dungeon or a help carried into the next. Never renown or experience.',
    how: 'Tap one on the MAP and SEND THE COMPANY, and take it back until it is there. The Steward stops at one himself when the road passes close, once a month at most, and goes on purpose when somebody asks and it is near; never while the hall is threatened or the wounded need the healers.', page: 'sights'}},
  Object.fromEntries(SIGHTS.map(S => ['sight:' + S.id, {title: S.name, what: S.what, forWhat: 'A stop on the way: the heroes\' spirits lift, and now and then a keepsake, a legend or the regard of ' + ((placeById(S.near) || {}).name || 'the town near by') + '.',
    how: `Tap it on the MAP and SEND THE COMPANY. The Steward stops here himself now and then when the Company passes ${roadWords(S)}, at most once a month${S.asks ? ', and goes on purpose when somebody near by asks for the guild here' : ''}.`, page: 'sights'}])));
