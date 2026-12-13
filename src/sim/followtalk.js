/* The camp followers' own words in a grand dungeon (the user, 1 Dec: "conversations should say this as well for
   naturalistic sake"): the squires and the guild's guards who come down with the Company, by what they are doing (left
   at the way in as the Company pushes on, walking up to the night's camp, the camp at night, packing up at dawn) and who
   they are (a squire, a guard). Drawn by view/grandcamp.js, each picked by a hash of the follower, the floor and the
   night (no random stream), so it never touches the sim. The lines stay private (counts only in reports). */
export const FOLLOW_SAY = {
  wait: {squire: ['We\'ll keep to the stair till you send for us.', 'I\'ll have the gear packed and ready.', 'Mind yourselves in there.', 'Shout if you need anything carried.'],
    guard: ['We\'ll hold the way in. Nothing gets behind you.', 'Back at the stair, then. Same as always.', 'Go on. We\'ll be here.', 'Quiet and out of sight. We know the drill.']},
  catch: {squire: ['Here we are. Fire first, then the gear.', 'Took the long way round, sorry. All clear behind.', 'Brought the good blankets this time.', 'Who needs a strap mended?'],
    guard: ['Doorway\'s mine. Get some sleep.', 'Nothing followed us up.', 'I\'ll take the first watch on this side.', 'Clear all the way from the stair.']},
  night: {squire: ['That edge will hold now.', 'Your buckle\'s near through. I\'ll stitch it.', 'Quiet down here, isn\'t it.', 'Rest. I\'ve got the kit.'],
    guard: ['Something moved. No. Just the drip.', 'Long way down, this place.', 'Still quiet.', 'Hollis, you awake over there?']},
  chat: {squire: ['Did they say how long today?', 'Pass me that strap, would you.', 'My feet are still wet from the last floor.', 'I packed the spare rope. I think.'],
    guard: ['Hear that? No. Never mind.', 'Same stair, different dungeon.', 'Your turn for first watch tonight.', 'Keep your voice down. Sound carries down here.']},
  dawn: {squire: ['Packing up. Back to the stair with us.', 'Kit\'s rolled. Good luck today.', 'We\'ll be where you left us.'],
    guard: ['Back to the way in. We\'ll be waiting.', 'Off you go, then. Don\'t be late tonight.', 'We\'ll pack the fire. Go.']}};
/* the guard's call when a night's visitor comes (the chronicle's line, sim/dungeoncamp.js: picked from the camp's own
   stream in a grand dungeon only) and his shout over the camp (view/grandcamp.js) */
export const GUARD_CALL = {heard: ['The guard on rounds sees it first and shouts the camp awake.', 'A guard\'s shout from the doorway: something in the passage.', 'The guards spot it at the edge of the light and raise the alarm.'],
  late: ['The guard\'s shout comes late: it is already at the doorway.', 'The guards see it only as it reaches the light.']};
FOLLOW_SAY.call = {squire: ['Up! Up, all of you!', 'They\'re coming! Wake up!', 'At the door! Wake up!'], guard: ['Up! Something in the passage!', 'To arms! At the doorway!', 'Wake up! It\'s on us!']};
export const followCounts = () => Object.fromEntries(Object.entries(FOLLOW_SAY).map(([k, v]) => [k, v.squire.length + v.guard.length]));
