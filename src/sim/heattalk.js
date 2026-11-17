/* Talk for the Heat dial and the commissions (iq-m5-203; the user's standing rule of 11 Nov, "talk for every new
   feature"). Cosmetic: tables only, read by the conversation engine (talk.js: the topics heat_on and heat_guard, noted
   by run.js), the chronicle (run.js), the chit-chat of towns, the hall and camps (chitchat.js) and the guild wall
   (wall.js). Kept private like all talk: counts and kinds only in reports. */

/* the dungeon's conversation topics, by voice (open, then a reply); {boss} a guardian's name, {floor} the floor */
export const HEAT_T = {
  heat_on: {
    open: {
      gruff: ["Steward's turned the dial up. Tighten your straps.", "Harder going today. Keep your spacing.", "We asked for this. Don't make me regret it.", "It's meaner down here than usual. Eyes open."],
      dry: ["Ah, the extra-difficult kind. My favourite.", "Remind me who said yes to this?", "Harder floors for a bit more coin. Very sensible of us.", "Lovely. It's worse than last time, on purpose."],
      grand: ["We go in under the Charter's own Heat. Let it be remembered.", "A harder road, freely chosen. That is how songs begin.", "Mark the air. This floor was made worse for us.", "The Charter asks more of us today. We shall give it."],
      warm: ["It's a hard one today. Look after each other.", "Stay close. This one's meaner than most.", "Nobody takes risks they don't need to, all right?", "Harder floors. We'll be careful and we'll be fine."],
      eager: ["They've made it harder! Good!", "The dial's up! Let's see what it's got!", "Harder floors means better finds, right?", "This is the good stuff. Come on!"],
      nervous: ["It's worse than usual, isn't it? It feels worse.", "Who turned the dial up? Was it you?", "I don't like this. It's meaner down here.", "Harder on purpose. Why would anyone do that?"],
      blunt: ["Harder today. Stay sharp.", "More danger, more pay. Move.", "Dial's up. No mistakes.", "It's worse. Deal with it."],
      poetic: ["The dark's been told to bite harder today.", "Feel that? The place leans against us.", "We walk a crueller road for a richer end.", "Even the stones seem warned of us."],
      devout: ["Harder ground today. Keep your prayers close.", "We chose the harder path. Let us walk it well.", "Watch over us down here. It's crueller than most.", "Steady. This place has been made worse."],
      sly: ["More risk, more coin. I like the arithmetic.", "Harder floors, finer finds. Pockets ready.", "The Steward wants the good stuff. So do I.", "Worse floors mean someone's hiding something better."],
      cheerful: ["Extra spicy today!", "Harder floors! Well, we did ask!", "More gold for more trouble. Fair trade!", "Ooh, it's a nasty one. Exciting!"],
      stoic: ["Harder. Fine.", "The dial is up.", "More weight. We carry it.", "Worse floor. Same work."],
      fierce: ["Ha! They've made it harder. Good. I was getting bored.", "The dial's up, cubs. Let us earn every coin.", "Meaner floors? Bring them. I'm meaner.", "Harder today. Stay behind my shield arm and you'll be fine."]
    },
    reply: {
      gruff: ["Then we're careful.", "Understood.", "Keep moving."],
      dry: ["I'll complain later. In writing.", "Noted. Hated, but noted.", "Wonderful."],
      grand: ["As the Charter wills.", "Let us be worthy of it.", "Indeed."],
      warm: ["We've got each other.", "Together, then.", "We'll manage."],
      eager: ["Yes!", "Let's go!", "Bring it on!"],
      nervous: ["If you say so.", "Stay near me.", "Oh, wonderful."],
      blunt: ["Fine.", "Go.", "Right."],
      poetic: ["Let it bite.", "So be it.", "Into the worse dark, then."],
      devout: ["Be with us.", "Amen to that.", "Carefully, then."],
      sly: ["And richer for it.", "Worth it, if we live.", "I'll count it later."],
      cheerful: ["Fun!", "Here we go!", "Lovely!"],
      stoic: ["Yes.", "On.", "Fine."],
      fierce: ["Ha! Good.", "Let it come.", "Then we bite back."]
    }
  },
  heat_guard: {
    open: {
      gruff: ["{boss}'s tougher than it should be. The dial's doing.", "That one's had a bit extra. Watch it.", "{boss} won't go down easy today."],
      dry: ["{boss} looks well fed. Thanks, Steward.", "Of course it's bigger. We asked for bigger.", "{boss}, now with extra. Splendid."],
      grand: ["{boss} stands stronger for our Heat. A worthy foe, then.", "Behold: {boss}, made greater by our own choosing.", "The Charter's Heat has fattened {boss}."],
      warm: ["{boss} looks stronger than usual. Careful, everyone.", "Don't rush {boss}. It's been made tougher.", "Stay together. {boss} is a hard one today."],
      eager: ["{boss}'s bigger than I thought! Brilliant!", "Look at {boss}! Proper fight, this!", "Tougher {boss}, bigger story!"],
      nervous: ["Is {boss} meant to be that big?", "{boss} looks angrier than the stories said.", "That's more {boss} than I wanted."],
      blunt: ["{boss}'s tougher. Hit harder.", "Strong one. Focus.", "{boss}. Bigger. Kill it."],
      poetic: ["{boss} wears the dark like armour today.", "Our Heat runs in {boss}'s veins.", "{boss} has grown with the dark's spite."],
      devout: ["{boss} is strengthened. Stand firm.", "Give us strength. {boss} has been given more.", "Steady against {boss}. It's no ordinary foe today."],
      sly: ["{boss}'s been fed. It'll be guarding something good.", "Tougher {boss}, fatter purse.", "Let it tire. It's carrying extra."],
      cheerful: ["Oh, {boss}'s a big one today!", "Extra {boss}! Lucky us!", "Bigger {boss}, bigger cheer when it falls!"],
      stoic: ["{boss} is stronger.", "Harder foe. Same blade.", "{boss}. Ready."],
      fierce: ["{boss} grew for us. How kind. I'll cut it back down.", "Ha! A bigger {boss}. Mine.", "Look at the size of {boss} today! Oh, I love the dial."]
    },
    reply: {
      gruff: ["Then we work it down.", "Steady.", "Hold the line."],
      dry: ["We'll send a thank-you note.", "How thoughtful.", "Can't wait."],
      grand: ["Then our victory will be the greater.", "So be it.", "Let it come."],
      warm: ["We can do this.", "Watch each other.", "Together."],
      eager: ["Yes!", "Let's take it!", "Ready!"],
      nervous: ["Oh no.", "I'll be at the back.", "Must it?"],
      blunt: ["Hit it.", "Focus.", "Go."],
      poetic: ["Then let it fall the harder.", "Even giants fall.", "Its dark will break."],
      devout: ["Be with us.", "Stand firm.", "We'll hold."],
      sly: ["Worth it, then.", "Let it tire.", "Patience."],
      cheerful: ["Here we go!", "Big one!", "Ooh!"],
      stoic: ["Yes.", "Ready.", "On."],
      fierce: ["Ha! Mine first.", "Let it try.", "Bring it here."]
    }
  }
};
/* how long a fact lives, how much it weighs (talk.js LIFE and W0) */
export const HEAT_LIFE = {heat_on: 60, heat_guard: 50}, HEAT_W = {heat_on: .55, heat_guard: .85};

/* the chronicle's lines: going in under Heat ({mods} its modifiers in words), a guardian made stronger by it */
export const HEAT_LOG = {
  in: ['The Company goes in under Heat {n}: {mods}.', 'Heat {n} on this contract: {mods}.', 'Harder going by the Charter, Heat {n}: {mods}.'],
  rift: ['Through the tear and into the Rift: {mods}.', 'The Rift closes its throat behind them. Inside: {mods}.', 'Wrong stone, wrong air. The Rift holds {mods}.'],
  riftguard: ['{boss} has drunk from the Rift and stands stronger for it.', 'The Rift\'s light runs in {boss}: a harder fight.', '{boss} is more than its kind, the Rift in it.'],
  guard: ['{boss} stands stronger for the Heat.', '{boss} is tougher than its kind, the Heat on it.', 'The Heat has made {boss} a harder fight.']
};

/* chit-chat in town, at the hall and at camp: commissions taken and done, the Heat dial; plain lines, said in each
   speaker's own voice by speak() */
export const COMM_SAY = {
  open: ['There\'s a note on the board with our name on it, near enough.', 'Somebody\'s pinned a commission for exactly the sort of thing we do.', 'The board wants a puzzle solved. We solve those for free.',
    'If we\'re passing anyway, that commission\'s easy coin.', 'The Steward keeps eyeing the board. He wants that commission.', 'One of the board\'s notes is half done already, I reckon.'],
  pinned: ['The pinned note. The Steward\'s set on it.', 'We\'re after that pinned commission, aren\'t we?', 'He pinned one. That means we\'re doing it.'],
  done: ['That commission\'s off the board. Paid, too.', 'Good, the note\'s down. We did that without trying.', 'Paid for work we\'d have done anyway. I like commissions.',
    'The Steward\'s pleased. The board paid up.', 'Saw the clerk take our note down. That\'s ours.'],
  weekly: ['A big one off the board this week. Choose something good.', 'The weekly\'s met. I vote gold. Or a gem. I can\'t decide.', 'They want us to pick the reward. Hard choices.']
};
export const HEAT_SAY = {
  on: ['The Steward\'s got the dial up again.', 'Harder contracts lately. Better coin, mind.', 'My shins remember every step of that Heat.', 'Whoever set the dial owes me a new shield.',
    'The last one was cursed on top of everything. Remind me why?', 'Heat\'s good for the purse and bad for the nerves.'],
  deed: ['We took it at the top of the dial. They\'ll talk about that.', 'Nobody went down, under Heat and all. Not bad.', 'A harder one, and we walked out together.'],
  loss: ['The Steward\'s dropped the dial a notch. Fair enough.', 'Too hot, last time. A step down will do us good.', 'We bit off a bit much. Next one\'s gentler.']
};

/* the guild wall: a guild's own Heat feat, the guild's ({us}) deed, a word about the commissions boards */
export const WALL_HEAT = {
  heat_brag: ['ran {site} with the floors cursed and a hunter on our heels. still standing', 'took {site} the hard way today. the hard way pays', 'turned our dial up for {site}. never again. till tomorrow',
    'anyone else running {site} hot? the guardians hit like carts', '{site} under heat: two floors burning, one flooded. good haul though', 'fortified foes in {site}. bring a bigger hammer'],
  you_heat: ['{us} took {site} at the top of the dial. respect', 'heard {us} run their contracts hot now', '{us} walked out of {site} under heat with nobody down. how',
    '{us} turning the dial up. somebody stop them', 'the clerks say {us} keep asking for the hard ones'],
  comm_board: ['board in {town} wants a puzzle solved again. easy coin', 'whoever keeps taking the rain commissions, leave some for us', 'the weekly on the {town} board is a nasty one',
    'commissions pay in goods now. I got a gem for an evening in a tavern', 'pinned note in {town}, master with nobody down. good luck']
};
export const WALL_HEAT_REPLY = {heat_brag: ['congrats', 'mock', 'advice'], you_heat: ['agree', 'disagree'], comm_board: ['agree', 'join']};
