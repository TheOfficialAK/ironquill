/* What the Company says about its forward camp (the user, 14 Dec: forward camps that last, favoured for rest and unloading,
   kept up by the guild's carriers). A line in the feed in a hero's own words when the camp is struck, when they head back
   to it, and when they go to a town instead and why. Cosmetic: picked by a hash of the clock, never a stream, so nothing
   in the sim moves with it. The lines are kept private (counts only in docs and reports), as natural talk asks. */
import { hashSeed } from './rng.js';

export const CAMP_SAY = {
  home: ["That's the camp struck. Feels odd heading home without it.", "Pack it all on the wagon. We're going home.", "Good camp, that. I'll miss the fire."],
  left: ["We've done what we came for round here. Strike the camp.", "No sense keeping a camp where we're not working. Pack it up.", "On to new country. The camp comes down."],
  supplies: ["The stores are empty and no cart's coming. We can't keep the camp.", "Nothing left in the sacks. The camp has to go.", "Out of food and oil. That's the end of the camp."],
  idle: ["Nobody's slept there in days. Might as well take it down.", "A camp nobody uses is just a cost. Strike it.", "We've been away from it too long. It's coming down."],
  coffers: ["The hands want paying and there's no gold for it. The camp's done.", "Can't pay the camp's people. We'll manage without it.", "No coin for the hands. Down it comes."],
  chapter: ["We've a chapter house here now. No need for tents.", "The chapter house does the camp's work better. Strike it.", "Real walls and a roof. The camp can go."],
  moved: ["We'll set up again somewhere nearer the work.", "New camp, new country. Pack up the old one.", "Moving the camp on. Load the carts."],
  grown: ["Look at that. It's getting to be a proper camp.", "Keep this up and we'll be putting in a front door.", "The hands have been busy. It looks well."],
  yours: ["Right, down it comes. Mind the guy ropes.", "Strike it, then. We've packed quicker.", "Time to move on. Load the wagon."],
  near: ["The new hall's just up the road. What do we need tents for?", "We can sleep in our own beds now. Strike it.", "Hall's that way, camp's this way. Bit silly, keeping both."],
  letters: ["A letter from the hall! They've kept my seat by the fire, it says.", "Post's come up with the flour. Everyone at home sends their best.", "They want to know when we're back. When the work's done, I'll tell them.", "There's a cake in with the letters. Mostly crumbs now, but still.", "Funny, reading about the hall from out here. I can almost smell the kitchen.", "Somebody's been sleeping in my bunk. It's here in writing."],
  teacher: ["A teacher, all the way out here? Somebody paid well.", "I came out here to get away from lessons.", "Up early, then. The trainer's already waiting.", "They rode all that way for us. Better pay attention."],
  back: ["Back to the camp. Hot food and the smith.", "Let's get back to camp and drop this lot off.", "Camp's not far. We can rest properly there.", "To the camp. The carriers can take the haul home."],
  market: ["There's a market nearer than the camp. Let's sell what none of us can use.", "We're carrying junk. The market's closer, let's sell it there.", "Town first. No point hauling gear nobody wants."],
  care: ["{who} needs a temple for that scar. The camp can't do it.", "The temple first. That scar of {who}'s wants proper care.", "We go by the temple. {who} won't heal right at a camp fire."]};

/* one line for this moment: {name} the hero who says it (a Company member), the line filled; null with nobody to say it */
export function campLine(g, kind, names, o){
  const L = CAMP_SAY[kind], who = (names || []).filter(n => g.heroes && g.heroes[n]); if (!L || !who.length) return null;
  const k = hashSeed('campsay', kind, Math.floor((g.clock || 0)/60), (g.realm && g.realm.seed) | 0) >>> 0, sp = who[k % who.length];
  let line = L[(k >>> 4) % L.length]; const w = (o && o.who) || ''; line = line.replace(/\{who\}/g, w.split(' ')[0]);
  return {name: sp, text: `${sp.split(' ')[0]}: ${line}`}; }
