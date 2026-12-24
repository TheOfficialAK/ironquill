/* The way the talk banks ask whether a line is true (24 Dec). sim/talktruth.js knows, but it reads the Company, the squads
   and the realm, which themselves read the banks; this leaf stands between, and talktruth hands it the test as it loads */
export const GATE = {falseClaim: null};
/* the moments only those who were there can talk over as their own */
export const LIVED = /^(road|water|street|town|floor|puzzle|mech|meet|pursuit|sig|signature|feast|rift|graid|co)\b/;
/* o: {where, wx, asleep}; the test takes the line, the kind of moment it speaks of and that moment's people */
export const isTrue = (g, o) => (text, kind, who) => !GATE.falseClaim || !GATE.falseClaim(text, g, Object.assign({}, o, kind ? {kind} : null, who ? {who} : null));
