/* Twice the art: the hall zone's new pieces (see ./index.js for an entry's fields). Data only. */
export const HALL = {
  // the great hall's grand hearth (the user, 15 Dec: "the hearth (fireplace) in the big hall is TINY ... should be grand
  // and have people actually use it and hang around"): a chimney breast three cells wide to the beams, a fire of logs on
  // firedogs, a carved hood with the guild's shield, a kerb before it to sit on
  grandhearth: {g: 'decor', foot: [3, 1], turns: 4, cm: [260, 340], front: [0, 'wall'], light: 'hearth', solo: true, zones: ['hall'],
    life: {use: 'warm', n: 6}, use: ['warm', .3, 'warmed at by the household and the heroes, a log put on, the kerb sat on', {by: 'steward|servant|cook', hall: ['hero', 'steward', 'family'], folk: true}]},
};
