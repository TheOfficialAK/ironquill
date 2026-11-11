/* Talk for legendary powers (iq-m5-182, the standing rule "Talk for every new feature", 11 Nov): what heroes say when a
   legendary or ancestral piece turns up (`power_find`: {item} the piece, {b} who has it) and when a legendary power first
   goes off in a contract (`power_fired`: {item} the power's name, {b} who wears it), by voice, with a reply and now and
   then a third word (sim/talk.js lays these in beside its own topics, the fierce voice included); and at the hall when
   the forge has learned a power for the Armourer's Roll or imprinted one (`FORGE_SAY`, said in the speaker's voice by
   sim/chitchat.js). Words only: nothing here touches the game. The lines are kept private (counts only in the records). */
export const POWER_TALK = {
  power_find: {
    open: {
      gruff: ["That's no ordinary piece. Mind it.", "Feel that? That {item} has something in it."],
      dry: ["Of course it was you who found the {item}.", "The {item}. And I found a rusty nail."],
      grand: ["The {item}. Smiths' songs are made of pieces like that.", "There's an old working in the {item}. You can feel it."],
      warm: ["Oh, look at the {item}. It suits you already.", "That's a lovely find. Hold it up to the light."],
      eager: ["The {item}! Does it do something? It must!", "Look at it shine! Try it, try it!"],
      nervous: ["Is the {item} meant to hum like that?", "Careful. Things with that much in them bite."],
      blunt: ["Good piece. Wear it.", "The {item}. Better than what you had."],
      poetic: ["The {item} remembers whoever made it.", "Something sleeps in that {item}. Let it wake slowly."],
      devout: ["A blessing, the {item}. Use it well.", "Whoever made that prayed over it, I'd wager."],
      sly: ["The {item}. That's a year's wages, that.", "Don't let the Steward see. He'll want it for the books."],
      cheerful: ["The {item}! What a day!", "Oh, you lucky thing. Look at that!"],
      stoic: ["A fine piece. Use it.", "The {item}. It will serve you."]
    },
    reply: {
      gruff: ["I'll mind it.", "Aye. It's got a weight to it."],
      dry: ["Some of us are just better at holes.", "I'll let you hold it. Briefly."],
      grand: ["I can feel the old work in it.", "I shall try to deserve it."],
      warm: ["It feels right, somehow.", "I'll take good care of it."],
      eager: ["I can't wait to try it!", "It's tingling. Is that normal?"],
      nervous: ["I'll be careful with it. Very careful.", "It hummed when I picked it up."],
      blunt: ["It's mine now.", "Good. Let's go."],
      poetic: ["It wants to be used. I can tell.", "It was waiting for someone."],
      devout: ["I'll try to be worthy of it.", "It isn't mine. I only carry it."],
      sly: ["Nobody's selling this.", "I'll guard it like my purse."],
      cheerful: ["Best find of the year!", "I could kiss it."],
      stoic: ["It will do.", "We'll see what it can do."]
    },
    chime: {
      gruff: ["Eyes forward now.", "Save the admiring for the hall."],
      dry: ["Lovely. Now I feel underdressed.", "Next one's mine. I'm calling it."],
      grand: ["Write that one down for the Roll.", "A piece worth a chapter."],
      warm: ["Well found.", "That made my day too."],
      eager: ["Show me later!", "I want one!"],
      nervous: ["Just don't point it at me.", "Hope it's friendly."],
      blunt: ["Good. Move.", "Fine find."],
      poetic: ["The dark gives up its treasures slowly.", "It glows like a coal."],
      devout: ["Thanks be.", "A good omen."],
      sly: ["Mine's next. I can feel it.", "I'd have found it first if you'd let me."],
      cheerful: ["Hooray!", "What luck!"],
      stoic: ["Good.", "Onward."]
    }
  },
  power_fired: {
    open: {
      gruff: ["That's the {item} at work. Good.", "Saw that? That's what that piece is for."],
      dry: ["So that's what the {item} does. Show-off.", "Well. That's one way to use a legendary."],
      grand: ["The {item}! The old working wakes!", "Did you see the {item} take hold? Marvellous."],
      warm: ["Oh, it worked! Well done, you.", "Look at that. The {item} likes you."],
      eager: ["Did you see that? The {item}!", "Do it again! Do it again!"],
      nervous: ["What was that? Oh. The {item}. Good.", "That made me jump. Good, though."],
      blunt: ["Good. Again.", "That's the {item}. Keep it up."],
      poetic: ["The {item} sings when it's needed.", "Like a candle catching. Lovely."],
      devout: ["There's grace in that {item}.", "Saints guide that hand."],
      sly: ["Worth every coin the Steward didn't pay.", "Now that's a piece I'd steal."],
      cheerful: ["Ha! Lovely!", "Oh, that was grand!"],
      stoic: ["The {item}. Good.", "It serves."]
    },
    reply: {
      gruff: ["It knows its job.", "Aye. It bites."],
      dry: ["I'm told it's very rare. Like my good moods.", "Wasn't even trying."],
      grand: ["It answers when it's called.", "The makers knew their trade."],
      warm: ["It surprised me too.", "I felt it go. Warm, like a hand."],
      eager: ["It just did that by itself!", "Did you see? Did you see?"],
      nervous: ["I didn't mean to! I mean, I did.", "Is that going to keep happening?"],
      blunt: ["Told you it was good.", "It'll do it again."],
      poetic: ["It wakes when I need it.", "There's a heart in it."],
      devout: ["Not my doing. Thank the makers.", "A gift, used rightly."],
      sly: ["I'll be charging for that.", "And they called me lucky."],
      cheerful: ["It tickles!", "Isn't it wonderful?"],
      stoic: ["As it should.", "It works."]
    },
    chime: {
      gruff: ["Less talk. More of that.", "Keep it coming."],
      dry: ["Fine. I'm jealous.", "I'd like one of those."],
      grand: ["Remarkable.", "One for the Roll, that."],
      warm: ["Good, good!", "Lovely to see."],
      eager: ["Again!", "Wow!"],
      nervous: ["Warn me next time.", "Phew."],
      blunt: ["Good.", "More."],
      poetic: ["Like lightning in a jar.", "Beautiful."],
      devout: ["Blessed.", "Amen to that."],
      sly: ["Not bad.", "Handy."],
      cheerful: ["Ha!", "Brilliant!"],
      stoic: ["Good.", "Fine work."]
    }
  }
};
/* the fierce voice's own (Brynja), laid in beside the others */
export const POWER_FIERCE = {
  power_find: {open: ["Ha! {b}, that {item} wants a fight. Give it one.", "The {item}! That will make them scream."],
    reply: ["It's heavy with something. I like it.", "Let me try it on the next one."],
    chime: ["Good. Now hit something.", "Ha! Lucky lot."]},
  power_fired: {open: ["Ha! The {item}! Again!", "That's the {item} singing. I love it."],
    reply: ["It wanted blood. It got some.", "Ha! It never misses."],
    chime: ["Ha! More!", "That's the stuff!"]}
};
/* at the hall: the forge has learned a power for the Armourer's Roll, or imprinted one on a piece (plain lines, said in
   the speaker's voice by sim/chitchat.js; {power} the power's name) */
export const FORGE_SAY = {
  learned: ["The forge took something from that old piece. The smiths say it's in the Roll now.", "Heard the smiths? They've learned {power} for the Roll.",
    "Shame to break a fine piece, but the Roll's the richer for it.", "The smiths were up all night writing {power} into the Roll.",
    "{power}, in the Roll. Next it'll be on someone's sword.", "They salvaged that legendary. Kept its trick, though."],
  imprinted: ["The forge set {power} into a piece. You can hear it hum from the yard.", "Have you seen it? {power}, worked into an old epic piece.",
    "The smiths imprinted {power} today. Took them all day.", "That piece glows now. {power}, they say.",
    "A day at the anvil and it's legendary. Never seen the like.", "{power} on a new piece. The forge is earning its keep."]
};
export const powerTalkCount = () => Object.values(POWER_TALK).reduce((a, t) => a + Object.values(t).reduce((b, p) => b + Object.values(p).reduce((c, L) => c + L.length, 0), 0), 0)
  + Object.values(POWER_FIERCE).reduce((a, t) => a + Object.values(t).reduce((b, L) => b + L.length, 0), 0) + Object.values(FORGE_SAY).reduce((a, L) => a + L.length, 0);
