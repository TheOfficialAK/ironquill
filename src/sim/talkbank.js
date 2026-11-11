/* The talk bank (iq-m5-218, the standing rule "Talk for every new feature", 11 Nov): every new situation a build adds has
   its lines here, by the feature, so the language engine can see each one is covered. Each entry: what it is for, where
   it is said (hall, raid, town, camp) and its lines, plain, said in the speaker's own voice by voices.js speak; {x}
   marks are filled by the caller. Words only: nothing here touches the game. The lines are kept private (counts and
   kinds only in the records). */
export const FEATURES = {
  /* G3: a room raised to tier IV or V ({room}) */
  tierRaised: {at: 'hall', lines: [
    'Have you seen {room} since the masons left? You could lose an afternoon in there.',
    'Have a look at {room}. It belongs to a proper guild now.',
    'I walked past {room} twice before I knew it. They have done it proud.',
    'Somebody spent real coin on {room}. I am not complaining.',
    'Fancy a look round {room}? Everyone else has had one.',
    'There is a new smell of fresh timber in {room}. I like it.',
    'They will be charging us to sleep near {room} next.',
    'My old master would never believe {room}. Not in a hundred years.',
    'I sat in {room} this morning and just looked at it for a while.',
    'When I joined, {room} was a heap of stones. Look at it.'],
    reply: ['It is something, isn\'t it.', 'Took them long enough.', 'I keep finding new corners.', 'Worth every coin.', 'Mind you wipe your boots in there.', 'Aye. We have come a long way.']},
  /* G4: a lodging raised in the Garrison Ward ({room}) */
  lodgingRaised: {at: 'hall', lines: [
    'There are beds going in {room}. Proper beds, with straw that doesn\'t bite.',
    'Seen {room}? We\'ll need more names to fill it.',
    'The masons finished {room}. It smells of lime and new timber.',
    'I could get used to the walk out to the ward. Quieter out there.',
    'More beds in {room} means more faces at the mess. I like that.',
    'Somebody has already carved their name into a bunk in {room}.',
    'Out at the ward they\'ve hung a lamp over every door of {room}.',
    'It was a sheep field last spring, where {room} stands now.'],
    reply: ['And more boots to trip over.', 'Good. The barracks was getting tight.', 'Let\'s hope they snore less than you.', 'A guild needs room to grow.', 'I\'ll pick a bunk by the window.']},
  /* G4: the ward's muster field, squads forming up and setting out */
  muster: {at: 'hall', lines: [
    'A squad was forming up on the muster field at first light. Smart, they looked.',
    'The captains drill their lot on the muster field like it\'s a parade.',
    'You can hear the mess hall from the gate at supper.',
    'Four of ours went out through the ward gate this morning, packs and all.',
    'The muster field is mud again. Every squad tramps it to porridge.',
    'I like watching the squads come home through the ward gate. Tired and loud.'],
    reply: ['Our turn soon enough.', 'Better them than us, in this weather.', 'The guild\'s grown, that\'s certain.', 'They\'ll be back by supper.']},
  /* G5: the warden on watch at the gate meets the raiders (a bubble, raid) */
  wardGate: {at: 'raid', lines: ['Raiders on the road! Bar the gate!', 'To me! They\'re at the gate!', 'Not past this gate, you won\'t.', 'Ring the bell! Raiders!', 'Hold here. Make them pay for every step.', 'Wake the hall! Steel at the gate!']},
  /* G5: the Steward or a warden, nearly spent, falls back to the great hall (a bubble, raid) */
  wardFall: {at: 'raid', lines: ['Back to the hall! I\'ve done what I can.', 'I\'m spent. Falling back!', 'To the great hall. Hold them, the rest of you!', 'That\'s all I have. Back, back!', 'I\'ll bar the hall door behind me.', 'Leave them to the heroes now.']},
  /* G5: heroes at home talk over a raid the Steward's party fought in ({who}) */
  wardAfter: {at: 'hall', lines: ['Did you see {who} at the gate? I didn\'t know they had it in them.', '{who} held the gate long enough for the rest of us. Buy them a drink.', 'Osric with a sword in his hand. I\'ll not forget that.', 'The wardens bled for the hall last night. They\'re all right, thank the gods.'],
    reply: ['They knew when to fall back, too. Wise.', 'The Steward says he\'s too old for it. He isn\'t.', 'I\'ll stand them a round.', 'Next time we\'ll be quicker to the gate.']},
  /* G5: the rankings' new guilds, great and small (the wall and the hall) */
  rivalsGrow: {at: 'hall', lines: ['They say {guild} took on twenty new hands this season.', 'Have you seen the size of {guild} now? A small army.', '{guild} has more members than some villages have people.', 'Little bands come and go. It\'s the great guilds you watch.'],
    reply: ['Numbers aren\'t everything.', 'More mouths to feed, more wages to pay.', 'Let them grow. We know our trade.', 'Big guilds raid in big warbands. Keep the watch sharp.']},
  /* G3: the great hall at its proudest (condition 5) */
  hallProud: {at: 'hall', lines: [
    'The great hall has never looked better. Not even in the old days, I would wager.',
    'Strangers stop at the gate just to stare at the hall now.',
    'You can hear yourself think in the great hall, and it still feels full.',
    'I remember the founders\' fire in that one corner. Now look at it.'],
    reply: ['The founders would be proud.', 'It earned its keep.', 'Long may it stand.']}
};
export const featureLines = () => Object.values(FEATURES).reduce((a, F) => a + (F.lines || []).length + (F.reply || []).length, 0);
/* the hall's news a hero might talk about: a room raised past tier III in the last few days (g.hallNews, written by
   sim/hall.js finishProject) */
export const TIER_NEWS_DAYS = 4;
