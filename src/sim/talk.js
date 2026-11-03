/* The conversation engine. Cosmetic: it reads the simulation and never changes it (its dice are the banter stream).
   1. Blackboard: the simulation notes what just happened (a find, a near miss, a boss in sight) as weighted facts that
      fade with time; the guild adds memories of earlier contracts.
   2. Topic choice: every fact is a possible topic, scored by weight, freshness and who is around to talk about it.
      The best one wins; quiet stretches fall back to the written conversations, group questions and muttering.
   3. Voices: each hero speaks in one of the voices of voices.js (gruff, dry, grand, warm, eager, nervous, blunt,
      poetic, devout, sly, cheerful, stoic, and Brynja's own fierce; the founders keep Brann gruff, Wren dry, Odrin grand, Brynja fierce), bent by
      mood, and every line passes through speak() so each hero's own stamp (catchphrase, oath, pet word) shows now and then.
   4. Lines are built from pieces with slots (names, items, bosses, numbers), so the same moment rarely sounds the same.
   5. Turn-taking: two to four turns; a fight cuts a conversation off and it may pick back up afterwards.
   6. Memory: heroes bring up earlier contracts. How they talk to each other nudges their bonds when the contract ends. */
import { CONVOS, SOLO, THEMES } from './banter.js';
import { letterOf, castParts, partsOf, FOUNDER_PART } from './classes.js';
import { hasTrait } from './people.js';
import { voiceFor, speak } from './voices.js';
import { moodExchange } from './mood.js';

/* ---------------------------------------------------------------- blackboard */
const LIFE = {equip: 60, great_loot: 120, gold: 40, cache: 60, trap_spotted: 40, trap_hit: 50, rise: 50, hurt: 60, ally_down: 120,
  boss_seen: 40, boss_down: 150, nat20: 45, save_fail: 40, new_floor: 50, low_potions: 120, camp: 30, interrupt: 45, kills: 60, rescue: 70};
const W0 = {equip: .55, great_loot: .9, gold: .35, cache: .7, trap_spotted: .5, trap_hit: .6, rise: .6, hurt: .7, ally_down: .95,
  boss_seen: .8, boss_down: 1, nat20: .65, save_fail: .45, new_floor: .5, low_potions: .55, camp: .4, interrupt: .55, kills: .4, rescue: .75};
export function note(run, k, data){
  if (!run.bb) run.bb = [];
  run.bb = run.bb.filter(f => f.k !== k || (data && data.who && f.who !== data.who.id));
  run.bb.push(Object.assign({}, data || {}, {k, t: run.t, w: W0[k] || .4, who: data && data.who ? data.who.id : null}));
  if (run.bb.length > 24) run.bb.shift();
}

/* ---------------------------------------------------------------- voices
   Lines per topic per voice id. {a} speaker, {b} the hero it is about or answered, {item} {boss} {n} {floor} {mem}.
   Topics with no hero behind them (boss_seen, boss_down, kills, low_potions, new_floor, camp, memory) never use {b}. */
const T = {
  equip: {
    open: {
      gruff: ["{b}. New {item}. Suits you.", "That {item} fits you better than the last one, {b}.", "Look after that {item}, {b}. It will look after you.", "Strap that {item} tight, {b}."],
      dry: ["Nice {item}, {b}. Did it come with the previous owner?", "{b}, the {item}. Very dashing. Very used.", "Ooh, {b} got the {item}. I want it noted I saw it first.", "{b} in a {item}. The dungeon trembles."],
      grand: ["Ah, the {item}. Respectable workmanship, {b}. Late period, I should think.", "{b}, that {item} is better than anything you could afford.", "A fine {item}. Do try not to lose it in a puddle, {b}."],
      warm: ["Oh, {b}, the {item} looks lovely on you.", "That {item} will keep you safer, {b}. I am glad.", "Look at you, {b}. Proper kit at last."],
      eager: ["{b}! The {item}! Can I hold it? Just once?", "Ooh, a {item}! That is so good, {b}!", "{b}, you look like a proper hero now!"],
      nervous: ["Is the {item} safe, {b}? Not cursed or anything?", "That {item} looks good, {b}. I think. Does it pinch?", "Um, {b}, check the {item} for spiders first."],
      blunt: ["{b}. {item}. Better than your old one.", "Wear the {item}, {b}. Stop admiring it.", "Good. {b} has a {item}. Moving on."],
      poetic: ["The {item} sits on you like dusk on a hill, {b}.", "{b}, that {item} had a story. Now it has you.", "A {item}, {b}. Old hands made it, new hands carry it."],
      devout: ["May the {item} guard you as the Light does, {b}.", "A gift from the deep, {b}. Give thanks for the {item}.", "Bless that {item}, {b}. And the one who wears it."],
      sly: ["Nice {item}, {b}. What would you sell it for?", "{b}, if you ever tire of that {item}, I know a man.", "That {item} is worth a week at the inn, {b}."],
      cheerful: ["Look at {b} in the {item}! Smashing!", "The {item} suits you, {b}. Everything suits you!", "A new {item}, {b}? Best thing all day!"],
      stoic: ["The {item}. Good, {b}.", "{b}. It fits.", "Wear it well, {b}."]
    },
    reply: {
      gruff: ["It will do.", "Holds up. That is what matters.", "Hm. Heavier than it looks."],
      dry: ["I know. I look incredible.", "Finders keepers.", "It squeaks a bit. I like it."],
      grand: ["I accept your admiration.", "It will do until something worthy of me turns up.", "Naturally, I chose it for its historical interest."],
      warm: ["Thank you. I will take care of it.", "It feels a little like luck.", "I will say a word over it tonight."],
      eager: ["I know! Look at it shine!", "Best find ever! Well, this week!", "I am never taking it off."],
      nervous: ["You think so? It feels a bit loose.", "I hope it holds when it counts.", "It is not cursed. I checked. Twice."],
      blunt: ["It works. That is enough.", "Fine. Let us go.", "Better than nothing."],
      poetic: ["It hums when I move. Can you hear it?", "It remembers its last owner. I will be kinder.", "Like wearing someone else's dream."],
      devout: ["The Light provides.", "I give thanks for it.", "I will bless it at the next shrine."],
      sly: ["Not for sale. Yet.", "Make me an offer later.", "Already worked out what it is worth."],
      cheerful: ["I feel brand new!", "Ha! I look wonderful, do I not?", "Lucky me!"],
      stoic: ["It will serve.", "Good.", "We will see."]
    }
  },
  great_loot: {
    open: {
      gruff: ["{b} found something. Look sharp, everyone.", "That is a real piece, {b}. {item}.", "Careful with that, {b}. Things like that get people killed."],
      dry: ["Is that the {item}? {b}, I take back everything I said about you.", "Oh, that is not fair. {b} gets the {item}.", "{b}. {item}. We are rich. Or at least you are."],
      grand: ["Good heavens. The {item}. There are books written about such things.", "{b}, do you know what you are holding? The {item}.", "I have read about the {item}. I did not expect to see it in a hole."],
      warm: ["{b}, that {item} is beautiful.", "The light was with you today, {b}. The {item}.", "Look what {b} found. The {item}. Oh, well done."],
      eager: ["{b}! {b}! That is the {item}! Look at it!", "No way! The {item}! {b}, you legend!", "The {item}! I am telling everyone back home!"],
      nervous: ["That {item} glows, {b}. Is it meant to glow?", "Careful, {b}. Things like the {item} have owners.", "Oh gods, the {item}. Someone will want that back."],
      blunt: ["{b} got the {item}. Good. Keep moving.", "That {item} is worth more than this whole trip.", "The {item}. Do not drop it, {b}."],
      poetic: ["The {item}, {b}. It has waited a long, dark time.", "Look how the {item} drinks the torchlight.", "{b} holds the {item}, and the dark sighs."],
      devout: ["The Light has shown {b} favour. The {item}.", "Such a gift, {b}. Use the {item} well.", "Praise be. The {item}, in {b}'s hands."],
      sly: ["{b}, the {item}. I know three buyers already.", "That {item} buys a house, {b}. A big one.", "Well, well. The {item}. Shares, {b}?"],
      cheerful: ["The {item}! {b}, that is marvellous!", "What luck! {b} found the {item}!", "Ha! The {item}! Today is a good day!"],
      stoic: ["The {item}. Rare.", "{b}. A good find.", "Keep it close, {b}."]
    },
    reply: {
      gruff: ["Lucky. Now eyes forward.", "Guild property. Mostly.", "It is heavier than it looks. Good."],
      dry: ["Mine. Mine mine mine.", "I will let you touch it. Once.", "Told you this hole was worth it."],
      grand: ["Of course I found it. I knew where to look.", "It practically called to me.", "I shall write a monograph about it."],
      warm: ["I can hardly believe it.", "We should share our luck. Tonight, at the hall.", "It is meant for one of us. I can feel it."],
      eager: ["I know! I can barely hold still!", "Can you believe it? Me!", "Wait until the hall sees this!"],
      nervous: ["I am scared to touch it.", "What if I break it?", "Please nobody tell the dead."],
      blunt: ["Mine now.", "Good. Next.", "Pack it. Let us go."],
      poetic: ["It sings, very softly.", "It is older than the hill above us.", "Like holding a held breath."],
      devout: ["Not mine. The Light's.", "I am only its keeper.", "Blessed. Truly blessed."],
      sly: ["Finders keepers, as the saying goes.", "Its price just went up.", "I will remember who said shares."],
      cheerful: ["Ha! Best day of my life!", "I could dance! I might!", "Lucky, lucky me!"],
      stoic: ["It is only a thing.", "It will serve.", "Onward."]
    },
    chime: {
      gruff: ["Keep your mind on the job.", "Do not get greedy now.", "Good find. Now quiet."],
      dry: ["And I get nothing. Again.", "Do I hear a share being offered?", "Lovely. Another thing to carry."],
      grand: ["Remarkable. Truly.", "I want to study it later.", "A museum piece."],
      warm: ["What a day.", "Bless.", "Oh, how lovely."],
      eager: ["Can I hold it after?", "Wow. Just wow.", "This is the best guild!"],
      nervous: ["Is anyone else worried?", "Let us leave before something wakes.", "Should it be humming?"],
      blunt: ["Enough staring.", "Pack it and move.", "Worth the walk."],
      poetic: ["A star in the mud.", "Some things are worth the dark.", "The dark gives, sometimes."],
      devout: ["Give thanks, all of us.", "A blessing, plain and true.", "Light be thanked."],
      sly: ["I want it on record I was here.", "That is a lot of coin.", "Somebody count the shares."],
      cheerful: ["What a find!", "Ha! Wonderful!", "Best. Find. Ever."],
      stoic: ["Good.", "Eyes forward.", "So it goes."]
    }
  },
  gold: {
    open: {
      gruff: ["That is {n} gold. Into the pouch.", "Count it later, {b}.", "{n} gold. Good haul, {b}."],
      dry: ["A good {n} gold, and the Steward will want it all.", "I heard coins. Do not lie to me, {b}.", "{n} gold. I will pretend I did not see it."],
      grand: ["Some {n} gold pieces. Old mint. Fascinating.", "Coins, {b}? How quaint.", "{n} gold. Older than the kingdom, these coins."],
      warm: ["That is {n} gold for the guild. Good.", "That will pay for bread for a month.", "Well found, {b}. {n} gold for the hall."],
      eager: ["{n} gold! {b}, we are rich!", "Coins! {n} of them! I counted!", "{b} found {n} gold! Again!"],
      nervous: ["{n} gold. Someone will notice that is gone.", "Is that {n} gold? Should we leave some?", "Um, {b}, coins near bones are bad luck."],
      blunt: ["{n} gold. Bag it, {b}.", "{n} gold. Good. Move on.", "Gold. {n}. Done."],
      poetic: ["{n} gold, cold as old moonlight.", "Coins, {b}, warm from a dead man's hand.", "{n} little suns in the dark."],
      devout: ["{n} gold. Tithe first, {b}.", "The Light provides, {n} gold of it.", "Use it well, {b}. Coin tests the soul."],
      sly: ["{n} gold. Some of it was always mine.", "{b}, did you count the {n} slowly? I did not.", "{n} gold. The Steward need not know all."],
      cheerful: ["{n} gold! Drinks for everyone!", "Ha! {n} gold, {b}! Lovely jingle!", "Coins! Hear that? {n} gold!"],
      stoic: ["{n} gold.", "Coin. {n}.", "Bag it, {b}."]
    },
    reply: {
      gruff: ["Counted.", "Steward gets it. All of it.", "Into the pouch."],
      dry: ["Mostly all of it.", "I counted twice. Out loud.", "Every coin counted. Mostly."],
      grand: ["Money is so vulgar. Give it here.", "I shall keep it safe. In my sleeve.", "Coin is merely metal with opinions."],
      warm: ["For the hall.", "Someone needs it more than we do.", "It will feed a few mouths."],
      eager: ["I heard it first!", "So shiny!", "Can I carry the pouch?"],
      nervous: ["Do not drop it. It echoes.", "Quietly. Please.", "I hope the owner is not coming back."],
      blunt: ["Fine.", "Bagged.", "Good. Go."],
      poetic: ["It sings when it falls.", "Cold coin, warm hearts.", "Gold forgets its owners fast."],
      devout: ["A tenth to the shrine.", "Blessed be the giver.", "For the hall and the poor."],
      sly: ["Counted. Roughly.", "The Steward trusts us. Sweet.", "My pockets were empty anyway."],
      cheerful: ["Lovely sound, that.", "Ha! More!", "Good, good, good!"],
      stoic: ["For the hall.", "It is counted.", "Hm."]
    }
  },
  cache: {
    open: {
      gruff: ["{b} found a stash. Good eyes.", "Loose stone, {b}? Open it slowly.", "Hidden stash, {b}. Mind the lid."],
      dry: ["Hidden stash. Of course it was me. Wait, it was {b}?", "A cache, {b}. People hide the best things under floors.", "A cache. And here I was having a dull day."],
      grand: ["Someone hid this, {b}. People only hide things worth having.", "A cache. How deliciously secretive.", "Concealed stores, {b}. A classic of the genre."],
      warm: ["How did you even see that, {b}?", "Someone left this hoping to come back for it. Poor soul.", "Oh, {b}, you clever thing."],
      eager: ["{b} found a secret! A real secret!", "Hidden stuff! {b}, how did you know?", "A stash! Open it, open it!"],
      nervous: ["{b}, hidden things are hidden for a reason.", "What if it is a trap, {b}?", "Slowly, {b}. Please, slowly."],
      blunt: ["Good find, {b}. Open it.", "Loose stone. Stash. Nice, {b}.", "{b}. Empty it, quick."],
      poetic: ["Someone's secret, {b}, kept for no one.", "The floor kept a promise, {b}.", "A hiding place, {b}, holding its breath."],
      devout: ["Forgive us, whoever hid this.", "{b}, what was hidden is now found.", "A small mercy under the floor."],
      sly: ["{b}, a stash! My favourite word.", "Nobody hides junk, {b}.", "Oh, {b}. You have the gift."],
      cheerful: ["{b}, you clever clogs!", "A secret stash! Brilliant!", "Ha! Treasure under the floor!"],
      stoic: ["A cache. Good, {b}.", "Well found.", "Open it, {b}."]
    },
    reply: {
      gruff: ["Saw the dust was wrong.", "Floors do not usually move.", "Old habit. Check every stone."],
      dry: ["I see everything. It is a burden.", "The mortar was too new. Amateurs.", "Dust lies. I do not."],
      grand: ["Observation, my friends. Pure observation.", "I felt the draught. Science.", "Deduction, purely."],
      warm: ["I just had a feeling.", "The light guided me. Or the draught.", "Someone hoped. I found it."],
      eager: ["I just knew!", "My first secret stash!", "There might be more!"],
      nervous: ["I nearly did not say anything.", "I hope nobody misses it.", "It might have been a trap. Lucky."],
      blunt: ["The stone was loose.", "Saw it. Took it.", "Easy."],
      poetic: ["The stone whispered.", "It wanted finding.", "The floor sighed when I looked."],
      devout: ["I was shown it.", "Guided, I think.", "Thanks be."],
      sly: ["Hiding spots are my trade.", "Takes one to know one.", "Never trust a floor."],
      cheerful: ["Lucky me!", "Ha! Easy peasy!", "What a treat!"],
      stoic: ["I looked.", "It was there.", "Hm."]
    }
  },
  trap_spotted: {
    open: {
      gruff: ["Trap. Step where I step.", "Spikes ahead. Good eyes, {b}.", "Good eyes, {b}. Single file."],
      dry: ["Plate in the floor. Nobody dance.", "Trap. Walk around it like sensible people.", "{b} found a trap. Before a foot did, for once."],
      grand: ["A pressure plate. Primitive, but sincere.", "Do mind the rather obvious trap, everyone.", "A crude snare, {b}. Well observed."],
      warm: ["There is a trap there. Everyone careful, please.", "Thank you, {b}. My feet are grateful.", "Careful, loves. {b} saw a trap."],
      eager: ["Trap! {b} spotted a trap! So good!", "Ooh, a real trap! Good eyes, {b}!", "Look, a plate in the floor! Nobody step!"],
      nervous: ["A trap. Of course there is a trap.", "{b}, are there more? There are more.", "I was about to step there. I really was."],
      blunt: ["Trap. Go round.", "{b} saw a trap. Everyone, around.", "Plate. Left side. Avoid it."],
      poetic: ["The floor wears a smile with teeth.", "{b} saw the dark's little joke.", "A trap, laid like a love letter."],
      devout: ["Bless your eyes, {b}.", "The Light showed {b} the snare.", "Walk with care. Evil hides in stone."],
      sly: ["Nice trap. Who sets these? I want tips.", "{b} found it. I was testing you.", "A trap, {b}. Free lesson."],
      cheerful: ["Ha! Trap spotted! Well done, {b}!", "Nobody gets caught today!", "{b} saves our toes again!"],
      stoic: ["Trap.", "Around it.", "Good eyes, {b}."]
    },
    reply: {
      gruff: ["Noted.", "Around it, then.", "Single file."],
      dry: ["I always see them.", "Obviously.", "You are welcome, as always."],
      grand: ["I was about to point it out.", "I saw it first. I simply chose silence.", "Simple, once one knows where to look."],
      warm: ["Careful, all of you.", "Bless your eyes.", "Hold hands if you need to."],
      eager: ["Did you see that? I saw it!", "I want to find the next one!", "My first trap!"],
      nervous: ["There will be more.", "My heart.", "Step exactly where I stepped."],
      blunt: ["Go.", "Around. Now.", "Move on."],
      poetic: ["The stone kept its secret badly.", "A trap is a patient thing.", "Its teeth stay hungry today."],
      devout: ["Thanks be.", "We are watched over.", "Walk in the Light."],
      sly: ["I would have set it better.", "Amateur work.", "Good thing I am here."],
      cheerful: ["Easy!", "Ha! Not today, trap!", "Toes saved!"],
      stoic: ["Yes.", "Go on.", "Mind it."]
    }
  },
  trap_hit: {
    open: {
      gruff: ["{b}. Walk it off.", "Watch your feet, {b}.", "Up, {b}. Keep your eyes low."],
      dry: ["That looked like it hurt, {b}.", "Well, now we know where the trap is.", "Found the trap, {b}. Personally."],
      grand: ["You found the trap, {b}. With your foot.", "An excellent demonstration, {b}. Do not do it again.", "{b}, that floor was clearly suspicious."],
      warm: ["{b}! Hold still, let me look.", "Oh, {b}. Sit, I will bind it.", "Oh, love. Let me see your leg, {b}."],
      eager: ["{b}! Are you all right? That was loud!", "Whoa, {b}! That looked like it hurt!", "{b} stepped right on it! Ouch!"],
      nervous: ["Oh no, {b}. I knew it. I knew it.", "{b}, are you hurt? Is it poison?", "That could have been me, {b}."],
      blunt: ["{b}. Watch the floor.", "Get up, {b}.", "That was careless, {b}."],
      poetic: ["The floor bit you, {b}. It was hungry.", "{b}, you found where the dark keeps its teeth.", "Blood on old stone, {b}. It remembers."],
      devout: ["Light mend you, {b}.", "Be still, {b}. I will pray over it.", "{b}, the path tests us all."],
      sly: ["{b}, I would have charged for that warning.", "Well, {b}, now we know.", "Bold plan, {b}."],
      cheerful: ["Up you get, {b}! Nearly missed it!", "Ooh, {b}! Still in one piece!", "Shake it off, {b}! You are fine!"],
      stoic: ["{b}. Up.", "It happens.", "Walk on, {b}."]
    },
    reply: {
      gruff: ["It is nothing.", "Barely scratched.", "Walking it off."],
      dry: ["I meant to do that.", "Ow. Ow. Fine.", "The floor and I disagree."],
      grand: ["A minor setback for science.", "That was undignified.", "I was testing it. For you."],
      warm: ["I am all right, really.", "Just a scratch, love.", "Do not fuss. Well, a little."],
      eager: ["I am fine! Totally fine!", "That was actually exciting!", "Ow! Still worth it!"],
      nervous: ["Is it bleeding? It is bleeding.", "I knew it. I just knew it.", "I need a moment. Please."],
      blunt: ["It is nothing. Go.", "Leg works. Move.", "Fine."],
      poetic: ["The stone bit, and I bled a little song.", "A small red verse.", "It will scar. I like scars."],
      devout: ["I offer up the pain.", "A lesson, humbly taken.", "The Light will mend it."],
      sly: ["I wanted the sympathy.", "I will bill the dungeon.", "Nobody saw that."],
      cheerful: ["Ha! Ow! Ha!", "Just a nip!", "Still smiling!"],
      stoic: ["It is little.", "Walk on.", "It passes."]
    }
  },
  rise: {
    open: {
      gruff: ["Told you to leave the coffins shut.", "Dead stay dead. Usually.", "{b}. Next time, leave the lid."],
      dry: ["So the coffins are not empty. Good to know.", "Who opened the coffin? Hands up.", "Lovely, {b}. You woke a neighbour."],
      grand: ["Ah. A lingering soul. Rude, but scholarly.", "Well, that is what we get for curiosity.", "{b}, you have disturbed the departed. Again."],
      warm: ["Rest, poor thing. Rest.", "That one should have stayed asleep.", "Oh, poor soul. {b}, step back."],
      eager: ["{b} woke one up! It is moving!", "It got up! {b}, it got up!", "A walking corpse! Like the stories!"],
      nervous: ["I said not to open it. I said.", "{b}, why would you touch the coffin?", "It is moving. Why is it moving?"],
      blunt: ["{b}. Stop opening coffins.", "Dead thing up. Put it down.", "Told you. Shut lids stay shut."],
      poetic: ["It rose, {b}, like a bad memory.", "The dead dream badly here.", "You knocked, {b}, and the dark answered."],
      devout: ["Return to your rest, poor soul.", "{b}, we do not disturb the dead.", "Light, give this one peace."],
      sly: ["{b}, was there anything in it at least?", "Coffins come with guards. Who knew?", "Worth it if there was a ring."],
      cheerful: ["Well! That woke us all up!", "Ha! A lively one!", "Up and about! Rude, but lively!"],
      stoic: ["The dead rise. We put them down.", "Shields.", "It walks. Not for long."]
    },
    reply: {
      gruff: ["Next time we leave it.", "Shields first, then lids.", "Lesson taken."],
      dry: ["It was asking for it.", "I did not open it. Mostly.", "In my defence, it looked comfy."],
      grand: ["Worth it. Science.", "I regret nothing.", "A valuable observation."],
      warm: ["May it rest now.", "I will say a word for it.", "Sleep now, poor thing."],
      eager: ["That was terrifying! Again?", "I did not know they could do that!", "Best coffin yet!"],
      nervous: ["I will never touch one again.", "Sorry. Sorry. Sorry.", "Is it gone? Is it truly gone?"],
      blunt: ["It was down quick.", "It is dead again.", "Fine. My fault."],
      poetic: ["It went back to its dreaming.", "Dust to dust, twice over.", "It only wanted the light."],
      devout: ["May it find peace.", "Forgive me, departed one.", "Back to the earth."],
      sly: ["There was a ring. Worth it.", "I regret very little.", "Risk and reward, friends."],
      cheerful: ["Ha! Back to sleep, then!", "All tidy now!", "No harm done!"],
      stoic: ["It rests.", "Done.", "Lesson learned."]
    }
  },
  hurt: {
    open: {
      gruff: ["{b}. You are bleeding. Fall back next time.", "Stay behind me, {b}.", "{b}. Bind that before it stiffens."],
      dry: ["{b}, you look terrible.", "Do not die, {b}. I am not carrying you.", "{b}, you are leaking."],
      grand: ["{b}, you look rather the worse for wear.", "One does need blood on the inside, {b}.", "{b}, I recommend not bleeding."],
      warm: ["{b}, let me see that. Now.", "Breathe, {b}. You are all right.", "Oh, {b}. Come here, sweetheart."],
      eager: ["{b}! You are bleeding! A lot!", "{b}, are you all right? Say yes!", "That looked awful, {b}!"],
      nervous: ["{b}, that is a lot of blood. Is it?", "Oh no, {b}. Sit down. Can you sit?", "{b}, please do not faint. Please."],
      blunt: ["{b}. Bandage. Now.", "You are hurt, {b}. Fix it.", "{b}, stay back next fight."],
      poetic: ["{b}, you bleed red as a sunset.", "{b}, the dark has marked you.", "Your blood writes on the stone, {b}."],
      devout: ["Light knit your wounds, {b}.", "Be still, {b}. Let grace work.", "{b}, rest. You are in good hands."],
      sly: ["{b}, you look worse than my debts.", "Bleed on the enemy, {b}. Not my boots.", "{b}, who did that? I want a word."],
      cheerful: ["Chin up, {b}! It is only a scratch!", "{b}, you will heal in no time!", "Hang on, {b}! Nearly there!"],
      stoic: ["{b}. Bind it.", "Breathe, {b}.", "You will live, {b}."]
    },
    reply: {
      gruff: ["I have had worse.", "It is nothing.", "Bind it. Done."],
      dry: ["I am fine. Stop looking at me.", "I meant to bleed on that.", "Blood is overrated."],
      grand: ["Merely a flesh wound. Several.", "I shall live. Probably.", "A badge of scholarship."],
      warm: ["Thank you. It stings.", "I will mend.", "It is better already."],
      eager: ["I am fine! Mostly!", "It will make a good scar, right?", "I can still fight!"],
      nervous: ["Is it bad? Tell me it is not bad.", "I think I need to sit.", "Just... give me a moment."],
      blunt: ["I am fine. Move.", "Leave it.", "Bandage. Then go."],
      poetic: ["Only a red ribbon.", "Pain is a loud teacher.", "I feel it singing."],
      devout: ["I offer it up.", "Grace will mend it.", "Thanks be. I live."],
      sly: ["I will send them a bill.", "Worth it. Probably.", "Do not tell the Steward."],
      cheerful: ["Ha! Barely felt it!", "Still standing!", "A scratch! Just a scratch!"],
      stoic: ["It is a scratch.", "I will heal.", "Go on."]
    }
  },
  ally_down: {
    open: {
      gruff: ["{b} went down. We do not let that happen again.", "On your feet, {b}. Slowly.", "{b}. Up. Slow. Good."],
      dry: ["{b} gave us a scare.", "We nearly lost {b} back there.", "{b}, that was a poor place for a nap."],
      grand: ["{b} fell. I did not care for that at all.", "That was far too close, {b}.", "{b}, you alarmed us all terribly."],
      warm: ["{b}, I thought I had lost you.", "Stay with me, {b}. Always.", "{b}, my heart stopped. Do not do that."],
      eager: ["{b}! You are up! You scared me!", "{b}, I thought that was it! Never again!", "You came back, {b}! Ha!"],
      nervous: ["{b}, I thought you were dead. Truly.", "Please never do that again, {b}.", "{b}, I could not breathe when you fell."],
      blunt: ["{b} fell. Fix your footing.", "{b}. Up. Stay up.", "You went down, {b}. Not again."],
      poetic: ["{b}, you went somewhere dark for a moment.", "We nearly sang for you, {b}.", "{b}, you came back from the edge."],
      devout: ["The Light returned you, {b}.", "{b}, someone above wants you here.", "Praise be. {b} is with us."],
      sly: ["{b}, you nearly left owing me coin.", "Not yet, {b}. You owe me a drink.", "{b} cheated death. Teach me."],
      cheerful: ["{b} is back! Ha! Tough as boots!", "Up again, {b}! You never stay down!", "{b}, welcome back!"],
      stoic: ["{b}. Good. Up.", "You fell. You rose.", "Stay close, {b}."]
    },
    reply: {
      gruff: ["I am up. That is what counts.", "Will not happen twice.", "Lesson learned."],
      dry: ["I was resting. Strategically.", "I am fine. Stop fussing.", "Just checking the floor."],
      grand: ["A temporary indignity.", "I was merely studying the floor.", "I was in no real danger."],
      warm: ["I am here. Thank you.", "The light was not ready for me yet.", "I am here. Do not cry."],
      eager: ["I am back! I am back!", "That was too close!", "I saw a light! Or a torch."],
      nervous: ["I am never going near that again.", "I am shaking. Is that normal?", "Please do not let me fall again."],
      blunt: ["I am up. Go.", "My fault. Move on.", "It will not happen again."],
      poetic: ["It was quiet down there.", "I heard music, far away.", "The dark let go of me."],
      devout: ["Not my hour yet.", "The Light held me.", "Thanks be. Thanks be."],
      sly: ["Death and I have an arrangement.", "Not today. I am owed things.", "I was haggling with it."],
      cheerful: ["Ha! Cannot get rid of me!", "Up and dancing!", "Still here!"],
      stoic: ["I am up.", "It passed.", "Go on."]
    },
    chime: {
      gruff: ["We hold the line together.", "Nobody stays down.", "Close ranks."],
      dry: ["Next time, duck.", "You owe the healer a drink.", "Try staying upright."],
      grand: ["Most unpleasant.", "Let us not repeat that.", "Let us all remain upright."],
      warm: ["Thank the light.", "We look after each other.", "Stay close, all of you."],
      eager: ["Nobody else fall! Promise!", "Phew!", "Too close!"],
      nervous: ["My heart cannot take it.", "Can we go slower?", "Please, everyone, careful."],
      blunt: ["Watch each other.", "Tighter.", "Nobody else."],
      poetic: ["The dark took a breath and gave back.", "A near thing.", "We are a fragile song."],
      devout: ["Light be thanked.", "We are kept.", "Praise be."],
      sly: ["Two drinks owed now.", "Not losing anyone today.", "Death can wait."],
      cheerful: ["Back together!", "Ha! All here!", "That's the spirit!"],
      stoic: ["Together.", "Hold.", "We go on."]
    }
  },
  boss_seen: {
    open: {
      gruff: ["That is it. {boss}. Shields up, heads clear.", "We know our work. {boss} goes down like the rest.", "{boss}. Stay on me. Nobody runs."],
      dry: ["So that is {boss}. Bigger than the stories.", "I do not like the look of {boss}.", "{boss}. Wonderful. Just what I wanted."],
      grand: ["{boss}. I have read about this one. Do as I say.", "Remarkable. {boss}. Do try to survive, everyone.", "{boss}. Observe it carefully, then kill it."],
      warm: ["Light keep us. That is {boss}.", "Stay close to me. {boss} is no ordinary foe.", "That is {boss}. Stay together, loves."],
      eager: ["That is {boss}! The actual {boss}!", "{boss}! I have heard songs about it!", "Look at the size of {boss}!"],
      nervous: ["That is {boss}. That is really {boss}.", "Oh gods. {boss}. Is it too late to leave?", "I do not want to fight {boss}. I will."],
      blunt: ["{boss}. Kill it.", "There. {boss}. Plan as usual.", "{boss}. Big. Slow. Hit it."],
      poetic: ["{boss}, waiting like a storm in a jar.", "There it sits. {boss}, the end of the road.", "{boss}. The dark wears its crown."],
      devout: ["Light, stand with us against {boss}.", "{boss}. We are not alone in this.", "Pray now. {boss} awaits."],
      sly: ["{boss}. What is it guarding? Hm?", "{boss}. Big things guard big hoards.", "Bet you a gold {boss} has a weak side."],
      cheerful: ["{boss}! Here we go, then!", "Ha! {boss}! Just our size!", "Big one! {boss}! Let us have it!"],
      stoic: ["{boss}.", "There it is. {boss}.", "{boss}. We begin."]
    },
    reply: {
      gruff: ["On me.", "Together, then.", "Shields first."],
      dry: ["Fine. Let us dance.", "I will be at the back. Shooting.", "Cannot wait."],
      grand: ["Splendid. Let us begin.", "Do try not to block my line of sight.", "Follow my lead."],
      warm: ["We can do this.", "I am with you.", "Together, always."],
      eager: ["Let us go!", "Yes! Finally!", "I am ready! So ready!"],
      nervous: ["I will try.", "Stay near me. Please.", "Right. Right. Breathe."],
      blunt: ["Go.", "Kill it.", "Hit it hard."],
      poetic: ["Let us write its last verse.", "To the end of the song.", "The dark has met us."],
      devout: ["Light guide our hands.", "Amen.", "We go in faith."],
      sly: ["Watch for its hoard.", "First pick of the loot is mine.", "After you."],
      cheerful: ["Let us do it!", "Ha! Here we go!", "With a smile!"],
      stoic: ["Yes.", "Now.", "Hold."]
    }
  },
  boss_down: {
    open: {
      gruff: ["{boss} is down. Good work. All of you.", "That is {boss} done.", "{boss} is dead. Well fought."],
      dry: ["We did it. {boss}! We actually did it.", "Ha! Who is the best guild? We are.", "{boss}, gone. I barely broke a sweat. Barely."],
      grand: ["{boss}, vanquished. I shall write this down.", "A historic moment. {boss} has fallen.", "{boss} lies vanquished. As I predicted."],
      warm: ["Thank the light. {boss} is gone.", "You were all so brave.", "{boss} is gone. Everyone, come here."],
      eager: ["{boss} is DOWN! We did it!", "We beat {boss}! Me! Us!", "Did you see {boss} fall? Did you?"],
      nervous: ["Is {boss} really dead? Poke it.", "{boss} is down. I think. Is it?", "We... we did it? {boss} is gone?"],
      blunt: ["{boss} dead. Good. Loot it.", "{boss} is done. Next.", "Down. {boss} is finished."],
      poetic: ["{boss} falls, and the dark goes quiet.", "So ends {boss}. A song for later.", "{boss} sleeps. Let it dream of us."],
      devout: ["{boss} is fallen. Light be praised.", "Rest, {boss}, and trouble no one.", "We were kept. {boss} was not."],
      sly: ["{boss} is down. Now, the hoard.", "{boss} dead. Who checks the pockets?", "That is {boss}. Payday."],
      cheerful: ["{boss} is done! Hooray!", "Ha! Goodbye, {boss}!", "We did it! What a team!"],
      stoic: ["{boss} is down.", "It is done.", "{boss}. Finished."]
    },
    reply: {
      gruff: ["Do not get soft now.", "Patch up. Then onward.", "Count heads."],
      dry: ["Drinks are on {a}.", "I want that on a banner.", "Took its time dying."],
      grand: ["Naturally. My plan worked.", "Mostly my doing, but well done.", "History will note my part."],
      warm: ["Rest a moment, all of you.", "I am so proud of us.", "Thank you, all of you."],
      eager: ["Best day ever!", "Again! Let us find another!", "I want to tell everyone!"],
      nervous: ["I can stop shaking now.", "Are we sure it is dead?", "I need to sit down."],
      blunt: ["Good. Loot.", "Next.", "Done."],
      poetic: ["The silence is beautiful.", "A song ends, another begins.", "Hear how the dark weeps."],
      devout: ["Light be praised.", "We were watched over.", "Amen, amen."],
      sly: ["Who is checking the pockets?", "Now the fun part.", "Where is its treasure?"],
      cheerful: ["Ha! Brilliant!", "What a team!", "Wonderful!"],
      stoic: ["It is over.", "Good.", "Rest."]
    },
    chime: {
      gruff: ["Good work.", "Stay sharp anyway.", "Proud of you."],
      dry: ["Best day ever.", "Banner. I want a banner.", "We are unstoppable. Mostly."],
      grand: ["History, made.", "Note the date.", "A triumph."],
      warm: ["Bless us all.", "We did it together.", "My brave ones."],
      eager: ["Woo!", "I will never forget this!", "Banners! Songs!"],
      nervous: ["We lived!", "Is it over?", "Oh, thank the gods."],
      blunt: ["Good riddance.", "Move on.", "Loot first."],
      poetic: ["A good death, for it.", "The stones will remember.", "Quiet, at last."],
      devout: ["Praise be.", "Kept by grace.", "Glory to the Light."],
      sly: ["Payday.", "Pockets first.", "Ha. Rich."],
      cheerful: ["Hooray!", "Ha ha!", "Splendid!"],
      stoic: ["Finished.", "So.", "Rest now."]
    }
  },
  nat20: {
    open: {
      gruff: ["Clean dodge, {b}.", "Lucky, {b}. Or good. I will take either.", "{b}. That should have hit you."],
      dry: ["{b}, did you just jump over that?", "How did you get out of that, {b}?", "{b}, you are luckier than you deserve."],
      grand: ["A truly improbable escape, {b}.", "{b}, the odds were against you. Odds are overrated.", "{b}, that was quite absurdly lucky."],
      warm: ["The light was with you, {b}!", "Oh, {b}, you nearly gave me a fright.", "Oh, {b}! I could not look!"],
      eager: ["{b}! That was amazing! How?!", "Did you see {b} dodge that? Did you?", "{b}, teach me that! Please!"],
      nervous: ["{b}, I thought that had you. I truly did.", "How are you alive, {b}?", "{b}, do not do that to me."],
      blunt: ["Lucky, {b}. Do not count on it.", "Good dodge, {b}.", "{b}. Fast. Good."],
      poetic: ["{b}, you moved like smoke.", "Luck kissed you there, {b}.", "{b}, the blow passed you like a ghost."],
      devout: ["The Light turned that aside, {b}.", "{b}, you are watched over.", "A blessing, {b}. Plain as day."],
      sly: ["{b}, I want your luck. Name a price.", "{b}, you lucky dog.", "Luck likes you, {b}. Share her."],
      cheerful: ["Ha! {b}, you slippery eel!", "What a dodge, {b}!", "{b} shrugs it off! Ha!"],
      stoic: ["Lucky, {b}.", "Well moved.", "{b}. Good."]
    },
    reply: {
      gruff: ["Training.", "Saw it coming.", "Feet first, always."],
      dry: ["Natural talent.", "Pure skill. Mostly.", "I meant to do that."],
      grand: ["Calculated. Entirely.", "I simply knew where to stand.", "Precisely as planned."],
      warm: ["Someone is watching over me.", "I hardly know how.", "Someone was looking out for me."],
      eager: ["I do not know how either!", "Did you see? Did you see?", "Again! Do it again!"],
      nervous: ["I closed my eyes.", "I think I am going to be sick.", "That was luck. Only luck."],
      blunt: ["Moved.", "Saw it.", "Lucky."],
      poetic: ["The wind owed me one.", "I danced with it.", "The dark blinked."],
      devout: ["Not me. Grace.", "Thanks be.", "Watched over."],
      sly: ["Luck is a skill.", "I always land on my feet.", "Never bet against me."],
      cheerful: ["Ha! Missed me!", "Too quick!", "Lucky me!"],
      stoic: ["It missed.", "Hm.", "Luck."]
    }
  },
  save_fail: {
    open: {
      gruff: ["{b}, move faster next time.", "You stood in it, {b}.", "{b}. Faster feet."],
      dry: ["{b}, the glowing floor means move.", "Did you not see that coming, {b}?", "{b}, the glow was a hint."],
      grand: ["{b}, when the floor glows, one leaves it.", "A pity, {b}. Too slow by half a heartbeat.", "{b}, I did warn you. Silently."],
      warm: ["Oh, {b}. Let me see.", "Hold on, {b}, I have you.", "{b}, come here. Let me look."],
      eager: ["{b}! Move next time! Like, quicker!", "Ouch! {b}, you all right?", "{b}, that thing caught you!"],
      nervous: ["{b}, that hit you. Is it bad?", "Oh no, {b}. Are you burned?", "{b}, are you all right? You are not."],
      blunt: ["{b}. You were too slow.", "Move sooner, {b}.", "{b}, watch the ground."],
      poetic: ["{b}, the fire found you first.", "{b}, you stood where the dark was singing.", "It caught you, {b}, as rain catches a moth."],
      devout: ["Light shield you, {b}.", "{b}, hold. Grace is near.", "{b}, breathe. You are kept."],
      sly: ["{b}, rule one: do not stand in it.", "{b}, that cost you. Literally.", "{b}, I saw that coming. Nobody asked."],
      cheerful: ["Oops! Up you get, {b}!", "{b}, you will be right as rain!", "Shake it off, {b}! Next time!"],
      stoic: ["{b}. Move sooner.", "It caught you.", "Endure, {b}."]
    },
    reply: {
      gruff: ["Noted.", "Will not happen again.", "Too slow. Will fix it."],
      dry: ["It moved. The floor moved.", "Thanks for the advice.", "I was admiring it."],
      grand: ["I was distracted by its architecture.", "Most undignified.", "An academic interest, only."],
      warm: ["I tried, I really did.", "I will be quicker.", "Next time, love."],
      eager: ["I will be faster! Promise!", "That stung!", "Next time I will jump!"],
      nervous: ["I froze. I just froze.", "I am sorry. I am so sorry.", "It hurts. It really hurts."],
      blunt: ["I know.", "Slow. My fault.", "Next time."],
      poetic: ["It kissed me with fire.", "I was dreaming.", "A slow heartbeat."],
      devout: ["I accept it.", "A trial.", "I will pray for quicker feet."],
      sly: ["Bad luck. Not bad skill.", "That one was rigged.", "I will get it back."],
      cheerful: ["Ha! Ow!", "Just a tickle!", "I am all right!"],
      stoic: ["So it goes.", "It passes.", "I endure."]
    }
  },
  new_floor: {
    open: {
      gruff: ["Floor {floor}. Same drill.", "Deeper. Keep your spacing.", "Floor {floor}. Watch the corners."],
      dry: ["Floor {floor}. It smells worse already.", "Down we go. Again.", "Floor {floor}. Because the last one was so nice."],
      grand: ["Floor {floor}. The masonry is older here. Much older.", "Deeper we go, into history.", "Floor {floor}. Note the change in stonework."],
      warm: ["Floor {floor}. Light, walk with us.", "Deeper. Stay close, everyone.", "Floor {floor}. Hold on to each other."],
      eager: ["Floor {floor}! Deeper than ever!", "Down to floor {floor}! What is down here?", "Floor {floor}! I bet it is huge!"],
      nervous: ["Floor {floor}. It is darker. Is it darker?", "Do we have to go down to floor {floor}?", "Floor {floor}. I can hear things."],
      blunt: ["Floor {floor}. Go.", "Floor {floor}. Same plan.", "Down. Floor {floor}."],
      poetic: ["Floor {floor}, and the dark gets older.", "Floor {floor}. The air tastes of old secrets.", "Down to floor {floor}, where light forgets."],
      devout: ["Floor {floor}. Light go before us.", "We go down in faith. Floor {floor}.", "Floor {floor}. Keep your prayers close."],
      sly: ["Floor {floor}. Deeper means richer.", "Floor {floor}. The good stuff is always low.", "Floor {floor}. Smell that? Treasure."],
      cheerful: ["Floor {floor}! Onwards and downwards!", "Floor {floor}! New sights!", "Ha! Floor {floor}! Lovely!"],
      stoic: ["Floor {floor}.", "Deeper.", "Floor {floor}. On."]
    },
    reply: {
      gruff: ["Hm.", "Lead on.", "Stay tight."],
      dry: ["I miss the sky.", "Lovely. More stairs.", "Thrilling."],
      grand: ["Fascinating.", "Do keep up.", "Splendid masonry."],
      warm: ["Together.", "We will be fine.", "Step carefully."],
      eager: ["Race you!", "Yes!", "I want to see everything!"],
      nervous: ["Right behind you.", "Stay together. Please.", "I do not like stairs."],
      blunt: ["Go.", "Keep up.", "Watch the steps."],
      poetic: ["Down, into the old dark.", "Like falling into a well of stars.", "Listen to it breathe."],
      devout: ["In faith.", "Light walk with us.", "Amen."],
      sly: ["Lead the way. I will watch your back.", "Eyes out for loose stones.", "Richer by the step."],
      cheerful: ["Here we go!", "Lovely!", "Adventure!"],
      stoic: ["On.", "Down.", "Yes."]
    }
  },
  low_potions: {
    open: {
      gruff: ["Only {n} draughts left. Nobody wastes one.", "Supplies are thin. Careful from here.", "{n} draughts. Drink only if you must."],
      dry: ["We are down to {n} potions. Just saying.", "Who drank all the draughts?", "{n} draughts. Do pace yourselves."],
      grand: ["We have {n} draughts. I counted. Twice.", "Our supplies are, shall we say, philosophical.", "We are reduced to {n} draughts. Regrettable."],
      warm: ["Only {n} draughts. I will heal what I can.", "Let me do the healing. Save the draughts.", "{n} draughts left. Come to me first."],
      eager: ["Only {n} draughts! Uh oh!", "We are down to {n}! Who drank them?", "{n} potions left! Is that bad?"],
      nervous: ["Only {n} draughts. We should turn back.", "{n} left. That is not many. Is it?", "Oh no. {n} draughts. Oh no."],
      blunt: ["{n} draughts. Ration them.", "{n} left. Nobody gets hit.", "We have {n}. Make them count."],
      poetic: ["{n} draughts, like the last leaves of autumn.", "Only {n} red bottles between us and the dark.", "{n} draughts. The well runs dry."],
      devout: ["{n} draughts. Prayer must do the rest.", "Only {n}. Have faith.", "{n} left. The Light will provide."],
      sly: ["{n} draughts. I may have a spare. For a price.", "{n} left. Someone has been sipping.", "{n}. I would sell mine at double."],
      cheerful: ["{n} draughts! Plenty! Probably!", "Still {n} left! Good enough!", "{n} draughts! We will manage!"],
      stoic: ["{n} draughts.", "{n} left. Enough.", "Be sparing."]
    },
    reply: {
      gruff: ["Then we fight smart.", "Enough.", "Then nobody gets hit."],
      dry: ["Not me.", "Do not look at me.", "I will just not bleed."],
      grand: ["Merely a number.", "I shall be frugal.", "Frugality is a virtue."],
      warm: ["We will manage.", "I have prayers. Plenty of those.", "I will mend what I can."],
      eager: ["I will not need one!", "I will be careful! Really!", "We will find more!"],
      nervous: ["I am scared now.", "Should we go back?", "I will try not to get hurt."],
      blunt: ["Fine.", "Fight smarter.", "Understood."],
      poetic: ["Then we drink the dark.", "Thirst sharpens us.", "Every drop a promise."],
      devout: ["Faith is our draught.", "The Light provides.", "We pray, then."],
      sly: ["I have one hidden. Joking.", "Mine is spoken for.", "Good thing I am careful."],
      cheerful: ["We will be fine!", "Plenty of pluck instead!", "Ha! Who needs them!"],
      stoic: ["It will do.", "We endure.", "Then we are careful."]
    }
  },
  camp: {
    open: {
      gruff: ["Ten minutes. Eat. Check straps.", "Rest. Not sleep.", "Rest. Weapons in reach."],
      dry: ["Finally. My feet hate me.", "Who has the bread?", "A rest. In a crypt. How cosy."],
      grand: ["A short rest. I shall meditate.", "Lovely. A moment of civilisation.", "A pause. Do sit, I shall lecture."],
      warm: ["Sit, everyone. Let me look at you.", "Eat something, please.", "Here, have some bread. Eat."],
      eager: ["Camp! Can we tell stories?", "A rest! I am not even tired! A bit.", "Who wants to hear what I saw?"],
      nervous: ["Is it safe to stop here?", "I will take first watch. I will not sleep anyway.", "Should we light a fire? Will it see?"],
      blunt: ["Rest. Eat. Short.", "Sit. Fix your kit.", "Ten minutes. Then up."],
      poetic: ["Rest, while the dark holds its breath.", "A small fire against a great night.", "Sit. Let the stones tell us something."],
      devout: ["Let us give thanks, then rest.", "A moment of peace. Light be thanked.", "Rest, friends. Grace is near."],
      sly: ["Rest. I will count the loot.", "Anyone fancy a game of dice?", "Sit. Who is hiding cheese?"],
      cheerful: ["Picnic time!", "Ha! A rest! Lovely!", "Sit down, everyone! Bread!"],
      stoic: ["Rest.", "Sit. Breathe.", "We stop here."]
    },
    reply: {
      gruff: ["Hm.", "Five, then.", "Sharpen first."],
      dry: ["Bread. Now.", "I will take watch.", "Wake me never."],
      grand: ["Wake me for anything important.", "Is there tea? No? Barbaric.", "I shall review my notes."],
      warm: ["Thank you, light.", "Just a little rest.", "Eat. You need it."],
      eager: ["Story time!", "I am too excited to sleep!", "Me first!"],
      nervous: ["I will keep my eyes open.", "Did you hear that?", "Just a short one. Please."],
      blunt: ["Eating.", "Fine.", "Kit first."],
      poetic: ["The fire talks. Listen.", "Shadows dance for us.", "Rest is a soft song."],
      devout: ["A prayer, then sleep.", "Thanks be.", "Peace."],
      sly: ["Dice, anyone?", "I will watch the bags.", "The cheese is mine."],
      cheerful: ["Bread!", "Lovely!", "Ha! Comfy!"],
      stoic: ["Rest.", "Good.", "Quiet."]
    }
  },
  interrupt: {
    open: {
      gruff: ["Good cut, {b}. Keep doing that.", "Nice timing, {b}.", "{b}. Good stop."],
      dry: ["{b} shut it right up.", "Did you see its face, {b}? Priceless.", "{b}, you rudely interrupted it. Well done."],
      grand: ["Splendid timing, {b}. Quite splendid.", "You stopped the spell mid-word, {b}. Rude, but effective.", "{b}, a textbook interruption."],
      warm: ["Well done, {b}! You stopped it.", "That saved us, {b}.", "{b}, you clever thing. Well done."],
      eager: ["{b}! You stopped it mid-spell!", "Wow, {b}! Right in the mouth!", "{b}, that was so fast!"],
      nervous: ["{b}, thank you. That spell looked awful.", "Oh good, {b}. Oh good.", "{b}, you stopped it. I could hug you."],
      blunt: ["Good stop, {b}.", "{b}. Again next time.", "That is how, {b}."],
      poetic: ["{b}, you broke its song mid-verse.", "{b} stole the words from its mouth.", "{b}, you cut the spell like a thread."],
      devout: ["{b}, the Light guided your hand.", "Well struck, {b}. Bless you.", "{b}, you silenced the unclean."],
      sly: ["{b}, nice. It never saw it.", "{b}, rude. I love it.", "{b}, that is a trick I would pay to learn."],
      cheerful: ["Ha! {b} shut it right up!", "Nice one, {b}!", "{b}, smashing timing!"],
      stoic: ["Good, {b}.", "Timely, {b}.", "{b}. Well done."]
    },
    reply: {
      gruff: ["Saw the hands move.", "It talks, I hit it.", "Hands move, I hit."],
      dry: ["It talks too much.", "Pinned it like a moth.", "Someone had to."],
      grand: ["Of course.", "Elementary.", "Child's play."],
      warm: ["I just hoped.", "The light helped.", "I just did what I could."],
      eager: ["I did not even think!", "Did you see its face?", "Again! Let it try again!"],
      nervous: ["I did not know if it would work.", "My hands are shaking.", "Was that right?"],
      blunt: ["It talked. I hit.", "Easy.", "Watch for it."],
      poetic: ["Silence is my best spell.", "I hate a long speech.", "Its song was dull."],
      devout: ["Not my strength. The Light's.", "Thanks be.", "A small mercy."],
      sly: ["Practice. Lots.", "Timing is everything.", "That will cost it."],
      cheerful: ["Ha! Shush!", "Hush, you!", "Easy peasy!"],
      stoic: ["It stopped.", "Good.", "It had to be done."]
    }
  },
  kills: {
    open: {
      gruff: ["That is {n} down this contract.", "That makes {n}. Steady work.", "{n} down. Keep it clean."],
      dry: ["That is {n} dead things. Re-dead things?", "I lost count at forty. {n}, apparently.", "{n}. They do keep coming."],
      grand: ["That is {n} dispatched. I keep a tally.", "A significant body count, {n}.", "{n}. I have a ledger."],
      warm: ["That is {n} now. Rest well, all of them.", "That is {n} souls sent on. Light keep them.", "{n} now. Poor things."],
      eager: ["{n}! That is {n}! I am counting!", "We are up to {n}! Is that a record?", "{n} down! Whoo!"],
      nervous: ["{n}. And more out there.", "{n}. How many more are there?", "{n} already. My arms hurt."],
      blunt: ["{n}. Keep going.", "{n} dead. Good.", "That is {n}."],
      poetic: ["{n} shadows sent home.", "{n}, and the dark grows thin.", "{n} silences, one by one."],
      devout: ["{n} souls released. Light keep them.", "{n}. May they find rest.", "{n} sent back to the earth."],
      sly: ["{n}. Any bounty on these?", "{n}. Shame they carry so little coin.", "{n}. I am counting mine."],
      cheerful: ["{n}! What a team!", "Ha! {n} and counting!", "{n} down! Lovely!"],
      stoic: ["{n}.", "{n} down.", "{n}. More ahead."]
    },
    reply: {
      gruff: ["Keep counting.", "More ahead.", "Keep the count."],
      dry: ["Who is winning?", "I want my share counted.", "Thrilling arithmetic."],
      grand: ["Most of them mine.", "I have notes.", "My share is larger."],
      warm: ["May they rest.", "Enough for one day.", "Let them rest."],
      eager: ["More! More!", "I got six!", "Can we keep score?"],
      nervous: ["Please let that be most.", "I do not want to count.", "Too many."],
      blunt: ["More to go.", "Count later.", "Keep at it."],
      poetic: ["Each one a closing door.", "The dark thins.", "Count the echoes."],
      devout: ["Peace to them.", "Rest, all of you.", "Light keep them."],
      sly: ["Bounty?", "Mine count double.", "Shame about their pockets."],
      cheerful: ["What a tally!", "Ha! Great work!", "Lovely work!"],
      stoic: ["Count.", "There will be more.", "So."]
    }
  },
  rescue: {
    open: {
      gruff: ["{b}. You pulled me out. I will not forget it.", "Owe you one, {b}.", "{b}. You got me out. Noted."],
      dry: ["{b}, you got me out of that cage. Thanks.", "Remind me to buy you a drink, {b}.", "{b}, thanks. I suppose I owe you."],
      grand: ["{b}, I am in your debt. Do not let it go to your head.", "Thank you, {b}. Truly.", "{b}, my gratitude is considerable."],
      warm: ["{b}, thank you. I was scared.", "Bless you, {b}.", "{b}, you brave thing. Thank you."],
      eager: ["{b}! You saved me! You are a hero!", "{b}, that was amazing! Thank you!", "{b} got me out! Best friend ever!"],
      nervous: ["{b}, I thought I would never get out. Thank you.", "Thank you, {b}. Thank you. Thank you.", "{b}, I was so scared in there."],
      blunt: ["{b}. Thanks.", "You got me out, {b}. Good.", "{b}. I owe you."],
      poetic: ["{b}, you opened the cage like a dawn.", "{b}, you pulled me from the dark's pocket.", "{b}, I was a bird, and you the open door."],
      devout: ["{b}, you were sent to me.", "Bless you, {b}. Truly.", "{b}, you did the Light's work."],
      sly: ["{b}, I will pay you back. Sometime.", "{b}, consider that debt noted. Loosely.", "Thanks, {b}. Tell no one."],
      cheerful: ["{b}! My hero! Ha!", "Thank you, {b}! You are the best!", "{b}, you lovely lunatic!"],
      stoic: ["{b}. Thank you.", "I owe you, {b}.", "{b}. Good work."]
    },
    reply: {
      gruff: ["You would do the same.", "Always.", "Nobody stays caged."],
      dry: ["You owe me two now.", "Any time. Mostly.", "Add it to the tab."],
      grand: ["Think nothing of it. Remember it, though.", "You are welcome.", "I shall remind you often."],
      warm: ["Of course. Always.", "We look after each other.", "I could not leave you there."],
      eager: ["Any time! Really!", "I have always wanted to do that!", "That was fun! Sorry."],
      nervous: ["I was scared too.", "I did not know if I would make it.", "Glad you are out."],
      blunt: ["Of course.", "Move.", "Any time."],
      poetic: ["Cages are for songs, not friends.", "The door wanted opening.", "You would do the same."],
      devout: ["It is what we are for.", "Thanks be.", "Peace, friend."],
      sly: ["I will collect later.", "That is two you owe.", "Keep it quiet. My reputation."],
      cheerful: ["Ha! Easy!", "Any time at all!", "That is what friends do!"],
      stoic: ["It was nothing.", "Always.", "Go on."]
    }
  },
  memory: {
    open: {
      gruff: ["Remember {mem}?", "I keep thinking about {mem}.", "Think on {mem}. Learn from it."],
      dry: ["This reminds me of {mem}.", "Remember {mem}? Good times. Mostly.", "Ah, {mem}. A highlight."],
      grand: ["Do you recall {mem}? A teachable moment.", "I have written extensively about {mem}.", "I often lecture on {mem}."],
      warm: ["I still think of {mem}.", "Remember {mem}? We came through it together.", "Do you remember {mem}? I do."],
      eager: ["Remember {mem}? That was wild!", "Hey, remember {mem}? Tell it again!", "I still dream about {mem}!"],
      nervous: ["I cannot stop thinking about {mem}.", "This feels like {mem}. I hate it.", "Please let this not be like {mem}."],
      blunt: ["This is like {mem}. Do not repeat it.", "Remember {mem}? Do better.", "Think of {mem}. Stay sharp."],
      poetic: ["This place smells of {mem}.", "I still hear the echo of {mem}.", "Do you recall {mem}? Like a dream."],
      devout: ["I pray for us, after {mem}.", "We were kept through {mem}.", "I still give thanks for {mem}."],
      sly: ["Remember {mem}? I made coin on that.", "Ah, {mem}. Good story for the inn.", "I tell {mem} better each time."],
      cheerful: ["Remember {mem}? Ha! What a time!", "This is like {mem}, but better!", "I love telling {mem}!"],
      stoic: ["I remember {mem}.", "Like {mem}.", "We came through {mem}."]
    },
    reply: {
      gruff: ["Hm. I remember.", "Lesson learned.", "We learned."],
      dry: ["Do not remind me.", "Good times. Terrible times.", "Must we?"],
      grand: ["I remember it better than you.", "Indeed.", "I recall it with precision."],
      warm: ["We were lucky.", "We were blessed.", "We came through."],
      eager: ["Best story ever!", "Tell it again!", "I was there!"],
      nervous: ["Please do not.", "I still have nightmares.", "Please, not now."],
      blunt: ["Past. Move.", "Learned. Done.", "Yes. Go."],
      poetic: ["A ghost of a day.", "It lingers.", "Some days stay."],
      devout: ["We were kept.", "Thanks be.", "Grace held us."],
      sly: ["I tell it better.", "Good for a drink.", "I have embroidered it."],
      cheerful: ["Ha! Good times!", "What a day that was!", "Lovely memory!"],
      stoic: ["I remember.", "Yes.", "It passed."]
    }
  },
  close: {
    open: {
      gruff: ["{b}. Glad you are here.", "I would not want anyone else at my back, {b}.", "{b}. Good to have you along."],
      dry: ["{b}, I would follow you into any hole. This one included.", "You are all right, {b}. Do not tell anyone I said that.", "{b}, you are not the worst. High praise."],
      grand: ["{b}, you are almost tolerable company.", "I have come to rely on you, {b}. Disturbing.", "{b}, your company is... acceptable. Very."],
      warm: ["I am glad you are with us, {b}.", "{b}, you make this easier.", "{b}, I am so glad of you."],
      eager: ["{b}, you are my favourite! Do not tell!", "{b}, we make a great team, right?", "{b}! Partners for ever!"],
      nervous: ["{b}, I feel safer when you are near.", "{b}, stay close? Just in case?", "I am glad it is you here, {b}."],
      blunt: ["{b}. You are good. That is all.", "{b}, I trust you.", "{b}. Good to fight with you."],
      poetic: ["{b}, you are a lantern in this place.", "{b}, we are two notes of one song.", "{b}, the dark is smaller with you."],
      devout: ["{b}, you are a blessing to me.", "The Light brought us together, {b}.", "I pray for you, {b}. Always."],
      sly: ["{b}, you are the only one I do not cheat. Much.", "{b}, partners? Half and half?", "I would split my take with you, {b}."],
      cheerful: ["{b}, you make this fun!", "{b}! Best company in any crypt!", "Love having you here, {b}!"],
      stoic: ["{b}. Glad.", "{b}. Good company.", "With you, {b}."]
    },
    reply: {
      gruff: ["Same.", "Always.", "Likewise."],
      dry: ["Aw.", "Stop it. You are embarrassing yourself.", "Do not get sentimental."],
      grand: ["Naturally.", "The feeling is mutual. Do not quote me.", "I am aware."],
      warm: ["Always, friend.", "And you, dear.", "You too, love."],
      eager: ["Really? Me too!", "Best team!", "Yes, yes!"],
      nervous: ["Really? Thank you.", "I feel the same.", "Do not go anywhere."],
      blunt: ["Good.", "Yes.", "Likewise. Now walk."],
      poetic: ["And you mine.", "A warm word in a cold place.", "Kept like a coin."],
      devout: ["Blessings, friend.", "And you.", "The Light keeps us both."],
      sly: ["Sixty-forty.", "Do not tell anyone.", "I know."],
      cheerful: ["Aww!", "Ha! Same!", "Lovely!"],
      stoic: ["And you.", "Mm.", "Together, then."]
    }
  },
  odds: {
    open: {
      gruff: ["{b}. Less talking, more walking.", "You talk too much, {b}.", "{b}. Quiet."],
      dry: ["{b}, are you going to complain all the way down?", "Some of us are trying to concentrate, {b}.", "{b}, fascinating. Truly. Do stop."],
      grand: ["{b}, must you?", "Your contribution is noted, {b}. And ignored.", "{b}, you are cluttering the silence."],
      warm: ["{b}, a kind word would not kill you.", "Be gentle, {b}. Please.", "{b}, please. Be kind."],
      eager: ["{b}, why are you so grumpy?", "{b}, you are no fun today!", "{b}, smile once! Just once!"],
      nervous: ["{b}, could you maybe... be quieter?", "{b}, you are making me nervous. More nervous.", "Sorry, {b}, but please stop."],
      blunt: ["{b}. Shut it.", "{b}, stop complaining.", "{b}, you are slowing us."],
      poetic: ["{b}, your words are gravel.", "{b}, you clang like a cracked bell.", "{b}, your mood is a rainy week."],
      devout: ["{b}, patience. Please.", "{b}, a gentler tongue.", "Mind your words, {b}. They are heard."],
      sly: ["{b}, I would pay you to stop.", "{b}, careful. I keep notes.", "{b}, charming as ever. Not."],
      cheerful: ["Come on, {b}, cheer up!", "{b}, frowns cost extra!", "Smile, {b}! It is free!"],
      stoic: ["{b}. Enough.", "Let it go, {b}.", "{b}. Peace."]
    },
    reply: {
      gruff: ["Hm.", "Fine.", "Hm. Fine."],
      dry: ["Charming.", "Noted. Ignored.", "Lovely. Thank you."],
      grand: ["How dare you.", "I was being concise.", "Philistine."],
      warm: ["I am trying.", "I am sorry.", "I will try, love."],
      eager: ["Sorry! Sorry!", "I am just excited!", "Fine! But I am right!"],
      nervous: ["Sorry. I am sorry.", "I will be quiet.", "Right. Yes. Sorry."],
      blunt: ["Whatever.", "No.", "Then do not listen."],
      poetic: ["Words are all I have.", "The dark likes my voice.", "So be it, crow."],
      devout: ["Forgive me.", "I will pray on it.", "Peace, then."],
      sly: ["Noted. Billed.", "You will miss me.", "Fair. For now."],
      cheerful: ["Ha! Fair!", "Grump!", "Love you too!"],
      stoic: ["As you like.", "So be it.", "Mm. Fine."]
    }
  },
  shaken: {
    open: {
      gruff: ["{b}. Breathe. On me.", "Steady, {b}. We have done worse.", "{b}. Eyes on me. You are fine."],
      dry: ["{b}, you look grey. Talk to me.", "Hey, {b}. Still with us?", "{b}, you look like a ghost. A nervous one."],
      grand: ["{b}, fear is merely information. Ignore it.", "Do not fret, {b}. I have a plan. Mostly.", "{b}, courage. I have plenty to lend."],
      warm: ["{b}, look at me. You are safe right now.", "Hold my hand a moment, {b}.", "Come here, {b}. Just breathe."],
      eager: ["{b}, it is all right! We have got you!", "Hey, {b}! You are tough! Remember?", "{b}, stick with me! I will be brave for us!"],
      nervous: ["{b}, I am scared too. Let us be scared together.", "{b}? You all right? I am not either.", "{b}, breathe. I am trying too."],
      blunt: ["{b}. Focus. You are fine.", "{b}, shake it off.", "{b}. Look at me. Work."],
      poetic: ["{b}, fear is just the dark asking your name.", "{b}, even stars shake.", "{b}, hold on. Dawn is somewhere."],
      devout: ["{b}, you are not alone. Never.", "Pray with me, {b}.", "{b}, fear not. The Light is near."],
      sly: ["{b}, chin up. I am betting on you.", "{b}, panic later. It is cheaper.", "{b}, I have seen worse odds. Barely."],
      cheerful: ["{b}, we are fine! Look, all smiles!", "Chin up, {b}! Nearly done!", "{b}, think of the stew at home!"],
      stoic: ["{b}. Breathe.", "It passes, {b}.", "{b}. Steady."]
    },
    reply: {
      gruff: ["I am fine.", "Steady.", "Steady now."],
      dry: ["I am fine. I am fine.", "Just tired.", "I am fine. Totally."],
      grand: ["I am perfectly composed.", "A momentary lapse.", "Merely contemplating."],
      warm: ["Thank you. I needed that.", "I am all right now.", "Thank you, dear."],
      eager: ["All right! All right. Yes!", "You are right!", "I am brave! I am!"],
      nervous: ["I will try. I am trying.", "Thank you. Really.", "Stay near?"],
      blunt: ["Fine.", "I am good.", "Right."],
      poetic: ["The dark let go a little.", "I hear you.", "Better. Like rain stopping."],
      devout: ["Thanks be.", "I feel it. Peace.", "Amen."],
      sly: ["I was faking.", "Do not tell anyone.", "Fine. Fine."],
      cheerful: ["Ha! Better!", "Thanks! All good!", "Right as rain!"],
      stoic: ["Better.", "I am steady.", "I endure."]
    }
  }
};
/* Brynja's own voice, fierce (iq-m5-066c, the user: a voice that suits a female berserker): blunt, fierce and warm under
   it, hungry for the fight and laughing in it, earthy northern turns, the whole Company hers to protect; she lifts the
   party by daring and never by healing or prayer. Laid into each topic beside the twelve voices */
const FIERCE = {
  equip: {open: ["{b}! The {item}! Now you look like you mean it.", "That {item} suits you, {b}. Go and hit something in it.", "Strap that {item} down tight, {b}. I want you coming home.", "Ha! {b} in a {item}. They will run from you now."],
    reply: ["Ha! It fits. Let us find something to try it on.", "Heavier. Good. I like a bit of weight.", "My mother would say it suits me. Then she would take it."]},
  great_loot: {open: ["{b}! Look at that {item}! Hold it up!", "The {item}! {b}, you clever thing. That is a song, that is.", "Well found, {b}. The {item}. Now we feast."],
    reply: ["Ha! I could not believe my eyes either.", "Mine to carry, ours to boast about.", "Wait till they hear about this in Hrimgard."],
    chime: ["Ha! Lucky lot!", "That is the best thing all day.", "Somebody owes {b} a drink."]},
  gold: {open: ["{n} gold, {b}! That is a feast and a half.", "Ha! {n} gold. Well found, {b}.", "{b}, {n} gold. Pocket it before anyone counts it twice."],
    reply: ["For the hall. And a bit for mead.", "Gold is heavy. Somebody else carry it.", "Good. Now find me a fight."]},
  cache: {open: ["{b}, how did you even see that? Sharp eyes.", "Ha! {b} found a hidey-hole. Clever cub.", "Somebody hid that hoping we would not come. We came. Well done, {b}."],
    reply: ["I just kicked the wall. It went hollow.", "Something told me to look. My stomach, I think.", "Lucky. Or I am that good."]},
  trap_spotted: {open: ["{b} saw a trap. Everyone, feet where {b} puts them.", "Good eyes, {b}. I would have walked right into it laughing.", "Trap ahead. Thank you, {b}. I owe you an ankle."],
    reply: ["Step where I step. Then go and hit something.", "Cowardly things, traps. Mind it.", "Mind it, all of you. I am not carrying anyone today."]},
  trap_hit: {open: ["{b}! Still with us? Good. Up you get.", "{b}, you walked straight into that. Up. Shake it off.", "{b}! Somebody get over here. {b} is caught."],
    reply: ["Ha! It barely stung.", "That made me cross. Good. I fight better cross.", "I am fine. The trap is less fine. I kicked it."]},
  rise: {open: ["It is getting up! Oh, good. Leave this one to me.", "Back to bed with you!", "{b} woke one up. Stand aside, {b}. My turn."],
    reply: ["Ha! Down it goes.", "Stay down this time. Some of us have places to be.", "I had not finished with this room anyway."]},
  hurt: {open: ["{b}! Who did that? Point.", "Hold on, {b}. I will keep them off you while you get seen to.", "Behind me, {b}. Now. Nobody gets near you."],
    reply: ["A scratch. I have had worse from a goat.", "It only makes me angrier. Good.", "I am fine. Stop looking at me and look at them."]},
  ally_down: {open: ["{b}! Get up! Get up, you stubborn thing!", "{b}! Nobody touches {b}. Nobody!", "Hold on, {b}! I am coming through!"],
    reply: ["I am up. I am up! Who hit me?", "Ha. Did I miss much?", "Sorry. Had a little lie-down. Let me at them."],
    chime: ["Nobody goes down for long in this Company.", "That is the spirit. Up and at them.", "Good. Now let us make them pay for that."]},
  boss_seen: {open: ["There it is. {boss}. Oh, it is big. I love it.", "{boss}! Behind me, all of you. This one is mine first.", "Look at the size of {boss}. Somebody is writing a song tonight."],
    reply: ["Let me at it.", "Big ones fall loud.", "Ha! Come on, then!"]},
  boss_down: {open: ["{boss} is down! Ha HA! Did you see it fall?", "That is {boss} done. Mead for everyone. My treat.", "{boss}! Down! I want that in the song, mind."],
    reply: ["Again! Is there another one?", "My arms are shaking. Best feeling there is.", "We did that. All of us. Remember it."],
    chime: ["Ha! What a fight!", "Proud of you lot. Every one.", "Tonight we eat like kings."]},
  nat20: {open: ["{b}! How did you get out of that? Ha!", "{b}, you lucky thing! Do it again!", "{b}! My heart nearly stopped. Do not do that."],
    reply: ["Ha! Too quick for it.", "Luck likes the bold.", "It swung. I was elsewhere. Simple."]},
  save_fail: {open: ["{b}! Shake it off! You are tougher than that.", "Up, {b}. Up! I have got your back.", "{b}, that is nothing. Breathe, and hit back."],
    reply: ["Ugh. My head is ringing. Point me at it.", "Next time I hit it first.", "That stung. Now I am cross."]},
  new_floor: {open: ["Floor {floor}! Deeper means bigger. Come on!", "Down to floor {floor}. Stay close, cubs.", "Floor {floor}. Smell that? Something big lives here."],
    reply: ["Lead on.", "Right behind you. Well, in front of you.", "Good. I was getting bored."]},
  low_potions: {open: ["Only {n} draughts left. Then we hit harder and get hit less.", "{n} draughts. Keep them for whoever needs them most. Not me.", "{n} draughts. Fine. We fight smart. Ish."],
    reply: ["I never touch them anyway.", "Give mine to someone else.", "Then we make every swing count."]},
  camp: {open: ["Fire up! Who has the meat?", "Rest, all of you. I will keep watch. I like the dark.", "Proper fire tonight. Big enough to scare off bears."],
    reply: ["Pass the bread. And the other bread.", "A song, then sleep.", "Wake me if anything wants a fight."]},
  interrupt: {open: ["{b}! You stopped it dead! Ha!", "Well hit, {b}! It never got a word out.", "That is how it is done, {b}!"],
    reply: ["It was taking too long. So I hit it.", "Ha! Rude of it to start.", "Easy. Just be first."]},
  kills: {open: ["That is {n} now! Who is counting? I am counting.", "{n} down, and I am only warming up.", "{n}! My mother would be proud. Then she would beat it."],
    reply: ["Not enough.", "Let us make it more.", "And still hungry."]},
  rescue: {open: ["{b}! You came for me. I owe you a barrel.", "{b}, I had it. Well. Nearly. Thank you.", "Ha! {b} to the rescue! I will not forget it."],
    reply: ["Of course I came. Nobody touches my lot.", "You would do the same. You have done the same.", "Get up. We have work to do."]},
  memory: {open: ["Remember {mem}? Now that was a fight.", "I still laugh about {mem}.", "{mem}. Best day of my life, that."],
    reply: ["We were magnificent.", "I would do it all again.", "And look at us now."]},
  close: {open: ["{b}, I would go through a wall for you. You know that?", "{b}. You are one of mine now. No arguing.", "{b}, you fight like a northerner. Highest praise there is."],
    reply: ["Ha! Same. Always.", "And I for you. Every time.", "I know. Come here, you."]},
  odds: {open: ["{b}, you hang back too much. Get in there.", "{b}, stop hiding behind me. Well. Keep hiding, but hit things.", "Your swing is soft, {b}. We will fix that at the hall."],
    reply: ["Fair. I will be louder.", "Hm. Point taken. Grudgingly.", "Ha! Fine. I will try harder."]},
  shaken: {open: ["{b}, look at me. Nothing gets past me to you. Nothing.", "Hey. {b}. Stand by me. Breathe. We have got this.", "{b}, my gran said fear is just your blood asking for a job. Give it one."],
    reply: ["Right. Thank you. Right.", "I needed that. I am ready.", "Ha. All right. Let us go."]}
};
for (const [k, g] of Object.entries(FIERCE)) for (const part of ['open', 'reply', 'chime']) if (g[part] && T[k] && T[k][part]) T[k][part].fierce = g[part];
/* mood: a shaken hero stumbles into a line, a happy one finishes it with a flourish; fights cut talk short; it resumes */
const SHAKY = {
  gruff: ['Hm. ', 'Fine. ', 'Bah. '], dry: ['I— ', 'Look, ', 'Honestly, '], grand: ['Ahem. ', 'Well. ', 'If I may, '], warm: ['Oh. ', 'Light keep us. ', 'Oh dear. '],
  eager: ['Um! ', 'All right, all right. ', 'Wait— '], nervous: ['S-sorry. ', 'Oh gods. ', 'I— I mean, '], blunt: ['Ugh. ', 'Damn. ', 'Whatever. '],
  poetic: ['Alas, ', 'Ah, the dark. ', 'So grey. '], devout: ['Light help me. ', 'Mercy. ', 'Forgive me, '], sly: ['Heh. Well. ', 'Look, between us, ', 'Fine, fine. '],
  cheerful: ['Ha... ', 'Chin up, me. ', 'Right! Um. '], stoic: ['... ', 'Hm. So. ', 'Breathe. '],
  fierce: ['Grr. ', 'Right. Right. ', 'Teeth of the wolf. ']
};
const HIGH = {
  gruff: [' Good day.', '', ' Not bad.'], dry: [' Ha!', ' Best day.', ' I may even smile.'], grand: [' Splendid.', ' Marvellous.', ' Capital.'], warm: [' Bless.', ' What a day.', ' Lovely.'],
  eager: [' Yes!', ' Woo!', ' Best day ever!'], nervous: [' It is going well? I think?', ' Good. Good!', ' Nobody jinx it.'], blunt: [' Good.', ' Nice.', ' Works.'],
  poetic: [' The air is gold.', ' A bright verse.', ' How it shines.'], devout: [' Thanks be.', ' Praise be.', ' Truly blessed.'], sly: [' Lucky us.', ' Profit.', ' Heh.'],
  cheerful: [' Ha ha!', ' Wonderful!', ' Smashing!'], stoic: [' Good.', ' A fine day.', ' Well.'],
  fierce: [' Ha HA!', ' What a day!', ' Bring the next one!']
};
const CUT = {
  gruff: ['Later. Shields up.', 'Hold that thought. Contact!', 'Stow it. Steel out.'], dry: ['Save it. Company.', 'Talk later. Shooting now.', 'Hold that thought. Things to stab.'],
  grand: ['Do excuse me. Something wants killing.', 'We shall continue this.', 'A moment. Something rude approaches.'], warm: ['Hush. Here they come.', 'Later, love. Stay close.', 'Not now, dear. Shields!'],
  eager: ['Ooh, a fight! Later!', 'Wait, they are here!', 'Tell me after! Go!'], nervous: ['Oh no. Oh no. They are here.', 'Later! Later!', 'Is that— yes. Weapons!'],
  blunt: ['Shut up. Fight.', 'Later. Weapons.', 'Enemies. Go.'], poetic: ['Hush. The dark has teeth.', 'Our song must wait.', 'The verse breaks. Blades!'],
  devout: ['Light shield us! Later!', 'Pray later. Fight now.', 'Evil comes. Hold!'], sly: ['Business first. Stabbing.', 'Hold that. Company.', 'Later. Visitors.'],
  cheerful: ['Ooh, guests! Hold on!', 'Ha! Later! Fight!', 'Party time! Talk later!'], stoic: ['Later.', 'Enemies.', 'Hold.'],
  fierce: ['Ha! Here they come!', 'Later! Behind me, all of you!', 'Finally! Axes out!']
};
const RESUME = {
  gruff: ['Where were we.', 'As I was saying.', 'Now. Where was I.'], dry: ['Anyway. Where was I?', 'Right. As I was saying.', 'So. Before the rude bit.'],
  grand: ['As I was saying, before we were so rudely interrupted.', 'To resume.', 'Where was I? Ah, yes.'], warm: ['Now, where were we?', 'As I was saying.', 'Now then, my dears.'],
  eager: ['Anyway! Where was I?', 'So! As I was saying!', 'Ooh, right! So—'], nervous: ['Um. Where were we?', 'Sorry, so, as I said—', 'Is it over? Right. Anyway.'],
  blunt: ['Anyway.', 'Right. As I said.', 'Back to it.'], poetic: ['Where was the thread? Ah.', 'And so, the song goes on.', 'As I was saying, before the dark spoke.'],
  devout: ['Light be thanked. Now,', 'Peace again. As I said,', 'Where were we, friends?'], sly: ['Now, where was I? Oh yes.', 'Back to business.', 'As I was saying, quietly.'],
  cheerful: ['Ha! Anyway!', 'Right! Where were we?', 'Lovely. As I was saying!'], stoic: ['As I said.', 'So.', 'On.'],
  fierce: ['Ha! That was fun. Where was I?', 'Right. As I was saying, before that lot.', 'Now. Where were we?']
};

/* which voice a hero speaks in (voices.js: traits first, then calling; the founders keep theirs) */
const voiceOf = h => voiceFor(h);
const at = (tbl, v) => (tbl && (tbl[v] || tbl.stoic)) || [''];
const name = h => h ? h.name : 'friend';
function pick(B, arr){ return arr[B.int(0, arr.length - 1)]; }
function fillT(text, s){ return text.replace(/\{(\w+)\}/g, (m, k) => s[k] != null ? s[k] : m); }
function voiced(B, h, text){
  const v = voiceOf(h), m = h.mood || 0;
  if (m < -.4 && B() < .6) text = pick(B, at(SHAKY, v)) + text.charAt(0).toLowerCase() + text.slice(1);
  if (m > .5 && B() < .4) text = text + pick(B, at(HIGH, v));
  return text;
}
/* put a finished line through the hero's own voice (speak), then mend the capitals an opener may have lowered */
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function tidy(run, text){
  let t = String(text).replace(/(?<!\.\.)([.!?] )([a-z])/g, (m, p, c) => p + c.toUpperCase()).replace(/\bi\b/g, 'I');
  for (const q of run.heroes || []) if (q && q.name) t = t.replace(new RegExp('\\b' + esc(q.name.toLowerCase()) + '\\b', 'g'), q.name);
  return t.replace(/^([a-z])/, m => m.toUpperCase());
}
const inVoice = (run, h, text, mood) => h ? tidy(run, speak(h, text, run.br, mood)) : text;
/* any line (a combat bark, say) in a hero's own voice, drawn from the run's banter stream */
export const voiceLine = inVoice;

/* ---------------------------------------------------------------- topic choice */
function subjectOf(run, f){ return f.who ? run.heroes.find(h => h.id === f.who) : null; }
function scoreFact(run, f, st){
  const age = run.t - f.t, life = LIFE[f.k] || 60; if (age > life || f.used) return 0;
  const sub = subjectOf(run, f);
  if (f.who && (!sub || sub.downed || sub.dead)) return 0;
  if (st.length < 2) return 0;
  return f.w * (1 - age/life);
}
function build(run, B, topic, sub, slots, speakers){
  const g = T[topic]; if (!g) return null;
  const st = speakers.filter(h => h !== sub);
  if (!st.length) return null;
  // who opens: someone close to the subject if possible, else anyone
  let a = st.slice().sort((x, y) => bondOf(run, y, sub) - bondOf(run, x, sub))[0];
  if (B() < .4) a = pick(B, st);
  const va = voiceOf(a), oa = at(g.open, va), ia = B.int(0, oa.length - 1);
  const s = Object.assign({a: name(a), b: name(sub)}, slots);
  const lines = [{h: a, text: voiced(B, a, fillT(oa[ia], s))}];
  const b = sub || pick(B, speakers.filter(h => h !== a)) || null;
  let ib = -1;
  if (b && b !== a && g.reply){ const rb = at(g.reply, voiceOf(b)); ib = B.int(0, rb.length - 1); lines.push({h: b, text: voiced(B, b, fillT(rb[ib], s))}); }
  const c = speakers.find(h => h !== a && h !== b);
  if (c && g.chime && B() < .55) lines.push({h: c, text: voiced(B, c, fillT(pick(B, at(g.chime, voiceOf(c))), s))});
  return {id: `g.${topic}.${va}${ia}.${ib}`, lines, topic, pair: b && b !== a ? [a, b] : null};
}
const bondOf = (run, a, b) => (a && b && run.bonds) ? (run.bonds[[a.name, b.name].sort().join('|')] || 0) : 0;
function fromFacts(run, B, st){
  let best = null;
  for (const f of run.bb || []){ const s = scoreFact(run, f, st) * (.85 + B()*.3); if (s > .25 && (!best || s > best.s)) best = {f, s}; }
  if (!best) return null;
  const f = best.f; f.used = true;
  const sub = subjectOf(run, f);
  const slots = {item: f.item || 'that', boss: f.boss || 'it', n: f.n != null ? f.n : '', floor: f.floor || ''};
  const topic = f.k === 'lieutenant_down' ? 'boss_down' : f.k;
  const c = build(run, B, topic, sub, slots, st);
  if (c && run.heard.has(c.id) && B() < .7) return null;     // heard this exact exchange before: usually let something else speak
  return c;
}
/* relationships, moods and memories fill the quieter moments */
function fromPeople(run, B, st){
  if (st.length < 2) return null;
  const r = B();
  const shaken = st.find(h => (h.mood || 0) < -.45);
  if (shaken && r < .5) return build(run, B, 'shaken', shaken, {}, st);
  if (r < .35 && run.memory && run.memory.length){ const m = pick(B, run.memory); return build(run, B, 'memory', null, {mem: m.text}, st); }
  if (r < .6){
    const pairs = []; for (let i = 0; i < st.length; i++) for (let j = i + 1; j < st.length; j++) pairs.push([st[i], st[j], bondOf(run, st[i], st[j])]);
    // a grumpy hero picks at people they are not yet close to
    const close = pairs.filter(p => p[2] > .35), cold = pairs.filter(p => p[2] < -.2 || (p[2] < .45 && (hasTrait(p[0], 'grumpy') || hasTrait(p[1], 'grumpy'))));
    if (cold.length && B() < .5){ let [a, b] = pick(B, cold); if (hasTrait(b, 'grumpy')) [a, b] = [b, a]; return build(run, B, 'odds', b, {}, [a, b]); }
    if (close.length){ const [a, b] = pick(B, close); return build(run, B, 'close', b, {}, [a, b]); }
  }
  return null;
}

/* ---------------------------------------------------------------- the written library, group questions and muttering
   (banter.js keys these by class letter; a table keyed by voice id is used first if it has the hero's voice) */
const FAM_CONVOS = new Set(CONVOS.flatMap(c => c.tags.filter(t => t.startsWith('f:')).map(t => t.slice(2))));
const keyOf = (tbl, h) => tbl[voiceOf(h)] ? voiceOf(h) : tbl[letterOf(h)] ? letterOf(h) : partsOf(h).find(L => tbl[L]) || 'K';
/* the conversation's parts, each to a hero who can play it (sim/classes.js: a founder plays their own part, iq-m5-066) */
const castOf = (st, letters) => castParts(st, letters);
/* names in a line: {K} and the like are the heroes cast in this conversation (else the party's one of that calling);
   an old line that names a founder names whoever of that calling is here instead, when the founder is not */
const FOUNDER = FOUNDER_PART;
function fillNames(run, text, cast){ const who = L => (cast && cast[L]) || run.heroes.find(q => letterOf(q) === L) || run.heroes.find(q => partsOf(q).includes(L));
  let t = text.replace(/\{([KRMCB])\}/g, (m, L) => { const h = who(L); return h ? h.name : 'friend'; });
  for (const [n, L] of Object.entries(FOUNDER)) if (t.includes(n) && (!run.heroes.some(q => q.name === n) || (cast && cast[L] && cast[L].name !== n))){ const h = who(L); t = t.replace(new RegExp('\\b' + n + '\\b', 'g'), h ? h.name : 'friend'); }      // (a founder here but cast in another part, as a Company of six can: the line names whoever plays the part it was written for, never its own speaker; iq-m5-093)
  return t; }
function fromLibrary(run, B, st){
  const tryTag = (tag, pri) => {
    const pool = CONVOS.filter(c => c.tags.includes(tag) && !run.heard.has(c.id) && castOf(st, c.cast));
    if (!pool.length) return null; const c = pick(B, pool); const cast = castOf(st, c.cast);
    return {id: c.id, pri, lines: c.lines.map(([L, t]) => ({h: cast[L], text: fillNames(run, t, cast)}))};
  };
  const tags = run.ctx.slice().sort((a, b) => b.pri - a.pri);
  for (const c of tags){ if (c.pri >= 2 || B() < .75){ const t = tryTag(c.tag, c.pri); if (t){ run.ctx = run.ctx.filter(q => q !== c); return t; } } }
  const roll = B();
  if (roll < .3){
    const free = THEMES.filter(t => !run.talk.themes.has(t.i));
    if (free.length && st.length >= 2){
      for (let k = 0; k < 6; k++){
        const th = pick(B, free), asker = pick(B, st), others = st.filter(h => h !== asker), n = Math.min(others.length, B() < .5 ? 2 : 1);
        const ai = B.int(0, th.ask.length - 1), ans = B.shuffle(others.slice()).slice(0, n).map(h => { const L = keyOf(th.ans, h); const j = B.int(0, th.ans[L].length - 1); return {h, j, L}; });
        const id = `t${th.i}.${ai}.` + ans.map(a => a.L + a.j).join('');
        if (run.heard.has(id)) continue;
        run.talk.themes.add(th.i);
        return {id, pri: 0, lines: [{h: asker, text: th.ask[ai]}, ...ans.map(a => ({h: a.h, text: th.ans[a.L][a.j]}))]};
      }
    }
  }
  if (roll < .45){ const h = pick(B, st); if (h){ const lines = (SOLO[keyOf(SOLO, h)] || []).filter(t => !run.talk.solo.has(t)); if (lines.length){ const t = pick(B, lines); run.talk.solo.add(t); return {id: null, pri: 0, lines: [{h, text: t}]}; } } }
  // a written conversation for the place, the weather or the moment (tagged f:family, iq-m5-078) before an ordinary one
  if (B() < .5){ const M = runMood(run), fs = Object.keys(M.fams).filter(f => FAM_CONVOS.has(f)); if (fs.length){ const t = tryTag('f:' + pick(B, fs), 0); if (t) return t; } }
  return tryTag(run.floorIdx > 0 && B() < .3 ? 'deep' : 'walk', 0) || tryTag('walk', 0);
}

/* ---------------------------------------------------------------- the mood of the moment (iq-m5-078, sim/mood.js)
   What the run is like now, as the mood engine's families: the floor's air (fog, ash, frost, flood, drips, draughts, or
   the sky's weather over an open ruin), the place (by the site's setting; a road scene is the road), the depths, and the
   situation (a hard fight, a fallen or wounded friend, low draughts, the boss's door, a victory, a rival near) with the
   call-backs (the floor's puzzle, a fearsome foe just slain, the place by name). Read only. */
const WX_FAM = {fog: 'fog', mist: 'mist', ash: 'ash', frost: 'frost', flood: 'flood', drip: 'drip', draft: 'draft', rain: 'rain', snow: 'snow', wind: 'draft', storm: 'storm', clear: 'clear'};
const SET_FAM = {crypt: 'crypt', sewer: 'sewer', frost: 'frostvault', forge: 'forge', mine: 'mine', fort: 'ruin', quarry: 'ruin', giant: 'ruin', temple: 'ruin', wreck: 'wreck', feyhall: 'fey'};
const PZ_WORD = {runes: 'the rune door', plates: 'the hidden plates', bars: 'the stuck gate', seal: 'the warded seal', levers: 'the levers', statues: 'the statues', key: 'that lost key',
  flood: 'the flooded passage', bridge: 'the rotten bridge', riddle: 'the riddle door'};
export function runMood(run){
  const fams = {}, slots = {}, add = (k, w) => { fams[k] = Math.max(fams[k] || 0, w); };
  const W = run.weather && run.weather.k; if (W && WX_FAM[W]) add(WX_FAM[W], 1.5);
  if (run.scene) add('road', 1.4); else if (!run.raid){ add(SET_FAM[run.where && run.where.set] || 'crypt', 1.3);
    if (run.floorIdx >= 2 || (run.floorIdx >= 1 && run.floors > 3)) add('depths', 1 + .2*run.floorIdx); }
  const recent = (k, s) => (run.bb || []).find(f => f.k === k && run.t - f.t < (s || 90));
  const st = (run.heroes || []).filter(h => h.alive && !h.downed), hp = st.reduce((a, h) => a + h.hp/h.maxHp, 0) / Math.max(1, st.length);
  if (hp < .45 || (recent('kills', 40) && hp < .65)) add('hardfight', 1.6);
  const down = (run.heroes || []).find(h => h.downed && h.alive && !h.dead); const fell = recent('ally_down', 150);
  const fallen = down || (fell && fell.who && run.heroes.find(h => h.id === fell.who)); if (fallen){ slots.fallen = fallen.name; add('fallen', 2.4); }
  const hurt = st.find(h => h.hp/h.maxHp < .4); if (hurt){ slots.hurt = hurt.name; add('wounded', 1.4); }
  if (run.supplies && run.supplies.pot_hp <= 2 && !run.scene) add('lowsupply', 1.4);
  if (recent('boss_down', 150)) add('victory', 2.6);
  if (!run.scene && ((run.ctx || []).some(c => c.tag === 'boss' && c.until > run.t) || run.engaging)) add('bossdoor', 2.2);
  if (run.rival) add('rival', .8);
  const pz = (run.pzMet || [])[run.pzMet ? run.pzMet.length - 1 : 0]; if (pz && PZ_WORD[pz.split(':')[0]]){ slots.puzzle = PZ_WORD[pz.split(':')[0]]; add('puzzle', .7); }
  const el = (run.foes || []).find(f => !f.alive && f.team !== 0 && ((f.affixes && f.affixes.length) || f.aura) && f.name); if (el){ slots.foe = el.name.charAt(0).toLowerCase() + el.name.slice(1); add('elite', .8); }
  if (run.name && !run.raid){ slots.place = run.name; add('named', .45); }
  return {fams, slots, lean: fallen ? {grieving: 1.5, merry: .4, lively: .6} : {}};
}
function fromMood(run, B, st){
  const c = moodExchange(runMood(run), st, B, run.heard); if (!c) return null;
  return {id: c.id, pri: 0, topic: 'mood', mood: c.mood, fam: c.fam, lines: c.lines};
}

export function chooseTalk(run, st){
  const B = run.br; run.ctx = run.ctx.filter(c => c.until > run.t);
  const c = fromFacts(run, B, st) || (B() < .35 ? fromPeople(run, B, st) : null) || (B() < .45 ? fromMood(run, B, st) : null) || fromLibrary(run, B, st) || fromPeople(run, B, st);
  if (c) for (const ln of c.lines) if (ln.h) ln.text = inVoice(run, ln.h, ln.text, c.mood);
  return c;
}
/* a fight breaks into a conversation: whoever was about to speak cuts it short */
export function cutLine(run, h){ return inVoice(run, h, pick(run.br, at(CUT, voiceOf(h)))); }
export function resumeLine(run, h){ return pick(run.br, at(RESUME, voiceOf(h))); }
/* how the way two heroes talked should move their bond, applied when the contract ends */
export function talkBond(run, c){
  if (!c || !c.pair) return; const [a, b] = c.pair, k = [a.name, b.name].sort().join('|');
  const d = c.topic === 'odds' ? -.015 : c.topic === 'close' || c.topic === 'rescue' || c.topic === 'shaken' ? .015 : .004;
  run.bondTalk = run.bondTalk || {}; run.bondTalk[k] = (run.bondTalk[k] || 0) + d;
}
export { voiceOf, FIERCE };
