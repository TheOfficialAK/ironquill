/* What the party says to each other while they work. Cosmetic only: it never changes the simulation.
   Each conversation is tagged with the moments it fits and a cast by class letter:
   K knight (Brann), R ranger (Wren), M mage (Odrin), C cleric (Sefa). {K} {R} {M} {C} become the heroes' names.
   Ids are a hash of the text, so adding lines never disturbs what a player has already heard. */
const C = (tags, ...lines) => ({tags: tags.split(','), lines: lines.map(l => [l[0], l.slice(3)])});

export const CONVOS = [
  // ---------------------------------------------------------------- walking, anywhere
  C('walk', 'R: Is it me, or does this whole place slope downhill?', 'M: Everything slopes downhill eventually. Entropy, my dear.', 'R: I meant the floor, Odrin.'),
  C('walk', 'C: {K}, you are humming again.', 'K: I do not hum.', 'C: You hummed the whole length of that corridor.', 'K: ...It is a marching song. It keeps the feet honest.'),
  C('walk', 'M: Did anyone else hear that?', 'R: Hear what?', 'M: Exactly. Far too quiet.'),
  C('walk', 'R: Forty-one arrows.', 'C: You counted them again?', 'R: I count them every hundred steps. It is called planning.'),
  C('walk', 'K: Single file through here.', 'M: My knees do not do single file.', 'K: Then they can do it slowly.'),
  C('walk', 'C: I packed honey cakes.', 'R: You did not.', 'C: I did. They are for whoever complains least.', 'M: ...', 'M: I have no complaints whatsoever.'),
  C('walk', 'M: When I was your age, dungeons had the decency to be lit.', 'R: When you were my age, the sun was new.'),
  C('walk', 'K: Eyes up. Corners first, then floors.', 'R: Floors first. Corners do not have spikes in them.', 'K: ...Fair. Floors, then corners.'),
  C('walk', 'C: Odrin, your hat is smoking.', 'M: It is merely thinking.', 'C: It is on fire.', 'M: Thinking very hard.'),
  C('walk', 'R: Somebody walked here before us. Boot prints, two days old.', 'K: Friends of ours?', 'R: Nobody we will be meeting. The prints only go one way.'),
  C('walk', 'M: The Steward says we are to be home by the new moon.', 'C: The Steward says a lot of things from a warm chair.', 'K: The Steward pays for the bread. Walk.'),
  C('walk', 'K: Water ration. One mouthful each.', 'M: One mouthful is a sip with ambition.', 'K: Then be ambitious.'),
  C('walk', 'R: I miss the sky.', 'C: It is still up there.', 'R: Prove it.'),
  C('walk', 'M: Fun fact. The ancients buried their kings with their cooks.', 'R: Why?', 'M: Nobody wants to be dead and hungry.'),
  C('walk', 'C: Brann, how is the shoulder?', 'K: Fine.', 'C: That is the third time you have said fine and rolled it.', 'K: It is fine three times over, then.'),
  C('walk', 'R: Bet you a silver the next room has skeletons.', 'M: Every room has skeletons. It is a crypt.', 'R: Then I win a lot of silver.'),
  C('walk', 'K: Odrin. Your boots.', 'M: What about them?', 'K: They are on the wrong feet.', 'M: They have been on the wrong feet since the Ridge. I have grown used to it.'),
  C('walk', 'C: Tell me something nice, {R}.', 'R: The air is slightly less foul here.', 'C: That will do.'),
  C('walk', 'M: I once read a whole library by candlelight.', 'R: Is that why you squint at everything?', 'M: I squint because the world is out of focus, not me.'),
  C('walk', 'K: Pace is good. Keep it.', 'R: Is that praise?', 'K: It is an order with nice manners.'),
  C('walk', 'R: Odrin, what is the actual plan if we get lost?', 'M: We will not get lost. I have a superb sense of direction.', 'C: You walked into a wardrobe at the inn.', 'M: It was an exceptionally convincing wardrobe.'),
  C('walk', 'C: Every step down here is a step we walk back up.', 'K: Every step up is one closer to supper.', 'C: You always find the bright side, eventually.'),
  C('walk', 'R: I had a dream I was a bird.', 'M: What kind?', 'R: The kind that does not go underground.'),
  C('walk', 'M: Nobody touch anything with writing on it.', 'R: Why?', 'M: Writing in places like this is either a warning or a curse. Or a shopping list. Hard to tell.'),
  C('walk', 'K: Stay close. This is where people get careless.', 'C: Where?', 'K: Halfway. Everyone gets careless halfway.'),
  C('walk', 'R: Sefa, do you actually believe the light watches us down here?', 'C: I believe someone ought to.', 'R: That is not an answer.', 'C: It is the best kind of answer.'),
  C('walk', 'M: My grandmother explored these tunnels, you know.', 'K: Did she come back?', 'M: Twice.', 'R: How do you come back twice?', 'M: She was a very determined woman.'),
  C('walk', 'C: Brann, when this is done, what will you buy?', 'K: A new shield strap. Good leather.', 'C: That is all?', 'K: And a pie. A large pie.'),
  C('walk', 'R: The draught is coming from the left.', 'K: So the way out is left.', 'R: Or the way to something that breathes. Same draught.'),
  C('walk', 'M: Has anyone seen my second-best quill?', 'C: In your beard.', 'M: Ah. Safe and sound.'),
  C('walk', 'K: Quiet steps.', 'M: I am stepping quietly.', 'R: You are stepping like a bookcase falling down stairs.'),
  C('walk', 'C: I counted the rooms. We are making good time.', 'K: Good time is still time. Let us not waste it.'),
  C('walk', 'R: Odrin, can you not light the tip of your staff?', 'M: I could. Every beast within a mile would see it.', 'R: So that is a no.', 'M: That is a reluctant maybe.'),
  C('walk', 'M: Interesting masonry. Third age, maybe late second.', 'R: Does it matter?', 'M: Not to you. It matters enormously to the masonry.'),
  C('walk', 'K: {R}, take point for a stretch.', 'R: Finally. I was getting a view of your back the whole morning.', 'K: It is a fine back.', 'R: It is a wall with opinions.'),
  C('walk', 'C: Mind the dripping ceiling.', 'M: I am a scholar. I am always mindful of the ceiling.', 'C: You just walked under it.', 'M: Mindfully.'),
  C('walk', 'R: This would be a terrible place to sneeze.', 'K: Then do not.', 'R: Thanks, Brann. Cured.'),
  C('walk', 'M: Do you know why crypts are always cold?', 'C: Why?', 'M: I was hoping one of you knew.'),
  C('walk', 'K: We stop when the Steward says we stop.', 'R: The Steward is three days away.', 'K: The Steward is always here, in principle.', 'R: That is genuinely unsettling, Brann.'),
  C('walk', 'C: Wren, you are limping.', 'R: Stone in my boot.', 'C: Then take it out.', 'R: Later. It keeps me alert.'),
  C('walk', 'M: Let me tell you about the Siege of Hollowmere.', 'R: You told us yesterday.', 'M: I told you the beginning. There are nine parts.', 'K: Save it for the walk home. We will need it.'),
  C('walk', 'R: Something keeps scratching behind the walls.', 'C: Rats.', 'R: Rats do not scratch in rhythm.', 'C: ...Musical rats.'),
  C('walk', 'K: Lantern oil?', 'C: Half a flask.', 'K: Good. Then we have half a day of being brave.'),
  C('walk', 'M: I will need a nap soon.', 'R: You napped on the cart this morning.', 'M: That was a strategic rest. This would be a tactical one.'),
  C('walk', 'C: Do you ever think about the people who built this?', 'K: Every time I hit my head on their doorways.'),
  C('walk', 'R: Odrin, what does that rune on the wall say?', 'M: Keep left.', 'R: Really?', 'M: No. It says beware. But keep left sounds friendlier.'),
  C('walk', 'K: If anyone hears drums, we turn around.', 'R: And if we hear singing?', 'K: Then we run.'),
  C('walk', 'C: You are all doing well. I mean it.', 'M: Sefa is being kind. Something terrible must be ahead.', 'C: I am allowed to be kind for no reason.', 'R: Not down here, you are not.'),
  C('walk', 'M: I think I left the kettle on at the guild.', 'K: The Steward will see to it.', 'M: The Steward does not know where I keep the kettle.', 'C: Nobody knows where you keep anything, Odrin.'),
  C('walk', 'R: I can smell old smoke.', 'K: Fresh or old?', 'R: Old. Someone camped here a long time ago and left in a hurry.'),
  C('walk', 'K: Remember the drill. If I fall back, you fall back.', 'C: And if you go forward?', 'K: Then you stay exactly where you are and let me be an idiot alone.'),
  C('walk', 'C: Odrin, is there anything you are actually afraid of?', 'M: Wet socks. Bad grammar. Being bored.', 'R: Not the undead?', 'M: The undead are rarely boring.'),
  C('walk', 'R: I think I just stepped in something.', 'C: Do not look down.', 'R: I already looked down.', 'C: Then do not tell us.'),
  C('walk', 'K: Good work so far. All of you.', 'R: Brann gave a compliment. Mark the date.', 'M: I will carve it on the wall.', 'K: Do not carve anything on the wall.'),

  // ---------------------------------------------------------------- deeper floors
  C('deep', 'C: The air tastes like copper down here.', 'M: That would be the old blood in the stone. Or the pipes. Probably not the pipes.'),
  C('deep', 'R: We are deeper than the Ridge mines now.', 'K: How can you tell?', 'R: My ears popped. Also I hate it more.'),
  C('deep', 'M: Whatever built the lower halls did not have our sort of knees.', 'K: Or our sort of manners.'),
  C('deep', 'K: From here on, nobody wanders off. Not even to look at books.', 'M: That rule is aimed at me.', 'K: That rule has your name sewn into it.'),
  C('deep', 'C: I keep hearing my own name in the echo.', 'R: Me too.', 'C: Yours?', 'R: No. Yours. It is very annoying.'),
  C('deep', 'M: Every floor down, the stone gets older. These walls predate the kings.', 'R: Then who put the torches in them?', 'M: ...An excellent and deeply troubling question.'),
  C('deep', 'R: The draught stopped.', 'K: Meaning?', 'R: Meaning we are below anything that breathes.'),
  C('deep', 'K: Check your straps. Check your boots. Check each other.', 'C: Your helmet is crooked.', 'K: Thank you.', 'C: It has been crooked since the first floor.'),

  // ---------------------------------------------------------------- crypt rooms
  C('crypt', 'M: Look at the carvings. The deceased was a beekeeper.', 'R: How do you know?', 'M: There are bees on the lid. Very bold scholarship, I admit.'),
  C('crypt', 'C: Be respectful in here.', 'R: They are dead, Sefa.', 'C: That is precisely why.'),
  C('crypt', 'R: How many coffins is that?', 'K: Too many to be curious about all of them.', 'M: Speak for yourself.'),
  C('crypt', 'K: Nobody opens anything that is chained shut.', 'R: What about things that are only lightly chained?', 'K: Especially those.'),
  C('crypt', 'M: The names have been scratched off every tomb.', 'C: Someone did not want them remembered.', 'M: Or someone wanted them very much forgotten. Subtle difference.'),
  C('crypt', 'R: Do skeletons ever just stay down?', 'C: Most of them.', 'R: Most is a terrible word.'),
  C('crypt', 'C: Light, keep them sleeping.', 'M: And if they wake, keep them slow.', 'K: And if they are fast, keep me in front.'),
  C('crypt', 'M: Ah, the urns of a third-rank household. Ash and good intentions.', 'R: Anything valuable?', 'M: Historically, yes. Financially, rarely.'),
  C('crypt', 'K: Smells like a cellar.', 'R: Smells like a cellar where someone gave up on life.', 'C: That is what a crypt is, Wren.'),
  C('crypt', 'R: Someone has already been through these coffins.', 'K: Grave robbers.', 'M: Or the occupants got restless and tidied up.'),

  // ---------------------------------------------------------------- library rooms
  C('library', 'M: Books! Real books! Nobody touch them except me.', 'R: Wasn\'t planning to.', 'M: Good. Mind the dust, it is historical.'),
  C('library', 'M: This one is about the weather six hundred years ago.', 'R: Was it nice?', 'M: Mostly rain. Some things never change.'),
  C('library', 'C: Odrin, we cannot carry the library home.', 'M: I could carry the important parts.', 'K: Which parts?', 'M: All of them. They are all important.'),
  C('library', 'R: Why would anyone keep books in a crypt?', 'M: Where else would the dead do their reading?'),
  C('library', 'K: Five minutes, Odrin. Then we go.', 'M: I need a week.', 'K: You have five minutes.', 'M: Then I shall read very quickly.'),
  C('library', 'M: Listen to this. "Here lies the ledger of the Ashen Court, page one thousand."', 'R: How many pages are there?', 'M: Judging by the shelves, all of them.'),

  // ---------------------------------------------------------------- armoury
  C('armoury', 'K: Look at these blades. Good steel, poor keeping.', 'R: Same could be said of you.', 'K: I oil myself weekly, thank you.'),
  C('armoury', 'R: Brann, is any of this worth taking?', 'K: Most of it would snap in a stiff breeze.', 'M: Like my patience.'),
  C('armoury', 'C: Who were they arming against, down here?', 'K: Whoever came down the stairs.', 'R: So, us.', 'K: So, us.'),
  C('armoury', 'M: Interesting. The racks are arranged by the hand you hold the blade with.', 'R: Who cares?', 'M: The left-handed, Wren. The left-handed care deeply.'),

  // ---------------------------------------------------------------- shrine
  C('shrine', 'C: A shrine. Give me a moment.', 'K: Take two.', 'R: Take three, my legs need it.'),
  C('shrine', 'M: Old gods. Older than yours, Sefa.', 'C: The light is older than all of them.', 'M: That is what all the gods say.'),
  C('shrine', 'R: Does praying here count?', 'C: Every prayer counts.', 'R: Even mine?', 'C: Especially yours. It is so rare.'),
  C('shrine', 'K: Leave an offering. Bread, if nothing else.', 'M: Whatever is worshipped here does not eat bread.', 'K: Then it will not mind which bread.'),
  C('shrine', 'C: The water here is clean. Fill your flasks.', 'R: Clean, or holy?', 'C: Both, if you are polite about it.'),

  // ---------------------------------------------------------------- guard rooms
  C('guard', 'R: They left their dice on the table.', 'M: Loaded, no doubt.', 'R: Only one way to find out.', 'K: Later.'),
  C('guard', 'K: Bunks for twelve. Wonder where the other eleven went.', 'C: I hope I do not find out.'),
  C('guard', 'M: A guard post this deep. What were they guarding?', 'K: Whatever is further down.', 'R: Excellent. Lovely. Can\'t wait.'),
  C('guard', 'R: Someone carved tally marks in the bunk.', 'C: Days?', 'R: Either days or bad dreams.'),
  C('guard', 'C: Their bread turned to stone.', 'K: So did mine on the Ridge. Still ate it.'),

  // ---------------------------------------------------------------- vault / treasure
  C('vault', 'R: Now that is a door I like.', 'K: Locked doors keep things in as well as out.', 'R: You are no fun.'),
  C('vault', 'M: Gold. Real gold.', 'C: Do not get ideas.', 'M: I have only one idea and it is about gold.'),
  C('vault', 'K: Count it, record it, carry what we can.', 'R: That is the most romantic thing you have ever said.'),

  // ---------------------------------------------------------------- water
  C('water', 'R: I am not wading through that.', 'K: Nobody asked you to.', 'R: You were about to.'),
  C('water', 'M: Still water underground. Either a spring or a very patient monster.'),
  C('water', 'C: Do not drink that one.', 'R: Why not?', 'C: Something is drinking it from the other end.'),

  // ---------------------------------------------------------------- after a fight
  C('afterfight', 'R: That was close.', 'K: That was ordinary.', 'R: Your ordinary is my close.'),
  C('afterfight', 'C: Anyone bleeding?', 'M: Only my dignity.', 'C: I cannot heal that.'),
  C('afterfight', 'M: Did you see that fireball? Textbook.', 'R: It took my eyebrows.', 'M: Textbook with an asterisk.'),
  C('afterfight', 'K: Good. Regroup. Check your gear.', 'R: Already done.', 'K: Check it again.'),
  C('afterfight', 'R: How many was that?', 'K: Enough.', 'R: Enough is not a number.', 'K: Down here it is.'),
  C('afterfight', 'C: You charged before I could bless you, Brann.', 'K: I was blessed enough.', 'C: You are never blessed enough.'),
  C('afterfight', 'M: My staff is still warm.', 'R: My arm is still shaking.', 'K: My shield is still dented. Moving on.'),
  C('afterfight', 'R: That archer nearly had me.', 'K: Nearly is the best word in the language.'),
  C('afterfight', 'C: Breathe. All of you. In, and out.', 'M: I am breathing.', 'C: You are wheezing.', 'M: Breathing enthusiastically.'),
  C('afterfight', 'K: Wren, you were fast.', 'R: Is that another compliment?', 'K: It is an observation. Do not frame it.'),
  C('afterfight', 'M: Bones everywhere. I suppose that is the decor.', 'R: The decor attacked us.'),
  C('afterfight', 'R: One of them had a hat.', 'C: A hat?', 'R: A little hat. I feel bad now.'),
  C('afterfight', 'C: Who taught you to fight like that, Brann?', 'K: Losing.', 'C: Losing?', 'K: A lot of losing. You learn quick.'),
  C('afterfight', 'M: I think I hit Brann once.', 'K: Twice.', 'M: Once on purpose, then.'),
  C('afterfight', 'R: Arrow count is down to the thirties.', 'K: Pick them up as we go.', 'R: Out of a skeleton? With my hands?'),
  C('afterfight', 'K: Shields up next time, Odrin.', 'M: I do not carry a shield.', 'K: Then stand behind mine.'),
  C('afterfight', 'C: That one swung at me. Me!', 'R: Rude.', 'C: Deeply rude. I am a healer.'),
  C('afterfight', 'M: Notice how they always come in threes? Ritual numbers.', 'R: Or they just walk in groups.', 'M: You have no poetry, Wren.'),

  // ---------------------------------------------------------------- hurt
  C('hurt', 'C: Hold still. This will sting.', 'K: It already stings.', 'C: Then it will sting differently.'),
  C('hurt', 'R: I am fine.', 'C: You are bleeding on my boots.', 'R: Fine-ish.'),
  C('hurt', 'K: We go slower for a while.', 'M: Finally, a pace I respect.'),
  C('hurt', 'C: Nobody plays the hero for the next few rooms.', 'K: That is my entire job.', 'C: Then take the afternoon off.'),
  C('hurt', 'M: I think something is broken.', 'C: Where?', 'M: My spirit, mainly. Also a finger.'),
  C('hurt', 'R: Bandages?', 'C: Fewer than I would like.', 'R: That is not a number either.'),

  // ---------------------------------------------------------------- loot and searching
  C('loot', 'R: Oh, now that is pretty.', 'K: Pretty does not stop a blade.', 'R: This one might. It is very pretty.'),
  C('loot', 'M: Let me see that. Hm. Enchanted. Or just very well polished.'),
  C('loot', 'C: Who did that belong to, I wonder.', 'K: Someone who no longer needs it.', 'C: Still. I will say a word for them.'),
  C('loot', 'R: Steward\'s going to love this.', 'K: The Steward will tax it.', 'R: The Steward will love taxing it.'),
  C('loot', 'M: Do you know what this is worth?', 'R: No.', 'M: Neither do I. But I suspect a lot.'),
  C('loot', 'K: Good find. Do not get greedy.', 'R: Me? Greedy?', 'K: You have four rings on one hand.'),
  C('loot', 'C: That is the first nice thing this crypt has given us.', 'M: Apart from the ambience.', 'C: Apart from that.'),
  C('loot', 'R: Finders keepers.', 'C: That is not a real rule.', 'R: It is the only real rule.'),

  // ---------------------------------------------------------------- camping
  C('camp', 'K: Short rest. Eat something.', 'M: I could eat a horse.', 'C: We have bread.', 'M: I could eat a small horse made of bread.'),
  C('camp', 'R: I will take first watch.', 'K: I will take it.', 'R: You always take it.', 'K: That is because I am always awake.'),
  C('camp', 'C: Feet up, Odrin.', 'M: My feet have never been higher than my knees in my life.'),
  C('camp', 'M: This fire is too small.', 'K: Small fires do not bring visitors.', 'M: Small fires do not bring warmth, either.'),
  C('camp', 'R: Tell us a story, Odrin.', 'M: A short one?', 'R: A short one.', 'M: Once there was a mage. He was right about everything. The end.'),
  C('camp', 'C: Let me see those knuckles, Brann.', 'K: They are fine.', 'C: They are purple.', 'K: Purple is a fine colour.'),
  C('camp', 'K: Two minutes. Then up.', 'R: Three.', 'K: Two and a half.', 'R: Deal.'),
  C('camp', 'M: Bread again.', 'C: You loved the bread an hour ago.', 'M: I was younger then.'),

  // ---------------------------------------------------------------- deciding to go down
  C('descend', 'K: Stairs. We have seen enough of this floor.', 'M: I have not seen nearly enough.', 'K: You never have.'),
  C('descend', 'R: Down we go?', 'K: Down we go.', 'C: Light go with us.'),
  C('descend', 'M: Shouldn\'t we search the last few rooms?', 'K: The Steward wants depth, not inventory.', 'M: Depth is just inventory with stairs.'),
  C('descend', 'C: Is everyone ready for the next floor?', 'R: No.', 'M: Absolutely not.', 'K: Good. Then we are all honest. Move.'),
  C('descend', 'K: That is enough here. Stairs.', 'R: There was a door we did not open.', 'K: There is always a door we did not open.'),
  C('descend', 'R: The stairs go down a long way.', 'M: Stairs usually do. That is their entire personality.'),
  C('descend', 'K: We are healthy, we are stocked. Down.', 'C: Healthy is a generous word, Brann.', 'K: Healthy enough.'),
  C('descend', 'M: Wait, wait. One more room?', 'K: No.', 'M: Half a room?', 'K: Down, Odrin.'),

  // ---------------------------------------------------------------- the boss
  C('boss', 'K: That is it. The Warden.', 'C: Light, keep us. All of us.', 'R: Especially me. I am the pretty one.'),
  C('boss', 'M: Big. Old. Probably cranky.', 'K: Like you.', 'M: I am not that big.'),
  C('boss', 'K: Listen. Whatever happens in there, you do not stop for me.', 'C: Brann.', 'K: Promise.', 'C: I will promise nothing of the sort.'),
  C('boss', 'R: Can we just leave it asleep?', 'K: The Steward gave us a contract.', 'R: The Steward is not the one walking in there.'),
  C('boss', 'C: Everyone, look at me. We all walk out of this.', 'R: All of us.', 'M: Even me, slowly.', 'K: Especially you, slowly.'),

  // ---------------------------------------------------------------- traps, keys, finds
  C('trap', 'R: Spikes. Walk where I walk.', 'M: You walk like a goat on a cliff.', 'R: Then walk like a goat.'),
  C('trap', 'K: That plate there. Nobody step on it.', 'M: Which one?', 'K: The one you just stepped over. Good.'),
  C('key', 'R: A key! For what, though?', 'K: For something someone wanted locked.', 'M: My favourite kind of something.'),
  C('key', 'C: I have the key. Do not let me lose it.', 'R: You never lose anything.', 'C: I have never been this deep before.'),
  C('rise', 'R: It moved. It moved! The coffin moved.', 'K: Then it is a fight. Steady.'),
  C('rise', 'M: In my defence, it looked very dead.', 'C: They always do, Odrin.'),
  C('dead', 'C: Another adventurer. Not long gone.', 'K: Take what they would want us to take.', 'C: And say their name, if we find it.'),
  C('dead', 'R: Their boots are better than mine.', 'C: Wren.', 'R: I am only saying.'),
  C('dead', 'M: There is a journal here. The last page says, "turn back".', 'R: Do we?', 'K: No. But we read the rest of it later.'),

  // ---------------------------------------------------------------- gear changes
  C('equip', 'R: That suits you, Brann.', 'K: It fits. That is all that matters.', 'R: It also suits you.'),
  C('equip', 'M: How do I look?', 'C: Dangerous.', 'M: Excellent. That is what I was going for.'),
  C('equip', 'C: You are wearing a dead man\'s gloves.', 'K: He would not want them wasted.', 'C: You do not know that.', 'K: I would not want them wasted.'),
  C('equip', 'R: New boots. Already better.', 'M: You are walking differently.', 'R: I am walking smugly.')
];

/* one hero muttering to themselves when nobody wants to talk */
export const SOLO = {
  K: ['Steady.', 'Keep the line.', 'Stone, stone and more stone.', 'Should have brought more bread.', 'Old knees, old crypt.', 'Fine. All fine.', 'Watch the left.', 'One more room.'],
  R: ['Thirty-nine. Forty. Forty-one.', 'Hate this place.', 'Too quiet.', 'Wind\'s wrong.', 'Something\'s watching.', 'Nice. A draught.', 'Smells like wet dog and regret.', 'Left. No. Right.'],
  M: ['Hm. Fascinating.', 'Where did I put my...', 'Third age. Definitely third age.', 'My knees disagree with this plan.', 'Must write that down.', 'Remarkable masonry.', 'Ah. A draught.', 'If only I had a chair.'],
  C: ['Light keep us.', 'Steady breaths.', 'Everyone still here. Good.', 'I should check the bandages.', 'Quiet now.', 'Mind your step, all of you.', 'Bless this ugly corridor.', 'Almost there. Probably.']
};

/* short lines when someone changes gear on the spot */
export const EQUIP = {
  self: {K: ['This will do.', 'Better than mine.', 'Mine now.'], R: ['Oh, that is mine.', 'Finders keepers.', 'Perfect fit.'], M: ['Splendid.', 'Ah, much better.', 'This has my name on it. Figuratively.'], C: ['Blessed find.', 'I will take good care of it.', 'That is lovely.']},
  give: {K: ['{to}, catch.', '{to}. Put this on.', 'This is for you, {to}.'], R: ['{to}, here. You need it more.', 'Catch, {to}!', 'Not my style. {to}?'], M: ['{to}, this is clearly meant for you.', 'Take this, {to}. Do not argue.'], C: ['{to}, wear this. Please.', 'For you, {to}.', 'Here, {to}. Stay safe.']},
  thanks: {K: ['My thanks.', 'Good eye.'], R: ['Ooh. Thanks.', 'You shouldn\'t have. Really.'], M: ['How thoughtful.', 'At last, someone appreciates me.'], C: ['Thank you, truly.', 'Oh, that is kind.']}
};

const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
CONVOS.forEach(c => { c.id = hash(c.lines.map(l => l[1]).join('|')); c.cast = [...new Set(c.lines.map(l => l[0]))]; });
export const CLS = {K: 'knight', R: 'ranger', M: 'mage', C: 'cleric'};
export const LETTER = {knight: 'K', ranger: 'R', mage: 'M', cleric: 'C'};

/* question-and-answer themes: any hero can ask, each class answers in its own way.
   Every asker line x answer is its own conversation, so these stretch the library a long way. */
export const THEMES = [
  {ask: ['What will you do with your share?', 'Got plans for the gold?', 'Spending your cut on anything good?'],
   ans: {K: ['New boots. Proper ones.', 'Send most of it home.', 'Pay the smith what I owe him. He has been patient.'], R: ['Horse. A fast one.', 'A month somewhere with windows.', 'Buy every arrow in the market and stare at them lovingly.'], M: ['Books. Rare ones.', 'A chair. A good chair. With a cushion.', 'Ink. Do you know what good ink costs?'], C: ['The orphanage roof leaks.', 'Candles for the chapel. Lots of them.', 'Honestly? A very long bath.']}},
  {ask: ['What made you take up this work?', 'Why do you do this?', 'Ever wonder why we come down here?'],
   ans: {K: ['Someone has to stand in front.', 'I was good at it. Turns out that is enough.', 'My father did. His father did. It sticks.'], R: ['I got bored of hunting rabbits.', 'The pay. And the view, on good days.', 'I ran out of other ideas.'], M: ['Research. Purely academic.', 'Curiosity. It has nearly killed me eleven times.', 'Libraries are expensive, adventure pays.'], C: ['Somebody has to bring people home.', 'The light asked. I said yes.', 'I patched one of you up once. Never stopped.']}},
  {ask: ['What do you miss most, down here?', 'Miss anything from up top?', 'If you could have one thing from home right now?'],
   ans: {K: ['Fresh bread. Warm.', 'A bed that is not stone.', 'Quiet that is not suspicious.'], R: ['Wind.', 'Birds. Even the loud ones.', 'Being able to see the end of anything.'], M: ['My armchair. It knows me.', 'Tea. Proper tea.', 'Daylight on a page.'], C: ['The bells at dawn.', 'A cup of something hot.', 'People who are not bleeding.']}},
  {ask: ['Worst job you ever took?', 'Ever had a contract worse than this?', 'What is the worst place you have been?'],
   ans: {K: ['The Ridge. Three weeks of rain and goblins.', 'Escorting a duke. Worse than goblins.', 'A swamp. I still smell it.'], R: ['A haunted orchard. The apples screamed.', 'Guarding a wedding. Never again.', 'The sewers under Hollowmere. Do not ask.'], M: ['A lecture series. Nobody came.', 'The Sunken Library. Wet books. Tragic.', 'A tower full of mimics. Even the stairs bit.'], C: ['A plague village. We saved most of them.', 'A field hospital in winter.', 'Nursing Odrin through a cold.']}},
  {ask: ['Do you believe in luck?', 'Lucky charm, anyone?', 'Anyone carry something for luck?'],
   ans: {K: ['I believe in shields.', 'A ring from my mother. Not lucky. Just hers.', 'Luck is preparation with a nice name.'], R: ['A rabbit foot. Not lucky for the rabbit.', 'Of course. I am still alive.', 'My first arrowhead. Kept it twelve years.'], M: ['Luck is merely unexplained arithmetic.', 'A button. I forget why.', 'I carry three. Statistically one must work.'], C: ['I carry a prayer. Same thing, better manners.', 'A pebble from the chapel steps.', 'Faith. And spare bandages.']}},
  {ask: ['What is the first thing you will do back at the guild?', 'First thing when we get home?', 'Guild first, or tavern first?'],
   ans: {K: ['Report to the Steward. Then sleep.', 'Polish everything. Then sleep.', 'Eat until I cannot stand.'], R: ['Roof. Sit on the roof. Look at sky.', 'Tavern. Obviously.', 'Sleep for a day and a half.'], M: ['Write everything down before I forget.', 'Bath. Then books. Then bath again.', 'Argue with the Steward about my stipend.'], C: ['Check on the wounded.', 'Chapel, then supper.', 'Sleep with the window open.']}},
  {ask: ['Ever been scared down here?', 'Does any of this frighten you?', 'What scares you most?'],
   ans: {K: ['Every time. That is how you know you are paying attention.', 'Losing someone. Not the dark.', 'Not much. Bees, a little.'], R: ['Tight spaces. And this is all tight spaces.', 'Things that are quiet on purpose.', 'Losing my bow.'], M: ['Running out of things to learn.', 'Spiders. I will not elaborate.', 'Mostly that I left the kettle on.'], C: ['Not being fast enough.', 'Being the last one standing.', 'Bad stitches.']}},
  {ask: ['If you were not doing this, what would you be?', 'Ever think about another life?', 'What would you be, if not this?'],
   ans: {K: ['A farmer. Big fields, short walls.', 'A smith, maybe.', 'Still this. Just with fewer stairs.'], R: ['Courier. Fast, outdoors, alone.', 'A thief. A good one, too.', 'Fletcher. Arrows all day.'], M: ['A librarian, naturally.', 'A baker. Bread is just alchemy you can eat.', 'Retired. Gloriously retired.'], C: ['A midwife.', 'A gardener. Things that grow back.', 'Still a healer. Just with fewer swords around.']}},
  {ask: ['Best meal you ever had?', 'What would you eat right now, if you could?', 'Hungry?'],
   ans: {K: ['Mutton stew at the Ridge camp. Best and worst week of my life.', 'Pie. Any pie.', 'Always.'], R: ['Fresh trout cooked on a stick.', 'Anything I did not have to chew this hard.', 'Starving. Thanks for asking.'], M: ['Honey cake from the summer fair, forty years ago.', 'Something with butter.', 'I could eat a library. Not literally.'], C: ['Soup my mother made.', 'Warm bread with salt.', 'Not until we are out of this room.']}},
  {ask: ['What do you think the Steward is doing right now?', 'Think the Steward misses us?', 'Wonder what the Steward is up to.'],
   ans: {K: ['Planning the next contract.', 'Counting supplies. The Steward is always counting.', 'Worrying, in a very organised way.'], R: ['Sleeping in our beds.', 'Eating our food.', 'Writing everything down about us.'], M: ['Reading my notes without permission.', 'Ignoring my letters.', 'Thinking how cheap we are to run.'], C: ['Praying for us, I hope.', 'Keeping a lamp lit.', 'Pretending not to watch the door.']}}
];
THEMES.forEach((t, i) => t.i = i);
