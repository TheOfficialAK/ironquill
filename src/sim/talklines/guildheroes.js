/* Talk lines for the guild's other heroes (squads, their standing orders, a scar, a path, a wish). Data only; the lines are private. */
export const KINDS = {
 "squad:won": {
  say: {
   gruff: ["Back with the haul and all our teeth. Good day's work.", "weary|Long dig, short pay, but we won it. I'll take that.", "Didn't need the Company for that one. Tell 'em so."],
   dry: ["We went in, things died, we came out. Riveting, honestly.", "The squad won. Try not to faint from the surprise.", "Turns out we're rather good when nobody's watching."],
   grand: ["triumphant|Our little company returns victorious, its banner unbowed.", "Let it be written: the squad went down into the dark and prevailed.", "A modest triumph, perhaps, yet worthy of the hall's annals."],
   warm: ["We all came home. That's the part I keep thinking about.", "Tired as anything, but everyone's whole. I'm so glad.", "Sit down, all of you. There's broth and you've earned it."],
   eager: ["triumphant|We did it! Ourselves! No Company, just us!", "Did you hear? We cleared the whole place out!", "I want to go again tomorrow. Can we go again tomorrow?"],
   nervous: ["We won. I keep checking, but we really did.", "I was sure something would go wrong. Nothing did. Odd.", "Home in one piece. I'm not going to push my luck talking."],
   blunt: ["Job done. Gold's with the Steward.", "Went well. Clean in, clean out.", "We won. Gear needs a mend, then we're ready again."],
   poetic: ["We came up into daylight and it felt like being born.", "awed|The dark gave way before us, quiet as a held breath.", "Silence down there now, where the snarling used to be."],
   devout: ["The saints walked with us. Every one of us came home.", "We gave thanks at the threshold before we went in. It held.", "A clean win, and no one to mourn. Blessed day."],
   sly: ["Won it, and the haul's heavier than the notice promised.", "Nobody saw us win, so naturally I'll tell it bigger.", "The Company gets the songs. We get the coin. Fair trade."],
   cheerful: ["merry|Won! And I only fell over once. Personal best!", "Home, fed, paid and winning. What a week.", "We should do that more often. The winning bit, I mean."],
   stoic: ["We won. Rest now.", "It went as it should.", "All home. That's enough."],
   fierce: ["triumphant|Ha! They fled from us like hens from a fox!", "We tore through them. I wanted more, honestly.", "Good fight. Bloody knuckles, full belly, I'm happy."]
  },
  ex: {
   gruff: [["Cleared it. Not a soul of us carried home.", "Then you've earned your ale. Sit."], ["Mud to the knees, but the place is empty now.", "Leave the mud at the door, at least."]],
   dry: [["Won it. The ledger may even smile at us.", "The ledger doesn't smile. It squints less."], ["Not one of us was carried out this time.", "Mark the day. It may not come again."]],
   grand: [["We have brought the deep to heel, my friend.", "Then the deep will think twice of us now."], ["Our captain led as captains of old once led.", "High praise. Don't let it go to their head."]],
   warm: [["We won, and nobody needs more than a plaster.", "Thank goodness. I was worried sick all week."], ["The young ones fought like they'd done it for years.", "They'll sleep like babes tonight, bless them."]],
   eager: [["We won! Proper won! Ask the captain!", "I believe you. Breathe, will you?"], ["I landed the last blow on the big one, I swear.", "Everyone swears that. Still, well done."]],
   nervous: [["We came back. All of us. Is that normal?", "It's meant to be. Sit down before you shake."], ["I didn't sleep a wink down there, but we won.", "Sleep now, then. The dark's behind you."]],
   blunt: [["Contract's settled. We're paid.", "Good. Get some food in you."], ["Lost nothing but sleep.", "Sleep's cheap. Gear isn't."]],
   poetic: [["I'll remember the dawn when we climbed out.", "Dawns are kinder when you've earned them."], ["The dust settled behind us like snowfall.", "And now it can sleep, that old place."]],
   devout: [["I lit a candle for us before setting out.", "Light another, then. It worked."], ["Not a soul lost. I call that grace.", "I call it good fighting. Both, maybe."]],
   sly: [["Our share's worth the walk, I'll say that.", "Says the one with suspiciously full pockets."], ["Cleared it before the other guilds woke up.", "Early bird gets the strongbox, eh?"]],
   cheerful: [["Guess who's back and victorious!", "The noise gave it away, honestly."], ["Not even a scratch on my good boots.", "Then the gods are smiling on your boots."]],
   stoic: [["Cleared.", "Good. Eat."], ["Nobody hurt.", "Then the work was done well."]],
   fierce: [["Did you miss us? We were busy winning.", "Busy shouting, from the sound of it."], ["They stood their ground. For a breath.", "And then you laughed and they ran?"]]
  },
  heroes: ["The squad's back and they won. Hall's louder for it.", "Heard the captain's lot cleared their contract clean."],
  house: ["The squad's home with their haul. I'll warm the big pot."]
 },
 "squad:lost": {
  say: {
   gruff: ["weary|Beaten. Limped home. Don't ask me more tonight.", "We'll go back. Not tomorrow. My knees won't have it.", "Lost it fair. Doesn't make the bruises any softer."],
   dry: ["Well, that went exactly as badly as I feared.", "We were beaten. Briskly, and with some enthusiasm.", "On the bright side, I've learned a great deal about falling over."],
   grand: ["gloomy|Repulsed we were, and driven back into the light.", "Even the great houses of old knew defeat. We'll rise again.", "A bitter draught, this. Yet the cup is not yet empty."],
   warm: ["They're all hurt, but they're home. That's what matters.", "Sit still and let me look at that cut, love.", "We'll mend. Everybody loses one now and then."],
   eager: ["We lost, but I nearly had it! I really nearly did!", "Next time we'll go in smarter. I've been thinking about it.", "gloomy|I hate losing. I hate it so much."],
   nervous: ["tense|I knew it. I said it was too quiet going in.", "We got out, but I keep hearing it behind us.", "I don't want to go back there. Do we have to?"],
   blunt: ["Lost. Too many of them. We pulled out.", "We'll need mending and a better plan.", "Bad contract. Should've read it slower."],
   poetic: ["gloomy|We came back like rain off a roof, slow and grey.", "The dark won that round. It always waits for another.", "There's a hollow feeling after a loss, like an empty bell."],
   devout: ["We were spared. Beaten, but spared. I'll take the mercy.", "The saints don't promise victory, only that we'll endure.", "A hard lesson, and I'll pray it's a useful one."],
   sly: ["Lost the contract, kept our hides. Could be worse.", "Next time I read the small print before I sign us up.", "The other guilds will hear of it. Let them gossip."],
   cheerful: ["Well! That didn't go to plan. Next one will!", "Lost, sore, starving. Two of those soup can fix.", "Look on the bright side: we're all here to moan about it."],
   stoic: ["We lost. We'll learn.", "Pulled back in time. That was right.", "weary|Sore. It passes."],
   fierce: ["They beat us. I want my rematch before the bruises fade.", "Ugh. I hate running. Even when it's the right thing.", "Sore ribs, sore pride. Neither will stop me next time."]
  },
  ex: {
   gruff: [["They had more than we bargained for.", "They always do. Let's see that arm."], ["Came home on our feet, at least.", "Feet's what counts. Sit 'em down."]],
   dry: [["Turns out the notice undersold it a bit.", "Notices always do. It's practically a craft."], ["We'll call it a scouting trip.", "A scouting trip with bandages."]],
   grand: [["The foe proved mightier than any of us reckoned.", "Then reckon again, and return wiser."], ["We retreated with what dignity remained.", "Dignity mends. So do ribs, in time."]],
   warm: [["We couldn't hold it. I'm sorry.", "Don't you apologise. You're home. Come here."], ["The young one cried on the road back.", "So would I. Let them rest by the fire."]],
   eager: [["We got beaten. Properly.", "Then you've got something to beat back, haven't you?"], ["Can we go back as soon as we've healed?", "Heal first. Then ask the captain."]],
   nervous: [["They nearly had us. Nearly all of us.", "But they didn't. You're here. Breathe."], ["I think the place was cursed, honestly.", "Or just hard. Hard's not cursed."]],
   blunt: [["We got beat.", "Then rest and go again."], ["Lost the haul too.", "Gold comes back. You did."]],
   poetic: [["We left the place to its silence.", "It'll still be there when you're ready."], ["The road home felt twice as long.", "Roads do, when you're carrying a loss."]],
   devout: [["We lost it, but no one was lost.", "Then there's still something to be thankful for."], ["I said a word over the wounded on the road.", "They felt it, I'd wager. Rest now."]],
   sly: [["We came back lighter than we left.", "In the purse or in the pride?"], ["Someone sold that notice too cheap.", "Or you bought it too eager."]],
   cheerful: [["We got thoroughly walloped.", "Walloped and back for supper. That's something."], ["My pride's bruised worse than my shins.", "Pride heals faster. Usually."]],
   stoic: [["Beaten.", "Not broken."], ["We go again when we're mended.", "Aye. When you're mended."]],
   fierce: [["We got thrashed down there.", "And you're grinning? Of course you are."], ["I'd go back tonight if they'd let me.", "Let your face heal first, wild thing."]]
  },
  heroes: ["The squad came home beaten. Go easy on them tonight.", "Heard the captain's lot took a hiding. They'll be back."],
  house: ["Bandages and hot water for the squad, quick now."]
 },
