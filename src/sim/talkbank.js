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
