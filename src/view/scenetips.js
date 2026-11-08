/* The words for places as scenes and portraits (iq-m5-192): the tips the scenes and busts open (view/tips.js addTips).
   Pure data, so the policing reads it in Node. */
export const SCENE_TIPS = {
  shopScene: {title: 'The shop', what: 'The shop as it stands: its keeper behind the counter, the wares on the shelves and the rack, the best of them on stands on the counter.',
    forWhat: 'Buying gear in person, or by courier from the hall.', how: 'Tap a piece for its card; its row comes to the counter below to buy it, or to ask one of the Company to. Tap the keeper to talk while the Company is in town. The arrows on the wall show the rest of the wares.', page: 'towns'},
  tavernScene: {title: 'The tavern\'s tables', what: 'Men and women looking for a guild, sat at the tavern\'s tables with a mug.',
    forWhat: 'Hiring recruits for the guild.', how: 'Tap one to see who they are below and hire them there. A bed must be free at the hall; new faces come in every few days, and more of them once the guild\'s name is known.', page: 'towns'},
  boardScene: {title: 'The notice board', what: 'Notices pinned on a corkboard: a wax seal for the urgent and the Steward\'s, a pin for the rest, a stamp for the grade of the work.',
    forWhat: 'Seeing what work and news is about.', how: 'Tap a notice to read it below. Work posted in the region can be made the Company\'s next stop from there; an urgent one pays half again if cleared in time.', page: 'towns'},
  portraits: {title: 'Portraits', what: 'A person as they look: face, hair, clothes, and how they feel. They blink, breathe and move their lips as they speak.',
    forWhat: 'Telling at a glance who someone is and how they feel.', how: 'Nothing to do: a hero\'s face follows their mood (cheered by good days, worried when wounded); a keeper\'s shows what they remember of the guild and how the town thinks of it.', page: 'heroes'}};
