// Talk for the dungeon's puzzles (the talk hook's banks): what heroes say while they work one. Pure data.
// The lines are private: counts and kinds only in docs and reports.
export const KINDS = {
  'puzzle:runes': {
    say: {
      gruff: ["No handle, no hinge. Who builds a door like that?", "Runes. Always runes. Just once I'd like a latch."],
      dry: ["A door that won't be opened. Very welcoming.", "It's either a door or a very rude wall."],
      grand: ["These marks are older than any kingdom on our maps.", "Read aright, a rune is a key. Read wrong, a curse."],
      warm: ["Take your time with it, love. We're not going anywhere.", "Mind your fingers near those marks, they're warm."],
      eager: ["Look, they glow when you get close! Do it again!", "I bet there's treasure behind it. Doors like this always hide some."],
      nervous: ["Don't touch that mark. It looks like it bites.", "tense|If that's a warding, I want to be well back."],
      blunt: ["Read it or we go round. Which?", "Somebody who knows letters, get up here."],
      poetic: ["awed|The runes breathe light, like embers under ash.", "Words cut so deep the stone still remembers them."],
      devout: ["Old hands carved these. Bless them, whoever they were.", "Saints grant it's a door and not a tomb."],
      sly: ["Doors this fussy usually guard something worth the fuss.", "Learn the trick once and every door like it is ours."],
      cheerful: ["Knock knock. No? Tough crowd.", "If it opens, I'm calling it a good omen."],
      stoic: ["Patience. The marks will tell us.", "Read it slowly."],
      fierce: ["If talking won't open it, my shoulder will.", "Ha! A door with manners. Make it bow, then."]
    },
    ex: {
      gruff: [["Any luck with the scribbles?", "Getting there. Stop breathing on my neck."]],
      dry: [["Does it say anything useful?", "It says keep out. Very clearly."]],
      grand: [["Can you make out the tongue?", "An old mountain script. I've seen its cousin in books."]],
      warm: [["You've been at it a while. Need water?", "Please. And a moment's quiet, if you can spare one."]],
      eager: [["Is it a spell? Is it a password?", "It's a door. Hush and let me look."]],
      nervous: [["Is it safe to stand this close?", "Safer than standing far off and guessing."]],
      blunt: [["Can you open it or not?", "Give me a moment and I'll tell you."]],
      poetic: [["What do you think it says?", "Something about the dark keeping its own. Lovely, really."]],
      devout: [["Is there anything holy in the marks?", "No saint I know. Old, though. Very old."]],
      sly: [["Worth our trouble, you reckon?", "Nobody carves runes over an empty larder."]],
      cheerful: [["Any idea what it says?", "Welcome, wipe your feet, beware of the curse."]],
      stoic: [["Shall I?", "Nearly. Stand back."]],
      fierce: [["Shall we just break it?", "Stone this old would break your arm first. Wait."]]
    }
  },
  'puzzle:plates': {
    say: {
      gruff: ["Watch your feet. Somewhere here's the stone that works it.", "Sneaky builders. A door you open with your boots."],
      dry: ["Ah, the floor's the lock. Naturally.", "Step on the wrong one and we learn something, I'm sure."],
      grand: ["A mechanism hidden under the very flags. Ingenious.", "The ancients loved a door that answered to the foot."],
      warm: ["Everyone stay where you are while it's found, all right?", "Go gently. Test each stone before you trust it."],
      eager: ["I'll find it! Let me look, let me look!", "This one rocks a bit. Is it this one?"],
      nervous: ["tense|Every stone in here feels like a trap.", "I'm not moving until somebody says it's safe."],
      blunt: ["Tap every stone. Listen for the hollow one.", "No lock, so there's a plate. Find it."],
      poetic: ["The floor keeps a secret under its dust.", "Somewhere a stone waits to be pressed, patient as a seed."],
      devout: ["Guide our feet, saints, and keep them from the snares.", "Light steps. Old floors forgive little."],
      sly: ["Look where the dust's been scuffed. Someone's used it.", "The worn stone's the one. Folk always press the same place."],
      cheerful: ["A dance floor! Everyone step lively.", "If I find it, I want a song about it."],
      stoic: ["Slowly. Stone by stone.", "There. That one sits low."],
      fierce: ["Stamp on them all. Something will happen.", "Ha! A lock you kick. Finally a door I understand."]
    },
    ex: {
      gruff: [["Found it yet?", "If I had, you'd hear the door."]],
      dry: [["Is this the one?", "Well, nothing's killed us. Promising."]],
      grand: [["How would they have hidden it?", "Beneath a flag like any other. That's the art of it."]],
      warm: [["Are you sure about that stone?", "Sure enough. Stand back, just in case."]],
      eager: [["Can I press the next one?", "Only if you stand exactly where I tell you."]],
      nervous: [["What if it's the trap and not the door?", "Then we'll know which one not to step on."]],
      blunt: [["Where's the hollow one?", "Near the wall. Listen."]],
      poetic: [["Do you hear that?", "Hollow, under there. Like a drum left in the rain."]],
      devout: [["Shall I wait by the door?", "Yes, and keep your eyes on the ceiling."]],
      sly: [["How'd you spot it so fast?", "Old boots wore it smooth. Always look for wear."]],
      cheerful: [["Did the door just move?", "Either that or the floor's applauding."]],
      stoic: [["This one?", "Press it."]],
      fierce: [["Let me jump on it.", "Gently, you great bear. It's old."]]
    }
  },
  'puzzle:bars': {
    say: {
      gruff: ["Rusted solid. Put your back into it.", "Nothing a bit of shoving won't fix. Hopefully."],
      dry: ["It's not locked. It's just stubborn. Like some I know.", "The door has decided it lives here now."],
      grand: ["Time has wedded iron to stone. We must part them.", "Even the strongest gate yields to patience and sinew."],
      warm: ["Careful with your backs, all of you.", "Lift together, not alone. No heroics."],
      eager: ["Let me try! I've been practising lifting things.", "It moved! I swear it moved a little!"],
      nervous: ["If this rock shifts the wrong way, we're under it.", "tense|Mind the roof. The whole lot's resting on that fall."],
      blunt: ["On my word, heave.", "Bars are weak at the hinge. Hit there."],
      poetic: ["The rust has grown on it like moss on a grave.", "The door is swollen with every winter it waited through."],
      devout: ["Saints lend us strength, and the bars some mercy.", "Patience with it. Things long shut open slowly."],
      sly: ["Find the weak bar and the rest give themselves up.", "No lock means nobody thought we'd bother. Their mistake."],
      cheerful: ["Ready, heave, and try not to groan too loud.", "If it won't open, at least it makes a fine bench."],
      stoic: ["Brace. Push.", "It will give."],
      fierce: ["Out of my way. I'll tear it off its pins.", "triumphant|Ha! Iron screams like anything else."]
    },
    ex: {
      gruff: [["It's not budging.", "Then push harder and complain less."]],
      dry: [["Did you feel it give?", "I felt my shoulder give. Does that count?"]],
      grand: [["Is there no subtler way?", "Sometimes the subtle way is simply a strong arm."]],
      warm: [["Are you hurt? You went quite pale.", "Just winded. It's coming, I can feel it."]],
      eager: [["Can we pull it instead?", "Try it. Worst it does is stay shut."]],
      nervous: [["What if the rock comes down on us?", "Then we'll move the rock off us. Lift."]],
      blunt: [["Hinges or lock?", "Hinges. They're half rotted already."]],
      poetic: [["Hear it groan?", "Like an old man woken from a long sleep."]],
      devout: [["Shall we rest a moment first?", "A breath, then all together."]],
      sly: [["Any loose stones in that fall?", "That one, top left. Pull it and the rest come down."]],
      cheerful: [["Still stuck?", "Still stuck, but now it's personal."]],
      stoic: [["Again?", "Again."]],
      fierce: [["Shall I give it a kick?", "Kick it. It's earned one."]]
    }
  },
  'puzzle:seal': {
    say: {
      gruff: ["Something's scratching under that seal. I don't like it.", "Leave the dead be, if they'll let us."],
      dry: ["A seal over the dead. Never a good sign on a door.", "Sounds like they're not keen on visitors either."],
      grand: ["The ward is failing. Whoever sealed this knew what lay below.", "A binding of great age, worn thin by the centuries."],
      warm: ["Shh. Let it be done gently. They were someone once.", "Whatever's under there, they deserve their peace."],
      eager: ["Are they really moving down there? Really?", "tense|I heard it knock! From the other side!"],
      nervous: ["tense|Please let the seal hold. Please.", "If they rise, I'm not staying to be introduced."],
      blunt: ["Quiet them or be ready to fight them.", "Weapons out while it's worked. Just in case."],
      poetic: ["The dead stir like leaves under the snow.", "The seal hums, a lullaby someone sang long ago."],
      devout: ["Sleep on, all of you. The saints keep watch.", "May their rest be mended, and ours kept."],
      sly: ["Whoever sealed them in left something worth guarding.", "Quiet ones make fine neighbours. Let's keep them quiet."],
      cheerful: ["Hello down there! We're just passing. Don't get up.", "Lovely seal. Very well made. Stays shut, I hope."],
      stoic: ["Stand ready.", "Let them sleep."],
      fierce: ["If they want to rise, let them. I'll put them down again.", "Ha! The old dead stirring. They smell our blood."]
    },
    ex: {
      gruff: [["Hear that?", "Bones. Shifting. Keep your guard up."]],
      dry: [["Is it holding?", "It's holding. They're just complaining about it."]],
      grand: [["Can the ward be mended?", "Mended, perhaps. Remade, never. Not by us."]],
      warm: [["Are you all right? You're trembling.", "Cold seeps up through it. I'll be fine."]],
      eager: [["What happens if they get out?", "We find out what dead folk fight like. Hush."]],
      nervous: [["Did it crack just now?", "No. And don't say that again near it."]],
      blunt: [["Fight or quiet?", "Quiet first. Fight if it fails."]],
      poetic: [["Do you think they dream?", "Of daylight, maybe. Long ago."]],
      devout: [["Will they rest now?", "For a good while yet, saints willing."]],
      sly: [["What's buried with them?", "Not ours to take. Not today, anyway."]],
      cheerful: [["They've gone quiet.", "Good neighbours. I'll leave them a nice note."]],
      stoic: [["Done?", "Hush. Nearly."]],
      fierce: [["Let them come.", "Easy. We've enough foes awake already."]]
    }
  },
  'puzzle:levers': {
    say: {
      gruff: ["Pull them in the wrong order and something drops. Always does.", "Levers. More levers. Who designs these places?"],
      dry: ["A row of levers. One opens the door, the rest open us.", "I love a choice where most answers hurt."],
      grand: ["Gears within gears. The makers thought in clockwork.", "There's a logic to it. Find the first and the rest follow."],
      warm: ["No pulling anything until we've all looked, please.", "Take it slow. A wrong pull's no shame."],
      eager: ["Can I pull one? Just one? The middle one?", "Listen to the gears turn! Isn't that wonderful?"],
      nervous: ["tense|What if the wrong one floods the room?", "I've a feeling about that end lever. A bad feeling."],
      blunt: ["Look at the wear. The used ones go first.", "Watch the chains. They'll show what each one does."],
      poetic: ["The gears wake grumbling, like millstones after winter.", "Every lever a question, and the door the answer."],
      devout: ["Steady hands and a clear head. Saints help us.", "There's order in all things, if we look for it."],
      sly: ["The builders left marks. Builders always do.", "Trust the grease. The right ones were kept oiled."],
      cheerful: ["It's like a game. A game that might squash us.", "Pull, pull, clunk! I'm getting the hang of this."],
      stoic: ["Watch. Then pull.", "Once more. That's it."],
      fierce: ["Pull them all at once and see who wins.", "Ha! Like ringing a temple bell, only louder."]
    },
    ex: {
      gruff: [["Which one first?", "The one with the least rust. Go on."]],
      dry: [["Did that do anything?", "It made a noise. Noises are progress."]],
      grand: [["Do you see the pattern?", "The small gear turns when the great one rests. There."]],
      warm: [["Is it wrong to pull it back?", "Not at all. Better back than sorry."]],
      eager: [["What does this one do?", "Don't. Touch. Anything. Yet."]],
      nervous: [["Was that the door or the roof?", "The door. I think. Mostly."]],
      blunt: [["Next?", "Far left. Then the short one."]],
      poetic: [["Do you hear the rhythm?", "Like a heart. The door's waking."]],
      devout: [["Shall I pull?", "Wait until it stops shaking. Now."]],
      sly: [["How'd you know that one?", "Shiny handle. Somebody pulled it a lot."]],
      cheerful: [["That one clanked nicely.", "Clanking's good. Screaming would be bad."]],
      stoic: [["That one?", "Not yet."]],
      fierce: [["Too slow. Let me.", "Pull wrong and you'll wear the ceiling. Wait."]]
    }
  },
  'puzzle:statues': {
    say: {
      gruff: ["Stone men that need turning. My back's had enough.", "Heavy as sin, these. Push together."],
      dry: ["They all have to look at the door. Shy, are they?", "Turning statues. My mother warned me of this life."],
      grand: ["Sentinels, sworn to face the door before it opens.", "Mark how each gaze was meant to meet the threshold."],
      warm: ["Mind your toes under that base, dear.", "Lean on it slowly. There's no rush."],
      eager: ["This one's eyes follow you! Look!", "Turn it! Turn it! The door's shaking!"],
      nervous: ["I don't like how they're staring.", "tense|What if they turn back on their own?"],
      blunt: ["Faces to the door. All of them.", "Lever it with a bar. It'll turn easier."],
      poetic: ["Old kings in stone, turned to look on their own door.", "Their eyes are worn smooth by all the years of waiting."],
      devout: ["They watched over this place. Treat them kindly.", "Holy or not, they've stood long. Gently."],
      sly: ["Check the scratches on the floor. Shows where they sat.", "Each base is worn on the side it turns. Easy."],
      cheerful: ["Come on, handsome, look this way.", "Smile for the door, you lot!"],
      stoic: ["Turn. Hold. Next.", "It faces the door."],
      fierce: ["Ha! I've wrestled worse than stone.", "Turn, you lump, or I'll knock your head off."]
    },
    ex: {
      gruff: [["Is it straight?", "Close enough. Next one."]],
      dry: [["Does this one look at the door?", "It looks at the wall. Very thoughtfully."]],
      grand: [["Who were they, do you think?", "Wardens of some old house. Look at the crests."]],
      warm: [["Need a hand with that one?", "Please. It's heavier than it looks."]],
      eager: [["Did something click?", "It did! Quick, the next!"]],
      nervous: [["Did that one just move by itself?", "It's settling. Stone settles. Probably."]],
      blunt: [["Which way does it go?", "Its feet point at the door. Line them up."]],
      poetic: [["Look at its face.", "Sad, isn't it? As though it knew we'd come."]],
      devout: [["Should we say something to them?", "A quiet thanks would do no harm."]],
      sly: [["Any sign which way it turns?", "Scrape marks. Here. Follow them."]],
      cheerful: [["How's yours coming?", "Being difficult, but I'm winning it round."]],
      stoic: [["Last?", "Last."]],
      fierce: [["Let me shove it.", "Push it, don't topple it! We need it whole."]]
    }
  },
  'puzzle:key': {
    say: {
      gruff: ["A grate with no key. Of course there's no key.", "Somebody lost the key. Now it's our problem."],
      dry: ["Locked. The key, I'm told, is somewhere. Helpful.", "Search the whole place for a bit of iron. Lovely."],
      grand: ["The warden fled, and took the key or dropped it.", "Somewhere in these halls the key lies waiting."],
      warm: ["Let's look properly, not in a panic.", "Check under the bones too, I'm afraid."],
      eager: ["A treasure hunt! I love a treasure hunt!", "I'll check that corner, you take that one!"],
      nervous: ["What if the key's with whoever's still down here?", "I'm not reaching into that hole. You do it."],
      blunt: ["Spread out. Check every corpse and every crack.", "No key, we break the lock. Either way we're through."],
      poetic: ["A key lost in the dark, like a word forgotten.", "Somewhere it lies, rust blooming on it like a flower."],
      devout: ["Saints guide our hands to it.", "Lost things want finding. We'll have it soon."],
      sly: ["Gaolers keep keys close. Find the gaoler.", "Check belts and boots. Keys like to hide in boots."],
      cheerful: ["Has anyone checked under the doormat? No doormat? Shame.", "Found a spoon. Not a key. Lovely spoon though."],
      stoic: ["Search. Carefully.", "It's here somewhere."],
      fierce: ["Bah. Bars this thin? I'll pull them myself.", "Key or no key, that grate is coming open."]
    },
    ex: {
      gruff: [["Anything?", "Rats, rags and an old shoe."]],
      dry: [["Did you find it?", "Not unless the key is a skull. Is the key a skull?"]],
      grand: [["Where would a warden keep it?", "On a hook by his post. Look for the post."]],
      warm: [["You've cut your hand on something.", "Just a scratch. Look what it was guarding, though."]],
      eager: [["Is that it? That shiny thing?", "That's a buckle. Keep looking."]],
      nervous: [["Should we really be digging through these?", "They won't mind. Probably."]],
      blunt: [["Where've you checked?", "Everywhere west. You take east."]],
      poetic: [["What do you think it opens?", "Something somebody wanted kept shut. That's all."]],
      devout: [["Should we say a word for them?", "After. Once we've found it."]],
      sly: [["Any pockets on that one?", "Plenty. All of them empty. Somebody's been here."]],
      cheerful: [["Is it a key?", "It's a very key-shaped rock. Disappointing."]],
      stoic: [["Found it?", "Found it."]],
      fierce: [["Give me the grate.", "Patience! Somebody's still looking."]]
    }
  },
  'puzzle:flood': {
    say: {
      gruff: ["Water up to my chin. No thanks.", "There's a sluice somewhere. There always is."],
      dry: ["Lovely. A swim. Just what I hoped for.", "The way on appears to be a lake."],
      grand: ["A sluice gate: the builders mastered their waters.", "Drain it, and we walk where fish have reigned."],
      warm: ["Nobody swims in that. Too cold, too dark.", "Wait for it to drain. We'll find a fire after."],
      eager: ["Can I turn the wheel? Please?", "Listen! It's going down! It's actually going down!"],
      nervous: ["What's under the water? Something's under the water.", "tense|I saw it ripple. Nothing ripples by itself."],
      blunt: ["Find the wheel. Turn it. Wait.", "Too deep to wade. Drain it."],
      poetic: ["Black water, still as a held breath.", "The water sinks like a tide going out under the hill."],
      devout: ["Saints, let the water go, and nothing come with it.", "Patience. The water goes where it's let."],
      sly: ["Wait till it's down. Folk drop things in water.", "Mind the mud when it drains. There's treasure in mud."],
      cheerful: ["Does anyone have a boat? A very small boat?", "Swimming lessons, anyone? No? Wheel it is."],
      stoic: ["Find the sluice.", "It drains. Wait."],
      fierce: ["Bah, I'd swim it. The cold's good for you.", "Ha! Smell that mud. Something old lived in there."]
    },
    ex: {
      gruff: [["Is it moving?", "Wheel's seized. Give it a heave."]],
      dry: [["How deep, would you say?", "Somewhere between wet and drowned."]],
      grand: [["Is there a sluice?", "There, behind the arch. A fine old piece of work."]],
      warm: [["You're soaked to the knees.", "It'll dry. The wheel was worth it."]],
      eager: [["Look how fast it's going!", "Mind the edge, it's slippery!"]],
      nervous: [["Did something just touch my leg?", "Weed. It's just weed. Move."]],
      blunt: [["Is it down enough?", "Waist-high. Good enough."]],
      poetic: [["Look at the old waterline on the walls.", "Like rings in a tree. It's been rising for ages."]],
      devout: [["Will it hold, once it's drained?", "It's held this long. Trust the old stone."]],
      sly: [["Anything glinting in the mud?", "A ring, maybe. Or a bottle top. Let's see."]],
      cheerful: [["We'll be paddling in no time.", "Paddling, yes. Swimming, absolutely not."]],
      stoic: [["Down?", "Down. Go."]],
      fierce: [["I could wade it now.", "You could. But you'd smell of it for days."]]
    }
  },
  'puzzle:bridge': {
    say: {
      gruff: ["One at a time. And don't look down.", "That bridge has seen better centuries."],
      dry: ["Rotten planks over nothing. My favourite.", "If it holds, it holds. If not, short trip."],
      grand: ["A span from an age that trusted rope and faith.", "Below us, the dark goes down past knowing."],
      warm: ["Slowly, dear. I'm watching every step.", "Hold the rope, not the planks. That's it."],
      eager: ["Can I go first? I'm the lightest!", "Look how far down it goes! You can't see the bottom!"],
      nervous: ["tense|I heard it creak. Did everyone hear it creak?", "I'll go last. Or never. Never's fine."],
      blunt: ["Spread your weight. Keep moving.", "Test each plank before you trust it."],
      poetic: ["The bridge sways like a reed over the deep.", "The wind sings up from the chasm, low and lonely."],
      devout: ["Saints carry us over, step by step.", "Keep your eyes on the far side and your heart steady."],
      sly: ["Lightest first. Then we know what it'll take.", "Leave the packs till last. No sense losing the lot."],
      cheerful: ["Think of it as a very long, wobbly floor.", "Nearly there! Well, nearly halfway."],
      stoic: ["Step. Breathe. Step.", "Don't stop in the middle."],
      fierce: ["Ha! The deep wants us. It'll have to ask nicely.", "Come on, plank, hold for a northerner."]
    },
    ex: {
      gruff: [["Still in one piece?", "So far. Get across."]],
      dry: [["How was it?", "Thrilling. I'll never do it again."]],
      grand: [["How old do you think it is?", "Older than the ropes have any right to be."]],
      warm: [["You made it. Are your hands shaking?", "Only a little. Is the next one coming?"]],
      eager: [["Can I bounce on it?", "If you bounce on it, I'll throw you off it."]],
      nervous: [["Did that plank just crack?", "It's fine. Just don't step on that one."]],
      blunt: [["Who's next?", "Lightest. Go."]],
      poetic: [["What's down there, do you think?", "Nothing but dark and the sound of water, far off."]],
      devout: [["Will it bear the last of us?", "It's borne the rest. Have faith."]],
      sly: [["Packs over first?", "No. Us first. Packs can't swear at the planks."]],
      cheerful: [["How's the view?", "Breathtaking. Truly. I can't breathe."]],
      stoic: [["Your turn.", "Going."]],
      fierce: [["Shall I run it?", "Walk it, you mad thing. Walk."]]
    }
  },
  'puzzle:riddle': {
    say: {
      gruff: ["A door that talks. Wonderful. Just what we needed.", "Riddles. I hated them as a lad."],
      dry: ["It wants a riddle answered. It could just ask nicely.", "A face that only speaks in riddles. I've known people like that."],
      grand: ["An old test, older than any king's riddle-game.", "Answer rightly, and the stone will bow."],
      warm: ["Think on it together. No need to rush.", "Don't fret if the answer's slow coming."],
      eager: ["I love riddles! Is it fire? It's always fire.", "Ooh, ask it again, I wasn't listening."],
      nervous: ["What if the wrong answer bites?", "Its mouth just moved. Its stone mouth just moved."],
      blunt: ["Say it again. Slowly.", "Think it through, then answer once."],
      poetic: ["The stone face waits, its question hanging in the dark.", "A riddle is a door inside a door."],
      devout: ["Wisdom's a gift. Let it be given us now.", "Quietly, all of you. Let the answer come."],
      sly: ["These riddles are always older than they sound.", "Every riddle has a trick. Find the trick."],
      cheerful: ["What's grey, carved and annoying? This door.", "I'd answer, but I'd rather watch you sweat."],
      stoic: ["Think.", "There's no hurry. It waits."],
      fierce: ["I'd sooner fight it than talk to it.", "Riddles! My grandmother told these by the fire. Let me think."]
    },
    ex: {
      gruff: [["Got it yet?", "Nearly. Stop asking."]],
      dry: [["What did it say?", "Something about a river. It was very pleased with itself."]],
      grand: [["Have you heard this one before?", "A form of it, in an old book of the north."]],
      warm: [["Do you need us quiet?", "A little. Thank you."]],
      eager: [["Is the answer a mountain? I think it's a mountain.", "Hold that thought. Let's be sure first."]],
      nervous: [["What if we get it wrong?", "Then it frowns at us and we think harder."]],
      blunt: [["Your answer?", "Give me a breath. I want it right."]],
      poetic: [["Do you think it gets lonely, asking?", "Asking and asking, and no one to answer."]],
      devout: [["Shall we answer together?", "Better one voice, a sure one."]],
      sly: [["Is there a trick in the words?", "There always is. Listen to the last line."]],
      cheerful: [["What's the answer?", "If I knew, I'd be insufferable."]],
      stoic: [["Sure?", "Sure."]],
      fierce: [["Shall I hit it?", "Hit a riddle? Sit down and think."]]
    }
  },
  'puzzle:cairns': {
    say: {
      gruff: ["Can't see a hand in front of me.", "Find the next cairn or we're walking off a cliff."],
      dry: ["The way is clearly marked. In theory.", "Ah, cloud. Mountains love a joke."],
      grand: ["Cairns raised by shepherds before the first kings.", "Each stone a word in an old road's sentence."],
      warm: ["Stay close. Hold someone's cloak if you need to.", "Shout out every few steps. I want to hear you."],
      eager: ["There's one! There! No, that's a sheep.", "I'll go ahead and look. Just a little way."],
      nervous: ["tense|We could be walking in circles. We could be.", "I swear that rock's the same one we passed."],
      blunt: ["Keep the wind on one cheek and keep walking.", "Stop here till we see the next one."],
      poetic: ["Grey on grey, and somewhere a stone pointing home.", "The cloud swallows the fell, and the cairns are its last words."],
      devout: ["Saints keep the cliffs to our left and our feet on the path.", "Whoever raised these stones, bless their care."],
      sly: ["Lichen on the old ones. New ones are lies.", "Somebody's built false cairns. I'd bet my purse on it."],
      cheerful: ["Lovely view, isn't it? I assume.", "If we get lost, at least we'll be lost together."],
      stoic: ["Wait. It will thin.", "Next stone. Go."],
      fierce: ["Ha! Cloud like home. Walk on.", "Mountains don't scare me. Only the fools in them."]
    },
    ex: {
      gruff: [["See anything?", "Fog. And more fog."]],
      dry: [["Is that a cairn?", "It's either a cairn or a very still bear."]],
      grand: [["How old are they?", "Older than the roads below, I'd wager."]],
      warm: [["Is everyone here?", "All here. Keep talking, so we know."]],
      eager: [["Can I call out for the next one?", "The cairn won't answer. But go on."]],
      nervous: [["Did we pass this stone already?", "No. That one had moss. Keep going."]],
      blunt: [["Which way?", "Uphill and into the wind."]],
      poetic: [["Listen. Can you hear the valley?", "A bell, way down. Somebody's home."]],
      devout: [["Should we wait for it to lift?", "A little. Then onward, with care."]],
      sly: [["Why the second line of cairns?", "Wreckers. Follow the old stones."]],
      cheerful: [["Do you know where we are?", "Absolutely. Somewhere in a cloud."]],
      stoic: [["Onward?", "Onward."]],
      fierce: [["Shall we just walk?", "Walk, but slowly. The edge doesn't care how brave you are."]]
    }
  },
  'puzzle:snowbridge': {
    say: {
      gruff: ["Snow over a crack. Lovely. One at a time.", "Step soft. That lip's older than any of us."],
      dry: ["We're crossing on frozen hope. Fine.", "It held a fox, probably. We're heavier than a fox."],
      grand: ["A bridge of old snow, built by no hand but winter's.", "Below lies the glacier's throat, blue and endless."],
      warm: ["Breathe, love. Light feet. I'm right behind you.", "Lie flat if you must. Nobody will laugh."],
      eager: ["It's like walking on a cloud!", "I'll go! I'm light, I'm quick, I'm going!"],
      nervous: ["tense|It cracked. I heard it crack.", "Can we not? Can we find another way? Please?"],
      blunt: ["Spread out. Rope up. Go.", "Test it with a pole first."],
      poetic: ["The crevasse breathes cold, blue as old glass.", "Snow sighs underfoot, a sound like settling birds."],
      devout: ["Winter's mercy, hold us a little longer.", "Saints give the snow a firm heart today."],
      sly: ["Watch where the wind's packed it. That's the strong bit.", "Packs across last. Gear's harder to replace than nerves."],
      cheerful: ["If it breaks, I'm blaming the cook.", "Nice and gentle. Pretend we're all very small."],
      stoic: ["Soft steps.", "Don't stop."],
      fierce: ["Ha! My people cross these for sport.", "Look down at the blue! Beautiful, and it wants us."]
    },
    ex: {
      gruff: [["Holding?", "For now. Hurry."]],
      dry: [["Is it solid?", "It's snow. Solid is hopeful."]],
      grand: [["How deep, do you think?", "Deep enough that the ice there has never seen light."]],
      warm: [["Are you across? Are you safe?", "Across, and shaking. Who's next?"]],
      eager: [["Can I go back and do it again?", "Absolutely not."]],
      nervous: [["What was that sound?", "The snow settling. Keep moving."]],
      blunt: [["Rope tight?", "Tight. Go."]],
      poetic: [["Did you see the blue down there?", "Like the bottom of the sky."]],
      devout: [["Is everyone over?", "All over, saints be thanked."]],
      sly: [["Where's it strongest?", "Where the wind pressed it. Left of the dip."]],
      cheerful: [["Well, that was fun?", "Cold, quick, and my heart's still back there."]],
      stoic: [["Next.", "Crossing."]],
      fierce: [["Let me jump it.", "Jump that and you'll meet the bottom. Walk."]]
    }
  },
  'puzzle:lampscript': {
    say: {
      gruff: ["Lamps for letters. Strange folk, these old kings.", "Light the wrong one and we're here all night."],
      dry: ["A door you read by lighting it. Of course.", "Fussy, the Mattock Kings. Even their doors are fussy."],
      grand: ["The Mattock Kings wrote in flame. Behold their hand.", "Each niche a letter, each row a line of an oath."],
      warm: ["Careful with the oil, it's dripping.", "Mind your sleeve near the flames."],
      eager: ["Look how they glow when they're lit! Can I do one?", "It's spelling something! I can almost read it!"],
      nervous: ["What happens if we light it wrong? Does it burn?", "tense|The oil's old. It could flare. Please be careful."],
      blunt: ["Read the rows first. Then light.", "Which row next? Don't guess."],
      poetic: ["The little lamps bloom one by one, like stars at dusk.", "Words of fire on a door of stone. Beautiful."],
      devout: ["Whatever oath they wrote here, may we honour it.", "There's reverence in it. Light gently."],
      sly: ["Kings who lock doors with lamps have things worth locking.", "Look at the soot. The old order left its marks."],
      cheerful: ["Best-lit door I've ever met.", "A door with candles. All it needs is a cake."],
      stoic: ["Read. Then light.", "Next niche."],
      fierce: ["Fire and stone. I like these kings.", "Ha! Light it all and let it roar."]
    },
    ex: {
      gruff: [["Which one now?", "Middle row, by the crack."]],
      dry: [["Is it saying anything?", "It's saying we're slow."]],
      grand: [["Can you read the Mattock hand?", "Slowly. It's an old royal script."]],
      warm: [["Are your hands steady enough?", "Steady enough. Hold the oil for me."]],
      eager: [["Is it working?", "Look, the next row's warming!"]],
      nervous: [["Did that lamp just go out?", "It flickered. It's still lit. Breathe."]],
      blunt: [["Next row?", "The top. Left to right."]],
      poetic: [["What do you suppose it says?", "Something proud, written by someone long dust."]],
      devout: [["Is it a prayer?", "An oath, I think. Close enough."]],
      sly: [["Where's the soot heaviest?", "Low row. That's where they always started."]],
      cheerful: [["Do we sing when it's done?", "Only if it opens."]],
      stoic: [["Now this?", "Light it."]],
      fierce: [["More fire?", "Less fire. More reading."]]
    }
  },
  'puzzle:relight': {
    say: {
      gruff: ["Dark as a pit in here. Get those lamps lit.", "Wrong order and nothing. Right order, we'll see."],
      dry: ["The hall's asleep. Let's wake it rudely.", "Somebody forgot to pay the lamp-keeper."],
      grand: ["A great hall, dark for ages, about to remember itself.", "Light it as its builders did, and it will wake."],
      warm: ["Stay together in the dark, all of you.", "There, that's better already. Can you see?"],
      eager: ["It's waking up! The whole hall's waking up!", "Look at the ceiling now it's lit! Look at it!"],
      nervous: ["tense|What wakes when the hall wakes? Has anyone asked?", "I don't like the shadows moving with the flames."],
      blunt: ["Big lamps first, then the small.", "Not that one yet."],
      poetic: ["The dark draws back like a curtain off a stage.", "The light climbs the pillars like ivy."],
      devout: ["Light in dark places. That's always a blessing.", "awed|Look at it. Like a chapel at dawn."],
      sly: ["When the light's up, look at the walls. Folk hide things high.", "Watch where the doors open. That's where they kept the good stuff."],
      cheerful: ["Now this is a proper welcome.", "Somebody fetch the musicians, we've got a hall."],
      stoic: ["Steady hands.", "Next lamp."],
      fierce: ["Ha! Light it all, let the old hall roar!", "triumphant|There. It knows we're here now."]
    },
    ex: {
      gruff: [["Which lamp?", "The one by the throne. Then the doors."]],
      dry: [["Any change?", "The dark's slightly less dark. Victory."]],
      grand: [["Was it truly this grand once?", "Grander. Imagine it full of voices."]],
      warm: [["Mind the oil on the steps.", "Thank you. I nearly went over."]],
      eager: [["Can I light the big one?", "Only if you don't set yourself alight."]],
      nervous: [["Did something move up in the rafters?", "Bats. Only bats. Light the next one."]],
      blunt: [["Order?", "Great lamps, then side lamps. Go."]],
      poetic: [["Do you hear it?", "Like the hall's breathing again."]],
      devout: [["Should we give thanks?", "Quietly, once we're through."]],
      sly: [["See that alcove up there?", "Lit up nicely. Remember where it is."]],
      cheerful: [["How do I look in this light?", "Heroic. Slightly singed."]],
      stoic: [["Not yet?", "Not yet. Now."]],
      fierce: [["Light them all!", "In order, wild thing, or nothing wakes."]]
    }
  },
  'puzzle:lightwell': {
    say: {
      gruff: ["Daylight down here. Feels wrong.", "Gears again. Turn it slow."],
      dry: ["We're turning sunbeams. As one does.", "Lovely. A door that needs good weather."],
      grand: ["The builders bent the very sun to their purpose.", "When the light falls true on the mark, the way will open."],
      warm: ["Look at that. Real sunlight. Feel it on your face.", "Turn gently, you'll strain something."],
      eager: ["Is that the sky? That's the sky! Up there!", "Move it a bit more! The light's nearly on it!"],
      nervous: ["What if it clouds over halfway?", "Those shutters look heavy. Mind your heads."],
      blunt: ["Open the far shaft. Then this one.", "Watch where the light lands, not the shutter."],
      poetic: ["A blade of daylight in the deep, gold and dusty.", "The shaft brims with light like a well with water."],
      devout: ["awed|Light from above. Saints, that's lovely.", "There's grace in a place built to catch the sun."],
      sly: ["Lock it with the sky and nobody gets in at night. Clever.", "Watch the dust in the beam. Shows the angle."],
      cheerful: ["Finally, some weather I like.", "Lovely day for it! Down a hole."],
      stoic: ["Turn it slowly.", "There. On the mark."],
      fierce: ["Ha! Sun under the mountain. Good omen.", "Open them all! Let the light in!"]
    },
    ex: {
      gruff: [["Is it on the mark?", "Not yet. More on the left gear."]],
      dry: [["Any closer?", "Closer to noon, certainly."]],
      grand: [["Do you see the carving it must touch?", "The sun-mark, there, above the lintel."]],
      warm: [["You're squinting. Is it bright?", "Bright and warm. I'd forgotten warm."]],
      eager: [["It's touching it! Isn't it touching it?", "Nearly! Hold it there!"]],
      nervous: [["Did the shutter slip?", "No, it's caught. Just let go slowly."]],
      blunt: [["Which shutter?", "The far one. Half open."]],
      poetic: [["Look at the dust dance.", "Like the air's full of tiny suns."]],
      devout: [["Is the door blessed, do you think?", "Built to love the light. That's close enough."]],
      sly: [["Why build it this way?", "So only daylight folk could pass. Clever."]],
      cheerful: [["Can we stay a while in the sun?", "A breath or two. Then back to the dark."]],
      stoic: [["Hold?", "Hold."]],
      fierce: [["Let me turn it.", "Gently! It's older than your granny's granny."]]
    }
  },
  'puzzle:cagelift': {
    say: {
      gruff: ["I don't like this shaft. Never liked shafts.", "Balance it right or we drop like a stone."],
      dry: ["An iron cage dangling over nothing. Cosy.", "Counterweights. Because falling is so unfashionable."],
      grand: ["The miners' great engine, still faithful after ages.", "Weight against weight, and the cage rides between."],
      warm: ["Hold on to the bars, everyone. Tightly.", "There, it's settling. We're all right."],
      eager: ["We get to ride it? Really ride it?", "Faster! Can it go faster?"],
      nervous: ["tense|It's swinging. Why is it swinging?", "Brake on! Brake on, please!"],
      blunt: ["More weight on our side. Now.", "Ease off the brake. Slowly."],
      poetic: ["The cage sinks through the dark like a lantern into a well.", "Chains singing as they pay out into the deep."],
      devout: ["Saints keep the chains whole and the brake true.", "Steady now. Faith and good iron."],
      sly: ["Check the chain before you check the view.", "If it's this well kept, someone still uses it. Remember that."],
      cheerful: ["Going down! Mind the doors. There are no doors.", "Best ride I've had in ages."],
      stoic: ["Brake. Ease. Brake.", "Hold the bars."],
      fierce: ["Ha! Drop us, then! See if I care!", "Let go of the brake. I want to feel it fall."]
    },
    ex: {
      gruff: [["Is it balanced?", "Near enough. Get in."]],
      dry: [["How far down does it go?", "All the way, I'd imagine."]],
      grand: [["Who built such a thing?", "The old miners. Their engines outlive their names."]],
      warm: [["Are you holding on?", "With both hands and both feet."]],
      eager: [["Can I work the brake?", "You can watch me work the brake."]],
      nervous: [["Is that chain meant to make that sound?", "Chains talk. It's when they go quiet you worry."]],
      blunt: [["More weight?", "A sack's worth. Go."]],
      poetic: [["Look up. You can see the light shrinking.", "Like a coin at the bottom of a pond."]],
      devout: [["Are we nearly down?", "Nearly. Keep still."]],
      sly: [["Fresh grease on those wheels.", "Then somebody's been here lately. Eyes open."]],
      cheerful: [["Do we tip the driver?", "We'd tip the cage. Don't."]],
      stoic: [["Stop?", "Stop."]],
      fierce: [["Shall I shake it?", "Shake it and I'll throw you down the shaft myself."]]
    }
  },
  'puzzle:singing': {
    say: {
      gruff: ["Rocks that sing. Now I've heard everything.", "Strike it soft. We don't want the whole hill listening."],
      dry: ["The stones want a song back. I sing like a gate.", "A choir of rocks. And I left my ear for music at home."],
      grand: ["Stones tuned by hands that knew the hill's own voice.", "Each stone a note in a song older than any tongue."],
      warm: ["Softly, love. Like humming to a babe.", "Listen with your whole self. It's lovely."],
      eager: ["Hit that one again! I want to hear it!", "I can hum it! Listen, I can hum it!"],
      nervous: ["What if we sing it wrong and they shriek?", "tense|My teeth are humming. Is that normal?"],
      blunt: ["Listen first. Then sing it back. Exactly.", "Don't strike it hard."],
      poetic: ["The stones ring like bells under water.", "awed|A song older than words, and it's asking us to answer."],
      devout: ["There's holiness in this. I'd swear it.", "Sing it gently. They've waited long."],
      sly: ["Listen for the stone that's out of tune. That's the trick.", "Folk who guard with songs don't expect thieves to carry a tune."],
      cheerful: ["Finally, an audience that won't leave.", "Everybody, after me! Badly!"],
      stoic: ["Listen.", "Again. Softer."],
      fierce: ["My mother sang like this at the shore. I know it.", "Ha! The stones have a voice. Let them hear mine."]
    },
    ex: {
      gruff: [["Got the tune?", "Got most of it. Don't hum over me."]],
      dry: [["How did that sound?", "Like a cat in a well. They liked it, apparently."]],
      grand: [["Do you know the mode?", "A very old mode. It falls away at the end."]],
      warm: [["Do you want to rest your voice?", "In a moment. It's nearly there."]],
      eager: [["Can I sing too?", "Only the low part. Softly."]],
      nervous: [["Is that the briars moving?", "They're parting. It worked. Breathe."]],
      blunt: [["Once more?", "Once more, slower."]],
      poetic: [["Did you feel it in your chest?", "Like the hill was singing through us."]],
      devout: [["Was that a hymn, do you think?", "Older than hymns. But kin to them."]],
      sly: [["Which stone's cracked?", "The end one. Sing the half it's lost."]],
      cheerful: [["Encore?", "Let's not push our luck."]],
      stoic: [["Right?", "Right."]],
      fierce: [["Shall I shout it?", "Sing it, don't bellow it. They're stones, not trolls."]]
    }
  },
  'puzzle:roots': {
    say: {
      gruff: ["Rotten roots. Smells like a grave.", "Oldest first, they say. How do you tell a root's age?"],
      dry: ["The forest has a sickness and we're the physicians.", "Cleaning roots. I knew this life would be glamorous."],
      grand: ["The oldest root feeds the rot of all the rest.", "Cleanse the eldest and the young will follow."],
      warm: ["Poor things. It's like nursing a sick tree.", "Gently. They're hurting too, in their way."],
      eager: ["They're moving! The roots are moving!", "That one's the oldest, isn't it? The black one?"],
      nervous: ["tense|They twitched. I swear they twitched.", "Don't get too close, they lash out."],
      blunt: ["Black bark first. Leave the living ones.", "Clean water and work from the thick end."],
      poetic: ["Rot weeps from the roots like dark tears.", "The earth is sick here. Listen to it groan."],
      devout: ["Let it be made clean, root and branch.", "Blessed earth, take back what's yours."],
      sly: ["Thickest bark's the oldest. Start there and save time.", "Leave the living ones be. No sense angering the wood."],
      cheerful: ["Lovely smell. Like a bog in high summer.", "Root doctor, at your service."],
      stoic: ["Oldest first.", "Clean it. Next."],
      fierce: ["I'd rip them out, but they'd only grow back angrier.", "Ha! The forest fights back. Good. So do we."]
    },
    ex: {
      gruff: [["Is that the oldest?", "Thickest, blackest. Must be."]],
      dry: [["How's it smell over there?", "About as good as it looks."]],
      grand: [["Why the oldest first?", "It feeds the others. Cut the root of the rot."]],
      warm: [["That one spat on you. Are you hurt?", "Just stung. Wipe it off for me?"]],
      eager: [["Can I do the young ones?", "When the old ones let go. Not before."]],
      nervous: [["Is it alive? Truly alive?", "As alive as any tree. Keep back from it."]],
      blunt: [["Which next?", "The grey one by the hinge."]],
      poetic: [["Do you hear the earth sigh?", "Like it's been holding its breath for years."]],
      devout: [["Is it cleaner now?", "Cleaner. The soil smells sweeter already."]],
      sly: [["Leave that one?", "That's living. Leave it, and it'll leave us."]],
      cheerful: [["They're letting go!", "Told you they liked us."]],
      stoic: [["This?", "That. Then that."]],
      fierce: [["Shall I tear it?", "Tear it and it'll whip you. Clean it."]]
    }
  },
  'puzzle:bellwheel': {
    say: {
      gruff: ["Frozen solid. Typical north.", "Free the wheel, ring the bell, go home. In that order."],
      dry: ["A bell that won't ring. Very peaceful, at least.", "We've come all this way to thaw a bell."],
      grand: ["A bell to wake the gate, frozen in its own silence.", "The bell-wheel of the old wardens, bound in rime."],
      warm: ["Breathe on your hands, you'll lose your fingers.", "Careful, ice falls when it's freed."],
      eager: ["When it rings, will it be loud? It'll be loud!", "I can hear it creak! It's coming free!"],
      nervous: ["Not too loud, please. Something might hear.", "tense|If the ice cracks off it, mind your heads."],
      blunt: ["Chip the ice off the axle first.", "Heat the hub, not the bell."],
      poetic: ["The bell waits under its ice, a song held in winter.", "Rime on the bronze like lace on a bride."],
      devout: ["Let it ring true, and the gate hear it.", "A bell to call the way open. There's grace in that."],
      sly: ["Free the hub and the wheel does the work.", "Ice cracks at the joints. Start there."],
      cheerful: ["Ding dong, open up! Any moment now.", "If it doesn't ring, I'll hum the note myself."],
      stoic: ["Patience. It will turn.", "Free the axle."],
      fierce: ["Ha! I'll swing on it till it rings!", "Bronze and ice. Let's see which breaks first."]
    },
    ex: {
      gruff: [["Moving yet?", "Creaking. That's a start."]],
      dry: [["Will it ring?", "Eventually. Probably in spring."]],
      grand: [["What gate does it call?", "The great one ahead. It listens for this bell alone."]],
      warm: [["Your fingers are blue.", "They'll thaw. Nearly got it."]],
      eager: [["Can I ring it?", "Wait till it turns. Then pull with your whole weight."]],
      nervous: [["Will the noise bring anything?", "It'll bring the gate open. That's the idea."]],
      blunt: [["Hub free?", "Free. Pull."]],
      poetic: [["Listen. The ice is singing as it melts.", "Like the bell's humming before it wakes."]],
      devout: [["Is the bell blessed?", "Rung for holy hours, once. Long ago."]],
      sly: [["Where's the ice weakest?", "Round the pins. Always the pins."]],
      cheerful: [["It moved!", "It moved! Somebody tell the gate!"]],
      stoic: [["Pull?", "Pull."]],
      fierce: [["Let me hang on it.", "Hang on it and you'll ring with it. Fine, go on."]]
    }
  },
  'puzzle:icecross': {
    say: {
      gruff: ["Blue ice holds. White ice lies. Watch your feet.", "Listen to it. Ice talks before it breaks."],
      dry: ["Walking on a lake. Very saintly of us.", "The ice is thin in places. Which places is the fun part."],
      grand: ["Read the ice as the old fishermen did, by eye and ear.", "A glacier's heart lies under us, clear as a jewel."],
      warm: ["Keep apart, dears. Not too close together.", "Slide your feet. Don't stamp."],
      eager: ["Look, you can see fish under it! Real fish!", "It's like glass! It's so clear!"],
      nervous: ["tense|It boomed. Did you hear it boom?", "Grey ice. Grey ice is bad, isn't it? Is it bad?"],
      blunt: ["Blue's good. Grey, go round.", "Spread out and keep going."],
      poetic: ["The ice sings under us, long and low.", "We walk on frozen sky, the deep blue underfoot."],
      devout: ["Saints hold the ice firm beneath us.", "Every step a small faith."],
      sly: ["Follow the old tracks. Somebody crossed and lived.", "Snow on top hides the cracks. Brush it off first."],
      cheerful: ["Anyone fancy a slide? No? Spoilsports.", "Nearly across, and I've only screamed a little."],
      stoic: ["Listen. Then step.", "Blue ice. Go."],
      fierce: ["Ha! I grew up on lakes like this.", "The ice groans? Let it. I've a louder voice."]
    },
    ex: {
      gruff: [["Safe?", "Blue under the snow. Go."]],
      dry: [["What colour's that bit?", "Grey. As in grave."]],
      grand: [["How deep, beneath the ice?", "Deep enough that the cold has never left it."]],
      warm: [["Are you sliding? Take my hand.", "Thank you. My boots have no grip at all."]],
      eager: [["Can I slide the last bit?", "Slide, and if it cracks, it's your own fault."]],
      nervous: [["That sound. Was that a crack?", "The ice settling. It does that. Keep moving."]],
      blunt: [["Which way round?", "Left, past the dark patch."]],
      poetic: [["Look down. Can you see the stones on the bottom?", "Like jewels in a frozen hand."]],
      devout: [["Are we all over?", "All over, and every foot dry."]],
      sly: [["Whose tracks are those?", "Someone who knew the ice. Follow them."]],
      cheerful: [["How do you walk on this?", "Gracefully. Watch. Oops."]],
      stoic: [["Across.", "Good."]],
      fierce: [["Shall we run it?", "Run on grey ice and you'll swim. Walk."]]
    }
  }
};

export const FAMS = {
  'puzzle': {
    say: {
      gruff: ["Another clever trick by some long-dead clever fool.", "Work it out quick. I hate standing about down here.", "weary|Fine. We'll do it the hard way. As usual."],
      dry: ["Ah, the builders set us a lesson.", "Nothing says welcome like a puzzle in the dark.", "It's either clever or broken. Let's hope clever."],
      grand: ["Every lock is a mind speaking across the ages.", "Patience, friends. The makers meant this to be solved.", "Such craft, set down in the dark for so few eyes."],
      warm: ["Take your time with it. We're all here.", "Don't let it fluster you. It's only stone.", "Somebody fetch them some water while they think."],
      eager: ["I love this bit! Let me help!", "Is it open yet? Is it nearly open?", "lively|Oh, that was clever! Who made this?"],
      nervous: ["Is it a trap? It feels like a trap.", "I'll just stand over here. Out of the way.", "tense|Please don't let it be the kind that bites."],
      blunt: ["Look before you touch anything.", "Work it or go round. Decide.", "Tell me what you need and I'll fetch it."],
      poetic: ["Old secrets, waiting for the right hands.", "The dark keeps its doors like a miser keeps coins.", "There's a quiet in here, like the place is thinking."],
      devout: ["Saints, give us clear eyes and steady hands.", "Someone made this with care. That deserves respect.", "Patience is its own blessing down here."],
      sly: ["Where there's a lock, there's something worth locking.", "Every trick has a weak spot. Look for the wear.", "Folk only build this careful when it matters."],
      cheerful: ["Puzzle time! My favourite kind of time.", "If it gets us, at least it was clever about it.", "Look at us, thinking. Mother would be proud."],
      stoic: ["Slowly. It will give.", "Look first.", "Done. Move on."],
      fierce: ["Bah. Puzzles. Give me a thing I can hit.", "Ha! Clever stone. Cleverer us.", "Get on with it. My feet are going cold."]
    },
    ex: {
      gruff: [["How long's this going to take?", "Long as it takes. Sit down."], ["Did that help?", "Didn't hurt. Keep at it."]],
      dry: [["Do you know what you're doing?", "Broadly. In the general direction."], ["Was that supposed to happen?", "Let's say yes and move on."]],
      grand: [["Have you seen its like before?", "In old drawings. Never with my own eyes."], ["Is there a pattern?", "There always is. The makers loved order."]],
      warm: [["Need a hand?", "Just keep the light steady for me."], ["You look tired.", "Nearly done. Then we'll rest."]],
      eager: [["Can I try next?", "Watch me first. Then maybe."], ["Did it work? Did it work?", "Give it a moment and see."]],
      nervous: [["Is it safe yet?", "Safer than it was. Stay back."], ["What was that noise?", "The workings. A good noise, I hope."]],
      blunt: [["What do you need?", "Light, quiet, and a bit of time."], ["Done yet?", "Nearly. Watch the door."]],
      poetic: [["What are you thinking?", "That someone stood here once, just like us."], ["Does it feel old to you?", "Old as the hill around it."]],
      devout: [["Is this holy ground?", "Hard to say. Tread as if it is."], ["Will it let us through?", "With patience, and a little grace."]],
      sly: [["Anything we can take from this?", "Know-how. The next one comes cheaper."], ["What's behind it, you reckon?", "Something somebody didn't want us to have."]],
      cheerful: [["Any progress?", "Lots! None of it useful, but lots!"], ["Are we there yet?", "We're here. That's a start."]],
      stoic: [["Ready?", "Ready."], ["Through?", "Through."]],
      fierce: [["Can we break it?", "Not this one. Think instead."], ["Is it open?", "Open. Finally. Let's go."]]
    }
  }
};
