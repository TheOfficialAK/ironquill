/* The guild's ranks and the renown each needs (the M4 numbers, approved 28 Oct), kept apart from realm.js so the start page
   (view/startpage.js, iq-m5-088) can read a save's rank before the rest of the game has loaded. realm.js re-exports them. */
export const RANKS = [['F', 0], ['E', 150], ['D', 2500], ['C', 15000], ['B', 60000], ['A', 200000], ['S', 600000]];
export const rankIndex = r => RANKS.findIndex(q => q[0] === r);
