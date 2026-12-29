/* The guild hall as a place: the grand hall of sim/hallgrid.js (it grows with the guild's rank), its rooms furnished by
   tier, and the people in it going about their day: heroes training at the dummies and the archery butts, sparring,
   building, resting in the tavern and the garden, sleeping in the barracks at night, guards standing watch in the vault
   level below; and the hall's staff at work (the smith at the anvil, the cook at the hearth, the priest at the altar,
   the scribe, the healer, the quartermaster, the gate wardens, the gardener). Daylight follows the hall clock.
   Cosmetic only: it reads the guild and never changes it, so it can use Math.random freely. */
import { ESTATE_GATE, estateGateV } from './estategate.js';      /* the estate's stone gate (12 Dec) */
import { seatCountry, seatMirror } from '../sim/newseat.js';      // Moving the Seat
import { EVERY, houseLine, guildLine, ctxOf } from '../sim/everyday.js';
import { sombre } from './lifetalk.js'; import { Chatter, bubbleOn, TALKY, CHAT, remark, hearer, stillHeard, idleLife } from './chatter.js';      /* several talks at once (24 Dec) */
import { Mishaps } from './mishaps.js'; import { greets, meet } from './bodytalk.js';      /* a friend just home is gone over to (28 Dec) */
import { isTrue, keepTrue } from '../sim/talktruth.js';      /* a line is true when it shows */
import { groupLine } from '../sim/talkhook.js';      /* the household on what just happened (TK5) */      /* everyday small talk (TK, iq-m5-307) */
import { WD, watchMap } from '../sim/watchdog.js';
import { isRanged, isHealer, isTank, isFront } from '../sim/classes.js';
import { heroChat, heroExchange, followOn } from '../sim/chitchat.js';
import { staffGrow } from '../sim/growtalk.js';      // the staff on the guild growing (iq-m5-201)
import { otherLine, TALKBANK_TUNE, guardWord } from '../sim/talkbank.js';
import { shelf } from '../sim/curios.js';
import { findPath, los, passable } from '../sim/path.js';
import { injured, DAY } from '../sim/hall.js';
import { buildHall, LANES, EAST_LANES, memorialPlot as plot0, WARD_GATE, MUSTER, DRILL, WARD, WALL_RING, qmx, rootsMark, spireMark, HALL_RULES } from '../sim/hallgrid.js';
import { squiresFor } from './squireview.js';
import { turnTo } from './steady.js';
import { crowdStep } from './crowd.js';
import { gateShut } from '../sim/gateshut.js';
import { beginLeave, arriveGroups, beginArrive, cancelLeave, leaveTick, leaveWords, looking, LEAVE } from './leave.js';
import { laneMid } from './ground.js';
import { RAIDROAD } from './raidroad.js';
import { RIDER_COLS, biersOf, layBiers, respectsJob, riderHall, riderInfo, riderJob, riderStage } from './riderhall.js';      // those who rode for the hall, still here in the morning (29 Dec)
import { rideHall } from './ridehall.js';      // rides seen (15 Dec)
import { squadOf } from '../sim/squads.js'; import { nightDuty } from '../sim/nightorders.js';      // the squads coming home and setting out each as their own group (iq-m5-410)      // setting out together by the gate (iq-m5-194)
import { lettingGo } from '../sim/dismiss.js';      // a hero let go walks out by the gate (iq-m5-280, view only)
import { seatBook, book as bookSeat, land, rise, unseat, seatStep, sweep, SIT } from './seating.js';
import { decorOn, guildCols, liveryKey, heraldryOf, finishKey, finishesOf, FINISH_ROOMS } from '../sim/livery.js';      // the guild's livery and decor (Treasury II, H4: cosmetic)
import { HERALDRY_EMS } from '../sim/heraldry.js';      // a rival's hall in its own colours and charge (iq-m5-276)
import { dressRival, rivalLook, rivalPieces } from './rivalhall.js';      // every guild's hall its own (iq-m5-276)
import { captainsOf } from '../sim/muster.js';      // the captains at the war table (iq-m5-276)
import { wingsKey } from '../sim/wings.js';
import { memorialState } from '../sim/monuments.js';
import { trainerNow, TRAINERS, TRAINER_SAY } from '../sim/trainers.js';
import { weatherAt, dayNo, HOUR } from '../sim/realm.js';
import { guardShift, trophyLook, trophyTier } from '../sim/vault.js';
import { spotsOf, placeTrophies, trophyClass, doorCells } from './trophyplace.js';      // where every trophy hangs (iq-m5-335l)
import { trophiesSeen, bannersSeen } from '../sim/tourneyseen.js';      // the tourney's cup, laurels and banner hung once their bout has played (15 Dec)
import { glowOf, trophyKey } from './trophyread.js';      // the trophy hall's glow, taps and the great hall's best few (iq-m5-311)
export { buildHall };
import { moodWord } from '../sim/people.js';
import { voiceFor, speak, freshPick, saidLately } from '../sim/voices.js';
import { art, artSteps, artReady, LOFT_Z } from './propart.js';
import { seasonTag, makeSpec, painted, isPainted, guildKey } from './buildart.js';
import { guildPole } from './bannerart.js';      // the guild's banner on its poles (iq-m5-066e)
import { footOf, isTree, as3d, inside3d, isSolid, lightSpec, lightOf, faced, frontOf, DIRS } from '../world/catalogue.js';
import { setArms, setNight, setTaken } from './walldeco.js';      // the guild's arms on its shields and tapestries (iq-m5-073)
import { setAscHang } from './hallrooms.js';
import { setAscWall } from './walldeco.js';
import { wreckMark, wreckStage, wreckedNow, clawWalls, dressWrecks, hordeMess } from './wreckart.js';      // rooms monsters wrecked, and the masons mending them
import { SKIN, HAIR } from './bustrig.js';
import { lookOf } from './herolook.js';
/* an Ascended hero's own colours for their banner and likeness (R9): the calling's, the path's form's, an emblem by path,
   skin and hair from their name */
const ASC_CALL = {knight: '#e8b04a', ranger: '#4e8a3a', mage: '#3a64b0', cleric: '#e8e8f4', paladin: '#d8a83a', berserker: '#b8402a', rogue: '#5a5a6a', warlock: '#4a7a3a', bard: '#b05a8a'};
const ASC_EM = {guardian: 'tower', warlord: 'sword', templar: 'crown', lightwarden: 'sun', bloodrager: 'wolf', ravager: 'skull', beastmaster: 'stag', sharpshooter: 'raven', assassin: 'moon', trickster: 'rose', pyromancer: 'anvil', frostweaver: 'star', oracle: 'key', inquisitor: 'sun', demonologist: 'skull', hexblade: 'moon', skald: 'raven', minstrel: 'rose'};
const ASC_PATH = {guardian: '#c8d6e8', warlord: '#ffc860', templar: '#ffeebe', lightwarden: '#ffd66e', bloodrager: '#dc2e34', ravager: '#ff8034', beastmaster: '#aadcff', sharpshooter: '#ff5c48', assassin: '#8ce860', trickster: '#c896ff', pyromancer: '#ff7828', frostweaver: '#aae2ff', oracle: '#d6ceff', inquisitor: '#ffdc8c', demonologist: '#be60ff', hexblade: '#7ed660', skald: '#ffce82', minstrel: '#aaf0be'};
const hexOf = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
const ascLook = (n, h, r) => { const L = lookOf(n, h.cls); return [ASC_CALL[h.cls] || '#e8b04a', ASC_PATH[h.sub] || '#5a3a2a', ASC_EM[h.sub] || 'star', (SKIN[L.tone] || SKIN.fair).map(hexOf), (HAIR[L.col] || HAIR.brown).map(hexOf), r, h.cls]; };
import { furnishRooms, layRugs, hangWalls, setFinishes, setFameWall, setTakenWall, greatHall, lodgingExtras, wallHearths, sightBay, hxDress, hxPrune } from './hallrooms.js';
import { feastHall } from './feasthall.js';
import { eatRooms } from './eathall.js';
import { dressVault, vaultKey } from './vaultdress.js';      // the treasure room filled by what it truly holds (iq-m5-311)      // every room furnished, its back walls hung (iq-m5-073)
import { wallOf, fameKey } from '../sim/fame.js';      // the Hall of Fame's honours on the walls (iq-m5-191)
import { NATURE, SEASON, seasonOf } from '../world/rules.js';
import { dressEstate } from './estate.js'; import { outTags } from './outtags.js';
import { lightQuarter, lightsTick } from './quarterlights.js';      // the Quarter lit at night (BC1, iq-m5-306)      // the grounds made full (iq-m5-195)
import { sitesOf, siteWalls, siteDress, siteWork, WORK_AT, workWords, siteSay, siteLine, siteRemark, SITE_MOOD, SITE_TALK, talkKey } from './buildsite.js';
const SITE_TALK_HEARD = (text, k) => { const B = SITE_TALK[k]; return !!B && (B.any.includes(text) || Object.values(B.v).some(L => L.includes(text))); };      // a room being raised, by stages (iq-m5-198)
import { placer, keepLedger } from '../world/place.js';
import { USES, USE_TUNE, hallKinds, roomWorkKinds, useSpots, noteUse, leanOf } from '../world/uses.js';      // the furniture in use (iq-m5-155)
import { siegeStart, siegeEnd, siegeWalk, siegeView } from './hallsiege.js';      // a raid fought in the living hall
import { members as householdOf, stateOf, ROLES as HROLES, hhFx, shelterOf } from '../sim/household.js';
import { dayPlan, phaseAt, phaseGoing, ownHour, dayKind, pickFree, freeWords, mealWords, roomName, useWords, QDAY, lodgePlan, LODGINGS, bedWords } from './quarterday.js';      // life in the Guild Quarter: everyone's day (iq-m5-168)
import { lineFits, grindWords } from './kitwords.js';
import { the } from '../sim/words.js';
import { FAMILY, familyHome, emeritusLevel, kitSeed, EM_KIT, SWORD, DOOR_POST } from '../sim/alastair.js'; import { emBed } from '../sim/emeritus.js';      // the Master Emeritus and his family (iq-m5-321)
import { roleOf, famSay, famExchange, hideLines } from '../sim/alastairtalk.js';
import { makeItem, starterKit } from '../sim/items.js';
import { rng, hashSeed } from '../sim/rng.js';
import { guildLevel } from '../sim/hall.js';
import { drawQuarterSword, drawCarriedSword } from './emeritusart.js';
import { dressQuarter, quarterStage, hangLivery } from './guildlivery.js';      /* the guild's livery on its grounds (iq-m5-345) */      // words that fit what a hero carries (iq-m5-196)


/* the zoom under which the Guild Quarter's buildings stand whole (main.js ZOOM.hall: the usual view rests at .8; the
   player can pull back to .45 to admire the estate; under the usual zoom it rests where the fingers leave it) */
export const WHOLE_Z = .7;
const CANOPY = .34;      /* how much of the four-poster's canopy shows over whoever sleeps under it (iq-m5-435) */
export const RAID_BAKE = {on: true};      // a raid on our own hall: its standing pieces' short shadows baked into the ground (iq-m5-405, view/world.js raidLow)
export const RAID_WARM = {on: true, max: 6, late: 0, last: null, pre: null};      // a raid's pieces painted before it is shown, a slice a frame (raidWarm, iq-m5-406)

/* what a hero at home says now and then, by what they are doing and by their voice (sim/voices.js: voiceFor) */
const LINES = {
  build: {
    gruff: ['Wall won\'t build itself.', 'Who cut this stone? A goat?', 'Lift with your legs, not your mouth.'],
    dry: ['Ah, bricks. My lifelong dream.', 'That beam is level. Ish.', 'We slay wyrms. Now we lay tiles.'],
    grand: ['Each stone a verse in our saga!', 'I shall oversee the masonry myself.', 'Scholars will study this arch one day.'],
    warm: ['Careful, love, that one\'s heavy.', 'It\'s starting to feel like home.', 'Have some water before the next one.'],
    eager: ['Can I carry the big one? Please?', 'Look how tall the wall is now!', 'Can we build a tower next?'],
    nervous: ['Is this scaffold meant to wobble?', 'Sorry, was that your foot?', 'Will this roof hold in a storm?'],
    blunt: ['Less talk. More stone.', 'That joint\'s wrong. Redo it.', 'Done by dusk or we eat late.'],
    poetic: ['We raise our walls as the old kings did.', 'Stone on stone, and the hall remembers.', 'Hear the mallets ring like bells.'],
    devout: ['May the Light dwell in these walls.', 'Labour is a kind of prayer.', 'A chapel needs a roof. Lift.'],
    sly: ['Pays the same if I hurry or not.', 'I know a man who sells cheap stone.', 'Who\'s counting the nails, then?'],
    cheerful: ['Look at it! Our very own walls!', 'Brick by brick, we\'re getting there!', 'Who wants to sing while we work?'],
    stoic: ['Stone by stone.', 'The wall will stand.', 'Work is work.']},
  train: {
    gruff: ['Hit it like it owes you money.', 'Sloppy. Do it right.', 'Shield up or lose your teeth.'],
    dry: ['The dummy is winning on points.', 'Hit the target. Thrilling stuff.', 'My arm adores this. Truly.'],
    grand: ['Observe the perfect economy of motion.', 'My technique is, frankly, a marvel.', 'A mage trains the mind. And the elbow.'],
    warm: ['Well swung! Don\'t overdo it.', 'Shoulders down, breathe out. Lovely.', 'Rest your arm a moment, dear.'],
    eager: ['Did you see that? Dead centre!', 'Ten more! No, twenty!', 'I\'m getting faster, I can feel it!'],
    nervous: ['I hit it! Wait, did I hit it?', 'Real ones won\'t stand still, will they?', 'My hands won\'t stop shaking.'],
    blunt: ['Too slow. Faster.', 'Hit harder.', 'Footwork. Fix it.'],
    poetic: ['The arrow sings; the straw forgives.', 'Each swing a line of the same old poem.', 'Dance, blade. Dance.'],
    devout: ['Discipline of body, discipline of soul.', 'Strength given is strength to give.', 'Once more, with a clean heart.'],
    sly: ['A silver says I hit it first.', 'Practice for when we meet rivals.', 'Aim for the purse. Kidding.'],
    cheerful: ['Nearly had it! Next one!', 'My arms are jelly. Brilliant!', 'Missed! Ha! Go again!'],
    stoic: ['Once more.', 'Form holds. Good.', 'Breathe. Strike. Breathe.']},
  rest: {
    gruff: ['Don\'t talk to me till I\'ve eaten.', 'Bench is hard. Suits me.', 'Peace and quiet. At last.'],
    dry: ['I\'ve earned this chair twice over.', 'Wake me if anything explodes.', 'Resting. Terribly hard work.'],
    grand: ['Fetch me my good cushion, would you?', 'Even genius needs an afternoon off.', 'I shall dictate my memoirs by the fire.'],
    warm: ['Come and sit by the fire with me.', 'I saved you the warm end of the bench.', 'Nothing like a quiet hearth.'],
    eager: ['Resting is boring. Can we go out?', 'Tell me about the Deathmark again!', 'I\'m not tired. Not even a bit.'],
    nervous: ['Did someone check the gate?', 'I keep hearing scratching in the walls.', 'Five minutes of quiet. Please.'],
    blunt: ['Food. Sleep. Then work.', 'Don\'t bother me.', 'Off duty. Go away.'],
    poetic: ['The fire tells stories if you let it.', 'Rain on the roof, and nowhere to be.', 'An evening as slow as honey.'],
    devout: ['A moment\'s grace before dinner.', 'I\'ll keep a quiet vigil a while.', 'Rest is a gift. Take it.'],
    sly: ['Cards? Small stakes. Promise.', 'You hear things in this tavern.', 'Pour me one, I\'ll tell you a secret.'],
    cheerful: ['Best seat in the house, this.', 'A fire, a pie and friends. Perfect.', 'Who\'s up for a song after dinner?'],
    stoic: ['Rest while you can.', 'Silence is enough.', 'The fire is warm.']},
  hurt: {
    gruff: ['Seen worse. Done worse.', 'Bandage is too tight. Leave it.', 'One more day in this cot and I bite.'],
    dry: ['Stabbed. Again. How original.', 'Lovely view of the ceiling.', 'The cot and I are getting serious.'],
    grand: ['Record that I was wounded heroically.', 'My suffering is considerable. And noble.', 'A scratch upon a great career.'],
    warm: ['Don\'t you worry about me.', 'Someone take the others some soup.', 'It aches, but I\'m in good hands.'],
    eager: ['It\'ll leave a brilliant scar!', 'Can I go back out tomorrow?', 'Barely felt it! Well. A bit.'],
    nervous: ['Is it meant to be that colour?', 'Is the healer sure? Very sure?', 'I knew that corridor was bad.'],
    blunt: ['Leg\'s broken. Not my spirit.', 'Stop staring. It\'s a wound.', 'Out in a day. Count on it.'],
    poetic: ['Pain is a guest. It will leave.', 'My wounds have tales to tell.', 'The lamp burns low, and so do I.'],
    devout: ['Saint Orra mends all things in time.', 'I offer up the ache.', 'Pray with me, if you would.'],
    sly: ['Save me my cut of the next haul.', 'Wounded heroes drink free, right?', 'Someone owes me for this.'],
    cheerful: ['Could be worse! Could be raining.', 'The nurses here are lovely.', 'Up and about in no time!'],
    stoic: ['It will heal.', 'Pain passes.', 'I have time.']},
  idle: {
    gruff: ['Nobody\'s swept this floor in a week.', 'Dungeons are quieter than this lot.', 'Waiting\'s worse than fighting.'],
    dry: ['Riveting day so far.', 'Doing nothing. Nailing it.', 'I could count the stones. Again.'],
    grand: ['This hall lacks a portrait of me.', 'I ponder matters beyond you all.', 'The archive needs a wing in my name.'],
    warm: ['Has everyone eaten today?', 'I do worry when the Company\'s out.', 'Let me fix that collar for you.'],
    eager: ['What\'s the next contract? Is it big?', 'I want to see a real dragon.', 'Let\'s go somewhere! Anywhere!'],
    nervous: ['Do raiders come at night?', 'I counted the guards. Twice.', 'Something feels wrong today.'],
    blunt: ['We need more guards.', 'Vault door needs oil.', 'Idle hands. I hate it.'],
    poetic: ['The hall breathes when the Company\'s out.', 'Dust dances in the window light.', 'Somewhere a door creaks a song.'],
    devout: ['The candles want trimming.', 'Have you said your prayers today?', 'The Light watches this house.'],
    sly: ['How much is in the vault? Roughly.', 'Rivals pay well for gossip, you know.', 'Keep your purse close in here.'],
    cheerful: ['Lovely morning for it, whatever it is!', 'Somebody smile, it\'s free!', 'Something good will happen today.'],
    stoic: ['Waiting.', 'All is still.', 'The day goes on.']}
};
/* Brynja's own voice at home (iq-m5-066c): fierce, warm under it, never the healer */
Object.assign(LINES.build, {fierce: ['Hand me the big one. Ha! Light as a lamb.', 'Up it goes! Who needs a crane?', 'My gran built a byre in a day. With a broken arm.', 'Lift together. On three. Three!']});
Object.assign(LINES.train, {fierce: ['Again! Harder! Ha!', 'Come on, dummy. Hit me back.', 'Who wants a go? Blunted blades. Mostly.', 'Feet planted, grin on. Go!']});
Object.assign(LINES.rest, {fierce: ['Mead. Fire. Friends. Nothing better.', 'Shove over, I want the warm end.', 'Who is up for arm-wrestling after supper?', 'Sit still for once. Me, I mean.']});
Object.assign(LINES.hurt, {fierce: ['Let me up. I am bored stiff.', 'Ha. You should see the other one.', 'One more day in this cot and I wrestle the nurse.', 'It itches. That means it is mending.']});
Object.assign(LINES.idle, {fierce: ['When is the next contract? I am getting soft.', 'Anybody fancy a run round the wall?', 'This hall wants a proper mead hall.', 'Has everyone eaten? Eat. Then we spar.']});
export const HALL_LINES = LINES;
/* lines said only under a roof (12 Dec: "Dust dances in the window light" was said out on the grounds) */
export const INDOOR_LINES = new Set(['Dust dances in the window light.', 'The candles want trimming.', 'Nobody\'s swept this floor in a week.', 'This hall lacks a portrait of me.']);
/* lines that come over the usual ones: a shaken hero, an inspired one, a guard down in the vault level */
const SHAKEN = ['Every shadow looks like a door.', 'I hear the dark when it\'s quiet.', 'Don\'t ask me about that floor.', 'I keep counting who came back.', 'I just need a bit more time.',
  'Leave the lamp on tonight.', 'My hands still smell of that place.', 'I flinch at every echo now.', 'Talk to me about anything else.'];
const INSPIRED = ['Point me at the next dungeon!', 'Nobody can stop this Company.', 'I could carry the whole guild today.', 'They\'ll sing about us one day.', 'I\'ve never felt so ready.',
  'Let the rivals come!', 'This hall is going to be famous.', 'Best guild in the realm. Say it.', 'I want the hardest contract going.'];
const BELOW = ['Water dripping somewhere.', 'Vault\'s locked. I checked.', 'Cold enough to see my breath.', 'Every echo sounds like boots.', 'Torch is low. Stay sharp.',
  'Down here, time stops.', 'Rats again. Or raiders. Rats.', 'Iron door holds. Good.', 'Long shift. Longer stairs.'];
const pick = a => a[Math.floor(Math.random()*a.length)];
/* by the great hearth (413, fireSeat): what a sitter does there (hands to the fire most of all), how near the hearth's front a
   place must be, how long they stay, and how often a resting hero goes there first */
const FIRE_SIT = ['warmsit', 'warmsit', 'warmsit', 'talksit', 'talksit', 'sipsit', 'pipesit'];
export const FIRE_SEAT = {r: 3.4, dur: [16, 34], rest: .3};
/* a hero with nothing to do, asking the Steward (iq-m5-052) */
const ASK = ['Anything need doing?', 'Steward, what\'s wanted?', 'Put me to work.', 'Idle hands. Any jobs?', 'What\'s on the list today?', 'Where do you want me?'];

/* the hall's own people: where they work and what they do there (they appear once their room is built) */
/* what a famous trainer says while staying the week (Treasury II, sim/trainers.js) */
/* the trophy hall's guards' kit (11 Dec, the user: "heavily armed"): full plate, helm to boots, the halberd drawn over it
   (drawGuardKit); no blade in the hand (w.armsOff) */
const PLATE = Object.fromEntries([['chest', 'Plate Cuirass'], ['helm', 'Great Helm'], ['gloves', 'Gauntlets'], ['boots', 'Sabatons']].map(([kind, name]) => [kind, {kind, name, rar: 'epi', lv: 30}]));
const STAFF = [
  // the Steward (iq-m5-052, the user's point 2): at the great hall's table with the ledgers; a hero with nothing they want
  // to do comes to ask what needs doing
  {id: 's_steward', name: 'Osric the Steward', cls: 'cleric', room: 'great', always: true, act: 'steward', say: ['The books balance. Just.', 'Wages on the first of the week.', 'Another letter from Greywater.', 'Mind the ledgers.', 'Upkeep, upkeep, upkeep.', 'Who ordered forty candles?', 'The roof wants seeing to.', 'Sign here, if you would.']},
  {id: 's_smith', name: 'Hadrik the smith', cls: 'knight', room: 'forge', act: 'hammer', say: ['Mind the sparks.', 'Good steel, this.', 'Bring me that blade.', 'Quench it slow, or it cracks.', 'Who chipped this edge? On a rock?', 'Pump the bellows, lad.', 'That axe has seen a hard road.', 'Anvil\'s singing today.', 'Iron remembers every blow.']},
  {id: 's_cook', name: 'Nell the cook', cls: 'cleric', room: 'tavern', act: 'hearth', say: ['Stew\'s on!', 'Who ate the last loaf?', 'Wipe your boots.', 'Out of my kitchen!', 'Onions again. Don\'t complain.', 'Mind, that pot\'s hot.', 'Pie for the brave, crust for the rest.', 'Who wants the burnt end?', 'Fresh bread at sundown.']},
  {id: 's_priest', name: 'Brother Aldo', cls: 'cleric', room: 'chapel', act: 'pray', say: ['Light keep this house.', 'Peace, friend.', 'A candle for the fallen.', 'Kneel if you like. Or just sit.', 'Every name is in the book.', 'Grace before meat, mind.', 'The chapel door is never locked.', 'Go gently, child.', 'I pray for the road as well.']},
  {id: 's_scribe', name: 'Mira the scribe', cls: 'mage', room: 'archive', act: 'read', say: ['Shh.', 'This ledger is a disgrace.', 'Fascinating. Truly.', 'Who spilled ink on the charter?', 'Alphabetical. Is that so hard?', 'Your contract notes are illegible.', 'Return the book you borrowed.', 'Margins are for notes, not doodles.', 'Quiet, please. I am counting.']},
  {id: 's_healer', name: 'Old Ysa', cls: 'cleric', room: 'infirmary', act: 'tend', say: ['Lie still.', 'Drink this. All of it.', 'You\'ll mend.', 'Hold still or it stings more.', 'Willow bark. Chew it.', 'Seen worse on a goatherd.', 'Bed. Now.', 'Stitches out in a week.', 'Keep it clean and keep it dry.']},
  // the infirmary's nurses, and from its second tier the spa's attendants (their own looks: tools/art/infirmary.py)
  {id: 's_nurse1', name: 'Sister Maribel', cls: 'cleric', layers: ['np_nurse_a'], room: 'infirmary', act: 'nurse', say: ['Back to bed, you.', 'Let me see that dressing.', 'You\'ll be dancing by Friday.', 'Deep breath. Good.', 'Sit up, there\'s a good soul.', 'No visitors after dark.', 'Who\'s been picking at stitches?', 'Arm out. Let me look.', 'Broth at noon, not before.', 'Stop telling the scar story.', 'Feet up. Healer\'s orders.', 'Lights out in the ward.']},
  {id: 's_nurse2', name: 'Nurse Tilly', cls: 'cleric', layers: ['np_nurse_c'], room: 'infirmary', act: 'nurse', say: ['Fresh sheets coming.', 'Who left mud on my floor?', 'Drink up, it\'s good for you.', 'There now. All better.', 'Hot water, mind your toes!', 'Pillows plumped. You\'re welcome.', 'Who hid the bandages?', 'Clean linen, clean wounds.', 'Elbows off the tray, please.', 'Spare blanket, if you\'re cold.', 'Say ah. Good.', 'Off to sleep with you.']},
  {id: 's_nurse3', name: 'Nurse Rosalie', cls: 'cleric', layers: ['np_nurse_b'], room: 'infirmary', act: 'nurse', tier: 3, say: ['Hold still, brave one.', 'Honey and yarrow. Works every time.', 'No sword-swinging in my ward.', 'A spoon of syrup. Brave face.', 'Comfrey for the bones.', 'It will itch. Leave it be.', 'Your friends asked after you.', 'Let\'s change that dressing.', 'Rest is half the cure.']},
  {id: 's_spa1', name: 'Liesel', cls: 'cleric', layers: ['np_spa_a'], room: 'infirmary', act: 'spa', tier: 2, say: ['Breathe out.', 'Shoulders like a castle wall.', 'More steam?', 'Let the heat do the work.', 'Tense? Let me find it.', 'In you go. Slowly.', 'Leave the sword at the door.', 'You carry the road in your back.', 'Water\'s just right.', 'Eyes closed. Listen to the drip.', 'Cold plunge after, if you dare.', 'Mind the slippery step.']},
  {id: 's_spa2', name: 'Odette', cls: 'cleric', layers: ['np_spa_b'], room: 'infirmary', act: 'spa', tier: 3, say: ['Lavender or pine?', 'Every knot has a story.', 'Stay as long as you like.', 'Birch twigs. Trust me.', 'The heat draws the dungeon out.', 'Sit as long as you can bear.', 'A towel, warm from the stones.', 'Nobody talks business in here.', 'There. Feel lighter?']},
  {id: 's_qm', name: 'Dunmore, quartermaster', cls: 'ranger', room: 'vault', act: 'count', say: ['Four hundred and... start again.', 'Nobody touches the chests.', 'Counted twice. Short once.', 'Sign here. And here.', 'Every coin gets a ledger line.', 'Who opened chest four?', 'Rations for six, not sixty.', 'Locks oiled, keys counted.', 'Short again. Somebody\'s pocket.']},
  {id: 's_maps', name: 'Tobiah the cartographer', cls: 'mage', room: 'maproom', act: 'read', say: ['The fen has moved again.', 'Ink. More ink.', 'North is up. Usually.', 'Here be bogs. Literally.', 'A new road? Since Tuesday?', 'Hold this corner down.', 'The coast is wrong on every map.', 'I need a sketch of that pass.', 'Here be... something. Hold on.']},
  {id: 's_ward1', name: 'Gareth, gate warden', cls: 'knight', room: 'gate', act: 'stand', say: ['Halt. Oh, it\'s you.', 'All quiet.', 'Long watch.', 'Papers? Only joking.', 'Wind\'s from the north.', 'Saw a fox on the road.', 'Shift change soon.', 'Gate stays shut after dark.', 'Rider coming. False alarm.']},
  {id: 's_ward2', name: 'Wynn, gate warden', cls: 'knight', room: 'gate', act: 'stand', say: ['Nothing on the road.', 'Rain later.', 'Keep moving.', 'Cart\'s late from Greywater.', 'Crows on the wall again.', 'My feet are frozen.', 'Any word from the Company?', 'Stand clear of the hinges.', 'Torch wants changing.']},
  // the guild's guards (iq-m5-336a; the user: "a couple of guards (no control of them, like the gate keepers) that patrol the
  // compound but greet people and some basic natural language"): from the grounds' stage, each on a round of their own
  // (patrolJob), one by day and one by night, a third by day at the seat of the guild; their words from the talk bank
  {id: 's_patrol1', name: 'Corwin, of the guild\'s guard', cls: 'knight', room: 'gate', act: 'patrol', stage: 2, shift: 'day', round: 0, say: ['All quiet.', 'Another round.']},
  {id: 's_patrol2', name: 'Maud, of the guild\'s guard', cls: 'knight', room: 'gate', act: 'patrol', stage: 2, shift: 'night', round: 1, say: ['All quiet.', 'Another round.']},
  {id: 's_patrol3', name: 'Ivo, of the guild\'s guard', cls: 'knight', room: 'gate', act: 'patrol', stage: 3, shift: 'day', round: 2, say: ['All quiet.', 'Another round.']},
  {id: 's_patrol4', name: 'Tamsin, of the guild\'s guard', cls: 'knight', room: 'gate', act: 'patrol', stage: 3, shift: 'night', round: 0, say: ['All quiet.', 'Another round.']},      /* (a second night round of the lanes, iq-m5-370) */
  // the Counting House's door guards (RAID-HALL, the user's choice of 1 Dec): one by day and one by night, at the door
  // every hour; the relief walks over before the watch turns and the one on duty leaves only once it is there (doorJob)
  {id: 's_cguard1', name: 'Edric, of the guild\'s guard', cls: 'knight', room: 'counting', act: 'doorguard', shift: 'day', say: ['Morning. Books are open.', 'Osric\'s in. Mind the ink.', 'Wipe your boots for the Steward.', 'Quiet in there today.']},
  // the treasure room's door (the user, 2 Dec): one by day and one by night, standing it only while no hero on guard duty has it
  {id: 's_vguard1', name: 'Bertram, of the guild\'s guard', cls: 'knight', room: 'vault', act: 'doorguard', post: 'vault', shift: 'day', say: ['Nobody past without the Steward\'s word.', 'Door\'s barred. As it should be.', 'Heavy door, this. Good.', 'Morning. All locked.']},
  {id: 's_vguard2', name: 'Agna, of the guild\'s guard', cls: 'knight', room: 'vault', act: 'doorguard', post: 'vault', shift: 'night', say: ['Shut and barred.', 'Long night by a cold door.', 'Not a mouse gets in there.', 'Lamp\'s low. Door\'s fast.']},
  // the Garrison Ward's gate (iq-m5-377): one by day and one by night, as the Counting House's (doorJob, post 'ward')
  {id: 's_wguard1', name: 'Garrick, of the guild\'s guard', cls: 'knight', room: 'ward', act: 'doorguard', post: 'ward', shift: 'day', say: ['Ward\'s gate. State your business.', 'All quiet at the ward.', 'Morning. Lane\'s clear.']},
  {id: 's_wguard2', name: 'Edwy, of the guild\'s guard', cls: 'knight', room: 'ward', act: 'doorguard', post: 'ward', shift: 'night', say: ['Gate\'s watched. Go on.', 'Cold night on the ward\'s gate.', 'Nothing on the lane.']},
  // (iq-m5-378) a second at the ward's gate on each watch, the other side of the lane, and two rounds of the ward inside its wall
  {id: 's_wguard3', name: 'Oswy, of the guild\'s guard', cls: 'knight', room: 'ward', act: 'doorguard', post: 'ward', slot: 1, shift: 'day', say: ['Lane\'s yours. Keep moving.', 'Morning to you.', 'Quiet on the gate.']},
  {id: 's_wguard4', name: 'Brede, of the guild\'s guard', cls: 'knight', room: 'ward', act: 'doorguard', post: 'ward', slot: 1, shift: 'night', say: ['Who goes there? Ah. Go on.', 'Braziers are warm, at least.', 'Long watch.']},
  {id: 's_wpatrol1', name: 'Alric, of the guild\'s guard', cls: 'knight', room: 'ward', act: 'patrol', ward: 0, shift: 'day', say: ['All quiet in the ward.', 'Another round.']},
  {id: 's_wpatrol2', name: 'Sunniva, of the guild\'s guard', cls: 'knight', room: 'ward', act: 'patrol', ward: 0, shift: 'night', say: ['All quiet in the ward.', 'Another round.']},
  // the trophy hall's door (11 Dec, the user: "the trophy hall is also a place to defend no? it should have a proper gate door
  // and heavily armed guards rotating shift guards at the door patrolling"): two on its door each watch, either side of it, in
  // the guild's full plate, relieved at the turn of the watch as the Counting House's (doorJob, post 'trophy'), and one on a
  // round of its front each watch (patrolJob, st.trophy)
  {id: 's_tguard1', name: 'Wulfric, of the guild\'s guard', cls: 'knight', room: 'trophy', act: 'doorguard', post: 'trophy', shift: 'day', gear: PLATE, say: ['The trophies stay where they hang.', 'Morning. Door\'s held.', 'Look all you like. Touch nothing.']},
  {id: 's_tguard2', name: 'Eadgyth, of the guild\'s guard', cls: 'knight', room: 'trophy', act: 'doorguard', post: 'trophy', slot: 1, shift: 'day', gear: PLATE, say: ['Trophy hall. Business?', 'All quiet at the door.', 'Mind the steps.']},
  {id: 's_tguard3', name: 'Ansel, of the guild\'s guard', cls: 'knight', room: 'trophy', act: 'doorguard', post: 'trophy', shift: 'night', gear: PLATE, say: ['Door\'s barred for the night.', 'Braziers are lit. Nothing stirs.', 'Long watch.']},
  {id: 's_tguard4', name: 'Rowena, of the guild\'s guard', cls: 'knight', room: 'trophy', act: 'doorguard', post: 'trophy', slot: 1, shift: 'night', gear: PLATE, say: ['Who goes there? Ah. Go on.', 'Cold night by a cold door.', 'Not a soul past us.']},
  {id: 's_tpatrol1', name: 'Hereward, of the guild\'s guard', cls: 'knight', room: 'trophy', act: 'patrol', trophy: 0, shift: 'day', gear: PLATE, say: ['All quiet at the trophy hall.', 'Another round.']},
  {id: 's_tpatrol2', name: 'Elfrida, of the guild\'s guard', cls: 'knight', room: 'trophy', act: 'patrol', trophy: 0, shift: 'night', gear: PLATE, say: ['All quiet at the trophy hall.', 'Another round.']},
  // the ward's soldiers off duty (iq-m5-378): two at first, two more for each lodging raised, six at most (iq-m5-379: just for show); their day by soldierJob
  ...['Hob', 'Kester', 'Ulf', 'Rowan', 'Garth'].map((n, i) => ({id: 's_sold' + i, name: n + ', of the guild\'s guard', cls: i % 3 ? 'knight' : 'ranger', room: 'ward', act: 'soldier', ward: i >> 1, say: ['Off watch, thank the gods.', 'Fancy a throw of the dice?', 'Edge on this blade\'s gone.', 'Mess bell yet?', 'Sergeant\'s in a mood.']})),
  // the mess hall's own cook (437): there from the day the ward stands; the day by the others' hunger, messCookJob
  {id: 's_messcook', name: 'Osmund the mess cook', cls: 'cleric', room: 'ward', act: 'messcook', ward: 0, say: ['Bowls up!', 'Mind the pot.', 'One ladle each. Then we\'ll see.', 'Bread\'s at the end.', 'Bowls in the tub, not on my table.']},
  {id: 's_cguard2', name: 'Hild, of the guild\'s guard', cls: 'knight', room: 'counting', act: 'doorguard', shift: 'night', say: ['Shut for the night.', 'Lamp\'s lit. Nothing stirs.', 'Long night. Cold one.', 'Only the mice keep books now.']},
  {id: 's_garden', name: 'Pell the gardener', cls: 'ranger', room: 'garden', act: 'tend', say: ['The roses are up.', 'Mind the beds!', 'Weeds. Always weeds.', 'Slugs. Everywhere, slugs.', 'Herbs for the infirmary.', 'Don\'t pick the sage!', 'Rain tonight. Good for the beans.', 'This soil wants manure.', 'The apple tree\'s budding.']}
];
/* the animals about the place: chickens in a hall still finding its feet, a dog always, the tavern's cat */
const ANIMALS = [{id: 'a_c1', sprite: 'a_chicken', kind: 'chicken', rooms: ['court', 'garden'], speed: .7, until: 3}, {id: 'a_c2', sprite: 'a_hen', kind: 'chicken', rooms: ['court', 'garden'], speed: .7, until: 3},
  {id: 'a_c3', sprite: 'a_chicken', kind: 'chicken', rooms: ['garden', 'court'], speed: .7, until: 2}, {id: 'a_c4', sprite: 'a_hen', kind: 'chicken', rooms: ['court'], speed: .7, until: 1},
  {id: 'a_dog', sprite: 'a_dog', kind: 'dog', rooms: ['great', 'court', 'garden', 'yard'], speed: 1.9, until: 5},
  // the guild's horses in the paddock once the stables are raised (rank B)
  {id: 'a_h1', sprite: 'a_horse', kind: 'horse', rooms: ['paddock'], speed: .8, until: 5, rank: 4}, {id: 'a_h2', sprite: 'a_horse_b', kind: 'horse', rooms: ['paddock'], speed: .8, until: 5, rank: 4}, {id: 'a_h3', sprite: 'a_horse_c', kind: 'horse', rooms: ['paddock'], speed: .8, until: 5, rank: 5}, {id: 'a_cat', sprite: 'a_cat', kind: 'cat', rooms: ['tavern', 'great', 'archive'], speed: 1.2, until: 5, needs: 'tavern'}, {id: 'a_cat2', sprite: 'a_cat', kind: 'cat', rooms: ['lodge'], speed: .7, until: 5, rank: 5}];      // (the lodge's own cat by its fires, iq-m5-336a)
/* the household of the Guild Quarter (sim/household.js): each helper at the work of their kind, in the guild's livery
   (tools/art/household.py), asleep in the lodge at night, barred in the chapel during a raid; one out on an errand is on
   the road, not here. HWORK: the rooms they work in, what they do there, and a few words of their trade */
const HWORK = {
  novice: {rooms: ['court', 'great', 'garden', 'lodge', 'gate'], act: 'sweep', look: 'novice', say: ['Swept it twice. Still dusty.', 'The great hall floor, again?', 'Mind the bucket!', 'One day I\'ll carry a sword.', 'Brother says patience.', 'Fetch, carry, sweep. Repeat.']},
  porter: {rooms: ['gate', 'vault', 'tavern', 'forge', 'lodge', 'stables'], act: 'carry', look: 'porter', say: ['Heavy one, this.', 'Coming through!', 'Stores from Greywater.', 'Where d\'you want it?', 'Packed the Company\'s kit myself.', 'My back, my poor back.']},
  cook: {rooms: ['tavern', 'garden'], act: 'cook', look: 'cook', say: ['Supper at sundown!', 'Who wants the crust?', 'Herbs from the garden, quick.', 'Stir it, don\'t splash it.', 'Fresh bread!', 'Taste that. Go on.']},
  clerk: {rooms: ['counting', 'archive', 'maproom', 'vault', 'great'], act: 'read', look: 'clerk', say: ['Sign here, please.', 'The ledger balances. For once.', 'Orders for Greywater.', 'Ink. I need more ink.', 'Five per cent off, I told him.', 'Filed under "urgent".']},
  courier: {rooms: ['gate', 'counting', 'stables', 'lodge', 'great'], act: 'stand', look: 'courier', say: ['Saddle\'s ready.', 'Letters for the road.', 'Back by dusk.', 'Roads are dry today.', 'Quickest way is the ford.', 'Who\'s got the orders?']},
  scout: {rooms: ['gate', 'maproom', 'court'], act: 'stand', look: 'scout', say: ['Nobody on the north road.', 'Smoke over the woods.', 'Tracks by the ford.', 'Eyes open.', 'Riders? No. Just carts.', 'I\'ll ride out at noon.']},
  aide: {rooms: ['infirmary'], act: 'nurse', look: 'aide', say: ['Fresh linen.', 'Broth for the ward.', 'Hold still, nearly done.', 'Healer says rest.', 'Boiled the bandages.', 'There. Better?']},
  apprentice: {rooms: ['forge'], act: 'hammer', look: 'apprentice', say: ['Bellows! Right away!', 'Hot. Very hot.', 'Master says again.', 'Look, a clean weld!', 'More charcoal?', 'My arms ache.']},
  groom: {rooms: ['stables', 'paddock', 'gate'], act: 'tend', look: 'groom', say: ['Easy, girl.', 'Saddled at dawn.', 'Hooves picked.', 'He\'s got a temper.', 'Oats, then water.', 'Fine coat on this one.']},
  gardener: {rooms: ['garden', 'orchard', 'court', 'pond'], act: 'tend', look: 'gardener', say: ['Weeds, weeds.', 'Yarrow for the healers.', 'Apples soon.', 'Mind the beds!', 'Rain\'s good for the beans.', 'Pruned the lot.']},
  chapter: {rooms: ['great'], act: 'read', look: 'steward', say: ['Off to the chapter house soon.', 'All in order.']}};
const HH_SEEN = 14;
const IN_WORDS = 'Coming up the road to the gate', going = w => !!w.leave && w.leave.grp.kind === 'leave';      // (on their way out)
/* the Quarter's rooms under the sky (a downpour or a day's hard rain keeps free time out of them) */
const OUT = new Set(['court', 'garden', 'orchard', 'pond', 'paddock', 'gate', 'yard', 'range', 'approach']);
/* the guild's mount when it stands at the hall: the Company home at the hall (it travels with the Company), else 0 */
const mountHome = g => { const t = (g && g.realm && g.realm.stable) || 0, T = g && g.realm && g.realm.trip; return t && (!T || (T.phase === 'home' && (T.place || 'hall') === 'hall')) ? t : 0; };
/* the coach's body nearest the guild's livery (red, blue, green or black) */
const liveryBody = g => { const c = String(((g && guildCols(g)) || [])[0] || '#1e2a5a'), v = parseInt(c.slice(1), 16), r = v >> 16 & 255, gg = v >> 8 & 255, b = v & 255; return r + gg + b < 120 ? 'black' : r > gg && r > b ? 'red' : gg > b && gg > r ? 'green' : 'blue'; };
/* what a job is, in the cards' words, where it says nothing of its own (main.js hallDoing read these as HALL_ACT) */
export const ACT_WORDS = {strike: 'Striking the training dummy.', shoot: 'Shooting at the butts.', spar: 'Sparring in the yard.', sleep: 'Asleep.', read: 'Reading.', pray: 'At prayer in the chapel.', hammer: 'Working at the forge.',
  spa: 'Soaking in the baths.', ask: 'Asking the Steward what needs doing.', rest: 'Resting.', hearth: 'Warming up by the hearth.', count: 'Counting the coffers.', stand: 'Keeping watch.', idle: 'Taking it easy.', hurt: 'Laid up in the infirmary.',
  tend: 'Tending.', nurse: 'Being nursed.', build: 'Building.', sit: 'Sat down a while.', peck: 'Pecking about.', meal: 'At a meal.', serve: 'Serving at the meal.', sweep: 'Sweeping.', loft: 'Going up to bed.'};
const MEAL_GO = {breakfast: 'breakfast', lunch: 'lunch', dinner: 'dinner'};
/* the staff's work to the furniture they use (src/world/uses.js hall: iq-m5-155) */
/* the masons hired with a project's craftsmen (iq-m5-198): two masons and a labourer, in the household's working dress */
/* is a raid being planned or under way (the War Room's table is in use): a warband out, or scouts out or lately back (iq-m5-276) */
const warOn = g => { const W = g && g.realm && g.realm.war; if (!W || ((g.rooms || {}).maproom || 0) < 4) return false; if (W.band) return true; const t = g.clock || 0; return Object.values(W.scouts || {}).some(S => !S.ready || t - S.seen < DAY); };
/* a desk faces its room's door (the user, 2 Dec: "shouldn't the table face the door"; "the seats are weird"): in every built
   room with a door each desk's chair sits behind it, on the side away from the door, turned to the desk, so a clerk or a
   scholar at it faces whoever comes in; a desk hard against its back wall is drawn a cell out towards the room so its
   chair has room behind it; desks run end-on at the door (the library's pair) are set side by side, a chair behind each;
   desks and their chairs stay single pieces (never joined into a long desk and a bench: nospan, world/place.js spanRuns).
   View only (the view's own copy of the grid) */
/* the Counting House as an office (the user, 2 Dec: Osric stood at his desk's end, the clerks' desks bunched against it):
   his desk at the back of the room square to the door, his armchair behind it so he sits facing whoever comes in; the
   clerks' two desks apart along the south wall, a stool behind each so they face into the room; the aisle from the door
   to his desk's front clear; nothing touching. Returns where Osric and the clerks sit */
function countingOffice(L, d, objs, PL, put, rebase, B){ const R = L.rooms.counting; if (!R) return null; const X = R.x, Y = R.y, X1 = R.x + R.w - 1, Y1 = R.y + R.h - 1, inR = (x, y) => x >= X && x <= X1 && y >= Y && y <= Y1;
  for (const o of objs.filter(o => /^(stewarddesk|armchair|chair)$/.test(o.type) && inR(o.x, o.y))) PL.clear(o, 'deskturn');
  for (const p of d.props.filter(p => /^(f_desk|f_stool)$/.test(p.type) && inR(Math.floor(p.x), Math.floor(p.y)))) PL.clear(p, 'deskturn');
  const DY = B.doors.reduce((a, q) => a + q[1], 0)/B.doors.length, dy = Math.floor(DY), dx = X + 2;      // his desk two cells off the west wall, level with the door
  rebase(); const desk = put('stewarddesk', dx, dy, 0, {face: [X1 + 1, DY + .5]}) || put('stewarddesk', dx, dy - 1, 0, {face: [X1 + 1, DY + .5]});
  const out = {osric: null, clerks: []}; if (desk){ desk.nospan = true; const cy = desk.y + Math.floor(((desk.h || 1) - 1)/2); rebase(); const ch = put('armchair', desk.x - 1, cy, 0, {face: [desk.x + 1, cy + .5]}) || put('chair', desk.x - 1, cy, 0, {face: [desk.x + 1, cy + .5]}); if (ch){ ch.nospan = true; out.osric = [ch.x + .5, ch.y + .5]; } }
  if (desk){ const gx0 = Math.min(desk.x - 1, desk.x), gx1 = desk.x + (desk.w || 1) - 1, gy0 = desk.y, gy1 = desk.y + (desk.h || 1) - 1;      // the carpet centred under the desk and his chair, a cell round them each way
    d.decals = d.decals.filter(q => !(q.type === 'd_rug' && inR(q.c, q.r))); for (let y = gy0 - 1; y <= gy1 + 1; y++) for (let x = gx0 - 1; x <= gx1 + 1; x++) if (inR(x, y)) d.decals.push({c: x, r: y, type: 'd_rug', pal: 'royal'}); if (d.carpets) d.carpets = d.carpets.filter(cp => !inR(cp.x != null ? cp.x : cp.c, cp.y != null ? cp.y : cp.r)); }
  for (const x of [X + 2, X + 4]){ rebase(); const dk = put('f_desk', x, Y1 - 1, 0); if (!dk) continue; dk.nospan = true; rebase(); const st = put('f_stool', x, Y1, 0); if (st){ st.nospan = true; out.clerks.push([x + .5, Y1 + .5]); } }
  return out; }
const DESK = /^(f_desk|stewarddesk)$/, CHAIR = /^(chair|armchair|f_stool|hearthchair)$/;
function deskChairs(L, d, objs, PL, put, rebase){ const W = d.W, keep = L.keep || new Set();
  const freeAt = (x, y) => { const i = y*W + x; return d.tiles[i] === 1 && !d.block[i] && !keep.has(i) && !d.props.some(o => Math.floor(o.x) === x && Math.floor(o.y) === y) && !objs.some(o => x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1)); };
  const shift = (p, nx, ny) => { const b0 = d.block[Math.floor(p.y)*W + Math.floor(p.x)]; if (PL.clear(p, 'deskturn') === false) return false; p.x = nx + .5; p.y = ny + .5; d.props.push(p); d.block[ny*W + nx] = b0; return true; };
  let office = null; for (const B of L.bld || []){ if (B.state !== 'built' || !(B.doors || []).length) continue; if (B.id === 'counting'){ office = countingOffice(L, d, objs, PL, put, rebase, B); continue; }
    const DX = B.doors.reduce((a, q) => a + q[0] + .5, 0)/B.doors.length, DY = B.doors.reduce((a, q) => a + q[1] + .5, 0)/B.doors.length, inB = (x, y) => x >= B.x && x < B.x + B.w && y >= B.y && y < B.y + B.h;
    for (const p of d.props.filter(o => o.type === 'f_desk' && inB(o.x, o.y))){ const x = Math.floor(p.x), y = Math.floor(p.y), vert = Math.abs(DY - p.y) >= Math.abs(DX - p.x);      // a pair run end-on at the door: side by side
      const q = d.props.find(o => o !== p && o.type === 'f_desk' && (vert ? Math.floor(o.x) === x && Math.floor(o.y) === y + 1 : Math.floor(o.y) === y && Math.floor(o.x) === x + 1)); if (!q) continue;
      for (const [nx, ny] of vert ? [[x + 1, y], [x - 1, y]] : [[x, y + 1], [x, y - 1]]) if (inB(nx, ny) && freeAt(nx, ny)){ shift(q, nx, ny); break; } }
    const desks = d.props.filter(p => DESK.test(p.type) && inB(p.x, p.y)).map(p => ({p, x: Math.floor(p.x), y: Math.floor(p.y), w: 1, h: 1})).concat(objs.filter(o => DESK.test(o.type) && inB(o.x, o.y)).map(o => ({p: o, obj: true, x: o.x, y: o.y, w: o.w || 1, h: o.h || 1})));
    for (const D of desks){ const sg = v => v < 0 ? -1 : 1, ax = DX - (D.x + D.w/2), ay = DY - (D.y + D.h/2), s = Math.abs(ay) >= Math.abs(ax) ? [0, sg(ay)] : [sg(ax), 0];      // s: from the desk towards the door
      const ring = (qx, qy) => qx >= D.x - 1 && qx <= D.x + D.w && qy >= D.y - 1 && qy <= D.y + D.h && !(qx >= D.x && qx < D.x + D.w && qy >= D.y && qy < D.y + D.h) && (qx >= D.x && qx < D.x + D.w || qy >= D.y && qy < D.y + D.h);
      const old = objs.find(o => CHAIR.test(o.type) && ring(o.x, o.y)) || d.props.find(o => CHAIR.test(o.type) && ring(Math.floor(o.x), Math.floor(o.y)));
      if (old) PL.clear(old, 'deskturn');
      const back = () => [s[0] ? (s[0] > 0 ? D.x - 1 : D.x + D.w) : D.x + Math.floor((D.w - 1)/2), s[1] ? (s[1] > 0 ? D.y - 1 : D.y + D.h) : D.y + Math.floor((D.h - 1)/2)];
      let [bx, by] = back(), ch = null;
      const step = () => { if (D.obj || !(inB(D.x + s[0], D.y + s[1]) && freeAt(D.x + s[0], D.y + s[1]) && inB(D.x + 2*s[0], D.y + 2*s[1]))) return false;      // a cell out into the room, its fellow beside it with it
        const mate = d.props.find(o => o !== D.p && o.type === 'f_desk' && Math.abs(Math.floor(o.x) - D.x) + Math.abs(Math.floor(o.y) - D.y) === 1 && (s[0] ? Math.floor(o.x) === D.x : Math.floor(o.y) === D.y));
        if (!shift(D.p, D.x + s[0], D.y + s[1])) return false; D.x += s[0]; D.y += s[1]; [bx, by] = back();
        if (mate && inB(Math.floor(mate.x) + s[0], Math.floor(mate.y) + s[1]) && freeAt(Math.floor(mate.x) + s[0], Math.floor(mate.y) + s[1])){ const M = desks.find(q => q.p === mate); shift(mate, Math.floor(mate.x) + s[0], Math.floor(mate.y) + s[1]); if (M){ M.x = Math.floor(mate.x); M.y = Math.floor(mate.y); } }
        return true; };
      if (!(inB(bx, by) && freeAt(bx, by))) step();      // (hard against its back wall)
      const seat = (tx, ty) => { rebase(); return inB(tx, ty) && freeAt(tx, ty) && (ch = put(old ? old.type : 'chair', tx, ty, 0, {face: [D.x + D.w/2, D.y + D.h/2]})); };
      if (!seat(bx, by) && step()) seat(bx, by);      // (behind it; a pocket shut off behind it: a cell further out)
      if (!ch) for (const [tx, ty] of [[D.x + D.w, D.y], [D.x - 1, D.y], [D.x, D.y + D.h], [D.x, D.y - 1]]) if (!(tx === D.x + s[0] && ty === D.y + s[1]) && seat(tx, ty)) break;      /* (else beside it, never on the door's side) */
      if (ch) ch.nospan = true; else if (old) (old.w ? objs : d.props).push(old);
      D.p.nospan = true; } }
  return office; }
const FORCE_S = .9;      // the treasure room's door straining under a raider's shoulder before it bursts (seconds of the raid)
/* raiders at the hall (iq-m5-321): the family keeps to their house, their guards inside its door, until it is over */
/* what the chatter needs to know of the Quarter's people (view/chatter.js, view/lifetalk.js) */
const SAY_AT = {where: 'hall'}, STAFF_ROLE = {s_steward: 'steward', s_smith: 'smith', s_cook: 'cook', s_messcook: 'cook', s_priest: 'priest', s_scribe: 'scribe', s_healer: 'healer', s_qm: 'quartermaster', s_maps: 'maps', s_garden: 'gardener'};
const staffRole = s => STAFF_ROLE[s.id] || (s.hh ? s.hh === 'cook' ? 'kitchen' : s.hh : /^s_(nurse|spa)/.test(s.id) ? 'nurse' : /^s_ward/.test(s.id) ? 'gate' : /^s_(sold|[a-z]?patrol|[a-z]guard)/.test(s.id) ? 'guard' : null);
/* somebody at the Quarter who does not live there: of another guild, or hired in */
const callerOf = w => { const S = w.staff; return !S ? null : S.rides ? 'rider' : S.visitor ? 'visitor' : S.mason ? 'mason' : S.id === 's_trainer' ? 'trainer' : null; };
const TALK_ACT = {strike: 'train', spar: 'train', shoot: 'train', soldier: 'train', patrol: 'guard', watch: 'guard', doorguard: 'guard', pipe: 'pipe'};
const raidOn = g => !!(g && g.realm && g.realm.raids && g.realm.raids.live);
const MASONS = [['s_mason1', 'Hobb, a hired mason', 'hs_apprentice_b'], ['s_mason2', 'Garrick, a hired mason', 'hs_porter_b'], ['s_mason3', 'Tam, a mason\'s labourer', 'hs_porter']];
const MASON_SAY = ['Fine stone, this.', 'Steady with that.', 'We\'ll have it up by the season.', 'Mind the line.'];
let ROOM_WORK_K = null;
const STAFF_USE = {s_smith: 'smith', s_cook: 'cook', s_priest: 'priest', s_scribe: 'scribe', s_healer: 'healer', s_nurse1: 'nurse', s_nurse2: 'nurse', s_nurse3: 'nurse', s_spa1: 'spa', s_spa2: 'spa', s_qm: 'qm', s_maps: 'maps', s_ward1: 'gate', s_ward2: 'gate', s_garden: 'gardener'};
/* the people of the Quarter named and tapped (iq-m5-143, the user's point 16 of 7 Nov: "NPCs and other guilds' members named
   in the guild hall, and tappable when there is something worth seeing"): who each is and what they do there (WHO), what
   they are doing now (personInfo, from their job), and whether that is worth a card (else a tap shows their name) */
/* no two named people of the Quarter share a first name (iq-m5-379) */
{ const seen = new Set(); for (const n of [...STAFF.map(s => s.name), 'Alastair', 'Jasmine', 'Jovane', 'Aldous', 'Hesta', 'Fennimore']){ const f = n.replace(/^(Brother|Sister|Nurse|Old|Sergeant) /, '').split(/[ ,]/)[0]; if (seen.has(f)) console.error('hallmap: two named people called ' + f); seen.add(f); } }
const WHO = {s_steward: ['The Steward of the Guild Quarter', 'Keeps the books, pays the wages and the upkeep, raises rooms and hires by the Charter\'s Purse, and tells a hero with nothing to do what is wanted.'],
  s_smith: ['The guild\'s smith', 'Works the forge: tempering, gems and sockets, new pieces, and the heroes\' blades honed.'], s_cook: ['The cook', 'Feeds everyone at home from the tavern\'s kitchen.'],
  s_messcook: ['The mess cook', 'Keeps the pot going in the mess hall and feeds the heroes and guards who lodge nearby.'],
  s_priest: ['The chaplain', 'Keeps the chapel: prayers for the guild, candles for the fallen, and scars tended.'], s_scribe: ['The scribe', 'Keeps the guild\'s papers, the archive and the Cabinet of Curiosities.'],
  s_healer: ['The healer', 'Mends the wounded at home in the infirmary.'], s_nurse1: ['A nurse', 'Tends the wounded in the infirmary.'], s_nurse2: ['A nurse', 'Tends the wounded in the infirmary.'], s_nurse3: ['A nurse', 'Tends the wounded in the infirmary.'],
  s_spa1: ['A bath attendant', 'Eases sore muscles in the infirmary\'s steam room.'], s_spa2: ['A bath attendant', 'Eases sore muscles in the infirmary\'s steam room.'],
  s_qm: ['The quartermaster', 'Keeps the count of the treasure room\'s gold and goods.'], s_maps: ['The cartographer', 'Charts the realm in the Map Room: new roads, places and dungeons.'],
  f_alastair: ['Alastair, Master Emeritus', 'Guild Master before Brann, who taught Brann the work. He lives in his own house in its walled garden in the east grounds and takes the high seat at the head of the high table.'],
  f_jasmine: ['Jasmine, the Master Emeritus\'s wife', 'Keeps their house and an eye on their daughter, and knows everyone in the Quarter by name.'], f_jovane: ['Jovane, their daughter', 'A toddler who explores everything near her mother and talks to everyone at work.'],
  f_door: ['Sergeant Aldous, of the household guard', 'Keeps the door of the Master Emeritus\'s house, day and night.'], f_ward: ['Hesta, of the household guard', 'Watches over Jasmine and Jovane wherever they go.'],
  f_butler: ['Fennimore, the family\'s man', 'Keeps the Master Emeritus\'s house and waits on the family at table.'],
  s_ward1: ['A gate warden', 'Keeps the gate: who comes and who goes.'], s_patrol1: ['A guard of the guild', 'Walks the rounds of the compound by day, a halberd on the shoulder, a word for whoever passes.'], s_patrol2: ['A guard of the guild', 'Walks the rounds of the compound by night with a lantern and a halberd.'], s_patrol3: ['A guard of the guild', 'Walks the rounds outside the old wall by day: the road, the lodge, the Garrison Ward.'], s_patrol4: ['A guard of the guild', 'Walks a second round of the lanes by night with a lantern and a halberd.'], s_ward2: ['A gate warden', 'Keeps the gate: who comes and who goes.'], s_garden: ['The gardener', 'Keeps the beds, the herbs for the healers and the grounds.'],
  ...Object.fromEntries(['s_tguard1', 's_tguard2', 's_tguard3', 's_tguard4'].map((id, i) => [id, ['A guard of the trophy hall', `Holds the trophy hall's iron door by ${i < 2 ? 'day' : 'night'} in full plate with a halberd, two on the door each watch, relieved at the turn of it.`]])),
  s_tpatrol1: ['A guard of the trophy hall', 'Walks a round of the trophy hall by day in full plate with a halberd.'], s_tpatrol2: ['A guard of the trophy hall', 'Walks a round of the trophy hall by night in full plate, a halberd and a lantern.']};
const VISIT = {p: 22, from: 10, to: 16, why: ['to talk over a shared contract with Osric', 'with a letter from their guild master', 'to see the guild\'s trophies for themselves', 'to settle a wager over a dungeon\'s master', 'to ask after a recruit who came to the guild', 'to sound out the Steward on the next Guild Ball'], on: ['contract', 'letter', 'trophies', 'wager', 'recruit', 'ball'],
  say: ['Fine hall you keep.', 'Is the Steward in?', 'We hear you cleared the crypt.', 'Our master sends his regards.', 'Quite a trophy wall.', 'We\'ll not stay long.']};
const hsh = (a, b) => ((a*2654435761 ^ b*40503) >>> 0) % 1000;
const hhStaff = m => { const W0 = HWORK[m.role] || HWORK.novice; return {id: 'hm_' + m.id, name: m.name.split(' ')[0] + ', ' + HROLES[m.role].one, cls: 'cleric', hh: m.role, rooms: W0.rooms, room: W0.rooms[0], act: W0.act, say: W0.say, layers: ['hs_' + W0.look + (m.id % 2 ? '_b' : '')]}; };
const footprintOf = footOf;
const night = hr => hr < 6 || hr >= 22;
const SHOT_KIND = {ranger: 'arrow', mage: 'fireball', knight: 'arrow', cleric: 'light'};
/* the butts never idle by day (the user, 12 Dec: "we should always have 1 or 2 people just shooting arrows for show"): one
   or two at them from seven till dusk, out of the rain and never in a raid; heroes with a bow at their own time first,
   else the yard's two hands, who keep the yard between whiles (gathering the spent arrows) and go home at dusk */
const UNSTICK = 1;      // seconds a member of staff may stand on a blocked cell before stepping out of it (12 Dec)
export const SHOW = {want: 2, from: 7, to: 18.5, every: 2.5, dur: [50, 90], stuck: 6, stuckMax: 3};
const BOWMEN = [['s_bowman1', 'Wystan, a yard hand'], ['s_bowman2', 'Ardith, a yard hand']];
const SHOW_WORDS = ['Loosing arrows at the butts, for the pleasure of it.', 'At the butts with a bow, putting arrow after arrow in the straw.', 'Shooting at the butts, calling out where each one lands.'];
const HAND_WORDS = ['Loosing a few at the butts between chores.', 'Keeping her eye in at the butts.', 'Shooting at the butts while the yard is quiet.'];
const hasBow = w => w.cls === 'ranger' || !!(w.gear && w.gear.weapon && w.gear.weapon.kind === 'bow');

/* daylight by the hour (hall and town): full by day, dim at night */
/* the day's light over the hall, the towns, the camps and the scenes: night to day from 5:00 to 7:00 and back from 18:00
   to 21:00, eased by the minute (iq-m5-094: it was taken by the whole hour, so the light jumped five times every dusk
   and dawn); cloud dims the day a little, rain more, a downpour or a storm most, and cools it. wx: the sky (view/wxmix.js,
   its eased dim; or the sim's {k, sev}) */
const easeK = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3 - 2*x);
export function daylight(hr, wx){ const h = ((hr % 24) + 24) % 24, k = h >= 7 && h < 18 ? 1 : h >= 5 && h < 7 ? easeK((h - 5)/2) : h >= 18 && h < 21 ? 1 - easeK((h - 18)/3) : 0;
  const dim = !wx ? 1 : typeof wx.dim === 'number' ? wx.dim : wx.k === 'storm' || wx.shelter ? .74 : wx.k === 'rain' ? .86 : wx.k === 'cloud' || wx.k === 'fog' ? .93 : 1, cool = 8*easeK((.86 - dim)/.1);
  const mix = (a, b) => (a + (b - a)*k)*(1 - (1 - dim)*k); return `rgb(${Math.round(mix(78, 196) - cool)},${Math.round(mix(72, 184))},${Math.round(Math.min(255, mix(102, 164) + cool))})`; }
const ROUTE0 = {cap: 16000, ground: true};      /* (ground: the lanes and walks before the grass, sim/path.js GROUND, 15 Dec) */
/* the lodge's loft (iq-m5-336a): a sleeping job's pallet up on the loft's boards (sim/hallgrid.js layLoft), and the walk up or
   down its ladder and along its boards: w.loftMove {pts: [[x, y, z]...], i} at a climber's pace, the lift (px) by the way,
   drawn at that height (view/world.js e.lift), a hair later in the order while above the floor so the boards are under them */
const LOFT_PACE = {walk: 1.4, climb: .9};
/* a guard's halberd on the shoulder and, after dark, a lantern in the other hand (iq-m5-336a; view/world.js e.carryDraw) */
const HALBERD = {};      /* (the halberd painted once a facing and kept: some 17 drawings a guard a frame) */
function halberd(fc){ if (HALBERD[fc]) return HALBERD[fc]; const cv = HALBERD[fc] = document.createElement('canvas'), g = cv.getContext('2d'), hx = 4, hy = 36; /* (drawlint: two in all, kept in HALBERD) */ cv.width = 9; cv.height = 40;
  g.fillStyle = '#5c3e24'; g.fillRect(hx, hy - 30, 1, 34); g.fillStyle = '#3a2614'; g.fillRect(hx + fc, hy - 30, 1, 34);
  g.fillStyle = '#c0c6d2'; g.fillRect(hx, hy - 36, 1, 6); g.fillRect(hx + fc, hy - 33, 1, 2); g.fillStyle = '#969cab'; for (let k = 0; k < 4; k++) g.fillRect(hx + fc*(2 + (k > 1 ? 1 : 0)), hy - 31 + k, 1, 1); g.fillStyle = '#6e7482'; g.fillRect(hx - fc, hy - 31, 1, 2); return cv; }
function drawGuardKit(g, x, y, e, now, fc){ g.drawImage(halberd(fc), x + 5*fc - 4, y - 49);
  if (!e.lantern) return; const lx = x - 6*fc, ly = y - 12, f = .75 + .25*Math.sin(now*9 + (e.id ? e.id.length : 0));
  const gr = g.createRadialGradient(lx, ly + 2, 0, lx, ly + 2, 22); gr.addColorStop(0, `rgba(255,210,120,${.5*f})`); gr.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = gr; g.fillRect(lx - 22, ly - 20, 44, 44);
  g.fillStyle = '#2a2228'; g.fillRect(lx - 3, ly - 2, 7, 8); g.fillRect(lx - 1, ly - 4, 3, 2); g.fillRect(lx, ly - 6, 1, 2); g.fillStyle = `rgba(255,214,130,${.95*f})`; g.fillRect(lx - 2, ly - 1, 5, 6); g.fillStyle = '#fff2c0'; g.fillRect(lx, ly, 1, 3); g.fillStyle = '#2a2228'; g.fillRect(lx, ly - 1, 1, 6); }
const onLoftBed = J => !!(J && J.act === 'sleep' && J.spot && J.spot.face && J.spot.face.bed && J.spot.face.bed.type === 'loftbed');
function loftStep(w, dt){ const M = w.loftMove, P = M.pts; if (M.i >= P.length - 1){ const z = P[P.length - 1][2]; w.loftMove = null; w.climbing = false; w.lift = z; w.dk = z > 0 ? 2 : 0; if (M.hide){ w.upstairs = true; w.lift = 0; w.dk = 0; return true; } if (z > 0) w.onLoft = true; return false; }      /* (hide: on past the loft into the roof's space over the room, the beds the loft cannot hold) */
  const a = P[M.i], b = P[M.i + 1], up = Math.abs(b[2] - a[2]) > 1, d = Math.hypot(b[0] - w.x, b[1] - w.y) + Math.abs(b[2] - (w.lift || 0))/30, sp = (up ? LOFT_PACE.climb : LOFT_PACE.walk)*dt;
  w.climbing = true; w._thru = .3; if (d <= sp){ w.x = b[0]; w.y = b[1]; w.lift = b[2]; M.i++; }
  else { const k = sp/d; w.x += (b[0] - w.x)*k; w.y += (b[1] - w.y)*k; w.lift = (w.lift || 0) + (b[2] - (w.lift || 0))*k; }
  w.dk = (w.lift || 0) > 4 ? 2 : 0; w.downed = false; w.bed = null; w.anim.walk += dt*(up ? .5 : 1); w.anim.work = up ? 'lift' : null; if (!up) turnTo(w, b[0] - a[0], b[1] - a[1]); return true; }

export class HallMap {
  constructor(){ this.key = null; this.L = null; this.walkers = new Map(); this.bubbles = []; this.cam = null; this.events = []; this.shots = []; this.clock = 0; this.below = false; }
  /* the Guild Quarter's things drawn in 3D (view/propart.js), by the rank, the great hall's condition and the rooms'
     tiers: racks, stands, banner poles, dummies, a target and a grindstone on the training field; banners before the
     great doors and at the gate; the kitchen garden's beds, hives and the hens' coop; the orchard's fruit trees in rows
     (rank C); the stables' rail and the paddock's hay (rank B); reeds at the pond; benches in the square; poplars down
     the avenue and trees on the greens; and the estate's undergrowth, thick in the ruin and thinning with each rank.
     The low walls, fences and towers are the sim's (sim/hallgrid.js); these are only this view's, never on a kept lane, a
     doorway or the spot someone works at, and never where they would cut anyone's way */
  /* the back walls hung again (the honours board's rows changed): the hall's own pieces taken down and hung afresh */
  rehang(){ const L = this.L, d = L && L.d; if (!d || !d.back) return; const W = d.W; d.deco = d.deco.filter(q => !(q.hall && d.back[q.r*W + q.c]));
    for (const B of L.bld || []) if (B.state === 'built') hangWalls(d, B, Math.max(1, B.tier || 1)); for (const id of wreckedNow(this.g)) clawWalls(L, id, wreckStage(this.g, id)); }
  dress(){
    const L = this.L, d = L.d, W = d.W, R = L.rooms, c = L.cond || 0, rk = L.rank || 0, keep = L.keep || new Set(), zx = d.raid.zoneX, objs = this.objs;
    // a raid's damage (iq-m5-276, addition 31): ash and splinters at the forced gate, scorch at the doors nearest it, until mended
    { const A = this.g && ((this.g.realm || {}).raids || {}).after; if (A && A.mon && (this.g.clock || 0) < A.until) hordeMess(L, A); else if (A && (this.g.clock || 0) < A.until && R.gate){ const G0 = R.gate;
        for (let k = 0; k < 10; k++){ const x = G0.x + (k*3) % (G0.w + 2) - 1, y = G0.y + ((k*7) % (G0.h + 1)); if (x >= 0 && y >= 0 && x < W && y < d.H && d.tiles[y*W + x] === 1) d.decals.push({c: x, r: y, type: k % 3 ? 'd_ash' : 'd_rubble'}); }
        const doors = (L.bld || []).filter(b => b.state === 'built' && b.doors && b.doors.length).sort((a, b) => Math.abs(a.y + a.h - G0.y) - Math.abs(b.y + b.h - G0.y)).slice(0, 3);
        for (const b of doors) for (const [dx, dy] of b.doors.slice(0, 2)){ const x = dx, y = dy + 1; if (x >= 0 && y < d.H && d.tiles[y*W + x] === 1) d.decals.push({c: x, r: y, type: 'd_ash'}); } } }
    const pass = i => (d.tiles[i] === 1 || d.tiles[i] === 3) && !d.block[i];
    /* the floor reached from the raid's way in (the same count as before, iq-m5-406: one stack and one mark kept for every
       piece tried, no array made a cell; a piece tried was a whole flood with an array a cell, some 0.8 s for the estate) */
    const N = W*d.H, seen = new Int32Array(N), stk = new Int32Array(N + 4); let gen = 0;
    const reach = () => { const st = d.raid.entry[1]*W + d.raid.entry[0]; gen++; seen[st] = gen; let sp = 0, n = 0; stk[sp++] = st;
      const tryJ = (j, x) => { if (j < 0 || j >= N || seen[j] === gen || Math.abs(j % W - x) > 1 || j % W >= zx || !pass(j)) return; seen[j] = gen; stk[sp++] = j; };
      while (sp){ const i = stk[--sp]; n++; const x = i % W; tryJ(i + 1, x); tryJ(i - 1, x); tryJ(i + W, x); tryJ(i - W, x); }
      return n; };
    // what must stay clear: every thing on the floor, the spots people work, rest and train at, the archers' lanes
    const held = new Set(d.props.map(p => Math.floor(p.y)*W + Math.floor(p.x))), S0 = this.spots();
    for (const k of Object.keys(S0)) for (const sp of S0[k]) if (sp.at) held.add(Math.floor(sp.at[1])*W + Math.floor(sp.at[0]));
    for (const sp of S0.butt){ const y = Math.floor(sp.at[1]); for (let x = Math.floor(sp.at[0]); x <= Math.floor(sp.face.x); x++) held.add(y*W + x); }
    // the buildings' footprints (raised or not) take no dressing from outside; the ground round them is the estate's
    const inB = (x, y) => (L.bld || []).some(b => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
    let base = reach();
    // through the World Builder engine's placer (src/world/place.js): on open floor in the hall's half, never on a kept
    // walk or a doorway, nor where something stands or someone works; a tree's crown wants room; the way must stay open
    const used = new Uint8Array(W*d.H); for (const i of held) used[i] = 1; for (const o of objs) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) used[y*W + x] = 1;
    // (place3) the atlas's rules too (zone 'town': the guild hall's sheets), knowing who already stands on each cell; a piece
    // they refuse moves to the nearest cell that takes it (relocate)
    const own = new Map(), ownFace = new Map(); for (const p of d.props){ const i = Math.floor(p.y)*W + Math.floor(p.x); own.set(i, p.type); if (p.face != null) ownFace.set(i, p.face); }
    for (const o of objs){ const f = frontOf(o.type, o.v | 0); for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++){ own.set(y*W + x, o.type); if (f != null) ownFace.set(y*W + x, f); } }
    const PL = placer({W, H: d.H, tiles: d.tiles, used, block: d.block, keep, objs, props: d.props, decals: d.decals, view: 'hall', eye: i => { const b = d.rooms[d.roomOf[i]]; return !!b && b.k !== 'yard' && !b.open; }, open: i => i % W < zx && d.tiles[i] === 1 && !d.block[i],
      zone: HALL_RULES.on ? 'town' : null, roomOf: d.roomOf, roomBox: k => d.rooms[k], own, ownFace});      // (a dressing piece the rules refuse is left out: moving it put it on a doorway another check keeps, place3)
    const crown = (x, y, w, h) => { for (let yy = y - 1; yy <= y + h; yy++) for (let xx = x - 1; xx <= x + w; xx++){ if (inB(xx, yy) || d.props.some(p => Math.floor(p.x) === xx && Math.floor(p.y) === yy && p.solid) || objs.some(o => o.type !== 'wall_lo' && xx >= o.x && xx < o.x + o.w && yy >= o.y && yy < o.y + o.h)) return 'crown'; } return null; };
    const put = (type, x, y, v, oo) => { const o = PL.put(type, x, y, v, isTree(type) ? {test: crown} : oo || null); if (!o) return null;      /* (oo: a point to face, so a chair is turned to its table and a seat to its hearth: hallrooms.js FURNISH; dropped until iq-m5-336m) */
      const n = reach(); if (n < base - o.w*o.h){ PL.undo(o); return null; } base = n; for (let yy = o.y; yy < o.y + o.h; yy++) for (let xx = o.x; xx < o.x + o.w; xx++) held.add(yy*W + xx); return o; };
    this.PL = PL;
    // a raid's aftermath (iq-m5-276, addition 31): the gate's leaf torn down and thrown aside by the gateway, until mended
    layBiers(this, put);      // those who fell for this hall, till their own take them home (29 Dec)
    { const A = this.g && ((this.g.realm || {}).raids || {}).after; if (A && (this.g.clock || 0) < A.until && R.gate){ const G1 = R.gate; const C = [[G1.x + G1.w, G1.y + 3], [G1.x - 2, G1.y + 3], [G1.x + G1.w, G1.y + 4], [G1.x - 2, G1.y + 4]]; for (let dy = 1; dy <= 10; dy++) for (const x of [G1.x - 3, G1.x + G1.w + 1, G1.x - 5, G1.x + G1.w + 3, G1.x - 7]) C.push([x, G1.y - dy]); for (const [x, y] of C) if (put('gatewreck', x, y, 0)) break; } }
    const hv = (x, y, k) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul((k | 0) + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    // along a room's walls (inside), the first free cell from a seeded start: for pots, racks and the like
    const byWall = (id, type, v, salt) => { const b = R[id]; if (!b) return null; const ring = [];
      for (let x = b.x; x < b.x + b.w; x++) ring.push([x, b.y], [x, b.y + b.h - 1]); for (let y = b.y + 1; y < b.y + b.h - 1; y++) ring.push([b.x, y], [b.x + b.w - 1, y]);
      const k0 = (salt*7 + b.x*3 + b.y) % ring.length; for (let k = 0; k < ring.length; k++){ const [x, y] = ring[(k0 + k) % ring.length]; const o = put(type, x, y, v); if (o) return o; } return null; };
    const Y = R.yard, yt = Y ? Y.tier : 0, gd = R.garden, gate = R.gate, G = R.great, gx0 = G.x + Math.floor(G.w/2) - 2, gfront = G.y + G.h + 1;
    // the training field as a drill ground (the user, 2 Dec: the yard "a mess", pieces at odd angles and half a fence): the
    // sim's own scattered pieces taken up in this view, then a fenced rectangle with its gate towards the lane, straw
    // dummies in rows on its west half, butts in a row at the north end of the east half with the shooting lane before
    // them, racks and the armour stand down the east side, a tilt rail along the south from tier III, a standard at V
    if (Y && yt > 0) PL.within({centre: [Y.x + Y.w/2, Y.y + Y.h/2], tag: 'field'}, () => {
      const inY = (x, y) => x >= Y.x && x < Y.x + Y.w && y >= Y.y && y < Y.y + Y.h;
      for (const p of d.props.filter(p => inY(Math.floor(p.x), Math.floor(p.y)) && /^(f_dummy|f_butt|f_rack|f_hay|istand|brazier)$/.test(p.type))) PL.clear(p, 'drillground');
      d.decals = d.decals.filter(q => !(q.type === 'd_circle' && inY(q.c, q.r))); base = reach();
      const X0 = Y.x, Y0 = Y.y, X1 = Y.x + Y.w - 1, Y1 = Y.y + Y.h - 1, open = (x, y) => { const i = y*W + x; return d.tiles[i] === 1 && !d.block[i]; };
      const sideCells = {N: [], S: [], W: [], E: []}; for (let x = X0 + 1; x < X1; x++){ sideCells.N.push([x, Y0 - 1]); sideCells.S.push([x, Y1 + 1]); } for (let y = Y0 + 1; y < Y1; y++){ sideCells.W.push([X0 - 1, y]); sideCells.E.push([X1 + 1, y]); }
      const gside = Object.keys(sideCells).sort((p, q) => sideCells[q].filter(([x, y]) => keep.has(y*W + x)).length - sideCells[p].filter(([x, y]) => keep.has(y*W + x)).length || sideCells[q].filter(([x, y]) => open(x, y)).length - sideCells[p].filter(([x, y]) => open(x, y)).length)[0];
      const gm = gside === 'N' || gside === 'S' ? Math.floor((X0 + X1)/2) : Math.floor((Y0 + Y1)/2), gateAt = (x, y) => (gside === 'N' && y === Y0 || gside === 'S' && y === Y1) && (x === gm || x === gm + 1) || (gside === 'W' && x === X0 || gside === 'E' && x === X1) && (y === gm || y === gm + 1);
      { const gaps = []; for (let x = X0; x <= X1; x++) for (let y = Y0; y <= Y1; y++) if (gateAt(x, y)) gaps.push([x, y]); PL.ring({x: X0, y: Y0, w: Y.w, h: Y.h}, 'fence', gaps); base = reach(); }      // (a run of fencing, each length its own, world/place.js RUN_RING)
      /* (iq-m5-358) on the sim's own spots (sim/hallgrid.js): the dummies in one row to the south, the butts down the east
         side with the shooting line before them, the tilt rail along the south, the rack and a bench just inside the gate */
      const nd = [0, 2, 3, 4, 5, 6][yt], nb = [0, 1, 2, 3, 4, 5][yt];
      for (let k = 0; k < nd; k++) put('dummy', X0 + 2 + (k % 4)*2, Y1 - 3 - (k >> 2)*2, k % 3, {face: 'centre', why: 'drillground'});
      for (let k = 0; k < nb; k++) put('target', X1 - 1, Y0 + 2 + k*2, k % 3, {face: 3});      /* (their faces to the shooting line to the west, where the archers stand: the user, 12 Dec, "the archer boards are facing wrongly"; 'centre' had turned them north and south) */
      if (yt >= 3) for (let x = X0 + 2, n = Math.min([0, 0, 0, 4, 6, 7][yt], Y.w - 4), k = 0; k < n; k++) put('tiltrail', x + k, Y1 - 1, k % 2);      /* (iq-m5-359: longer at IV and V, red and gold lengths) */
      if (yt >= 5) for (const [dx, dy] of [[0, 0], [2, 0], [4, 0], [0, 2], [4, 2], [0, 4], [2, 4], [4, 4]]) put('ropepost', X0 + 2 + dx, Y0 + 1 + dy, 0);      /* (a roped sparring ring in the north-west, iq-m5-359) */
      { const [gx, gy] = gside === 'N' ? [gm - 1, Y0 + 1] : gside === 'S' ? [gm - 1, Y1 - 1] : gside === 'W' ? [X0 + 1, gm - 1] : [X1 - 1, gm - 1], [bx, by] = gside === 'N' || gside === 'S' ? [gm + 2, gy] : [gx, gm + 2];
        put('weaponrack', gx, gy, 1, {face: 'centre'}); put('f_bench', bx, by, 0); if (yt >= 2) put('armourstand', gside === 'N' || gside === 'S' ? gm + 3 : gx, gside === 'N' || gside === 'S' ? gy : gm + 3, 1, {face: 'centre'}); }
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++){ held.add(y*W + x); used[y*W + x] = 1; }      // (nothing of the estate's dressing, a tree or a bush, sown inside the drill ground after)
      if (yt >= 5 || c >= 2) put('bannerpole', gside === 'E' ? X1 - 1 : gside === 'W' ? X0 + 1 : gm - 1, gside === 'N' ? Y0 + 1 : gside === 'S' ? Y1 - 1 : gm - 1, 0); });
    else if (Y){ put('barrow', Y.x + 2, Y.y + 1, 1); put('firewood', Y.x + Y.w - 2, Y.y + Y.h - 1, 1); }
    // banners before the great doors once the hall is kept, and at the gate as the guild grows
    if (c >= 2){ put('bannerpole', gx0 - 2, gfront, 0); put('bannerpole', gx0 + 5, gfront, 0); }
    if (gate && c >= 3 && rk >= 2){ put('bannerpole', gate.x + gate.w + 2, gate.y - 1, 0); }      /* the west post's pole gone: the guild's flag mast stands there (iq-m5-345) */
    // the Treasury's decor (Treasury II, H4, sim/livery.js; cosmetic): banners and lamps down the lanes, flower beds
    // along them and before the great hall, trophy cases in the trophy hall. Each beside a lane, never on it
    { const G0 = this.g, lanes = d.raid ? LANES.filter(([, , w, h]) => Math.max(w, h) >= 20).map(qmx(d).r) : [];
      const along = (type, step, off, side, v) => { for (const [x0, y0, w, h] of lanes){ const horiz = w >= h, len = horiz ? w : h;
        for (let k = off; k < len; k += step){ const x = horiz ? x0 + k : side ? x0 + w : x0 - 1, y = horiz ? (side ? y0 + h : y0 - 1) : y0 + k; put(type, x, y, typeof v === 'function' ? v(horiz) : v); } } };
      if (G0 && decorOn(G0, 'lanes')) along('bannerpole', 9, 3, 0, () => 0);      /* (every cloth faces the viewer, iq-m5-373) */
      if (G0 && decorOn(G0, 'lamps')) along('lamppost', 9, 7, 1, 0);
      if (G0 && decorOn(G0, 'flowers')){ along('flowerbed', 6, 1, 1, 1); for (let k = -4; k <= 7; k += 3) put('flowerbed', gx0 + k, gfront + 1, (k + 8) % 4); }
      if (G0 && decorOn(G0, 'cases') && R.trophy && R.trophy.tier >= 1) for (let k = 0; k < 3; k++) byWall('trophy', 'counter', k % 2, 20 + k); }
    // the rooms
    const t = id => (R[id] && R[id].tier) || 0;
    /* (the barracks' rack, hearth and wash stand are its own, laid with its bunks: sim/hallgrid.js layQuarters, iq-m5-334g) */
    if (t('forge') >= 2) byWall('forge', 'grindstone', 0, 3); if (t('forge') >= 3) byWall('forge', 'firewood', 1, 4);
    if (t('tavern') >= 1) byWall('tavern', 'pot', 1, 5); if (t('tavern') >= 3) byWall('tavern', 'barrelstack', 2, 6);
    if (t('chapel') >= 2){ byWall('chapel', 'pot', 0, 7); byWall('chapel', 'pot', 0, 8); }
    // the archive's cabinet of curiosities (iq-m5-042, sim/curios.js) against its back wall, between the bookcases, its
    // shelves filling as the Company brings curios home
    if (t('archive') >= 1){ const A = R.archive; for (let x = A.x + 2; x < A.x + A.w - 1; x++) if (put('curio_cabinet', x, A.y, this.cabN || 0)) break; }
    for (const [id, v] of [['archive', 3], ['maproom', 1], ['infirmary', 0]]) if (t(id) >= 2) byWall(id, 'pot', v, 9);
    // every raised room furnished by its use and tier, rugs and straw on its floor, and its two back walls hung with the
    // room's pieces (iq-m5-073, view/hallrooms.js; the sim's old dressing on those walls taken down, so each is drawn one way)
    eatRooms(L, {PL, put, held, objs, reach: () => { base = reach(); }});      /* (the tavern and the mess hall laid out as what they are, 437, view/eathall.js) */
    wallHearths(L); sightBay(L); furnishRooms(L, put, d.decals, null, PL); layRugs(L, d);      /* (the great hall's second hearth onto a wall that stands first, its seats with it, the user, 28 Nov) */  lodgingExtras(L, put);      /* (the ward's lodgings lived in from outside, iq-m5-336b) */
    this.office = deskChairs(L, d, objs, PL, put, () => { base = reach(); });      /* (a desk faces its room's door, the user, 2 Dec) */      /* (the rooms whose carpets are whole pieces, the Master Emeritus's house, iq-m5-321) */
    if (d.back){ d.deco = d.deco.filter(q => !d.back[q.r*W + q.c]); for (const B of L.bld || []) if (B.state === 'built') hangWalls(d, B, Math.max(1, B.tier || 1));  hangLivery(L, d, this.g); }      /* (the standard behind the high seat, heraldic glass and a livery hanging in each room, iq-m5-345) */
    // the Quarter lit at night from its first stage (BC1, iq-m5-306, view/quarterlights.js): lanterns at the doors, lamp posts
    // by rank, braziers where a guard stands, each through the placer and each a real light
    lightQuarter(this, {L, R, c, rk, put, decorLamps: !!(this.g && decorOn(this.g, 'lamps'))});
    // the great hall grand inside by its condition (BC4, iq-m5-308, view/hallrooms.js greatHall): its columns and hearth in 3D, chandeliers
    const greatR3 = greatHall(L, PL, c, rk);
    // the great hall's and the mess hall's long tables, the high table and the carpets (iq-m5-320, view/feasthall.js)
    const feastR3 = feastHall(L, {c, g: this.g, held, used, objs}); base = reach();
    for (const B of L.bld || []) if (B.state === 'built') PL.spanRuns({rect: {x: B.ix, y: B.iy, w: B.iw, h: B.ih}, bar: B.id === 'tavern', loose: true, toward: (B.doors || []).length ? [B.doors.reduce((a, q) => a + q[0] + .5, 0)/B.doors.length, B.doors.reduce((a, q) => a + q[1] + .5, 0)/B.doors.length] : null});      /* (lines of one-cell pieces laid again as long ones, after the feast's own long tables, U9 in R1) */      /* (the cells the long boards now stand on, and the gaps they bridge, no longer walked: counted again before anything else is placed) */
    // the treasure room by what it truly holds (iq-m5-311, view/vaultdress.js): the reserve's coffers, the open gold, chests, the
    // locked pieces in their cages down in the chamber; the stash's best and the raids' spoils up in the treasure house
    const vaultR3 = dressVault(this, {L, d, W, used, held, keep, objs, put});
    hxDress(L, put, PL, objs, o => { PL.undo(o); for (let yy = o.y; yy < o.y + o.h; yy++) for (let xx = o.x; xx < o.x + o.w; xx++) held.delete(yy*W + xx); }, this.g && this.g.realm ? this.g.realm.seed | 0 : 0);      // each raised room a few of its new pieces (twice the art, 15 Dec, view/hallrooms.js HX_EXTRA)
    // the treasure room's door in the great hall's back wall (the user, 2 Dec): shut, opened by whoever walks through it
    { const VB = (L.bld || []).find(b => b.id === 'vault'), GB = (L.bld || []).find(b => b.id === 'great'), D = VB && VB.state === 'built' && GB && (GB.doors || []).some(q => q[3] === -1) && VB.doors; this.tdoor = null;
      if (D && D.length){ this.tdoor = {type: 'treasuredoor', x: Math.min(...D.map(q => q[0])), y: D[0][1], w: 2, h: 2, v: 0}; this.objs.push(this.tdoor); } }
    // the Garrison Ward's gate between its towers (iq-m5-378): open by day, shut at night unless someone is passing (wardGateTick)
    this.wgate = L.rooms.ward ? {type: 'wardgate', x: WARD.x - 2, y: WARD_GATE.y, w: 3, h: 4, v: 1} : null; if (this.wgate) this.objs.push(this.wgate);
    // the estate's gate in stone from rank C (12 Dec, view/estategate.js): open by day, shut at night unless someone is passing
    { const Gt = L.rooms.gate, st = (Gt && Gt.stage) || 0; this.egate = st >= 1 && (Gt.w | 0) === ESTATE_GATE.w ? {type: 'estategate', x: Gt.x, y: Gt.y, w: ESTATE_GATE.w, h: ESTATE_GATE.h, v: estateGateV(st, true), st} : null; if (this.egate) this.objs.push(this.egate); }
    // ---------------- the grounds (cosmetic: nothing here changes the sim)
    const box = (q, f) => { for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) f(x, y); };
    // the kitchen garden: beds once the hall is kept, hives and a coop of hens while it is still finding its feet
    if (gd){ if (c >= 2){ for (let x = gd.x + 1; x < gd.x + gd.w - 1; x += 3) put('flowerbed', x, gd.y + gd.h - 1, (x >> 1) % 4); put('beehives', gd.x + gd.w - 2, gd.y + gd.h - 1, 0); if (rk >= 2) put('rainbarrel', gd.x, gd.y + 2, 0); }
      if (c <= 2){ for (const [fx, fy] of [[.15, .7], [.25, .5], [.1, .3], [.4, .8]]) if (put('coop', gd.x + Math.floor(gd.w*fx), gd.y + Math.floor(gd.h*fy), c)){ this.coopAt = [gd.x + Math.floor(gd.w*fx) + .5, gd.y + Math.floor(gd.h*fy) + 1.2]; break; } } }
    // the orchard: fruit trees in rows once the grounds are restored (rank C), a few old gnarled ones before
    const O = R.orchard; if (O){ if (O.tier > 0){ for (let y = O.y; y < O.y + O.h - 1; y += 2) for (let x = O.x + ((y >> 1) % 2); x < O.x + O.w - 1; x += 2) put('fruittree', x, y, (x + y) % 4); put('beehives', O.x + O.w - 1, O.y + O.h - 1, 1); }
      else for (const [fx, fy, k] of [[.2, .3, 0], [.7, .6, 1], [.45, .8, 2]]) put('autumntree', O.x + Math.floor(O.w*fx), O.y + Math.floor(O.h*fy), k); }
    // the stables and the paddock (rank B): a hitching rail, a trough, hay
    if (R.stables && R.stables.tier > 0){ const S = R.stables; put('hitchrail', S.x - 1, S.y + S.h + 2, 1); put('trough', S.x + S.w - 2, S.y + S.h + 3, 0); }
    if (R.paddock && R.paddock.tier > 0){ const P = R.paddock; put('haystack', P.x + P.w - 3, P.y + P.h - 3, 0); put('trough', P.x + 2, P.y + P.h - 2, 0); }
    // the guild's own mount, home with the Company (iq-m5-324a; sim/town.js STABLE): the pack mule at its picket, the
    // covered wagon or the guild's coach drawn up by the stables once they stand, else by the gate; out with the Company
    // when it is away
    { const mt = mountHome(this.g); if (mt){ const S = R.stables && R.stables.tier > 0 ? R.stables : null, A0 = S ? [[S.x + S.w + 1, S.y + S.h - 1], [S.x - 3, S.y + S.h + 3], [S.x + S.w + 1, S.y + 1]] : gate ? [[gate.x + gate.w + 2, gate.y - 3], [gate.x - 4, gate.y - 3], [gate.x + gate.w + 2, gate.y - 6], [gate.x - 4, gate.y - 6]] : [];
      const m = mt === 1 ? ['packmule', 1] : mt === 2 ? ['wagon', 0] : ['coachgo', ((['red', 'blue', 'green', 'black'].indexOf(liveryBody(this.g))) << 1) & 255];
      let done = false; for (const [x, y] of A0){ for (let rr = 0; rr <= 5 && !done; rr++) for (let dy = -rr; dy <= rr && !done; dy++) for (let dx = -rr; dx <= rr && !done; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === rr && put(m[0], x + dx, y + dy, m[1])) done = true; if (done) break; } } }      /* (the nearest free ground to each spot, never blocking a way) */
    // the pond: reeds at its edge; a reedy hollow before it is dug out
    if (R.pond){ const P = R.pond; for (let k = 0; k < 7; k++){ const x = P.x + Math.floor(hv(k, 1, 21)*P.w), y = P.y + Math.floor(hv(k, 2, 21)*P.h), i = y*W + x; if (d.tiles[i] === 1 && !d.block[i] && !held.has(i)){ d.props.push({type: 'f_reeds', x: x + .5, y: y + .5, view: true}); held.add(i); } } }
    // the square's fountain (rank A) stands as a town's fountain in 3D round the sim's own one-cell fountain (30 Oct: the
    // old flat sprite was a basin no wider than a man); the sim's cell stays solid, the sprite is not drawn
    const ft = R.court && d.props.find(p => p.type === 'f_fountain');
    if (ft){ const fx = Math.floor(ft.x), fy = Math.floor(ft.y), i = fy*W + fx, was = [held.has(i), used[i], d.block[i]]; held.delete(i); used[i] = 0; d.block[i] = 0;
      let o = null; for (const [ty, dx, dy] of [['fountain', 2, 2], ['fountain', 1, 2], ['fountain', 2, 1], ['fountain', 1, 1], ['fountain_small', 0, 0], ['fountain_small', 1, 0], ['fountain_small', 0, 1], ['fountain_small', 1, 1]]) if ((o = put(ty, fx - dx, fy - dy, 0))) break;
      if (o) ft.r3 = true; else { if (was[0]) held.add(i); used[i] = was[1]; } d.block[i] = 1; }
    // the square: stone benches and planters once the hall is cared for
    if (R.court && c >= 3){ const Q = R.court; PL.within({centre: [Q.x + Q.w/2, Q.y + Q.h/2], tag: 'square'}, () => { put('stonebench', Q.x, Q.y + Math.floor(Q.h/2) + 2, 4); put('stonebench', Q.x + Q.w - 1, Q.y + Math.floor(Q.h/2) + 2, 4); put('planter', Q.x + 1, Q.y + Q.h - 1, 0); put('planter', Q.x + Q.w - 2, Q.y + Q.h - 1, 1); }); }      // the benches face the square
    // trees about the estate: along the avenue once the grounds are restored, and here and there on the greens (more as
    // the place is cared for, wilder in the ruin: saplings and old trees run to seed)
    if (rk >= 3 && R.range) for (let y = R.range.y; y < gate.y - 2; y += 4){ put('poplar', gate.x - 2, y, 0); put('poplar', gate.x + gate.w + 1, y, 0); }
    const kinds = rk <= 1 ? [['birch', 1], ['autumntree', 1], ['yew', 0], ['fir', 0]] : [['oak', 0], ['birch', 0], ['blossomtree', 0], ['yew', 0], ['willow', 0]];
    for (let k = 0, n = rk <= 1 ? 46 : 30 + rk*2; k < n; k++){ const x = 1 + Math.floor(hv(k, 3, 22)*(W - 2)), y = 1 + Math.floor(hv(k, 4, 22)*(d.H - 2)); if (x >= zx - 6 || inB(x, y) || inB(x + 1, y + 1)) continue;
      if (Object.values(R).some(q => q.grounds && q.tier > 0 && x >= q.x - 1 && x < q.x + q.w + 1 && y >= q.y - 1 && y < q.y + q.h + 1)) continue;
      const [kind, v] = kinds[Math.floor(hv(k, 5, 22)*kinds.length)]; put(kind, x, y, v); }
    // the kept grounds (iq-m5-116; the audit: "big empty late lawns"): as the wild is cleared the lawns are planted, not left
    // bare: clumps of three to five trees with flowering shrubs at their feet, more as the guild rises
    if (rk >= 2){ const gk = [['oak', 0], ['blossomtree', 0], ['birch', 0], ['yew', 0], ['oak', 0], ['willow', 0]];
      for (let k = 0, n = 4 + rk*2; k < n; k++){ const cx = 3 + Math.floor(hv(k, 6, 23)*(W - 6)), cy = 3 + Math.floor(hv(k, 7, 23)*(d.H - 6)); if (cx >= zx - 8 || inB(cx, cy)) continue;
        if (Object.values(R).some(q => q.grounds && q.tier > 0 && cx >= q.x - 2 && cx < q.x + q.w + 2 && cy >= q.y - 2 && cy < q.y + q.h + 2)) continue;
        const [kind, v] = gk[Math.floor(hv(k, 8, 23)*gk.length)]; let got = 0;
        for (const [dx, dy] of [[0, 0], [2, 1], [-1, 2], [1, -2], [-2, -1]]){ if (got >= 3 + (k % 3)) break; if (put(kind, cx + dx, cy + dy, v)) got++; }
        if (!got) continue;
        for (let j = 0; j < 5; j++){ const x = cx - 2 + Math.floor(hv(k, 10 + j, 23)*5), y = cy - 2 + Math.floor(hv(k, 20 + j, 23)*5), i = y*W + x; if (x < 1 || y < 1 || x >= zx - 6 || d.tiles[i] !== 1 || d.block[i] || keep.has(i) || held.has(i) || used[i] || inB(x, y)) continue;
          d.props.push({type: hv(k, 30 + j, 23) < .55 ? 'f_bush_flower' : 'f_bush', x: x + .5, y: y + .5, view: true}); held.add(i); } } }
    // the estate's own furnishings, overgrown in the ruin and tended as it is restored (iq-m5-195, view/estate.js)
    dressEstate(this, {d, W, R, L, c, rk, put, held, inB, keep, used, hv, zx, objs});
    // the wild: the estate's own undergrowth, thinning with each rank as the grounds are restored
    { const soft = NATURE.wood.under.filter(([id]) => !isSolid(id)), dens = ([.11, .06, .03, .014, .008, .005, .004][rk] || .004) * (1 - .6*(this.tidy || 0)), tot = soft.reduce((a, q) => a + q[1], 0);
      for (let y = 1; y < d.H - 1; y++) for (let x = 1; x < zx - 6; x++){ const i = y*W + x, h = ((x*73856093) ^ (y*19349663)) >>> 0;
        if ((h % 1000)/1000 >= dens || d.tiles[i] !== 1 || d.block[i] || keep.has(i) || held.has(i) || used[i] || inB(x, y)) continue;
        let u = (h >>> 10) % 100/100*tot, pick = soft[0][0]; for (const [id, w] of soft){ u -= w; if (u < 0){ pick = id; break; } }
        d.props.push({type: pick, x: x + .5, y: y + .5, view: true}); held.add(i); } }
    // outdoors, a well, a bench, a lamp, a cart, a fence, hay and firewood are drawn in 3D like the rest of the grounds (src/world/catalogue.js as3d); under the sky
    // means what the weather says (d.sky, closeUp): the old foundations and a room still in scaffolding are open to it (iq-m5-216)
    this.r3 = as3d(d.props, (x, y) => !!(d.sky ? d.sky[y*W + x] : !inB(x, y)), true).concat(as3d(d.props.filter(p => p.type === 'statue' && !p.r3), () => true), greatR3, feastR3, vaultR3);      // statues in 3D indoors too, so a pair never differs
    // the beds, cots, bedrolls and the massage couch two cells long, at a person's size, and the forge's anvils on their
    // stumps (iq-m5-055, src/world/catalogue.js inside3d); a bed's second cell is kept clear here, in the view's own copy
    // of the grid (the sim's raids build their own and are unchanged)
    // (24 Dec, the user: "forge furnace looks weird": its fire burned in a brazier on the floor a step from an empty mouth) the
    // forge's fire is in its furnace now: the loose brazier's cell holds the coal for it
    if (R.forge) for (const p of d.props) if (p.type === 'brazier' && this.roomAt(Math.floor(p.x), Math.floor(p.y)) === 'forge'){ p.r3 = true; p.off = true; this.r3.push({type: 'coalbin', v: faced(0, 3), x: Math.floor(p.x), y: Math.floor(p.y), w: 1, h: 1, from: p}); }
    this.r3 = this.r3.concat(inside3d(d.props, (x, y) => x >= 0 && y >= 0 && x < W && y < d.H && (d.tiles[y*W + x] === 1 || d.tiles[y*W + x] === 3), {blocked: (x, y) => held.has(y*W + x), block: (x, y) => { d.block[y*W + x] = 1; }}));
    hxPrune(L, objs, PL, this.r3);      // (a new piece closed in by what came after taken up again, view/hallrooms.js)
    this.siteDress(held, keep); dressWrecks(this, this.g, put);
    d.low = objs;          // their shadows are baked into the floor (view/world.js)
    d.objs = objs;         // and the grass is shaded under the trees (view/ground.js)
    keepLedger('hall3d', this.key, PL, d);
    // the lights the hall's 3D things carry (the cabinet's candle, iq-m5-042): lit and drawn with a flame like the towns' (view/world.js)
    d.olights = []; for (const o of objs){ const ls = lightSpec(o.type); if (ls) d.olights.push({type: o.type, x: o.x + o.w/2, y: o.y + o.h/2, light: lightOf(o.type) || ls.k, z: ls.z, sched: ls.sched, o}); }
  }
  /* a room being raised, dressed by its stage (iq-m5-198, view/buildsite.js): the hall grid's few work sprites on the plot
     give way to the stage's things in 3D (in the view's own copy of the grid: the sim's raids build theirs unchanged),
     inside along its walls and outside by its door; a new tier on a standing building has its scaffolding and its
     materials outside only. Nothing may close the way in */
  /* what someone sees of the building work to talk about (iq-m5-198): the masons just come in (two hours), a room just
     finished (a day), else the stage of the nearest site within ten paces; null when there is nothing to remark on */
  siteTopic(w){ const now = (this.g && this.g.clock) || 0;
    if (this.masonsAt != null && now - this.masonsAt < DAY/12 && !(w.staff && w.staff.mason)) return 'arrive';
    if (this.justDone && now < this.justDone.until) return 'done';
    let best = null, bd = 10; for (const S of this.sites || []){ const B = S.memorial ? this.memorialPlot() : this.L.rooms[S.room]; if (!B) continue;
      const dx = Math.max(B.x - w.x, 0, w.x - (B.x + B.w)), dy = Math.max(B.y - w.y, 0, w.y - (B.y + B.h)), dd = dx + dy; if (dd < bd){ bd = dd; best = S; } }
    return best ? talkKey(best) : null; }
  siteDress(held, keep){ const L = this.L, d = L.d, W = d.W; this.siteObjs = []; if (!this.sites || !this.sites.length) return;
    const propAt = () => new Set(d.props.filter(p => !p.r3).map(p => Math.floor(p.y)*W + Math.floor(p.x)));
    const objAt = new Set(); for (const o of (this.objs || []).concat(this.r3 || [])) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) objAt.add(y*W + x);
    const TURN = new Set(['timberstack', 'slatestack', 'limetub', 'framestack', 'ginpole', 'sawhorse', 'setline']);
    const add = (S, type, x, y, v, rot, w, h) => { const o = {type, v: TURN.has(type) ? faced(v, rot || 0) : v, x, y, w: w || 1, h: h || 1, site: true, siteId: S.room};
      for (let yy = y; yy < y + o.h; yy++) for (let xx = x; xx < x + o.w; xx++){ const i = yy*W + xx; d.block[i] = 1; held.add(i); objAt.add(i); } this.r3.push(o); this.siteObjs.push(o); return o; };
    for (const S of this.sites){
      if (S.memorial){ /* the founders' memorial on the square (Treasury II, F2): its plinth's footing set out, the plinth rising
           in scaffolding with a gin pole, the Company in stone set up under the scaffold, then the last of it struck */
        const M = this.memorialPlot(), inPlot = (x, y) => x >= M.x && x < M.x + 2 && y >= M.y && y < M.y + 3;
        for (const p of d.props) if (/^(f_scaffold|f_rubble)$/.test(p.type) && inPlot(Math.floor(p.x), Math.floor(p.y))){ p.r3 = true; const i = Math.floor(p.y)*W + Math.floor(p.x); d.block[i] = 0; held.delete(i); }
        const st = S.stage, x = M.x, y = M.y;
        if (st === 1){ add(S, 'setline', x, y, 0, 0); add(S, 'blockpile', x + 1, y + 1, 1); }
        else if (st === 2){ add(S, 'blockpile', x, y, 0); add(S, 'scaffold', x + 1, y + 1, 1); add(S, 'ginpole', x, y + 2, 0, 1); }
        else { add(S, 'monument', x, y, 0, 0, 2, 2); add(S, st === 3 ? 'scaffold' : 'mortarboard', x + 1, y + 2, 1); if (st === 3) add(S, 'ginpole', x, y + 2, 0, 1); }
        continue; }
      const B = (L.bld || []).find(b => b.id === S.room), Rm = L.rooms[S.room]; if (!B || !Rm) continue;
      const rel = (p, dx, dy) => Math.floor(p.x) === Rm.x + dx && Math.floor(p.y) === Rm.y + dy;
      for (const p of d.props){ const old = B.state === 'raising' ? /^(f_scaffold|f_woodpile|f_bucket|icrate|f_rubble)$/.test(p.type) && Math.floor(p.x) >= B.x && Math.floor(p.x) < B.x + B.w && Math.floor(p.y) >= B.y && Math.floor(p.y) < B.y + B.h
        : (p.type === 'f_scaffold' && rel(p, 1, 0)) || (p.type === 'f_bucket' && rel(p, 1, Rm.h - 1));
        if (!old) continue; p.r3 = true; const i = Math.floor(p.y)*W + Math.floor(p.x); d.block[i] = 0; held.delete(i); }
      const PA = propAt(), free = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= d.H) return false; const i = y*W + x; return d.tiles[i] === 1 && !d.block[i] && !held.has(i) && !keep.has(i) && !PA.has(i) && !objAt.has(i); };
      const door = (B.doors || [])[0], from = door ? [door[0] + door[2]*2 + .5, door[1] + door[3]*2 + .5] : null, mid = [Rm.x + Rm.w/2, Rm.y + Rm.h/2];
      for (const it of siteDress(B, S.stage, S.retier, free)){ const i = it.y*W + it.x; d.block[i] = 1;
        if (from && !it.out && !findPath(d, from[0], from[1], Math.floor(mid[0]) + .5, Math.floor(mid[1]) + .5)){ d.block[i] = 0; continue; }      // (never shutting the way in)
        d.block[i] = 0; add(S, it.type, it.x, it.y, it.v, it.rot); } } }
  /* a builder's work at a site (iq-m5-198): by the stage's poses (view/buildsite.js siteWork): at a stack, the gin pole or
     the sawhorse, or at the wall itself with mallet and chisel (inside along a new room's walls, outside a standing
     building's front, round the memorial's plinth); a block hauled from a stack to the wall in two legs. force: one pose
     (a porter hauls); only: the room project alone (a hero on BUILD works on the guild's own project) */
  siteJob(w, force, only){ if (!this.sites || !this.sites.length || !this.siteObjs) return null; const L = this.L, d = L.d;
    const pool = only ? this.sites.filter(s => !s.wing && !s.memorial) : this.sites; if (!pool.length) return null;
    const S = pool.length > 1 && Math.random() < .5 ? pick(pool) : pool[0];
    const B = S.memorial ? null : (L.bld || []).find(b => b.id === S.room); if (!S.memorial && !B) return null;
    const pose = force || siteWork(S, Math.random()), name = S.memorial ? 'the founders\' memorial' : roomName(S.room), objs = this.siteObjs.filter(o => o.siteId === S.room), taken = this.spotsTaken ? this.spotsTaken(w) : new Set();
    const near = types => { const c = objs.filter(o => types.includes(o.type)); for (let n = 0; n < 4 && c.length; n++){ const o = pick(c), at = this.bedside(o); if (at && this.walkable(at[0], at[1]) && !taken.has(Math.floor(at[0]) + ',' + Math.floor(at[1]))) return {at, face: {x: o.x + .5, y: o.y + .5}}; } return null; };
    const wallSpot = () => { const out = [];
      if (S.memorial){ const M = this.memorialPlot(); for (const [x, y] of [[M.x - 1, M.y], [M.x - 1, M.y + 1], [M.x + 2, M.y], [M.x + 2, M.y + 1], [M.x, M.y - 1], [M.x + 1, M.y - 1]]) out.push([x, y, x < M.x ? M.x : x > M.x + 1 ? M.x + 1 : x, y < M.y ? M.y : y, true]); }
      else if (S.retier){ for (let x = B.x; x < B.x + B.w; x++) out.push([x, B.y + B.h, x, B.y + B.h - 1]); for (let y = B.y; y < B.y + B.h; y++) out.push([B.x + B.w, y, B.x + B.w - 1, y]); }
      else { for (let x = B.x + 1; x < B.x + B.w - 1; x++) out.push([x, B.y + 1, x, B.y], [x, B.y + B.h - 2, x, B.y + B.h - 1]); for (let y = B.y + 2; y < B.y + B.h - 2; y++) out.push([B.x + 1, y, B.x, y], [B.x + B.w - 2, y, B.x + B.w - 1, y]); }
      const ok = out.filter(([x, y, wx, wy, any]) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1 && !d.block[y*d.W + x] && (any || d.tiles[wy*d.W + wx] === 0) && !taken.has(x + ',' + y) && this.walkable(x, y)); if (!ok.length) return null;      /* (only by a wall they can walk to: one shut in between the pieces of the works had no way home, iq-m5-435) */
      const [x, y, wx, wy] = pick(ok); return {at: [x + .5, y + .5], face: {x: wx + .5, y: wy + .5}}; };
    const dur = () => 6 + Math.random()*6;
    if (pose === 'haul'){ const a = near(WORK_AT.haul), b = wallSpot(); if (a && b) return {spot: a, act: 'build', pose: 'rummage', dur: 1.8, site: S.room, words: workWords('haul', S, name), then: {spot: b, act: 'build', pose: 'mallet', carry: 'haul', site: S.room, dur: 3 + Math.random()*3, words: workWords('mallet', S, name)}}; }
    const at = WORK_AT[pose]; if (at && pose !== 'haul'){ const sp = near(at); if (sp) return {spot: sp, act: 'build', pose, site: S.room, dur: dur(), words: workWords(pose, S, name)}; }
    const b = wallSpot(); if (b) return {spot: b, act: 'build', pose: 'mallet', site: S.room, dur: dur(), words: workWords('mallet', S, name)};
    return null; }
  /* everyone's own bed, the same one every night (iq-m5-435; the user, 14 Dec: "sleep in their own beds"; before it a bed
     was drawn afresh each night from who happened to be home). The whole guild has theirs, home or away: the Company's own
     in the Barracks, the captains on Captains' Row, each squad together (view/quarterday.js lodgePlan), then everyone else
     as they joined, each to the lodging emptiest for its size, squadmates in bunks side by side; a newcomer only takes a
     free one. The staff, the household and the ward's soldiers have theirs in their own houses, after the heroes. A bed
     kept stays kept through a redress while it still stands. View only. {of: id -> bed, by: bed -> id} */
  ownBeds(g){ const S = this.S, was = this.own; if (was && was.S === S && this.clock - was.t < 1) return was;
    const names = Object.keys(g.heroes || {}), SQ = (g.squads && g.squads.list) || [], co = ((g.company || {}).members) || [];
    const staff = [...this.walkers.values()].filter(w => w.staff && !w.staff.hh && !/^(visit|mason)$/.test(w.staff.act) && !w.staff.bowman && !/^f_(alastair|jasmine|jovane)$/.test(w.id)).map(w => [w.id, w.staff]).concat(householdOf(g).map(m => ['hm_' + m.id, m])).sort((a, b) => (a[0] < b[0] ? -1 : 1));
    const key = names.join() + ';' + co.join() + ';' + SQ.map(q => q.leader + ':' + (q.members || []).join()).join() + ';' + staff.map(x => x[0]).join();
    if (was && was.S === S && was.key === key){ was.t = this.clock; return was; }
    const O = {S, key, t: this.clock, of: new Map(), by: new Map(), room: {}}, beds = {}, at = q => q.at.join() + (q.bed ? 'u' : ''), old = new Map(); if (was) for (const [id, q] of was.of) old.set(id, at(q));
    for (const r of [...LODGINGS, 'captains', 'lodge', 'staffhouse', 'guest']) if (this.built(r)) beds[r] = S.bunk.filter(q => this.inRoom(q.at, r));      // (the ward's lodgings by their own walls: roomAt calls all of it the ward)
    const free = r => (beds[r] || []).filter(q => !O.by.has(q)), give = (id, r, last) => { const F = free(r); if (!F.length) return false; const q = last ? F[F.length - 1] : F[0]; O.of.set(id, q); O.by.set(q, id); O.room[id] = r; return true; };
    const keep = (id, rooms) => { const k = old.get(id); if (k) for (const r of rooms) for (const q of beds[r] || []) if (at(q) === k && !O.by.has(q)){ O.of.set(id, q); O.by.set(q, id); O.room[id] = r; return true; } return false; };
    const set = new Set([...co, ...SQ.flatMap(q => [q.leader, ...(q.members || [])])]), P = lodgePlan(g, names.filter(n => set.has(n)), id => (beds[id] || []).length), order = [...new Set([...co, ...SQ.flatMap(q => q.members || []), ...names])].filter(n => g.heroes[n]);
    for (const n of order) if (P[n]) keep(n, [P[n]]);
    for (const n of order) if (P[n] && !O.of.has(n)) give(n, P[n]);
    for (const n of order) if (!P[n]) keep(n, LODGINGS);
    for (const n of order) if (!O.of.has(n)){ const r = LODGINGS.filter(q => free(q).length).sort((a, b) => free(b).length/beds[b].length - free(a).length/beds[a].length)[0]; if (r) give(n, r); }
    const HOUSE = st => st.act === 'messcook' ? ['keep', 'longbarracks', 'bunkhouse'] : st.act === 'soldier' ? ['keep', 'longbarracks', 'bunkhouse'] : st.fam ? ['lodge', 'guest'] : st.role ? ['lodge', 'staffhouse', 'guest'] : ['staffhouse', 'guest', 'lodge'];
    for (const [id, st] of staff) keep(id, HOUSE(st));
    for (const [id, st] of staff) if (!O.of.has(id)) HOUSE(st).some(r => give(id, r, st.act === 'soldier'));
    return (this.own = O); }
  /* a bed nobody is asleep in (two in one bed only when every bed is taken) */
  bedTaken(q){ for (const o of this.walkers.values()) if (o.job && o.job.act === 'sleep' && o.job.spot === q) return true; return false; }
  freeBed(list){ const taken = new Set(); for (const o of this.walkers.values()) if (o.job && o.job.act === 'sleep' && o.job.spot) taken.add(o.job.spot);
    const free = list.filter(s => !taken.has(s)); return pick(free.length ? free : list); }
  /* activity spots, found from the furniture once per layout */
  spots(){
    const d = this.L.d, S = {dummy: [], far: [], butt: [], anvil: [], hearth: [], altar: [], desk: [], bunk: [], table: [], bench: [], ward: [], spa: [], couch: [], post: (d.raid.posts || []).map(([x, y]) => [x + .5, y + .5])};
    const free = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1 && !d.block[y*d.W + x];
    const beside = (p, dirs) => { for (const [dx, dy] of dirs){ const x = Math.floor(p.x) + dx, y = Math.floor(p.y) + dy; if (free(x, y)) return [x + .5, y + .5]; } return null; };
    for (const p of d.props){
      const k = {f_dummy: 'dummy', f_butt: 'butt', ianvil: 'anvil', f_hearth: 'hearth', f_altar: 'altar', f_desk: 'desk', f_lectern: 'desk', f_bunk: 'bunk', f_cot: 'bunk', f_table: 'table', f_bench: 'bench',
        f_bedroll: 'bunk', f_apothecary: 'ward', f_basin: 'ward', f_bandages: 'ward', f_massage: 'spa', f_stove: 'spa', f_tub: 'spa', f_towels: 'spa', f_sauna_bench: 'spa'}[p.type]; if (!k) continue; if (k !== 'bunk' && this.inRoom([p.x + .5, p.y + .5], 'quarters')) continue;      /* (the family's house is theirs: its hearth, desk and table never anyone else's work, iq-m5-321) */
      if (k === 'bunk' || k === 'bench'){ S[k].push({at: p.bed ? [p.bed.cx, p.bed.cy] : [p.x, p.y], face: p}); if (k === 'bunk' && p.bedTop) S.bunk.push({at: [p.bedTop.cx, p.bedTop.cy], face: p, bed: p.bedTop}); continue; }      // (a two-tier bunk two beds: its upper one up the ladder, iq-m5-334g)
      if (p.type === 'f_massage' && p.bed) S.couch.push({at: [p.bed.cx, p.bed.cy], face: p});      // (and lain on for a massage, iq-m5-155)      // (a bed two cells long: its sleeper lies along its middle)
      if (k === 'butt'){ const [fx, fy] = DIRS[p.face != null ? p.face : 0]; for (const k0 of [5, 4, 6]){ const x = Math.floor(p.x) + fx*k0, y = Math.floor(p.y) + fy*k0; if (free(x, y)){ S.butt.push({at: [x + .5, y + .5], face: p}); break; } } continue; }      /* (out in front of the board's face, however it is turned, 12 Dec) */
      const at = beside(p, [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1]]); if (at) S[k].push({at, face: p});
    }
    // the dummies and the target drawn in 3D (dress) are trained at too: an archer stands four to six cells out in front of the target
    for (const o of this.objs || []){ const c = {x: o.x + .5, y: o.y + .5, type: o.type};
      if (o.type === 'grandhearth'){ const [fx, fy] = DIRS[frontOf('grandhearth', o.v) || 0], w = o.w || 1, h = o.h || 1, mx = o.x + Math.floor(w/2), my = o.y + Math.floor(h/2);      /* (413: the great hall's grand hearth a hearth of its own, its warmers and its settles' sitters at it; the sim's sprite hearth it stands for is gone, view/hallrooms.js grandHearth) */
        const x = fx > 0 ? o.x + w : fx < 0 ? o.x - 1 : mx, y = fy > 0 ? o.y + h : fy < 0 ? o.y - 1 : my; if (x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1) S.hearth.push({at: [x + .5, y + .5], face: {x: mx + .5, y: my + .5}, grand: true}); }
      if (o.type === 'dummy'){ const at = beside(c, [[1, 0], [0, 1], [1, 1], [-1, 1]]); if (at) S.dummy.push({at, face: c}); }
      if (o.type === 'target'){ const [fx, fy] = DIRS[frontOf('target', o.v) || 0]; for (const k of [5, 4, 6]) if (free(o.x + fx*k, o.y + fy*k)){ S.butt.push({at: [o.x + fx*k + .5, o.y + fy*k + .5], face: c}); break; } } }
    // a healing cleric's place at a dummy (24 Dec): three or four cells off it in the same
    // yard, the ground between clear
    for (const q of S.dummy){ const X = Math.floor(q.face.x), Y = Math.floor(q.face.y);
      far: for (const n of [4, 3]) for (const [dx, dy] of DIRS.concat([[1, 1], [-1, 1], [1, -1], [-1, -1]])){ let k = 1; while (k <= n && free(X + dx*k, Y + dy*k) && this.roomAt(X + dx*k, Y + dy*k) === this.roomAt(X, Y)) k++; if (k > n){ S.far.push({at: [X + dx*n + .5, Y + dy*n + .5], face: q.face}); break far; } } }
    return S;
  }
  /* every piece of the Quarter's furniture someone uses (iq-m5-155, src/world/uses.js), with its free spots and its room */
  uses(){ const d = this.L.d, R = this.L.rooms, out = [], free = (x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1 && !d.block[y*d.W + x];
    const roomOf = (x, y) => { for (const id in R){ const r = R[id]; if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return id; } return null; };
    // only a spot one can walk to from the gate (iq-m5-351): a room's furniture can close a cell in on every side (the Map
    // Room at tier V left the lectern's one free cell between it, the bookcases and the war table), and whoever was sent to
    // it stood walled in, with no way out when the guild set out
    const at = sp => this.walkable(sp.at[0], sp.at[1]);
    const add = (t, model) => { const u = USES[t.type]; if (!u || !u.hall || /^(strike|shoot)$/.test(u.pose)) return; const S = useSpots(t, free, model).filter(at); if (S.length) out.push({type: t.type, room: roomOf(Math.floor(t.x), Math.floor(t.y)), S}); };
    for (const p of d.props || []) add(p, false); for (const o of this.objs || []) add(o, true);
    return out; }
  /* a cell one can walk to (the vault level below, reached by its stairs, counted its own) */
  walkable(x, y){ const d = this.L.d, zx = d.raid && d.raid.zoneX != null ? d.raid.zoneX : Infinity; return x >= zx || !!this.reachable()[Math.floor(y)*d.W + Math.floor(x)]; }
  /* the spots of spots() someone walks to: those on open floor one can reach (a bed's own cell, and a raid post, kept) */
  keepWalkable(S){ const d = this.L.d; for (const k of Object.keys(S)){ if (k === 'bunk' || k === 'post' || !Array.isArray(S[k])) continue;
      S[k] = S[k].filter(q => { const at = q && (q.at || q); if (!Array.isArray(at)) return true; const x = Math.floor(at[0]), y = Math.floor(at[1]); return d.block[y*d.W + x] || d.tiles[y*d.W + x] !== 1 || this.walkable(at[0], at[1]); }); }
    return S; }
  /* the cells one can walk to from the gate, by findPath's own steps (a corner never cut): 1 a cell, kept with the layout */
  reachable(){ const d = this.L.d; if (this._reach && this._reach.d === d) return this._reach.R; const W = d.W, R = new Uint8Array(W*d.H), [gx0, gy0] = this.leaveA().gate, Q = [];
    let s = -1; for (let r = 0; r < 4 && s < 0; r++) for (let dy = -r; dy <= r && s < 0; dy++) for (let dx = -r; dx <= r && s < 0; dx++) if (passable(d, Math.floor(gx0) + dx, Math.floor(gy0) + dy)) s = (Math.floor(gy0) + dy)*W + Math.floor(gx0) + dx;
    if (s >= 0){ R[s] = 1; Q.push(s); } for (let k = 0; k < Q.length; k++){ const i = Q[k], x = i % W, y = (i / W) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (!passable(d, nx, ny) || dx && dy && (!passable(d, x + dx, y) || !passable(d, x, y + dy))) continue; const j = ny*W + nx; if (!R[j]){ R[j] = 1; Q.push(j); } } }
    this._reach = {d, R}; return R; }
  /* w at a piece of furniture its work uses (key: the staff's or the household's work, 'hero'), in one of rooms (or any
     raised room): the job, or null. Nobody else on that spot */
  useJob(w, key, rooms, only){ const K = key === '*' ? new Set(Object.keys(USES).filter(k => USES[k].hall && !/^(strike|shoot)$/.test(USES[k].pose))) : new Set(hallKinds(key));      /* ('*': the ward's soldiers at whatever stands in their own ward, 15 Dec) */ if (rooms && key !== 'hero' && !only) for (const k of (ROOM_WORK_K || (ROOM_WORK_K = roomWorkKinds()))) K.add(k);      /* (the new pieces of the rooms they work in, 15 Dec) */
    const R = this.L.rooms, ok = id => id && R[id] && (R[id].tier > 0 || !R[id].max);
    const taken = new Set([...this.walkers.values()].filter(o => o !== w && o.job && o.job.spot).map(o => o.job.spot.at.join()));
    const C = [], fam = !!(w.staff && w.staff.fam); for (const q of this.U || []){ const qr = q.room || 'grounds'; if (!K.has(q.type) || only && !only.includes(q.type) || !(qr === 'grounds' || ok(qr)) || rooms && !rooms.includes(qr) || !rooms && qr === 'grounds' || (q.room === 'quarters') !== (fam && !!rooms && rooms.includes('quarters'))) continue;      /* (the house is the family's alone, iq-m5-321) */ for (const sp of q.S) if (!taken.has(sp.at.join())) C.push(sp); }
    if (!C.length) return null; const kinds = [...new Set(C.map(q => q.type))], ks = kinds.length > 1 ? kinds.filter(k => k !== w.lastUse) : kinds, kind = ks[Math.floor(Math.random()*ks.length)];      // (a kind of thing first, then a free one of it: the one curio cabinet as likely as the shelves of books)
    const Q = C.filter(q => q.type === kind).sort((p, q) => Math.hypot(p.at[0] - w.x, p.at[1] - w.y) - Math.hypot(q.at[0] - w.x, q.at[1] - w.y)), sp = Q[Math.floor(Math.random()*Math.min(3, Q.length))], [a, b] = USE_TUNE.rot;      // (one of the nearest of that kind, iq-m5-168)
    w.lastUse = sp.type; return {spot: {at: sp.at, face: sp.face, type: sp.type}, act: 'use', pose: USES[sp.type].pose, lean: sp.lean, dur: a + Math.random()*(b - a)}; }
  /* a seat in a room for w (iq-m5-068: anyone may sit on any seat), booked: a chair or a stool at a table, a bench in the
     square or the garden, a pew; near (x, y) when given (the Steward's at the great table). A job, or null */
  seatJob(w, room, dur, near){ const SB = this.seats; if (!SIT.on || !SB || !SB.size) return null; const r = this.L.rooms[room]; if (!r) return null;
    const inR = s => s.cell[0] >= r.x && s.cell[0] < r.x + r.w && s.cell[1] >= r.y && s.cell[1] < r.y + r.h && !(w.noBack && s.back) && !(s.of && s.of.high);
    const s = near ? SB.near(near[0], near[1], 4, inR) : pick(SB.all(r.x + r.w/2, r.y + r.h/2, Math.max(r.w, r.h), inR).concat([null]));
    if (!s || !this.bookIn(w, s, SB)) return null; if (this.byFire(s)) w.sitWork = pick(FIRE_SIT);      /* (a place by the great hearth taken this way sat at the fire too, 413) */
    return {spot: {at: s.ap.slice()}, act: 'sit', seat: s, dur: dur || 10 + Math.random()*14}; }
  byFire(s){ const hq = (this.S.hearth || []).find(q => q.grand); return !!hq && Math.hypot(s.x - hq.at[0], s.y - hq.at[1]) <= FIRE_SEAT.r; }
  /* a place by the great hearth (413; the owner, 20 Dec, of the inglenook's settles: they "don't really look like something
     people use"): one of the free places round the grand hearth (its two settles, its wing chairs, its stool), booked, and
     sat at the fire in one of FIRE_SIT (hands to the flames, talk, a tankard, a pipe), each sitter at their own phase of it
     (view/rig.js). A job, or null */
  fireSeat(w, dur){ const SB = this.seats, hq = (this.S.hearth || []).find(q => q.grand); if (!SIT.on || !SB || !SB.size || !hq || !this.built('great')) return null;
    const A = SB.all(hq.at[0], hq.at[1], FIRE_SEAT.r, s => this.inRoom([s.x, s.y], 'great') && !(w.noBack && s.back) && !(s.of && s.of.high)); if (!A.length) return null;
    const s = pick(A), pose = pick(FIRE_SIT); if (!this.bookIn(w, s, SB)) return null; w.sitWork = pose;
    return {spot: {at: s.ap.slice()}, act: 'sit', seat: s, pose, room: 'great', dur: dur || FIRE_SEAT.dur[0] + Math.random()*(FIRE_SEAT.dur[1] - FIRE_SEAT.dur[0]), words: freeWords('fire', 'great')}; }
  /* where someone goes and what they do there (iq-m5-168, life in the Guild Quarter): animals at their own round; a
     visitor at their errand; the wounded in the infirmary; a guard on watch at their post; everyone else by their day
     (view/quarterday.js): asleep, up and washed, at a meal, at work, or their own time */
  jobFor(g, w, h){
    if (w.animal) return this.animalJob(g, w);
    if (w.showPick){ w.showPick = false; const sj = this.showOn(g) && this.showJob(w); if (sj) return sj; }      // sent to the butts for the show (12 Dec)
    if (w.staff && w.staff.bowman){ const ys = (this.S.butt || []).map(q => q.at), c = ys.length ? ys[Math.floor(Math.random()*ys.length)] : this.spot('yard');      // the yard's hand between whiles
      return {spot: {at: this.famNear(w, c, 2)}, act: 'stand', pose: 'look', phase: 'work', dur: 12 + Math.random()*10, words: pick(['Gathering the spent arrows from the butts.', 'Restuffing a butt where the straw has thinned.', 'Raking the shooting line smooth.'])}; }
    const st = w.staff, hr = Math.floor(((g.clock || 0) % DAY) / (DAY/24)), S = this.S;
    { const j = st ? st.rides && riderJob(this, g, w) : h && !w.animal && respectsJob(this, w); if (j) return j; }      // those who rode for the hall, and ours by their dead (29 Dec)
    if (st && st.act === 'visit') return this.workJob(g, w, h);
    if (st && st.fam) return this.famJob(g, w);      // the Master Emeritus's family, their guards and their man (iq-m5-321)
    if (st && st.act === 'patrol'){ const pj = this.patrolJob(g, w, hr); if (pj) return pj; }
    if (st && st.act === 'soldier') return this.soldierJob(g, w, hr);
    if (st && st.act === 'messcook') return this.messCookJob(g, w);      /* (437) */
    if (st && st.act === 'doorguard'){ const dj = this.doorJob(g, w); if (dj) return dj; }      // the Counting House's door (RAID-HALL)      // the guild's guards on their rounds (iq-m5-336a)
    if (st && (st.mason || st.hh && hr >= 7 && hr < 19 && Math.random() < .4) && !((g.realm || {}).raids || {}).live){ const wr = wreckedNow(g); if (wr.length && Math.random() < .8){ const id = pick(wr), rm = this.L.rooms[id], [x, y] = this.spot(id);      // the masons and the household putting a wrecked room right
      const s = wreckStage(g, id), nm = the((rm.name || id).toLowerCase()); return {spot: {at: [x, y], face: {x: x + 1, y}}, act: st.mason ? 'build' : 'sweep', pose: st.mason ? (Math.random() < .6 ? 'mallet' : 'saw') : 'sweep', dur: 5 + Math.random()*6, room: id, words: st.mason ? (s === 1 ? `Clearing the wreckage out of ${nm}.` : s === 2 ? `Making new furniture for ${nm}.` : `Putting the last touches to ${nm}.`) : `Sweeping out ${nm} after the monsters.`}; } }
    if (st && st.mason && this.after && (!this.sites || !this.sites.length || Math.random() < .5)){ const [x, y] = this.spot('gate'), gr = this.L.rooms.gate;      // mending the forced gate and the scorched doors (iq-m5-276)
      return {spot: {at: [x, y], face: {x: gr.x + gr.w/2, y: gr.y + gr.h}}, act: 'build', pose: Math.random() < .6 ? 'mallet' : 'saw', dur: 6 + Math.random()*6, words: `Mending what ${this.after.mon ? 'the monsters' : 'the raiders'} broke at the gate.`}; }
    if (st && st.hh && this.after && hr >= 7 && hr < 19 && Math.random() < .35){ const way = [this.spot('gate'), this.spot('court'), this.spot('gate')];      // sweeping up after the raid
      return {spot: {at: way.shift()}, act: 'sweep', pose: 'sweep', chain: way, dur: 4 + Math.random()*3, room: 'court', words: this.after.mon ? 'Sweeping up what the monsters left behind.' : 'Sweeping up the ash and the broken boards the raiders left.'}; }
    if (st && st.mason){ const sj = this.siteJob(w); return sj || {room: this.sites && this.sites[0] && !this.sites[0].memorial ? this.sites[0].room : 'court', act: 'stand', pose: 'look', dur: 6, words: 'Looking over the work.', phase: 'work'}; }      // the hired masons at the site all their working day (iq-m5-198)
    if (st && st.hh){ const RD = (g.realm || {}).raids || {}; if (RD.live || (RD.plan && (RD.plan.at - (g.clock || 0)) < DAY/8)) return this.hhJob(g, w, hr); }      // (raiders about: to the chapel)
    if (!st && h && !injured(g, h) && warOn(g) && hr >= 8 && hr < 20 && captainsOf(g).includes(w.name) && Math.random() < .4){ const uj = this.useJob(w, 'hero', ['maproom'], ['wartable']);      // the captains bent over the war table with the Steward while a raid is planned (iq-m5-276, the M6 design's addition 26)
      if (uj){ uj.words = 'Bent over the war table with the Steward: the rival\'s hall in little, the scouts\' pins, the road.'; uj.war = true; return uj; } }
    if (!st && h && !injured(g, h) && h.duty !== 'guard'){ const RD = (g.realm || {}).raids || {}; if (!RD.live && RD.plan && (RD.plan.at - (g.clock || 0)) < DAY/8){      /* raiders expected: each at a stand in depth by role, as turnOut posts them (iq-m5-374) */
      const R = this.L.rooms, ok = id => R[id] && R[id].state !== 'ruin', k = [...w.name].reduce((a, c) => a + c.charCodeAt(0), 0);
      const want = isHealer(h) && !isFront(h) ? ['great', 'vault'] : isTank(h) ? ['gate', 'court'] : isRanged(h) ? ['court', 'great'] : ['gate', 'court', 'great', 'vault'];
      const room = want.filter(ok)[k % Math.max(1, want.filter(ok).length)] || 'court';
      if (!w.rpost || !this.inRoom(w.rpost, room)) w.rpost = this.spot(room);
      return {spot: {at: w.rpost}, act: 'stand', pose: 'look', dur: 20, phase: 'work', words: `At a stand in ${roomName(room)}, waiting for the raiders.`}; } }
    if (!st && h && injured(g, h)){ const b = S.bunk.filter(s => this.inRoom(s.at, 'infirmary')); return b.length ? {spot: this.freeBed(b), act: 'sleep', dur: 30, words: 'Laid up in the infirmary, mending.'} : {room: this.L.rooms.barracks && this.L.rooms.barracks.tier > 0 ? 'barracks' : 'great', act: 'hurt', dur: 12, words: 'Resting a wound.'}; }
    if (!st && h && h.duty === 'guard'){ const sh = this.shift, VP = this.vaultPost(); if (sh && VP && sh.post[0] === w.name) return this.doorStand(VP, 'vault', {hero: true});      // the first on post outside the treasure room's door, the rest below (the user, 2 Dec)
      if (VP && w.job && w.job.vdoor && Math.hypot(w.x - VP[0], w.y - VP[1]) < 1.2 && !this.atVaultDoor(w)){ const J = this.doorStand(VP, 'vault', {hero: true}); J.dur = 3; J.words = 'Holding the treasure room\'s door until the relief comes.'; return J; }      // (the watch handed over at the door, never left)
      if (sh && sh.post.includes(w.name) && S.post.length) return {spot: {at: pick(S.post)}, act: 'stand', dur: 20 + Math.random()*20, below: true, phase: 'work', words: 'On guard in the vault level.'}; }
    const B = this.phaseOf(g, w, h), ph = B.phase; let J = null;
    if (ph === 'sleep') J = this.sleepJob(g, w, h);
    else if (ph === 'wake') J = this.wakeJob(g, w, h);
    else if (ph === 'meal') J = this.mealJob(g, w, h, B);
    else if (ph === 'free') J = this.freeJob(g, w, h, B);
    if (!J){ J = this.workJob(g, w, h); if (!J.then && !J.chain && !J.carry && !/^(serve|ask|stroll|shoot)$/.test(J.act) && J.dur < 600) J.dur *= QDAY.stint; }      // (a stint at a task, not a dash between them)
    if (!J.phase) J.phase = ph === 'free' && J.kind == null ? 'work' : ph;
    return J; }
  /* someone's day today, and where in it they are (view/quarterday.js) */
  phaseOf(g, w, h){ const day = Math.floor((g.clock || 0)/DAY), hr = ((g.clock || 0) % DAY)/(DAY/24);
    const off = !w.staff && h && (h.duty === 'rest' || h.duty === 'guard');      // a hero resting, a guard off their watch: their working hours are their own
    if (!w.plan || w.planDay !== day || w.planOff !== off){ w.plan = dayPlan(w.id, dayKind(w, h), day, {free: off, voice: h ? voiceFor(h) : null}); w.planDay = day; w.planOff = off; }
    let P; const q = this.settled && (hr > 19 || hr < 2) ? this.ownBeds(g).of.get(w.staff ? w.id : w.name) : null; P = q ? phaseGoing(w.plan, hr, (Math.abs(q.at[0] - w.x) + Math.abs(q.at[1] - w.y))*.9, !!(w.job && w.job.act === 'sleep')) : phaseAt(w.plan, hr);
    if (!w.staff && this.settled && !this.placing && P.phase !== 'meal' && P.phase !== 'sleep' && this.L.messLay && this.messes(this.g || g, w)){ const M = phaseAt(w.plan, hr + Math.min(1.3, this.distTo(w, 'mess')*.024)); if (M.phase === 'meal' && M.tag !== 'breakfast') P = M; }      /* (437: the mess hall is a walk away: they set off in time to be there with the rest) */
    /* raid scouts seen (a raid planned within the day): both gate wardens stay at the gate, asleep or not (28 Nov) */
    if (w.staff && (w.staff.id === 's_ward1' || w.staff.id === 's_ward2') && P && P.phase === 'sleep'){ const RD = (g.realm || {}).raids || {};
      if (RD.live || (RD.plan && (RD.plan.at - (g.clock || 0)) < DAY)) return Object.assign({}, P, {phase: 'work', alert: true}); }
    return P; }
  /* the animals' round: the hens about their coop, the dog and the cat wandering their rooms (held still while someone
     makes a fuss of them) */
  animalJob(g, w){
    const petter = [...this.walkers.values()].find(o => o.job && o.job.pet === w.id && !o.path);
    if (petter) return {spot: {at: [w.x, w.y]}, act: 'idle', dur: 4};
    if (w.animal.kind === 'chicken' && this.coopAt && Math.random() < .75){ const d = this.L.d, [cx, cy] = this.coopAt;      // round their coop, pecking
      for (let k = 0; k < 8; k++){ const x = cx + (Math.random() - .5)*5, y = cy + (Math.random() - .3)*4, i = Math.floor(y)*d.W + Math.floor(x); if (i >= 0 && i < d.W*d.H && d.tiles[i] === 1 && !d.block[i]) return {spot: {at: [x, y]}, act: 'peck', dur: 2 + Math.random()*5}; } }
    const A = w.animal, rooms = A.rooms.filter(id => this.L.rooms[id] && (this.L.rooms[id].tier > 0 || !this.L.rooms[id].max)); return {room: pick(rooms.length ? rooms : ['court']), act: A.kind === 'chicken' ? 'peck' : 'idle', dur: 2 + Math.random()*6}; }
  built(id){ const r = this.L.rooms[id]; return !!r && (r.tier > 0 || (!r.max && !r.grounds)); }
  /* the day's places, found once a layout: the edge of the pond, the paddock's rail, the training field's edge, the
     campfire and the hearths, outdoor seats; and the lodge's stair to its loft (view/hallrooms.js) */
  quarterSpots(){ const L = this.L, d = L.d, R = L.rooms, W = d.W, free = (x, y) => x >= 0 && y >= 0 && x < W && y < d.H && d.tiles[y*W + x] === 1 && !d.block[y*W + x];
    const Q = {pond: [], rail: [], field: [], camp: null, loft: null};
    if (R.pond && R.pond.tier > 0){ const P = R.pond; for (let y = P.y - 1; y <= P.y + P.h; y++) for (let x = P.x - 1; x <= P.x + P.w; x++){ if (!free(x, y)) continue;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]){ const i = (y + dy)*W + x + dx; if (d.tiles[i] === 2){ Q.pond.push({at: [x + .5, y + .5], face: {x: x + dx + .5, y: y + dy + .5}}); break; } } } }
    if (R.paddock && R.paddock.tier > 0){ const P = R.paddock, c = {x: P.x + P.w/2, y: P.y + P.h/2}; for (let x = P.x; x < P.x + P.w; x += 2) for (const y of [P.y - 1, P.y + P.h]) if (free(x, y)) Q.rail.push({at: [x + .5, y + .5], face: c}); for (let y = P.y; y < P.y + P.h; y += 2) for (const x of [P.x - 1, P.x + P.w]) if (free(x, y)) Q.rail.push({at: [x + .5, y + .5], face: c}); }
    if (R.yard && R.yard.tier > 0){ const P = R.yard, c = {x: P.x + P.w/2, y: P.y + P.h/2}; for (let x = P.x; x < P.x + P.w; x += 2) for (const y of [P.y, P.y + P.h - 1]) if (free(x, y)) Q.field.push({at: [x + .5, y + .5], face: c}); }
    const cf = (d.props || []).concat(this.objs || []).find(p => p.type === 'campfire'); if (cf) Q.camp = [Math.floor(cf.x) + .5, Math.floor(cf.y) + .5];
    const st = (this.objs || []).concat(this.L.d.props || []).find(o => (o.type === 'deckladder' || o.type === 'loftladder') && this.inRoom([Math.floor(o.x) + .5, Math.floor(o.y) + .5], 'lodge')); if (st){ const x = Math.floor(st.x), y = Math.floor(st.y); Q.loft = st.type === 'deckladder' ? {foot: [x + .5, y + 1.3], top: [x + .5, y - .45], z: LOFT_Z, deck: true} : {foot: [x + .5, y + 1.5], top: [x + .5, y + .5]}; }      // (the loft's own ladder up to its edge, iq-m5-336a)
    return Q; }
  /* the free cells round a fire (the ruin's campfire, a hearth): to eat at, warm their hands at, or sleep beside */
  ringOf(at, r0, r1, taken){ const d = this.L.d, out = []; if (!at) return out; const [cx, cy] = at;
    for (let y = Math.floor(cy - r1); y <= cy + r1; y++) for (let x = Math.floor(cx - r1); x <= cx + r1; x++){ const D = Math.hypot(x + .5 - cx, y + .5 - cy), i = y*d.W + x; if (D < r0 || D > r1 || x < 0 || y < 0 || x >= d.W || y >= d.H || d.tiles[i] !== 1 || d.block[i]) continue; if (taken && taken.has(x + ',' + y)) continue; out.push([x + .5, y + .5]); }
    return out; }
  /* one of the two nearest of some spots (never across the fire when a step will do) */
  nearOf(L, w){ const S = L.slice().sort((a, b) => Math.hypot(a[0] - w.x, a[1] - w.y) - Math.hypot(b[0] - w.x, b[1] - w.y)); return S[Math.floor(Math.random()*Math.min(2, S.length))]; }
  spotsTaken(w){ const t = new Set(); for (const o of this.walkers.values()) if (o !== w && o.job && o.job.spot && o.job.spot.at) t.add(Math.floor(o.job.spot.at[0]) + ',' + Math.floor(o.job.spot.at[1])); return t; }
  /* a seat in one of rooms for w, at a table when asked (a bench or a chair by one), near a point when given; the job */
  seatIn(w, rooms, o){ const SB = this.seats; if (!SIT.on || !SB || !SB.size) return null; o = o || {};
    for (const room of rooms){ const r = room === 'messyard' ? this.L.messYard : this.L.rooms[room]; if (!r || !this.built(room === 'messyard' ? 'mess' : room)) continue;      /* (the boards out by the mess hall's door, 437) */
      const inR = s => s.cell[0] >= r.x && s.cell[0] < r.x + r.w && s.cell[1] >= r.y && s.cell[1] < r.y + r.h && !(w.noBack && s.back) && (!o.table || s.focus) && (!o.out || !s.focus) && !(s.of && s.of.high);      /* (the high table's chairs the Company's and the captains' alone: mealJob, iq-m5-321) */
      const busy = new Map(); if (o.table) for (const z of this.walkers.values()){ const sq = z !== w && z.job && z.job.seat; if (sq && sq.of) busy.set(sq.of, (busy.get(sq.of) || 0) + 1); }      /* (at a meal, the emptiest table first: everyone used to fill the one nearest the door, R10) */
      const A = o.near ? null : SB.all(r.x + r.w/2, r.y + r.h/2, Math.max(r.w, r.h), inR).sort((p, q) => (o.table ? (busy.get(p.of) || 0) - (busy.get(q.of) || 0) : 0) || Math.hypot(p.x - w.x, p.y - w.y) - Math.hypot(q.x - w.x, q.y - w.y)), s = o.near ? SB.near(o.near[0], o.near[1], o.r || 4, inR) : A[Math.floor(Math.random()*Math.min(4, A.length))];      // (one of the nearest, iq-m5-168)
      if (s && this.bookIn(w, s, SB)){ w.sitWork = o.pose || 'sit'; return {spot: {at: s.ap.slice()}, act: 'sit', seat: s, pose: o.pose || 'sit', room: room === 'messyard' ? 'mess' : room, dur: o.dur || 1e4}; } }
    return null; }
  /* asleep: in a free bed of their own kind's houses (the heroes the barracks, the staff and the household the lodge, then
     the guest house), else up the lodge's stair to its loft, else (the old seat in ruins) rolled in a blanket by the fire */
  sleepJob(g, w, h){ const S = this.S, Q = this.QS || {};
    /* the staff to a bed they walk to (the user, 28 Nov: they were seen vanishing in the middle of a room at night, sent "up
       to their own room" where none is drawn): the staff house first (iq-m5-349, sim/staffhouse.js), then the guest house and the household's lodge, past the beds its loft */
    const O = this.ownBeds(g), id = w.staff ? w.id : w.name, mine = O.of.get(id), bed = (room, spot) => ({spot, act: 'sleep', dur: 1e4, words: bedWords(room, spot)});
    if (mine && w.noBed !== mine){ for (const o of this.walkers.values()) if (o !== w && o.job && o.job.act === 'sleep' && o.job.spot === mine) o.job.dur = 0;      // (lent while they were away: given back)
      return bed(O.room[id], mine); }
    /* no bed of their own (the guild past its beds, or no way to it): one nobody owns, else one whose hero is away tonight */
    const rooms = !w.staff ? ['barracks', 'bunkhouse', 'dormer', 'longbarracks', 'keep', 'guest', 'great'] : w.staff.fam ? ['lodge', 'guest'] : w.staff.hh ? ['lodge', 'staffhouse', 'guest'] : ['staffhouse', 'guest', 'lodge'];      // (iq-m5-218: the Garrison Ward's lodgings; Captains' Row never a fallback here, the user, 26 Nov: and never lent, the user, 14 Dec: "Captains only")
    for (const lent of [false, true]) for (const room of rooms){ if (!this.built(room)) continue; const b = S.bunk.filter(q => { const o = O.by.get(q); return q !== w.noBed && (!o || lent && g.heroes[o] && !this.walkers.has(o)) && this.inRoom(q.at, room) && !this.bedTaken(q); }); if (b.length) return bed(room, b[hsh(id.length, id.charCodeAt(0)) % b.length]); }
    if (Q.loft) return {spot: {at: Q.loft.foot.slice()}, act: 'loft', dur: 1e4, words: 'Going up to bed in the lodge\'s loft.'};
    const fire = Q.camp || (S.hearth.find(q => this.inRoom(q.at, 'great')) || {}).at, R0 = this.ringOf(fire, 1.4, 3.6, this.spotsTaken(w));
    if (R0.length){ const at = this.nearOf(R0, w); return {spot: {at}, act: 'sleep', ground: true, dur: 1e4, words: Q.camp ? 'Asleep by the campfire, rolled in a blanket.' : 'Asleep by the hearth, rolled in a blanket.'}; }
    return {spot: {at: this.spot('great')}, act: 'sleep', ground: true, dur: 1e4, words: 'Asleep, rolled in a blanket.'}; }
  /* up: a wash at a washstand (else water from the well), then about until the meal */
  wakeJob(g, w, h){ const day = Math.floor((g.clock || 0)/DAY);
    if (w.washDay !== day){ w.washDay = day; const uj = this.useJob(w, 'hero', w.staff ? ['staffhouse', 'lodge', 'guest', 'great', 'infirmary'] : ['barracks', 'guest', 'lodge', 'great'], ['washstand']) || this.useJob(w, 'novice', null, ['f_well', 'well', 'f_bucket']);
      if (uj) return Object.assign(uj, {dur: 7 + Math.random()*6, words: uj.spot.type === 'washstand' ? 'Up, and a wash at the washstand.' : 'Up, and a bucket of water from the well to wash in.'}); }
    return this.chatJob(g, w, h, {indoor: true, words: 'Up and about, waiting for the meal.'}) || {room: 'great', act: 'stand', pose: 'look', dur: 8, words: 'Up and about, waiting for the meal.'}; }
  /* at the meal: the guild at the great hall's tables, the household at the kitchen's table in the tavern room (else the
     great hall), the Steward at his own; at the ruin standing round the campfire with a bowl */
  mealJob(g, w, h, B){ const Q = this.QS || {}, ruin = !(this.L.cond > 0), tag = B.tag;
    if (ruin){ const R0 = this.ringOf(Q.camp, 1.6, 2.8, this.spotsTaken(w)); const at = R0.length ? this.nearOf(R0, w) : this.spot('great'); return {spot: {at, face: Q.camp ? {x: Q.camp[0], y: Q.camp[1]} : null}, act: 'meal', pose: 'eat', meal: tag, dur: 1e4, words: mealWords(tag, 'great', true)}; }
    if (w.id === 'h_Brann' && this.built('great') && this.seats && this.seats.size){ const r = this.L.rooms.great, sp = this.seats.near(r.x + r.w/2, r.y + 1, Math.max(r.w, r.h), q => q.own === w.id, w.id);      /* (the Guild Master in his own chair beside the high seat, iq-m5-321) */
      if (sp && this.bookIn(w, sp, this.seats)){ w.sitWork = 'eatsit'; return {spot: {at: sp.ap.slice()}, act: 'sit', seat: sp, pose: 'eatsit', room: 'great', dur: 1e4, meal: tag, words: `At ${tag} in his own chair at the high table, beside the high seat${familyHome(g) && !this.famBed ? ' where Alastair sits' : ''}.`}; } }
    /* the Company's own at the high table with the Guild Master and the Master Emeritus (the user, 18 Nov: "make sure the
       high table and its chairs all look proper when people are seated on them", iq-m5-321): its chairs, nearest the high
       seat first, never one kept for someone else; the squads' captains in the chairs left; the rest down the long tables */
    if (!w.staff && tag !== 'breakfast' && this.built('great') && this.seats && this.seats.size && (((g.company && g.company.members) || []).includes(w.name) || captainsOf(g).includes(w.name))){ const hs = this.highSeat(), row = hs && Math.floor(hs[1]);
      const sp = hs && this.seats.near(hs[0], hs[1], 5, q => q.type === 'chair' && !q.own && q.of && q.of.high && q.cell[1] === row && this.inRoom([q.x, q.y], 'great'), w.id);
      if (sp && this.bookIn(w, sp, this.seats, true)){ w.sitWork = 'eatsit'; return {spot: {at: sp.ap.slice()}, act: 'sit', seat: sp, pose: 'eatsit', room: 'great', dur: 1e4, meal: tag, words: `At ${tag} at the high table${captainsOf(g).includes(w.name) ? ', a captain\'s place' : ' with the Company'}.`}; } }
    let rooms = w.staff && w.staff.hh ? (tag === 'breakfast' ? ['lodge', 'tavern', 'great'] : ['tavern', 'great']) : ['great', 'tavern'];      // (the household's breakfast at the lodge's own table, where they slept)
    // breakfast near where they slept (iq-m5-351): since the Quarter spread out (iq-m5-348) the walk from the lodgings to
    // the great hall took longer than the meal's drifting in, so the whole Quarter was on the road to breakfast at once; the
    // garrison's mess, the tavern or the great hall, the nearest that stands
    if (tag === 'breakfast' && !(w.staff && (w.staff.hh || w.staff.fam))) rooms = ['mess', 'tavern', 'great'].filter(id => this.built(id)).sort((a, b) => this.distTo(w, a) - this.distTo(w, b)).concat(['great']);
    else if (!(w.staff && w.staff.hh) && this.built('tavern') && Math.random() < .5){ const dG = this.distTo(w, 'great'), dT = this.distTo(w, 'tavern'); if (dT < dG*.6) rooms.reverse(); }      // (one coming in from the far side eats in the nearer)
    if (!w.staff && this.messes(g, w)) rooms = ['mess', ...rooms.filter(id => id !== 'mess')];      /* (437: those who lodge by the ward eat there, at every meal, while its places last) */
    if (rooms[0] === 'mess'){ const mj = this.messMeal(w, tag, mealWords(tag, 'mess')); if (mj) return mj; rooms = rooms.filter(id => id !== 'mess'); }
    if (w.staff && w.staff.act === 'steward'){ const ts = this.S.table.filter(s => this.inRoom(s.at, 'great')); const sj = ts.length && this.seatIn(w, ['great'], {near: ts[0].at, pose: 'eatsit', table: true}); if (sj) return Object.assign(sj, {meal: tag, words: mealWords(tag, 'great')}); }
    const sj = this.seatIn(w, rooms, {table: true, pose: 'eatsit'}) || this.seatIn(w, rooms, {pose: 'eatsit'});
    if (sj) return Object.assign(sj, {meal: tag, words: mealWords(tag, sj.room)});
    const room = rooms.find(id => this.built(id)) || 'great'; return {spot: {at: this.spot(room)}, act: 'meal', pose: 'eat', meal: tag, dur: 1e4, words: mealWords(tag, room)}; }
  /* the mess hall's meals (437). Those who lodge in the barracks or the ward are of the mess: about two in three of them on
     any day, the rest walking over to the great hall for the company there */
  messes(g, w){ return this.built('mess') && LODGINGS.concat(['captains']).includes(this.ownBeds(g).room[w.name]) && hsh([...w.name].reduce((a, c) => a*31 + c.charCodeAt(0) | 0, 7), Math.floor((g.clock || 0)/DAY)) < 670; }
  /* a meal there: a place at the board first, then along the counter for a bowl, and back with it to that place */
  messMeal(w, tag, words){ const dry = this.wet() < 1 && this.hourF > 6 && this.hourF < 20, sj = this.seatIn(w, dry ? ['mess', 'messyard'] : ['mess'], {table: true, pose: 'eatsit'}); if (!sj) return null;
    const lane = this.L.messLay && this.L.messLay.lane, eat = Object.assign(sj, {meal: tag, room: 'mess', words}); if (!lane || this.placing) return eat;
    const s = sj.seat, hop = k => { if (!this.bookIn(w, s, this.seats)) return null; w.sitWork = 'eatsit'; const c = k ? 'bowl' : undefined;
      if (k >= lane.length) return Object.assign({}, eat, {carry: 'bowl'});
      return {spot: {at: lane[k].at.slice(), face: lane[k].face}, act: 'queue', pose: k ? 'bowl' : null, carry: c, meal: tag, room: 'mess', dur: 1.4 + Math.random()*1.6, hold: 9, next: lane[k + 1] && lane[k + 1].at, words: k ? 'At the mess counter, bowl in hand.' : 'In the line at the mess counter.', then: () => hop(k + 1)}; };
    return hop(0); }
  /* the next place along the counter still has somebody at it */
  laneBusy(J, w){ if (!J.next) return false; for (const o of this.walkers.values()) if (o !== w && o.job && o.job.act === 'queue' && Math.hypot(o.x - J.next[0], o.y - J.next[1]) < .6) return true; return false; }
  /* done eating there: most rinse out their own bowl at the washtub by the door before they go */
  clearUp(w, J){ const t = this.L.messLay && this.L.messLay.tub; if (!t || !J || !J.meal || J.act !== 'sit' || J.room !== 'mess' || !this.built('mess') || Math.random() > .6) return null;
    return {spot: {at: t.at.slice(), face: t.face}, act: 'use', pose: 'wash', carry: 'bowl', dur: 2 + Math.random()*2, room: 'mess', phase: J.phase, words: 'Rinsing out a bowl at the mess hall\'s washtub.'}; }
  /* the mess cook: no hours of the clock but bed; the work goes by who is hungry: the pot and the bread while a meal is
     coming, the ladle while anyone is at the counter, the tables and the tub once they have gone, then a while off the feet */
  messCookJob(g, w){ const M = this.L.messLay, hf = this.hourF, own = ownHour(w.id); if (!M || !this.built('mess')) return {room: 'ward', act: 'stand', pose: 'look', dur: 12, phase: 'free', words: 'Waiting for the mess hall to be put right.'};
    if (hf >= 21.7 + QDAY.late*.5*own || hf < 5 + QDAY.rise*.4*own){ const J = this.ownBeds(g).of.has(w.id) ? this.sleepJob(g, w, null) : {spot: {at: M.pallet.slice()}, act: 'sleep', ground: true, room: 'mess', words: 'Asleep on a pallet by the mess hall\'s fire.'}; J.dur = Math.max(10, ((5 + QDAY.rise*.4*own - hf + 24) % 24)*DAY/24/1.5); return J; }
    const at = [...this.walkers.values()].filter(o => o.job && o.job.meal && o.job.room === 'mess'), line = at.some(o => o.job.act === 'queue'), sat = at.filter(o => o.seated), r = Math.random();
    const do_ = (s, pose, lo, words, o) => Object.assign({spot: {at: s.at.slice(), face: s.face, type: s.type}, act: 'use', pose, dur: lo + Math.random()*lo*.6, room: 'mess', phase: 'work', words}, o);
    if (line || sat.length && r < .4){ w.fed = true; return do_(pick(M.serve), 'stir', line ? 6 : 9, 'Behind the counter, ladling out the stew.'); }
    if (sat.length && r < .75){ const sv = this.serveJob(w, 'mess'); if (sv) return sv; }
    let soon = false; for (const o of this.walkers.values()) if (!o.staff && o.plan && phaseAt(o.plan, (hf + .9) % 24).phase === 'meal'){ soon = true; break; }
    if (soon){ w.fed = false; return r < .5 ? do_(M.pot, 'stir', 14, 'At the big pot, seeing to the next meal.') : r < .75 ? do_(M.flour, 'rummage', 7, 'Getting flour out of the bin for the bread.') : do_(pick(M.serve), 'wipe', 7, 'Setting out bowls and bread along the counter.'); }
    if (w.fed || sat.length){ if (r > .6) w.fed = false; return r < .45 ? do_(M.wipe, 'wipe', 8, 'Wiping down the long table.') : r < .8 ? do_(M.tub, 'wash', 11, 'Up to the elbows in the washtub.') : this.sweepJob(w, ['mess']); }
    if (this.placing || r < .3) return do_(M.pot, 'stir', 12, 'Keeping the pot from catching.'); if (r < .45) return do_(M.wipe, 'wipe', 8, 'Wiping down the long table.'); if (r < .6) return this.sweepJob(w, ['mess']);
    const sj = this.seatIn(w, ['mess', 'messyard'].filter(id => id === 'mess' || this.wet() < 1), {pose: r < .8 ? 'sipsit' : 'eatsit'}); if (sj) return Object.assign(sj, {dur: 25 + Math.random()*25, phase: 'free', words: r < .8 ? 'Off their feet with a mug while the hall is quiet.' : 'Eating at last, now the rest are fed.'});
    return do_(M.pot, 'stir', 12, 'Keeping the pot from catching.'); }
  /* who is at a meal now (sat with their food): for the cook to serve */
  dinersNow(){ const out = []; for (const o of this.walkers.values()) if (o.job && o.job.meal && o.seated && !o.glide) out.push(o); return out; }
  /* the cook out with a jug to someone at table, and back to the hearth */
  serveJob(w, only){ const D = this.dinersNow().filter(o => (only ? this.inRoom([o.x, o.y], only) : !this.inRoom([o.x, o.y], 'mess')) && (!o.served || this.clock - o.served > 40) && !this.inRoom([o.x, o.y], 'quarters')); if (!D.length) return null; const o = pick(D), at = this.bedside(o);
    if (!at) return null; o.served = this.clock; const room = only || (this.inRoom([o.x, o.y], 'tavern') ? 'tavern' : 'great');
    return {spot: {at, face: {x: o.x, y: o.y}}, act: 'serve', pose: 'serve', carry: 'serve', dur: 2.5 + Math.random()*2, words: `Serving at the meal in ${roomName(room)}.`}; }
  /* a chat in twos and threes: joining one already going (never more than three), else starting one where it suits */
  chatJob(g, w, h, o){ o = o || {}; const wet = o.indoor || this.wet() >= 1, ok = id => this.built(id) && (!wet || !OUT.has(id));
    const host = [...this.walkers.values()].find(q => q !== w && q.job && q.job.kind === 'chat' && q.job.host === q && !q.path && (q.job.group || []).length < 3 && Math.hypot(q.x - w.x, q.y - w.y) < 40 && ok(q.job.room));
    if (host){ const at = this.bedside(host); if (at){ host.job.group.push(w); return {spot: {at, face: host}, act: 'chat', pose: 'talk', kind: 'chat', host, group: host.job.group, room: host.job.room, dur: 25 + Math.random()*30, words: o.words}; } }
    const rooms = (wet ? ['great', 'tavern', 'lodge'] : ['court', 'great', 'garden', 'court', 'tavern']).filter(ok); if (!rooms.length) return null; const here = this.roomAt(w.x, w.y), room = rooms.includes(here) ? here : rooms.sort((a, b) => this.distTo(w, a) - this.distTo(w, b))[Math.random() < .7 ? 0 : Math.min(1, rooms.length - 1)];
    const J = {spot: {at: this.spotNear(room, w)}, act: 'chat', pose: 'talk', kind: 'chat', group: [w], room, dur: 30 + Math.random()*30, words: o.words}; J.host = w; return J; }
  /* how wet the day is for being out of doors: 0 dry, 1 a drizzle, 2 indoors (a downpour, a storm, rain of strength 2 up) */
  wet(){ const k = this.sky || {}; return k.k === 'storm' || k.shelter || (k.k === 'rain' && (k.sev || 1) >= QDAY.rainOut) ? 2 : k.k === 'rain' ? 1 : 0; }
  /* their own time (view/quarterday.js pickFree: by temperament, what there is and the weather), the job for it; when a
     kind cannot be had now (every seat taken), the next */
  freeJob(g, w, h, B){ if (w.staff && w.staff.room === 'gate' && Math.random() < .65){ const lj = this.lodgeRest(w); if (lj) return lj; }      /* (the gate's wardens and guards off watch: mostly in the lodge's corner, 12 Dec) */
    const day = Math.floor((g.clock || 0)/DAY), hr = this.hourF != null ? this.hourF : 12, R = this.L.rooms, Q = this.QS || {}, wet = this.wet();
    const who = w.staff ? {name: w.name, cls: w.cls, traits: []} : {name: w.name, cls: (h && h.cls) || w.cls, traits: (h && h.traits) || []};
    const has = {pond: Q.pond && Q.pond.length > 0, coop: !!this.coopAt, dog: this.walkers.has('a_dog'), paddock: Q.rail && Q.rail.length > 0 && [...this.walkers.values()].some(q => q.animal && q.animal.kind === 'horse' && !q.animal.colt), yard: Q.field && Q.field.length > 0, chapel: this.built('chapel'),
      tavern: this.built('tavern'), kegs: (this.L.d.props || []).some(p => p.type === 'f_kegs'), archive: this.built('archive'), bench: !!this.seats && this.seats.size > 0, table: this.S.table.length > 0};
    if (!w.staff && Math.random() < .2){ const uj = this.useJob(w, 'hero', ['great', 'tavern', 'lodge', 'barracks', 'trophy', 'archive', 'court', 'garden', 'yard', 'chapel', 'grounds'].filter(id => !wet || !OUT.has(id) && id !== 'grounds'));      /* (the heroes at their ease at the Quarter's new pieces: skittles, the harp, a reading carrel, the trophy case looked over, 15 Dec) */
      if (uj){ w.lastFree = 'use'; return Object.assign(uj, {kind: 'use', phase: 'free'}); } }
    for (let k = 0; k < 4; k++){ w.freeK = (w.freeK || 0) + 1; const kind = pickFree(w.id, who, day, w.freeK, {has, wet, hr, last: w.lastFree, cold: this.cold});
      const J = this.freeKind(g, w, h, kind, wet); if (J){ w.lastFree = kind; J.kind = kind; J.phase = 'free'; return J; } }
    return this.chatJob(g, w, h, {words: null}) || {room: 'great', act: 'stand', pose: 'look', kind: 'chat', phase: 'free', dur: 10, words: 'Passing the time in the great hall.'}; }
  /* somebody just home stops for a friend who has seen them come in and leaves what they were at to go over (28 Dec,
     view/bodytalk.js): once each homecoming, only by one who is close to them, up and at their ease; never in hard rain */
  welcome(g, dt){ if ((this.hailT = (this.hailT || 0) - dt) > 0) return; this.hailT = .5; if (this.wet() > 1 || raidOn(g)) return;
    const up = w => !w.staff && !w.animal && w.anim && !w.leave && !w.glide && !w.lying && !w.downed && !w.upstairs && w.job && !/^(sleep|loft|ownroom|serve|fight)$/.test(w.job.act) && !w.job.hail && !w.job.mis;
    for (const q of this.walkers.values()){ if (q.backAt == null || q.hailed || !up(q) || q.job.meal) continue; const w = greets(q, this.walkers.values(), g, o => up(o) && o.job.phase === 'free' && !o.job.meal), at = w && this.bedside(q), way = at && this.route(w, at[0], at[1]); if (!way) continue; q.hailed = true;
      const J = {act: 'chat', pose: 'talk', kind: 'chat', phase: 'free', host: q, group: [q, w], dur: 14 + Math.random()*14 + (way.length || 0)/1.4}, nm = o => (o.name || '').split(' ')[0];
      for (const [o, X] of [[w, {spot: {at, face: q}, hail: q, words: `Gone over to ${nm(q)}, just home.`}], [q, {spot: {at: [q.x, q.y], face: w}, words: `Just home, and glad to see ${nm(w)}.`}]]){ if (o.seated) rise(o); o.path = o === w ? way : null; o.wait = 0; o.t = 0; o.job = Object.assign({}, J, X, {go: X.spot.at}); } } }
  freeKind(g, w, h, kind, wet){ const S = this.S, Q = this.QS || {}, [p0, p1] = QDAY.pick, dur = p0 + Math.random()*(p1 - p0), ruin = !(this.L.cond > 0), taken = this.spotsTaken(w);
    const out = id => !wet && this.built(id);
    if (kind === 'walk'){ const rooms = ['court', 'garden', 'orchard', 'yard', 'pond', 'court', 'approach'].filter(out); if (!rooms.length) return null;
      const way = []; for (let k = 0; k < 3 + Math.floor(Math.random()*3); k++) way.push(this.spot(pick(rooms))); return {spot: {at: way.shift()}, act: 'stroll', pose: 'look', chain: way, dur: 2 + Math.random()*3, words: freeWords('walk')}; }
    if (kind === 'game'){ const rooms = ['tavern', 'great', 'barracks', 'lodge'].filter(id => this.built(id)); const mate = [...this.walkers.values()].find(q => q !== w && q.job && q.job.kind === 'game' && q.seated && rooms.some(id => this.inRoom([q.x, q.y], id)));
      const sj = (mate && this.seatIn(w, rooms.filter(id => this.inRoom([mate.x, mate.y], id)), {near: [mate.x, mate.y], r: 3, table: true, pose: 'cardsit'})) || this.seatIn(w, rooms, {table: true, pose: 'cardsit'});
      return sj ? Object.assign(sj, {dur, words: freeWords('game', sj.room)}) : null; }
    if (kind === 'pipe'){ const sj = this.seatIn(w, ['court', 'garden', 'orchard', 'gate'].filter(out), {out: true, pose: 'pipesit'}) || (wet ? this.seatIn(w, ['great', 'tavern', 'lodge'], {pose: 'pipesit'}) : null);
      if (sj) return Object.assign(sj, {dur, words: freeWords('pipe', sj.room)}); if (wet) return null; const room = pick(['court', 'gate'].filter(id => this.built(id)).concat(['court'])); return {spot: {at: this.spot(room)}, act: 'pipe', pose: 'pipe', room, dur, words: `A pipe, stood in ${roomName(room)}.`}; }
    if (kind === 'fish'){ const P = (Q.pond || []).filter(q => !taken.has(Math.floor(q.at[0]) + ',' + Math.floor(q.at[1]))); if (!P.length || wet >= 2) return null; const sp = pick(P); return {spot: {at: sp.at, face: sp.face}, act: 'fish', pose: 'fish', dur: dur*1.4, words: freeWords('fish')}; }
    if (kind === 'chat'){ const J = this.chatJob(g, w, h); return J ? Object.assign(J, {dur: Math.min(J.dur, dur)}) : null; }
    if (kind === 'read'){ const sj = this.seatIn(w, ['archive'], {pose: 'readsit'}) || this.seatIn(w, ['garden', 'orchard', 'court', 'trophy', 'great'].filter(id => wet ? !OUT.has(id) && this.built(id) : this.built(id)), {out: !wet, pose: 'readsit'});
      if (sj) return Object.assign(sj, {dur, words: freeWords('read', sj.room)}); if (wet) return null; const room = this.built('orchard') ? 'orchard' : 'garden'; return {spot: {at: this.spot(room)}, act: 'read', pose: 'read', room, dur, words: `A book, stood reading in ${roomName(room)}.`}; }
    if (kind === 'hens'){ if (!this.coopAt || wet >= 2) return null; const R0 = this.ringOf(this.coopAt, .9, 2, taken); if (!R0.length) return null; return {spot: {at: this.nearOf(R0, w), face: {x: this.coopAt[0], y: this.coopAt[1]}}, act: 'pet', pose: 'scatter', dur: dur*.6, words: freeWords('hens')}; }
    if (kind === 'dog'){ const dog = this.walkers.get('a_dog'); if (!dog || dog.path || (wet && OUT.has(this.roomAt(dog.x, dog.y)))) return null; if ([...this.walkers.values()].some(q => q.job && q.job.pet === dog.id)) return null; const at = this.bedside(dog); if (!at) return null;
      return {spot: {at, face: dog}, act: 'pet', pose: 'kneel', pet: dog.id, dur: 12 + Math.random()*10, words: freeWords('dog')}; }
    if (kind === 'horses'){ const P = (Q.rail || []).filter(q => !taken.has(Math.floor(q.at[0]) + ',' + Math.floor(q.at[1]))); if (!P.length || wet) return null; const sp = pick(P); return {spot: {at: sp.at, face: sp.face}, act: 'watch', pose: 'leanon', dur, words: freeWords('horses')}; }
    if (kind === 'watch'){ const P = (Q.field || []).filter(q => !taken.has(Math.floor(q.at[0]) + ',' + Math.floor(q.at[1]))); if (!P.length || wet) return null; const sp = pick(P); return {spot: {at: sp.at, face: sp.face}, act: 'watch', pose: 'look', dur, words: freeWords('watch')}; }
    if (kind === 'drink'){ const sj = this.seatIn(w, ['tavern', 'great'], {pose: 'sipsit'}); return sj ? Object.assign(sj, {dur, words: freeWords('drink', sj.room)}) : null; }
    if (kind === 'fire'){ if (ruin && Q.camp){ const R0 = this.ringOf(Q.camp, 1.6, 2.8, taken); if (!R0.length) return null; return {spot: {at: this.nearOf(R0, w), face: {x: Q.camp[0], y: Q.camp[1]}}, act: 'warm', pose: 'warm', dur, words: freeWords('fire', 'campfire')}; }
      const hs = S.hearth.filter(q => this.inRoom(q.at, 'great') || this.inRoom(q.at, 'tavern')); if (!hs.length) return null; const hq = pick(hs), room = this.inRoom(hq.at, 'great') ? 'great' : 'tavern';
      const sj = hq.grand ? this.fireSeat(w, dur) : this.seatIn(w, [room], {near: hq.at, r: 5, pose: 'talksit'}); if (sj) return Object.assign(sj, {dur, words: freeWords('fire', room)});
      const R0 = this.ringOf(hq.at, .9, 2.2, taken); return R0.length ? {spot: {at: this.nearOf(R0, w), face: hq.face}, act: 'warm', pose: 'warm', dur, words: freeWords('fire', room)} : null; }
    if (kind === 'pray'){ const sj = this.seatIn(w, ['chapel'], {pose: 'sit'}); if (sj) return Object.assign(sj, {dur, words: freeWords('pray')}); if (S.altar.length) return {spot: pick(S.altar), act: 'pray', pose: 'pray', dur, words: freeWords('pray')}; return null; }
    return null; }
  distTo(w, id){ const r = this.L.rooms[id]; return r ? Math.hypot(r.x + r.w/2 - w.x, r.y + r.h/2 - w.y) : 1e9; }
  /* a free spot in a room, near w when w is in it */
  spotNear(room, w){ for (let k = 0; k < 6; k++){ const [x, y] = this.spot(room); if (Math.hypot(x - w.x, y - w.y) < 9 || !this.inRoom([w.x, w.y], room)) return [x, y]; } return this.spot(room); }
  roomAt(x, y){ const R = this.L.rooms; for (const id in R){ const r = R[id]; if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return id; } return null; }
  /* what someone of the Quarter is doing, as the cards say it: from their job, and on the way there, where they are going */
  doingOf(w){ if (w.leave) return leaveWords(w) + '.'; if (w.upstairs) return w.job && w.job.act === 'ownroom' ? w.job.words : 'Asleep upstairs in the lodge\'s roof space.'; if (w.loftMove) return w.loftMove.up ? 'Climbing up to bed in the lodge\'s loft.' : 'Climbing down from the lodge\'s loft.'; if (w.onLoft && w.job && w.job.act === 'sleep') return 'Asleep in the lodge\'s loft.'; const J = w.job; if (!J) return 'About the Quarter.';
    const mates = J.act === 'chat' ? ((J.host && J.host.job && J.host.job.group) || J.group || []).filter(q => q !== w && q.job && q.job.act === 'chat' && !(q.path && q.path.length)).map(q => (q.name || '').split(/[ ,]/)[0]) : null;
    const words = J.act === 'chat' && !J.lingered ? (J.words && !(w.path && w.path.length) && !mates.length ? J.words : freeWords('chat', J.room, mates)) : J.words || (J.act === 'use' ? (this.g && this.g.heroes[w.name] && (J.pose === 'grind' || (J.spot && J.spot.type) === 'grindstone') ? grindWords(this.g.heroes[w.name]) : useWords(J.spot && J.spot.type, J.pose)) : ACT_WORDS[J.act]) || 'About the Quarter.';
    // (on the way only while going somewhere else: within the room they are bound for, they are there, iq-m5-196, the user's point 9)
    if (w.path && w.path.length && J.act !== 'stroll' && !J.carry && !J.leg){ const to = J.spot && J.spot.at ? this.roomAt(J.spot.at[0], J.spot.at[1]) : J.room; if (J.below) return 'On the way down to the vault level to stand guard.'; if (!to || to === this.roomAt(w.x, w.y)) return words; return J.phase === 'meal' ? `On the way to ${MEAL_GO[J.meal] || 'eat'} in ${roomName(to)}.` : J.phase === 'sleep' ? `Off to bed${to ? ' in ' + roomName(to) : ''}.` : `On the way to ${roomName(to)}: ${words.charAt(0).toLowerCase() + words.slice(1)}`; }
    return words; }
  /* the work of someone's working hours (staff by their trade, heroes by their duty): the day's other hours are the
     Quarter's day's (jobFor) */
  workJob(g, w, h){
    const R = this.L.rooms, built = id => R[id] && R[id].tier > 0, hr = Math.floor(((g.clock || 0) % DAY) / (DAY/24)), S = this.S, any = a => a.length ? pick(a) : null;
    if (w.staff && w.staff.hh) return this.hhJob(g, w, hr);
    /* the gate wardens keep the gate in any weather (the user, 28 Nov: the gate stood empty in a storm while raid scouts were
       about): at their post in the gateway, hoods up and cloaks about them; only free time and outdoor chores go indoors */
    if (w.staff && (w.staff.id === 's_ward1' || w.staff.id === 's_ward2') && this.wet() >= 2 && R.gate){ w.post = this.gatePost(w);
      return {spot: {at: w.post}, act: 'stand', pose: 'look', dur: 30, wet: true, words: 'Keeping the gate through the downpour, hood up and cloak about them.'}; }
    if (w.staff && (w.staff.id === 's_ward1' || w.staff.id === 's_ward2') && R.gate && (hr >= 20 || hr < 6)){ w.post = this.gatePost(w);
      return {spot: {at: w.post}, act: 'stand', pose: 'look', dur: 30, words: 'Keeping the night watch at the shut gate, a lantern by them.'}; }      /* (the night watch, 28 Nov) */
    if (w.staff && w.staff.id === 's_cook' && this.L.tavBar && Math.random() < .5 && [...this.walkers.values()].some(o => o.seated && this.inRoom([o.x, o.y], 'tavern'))){ const q = pick(this.L.tavBar);      /* (437: behind her own bar while there is anyone in to drink) */
      return {spot: {at: q.at.slice(), face: q.face, type: 'barcounter'}, act: 'use', pose: pick(['wipe', 'tap', 'talk']), dur: 9 + Math.random()*8, room: 'tavern', words: 'Behind the bar in the tavern room, drawing ale and wiping down.'}; }
    if (w.staff && (w.staff.id === 's_cook') && this.dinersNow().length && Math.random() < .55){ const sv = this.serveJob(w); if (sv) return sv; }      // serving at the others' meal (iq-m5-168)
    if (w.staff){ const st = w.staff, room = R[st.room] ? st.room : 'great';
      if (st.act === 'steward' && warOn(g) && Math.random() < .5){ const uj = this.useJob(w, 'maps', ['maproom'], ['wartable']); if (uj){ uj.words = 'At the war table in the War Room, the rival\'s hall in little before him.'; uj.war = true; return uj; } }      // (the War Room, iq-m5-276: planning a raid)
      if (st.act === 'steward' && R.counting && this.deskHours()){ const dk = (this.L.d.objs || []).find(p => p.type === 'stewarddesk'), sj = this.seatJob(w, 'counting', 40, this.office && this.office.osric ? this.office.osric : dk ? [dk.x, dk.y - 1] : null);      /* (at his desk in the Counting House in the working hours, RAID-HALL) */
        if (sj){ sj.office = true; sj.words = 'At his desk in the Counting House: the day book open, the wages reckoned, the next room weighed.'; return sj; } return {room: 'counting', act: 'count', dur: 30, office: true, words: 'In the Counting House among the ledgers.'}; }
      if (st.act === 'steward'){ const ts = S.table.filter(s => this.inRoom(s.at, 'great')); const sj = ts.length && this.seatJob(w, 'great', 40, ts[0].at); if (sj) return sj; return ts.length ? {spot: ts[0], act: 'count', dur: 40} : {room: 'great', act: 'stand', dur: 40}; }      // at the table with the ledgers (sat at it when it has a seat, iq-m5-068)
      if (st.act === 'visit'){ const sw = [...this.walkers.values()].find(o => o.staff && o.staff.act === 'steward');      // a visitor: to the Steward, then the square and the trophies
        if (sw && !w.metSteward && Math.hypot(sw.x - w.x, sw.y - w.y) < 2.2){ w.metSteward = true; return {spot: {at: [w.x, w.y], face: {x: sw.x, y: sw.y}}, act: 'stand', meet: true, dur: 24}; }
        if (sw && !w.metSteward){ const d = this.L.d; for (const [dx, dy] of [[1, 1], [1, 0], [0, 1], [-1, 1], [1, -1], [2, 1], [1, 2], [-1, 0], [0, -1]]){ const x = Math.floor(sw.x) + dx, y = Math.floor(sw.y) + dy, i = y*d.W + x; if (x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[i] === 1 && !d.block[i]) return {spot: {at: [x + .5, y + .5], face: {x: sw.x, y: sw.y}}, act: 'stand', dur: 3}; }
          w.metSteward = true; }
        return {room: pick(['court', 'great', R.trophy && R.trophy.tier > 0 ? 'trophy' : 'court'].filter(id => R[id])), act: 'idle', dur: 8 + Math.random()*10}; }
      { const key = STAFF_USE[st.id]; if (key && Math.random() < USE_TUNE.hallUse){ const uj = this.useJob(w, key, key === 'gardener' ? ['garden', 'orchard', 'court', 'pond', 'grounds'] : key === 'gate' ? ['gate', 'court'] : key === 'qm' ? ['vault', 'armoury', 'barracks'] : [room]); if (uj) return uj; } }      // at the other furniture of their work (iq-m5-155)
      if (st.act === 'hammer' && S.anvil.length) return {spot: any(S.anvil), act: 'hammer', dur: 12};
      if (st.act === 'hearth'){ const hs = S.hearth.filter(s => this.inRoom(s.at, 'tavern')); if (hs.length) return {spot: pick(hs), act: 'use', pose: 'stir', dur: 10, words: 'At the kitchen hearth, stirring the pot.'}; }      /* (460: she stood at her own fire with nothing in hand) */
      if (st.act === 'pray' && S.altar.length) return {spot: any(S.altar), act: 'pray', dur: 14};
      if (st.act === 'read'){ const ds = S.desk.filter(s => this.inRoom(s.at, room)); if (ds.length) return {spot: pick(ds), act: 'read', dur: 12}; }
      if (st.act === 'nurse'){
        // a wounded hero in a cot first: stand at the bedside and tend them
        const ill = [...this.walkers.values()].filter(o => o.job && o.job.act === 'sleep' && o.job.spot && this.inRoom(o.job.spot.at, 'infirmary') && (!o.staff || o.staff.rides));
        const busy = new Set([...this.walkers.values()].filter(o => o !== w && o.job && o.job.patient).map(o => o.job.patient));
        const p = ill.find(o => !busy.has(o.id)); if (p && Math.random() < .75){ const at = this.bedside(p.job.spot.face || {x: p.x, y: p.y}); if (at) return {spot: {at, face: {x: p.x, y: p.y}}, act: 'tend', patient: p.id, dur: 8 + Math.random()*8}; }
        const ws = S.ward.filter(s => this.inRoom(s.at, 'infirmary')); if (ws.length && Math.random() < .6) return {spot: pick(ws), act: 'tend', dur: 6 + Math.random()*6};
        return {room: 'infirmary', act: 'idle', dur: 4 + Math.random()*5}; }
      if (st.act === 'spa'){ const ss = S.spa.filter(s => this.inRoom(s.at, 'infirmary')); if (ss.length && Math.random() < .8) return {spot: pick(ss), act: 'tend', dur: 7 + Math.random()*8};
        return {room: 'infirmary', act: 'idle', dur: 4 + Math.random()*4}; }
      if (st.act === 'stand'){ if (!w.post || !this.inRoom(w.post, room) || Math.random() < .15) w.post = this.spot(room); return {spot: {at: w.post}, act: 'stand', pose: 'look', dur: 30, words: room === 'gate' ? 'Keeping the gate: who comes and who goes.' : `Keeping watch in ${roomName(room)}.`}; }      // (at their post, a look up the road now and then; iq-m5-168)
      return {room, act: 'stand', pose: 'look', dur: 6 + Math.random()*8, words: `About their work in ${roomName(room)}.`}; }
    const nd = h.duty === 'party' || !h.duty ? nightDuty(squadOf(g, w.name)) : null; if (nd && h.duty !== nd) h = Object.assign({}, h, {duty: nd});      /* (squads on orders for the night: at the building's work or in the yard, 28 Dec) */
    if (h.duty === 'smith' && built('forge') && S.anvil.length) return {spot: any(S.anvil), act: 'hammer', dur: 12};
    if (h.duty === 'build'){ const sj = g.project && this.siteJob(w, null, true); if (sj) return sj; return {room: g.project ? g.project.room : 'great', act: g.project ? 'build' : 'idle', dur: 6 + Math.random()*6}; }      // (at the site's work by its stage, iq-m5-198)
    if (!(this.L.cond > 0) && Math.random() < .7){ const uj = this.useJob(w, 'novice', null) || this.useJob(w, 'porter', null) || this.useJob(w, 'gardener', null); if (uj) return Object.assign(uj, {words: useWords(uj.spot.type, uj.pose).replace(/\.$/, ': the camp\'s chores, done by their own hands.')}); }      // the old seat in ruins: no staff to speak of, the founders do the camp's chores themselves (iq-m5-168)
    const cover = this.sky && this.sky.shelter;            // a downpour or a storm: nobody stays out in the courtyard
    if (h.duty === 'train' && cover) return {room: 'great', act: 'spar', dur: 8 + Math.random()*6};
    if (h.duty === 'train' && built('yard')){
      const LB = this.lightJob(w, h); if (LB) return LB;
      const ranged = isRanged(w.cls);
      if (ranged && S.butt.length) return {spot: pick(S.butt), act: 'shoot', dur: 10 + Math.random()*8};
      // a sparring partner if another hero is training, otherwise a dummy
      const mate = [...this.walkers.values()].find(o => o !== w && o.job && o.job.act === 'spar' && !o.job.mate);
      if (mate && Math.random() < .6){ mate.job.mate = w; return {spot: {at: [mate.x + 1.2, mate.y]}, act: 'spar', mate, dur: 10}; }
      if (S.dummy.length && Math.random() < .7) return {spot: w.dummy && Math.random() < .8 ? w.dummy : (w.dummy = pick(S.dummy)), act: 'strike', dur: 8 + Math.random()*8};
      return {room: 'yard', act: 'spar', dur: 8};
    }
    if (h.duty === 'rest'){
      if (Math.random() < FIRE_SEAT.rest){ const fj = this.fireSeat(w); if (fj) return fj; }      // (413: a while on the settles by the great fire)
      const opts = [['tavern', 'table'], ['chapel', 'bench'], ['garden', null], ['great', 'table'], ['court', null]].filter(([id]) => (id === 'garden' || id === 'court' ? !cover : id === 'great' || built(id)));
      const [room, kind] = pick(opts), seats = kind ? S[kind].filter(s => this.inRoom(s.at, room)) : [];
      if (!(kind === 'bench' && room === 'chapel') && Math.random() < (kind ? .8 : .45)){ const sj = this.seatJob(w, room); if (sj) return sj; }      // a seat at the table, a bench in the square or the garden (iq-m5-068)
      if (built('infirmary') && R.infirmary.tier >= 2 && Math.random() < .2){ const cs = S.couch.filter(q => !this.bedTaken(q)); if (cs.length) return {spot: pick(cs), act: 'sleep', dur: 12 + Math.random()*10}; }      // a massage on the spa's couch (iq-m5-155)
      if (seats.length) return {spot: pick(seats), act: kind === 'bench' && room === 'chapel' ? 'pray' : 'sit', dur: 10 + Math.random()*12};
      return {room, act: 'rest', dur: 6 + Math.random()*8};
    }
    // nothing they want and ready to do (the user's point 2, 31 Oct): to the Steward for direction, then what he says
    const stw = this.walkers.get('s_steward');
    if (w.told){ const t = w.told; w.told = null; return t; }
    if (stw && !stw.path && stw.job && stw.job.phase === 'work' && Math.random() < .55 && ![...this.walkers.values()].some(o => o !== w && o.job && o.job.act === 'ask')){ const d = this.L.d, fx = Math.floor(stw.x), fy = Math.floor(stw.y);      // one at a time
      for (const [dx, dy] of [[1, 1], [-1, 1], [1, 0], [0, 1], [-1, 0], [0, -1]]){ const x = fx + dx, y = fy + dy; if (x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1 && !d.block[y*d.W + x])
        return {spot: {at: [x + .5, y + .5], face: stw}, act: 'ask', mate: stw, dur: 4 + Math.random()*2}; } }
    if (Math.random() < .3){ const uj = this.useJob(w, h.duty === 'smith' ? 'heroSmith' : 'hero', null); if (uj) return uj; }      // a hand to the hall's furniture: a blade to the grindstone, the archive's books, the armoury's racks (iq-m5-155)
    const sj = Object.assign(this.freeJob(g, w, h, {phase: 'free'}), {phase: 'work', spare: true}); if (!sj.chain && sj.dur > QDAY.spare[1]) sj.dur = QDAY.spare[0] + Math.random()*(QDAY.spare[1] - QDAY.spare[0]); return sj;      /* nothing pressing: their own time a while (iq-m5-168: never a wander with nothing to show) */
  }
  /* a healing cleric at practice: bolts of light at a dummy from where he would stand in a fight (the Inquisitor goes up to it) */
  lightJob(w, h){ const S = this.S; return w.cls === 'cleric' && h.sub !== 'inquisitor' && S.far.length ? {spot: pick(S.far), act: 'shoot', bolt: true, words: 'Loosing bolts of light at the training dummy.', dur: 9 + Math.random()*8} : null; }
  /* what the Steward tells a hero who asks: their job if it has work now, else rest, training or a hand about the hall */
  stewardSays(g, w, h){ const R = this.L.rooms, built = id => R[id] && R[id].tier > 0, S = this.S;
    if (h.duty === 'smith' && built('forge') && S.anvil.length) return [{spot: pick(S.anvil), act: 'hammer', dur: 14}, 'The forge wants you.'];
    if (built('yard') && S.dummy.length && Math.random() < .5) return [this.lightJob(w, h) || {spot: pick(S.dummy), act: 'strike', dur: 10 + Math.random()*8}, 'Get some practice in at the yard.'];
    if ((h.mood || 0) < -.1 && built('chapel') && S.bench.length) return [{spot: pick(S.bench.filter(s => this.inRoom(s.at, 'chapel')).concat(S.bench)), act: 'pray', dur: 12}, 'Go and sit quietly in the chapel a while.'];
    if (built('archive') && S.desk.length && Math.random() < .5) return [{spot: pick(S.desk), act: 'read', dur: 12}, 'The archive could use a hand.'];
    const seats = S.table.filter(s => this.inRoom(s.at, 'tavern')); if (seats.length) return [this.seatJob(w, 'tavern') || {spot: pick(seats), act: 'sit', dur: 10 + Math.random()*8}, 'Nothing pressing. Rest while you can.'];
    return [{room: 'court', act: 'idle', dur: 8}, 'Walk the grounds. Tell me if anything\'s amiss.']; }
  /* a helper of the household at work: their kind's rooms and tasks by day, the lodge's bunks by night, the chapel (or the
     lodge) while raiders are about */
  hhJob(g, w, hr){
    const st = w.staff, R = this.L.rooms, S = this.S, ok = id => R[id] && (R[id].tier > 0 || (!R[id].max && !R[id].grounds)), RD = (g.realm || {}).raids || {};
    if (RD.live || (RD.plan && (RD.plan.at - (g.clock || 0)) < DAY/8)){ const sh = shelterOf(g); return {room: ok(sh) ? sh : 'lodge', act: 'stand', pose: 'look', dur: 20, phase: 'work', words: `Barred in ${roomName(ok(sh) ? sh : 'lodge')} while raiders are about.`}; }
    const cover = this.sky && this.sky.shelter, rooms = st.rooms.filter(id => ok(id) && !(cover && ['court', 'garden', 'orchard', 'pond', 'paddock', 'gate'].includes(id)));
    const room = rooms.includes(w.workRoom) && Math.random() < .9 ? w.workRoom : rooms.length ? pick(rooms) : pick(['great', 'tavern', 'lodge'].filter(id => ok(id)).concat(['great'])); w.workRoom = room;      // driven in by the rain: under a roof (and most often on at the room they were working in, iq-m5-168)
    if (room === 'counting' && this.office && this.office.clerks.length){ const sj = this.seatJob(w, 'counting', 30, pick(this.office.clerks)); if (sj){ sj.phase = 'work'; sj.words = 'At a clerk\'s desk in the Counting House, copying the day book.'; return sj; } }      // the clerks at their desks, seated (the user, 2 Dec)
    if (st.hh === 'cook' && this.dinersNow().length && Math.random() < .6){ const sv = this.serveJob(w); if (sv) return sv; }      // serving at the others' meal (iq-m5-168)
    if ((st.hh === 'porter' || st.hh === 'apprentice') && this.sites && this.sites.length && !cover && Math.random() < .45){ const sj = this.siteJob(w, st.hh === 'porter' ? 'haul' : null); if (sj) return sj; }      // a hand at the building site: porters carry the stone, apprentices work with the masons (iq-m5-198)
    if (st.act === 'carry' && Math.random() < .6){ const dj = this.deliverJob(w); if (dj) return dj; }      // a delivery from the stores to where it is wanted
    if (st.act === 'sweep' && Math.random() < .45){ const sw = this.sweepJob(w, rooms.filter(id => !['pond', 'paddock', 'orchard', 'garden'].includes(id))); if (sw) return sw; }      // the floors swept with a broom
    if (Math.random() < USE_TUNE.hallUse){ const uj = this.useJob(w, st.hh, [room]) || this.useJob(w, st.hh, rooms.length ? rooms : null); if (uj) return uj; }      // at the furniture of their work: the well, the woodpile, the crates, the dresser (iq-m5-155)
    if (st.act === 'hammer' && S.anvil.length && Math.random() < .7) return {spot: pick(S.anvil), act: 'hammer', dur: 10, words: 'At the anvil, striking for the smith.'};
    if (st.act === 'cook'){ const hs = S.hearth.filter(q => this.inRoom(q.at, 'tavern')); if (hs.length && Math.random() < .6) return {spot: pick(hs), act: 'use', pose: 'stir', dur: 10, words: 'At the kitchen hearth, stirring the pot.'}; }
    if (st.act === 'read'){ const ds = S.desk.filter(q => this.inRoom(q.at, room)); if (ds.length) return {spot: pick(ds), act: 'read', dur: 10 + Math.random()*6, words: 'At the ledgers.'}; }
    if (st.act === 'nurse'){ const ws = S.ward.filter(q => this.inRoom(q.at, 'infirmary')); if (ws.length && Math.random() < .7) return {spot: pick(ws), act: 'tend', dur: 6 + Math.random()*6, words: 'Helping in the infirmary.'}; }
    if (st.act === 'sweep'){ const sw = this.sweepJob(w, rooms.filter(id => !['pond', 'paddock', 'orchard'].includes(id))); if (sw) return sw; }
    if (st.act === 'carry'){ const dj = this.deliverJob(w); if (dj) return dj; }
    if (st.act === 'stand'){ if (!w.post || !this.inRoom(w.post, room) || Math.random() < .2) w.post = this.spot(room); } if (st.act === 'stand') return {spot: {at: w.post}, act: 'stand', pose: 'look', dur: 8 + Math.random()*10, words: st.hh === 'scout' ? `Watching the road from ${roomName(room)}.` : `Waiting on orders in ${roomName(room)}.`};
    const uj = this.useJob(w, st.hh, null); if (uj) return uj;
    return this.sweepJob(w, ['great', 'court', 'lodge'].filter(id => this.built(id))) || {room, act: 'stand', pose: 'look', dur: 6, words: `About the work in ${roomName(room)}.`};
  }
  /* a porter's delivery: stores taken up where they are kept (the gate, the treasure room, the lodge, the stables) and
     carried on the shoulder to where they are wanted (the forge, the kitchen, the infirmary, the armoury...), set down */
  deliverJob(w){ const SRC = ['f_sacks', 'sacks', 'icrate', 'crate', 'barrelstack', 'f_barrels', 'cratestack'], DST = SRC.concat(['cookpot', 'woodstack', 'gearchest', 'f_woodpile']);
    const all = (types, rooms) => { const out = []; for (const q of this.U || []) if (types.includes(q.type) && q.room && this.built(q.room) && (!rooms || rooms.includes(q.room))) for (const sp of q.S) out.push(Object.assign({room: q.room}, sp)); return out; };
    const taken = this.spotsTaken(w), free = L => L.filter(sp => !taken.has(Math.floor(sp.at[0]) + ',' + Math.floor(sp.at[1])));
    const A = free(all(SRC, ['gate', 'vault', 'lodge', 'stables', 'great', 'gatelodge', 'tavern'])); if (!A.length) return null; const a = pick(A);
    const B = free(all(DST, ['forge', 'tavern', 'infirmary', 'armoury', 'great', 'vault', 'barracks', 'lodge'])).filter(sp => sp.room !== a.room); if (!B.length) return null; const b = pick(B);
    return {spot: {at: a.at, face: a.face, type: a.type}, act: 'use', pose: 'lift', lean: a.lean, dur: 3 + Math.random()*2, words: `Taking up stores in ${roomName(a.room)} for ${roomName(b.room)}.`,
      then: {spot: {at: b.at, face: b.face, type: b.type}, act: 'use', pose: 'rummage', lean: b.lean, carry: 'sack', dur: 3 + Math.random()*2, words: `Carrying stores to ${roomName(b.room)}.`, done: `Setting down stores in ${roomName(b.room)}.`}}; }
  /* a floor swept: three or four spots of one room in turn, the broom going */
  sweepJob(w, rooms){ rooms = (rooms || []).filter(id => this.built(id)); if (!rooms.length) return null; const room = pick(rooms), way = []; for (let k = 0; k < 3 + Math.floor(Math.random()*2); k++) way.push(this.spot(room));
    return {spot: {at: way.shift()}, act: 'sweep', pose: 'sweep', chain: way, dur: 4 + Math.random()*3, room, words: `Sweeping ${roomName(room)}.`}; }
  /* a free cell beside a prop (a cot, a shelf), to stand at */
  bedside(p){ const d = this.L.d, fx = Math.floor(p.x), fy = Math.floor(p.y);
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]){ const x = fx + dx, y = fy + dy; if (x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1 && !d.block[y*d.W + x]) return [x + .5, y + .5]; }
    return null; }
  inRoom([x, y], id){ const r = this.L.rooms[id]; return !!r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }
  /* a guard's round (iq-m5-336a): the lane cells' middles round the compound, snapped to open ground, one loop each; round
     0 the lanes inside the wall and round by the east lane (iq-m5-336j), 1 the old lanes the other way about past the great
     hall's front, 2 outside the wall by the road and the Garrison Ward, then in again by the east grounds and the household
     lodge's door. Worked out once a layout */
  memorialPlot(){ return qmx(this.L && this.L.d).r(plot0()); }      // the memorial's plot, mirrored with the Quarter (Moving the Seat)
  /* the nearest open cell to a walker stood on something solid, never into the family's house unless that is where they are going (12 Dec) */
  stepOff(w){ const d = this.L.d, x0 = Math.floor(w.x), y0 = Math.floor(w.y), go = w.job && (w.job.go || (w.job.spot && w.job.spot.at)), home = go && this.roomAt(go[0], go[1]) === 'quarters' || this.roomAt(w.x, w.y) === 'quarters';      /* (or where they already are: Jasmine, up from her bed, was sent out through the wall, 437) */
    for (let r = 1; r <= 3; r++){ let best = null, bd = 1e9; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = x0 + dx, y = y0 + dy, i = y*d.W + x;
        if (x < 0 || y < 0 || x >= d.W || y >= d.H || d.tiles[i] !== 1 || d.block[i] || (!home && this.roomAt(x + .5, y + .5) === 'quarters')) continue; const dd = Math.hypot(x + .5 - w.x, y + .5 - w.y); if (dd < bd){ bd = dd; best = [x + .5, y + .5]; } }
      if (best) return best; }
    return [w.x, w.y]; }
  wardPost(){ for (const [dx, dy] of [[-3, 0], [-3, 1], [-4, 0], [-4, 1], [-3, -1]]){ const q = this.doorPost(dx, dy); if (this.walkable(q[0], q[1])) return q; } return this.doorPost(-3, 0); }      // the ward's spot west of the family's door, off the walk in and clear of the door's lantern (12 Dec)
  doorPost(dx = 0, dy = 0){ return qmx(this.L && this.L.d).p([DOOR_POST[0] + dx, DOOR_POST[1] + dy]); }      // the family's door post (and a spot by it), mirrored with the Quarter
  /* a guard's round kept to the ways (15 Dec, the owner: guards "cutting across the grass to get down below"): a corner on
     the grass moved onto a lane, road or walk within three steps, else left out of the round (the walk between corners
     is costed off the grass by route's ROUTE.ground); the round as it was when fewer than three corners would be left */
  onWays(L){ const d = this.L.d; if (!d.fk) return L; const toWay = q => { const at = Math.floor(q[1])*d.W + Math.floor(q[0]); if (d.fk[at] !== 4 && !d.block[at]) return q;      /* (nor a stop where a bench now stands, 437) */ let best = null, bd = 9;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++){ const X = Math.floor(q[0]) + dx, Y = Math.floor(q[1]) + dy, i = Y*d.W + X; if (X < 0 || Y < 0 || X >= d.W || Y >= d.H || d.tiles[i] !== 1 || d.block[i] || d.fk[i] === 4) continue; const k = Math.hypot(dx, dy); if (k < bd){ bd = k; best = [X + .5, Y + .5]; } }
      return best; };
    const O = L.map(toWay).filter(Boolean).filter((q, i, a) => !i || q[0] !== a[i - 1][0] || q[1] !== a[i - 1][1]); return O.length >= 3 ? O : L; }
  rounds(){ if (this._rounds && this._rounds.L === this.L) return this._rounds.r; const d = this.L.d, Rm = this.L.rooms, MX = qmx(d), [N, Wl, E, S, Gr, Sq] = LANES.map(MX.r), c = q => [q[0] + q[2]/2, q[1] + q[3]/2];
    const nx = c(N)[1], wx = c(Wl)[0], ex = c(E)[0], sy = c(S)[1], gx = c(Gr)[0], qy = c(Sq)[1], fx = c(MX.r(EAST_LANES[1]))[0], gate = Rm.gate ? [Rm.gate.x + Rm.gate.w/2, Rm.gate.y + 1] : [gx, sy];
    const snap = ([x, y]) => { for (let r = 0; r < 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const X = Math.floor(x) + dx, Y = Math.floor(y) + dy, i = Y*d.W + X; if (X >= 0 && Y >= 0 && X < d.W && Y < d.H && d.tiles[i] === 1 && !d.block[i]) return [X + .5, Y + .5]; } return null; };
    const lodge = Rm.lodge && Rm.lodge.state === 'built' ? [Rm.lodge.x + Rm.lodge.w + 2, Rm.lodge.y + Rm.lodge.h/2] : null, ward = Rm.ward ? [gx, WARD_GATE.y + 1] : null, wall = WALL_RING.y + WALL_RING.h;
    const r = [[gate, [gx, sy], [wx, sy], [wx, nx], [(wx + ex)/2, nx], [ex, nx], [fx, nx], [fx, sy], [ex, sy], [gx, sy]],
      [gate, [gx, sy], [ex, sy], [ex, qy], [(wx + ex)/2, qy], [wx, qy], [wx, nx], [ex, nx], [ex, qy], [gx, qy], [gx, sy]],
      [gate, [gx, wall + 3], ...(ward ? [ward, [MX.x(MUSTER.x + MUSTER.w/2), MUSTER.y + MUSTER.h/2], ward] : []), [gx, wall + 3], gate, [gx, sy], [fx, sy], ...(lodge ? [lodge] : []), [fx, (nx + sy)/2], [fx, sy], [gx, sy]]].map(L => L.map(snap).filter(Boolean));
    // a round keeps to the ways (15 Dec, the owner: guards "cutting across the grass to get down below"): a corner on the
    // grass moved onto a lane, road or walk within three steps, else left out of the round (the walk between corners is
    // costed off the grass by route's ROUTE.ground)
    for (let k = 0; k < r.length; k++) r[k] = this.onWays(r[k]);
    this._rounds = {L: this.L, r}; return r; }
  /* a guard's job: on shift a round from the gate and back, a pause at each corner looking about; the watch handed over at
     the gate as the shifts turn; under a roof in hard rain; at the gate with the wardens while raiders are about (the raid
     itself is the sim's, its fighters the sim's: the guards hold the gate and never join the raid's fight); off shift the
     Quarter's day as anyone's, asleep by day after a night's watch */
  /* the Steward's desk hours in the Counting House: the morning and the afternoon, out to his meals and the hall between */
  deskHours(){ const h = this.hourF || 0; return (h >= 8 && h < 12) || (h >= 13.5 && h < 18); }
  /* the Counting House's door post: beside its door outside, under the eave (RAID-HALL) */
  postOf(st){ return st.post === 'vault' ? this.vaultPost() : st.post === 'ward' ? this.wardPost(st) : st.post === 'trophy' ? this.trophyPost(st) : this.countPost(); }
  /* the trophy hall's door posts (11 Dec): either side of its doorway on the lane, the cells sim/hallgrid.js keeps clear */
  trophyPost(st){ const B = (this.L.bld || []).find(b => b.id === 'trophy'), D = B && B.state === 'built' ? (B.doors || []).filter(q => q[3] === 1) : []; if (!D.length) return null;
    const x0 = Math.min(...D.map(q => q[0])), x1 = Math.max(...D.map(q => q[0])); return [(st && st.slot ? x1 + 1 : x0 - 1) + .5, D[0][1] + 1.5]; }
  /* the trophy hall's round: before its door, along its front to either corner and up its east side, every point walkable */
  trophyRound(){ const B = (this.L.bld || []).find(b => b.id === 'trophy'), P = this.trophyPost({slot: 0}); if (!B || !P) return null; const y = B.y + B.h + 1.5, cx = P[0] + 1.5;
    const pts = [[cx, y + 1], [B.x + .5, y], [B.x + B.w + .5, y], [B.x + B.w + .5, B.y + .5], [B.x + B.w + .5, y], [cx, y + 1]].filter(([px, py]) => this.walkable(Math.floor(px), Math.floor(py)));
    return pts.length >= 3 ? pts : null; }
  /* a gate warden's post (iq-m5-380): each their own side of the gateway on its front row, clear of the timber arch's posts so never drawn behind one */
  gatePost(w){ const R = this.L.rooms.gate, d = this.L.d, two = w.staff.id === 's_ward2'; for (let dy = 3; dy >= 2; dy--) for (let i = 0; i < 3; i++){ const x = two ? R.x + R.w - 2 - i : R.x + 1 + i, y = R.y + dy, k = y*d.W + x; if (d.tiles[k] === 1 && !d.block[k]) return [x + .5, y + .5]; } return this.spot('gate'); }
  wardPost(st){ const R = this.L.rooms.ward; return R ? [R.x + 1.5, WARD_GATE.y + (st && st.slot ? WARD_GATE.h - .5 : .5)] : null; }      /* (iq-m5-379: a cell in from the gate's footprint, so he draws in front of its pier, not behind it) */
  countPost(){ const B = (this.L.bld || []).find(b => b.id === 'counting'); if (!B || !B.doors.length) return null; const [x, y, sx] = B.doors[B.doors.length - 1]; return [x + sx + .5, y + 1.5]; }
  /* a door guard's job: on the door through their watch; the relief sets out half an hour before it turns; the one on the
     door stays past the turn until the relief is beside them, so the door is never left; asleep by day after a night's
     watch; off the door, the Quarter's day as anyone's */
  /* the treasure room's door post: inside the great hall beside the door through its back wall, facing out into the hall */
  vaultPost(){ const G = (this.L.bld || []).find(b => b.id === 'great'), D = G && (G.doors || []).filter(q => q[3] === -1); if (!D || !D.length) return null;
    const d = this.L.d, W = d.W, k = d.props.length + ':' + (this.objs || []).length + ':' + (this.r3 || []).length; if (this._vp && this._vp.L === this.L && this._vp.k === k) return this._vp.P;
    const taken = new Set(d.props.map(p => Math.floor(p.y)*W + Math.floor(p.x))); for (const o of (this.objs || []).concat(this.r3 || [])) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) taken.add(y*W + x);
    const x0 = Math.min(...D.map(q => q[0])), x1 = Math.max(...D.map(q => q[0])), y = D[0][1] + 1;      // beside the doorway, clear of its braziers and the hall's pieces
    const ok = ([cx, cy]) => d.tiles[cy*W + cx] === 1 && !d.block[cy*W + cx] && !taken.has(cy*W + cx);
    const hid = ([cx, cy]) => { for (let a = 1; a <= 8; a++) for (let b = -1; b <= 1; b++){ if ((a + b) % 2) continue; const i = (cy + (a - b)/2)*W + cx + (a + b)/2; if (taken.has(i) || d.block[i]) return 9 - a; } return 0; };      /* how near something stands drawn over him on the screen (a brazier or a tall column hid him, iq-m5-354) */
    const C = [[x1 + 1, y], [x0 - 1, y], [x1 + 2, y], [x0 - 2, y], [x1 + 1, y + 1], [x0 - 1, y + 1], [x1 + 3, y], [x0 - 3, y], [x1 + 2, y + 1], [x0 - 2, y + 1]].filter(ok), c = C.reduce((m, q) => !m || hid(q) < hid(m) ? q : m, null) || [x1 + 1, y];
    const P = [c[0] + .5, c[1] + .5]; this._vp = {L: this.L, k, P}; return P; }
  /* someone else of the watch on the treasure room's door (heroOnly: a hero on guard duty) */
  atVaultDoor(w, heroOnly){ const P = this.vaultPost(); return !!P && [...this.walkers.values()].some(o => o !== w && o.job && o.job.vdoor && (!heroOnly || !o.staff) && Math.hypot(o.x - P[0], o.y - P[1]) < 1.2); }
  /* a guard standing a door: the Counting House's under its eave, the treasure room's in the great hall, a held line's idle */
  /* a stand of the walk's own stone under a fixed door post (15 Dec, the owner on guards on the grass): the Counting House's
     guard and the Master Emeritus's door warden stood their whole watch on the turf beside the door's walk; their cell
     and the cells back to the walk (at most three, in a short spur off it, as the lanes run) laid in that walk's stone,
     so the post stands on paving without anyone standing in the walk itself */
  stands(){ const d = this.L.d; if (!d.fk) return; const W = d.W, GR = 4, open = i => d.tiles[i] === 1 && !d.block[i];
    for (const P of [this.countPost(), this.doorPost()]){ if (!P) continue; const X = Math.floor(P[0]), Y = Math.floor(P[1]), i0 = Y*W + X; if (!open(i0) || d.fk[i0] !== GR) continue;
      let best = null; for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) for (let n = 1; n <= 3; n++){ const x = X + dx*n, y = Y + dy*n, i = y*W + x; if (x < 0 || y < 0 || x >= W || y >= d.H || !open(i)) break;
        if (d.fk[i] !== GR){ if (!best || n < best.n) best = {n, dx, dy, k: d.fk[i]}; break; } }
      if (!best) continue; for (let n = 0; n < best.n; n++) d.fk[(Y + best.dy*n)*W + X + best.dx*n] = best.k; } }
  doorStand(P, post, o){ const vault = post === 'vault', wet = !vault && this.sky && this.sky.shelter, night = this.hour < 6 || this.hour >= 20;
    return {spot: {at: P.slice(), face: vault || post === 'trophy' ? {x: P[0], y: P[1] + 2} : {x: P[0] + (post === 'ward' ? -2 : 2), y: P[1]}}, act: 'stand', pose: 'look', dur: o && o.hero ? 20 : 6, phase: 'work', door: true, vdoor: vault, wet,
      words: vault ? (night ? 'On the night watch outside the treasure room\'s door, a hand on the haft.' : 'On guard outside the treasure room\'s door, facing out into the great hall.')
        : post === 'ward' ? (night ? 'On the night watch at the Garrison Ward\'s gate, the braziers lit.' : 'On guard at the Garrison Ward\'s gate, watching the lane.')
        : post === 'trophy' ? (night ? 'On the night watch at the trophy hall\'s iron door, the braziers lit.' : 'On guard at the trophy hall\'s iron door in full plate, watching the lane.')
        : wet ? 'On guard at the Counting House door through the rain, cloaked and hooded under the eave.' : night ? 'On the night watch at the Counting House door, the lamp lit over it.' : 'On guard at the Counting House door.'}; }
  doorJob(g, w){ const st = w.staff, hf = this.hourF || 0, vault = st.post === 'vault', P = this.postOf(st); if (!P) return null;
    const inS = h => st.shift === 'night' ? (h >= 18 || h < 6) : (h >= 6 && h < 18);
    if (vault && this.atVaultDoor(w, true)) return null;      // (a hero on guard duty has the door)
    const on = inS(hf) || inS((hf + .5) % 24);
    const mate = [...this.walkers.values()].find(o => o !== w && o.staff && o.staff.act === 'doorguard' && (o.staff.post || '') === (st.post || '') && !o.staff.slot === !st.slot), posted = mate && Math.hypot(mate.x - P[0], mate.y - P[1]) < 1.2;
    const J = this.doorStand(P, st.post || 'counting');
    if (on) return J;
    if (!posted && Math.hypot(w.x - P[0], w.y - P[1]) < 2.5){ J.handover = true; J.words = vault ? 'Holding the treasure room\'s door until the relief comes.' : st.post === 'ward' ? 'Holding the ward\'s gate until the relief comes.' : st.post === 'trophy' ? 'Holding the trophy hall\'s door until the relief comes.' : 'Holding the Counting House door until the relief comes.'; return J; }
    if (st.shift === 'night' && hf >= 8 && hf < 16){ const sj = this.sleepJob(g, w, null); sj.dur = Math.max(10, (16 - hf)*DAY/24/1.5); return sj; }
    return null; }
  /* the ward's soldiers off duty (iq-m5-378): asleep at night, the mess at mealtimes, else by a hash of who, the day and the
     hour: drill, kit, dice, a chat, a bench, a pipe; never standing blank */
  soldierJob(g, w, hr){ const day = Math.floor((g.clock || 0)/DAY), k = hsh(hsh(w.staff.id.length*31 + w.staff.id.charCodeAt(w.staff.id.length - 1), day), hr) % 6;
    const own = ownHour(w.staff.id), hf = this.hourF; if (hf >= 22.4 + QDAY.late*.6*own || hf < 6 + QDAY.rise*.6*own){      /* (iq-m5-380: a bed in the ward's own lodgings, else a bedroll by the muster field; never out through the gate) */
      const up = ((6 + QDAY.rise*.6*ownHour(w.staff.id) - this.hourF + 24) % 24)*DAY/24/1.5, till = J => { J.dur = Math.max(10, up); return J; };      /* (up again in the morning, each at their own hour: slept on for days before iq-m5-435) */
      if (this.ownBeds(g).of.has(w.staff.id)) return till(this.sleepJob(g, w, null));
      const R0 = this.ringOf([qmx(this.L.d).x(MUSTER.x + MUSTER.w/2), MUSTER.y + MUSTER.h/2], 1.4, 4, this.spotsTaken(w)); if (R0.length) return till({spot: {at: this.nearOf(R0, w)}, act: 'sleep', ground: true, words: 'Asleep by the muster field, rolled in a blanket.'});
      return till(this.sleepJob(g, w, null)); }
    /* (437) their meals at their own hours, as the heroes' drift in; and one in three days a late bowl, just off watch */
    for (const [t, tag, len] of [[7, 'breakfast', .8], [12.3, 'lunch', .9], [18.5, 'dinner', .9], [20.6, 'late', .6]]){ const a = t + own*.45; if (this.hourF < a || this.hourF >= a + len || tag === 'late' && hsh(w.staff.id.charCodeAt(w.staff.id.length - 1), day) > 340) continue;
      const mj = this.messMeal(w, tag, tag === 'late' ? 'A late bowl from the pot, just off watch.' : 'At a meal in the mess hall with the rest off watch.'); if (mj) return Object.assign(mj, {phase: 'meal', dur: mj.act === 'sit' ? Math.max(10, (a + len - this.hourF)*DAY/24/1.5) : mj.dur}); }
    const at = [DRILL.x + .5 + Math.random()*(DRILL.w - 1), DRILL.y + .5 + Math.random()*(DRILL.h - 1)];
    if (k === 0) return {spot: {at}, act: 'spar', dur: 8 + Math.random()*6, words: 'Drilling on the drill ground, blade against blade.'};
    if (k === 1 || k === 2 && Math.random() < .4){ const uj = Math.random() < .6 && this.useJob(w, '*', ['ward']); if (uj) return Object.assign(uj, {phase: 'free'}); }      /* (off duty at the ward's own things: the kit rack, the mess hatch, a wash, the dice barrel, 15 Dec) */
    if (k === 1) return {room: 'muster', act: 'stand', pose: Math.random() < .5 ? 'grind' : 'mend', dur: 10, phase: 'free', words: 'Sharpening and mending kit by the muster field.'};
    if (k === 2){ const sj = this.seatJob(w, 'mess', 18); if (sj) return Object.assign(sj, {phase: 'free', words: 'A throw of the dice in the mess.'}); }
    if (k === 3) return {room: 'muster', act: 'chat', pose: 'talk', dur: 10, phase: 'free', words: 'A word with the others off watch.'};
    if (k === 4){ const sj = this.seatJob(w, 'ward', 15); if (sj) return Object.assign(sj, {phase: 'free', words: 'Resting on a bench, off watch.'}); }
    return {room: 'ward', act: 'pipe', pose: 'pipe', dur: 10, phase: 'free', words: 'A pipe in the ward, between watches.'}; }
  patrolJob(g, w, hr){ const st = w.staff, R = this.L.rooms, RD = (g.realm || {}).raids || {}, day = hr >= 6 && hr < 18, on = st.shift === 'night' ? !day : day;
    if (RD.live || (RD.plan && (RD.plan.at - (g.clock || 0)) < DAY/8)) return st.ward != null && R.mess && R.mess.tier > 0 ? {room: 'mess', act: 'stand', pose: 'look', dur: 20, phase: 'work', words: 'Holding the ward while raiders are about.'}      /* (their own ground: never sent running past raiders to it) */ : {room: 'gate', act: 'stand', pose: 'look', dur: 20, phase: 'work', words: 'Holding the gate with the wardens while raiders are about.'};
    if (st.trophy != null && on){ const TR = this.trophyRound(); if (TR){      /* (11 Dec) a round of the trophy hall's front; in a raid or the rain, the door held with the two on it */
      if (RD.live || (this.sky && this.sky.shelter)) return {spot: {at: TR[0].slice(), face: {x: TR[0][0], y: TR[0][1] + 2}}, act: 'stand', pose: 'look', dur: 20, phase: 'work', wet: !RD.live, words: RD.live ? 'Holding the trophy hall\'s door while raiders are about.' : 'On watch before the trophy hall\'s door through the rain.'};
      const pts = this.onWays(TR.slice(1).concat([TR[0]])).map(q => q.slice()); return {spot: {at: pts.shift()}, chain: pts, act: 'stand', pose: 'look', dur: 1.2 + Math.random()*2, phase: 'work', patrol: true, words: 'On a round of the trophy hall, in full plate, a halberd on the shoulder.'}; } }
    if ((hr === 6 || hr === 18) && this.hourF % 1 < .4) return {room: 'gate', act: 'stand', pose: 'look', dur: 12, phase: 'work', handover: true, words: 'Handing over the watch at the gate.'};
    if (!on){ if (st.shift === 'night' && hr >= 8 && hr < 16){ const sj = this.sleepJob(g, w, null); sj.dur = Math.max(10, (16 - this.hourF)*DAY/24/1.5); return sj; }
      if (day && Math.random() < .75){ const lj = this.lodgeRest(w); if (lj) return lj; }      /* (12 Dec, the user: "a small proper sitting area for guards that are not on shift but resting": off shift by day mostly in the lodge's corner) */      /* (off shift by day at their ease in the lodge; never to bed there: the barracks at night, iq-m5-370) */
      return null; }      /* (asleep after the night's watch until mid-afternoon) */
    if (this.sky && this.sky.shelter && R.gate) return {room: 'gate', act: 'stand', pose: 'look', dur: 25, phase: 'work', wet: true, words: 'On watch at the gate while the rain pours, hood up, the round put off till it eases.'};      /* (the watch kept at its post, never under a roof away from it: the user, 28 Nov) */
    if (st.ward != null){ const M = MUSTER, pts = this.onWays([[M.x - .5, M.y - .5], [M.x + M.w + .5, M.y - .5], [M.x + M.w + .5, M.y + M.h + .5], [M.x - .5, M.y + M.h + .5], [DRILL.x + 1.5, DRILL.y + 1.5]]).map(q => q.slice());
      return {spot: {at: pts.shift()}, chain: pts, act: 'stand', pose: 'look', dur: 1.2 + Math.random()*2, phase: 'work', patrol: true, words: 'On a round of the Garrison Ward, inside its wall.'}; }      // (iq-m5-378)
    const L = this.rounds()[Math.min(st.round || 0, 2)] || []; if (L.length < 3) return {room: 'gate', act: 'stand', pose: 'look', dur: 15, phase: 'work', words: 'Keeping the gate.'};
    const pts = L.map(q => q.slice()); return {spot: {at: pts.shift()}, chain: pts, act: 'stand', pose: 'look', dur: 1.2 + Math.random()*2.2, phase: 'work', patrol: true, words: 'On a round of the compound, looking about at every corner.'}; }
  /* a guard off watch in the gate lodge (12 Dec): sat by the fire or at the dice, or putting an edge on a blade at the
     whetstone and seeing to their kit at the armaments wall. A job, or null when the lodge is not up */
  lodgeRest(w){ const R = this.L.rooms.gatelodge; if (!R || R.state !== 'built') return null; const u = Math.random();
    if (u < .25){ const uj = this.useJob(w, 'hero', ['gatelodge'], ['grindstone', 'weaponrack', 'shieldrack', 'armourstand']);
      if (uj) return Object.assign(uj, {phase: 'free', words: uj.spot.type === 'grindstone' ? 'Off watch, putting an edge on a blade at the lodge\'s whetstone.' : 'Off watch, seeing to their kit at the lodge\'s armaments wall.'}); }
    if (u < .55){ const dj = this.seatIn(w, ['gatelodge'], {table: true, pose: 'cardsit'}); if (dj) return Object.assign(dj, {phase: 'free', dur: 20 + Math.random()*20, words: 'Off watch at dice in the gate lodge.'}); }
    const sj = this.seatJob(w, 'gatelodge', 25 + Math.random()*20); if (sj) return Object.assign(sj, {phase: 'free', words: 'Off watch, resting by the gate lodge\'s fire.'});
    return {room: 'gatelodge', act: 'stand', pose: 'warm', dur: 25, phase: 'free', words: 'Off watch in the gate lodge, by the fire.'}; }
  /* a guard's greeting to whoever they pass, and now and then a word answered (the talk bank's patrol situations) */
  guardTalk(g, dt){ const G = [...this.walkers.values()].filter(w => w.staff && w.staff.act === 'patrol' && w.job && (w.job.patrol || w.job.handover) && !w.upstairs);
    this.greeted = this.greeted || new Map(); this.guardSaid = this.guardSaid || [];
    for (const w of G){ if ((w.gT = (w.gT || 0) - dt) > 0) continue; w.gT = .6;
      if (this.sky && this.sky.shelter && w.job.patrol){ w.job.dur = 0; w.job.chain = null; w.job.patrol = false; if (w.path) w.path.length = 0; continue; }  /* a downpour come on: the round broken off for a roof */
      if (this.bubbles.some(b => b.id === w.id)) continue;
      for (const o of this.walkers.values()){ if (o === w || o.animal || o.upstairs || o.downed || (o.job && /^(sleep|loft|ownroom)$/.test(o.job.act))) continue; if (Math.hypot(o.x - w.x, o.y - w.y) > 1.8 || !los(this.L.d, w.x, w.y, o.x, o.y)) continue;      /* (awake, and no wall between, iq-m5-431) */
        const k = w.id + '|' + o.id, last = this.greeted.get(k); if (last != null && this.clock - last < 90) continue; this.greeted.set(k, this.clock);
        const guard = o.staff && o.staff.act === 'patrol', kind = guard && w.job.handover ? 'hand' : Math.random() < .3 ? 'gex' : 'greet', seen = t => this.guardSaid.includes(t), L = guardWord(g, kind, null, seen) || guardWord(g, 'greet', null, seen);
        if (!L) break; this.guardSaid.push(L.text); if (this.guardSaid.length > 24) this.guardSaid.shift(); this.guardCount = (this.guardCount || 0) + 1;
        w.facing = (o.x - w.x - (o.y - w.y)) > 0 ? 1 : -1; this.bubbles.push({id: w.id, text: L.text, t: 0});
        if (L.reply && !this.bubbles.some(b => b.id === o.id)){ o.facing = -w.facing; this.bubbles.push({id: o.id, text: L.reply, t: -(1.2 + L.text.length*.035)}); }
        break; } } }
  spot(room){
    const r = this.L.rooms[room] || this.L.rooms.great, d = this.L.d;
    for (let n = 0; n < 40; n++){ const x = r.x + Math.floor(Math.random()*r.w), y = r.y + Math.floor(Math.random()*r.h); if (d.tiles[y*d.W + x] === 1 && !d.block[y*d.W + x]) return [x + .5, y + .5]; }
    return [r.x + 1.5, r.y + 1.5];
  }
  /* a path, taking the treasure room's stairs between the hall and the vault level when needed */
  /* (ROUTE: the Quarter's search may look further than a dungeon's 6000 cells: the Quarter's grounds are
     wide (iq-m5-321; carried east in iq-m5-336j), and the long ways round them search past a dungeon's limit) */
  route(w, tx, ty){
    /* through the ward's gate by its middle, never the cell a guard stands on (iq-m5-435: everyone's way in ran into the
       man on the gate's near side, and thirty on their way to bed stood behind him) */
    const d = this.L.d, P = d.raid, g0 = this.wardPost(), gy = WARD_GATE.y, ROUTE = !g0 ? ROUTE0 : this._rt && this._rt.L === this.L ? this._rt : (this._rt = Object.assign({L: this.L, cost: (x, y) => (x === Math.floor(g0[0]) && (y === gy || y === gy + WARD_GATE.h - 1) ? 6 : 0)}, ROUTE0)), z = w.x >= P.zoneX ? 1 : 0, zt = tx >= P.zoneX ? 1 : 0;
    if (z === zt) return findPath(d, w.x, w.y, tx, ty, ROUTE) || null;
    const [sx, sy] = z ? P.landing : P.stairsUp; const p = findPath(d, w.x, w.y, sx + .5, sy + .5, ROUTE) || [];
    p.push(['stairs', z]); return p;
  }
  /* the open floor beside one stood in something solid (15 Dec): the nearest point of an open cell touching theirs, so the
     step out never crosses another solid cell (a scatter of points a pace off could lie through the lodge's front wall) */
  openFrom(w){ const d = this.L.d, X = Math.floor(w.x), Y = Math.floor(w.y), W = d.W; if (!d.block || !d.block[Y*W + X]) return null;
    let best = null, bd = 9; for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]){ const x = X + dx, y = Y + dy, i = y*W + x;
      if (x < 0 || y < 0 || x >= W || y >= d.H || d.tiles[i] !== 1 || d.block[i]) continue; const cx = Math.max(x + .05, Math.min(x + .95, w.x)), cy = Math.max(y + .05, Math.min(y + .95, w.y)), k = Math.hypot(cx - w.x, cy - w.y);
      if (k < bd){ bd = k; best = [cx, cy]; } }
    return best; }
  /* the Guild Quarter's buildings, walls down (iq-m5-055, the user: "for guild estate, the buildings should always be
     down unless I zoom out to admire"): at the usual zoom every building is cut away like a doll's house (its walls cut
     low with a capstone, view/world.js cutWall: d.cut marks their cells), its rooms, furniture and people seen; zoomed
     out past WHOLE_Z they stand whole, roof and all, in grey stone and slate (view/buildart.js, the guild's own style),
     easing in and out. The guild's own houses are always open (29 Oct); a room's sheet keeps its own building cut away
     even when zoomed out. The great hall's ruin and the old foundations have no roof to lift, nor a lodging's plot not yet begun (iq-m5-334: an
     unbuilt plot stood as a finished building when zoomed out) */
  closeUp(){ const L = this.L, d = L.d, P = {id: 'hall', kind: 'guild', banner: this.g ? guildCols(this.g) : null, arms: this.g ? heraldryOf(this.g) : null, country: this.g ? seatCountry(this.g) || null : null};      // (and its banner's design, iq-m5-066e)      // (the guild's colours on its banners, sim/livery.js)
    const SITES = this.sites = this.g ? sitesOf(this.g, L.rooms) : [], SITE = this.site = SITES.find(s => !s.wing && !s.memorial) || null, siteFor = id => SITES.find(s => s.room === id);      // the rooms, wings and the memorial being worked on and their stages (iq-m5-198, view/buildsite.js)
    this.closed = (L.bld || []).filter(b => b.state === 'built' || b.state === 'raising').map(b => { const sb = {svc: b.svc, x: b.x, y: b.y, w: b.w, h: b.h, doors: b.doors, tier: Math.max(1, b.tier || 1)}; if (b.state === 'raising'){ sb.raising = .5; sb.stage = (siteFor(b.id) || {stage: 2}).stage; } else if (SITE && SITE.retier && SITE.room === b.id) sb.retier = SITE.stage; if (b.cond) sb.cond = b.cond; { const ws = this.g ? wreckStage(this.g, b.id) : 0; if (ws === 1) sb.cond = 'worn'; else if (ws > 1 && !sb.retier && b.state === 'built') sb.retier = ws === 2 ? 2 : 4; }      /* (wrecked by monsters: battered, then the masons' scaffold up a face) */ if (b.id === 'great' && this.g){ const n = spireMark(this.g); if (n) sb.spire = n; }      /* (the great hall's spire grows with the guild's Spire record, R10 U8) */
      return {id: b.id, x: b.x, y: b.y, w: b.w, h: b.h, spec: makeSpec(sb, P), key: guildKey(sb, P), openK: 0, hidden: false, room: b.room}; });
    this.owner = new Int16Array(d.W*d.H).fill(-1); d.hide = new Uint8Array(d.W*d.H); d.cut = new Uint8Array(d.W*d.H);
    this.closed.forEach((b, i) => { for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ this.owner[y*d.W + x] = i; d.cut[y*d.W + x] = 1; } });
    /* the sky over the Quarter (iq-m5-094, the realism audit: "rain and puddles still inside walls-down interiors and the
       hall's cut rooms"): open to the sky everywhere but the guild's roofed buildings (their walls and floors, whatever
       the floor is laid with: the forge's and the stables' sand had counted as out of doors) and the vault level below;
       a building still in scaffolding and the old foundations stand open to the rain */
    d.sky = new Uint8Array(d.W*d.H).fill(1); const zx = d.raid && d.raid.zoneX != null ? d.raid.zoneX : d.W;
    for (let y = 0; y < d.H; y++) d.sky.fill(0, y*d.W + Math.max(0, Math.min(d.W, zx)), (y + 1)*d.W);
    for (const b of L.bld || []) if (b.state === 'built') for (let y = b.y; y < b.y + b.h; y++) d.sky.fill(0, y*d.W + b.x, y*d.W + b.x + b.w);
    for (const b of this.closed) b.openK = this.whole ? 0 : 1;      // as the zoom stands (no fade on a rebuild)
    /* only the front walls lowered (iq-m5-073, the user, 2 Nov: "for rooms i feel only the front wall should be lowered,
       and the back 2 walls be opaque ... so we can have nice wall decorations"): every guild building's two back walls
       (its north and west, the ones the eye looks at across the room) stand full height, opaque, dressed with the room's
       wall pieces (view/walldeco.js, hung by sim/hallgrid.js); its south and east walls stay cut low (view/world.js);
       zoomed out past WHOLE_Z the building stands whole as before. A back wall that hides someone goes faint */
    d.back = new Uint8Array(d.W*d.H);
    for (const b of this.closed){ for (let x = b.x; x < b.x + b.w; x++) if (d.tiles[b.y*d.W + x] === 0) d.back[b.y*d.W + x] = 1; for (let y = b.y; y < b.y + b.h; y++) if (d.tiles[y*d.W + b.x] === 0) d.back[y*d.W + b.x] = 1; }
    setArms(this.g ? heraldryOf(this.g) : null, this.g ? guildCols(this.g) : null);
    /* the old seat in ruins (depth everywhere, 30 Oct): the great hall's one standing corner reads as a tall broken wall,
       to the eaves at the corner and falling away along each side (view/world.js draws d.stand's walls tall, each its
       height in px, and lays their shadow on the ground) */
    d.stand = null; const G = L.rooms && L.rooms.great;
    if (G && G.state === 'ruin' && G.foot && d.wk){ const f = G.foot; d.stand = new Map();
      for (let y = f.y; y < f.y + f.h; y++) for (let x = f.x; x < f.x + f.w; x++){ const i = y*d.W + x; if (d.wk[i] !== 2 || d.tiles[i] !== 0) continue;
        const run = x - f.x + y - f.y, jag = ((x*7 + y*13) % 3)*3; d.stand.set(i, Math.max(14, Math.min(44, 44 - Math.max(0, run - 3)*5) - (run > 3 ? jag : 0))); } }
    /* a room being raised (iq-m5-198): its footings two courses high, then its walls rising course by course, their tops
       ragged, the front walls kept under the usual cut so the work inside is seen; from the third stage it stands as built */
    for (const S of SITES){ if (S.retier || S.memorial || S.stage > 2) continue; const RB = (L.bld || []).find(b => b.id === S.room && b.state === 'raising'); if (!RB) continue;
      const m = siteWalls(RB, S.stage, d); if (!m.size) continue; d.stand = d.stand || new Map();
      for (const [i, hgt] of m){ const x = i % d.W, y = (i / d.W) | 0, front = y === RB.y + RB.h - 1 || x === RB.x + RB.w - 1; d.stand.set(i, front ? Math.min(hgt, S.stage === 1 ? hgt : 12) : hgt); d.back[i] = 0; } } }
  /* walls down at the usual zoom; zoomed out past WHOLE_Z (with a little give, so a pinch resting near it never flickers)
     every building eases up whole, and eases down again when zoomed back in (main.js sets this.zoom) */
  openStep(dt){ if (!this.closed) return; const z = this.zoom || 1;
    if (z < WHOLE_Z - .02) this.whole = true; else if (z > WHOLE_Z + .02) this.whole = false;
    for (const b of this.closed){ const want = !this.whole || this.peekId === b.id; b.openK = Math.max(0, Math.min(1, b.openK + (want ? 2.4 : -2.4)*dt)); } }
  /* is w inside a building shown shut (and so not seen)? */
  inside(w){ const d = this.L.d, x = Math.floor(w.x), y = Math.floor(w.y); if (!this.owner || x < 0 || y < 0 || x >= d.W || y >= d.H) return false; const i = this.owner[y*d.W + x]; return i >= 0 && this.closed[i].hidden; }
  /* the Quarter laid out afresh (the works a stage on, a new season, the livery): whoever's place still stands stays at what
     they are at or keeps walking there, and only those whose place changed look for something else (iq-m5-435; before it
     every person in the Quarter dropped what they were doing at once, sleepers and all, and the view jumped back to the
     great hall). On another grid (more grounds, the new seat) nobody's place is where it was, and all begin afresh */
  keepOn(was){ const o = was && was.d, d = this.L.d, W = d.W, G = was && was.rooms.great, G1 = this.L.rooms.great;
    const same = !!(o && o.W === W && o.H === d.H && G && G.x === G1.x && G.y + G.h === G1.y + G1.h), bk = (q, k) => (q.tiles[k] === 1 ? 1 : 0) + (q.block[k] ? 2 : 0), as = at => { const k = Math.floor(at[1])*W + Math.floor(at[0]); return bk(o, k) === bk(d, k); };
    const key = q => String(q.at) + (q.bed ? 'u' : ''), S = new Map(), U = new Set(), Z = new Map(); if (same){ for (const l of Object.values(this.S)) if (Array.isArray(l)) for (const q of l) if (q && Array.isArray(q.at)) S.set(key(q), q); for (const u of this.U) for (const q of u.S) U.add(u.type + q.at.join()); for (const q of this.seats ? this.seats.spots : []) Z.set(q.type + q.sx + ',' + q.sy, q); }
    for (const w of this.walkers.values()){ w.noBed = null; if (same && w.leave) continue;      /* (on their way in or out: they walk on) */ const J = w.job, s0 = w.seated || w.seatGo, s1 = s0 && Z.get(s0.type + s0.sx + ',' + s0.sy), at = J && (J.spot ? J.spot.at : J.go), up = w.upstairs || w.onLoft || w.loftMove;
      let on = same && !!J && !!at && at.length > 1 && as(at) && as([w.x, w.y]) && J.act !== 'build' && (!J.room || !!this.L.rooms[J.room]) && (!s0 || !!s1 && this.seats.claim(s1, w.id)) && (!J.spot || J.act !== 'use' || U.has(J.spot.type + J.spot.at.join())) && (J.act !== 'sleep' || J.ground || S.has(key(J.spot))) && (!up || !!(this.QS.loft || J.act === 'ownroom'));
      if (on && s1){ if (w.seated) w.seated = s1; else w.seatGo = s1; if (J.seat) J.seat = s1; }
      if (on && J.spot && S.has(key(J.spot))) J.spot = S.get(key(J.spot));
      if (on && w.path && w.path.some(q => q[0] !== 'stairs' && !as(q))){ w.path = this.route(w, at[0], at[1]); on = !!w.path; }      // (a wall or a fence gone up across the way: round it)
      if (on) continue;
      if (w.upstairs && w.upAt){ w.x = w.px = w.upAt[0]; w.y = w.py = w.upAt[1]; } w.upstairs = false; w.upAt = null; w.onLoft = false; w.loftMove = null; w.lift = 0;
      if (this.seats) this.seats.free(w.id); unseat(w, null); w.path = null; w.wait = 0; w.job = null; }
    if (!same) this.cam = null; }
  /* bring the map in line with the guild: rebuild when rooms, the rank or the project change; a walker for everyone home */
  sync(g, away){
    this.g = g;
    // back after time away with the hours gone by unseen (iq-m5-435): a first look again, everyone where their own day has
    // them now, never the whole guild setting off at once from where it stood hours ago
    { const c = g.clock || 0, on = this.L && this.settled && !this.sg && this.seenC != null && Math.abs(c - this.seenC) > DAY/12; this.seenC = c;
      if (on){ if (this.seats) for (const w of this.walkers.values()) this.seats.free(w.id); this.walkers.clear(); this.settled = false; } }
    this.tidy = hhFx(g).tidy;      // the household's gardeners keep the grounds tidy (sim/household.js)
    this.cabN = Math.min(12, shelf(g).length);      // the curios on the cabinet's shelves: the hall is dressed again as they come
    const AF = ((g.realm && g.realm.raids) || {}).after, afterOn = !!(AF && (g.clock || 0) < AF.until), fortT = ((g.realm && g.realm.war) || {}).fort || 0;      // (the walls raised and a raid's damage redress the Quarter, iq-m5-276)
    const key = JSON.stringify([seatCountry(g), mountHome(g), fortT, afterOn, biersOf(g).length, wreckMark(g), g.rooms, g.project && g.project.room, sitesOf(g, null).map(q => q.room + q.stage).join(), g.realm && g.realm.rank, Math.round(this.tidy*4), this.cabN, wingsKey(g), memorialState(g), rootsMark(g), spireMark(g), liveryKey(g), SEASON.month | 0, vaultKey(g)]);      // (the Treasury's wings, the memorial and the livery redress it)
    // a room's finishing touches past tier V (iq-m5-341): a new piece up re-hangs the back walls only
    { const fk = finishKey(g); if (fk !== this.finK){ this.finK = fk; setFinishes(Object.fromEntries(FINISH_ROOMS.map(r => [r, finishesOf(g, r)]))); if (key === this.key && this.L) this.rehang(); } }
    // the Hall of Fame's honours (iq-m5-191): a new honour re-hangs the back walls only, so nobody's day is reset
    { const fk = fameKey(g); if (fk !== this.fameK){ this.fameK = fk; setFameWall(wallOf(g)); if (key === this.key && this.L) this.rehang(); } }
    // the banners taken in raids (iq-m5-276, addition 27): a new one hung, or one a rival won back taken down, re-hangs the walls only
    { const TB = (((g.realm && g.realm.war) || {}).banners || []).concat(bannersSeen(g).map(b => ({by: 'tourney' + b.day, cols: ['#b8862a', '#f2e6b8'], charge: 'none'}))), tk = TB.map(b => b.by).join();      /* (the Guild Tourney's banners hang beside those taken in raids, iq-m5-344) */ if (tk !== this.takenK){ this.takenK = tk; setTaken(TB.slice(-4)); setTakenWall(Math.min(4, TB.length)); if (key === this.key && this.L) this.rehang(); } }
    // Ascension's own (R9): each Ascended hero's banner in the great hall from VII, their likeness in the hall of heroes from X
    { const H = Object.entries(g.heroes || {}).map(([n, h]) => [n, h, (h.asc && h.asc.rank) || 0]).filter(x => x[2] >= 7).sort((a, b) => b[2] - a[2] || (a[0] < b[0] ? -1 : 1));
      const B = H.slice(0, 2), X = H.filter(x => x[2] >= 10).slice(0, 2), ak = B.concat(X).map(x => x[0] + x[2] + (x[1].sub || '')).join();
      if (ak !== this.ascK){ this.ascK = ak; setAscWall(B.concat(X).map(([n, h, r]) => ascLook(n, h, r))); setAscHang(B.length, X.length); if (key === this.key && this.L) this.rehang(); } }
    // after a raid on the hall (iq-m5-276, addition 31): the damage seen until it is mended, with the masons at the gate and the household sweeping up
    { const A = ((g.realm && g.realm.raids) || {}).after; this.after = A && (g.clock || 0) < A.until ? A : null; }
    if (key !== this.key){ { const was = this.sites || [], now = sitesOf(g, null); if (was.some(q => !now.some(n => n.room === q.room)) && this.key) this.justDone = {until: (g.clock || 0) + DAY}; }      // a room, wing or the memorial just finished: talked about for a day (iq-m5-198)
      const was = this.L; this.key = key; this.L = buildHall(g, seatCountry(g) ? {country: seatCountry(g), site: (g.realm.seat || {}).site, mirror: seatMirror(g)} : undefined);      /* (the new seat in its own country's stone, sim/newseat.js) */ this.objs = (this.L.d.objs || []).slice(); this.coopAt = null; this.closeUp(); this.dress(); this.stands(); this.S = this.keepWalkable(this.spots()); this.U = this.uses(); this.QS = this.quarterSpots(); this.seatUp(); this.shots = []; this.keepOn(was); }
    this.folk(g, away); }
  seatUp(){ this.seats = seatBook(this.L.d, this.objs.concat(this.r3 || []), {walk: (x, y) => this.walkable(x, y)}); }
  staffOf(st){ return st; }      // (another guild's hall gives them names of its own, or leaves one out: view/rivallife.js)
  /* who is here and at what: everyone at home, the staff, the household, the animals, callers (also for another guild's hall
     in a raid on it, view/rivallife.js) */
  folk(g, away){
    const hr = Math.floor(((g.clock || 0) % DAY) / (DAY/24)); this.hour = hr; this.hourF = ((g.clock || 0) % DAY) / (DAY/24); setNight(hr < 6 || hr >= 20); this.sky = weatherAt(g); this.shift = guardShift(g, hr, [...away]);
    const home = Object.entries(g.heroes || {}).filter(([n]) => !away.has(n)), R = this.L.rooms;
    const gate = () => { const [x, y] = this.spot('gate'); return [x, y]; };
    const come = this.settled, waved = [];      // (come: whoever is new to the Quarter walks in up the whole road, comeIn; not at a first look at it)
    const seen = (x, y) => looking(this) && !!this.cam && !!this.vw && this.onScreen(x, y);      /* (somebody watching would see it) */
    const fresh = []; for (const [n, h] of home) if (!this.walkers.has(n)){ if (come && raidOn(g)) continue;      /* (home in the middle of a raid: the fight has them, or they wait down the road; sim/run.js lateTick) */ const at = this.lateAt && this.lateAt.get(n), [x, y] = at || gate(); const w = this.walker('h_' + n, n, h.cls, h.gear, x, y); this.walkers.set(n, w); if (!at) fresh.push(w); }
    for (const st0 of STAFF){ const st = this.staffOf(st0); if (!st) continue; const here = st.ward != null ? !!R.ward && ['bunkhouse', 'captains', 'longbarracks', 'keep'].filter(id => R[id] && R[id].tier > 0).length >= st.ward : st.stage ? (this.L.stage || 0) >= st.stage : st.always || st.room === 'gate' || st.room === 'garden' || (R[st.room] && R[st.room].tier >= (st.tier || 1));
      { const w = this.walkers.get(st.id); if (w && here && going(w)) this.bringBack([w]); }
      if (here && !this.walkers.has(st.id)){ const [x, y] = this.spot(st.room); const w = this.walker(st.id, st.name, st.cls, st.gear || {}, x, y); w.staff = st; if (st.layers) w.layers = st.layers; if (st.act === 'patrol' || st.act === 'doorguard'){ w.speed = .8; w.carryDraw = drawGuardKit; w.armsOff = true; }      /* (a halberd on the shoulder and never a sword in the hand too, 11 Dec, the user: "guards ... that has [pikes] should not also have swords in hand"; view/world.js heroLayers) */ if (st.act === 'doorguard'){ const P = this.postOf(st), h = this.hourF || 0, on = st.shift === 'night' ? (h >= 18 || h < 6) : (h >= 6 && h < 18); if (P && on){ w.x = w.px = P[0]; w.y = w.py = P[1]; } } this.walkers.set(st.id, w); this.comeIn([w], IN_WORDS); }
      { const w = this.walkers.get(st.id); if (w && st.act === 'patrol') w.lantern = hr < 6 || hr >= 19; }
      if (!here && this.walkers.has(st.id)) this.sendOff([this.walkers.get(st.id)]); }
    this.famSync(g);      // the Master Emeritus and his family (iq-m5-321)
    { const t = performance.now(); if (!this._livT || t - this._livT > 500){ this._livT = t; dressQuarter(this, g); } }      // the staff and guards in the guild's colours (iq-m5-345)
    // a famous trainer staying the week (Treasury II, C3, sim/trainers.js): in the training field, or the square
    { const Tn = trainerNow(g), on = !!(Tn && !Tn.at && (g.clock || 0)/(DAY/24) >= Tn.from), w0 = this.walkers.get('s_trainer');
      if (w0 && (!on || w0.name !== Tn.who)) this.sendOff([w0], 'Off down the road, the week\'s lessons done');
      if (on && !this.walkers.has('s_trainer')){ const st = {id: 's_trainer', name: Tn.who, cls: Tn.kind, room: R.yard && R.yard.tier > 0 ? 'yard' : 'court', act: 'stand', say: TRAINER_SAY[Tn.kind] || TRAINER_SAY.knight};
        const [x, y] = this.spot(st.room); const w = this.walker(st.id, st.name, st.cls, {}, x, y); w.staff = st; this.walkers.set(st.id, w); this.comeIn([w], 'Coming up the road for the week\'s lessons'); } }
    // the hired masons and their labourer at a room being raised, when the project has craftsmen (sim/hall.js startProject's
    // craftsmen: the work goes quicker), in through the gate for their working day and gone at its end (iq-m5-198)
    { const on = !!(((g.project && g.project.craftsmen) || sitesOf(g, null).some(q => q.wing || q.memorial) || this.after || wreckedNow(g).length) && hr >= 7 && hr < 18 && !gateShut(g));      // (and to mend what raiders broke, iq-m5-276)      // (with a project's craftsmen, and always for the Treasury's wings and the memorial, which pay for masons)
      /* up the road from outside and back down it at the day's end (iq-m5-435: they stood at the gate from one moment to the
         next and were gone the same way); at work already when the Quarter is first looked at */
      const crew = MASONS.map(q => this.walkers.get(q[0])).filter(Boolean); if (!on) this.sendOff(crew, 'Off home, the day\'s work done'); else this.bringBack(crew.filter(going));
      if (on){ const inn = []; for (const [id, name, look] of MASONS){ if (this.walkers.has(id)) continue;
          const st = {id, name, cls: 'knight', room: 'gate', act: 'mason', mason: true, say: MASON_SAY}, [x, y] = gate(); if (id === 's_mason1') this.masonsAt = g.clock || 0; const w = this.walker(id, name, st.cls, {}, x, y); w.staff = st; w.layers = [look]; this.walkers.set(id, w); inn.push(w); }
        this.comeIn(inn, 'Coming up the road to the day\'s work'); } }
    this.showArrows(g);      // one or two always at the butts by day (12 Dec)
    for (const A of ANIMALS){ const here = (this.L.cond || 0) <= A.until && (!A.needs || (R[A.needs] && R[A.needs].tier > 0)) && (!A.rank || (this.L.rank || 0) >= A.rank);
      if (here && !this.walkers.has(A.id)){ const [x, y] = this.spot(A.rooms[0]); if (come && seen(x, y)) continue;      // (not in front of anyone looking)
        const w = this.walker(A.id, A.kind, 'knight', {}, x, y); w.animal = A; w.layers = [A.sprite]; w.small = A.kind !== 'horse'; w.speed = A.speed; this.walkers.set(A.id, w); }
      if (!here){ const w = this.walkers.get(A.id); if (w && !seen(w.x, w.y)) this.walkers.delete(A.id); } }
    // a colt gentled at Thornby (sim/pastimes.js h.colt; r7_colt): home when its rider is, in the paddock once it is
    // raised, else grazing on the court or the yard; it goes with its rider (ridden on the realm map)
    for (const [n, h] of Object.entries(g.heroes || {})){ const id = 'a_colt_' + n, on = !!h.colt && !away.has(n), w0 = this.walkers.get(id);
      if (!on || w0) continue;      /* (it goes, and comes home, with its rider: below) */
      const room = R.paddock ? 'paddock' : R.yard ? 'yard' : 'court', A = {id, sprite: ['a_horse_c', 'a_horse', 'a_horse_b', 'a_horse_b'][h.colt.coat] || 'a_horse', kind: 'horse', rooms: [room], speed: .8, colt: h.colt.name};
      const [x, y] = this.spot(room); const w = this.walker(id, h.colt.name, 'knight', {}, x, y); w.animal = A; w.layers = [A.sprite]; w.small = false; w.speed = A.speed; w.rider = n; this.walkers.set(id, w); if (come) fresh.push(w); }
    // another guild's people calling at the Quarter (iq-m5-143): now and then, by day, one or two of a guild that is at home
    // walk in at the gate, see the Steward, look round the square and leave the way they came (view only, from the day)
    { const day = Math.floor((g.clock || 0)/DAY), RV = ((g.realm && g.realm.rivals && g.realm.rivals.list) || []).filter(q => q.alive && !q.trip && (q.heroes || []).some(x => x.name));
      const q = RV.length && hsh(day, 7) % 100 < VISIT.p ? RV[hsh(day, 11) % RV.length] : null, on = q && hr >= VISIT.from && hr < VISIT.to && !gateShut(g), want = new Set();
      if (q) for (const x of q.heroes.filter(x => x.name).slice(0, 1 + hsh(day, 13) % 2)){ const id = 'v_' + x.name; if (!on){ continue; } want.add(id); { const w = this.walkers.get(id); if (w && going(w)){ w.leaving = false; this.bringBack([w]); } }
        if (!this.walkers.has(id)){ const [gx, gy] = gate(), st = {id, name: x.name, cls: x.cls || 'knight', room: 'great', act: 'visit', say: VISIT.say, visitor: q.name, why: VISIT.why[hsh(day, q.id || 1) % VISIT.why.length], on: VISIT.on[hsh(day, q.id || 1) % VISIT.why.length]};
          const w = this.walker(id, x.name, st.cls, {}, gx, gy); w.staff = st; w.gid = q.id; w.rival = q.name; w.banner = q.banner && q.banner.cols; w.wait = 0; this.walkers.set(id, w); waved.push(w); } }
      this.comeIn(waved, IN_WORDS);      /* (a visitor comes up the road from outside, 15 Dec) */
      const off = [...this.walkers].filter(([k, w]) => k.startsWith('v_') && !want.has(k) && !going(w)).map(([, w]) => w); if (off.length && this.sendOff(off)) for (const w of off) w.leaving = true; }
    // the household: everyone in the Quarter now (one on an errand or walking in is on the road, not here)
    // (at most HH_SEEN about the grounds at once: the rest are at work inside the workshops and the lodge; who is out and
    // about changes day by day, so nobody pops in or out of sight while the Quarter is awake)
    { const inQ = new Set(), day = Math.floor((g.clock || 0)/DAY), all = householdOf(g).filter(m => stateOf(g, m) === 'home'), here = new Set(all.map(m => 'hm_' + m.id)), was = come && this.hhWas, inn = [];
      const home = all.sort((a, b) => ((a.id*37 + day*11) % 97) - ((b.id*37 + day*11) % 97)).slice(0, HH_SEEN); this.hhWas = here;
      for (const m of home) inQ.add(hhStaff(m).id);
      // back from an errand or new to the Quarter: up the road; off on one: down it. Whose turn it is about the grounds changes where nobody is looking
      const off = []; for (const [k, w] of [...this.walkers]) if (k.startsWith('hm_') && !inQ.has(k)){ if (!here.has(k)) off.push(w); else if (!w.leave && !seen(w.x, w.y)) this.walkers.delete(k); } if (off.length) this.sendOff(off, 'Off on an errand for the guild');
      let n = 0; for (const k of this.walkers.keys()) if (k.startsWith('hm_')) n++;
      for (const m of home){ const st = hhStaff(m), w0 = this.walkers.get(st.id); if (w0){ if (going(w0)) this.bringBack([w0]); continue; } if (n >= HH_SEEN) continue;
        const work = st.rooms.find(id => R[id] && (R[id].tier > 0 || (!R[id].max && !R[id].grounds))) || 'great', [x, y] = this.spot(night(hr) && R.lodge && R.lodge.tier > 0 ? 'lodge' : work), back = was && !was.has(st.id); if (come && !back && seen(x, y)) continue;      // found at their work by day, in the lodge by night
        const w = this.walker(st.id, st.name, st.cls, {}, x, y); w.staff = st; w.layers = st.layers; w.wait = Math.random()*4; this.walkers.set(st.id, w); n++; if (back) inn.push(w); }
      if (raidOn(g)){ for (const w of inn) this.drop([w]); } else this.comeIn(inn, 'Coming up the road, the errand done'); }
    // heroes setting out (the Company, a squad, one going to mend or to the Company; iq-m5-194, the user: "when heroes leave
    // locations they should gather then walk out the entrance not just disappear suddenly from the map"): gathered by the
    // gate and out through it together while the Quarter is looked at; dropped at once only when it is not
    { const homeN = new Set(home.map(([m]) => m)), go = [];
      const back = [], of = w => w.rider || w.name;      /* (a colt goes with its rider) */
      for (const [k, w] of this.walkers){ if (w.staff || w.animal && !w.rider) continue; if (homeN.has(w.rider || k)){ if (going(w)) back.push(w); continue; } if (!going(w)) go.push(w); }
      this.bringBack(back);
      if (go.length && !raidOn(g)){ const T = g.realm && g.realm.trip, co = new Set((T && [...(T.party || []), ...(T.carry || [])]) || []), LG = go.filter(w => lettingGo(g, of(w))), A = go.filter(w => co.has(of(w)) && !LG.includes(w)), B = go.filter(w => !co.has(of(w)) && !LG.includes(w)), ck = (g.clock || 0) | 0;
        // the rest by their squads (15 Dec, the owner: "everyone crowding then slowly moving off"): each squad gathers in its own places and files out by itself
        const BY = new Map(); for (const w of B){ const q = squadOf(g, of(w)), k = q ? 'sq' + q.id : 'guild'; if (!BY.has(k)) BY.set(k, []); BY.get(k).push(w); }
        [[A, 'company'], ...[...BY].map(([k, ws]) => [ws, k]), [LG, 'letgo']].filter(([ws]) => ws.length).forEach(([ws, id], i) => { if (!beginLeave(this, this.leaveA(), ws, {id: id + ':' + ck, who: id === 'company' || id === 'letgo' ? id : 'guild', delay: Math.min(i*LEAVE.groupGap, LEAVE.groupGapMax)})) this.drop(ws); }); }
      if (fresh.length && this.settled){ for (const w of fresh){ w.backAt = g.clock || 0; w.hailed = false; }      /* (just home: talkative a while, view/chatter.js) */
            /* (one alone too: up the road from outside, never popped in at the gate, 15 Dec) */ const co = new Set(((g.company || {}).members) || []);      // coming home: the Company and each squad in by the gate one after another, each to its own places (15 Dec)
        arriveGroups(this, this.leaveA(), fresh, w => co.has(of(w)) ? 'company' : (q => q ? 'sq' + q.id : 'guild')(squadOf(g, of(w))), {id: 'in:' + ((g.clock || 0) | 0), who: 'guild'}); } }
    for (const [n, h] of home){ const w = this.walkers.get(n); if (!w) continue; w.gear = h.gear; w.cls = h.cls; w.mood = h.mood; }
    if (this.lateAt && !raidOn(g)) this.lateAt = null;
    riderHall(this, g);      // those who rode for the hall: at its tables, by their dead, then home down the road (view/riderhall.js)
    rideHall(this, g, fresh);      // rides seen (15 Dec): the standard out through the gate, the homecoming worn, allies come to hold the hall (view/ridehall.js)
    // the first look at the Quarter (iq-m5-168): everyone found where their day has them now, asleep in their beds or up in
    // the loft at night, never all walking there at once; later arrivals walk in
    if (!this.settled){ this.settled = this.placing = true; for (const [k, w] of this.walkers){ if (w.animal || w.job) continue; const h = w.staff ? null : g.heroes[k]; if (!w.staff && !h) continue;
      const J = this.jobFor(g, w, h); if (J.act === 'sleep' && J.spot){ w.x = w.px = J.spot.at[0]; w.y = w.py = J.spot.at[1]; w.job = J; w.t = 0; if (onLoftBed(J)) w.onLoft = true; }
      else if (J.act === 'ownroom'){ const at = this.spot(J.room); w.job = J; w.upstairs = true; w.upAt = at; w.x = w.px = at[0]; w.y = w.py = at[1]; w.t = 0; }
      else if (J.act === 'loft' && this.QS && this.QS.loft){ w.job = J; w.upstairs = true; w.x = w.px = this.QS.loft.top[0]; w.y = w.py = this.QS.loft.top[1]; w.t = 0; }
      /* everyone else found already at what their day has them doing, never all walking in from the gate as the Quarter
         first opens (iq-m5-297, the user); a seat's sitter set beside it, sitting down from there */
      else { const at = (J.spot && J.spot.at) || J.go || (J.room && this.L.rooms[J.room] ? this.spot(J.room) : null);
        if (at && isFinite(at[0]) && isFinite(at[1])){ w.x = w.px = at[0]; w.y = w.py = at[1]; w.job = J; w.t = 0; w.wait = Math.random()*1.5; } } }  this.placing = false; }
  }
  /* anyone not of the guild (a caller, a mason, an errand done; Alastair, 27 Dec: "walk all the way from the end"): in up the
     whole road, and off down it, each as view/leave.js has the heroes; simply here, or gone, when nobody is looking */
  comeIn(ws, words){ if (this.settled && !this.placing && ws.length) beginArrive(this, this.leaveA(), ws, {who: 'staff', words}); }
  sendOff(ws, words){ if (this.sg || raidOn(this.g)) return false; ws = ws.filter(w => !going(w));      /* (nobody sets out through a raid) */
    if (ws.length && !beginLeave(this, this.leaveA(), ws, {who: 'staff', words: words || 'Off down the road'})) this.drop(ws); return true; }
  drop(ws){ const A = this.leaveA(); for (const w of ws) A.remove(w); }
  /* wanted after all, on their way out: about their day again, up the road from where they are if they are out on it */
  bringBack(ws){ const A = this.leaveA(), out = A.road ? ws.filter(w => w.y > A.gate[1] + 1) : []; for (const w of ws) cancelLeave(this, w); if (out.length && !beginArrive(this, A, out, {who: 'staff', words: 'Coming back up the road', keep: true})) this.drop(out); }
  /* the road from its far end, past any picture of the Quarter, to the gate; none while no camera is known (the tools) */
  wholeRoad(gate){ if (!RAIDROAD.on || !this.cam || !this.vw || !this.vh || !this.L.rooms.gate) return undefined; const d = this.L.d; if (this._wr && this._wr.d === d) return this._wr.P;
    const P = []; for (let y = RAIDROAD.far; y > gate[1] + .5; y--) P.push([laneMid(d, y), y]); P.push(gate.slice()); this._wr = {d, P}; return P; }
  /* the Quarter to view/leave.js (iq-m5-194): the gate's outer end, who is still home, how they break off */
  leaveA(){ const d = this.L.d; if (this._la && this._la.d === d) return this._la; const r = this.L.rooms.gate || this.L.rooms.great;
    const c = this.L.rooms.court || this.L.rooms.great; const M = this, gate = [r.x + r.w/2, r.y + r.h - .5]; return (this._la = {d, gate, get road(){ return M.wholeRoad(gate); }, inward: c ? [c.x + c.w/2, c.y + c.h/2] : null, key: 'hall', has: w => this.walkers.get(w.name) === w || this.walkers.get(w.id) === w, remove: w => { const k = this.walkers.get(w.name) === w ? w.name : this.walkers.get(w.id) === w ? w.id : null; if (k != null){ unseat(w, this.seats); this.walkers.delete(k); } },      /* (allies and visitors are kept by their id: 15 Dec, the owner's "jammed or stuck" by the gate was allies never let in, standing unseen in the gateway) */
      prep: w => this.leavePrep(w), inView: (x, y) => this.onScreen(x, y), say: (w, t) => { if (!this.bubbles.some(b => b.id === w.id)) this.bubbles.push({id: w.id, text: w.name ? speak({name: w.name, cls: w.cls, traits: []}, t) : t, t: 0}); }}); }      // (a word as they go, iq-m5-202)
  /* on the screen (iq-m5-336g, for view/leave.js): off it a hero setting out is simply where they are going, as in the towns,
     never walked the whole way across the Quarter while those gathered by the gate stand waiting; true with no camera or
     screen known (the tools), and a margin so nobody is thought gone while the eased view still shows them */
  onScreen(x, y){ const c = this.cam; if (!c || !this.vw || !this.vh) return true; const z = Math.min(1, this.zoom || 1), px = ((x - y) - (c[0] - c[1]))*16*z, py = ((x + y) - (c[0] + c[1]))*8*z;
    return Math.abs(px) <= this.vw/2 + 48 && py >= -this.vh*.47 - 48 && py <= this.vh*.53 + 64; }
  /* breaking off: down from the loft, up out of bed or off a seat, up from the vault level by its stairs, the job let go */
  leavePrep(w){ const Q = this.QS || {}, P = this.L.d.raid;
    if (w.upstairs){ w.upstairs = false; const at = w.upAt || (Q.loft && Q.loft.foot); w.upAt = null; if (at){ w.x = w.px = at[0]; w.y = w.py = at[1]; } }
    if (w.onLoft || w.loftMove){ w.onLoft = false; w.loftMove = null; w.climbing = false; w.lift = 0; w.dk = 0; if (Q.loft){ w.x = w.px = Q.loft.foot[0]; w.y = w.py = Q.loft.foot[1]; } }
    if (w.lying || w.bed){ w.lying = false; w.bed = null; w.downed = false; w.hold = null; }
    if (P && P.zoneX != null && w.x >= P.zoneX){ const [ox, oy] = P.stairsUp; w.x = w.px = ox + .5; w.y = w.py = oy + 1.5; }      // (up the treasure room's stairs, as route() takes them)
    w.job = null; w.t = 0; if (w.anim) w.anim.work = null;
    if (w.seated && !w.glide){ if (!rise(w)) unseat(w, this.seats); } else if (w.seatGo) unseat(w, this.seats); }
  walker(id, name, cls, gear, x, y){ return {id, name, cls, gear, x, y, px: x, py: y, alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0, cast: 0}, path: null, wait: Math.random()*2, job: null, t: 0}; }
  tick(g, dt){
    if (WD.on) watchMap(this, dt, 'the Guild Quarter');      // the stillness watchdog, only while a check has it on (sim/watchdog.js, iq-m5-232)
    this.clock += dt; this.events = []; this.openStep(dt);
    /* the four-poster's canopy drawn faint while anyone sleeps under it, so they are seen (iq-m5-435) */
    { const u = this.walkers.get(FAMILY.alastair.id), v = this.walkers.get(FAMILY.jasmine.id), to = u && u.downed && u.bed || v && v.downed && v.bed ? CANOPY : 1, k = this.canA == null ? 1 : this.canA; this.canA = Math.abs(to - k) < .02 ? to : k + (to - k)*Math.min(1, dt*2); }
    lightsTick(this, dt);      // its lights by the hour and the watch, its windows by who is awake inside (BC1)
    for (const [k, w] of this.walkers){ const h = w.staff || w.animal ? null : g.heroes[k]; if (!w.staff && !w.animal && !h) continue;
      w.px = w.x; w.py = w.y; for (const a of ['atk', 'hit', 'cast']) w.anim[a] = Math.max(0, w.anim[a] - dt);
      if ((this.sg || w.barred != null) && siegeWalk(this, w, g, dt)) continue;
      if (w.glide){ seatStep(w, dt, this.seats); continue; }      // settling onto a seat or getting up (view/seating.js, iq-m5-068)
      if (w.leave) continue;      // setting out together, or just come in (view/leave.js moves them)
      if (w.loftMove && loftStep(w, dt)) continue;      // on the loft's ladder or along its boards (iq-m5-336a)
      /* never left standing inside something solid (12 Dec: a guard of the gate stood in a bunk of the staff house, another
         on a great-hall table on a round): staff on their feet, not at rest, more than a moment on a blocked cell walk out
         to the nearest open floor and plan their walk again from there (a use at its spot is left alone: a smith leans into the forge) */
      if (w.staff && !w.seated && !w.lying && !w.downed && !w.glide && !w.upstairs && !w.onLoft && !w.bed && !(w.job && (w.job.climb || /^(sleep|sit|eat|meal|bath|loft|ownroom|use)$/.test(w.job.act || '')))){ const dB = this.L.d, iB = Math.floor(w.y)*dB.W + Math.floor(w.x);
        if (dB.block[iB]){ if ((w._blk = (w._blk || 0) + dt) > UNSTICK){ w._blk = 0; const [bx, by] = this.stepOff(w); if (bx !== w.x || by !== w.y){ const go = w.job && (w.job.go || (w.job.spot && w.job.spot.at)), on = go && this.route({x: bx, y: by}, go[0], go[1]); w.path = [[bx, by], ...(on || [])]; } }      /* (walked out, never set down: a step off it, then the way on) */ } else w._blk = 0; }
      // a downpour come on while they are at their own time out of doors: they leave it for a roof (iq-m5-297; the first
      // look at the Quarter now finds people already at what they do, so a dry morning's pastime can meet the rain)
      if (w.job && (w.job.kind || w.job.spare) && !w.job.wetOk && (w.wetT = (w.wetT || 0) - dt) <= 0){ w.wetT = 1 + Math.random(); if (this.wet() >= 2){ const r = this.roomAt(w.x, w.y); if (r && /^(court|garden|orchard|pond|paddock|yard|range|approach|gate)$/.test(r)){ w.job.dur = Math.min(w.job.dur || 0, w.t); w.job.wetOk = true; if (w.seated && !w.glide && !rise(w)) unseat(w, this.seats); } } }
      // the day turning (iq-m5-168): a meal called, the working day over, bedtime, morning; what they are at gives way
      if (!w.animal && w.job && w.job.phase && !(w.emeritus && this.famBed === 'bed') && !(w.staff && w.staff.act === 'patrol' && (w.job.patrol || w.job.handover)) && !(w.staff && w.staff.act === 'messcook' && !w.upstairs) && !w.job.door && (w.phT = (w.phT || 0) - dt) <= 0){      /* (a guard's round is walked to its end whatever the hour, iq-m5-336a) */ w.phT = .5 + Math.random()*.3; const B = this.phaseOf(g, w, h), J0 = w.job;
        if (J0.meal && J0.room === 'mess' && (J0.act === 'queue' || w.t < (J0.least = J0.least || 24 + Math.random()*18)));      /* (437: on their way to a bowl, or not yet through it: the meal eaten, however late the walk made it) */
        else if (B.phase === 'free' && J0.meal && w.seated && !w.glide && !J0.lingered && Math.random() < .35){ J0.lingered = true; J0.phase = 'free'; J0.kind = 'chat'; J0.pose = 'talksit'; J0.dur = w.t + 25 + Math.random()*40; J0.words = `Lingering at the table after ${J0.meal}.`; J0.meal = null; w.anim.work = 'talksit'; }      // (some stay on at the table a while: the room empties slowly)
        else if (B.phase === 'free' && J0.meal && J0.act === 'meal' && !w.seated && !(w.path && w.path.length) && !(this.L.cond > 0) && !J0.lingered && Math.random() < .45){ J0.lingered = true; J0.phase = 'free'; J0.kind = 'fire'; J0.act = 'warm'; J0.pose = 'warm'; J0.dur = w.t + 25 + Math.random()*45; J0.words = `Lingering by the campfire after ${J0.meal}.`; J0.meal = null; w.anim.work = 'warm'; }      /* (at the old seat in ruins the meal is stood round the campfire: some stay on by its warmth a while, so the camp empties slowly) */
        else if (B.phase !== J0.phase && !J0.wind && !w.upstairs && !(w.path && w.path.length) && J0.dur > w.t){ J0.wind = true; J0.then = null; J0.chain = null; J0.dur = Math.min(J0.dur, w.t + Math.random()*QDAY.windUp); }      /* (what they are at finished first, each in their own time: up from bed or the table, the task put down, then off; never the whole Quarter setting out on the same tick) */
        else if (B.phase !== J0.phase && !J0.wind){ J0.dur = 0; J0.then = null; J0.chain = null;
          if (w.path && w.path.length && !J0.below && !J0.carry && J0.act !== 'queue' && !w.path.some(q => q[0] === 'stairs')) w.path.length = 0;      /* (caught on the way by the day turning: they turn for what comes next from where they are, never walking on to what no longer wants them and back) */
          if (w.upstairs){ const Q = this.QS || {}; w.upstairs = false; const at = w.upAt || (Q.loft && Q.loft.foot); w.upAt = null; if (at){ w.x = w.px = at[0]; w.y = w.py = at[1]; } noteUse('loftladder', w.staff ? (w.staff.hh ? 'household' : 'staff') : 'hero'); w.job = null; w.t = 0; } } }
      if (w.upstairs) continue;      // asleep in the lodge's loft, out of sight until morning
      if (w.path && w.path.length){ const step = w.path[0];
        if (step[0] === 'stairs'){ const P = this.L.d.raid, [ox, oy] = step[1] ? P.stairsUp : P.landing; w.x = w.px = ox + (step[1] ? .5 : 1.5); w.y = w.py = oy + 1.5; w.path.shift();
          if (w.job && w.job.go){ const p = this.route(w, w.job.go[0], w.job.go[1]); if (p) w.path.push(...p); } continue; }
        const [tx, ty] = step, dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy), sp = 1.6*dt*(w.speed || 1)*(w.job && w.job.sp || 1);
        if (dist <= sp){ w.x = tx; w.y = ty; w.path.shift(); } else { w.x += dx/dist*sp; w.y += dy/dist*sp; }
        turnTo(w, dx, dy); w.anim.walk += dt; w.anim.work = (w.job && w.job.carry) || null; w.downed = false; w.bed = null; continue; }      // (a sack on the shoulder, a jug carried to the table: iq-m5-168)
      const J = w.job;
      if (J && !J.noted && J.spot){ J.noted = true; const ty = J.spot.type || (J.spot.face && J.spot.face.type); if (ty && J.act !== 'ask') noteUse(ty, w.staff ? (w.staff.hh ? 'household' : 'staff') : 'hero');      // (the furniture in use: the policing's tally, iq-m5-155)
        if (!J.lean && J.spot.face && /^(hammer|read|count|tend|pray|use)$/.test(J.act)) J.lean = leanOf(J.spot.at, J.spot.face); }
      if (w.seated && J && w.t + dt > J.dur){ w.t += dt; rise(w); continue; }      // up from the seat first
      if (J && J.act === 'queue' && J.hold > 0 && w.t + dt > J.dur && this.laneBusy(J, w)){ J.hold -= dt; w.t = J.dur - dt*1.5; }      /* (waiting their turn along the mess counter, 437) */
      if (!J || (w.t += dt) > J.dur){ if (w.seatGo) unseat(w, this.seats);
        if (w.onLoft && this.QS && this.QS.loft){ const Q = this.QS.loft; w.downed = false; w.bed = null; w.lying = false; w.onLoft = false; w.loftMove = {pts: [[w.x, w.y, Q.z], [Q.top[0], Q.top[1], Q.z], [Q.foot[0], Q.foot[1], 0]], i: 0}; noteUse('deckladder', w.staff ? (w.staff.hh ? 'household' : 'staff') : 'hero'); continue; }      // down the loft's ladder in the morning (iq-m5-336a)
        // the next thing to do, and the walk there
        w.t = 0; w.downed = false; w.bed = null; w.lying = false; w.anim.work = null; if (J && J.mate) J.mate = null;
        if (this.L.d.block[Math.floor(w.y)*this.L.d.W + Math.floor(w.x)]){ const [bx, by] = this.openFrom(w) || this.famNear(w, [w.x, w.y], 1.2); w._ob = [w.x, w.y]; w.x = w.px = bx; w.y = w.py = by; }      /* (up out of a bed that is solid: the walk planned from the floor beside it, then stepped to it, iq-m5-395; whatever the last job was: a guard woken for her shift whose first errand was dropped before her first step stood in her bunk all afternoon, no walk ever found from inside it, iq-m5-404) */
        const nj = J && J.then && J.dur > 0 ? Object.assign(typeof J.then === 'function' ? J.then() || this.jobFor(g, w, h) : J.then, {phase: J.phase}) : J && J.chain && J.chain.length && J.dur > 0 ? Object.assign({}, J, {spot: {at: J.chain.shift()}, chain: J.chain, noted: false, cd: 0, there: false, leg: true}) : this.clearUp(w, J) || this.jobFor(g, w, h); w.job = nj;      // (a walk's or a sweep's next stop, a delivery's second leg)
        let [tx, ty] = nj.spot ? nj.spot.at : this.spot(nj.room); nj.go = [tx, ty];
        if (onLoftBed(nj) && this.QS && this.QS.loft && this.QS.loft.deck && !w.onLoft){ nj.climb = true; [tx, ty] = this.QS.loft.foot; }      // a pallet on the loft: to the ladder's foot first, then up it (iq-m5-336a)
        w.path = this.route(w, tx, ty); if (w._ob){ const st = [w.x, w.y]; w.x = w.px = w._ob[0]; w.y = w.py = w._ob[1]; w._ob = null; (w.path || (w.path = [])).unshift(st); } continue; }
      // at work
      if (!J.there && !w.seated){ J.there = true; const at = J.spot && J.spot.at; const ft = J.climb && this.QS && this.QS.loft ? this.QS.loft.foot : null; if (at && !J.climb && Math.hypot(at[0] - w.x, at[1] - w.y) > (J.act === 'sleep' ? 2.5 : J.mis && (J.act === 'sweep' || J.act === 'stand') ? 4 : 1.3) || ft && Math.hypot(ft[0] - w.x, ft[1] - w.y) > 1.5){      /* (nor up a ladder from across the map: a walk that never reached the ladder's foot climbed straight through the walls and the family's house, iq-m5-404) */      /* (a bed out of reach too: never into it from across the map, iq-m5-395; a pallet on the loft is reached by its ladder, from its foot) */ if (J.act === 'sleep') w.noBed = J.spot; if (w.seatGo) unseat(w, this.seats); J.dur = 0; J.then = null; J.chain = null; w.t = 0; w.job = null; continue; } }      // (no way there: something else, never worked at from across a wall, iq-m5-168)
      if (J.seat && w.seatGo === J.seat){ land(w, this.seats); continue; }      // at the seat: sat down on it
      if (J.climb && !w.onLoft && this.QS && this.QS.loft){ const Q = this.QS.loft; J.climb = false; w.loftMove = {pts: [[w.x, w.y, 0], [Q.foot[0], Q.foot[1], 0], [Q.top[0], Q.top[1], Q.z], [J.spot.at[0], J.spot.at[1], Q.z]], i: 0, up: true}; noteUse('deckladder', w.staff ? (w.staff.hh ? 'household' : 'staff') : 'hero'); continue; }      // up the ladder to the loft, then along its boards to the pallet (iq-m5-336a)
      const face = p => { if (p) w.facing = (p.x - w.x - (p.y - w.y)) > 0 ? 1 : -1; };
      if (J.act === 'ownroom'){ w.upstairs = true; w.upAt = [w.x, w.y]; w.anim.work = null; continue; }      // up to their own room for the night (iq-m5-336a)
      if (J.act === 'loft' && this.QS && this.QS.loft && this.QS.loft.deck && !J.upDone){ const Q = this.QS.loft; J.upDone = true; w.loftMove = {pts: [[w.x, w.y, 0], [Q.foot[0], Q.foot[1], 0], [Q.top[0], Q.top[1], Q.z], [Q.top[0], Q.top[1] - 1, Q.z]], i: 0, up: true, hide: true}; noteUse('deckladder', w.staff ? (w.staff.hh ? 'household' : 'staff') : 'hero'); continue; }      // up the loft's ladder and on into the roof's space (iq-m5-336a)
      if (J.act === 'loft'){ const Q = this.QS || {}; w.upstairs = true; noteUse('loftladder', w.staff ? (w.staff.hh ? 'household' : 'staff') : 'hero'); if (Q.loft){ w.x = w.px = Q.loft.top[0]; w.y = w.py = Q.loft.top[1]; } w.anim.work = null; continue; }      // up the stair to the loft's beds (iq-m5-168)
      if (J.meal && w.seated){ if ((J.mt = (J.mt || 0) - dt) <= 0){ J.mt = 5 + Math.random()*7; const r = Math.random(), L = this.mis && this.mis.table(this, w, J); w.anim.work = r < .55 && L !== 'none' ? 'eatsit' : r < .8 ? 'talksit' : 'sipsit'; } continue; }      // at the meal: eating, a word across the table, a drink (iq-m5-168)
      if (J.kind && w.seated){ if (/^(pipesit)$/.test(w.anim.work) && (J.cd = (J.cd || 0) - dt) <= 0){ J.cd = 3 + Math.random()*3; this.events.push({type: 'puff', x: w.x, y: w.y, z: 17, dx: w.facing*3}); } continue; }      // sat at their own time (a pipe's smoke now and then)
      if (J.spot && J.spot.face && J.act !== 'sleep') face(J.spot.face);
      if (J.act === 'sleep' && J.spot) w.lying = true;      // (held still by the crowd: lying down and asleep, never pushed off the bed)
      if (J.act === 'sleep' && J.spot && !w.downed && !w.onLoft){ const dx = J.spot.at[0] - w.x, dy = J.spot.at[1] - w.y, dist = Math.hypot(dx, dy), sp = 1.2*dt; J.gl = (J.gl || 0) + dt; if (dist > sp && J.gl < .9 && dist < 3){ w._thru = Math.max(w._thru || 0, .25); w.x += dx/dist*sp; w.y += dy/dist*sp; turnTo(w, dx, dy); w.anim.walk += dt*.6; continue; } }      // (into the bed from beside it, never a jump: iq-m5-168)
      if (J.act === 'sleep' && J.spot){ if (onLoftBed(J)){ w.lift = 0; w.dk = 0; } w.x = w.px = J.spot.at[0]; w.y = w.py = J.spot.at[1]; w.downed = true; w.bed = J.spot.bed || (J.spot.face && J.spot.face.bed) || (J.ground ? {type: 'bedroll', cx: J.spot.at[0], cy: J.spot.at[1], dx: 1, dy: 0, look: hsh(J.spot.at[0] | 0, J.spot.at[1] | 0) % 4} : null); continue; }      // (rolled in a blanket on the ground where there is no bed: the old seat in ruins, iq-m5-168)
      if (J.act === 'build') w.anim.work = J.pose || 'pry';      // (the site's work by its stage: mallet, hoist, saw, iq-m5-198)
      else if (J.act === 'read' || J.act === 'count' || J.act === 'tend'){ w.anim.work = J.pose || (Math.random() < .02 ? null : 'browse');
        if (J.patient && (J.cd = (J.cd || 0) - dt) <= 0){ J.cd = 4 + Math.random()*4; this.events.push({type: 'pray', id: J.patient}); } }
      else if (J.act === 'pray'){ w.anim.work = 'pray'; if ((J.cd = (J.cd || 0) - dt) <= 0){ J.cd = 7 + Math.random()*4; this.events.push({type: 'pray', id: w.id}); } }      // knelt in prayer (view/rig.js)
      else if (J.act === 'sit' && J.spot && J.spot.face && /bench|stool/.test(J.spot.face.type || '')) w.anim.work = 'sit';      // sat on a bench or a stool (iq-m5-065)
      else if (J.act === 'hammer' || J.act === 'strike' || J.act === 'spar'){
        if (J.act === 'spar' && J.mate) face(J.mate);
        if ((J.cd = (J.cd || 0) - dt) <= 0){ J.cd = (J.act === 'hammer' ? .6 : .9) + Math.random()*.6; w.anim.atk = .3; if (J.act !== 'hammer') this.events.push({type: 'swing', id: w.id});
          if (J.act === 'spar' && J.mate && Math.random() < .5) J.mate.anim.hit = .15; } }
      else if (J.act === 'shoot' && J.spot.face){ if ((J.cd = (J.cd || 0) - dt) <= 0){ J.cd = 1.6 + Math.random()*1.2; w.anim.cast = .35; const t = J.spot.face, kind = J.show ? 'arrow' : SHOT_KIND[w.cls];
        this.shots.push({x: w.x, y: w.y, px: w.x, py: w.y, z: .8, tx: t.x + (Math.random() - .5)*.3, ty: t.y, kind, speed: kind === 'fireball' ? 7 : 11, burst: kind === 'fireball', butt: true}); } }
      else if (/^(meal|stroll|chat|watch|pet|fish|pipe|warm|serve|sweep)$/.test(J.act) || (J.pose && /^(stand|read)$/.test(J.act))){ w.anim.work = J.pose || null;      // the Quarter's day (iq-m5-168): at the meal stood round the fire, a walk's pause, a chat, the field watched, the dog or the hens, the rod out, a pipe, hands to the fire, a jug at the table, the broom
        if (J.act === 'chat'){ const o = J.host === w ? (J.group || []).find(q => q !== w && q.job && q.job.host === w && !(q.path && q.path.length)) : J.host; if (o) face(o); else w.anim.work = 'look'; if (J.hail && meet(w, J.hail, g)) J.hail = null; }      // (alone a moment, looking about for company)
        if (J.act === 'pipe' && (J.cd = (J.cd || 0) - dt) <= 0){ J.cd = 3 + Math.random()*3; this.events.push({type: 'puff', x: w.x, y: w.y, z: 23, dx: w.facing*3}); } }
      else if (J.act === 'use' || J.act === 'queue') w.anim.work = J.pose;      // at the furniture: winding the well, at the washstand, sorting the shelves (iq-m5-155)
      else if (J.act === 'peck') w.anim.work = Math.random() < .03 ? null : 'browse';
      else if (J.act === 'ask' && J.mate){ face(J.mate); if (!J.said && hearer(w, [J.mate])){ J.said = true; const h = g.heroes[w.name], [job, line] = this.stewardSays(g, w, h || {}); w.told = job;
          this.bubbles = this.bubbles.filter(b => b.id !== w.id && b.id !== J.mate.id); this.bubbles.push({id: w.id, text: pick(ASK), t: 0}, {id: J.mate.id, text: line, t: 0}); J.mate.facing = (w.x - J.mate.x - (w.y - J.mate.y)) > 0 ? 1 : -1; } }
      else if (J.act === 'idle' || J.act === 'rest' || J.act === 'stand'){ if (Math.random() < dt*.15) w.facing = -w.facing; }
    }
    this.famTick(g, dt);      // (iq-m5-321)
    if (this._leave && this._leave.length) leaveTick(this, this.leaveA(), dt);      // (iq-m5-194)
    if (this.seats && (this._sweep = (this._sweep || 0) - dt) <= 0){ this._sweep = SIT.sweep; sweep(this.seats, id => { for (const w of this.walkers.values()) if (w.id === id) return w; return (this._squires && this._squires.get(id)) || null; }); }
    const live = this._live || (this._live = []); live.length = 0; for (const q of this.walkers.values()) if (!q.upstairs && q.y < this.L.d.H - 3 && !(this.sg && this.sg.in.has(q.name))) live.push(q);      // (one array, kept: nothing new a frame)
    crowdStep(this.L.d, live, dt, this._crowd || (this._crowd = {}));      // bodies: nobody walks through anyone (iq-m5-065b, view/crowd.js)
    // steam off the sauna's hot stones and the tub (cosmetic: puffs the world view draws rising)
    if ((this.steamT = (this.steamT || 0) - dt) <= 0){ this.steamT = .5 + Math.random()*.6;
      const src = (this.L.d.props || []).filter(p => p.type === 'f_stove' || p.type === 'f_tub');
      if (src.length){ const p = pick(src); this.events.push({type: 'blink', x: p.x + (Math.random() - .5)*.4, y: p.y - .2 + (Math.random() - .5)*.3}); } }
    // arrows and fireballs at the butts
    for (const s of this.shots){ s.px = s.x; s.py = s.y; const dx = s.tx - s.x, dy = s.ty - s.y, l = Math.hypot(dx, dy), st = s.speed*dt;
      if (s.stuck != null){ if ((s.stuck -= dt) <= 0) s.done = true; continue; }      // (an arrow in the straw a few seconds before it is pulled, 12 Dec)
      if (l <= st){ if (s.kind === 'arrow' && s.butt){ const ux = dx/(l || 1), uy = dy/(l || 1); s.x = s.px = s.tx - ux*.22; s.y = s.py = s.ty - uy*.22; s.stuck = SHOW.stuck; continue; } s.done = true; if (s.kind === 'light') this.events.push({type: 'gleam', x: s.tx, y: s.ty}); if (s.burst) this.events.push({type: 'burst', x: s.tx, y: s.ty}); } else { s.x += dx/l*st; s.y += dy/l*st; } }
    this.shots = this.shots.filter(s => !s.done); { const n = this.shots.filter(s => s.stuck != null); if (n.length > SHOW.stuckMax*Math.max(1, (this.S && this.S.butt || []).length)) n[0].done = true; this.shots = this.shots.filter(s => !s.done); }
    // now and then someone says something about what they are doing
    if (this.sg){ for (const w of this.walkers.values()) if (w.feltN || w.hugN){ w.feltN = w.hugN = w.anim.felt = null; } return; }      // (no small talk while the hall is fought over)
    this.guardTalk(g, dt);      // the guards' greetings (iq-m5-336a)
    for (const b of this.bubbles) b.t += dt; this.bubbles = stillHeard(keepTrue(this.bubbles.filter((b, i, B) => bubbleOn(b, 4.5, B)), g, SAY_AT), this.walkers, (a, b) => this.roomAt(a.x, a.y) === this.roomAt(b.x, b.y));
    this.lifeChat(g, dt);
    this.welcome(g, dt); (this.mis || (this.mis = new Mishaps(roomName))).tick(this, g, dt, raidOn(g));
    idleLife(this, dt, this.walkers.values(), this.hour >= 21 || this.hour < 7, w => !w.downed && !w.upstairs && w.job && /^(idle|rest|stand|chat|watch)$/.test(w.job.act) && !raidOn(g) && !this.bubbles.some(b => b.id === w.id), g);      // on their own: a yawn, a stretch, a look about (iq-m5-431)
    /* a word to somebody by them, never to nobody (iq-m5-431, view/chatter.js remark): the masons, visitors and the family
       with a talk of their own say theirs so, and what is new at the guild is said here (the talk bank) */
    const same = (a, b) => this.roomAt(a.x, a.y) === this.roomAt(b.x, b.y) && this.inside(a) === this.inside(b);
    { const R = raidOn(g) ? null : remark(this, dt, () => { const out = [], busy = new Set(this.bubbles.map(b => b.id)); for (const q of this.walkers.values()) if (!q.animal && !q.downed && !q.upstairs && !q.leave && !busy.has(q.id) && this.onScreen(q.x, q.y) && !(q.job && /^(sleep|loft|ownroom)$/.test(q.job.act))) out.push({w: q, k: q.path && q.path.length || this.inside(q) ? 0 : this.talky(q)}); return out; }, same), w = R && R.w;
      const nigh = q => q.name && g.heroes[q.name] && !q.downed && !q.upstairs && Math.hypot(q.x - w.x, q.y - w.y) < CHAT.apart && same(q, w); if (w){
        let text, kind = null;
        const jobSite = w.job && w.job.act === 'build' && this.sites && (this.sites.find(q => q.room === w.job.site) || this.sites[0]), atSite = !!jobSite;      // the sounds of the work at a room being raised (iq-m5-198)
        // the work talked about by those who see it (iq-m5-198, "talk for every new feature"): the masons coming in, the
        // stage a site is at, a room just finished; near a site (or anywhere for a day after one is done)
        const seen = this.siteTopic(w), topic = !atSite && seen && Math.random() < (w.staff ? .25 : .3) ? seen : null;
                if (w.staff && w.staff.fam){ if (this.famChat(g, w)) return; }      // the Master Emeritus's family (iq-m5-321; sim/alastairtalk.js)
                else if (w.staff && !w.staff.visitor && this.famHeard(g, w)) return;      // someone of the Quarter speaking to them, and their answer
                if (w.staff){ const qx = w.staff.id === 's_qm' && !atSite && !topic && Math.random() < .35 ? otherLine(g, 'qm', 'hall', {}, null, t => saidLately(null, t)) : null;      /* the quartermaster on what the treasure room holds (iq-m5-311) */ const cl = callerOf(w), x = qx || (!cl && !atSite && !topic && Math.random() < TALKBANK_TUNE.house ? otherLine(g, 'house', 'hall', {}, null, t => saidLately(null, t)) : null);      // the household on what is going on (sim/talkbank.js, iq-m5-202)
          let gk = null; const tl = (group, p) => { const e = Math.random() < p && groupLine(g, group, 'hall', {ctx: ctxOf(g)}, Math.random); if (!e) return ''; gk = e.kind; return e.text.replace(/^([a-z]+\|)+/, ''); };
          text = speak(w.staff, atSite && Math.random() < .55 ? siteSay(jobSite, Math.random()) : topic ? siteRemark(topic, null, Math.random()) : x ? x.text : (w.staff.visitor ? (Math.random() < EVERY.guild && guildLine(Math.random, ctxOf(g))) || pick(w.staff.say) : cl ? freshPick(w.staff.say) : staffGrow(g, w.staff) || tl('house', .35) || (Math.random() < EVERY.house && houseLine(Math.random, ctxOf(g))) || pick(w.staff.say)), null, topic ? SITE_MOOD[topic] : x ? x.mood : null); kind = gk || x && x.topic || null; }
        else { const h = g.heroes[w.name]; if (!h) return; if (this.famHeard(g, w)) return;      /* (to the Master Emeritus's family by them, iq-m5-321) */ const act = injured(g, h) ? 'hurt' : w.job && (w.job.act === 'strike' || w.job.act === 'spar' || w.job.act === 'shoot') ? 'train' : w.job && w.job.act === 'build' ? 'build' : w.job && (w.job.act === 'sit' || w.job.act === 'rest' || w.job.act === 'pray') ? 'rest' : 'idle';
          const who = {name: w.name, cls: h.cls || w.cls, traits: h.traits || []}, v = voiceFor(who);
          { const pool = (LINES[act][v] || LINES[act].stoic).filter(l => lineFits(l, h) && (!INDOOR_LINES.has(l) || this.inside(w))); text = atSite && Math.random() < .35 ? siteSay(jobSite, Math.random()) : freshPick(pool.length ? pool : LINES[act].stoic); } if ((act === 'idle' || act === 'rest') && Math.random() < .45) text = heroChat(g, w.name, 'hall', {mates: [...this.walkers.values()].filter(nigh).map(q => q.name)}) || text;      // (never a mate asleep in their bed, iq-m5-144)      // (sim/chitchat.js, iq-m5-064)
          if (topic && act !== 'hurt') text = siteRemark(topic, v, Math.random());
          const mw = moodWord(h.mood || 0); if (mw === 'Downcast' || mw === 'Uneasy') text = freshPick(SHAKEN); else if (mw === 'Inspired' && Math.random() < .4) text = freshPick(INSPIRED);
          if (w.job && w.job.below && Math.random() < .5) text = freshPick(BELOW);
          // an exchange in the hall's mood (iq-m5-078, sim/mood.js): the weather, the guild's purse, a friend away mending
          let ans = null; if ((act === 'idle' || act === 'rest') && mw !== 'Downcast' && !(w.job && w.job.below) && Math.random() < .3){ ans = heroExchange(g, w.name, 'hall', {mates: [...this.walkers.values()].filter(q => nigh(q) && !q.path).map(q => q.name)}); if (ans && ans.by === w.name) text = ans.text; else ans = null; }
          if (!text) return; text = speak(who, text, null, ans ? ans.mood : topic && SITE_TALK_HEARD(text, topic) ? SITE_MOOD[topic] : null, {names: Object.keys(g.heroes)});
          if (ans && ans.reply){ const m = [...this.walkers.values()].find(q => q.name === ans.reply.name && !this.bubbles.some(b => b.id === q.id)), h2 = m && g.heroes[m.name];
            if (h2) this.bubbles.push({id: m.id, text: speak({name: m.name, cls: h2.cls || m.cls, traits: h2.traits || []}, ans.reply.text, null, ans.mood, {names: Object.keys(g.heroes)}), t: -(1.4 + text.length*.035)}); } 
          for (const f of followOn(ans, text)){ const m = [...this.walkers.values()].find(q => q.name === f.name && nigh(q) && !this.bubbles.some(b => b.id === q.id)), h3 = m && g.heroes[m.name];      // the rest of a full Company joining in (iq-m5-147)
            if (h3) this.bubbles.push({id: m.id, text: speak({name: m.name, cls: h3.cls || m.cls, traits: h3.traits || []}, f.text, null, null, {names: Object.keys(g.heroes)}), t: -f.at}); } }
        if (isTrue(g, SAY_AT)(text, kind)) this.bubbles.push({id: w.id, text, kind, t: 0}); } }
  }
  /* how likely somebody is to speak up, by what they are at (view/chatter.js TALKY): most at table, by the fire, over cards
     or a drink and when just home; a word now and then at work or on watch; next to none late at night; less after a defeat */
  talky(w){ const J = w.job || {}, S = w.staff, g = this.g, hr = this.hourF != null ? this.hourF : this.hour || 12;
    const k = J.meet ? TALKY.call : J.meal ? TALKY.table : w.backAt != null && (g.clock || 0) - w.backAt < DAY/12 ? TALKY.back : J.pose === 'cardsit' || J.pose === 'warm' || /^(fire|drink|game|chat)$/.test(J.kind || '') ? TALKY.hearth
      : TALK_ACT[J.act] === 'guard' || S && /^(stand|patrol|doorguard)$/.test(S.act || '') && J.phase === 'work' ? TALKY.guard : J.phase === 'work' || /^(build|hammer|use|sweep|serve|tend|count|strike|spar|shoot|pray)$/.test(J.act || '') ? TALKY.work : TALKY.free;
    return k*(hr >= 22 || hr < 5.5 ? TALKY.night : this.low ? TALKY.low : 1); }
  /* the talk of people near each other on the screen (24 Dec, the owner: "not enough people talk"): the guild's heroes,
     the staff and the household, at table, at work or at rest; view/chatter.js keeps it going, view/lifetalk.js has the
     words; another guild's callers, the hired masons and a trainer have topics of their own (28 Dec, talklines/life11.js).
     Out of it: Alastair's family, who have words of their own, the yard's hands, anyone asleep, walking or up in the loft. The wounded and the low are only spoken to kindly (soft) */
  lifeChat(g, dt){ const T = this.chatter || (this.chatter = new Chatter()); if (raidOn(g)){ this.bubbles = T.hush(this.bubbles); return; }
    const can = w => w && !w.animal && !w.downed && !w.upstairs && !w.leave && !w.leaving && !(w.job && /^(sleep|loft|ownroom)$/.test(w.job.act)), mine = w => can(w) && !(w.staff && (w.staff.fam || w.staff.bowman)) && (w.staff ? !!staffRole(w.staff) || !!callerOf(w) : !!g.heroes[w.name]);
    const hr = this.hourF != null ? this.hourF : this.hour || 12;
    this.bubbles = T.tick({g, dt, bubbles: this.bubbles, quiet: hr >= 22 || hr < 5.5 || (this.low = sombre(g)), fit: id => { const w = this.walkers.get(id) || this.walkers.get(String(id).replace(/^h_/, '')); return can(w) ? w : null; }      /* (a hero is kept by name here) */,
      people: () => { const out = []; for (const w of this.walkers.values()) if (mine(w) && !(w.path && w.path.length) && !this.inside(w) && this.onScreen(w.x, w.y)){ const h = g.heroes[w.name], S = w.staff, J = w.job || {}, hurt = !S && injured(g, h), role = S ? staffRole(S) : null, C = callerOf(w);
          out.push({w, k: this.talky(w), soft: hurt || !S && (h.mood || 0) < -.45, p: {name: w.name, cls: S ? S.cls : h.cls || w.cls, id: S ? S.id : null, h: S ? null : h, staff: !!S && !C, guild: C === 'visitor' || C === 'rider' ? w.gid : null, folk: C === 'rider' && w.gid == null, rides: C === 'rider' ? S : null, hand: C && C !== 'visitor' && C !== 'rider', role: role || C, house: !!(S && S.hh), act: S && S.on || J.pose === 'cardsit' ? 'cards' : TALK_ACT[J.act] || J.act || null}}); } return out; },
      near: (a, b) => this.roomAt(a.x, a.y) === this.roomAt(b.x, b.y),
      o: w => { const by = (id, R) => { for (const q of this.walkers.values()) if (q.animal && (id === 'dog' ? q.id === 'a_dog' : q.animal.kind === id) && Math.hypot(q.x - w.x, q.y - w.y) < R) return true; return false; };
        return {where: 'hall', meal: (w.job && w.job.meal) || null, dog: by('dog', 5), coop: by('chicken', 6), horses: by('horse', 6), nell: this.walkers.has('s_cook'), wx: this.sky && this.sky.k || null, mis: this.mis && !this.mis.on && this.mis.last}; }}); }
  /* daylight in the hall by the hour; the vault level is always dark */
  ambient(){ return this.below ? 'rgb(84,78,102)' : daylight(this.hourF != null ? this.hourF : this.hour || 12, this.skyMix || this.sky); }      // (by the minute and the eased sky, iq-m5-094)
  /* the relics on display, each on a podium: in the Trophy hall once it is built, else along the great hall's dais */
  /* the podiums and the trophies stand on the floor like anything else (iq-m5-034): never on a kept walk or a doorway, on
     a 3D piece or where someone works, and they block the way in this view (walkers go round them). Worked out when
     what is shown changes, not every frame */
  standing(kind, key, make){ const S = this._stand || (this._stand = {}), o = S[kind];
    if (o && o.key === key && o.lk === this.key) return o.out; const d = this.L.d;
    if (o && o.lk === this.key) for (const i of o.cells) d.block[i] = 0;
    const out = make(), cells = [];
    for (const q of out) if (q.k !== 'mount' && !q.wall && q.k !== 'gate'){ const i = Math.floor(q.y)*d.W + Math.floor(q.x); if (d.tiles[i] === 1 && !d.block[i]){ d.block[i] = 1; cells.push(i); } if (q.k === 'chest' && q.x % 1 === .5){ /* the chest beside a rack */ } }
    S[kind] = {key, lk: this.key, out, cells}; return out; }
  freeFloor(){ const L = this.L, d = L.d, keep = L.keep || new Set(), objAt = new Set(), door = doorCells(L, true);      /* (never in a doorway nor just before one) */
    for (const o of this.objs || []) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) objAt.add(y*d.W + x);
    for (const sp of Object.values(this.S || {})) for (const q of sp) if (q && q.at) objAt.add(Math.floor(q.at[1])*d.W + Math.floor(q.at[0]));
    return i => d.tiles[i] === 1 && !keep.has(i) && !door.has(i) && !objAt.has(i); }
  podiumSpots(){
    const L = this.L, g = this.g, gaps = this.relicGaps(); if (!g || !g.relics || !((g.relics.shown || []).length + gaps.length)) return [];
    return this.standing('podium', JSON.stringify(g.relics.shown) + JSON.stringify(gaps) + (g.rooms || {}).trophy, () => this.podiumsNow()); }
  /* a relic carried off in a raid (iq-m5-403): its podium stands empty with a plate naming who took it, while the three days
     to take it back last and no relic waits in the vault to go up in its place (sim/relics.js takeRelic) */
  /* the spoils of our last raid on a rival's hall, three days in the trophy hall's front corner by the door (iq-m5-403, view/
     raidload.js drawSpoils): the chest of the pieces carried off and their banner, as they keep ours in theirs */
  spoilsSpots(){ const L = this.L, g = this.g, W0 = g && g.realm && g.realm.war, last = W0 && (W0.log || []).slice().reverse().find(l => l.ours && l.won);
    if (!L || !last || !L.rooms.trophy || !((g.rooms || {}).trophy > 0) || dayNo(g) - (last.day || 0) > 3) return [];
    const q = ((g.realm.rivals || {}).list || []).find(z => z.id === last.by), key = (last.at || 0) + '|' + this.key;
    if (this._spoil && this._spoil.key === key) return this._spoil.out;
    const room = L.rooms.trophy, d = L.d, ok = this.freeFloor(), pod = new Set(this.podiumSpots().map(p => Math.floor(p.y)*d.W + Math.floor(p.x))); let at = null;
    for (let r = room.y + room.h - 2; r > room.y && !at; r--) for (let c = room.x + 1; c < room.x + Math.min(5, room.w - 1) && !at; c++){ const i = r*d.W + c; if (ok(i) && !pod.has(i)) at = [c + .5, r + .5]; }
    const out = at ? [{x: at[0], y: at[1], cols: q && q.banner ? q.banner.cols.slice() : [last.col || '#7a2a2a', '#d8c070'], items: (last.items || []).length, gold: (last.gold || 0) > 0, head: !!last.trophy}] : [];
    this._spoil = {key, out}; return out; }
  relicGaps(){ const g = this.g, RR = g && g.realm && g.realm.raids, X = g && g.relics; if (!RR || !X) return [];
    const room = 2 + 2*((g.rooms || {}).trophy || 0) - (X.shown || []).length;
    return (RR.stolen || []).filter(z => z.relic && (z.until || 0) > (g.clock || 0) && !(X.owned || []).some(o => o.id === z.relic)).slice(0, Math.max(0, room)).map(z => ({taken: z.relic, by: z.name})); }
  podiumsNow(){
    const L = this.L, g = this.g, gaps = this.relicGaps(), want = (g.relics.shown || []).length + gaps.length, slot = n => n < g.relics.shown.length ? {id: g.relics.shown[n]} : Object.assign({id: null}, gaps[n - g.relics.shown.length]);
    const d = L.d, taken = new Set(d.props.map(p => Math.floor(p.y)*d.W + Math.floor(p.x))), room = (g.rooms || {}).trophy && L.rooms.trophy ? L.rooms.trophy : L.rooms.great, out = [], ok = this.freeFloor();
    // in the trophy hall never in its aisle nor on the two lines of cases and stands either side of it (iq-m5-335l)
    const dc = room === L.rooms.trophy ? (((L.bld || []).find(b => b.id === 'trophy') || {}).doors || []).map(q => q[0]) : [], lines = dc.length ? new Set(dc.concat([Math.min(...dc) - 2, Math.max(...dc) + 2])) : new Set();
    const free = (c, r) => c > room.x && c < room.x + room.w - 1 && r > room.y && r < room.y + room.h - 1 && !lines.has(c) && !taken.has(r*d.W + c) && ok(r*d.W + c);
    if (dc.length){ for (let r = room.y + 1; r < room.y + room.h - 1 && out.length < want; r++) for (let c = room.x + 1; c < room.x + room.w - 1 && out.length < want; c++) if (free(c, r) && !out.some(q => Math.abs(q.x - c - .5) + Math.abs(q.y - r - .5) < 1.5)) out.push(Object.assign(slot(out.length), {x: c + .5, y: r + .5})); return out; }
    for (let r = room.y + 1; r < room.y + room.h - 1 && out.length < want; r += 2)
      for (let c = room.x + 1; c < room.x + room.w - 1 && out.length < want; c += 2) if (free(c, r)) out.push(Object.assign(slot(out.length), {x: c + .5, y: r + .5}));
    return out;
  }
  /* the trophies placed (iq-m5-335l, view/trophyplace.js; signed off 25 Nov, T1 A, T2 A, T3 A): every wall of the trophy hall
     first (boards two high along both back walls with plaques between them, the grand piece in the middle of the far wall, a
     low rail on the front walls), cases and tiered stands down its middle either side of the aisle, then the great hall's
     back walls, the hall of heroes', the gate and the well; the chest by the door only for what nothing can hold. Without
     a trophy hall, a short rack by the great hall's hearth and the great hall's walls. Worked out when what is held changes */
  trophyPlacement(){ const L = this.L, g = this.g; if (!g || !L) return null;
    const RR = (g.realm && g.realm.raids) || {}, taken = (RR.stolen || []).filter(s => s.trophy).map(s => Object.assign({}, s.trophy, {taken: true, by: s.name})), list = trophiesSeen(g).concat(taken);      /* (a cup or laurel hung once its bout has played, sim/tourneyseen.js, 15 Dec) */
    const tier = Math.min(5, (g.rooms || {}).trophy || 0), key = JSON.stringify([list.map(t => trophyKey(t) + (t.taken ? '!' : '') + (t.look || '')), tier, L.cond || 0, this.key, (g.relics || {}).shown || []]);
    if (this._tp && this._tp.key === key) return this._tp; const d = L.d, W = d.W, ok = this.freeFloor(), podium = new Set(this.podiumSpots().map(p => Math.floor(p.y)*W + Math.floor(p.x)));
    const propAt = new Set(d.props.map(p => Math.floor(p.y)*W + Math.floor(p.x))), free = i => ok(i) && !podium.has(i) && !propAt.has(i);
    let rack = null; if (!tier && L.rooms.great){ const room = L.rooms.great, hearth = d.props.find(p => (p.light === 'hearth' || /hearth|fireplace|campfire/.test(p.type)) && p.x >= room.x - 2 && p.x < room.x + room.w + 2 && p.y >= room.y - 2 && p.y < room.y + room.h + 2) || {x: room.x + room.w/2, y: room.y + 2}, spots = [];
      for (let r = Math.floor(hearth.y) - 3; r <= hearth.y + 3; r++) for (let c = Math.floor(hearth.x) - 3; c <= hearth.x + 3; c++){ const i = r*W + c; if (r < 1 || c < 1 || r >= d.H - 1 || c >= W - 1) continue;
        if (free(i) && free(i + 1) && Math.hypot(c + .5 - hearth.x, r + .5 - hearth.y) >= 1.6) spots.push([c, r]); }
      spots.sort((a, b) => Math.hypot(a[0] + .5 - hearth.x, a[1] + .5 - hearth.y) - Math.hypot(b[0] + .5 - hearth.x, b[1] + .5 - hearth.y) || a[1] - b[1] || a[0] - b[0]);
      if (spots[0]) rack = {x: spots[0][0] + .5, y: spots[0][1] + .5, cells: spots[0]}; }
    // the well (or the fountain) in the square: the cell beside it the giant's jaw stands on
    let well = null; { const C = L.rooms.court, keep = L.keep || new Set(), pieces = (d.props || []).map(p => ({x: Math.floor(p.x), y: Math.floor(p.y), w: 1, h: 1, type: p.type})).concat(this.objs || []);
      const P = C && pieces.find(p => /^(f_well|well|fountain)$/.test(p.type) && p.x >= C.x - 1 && p.x < C.x + C.w + 1 && p.y >= C.y - 1 && p.y < C.y + C.h + 1);
      if (P) for (const [c, r] of [[P.x + (P.w || 1), P.y + Math.floor((P.h || 1)/2)], [P.x - 1, P.y + Math.floor((P.h || 1)/2)], [P.x + Math.floor((P.w || 1)/2), P.y + (P.h || 1)], [P.x + Math.floor((P.w || 1)/2), P.y - 1]]){ const i = r*W + c; if (!keep.has(i) && free(i)){ well = {x: c + .5, y: r + .5, cells: [c, r]}; break; } } }
    const spots = spotsOf(L, this.objs, tier, {cond: L.cond || 0, free, rack, gate: (L.rank || 0) >= 1, well, shards: list.some(t => !t.taken && trophyClass(t) === 'shard'), crests: list.some(t => !t.taken && trophyClass(t) === 'crest'), loftZ: LOFT_Z});
    const P = placeTrophies(list, spots); P.key = key; P.list = list; P.spots = spots; P.tier = tier; this._tp = P; return P; }
  trophySpots(){
    const L = this.L, g = this.g; if (!g || !L) return []; const R = L.rooms.trophy, all = this.trophySpots1(); return R && (wreckStage(g, 'trophy') || this.broke && this.broke.has('trophy')) ? all.filter(q => !(q.x >= R.x - 1 && q.y >= R.y - 1 && q.x < R.x + R.w + 1 && q.y < R.y + R.h + 1)) : all; }      // (its trophies in crates while the hall is mended)
  trophySpots1(){ const L = this.L, g = this.g; const P = this.trophyPlacement(); if (!P || !P.list.length) return [];
    return this.standing('trophy', P.key, () => this.trophiesNow(P)); }
  trophiesNow(P){
    const L = this.L, d = L.d, out = [], gone = new Set();
    const one = t => ({look: trophyLook(t), name: t.name, key: trophyKey(t), glow: glowOf(t), taken: !!t.taken, by: t.by, cls: trophyClass(t)});
    const tdc = ((L.bld || []).find(b => b.id === 'trophy') || {}).doors || [], aisleX = tdc.length ? Math.min(...tdc.map(q => q[0])) : null;      /* (the floor's pieces face the aisle from its west line, the door from its east, iq-m5-337b) */
    for (const s of P.spots){ const T = P.items.get(s.id) || []; if (!T.length) continue; for (const k of s.deco || []) gone.add(k);
      const base = {x: s.x, y: s.y, lift: s.lift, where: s.where, spot: s.id, wall: !!s.wall, side: s.wall || null, face: s.floor && s.where === 'hall' && aisleX != null && s.x < aisleX ? 1 : 0};
      if (s.kind === 'grand') out.push(Object.assign(base, one(T[0]), {k: 'great', tier: trophyTier(T[0]) || (trophyClass(T[0]) === 'grand' ? 'lesser' : null)}));
      else if (s.kind === 'board') out.push(Object.assign(base, one(T[0]), {k: 'board', size: /^(grand|large)$/.test(trophyClass(T[0])) ? 'lg' : 'md'}));
      else if (s.kind === 'plaque' || s.kind === 'rail') out.push(Object.assign(base, one(T[0]), {k: 'plaque', rail: s.kind === 'rail', side: s.wall}));
      else if (s.kind === 'gate') out.push(Object.assign(base, one(T[0]), {k: 'gate', tier: trophyTier(T[0]), gw: (L.rooms.gate || {}).w || 4, stone: ((L.rooms.gate || {}).stage || 0) >= 1}));
      else if (s.kind === 'well') out.push(Object.assign(base, one(T[0]), {k: 'jaw'}));
      else if (s.kind === 'rack') out.push({k: 'rack', x: s.x, y: s.y, where: s.where, looks: T.map(trophyLook), keys: T.map(trophyKey), glows: T.map(glowOf), names: T.map(t => t.name)});      /* (its heads hung on its bar as one model, iq-m5-337b) */
      else out.push(Object.assign(base, {k: s.kind, hold: s.hold, looks: T.map(trophyLook), keys: T.map(trophyKey), glows: T.map(glowOf), names: T.map(t => t.name)})); }
    // a wall piece of the great hall or the hall of heroes where a trophy now hangs is taken down
    if (gone.size){ const cellsOf = q => Array.from({length: q.span || 1}, (_, k) => q.face === 'R' ? q.c + ',' + (q.r + k) : (q.c + k) + ',' + q.r); d.deco = d.deco.filter(q => !cellsOf(q).some(k => gone.has(k))); }
    if (P.chest.length){ const T = L.rooms.trophy, room = P.tier && T ? T : L.rooms.great, ok = this.freeFloor(), W = d.W, used = new Set(d.props.map(p => Math.floor(p.y)*W + Math.floor(p.x)).concat(P.spots.filter(s => s.floor).map(s => Math.floor(s.y)*W + Math.floor(s.x))));
      for (const p of this.podiumSpots()) used.add(Math.floor(p.y)*W + Math.floor(p.x));
      let at = null; const dc = ((L.bld || []).find(b => b.id === (room === T ? 'trophy' : 'great')) || {}).doors || [];      // by the door, inside it, beside the aisle
      const cand = []; for (let r = room.y + room.h - 1; r >= room.y; r--) for (let c = room.x; c < room.x + room.w; c++) cand.push([c, r]);
      const dx = dc.length ? dc.reduce((a, q) => a + q[0] + .5, 0)/dc.length : room.x + room.w/2, dy = room.y + room.h;
      cand.sort((a, b) => Math.hypot(a[0] + .5 - dx, a[1] + .5 - dy) - Math.hypot(b[0] + .5 - dx, b[1] + .5 - dy) || a[0] - b[0]);
      for (const [c, r] of cand){ const i = r*W + c; if (dc.some(q => q[0] === c) || used.has(i) || !ok(i)) continue; at = [c + .5, r + .5]; break; }
      if (at) out.push({k: 'chest', x: at[0], y: at[1], n: P.chest.length, where: 'chest'}); }
    return out;
  }
  /* the hall's 3D dressing (racks, stands, banner poles, the garden's trees) stays during a raid's replay (iq-m5-034):
     the raid is fought on the hall as the sim knows it, so where a raider or a defender crosses a piece, the piece is
     drawn faint (knocked aside in the fight) rather than walked through */
  /* the treasure room's door: open while someone stands in its doorway or a step either side, shut otherwise; in a raid shut
     until the first raider is at it, a moment straining under a shoulder, then burst for the rest of it. View only: the
     raid's sim walks its raiders through the doorway as before, so no raid comes out otherwise ("it's just a show") */
  doorTick(people, run){ const T = this.tdoor; if (!T) return; const cx = T.x + 1, near = p => p.alive !== false && Math.abs(p.x - cx) < 1.2 && p.y > T.y - .9 && p.y < T.y + 2.9;
    if (!run){ T.v = people.some(near) ? 1 : 0; return; }
    const F = this._force && this._force.seed === run.seed && this._force.t0 <= run.t + 1e-6 ? this._force : (this._force = {seed: run.seed, t0: run.t, at: null});
    if (F.at == null){ const r = run.foes.find(f => f.alive && Math.hypot(f.x - cx, f.y - (T.y + 2.4)) < 1.9); if (r) F.at = run.t; }
    const k = F.at == null ? -1 : run.t - F.at; T.v = k < 0 ? (run.heroes.some(h => h.alive && !h.downed && near(h)) ? 1 : 0) : k < FORCE_S ? (Math.floor(k*9) % 3 ? 3 : 0) : 2; }
  /* the pieces a raid stands among (raidDressing), once its feast and its props are laid on the raid's map */
  raidObjs(run){ const d = run.d, W = d.W, away = !!(run.raid && run.raid.away);
    return (away ? (d.objs || []).map(rivalLook).concat(d._hx || []) : (this.objs || [])).concat(d._r3 || []).filter(o => !(away && d.hide && d.hide[Math.floor(o.y)*W + Math.floor(o.x)])); }      /* (a rival's own pieces in its livery, view/rivalhall.js) */
  /* a raid's pieces painted before it is shown (iq-m5-406, the night raid: its first frame painted some 185 of them at
     once, a freeze of seconds on a phone): ms milliseconds a frame, true once every piece is painted (or after RAID_WARM.max
     seconds, the rest painted as before). main.js shows the Quarter meanwhile. View only */
  raidWarm(run, ms, ahead){ if (!RAID_WARM.on) return true; const W0 = this._rw;
    if (!W0 || W0.seed !== run.seed){ const d = run.d, B = run.raid && run.raid.away ? [] : (this.L && this.L.bld) || [];
      if (!d._r3){ this.raidDressing(run, true); }      // (its feast and props laid, nothing painted: see raidDressing's dry)
      const keys = new Map(); for (const o of this.raidObjs(run)) if (!artReady(o.type, o.v, null, null, 0)) keys.set(o.type + '|' + (o.v | 0), [o.type, o.v]);
      this._rw = {seed: run.seed, todo: [...keys.values()], job: null, t0: performance.now(), n: keys.size, done: false}; }
    const R = this._rw; if (R.done) return true;
    if (ahead) R.t0 = performance.now();      // (painted on the ride, view/ridepaint.js: nobody waits on it)
    const until = performance.now() + ms;
    while (R.todo.length || R.job){ if (performance.now() >= until) return false;
      if ((performance.now() - R.t0)/1000 > RAID_WARM.max){ R.done = true; RAID_WARM.late++; return true; }
      if (!R.job){ const [t, v] = R.todo.pop(); if (artReady(t, v, null, null, 0)) continue; R.job = artSteps(t, v); }
      for (;;){ if (performance.now() >= until) return false; if (R.job.next().done){ R.job = null; break; } } }
    R.done = true; RAID_WARM.last = {n: R.n, ms: Math.round(performance.now() - R.t0)}; return true; }
  raidDressing(run, dry){ const d = run.d, W = d.W, away = !!(run.raid && run.raid.away), B = away ? [] : (this.L && this.L.bld) || [];      // (a rival's hall, iq-m5-276: its own furniture and banners, never ours)
    if (!away) this.doorTick(null, run);
    if (away){ dressRival(run, this.g); if (!d._hx) d._hx = rivalPieces(d); }      // its stone, its ground, its rooms cut away and its back walls hung (view/rivalhall.js)
    if (!d._feast){ const G0 = (d.rooms || []).find(q => q.id === 'great'), B0 = d.block.slice(); d._feast = G0 && G0.state !== 'ruin' ? feastHall({d, rooms: {great: Object.assign({}, G0, {state: 'built'})}, keep: new Set()}, {c: 3, g: away ? null : this.g}) : []; d.block.set(B0); }      /* (laid on the grid this very raid is fought on: its cells left as the raid has them, or a raid watched ends otherwise than it was settled) */      /* (their great hall's tables as whole long boards with their benches and the high table, as ours, R8: never rows of one-cell tables) */
    if (!d._r3) d._r3 = as3d(d.props, (x, y) => x < d.raid.zoneX && !B.some(b => b.state === 'built' && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h), true).concat(as3d(d.props.filter(p => p.type === 'statue' && !p.r3 && p.x < d.raid.zoneX), () => true), d._feast || []);
    if (dry) return null;
    const whole = away ? this.rivalWhole(run) : [];      // a rival's hall stands whole when zoomed out (BC7, iq-m5-306)
    const objs = this.raidObjs(run); if (!objs.length) return whole;
    const host = away ? run.raid.host || {} : null, hostHer = host ? {div: 'plain', em: HERALDRY_EMS.includes(host.charge) ? host.charge : 'none'} : null;
    // (our own hall: each piece's short shadow baked into the raid's ground once, view/world.js raidLow, iq-m5-405; a banner pole keeps its own, a rival's hall hides and shows its pieces)
    if (!away && RAID_BAKE.on && !d.raidLow) d.raidLow = objs.filter(o => o.type !== 'bannerpole').map(o => ({x: o.x, y: o.y, B: art(o.type, o.v)}));
    const at = new Set(); for (const e of run.heroes.concat(run.foes)) if (e.alive !== false || e.downed) at.add(Math.floor(e.y)*W + Math.floor(e.x));
    return objs.map(o => { let a = 1; for (let y = o.y - 1; y <= o.y + o.h && a === 1; y++) for (let x = o.x - 1; x <= o.x + o.w; x++) if (at.has(y*W + x) && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h){ a = .35; break; }
      return {x: o.x, y: o.y, B: o.type === 'bannerpole' && host ? guildPole(art(o.type, o.v), hostHer, host.cols || ['#444', '#ccc']) : o.type === 'bannerpole' && this.g ? guildPole(art(o.type, o.v), heraldryOf(this.g), guildCols(this.g)) : art(o.type, o.v), a, birds: 0, baked: !away && o.type !== 'bannerpole' && RAID_BAKE.on}; }).concat(whole); }
  /* another guild's hall in a raid stands whole when zoomed out past WHOLE_Z, as the Quarter does (BC7, the user, 17 Nov:
     A): each built building with its roof, the same shapes as ours (view/world/masses.js) in its country's walls and roof
     (world/rules.js PLACE_STYLE rival_*), easing up and down, its inside hidden while it stands shut. View only */
  rivalWhole(run){ const d = run.d, L = d.look, W = d.W; if (!L) return [];
    if (!this.rv || this.rv.seed !== run.seed){ const P = {id: 'rival' + L.id, kind: 'guild', style: 'rival_' + L.country, banner: L.cols, snow: L.ground === 'snow'};
      this.rv = {seed: run.seed, t: performance.now(), whole: false, list: (d.bld || []).filter(b => b.state === 'built').map(b => { const sb = {svc: b.svc || 'g_great', x: b.x, y: b.y, w: b.w, h: b.h, doors: b.doors || [], tier: Math.max(1, b.tier || 1)}; return {x: b.x, y: b.y, w: b.w, h: b.h, spec: makeSpec(sb, P), key: guildKey(sb, P), openK: 1, hidden: false}; })};
      d.hide = d.hide || new Uint8Array(W*d.H); }
    const R = this.rv, now = performance.now(), dt = Math.min(.1, (now - R.t)/1000), z = this.zoom || 1; R.t = now;
    if (z < WHOLE_Z - .02) R.whole = true; else if (z > WHOLE_Z + .02) R.whole = false;
    const out = [], t0 = now;
    for (const b of R.list){ b.openK = Math.max(0, Math.min(1, b.openK + (R.whole ? -2.4 : 2.4)*dt)); const ready = isPainted(b.key) || performance.now() - t0 < 6;
      const Bp = ready ? painted(b.key, b.spec) : null; if (Bp && b.openK < 1) out.push({x: b.x, y: b.y, B: Bp, a: 1 - b.openK, birds: 0});
      const shut = !!Bp && b.openK <= 0; if (shut !== b.hidden){ b.hidden = shut; for (let y = b.y; y < b.y + b.h; y++) d.hide.fill(shut ? 1 : 0, y*W + b.x, y*W + b.x + b.w); } }
    return out; }
  /* who someone of the Quarter is, what they do, what they are doing now, and whether that is worth a card (iq-m5-143) */
  personInfo(id, g){ const w = this.walkers.get(id); if (!w || !w.staff) return null; const st = w.staff, J = w.job || {}, H = g.heroes || {};
    const out = {id, name: w.name, who: '', what: '', now: '', worth: false};
    const own = w.upstairs || /^(sleep|meal|free|wake)$/.test(J.phase || '') || J.spare;      // their own time, a meal, asleep (iq-m5-168): worth a card, in the words of what is seen
    if (st.rides) return riderInfo(this, w, out);
    if (st.visitor){ out.who = `Of ${st.visitor}, another guild`; out.what = 'Visiting the Guild Quarter.'; out.now = w.leaving ? 'Leaving by the gate.' : `Here ${st.why}.`; out.worth = true; return out; }
    if (st.id === 's_trainer'){ out.who = `A famous ${st.cls} trainer, staying the week`; out.what = 'Gives each hero of that calling at home a lesson a day (two a hero at most).'; out.now = 'Teaching in the training field.'; out.worth = true; return out; }
    if (st.fam){ const [who, what] = WHO[st.id] || [w.name, '']; out.who = who; out.what = what; out.now = this.doingOf(w); const B = st.id === FAMILY.alastair.id && emBed(g); if (B && B.from <= (g.clock || 0)) out.now += ` Up again in about ${Math.max(1, Math.round((B.until - g.clock)/HOUR))} hour${Math.round((B.until - g.clock)/HOUR) > 1 ? 's' : ''}.`; out.worth = true; return out; }      // (iq-m5-321; how long he keeps to his bed, 456)
    if (st.hh){ const R0 = HROLES[st.hh] || {}; out.who = `One of the household: ${R0.one || st.hh}`; out.what = R0.fx || 'Helps about the Quarter.'; out.now = this.doingOf(w); out.worth = !!own; return out; }
    const [who, what] = WHO[st.id] || ['Of the Quarter', 'Works about the Guild Quarter.']; out.who = who; out.what = what;
    if (own){ out.now = this.doingOf(w); out.worth = true; return out; }
    if (st.act === 'steward' && J.war){ out.now = 'At the war table in the War Room: the pins, the road and the rival\'s hall in little.'; out.worth = true; return out; }
    if (st.act === 'steward'){ out.now = J.act === 'sit' || J.act === 'count' ? 'At the great table with the day books: wages, upkeep and what to raise next.' : 'About the hall, seeing what is wanted.'; out.worth = true; return out; }
    if (J.patient){ const p = this.walkers.get(J.patient), h = p && H[p.name]; out.now = p ? `Tending ${p.name}${h && h.injuredUntil > (g.clock || 0) ? ', who is mending' : ''}.` : 'Tending the wounded.'; out.worth = true; return out; }
    if (st.act === 'hammer' && J.act === 'hammer'){ const Q = (g.forge && g.forge.queue) || []; out.now = Q.length ? `At the anvil on the forge's orders (${Q.length === 1 ? 'one' : Q.length} in hand).` : 'At the anvil.'; out.worth = Q.length > 0; return out; }
    out.now = J.words || J.act === 'use' ? this.doingOf(w) : J.act === 'sit' ? 'Sat down for a moment.' : J.act === 'pray' ? 'At prayer in the chapel.' : J.act === 'read' ? 'Reading at a desk.' : J.act === 'stand' ? 'Keeping watch.' : 'About their work.'; return out; }
  /* ---------------- the Master Emeritus and his family (iq-m5-321, sim/alastair.js): home once the great hall is restored;
     Alastair about the great hall talking with Osric, his helm off and Truehold propped by his chair; Jasmine about the
     grounds with Jovane never far from her, their guard Hesta close by; Sergeant Aldous at the house's door; Fennimore at
     the house's work and waiting on them at table; at night all three in their house. A raid the Steward reads as one the
     hall would likely lose, or a great beast hunted with the squads: Alastair takes up the sword, puts his helm on and goes */
  famSync(g){
    const home = familyHome(g), hide = home && raidOn(g);
    if (!home){ this.sendOff(Object.values(FAMILY).map(F => this.walkers.get(F.id)).filter(Boolean)); this.sword = null; this.famHide = false; return; }
    if (!this.sword) this.sword = {where: 'stand'};
    // Alastair in bed with his wounds, or still on the road home to it (sim/emrest.js): the three of them take it up as it changes
    if (!raidOn(g)) this.abed = false;      /* (home from the gate while the raid goes on: the books put him to bed once it is over, view/hallsiege.js) */
    { const B = emBed(g), k = B && B.from > (g.clock || 0) ? 'way' : B || this.abed ? 'bed' : '';
      if (k !== (this.famBed || '')){ this.famBed = k; for (const r of ['alastair', 'jasmine', 'jovane']){ const w = this.walkers.get(FAMILY[r].id); if (!w || this.sg && this.sg.of.has(w.name)) continue; if (w.seated && !w.glide) unseat(w, this.seats); w.job = null; w.path = null; w.t = 0; } if (k) this.sword = {where: 'stand'}; }
      const w = this.walkers.get(FAMILY.alastair.id); if (k === 'way' && w) this.sendOff([w]); }
    if (hide !== !!this.famHide){ this.famHide = hide; for (const F of Object.values(FAMILY)){ const w = this.walkers.get(F.id); if (!w) continue; if (w.seated && !w.glide) unseat(w, this.seats); w.job = null; w.path = null; w.t = 0; }      /* (the alarm, or the all clear: whatever they were at, they leave it) */
      this.famHideSay = hide ? 'in' : 'out'; }
    const lv = emeritusLevel(g, guildLevel(g)), inn = [], houseAt = () => { const Q = this.L.rooms.quarters; return Q ? [Q.x + Q.w/2, Q.y + Q.h - 1.5] : this.spot('court'); };
    for (const [role, F] of Object.entries(FAMILY)){ let w = this.walkers.get(F.id); if (w && going(w) && !(role === 'alastair' && this.famBed === 'way')) this.bringBack([w]); if (w || role === 'alastair' && this.famBed === 'way') continue;
      const [x, y] = this.settled ? this.spot('gate') : houseAt(), cls = role === 'alastair' || role === 'door' || role === 'ward' ? 'knight' : 'cleric';
      w = this.walker(F.id, F.name, cls, {}, x, y); w.staff = {id: F.id, name: F.name, cls, fam: role, room: role === 'door' ? 'quarters' : 'great', act: 'family', say: []};
      if (role === 'alastair'){ w.emeritus = true; w.sub = FAMILY.alastair.sub; w.gear = this.emKit(g, lv); w.carryDraw = (c, bx, by, e, now, fc, sc) => { const S = this.sword; if (S && S.where === 'with' && !e.seated && !e.lying && !e.downed) drawCarriedSword(c, bx, by, fc, sc, now); }; }      /* (Truehold on his shoulder when it goes with him, 12 Dec: it was drawn nowhere between its stand and his chair) */
      else if (role === 'jasmine'){ w.layers = ['tf_jasmine']; w.famLook = 'jasmine'; }      /* (their own figures, fair-skinned: tools/art/family321.py) */
      else if (role === 'jovane'){ w.layers = ['tf_jovane']; w.famLook = 'jovane'; w.big = .78; w.speed = 1.2; }
      else if (role === 'butler') w.layers = ['hs_steward_b'];
      else w.gear = {};      /* (the household guard in a warden's plain harness, as the gate wardens are drawn) */
      this.walkers.set(F.id, w); inn.push(w); }
    this.comeIn(inn, 'Coming up the road to the gate'); }
  emKit(g, lv){ const helm = false, k = lv + (helm ? 'h' : ''); if (this._emKit && this._emKit.k === k) return this._emKit.v; const r = rng(kitSeed(g, lv)), out = {};
    for (const [slot, kind] of EM_KIT){ const it = makeItem(r, lv, 0, 'anc', {slot, kind}); if (slot === 'weapon'){ it.name = SWORD.name; it.emeritus = true; } if (slot !== 'helm' || helm) out[slot] = it; }
    this._emKit = {k, v: out}; return out; }
  /* where Truehold is: beside his chair in the great hall, on its stand in the house, or with him */
  swordStand(){ const o = (this.objs || []).find(q => q.type === 'swordstand'); return o ? [o.x + .5, o.y + .5] : null; }
  swordAt(){ const s = this.sword; return !s ? null : s.where === 'chair' ? s.at : s.where === 'stand' ? this.swordStand() : null; }
  /* by day, one or two at the butts (SHOW): who is shooting counted every few seconds; short of it, a hero with a bow at
     their own time sent to them (their job ended, jobFor gives the next), else a yard hand in at the gate to do it */
  showOn(g){ const h = this.hourF || 0, S = this.S; return !!(S && S.butt && S.butt.length && this.L.cond > 0 && h >= SHOW.from && h < SHOW.to && !(this.sky && this.sky.shelter) && !(this.wet && this.wet() >= 2) && !raidOn(g)); }      /* (never in a downpour: off the range for a roof like any pastime, 12 Dec) */
  showArrows(g){ const on = this.showOn(g);
    if (!on){ this.sendOff(BOWMEN.map(q => this.walkers.get(q[0])).filter(Boolean), 'Off home, the shooting done'); for (const w of this.walkers.values()){ if (w.showPick) w.showPick = false; if (w.job && w.job.show && !w.job.ended){ w.job.dur = 0; w.job.ended = true; if (w.path && !w.glide) w.path.length = 0; } } return; }      /* (the show over, or a downpour: those at the butts leave off too) */
    const want = Math.min(SHOW.want, this.S.butt.length), at = [...this.walkers.values()].filter(w => w.job && w.job.act === 'shoot' && !w.job.bolt || w.showPick).length; if (at >= want) return;
    const now = g.clock || 0; if (at && this.showT != null && now - this.showT < SHOW.every && now >= this.showT) return; this.showT = now;      /* (nobody at the butts at all: filled at once, not at the next look) */
    const free = w => { const h = !w.staff && !w.animal && g.heroes[w.name]; const J = w.job; return !!(h && !injured(g, h) && h.duty !== 'guard' && J && J.phase === 'free' && !/^(sleep|meal|shoot|chat|loft|ownroom)$/.test(J.act) && !J.meal && !J.host && !w.glide && !w.leave && !w.upstairs && !w.loftMove && !w.showPick && hasBow(w)); };
    const C = [...this.walkers.values()].filter(free).sort((p, q) => Math.hypot(p.x - this.S.butt[0].at[0], p.y - this.S.butt[0].at[1]) - Math.hypot(q.x - this.S.butt[0].at[0], q.y - this.S.butt[0].at[1]));
    let need = want - at; const inn = [], call = w => { w.showPick = true; if (w.job) w.job.dur = 0; if (w.path && !w.glide) w.path.length = 0; };      /* (a walk under way broken off: the old job ran to its end first, and the butts stood empty a while, 12 Dec) */
    for (const w of C){ if (!need) break; call(w); need--; }
    // none to hand: the yard's own hands, in at the gate (once a day), or set to it from their chores
    for (const [id, name] of BOWMEN){ if (!need) break; let w = this.walkers.get(id);
      if (!w){ const r = rng(hashSeed('bowman', id)), gear = {weapon: makeItem(r, 8, 0, 'com', {slot: 'weapon', kind: 'bow'}), chest: makeItem(r, 8, 0, 'com', {slot: 'chest', kind: 'leather'})}, [x, y] = this.spot('gate');
        w = this.walker(id, name, 'ranger', gear, x, y); w.staff = {id, name, cls: 'ranger', room: this.L.rooms.yard && this.L.rooms.yard.tier > 0 ? 'yard' : 'court', act: 'bowman', bowman: true, say: ['Straight and true.', 'Three in the gold. Well, near enough.', 'Mind the line.']}; this.walkers.set(id, w); inn.push(w); }
      if (going(w)) this.bringBack([w]); if (w.job && w.job.act === 'shoot' || w.showPick) continue; call(w); need--; }
    this.comeIn(inn, 'Coming up the road for the butts'); }
  /* a place at the butts nobody else is shooting from; the job */
  showJob(w){ const S = this.S; if (!S || !S.butt || !S.butt.length) return null; const taken = new Set([...this.walkers.values()].filter(o => o !== w && o.job && o.job.act === 'shoot' && o.job.spot).map(o => o.job.spot.at.join()));
    const L = S.butt.filter(q => !taken.has(q.at.join())); if (!L.length) return null; const sp = L[Math.floor(Math.random()*L.length)], [a, b] = SHOW.dur;
    return {spot: sp, act: 'shoot', show: true, phase: w.staff ? 'work' : 'free', kind: w.staff ? null : 'play', wetOk: false, dur: a + Math.random()*(b - a), words: pick(w.staff ? HAND_WORDS : SHOW_WORDS)}; }
  /* the high table (the user, 12 Dec: "no one else can sit on that chair or the high table that isn't supposed to"): a seat
     kept for someone theirs alone, the high seat (the great hall's throne) Alastair's even where none is written on it,
     the family's side table the family's; the high table's other chairs only where the caller says (ok: the Company and
     the captains at dinner and supper, mealJob; the family at their meals); every booking in the hall through here */
  highFor(w, s, ok){ if (!s) return false; const own = s.own || (s.type === 'f_throne' && this.inRoom([s.x, s.y], 'great') ? FAMILY.alastair.id : null); if (own) return own === w.id;
    const t = s.of; return !(t && (t.high || t.side)) || !!ok; }
  bookIn(w, s, SB, ok){ return this.highFor(w, s, ok) && bookSeat(w, s, SB); }
  famSeat(w, at, r, room, o){ const SB = this.seats; if (!SIT.on || !SB || !SB.size || !at) return null; const R = this.L.rooms[room]; if (!R || !this.built(room)) return null;
    const inR = s => s.cell[0] >= R.x && s.cell[0] < R.x + R.w && s.cell[1] >= R.y && s.cell[1] < R.y + R.h && (!o.not || !o.not(s)) && (!o.mine || s.own === w.id);
    const s = SB.near(at[0], at[1], r, q => inR(q) && q.own === w.id, w.id) || SB.near(at[0], at[1], r, q => inR(q) && this.highFor(w, q, o.high), w.id); if (!s || !this.bookIn(w, s, SB, o.high)) return null;      /* (one's own seat first: Jovane's raised chair, iq-m5-336m) */ w.sitWork = o.pose || 'sit';
    return Object.assign({spot: {at: s.ap.slice()}, act: 'sit', seat: s, pose: o.pose || 'sit', room, dur: o.dur || 60}, o.job || {}); }
  famNear(w, at, r){ const d = this.L.d; for (let k = 0; k < 42; k++){ const an = k*2.39996, rr = r*(k < 14 ? 1 : k < 28 ? 2 : 3)*(.45 + .55*((k*37) % 11)/10), x = at[0] + Math.cos(an)*rr, y = at[1] + Math.sin(an)*rr, i = Math.floor(y)*d.W + Math.floor(x);
      if (i >= 0 && i < d.W*d.H && d.tiles[i] === 1 && !d.block[i] && this.roomAt(x, y) !== 'quarters' === (this.roomAt(at[0], at[1]) !== 'quarters')) return [Math.floor(x) + .5, Math.floor(y) + .5]; }
    return [w.x, w.y]; }      /* (never the target itself: a bed or table is solid) */
  highSeat(){ const G = this.L.rooms.great; if (!G) return null; const p = (this.L.d.props || []).find(q => q.type === 'f_throne' && this.inRoom([q.x, q.y], 'great')); return p ? [Math.floor(p.x) + .5, Math.floor(p.y) + .5] : [G.x + G.w/2, G.y + 1.5]; }
  famJob(g, w){
    const st = w.staff, role = st.fam, B = Object.assign({}, this.phaseOf(g, w, null)), ph = B.phase, S = this.S, Q = this.QS || {}, F = id => this.walkers.get(FAMILY[id].id), wet = this.wet() >= 2, J0 = w.job;
    const out = J => Object.assign(J, {phase: J.phase || (ph === 'free' || ph === 'wake' ? 'free' : ph)});
    const bedOf = half => { const L = S.bunk.filter(q => this.inRoom(q.at, 'quarters')); return L.find(q => q.face && q.face.m3 === (half == null ? 'childbed' : 'kingbed') && (half == null || q.face.m3v === half)) || null; };
    const sleep = (half, words) => { const b = bedOf(half); return b ? out({spot: b, act: 'sleep', dur: 1e4, words}) : out({spot: {at: this.spot('quarters')}, act: 'stand', pose: 'look', dur: 20, words}); };
    const jas = F('jasmine'), jov = F('jovane'), A = F('alastair'), osric = this.walkers.get('s_steward');
    const abed = this.famBed === 'bed', bedAt = abed && (bedOf(1) || {}).at;      /* (hurt, he has the near half, where he is seen; Jasmine the far one) */
    if (role === 'alastair' && abed) return sleep(1, 'In his own bed with his wounds, and not to leave it until he is mended.');
    // raiders at the hall (iq-m5-321): the family in their house, Hesta and the sergeant inside its door facing out, Fennimore with them
    if (this.famHide){ const who = (R => ((R.live || R.plan || {}).mon) ? 'monsters' : 'raiders')((g.realm || {}).raids || {}), Qr = this.L.rooms.quarters; if (Qr){ const dx = Qr.x + Math.floor(Qr.w/2), dy = Qr.y + Qr.h - 1, inDoor = k => [dx - .5 + k, dy - .5];
        if (role === 'door' || role === 'ward'){ const at = inDoor(role === 'door' ? 1 : 0); return out({spot: {at, face: {x: at[0], y: at[1] + 3}}, act: 'stand', pose: 'look', dur: 30, phase: 'work', room: 'quarters', words: `Inside the house's door, armed and facing out, while ${who} are at the hall.`}); }
        if (role === 'jovane'){ const at = jas ? [jas.x, jas.y] : this.famTable(); const sj = this.famSeat(w, this.famTable(), 6, 'quarters', {pose: 'sit', dur: 40, job: {kind: 'hide', words: `Kept safe in the house with her mother while ${who} are at the hall.`}}); if (sj) return out(sj); return out({spot: {at: this.famNear(w, at, 1)}, act: 'stand', pose: 'look', dur: 20, room: 'quarters', words: `Kept safe in the house with her mother while ${who} are at the hall.`}); }
        const WD = {alastair: `In the house with Jasmine and Jovane while ${who} are at the hall, Truehold to hand.`, jasmine: `In the house with Jovane while ${who} are at the hall, keeping her calm.`, butler: `Barring the house's shutters while ${who} are at the hall.`};
        const sj = role !== 'butler' && this.famSeat(w, this.famTable(), 6, 'quarters', {pose: 'sit', dur: 40, job: {kind: 'hide', words: WD[role]}}); if (sj) return out(sj);
        return out({spot: {at: this.famNear(w, this.famTable(), 3)}, act: 'stand', pose: 'look', dur: 25, room: 'quarters', words: WD[role]}); } }
    if (role === 'door') return out({spot: {at: this.doorPost(), face: (q => ({x: q[0], y: q[1]}))(this.doorPost(-2, 3))}, act: 'stand', pose: 'look', dur: 20 + Math.random()*20, phase: 'work', words: this.hourF >= 21 || this.hourF < 6 ? 'Keeping the door of the Master Emeritus\'s house through the night.' : 'Keeping the door of the Master Emeritus\'s house.'});
    if (role === 'alastair'){
      /* (hook, a later build, docs/m5-living.md "Alastair, later": when he is called to a raid the hall would likely lose, or
         to a great beast hunted with the squads, he takes up the sword, helm on, and runs to the hall's door or out at the gate
         here, before his day's job; branch work-alastair-battle) */
      // the sword fetched first where the next thing needs it: to the house at bedtime, to the hall in the morning
      const sw = this.sword || {where: 'stand'}, inHall = ph === 'work' || ph === 'meal' || ph === 'free';
      if (ph === 'sleep' && sw.where === 'chair' && sw.at && this.inRoom([w.x, w.y], 'great')) return out({spot: {at: this.famNear(w, sw.at, 1), face: {x: sw.at[0], y: sw.at[1]}}, act: 'use', pose: 'lift', dur: 1.4, fetch: true, words: 'Taking Truehold up from beside his chair for the night.'});
      if (ph === 'sleep') return sleep(0, 'Asleep in the great bed of his own house.');
      if (inHall && sw.where === 'stand' && this.inRoom([w.x, w.y], 'quarters')){ const at = this.swordStand(); if (at) return out({spot: {at: this.famNear(w, at, 1), face: {x: at[0], y: at[1]}}, act: 'use', pose: 'lift', dur: 1.4, fetch: true, words: 'Taking Truehold down from its stand for the day.'}); }
      if (ph === 'wake'){ const uj = this.useJob(w, 'hero', ['quarters'], ['washstand']); if (uj) return out(Object.assign(uj, {words: 'Up, and a wash at his own washstand.'})); return out({spot: {at: this.spot('quarters')}, act: 'stand', pose: 'look', dur: 8, words: 'Up and about in his house.'}); }
      if (ph === 'meal' && B.tag === 'breakfast'){ const sj = this.famSeat(w, this.famTable(), 2.2, 'quarters', {pose: 'eatsit', job: {meal: B.tag, words: 'At breakfast at his own table, his helm off, Jasmine and Jovane with him.'}}); if (sj) return out(sj); }      /* (breakfast at home; dinner and supper at the high table) */
      if (ph === 'meal'){ const hs = this.highSeat(), sj = hs && this.famSeat(w, hs, 1.2, 'great', {pose: 'eatsit', mine: true, job: {meal: B.tag, words: `At ${B.tag || 'table'} in the high seat at the head of the high table${this.walkers.get('Brann') ? ', Brann, the Guild Master, beside him' : ''}, his helm off.`}});
        if (sj) return out(sj); }
      /* in the great hall he sits in his own high seat and nowhere else (the user, 12 Dec: "why does alastair sit there and
         not at his chair?"): talk with Osric, a cup of wine, an hour at ease, all from the head of the high table */
      const r = Math.random(), hs0 = this.highSeat(), throne = (pose, dur, kind, words) => hs0 && this.famSeat(w, hs0, 1.2, 'great', {pose, mine: true, dur, job: {kind, words}});
      if (r < .45 && osric && osric.seated && this.inRoom([osric.x, osric.y], 'great')){ const sj = throne('talksit', 70 + Math.random()*60, 'chat', 'In the high seat, his helm off, Osric at his elbow, talking over the guild\'s affairs.'); if (sj) return out(sj); }
      if (r < .7){ const sj = throne(Math.random() < .5 ? 'sipsit' : 'sit', 60 + Math.random()*50, 'fire', pick(['In the high seat with a cup of wine, his helm off, Truehold propped behind his chair.', 'At ease in the high seat at the head of the hall, a cup of wine at his hand.', 'In the high seat, watching the hall go about its day, Truehold behind his chair.'])); if (sj) return out(sj); }
      if (r < .85 && !wet && Q.field && Q.field.length){ const s0 = Q.field[Math.floor(Math.random()*Q.field.length)]; return out({spot: {at: s0.at, face: s0.face}, act: 'watch', pose: 'look', kind: 'watch', dur: 45 + Math.random()*30, words: 'Watching the training in the field, now and then calling a word of advice.'}); }
      if (r < .93){ const desk = (this.objs || []).find(o => o.type === 'f_desk' && this.inRoom([o.x + .5, o.y + .5], 'quarters')) || (this.L.d.props || []).find(o => o.type === 'f_desk' && this.inRoom([o.x, o.y], 'quarters'));
        const sj = desk && this.famSeat(w, [Math.floor(desk.x) + .5, Math.floor(desk.y) + 1.5], 2, 'quarters', {pose: 'writesit', dur: 60 + Math.random()*40, job: {kind: 'read', words: 'At his writing desk in his house, writing to old friends of the road.'}}); if (sj) return out(sj); }
      const sj = throne('sit', 50, 'fire', 'In the high seat at the head of the great hall, his helm off, Truehold propped behind his chair.');
      return out(sj || {spot: {at: this.spot('great')}, act: 'stand', pose: 'look', kind: 'walk', dur: 20, words: 'Strolling about the great hall, looking at the trophies of his own day.'}); }
    if (role === 'jasmine'){
      /* Alastair in bed with his wounds: she keeps by him, and they eat at home; the first three hours she never leaves him,
         and later only now and then (456: each walk with Jovane takes minutes, so at one in four she was away most of the day) */
      if (bedAt && ph === 'meal'){ const sj = this.famSeat(w, this.famTable(), 2.2, 'quarters', {pose: 'eatsit', job: {meal: 'breakfast', words: 'Eating at her own table with Jovane, an ear out for Alastair in his bed.'}}); if (sj) return out(sj); }
      if (bedAt && ph !== 'sleep' && !(jov && jov.job && jov.job.act === 'sleep' && !jov.downed) && (g.clock - (emBed(g) || {from: 0}).from < DAY/8 || Math.random() < .95)){ const r = Math.random(), at = this.famNear(w, bedAt, 1.2), face = {x: bedAt[0], y: bedAt[1]};
        return out({spot: {at, face}, act: 'stand', pose: r < .35 ? 'talk' : r < .6 ? 'hold' : 'look', dur: 25 + Math.random()*25, kind: 'walk', room: 'quarters', words: r < .35 ? 'By Alastair\'s bed, talking with him to pass the time.' : r < .6 ? 'Bringing Alastair a bowl of broth in bed.' : 'By Alastair\'s bed, seeing that he stays in it.'}); }
      if (ph === 'sleep') return sleep(abed ? 0 : 1, 'Asleep in the great bed of her own house.');
      if (jov && jov.job && jov.job.act === 'sleep' && !jov.downed){ const b = jov.job.spot && jov.job.spot.at; if (b) return out({spot: {at: this.famNear(w, b, 1.2), face: {x: b[0], y: b[1]}}, act: 'stand', pose: 'look', dur: 10, kind: 'bed', words: 'Putting Jovane to bed, a story and a song.'}); }
      if (ph === 'wake'){ const uj = this.useJob(w, 'hero', ['quarters'], ['washstand']); if (uj) return out(Object.assign(uj, {words: 'Up, and dressing Jovane for the day.'})); }
      if (ph === 'meal' && B.tag === 'breakfast'){ const sj = this.famSeat(w, this.famTable(), 2.2, 'quarters', {pose: 'eatsit', job: {meal: B.tag, words: 'At breakfast at her own table, Jovane on her knee half the time.'}}); if (sj) return out(sj); }
      if (ph === 'meal'){ const hs = this.highSeat(), mine = hs && this.famSeat(w, hs, 9, 'great', {pose: 'eatsit', mine: true, job: {meal: B.tag, words: `At ${B.tag || 'table'} at the side table by the high table, Jovane beside her in her own little chair.`}}); if (mine) return out(mine);
        const near = A && A.seated ? [A.x, A.y] : hs, sj = near && this.famSeat(w, near, 2.6, 'great', {pose: 'eatsit', not: s => hs && Math.hypot(s.x - hs[0], s.y - hs[1]) < .6, high: true, job: {meal: B.tag, words: `At ${B.tag || 'table'} at the high table near Alastair, Jovane at her elbow.`}}); if (sj) return out(sj); }      /* (no side table where the hall has no room for it: the high table itself) */
      if (jov && jov.job && jov.job.act === 'sleep'){ const sj = this.famSeat(w, this.spot('quarters'), 6, 'quarters', {pose: Math.random() < .5 ? 'readsit' : 'sit', dur: 60, job: {kind: 'read', words: 'Sat by her own hearth with a book while Jovane sleeps.'}}); if (sj) return out(sj);  return out({spot: {at: this.spot('quarters')}, act: 'stand', pose: 'look', dur: 30, room: 'quarters', kind: 'read', words: 'Looking in on Jovane asleep, and tidying her house.'}); }
      const r = Math.random();
      if (r < .3 && A && A.seated && this.inRoom([A.x, A.y], 'great')){ const sj = this.famSeat(w, [A.x, A.y], 9, 'great', {pose: 'talksit', mine: true, dur: 50 + Math.random()*40, job: {kind: 'chat', words: 'In her own chair by the high table, talking with Alastair, Jovane playing about their feet.'}}); if (sj) return out(sj); }      /* (her own chair at the side table: the high table's are not hers to take between meals) */
      const rooms = (wet ? ['great', 'quarters'] : ['court', 'garden', 'orchard', 'great', 'court', 'pond', 'emgarden', 'emgarden']).filter(id => this.built(id) || id === 'court'), room = rooms[Math.floor(Math.random()*rooms.length)];
      const WORDS = {emgarden: 'In her own walled garden with Jovane, among the flower beds.', court: 'In the square with Jovane, keeping an eye on her.', garden: 'In the kitchen garden with Jovane, the herbs and the hens.', orchard: 'Walking under the orchard\'s trees, Jovane running ahead.', great: 'About the great hall with Jovane, out of the weather.', pond: 'By the pond with Jovane, a careful hand on her collar.', quarters: 'In her own house with Jovane, out of the rain.'};
      if (Math.random() < .4){ const sj = this.seatIn(w, [room], {}); if (sj) return out(Object.assign(sj, {kind: 'sit', dur: 45 + Math.random()*35, words: WORDS[room]})); }
      return out({spot: {at: this.spot(room)}, act: 'stand', pose: 'look', kind: 'walk', dur: 40 + Math.random()*40, room, words: WORDS[room]}); }
    if (role === 'jovane'){
      const mum0 = jas ? [jas.x, jas.y] : [w.x, w.y];
      if (ph === 'sleep'){ if (jas && Math.hypot(w.x - mum0[0], w.y - mum0[1]) > 3) return out({spot: {at: this.famNear(w, mum0, 1.2)}, act: 'stand', pose: 'look', kind: 'walk', dur: 30, follow: true, phase: 'free', words: 'Yawning, and off to find her mother.'});
        w.speed = 1; return sleep(null, B.i > 2 && this.hourF < 16 ? 'Fast asleep for her nap in her own little bed.' : 'Fast asleep in her own little bed.'); }
      w.speed = 1.2; if (abed && ph === 'meal') B.tag = 'breakfast';      /* (at their own table while he is in bed) */
      const follow = words => out({spot: {at: this.famNear(w, mum0, 1.2)}, act: 'stand', pose: 'look', kind: 'walk', dur: 30, follow: true, phase: 'free', words});      // (at her mother's heels, re-aimed as she goes: famTick)
      if (jas && Math.hypot(w.x - mum0[0], w.y - mum0[1]) > 3.5) return follow('Running after her mother.');
      if (jas && jas.job && jas.job.meal && !jas.seated) return follow('Running after her mother, in to the meal.');
      if (ph === 'meal' && !(jas && jas.job && jas.job.meal)) return out({spot: {at: this.famNear(w, mum0, 2)}, act: 'stand', pose: 'look', kind: 'walk', dur: 3, phase: 'free', words: 'Toddling about by her mother, waiting for her dinner.'});
      const hc = tag => this.famSeat(w, this.highSeat() || mum0, 9, 'great', {pose: 'eatsit', mine: true, job: {meal: tag, phase: 'meal', words: `At ${tag || 'table'} in her own little raised chair by her mother, mostly not eating it.`}});      /* (her own chair at the family's side table) */
      if (jas && jas.job && jas.job.meal && jas.job.meal !== 'breakfast' && ph !== 'meal'){ const sj = hc(jas.job.meal); if (sj) return out(sj); }
      if (ph === 'meal' && B.tag !== 'breakfast'){ const sj = hc(B.tag); if (sj) return out(sj); }
      if (jas && jas.job && jas.job.meal && ph !== 'meal'){ const at = mum0, hs0 = this.highSeat(), sj = this.famSeat(w, jas.job.meal === 'breakfast' && !jas.seated ? this.famTable() : at, 2.4, jas.job.meal === 'breakfast' ? 'quarters' : 'great', {pose: 'eatsit', high: jas.job.meal !== 'breakfast', not: s => hs0 && Math.hypot(s.x - hs0[0], s.y - hs0[1]) < .6, job: {meal: jas.job.meal, phase: 'meal', words: 'At table beside her mother, mostly not eating.'}}); if (sj) return out(sj); }
      if (ph === 'meal'){ const bk = B.tag === 'breakfast', near = jas && jas.seated ? mum0 : bk ? this.famTable() : this.highSeat(), hs = this.highSeat(), sj = near && this.famSeat(w, near, bk && !(jas && jas.seated) ? 2.2 : 2.4, bk ? 'quarters' : 'great', {pose: 'eatsit', high: !bk, not: s => hs && Math.hypot(s.x - hs[0], s.y - hs[1]) < .6, job: {meal: B.tag, words: `At ${abed ? 'table' : B.tag || 'table'} beside her mother, mostly not eating it.`}}); if (sj) return out(sj); }
      const mum = jas ? (jas.job && jas.job.spot && jas.job.spot.at && !jas.seated ? jas.job.spot.at : [jas.x, jas.y]) : [w.x, w.y];
      const by = at => at && Math.hypot(at[0] - mum[0], at[1] - mum[1]) < 3.2;      /* (whatever she goes to, within her leash of her mother, famTick: never sent past it and turned back, the user 12 Dec) */
      if (this.inRoom(mum, 'quarters') && Math.random() < .5){ const uj = this.useJob(w, 'child', ['quarters'], ['toychest']); if (uj && by(uj.spot.at)) return out(Object.assign(uj, {kind: 'play', dur: 8 + Math.random()*8, words: 'Turning out her toy chest onto the rug.'})); }
      const r = Math.random(), mates = [...this.walkers.values()].filter(o => o !== w && !o.animal && !(o.staff && o.staff.fam) && !o.upstairs && !o.downed && !this.inside(o) && Math.hypot(o.x - mum[0], o.y - mum[1]) < 4 && !(o.job && o.job.act === 'sleep'));
      if (r < .45 && mates.length){ const o = mates[Math.floor(Math.random()*mates.length)], at = this.bedside(o); if (by(at)) return out({spot: {at, face: o}, act: 'chat', pose: 'talk', kind: 'chat', mate: null, dur: 7 + Math.random()*7, words: `Chattering to ${o.name.split(',')[0]} about everything she can see.`, talkTo: o.id}); }
      const dog = this.walkers.get('a_dog'); if (r < .6 && dog && by([dog.x, dog.y])) return out({spot: {at: this.bedside(dog) || [dog.x, dog.y], face: dog}, act: 'stand', pose: 'cheer', kind: 'dog', dur: 4 + Math.random()*3, words: 'Chasing the dog round the square, squealing with delight.'});
      if (r < .85){ const at = this.famNear(w, mum, 2.2); if (by(at)) return out({spot: {at}, act: 'stand', pose: 'look', kind: 'walk', dur: 2 + Math.random()*4, words: 'Toddling about, exploring everything.'}); }
      return out({spot: {at: [w.x, w.y]}, act: 'stand', pose: 'cheer', kind: 'play', dur: 2.5, words: 'Hopping about, delighted with something.'}); }
    if (role === 'ward'){
      if (ph === 'sleep' && (!jas || (jas.job && jas.job.act === 'sleep'))) return out(this.sleepJob(g, w, null));
      if (jas && (this.inRoom([jas.x, jas.y], 'quarters') || this.inRoom(jas.job && jas.job.spot && jas.job.spot.at || [0, 0], 'quarters'))) return out({spot: {at: this.wardPost(), face: (q => ({x: q[0], y: q[1]}))(this.doorPost(-3, -2))}, act: 'stand', pose: 'look', dur: 8 + Math.random()*6, phase: 'work', words: 'At the house\'s door beside the sergeant while the family is in.'});      /* (to the west of the door as the sergeant is to the east, off the walk in: she stood on it and Jovane, coming in to bed, was held outside, 12 Dec) */      // (the house is the family's: she waits outside)
      const at = jas ? [jas.x, jas.y] : this.spot('court'); return out({spot: {at: this.famNear(w, at, 2.2), face: jov || jas}, act: 'stand', pose: 'look', dur: 6 + Math.random()*6, phase: 'work', words: 'Watching over Jasmine and Jovane, a hand on her sword.'}); }
    if (role === 'butler'){
      if (ph === 'sleep') return out(this.sleepJob(g, w, null));
      if (ph === 'meal' && A && A.job && A.job.meal && A.seated){ const at = this.bedside(A); if (at) return out({spot: {at, face: A}, act: 'stand', pose: 'hold', dur: 30, phase: 'work', words: 'Waiting on the family at the high table.'}); }
      if (ph === 'meal'){ const J = this.mealJob(g, w, null, B); if (J) return out(J); }
      const uj = Math.random() < .5 ? this.useJob(w, 'butler', ['quarters']) : this.useJob(w, 'hero', ['quarters'], ['washstand']); if (uj && Math.random() < .8) return out(Object.assign(uj, {phase: 'work', words: uj.spot.type === 'wardrobe' ? 'Folding the family\'s clothes away in the wardrobe.' : uj.spot.type === 'washstand' ? 'Filling the washstand\'s jug with clean water.' : 'At the house\'s work.'}));
      return out({spot: {at: this.spot('quarters')}, act: 'sweep', pose: 'sweep', dur: 10 + Math.random()*8, room: 'quarters', phase: 'work', words: 'Sweeping the house\'s floors.'}); }
    return out({spot: {at: this.spot('court')}, act: 'stand', pose: 'look', dur: 10}); }
  /* each tick: the sword put down where he settles with it, a toddler never far from her mother, the guard close by */
  famTable(){ const R = this.L && this.L.rooms && this.L.rooms.quarters; return R ? [R.x + 9, R.y + 5] : this.spot('quarters'); }      /* (the middle of their grand round table in the house, iq-m5-336m) */
  famTick(g, dt){ const A = this.walkers.get(FAMILY.alastair.id), s = this.sword;
    if (this.famHideSay){ const L = hideLines(this.famHideSay, Math.random), jas0 = this.walkers.get(FAMILY.jasmine.id), jov0 = this.walkers.get(FAMILY.jovane.id), wd0 = this.walkers.get(FAMILY.ward.id); this.famHideSay = null;      /* (into the house at the alarm, out at the all clear: a word from each) */
      if (L){ if (jas0) this.bubbles.push({id: jas0.id, text: L.jasmine, t: 0}); if (jov0) this.bubbles.push({id: jov0.id, text: L.jovane, t: -2.2}); if (wd0) this.bubbles.push({id: wd0.id, text: L.guard, t: -1.2}); } }
    if (A && s && s.where === 'chair' && !A.seated && Math.hypot(A.x - s.at[0], A.y - s.at[1]) > 1.6) this.sword = {where: 'with'};      /* (up and off: he takes it with him) */
    if (A && s && A.job && !(A.path && A.path.length)){
      if (A.job.fetch && A.t > .8){ this.sword = {where: 'with'}; A.job.fetch = false; }
      else if (s.where === 'with' && A.job.act === 'sleep' && A.downed) this.sword = {where: 'stand'};
      else if (s.where === 'with' && A.seated && !A.glide && this.inRoom([A.x, A.y], 'great')){ const hs = this.highSeat(), high = hs && Math.hypot(hs[0] - A.x, hs[1] - A.y) < .9; this.sword = {where: 'chair', at: high ? [A.x + .12, A.y - .62] : [A.x + .65, A.y + .15], high}; }      /* (at the high seat it leans behind the throne, its hilt over the back, never in front of whoever sits either side) */
    }
    const jas = this.walkers.get(FAMILY.jasmine.id), jov = this.walkers.get(FAMILY.jovane.id), wd = this.walkers.get(FAMILY.ward.id);
    if (jas && jov && jov.job && jov.job.follow && (jov.fT = (jov.fT || 0) - dt) <= 0){ jov.fT = .7; const d0 = Math.hypot(jas.x - jov.x, jas.y - jov.y);      // at her mother's heels: re-aimed as her mother goes, done once beside her
      if ((d0 < 1.8 && !(jas.path && jas.path.length)) || (jas.seated && d0 < 3.2)) jov.job.dur = 0; else if (d0 >= 1.2){ const at = this.famNear(jov, [jas.x, jas.y], 1); jov.job.spot = {at}; jov.job.go = at; jov.path = this.route(jov, at[0], at[1]); } }
    /* (on her way round the table to the seat by her seated mother she is not far, however the walk bends: the user, 12 Dec,
       saw her "stuck running between places" at breakfast, sent to a seat by the table's middle, turned back on the way as
       too far, sent after her mother, and so again) */
    const tgt = jov && jov.job && (jov.seatGo ? [jov.seatGo.x, jov.seatGo.y] : jov.job.spot && jov.job.spot.at), toMum = tgt && jas && !(jas.path && jas.path.length) && Math.hypot(tgt[0] - jas.x, tgt[1] - jas.y) < 3.2 && Math.hypot(jas.x - jov.x, jas.y - jov.y) < 8;
    if (!this.famHide && jas && jov && jov.job && !jov.job.follow && !toMum && jov.job.act !== 'sleep' && !jov.glide && Math.hypot(jas.x - jov.x, jas.y - jov.y) > 3.5){ if (jov.seated) rise(jov); else { jov.job.dur = 0; jov.path = null; } }      // (never far: back to her mother's side)
    if (!this.famHide && jas && jov && jov.seated && !jov.glide && jov.job && jov.job.meal && !(jas.seated && jas.job && jas.job.meal)) rise(jov);      // (her mother up from the table: she gets down too)
    if (!this.famHide && jas && jov && jas.job && jas.job.meal && jas.seated && jov.job && !jov.job.meal && !jov.job.follow && jov.job.act !== 'sleep' && !jov.glide && !jov.seated){ jov.job.dur = 0; }      // (her mother sat down to the meal: she sits too)
    if (!this.famHide && jas && jov && jov.job && jov.job.act === 'sleep' && !jov.downed && jas.job && jas.job.kind !== 'bed' && jas.job.act !== 'sleep' && !jas.glide){ if (jas.seated) rise(jas); else { jas.job.dur = 0; jas.path = null; } }      // (bedtime: her mother takes her, turned back from a walk too: iq-m5-342)
    if (!this.famHide && jas && jov && jas.job && jas.job.act !== 'sleep' && !jas.seated && !jas.glide && jas.path && jas.path.length > 2 && jov.job && !jov.job.follow && !(jov.job.act === 'sleep' || jov.job.meal) && !jov.glide){ if (jov.seated) rise(jov); else { jov.job.dur = 0; jov.path = null; } }      // (her mother walking on: she follows)
    if (jas && jov){ const awake = !(jov.job && jov.job.act === 'sleep') && !jov.downed && !jov.glide, d = Math.hypot(jas.x - jov.x, jas.y - jov.y); jas.speed = !this.famHide && awake && jas.path && jas.path.length && d > 2.6 ? (d > 4.5 ? .35 : .7) : 1; }      /* (a mother walking with a toddler: she slows for her to catch up) */
    if (!this.famHide && jas && wd && wd.job && wd.job.act !== 'sleep' && Math.hypot(jas.x - wd.x, jas.y - wd.y) > 5 && !(wd.path && wd.path.length) && !this.inRoom([jas.x, jas.y], 'quarters')){ wd.job.dur = 0; }
    if (!this.famHide && wd && wd.path && wd.path.length && this.inRoom([wd.path[wd.path.length - 1][0], wd.path[wd.path.length - 1][1]], 'quarters')){ wd.job = null; wd.path = null; wd.t = 0; } }      // (never into the house)
  /* Truehold where it rests, drawn among the Quarter's things (view/world.js run.stage) */
  emStage(){ const at = this.swordAt(), s = this.sword, d = this.L && this.L.d; if (!at || !d) return null; const i = Math.floor(at[1])*d.W + Math.floor(at[0]); if (d.hide && d.hide[i]) return null;
    const mode = s.where === 'stand' ? 'stand' : 'prop'; return [{x: at[0], y: at[1], dk: mode === 'stand' ? .4 : s.high ? -1.11 + .5 : .1, draw: (g, x, y, now) => drawQuarterSword(g, x, y, mode, now, 1)}]; }
  /* the family's talk (iq-m5-321, sim/alastairtalk.js): one of them speaks, to whoever is by them or to nobody; always true
     (they never fall back to the staff's lines) */
  famChat(g, w){ if (w.job && w.job.act === 'sleep') return true; const role = w.staff.fam, near = this.famNearby(w, 3.2);
    let o = w.job && w.job.talkTo ? this.walkers.get(w.job.talkTo) : null; if (o && (Math.hypot(o.x - w.x, o.y - w.y) > 3.2 || this.bubbles.some(b => b.id === o.id))) o = null;
    if (!o && near.length && Math.random() < .6) o = near[Math.floor(Math.random()*near.length)];
    if (o && this.famSpeak(w, role, o, o.name === 'Brann' && !o.staff ? 'brann' : roleOf(o))) return true;
    const t = famSay(role, Math.random); if (t) this.bubbles.push({id: w.id, text: t, t: 0}); return true; }
  /* someone of the Quarter speaking to one of the family by them (Jovane answered in kind), and their answer */
  famHeard(g, w){ if (Math.random() > .35) return false; const near = this.famNearby(w, 3).filter(o => o.staff && o.staff.fam && /^(alastair|jasmine|jovane)$/.test(o.staff.fam)); if (!near.length) return false;
    const o = near[Math.floor(Math.random()*near.length)]; return this.famSpeak(w, w.name === 'Brann' && !w.staff ? 'brann' : roleOf(w), o, o.staff.fam); }
  famNearby(w, R){ return [...this.walkers.values()].filter(o => o !== w && !o.animal && !o.upstairs && !o.downed && !(o.path && o.path.length) && Math.hypot(o.x - w.x, o.y - w.y) < R && !this.bubbles.some(b => b.id === o.id) && !(o.job && o.job.act === 'sleep')); }
  famSpeak(a, from, b, to){ const ex = famExchange(from, to, Math.random); if (!ex) return false; const [t0, t1] = ex;
    this.bubbles = this.bubbles.filter(q => q.id !== a.id && q.id !== b.id); this.bubbles.push({id: a.id, text: t0, t: 0}, {id: b.id, text: t1, t: -(1.4 + t0.length*.035)});
    const f = (b.x - a.x - (b.y - a.y)) > 0 ? 1 : -1; if (!a.seated) a.facing = f; if (!b.seated) b.facing = -f; return true; }      /* (one in a chair keeps facing the way it faces) */
  /* everyone of the Quarter named, nearest the camera first: for NEXT PERSON */
  namedPeople(){ const c = this.cam || [0, 0]; return [...this.walkers.values()].filter(w => w.staff && !w.staff.bowman && !w.upstairs && !this.inside(w)).sort((a, b) => Math.hypot(a.x - c[0], a.y - c[1]) - Math.hypot(b.x - c[0], b.y - c[1])); }
  /* the stand-in run the world view draws */
  view(focus){
    const L = this.L, heroes = [...this.walkers.values()].filter(w => !w.upstairs && !this.inside(w)), d = L.d, co = new Set(((this.g && this.g.company) || {}).members || []);
    const nowS = performance.now()/1000; for (const w of heroes) w.hooded = !!(w.job && w.job.wet);      /* (hood up on the watch in the wet, view/world.js unitOver) */
    for (const w of heroes) w.nameTag = typeof w.id === 'string' && w.id.startsWith('h_') && co.has(w.name) || !!(w.staff && w.nameUntil && nowS < w.nameUntil);      // the Company is named over its heads; someone of the Quarter tapped, for a moment (iq-m5-143)
    outTags(this, heroes, w => { const k = callerOf(w); if (!k) return null; w.tag = null; return w.nameTag ? null : k === 'rider' ? {guild: w.staff.party, cols: w.banner || RIDER_COLS} : k === 'visitor' ? {guild: w.rival, cols: w.banner} : k; });      // who is not of the guild (view/outtags.js)
    heroes.push(...squiresFor(this, heroes, this.g));      // each hero's squire a step behind (round 6; view only)
    if (!this.cam){ const r = L.rooms.great; this.cam = [r.x + r.w/2, r.y + r.h - 3]; }
    if (focus && L.rooms[focus]){ const r = L.rooms[focus]; this.cam = [r.x + r.w/2, r.y + r.h/2]; }
    this.below = this.cam[0] >= d.raid.zoneX;
    // the closed buildings: painted once each (a few milliseconds a frame until all are ready), drawn with their roofs as
    // they fade open; a building shown shut hides its inside (walls, furniture, lights) as the towns do
    const t0 = performance.now(), shown = [], below = this.below;
    // in the month's season (iq-m5-336k: the Quarter was always drawn in summer, its hedges green and its blossom out in
    // Deepwinter): snow on the roofs in winter, the trees and hedges by the month outdoors (view/propart.js seasonal)
    const sea0 = seasonOf(), sea = seasonTag(sea0), outdoor = o => !d.sky || !!d.sky[Math.floor(o.y)*d.W + Math.floor(o.x)], lookOf = o => [outdoor(o) ? sea0 : null, o.unlit ? 'unlit' : null].filter(Boolean).join(' ') || null;
    for (const b of this.closed || []){ const bk = sea ? b.key + ':' + sea : b.key; if (below){ b.painted = false; continue; } if (!isPainted(bk) && performance.now() - t0 > (this.warm ? 6 : 400)) { b.painted = false; continue; }
      const B = painted(bk, sea ? Object.assign({}, b.spec, {season: sea}) : b.spec); b.painted = true; if (b.openK < 1) shown.push({x: b.x, y: b.y, B, a: 1 - b.openK, birds: (b.x*7 + b.y*13) % 5 === 0 ? 2 : 0, dark: !!b.dark}); }
    this.warm = true;
    for (const b of this.closed || []){ const shut = !!b.painted && b.openK <= 0;
      if (shut !== b.hidden){ b.hidden = shut; for (let y = b.y; y < b.y + b.h; y++) d.hide.fill(shut ? 1 : 0, y*d.W + b.x, y*d.W + b.x + b.w); } }
    const liftOf = id => { const b = (this.closed || []).find(q => q.id === id); return b && b.painted && b.openK < .5 ? Math.round(b.spec.hz*.9 + 14) : 0; };
    const tags = Object.values(L.rooms).filter(r => r.max).map(r => { const lift = liftOf(r.id), down = r.id === 'trophy' && !lift && (this.g && trophiesSeen(this.g).length);      /* (the trophy hall's plate over its front corner while its walls are down, so the grand piece on its far wall is seen, iq-m5-335l) */
      return {id: r.id, name: r.name, tier: r.tier, max: r.max, busy: r.busy, wreck: !!wreckStage(this.g || {}, r.id) || !!(this.sg && this.broke && this.broke.has(r.id)), x: down ? r.x + r.w - 1 : r.x + r.w/2, y: down ? r.y + r.h - 1 : r.y, lift}; });
    this.doorTick([...this.walkers.values()].filter(w => !w.upstairs), null);
    if (this.egate){ const G = this.egate, h = this.hourF || 0, cx = G.x + 2, cy = G.y + 1.5; G.v = estateGateV(G.st, h >= 6 && h < 20 || [...this.walkers.values()].some(w => Math.abs(w.x - cx) < 2.8 && Math.abs(w.y - cy) < 2.6)); }
    if (this.wgate){ const G = this.wgate, h = this.hourF || 0, cx = G.x + 1.5, cy = G.y + 2; G.v = h >= 6 && h < 20 || [...this.walkers.values()].some(w => Math.abs(w.x - cx) < 2.2 && Math.abs(w.y - cy) < 2.6) ? 1 : 0; }
    // a building with no tiers to raise (the wings, the lodgings, the lodge, the master's house, the Counting House, the gate
    // lodge, the stables, the guest house...) gets its plain name plate all the same (the user, 2 Dec); never a room's annex
    for (const B of L.bld || []) if (B.state === 'built' && B.svc && !B.id.includes('_') && !(L.rooms[B.id] && L.rooms[B.id].max) && !tags.some(t => t.id === B.id)){ const r = L.rooms[B.id] || {x: B.ix != null ? B.ix : B.x, y: B.iy != null ? B.iy : B.y, w: B.iw || B.w};
      tags.push({id: B.id, name: B.name, tier: -1, tip: 'use:' + B.svc, x: r.x + r.w/2, y: r.y, lift: liftOf(B.id)}); }
    const buildings = shown.concat((this.objs || []).concat(this.r3 || []).filter(o => !d.hide[Math.floor(o.y)*d.W + Math.floor(o.x)]).map(o =>      // (a building stood whole hides its beds and anvils)
      ({x: o.x, y: o.y, B: o.type === 'bannerpole' && this.g ? guildPole(art(o.type, o.v), heraldryOf(this.g), guildCols(this.g)) : art(o.type, o.v, null, lookOf(o)), a: o.whole && o.part === 2 ? this.canA : 1, birds: 0, baked: !o.from, dk: o.dk || 0, nofade: (o.part || 0) >= 2, whole: !!o.whole})));      // (the Quarter's banner poles fly the guild's banner, iq-m5-066e)
    return {buildings, d, explored: L.explored, visible: L.visible, heroes, foes: [], zones: [], shots: this.shots, drops: [], busy: null, bubbles: this.bubbles, sayTrue: L => !this.g || !L.src || keepTrue([L.src], this.g, SAY_AT).length > 0, gateOpen: true, home: true, still: true, guildN: this.g ? Object.keys(this.g.heroes).length : 0, cam: this.cam, tags, events: this.events, stage: (this.emStage() || []).concat(this.g ? quarterStage(this, this.g) : [], this.g ? riderStage(this, this.g) : []), ambient: this.ambient(), relics: this.podiumSpots(), trophies: this.trophySpots(), spoils: this.spoilsSpots()};
  }
  /* a raid on this hall fought in it (view/hallsiege.js): begun and ended as the run given comes and goes; the hall's view with the fight on it */
  siege(run){ if (this.sg && this.sg.run === run) return; if (this.sg) siegeEnd(this); if (run) siegeStart(this, run); }
  siegeView(dt){ this.cam = this.sg.run.cam.slice(); const hv = siegeView(this, this.view(), dt); this.doorTick(null, this.sg.run); return hv; }
  /* go down to the vault level, or back up to the hall */
  toggleBelow(){ const L = this.L; if (!L) return; const d = L.d, below = this.cam && this.cam[0] >= d.raid.zoneX;
    if (below){ const r = L.rooms.vault; this.cam = [r.x + r.w/2, r.y + r.h/2]; } else { const r = L.rooms.approach || L.rooms.landing; this.cam = [r.x + r.w/2, r.y + r.h/2]; } }
  /* move the camera by a drag on screen (world pixels), kept over the map */
  pan(sx, sy){
    if (!this.cam || !this.L) return; const dX = (sx/16 + sy/8)/2, dY = (sy/8 - sx/16)/2, d = this.L.d;
    this.cam[0] = Math.max(2, Math.min(d.W - 2, this.cam[0] - dX)); this.cam[1] = Math.max(2, Math.min(d.H - 2, this.cam[1] - dY));
  }
}
