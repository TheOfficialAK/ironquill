/* the heroes' own quests (sim/ownquest.js, R9) hooked into the epic engine (sim/epic.js), which cannot import them:
   fill registers each hero's quest for a save, done marks one finished */
export const OWN = {fill: null, done: null, busy: false};
/* the Unending's climbs (sim/climb.js, R10 FN-U3): fill registers the Spire and the Roots and makes their floors on ahead,
   deep gives a floor's own grade, level and conditions, after keeps the record; odd, oddAfter and oddAt the surprise floors (sim/towerodd.js, iq-m5-448) */
export const CLIMB = {fill: null, deep: null, after: null, leave: null, seed: null, odd: null, oddAfter: null, oddAt: null, bands: null, busy: false};
