/* Talk for the phoenix's down (iq-m5-353, the standing rule "Talk for every new feature"): what the Company says when
   Brann rises from a killing blow with the Phoenix Ember (`phoenix_rise`: {b} Brann), by voice, with his reply and now and
   then a third word (sim/talk.js lays these in beside its own topics, the fierce voice included); and at the hall once
   the forge has made the Ember or lined a piece with ash-feather (`EMBER_SAY`, said in the speaker's voice by
   sim/chitchat.js). Words only: nothing here touches the game. The lines are kept private (counts only in the records). */
export const PHX_TALK = {
  phoenix_rise: {
    open: {
      gruff: ["{b}'s up! Hells, he's burning!", "Down and up again. That gem's no trinket."],
      dry: ["{b} was dead a moment ago. I'll want that explained.", "Oh good, he's on fire. On purpose, I hope."],
      grand: ["Behold! The Ember answers its bearer!", "Like the bird itself, {b} rises from the ash!"],
      warm: ["{b}! Oh, thank goodness. You're standing!", "Don't you ever do that to us again, {b}."],
      eager: ["Did you see that? He just got back up!", "{b}'s on fire and he's fine! He's fine!"],
      nervous: ["{b}, you were down. You were down!", "Is he meant to be on fire like that?"],
      blunt: ["{b}'s up. Fight on.", "He fell. He's back. Good."],
      poetic: ["The flame would not let him go.", "Ash to fire, and {b} stands in it."],
      devout: ["A mercy of fire! Praise be, {b} stands!", "The Light did not want him yet."],
      sly: ["That's a gem worth more than all of us.", "Remind me to sit closer to {b}."],
      cheerful: ["{b}! Back on your feet, ha!", "Up you get! Oh, that's wonderful!"],
      stoic: ["{b} stands. Good.", "Back in the line, then."]
    },
    reply: {
      gruff: ["Not yet. Not today.", "I'm not done here."],
      dry: ["I find dying overrated.", "I hadn't finished."],
      grand: ["The Ember keeps faith with me. So shall I.", "Not while the flame burns!"],
      warm: ["I'm here. Stay close.", "I couldn't leave you to it."],
      eager: ["I felt it catch! Come on!", "Again! Let's go!"],
      nervous: ["I thought that was it. Truly.", "I'm up. I'm up. Go!"],
      blunt: ["Back. Fight.", "Still here."],
      poetic: ["It burned the dark away.", "I heard the bird sing in it."],
      devout: ["Not yet called. Then I fight.", "The Light lends me this. Use it well."],
      sly: ["Told you it was worth the down.", "Owe the phoenix one, I suppose."],
      cheerful: ["Ha! Miss me?", "Can't keep a good paladin down!"],
      stoic: ["Once. That was the once.", "On."]
    },
    chime: {
      gruff: ["Then make it count.", "Eyes on the foe."],
      dry: ["Once a contract, mind.", "Don't make a habit of it."],
      grand: ["A sight for the Annals!", "The bards will have a song of this."],
      warm: ["Stay with us, {b}.", "Keep him close, everyone."],
      eager: ["Now let's finish this!", "Go, go!"],
      nervous: ["Just don't fall again.", "My heart. Honestly."],
      blunt: ["Hit them.", "Move."],
      poetic: ["The fire keeps its own.", "Burn on."],
      devout: ["Blessed be the flame.", "Give thanks after. Fight now."],
      sly: ["Worth every feather.", "Lucky, lucky."],
      cheerful: ["Ha! Back to it!", "What a day!"],
      stoic: ["Good.", "Fight."]
    }
  }
};
export const PHX_FIERCE = {
  phoenix_rise: {open: ["Ha! {b} burns and stands! Again!", "Up, {b}! Now they're frightened!"],
    reply: ["They'll need more than that.", "Let them try again."],
    chime: ["Ha! Burn them!", "Now we kill them all!"]}
};
/* at the hall: the Ember made, a piece lined with ash-feather (plain lines, said in the speaker's voice by sim/chitchat.js) */
export const EMBER_SAY = {
  ember: ["Have you seen Brann's weapon? There's a fire in it now.", "The smiths made something from the phoenix down. It glows all night.",
    "They say that gem is only for Brann. Won't sit anywhere else.", "Brann's blade hums by the hearth. That Ember gem.",
    "A gem out of feathers. The forge never ceases to amaze.", "Brann says the Ember feels warm, even in the cold."],
  lined: ["The smiths sewed phoenix down into a coat. Fire won't touch it, they say.", "Ash-feather lining. Soft as a cat, and warm.",
    "Lined with phoenix down. I'd stand in a brazier for that coat.", "A chest piece lined with feathers. Laugh, but it turns fire."]
};
export const phxTalkCount = () => Object.values(PHX_TALK).reduce((a, t) => a + Object.values(t).reduce((b, p) => b + Object.values(p).reduce((c, L) => c + L.length, 0), 0), 0)
  + Object.values(PHX_FIERCE).reduce((a, t) => a + Object.values(t).reduce((b, L) => b + L.length, 0), 0) + Object.values(EMBER_SAY).reduce((a, L) => a + L.length, 0);
