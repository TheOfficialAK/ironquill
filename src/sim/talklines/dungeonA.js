/* Talk lines for the dungeon (floor auras, conditions, happenings, twists, mythic masters, boss mechanics). Data only; the lines are private. */
export const KINDS = {
 "aura:fire": {
  "say": {
   "gruff": [
    "Hot as a smithy's floor round that one. Keep off it.",
    "tense|Burning beast. Hit and step back, don't stand and cook."
   ],
   "dry": [
    "Lovely. It comes with its own bonfire.",
    "I'd stand closer, but I'm fond of my eyebrows."
   ],
   "grand": [
    "Behold, a thing clad in living flame, as the old bestiaries warned.",
    "tense|Mind the fire about it! None should linger in that blaze."
   ],
   "warm": [
    "Don't you dare stand in those flames, any of you.",
    "Your sleeve's singed, love. Step out of its heat a moment."
   ],
   "eager": [
    "It's on fire and still coming! Look at it!",
    "Quick in, quick out, and don't let the flames catch you!"
   ],
   "nervous": [
    "tense|It's burning and it doesn't even mind. Why doesn't it mind?",
    "I can feel the heat from here. I'm staying here."
   ],
   "blunt": [
    "Fire round it. Strike and get clear.",
    "Don't fight it toe to toe. You'll burn."
   ],
   "poetic": [
    "It wears the flame like a mantle of red silk.",
    "awed|Sparks drift off it like a hearth's last breath."
   ],
   "devout": [
    "Saints keep us from that fire, and keep us quick.",
    "There's no holy flame in that. Only hunger."
   ],
   "sly": [
    "Burning thing, burning purse. Wonder what it guards.",
    "Let someone else stand in the heat. I'll take the gaps."
   ],
   "cheerful": [
    "Well, nobody'll be cold tonight!",
    "Toasty! Bit too toasty. Back up, back up."
   ],
   "stoic": [
    "Fire. Mind your footing.",
    "Strike. Step away. Again."
   ],
   "fierce": [
    "lively|Ha! It burns! So do I, beast. Come on!",
    "Let it blaze. I've been warmer by a northern hearth."
   ]
  },
  "ex": {
   "gruff": [
    [
     "That thing's smoking like a damp chimney.",
     "Then don't get close enough to cough."
    ]
   ],
   "dry": [
    [
     "It's on fire.",
     "Yes, I'd noticed. The smell gave it away."
    ]
   ],
   "grand": [
    [
     "Flame wreathes it like a crown.",
     "Then let us be the ones to snuff the crown."
    ]
   ],
   "warm": [
    [
     "I'm too close to it, aren't I?",
     "You are. Back you come, out of the heat."
    ]
   ],
   "eager": [
    [
     "Can we put it out?",
     "We can put it down. That'll do."
    ]
   ],
   "nervous": [
    [
     "What if the fire spreads to us?",
     "Then don't stand by it. Simple as that."
    ]
   ],
   "blunt": [
    [
     "Hit it from the side and move.",
     "Moving. Still hot."
    ]
   ],
   "poetic": [
    [
     "Even its breath glows.",
     "And it'll scorch us if we drink it in."
    ]
   ],
   "devout": [
    [
     "Lord of light, shield us from this blaze.",
     "And quick feet besides."
    ]
   ],
   "sly": [
    [
     "I've seen cheaper torches.",
     "Not ones that bite back."
    ]
   ],
   "cheerful": [
    [
     "At least the stew won't need a fire.",
     "Not if we're the stew, no."
    ]
   ],
   "stoic": [
    [
     "Hot.",
     "Very."
    ]
   ],
   "fierce": [
    [
     "It thinks fire scares us!",
     "Then show it what does."
    ]
   ]
  }
 },
 "aura:frost": {
  "say": {
   "gruff": [
    "Cold coming off it like a grave in winter.",
    "weary|My arms are lead near that thing. Fight it from further off."
   ],
   "dry": [
    "Ah. A walking cellar. Just what we needed.",
    "It's draughty in here. Oh no, that's the monster."
   ],
   "grand": [
    "tense|The rime upon it saps the very speed of the limb!",
    "A frost-shrouded horror, chill as the Frostspine's heart."
   ],
   "warm": [
    "Your lips are blue. Step back and get warm a moment.",
    "Rub your hands, all of you. The cold's in your bones near it."
   ],
   "eager": [
    "It's freezing me slow! Like wading through snow!",
    "Hit it fast before the cold gets in!"
   ],
   "nervous": [
    "weary|I can't feel my fingers. Is that the thing or the floor?",
    "The cold's following it. It's following us."
   ],
   "blunt": [
    "Near it, you're slow. Don't stay near it.",
    "Cold slows the arm. Rotate in and out."
   ],
   "poetic": [
    "Frost blooms on the stones wherever it steps.",
    "awed|Our breath hangs white about it, like ghosts gathering."
   ],
   "devout": [
    "Saints grant us warmth, and swift hands against it.",
    "Even the cold of the grave yields in the end."
   ],
   "sly": [
    "Bit like the reception at a rich man's door, this.",
    "Let the slow ones stand by it. I'll be over here, nimble."
   ],
   "cheerful": [
    "Who ordered winter? Send it back!",
    "Chattering teeth make a fine drum, eh?"
   ],
   "stoic": [
    "Cold. Keep moving.",
    "Slower near it. Expect that."
   ],
   "fierce": [
    "This? This is a summer breeze where I come from!",
    "lively|Frost won't slow me. Watch me prove it!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "I'm slow as treacle near it.",
     "We all are. Hit and fall back."
    ]
   ],
   "dry": [
    [
     "Lovely weather in here.",
     "Shall I fetch the monster a scarf?"
    ]
   ],
   "grand": [
    [
     "The cold of it is unnatural.",
     "All the more reason to end it swiftly."
    ]
   ],
   "warm": [
    [
     "You're shivering.",
     "I'm fine. Fight now, blankets later."
    ]
   ],
   "eager": [
    [
     "It's slowing my swings!",
     "Then swing from further off!"
    ]
   ],
   "nervous": [
    [
     "The frost's crawling up my boots.",
     "Step away and it'll stop."
    ]
   ],
   "blunt": [
    [
     "Don't trade blows with it in the cold.",
     "Wasn't planning to."
    ]
   ],
   "poetic": [
    [
     "The air glitters round it.",
     "Pretty. Deadly. Mind it."
    ]
   ],
   "devout": [
    [
     "Cold as a forsaken chapel.",
     "Then we'll bring the warmth back in."
    ]
   ],
   "sly": [
    [
     "Can we sell the frost to a brewer?",
     "Kill it first. Haggle after."
    ]
   ],
   "cheerful": [
    [
     "Fancy a snowball fight?",
     "With that? I'll pass."
    ]
   ],
   "stoic": [
    [
     "Slow.",
     "Then patient."
    ]
   ],
   "fierce": [
    [
     "It thinks cold will stop me!",
     "It doesn't know you."
    ]
   ]
  }
 },
 "aura:rot": {
  "say": {
   "gruff": [
    "gloomy|That green fog stinks of a midden. Stay out of it.",
    "Bandages do half their job in that muck. Keep out."
   ],
   "dry": [
    "Charming. It brought its own bog with it.",
    "Nothing says welcome like a cloud of rot."
   ],
   "grand": [
    "The miasma about it spoils every mending. Shun it!",
    "A rot-cloaked thing. Its very breath is corruption."
   ],
   "warm": [
    "Out of that fog, dear. Your wounds won't close in there.",
    "Cover your mouths, all of you. Don't breathe that rot."
   ],
   "eager": [
    "Ugh, the fog! It smells like old cabbage!",
    "Stay out of the green and we'll be fine, right?"
   ],
   "nervous": [
    "tense|What's in that fog? It's in my lungs, isn't it?",
    "Cuts don't heal in there. I'm not going in there."
   ],
   "blunt": [
    "Hurt? Get out of the fog before you're patched.",
    "Fight it at the edge. Rest outside the green."
   ],
   "poetic": [
    "The fog clings to it like moss to a drowned stone.",
    "gloomy|Everything near it seems to wilt and grey."
   ],
   "devout": [
    "A blight on the saints' own gift of mending. Foul.",
    "Out of the rot, friends. Blessings fare poorly in it."
   ],
   "sly": [
    "If that fog's catching, I'm charging extra.",
    "Someone else can wade in. I prefer my lungs clean."
   ],
   "cheerful": [
    "Well, it's not the worst smell in the guild's kitchen.",
    "Hold your nose and swing! Easy!"
   ],
   "stoic": [
    "The fog. Stay clear of it.",
    "Mend outside it."
   ],
   "fierce": [
    "Stinks like a troll's armpit! Still dies the same.",
    "lively|Rot or no rot, I'll knock its head off."
   ]
  },
  "ex": {
   "gruff": [
    [
     "My cut won't stop bleeding.",
     "You're in the fog. Step out, you fool."
    ]
   ],
   "dry": [
    [
     "I think it's ripening.",
     "I think it's been ripe for years."
    ]
   ],
   "grand": [
    [
     "Its fog poisons all healing.",
     "Then we fight swift and mend after."
    ]
   ],
   "warm": [
    [
     "Here, let me see that arm.",
     "Not in the fog. Out here, quick."
    ]
   ],
   "eager": [
    [
     "Can I hold my breath and run in?",
     "Only if you're quick about it."
    ]
   ],
   "nervous": [
    [
     "I swallowed some of that.",
     "You'll live. Just stay out now."
    ]
   ],
   "blunt": [
    [
     "Fog's spreading.",
     "Then we pull it out of its own muck."
    ]
   ],
   "poetic": [
    [
     "It breathes out autumn.",
     "A rotten autumn. Mind it."
    ]
   ],
   "devout": [
    [
     "Saints, this foulness.",
     "They've smelled worse in the plague years."
    ]
   ],
   "sly": [
    [
     "Think it bottles well?",
     "Only if you want to poison someone."
    ]
   ],
   "cheerful": [
    [
     "Least it's not raining.",
     "In here it'd rain rot, knowing our luck."
    ]
   ],
   "stoic": [
    [
     "Fog.",
     "Out of it."
    ]
   ],
   "fierce": [
    [
     "Let it stink. I've smelt worse at a feast.",
     "That says a lot about northern feasts."
    ]
   ]
  }
 },
 "aura:shadow": {
  "say": {
   "gruff": [
    "That dark's sucking the life out of us and feeding it.",
    "tense|Don't stand in its shadow. It drinks you."
   ],
   "dry": [
    "Ah, a thing that eats you and gets better for it. Splendid.",
    "Every time we're close it looks healthier. Rude."
   ],
   "grand": [
    "Its shadow feeds upon us, and from us it mends itself!",
    "A veil of darkness that drinks the living. Ancient malice."
   ],
   "warm": [
    "You've gone grey, love. Get out of its dark.",
    "Keep your distance. It's taking from you."
   ],
   "eager": [
    "It's healing off us! That's not fair!",
    "Hit it hard so it can't drink fast enough!"
   ],
   "nervous": [
    "tense|It's in my head, that cold dark. I can feel it pulling.",
    "Every step closer, I get weaker. Why are we going closer?"
   ],
   "blunt": [
    "Stand off it. Close in only to strike.",
    "It heals from us. Don't feed it."
   ],
   "poetic": [
    "The dark round it drinks like dry earth drinks rain.",
    "gloomy|Light thins near it, as though the air were grieving."
   ],
   "devout": [
    "Saints, keep our strength our own against that hunger.",
    "Darkness takes, but it doesn't keep. We'll end it."
   ],
   "sly": [
    "A thief in the shape of a shadow. I respect it, almost.",
    "It's stealing from us. Let's steal it back."
   ],
   "cheerful": [
    "Stop feeding the monster! Bad manners!",
    "It's getting fat on us. Time for its diet."
   ],
   "stoic": [
    "It feeds. Don't linger.",
    "Strike and step out of the dark."
   ],
   "fierce": [
    "Drink from me, then! See how you like the taste!",
    "lively|Its shadow's thirsty. I'm thirstier still."
   ]
  },
  "ex": {
   "gruff": [
    [
     "It's mending again.",
     "Because you keep standing in it."
    ]
   ],
   "dry": [
    [
     "I feel rather drained.",
     "That's the general idea of the thing."
    ]
   ],
   "grand": [
    [
     "It grows strong upon our weakness.",
     "Then let us not be weak near it."
    ]
   ],
   "warm": [
    [
     "You're pale as milk.",
     "It's the dark. I'll step back."
    ]
   ],
   "eager": [
    [
     "Can we shine a light on it?",
     "Try a heavier blow instead."
    ]
   ],
   "nervous": [
    [
     "It's looking at me.",
     "It hasn't got eyes. Move anyway."
    ]
   ],
   "blunt": [
    [
     "It's healing.",
     "Hit it faster than it eats."
    ]
   ],
   "poetic": [
    [
     "Its veil swallows the torchlight.",
     "And us, if we let it."
    ]
   ],
   "devout": [
    [
     "Keep your soul close, friend.",
     "It's my blood I'm worried about."
    ]
   ],
   "sly": [
    [
     "It takes without asking.",
     "Like a toll man, but uglier."
    ]
   ],
   "cheerful": [
    [
     "At least it's not taking our gold!",
     "Give it time."
    ]
   ],
   "stoic": [
    [
     "It mends.",
     "Not for long."
    ]
   ],
   "fierce": [
    [
     "It drinks us!",
     "Then we'll make it choke!"
    ]
   ]
  }
 },
 "aura:thorns": {
  "say": {
   "gruff": [
    "Every blow on that thing cuts you back. Hit it smart.",
    "gloomy|My knuckles are bleeding off its thorns. Nasty."
   ],
   "dry": [
    "Ah. A hedge that fights. Exactly my sort of afternoon.",
    "Hitting it hurts. I'll try hitting it less badly."
   ],
   "grand": [
    "Bristling with thorns of bone! Each strike draws our own blood!",
    "Mind the barbs! Close blows are paid for in red."
   ],
   "warm": [
    "You're cut to ribbons, look. Ease off a moment.",
    "Careful with it, dears. It bites back when you strike."
   ],
   "eager": [
    "It's all spikes! Where do I even hit it?",
    "Ow! It cut me back! It's like hugging a bramble!"
   ],
   "nervous": [
    "Every time we hit it we bleed. That's not right.",
    "tense|I'm afraid to touch it. Is it allowed to be afraid to touch it?"
   ],
   "blunt": [
    "Close blows cost blood. Space them out.",
    "Hit it from range if you can. Thorns don't reach far."
   ],
   "poetic": [
    "It wears a briar crown from head to heel.",
    "Its thorns are pale as old bone in the torchlight."
   ],
   "devout": [
    "Even thorns wither in time. Patience, friends.",
    "Bind those cuts after. The saints know we'll need it."
   ],
   "sly": [
    "Prickly customer. Seen merchants just like it.",
    "Let the bravest hug it. I'll keep my skin."
   ],
   "cheerful": [
    "Like picking blackberries! With teeth!",
    "Who knew a hedge could hold a grudge?"
   ],
   "stoic": [
    "Thorns. Strike less, strike well.",
    "It bleeds us. Accept it. End it."
   ],
   "fierce": [
    "Cut me back, then! I've had worse at a wedding!",
    "lively|Thorns? Ha! Blood's just war paint."
   ]
  },
  "ex": {
   "gruff": [
    [
     "My hands are torn up.",
     "Stop slapping it and swing proper."
    ]
   ],
   "dry": [
    [
     "I've hit it. It's hit me. Even trade?",
     "Not when it's got more blood."
    ]
   ],
   "grand": [
    [
     "Every blow costs us.",
     "Then make each one count for two."
    ]
   ],
   "warm": [
    [
     "Let me see your hands.",
     "After. It's still standing."
    ]
   ],
   "eager": [
    [
     "Can I hit it with my boot?",
     "Your boot'll bleed too."
    ]
   ],
   "nervous": [
    [
     "I'm bleeding from hitting it.",
     "That's the thorns. Fewer, harder blows."
    ]
   ],
   "blunt": [
    [
     "Hit it from back here.",
     "Good. Thorns can't touch us here."
    ]
   ],
   "poetic": [
    [
     "It's a rose bush with a temper.",
     "Roses don't usually want you dead."
    ]
   ],
   "devout": [
    [
     "Saints, what a cruel thing.",
     "Cruel and sharp. Mind it."
    ]
   ],
   "sly": [
    [
     "Sell the thorns as needles?",
     "Kill it first, then whittle."
    ]
   ],
   "cheerful": [
    [
     "Ouch! Ouch! Nearly done!",
     "You've been nearly done for ages."
    ]
   ],
   "stoic": [
    [
     "Cuts.",
     "Expected."
    ]
   ],
   "fierce": [
    [
     "It thinks a few scratches scare me!",
     "They don't scare anyone with sense, either."
    ]
   ]
  }
 },
 "aura:storm": {
  "say": {
   "gruff": [
    "Spread out! That lightning jumps man to man.",
    "tense|Bunch up near that thing and it'll fry the lot of us."
   ],
   "dry": [
    "It crackles. I'd hoped for a quieter sort of monster.",
    "My hair's standing on end. Probably not a good sign."
   ],
   "grand": [
    "Lightning dances upon it and leaps from soul to soul!",
    "Scatter, friends! The storm seeks its next path through us."
   ],
   "warm": [
    "Don't stand shoulder to shoulder, loves. Give each other room.",
    "That spark caught you too? Sit tight, it'll pass."
   ],
   "eager": [
    "It's like a thunderstorm in a box! A really angry box!",
    "The lightning jumped right across us! Did you see?"
   ],
   "nervous": [
    "tense|Every few breaths it lashes out. I keep counting. I hate counting.",
    "Don't stand near me! Not because I don't like you!"
   ],
   "blunt": [
    "Keep apart. The spark chains through anyone close.",
    "Hit it, then step wide of whoever's next to you."
   ],
   "poetic": [
    "Blue fire crawls over it like veins of light.",
    "awed|The air tastes of rain before a summer storm."
   ],
   "devout": [
    "Saints shelter us from the bolt that strikes in the dark.",
    "Even a storm's fury blows itself out."
   ],
   "sly": [
    "Stand by the loud ones. Let the lightning pick them.",
    "Someone in the capital pays good coin for storm-glass."
   ],
   "cheerful": [
    "My hair's never looked so lively!",
    "Free thunder! No charge for the noise!"
   ],
   "stoic": [
    "Spread. It chains.",
    "Wait out the flash. Then strike."
   ],
   "fierce": [
    "lively|The sky's own anger! I love it!",
    "Lightning? I'll ride it back into its teeth!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "It caught three of us that time.",
     "Then stop standing in a clump."
    ]
   ],
   "dry": [
    [
     "I can smell my own hair.",
     "An improvement on the usual smell."
    ]
   ],
   "grand": [
    [
     "The storm seeks a path through us.",
     "Then give it none. Scatter!"
    ]
   ],
   "warm": [
    [
     "Are you hurt? That bolt went right through you.",
     "Tingling. I'll live."
    ]
   ],
   "eager": [
    [
     "It's going to flash again!",
     "Then get away from me before it does!"
    ]
   ],
   "nervous": [
    [
     "Is it about to go? It's about to go.",
     "Then move. Now."
    ]
   ],
   "blunt": [
    [
     "Space out. Wider.",
     "Wide as the room allows."
    ]
   ],
   "poetic": [
    [
     "It sings like a wire in the wind.",
     "A wire that bites."
    ]
   ],
   "devout": [
    [
     "Lord of storms, spare us.",
     "And keep us apart in the meantime."
    ]
   ],
   "sly": [
    [
     "Stand next to the tall one.",
     "I heard that."
    ]
   ],
   "cheerful": [
    [
     "Shocking behaviour, this!",
     "That's the worst joke you've made all week."
    ]
   ],
   "stoic": [
    [
     "Flash.",
     "Moving."
    ]
   ],
   "fierce": [
    [
     "Hit me, sky beast!",
     "Not next to me, please!"
    ]
   ]
  }
 },
 "aura:blood": {
  "say": {
   "gruff": [
    "That red mist keeps patching its kin. Kill it first.",
    "tense|Every time we drop one, the mist puts it back up."
   ],
   "dry": [
    "Ah, a monster with a nursing habit. How touching.",
    "We do all this work and it just mends them. Typical."
   ],
   "grand": [
    "A blood-oath binds it to its kin, and it renews them all!",
    "Strike the mist-bearer first, or labour forever on the rest."
   ],
   "warm": [
    "It's looking after its own, poor horrid thing. End it.",
    "Don't wear yourselves out on the others. Go for that one."
   ],
   "eager": [
    "The red fog's healing the rest of them! Get the red one!",
    "It keeps undoing everything we do! Not fair!"
   ],
   "nervous": [
    "We've hit that one four times and it looks fresh again.",
    "gloomy|The mist's thicker now. Is it thicker? It's thicker."
   ],
   "blunt": [
    "The red one heals the pack. Down it first.",
    "Ignore the rest till the mist-bearer's dead."
   ],
   "poetic": [
    "A crimson haze threads them together like kin at a hearth.",
    "The mist breathes with them, in and out, mending."
   ],
   "devout": [
    "A kinship made foul. Still, saints keep us steady.",
    "Break that bond and the rest will fall. Mark me."
   ],
   "sly": [
    "Smart. Keeps its friends in work. I'd hire it.",
    "Cut the purse-string and the whole lot spills."
   ],
   "cheerful": [
    "It's the pack's mother! Sorry, mother.",
    "Whack the healer! Always whack the healer!"
   ],
   "stoic": [
    "The red one first.",
    "Its kin mend. Not for long."
   ],
   "fierce": [
    "Blood binds them? Then I'll spill it.",
    "lively|A red mist? Mine's redder!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "They're getting back up.",
     "The mist. Kill the one at its heart."
    ]
   ],
   "dry": [
    [
     "We seem to be fighting the same ones twice.",
     "Thrice, by my count."
    ]
   ],
   "grand": [
    [
     "Find the source of the mist!",
     "There, the one wreathed in red."
    ]
   ],
   "warm": [
    [
     "We're getting nowhere, love.",
     "Then let's go for the mender together."
    ]
   ],
   "eager": [
    [
     "Which one's making the fog?",
     "The one that looks like it bathed in it."
    ]
   ],
   "nervous": [
    [
     "They won't stay down.",
     "They will once the red one does."
    ]
   ],
   "blunt": [
    [
     "Focus the red one.",
     "On it."
    ]
   ],
   "poetic": [
    [
     "They breathe as one.",
     "Then let's stop the breath at its root."
    ]
   ],
   "devout": [
    [
     "What foul oath binds them?",
     "One we're about to break."
    ]
   ],
   "sly": [
    [
     "Who's paying for all this healing?",
     "We are, in sweat."
    ]
   ],
   "cheerful": [
    [
     "It's a family reunion!",
     "Let's make it a short one."
    ]
   ],
   "stoic": [
    [
     "Mist.",
     "The red one."
    ]
   ],
   "fierce": [
    [
     "Kin, is it?",
     "Let's send the whole family home!"
    ]
   ]
  }
 },
 "aura:hallow": {
  "say": {
   "gruff": [
    "That light shields 'em. Drag 'em out of it.",
    "tense|Blows go soft inside that glow. Pull them out of it."
   ],
   "dry": [
    "A holy light. On the monsters' side. Of course.",
    "Lovely glow. Shame about who it's protecting."
   ],
   "grand": [
    "A stolen sanctity, curdled! It armours the vile within it.",
    "Draw them from that false hallow, and they bleed as they ought."
   ],
   "warm": [
    "It looks so peaceful, that light. It's a lie, mind.",
    "Don't wear yourselves out on them in the glow, dears."
   ],
   "eager": [
    "The light's making them tough! Can we break it?",
    "Get them out of the shiny bit! Then smack them!"
   ],
   "nervous": [
    "gloomy|It's a holy light. I didn't think holy light could be wrong.",
    "Our blows barely land in there. That's frightening."
   ],
   "blunt": [
    "Inside the light they hardly feel it. Lure them out.",
    "Fight at the edge of the glow, not in it."
   ],
   "poetic": [
    "The light is golden and yet it feels like frost.",
    "awed|A chapel's glow, gone sour like old wine."
   ],
   "devout": [
    "gloomy|This is a stolen blessing. It sickens me to see it.",
    "True light doesn't guard the wicked. That glow lies."
   ],
   "sly": [
    "Holy light for hire, eh? Somebody's been swindled.",
    "Stand outside it and make them come to us."
   ],
   "cheerful": [
    "They've nicked a sunbeam! Cheeky lot.",
    "Out of the light, you lot! Nobody's watching!"
   ],
   "stoic": [
    "The light shields them. Draw them out.",
    "Wait for them past its edge."
   ],
   "fierce": [
    "Hiding in a pretty light? Come out and fight!",
    "Glow all you like. I'll drag you out by the horns."
   ]
  },
  "ex": {
   "gruff": [
    [
     "Barely scratched it in there.",
     "Then fight it out here."
    ]
   ],
   "dry": [
    [
     "Holy, they said.",
     "Holy and wholly on the wrong side."
    ]
   ],
   "grand": [
    [
     "The light is a mockery of grace.",
     "A mockery we'll end."
    ]
   ],
   "warm": [
    [
     "That light gives me chills.",
     "It's wrong, that's why. Keep away."
    ]
   ],
   "eager": [
    [
     "How do we get them out?",
     "Back off and they'll follow."
    ]
   ],
   "nervous": [
    [
     "It's blessed. Can we even hurt it?",
     "Not much in the light. Out here, yes."
    ]
   ],
   "blunt": [
    [
     "Back up. Let them come.",
     "Backing."
    ]
   ],
   "poetic": [
    [
     "It looks like dawn in a chapel.",
     "A dawn for the wrong side."
    ]
   ],
   "devout": [
    [
     "I'll not bow to a stolen light.",
     "Nor will any of us."
    ]
   ],
   "sly": [
    [
     "Who'd they rob for that?",
     "Some saint who won't miss it, hopefully."
    ]
   ],
   "cheerful": [
    [
     "Pretty, though.",
     "Pretty annoying."
    ]
   ],
   "stoic": [
    [
     "Glow.",
     "Pull them."
    ]
   ],
   "fierce": [
    [
     "They hide in the light!",
     "Cowards' light. Drag them out."
    ]
   ]
  }
 },
 "aura:void": {
  "say": {
   "gruff": [
    "tense|That thing pulls you to it. Brace your feet.",
    "It dragged me clean across the floor. Watch for it."
   ],
   "dry": [
    "Ah, a monster that wants a closer chat.",
    "I was quite happy over here, thank you."
   ],
   "grand": [
    "The very air bends towards it, as though the world leaned in!",
    "It hauls the unwary into its embrace. Stand firm!"
   ],
   "warm": [
    "It grabbed you, love! Are you hurt? Get back to us.",
    "Hold on to something, any of you. It pulls."
   ],
   "eager": [
    "Whoa! It yanked me right over! Like a fish on a line!",
    "The air's all bent near it! Can you feel it?"
   ],
   "nervous": [
    "tense|It keeps pulling at me. I don't want to go over there.",
    "The floor slides. Why does the floor slide?"
   ],
   "blunt": [
    "It drags you in. Be ready to fight your way back.",
    "Pulled? Get your back to a wall and swing."
   ],
   "poetic": [
    "Light bends round it like water round a stone.",
    "awed|Even the dust drifts towards it, slow, unasked."
   ],
   "devout": [
    "A hollow in the world itself. Saints hold us here.",
    "Whatever it reaches with, it's no gift of heaven."
   ],
   "sly": [
    "Wants to be close? Fine. Then it's close enough to stab.",
    "Never stand between it and the door."
   ],
   "cheerful": [
    "It likes me! It keeps calling me over!",
    "Wheee! No, actually, not wheee."
   ],
   "stoic": [
    "It pulls. Brace.",
    "Dragged in. Fight out."
   ],
   "fierce": [
    "lively|Pull me in? Good! Saves me the walk!",
    "You want me close, beast? You'll regret it."
   ]
  },
  "ex": {
   "gruff": [
    [
     "It's got me again!",
     "Then swing. You're right where you need to be."
    ]
   ],
   "dry": [
    [
     "I've been invited over.",
     "Decline politely. With steel."
    ]
   ],
   "grand": [
    [
     "The air itself bends!",
     "Then we bend it back with our blows."
    ]
   ],
   "warm": [
    [
     "It's pulled you away from us!",
     "Coming back. Just a moment."
    ]
   ],
   "eager": [
    [
     "Can it pull all of us?",
     "Let's not find out."
    ]
   ],
   "nervous": [
    [
     "I felt it tug.",
     "Brace your feet and keep away."
    ]
   ],
   "blunt": [
    [
     "Pulled in.",
     "Then hit it while you're there."
    ]
   ],
   "poetic": [
    [
     "It drinks the very space around it.",
     "And spits us out at its feet."
    ]
   ],
   "devout": [
    [
     "Something unholy pulls at us.",
     "Then we'll hold to each other."
    ]
   ],
   "sly": [
    [
     "Ever been robbed of your footing?",
     "Just now. Twice."
    ]
   ],
   "cheerful": [
    [
     "I'm being summoned!",
     "Politely refuse!"
    ]
   ],
   "stoic": [
    [
     "Pulled.",
     "Fight back."
    ]
   ],
   "fierce": [
    [
     "Drag me, you lump!",
     "It's not dragging me anywhere."
    ]
   ]
  }
 },
 "mod:dark": {
  "say": {
   "gruff": [
    "Can't see my own boots down here. Torches close.",
    "tense|Dark as a pit. Stay near the light or get lost."
   ],
   "dry": [
    "Ah, the famous view. All of it black.",
    "I'd describe the room, but I haven't seen it."
   ],
   "grand": [
    "The dark here is ancient and hungry. It devours our light!",
    "Not a lamp has burned in these halls for an age."
   ],
   "warm": [
    "Hold close, all of you. I don't want to lose anyone in this.",
    "Keep talking so I know where you are, loves."
   ],
   "eager": [
    "It's so dark! Anything could be just there!",
    "Nobody's been down here in forever. Think what's left!"
   ],
   "nervous": [
    "tense|I heard something. Did you hear something? In the dark?",
    "The torch keeps guttering. Don't let it go out. Please."
   ],
   "blunt": [
    "Light's short. Move slow, keep tight.",
    "Can't see far. Expect them close."
   ],
   "poetic": [
    "The dark here is thick enough to taste.",
    "awed|Our torch is the only star in a black sky."
   ],
   "devout": [
    "Saints be our lamp where no lamp burns.",
    "Even here, the light we carry isn't nothing."
   ],
   "sly": [
    "Nobody's robbed this place. Too dark to find the door.",
    "Untouched dark means untouched treasure. I like it."
   ],
   "cheerful": [
    "Good thing I'm pretty. No one can see me anyway!",
    "Who blew the candles out? Rude!"
   ],
   "stoic": [
    "Dark. Close up.",
    "Short sight. Slow steps."
   ],
   "fierce": [
    "Let them come out of the dark. I'll meet them.",
    "lively|Dark's no matter. I fight by smell!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "Where's the wall?",
     "About where your nose is about to hit."
    ]
   ],
   "dry": [
    [
     "Lovely decor.",
     "I'm sure it's lovely. Somewhere."
    ]
   ],
   "grand": [
    [
     "This darkness has weight.",
     "Then we'll carry our light all the harder."
    ]
   ],
   "warm": [
    [
     "Are you still there?",
     "Right behind you. Keep walking."
    ]
   ],
   "eager": [
    [
     "Do you think there's treasure in the dark?",
     "Untouched for years. I'd bet on it."
    ]
   ],
   "nervous": [
    [
     "The torch is dimming.",
     "It's just the air. Keep close to it."
    ]
   ],
   "blunt": [
    [
     "Can't see beyond the next pace.",
     "Then go a pace at a time."
    ]
   ],
   "poetic": [
    [
     "The dark swallows our voices.",
     "Then we'll speak softly."
    ]
   ],
   "devout": [
    [
     "Bless this little flame.",
     "It'll do. It'll have to."
    ]
   ],
   "sly": [
    [
     "Nobody's been in here for ages.",
     "Which means nobody's emptied it."
    ]
   ],
   "cheerful": [
    [
     "I've lost my hand. Oh, there it is.",
     "You need more light, not more jokes."
    ]
   ],
   "stoic": [
    [
     "Dark.",
     "Stay close."
    ]
   ],
   "fierce": [
    [
     "Can't see them.",
     "They can't see you either. Good."
    ]
   ]
  }
 },
 "mod:cursed": {
  "say": {
   "gruff": [
    "Bandages aren't sticking right. This place is cursed.",
    "gloomy|Old curse in these walls. Feel it in your teeth."
   ],
   "dry": [
    "Cursed halls. Of course. Why have the nice ones?",
    "Mending doesn't take so well here. Fine. Bleed less."
   ],
   "grand": [
    "An ancient malediction lies upon these halls!",
    "The curse here gnaws at every mending we attempt."
   ],
   "warm": [
    "Wounds aren't closing like they should. Be careful, all.",
    "Take no chances here, loves. We can't patch you as well."
   ],
   "eager": [
    "A real curse! Like in the stories!",
    "Nobody dared loot it! Think what's still here!"
   ],
   "nervous": [
    "tense|I knew it. A curse. I said there'd be a curse.",
    "Don't touch anything. Curses stick to the ones who touch."
   ],
   "blunt": [
    "Healing's weak here. Don't get hit.",
    "Curse on the floor. Fight carefully, mend slowly."
   ],
   "poetic": [
    "The air is heavy, like a room where someone died unforgiven.",
    "gloomy|Something old and bitter lingers in the stone."
   ],
   "devout": [
    "A dark word was spoken here. The saints still hear us.",
    "Curses fade where good folk walk. Let's walk on."
   ],
   "sly": [
    "Curse kept the thieves off. More for us, then.",
    "A curse is just a lock with a nasty temper."
   ],
   "cheerful": [
    "Cursed! How exciting! Mostly exciting.",
    "Look on the bright side: nobody nicked the gold!"
   ],
   "stoic": [
    "Cursed. Take less harm.",
    "Mending is slow here. Expect it."
   ],
   "fierce": [
    "Curse me, then! I've been cursed by better!",
    "lively|Curses are for those who fear them. Not me."
   ]
  },
  "ex": {
   "gruff": [
    [
     "My cut's not closing.",
     "Curse. Wrap it tighter and keep back."
    ]
   ],
   "dry": [
    [
     "Do you feel cursed?",
     "I always feel a bit cursed."
    ]
   ],
   "grand": [
    [
     "The curse saps our healing.",
     "Then skill must stand where mending fails."
    ]
   ],
   "warm": [
    [
     "Let me look at that.",
     "It won't close right. It's the curse."
    ]
   ],
   "eager": [
    [
     "Does the curse make things worth more?",
     "Kept the looters out. So, yes."
    ]
   ],
   "nervous": [
    [
     "I think it's in me now. The curse.",
     "It's in the walls. Keep moving."
    ]
   ],
   "blunt": [
    [
     "Healing's down. Play safe.",
     "Safe as we can."
    ]
   ],
   "poetic": [
    [
     "The walls remember a wrong.",
     "And hold it against us."
    ]
   ],
   "devout": [
    [
     "Saints, lift this weight.",
     "They'll lift it when we leave."
    ]
   ],
   "sly": [
    [
     "Curses keep the riff-raff out.",
     "And let us in. Lucky."
    ]
   ],
   "cheerful": [
    [
     "At least we're cursed together!",
     "That's the nicest thing you've said."
    ]
   ],
   "stoic": [
    [
     "Curse.",
     "Noted."
    ]
   ],
   "fierce": [
    [
     "A curse? Bah!",
     "Spoken like someone who's never been cursed."
    ]
   ]
  }
 },
 "mod:burning": {
  "say": {
   "gruff": [
    "Floor's on fire in patches. Watch where you stand.",
    "tense|Step off the hot stone! You'll cook your feet."
   ],
   "dry": [
    "Ah, heating. Nobody asked for heating.",
    "The floor's alight. Very welcoming of it."
   ],
   "grand": [
    "Fires smoulder beneath these halls like a buried forge!",
    "Beware the flaring ground, friends! It springs up in the fight!"
   ],
   "warm": [
    "Keep off the glowing stones, dears. Mind your boots.",
    "Drink when you can. This heat'll wear you down."
   ],
   "eager": [
    "The floor's burning! Like walking on a hearth!",
    "Gold melted right into the stone! Look at it shine!"
   ],
   "nervous": [
    "tense|What if the ground under me catches? It could catch!",
    "It's flaring up again. Why does it keep flaring up?"
   ],
   "blunt": [
    "Fire underfoot. Move when it flares.",
    "Hot floor. Don't stand in it."
   ],
   "poetic": [
    "Embers breathe in the cracks like a sleeping dragon.",
    "awed|The halls glow orange from below, as if the earth bleeds."
   ],
   "devout": [
    "Saints cool our feet and steady our steps.",
    "This is a furnace, not a hell. We'll walk through it."
   ],
   "sly": [
    "Melted gold in the floor. We'll want a chisel.",
    "Let the slow ones stand in the fire. Joking. Mostly."
   ],
   "cheerful": [
    "No need for a campfire tonight!",
    "Hot foot! Hot foot! Hot foot!"
   ],
   "stoic": [
    "Fire underfoot. Step off it.",
    "Hot. Keep moving."
   ],
   "fierce": [
    "lively|Fire under my feet! Let it come!",
    "I'll dance on these coals if I have to."
   ]
  },
  "ex": {
   "gruff": [
    [
     "My boots are smoking.",
     "Then step off the bit that's on fire."
    ]
   ],
   "dry": [
    [
     "Warm in here, isn't it?",
     "Like the inside of a bread oven."
    ]
   ],
   "grand": [
    [
     "The fires roar higher!",
     "Then we fight from cooler ground."
    ]
   ],
   "warm": [
    [
     "Your boots are scorched through.",
     "Better the boots than the feet."
    ]
   ],
   "eager": [
    [
     "Can we pry the gold out?",
     "After. When the floor stops burning."
    ]
   ],
   "nervous": [
    [
     "It's flaring under me!",
     "Then move! Don't just stand there!"
    ]
   ],
   "blunt": [
    [
     "Fire's spreading.",
     "Move with it, not into it."
    ]
   ],
   "poetic": [
    [
     "The stones glow like coals in a forge.",
     "And burn the same."
    ]
   ],
   "devout": [
    [
     "Saints, the heat!",
     "They walked through worse, I'm told."
    ]
   ],
   "sly": [
    [
     "Is that gold in the cracks?",
     "It's always gold in the cracks."
    ]
   ],
   "cheerful": [
    [
     "Toasty toes!",
     "Toasted toes, soon."
    ]
   ],
   "stoic": [
    [
     "Fire.",
     "Move."
    ]
   ],
   "fierce": [
    [
     "Burn, floor!",
     "It is. That's the problem."
    ]
   ]
  }
 },
 "mod:flooded": {
  "say": {
   "gruff": [
    "Knee-deep and cold. Hate wading.",
    "weary|Every step's a slog in this water."
   ],
   "dry": [
    "Lovely. Indoor swimming.",
    "My boots are now a pair of buckets."
   ],
   "grand": [
    "Black water lies in the low halls. Slow and treacherous.",
    "The flood has claimed these chambers. We wade as best we may."
   ],
   "warm": [
    "Keep your packs high, loves. Don't soak the bread.",
    "Hold my arm, the bottom's slippery here."
   ],
   "eager": [
    "It's like a river inside a dungeon!",
    "Things the looters missed under the water! Let's look!"
   ],
   "nervous": [
    "tense|What's in the water? Something brushed my leg.",
    "I can't see the bottom. I can never see the bottom."
   ],
   "blunt": [
    "Water slows you. Fight from dry ground if there is any.",
    "Wet's bad for fire. Don't count on it."
   ],
   "poetic": [
    "The water mirrors the torch like a second sky.",
    "Ripples run from us into the dark and don't come back."
   ],
   "devout": [
    "Saints keep us steady in the deep places.",
    "The waters were tamed before. They'll be crossed now."
   ],
   "sly": [
    "Water hides things looters miss. Feel about with your boots.",
    "Bet there's a coin purse at the bottom of every puddle."
   ],
   "cheerful": [
    "Free bath! Cold, but free!",
    "Who needs a ferry? We've got legs!"
   ],
   "stoic": [
    "Water. Slow going.",
    "Wade. Watch the footing."
   ],
   "fierce": [
    "lively|Water? We swim fjords in spring!",
    "Cold water's nothing. Keep coming."
   ]
  },
  "ex": {
   "gruff": [
    [
     "Can't feel my feet.",
     "Then you won't feel the next step either."
    ]
   ],
   "dry": [
    [
     "I've stepped in something soft.",
     "Don't tell me what. Please."
    ]
   ],
   "grand": [
    [
     "The flood slows every stride.",
     "Then we must stride wisely."
    ]
   ],
   "warm": [
    [
     "Your teeth are chattering.",
     "I'm wet to the waist. Of course they are."
    ]
   ],
   "eager": [
    [
     "Something's shining in the water!",
     "Fish it out. Carefully."
    ]
   ],
   "nervous": [
    [
     "Something touched me.",
     "Weed. It's weed. I hope."
    ]
   ],
   "blunt": [
    [
     "Water's deeper ahead.",
     "Then we go round, if we can."
    ]
   ],
   "poetic": [
    [
     "The water's so still it looks like glass.",
     "Glass you sink into."
    ]
   ],
   "devout": [
    [
     "Bless this water, at least.",
     "It's had worse blessings."
    ]
   ],
   "sly": [
    [
     "Bet the bottom's paved with lost coins.",
     "Bet it's paved with lost boots."
    ]
   ],
   "cheerful": [
    [
     "Splish! Splash!",
     "You're enjoying this far too much."
    ]
   ],
   "stoic": [
    [
     "Wet.",
     "Keep moving."
    ]
   ],
   "fierce": [
    [
     "Too cold for you?",
     "Never. Lead on."
    ]
   ]
  }
 },
 "mod:collapsing": {
  "say": {
   "gruff": [
    "tense|Roof's coming down! Run for the stair!",
    "Dust in my mouth. Whole place is going."
   ],
   "dry": [
    "Ah. The ceiling's leaving. We should too.",
    "Splendid timing, as ever. The roof agrees."
   ],
   "grand": [
    "The halls give way! Fly, friends, before they bury us!",
    "tense|Stone rains from above! Make for the stair, swift as you can!"
   ],
   "warm": [
    "Run, loves! Don't stop for anything!",
    "Is everyone out? Count heads! Is everyone here?"
   ],
   "eager": [
    "The ceiling's falling! Run run run!",
    "Grab what you can and go! Go!"
   ],
   "nervous": [
    "tense|I knew it would fall. I knew it the moment we walked in!",
    "Is it still shaking? It's still shaking!"
   ],
   "blunt": [
    "Roof's going. Move. Now.",
    "Grab what's close, leave the rest. Stair's that way."
   ],
   "poetic": [
    "The old stones groan like a ship breaking on rocks.",
    "awed|Dust falls like grey snow as the halls die."
   ],
   "devout": [
    "Saints hold up the roof a moment longer!",
    "Swift feet, friends. The saints can't hold it forever."
   ],
   "sly": [
    "Every falling roof shakes a few coins loose. Grab them.",
    "Run past the shiny bits slowly. Very slowly."
   ],
   "cheerful": [
    "Well! That's one way to leave a dungeon!",
    "Nobody stop to tie their boots!"
   ],
   "stoic": [
    "It falls. Run.",
    "The stair. Now."
   ],
   "fierce": [
    "lively|The earth itself wants a fight! Ha!",
    "Run, then! Laughing!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "Is that the roof?",
     "That's the roof. Move your feet."
    ]
   ],
   "dry": [
    [
     "Was it something we said?",
     "It was something we killed."
    ]
   ],
   "grand": [
    [
     "The halls collapse behind us!",
     "Then we must not be behind."
    ]
   ],
   "warm": [
    [
     "Did everyone make it?",
     "Everyone. Breathe now."
    ]
   ],
   "eager": [
    [
     "Can I grab that?",
     "Grab it running!"
    ]
   ],
   "nervous": [
    [
     "It's still falling!",
     "Then keep running!"
    ]
   ],
   "blunt": [
    [
     "Stair's clear.",
     "Up, up, everyone up."
    ]
   ],
   "poetic": [
    [
     "The dungeon sighs as it dies.",
     "A loud sigh."
    ]
   ],
   "devout": [
    [
     "Saints be praised, we're out.",
     "Barely. But out."
    ]
   ],
   "sly": [
    [
     "Get anything?",
     "Pockets full. You?"
    ]
   ],
   "cheerful": [
    [
     "That was exciting!",
     "That was terrifying."
    ]
   ],
   "stoic": [
    [
     "Out.",
     "All of us."
    ]
   ],
   "fierce": [
    [
     "Ha! What a run!",
     "You laughed the whole way."
    ]
   ]
  }
 },
 "mod:echoing": {
  "say": {
   "gruff": [
    "That one's getting up again. As a shade, look.",
    "gloomy|Dead don't stay dead in here. Hit 'em twice."
   ],
   "dry": [
    "Ah, it's back. I did so enjoy killing it the first time.",
    "Echoes, shades. This place doesn't like goodbyes."
   ],
   "grand": [
    "The slain rise once more as shades! These halls refuse their dead!",
    "Every voice here returns, and so does every foe."
   ],
   "warm": [
    "Don't turn your backs on the fallen, dears. They get up.",
    "It's come back? Poor thing. Put it to rest properly."
   ],
   "eager": [
    "It came back as a ghost! That's amazing! Also bad!",
    "Kill it again! Kill it properly this time!"
   ],
   "nervous": [
    "tense|It's standing up. It's dead and it's standing up!",
    "Every word I say comes back at me. I hate it here."
   ],
   "blunt": [
    "Shade rising. Finish it before it closes.",
    "Watch the dead. Some come back once."
   ],
   "poetic": [
    "Our footsteps return to us from halls we haven't walked.",
    "gloomy|The dead here rise as pale echoes of themselves."
   ],
   "devout": [
    "Rest, poor shades. The saints have room for you.",
    "Whatever stirs them, we'll grant them peace."
   ],
   "sly": [
    "Rich graves, restless owners. The usual arrangement.",
    "The dead guard their gold twice. Fair enough."
   ],
   "cheerful": [
    "Hello? Hello? Hello? Sorry, couldn't help it.",
    "It's back for an encore! Nobody asked for an encore!"
   ],
   "stoic": [
    "It rises. Again.",
    "Shade. Strike it down."
   ],
   "fierce": [
    "Get up, then! I'll knock you down again!",
    "lively|Twice the fight! I like this place!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "Didn't I kill that?",
     "Once. Do it again."
    ]
   ],
   "dry": [
    [
     "Is that an echo?",
     "That's a corpse with ideas."
    ]
   ],
   "grand": [
    [
     "The dead walk once more!",
     "Then once more we lay them down."
    ]
   ],
   "warm": [
    [
     "It's getting up again!",
     "Then we'll see it settled."
    ]
   ],
   "eager": [
    [
     "How many times do they come back?",
     "Just the once, it seems. Just once."
    ]
   ],
   "nervous": [
    [
     "My own voice is following me.",
     "It's the echo. Only the echo."
    ]
   ],
   "blunt": [
    [
     "Shade behind you.",
     "Got it."
    ]
   ],
   "poetic": [
    [
     "Every sound becomes a ghost here.",
     "And some of the ghosts have teeth."
    ]
   ],
   "devout": [
    [
     "Let them rest.",
     "We're trying."
    ]
   ],
   "sly": [
    [
     "Rich tombs, angry tenants.",
     "The best kind of tomb."
    ]
   ],
   "cheerful": [
    [
     "Encore!",
     "Please, no more encores."
    ]
   ],
   "stoic": [
    [
     "Again.",
     "And again."
    ]
   ],
   "fierce": [
    [
     "It rises!",
     "So it can fall twice!"
    ]
   ]
  }
 },
 "happen:shrine": {
  "say": {
   "gruff": [
    "Old shrine. Ask it nice and maybe it helps.",
    "Feel that? Warm in the arms. Shrine took to us."
   ],
   "dry": [
    "A forgotten saint. I sympathise. I'm often forgotten.",
    "Cold all of a sudden. I take it that was a no."
   ],
   "grand": [
    "A shrine to some saint whose very name the ages have stolen!",
    "awed|Its blessing settles upon us like a mantle. Fortune smiles."
   ],
   "warm": [
    "Kneel for all of us, there's a dear.",
    "Look, someone left flowers here once. Long ago."
   ],
   "eager": [
    "A shrine! Down here! Do we get a blessing?",
    "I feel stronger! Does everyone feel stronger?"
   ],
   "nervous": [
    "What if the saint doesn't like us? What then?",
    "gloomy|It went cold. It didn't want us. I knew it wouldn't."
   ],
   "blunt": [
    "Shrine. Worth a moment. Then move.",
    "Blessed or not, we've a floor to clear."
   ],
   "poetic": [
    "Moss has grown over the saint's face, but not its peace.",
    "awed|The candle stubs here are older than any town above."
   ],
   "devout": [
    "awed|Forgotten by men, not by heaven. Let's ask its blessing.",
    "The saint has heard us. Walk on in its grace."
   ],
   "sly": [
    "No offering bowl? Pity. Might have been coins in it.",
    "Free blessing. Best price in the realm."
   ],
   "cheerful": [
    "Hello, little saint! Got anything for us?",
    "Well, that was nice! I feel all glowy!"
   ],
   "stoic": [
    "A shrine. Ask. Then go.",
    "Blessed. Good."
   ],
   "fierce": [
    "I'll stand watch. Ask your saint for the rest of us.",
    "lively|Whatever that was, I feel fit to fight a troll!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "Shrine's warm. Good sign?",
     "Best sign we've had all day."
    ]
   ],
   "dry": [
    [
     "Do saints get lonely down here?",
     "This one looks it."
    ]
   ],
   "grand": [
    [
     "Shall we seek its blessing?",
     "Humbly, and quickly."
    ]
   ],
   "warm": [
    [
     "Does anyone need mending first?",
     "The shrine might help with that."
    ]
   ],
   "eager": [
    [
     "Did it work? Did it bless us?",
     "I think so. Feels lighter, doesn't it?"
    ]
   ],
   "nervous": [
    [
     "What if it's angry?",
     "It's a shrine. Shrines aren't angry. Mostly."
    ]
   ],
   "blunt": [
    [
     "Bless us and let's go.",
     "Done. Moving."
    ]
   ],
   "poetic": [
    [
     "How long has it waited for someone to kneel?",
     "Longer than any of us has lived."
    ]
   ],
   "devout": [
    [
     "Kneel with me, if you'll humour me.",
     "I'll stand by. You ask."
    ]
   ],
   "sly": [
    [
     "Any coin left at its feet?",
     "Leave it. Even I've got limits."
    ]
   ],
   "cheerful": [
    [
     "Do we tip the saint?",
     "Saints don't take tips."
    ]
   ],
   "stoic": [
    [
     "Shrine.",
     "Brief."
    ]
   ],
   "fierce": [
    [
     "Ask it to make me stronger.",
     "You're strong enough already."
    ]
   ]
  }
 },
 "happen:scout": {
  "say": {
   "gruff": [
    "Lost patrol. Poor sod's still alive back there.",
    "tense|Monsters between us and the lad. Clear them out."
   ],
   "dry": [
    "Someone else had a worse day than us. Rare.",
    "A survivor. That makes a change down here."
   ],
   "grand": [
    "A soldier of some lost patrol, still clinging to life!",
    "Let us clear the way and bring this brave soul aid!"
   ],
   "warm": [
    "Oh, the poor dear. Look how they're hurt. Gently now.",
    "There, there. We've got you now. Drink this."
   ],
   "eager": [
    "Someone's alive down here! We have to get to them!",
    "The scout says they know the way! Brilliant!"
   ],
   "nervous": [
    "tense|What happened to the rest of the patrol? Don't tell me.",
    "If it got them, it could get us. That's all I'm saying."
   ],
   "blunt": [
    "Wounded scout. Clear the room, then bandage.",
    "They know this floor. We'll follow their lead."
   ],
   "poetic": [
    "gloomy|A single torch where a patrol once marched.",
    "The scout's eyes are full of things they won't say."
   ],
   "devout": [
    "Saints be thanked, one of them lived.",
    "We'll see you home, friend. Rest easy."
   ],
   "sly": [
    "Town'll pay for this one. Rescued scouts always pay.",
    "Map in their head, reward on their head. Good find."
   ],
   "cheerful": [
    "Don't worry, friend! The cavalry's here!",
    "Look, a guide! And we didn't even have to pay one!"
   ],
   "stoic": [
    "Survivor. Clear the way.",
    "Bandaged. They'll live."
   ],
   "fierce": [
    "Hold on, soldier! We're coming through them!",
    "lively|You fought your way this far? Good! Now stand with us."
   ]
  },
  "ex": {
   "gruff": [
    [
     "Can they walk?",
     "With help. They're tough."
    ]
   ],
   "dry": [
    [
     "They say the rest didn't make it.",
     "Cheery news, then."
    ]
   ],
   "grand": [
    [
     "What befell your patrol?",
     "They'll tell us when they can."
    ]
   ],
   "warm": [
    [
     "Easy, easy. Here, sit.",
     "That's it. Keep the cloth pressed there."
    ]
   ],
   "eager": [
    [
     "Do they know where the stairs are?",
     "They know where everything is."
    ]
   ],
   "nervous": [
    [
     "What's waiting further in?",
     "The scout says it's quieter now."
    ]
   ],
   "blunt": [
    [
     "Clear?",
     "Clear. Bring them through."
    ]
   ],
   "poetic": [
    [
     "How long were they hiding?",
     "Long enough to forget daylight."
    ]
   ],
   "devout": [
    [
     "Bless you for holding on.",
     "They nearly didn't."
    ]
   ],
   "sly": [
    [
     "Reward for bringing them home?",
     "There's always a reward."
    ]
   ],
   "cheerful": [
    [
     "We found someone!",
     "Who's actually pleased to see us!"
    ]
   ],
   "stoic": [
    [
     "Alive.",
     "Barely."
    ]
   ],
   "fierce": [
    [
     "They fought alone down here!",
     "Brave fool. I like them."
    ]
   ]
  }
 },
 "happen:ambush": {
  "say": {
   "gruff": [
    "tense|Behind us! Ambush! Turn round!",
    "Knew that quiet was too quiet."
   ],
   "dry": [
    "Ah, company. And they didn't even knock.",
    "They've been waiting. How rude of us to be late."
   ],
   "grand": [
    "Treachery! They lay in wait behind us!",
    "Our sharp-eyed watch has spotted the trap! Strike first!"
   ],
   "warm": [
    "Behind you, love! Behind you!",
    "Is everyone all right? They came out of nowhere."
   ],
   "eager": [
    "They were hiding! We caught them first!",
    "An ambush! A proper ambush! Like a story!"
   ],
   "nervous": [
    "tense|I knew someone was following. I said! Didn't I say?",
    "They came from behind. They always come from behind."
   ],
   "blunt": [
    "Ambush. Rear. Turn and fight.",
    "Spotted them first. Hit them hard."
   ],
   "poetic": [
    "They rose from the dark like reeds from still water.",
    "The shadows behind us were not empty after all."
   ],
   "devout": [
    "Saints keep watch at our backs, as we should have.",
    "Steady, friends. Surprise is just a moment. Then it's a fight."
   ],
   "sly": [
    "Ambushers. Bet they've been robbing parties for weeks.",
    "Never trust a quiet corridor. Never."
   ],
   "cheerful": [
    "Surprise! Oh, we're the ones surprised.",
    "Ha! Spotted you! Better luck next time!"
   ],
   "stoic": [
    "Behind. Turn.",
    "Ambush. Meet it."
   ],
   "fierce": [
    "lively|They tried to surprise me! Ha! Fools!",
    "Ambush me, will you? Come on, then!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "Where'd they come from?",
     "From where we'd just been. Clever."
    ]
   ],
   "dry": [
    [
     "Did we walk into that?",
     "Straight in. With confidence."
    ]
   ],
   "grand": [
    [
     "We were watched!",
     "And now we watch them fall."
    ]
   ],
   "warm": [
    [
     "Is anyone hurt?",
     "Bruised. We saw them just in time."
    ]
   ],
   "eager": [
    [
     "Did we spot them first?",
     "We did! Sharp eyes!"
    ]
   ],
   "nervous": [
    [
     "I told you someone was there!",
     "You did. Next time we'll listen."
    ]
   ],
   "blunt": [
    [
     "Rear's clear now.",
     "Good. Watch it anyway."
    ]
   ],
   "poetic": [
    [
     "They waited like spiders.",
     "And we weren't flies."
    ]
   ],
   "devout": [
    [
     "Saints, that was close.",
     "Closer than I'd like."
    ]
   ],
   "sly": [
    [
     "They've done this before.",
     "And they'll not do it again."
    ]
   ],
   "cheerful": [
    [
     "Peekaboo!",
     "Not funny when they've got knives."
    ]
   ],
   "stoic": [
    [
     "Behind.",
     "Handled."
    ]
   ],
   "fierce": [
    [
     "They hid!",
     "And now they're dead. Hiding didn't help."
    ]
   ]
  }
 },
 "happen:vault": {
  "say": {
   "gruff": [
    "Sealed vault. And something asleep in front of it.",
    "tense|Don't wake it till we're ready. Then wake it hard."
   ],
   "dry": [
    "A guarded vault. Because a plain one would be too easy.",
    "The guardian's asleep. Lucky it. I'd love a nap."
   ],
   "grand": [
    "A treasure vault, sealed and guarded by a sleeping terror!",
    "awed|Whatever slumbers before that door was set there long ago."
   ],
   "warm": [
    "Everyone ready? Once it's awake there's no going back.",
    "Let's catch our breath before we wake that thing."
   ],
   "eager": [
    "A vault! A real treasure vault! What's inside?",
    "It's sleeping! Can we poke it? Gently?"
   ],
   "nervous": [
    "tense|Please don't wake it. Please don't wake it. You're waking it.",
    "Why would anyone guard a door with that?"
   ],
   "blunt": [
    "Guardian's an elite. Ready, then hit it.",
    "Kill the guard, then the gold. In that order."
   ],
   "poetic": [
    "The seals have held through a thousand winters.",
    "The guardian breathes slow, like a tide asleep."
   ],
   "devout": [
    "Whatever's within, we'll take it with clean hands.",
    "Saints steady us. It's waking."
   ],
   "sly": [
    "Sealed vault, sleeping guard. My favourite kind of door.",
    "Gold and gear behind that. I can smell it."
   ],
   "cheerful": [
    "Knock knock! Oh, it's awake now.",
    "Treasure's behind the scary thing! Classic!"
   ],
   "stoic": [
    "Vault. Guardian. Ready.",
    "Wake it on our terms."
   ],
   "fierce": [
    "lively|Wake up, watchdog! Let's see what you're made of!",
    "Guard it well, beast. It won't matter."
   ]
  },
  "ex": {
   "gruff": [
    [
     "That thing's huge.",
     "So's the vault. Worth it."
    ]
   ],
   "dry": [
    [
     "Shall I knock?",
     "Let's not be hasty."
    ]
   ],
   "grand": [
    [
     "What riches lie beyond?",
     "Enough to have needed a guardian."
    ]
   ],
   "warm": [
    [
     "Is everyone ready?",
     "Ready as we'll ever be."
    ]
   ],
   "eager": [
    [
     "Can I open it after?",
     "If you're still standing."
    ]
   ],
   "nervous": [
    [
     "It moved. I think it moved.",
     "It's dreaming. Quiet."
    ]
   ],
   "blunt": [
    [
     "Plan?",
     "Kill it. Open door."
    ]
   ],
   "poetic": [
    [
     "How long has it slept?",
     "Long enough to forget waking."
    ]
   ],
   "devout": [
    [
     "Bless this venture.",
     "And the gold behind it."
    ]
   ],
   "sly": [
    [
     "I'll take the lock.",
     "You'll take your turn after the guard."
    ]
   ],
   "cheerful": [
    [
     "Wakey wakey!",
     "Not yet! Not yet!"
    ]
   ],
   "stoic": [
    [
     "Guardian.",
     "Ready."
    ]
   ],
   "fierce": [
    [
     "I'll wake it!",
     "Wait for the rest of us, at least."
    ]
   ]
  }
 },
 "twist:guarded": {
  "say": {
   "gruff": [
    "tense|Touched the thing and something woke. Course it did.",
    "Deal with the guard, then back to fiddling with it."
   ],
   "dry": [
    "Ah, the puzzle comes with a bouncer.",
    "Should've known. Nothing down here's ever just a puzzle."
   ],
   "grand": [
    "The puzzle's guardian stirs! We must defeat it ere we resume!",
    "Its maker set a watcher over the work. Clever, and cruel."
   ],
   "warm": [
    "Leave it, dear, leave it! Something's coming!",
    "All right, the puzzle can wait. Look to each other."
   ],
   "eager": [
    "It woke up a guardian! Does that mean we're close?",
    "Fight it, then back to the puzzle! Two in one!"
   ],
   "nervous": [
    "tense|I touched it and that came out! It's my fault!",
    "What if it wakes another one? Can it wake another one?"
   ],
   "blunt": [
    "Guardian first. Puzzle after.",
    "Kill the watcher. Then finish the work."
   ],
   "poetic": [
    "The old stones wake a sentinel to guard their secret.",
    "awed|It rises from the wall as though it had always been part of it."
   ],
   "devout": [
    "Saints, whoever built this didn't want visitors.",
    "We'll lay this guardian to rest, then go on."
   ],
   "sly": [
    "A guard means it's worth guarding. Good sign.",
    "Puzzle with a guard. Prize must be decent."
   ],
   "cheerful": [
    "Surprise guest! Who invited you?",
    "Puzzle got cross with us. Fair."
   ],
   "stoic": [
    "Guard. Then puzzle.",
    "It wakes. We answer."
   ],
   "fierce": [
    "lively|A puzzle that fights back! Finally, one I can solve!",
    "Out of the way, rock-head. We were busy."
   ]
  },
  "ex": {
   "gruff": [
    [
     "What'd you touch?",
     "Nothing! Well, the obvious thing."
    ]
   ],
   "dry": [
    [
     "Was that meant to happen?",
     "I imagine so. For them."
    ]
   ],
   "grand": [
    [
     "A sentinel guards the riddle!",
     "Then the riddle must wait its turn."
    ]
   ],
   "warm": [
    [
     "Step back from it, love.",
     "Stepping. It's waking up."
    ]
   ],
   "eager": [
    [
     "Do we have to beat it to finish?",
     "Looks that way."
    ]
   ],
   "nervous": [
    [
     "Can we not touch anything else?",
     "We'll have to, after."
    ]
   ],
   "blunt": [
    [
     "Guard's down. Back to it.",
     "Right. Where were we?"
    ]
   ],
   "poetic": [
    [
     "It woke the moment the stone turned.",
     "Old things guard old secrets."
    ]
   ],
   "devout": [
    [
     "Let's ask the saints for patience.",
     "And a quicker way through."
    ]
   ],
   "sly": [
    [
     "Guarded puzzles hide better prizes.",
     "Then let's not waste the guard."
    ]
   ],
   "cheerful": [
    [
     "Round two!",
     "Round one was the guard."
    ]
   ],
   "stoic": [
    [
     "Guard.",
     "Down it."
    ]
   ],
   "fierce": [
    [
     "It wants a fight!",
     "Good. I was getting bored."
    ]
   ]
  }
 },
 "twist:unstable": {
  "say": {
   "gruff": [
    "Careful with that. Whole wall's ready to come down.",
    "tense|Wrong move here and we're under a ton of rock."
   ],
   "dry": [
    "A puzzle and a collapse. Two of my least favourite things.",
    "The stonework disapproves of us already."
   ],
   "grand": [
    "The stone is unstable! A clumsy hand brings ruin!",
    "Work with care, friends. These walls are older than kingdoms."
   ],
   "warm": [
    "Gently, love, gently. Everyone else stand back.",
    "Watch your heads, dears. Dust's falling."
   ],
   "eager": [
    "The ceiling's creaking! Is that bad? That's bad.",
    "Look, a loose stone! There's gold behind it!"
   ],
   "nervous": [
    "tense|Don't touch it. Don't breathe on it. It's going to fall.",
    "I heard a crack. Did you hear a crack?"
   ],
   "blunt": [
    "Loose stone. Slow hands, nobody close.",
    "One wrong turn and it drops. Be sure."
   ],
   "poetic": [
    "The old masonry trembles like a held breath.",
    "Dust sifts down like flour through a sieve."
   ],
   "devout": [
    "Saints steady the hand that works it.",
    "Patience, now. Haste is how roofs come down."
   ],
   "sly": [
    "Loose stones hide things. Usually coins.",
    "I'd do it, but I like my skull the shape it is."
   ],
   "cheerful": [
    "Wobbly! Very wobbly! Lovely!",
    "Lucky nobody sneezed!"
   ],
   "stoic": [
    "Unstable. Slowly.",
    "Stand clear. Work careful."
   ],
   "fierce": [
    "Let it fall! I'll catch it!",
    "lively|Rocks on my head? I've had worse at a hall fight!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "Did it shift?",
     "It shifted. Don't touch it again."
    ]
   ],
   "dry": [
    [
     "That sounded expensive.",
     "Cheaper than a funeral."
    ]
   ],
   "grand": [
    [
     "The masonry groans!",
     "Then we must work as gently as surgeons."
    ]
   ],
   "warm": [
    [
     "Was anyone hit?",
     "A few pebbles. We're fine."
    ]
   ],
   "eager": [
    [
     "Gold behind the stone!",
     "Told you it'd be worth it."
    ]
   ],
   "nervous": [
    [
     "It's going to fall!",
     "It's not, if you stop shaking it."
    ]
   ],
   "blunt": [
    [
     "Stand back.",
     "Back. Go on, then."
    ]
   ],
   "poetic": [
    [
     "The stones whisper as they settle.",
     "Whisper is fine. Roar is bad."
    ]
   ],
   "devout": [
    [
     "Saints, hold it up.",
     "Hold it up a bit longer."
    ]
   ],
   "sly": [
    [
     "Pry it loose?",
     "Gently. There's gold in there."
    ]
   ],
   "cheerful": [
    [
     "Wobbly wall, wobbly knees!",
     "Mostly yours."
    ]
   ],
   "stoic": [
    [
     "Shifting.",
     "Wait."
    ]
   ],
   "fierce": [
    [
     "Rock's falling!",
     "Then don't stand under it!"
    ]
   ]
  }
 },
 "twist:echo": {
  "say": {
   "gruff": [
    "Hear that? The puzzle's answering back.",
    "Echoes in the old works. Something's stirring in there."
   ],
   "dry": [
    "It talks back. Cheeky stonework.",
    "Even the puzzles down here won't let us have the last word."
   ],
   "grand": [
    "awed|The old works answer us! An echo from forgotten artisans!",
    "The very stone sings back when it's touched aright."
   ],
   "warm": [
    "Hush, everyone. Listen to it. Isn't that lovely?",
    "Something's chiming in there. Gently now."
   ],
   "eager": [
    "It's singing! The puzzle's singing!",
    "There's a gem in there! I heard it rattle!"
   ],
   "nervous": [
    "tense|Why is it answering? Things shouldn't answer.",
    "Echoes are ghosts. Everyone knows echoes are ghosts."
   ],
   "blunt": [
    "It echoes when you get it right. Listen.",
    "Good. Echo means progress."
   ],
   "poetic": [
    "The old works hum like a bell remembering its last note.",
    "awed|Every touch returns as music from somewhere deep."
   ],
   "devout": [
    "The makers left a little beauty in their work.",
    "Saints bless the hands that shaped this stone."
   ],
   "sly": [
    "Echo means hollow. Hollow means something's inside.",
    "Old works, old gems. Keep at it."
   ],
   "cheerful": [
    "It's like a puzzle with a choir!",
    "Ha! It said it back! Hello!"
   ],
   "stoic": [
    "Echo. Close.",
    "Listen. Work."
   ],
   "fierce": [
    "Speak up, rock! I can't hear you!",
    "lively|A puzzle that sings! Even I like this one!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "Did you hear that?",
     "The stone answered. Means we're on it."
    ]
   ],
   "dry": [
    [
     "It's mocking us.",
     "It's an echo. They do that."
    ]
   ],
   "grand": [
    [
     "The makers built this to sing!",
     "Then let us play their song."
    ]
   ],
   "warm": [
    [
     "That's a pretty sound.",
     "Pretty and useful, hopefully."
    ]
   ],
   "eager": [
    [
     "What's it saying?",
     "Keep going and we'll find out."
    ]
   ],
   "nervous": [
    [
     "I don't like it talking.",
     "It's only stone. Mostly."
    ]
   ],
   "blunt": [
    [
     "Echo again.",
     "Close now."
    ]
   ],
   "poetic": [
    [
     "It sounds like water in a cave.",
     "Or a gem in a box."
    ]
   ],
   "devout": [
    [
     "A gift of the old makers.",
     "Let's hope they left a gem too."
    ]
   ],
   "sly": [
    [
     "Hollow sound.",
     "Treasure sound."
    ]
   ],
   "cheerful": [
    [
     "Sing it again!",
     "It's not a minstrel."
    ]
   ],
   "stoic": [
    [
     "Echo.",
     "Good."
    ]
   ],
   "fierce": [
    [
     "The rock speaks!",
     "Then make it shout."
    ]
   ]
  }
 },
 "mythic:cinder": {
  "say": {
   "gruff": [
    "tense|Look at the size of it. Furnace with horns.",
    "Its hide's cracking and there's fire underneath. Lovely."
   ],
   "dry": [
    "Ah, the landlord. Keeps the place nice and warm.",
    "I'd hoped the horns were the worst of it. They're not."
   ],
   "grand": [
    "awed|A lord of the pit, its very flesh a furnace! The old tales spoke true!",
    "Behold the Burning Lord, crowned in horn and flame!"
   ],
   "warm": [
    "Stay back from that heat, loves. It'll blister you through steel.",
    "Oh, look at it. Everyone, close together. Now."
   ],
   "eager": [
    "It's enormous! And it's on fire! Both at once!",
    "Its crown's made of horns! We'll be famous for this!"
   ],
   "nervous": [
    "tense|That's not a monster. That's a hell with legs.",
    "Fire's pouring off its shoulders. We can't fight that. Can we?"
   ],
   "blunt": [
    "Big. Burning. Same rules: hurt it, don't stand in it.",
    "Watch its shoulders. That's where the fire comes from."
   ],
   "poetic": [
    "awed|Its hide is black glass split over a sunrise.",
    "The air above it shimmers like a summer road."
   ],
   "devout": [
    "Saints stand with us. This is a thing from the deep pit.",
    "There's no fire hotter than faith. Steady now."
   ],
   "sly": [
    "Whatever it's sitting on, it's been hoarding a long time.",
    "Horns like that'd fetch a fortune at the Highmoor auction."
   ],
   "cheerful": [
    "Well, we did ask for a challenge!",
    "Someone tell it the pit's on fire. Oh, it knows."
   ],
   "stoic": [
    "The master. Burning.",
    "Mind the fire. Strike the cracks."
   ],
   "fierce": [
    "lively|Ha! A fire-lord! Now this is a fight worth telling!",
    "Burn all you like, horned one. I'll still have your crown."
   ]
  },
  "ex": {
   "gruff": [
    [
     "That's the biggest thing I've seen down here.",
     "Biggest thing anyone's seen. Ready?"
    ]
   ],
   "dry": [
    [
     "Shall we ask it to turn the heat down?",
     "I don't think it takes requests."
    ]
   ],
   "grand": [
    [
     "The Burning Lord itself!",
     "Then let our names burn brighter."
    ]
   ],
   "warm": [
    [
     "Are you all right? You're white as chalk.",
     "Just seeing it. I'm ready."
    ]
   ],
   "eager": [
    [
     "Can we beat that?",
     "We'd best hope so."
    ]
   ],
   "nervous": [
    [
     "Its whole body's a fire!",
     "Then don't hug it. Simple."
    ]
   ],
   "blunt": [
    [
     "What's the plan?",
     "Hit it. Move. Don't burn."
    ]
   ],
   "poetic": [
    [
     "It's like a mountain's heart walking.",
     "A very angry heart."
    ]
   ],
   "devout": [
    [
     "Saints, give us strength.",
     "And a cooler room."
    ]
   ],
   "sly": [
    [
     "Think it's got gold?",
     "Every horned lord has gold."
    ]
   ],
   "cheerful": [
    [
     "Big fella, this one.",
     "Big, hot and cross."
    ]
   ],
   "stoic": [
    [
     "Master.",
     "Here we go."
    ]
   ],
   "fierce": [
    [
     "I'll have its horns!",
     "Let's have its life first."
    ]
   ]
  },
  "folk": [
   "They say it was a lord of the pit, all fire and horns. Fancy that.",
   "My cousin swears the ground went warm for a week after they fought it."
  ]
 },
 "mythic:rime": {
  "say": {
   "gruff": [
    "Cold coming off her like the grave in deep winter.",
    "tense|Watch those ice shards. They're circling for a reason."
   ],
   "dry": [
    "A dead queen. Still holding court, I see.",
    "Her crown's lovely. Her manners, less so."
   ],
   "grand": [
    "awed|A queen of the long dead, crowned in ice! Her reign outlasted kingdoms!",
    "Bow not to her, friends. Her throne is long forfeit."
   ],
   "warm": [
    "Oh, there's no face under that crown. Poor creature.",
    "Wrap up, loves. That cold will get in your bones."
   ],
   "eager": [
    "A frozen queen! With ice flying round her! Look!",
    "Her crown! It's made of ice! I want to see it close!"
   ],
   "nervous": [
    "tense|She hasn't got a face. Why hasn't she got a face?",
    "The shards are getting closer. Aren't they getting closer?"
   ],
   "blunt": [
    "Shards orbit her. Mind them when you close in.",
    "Dead queen, cold as the north. Hit hard and fast."
   ],
   "poetic": [
    "awed|Ice turns round her like stars round a dead moon.",
    "Her regalia glitters, frozen in the moment she died."
   ],
   "devout": [
    "Rest, poor queen. Your kingdom's long gone.",
    "Saints grant her peace, and us the strength to give it."
   ],
   "sly": [
    "Frozen regalia. Royal jewels, if we can thaw them.",
    "Dead royalty always has the best hoards."
   ],
   "cheerful": [
    "Your Majesty! We've come about the heating.",
    "Lovely crown! Can we borrow it? Forever?"
   ],
   "stoic": [
    "The queen. Cold.",
    "Watch the shards."
   ],
   "fierce": [
    "A queen of ice? I've no queen. Come and fight!",
    "lively|You'll melt, your majesty. I'll see to it."
   ]
  },
  "ex": {
   "gruff": [
    [
     "She's got no face.",
     "Then she won't mind losing it."
    ]
   ],
   "dry": [
    [
     "Do we bow?",
     "Only to dodge."
    ]
   ],
   "grand": [
    [
     "A queen of the old world!",
     "Whose reign ends today."
    ]
   ],
   "warm": [
    [
     "The cold's in my chest.",
     "Keep moving. It's worse if you stop."
    ]
   ],
   "eager": [
    [
     "Is her crown worth a lot?",
     "Let's find out after."
    ]
   ],
   "nervous": [
    [
     "The ice is circling me.",
     "Step out of it. Now."
    ]
   ],
   "blunt": [
    [
     "Shards.",
     "Dodge them. Then strike."
    ]
   ],
   "poetic": [
    [
     "She's like winter given a throne.",
     "And winter always ends."
    ]
   ],
   "devout": [
    [
     "Grant her rest.",
     "We will, one way or another."
    ]
   ],
   "sly": [
    [
     "Royal treasure.",
     "Royal trouble first."
    ]
   ],
   "cheerful": [
    [
     "We've come for an audience!",
     "She looks unimpressed."
    ]
   ],
   "stoic": [
    [
     "Queen.",
     "Down her."
    ]
   ],
   "fierce": [
    [
     "A frozen queen!",
     "Then we'll crack her."
    ]
   ]
  },
  "folk": [
   "A queen of ice under the earth, they said. My blood ran cold just hearing it.",
   "Old crown of ice, no face beneath. I'd have run, me."
  ]
 },
 "mythic:thunder": {
  "say": {
   "gruff": [
    "tense|Stone and bronze, and a storm in its belly. Gods help us.",
    "Big lump. Big noise. Same as any big lump."
   ],
   "dry": [
    "A walking statue with a thunderstorm inside. Naturally.",
    "I'd stand clear of it. It seems to have a temper."
   ],
   "grand": [
    "awed|A colossus of the ancients, a tempest bound within its breast!",
    "Bronze and stone and lightning! The old smiths built gods!"
   ],
   "warm": [
    "Spread out, loves. That lightning goes where it likes.",
    "Mind your heads near it. It's taller than the hall."
   ],
   "eager": [
    "It's a giant statue with lightning inside! Brilliant!",
    "Did you see the sparks? It's like a storm walking!"
   ],
   "nervous": [
    "tense|It's huge. It's stone. It's angry. Pick one and it's still bad.",
    "The lightning's crawling over it. It's going to jump."
   ],
   "blunt": [
    "Stone plates. Find the gaps.",
    "Storm in the chest. Keep apart when it flashes."
   ],
   "poetic": [
    "awed|Thunder rolls inside it like a held breath.",
    "Its bronze is green with age, its stone with moss."
   ],
   "devout": [
    "Saints, who would dare build a thing like this?",
    "Even a made thing can be unmade. Courage, friends."
   ],
   "sly": [
    "That bronze alone would buy a village. Just saying.",
    "Built by someone, which means someone hid something."
   ],
   "cheerful": [
    "It's like a thunderstorm went to a sculptor!",
    "Clang! Boom! Very dramatic!"
   ],
   "stoic": [
    "Colossus. Careful.",
    "Its plates. Its storm. Mind both."
   ],
   "fierce": [
    "lively|A giant of stone! I'll climb it if I must!",
    "Thunder? Ha! I was born in a storm!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "That's not a statue.",
     "Not anymore. It's moving."
    ]
   ],
   "dry": [
    [
     "I suppose that's what they mean by a large problem.",
     "A very large one."
    ]
   ],
   "grand": [
    [
     "The ancients built a storm!",
     "And we'll break it."
    ]
   ],
   "warm": [
    [
     "Is everyone apart?",
     "Wide apart. Watch the flashes."
    ]
   ],
   "eager": [
    [
     "Can we knock it down?",
     "Everything falls eventually."
    ]
   ],
   "nervous": [
    [
     "It's lighting up!",
     "Then move! Away from each other!"
    ]
   ],
   "blunt": [
    [
     "Gaps in its plates.",
     "Hit them."
    ]
   ],
   "poetic": [
    [
     "The storm in its chest sings.",
     "A song we'll end."
    ]
   ],
   "devout": [
    [
     "What hands made this?",
     "Old ones. Long dead."
    ]
   ],
   "sly": [
    [
     "All that bronze.",
     "All that danger first."
    ]
   ],
   "cheerful": [
    [
     "Bit of a big lad, isn't it?",
     "Huge. And loud."
    ]
   ],
   "stoic": [
    [
     "Colossus.",
     "Brace."
    ]
   ],
   "fierce": [
    [
     "Let it thunder!",
     "Let it fall!"
    ]
   ]
  },
  "folk": [
   "A stone giant with a storm in it, the guild found. Down in the deep.",
   "They brought down a bronze colossus, they say. Must have shook the hills."
  ]
 },
 "mech:servants": {
  "say": {
   "gruff": [
    "That little one keeps patching it up. Kill the little one.",
    "tense|Shield-bearer's covering it. Get round that one first."
   ],
   "dry": [
    "Ah, it's brought staff. How grand.",
    "We hit the master, the servant mends it. A fine system."
   ],
   "grand": [
    "Its servants labour to keep it whole! Strike them down first!",
    "Mark the mender among its retinue. There lies the key."
   ],
   "warm": [
    "Leave the big one a moment, loves. That helper's undoing us.",
    "Get the one tending it, then we'll see about the rest."
   ],
   "eager": [
    "It's got a helper healing it! Get the helper!",
    "The shield one's in the way! Go round! Go round!"
   ],
   "nervous": [
    "tense|We keep hitting it and it keeps getting better. Why?",
    "There's one at the back doing something. I don't like it."
   ],
   "blunt": [
    "Mender first. Then the master.",
    "Kill the shield-bearer, then it's open."
   ],
   "poetic": [
    "Its servants move about it like moths round a lamp.",
    "One tends its wounds as a nurse tends a fevered lord."
   ],
   "devout": [
    "Even its servants are loyal. Pity they serve so ill.",
    "Steady. Take the helper, and the master stands alone."
   ],
   "sly": [
    "Always kill the one carrying the bandages.",
    "Clever. Hire help, let them do the work. I know the trick."
   ],
   "cheerful": [
    "Rude! It's got a nurse and we haven't!",
    "Sorry, helper, it's nothing personal!"
   ],
   "stoic": [
    "The servant. First.",
    "Mender down. Now the master."
   ],
   "fierce": [
    "lively|Servants won't save you, beast!",
    "Out of the way, little ones! I want your master!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "It's healing again.",
     "Because nobody's killed the mender."
    ]
   ],
   "dry": [
    [
     "It seems to have an assistant.",
     "Let's give it notice."
    ]
   ],
   "grand": [
    [
     "The servant shields its lord!",
     "Then the servant falls first."
    ]
   ],
   "warm": [
    [
     "We're wearing ourselves out on it.",
     "Then let's go for the one keeping it up."
    ]
   ],
   "eager": [
    [
     "Which one's the healer?",
     "The one behind, waving its arms."
    ]
   ],
   "nervous": [
    [
     "It won't stay hurt.",
     "It's the helper. Kill the helper."
    ]
   ],
   "blunt": [
    [
     "The mender.",
     "Going for it."
    ]
   ],
   "poetic": [
    [
     "They tend it like devoted priests.",
     "Priests can bleed."
    ]
   ],
   "devout": [
    [
     "Its servants are faithful.",
     "Faithful to the wrong master."
    ]
   ],
   "sly": [
    [
     "Got a nurse, has it?",
     "Nurses fall over too."
    ]
   ],
   "cheerful": [
    [
     "Look, it brought friends!",
     "Let's make it lonely."
    ]
   ],
   "stoic": [
    [
     "Servant.",
     "Down."
    ]
   ],
   "fierce": [
    [
     "Kill the helper!",
     "Already moving."
    ]
   ]
  }
 },
 "mech:ground": {
  "say": {
   "gruff": [
    "tense|Ground's turning on us. Get off the marked bits.",
    "Watch your feet. The floor's as dangerous as the beast."
   ],
   "dry": [
    "Lovely. Even the floor's joined in.",
    "I'd stand still, but the ground disagrees."
   ],
   "grand": [
    "The very earth of this arena turns against us! Step lively!",
    "Mark the ground before it erupts! Out of the circle!"
   ],
   "warm": [
    "Move, dear, move! You're standing right in it!",
    "Watch where you're stepping, all of you. It's coming up again."
   ],
   "eager": [
    "The floor's going to go off! Run!",
    "It keeps pushing us into the bad bits! Sneaky!"
   ],
   "nervous": [
    "tense|The ground's glowing. Why's the ground glowing?",
    "There's nowhere safe to stand. Is there anywhere safe to stand?"
   ],
   "blunt": [
    "Marked ground. Step out of it.",
    "It drives you into the hazard. Don't let it."
   ],
   "poetic": [
    "The floor cracks like ice on a spring river.",
    "awed|The arena itself is alive with wrath."
   ],
   "devout": [
    "Saints guide our steps through this.",
    "Keep faith and keep moving. The ground passes."
   ],
   "sly": [
    "Let it chase you round the safe bits.",
    "Never stand where it wants you to stand."
   ],
   "cheerful": [
    "Hot floor game! I'm very good at hot floor!",
    "Hop, skip, and no burned feet!"
   ],
   "stoic": [
    "Ground. Move.",
    "Watch the marks."
   ],
   "fierce": [
    "lively|Let the earth burn! I'll dance on it!",
    "Push me into it, will you? I'll push back!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "It's under me again!",
     "Then shift, you great lump!"
    ]
   ],
   "dry": [
    [
     "I'm told the floor's angry.",
     "The floor is always angry here."
    ]
   ],
   "grand": [
    [
     "The ground erupts!",
     "Out of the marked circle, now!"
    ]
   ],
   "warm": [
    [
     "Did it catch you?",
     "Just my boot. I'm clear."
    ]
   ],
   "eager": [
    [
     "Is it going again?",
     "Every few breaths. Watch it."
    ]
   ],
   "nervous": [
    [
     "Where do I stand?",
     "Anywhere it isn't glowing."
    ]
   ],
   "blunt": [
    [
     "Mark.",
     "Stepping off it."
    ]
   ],
   "poetic": [
    [
     "The floor splits like old bark.",
     "And bites like it, too."
    ]
   ],
   "devout": [
    [
     "Saints, keep our footing.",
     "Keep our feet quick."
    ]
   ],
   "sly": [
    [
     "It wants us in there.",
     "So we stay out."
    ]
   ],
   "cheerful": [
    [
     "Floor's lava!",
     "Floor's actually hurting, this time."
    ]
   ],
   "stoic": [
    [
     "Marked.",
     "Off it."
    ]
   ],
   "fierce": [
    [
     "It pushed me in!",
     "Then crawl out and hit it!"
    ]
   ]
  }
 },
 "mech:rite": {
  "say": {
   "gruff": [
    "tense|It's chanting. Stop it before that finishes!",
    "Big spell coming. Somebody break its stride!"
   ],
   "dry": [
    "It's started a speech. Let's interrupt.",
    "I do hate a monster that monologues."
   ],
   "grand": [
    "The great rite begins! Shatter it ere it completes!",
    "Its voice summons ruin upon us all! Silence it!"
   ],
   "warm": [
    "Everyone, quick, stop it! That's going to hurt!",
    "Brace, loves, if we can't cut it short."
   ],
   "eager": [
    "It's casting something huge! Hit it! Stun it! Anything!",
    "We broke it off! Did you see? We stopped it!"
   ],
   "nervous": [
    "tense|What's it saying? Whatever it is, I don't want it to finish.",
    "The air's going heavy. It's going to land on us."
   ],
   "blunt": [
    "Long cast. Cut it short.",
    "Bash it. Pin it. Stun it. Just stop it."
   ],
   "poetic": [
    "Its words rise like a dark tide in the room.",
    "awed|The air thickens round every syllable."
   ],
   "devout": [
    "That's no prayer. Break it.",
    "Saints, give us the moment to stop its tongue."
   ],
   "sly": [
    "Let it talk. Then stab it while it's busy.",
    "Never let a master finish a sentence."
   ],
   "cheerful": [
    "Rude to interrupt? Too bad!",
    "Shush! We're trying to fight here!"
   ],
   "stoic": [
    "Rite. Cut it.",
    "Break the chant."
   ],
   "fierce": [
    "lively|Shut your mouth, beast! I'll shut it for you!",
    "Sing all you like. I'll finish your song."
   ]
  },
  "ex": {
   "gruff": [
    [
     "It's chanting.",
     "Not for much longer."
    ]
   ],
   "dry": [
    [
     "Shall we let it finish?",
     "I'd rather not die today."
    ]
   ],
   "grand": [
    [
     "The rite is upon us!",
     "Then we break it now!"
    ]
   ],
   "warm": [
    [
     "It's going to hit all of us.",
     "Not if we stop it. Quick!"
    ]
   ],
   "eager": [
    [
     "How do we stop it?",
     "Hit it hard enough to make it flinch!"
    ]
   ],
   "nervous": [
    [
     "It's nearly done!",
     "Then hit it now!"
    ]
   ],
   "blunt": [
    [
     "Rite.",
     "Cutting it."
    ]
   ],
   "poetic": [
    [
     "Its voice fills the hall.",
     "Let's empty it."
    ]
   ],
   "devout": [
    [
     "That's a foul invocation.",
     "One that ends here."
    ]
   ],
   "sly": [
    [
     "Busy chanting, isn't it?",
     "Busy getting stabbed."
    ]
   ],
   "cheerful": [
    [
     "Interrupting! Sorry!",
     "Not sorry."
    ]
   ],
   "stoic": [
    [
     "Chant.",
     "Break it."
    ]
   ],
   "fierce": [
    [
     "It sings!",
     "Let it sing its last."
    ]
   ]
  }
 },
 "mech:ward": {
  "say": {
   "gruff": [
    "Ward's up. Break it before it closes its wounds.",
    "tense|It changed. Shifting its element. Watch out."
   ],
   "dry": [
    "Ah, it's put up a wall. How defensive.",
    "Now it's something else entirely. Wonderful."
   ],
   "grand": [
    "It wreathes itself in a ward and its nature shifts!",
    "Break the ward swiftly, friends, ere it mends behind it!"
   ],
   "warm": [
    "Everyone on that ward, together. Don't let it heal.",
    "It's changed, loves. Mind what it throws now."
   ],
   "eager": [
    "It's got a shield! Smash the shield!",
    "It went all different! Like a different monster!"
   ],
   "nervous": [
    "tense|It's healing behind that ward. We're losing it.",
    "What's it turned into now? I don't know what it is now."
   ],
   "blunt": [
    "Ward up. Burn it down fast.",
    "Its element's changed. Change with it."
   ],
   "poetic": [
    "The ward shimmers like oil on water.",
    "awed|It sheds one nature and dons another, like a snake its skin."
   ],
   "devout": [
    "Whatever shields it, we'll break it. Steady.",
    "Saints, give us force enough for this."
   ],
   "sly": [
    "A ward's just a strongbox. Every strongbox opens.",
    "Hit it before it gets comfortable behind there."
   ],
   "cheerful": [
    "It's hiding! I can see you!",
    "New outfit! Doesn't suit you!"
   ],
   "stoic": [
    "Ward. Break it.",
    "It changed. So do we."
   ],
   "fierce": [
    "Hide behind your little wall! It won't hold!",
    "lively|Change all you like! Still dying!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "Ward's going up again.",
     "Then knock it down again."
    ]
   ],
   "dry": [
    [
     "It's sulking behind a shield.",
     "Let's not let it sulk long."
    ]
   ],
   "grand": [
    [
     "The ward must fall!",
     "All of us, on it now!"
    ]
   ],
   "warm": [
    [
     "It's healing back there.",
     "Then hurry, before it's whole."
    ]
   ],
   "eager": [
    [
     "Is the shield cracking?",
     "Keep hitting! Nearly!"
    ]
   ],
   "nervous": [
    [
     "It's changed what it is!",
     "Then watch what it does now."
    ]
   ],
   "blunt": [
    [
     "Ward.",
     "All on it."
    ]
   ],
   "poetic": [
    [
     "Its skin turned to light.",
     "Light breaks."
    ]
   ],
   "devout": [
    [
     "Break the ward.",
     "Break it now."
    ]
   ],
   "sly": [
    [
     "Locked tight, is it?",
     "Not once we're done with it."
    ]
   ],
   "cheerful": [
    [
     "Knock knock!",
     "Hit harder!"
    ]
   ],
   "stoic": [
    [
     "Shield.",
     "Crack it."
    ]
   ],
   "fierce": [
    [
     "Smash it!",
     "Smashing!"
    ]
   ]
  }
 },
 "mech:twin": {
  "say": {
   "gruff": [
    "tense|There's two of it now. Both need to go down together.",
    "Kill one and the other raises it. Pace yourselves."
   ],
   "dry": [
    "Ah. Two of them. Because one wasn't trouble enough.",
    "It's split. Like an argument with itself."
   ],
   "grand": [
    "It splits in twain! Both must fall as one, or rise again!",
    "Fell them side by side, friends, lest one restore the other!"
   ],
   "warm": [
    "Two now, loves. Bring them both low at the same time.",
    "Don't finish one too soon. Wait for the other."
   ],
   "eager": [
    "There's two! Two of it! How?",
    "Get them both at once! Ready? Ready?"
   ],
   "nervous": [
    "tense|We killed it and the other one got it up again. Again!",
    "Which one's the real one? Are they both real?"
   ],
   "blunt": [
    "Two bodies. Bring them down together.",
    "Don't race one. Even them out."
   ],
   "poetic": [
    "Two shapes, one heart, like a reflection on still water.",
    "awed|It steps out of itself as if out of a mirror."
   ],
   "devout": [
    "Saints, give us patience. Both must fall as one.",
    "One shadow, two forms. Let's bring them both to rest."
   ],
   "sly": [
    "Twins. One distracts, one stabs. I've worked that one myself.",
    "Divide and conquer. Then conquer both at once."
   ],
   "cheerful": [
    "Double trouble! Literally!",
    "Twice the monster, twice the fun!"
   ],
   "stoic": [
    "Two. Together.",
    "Even them out. Then end them."
   ],
   "fierce": [
    "lively|Two of you! Even better!",
    "Both of you at once, then! Come!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "It got up again.",
     "The other one raised it. Pace yourselves."
    ]
   ],
   "dry": [
    [
     "Didn't we kill that one?",
     "Its sibling disagreed."
    ]
   ],
   "grand": [
    [
     "Two bodies, one will!",
     "Then one blow, at one moment."
    ]
   ],
   "warm": [
    [
     "Hold back on yours, love.",
     "Holding. Tell me when."
    ]
   ],
   "eager": [
    [
     "Now? Do we finish them now?",
     "Wait for it. Wait. Now!"
    ]
   ],
   "nervous": [
    [
     "Which one do I hit?",
     "Both. Evenly."
    ]
   ],
   "blunt": [
    [
     "Mine's low.",
     "Hold. Mine's catching up."
    ]
   ],
   "poetic": [
    [
     "It mirrors itself.",
     "A mirror we'll break twice."
    ]
   ],
   "devout": [
    [
     "Bring them down together.",
     "Together, then."
    ]
   ],
   "sly": [
    [
     "Classic twin trick.",
     "We're cleverer."
    ]
   ],
   "cheerful": [
    [
     "Double vision!",
     "No, there are really two."
    ]
   ],
   "stoic": [
    [
     "Two.",
     "Together."
    ]
   ],
   "fierce": [
    [
     "There's a second one!",
     "Twice the glory!"
    ]
   ]
  }
 },
 "mech:last": {
  "say": {
   "gruff": [
    "tense|It's not done! Everything at once now!",
    "Nearly there, it's gone mad! Hold on!"
   ],
   "dry": [
    "Ah, the final tantrum. Hold on to your hats.",
    "It's angry now. As opposed to earlier, when it was cheerful."
   ],
   "grand": [
    "It turns a third time, all its fury unleashed! This is the end!",
    "The last stand of the master! Hold fast, friends! Hold!"
   ],
   "warm": [
    "Hold on, loves! Just a little longer!",
    "It's nearly done, I promise. Stay together."
   ],
   "eager": [
    "It's nearly dead! But it's going wild!",
    "Everything at once! This is it! This is it!"
   ],
   "nervous": [
    "tense|It's doing everything! Everything at once! What do I dodge?",
    "The ground's spreading! There's nowhere left!"
   ],
   "blunt": [
    "Last change. Burn it down before it burns us.",
    "Fury's rising. Finish it fast."
   ],
   "poetic": [
    "Its last breath is a storm.",
    "awed|Even dying, it fills the hall with wrath."
   ],
   "devout": [
    "Saints, see us through this last mile.",
    "This is the end of it. Stand firm."
   ],
   "sly": [
    "Cornered beasts fight dirtiest. Mind your backs.",
    "It's thrown everything in. So should we."
   ],
   "cheerful": [
    "Last push, everyone! One more go!",
    "It's having a proper strop now!"
   ],
   "stoic": [
    "The end. Hold.",
    "Finish it."
   ],
   "fierce": [
    "lively|Yes! Rage, beast! Rage at me!",
    "Your last stand, and mine to end!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "It's gone berserk!",
     "Then put it down before it puts us down."
    ]
   ],
   "dry": [
    [
     "It seems upset.",
     "It's dying. That upsets most things."
    ]
   ],
   "grand": [
    [
     "Its final fury!",
     "Then our final blows!"
    ]
   ],
   "warm": [
    [
     "Is everyone still up?",
     "Just about. Keep going!"
    ]
   ],
   "eager": [
    [
     "Is this the end?",
     "The end of it, yes!"
    ]
   ],
   "nervous": [
    [
     "It's everywhere at once!",
     "Then stand where it isn't!"
    ]
   ],
   "blunt": [
    [
     "Last push.",
     "All in."
    ]
   ],
   "poetic": [
    [
     "It burns like a dying star.",
     "Brightest before the end."
    ]
   ],
   "devout": [
    [
     "Saints, the end is near!",
     "Its end. Not ours."
    ]
   ],
   "sly": [
    [
     "Whatever it's got left, it's using.",
     "So are we."
    ]
   ],
   "cheerful": [
    [
     "Big finish!",
     "Make it loud!"
    ]
   ],
   "stoic": [
    [
     "Last.",
     "Hold."
    ]
   ],
   "fierce": [
    [
     "It rages!",
     "Then rage back!"
    ]
   ]
  }
 }
};
export const FAMS = {
 "floor:aura": {
  "say": {
   "gruff": [
    "Mind that one. Something on it ain't natural.",
    "tense|Elite with a nasty halo. Don't stand round admiring it.",
    "Seen these marked ones before. They take killing."
   ],
   "dry": [
    "Oh good, one with extras.",
    "Every dungeon has its show-off. Here's ours.",
    "That one's wearing more than armour. How festive."
   ],
   "grand": [
    "That one bears an aura, a mark of some deeper power.",
    "Behold an elite of this place, wreathed in old sorcery!",
    "Mark the one with the strange air about it. It is no common foe."
   ],
   "warm": [
    "Careful with that one, loves. Something's wrong with it.",
    "Watch each other near the marked one. I mean it.",
    "Don't let it get any of you alone, now."
   ],
   "eager": [
    "That one's glowing! Is it a big one? It's a big one!",
    "Look at it! It's got some sort of power on it!",
    "I want to hit the shiny one first!"
   ],
   "nervous": [
    "tense|Why does that one look like that? Don't answer.",
    "The marked ones are worse. I know they're worse.",
    "Can we just walk round it? No? No."
   ],
   "blunt": [
    "Elite. Find out what its trick is, then hit it.",
    "Watch that one. It's got something extra.",
    "Kill the marked one first, or keep well clear of it."
   ],
   "poetic": [
    "Something clings to it, like weather round a mountain.",
    "awed|The air changes round that one. You can see it.",
    "It carries its own little storm of strangeness."
   ],
   "devout": [
    "Saints keep us. That one's touched by something.",
    "There's a power on it no honest thing should carry.",
    "Steady, friends. Whatever wreathes it can be broken."
   ],
   "sly": [
    "Marked ones guard better loot. Usually.",
    "That one's worth watching, and worth robbing after.",
    "Let it show its trick first. Then we know the price."
   ],
   "cheerful": [
    "Ooh, a fancy one! Did it dress up for us?",
    "There's always one with a party trick!",
    "Look, a special one! Just for us!"
   ],
   "stoic": [
    "Marked. Careful.",
    "Learn it. Then end it.",
    "An elite. Mind its air."
   ],
   "fierce": [
    "lively|A strong one! Finally, a proper fight!",
    "Wreathed in whatever. It still bleeds.",
    "Let it glow. I'll put it out."
   ]
  },
  "ex": {
   "gruff": [
    [
     "That one's got a trick to it.",
     "They always do. Watch, then hit."
    ],
    [
     "Look at the air round it.",
     "I'm looking. Don't like it."
    ]
   ],
   "dry": [
    [
     "Something's not right about that one.",
     "The halo of doom, perhaps."
    ],
    [
     "It looks important.",
     "It looks like trouble wearing a hat."
    ]
   ],
   "grand": [
    [
     "An elite of this place, marked by power.",
     "Then we shall unmark it."
    ],
    [
     "Its aura speaks of old magic.",
     "And old magic dies like new."
    ]
   ],
   "warm": [
    [
     "Stay near me round that one.",
     "I'm right here. Don't fret."
    ],
    [
     "Are we sure about this one?",
     "No. But we're together."
    ]
   ],
   "eager": [
    [
     "Can I go first?",
     "Not at the marked one, you can't."
    ],
    [
     "That's the strongest one here, isn't it?",
     "Probably. So don't rush it."
    ]
   ],
   "nervous": [
    [
     "It's looking at us differently.",
     "That's just how they look."
    ],
    [
     "I don't like its air.",
     "Nobody likes its air. Stay sharp."
    ]
   ],
   "blunt": [
    [
     "Elite on the left.",
     "Seen it. Learn its trick first."
    ],
    [
     "Kill it or avoid it?",
     "Kill it. Carefully."
    ]
   ],
   "poetic": [
    [
     "It moves as though wrapped in a spell.",
     "Then let's cut the spell."
    ],
    [
     "The torchlight bends round it.",
     "Strange things bend light."
    ]
   ],
   "devout": [
    [
     "There's power on it.",
     "Not more than there is in us."
    ],
    [
     "It's touched by something old.",
     "Old things fall too."
    ]
   ],
   "sly": [
    [
     "Bet it guards something good.",
     "Bet it's guarding itself, mostly."
    ],
    [
     "Worth the trouble?",
     "Worth the loot. Maybe."
    ]
   ],
   "cheerful": [
    [
     "It's wearing its best aura!",
     "Shame to spoil it."
    ],
    [
     "Fancy one, isn't it?",
     "Fancy dies the same as plain."
    ]
   ],
   "stoic": [
    [
     "Elite.",
     "Watch it."
    ],
    [
     "Aura.",
     "Learn it."
    ]
   ],
   "fierce": [
    [
     "A marked beast!",
     "Even better. Strong ones fight back."
    ],
    [
     "It thinks it's special.",
     "I'll show it what special looks like."
    ]
   ]
  }
 },
 "floor:cond": {
  "say": {
   "gruff": [
    "Floor's got a nasty way about it. Watch yourselves.",
    "weary|This level fights you before the monsters do.",
    "Something wrong with this floor. Mind it."
   ],
   "dry": [
    "Ah. A floor with opinions.",
    "The very halls dislike us. How refreshing.",
    "Somebody built this level out of pure spite."
   ],
   "grand": [
    "This floor bears a condition of its own, old and grim.",
    "The very halls here wage war upon us. Tread wisely.",
    "Nature itself is twisted on this level. Stay sharp."
   ],
   "warm": [
    "This place is harder than the last. Look after each other.",
    "Go gently here, loves. The floor itself is against us.",
    "Keep close and keep calm. We'll manage."
   ],
   "eager": [
    "This floor's different! Something's strange about it!",
    "Harder floor, better prize. Right?",
    "I can feel it! This level's got a trick!"
   ],
   "nervous": [
    "tense|I don't like this floor. I don't like any floor, but this one less.",
    "Something's wrong down here. You all feel it too, don't you?",
    "Every step here feels like a bad idea."
   ],
   "blunt": [
    "Floor's against us. Adjust and go.",
    "Harder going here. Doesn't change the job.",
    "Know what this floor does, then work round it."
   ],
   "poetic": [
    "The halls here have a mood, like weather in the deep.",
    "awed|This level breathes differently from the rest.",
    "The stones themselves seem to have turned."
   ],
   "devout": [
    "Saints walk with us, even through ground like this.",
    "Hard places test us. We've been tested before.",
    "This floor is cursed or worse. We go on all the same."
   ],
   "sly": [
    "Nasty floors keep the riff-raff out. And the gold in.",
    "Hard going means less competition. I don't mind.",
    "Rough level. Richer pickings, usually."
   ],
   "cheerful": [
    "Ooh, a tricky floor! Keeps things interesting!",
    "The halls are being difficult! Like a cat!",
    "Well, nobody said it'd be a stroll!"
   ],
   "stoic": [
    "Hard ground. Steady on.",
    "The floor is against us. So be it.",
    "Adjust. Continue."
   ],
   "fierce": [
    "lively|Even the halls want a fight! Good!",
    "Let this place throw everything. I'll throw back.",
    "A floor that fights! Better than a floor that bores."
   ]
  },
  "ex": {
   "gruff": [
    [
     "Feel that?",
     "Aye. This floor's wrong."
    ],
    [
     "Worse than the last.",
     "Always is, deeper down."
    ]
   ],
   "dry": [
    [
     "Nice place.",
     "If you like being miserable."
    ],
    [
     "Any worse down here?",
     "Give it a moment."
    ]
   ],
   "grand": [
    [
     "The floor itself opposes us.",
     "Then we are opposed by stone, and stone yields."
    ],
    [
     "A grim place.",
     "Grim, and rich, if the tales are true."
    ]
   ],
   "warm": [
    [
     "Everyone all right?",
     "So far. This floor's tiring."
    ],
    [
     "Shall we go slower?",
     "Slower and closer, yes."
    ]
   ],
   "eager": [
    [
     "What's wrong with this floor?",
     "Everything, by the look of it."
    ],
    [
     "Is it worth it?",
     "Harder floors pay better. Usually."
    ]
   ],
   "nervous": [
    [
     "I don't like it here.",
     "None of us do. Keep walking."
    ],
    [
     "Can we leave?",
     "Not yet. Soon."
    ]
   ],
   "blunt": [
    [
     "Floor's bad.",
     "Then we're careful. Go."
    ],
    [
     "Change of plan?",
     "No. Same job, more care."
    ]
   ],
   "poetic": [
    [
     "These halls feel different.",
     "Heavier. Older."
    ],
    [
     "The air here tastes of old trouble.",
     "Then we'll bring new trouble."
    ]
   ],
   "devout": [
    [
     "Saints keep us on this floor.",
     "And the next."
    ],
    [
     "Harder ground.",
     "Harder faith, then."
    ]
   ],
   "sly": [
    [
     "Rich pickings, do you think?",
     "The worse the floor, the fuller the chests."
    ],
    [
     "Nobody comes down here.",
     "Which is why we did."
    ]
   ],
   "cheerful": [
    [
     "At least it's not boring!",
     "I'd take boring right now."
    ],
    [
     "Fun floor, this.",
     "Your idea of fun worries me."
    ]
   ],
   "stoic": [
    [
     "Hard here.",
     "Yes."
    ],
    [
     "Go on?",
     "We go on."
    ]
   ],
   "fierce": [
    [
     "This place hates us!",
     "The feeling's mutual."
    ],
    [
     "Harder floor!",
     "Harder blows, then!"
    ]
   ]
  }
 },
 "floor:happen": {
  "say": {
   "gruff": [
    "Something going on in here. Stay sharp.",
    "Never a quiet floor, is it?",
    "weary|Always something. Always."
   ],
   "dry": [
    "Oh good, a surprise. My favourite.",
    "And here I thought this floor would be dull.",
    "Something's happened. Something always happens."
   ],
   "grand": [
    "Fate has something in store for us on this floor.",
    "Mark this moment, friends. It'll be told of later.",
    "The halls hold more than monsters. Mark well."
   ],
   "warm": [
    "Easy now, all of you. Let's see what this is.",
    "Stay together, loves. Something's afoot.",
    "Whatever it is, we face it together."
   ],
   "eager": [
    "Something's here! What is it? What is it?",
    "Ooh, something different! Let's go see!",
    "This floor's got something special!"
   ],
   "nervous": [
    "tense|Something's changed. I don't like it when things change.",
    "What now? What is it now?",
    "This is how stories start. Bad stories."
   ],
   "blunt": [
    "Something here. Deal with it and move on.",
    "Eyes open. Don't rush in.",
    "Handle it. Then the stairs."
   ],
   "poetic": [
    "The floor holds a secret, waiting to be found.",
    "awed|Something stirs in the dark that isn't a monster.",
    "Every hall has its story. Here's this one's."
   ],
   "devout": [
    "Saints guide us through whatever this is.",
    "There's a reason we came this way. Let's find it.",
    "Steady hearts. We'll meet it as it comes."
   ],
   "sly": [
    "Could be trouble. Could be profit. Usually both.",
    "Interesting. Interesting usually means valuable.",
    "Let's see what it's worth before we decide."
   ],
   "cheerful": [
    "Ooh, a twist! I love a twist!",
    "Well, this floor's full of surprises!",
    "Something's happening! Finally!"
   ],
   "stoic": [
    "Something here. Careful.",
    "Meet it.",
    "Watch. Then act."
   ],
   "fierce": [
    "Whatever it is, I'm ready!",
    "lively|Bring it! Whatever it is!",
    "Something waits for us. Good."
   ]
  },
  "ex": {
   "gruff": [
    [
     "What's that, then?",
     "Trouble, or a bit of luck."
    ],
    [
     "Worth stopping for?",
     "Worth a look."
    ]
   ],
   "dry": [
    [
     "Unexpected.",
     "Everything down here is."
    ],
    [
     "I suppose we'll deal with it.",
     "Don't we always."
    ]
   ],
   "grand": [
    [
     "What fate is this?",
     "One we'll meet head on."
    ],
    [
     "A turn in our tale!",
     "Let's hope it's a good chapter."
    ]
   ],
   "warm": [
    [
     "Everyone calm?",
     "Calm enough. What is it?"
    ],
    [
     "Shall we look?",
     "Carefully. Together."
    ]
   ],
   "eager": [
    [
     "Can we go see?",
     "Slowly. Then yes."
    ],
    [
     "Is it treasure?",
     "Could be anything."
    ]
   ],
   "nervous": [
    [
     "I don't like surprises.",
     "Nobody asked you to like it."
    ],
    [
     "What if it's bad?",
     "Then we handle it."
    ]
   ],
   "blunt": [
    [
     "Deal with it?",
     "We deal with it, then press on."
    ],
    [
     "Stop or go?",
     "Stop. Look first."
    ]
   ],
   "poetic": [
    [
     "The dark has a story here.",
     "Then let's hear it out."
    ],
    [
     "Something waits for us.",
     "Something always does."
    ]
   ],
   "devout": [
    [
     "A sign?",
     "Maybe. Let's see."
    ],
    [
     "Saints, what's this?",
     "We'll find out soon enough."
    ]
   ],
   "sly": [
    [
     "Profit or trouble?",
     "Probably both."
    ],
    [
     "Worth our time?",
     "Everything's worth something."
    ]
   ],
   "cheerful": [
    [
     "Ooh, what's this?",
     "Something exciting, by your face."
    ],
    [
     "Fun!",
     "Your fun or real fun?"
    ]
   ],
   "stoic": [
    [
     "Something here.",
     "I see it."
    ],
    [
     "Prepared?",
     "As ever."
    ]
   ],
   "fierce": [
    [
     "Something's coming!",
     "Then let's meet it."
    ],
    [
     "A challenge!",
     "About time."
    ]
   ]
  }
 },
 "floor:twist": {
  "say": {
   "gruff": [
    "Puzzle's got a catch to it. Course it does.",
    "Mind your hands on this one. Something's off.",
    "weary|Can't just open a door down here, can you."
   ],
   "dry": [
    "Ah, a puzzle with a twist. Because one wasn't enough.",
    "The maker was clearly a delightful person.",
    "Every puzzle down here has a sting in its tail."
   ],
   "grand": [
    "The puzzle holds a twist, laid in by a cunning hand!",
    "This contrivance is subtler than it seems. Beware.",
    "Its maker built in a surprise. Approach with wit."
   ],
   "warm": [
    "Take your time with it, love. No rush at all.",
    "Careful with it, dears. Something's not right about this one.",
    "Let's not hurry. Puzzles like this punish haste."
   ],
   "eager": [
    "It's doing something! What's it doing?",
    "Ooh, this one's special! Something's happening!",
    "A tricky one! I like the tricky ones!"
   ],
   "nervous": [
    "tense|Something happened when we touched it. Did you see?",
    "It's not just a puzzle. It's never just a puzzle.",
    "Can we leave it? Please? Can we leave it?"
   ],
   "blunt": [
    "Puzzle's got a trick. Find it, deal with it.",
    "Slow down. This one's got more to it.",
    "Work it carefully. Something's set in it."
   ],
   "poetic": [
    "The old works hold a secret inside their secret.",
    "awed|The stone seems to wake as we work it.",
    "Some maker's mischief lives on in this."
   ],
   "devout": [
    "Patience, friends. The saints favour the patient.",
    "Whoever built this left more than a lock.",
    "Go gently. There's more here than it seems."
   ],
   "sly": [
    "A puzzle with a twist usually pays with a twist too.",
    "Tricky lock, tricky reward. I'm interested.",
    "The maker hid something. Makers always do."
   ],
   "cheerful": [
    "Ooh, it's got surprises!",
    "Puzzle with extra puzzle! Lucky us!",
    "Keeps you on your toes, this place!"
   ],
   "stoic": [
    "A twist. Careful.",
    "Slowly.",
    "Work it. Watch it."
   ],
   "fierce": [
    "A puzzle with teeth! Better!",
    "lively|Let it twist! I'll twist it back!",
    "Stop fiddling, I'll just break it! No? Fine."
   ]
  },
  "ex": {
   "gruff": [
    [
     "What's it doing now?",
     "Something nasty, probably."
    ],
    [
     "Can't anything be simple?",
     "Not down here."
    ]
   ],
   "dry": [
    [
     "More to this than we thought.",
     "There always is."
    ],
    [
     "I hate clever builders.",
     "They hated us first."
    ]
   ],
   "grand": [
    [
     "A subtle contrivance!",
     "Subtle, and dangerous."
    ],
    [
     "The maker built a trap within the trap.",
     "Then we must be cleverer still."
    ]
   ],
   "warm": [
    [
     "Go slowly, love.",
     "I'm going as slow as I can."
    ],
    [
     "Is it safe?",
     "Safe enough, if we're careful."
    ]
   ],
   "eager": [
    [
     "What's the trick?",
     "We're about to find out."
    ],
    [
     "Can I try?",
     "Carefully. Very carefully."
    ]
   ],
   "nervous": [
    [
     "It moved!",
     "They do that. Keep calm."
    ],
    [
     "Is something coming?",
     "Not yet. Keep working."
    ]
   ],
   "blunt": [
    [
     "There's a catch.",
     "Then find the catch."
    ],
    [
     "Keep at it?",
     "Slow and steady, yes."
    ]
   ],
   "poetic": [
    [
     "It's alive, almost.",
     "Old works often are."
    ],
    [
     "The stone hums.",
     "As though it remembers its maker."
    ]
   ],
   "devout": [
    [
     "Saints guide the hand.",
     "And keep it steady."
    ],
    [
     "More than a lock, this.",
     "A test, maybe."
    ]
   ],
   "sly": [
    [
     "Is it worth this much bother?",
     "Twisted locks guard good things."
    ],
    [
     "What's it hiding?",
     "That's what I want to know."
    ]
   ],
   "cheerful": [
    [
     "Surprise!",
     "Not the good kind, I think."
    ],
    [
     "This is fun!",
     "For you, perhaps."
    ]
   ],
   "stoic": [
    [
     "Careful.",
     "Always."
    ],
    [
     "Twist.",
     "Mind it."
    ]
   ],
   "fierce": [
    [
     "Puzzle's fighting back!",
     "Good. So can we."
    ],
    [
     "Can I hit it now?",
     "Not yet."
    ]
   ]
  }
 },
 "floor:mythic": {
  "say": {
   "gruff": [
    "tense|That's no ordinary master. Look at it.",
    "Seen a lot of things. Never seen one like that.",
    "Biggest beast I've stood before. Steady, all."
   ],
   "dry": [
    "Ah. The one the songs warned us about.",
    "I see why nobody's come back from here.",
    "It's bigger than the stories. They always are."
   ],
   "grand": [
    "awed|A mythic master! The kind spoken of only in the oldest tales!",
    "Few living eyes have beheld such a thing. Mark it well.",
    "This is the heart of the deep, and it is awake."
   ],
   "warm": [
    "Close together, loves. Whatever happens, together.",
    "Look at me, not at it. We can do this.",
    "Breathe, all of you. We've come this far."
   ],
   "eager": [
    "That's a legend! A real live legend! Right there!",
    "We'll be in the songs after this!",
    "I can't believe it's real! It's real!"
   ],
   "nervous": [
    "tense|That's the worst thing I've ever seen. And I've seen a lot.",
    "Maybe we should come back with more people.",
    "My knees won't stop shaking. They're shaking, aren't they?"
   ],
   "blunt": [
    "Mythic master. Learn it. Then kill it.",
    "Bigger than most. Dies like most.",
    "Plan first. Panic never."
   ],
   "poetic": [
    "awed|It is older than the stones that hold it.",
    "The whole deep seems to breathe with it.",
    "Something out of the world's first winter."
   ],
   "devout": [
    "Saints be with us. This is no common evil.",
    "Even the oldest things bow to time and to courage.",
    "We were brought here for this. Stand firm."
   ],
   "sly": [
    "Mythic masters sit on mythic hoards.",
    "If we win this, we name our price for a year.",
    "Whatever it guards must be worth a kingdom."
   ],
   "cheerful": [
    "Well, it's certainly memorable!",
    "We picked a big one today!",
    "Wait till they hear about this at the hall!"
   ],
   "stoic": [
    "The master. Mythic.",
    "Here it is. Ready.",
    "Fear it. Fight it anyway."
   ],
   "fierce": [
    "lively|At last! A beast worth a saga!",
    "The skalds will sing of this! Come on!",
    "I've waited my whole life for a foe like you!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "Is that what I think it is?",
     "Worse, probably."
    ],
    [
     "We sure about this?",
     "No. Ready anyway."
    ]
   ],
   "dry": [
    [
     "I've changed my mind about dungeons.",
     "Bit late now."
    ],
    [
     "It's very large.",
     "Thank you for that observation."
    ]
   ],
   "grand": [
    [
     "A legend made flesh!",
     "Then let us make it a legend fallen."
    ],
    [
     "None have seen its like.",
     "We are the first, then."
    ]
   ],
   "warm": [
    [
     "Are you frightened, love?",
     "Terrified. But I'm here."
    ],
    [
     "Everyone with me?",
     "Every one of us."
    ]
   ],
   "eager": [
    [
     "It's real!",
     "Very real. Keep your head."
    ],
    [
     "We'll be famous!",
     "If we live. Focus."
    ]
   ],
   "nervous": [
    [
     "We can't win this.",
     "We've said that before. We won then."
    ],
    [
     "Run?",
     "Hold. Not yet, anyway."
    ]
   ],
   "blunt": [
    [
     "How do we take it?",
     "Watch it. Find the weakness. Hit it."
    ],
    [
     "Too big?",
     "Nothing's too big."
    ]
   ],
   "poetic": [
    [
     "It's like the night sky took shape.",
     "And the sky is angry."
    ],
    [
     "Older than kingdoms.",
     "Older than names."
    ]
   ],
   "devout": [
    [
     "Saints, give us courage.",
     "We have it. Just."
    ],
    [
     "This is a test.",
     "Then we'll pass it."
    ]
   ],
   "sly": [
    [
     "What does it guard?",
     "Something worth all this."
    ],
    [
     "Worth all this, is it?",
     "Ask me after."
    ]
   ],
   "cheerful": [
    [
     "Well, hello there!",
     "It doesn't do hello."
    ],
    [
     "Big day for us!",
     "Biggest yet."
    ]
   ],
   "stoic": [
    [
     "The master.",
     "At last."
    ],
    [
     "Steady?",
     "As stone."
    ]
   ],
   "fierce": [
    [
     "A saga beast!",
     "Let's give the skalds a good one."
    ],
    [
     "It's mine!",
     "Ours. But yes."
    ]
   ]
  },
  "heroes": [
   "They faced a master out of legend down there. I'd have given a year to see it.",
   "A mythic thing, they said. And they walked out. Saints, what a company.",
   "I heard it was bigger than the great hall. They brought it down anyway.",
   "Next time there's one of those, I'm asking to go along.",
   "They don't talk much about the fight. That's how you know it was real.",
   "A master from the old songs. I've heard three tellings and each is wilder."
  ],
  "folk": [
   "Did you hear? The guild felled a thing out of the old tales.",
   "My gran told me those masters were only stories. Seems not.",
   "They say it shook the earth when it fell. I believe it.",
   "A thing like that under our feet all these years? Gives me shivers.",
   "Raise a cup to the guild, then. They've done what no one else dared.",
   "The bards will be singing that one by midsummer, mark me."
  ]
 },
 "mech": {
  "say": {
   "gruff": [
    "tense|It's changed how it fights. Watch it close.",
    "Masters always have a trick. That's its trick.",
    "Seen this sort before. Know what to do."
   ],
   "dry": [
    "Ah, it has a plan. How irritating.",
    "Masters never just fight fair, do they?",
    "And now it's doing something clever. Lovely."
   ],
   "grand": [
    "The master reveals its craft! Read it, and answer!",
    "Behold its stratagem! We must be wiser still.",
    "A master of the old deep, cunning beyond the common foe."
   ],
   "warm": [
    "Watch what it's doing, loves. Then we'll know what to do.",
    "Stay calm, all. We've a way through this.",
    "Look after each other. It's trying something."
   ],
   "eager": [
    "It's doing something new! What is it?",
    "I think I see what it's up to!",
    "We can beat this! I know we can!"
   ],
   "nervous": [
    "tense|It's doing something. I don't know what but it's doing something.",
    "That's not normal. Even for down here.",
    "Every master's got something. Why does every master have something?"
   ],
   "blunt": [
    "Master's changed tack. Change ours.",
    "Read it. Answer it. Don't panic.",
    "There's a way to beat this. Find it."
   ],
   "poetic": [
    "The master's movements turn, like a dance changing its step.",
    "awed|There is craft in how it fights, old and deep.",
    "It fights like it's done this a thousand times."
   ],
   "devout": [
    "Saints grant us wit to match its cunning.",
    "Whatever its craft, it has its weakness. Seek it.",
    "Steady hearts. We've the measure of worse."
   ],
   "sly": [
    "Every trick has its tell. Watch for it.",
    "A clever master. I almost respect it.",
    "Let it think it's winning. Then show it otherwise."
   ],
   "cheerful": [
    "Ooh, it's got a party piece!",
    "Clever thing! Not as clever as us, though!",
    "New trick? Let's see it!"
   ],
   "stoic": [
    "It changes. We adapt.",
    "Watch. Answer.",
    "There's always a way."
   ],
   "fierce": [
    "lively|Tricks won't save you, beast!",
    "Clever, is it? I'm cleverer, and angrier!",
    "Show me what you've got! All of it!"
   ]
  },
  "ex": {
   "gruff": [
    [
     "What's it up to?",
     "Something clever. Watch it."
    ],
    [
     "Seen this before?",
     "Something like it. Same answer."
    ]
   ],
   "dry": [
    [
     "It's being clever.",
     "I hate when they're clever."
    ],
    [
     "Should we worry?",
     "We should always worry."
    ]
   ],
   "grand": [
    [
     "Its strategy is revealed!",
     "Then ours shall answer it."
    ],
    [
     "A cunning master!",
     "Cunning breaks under steel."
    ]
   ],
   "warm": [
    [
     "Are we managing?",
     "Just about. Keep watching it."
    ],
    [
     "Everyone clear on what to do?",
     "Clear enough. Let's go."
    ]
   ],
   "eager": [
    [
     "Got its trick yet?",
     "I think I've got it. Follow me."
    ],
    [
     "Can we beat it?",
     "Course we can."
    ]
   ],
   "nervous": [
    [
     "It's changing!",
     "Then we change too."
    ],
    [
     "Is this bad?",
     "Only if we don't read it."
    ]
   ],
   "blunt": [
    [
     "Read it?",
     "Read it. Go."
    ],
    [
     "Same as before?",
     "Same as always. Hit it smart."
    ]
   ],
   "poetic": [
    [
     "It fights with old craft.",
     "Then we fight with new."
    ],
    [
     "It moves like a dancer.",
     "A dancer we'll trip."
    ]
   ],
   "devout": [
    [
     "Saints, give us wit.",
     "And a steady arm."
    ],
    [
     "There's a way through.",
     "We'll find it together."
    ]
   ],
   "sly": [
    [
     "What's its tell?",
     "Watch the shoulders."
    ],
    [
     "Clever thing.",
     "We're craftier."
    ]
   ],
   "cheerful": [
    [
     "A trick!",
     "A rotten one."
    ],
    [
     "Ooh, clever!",
     "Too clever by half."
    ]
   ],
   "stoic": [
    [
     "Change.",
     "Adapt."
    ],
    [
     "Once more?",
     "As often as it takes."
    ]
   ],
   "fierce": [
    [
     "Tricks!",
     "Fury!"
    ],
    [
     "Show me more!",
     "It will. Ready?"
    ]
   ]
  }
 }
};
