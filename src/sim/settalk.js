/* Talk for item sets (iq-m5-217, the standing rule "Talk for every new feature", 11 Nov): what heroes say when a set piece
   turns up (`set_find`: {item} the piece, {b} who has it), when a set's four-piece power first goes off in a contract
   (`set_fired`: {item} the power's name), and when the master of a set's quest dungeon falls without leaving a piece
   (`set_dry`: {item} the set's name), by voice, with a reply and now and then a third word (sim/talk.js lays them in
   beside its own topics, the fierce voice included); and at the hall and in town, when the forge has made a piece from
   seals, when a set is whole, and when a set's quest is new in the book (`SET_SAY`, said in the speaker's voice by
   sim/chitchat.js). Words only: nothing here touches the game. The lines are kept private (counts only in the records). */
export const SET_TALK = {
  set_find: {
    open: {
      gruff: ["That's a set piece, that {item}. Keep it.", "Matching kit. Somebody planned that once."],
      dry: ["Ooh, it has friends somewhere. The {item}.", "Part of a set. Like my spoons, only useful."],
      grand: ["The {item}. One verse of a longer song.", "A piece of an old harness, the {item}. Find the rest."],
      warm: ["Oh, the {item}! It wants its family back.", "That's one of a set. We'll find the others."],
      eager: ["A set piece! There's more of these, isn't there?", "The {item}! Where are the rest? I want them all!"],
      nervous: ["It's one of a set. Do the others come looking for it?", "The {item}. It feels like it's waiting for something."],
      blunt: ["Set piece. Keep it.", "The {item}. Part of something bigger."],
      poetic: ["The {item} misses the rest of itself.", "One stone of an old wall, the {item}."],
      devout: ["Those were made together and blessed together.", "The {item}. Someone wore the whole of it once, with honour."],
      sly: ["Half a set's worth nothing. A whole set's worth a fortune.", "The {item}. Don't sell that one. Ever."],
      cheerful: ["A set piece! This is going to be fun.", "The {item}! Now we've a treasure hunt."],
      stoic: ["One piece. The rest will come.", "The {item}. Keep it close."]
    },
    reply: {
      gruff: ["I'll keep it.", "Aye. The rest is out there."],
      dry: ["I'll start a collection, then.", "Its friends had better be close."],
      grand: ["Then I shall gather the rest.", "I'll wear it in the old manner."],
      warm: ["We'll find its family, then.", "It sits right, somehow."],
      eager: ["I'm going to find every piece!", "Where's the next one? Where?"],
      nervous: ["I'll keep it close. Very close.", "I hope the rest are friendlier."],
      blunt: ["Mine. Next.", "Good. Find the rest."],
      poetic: ["Then we'll make it whole again.", "It hummed when the light caught it."],
      devout: ["I'll try to be worthy of the whole of it.", "Then we owe it the rest."],
      sly: ["Nobody's selling it. Nobody.", "I'll guard it like a secret."],
      cheerful: ["One down! The rest are ours.", "Best treasure hunt ever."],
      stoic: ["We'll see.", "It will be whole."]
    },
    chime: {
      gruff: ["The Steward'll want that written down.", "Eyes on the floor. There might be more."],
      dry: ["Next one's mine. I'm calling it.", "Lovely. Now I'm jealous of armour."],
      grand: ["The Steward will want to know where.", "A worthy start."],
      warm: ["It suits you. It really does.", "Mind it on the stairs."],
      eager: ["Let's look everywhere!", "Can I see? Can I?"],
      nervous: ["Check it for curses. Please.", "Is it humming? It's humming."],
      blunt: ["Move.", "Later. Walk."],
      poetic: ["Old things find each other.", "A start of something."],
      devout: ["Well found.", "A blessing, that."],
      sly: ["Worth more together.", "Not a word in the tavern."],
      cheerful: ["Brilliant!", "What a find!"],
      stoic: ["Good.", "Keep moving."]
    }
  },
  set_fired: {
    open: {
      gruff: ["That's the whole set working. Feel it?", "All four pieces at once. There it is."],
      dry: ["Oh, so that's what the matching is for.", "Well. The set does something after all."],
      grand: ["The {item}! The old harness wakes.", "Behold: the whole of it, and the {item} with it."],
      warm: ["Oh, look! The set's alive!", "It all fits together now. Lovely."],
      eager: ["Did you see that? The whole set!", "The {item}! Do it again!"],
      nervous: ["What was that? Was that the set?", "The armour just did something. Is that normal?"],
      blunt: ["Set's working. Good.", "There. That's the {item}."],
      poetic: ["Whole again, and it remembers how.", "The {item}: an old song sung right."],
      devout: ["The {item}. Blessed, all four pieces.", "That's the set's blessing. Feel it."],
      sly: ["That's worth every run we made.", "Worth the trouble, that set."],
      cheerful: ["The whole set! Brilliant!", "The {item}! Ha! Yes!"],
      stoic: ["The set holds.", "There it is. The {item}."]
    },
    reply: {
      gruff: ["Aye. Worth the hunt.", "It knows what it's for."],
      dry: ["I told you matching mattered.", "I'll stop complaining about the trim."],
      grand: ["It was made for this.", "As it was meant to be."],
      warm: ["It feels like home.", "I feel safer in it."],
      eager: ["I love this set!", "Again! Again!"],
      nervous: ["I think I like it?", "Warn me next time."],
      blunt: ["Good. Keep going.", "Works."],
      poetic: ["It hasn't forgotten.", "Every piece remembers the others."],
      devout: ["Grateful. Truly.", "It isn't mine. I only carry it."],
      sly: ["Nobody's buying this off me.", "That was worth the fuss."],
      cheerful: ["Best kit ever!", "Ha! It works!"],
      stoic: ["It holds.", "Good."]
    }
  },
  set_dry: {
    open: {
      gruff: ["No piece of {item} this time. We'll be back.", "Nothing of the set. Again. Hm."],
      dry: ["The master didn't have it. How rude.", "None of {item}. I'm starting to take it personally."],
      grand: ["The rest of {item} eludes us. For now.", "Patience. It keeps its own time."],
      warm: ["Not this time, love. Next time.", "Never mind. It's down here somewhere."],
      eager: ["Nothing? Let's go again! Right now!", "It has to be here. It has to!"],
      nervous: ["Maybe the rest of it doesn't want to be found.", "Do we have to come back here? We do, don't we."],
      blunt: ["No piece. Again.", "Nothing. We come back."],
      poetic: ["The rest of it sleeps a little longer.", "Not yet. The dark keeps it a while more."],
      devout: ["Not today. It will come when it's meant to.", "Patience. The saints keep it for us."],
      sly: ["Somebody's got the rest. I'd bet on it.", "Nothing. The master must have spent it."],
      cheerful: ["Next time for sure!", "Oh well. More digging!"],
      stoic: ["Not this time.", "We return."]
    },
    reply: {
      gruff: ["Aye. Next time.", "We'll wear it down."],
      dry: ["I'll bring a bigger sack.", "Third time lucky. Or tenth."],
      grand: ["We shall return, and we shall have it.", "A delay, nothing more."],
      warm: ["We'll get there.", "Together, next time."],
      eager: ["Next time! I can feel it!", "Let's go again!"],
      nervous: ["Next time, then. Sadly.", "I'll pack more torches."],
      blunt: ["Fine.", "Next time."],
      poetic: ["It's closer than it was.", "Soon."],
      devout: ["Soon.", "It will come."],
      sly: ["We'll find it.", "It's down here. I know it."],
      cheerful: ["Ha! Next time!", "Still fun."],
      stoic: ["We return.", "Later."]
    }
  }
};
export const SET_FIERCE = {
  set_find: {open: ["Ha! A piece of something bigger. Give me the rest!", "The {item}! Now I want all of it."], reply: ["Mine. And the rest will be too.", "I'll wear it into every fight."]},
  set_fired: {open: ["Ha! The whole set! Feel that?", "The {item}! That's what I'm talking about!"], reply: ["It's hungry. So am I.", "Again! Make them feel it!"]},
  set_dry: {open: ["Nothing? Then we go back and tear it open again!", "None of {item}. Fine. We come back angrier."], reply: ["Ha! Next time.", "Again, then. Gladly."]}
};
/* the hall's and the towns' word on a set: the forge has made a piece from seals ({item} the piece), a set made whole
   ({set}), a set's quest new in the book ({set}) */
export const SET_SAY = {
  sealed: ["The forge made a set piece out of those seals. The {item}. Fresh as the day it was first made.", "Have you seen the {item}? The smiths made it from seals.",
    "The smiths have been at those set seals. The {item}, they say.", "Four seals in, one {item} out. The forge is clever."],
  whole: ["All four pieces of {set}. Took long enough.", "We've the whole of {set} now. Imagine.", "Every piece of {set}. Somebody should write it down.", "So that's {set}, whole again after all this time."],
  heard: ["Osric's got a tale about {set}. Where the rest of it lies.", "There's talk of {set} in the quest book now.", "Have you heard? They say {set} was all buried in one place.", "Somebody's found word of {set}. I'd like to see that."]
};
export const setTalkCount = () => Object.values(SET_TALK).reduce((a, t) => a + Object.values(t).reduce((b, p) => b + Object.values(p).reduce((c, L) => c + L.length, 0), 0), 0)
  + Object.values(SET_FIERCE).reduce((a, t) => a + Object.values(t).reduce((b, L) => b + L.length, 0), 0) + Object.values(SET_SAY).reduce((a, L) => a + L.length, 0);
