/* The mood of talk (iq-m5-078, the user, 2 Nov: "make the possible conversations between heroes, and anywhere else, more
   lively or gloomy depending on the environment or situation"). Cosmetic only: it reads a context and returns words; it
   never touches the guild or any of the simulation's random streams (callers pass their own: a run's banter stream, or
   the views' Math.random).
   1. A context is a set of families, each with a weight: the weather and the light (storm, rain, fog, snow, night,
      dawn; underground ash, frost, flood, drips, draughts), the place (a crypt, a sewer, a frost vault, a forge, an
      open-sky ruin, a wreck, a fey court, a mine, the depths, a burned town, a feast, a tavern at night, a camp, the
      hall, the road, a town) and the situation (a hard fight, a fallen friend, a wound, low supplies, victory, the
      boss's door, wealth or hardship in the guild, the Cult's threat, a rival near, and call-backs: the floor's puzzle,
      a fearsome foe just slain, the place by name). Builders: talk.js runMood (a dungeon or road scene), chitchat.js
      townMood (a town, the hall, a camp).
   2. Every opening line belongs to a family and carries a mood: lively, merry, wry, tense, weary, gloomy, awed,
      grieving, triumphant. A line's weight is its family's weight times how the speaker leans: their voice (a cheerful
      voice leans merry, a nervous one tense, a poetic one awed and gloomy, Brynja's fierce one lively and triumphant),
      their mood and their traits. So a burning crypt at night sounds grim and a feast sounds merry, and each voice still
      sounds like itself in both.
   3. The answer: another hero answers in their own voice, in the same mood (REPLY, by voice and mood), or now and then
      pushes back on a bleak line in their own way (COUNTER); a third may chime in.
   4. Nothing repeats inside a span: a run uses the guild's heard list, the views a ring of recent lines here. */
import { voiceFor } from './voices.js';

export const MOODS = ['lively', 'merry', 'wry', 'tense', 'weary', 'gloomy', 'awed', 'grieving', 'triumphant'];
const BLEAK = new Set(['gloomy', 'tense', 'weary']);

/* ---------------------------------------------------------------- opening lines, by family: 'mood|text'
   Slots: {place} the dungeon or town by name, {hurt} a wounded friend, {fallen} a fallen friend, {foe} a fearsome foe
   just slain, {puzzle} the floor's puzzle. A line with a slot the context cannot fill is passed over. Anyone may say
   these (Brynja too), so none of them heals, prays or blesses. */
const S = (...l) => l.map(x => { const i = x.indexOf('|'); return [x.slice(0, i), x.slice(i + 1)]; });
export const SETUP = {
  // the weather and the light
  storm: S('tense|Hear that? The storm is right overhead.', 'gloomy|Thunder, in a place like this. Of course.', 'awed|Every flash turns the whole sky white.', 'lively|Now that is a proper storm!',
    'tense|If the roof holds tonight, I will buy it a drink.', 'weary|The wind has been at us all day.', 'wry|Lovely weather for it. Said nobody, ever.', 'gloomy|Storms like this sink ships and drown roads.'),
  rain: S('weary|Wet boots, wet cloak, wet everything.', 'gloomy|The rain has not stopped since dawn.', 'wry|At least the rain washes the mud off the mud.', 'merry|Rain on the roof and a dry seat. Bliss.',
    'weary|Water down my collar again.', 'lively|Smell that? Rain on warm stone.', 'gloomy|Grey sky, grey road, grey mood.'),
  fog: S('tense|I cannot see my own hand in this fog.', 'tense|Stay close. Fog hides more than the road.', 'gloomy|This murk gets into your bones.', 'awed|Shapes in the fog. Just trees, I hope.',
    'wry|Fog. Everyone\'s favourite.', 'tense|Was that a voice, out there in the white?'),
  snow: S('lively|Snow! Fresh and clean.', 'weary|My toes went numb an hour ago.', 'awed|Listen. Snow makes everything quiet.', 'gloomy|Cold enough to crack stone.', 'merry|Snowball fight later. I am calling it now.'),
  night: S('tense|Keep the torch up. Night out here has teeth.', 'gloomy|Long night ahead of us.', 'awed|More stars than I could count in a year.', 'weary|My eyes are closing on their own.',
    'merry|Nights like this were made for stories.', 'tense|Owls, I hope. Let it be owls.'),
  dawn: S('lively|First light. We made it through the night.', 'awed|Look at the sky turning gold.', 'merry|Morning! Who has the kettle on?', 'weary|Dawn already? I barely slept.', 'lively|Up, all of you. The day is wasting.'),
  clear: S('lively|Not a cloud anywhere. Good walking weather.', 'merry|Sun on my face. Life is good.', 'wry|Fine weather. Something is bound to go wrong.', 'awed|You can see for miles today.'),
  ash: S('gloomy|Ash in the air. Every breath tastes of burning.', 'tense|Ash falling down here. Something burns below us.', 'weary|My throat is raw from the ash.', 'awed|The ash drifts like grey snow. Almost pretty.'),
  frost: S('weary|My breath is freezing on my collar.', 'tense|Mind the floor. It is pure ice.', 'awed|Frost on every stone, like lace.', 'gloomy|Cold like this creeps in and stays.'),
  flood: S('weary|Water up to the knees. Again.', 'tense|Something brushed my leg in that water.', 'wry|We wanted a bath. Careful what you wish for.', 'gloomy|Black water and no bottom to it.'),
  drip: S('gloomy|Drip. Drip. Drip. It never stops.', 'wry|Even the walls are weeping down here.', 'weary|Every drop finds the back of my neck.'),
  draft: S('tense|That draught came from somewhere. Something is open.', 'awed|Air moving. There is a way through somewhere.', 'tense|The torches lean. Something breathes down here.'),
  mist: S('tense|The mist is thickest by the floor. Watch your feet.', 'gloomy|Mist like breath from an old grave.'),
  // the place
  crypt: S('gloomy|All these names on the walls, and nobody left to read them.', 'tense|Too many coffins. Not enough lids.', 'awed|Someone loved these dead once. Look at the carving.',
    'gloomy|It smells of old candles and older bones.', 'tense|Did that lid just move?', 'wry|Quiet neighbours, at least.', 'grieving|Some of these graves are so small.'),
  sewer: S('weary|I will never get this smell out of my boots.', 'wry|Whoever said adventure was glamorous never came down here.', 'tense|Rats the size of dogs. I saw one.',
    'gloomy|Everything the city throws away ends up down here. Us included.', 'lively|Hold your nose and keep moving!'),
  frostvault: S('awed|The ice goes down further than our lamps can reach.', 'weary|I cannot feel my fingers on the grip.', 'tense|Listen. The ice is creaking.', 'gloomy|Things frozen in the walls. Faces, almost.',
    'wry|Cold enough to keep a pie fresh for a hundred years.'),
  forge: S('tense|The heat is coming up through my boots.', 'awed|They worked iron here before there were kings.', 'weary|Sweat in my eyes, smoke in my mouth.', 'lively|Smell that? Hot metal. Real work was done here.',
    'gloomy|Whatever they forged here, they forged it in anger.'),
  ruin: S('awed|Open sky over a ruin. Strange, after the dark.', 'lively|Fresh air in a ruin! I will take it.', 'gloomy|Grass through the old walls. Everything ends.', 'wry|No roof, so no roof to fall in. A first.',
    'tense|Open ground. Anything could be watching from those walls.'),
  wreck: S('gloomy|Somebody sailed this ship for home. It never got there.', 'tense|The tide is turning. We should be quick.', 'awed|Look at the size of that keel.', 'wry|Salt, rot and crabs. Very seafaring.',
    'grieving|Every wreck has a crew somewhere still waiting.'),
  fey: S('awed|The glow here comes from nowhere. Nowhere at all.', 'tense|Eat nothing. Thank nobody. Keep walking.', 'lively|The air tastes of honey and lightning!', 'gloomy|Lovely, all of it. Lovely and wrong.',
    'wry|I am fairly sure that flower just winked at me.'),
  mine: S('tense|Hear that creak? The props are old.', 'weary|Every tunnel looks like the last one.', 'awed|A seam of ore, glittering all down the wall.', 'gloomy|Miners died down here. You can feel it.'),
  depths: S('tense|We are deeper than anyone sane has been.', 'gloomy|No sun has ever touched these stones.', 'awed|How far down does this go?', 'weary|My legs remember every step we came down.',
    'tense|The air is thinner here. Or I am frightened. One of the two.', 'wry|Nearly at the bottom. Or the bottom is a rumour.'),
  burned: S('grieving|Whole streets of ash. These were homes.', 'gloomy|The smell of smoke never leaves a burned town.', 'tense|The Cult did this. They could come back.',
    'grieving|A child\'s shoe in the ashes. I cannot look.', 'lively|They are rebuilding already. Look at them go.', 'gloomy|Black beams and empty doorways.'),
  feast: S('merry|Pies, ale and music. This is living.', 'merry|Somebody save me a seat by the fire!', 'lively|Dance with me! Come on, one dance!', 'merry|Three pies down and I regret nothing.',
    'wry|Free ale. My favourite price.', 'lively|Listen to that fiddle go!', 'awed|Lanterns in every window. It looks like a song.'),
  tavern: S('merry|One more round, then bed. Probably.', 'wry|The ale tastes of the barrel, and the barrel tastes of boots.', 'merry|That minstrel knows every song I like.', 'weary|My feet have earned this chair.',
    'gloomy|Late enough that the singing has turned sad.', 'lively|Who is buying? Somebody is buying.'),
  camp: S('weary|My back will never forgive this ground.', 'merry|Nothing beats a fire and a full pot.', 'tense|Somebody keep an ear on the dark.', 'awed|Out here the sky goes on forever.',
    'gloomy|Cold rations and a damp blanket. Lovely.', 'merry|Pass the bread. And tell the one about the goat.'),
  hall: S('merry|Home. Our own roof and our own beds.', 'lively|The hall grows every time we come back.', 'weary|I am sleeping until noon. Nobody wake me.', 'awed|Remember when this was a ruin and a tent?',
    'wry|The Steward has found another ledger. He looks thrilled.'),
  road: S('weary|How many more miles?', 'lively|Open road and good company!', 'wry|Every milestone says the same thing: further.', 'tense|Quiet road. Too quiet for my liking.', 'awed|Look back. You can see how far we came.'),
  town: S('lively|Busy streets. I love a busy street.', 'wry|Everyone stares at the gear. Every time.', 'merry|Fresh bread on the air. Somebody buy some.', 'tense|Too many people. Keep a hand on your purse.',
    'awed|Look at the size of that bell tower.'),
  // the situation
  hardfight: S('weary|That one nearly had us.', 'tense|Everyone still breathing? Count off.', 'wry|Well. That could have gone better.', 'triumphant|We held. Against all of that, we held!',
    'weary|My arms are shaking. Give me a moment.', 'gloomy|Next time there might be more of them.'),
  fallen: S('grieving|I keep seeing {fallen} go down. Over and over.', 'grieving|We should have been quicker for {fallen}.', 'tense|Keep {fallen} between us. Nobody gets near.',
    'grieving|It is too quiet without {fallen} talking.', 'gloomy|Nobody fights alone. Not again.', 'grieving|Hold on, {fallen}. We are getting you out.'),
  wounded: S('tense|{hurt}, you are bleeding through that.', 'weary|Slow down a little, for {hurt}\'s sake.', 'grieving|{hurt} will not say it hurts. It does.', 'wry|{hurt} says it is a scratch. It is not a scratch.'),
  lowsupply: S('tense|Two draughts left. Make them count.', 'weary|The packs are light. Too light.', 'gloomy|If we run dry down here, we stay down here.', 'wry|Bread, half a torch and good intentions.'),
  victory: S('triumphant|We did it! Down it went!', 'triumphant|They will sing about that one.', 'merry|Drinks are on me. Well, on the guild.', 'lively|Did you see that last blow?',
    'awed|I did not think it could fall. It fell.', 'triumphant|Tell the hall. Tell everyone.'),
  bossdoor: S('tense|Behind that door. I can feel it waiting.', 'tense|Check your straps. Then check them twice.', 'awed|Even the door looks afraid of what is inside.', 'gloomy|If this goes badly, tell the hall I tried.',
    'lively|At last! Let us go and meet it.', 'tense|Breathe. Everyone breathe.'),
  wealth: S('merry|The coffers are full and the Steward is smiling. A rare sight.', 'lively|Gold in the vault and bread on the table!', 'wry|Rich at last. Watch every price in town go up.', 'triumphant|Look how far the guild has come.'),
  hardship: S('weary|The purse is thin. The Steward counts every copper.', 'gloomy|Lean times. Even the cook looks worried.', 'wry|Bread and water again. A feast for kings.', 'wry|One bad week and we are selling the furniture.'),
  cult: S('tense|Ash marks on the bridge again. The Cult is close.', 'gloomy|Every week the Cult grows bolder.', 'tense|Watch the hooded ones. Every one of them.', 'grieving|How many more villages will they burn?'),
  rival: S('wry|Another guild sniffing about. Of course.', 'tense|Rival banners. Keep a hand near your blade.', 'lively|Let them watch. We will show them how it is done.'),
  puzzle: S('wry|Still thinking about {puzzle}. Clever, that.', 'awed|Whoever built {puzzle} had a mind for it.', 'tense|If {puzzle} was the welcome, what is the trap?', 'triumphant|We beat {puzzle}. Remember that next time.'),
  elite: S('tense|That {foe} back there. I can still feel it.', 'wry|Lovely name, the {foe}. Nasty manners.', 'triumphant|Down went the {foe}. Never doubted it.', 'awed|Did you see that {foe}? I have never seen the like.'),
  named: S('gloomy|They will remember {place} for a long time. So will I.', 'wry|{place}. Somebody should have warned us.', 'awed|I always wanted to see {place}. Now I have.', 'lively|{place}! Wait till the hall hears.')
};
export const FAMILIES = Object.keys(SETUP);
/* what each family is, in a word, for the notes and the policing */
export const FAMILY_KIND = {storm: 'weather', rain: 'weather', fog: 'weather', snow: 'weather', night: 'light', dawn: 'light', clear: 'weather', ash: 'weather', frost: 'weather', flood: 'weather', drip: 'weather', draft: 'weather', mist: 'weather',
  crypt: 'place', sewer: 'place', frostvault: 'place', forge: 'place', ruin: 'place', wreck: 'place', fey: 'place', mine: 'place', depths: 'place', burned: 'place', feast: 'place', tavern: 'place', camp: 'place', hall: 'place', road: 'place', town: 'place',
  hardfight: 'situation', fallen: 'situation', wounded: 'situation', lowsupply: 'situation', victory: 'situation', bossdoor: 'situation', wealth: 'situation', hardship: 'situation', cult: 'situation', rival: 'situation',
  puzzle: 'call-back', elite: 'call-back', named: 'call-back'};

/* ---------------------------------------------------------------- answers, by voice and mood. {b}: who spoke first */
export const REPLY = {
  gruff: {
    lively: ['Hm. Good. Keep that fire in you.', 'Aye. Feet moving, then.', 'Steady. But aye, I feel it too.', 'Good. Save some of that for the fight.'],
    merry: ['Heh. I will allow it. Once.', 'Pass the jug, then.', 'Hm. Not bad at all.', 'Aye. A good day for once.'],
    wry: ['Hm. Could be worse. Could be raining.', 'Heh. I have seen worse. Not much worse.', 'Aye. And the pay is still the same.', 'Every job, {b}. Every single job.'],
    tense: ['Shields up. Eyes front.', 'Aye. Nobody wanders.', 'Hm. Stay behind me.', 'Close up. Now.'],
    weary: ['Aye. Ten more steps, then rest.', 'Rest when it is done.', 'Hm. My knees agree with you.', 'We march anyway.'],
    gloomy: ['Aye. It gets into the bones.', 'Hm. Grim place. Keep moving.', 'No sense dwelling on it.', 'Old stone and bad memories.'],
    awed: ['Hm. Never seen the like.', 'Aye. Worth the walk, that.', 'Do not gawp. But aye.', 'Old work. Good work.'],
    grieving: ['Aye. We carry them home. All of them.', 'Hm. Not your fault, {b}.', 'We remember. That is what we do.', 'Steady. Grieve at the hall, not here.'],
    triumphant: ['Hm. Well fought. All of you.', 'Aye. That is how it is done.', 'Good. Now we go home and sleep.', 'Heh. Not bad for a day\'s work.']},
  dry: {
    lively: ['Look at you, all sunshine.', 'Fine. I am a little excited. Do not tell anyone.', 'Somebody had breakfast.', 'Easy, {b}. Save some for later.'],
    merry: ['I may even smile. Watch closely.', 'Best idea you have had all week, {b}.', 'Ha. Make mine a large one.', 'Careful. I could get used to this.'],
    wry: ['Shocking, I know.', 'And here I thought this job was glamorous.', 'Write that on my grave, {b}.', 'Naturally.'],
    tense: ['Lovely. Arrow on the string, then.', 'Nobody touch anything. I mean it.', 'Quiet. Listen.', 'Yes, I felt it too. Keep walking.'],
    weary: ['I stopped feeling my feet a while ago.', 'Wake me when it is over.', 'Wonderful. More walking.', 'I am too tired to argue, {b}. Enjoy that.'],
    gloomy: ['Cheerful thought. Thank you, {b}.', 'Well, that is my mood ruined.', 'Grim. Even for us.', 'Lovely. Truly lovely.'],
    awed: ['All right. That is something.', 'Fine. I am impressed. Briefly.', 'Huh. I did not expect that.', 'Do not get used to me agreeing.'],
    grieving: ['Not now, {b}. Later. I promise.', 'I know. I keep looking for them too.', 'Say it at the fire. Not here.', 'We will drink to them. Properly.'],
    triumphant: ['Told you we would manage.', 'Ha. Mark the date.', 'Not bad. Not bad at all.', 'Somebody write that down before it gets exaggerated.']},
  grand: {
    lively: ['Splendid enthusiasm, {b}. Do keep it up.', 'Indeed! Onward, to history!', 'Quite so. The blood quickens.', 'Ah, the vigour of youth. I remember it.'],
    merry: ['A capital notion. I shall have two.', 'Ho ho! Now this is civilised.', 'Splendid. Simply splendid.', 'I have known feasts in palaces less merry.'],
    wry: ['As I predicted, naturally.', 'History will omit this part, I trust.', 'I daresay the chroniclers will lie about it.', 'Quite. Nobody listens to scholars.'],
    tense: ['Stand behind me. Or rather, I behind you.', 'I sense something. Malignant, I think.', 'Silence, all. I must concentrate.', 'Indeed. Every sense alert, please.'],
    weary: ['My knees have filed a formal complaint.', 'Even a great mind needs a chair.', 'I am not tired. I am resting at speed.', 'A short rest. Purely for the record.'],
    gloomy: ['Ah. A melancholy place. Very old.', 'The old texts warned of places like this.', 'Grim, yes. Instructive, though.', 'Such sorrow in these stones.'],
    awed: ['Remarkable! I must make notes.', 'By the Archive. Truly extraordinary.', 'Few scholars have seen this. Fewer lived.', 'Magnificent. Simply magnificent.'],
    grieving: ['We shall write their names somewhere grand.', 'Even the wise have no words for this.', 'The chronicles will remember them. I shall see to it.', 'Grief is the price of fellowship, {b}.'],
    triumphant: ['As history will record!', 'Victory, and a fine one. I shall write it up.', 'A deed for the ages. Mark my words.', 'Splendid. Absolutely splendid.']},
  warm: {
    lively: ['Oh, look at you, {b}. Bright as a lamp.', 'That is the spirit, love.', 'Go on, then. I am right behind you.', 'You make the road shorter, you know.'],
    merry: ['Oh, this is lovely. All of us together.', 'Eat up, love. You have earned it.', 'Hee. I have not laughed like this in weeks.', 'Save me a slice, would you?'],
    wry: ['Oh, you. Always a joke.', 'Well, somebody has to laugh.', 'Hee. You are terrible, {b}.', 'We have had worse days. Somehow.'],
    tense: ['Stay close to me, love.', 'Easy now. Nobody rush.', 'I have you. Breathe.', 'Hold my sleeve if you need to.'],
    weary: ['Sit a moment, love. Just a moment.', 'Lean on me if you like.', 'Soon we will have a fire and a bed.', 'You have done enough for today, {b}.'],
    gloomy: ['Oh, love. It will not always be like this.', 'Come here. Chin up.', 'Dark places pass. We do not.', 'I know. Stay near me.'],
    awed: ['Oh, my. Would you look at that.', 'It takes your breath away, does it not?', 'Beautiful. And a little frightening.', 'Remember this one, love.'],
    grieving: ['Oh, love. Come here.', 'We will see them right. I promise.', 'Cry if you need to. Nobody minds.', 'They knew we loved them, {b}.'],
    triumphant: ['Oh, well done! Well done, all of you!', 'I am so proud of you lot.', 'We did it, love. We truly did.', 'Look at us. Look at what we did.']},
  eager: {
    lively: ['Yes! Let us go, let us go!', 'Ooh, I can feel it too!', 'Best day ever! So far!', 'Race you there, {b}!'],
    merry: ['Ooh, can I have another one?', 'Ha ha! Again, again!', 'This is the best night ever!', 'Somebody dance with me!'],
    wry: ['Ha! Good one, {b}!', 'Ha! You always say that.', 'Is that a joke? I like it.', 'Ha! True, though.'],
    tense: ['Wait, what was that?', 'I am ready! I think I am ready.', 'Is it close? Is it big?', 'Right behind you!'],
    weary: ['I could go on! Probably. Maybe.', 'Is it nearly time to stop?', 'My legs are tired but my heart is not!', 'Five minutes and I am new again.'],
    gloomy: ['Aw. It is not that bad, is it?', 'Cheer up! Something good is coming.', 'I do not like this place either.', 'Let us find the way out quickly, then.'],
    awed: ['Ooh! Look at it! Look!', 'Stars above. Wow.', 'Can we stay a moment? Please?', 'I am never forgetting this.'],
    grieving: ['I miss them already.', 'It is not fair. It is just not fair.', 'We will be braver next time. For them.', 'I keep looking round for them.'],
    triumphant: ['We won! We actually won!', 'Ha ha! Did you see me?', 'I want to tell everyone!', 'Again! Let us do it again!']},
  nervous: {
    lively: ['Oh. Good. Good! I think.', 'Right. Yes. Off we go. Carefully.', 'You are very brave, {b}.', 'I will try to keep up.'],
    merry: ['This is nice. Nobody jinx it.', 'Heh. I am actually enjoying this.', 'Is it all right to have fun? It feels risky.', 'Just one cup. Two. Maybe three.'],
    wry: ['Heh... heh. Yes. Very funny.', 'I suppose it could be worse. Do not say it.', 'Why is it always us?', 'Of course it is. Of course.'],
    tense: ['Oh gods. Oh gods.', 'Did you hear that? Tell me you heard that.', 'Can we go back? No? Right.', 'I am fine. I am fine. I am not fine.'],
    weary: ['Can we rest? Just a little?', 'My legs are shaking. From the walking. Only the walking.', 'I could sleep standing up.', 'Is it much further?'],
    gloomy: ['Please do not say things like that.', 'I hate this place. I really do.', 'I knew we should not have come.', 'Can we talk about something else?'],
    awed: ['It is beautiful. And terrifying. Mostly terrifying.', 'Oh. Oh my.', 'Nobody touch it. Please.', 'I did not know places like this were real.'],
    grieving: ['It should have been me. It should have been me.', 'I keep thinking we could have done more.', 'I am sorry. I am so sorry.', 'I cannot stop shaking.'],
    triumphant: ['We are alive! We are actually alive!', 'Did that just happen? Did we win?', 'I did not die! Nobody died!', 'I need to sit down. Happily.']},
  blunt: {
    lively: ['Good. Move.', 'Fine. Let us go.', 'Keep that up.', 'Right. Faster.'],
    merry: ['Good food. Good.', 'Fine. One drink.', 'Not bad.', 'More of this.'],
    wry: ['Typical.', 'Sounds about right.', 'Every time.', 'Course it does.'],
    tense: ['Eyes open.', 'Weapons ready.', 'Quiet. Listen.', 'Stay tight.'],
    weary: ['Rest later.', 'Keep going.', 'Tired. So what.', 'Last stretch.'],
    gloomy: ['Grim. Keep walking.', 'Do not think about it.', 'Talking does not help.', 'Bad place. Move.'],
    awed: ['Huh. Big.', 'Fine. That is impressive.', 'Never seen that before.', 'Worth seeing. Now move.'],
    grieving: ['We get them home. Then we grieve.', 'Not now. Later.', 'They fought well.', 'I know. Keep going.'],
    triumphant: ['Done. Good.', 'We won. Next.', 'That worked.', 'Good fight.']},
  poetic: {
    lively: ['Ah, how the blood sings!', 'Hear it, {b}? The road calls our names.', 'There is a verse in this. A bright one.', 'See how the day leans toward us.'],
    merry: ['Ah, a night for songs half-remembered.', 'Wine and fire and friends. The old trinity.', 'Let this be a verse we sing again.', 'Joy, like a candle passed hand to hand.'],
    wry: ['Ah, the comedy of it.', 'The bards will make it sound nobler.', 'Every hero\'s song leaves out the mud.', 'Even fate has a sense of humour.'],
    tense: ['Hush. The dark is listening.', 'Something stirs, like a held breath.', 'The silence has teeth here.', 'I feel it in my marrow.'],
    weary: ['Even the moon grows tired of shining.', 'Ah, the long verse of the road.', 'Rest, and the song will wait.', 'My bones sing a slow song now.'],
    gloomy: ['Ah. Sorrow, worn smooth as river stone.', 'The dark remembers everything.', 'A place where songs come to die.', 'So grey. So very grey.'],
    awed: ['Ah! A sight to break a heart open.', 'See how it shines. Like a dream half-woken.', 'There are no words. I will find some.', 'Moon and marrow. Look at it.'],
    grieving: ['Ah, the empty place beside the fire.', 'They are a song now. We will sing it.', 'Grief is love with nowhere to go.', 'I will write their name in every verse.'],
    triumphant: ['Ah, a deed for the old songs!', 'Let the bards sharpen their quills.', 'This is how legends begin, {b}.', 'Sing it! Sing it loud!']},
  devout: {
    lively: ['Truly, the day is ours.', 'Go with grace, {b}. And quickly.', 'A good spirit is a gift. Use it.', 'Onward, then, and gladly.'],
    merry: ['A blessed table. Give thanks.', 'Joy is holy too, you know.', 'Eat, friends. The fast can wait.', 'Truly, a good night.'],
    wry: ['Even the saints had bad days, {b}.', 'The Light has a strange sense of humour.', 'Patience is a virtue. I am told.', 'Truly. Truly.'],
    tense: ['Light preserve us. Stay close.', 'Peace. Hold steady.', 'Evil walks here. I can feel it.', 'Keep your faith and your shield up.'],
    weary: ['Rest is holy too.', 'One more mile, by grace.', 'The body tires. The spirit holds.', 'We will rest at the next shrine.'],
    gloomy: ['Even here, the Light reaches.', 'Dark places need the brave most.', 'Peace, {b}. This too will pass.', 'I will light a candle for this place.'],
    awed: ['Truly, a wonder. Give thanks.', 'Such works. Such faith.', 'Grace be. Look at it.', 'The hand of something greater, surely.'],
    grieving: ['I will say their name at every vigil.', 'The Light keeps them now.', 'Grieve, {b}. It is love remembering.', 'Peace be with them. And with you.'],
    triumphant: ['Praise be! We are delivered!', 'Truly, a blessed victory.', 'Give thanks, all of you.', 'The Light was with us today.']},
  sly: {
    lively: ['Heh. Somebody smells profit.', 'Lead on, {b}. I will watch your purse.', 'Now we are talking.', 'Lucky us. Let us keep it that way.'],
    merry: ['Who is paying? Not me.', 'Heh. I will drink to that. Twice.', 'Free food is the best food.', 'Pour me one. Put it on the guild.'],
    wry: ['Between us, I saw that coming.', 'Funny how that works.', 'Heh. No charge for that wisdom.', 'Well, well.'],
    tense: ['Hands on purses, everyone.', 'Psst. Behind us. Do not look.', 'Something is off. Trust me.', 'Quiet, and nobody gets hurt. Us, mostly.'],
    weary: ['I would pay good coin for a chair.', 'Heh. My feet want a cut of the pay.', 'Somebody carry me. I will owe you.', 'Tired. Bill the guild.'],
    gloomy: ['Grim. Even I will not joke about it.', 'Not a coin in the world worth this place.', 'Heh. Cheerful as a tax collector.', 'Let us find the loot and leave.'],
    awed: ['Heh. What would that fetch, I wonder.', 'Well, well. Now that is something.', 'Lucky me. I got to see it.', 'Somebody would pay to see this.'],
    grieving: ['I would give every coin I have to undo it.', 'No joke for this one, {b}.', 'We look after our own. Always.', 'I owe them a drink. I always will.'],
    triumphant: ['Heh. Profit and glory both.', 'Pay day, my friends.', 'Lucky us. And skilful. Mostly lucky.', 'Now that is worth a song and a purse.']},
  cheerful: {
    lively: ['Ha! That is the spirit!', 'Come on, then! Best foot forward!', 'Ha ha! I love it!', 'What a day for it!'],
    merry: ['Ha ha! Now this is a party!', 'Lovely stuff! More, please!', 'Everyone up! Dancing!', 'Best night all year!'],
    wry: ['Ha! Could be worse, could be raining. Oh, it is.', 'Ha! You have to laugh.', 'Ha! True enough!', 'Well, it builds character!'],
    tense: ['Steady, steady. We have got this.', 'Chin up, eyes sharp!', 'Easy now. Smiles ready, blades readier.', 'Ha. Right. Careful, all.'],
    weary: ['Nearly there! Probably!', 'Think of the bath at the end!', 'Ha! My legs say no, my heart says yes.', 'Rest soon, and a pie after!'],
    gloomy: ['Cheer up, {b}! Something good is round the corner.', 'Ha. Grim, yes. But we are here together.', 'Every dark place has a way out.', 'Let us sing something. Quietly.'],
    awed: ['Ha! Would you look at that!', 'Lovely! Just lovely!', 'What a sight! What a world!', 'Bless my boots!'],
    grieving: ['I will miss them. I will miss them so much.', 'Let us remember the good days.', 'They would want us smiling. Later.', 'Come here. Everyone. Just for a moment.'],
    triumphant: ['Ha ha! We did it!', 'What a day! What a day!', 'Somebody hug me!', 'Smashing work, all of you!']},
  stoic: {
    lively: ['Good.', 'Then we go.', 'Hm. Well said.', 'On.'],
    merry: ['A fine night.', 'Hm. I will sit a while.', 'Good food. Good company.', 'Well.'],
    wry: ['It is what it is.', 'Hm. Always.', 'As expected.', 'So it goes.'],
    tense: ['Hold.', 'Ready.', 'I hear it.', 'Steady.'],
    weary: ['We endure.', 'A little further.', 'Rest is earned.', 'Hm. Onward.'],
    gloomy: ['It passes.', 'Hm. Dark, yes.', 'We have seen worse.', 'Keep moving.'],
    awed: ['Hm. Remarkable.', 'Worth seeing.', 'Old. Very old.', 'Look, then go.'],
    grieving: ['They are remembered.', 'We carry them.', 'Grieve later. Live now.', 'I know, {b}.'],
    triumphant: ['Done.', 'Well fought.', 'Good. Rest now.', 'A fine day.']},
  fierce: {
    lively: ['Ha! That is the spirit, cub!', 'Now we are talking! Come on, then!', 'I can feel it in my teeth. Let us go!', 'Good! I was getting bored.'],
    merry: ['Ha HA! More mead!', 'Pass the meat! All of it!', 'Now this is a proper feast!', 'Somebody arm-wrestle me. Anyone!'],
    wry: ['Ha! True enough.', 'My mother would say worse.', 'Ha! You have a mouth on you, {b}.', 'Typical. Every single time.'],
    tense: ['Good. Let it come.', 'Behind me, all of you.', 'I smell it too. Axes ready.', 'Let them try us.'],
    weary: ['Tired? Ha! Fine. A little.', 'My legs are done. My arms are not.', 'Eat something, then walk. That is the rule.', 'We sleep when the work is done.'],
    gloomy: ['Grim, aye. So are we.', 'Dark places need loud people. Watch me.', 'Bah. Nothing a fight would not fix.', 'Shake it off, cub. We are still here.'],
    awed: ['Frost and fire. Look at that.', 'Ha! I did not think the world had that in it.', 'My gran would never believe me.', 'Now that is worth the walk.'],
    grieving: ['I would go through a wall for them. I still would.', 'We carry them home. Then we drink to them.', 'Nobody touches my people. Nobody.', 'I know, cub. I know.'],
    triumphant: ['Ha HA! Bring the next one!', 'That is a song! That is a song!', 'Who said we could not? Who?', 'Now we feast!']}
};
/* a voice pushing back on a bleak line, in its own way */
export const COUNTER = {
  gruff: ['Enough of that. Feet moving.', 'Hm. Moping never cleared a crypt.', 'We have had worse, {b}. Walk.', 'Save the gloom for the hall.'],
  dry: ['Thank you, {b}. My spirits have never been lower.', 'Wonderful. Any more good news?', 'Gloomy and right. A dangerous mix.', 'Cheer up. We are being paid for this.'],
  grand: ['Courage, {b}! History favours the stout of heart.', 'Nonsense. We are the finest guild in the realm.', 'A gloomy outlook is merely bad scholarship.', 'Chin up. I am here, after all.'],
  warm: ['Come now, love. We are all here.', 'Hush. We will be home before you know it.', 'Here, have the last honey cake.', 'It is not as bad as all that.'],
  eager: ['But we are together! That makes it better!', 'Come on! Something good is coming, I can feel it!', 'I bet the next room has treasure!', 'Cheer up! I will go first!'],
  nervous: ['Please do not say that. I believe you.', 'Can we be hopeful instead? For me?', 'I am frightened enough already, {b}.', 'Maybe it will be fine? It might be fine.'],
  blunt: ['Stop. Walk.', 'Moping changes nothing.', 'Talk less. Move more.', 'Enough. We go on.'],
  poetic: ['Even the darkest verse ends in morning.', 'Ah, but every grave song has a dawn chorus.', 'Sorrow is only half the song, {b}.', 'Look up. There is always a star somewhere.'],
  devout: ['Have faith, {b}. We are not alone.', 'Peace. This too shall pass.', 'The Light finds every corner. Even this one.', 'Courage. We are watched over.'],
  sly: ['Cheer up. Gloomy faces scare off the loot.', 'Heh. I have a feeling our luck is turning.', 'Somebody owes us a good day. I will collect.', 'Grim is bad for business, {b}.'],
  cheerful: ['Ha! Cheer up, {b}! We are alive and together!', 'Come on, give us a smile!', 'Ha ha! Nothing a hot pie will not fix!', 'Look on the bright side. There is one. Somewhere.'],
  stoic: ['It passes.', 'We endure, {b}.', 'Hm. Walk on.', 'Breathe. Then go.'],
  fierce: ['Bah! Let it come. We will be ready.', 'Chin up, cub. Nobody gets you while I am here.', 'Ha! Gloom is just a fight that has not started.', 'Shake it off. Then hit something.']
};

/* how each voice leans, mood by mood (1 is neutral) */
export const VOICE_LEAN = {
  gruff: {weary: 1.3, wry: 1.2, tense: 1.1, merry: .8}, dry: {wry: 1.7, merry: .8, awed: .8}, grand: {awed: 1.5, triumphant: 1.3, wry: 1.1},
  warm: {merry: 1.3, grieving: 1.2, lively: 1.1}, eager: {lively: 1.6, awed: 1.3, triumphant: 1.2, weary: .7}, nervous: {tense: 1.7, gloomy: 1.2, lively: .7, triumphant: .8},
  blunt: {weary: 1.2, tense: 1.2, awed: .8}, poetic: {awed: 1.5, gloomy: 1.4, grieving: 1.2}, devout: {awed: 1.3, grieving: 1.2, merry: .9},
  sly: {wry: 1.5, merry: 1.2, awed: .9}, cheerful: {merry: 1.7, lively: 1.4, gloomy: .6, weary: .8}, stoic: {weary: 1.2, wry: 1.1, lively: .8, merry: .8},
  fierce: {lively: 1.6, triumphant: 1.5, merry: 1.2, tense: .9, gloomy: .7}};
const TRAIT_LEAN = {cheerful: {merry: 1.4, lively: 1.2}, grumpy: {wry: 1.4, weary: 1.2, merry: .8}, superstitious: {tense: 1.4, awed: 1.2}, cautious: {tense: 1.3}, brave: {lively: 1.3, triumphant: 1.2},
  bookish: {awed: 1.3}, curious: {awed: 1.3, lively: 1.1}, pious: {grieving: 1.1, awed: 1.2}, loyal: {grieving: 1.2}, lazy: {weary: 1.4}, glory: {triumphant: 1.4}, greedy: {wry: 1.1}};
const UP = new Set(['lively', 'merry', 'triumphant']), DOWN = new Set(['gloomy', 'weary', 'grieving', 'tense']);
/* how much a hero leans toward a mood: their voice, their traits, how they feel now */
export function leanOf(h, mood){
  const v = voiceFor(h); let k = (VOICE_LEAN[v] || {})[mood] || 1;
  for (const t of (h && h.traits) || []) k *= ((TRAIT_LEAN[t] || {})[mood] || 1);
  const m = (h && h.mood) || 0; if (UP.has(mood)) k *= 1 + m*.6; else if (DOWN.has(mood)) k *= 1 - m*.5;
  return Math.max(.15, k);
}

/* ---------------------------------------------------------------- picking */
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const SLOT = /\{(place|hurt|fallen|foe|puzzle)\}/g;
const needs = t => [...t.matchAll(SLOT)].map(m => m[1]);
/* every opening line's id (the same text always the same id, so adding lines never disturbs what was heard) */
export const setupId = t => 'm' + hash(t);
/* fill a line's slots; a name mid-sentence that starts with "The" takes a small t ("we beat the rune door", "remember
   The Quiet Bells" reads "remember the Quiet Bells") */
export function fillMood(t, v){
  let s = t.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? String(v[k]) : m);
  s = s.replace(/([a-z,] )The /g, '$1the ');
  return s.replace(/^([a-z])/, m => m.toUpperCase());
}
/* the views' memory of what was said lately (cosmetic; one ring for the town, the hall and the camp) */
const RECENT = []; export const MOOD_SPAN = 90;
const seenHere = id => RECENT.includes(id);
const remember = id => { RECENT.push(id); if (RECENT.length > MOOD_SPAN) RECENT.shift(); };
export const recentMood = () => RECENT.slice();

/* the opening line a speaker would choose in this context: {fam, mood, text, id} or null.
   ctx: {fams: {family: weight}, slots: {place, hurt, fallen, foe, puzzle}, lean: {mood: k}}; heard: a Set of ids not to
   repeat (else the views' ring) */
export function pickSetup(ctx, h, r, heard){
  const R = r || Math.random, pool = [], sl = ctx.slots || {}, seen = heard ? (id => heard.has(id)) : seenHere;
  for (const [fam, w] of Object.entries(ctx.fams || {})){ const L = SETUP[fam]; if (!L || !(w > 0)) continue;
    for (const [mood, text] of L){
      if (needs(text).some(k => sl[k] == null || (h && sl[k] === h.name))) continue;      // a slot it cannot fill, or the speaker would name themself
      const id = setupId(text); if (seen(id)) continue;
      pool.push([fam, mood, text, id, w * leanOf(h, mood) * ((ctx.lean || {})[mood] || 1)]); } }
  if (!pool.length) return null;
  let t = R() * pool.reduce((a, p) => a + p[4], 0), got = pool[pool.length - 1];
  for (const p of pool){ t -= p[4]; if (t <= 0){ got = p; break; } }
  return {fam: got[0], mood: got[1], text: fillMood(got[2], sl), id: got[3]};
}
const pickA = (R, a) => a[Math.floor(R()*a.length)];
/* an answer to a line in a mood, in the answerer's voice: the same mood, or now and then a push back on a bleak line */
export function moodReply(h, mood, R, b){
  const v = voiceFor(h), lean = leanOf(h, 'lively') + leanOf(h, 'merry');
  const table = BLEAK.has(mood) && R() < Math.min(.45, .12 + .12*lean) ? COUNTER[v] : (REPLY[v] || REPLY.stoic)[mood];
  return {text: fillMood(pickA(R, table || REPLY.stoic[mood]), {b: b || 'friend'}), counter: table === COUNTER[v]};
}
/* a whole exchange: an opening line and an answer, now and then a third voice. speakers: heroes ({name, cls, traits,
   mood}) who are there and can talk; r: the caller's random. Returns {id, fam, mood, lines: [{h, text}]} or null */
export function moodExchange(ctx, speakers, r, heard, lead){
  const R = r || Math.random, st = (speakers || []).filter(Boolean); if (st.length < 2) return null;
  const order = lead ? [st[0], ...st.slice(1).sort(() => R() - .5)] : st.slice().sort(() => R() - .5);      // lead: the first speaker opens if anything fits them
  let a = null, s = null; for (const h of order){ s = pickSetup(ctx, h, R, heard); if (s){ a = h; break; } }
  if (!s) return null;
  const others = st.filter(h => h !== a), named = others.find(h => s.text.includes(h.name));
  const b = named && R() < .6 ? named : pickA(R, others);      // the friend a line is about answers it more often than not
  const ans = moodReply(b, s.mood, R, a.name), lines = [{h: a, text: s.text}, {h: b, text: ans.text}];
  const c = others.find(h => h !== b);
  if (c && R() < .3){ const m2 = ans.counter ? 'wry' : s.mood; lines.push({h: c, text: fillMood(pickA(R, (REPLY[voiceFor(c)] || REPLY.stoic)[m2]), {b: b.name})}); }
  if (!heard) remember(s.id);
  return {id: s.id, fam: s.fam, mood: s.mood, lines};
}
/* one line on its own (a hero musing aloud), in this context */
export function moodLine(ctx, h, r, heard){ const s = pickSetup(ctx, h, r, heard); if (s && !heard) remember(s.id); return s; }

/* ---------------------------------------------------------------- townsfolk by the mood of the place: what the
   people of a burned town, a feast, a storm, a fog, a Cult-frightened street or a late tavern say; the minstrel's songs
   turn with them (the realm's own songs, never a real song's words) */
export const FOLK = {
  burned: ['We lost the bakery. And the baker.', 'They came at night with torches.', 'Help us clear the beams, if you can spare an hour.', 'My house was there. Just there.', 'The well still works. That is something.',
    'Ash in the bread. Ash in everything.', 'Will the guilds keep the roads safe now?', 'We will build it back. Stone this time.'],
  feast: ['Another cup for the guild!', 'Have you tried the honey cakes?', 'Dance with me, stranger!', 'Best feast in years!', 'Mind the children, they are everywhere.', 'Music all night, they say!',
    'Save the last pie for my mother!', 'Lanterns up, everyone!'],
  storm: ['Shutters! Get the shutters!', 'That was close. Hear it?', 'The river will rise tonight.', 'Get the animals in!', 'Nobody sails in this.', 'Hold on to your hat!'],
  fog: ['Who goes there?', 'Cannot see the end of the street.', 'Keep to the wall, love.', 'Fog off the marsh again.', 'Mind the canal in this murk.', 'Is that you, Tam?'],
  snow: ['Mind the ice on the steps!', 'Snow on the roofs again.', 'Shovel, anyone?', 'Hot chestnuts! Warm your hands!', 'The children will be out sledging.'],
  cult: ['Bar the door tonight.', 'They say the Cult is in the hills.', 'Ash marks on the chapel door. Again.', 'Keep the children in after dark.', 'The guilds should do something.', 'I heard they burned another village.'],
  dawn: ['Morning! Early start?', 'Bread is still warm.', 'First cart of the day!', 'Up with the lark, I see.'],
  hardship: ['Prices up again.', 'The harvest was poor this year.', 'Taxes, taxes.', 'Can you spare a little work?']
};
export const MINSTREL = {
  burned: ['A slow air for the houses that burned...', 'And the ash fell soft on the roofs of home...', 'This one is for the ones we lost.', 'Sing low, sing low, the fires are out...'],
  feast: ['Up on your feet, the fiddle\'s alight!', 'Round and round the maypole, round!', 'A reel! A reel for the harvest!', 'Clap your hands, the cask is full!'],
  storm: ['Hark how the thunder rolls over the hill...', 'A sailor\'s song, for a night like this.', 'The wind and the rain and the long road home...'],
  late: ['One last song, a sad one...', 'And the candle burned low, and the singers went home...', 'Here\'s to those who did not come back.', 'Softly now, the night is old...'],
  cult: ['A song of the Ashgate, and the brave who held it.', 'They came in grey, they came by night...', 'Stand together, stand together...']
};
export const PATRON = {
  late: ['To absent friends. Every one.', 'One more. Then I go. Then one more.', 'My wife will have words.', 'Sing the sad one again.', 'Where did the night go?', 'I love you all. Every one of you.'],
  feast: ['To the harvest!', 'Another for the table!', 'Who knows the chorus?', 'Hats in the air!'],
  burned: ['To the houses. To the people in them.', 'Drink to Hob. He went back in for the dog.', 'We rebuild tomorrow. Tonight we drink.'],
  cult: ['Keep your voice down about the Cult.', 'If they come here, we fight.', 'The guilds will see us right.']
};
/* how many lines the mood engine has (the notes and the policing) */
export function moodCounts(){
  const setups = Object.values(SETUP).reduce((a, l) => a + l.length, 0), replies = Object.values(REPLY).reduce((a, v) => a + Object.values(v).reduce((b, l) => b + l.length, 0), 0),
    counters = Object.values(COUNTER).reduce((a, l) => a + l.length, 0), folk = [FOLK, MINSTREL, PATRON].reduce((a, T) => a + Object.values(T).reduce((b, l) => b + l.length, 0), 0);
  let pairs = 0; for (const L of Object.values(SETUP)) for (const [m] of L) for (const v of Object.keys(REPLY)) pairs += REPLY[v][m].length + (BLEAK.has(m) ? COUNTER[v].length : 0);
  return {setups, replies, counters, folk, pairs};
}
