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
import { EVERY, everydaySay, everydayEx, bare } from './everyday.js';
import { pairEx, groupEx, FRIEND_TUNE } from './talklines/friends.js';      /* friends' talk (iq-m5-326) */      /* everyday small talk (TK, iq-m5-307) */
import { runTopics } from './talkrun.js'; import { deepTalk, hushed, themNear, DEEP } from './deeptalk.js'; import { DCAMP } from './dungeoncamp.js';      /* friends talking (24 Dec) */
import { linesFor, answersFor } from './talkhook.js';      // the dungeon's moments by their kind (TK3, iq-m5-307)
import './talklines.js';      // the hook's banks, registered
import { CONVOS, SOLO, THEMES, SOLO_CLS } from './banter.js';
import { fits as wordsFit } from './wordfit.js';
import { inPlace, fitAt } from './fightplace.js';      /* what is said in a fight fits the speaker's place in it (27 Dec) */
import { POWER_TALK, POWER_FIERCE } from './powertalk.js';
import { PHX_TALK, PHX_FIERCE } from './phoenixtalk.js';      // the Rising (iq-m5-353)      // legendary finds and powers going off (iq-m5-199)
import { SET_TALK, SET_FIERCE } from './settalk.js';      // item sets (iq-m5-217)
import { letterOf, castParts, partsOf, FOUNDER_PART } from './classes.js';
import { NEW_CONVOS, JOIN_TUNE, fitsNew, fillNew, stageIn } from './newtalk.js';
import { hasTrait } from './people.js';
import { voiceFor, speak, newTalkMem, saidLately, noteSaid } from './voices.js';
import { moodExchange } from './mood.js';
import { MECH_TALK } from './mechtalk.js';
import { GRAND_TALK } from './grandtalk.js';
import { OPEN_TALK } from './opening.js';
import { HARD_TALK } from './hardtalk.js';
import { PATROL_TALK } from './patrol.js';      // meeting a patrol on its rounds (iq-m5-353)      // a fight's opening: seen first, the answer, caught, braced (iq-m5-327)
import { FRIEND_TALK } from './friendtalk.js';      // healing that reaches a friendly party (14 Nov)      // a master's ways in the heroes' mouths (iq-m5-226)
import { HEAT_T, HEAT_LIFE, HEAT_W } from './heattalk.js';      // the Heat dial's topics (iq-m5-203)

/* ---------------------------------------------------------------- blackboard */
const LIFE = {set_find: 120, set_fired: 50, set_dry: 90, power_find: 120, power_fired: 50, equip: 60, great_loot: 120, gold: 40, cache: 60, trap_spotted: 40, trap_hit: 50, rise: 50, hurt: 60, ally_down: 120,
  boss_seen: 40, boss_down: 150, nat20: 45, save_fail: 40, new_floor: 50, low_potions: 120, camp: 30, interrupt: 45, kills: 60, rescue: 70};
const W0 = {phoenix_rise: .95, set_find: .95, set_fired: .6, set_dry: .8, power_find: .95, power_fired: .6, equip: .55, great_loot: .9, gold: .35, cache: .7, trap_spotted: .5, trap_hit: .6, rise: .6, hurt: .7, ally_down: .95,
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
      gruff: ["New {thing}? Suits you.", "That's better than the last lot you had.", "Look after that kit. It'll look after you.", "Strap that down tight before we move."],
      dry: ["Nice {thing}. Did it come with the previous owner?", "Oh, very dashing. Very used.", "I saw that first, for the record.", "New {thing}. Very fetching."],
      grand: ["Respectable workmanship, that. Late period, I'd say.", "That's better than anything you could afford, {b}.", "Do try not to lose it in a puddle."],
      warm: ["Oh, that looks lovely on you.", "That'll keep you safer. Good.", "Look at you. Proper kit at last."],
      eager: ["Ooh, can I hold it? Just once?", "That's so good, {b}!", "You look like a proper hero now!"],
      nervous: ["Is that safe? Not cursed or anything?", "Does it pinch? It looks like it pinches.", "Check it for spiders first."],
      blunt: ["Better than your old one.", "Wear it. Stop admiring it.", "Good. Moving on."],
      poetic: ["Somebody wore that a long time ago, you know.", "There's a story in that kit. Now you're in it.", "Old hands made that."],
      devout: ["That'll keep you, {b}.", "Well found. Wear it in good health.", "Somebody made that with care. You can tell."],
      sly: ["What would you sell it for? Roughly?", "If you tire of that, I know a man.", "That's worth a week at the inn, that."],
      cheerful: ["Oh, that suits you!", "New {thing}? Best thing all day.", "Look at you, all kitted out!"],
      stoic: ["Good.", "It fits.", "Wear it well."]
    },
    reply: {
      gruff: ["It will do.", "Holds up. That is what matters.", "Hm. Heavier than it looks."],
      dry: ["I know. I look incredible.", "Finders keepers.", "It squeaks a bit. I like it."],
      grand: ["I'll accept your admiration.", "It'll do until something worthy turns up.", "I chose it for its historical interest, naturally."],
      warm: ["Thank you. I'll take care of it.", "Feels a bit like luck.", "I'll look after it."],
      eager: ["I know! Look at it!", "Best find this week!", "I'm never taking it off."],
      nervous: ["You think so? It feels a bit loose.", "I hope it holds when it counts.", "It's not cursed. I checked. Twice."],
      blunt: ["It works. That is enough.", "Fine. Let us go.", "Better than nothing."],
      poetic: ["It still smells of the last owner's road.", "I'll be kinder to it than the last one was.", "Feels like borrowing someone's coat."],
      devout: ["I'm grateful for it.", "Somebody's looking out for me.", "I'll have it blessed at the next shrine."],
      sly: ["Not for sale. Yet.", "Make me an offer later.", "Already worked out what it is worth."],
      cheerful: ["I feel brand new.", "I look wonderful, don't I?", "Lucky me."],
      stoic: ["It will serve.", "Good.", "We will see."]
    }
  },
  great_loot: {
    open: {
      gruff: ["Look sharp. That's a real piece.", "That's the {item}, that is.", "Careful with that. Things like that get people killed."],
      dry: ["Is that the {item}? I take back everything I said about you.", "Oh, that's not fair. The {item}.", "The {item}. We're rich. Well, you are."],
      grand: ["Good heavens. The {item}. There are books about that.", "Do you know what you're holding? The {item}.", "I've read about the {item}. I didn't expect to find it in a hole."],
      warm: ["Oh, that's beautiful.", "Look what you found. Oh, well done.", "The {item}. Somebody's lucky day."],
      eager: ["That's the {item}! Look at it!", "No way! The {item}!", "Wait till they hear about this back home!"],
      nervous: ["Is it meant to glow like that?", "Careful. Things like the {item} have owners.", "Oh gods, the {item}. Someone will want that back."],
      blunt: ["The {item}. Good. Keep moving.", "That's worth more than this whole trip.", "Don't drop it."],
      poetic: ["The {item}. It's been waiting down here a long time.", "Look how it takes the torchlight.", "Somebody buried that with their hopes, I bet."],
      devout: ["Well, saints be thanked. The {item}.", "That's a gift, that is. Use it well.", "Treat that with respect. It's old."],
      sly: ["The {item}. I know three buyers already.", "That buys a house, that does. A big one.", "Well, well. Shares, {b}?"],
      cheerful: ["The {item}! Marvellous!", "What luck! The {item}!", "Oh, today's a good day."],
      stoic: ["The {item}. Rare.", "A good find.", "Keep it close."]
    },
    reply: {
      gruff: ["Lucky. Now eyes forward.", "Guild property. Mostly.", "It is heavier than it looks. Good."],
      dry: ["Mine. Mine mine mine.", "I will let you touch it. Once.", "Told you this hole was worth it."],
      grand: ["I knew where to look.", "It practically called to me.", "I may write a paper on it."],
      warm: ["I can hardly believe it.", "We'll share our luck tonight.", "It's meant for one of us. I can feel it."],
      eager: ["I can barely stand still!", "Can you believe it? Me!", "Wait till the hall sees this!"],
      nervous: ["I am scared to touch it.", "What if I break it?", "Please nobody tell the dead."],
      blunt: ["Mine now.", "Good. Next.", "Pack it. Let us go."],
      poetic: ["It's humming. Very softly.", "It's older than the hill above us.", "I'm almost scared to breathe on it."],
      devout: ["It's not mine, really. I'm just carrying it.", "I'll keep it safe.", "I don't deserve that."],
      sly: ["Finders keepers, as the saying goes.", "Its price just went up.", "I will remember who said shares."],
      cheerful: ["Best day in months!", "I could dance. I might.", "Lucky, lucky me."],
      stoic: ["It is only a thing.", "It will serve.", "On we go."]
    },
    chime: {
      gruff: ["Keep your mind on the job.", "Do not get greedy now.", "Good find. Now quiet."],
      dry: ["And I get nothing. Again.", "Do I hear a share being offered?", "Lovely. Another thing to carry."],
      grand: ["Remarkable.", "I want to study it later.", "A museum piece."],
      warm: ["Oh, how lovely.", "What a find.", "Well done, you."],
      eager: ["Can I hold it after?", "Wow. Just wow.", "Best guild ever."],
      nervous: ["Is anyone else worried?", "Let us leave before something wakes.", "Should it be humming?"],
      blunt: ["Enough staring.", "Pack it and move.", "Worth the walk."],
      poetic: ["Some things are worth the dark.", "Funny where things end up.", "Worth every step down."],
      devout: ["We'll give thanks for that later.", "Well found.", "That's a blessing."],
      sly: ["I want it on record I was here.", "That is a lot of coin.", "Somebody count the shares."],
      cheerful: ["What a find!", "Ha! Wonderful!", "Today's a good day."],
      stoic: ["Good.", "Eyes forward.", "So it goes."]
    }
  },
  gold: {
    open: {
      gruff: ["That's a fair few coins. Into the pouch.", "Count it later.", "Good haul. Bag it."],
      dry: ["Coin, and the Steward will want all of it.", "I heard coins. Don't lie to me.", "I'll pretend I didn't see that."],
      grand: ["Old mint, these. Fascinating.", "Coins? How quaint.", "Older than the kingdom, these coins."],
      warm: ["That'll go a long way at the hall.", "That's bread for a month.", "Well found. That's for the hall."],
      eager: ["Gold! We're rich!", "Coins! A whole pile!", "You found gold! Again!"],
      nervous: ["Someone's going to miss that.", "Should we leave some? For luck?", "Coins near bones are bad luck, you know."],
      blunt: ["Gold. Bag it.", "Good. Move on.", "Gold. Done."],
      poetic: ["Cold coin. Somebody counted that once.", "Warm from a dead man's hand, those.", "Little suns in the dark."],
      devout: ["Tithe first, mind.", "That'll keep the chapel lamps lit.", "Use it well. Coin tests people."],
      sly: ["Some of that was always mine.", "Did you count it slowly? I didn't.", "The Steward needn't know all of it."],
      cheerful: ["Gold! Drinks for everyone!", "Ooh, hear that jingle!", "Coins! Lovely!"],
      stoic: ["Gold.", "Coin.", "Bag it."]
    },
    reply: {
      gruff: ["Counted.", "Steward gets it. All of it.", "Into the pouch."],
      dry: ["Mostly all of it.", "I counted twice. Out loud.", "Every coin counted. Mostly."],
      grand: ["Money is so vulgar. Give it here.", "I'll keep it safe. In my sleeve.", "Coin is just metal with opinions."],
      warm: ["For the hall.", "Someone needs it more than we do.", "It'll feed a few mouths."],
      eager: ["I heard it first!", "So shiny!", "Can I carry the pouch?"],
      nervous: ["Do not drop it. It echoes.", "Quietly. Please.", "I hope the owner is not coming back."],
      blunt: ["Fine.", "Bagged.", "Good. Go."],
      poetic: ["Listen to it chink.", "Gold forgets its owners fast.", "Cold coin, warm supper."],
      devout: ["A tenth to the shrine.", "For the hall and the poor.", "We'll put it to good use."],
      sly: ["Counted. Roughly.", "The Steward trusts us. Sweet.", "My pockets were empty anyway."],
      cheerful: ["Lovely sound, that.", "More!", "Good, good, good."],
      stoic: ["For the hall.", "It is counted.", "Hm."]
    }
  },
  cache: {
    open: {
      gruff: ["Good eyes.", "Loose stone? Open it slowly.", "Hidden stash. Mind the lid."],
      dry: ["Hidden stash. Of course it was me. Wait, it was {b}?", "A cache, {b}. People hide the best things under floors.", "A cache. And here I was having a dull day."],
      grand: ["People only hide things worth having.", "A cache. How deliciously secretive.", "Concealed stores. A classic."],
      warm: ["How did you even see that, {b}?", "Someone left this hoping to come back for it. Poor soul.", "Oh, {b}, you clever thing."],
      eager: ["A secret! A real secret!", "How did you know it was there?", "A stash! Open it, open it!"],
      nervous: ["{b}, hidden things are hidden for a reason.", "What if it is a trap, {b}?", "Slowly, {b}. Please, slowly."],
      blunt: ["Good find, {b}. Open it.", "Loose stone. Stash. Nice, {b}.", "{b}. Empty it, quick."],
      poetic: ["Somebody's secret, kept for nobody.", "Somebody hid that and never came back.", "Funny what people leave behind."],
      devout: ["Sorry, whoever hid this.", "Somebody meant to come back for that.", "A little mercy under the floor."],
      sly: ["{b}, a stash! My favourite word.", "Nobody hides junk, {b}.", "Oh, {b}. You have the gift."],
      cheerful: ["You clever clogs!", "A secret stash! Brilliant!", "Treasure under the floor!"],
      stoic: ["A cache. Good, {b}.", "Well found.", "Open it, {b}."]
    },
    reply: {
      gruff: ["Saw the dust was wrong.", "Floors do not usually move.", "Old habit. Check every stone."],
      dry: ["I see everything. It is a burden.", "The mortar was too new. Amateurs.", "Dust lies. I do not."],
      grand: ["Observation. Pure observation.", "I felt the draught.", "Deduction, purely."],
      warm: ["I just had a feeling.", "The dust was wrong, that's all.", "Someone hoped. I found it."],
      eager: ["I just knew!", "My first secret stash!", "There might be more!"],
      nervous: ["I nearly did not say anything.", "I hope nobody misses it.", "It might have been a trap. Lucky."],
      blunt: ["The stone was loose.", "Saw it. Took it.", "Easy."],
      poetic: ["The stone sounded hollow.", "It wanted finding.", "The dust lay wrong."],
      devout: ["Lucky, I think.", "I just looked twice.", "Somebody must be watching over us."],
      sly: ["Hiding spots are my trade.", "Takes one to know one.", "Never trust a floor."],
      cheerful: ["Lucky me!", "Easy!", "What a treat!"],
      stoic: ["I looked.", "It was there.", "Hm."]
    }
  },
  trap_spotted: {
    open: {
      gruff: ["Trap. Step where I step.", "Spikes ahead. Good eyes, {b}.", "Good eyes, {b}. Single file."],
      dry: ["Plate in the floor. Nobody dance.", "Trap. Walk around it like sensible people.", "{b} found a trap. Before a foot did, for once."],
      grand: ["A pressure plate. Primitive, but sincere.", "Do mind the rather obvious trap, everyone.", "A crude snare. Well spotted."],
      warm: ["There's a trap there. Careful, everyone.", "Thank you. My feet are grateful.", "Careful, loves. Trap."],
      eager: ["Trap! Good spot!", "Ooh, a real trap! Good eyes!", "Look, a plate in the floor! Nobody step!"],
      nervous: ["A trap. Of course there is a trap.", "{b}, are there more? There are more.", "I was about to step there. I really was."],
      blunt: ["Trap. Go round.", "{b} saw a trap. Everyone, around.", "Plate. Left side. Avoid it."],
      poetic: ["The floor's smiling at us. With teeth.", "Somebody laid that very carefully.", "Somebody wanted us to step there."],
      devout: ["Good eyes.", "Saints, that was close.", "Walk with care. They hide them in the stone."],
      sly: ["Nice trap. Who sets these? I want tips.", "{b} found it. I was testing you.", "A trap, {b}. Free lesson."],
      cheerful: ["Trap spotted! Well done!", "Nobody gets caught today!", "Saved our toes again!"],
      stoic: ["Trap.", "Around it.", "Good eyes, {b}."]
    },
    reply: {
      gruff: ["Noted.", "Around it, then.", "Single file."],
      dry: ["I always see them.", "Obviously.", "You're welcome, as always."],
      grand: ["I was about to point it out.", "I saw it first. I simply chose silence.", "Simple, once one knows where to look."],
      warm: ["Careful, all of you.", "Mind your feet.", "Hold hands if you need to."],
      eager: ["I saw it! I did!", "I want to find the next one!", "My first trap!"],
      nervous: ["There will be more.", "My heart.", "Step exactly where I stepped."],
      blunt: ["Go.", "Around. Now.", "Move on."],
      poetic: ["Patient things, traps.", "It's been waiting years for a foot.", "Not today, it doesn't."],
      devout: ["Thank goodness.", "We're looked after.", "Mind your step, everyone."],
      sly: ["I would have set it better.", "Amateur work.", "Good thing I am here."],
      cheerful: ["Easy!", "Not today, trap!", "Toes saved!"],
      stoic: ["Yes.", "Go on.", "Mind it."]
    }
  },
  trap_hit: {
    open: {
      gruff: ["{b}. Walk it off.", "Watch your feet, {b}.", "Up, {b}. Keep your eyes low."],
      dry: ["That looked like it hurt, {b}.", "Well, now we know where the trap is.", "Found the trap, {b}. Personally."],
      grand: ["You found the trap, {b}. With your foot.", "An excellent demonstration, {b}. Do not do it again.", "{b}, that floor was clearly suspicious."],
      warm: ["Hold still, let me look.", "Oh, love. Sit, I'll bind it.", "Let me see your leg."],
      eager: ["Are you all right? That was loud!", "Whoa! That looked like it hurt!", "You stepped right on it! Ouch!"],
      nervous: ["Oh no, {b}. I knew it. I knew it.", "{b}, are you hurt? Is it poison?", "That could have been me, {b}."],
      blunt: ["{b}. Watch the floor.", "Get up, {b}.", "That was careless, {b}."],
      poetic: ["The floor bit you. It was hungry.", "Well, now we know where the teeth are.", "That'll scar. They always do."],
      devout: ["Sit still a moment.", "Let me look at that.", "The path tests us all."],
      sly: ["{b}, I would have charged for that warning.", "Well, {b}, now we know.", "Bold plan, {b}."],
      cheerful: ["Up you get! Still in one piece!", "Ooh. Still got all your toes?", "Shake it off. You're fine."],
      stoic: ["{b}. Up.", "It happens.", "Walk on, {b}."]
    },
    reply: {
      gruff: ["It is nothing.", "Barely scratched.", "Walking it off."],
      dry: ["I meant to do that.", "Ow. Ow. Fine.", "The floor and I disagree."],
      grand: ["A minor setback.", "That was undignified.", "I was testing it. For you."],
      warm: ["I am all right, really.", "Just a scratch, love.", "Do not fuss. Well, a little."],
      eager: ["I am fine! Totally fine!", "That was actually exciting!", "Ow! Still worth it!"],
      nervous: ["Is it bleeding? It is bleeding.", "I knew it. I just knew it.", "I need a moment. Please."],
      blunt: ["It is nothing. Go.", "Leg works. Move.", "Fine."],
      poetic: ["It bit. I bled. We're even.", "A small red lesson.", "It'll scar. I don't mind scars."],
      devout: ["It's nothing. Really.", "A lesson, humbly taken.", "It'll mend."],
      sly: ["I wanted the sympathy.", "I will bill the dungeon.", "Nobody saw that."],
      cheerful: ["Ow! Ha! Ow.", "Just a nip!", "Still smiling!"],
      stoic: ["It is little.", "Walk on.", "It passes."]
    }
  },
  rise: {
    open: {
      gruff: ["Told you to leave the coffins shut.", "Dead stay dead. Usually.", "{b}. Next time, leave the lid."],
      dry: ["So the coffins are not empty. Good to know.", "Who opened the coffin? Hands up.", "Lovely, {b}. You woke a neighbour."],
      grand: ["Ah. A lingering soul. Rude.", "Well, that's what we get for curiosity.", "You've disturbed the departed. Again, {b}."],
      warm: ["Rest, poor thing. Rest.", "That one should have stayed asleep.", "Oh, poor soul. {b}, step back."],
      eager: ["You woke one up! It's moving!", "It got up! It actually got up!", "A walking corpse! Like the stories!"],
      nervous: ["I said not to open it. I said.", "{b}, why would you touch the coffin?", "It is moving. Why is it moving?"],
      blunt: ["{b}. Stop opening coffins.", "Dead thing up. Put it down.", "Told you. Shut lids stay shut."],
      poetic: ["The dead sleep badly here.", "You knocked, and something answered.", "It got up like a bad memory."],
      devout: ["Back to your rest, poor soul.", "We don't disturb the dead.", "Poor thing. Let's give it peace."],
      sly: ["{b}, was there anything in it at least?", "Coffins come with guards. Who knew?", "Worth it if there was a ring."],
      cheerful: ["Well! That woke us all up!", "A lively one!", "Up and about! Rude!"],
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
      poetic: ["It's gone back to sleep.", "Dust to dust, twice over.", "Poor thing only wanted to lie down."],
      devout: ["May it rest now.", "Sorry, whoever you were.", "Back to the earth."],
      sly: ["There was a ring. Worth it.", "I regret very little.", "Risk and reward, friends."],
      cheerful: ["Back to sleep, then!", "All tidy now!", "No harm done!"],
      stoic: ["It rests.", "Done.", "Lesson learned."]
    }
  },
  hurt: {
    open: {
      gruff: ["You're bleeding. Fall back next time.", "Stay behind me.", "Bind that before it stiffens."],
      dry: ["You look terrible.", "Don't die. I'm not carrying you.", "You're leaking, {b}."],
      grand: ["You look rather the worse for wear.", "One does need blood on the inside, {b}.", "I recommend not bleeding."],
      warm: ["Let me see that. Now.", "Breathe. You're all right.", "Oh, come here, sweetheart."],
      eager: ["You're bleeding! A lot!", "Are you all right? Say yes!", "That looked awful!"],
      nervous: ["That's a lot of blood. Is it?", "Sit down. Can you sit?", "Please don't faint. Please."],
      blunt: ["Bandage. Now.", "You're hurt. Fix it.", "Stay back next fight."],
      poetic: ["That's a deep one.", "That'll be a scar to remember this place by.", "You're white as chalk."],
      devout: ["Be still. Let me look.", "Sit. You're in good hands.", "Easy. Breathe."],
      sly: ["You look worse than my debts.", "Bleed on them, not my boots.", "Who did that? I want a word."],
      cheerful: ["Chin up. Only a scratch!", "You'll heal in no time!", "Hang on, nearly there!"],
      stoic: ["Bind it.", "Breathe.", "You'll live."]
    },
    reply: {
      gruff: ["I have had worse.", "It is nothing.", "Bind it. Done."],
      dry: ["I am fine. Stop looking at me.", "I meant to bleed on that.", "Blood is overrated."],
      grand: ["Merely a flesh wound. Several.", "I shall live. Probably.", "It adds character."],
      warm: ["Thank you. It stings.", "I will mend.", "It is better already."],
      eager: ["I am fine! Mostly!", "It will make a good scar, right?", "I can still fight!"],
      nervous: ["Is it bad? Tell me it is not bad.", "I think I need to sit.", "Just... give me a moment."],
      blunt: ["I am fine. Move.", "Leave it.", "Bandage. Then go."],
      poetic: ["It stings like anything.", "Pain's a loud teacher.", "I'll be all right."],
      devout: ["It's nothing.", "It'll mend.", "Thank you. I'm all right."],
      sly: ["I will send them a bill.", "Worth it. Probably.", "Do not tell the Steward."],
      cheerful: ["Barely felt it!", "Still standing!", "A scratch! Just a scratch!"],
      stoic: ["It is a scratch.", "I will heal.", "Go on."]
    }
  },
  ally_down: {
    open: {
      gruff: ["That was too close. We don't let it happen again.", "On your feet. Slowly.", "Up. Slow. Good."],
      dry: ["You gave us a scare.", "We nearly lost you back there.", "That was a poor place for a nap."],
      grand: ["I did not care for that at all.", "That was far too close.", "You alarmed us all terribly."],
      warm: ["I thought I'd lost you.", "Stay with me. Always.", "My heart stopped. Don't do that."],
      eager: ["You're up! You scared me!", "I thought that was it! Never again!", "You came back! Ha!"],
      nervous: ["I thought you were dead. Truly.", "Please never do that again.", "I couldn't breathe when you fell."],
      blunt: ["You fell. Fix your footing.", "Up. Stay up.", "Not again."],
      poetic: ["You went somewhere dark for a moment.", "We nearly lost you there.", "You came back. Good."],
      devout: ["Thank the saints. You're back.", "Somebody up there wants you here.", "You're with us. Good."],
      sly: ["You nearly left owing me coin.", "Not yet. You owe me a drink.", "You cheated death. Teach me."],
      cheerful: ["You're back! Tough as old boots!", "Up again! You never stay down!", "Welcome back!"],
      stoic: ["Good. Up.", "You fell. You rose.", "Stay close."]
    },
    reply: {
      gruff: ["I am up. That is what counts.", "Will not happen twice.", "Lesson learned."],
      dry: ["I was resting. Strategically.", "I am fine. Stop fussing.", "Just checking the floor."],
      grand: ["A temporary indignity.", "I was merely studying the floor.", "I was in no real danger."],
      warm: ["I'm here. Thank you.", "Not yet, it seems.", "I'm here. Don't cry."],
      eager: ["I am back! I am back!", "That was too close!", "I saw a light! Or a torch."],
      nervous: ["I am never going near that again.", "I am shaking. Is that normal?", "Please do not let me fall again."],
      blunt: ["I am up. Go.", "My fault. Move on.", "It will not happen again."],
      poetic: ["It went very quiet down there.", "I could hear you all, far off.", "Let's not do that again."],
      devout: ["Not my hour yet.", "Somebody held on to me.", "Thank you. Truly."],
      sly: ["Death and I have an arrangement.", "Not today. I am owed things.", "I was haggling with it."],
      cheerful: ["Can't get rid of me!", "Up and about!", "Still here!"],
      stoic: ["I am up.", "It passed.", "Go on."]
    },
    chime: {
      gruff: ["We hold the line together.", "Nobody stays down.", "Close ranks."],
      dry: ["Next time, duck.", "You owe the healer a drink.", "Try staying upright."],
      grand: ["Most unpleasant.", "Let's not repeat that.", "Let's all remain upright."],
      warm: ["Thank goodness.", "We look after each other.", "Stay close, all of you."],
      eager: ["Nobody else fall! Promise!", "Phew!", "Too close!"],
      nervous: ["My heart cannot take it.", "Can we go slower?", "Please, everyone, careful."],
      blunt: ["Watch each other.", "Tighter.", "Nobody else."],
      poetic: ["Too close.", "That was a near thing.", "Let's be careful."],
      devout: ["Thank goodness.", "We're all here.", "Saints be thanked."],
      sly: ["Two drinks owed now.", "Not losing anyone today.", "Death can wait."],
      cheerful: ["Back together!", "All here!", "That's the spirit!"],
      stoic: ["Together.", "Hold.", "We go on."]
    }
  },
  boss_seen: {
    open: {
      gruff: ["That is it. {boss}. Shields up, heads clear.", "We know our work. {boss} goes down like the rest.", "{boss}. Stay on me. Nobody runs."],
      dry: ["So that is {boss}. Bigger than the stories.", "I do not like the look of {boss}.", "{boss}. Wonderful. Just what I wanted."],
      grand: ["{boss}. I've read about this one. Do as I say.", "Remarkable. {boss}. Do try to survive, everyone.", "{boss}. Watch it first, then kill it."],
      warm: ["Saints keep us. That's {boss}.", "Stay close to me. That's no ordinary thing.", "That's {boss}. Stay together, loves."],
      eager: ["That's {boss}! The actual {boss}!", "I've heard songs about {boss}!", "Look at the size of it!"],
      nervous: ["That is {boss}. That is really {boss}.", "Oh gods. {boss}. Is it too late to leave?", "I do not want to fight {boss}. I will."],
      blunt: ["{boss}. Kill it.", "There. {boss}. Plan as usual.", "{boss}. Big. Slow. Hit it."],
      poetic: ["So that's {boss}. Sitting there like it owns the dark.", "There it is. End of the road.", "{boss}. Bigger than the stories."],
      devout: ["Saints stand with us.", "{boss}. We're not alone in this.", "Say your prayers. Quietly."],
      sly: ["{boss}. What is it guarding? Hm?", "{boss}. Big things guard big hoards.", "Bet you a gold {boss} has a weak side."],
      cheerful: ["{boss}! Here we go, then!", "Just our size, that one.", "Big one! Let's have it!"],
      stoic: ["{boss}.", "There it is. {boss}.", "{boss}. We begin."]
    },
    reply: {
      gruff: ["On me.", "Together, then.", "Shields first."],
      dry: ["Fine. Let us dance.", "I will be at the back. Shooting.", "Cannot wait."],
      grand: ["Splendid. Let's begin.", "Do try not to block my line of sight.", "Follow my lead."],
      warm: ["We can do this.", "I am with you.", "Together, always."],
      eager: ["Let us go!", "Yes! Finally!", "I am ready! So ready!"],
      nervous: ["I will try.", "Stay near me. Please.", "Right. Right. Breathe."],
      blunt: ["Go.", "Kill it.", "Hit it hard."],
      poetic: ["Let's finish its story.", "To the end of it, then.", "Here we go."],
      devout: ["Steady hands, everyone.", "Amen.", "Together, then."],
      sly: ["Watch for its hoard.", "First pick of the loot is mine.", "After you."],
      cheerful: ["Let's do it!", "Here we go!", "Right behind you!"],
      stoic: ["Yes.", "Now.", "Hold."]
    }
  },
  boss_down: {
    open: {
      gruff: ["{boss} is down. Good work. All of you.", "That is {boss} done.", "{boss} is dead. Well fought."],
      dry: ["We did it. {boss}! We actually did it.", "Who's the best guild? Us.", "Gone. I barely broke a sweat. Barely."],
      grand: ["{boss}, vanquished. I shall write this down.", "A historic moment, that.", "{boss} is down. As I predicted."],
      warm: ["Thank goodness. It's over.", "You were all so brave.", "Come here, all of you."],
      eager: ["It's DOWN! We did it!", "We beat {boss}! Us!", "Did you see it fall? Did you?"],
      nervous: ["Is {boss} really dead? Poke it.", "{boss} is down. I think. Is it?", "We... we did it? {boss} is gone?"],
      blunt: ["{boss} dead. Good. Loot it.", "{boss} is done. Next.", "Down. {boss} is finished."],
      poetic: ["Listen. It's gone quiet.", "So that's the end of {boss}.", "It's over. Listen to that."],
      devout: ["It's over. Thank the saints.", "Rest now. Trouble no one.", "We came through."],
      sly: ["{boss} is down. Now, the hoard.", "{boss} dead. Who checks the pockets?", "That is {boss}. Payday."],
      cheerful: ["It's done! Hooray!", "Goodbye, {boss}!", "We did it! What a team!"],
      stoic: ["{boss} is down.", "It is done.", "{boss}. Finished."]
    },
    reply: {
      gruff: ["Do not get soft now.", "Patch up. Then on we go.", "Count heads."],
      dry: ["Drinks are on {a}.", "I want that on a banner.", "Took its time dying."],
      grand: ["Naturally. My plan worked.", "Mostly my doing, but well done.", "History will note my part."],
      warm: ["Rest a moment, all of you.", "I'm so proud of us.", "Thank you, all of you."],
      eager: ["Best day in ages!", "Can we find another?", "I want to tell everyone!"],
      nervous: ["I can stop shaking now.", "Are we sure it is dead?", "I need to sit down."],
      blunt: ["Good. Loot.", "Next.", "Done."],
      poetic: ["The quiet's lovely.", "Somebody will sing about that.", "Listen to that silence."],
      devout: ["Thank goodness.", "We were looked after.", "Amen to that."],
      sly: ["Who is checking the pockets?", "Now the fun part.", "Where is its treasure?"],
      cheerful: ["Brilliant!", "What a team!", "Wonderful!"],
      stoic: ["It is over.", "Good.", "Rest."]
    },
    chime: {
      gruff: ["Good work.", "Stay sharp anyway.", "Proud of you."],
      dry: ["Best day in ages.", "Banner. I want a banner.", "We are unstoppable. Mostly."],
      grand: ["History, made.", "Note the date.", "A triumph."],
      warm: ["Bless us all.", "We did it together.", "My brave ones."],
      eager: ["Woo!", "I'll never forget this!", "There'll be songs!"],
      nervous: ["We lived!", "Is it over?", "Oh, thank the gods."],
      blunt: ["Good riddance.", "Move on.", "Loot first."],
      poetic: ["The stones will remember that.", "Quiet, at last.", "What a thing to see."],
      devout: ["Thank goodness.", "We came through.", "Well fought, all."],
      sly: ["Payday.", "Pockets first.", "Ha. Rich."],
      cheerful: ["Hooray!", "Ha ha!", "Splendid!"],
      stoic: ["Finished.", "So.", "Rest now."]
    }
  },
  nat20: {
    open: {
      gruff: ["Clean dodge, {b}.", "Lucky, {b}. Or good. I will take either.", "{b}. That should have hit you."],
      dry: ["{b}, did you just jump over that?", "How did you get out of that, {b}?", "{b}, you are luckier than you deserve."],
      grand: ["A truly improbable escape.", "The odds were against you. Odds are overrated.", "That was quite absurdly lucky."],
      warm: ["Someone up there likes you!", "You nearly gave me a fright.", "Oh! I couldn't look!"],
      eager: ["That was amazing! How?!", "Did you see that dodge?", "Teach me that! Please!"],
      nervous: ["{b}, I thought that had you. I truly did.", "How are you alive, {b}?", "{b}, do not do that to me."],
      blunt: ["Lucky, {b}. Do not count on it.", "Good dodge, {b}.", "{b}. Fast. Good."],
      poetic: ["You moved like smoke.", "Luck kissed you there.", "That went right through where you were."],
      devout: ["Saints, that was close.", "Someone's watching over you.", "That's a blessing, that."],
      sly: ["{b}, I want your luck. Name a price.", "{b}, you lucky dog.", "Luck likes you, {b}. Share her."],
      cheerful: ["You slippery eel!", "What a dodge!", "Shrugged it off! Ha!"],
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
      poetic: ["The wind owed me one.", "I don't know how either.", "I just moved."],
      devout: ["Not me. Luck.", "Somebody's looking out for me.", "Thank goodness."],
      sly: ["Luck is a skill.", "I always land on my feet.", "Never bet against me."],
      cheerful: ["Missed me!", "Too quick!", "Lucky me!"],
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
      poetic: ["It caught you.", "You stood right where it was going.", "That'll sting for days."],
      devout: ["Hold still. Let me look.", "Breathe. You're all right.", "Easy now. I've got you."],
      sly: ["{b}, rule one: do not stand in it.", "{b}, that cost you. Literally.", "{b}, I saw that coming. Nobody asked."],
      cheerful: ["Oops! Up you get!", "You'll be right as rain!", "Shake it off! Next time!"],
      stoic: ["Move sooner.", "It caught you.", "Up."]
    },
    reply: {
      gruff: ["Noted.", "Will not happen again.", "Too slow. Will fix it."],
      dry: ["It moved. The floor moved.", "Thanks for the advice.", "I was admiring it."],
      grand: ["I was distracted by its architecture.", "Most undignified.", "I was studying it."],
      warm: ["I tried, I really did.", "I will be quicker.", "Next time, love."],
      eager: ["I will be faster! Promise!", "That stung!", "Next time I will jump!"],
      nervous: ["I froze. I just froze.", "I am sorry. I am so sorry.", "It hurts. It really hurts."],
      blunt: ["I know.", "Slow. My fault.", "Next time."],
      poetic: ["It came out of nowhere.", "I was miles away.", "Too slow by a heartbeat."],
      devout: ["It's all right.", "I'll be quicker.", "Lesson learned."],
      sly: ["Bad luck. Not bad skill.", "That one was rigged.", "I will get it back."],
      cheerful: ["Ow!", "Just a tickle!", "I'm all right!"],
      stoic: ["So it goes.", "It passes.", "Fine."]
    }
  },
  new_floor: {
    open: {
      gruff: ["Deeper. Same drill.", "Keep your spacing.", "Down again. Watch the corners."],
      dry: ["It smells worse already.", "Down we go. Again.", "Lower. Because the last bit was so nice."],
      grand: ["The masonry's older down here. Much older.", "Deeper we go, into history.", "Note the change in stonework."],
      warm: ["Stay close, everyone.", "Deeper. Hold on to each other.", "Careful on the stair."],
      eager: ["Deeper than ever!", "What's down here, do you think?", "Bet it's huge down here!"],
      nervous: ["It's darker. Is it darker?", "Do we have to go down?", "I can hear things down here."],
      blunt: ["Down. Go.", "Same plan.", "Deeper. Keep up."],
      poetic: ["The air's different down here.", "Listen. Even the drips sound older.", "Smell that? Nobody's breathed this air in years."],
      devout: ["Careful down the stair.", "Mind the steps. They're worn.", "Stay together down here."],
      sly: ["Deeper means richer.", "The good stuff's always low.", "Smell that? Treasure."],
      cheerful: ["Down we go, then!", "New sights!", "Down we go!"],
      stoic: ["Deeper.", "On.", "Down."]
    },
    reply: {
      gruff: ["Hm.", "Lead on.", "Stay tight."],
      dry: ["I miss the sky.", "Lovely. More stairs.", "Thrilling."],
      grand: ["Fascinating.", "Do keep up.", "Splendid masonry."],
      warm: ["Together.", "We will be fine.", "Step carefully."],
      eager: ["Race you!", "Yes!", "I want to see everything!"],
      nervous: ["Right behind you.", "Stay together. Please.", "I do not like stairs."],
      blunt: ["Go.", "Keep up.", "Watch the steps."],
      poetic: ["Down into the old dark.", "Listen to it.", "Mind your heads."],
      devout: ["Careful, all.", "Right behind you.", "Together."],
      sly: ["Lead the way. I will watch your back.", "Eyes out for loose stones.", "Richer by the step."],
      cheerful: ["Here we go!", "Lovely!", "Adventure!"],
      stoic: ["On.", "Down.", "Yes."]
    }
  },
  low_potions: {
    open: {
      gruff: ["Only {n} draughts left. Nobody wastes one.", "Supplies are thin. Careful from here.", "{n} draughts. Drink only if you must."],
      dry: ["We are down to {n} potions. Just saying.", "Who drank all the draughts?", "{n} draughts. Do pace yourselves."],
      grand: ["We have {n} draughts left. I counted. Twice.", "Our supplies are, shall we say, philosophical.", "Down to {n} draughts. Regrettable."],
      warm: ["Only {n} draughts. I will heal what I can.", "Let me do the healing. Save the draughts.", "{n} draughts left. Come to me first."],
      eager: ["Only {n} draughts! Uh oh!", "Down to {n}! Who drank them?", "{n} left! Is that bad?"],
      nervous: ["Only {n} draughts. We should turn back.", "{n} left. That is not many. Is it?", "Oh no. {n} draughts. Oh no."],
      blunt: ["{n} draughts. Ration them.", "{n} left. Nobody gets hit.", "We have {n}. Make them count."],
      poetic: ["{n} draughts. That's not much between us and all this.", "We're running dry.", "{n} little bottles. That's all."],
      devout: ["{n} draughts. Let's be careful.", "Only {n}. Nobody take chances.", "{n} left. We'll manage."],
      sly: ["{n} draughts. I may have a spare. For a price.", "{n} left. Someone has been sipping.", "{n}. I would sell mine at double."],
      cheerful: ["{n} draughts! Plenty! Probably!", "Still {n} left! Good enough!", "{n} draughts! We'll manage!"],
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
      poetic: ["Then we're careful.", "Then nobody gets hit.", "We've had less."],
      devout: ["We'll manage.", "Then we take care.", "Careful it is."],
      sly: ["I have one hidden. Joking.", "Mine is spoken for.", "Good thing I am careful."],
      cheerful: ["We'll be fine!", "Plenty of pluck instead!", "Who needs them!"],
      stoic: ["It will do.", "We'll manage.", "Then we are careful."]
    }
  },
  camp: {
    open: {
      gruff: ["Ten minutes. Eat. Check straps.", "Rest. Not sleep.", "Rest. Weapons in reach."],
      dry: ["Finally. My feet hate me.", "Who has the bread?", "A rest. In a crypt. How cosy."],
      grand: ["A short rest. I'll go over my notes.", "Lovely. A moment of civilisation.", "A pause. Do sit."],
      warm: ["Sit, everyone. Let me look at you.", "Eat something, please.", "Here, have some bread. Eat."],
      eager: ["Can we tell stories?", "A rest! I'm not even tired. Well, a bit.", "Who wants to hear what I saw?"],
      nervous: ["Is it safe to stop here?", "I will take first watch. I will not sleep anyway.", "Should we light a fire? Will it see?"],
      blunt: ["Rest. Eat. Short.", "Sit. Fix your kit.", "Ten minutes. Then up."],
      poetic: ["Listen to how quiet it is.", "A little fire against all this dark.", "Sit. Just for a bit."],
      devout: ["Sit, everyone. Rest a while.", "A moment's peace. Good.", "Rest, all of you."],
      sly: ["Rest. I will count the loot.", "Anyone fancy a game of dice?", "Sit. Who is hiding cheese?"],
      cheerful: ["Picnic time!", "A rest! Lovely!", "Sit down, everyone! Bread!"],
      stoic: ["Rest.", "Sit. Breathe.", "We stop here."]
    },
    reply: {
      gruff: ["Hm.", "Five, then.", "Sharpen first."],
      dry: ["Bread. Now.", "I will take watch.", "Wake me never."],
      grand: ["Wake me for anything important.", "Is there tea? No? Barbaric.", "I'll review my notes."],
      warm: ["Just a little rest.", "Eat something.", "Eat. You need it."],
      eager: ["Story time!", "I am too excited to sleep!", "Me first!"],
      nervous: ["I will keep my eyes open.", "Did you hear that?", "Just a short one. Please."],
      blunt: ["Eating.", "Fine.", "Kit first."],
      poetic: ["Nice to sit.", "My feet thank you.", "Just for a bit."],
      devout: ["A word of thanks, then sleep.", "Thank you.", "Peace."],
      sly: ["Dice, anyone?", "I will watch the bags.", "The cheese is mine."],
      cheerful: ["Bread!", "Lovely!", "Comfy!"],
      stoic: ["Rest.", "Good.", "Quiet."]
    }
  },
  interrupt: {
    open: {
      gruff: ["Good cut, {b}. Keep doing that.", "Nice timing, {b}.", "{b}. Good stop."],
      dry: ["{b} shut it right up.", "Did you see its face, {b}? Priceless.", "{b}, you rudely interrupted it. Well done."],
      grand: ["Splendid timing.", "Mid-word. Rude, but effective.", "A textbook interruption."],
      warm: ["Well done, {b}! You stopped it.", "That saved us, {b}.", "{b}, you clever thing. Well done."],
      eager: ["You stopped it mid-spell!", "Right in the mouth!", "That was so fast!"],
      nervous: ["{b}, thank you. That spell looked awful.", "Oh good, {b}. Oh good.", "{b}, you stopped it. I could hug you."],
      blunt: ["Good stop, {b}.", "{b}. Again next time.", "That is how, {b}."],
      poetic: ["You cut it off mid-word.", "Shut it right up.", "It never got the words out."],
      devout: ["Good timing.", "Well struck.", "That saved us."],
      sly: ["{b}, nice. It never saw it.", "{b}, rude. I love it.", "{b}, that is a trick I would pay to learn."],
      cheerful: ["Shut it right up!", "Nice one!", "Smashing timing!"],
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
      poetic: ["I hate a long speech.", "It talked too much.", "Someone had to."],
      devout: ["Lucky timing.", "I just went for it.", "Glad it worked."],
      sly: ["Practice. Lots.", "Timing is everything.", "That will cost it."],
      cheerful: ["Shush!", "Hush, you!", "Easy peasy!"],
      stoic: ["It stopped.", "Good.", "It had to be done."]
    }
  },
  kills: {
    open: {
      gruff: ["That's a fair few down.", "Steady work, this.", "Keep it clean."],
      dry: ["Dead things. Re-dead things?", "I lost count a while back.", "They do keep coming."],
      grand: ["A significant tally. I keep a ledger.", "I've stopped counting. Nearly.", "Quite the body count."],
      warm: ["Rest well, all of them.", "Poor things.", "That's enough for one day, surely."],
      eager: ["I've lost count! Is that a record?", "So many! Whoo!", "We're on a roll!"],
      nervous: ["And more out there.", "How many more are there?", "My arms hurt."],
      blunt: ["Keep going.", "Good. More.", "Keep at it."],
      poetic: ["They just keep coming.", "It's thinning out, I think.", "Quieter now."],
      devout: ["Rest, the lot of them.", "May they find peace.", "Back to the earth with them."],
      sly: ["Any bounty on these?", "Shame they carry so little coin.", "I'm counting mine."],
      cheerful: ["What a team!", "Down they go!", "Lovely work!"],
      stoic: ["More ahead.", "Keep on.", "So."]
    },
    reply: {
      gruff: ["Keep counting.", "More ahead.", "Keep the count."],
      dry: ["Who is winning?", "I want my share counted.", "Thrilling arithmetic."],
      grand: ["Most of them mine.", "I have notes.", "My share is larger."],
      warm: ["May they rest.", "Enough for one day.", "Let them rest."],
      eager: ["More! More!", "I got six!", "Can we keep score?"],
      nervous: ["Please let that be most.", "I do not want to count.", "Too many."],
      blunt: ["More to go.", "Count later.", "Keep at it."],
      poetic: ["Quieter, anyway.", "Let's hope that's most of them.", "The dark's thinning."],
      devout: ["Peace to them.", "Rest, all of you.", "Enough now."],
      sly: ["Bounty?", "Mine count double.", "Shame about their pockets."],
      cheerful: ["What a tally!", "Great work!", "Lovely work!"],
      stoic: ["Count.", "There will be more.", "So."]
    }
  },
  rescue: {
    open: {
      gruff: ["{b}. You pulled me out. I will not forget it.", "Owe you one, {b}.", "{b}. You got me out. Noted."],
      dry: ["{b}, you got me out of that cage. Thanks.", "Remind me to buy you a drink, {b}.", "{b}, thanks. I suppose I owe you."],
      grand: ["I'm in your debt. Don't let it go to your head.", "Thank you. Truly.", "My gratitude is considerable."],
      warm: ["{b}, thank you. I was scared.", "Bless you, {b}.", "{b}, you brave thing. Thank you."],
      eager: ["You saved me! You're a hero!", "That was amazing! Thank you!", "You got me out! Best friend ever!"],
      nervous: ["{b}, I thought I would never get out. Thank you.", "Thank you, {b}. Thank you. Thank you.", "{b}, I was so scared in there."],
      blunt: ["{b}. Thanks.", "You got me out, {b}. Good.", "{b}. I owe you."],
      poetic: ["I thought that was the end of me.", "I didn't think anyone would come.", "You came back for me."],
      devout: ["Thank you. Truly.", "Bless you for that.", "I owe you, {b}."],
      sly: ["{b}, I will pay you back. Sometime.", "{b}, consider that debt noted. Loosely.", "Thanks, {b}. Tell no one."],
      cheerful: ["My hero!", "Thank you! You're the best!", "You lovely lunatic!"],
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
      poetic: ["Cages are no place for friends.", "Course I came.", "You'd have done the same."],
      devout: ["It's what we're for.", "Of course.", "Any time."],
      sly: ["I will collect later.", "That is two you owe.", "Keep it quiet. My reputation."],
      cheerful: ["Easy!", "Any time at all!", "That's what friends do!"],
      stoic: ["It was nothing.", "Always.", "Go on."]
    }
  },
  memory: {
    open: {
      gruff: ["Remember {mem}?", "I keep thinking about {mem}.", "Think on {mem}. Learn from it."],
      dry: ["This reminds me of {mem}.", "Remember {mem}? Good times. Mostly.", "Ah, {mem}. A highlight."],
      grand: ["Do you recall {mem}? A teachable moment.", "I've written a great deal about {mem}.", "This reminds me of {mem}."],
      warm: ["I still think of {mem}.", "Remember {mem}? We came through it together.", "Do you remember {mem}? I do."],
      eager: ["Remember {mem}? That was wild!", "Hey, remember {mem}? Tell it again!", "I still dream about {mem}!"],
      nervous: ["I cannot stop thinking about {mem}.", "This feels like {mem}. I hate it.", "Please let this not be like {mem}."],
      blunt: ["This is like {mem}. Do not repeat it.", "Remember {mem}? Do better.", "Think of {mem}. Stay sharp."],
      poetic: ["This place smells like {mem}.", "I keep thinking of {mem}.", "Funny. I was just thinking of {mem}."],
      devout: ["I still say a word for us, since {mem}.", "We came through {mem}. We'll come through this.", "I still think about {mem}."],
      sly: ["Remember {mem}? I made coin on that.", "Ah, {mem}. Good story for the inn.", "I tell {mem} better each time."],
      cheerful: ["Remember {mem}? What a time!", "This is like {mem}, but better!", "I love telling the one about {mem}."],
      stoic: ["I remember {mem}.", "Like {mem}.", "We came through {mem}."]
    },
    reply: {
      gruff: ["Hm. I remember.", "Lesson learned.", "We learned."],
      dry: ["Do not remind me.", "Good times. Terrible times.", "Must we?"],
      grand: ["I remember it better than you.", "Quite.", "I recall it precisely."],
      warm: ["We were lucky.", "We were blessed.", "We came through."],
      eager: ["Best story ever!", "Tell it again!", "I was there!"],
      nervous: ["Please do not.", "I still have nightmares.", "Please, not now."],
      blunt: ["Past. Move.", "Learned. Done.", "Yes. Go."],
      poetic: ["I still dream about it.", "It stays with you.", "Some days stay."],
      devout: ["We were lucky.", "We came through.", "I remember."],
      sly: ["I tell it better.", "Good for a drink.", "I have embroidered it."],
      cheerful: ["Good times!", "What a day that was!", "Ha, yes!"],
      stoic: ["I remember.", "Yes.", "It passed."]
    }
  },
  close: {
    open: {
      gruff: ["Glad you're here.", "I wouldn't want anyone else at my back.", "Good to have you along."],
      dry: ["I'd follow you into any hole. This one included.", "You're all right. Don't tell anyone I said that.", "You're not the worst. High praise."],
      grand: ["You're almost tolerable company.", "I've come to rely on you. Disturbing.", "Your company is... acceptable. Very."],
      warm: ["I'm glad you're with us.", "You make this easier.", "I'm so glad of you."],
      eager: ["You're my favourite! Don't tell!", "We make a great team, right?", "Partners for ever!"],
      nervous: ["I feel safer when you're near.", "Stay close? Just in case?", "I'm glad it's you here."],
      blunt: ["You're good. That's all.", "I trust you.", "Good to fight with you."],
      poetic: ["Funny, this place doesn't feel so bad with you in it.", "We work well, us two.", "I'm glad you came."],
      devout: ["I'm grateful for you. I mean that.", "I'm glad we found each other.", "I say a word for you every night."],
      sly: ["You're the only one I don't cheat. Much.", "Partners? Half and half?", "I'd split my take with you."],
      cheerful: ["You make this fun!", "Best company in any crypt!", "Love having you here!"],
      stoic: ["Glad.", "Good company.", "With you."]
    },
    reply: {
      gruff: ["Same.", "Always.", "Likewise."],
      dry: ["Aw.", "Stop it. You are embarrassing yourself.", "Do not get sentimental."],
      grand: ["Naturally.", "The feeling is mutual. Do not quote me.", "I am aware."],
      warm: ["Always, friend.", "And you, dear.", "You too, love."],
      eager: ["Really? Me too!", "Best team!", "Yes, yes!"],
      nervous: ["Really? Thank you.", "I feel the same.", "Do not go anywhere."],
      blunt: ["Good.", "Yes.", "Likewise. Now walk."],
      poetic: ["And you.", "Nice thing to hear, down here.", "I'll keep that."],
      devout: ["And you.", "Likewise. Truly.", "Thank you."],
      sly: ["Sixty-forty.", "Do not tell anyone.", "I know."],
      cheerful: ["Aww!", "Same!", "Lovely!"],
      stoic: ["And you.", "Mm.", "Together, then."]
    }
  },
  odds: {
    open: {
      gruff: ["Less talking, more walking.", "You talk too much.", "Quiet."],
      dry: ["Are you going to complain all the way down?", "Some of us are trying to concentrate.", "Fascinating. Truly. Do stop."],
      grand: ["Must you?", "Your contribution is noted. And ignored.", "You're cluttering the silence."],
      warm: ["A kind word wouldn't kill you.", "Be gentle. Please.", "Please. Be kind."],
      eager: ["Why are you so grumpy?", "You're no fun today!", "Smile once! Just once!"],
      nervous: ["Could you maybe... be quieter?", "You're making me nervous. More nervous.", "Sorry, but please stop."],
      blunt: ["Shut it.", "Stop complaining.", "You're slowing us."],
      poetic: ["You've a voice like gravel today.", "Who rattled your cage?", "You're like a wet week today."],
      devout: ["Patience. Please.", "Gently, now.", "Mind your words."],
      sly: ["I'd pay you to stop.", "Careful. I keep notes.", "Charming as ever. Not."],
      cheerful: ["Come on, cheer up!", "Frowns cost extra!", "Smile! It's free!"],
      stoic: ["Enough.", "Let it go.", "Peace."]
    },
    reply: {
      gruff: ["Hm.", "Fine.", "Hm. Fine."],
      dry: ["Charming.", "Noted. Ignored.", "Lovely. Thank you."],
      grand: ["How dare you.", "I was being concise.", "Philistine."],
      warm: ["I am trying.", "I am sorry.", "I will try, love."],
      eager: ["Sorry! Sorry!", "I am just excited!", "Fine! But I am right!"],
      nervous: ["Sorry. I am sorry.", "I will be quiet.", "Right. Yes. Sorry."],
      blunt: ["Whatever.", "No.", "Then do not listen."],
      poetic: ["Words are all I've got.", "Fine. I'll sulk quietly.", "Charming."],
      devout: ["Sorry.", "Fair.", "Fine, then."],
      sly: ["Noted. Billed.", "You will miss me.", "Fair. For now."],
      cheerful: ["Fair!", "Grump!", "Love you too!"],
      stoic: ["As you like.", "So be it.", "Mm. Fine."]
    }
  },
  shaken: {
    open: {
      gruff: ["Breathe. On me.", "Steady. We've done worse.", "Eyes on me. You're fine."],
      dry: ["You look grey. Talk to me.", "Hey. Still with us?", "You look like you've seen a ghost. A nervous one."],
      grand: ["Fear is merely information. Ignore it.", "Don't fret. I have a plan. Mostly.", "Courage. I've plenty to lend."],
      warm: ["Look at me. You're safe right now.", "Hold my hand a moment.", "Come here. Just breathe."],
      eager: ["It's all right! We've got you!", "Hey! You're tough! Remember?", "Stick with me! I'll be brave for us!"],
      nervous: ["I'm scared too. Let's be scared together.", "You all right? I'm not either.", "Breathe. I'm trying too."],
      blunt: ["Focus. You're fine.", "Shake it off.", "Look at me. Work."],
      poetic: ["Hey. It's all right to be scared down here.", "Even the bravest shake.", "Hold on. We'll see the sky soon."],
      devout: ["You're not alone. Never.", "Breathe with me.", "It's all right. We're here."],
      sly: ["Chin up. I'm betting on you.", "Panic later. It's cheaper.", "I've seen worse odds. Barely."],
      cheerful: ["We're fine! Look, all smiles!", "Chin up! Nearly done!", "Think of the stew at home!"],
      stoic: ["Breathe.", "It passes.", "Steady."]
    },
    reply: {
      gruff: ["I am fine.", "Steady.", "Steady now."],
      dry: ["I am fine. I am fine.", "Just tired.", "I am fine. Totally."],
      grand: ["I am perfectly composed.", "A momentary lapse.", "Merely contemplating."],
      warm: ["Thank you. I needed that.", "I am all right now.", "Thank you, dear."],
      eager: ["All right! All right. Yes!", "You are right!", "I am brave! I am!"],
      nervous: ["I will try. I am trying.", "Thank you. Really.", "Stay near?"],
      blunt: ["Fine.", "I am good.", "Right."],
      poetic: ["A bit better.", "I hear you.", "Better. Thank you."],
      devout: ["Thank you.", "I'm all right now.", "Better."],
      sly: ["I was faking.", "Do not tell anyone.", "Fine. Fine."],
      cheerful: ["Better!", "Thanks! All good!", "Right as rain!"],
      stoic: ["Better.", "I'm steady.", "Fine."]
    }
  }
};
/* Brynja's own voice, fierce (iq-m5-066c, the user: a voice that suits a female berserker): blunt, fierce and warm under
   it, hungry for the fight and laughing in it, earthy northern turns, the whole Company hers to protect; she lifts the
   party by daring and never by healing or prayer. Laid into each topic beside the twelve voices */
const FIERCE = {
  equip: {open: ["Now you look like you mean it.", "Suits you. Go and hit something in it.", "Strap that down tight. I want you coming home.", "Ha! Look at you. They'll run from you now."],
    reply: ["Ha! It fits. Let us find something to try it on.", "Heavier. Good. I like a bit of weight.", "My mother would say it suits me. Then she would take it."]},
  great_loot: {open: ["{b}! Look at that {item}! Hold it up!", "The {item}! {b}, you clever thing. That is a song, that is.", "Well found, {b}. The {item}. Now we feast."],
    reply: ["Ha! I could not believe my eyes either.", "Mine to carry, ours to boast about.", "Wait till they hear about this in Hrimgard."],
    chime: ["Ha! Lucky lot!", "That is the best thing all day.", "Somebody owes {b} a drink."]},
  gold: {open: ["Gold! That's a feast and a half.", "Ha! Well found, {b}.", "Pocket that before anyone counts it twice."],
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
  boss_down: {open: ["It's down! Ha HA! Did you see it fall?", "That's {boss} done. Mead for everyone. My treat.", "Down! I want that in the song, mind."],
    reply: ["Again! Is there another one?", "My arms are shaking. Best feeling there is.", "We did that. All of us. Remember it."],
    chime: ["Ha! What a fight!", "Proud of you lot. Every one.", "Tonight we eat like kings."]},
  nat20: {open: ["{b}! How did you get out of that? Ha!", "{b}, you lucky thing! Do it again!", "{b}! My heart nearly stopped. Do not do that."],
    reply: ["Ha! Too quick for it.", "Luck likes the bold.", "It swung. I was elsewhere. Simple."]},
  save_fail: {open: ["{b}! Shake it off! You are tougher than that.", "Up, {b}. Up! I have got your back.", "{b}, that is nothing. Breathe, and hit back."],
    reply: ["Ugh. My head is ringing. Point me at it.", "Next time I hit it first.", "That stung. Now I am cross."]},
  new_floor: {open: ["Deeper means bigger. Come on!", "Down we go. Stay close, cubs.", "Smell that? Something big lives down here."],
    reply: ["Lead on.", "Right behind you. Well, in front of you.", "Good. I was getting bored."]},
  low_potions: {open: ["Only {n} draughts left. So we hit harder and get hit less.", "{n} draughts. Keep them for whoever needs them most. Not me.", "{n} draughts. Fine. We fight smart. Ish."],
    reply: ["I never touch them anyway.", "Give mine to someone else.", "Then we make every swing count."]},
  camp: {open: ["Fire up! Who has the meat?", "Rest, all of you. I will keep watch. I like the dark.", "Proper fire tonight. Big enough to scare off bears."],
    reply: ["Pass the bread. And the other bread.", "A song, then sleep.", "Wake me if anything wants a fight."]},
  interrupt: {open: ["{b}! You stopped it dead! Ha!", "Well hit, {b}! It never got a word out.", "That is how it is done, {b}!"],
    reply: ["It was taking too long. So I hit it.", "Ha! Rude of it to start.", "Easy. Just be first."]},
  kills: {open: ["Who's counting? I'm counting. I've lost count.", "That's a heap of them, and I'm only warming up.", "My mother would be proud. Then she'd beat my tally."],
    reply: ["Not enough.", "Let us make it more.", "And still hungry."]},
  rescue: {open: ["{b}! You came for me. I owe you a barrel.", "{b}, I had it. Well. Nearly. Thank you.", "Ha! {b} to the rescue! I will not forget it."],
    reply: ["Of course I came. Nobody touches my lot.", "You would do the same. You have done the same.", "Get up. We have work to do."]},
  memory: {open: ["Remember {mem}? Now that was a fight.", "I still laugh about {mem}.", "{mem}. Best day of my life, that."],
    reply: ["We were magnificent.", "I would do it all again.", "And look at us now."]},
  close: {open: ["I'd go through a wall for you. You know that?", "You're one of mine now. No arguing.", "You fight like a northerner, {b}. Highest praise there is."],
    reply: ["Ha! Same. Always.", "And I for you. Every time.", "I know. Come here, you."]},
  odds: {open: ["You hang back too much. Get in there.", "Stop hiding behind me. Well. Keep hiding, but hit things.", "Your swing's soft, {b}. We'll fix that at the hall."],
    reply: ["Fair. I will be louder.", "Hm. Point taken. Grudgingly.", "Ha! Fine. I will try harder."]},
  shaken: {open: ["Look at me. Nothing gets past me to you. Nothing.", "Hey. Stand by me. Breathe. We've got this.", "My gran said fear's just your blood asking for a job. Give it one."],
    reply: ["Right. Thank you. Right.", "I needed that. I am ready.", "Ha. All right. Let us go."]}
};
Object.assign(T, HEAT_T); Object.assign(LIFE, HEAT_LIFE); Object.assign(W0, HEAT_W);      // a floor under Heat, a guardian made stronger (sim/heattalk.js; fierce written in)
Object.assign(T, POWER_TALK);      // (iq-m5-199, sim/powertalk.js)
Object.assign(T, PHX_TALK);      // the Rising (iq-m5-353, sim/phoenixtalk.js)
Object.assign(T, SET_TALK);      // (iq-m5-217, sim/settalk.js)
for (const [k, g] of Object.entries(FIERCE)) for (const part of ['open', 'reply', 'chime']) if (g[part] && T[k] && T[k][part]) T[k][part].fierce = g[part];
for (const [k, g] of Object.entries(SET_FIERCE)) for (const part of ['open', 'reply', 'chime']) if (g[part] && T[k] && T[k][part]) T[k][part].fierce = g[part];
for (const [k, g] of Object.entries(PHX_FIERCE)) for (const part of ['open', 'reply', 'chime']) if (g[part] && T[k] && T[k][part]) T[k][part].fierce = g[part];
for (const [k, g] of Object.entries(POWER_FIERCE)) for (const part of ['open', 'reply', 'chime']) if (g[part] && T[k] && T[k][part]) T[k][part].fierce = g[part];
/* mood: a shaken hero stumbles into a line, a happy one finishes it with a flourish; fights cut talk short; it resumes */
const SHAKY = {
  gruff: ['Hm. ', 'Fine. ', 'Bah. '], dry: ['I— ', 'Look, ', 'Honestly, '], grand: ['Ahem. ', 'Well. ', 'If I may, '], warm: ['Oh. ', 'Oh, love. ', 'Oh dear. '],
  eager: ['Um! ', 'All right, all right. ', 'Wait— '], nervous: ['S-sorry. ', 'Oh gods. ', 'I— I mean, '], blunt: ['Ugh. ', 'Damn. ', 'Whatever. '],
  poetic: ['Oh. ', 'Sorry. ', 'Hm. '], devout: ['Mercy. ', 'Saints. ', 'Forgive me. '], sly: ['Heh. Well. ', 'Look, between us, ', 'Fine, fine. '],
  cheerful: ['Ha... ', 'Right. Um. ', 'Oh. '], stoic: ['... ', 'Hm. So. ', 'Breathe. '],
  fierce: ['Grr. ', 'Right. Right. ', 'Gah. ']
};
const HIGH = {
  gruff: [' Not bad.', '', ' Good day, this.'], dry: [' I may even smile.', '', ' Ha.'], grand: [' Splendid.', '', ' Marvellous.'], warm: [' Bless.', '', ' Lovely.'],
  eager: [' Yes!', '', ' This is great!'], nervous: [' It\'s going well? I think?', '', ' Nobody jinx it.'], blunt: [' Good.', '', ' Works.'],
  poetic: ['', ' What a light today.', ''], devout: [' Thanks be.', '', ''], sly: [' Lucky us.', '', ' Heh.'],
  cheerful: [' Ha!', '', ' Lovely.'], stoic: [' Good.', '', ''],
  fierce: [' Ha!', '', ' Good day, this!']
};
/* a fight cuts a conversation off (iq-m5-114: said the way people break off, not announced) */
const CUT = {
  gruff: ['Later. Shields up.', 'Hold that thought. Contact!', 'Stow it. Steel out.', 'Company. Look sharp.'], dry: ['Save it. Company.', 'Talk later. Shooting now.', 'Hold that thought.', 'Oh, perfect timing.'],
  grand: ['Excuse me a moment.', 'We\'ll finish this later.', 'One moment. Visitors.', 'How very rude.'], warm: ['Hush. Here they come.', 'Later, love. Stay close.', 'Not now, dear. Shields!', 'Oh, here they come.'],
  eager: ['Ooh, a fight! Later!', 'Wait, they\'re here!', 'Tell me after! Go!', 'Here they come!'], nervous: ['Oh no. Oh no. They\'re here.', 'Later! Later!', 'Is that— yes. Weapons!', 'Not now, not now.'],
  blunt: ['Shut up. Fight.', 'Later. Weapons.', 'Enemies. Go.', 'Save it.'], poetic: ['Hush. Something\'s coming.', 'Later. Blades.', 'Wait. Listen.', 'Not now.'],
  devout: ['Saints, here they come!', 'Later. Stand fast.', 'Hold! Here they come.', 'Not now. Stay together.'], sly: ['Business first.', 'Hold that. Company.', 'Later. Visitors.', 'Ooh, timing.'],
  cheerful: ['Ooh, guests! Hold on!', 'Ha! Later! Fight!', 'Hold that thought!', 'Oh, here we go!'], stoic: ['Later.', 'Enemies.', 'Hold.', 'Quiet.'],
  fierce: ['Ha! Here they come!', 'Later! Behind me, all of you!', 'Finally! Axes out!', 'Save it. Fun first.']
};
/* picking a conversation back up after the fight: a word or two, then the line (iq-m5-114: short, never a speech) */
const RESUME = {
  gruff: ['Where were we.', 'Anyway.', 'Now. Where was I.'], dry: ['Anyway. Where was I?', 'Right. As I was saying.', 'So. Before the rude bit.'],
  grand: ['As I was saying.', 'Now, where was I?', 'Where was I? Ah, yes.'], warm: ['Now, where were we?', 'As I was saying.', 'Anyway, love.'],
  eager: ['Anyway!', 'So! As I was saying!', 'Ooh, right! So—'], nervous: ['Um. Where were we?', 'Sorry, so, as I said—', 'Is it over? Right. Anyway.'],
  blunt: ['Anyway.', 'Right. As I said.', 'Back to it.'], poetic: ['Where was I? Ah.', 'Anyway.', 'As I was saying.'],
  devout: ['Anyway.', 'Where were we?', 'Now, as I was saying.'], sly: ['Now, where was I? Oh yes.', 'Back to business.', 'As I was saying, quietly.'],
  cheerful: ['Anyway!', 'Right! Where were we?', 'So, as I was saying!'], stoic: ['As I said.', 'So.', 'Anyway.'],
  fierce: ['Ha! That was fun. Anyway.', 'Right. As I was saying.', 'Now. Where were we?']
};

/* which voice a hero speaks in (voices.js: traits first, then calling; the founders keep theirs) */
const voiceOf = h => voiceFor(h);
const at = (tbl, v) => (tbl && (tbl[v] || tbl.stoic)) || [''];
const name = h => h ? h.name : 'friend';
function pick(B, arr){ return arr[B.int(0, arr.length - 1)]; }
export const TALK_FIT = 84;      // the longest line a bubble takes (the language engine's natural-talk rule, tools/police/language.mjs NATURAL.long)
function fillT(text, s){ return text.replace(/\{(\w+)\}/g, (m, k) => s[k] != null ? s[k] : m); }
function voiced(B, h, text){
  const v = voiceOf(h), m = h.mood || 0;
  // a shaken hero stumbles into a line now and then; a happy one may add a word (iq-m5-114: rarer, and never a flourish
  // on a line that already ends on one)
  if (m < -.4 && B() < .35 && !/^[A-Z][a-z]*[.!,]/.test(text)){ const t2 = pick(B, at(SHAKY, v)) + (/^I\b/.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1)); if (t2.length <= TALK_FIT) text = t2; }      // (never past a bubble's length, iq-m5-232)
  if (m > .5 && B() < .15 && /\.$/.test(text)){ const t2 = text + pick(B, at(HIGH, v)); if (t2.length <= TALK_FIT) text = t2; }      // (never past what a bubble takes, iq-m5-209)
  return text;
}
/* put a finished line through the hero's own voice (speak), then mend the capitals an opener may have lowered */
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function tidy(run, text){
  let t = String(text).replace(/\b([Tt]he) [Tt]he (?=[A-Z])/g, '$1 ').replace(/([a-z,'] )The (?=[A-Z])/g, '$1the ').replace(/(?<!\.\.)([.!?] )([a-z])/g, (m, p, c) => p + c.toUpperCase()).replace(/\bi\b/g, 'I');
  for (const q of run.heroes || []) if (q && q.name) t = t.replace(new RegExp('\\b' + esc(q.name.toLowerCase()) + '\\b', 'g'), q.name);
  return t.replace(/^([a-z])/, m => m.toUpperCase());
}
/* the run's own talk memory (voices.js: stamps kept rare, names not in every line, nothing said twice inside a span), so
   a replay of the same seed says the same */
const vmem = run => run.vmem || (run.vmem = newTalkMem());
const inVoice = (run, h, text, mood) => h ? tidy(run, speak(h, text, run.br, mood, {mem: vmem(run), names: (run.heroes || []).map(q => q.name)})) : text;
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
  const va = voiceOf(a), oa = at(g.open, va), ia = fitAt(oa, B.int(0, oa.length - 1), a);
  const s = Object.assign({a: name(a), b: name(sub)}, slots);
  // a great find's full name can run a line past what a bubble takes: then they call it by what it is, "the longsword" (iq-m5-156)
  const fit = t => { const x = fillT(t, s); return x.length > TALK_FIT && s.thing && s.item !== s.thing && t.includes('{item}') ? fillT(t, Object.assign({}, s, {item: s.thing})) : x; };
  const lines = [{h: a, text: voiced(B, a, fit(oa[ia]))}];
  const b = sub || pick(B, speakers.filter(h => h !== a)) || null;
  let ib = -1;
  if (b && b !== a && g.reply){ const rb = at(g.reply, voiceOf(b)); ib = fitAt(rb, B.int(0, rb.length - 1), b); lines.push({h: b, text: voiced(B, b, fit(rb[ib]))}); }
  const c = speakers.find(h => h !== a && h !== b);
  if (c && g.chime && B() < .55) lines.push({h: c, text: voiced(B, c, fit(pick(B, inPlace(null, c, at(g.chime, voiceOf(c)), 'chime'))))});
  return {id: `g.${topic}.${va}${ia}.${ib}`, lines, topic, pair: b && b !== a ? [a, b] : null};
}
const bondOf = (run, a, b) => (a && b && run.bonds) ? (run.bonds[[a.name, b.name].sort().join('|')] || 0) : 0;
const shortNoun = name => { const n = String(name || '').split(' of ')[0].trim().split(' ').pop(); return n ? n.toLowerCase() : 'that'; };
const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const numWord = n => (n >= 0 && n <= 12 && Number.isInteger(+n)) ? WORDS[n] : String(n);
/* the hook's lines for a dungeon moment (TK3): an exchange between two of the party when the opener's voice has one, else
   one of them says a line of the kind's own (or its family's), never one said lately; null when nothing fits */
function fromHook(run, B, kind, st){ if (!st.length) return null; const a = pick(B, st), va = voiceOf(a), M = vmem(run), C = new Set(friendDown(run) ? ['hurt'] : []), ok = s => { const m = /^\{([a-z]+)\}/.exec(s); return !m || C.has(m[1]); };      /* (a line tagged for a moment only when it holds: inside, a friend hurt) */
  const X = st.length > 1 && B() < .5 ? answersFor(kind, va).filter(p => ok(p[0]) && !saidLately(M, p[0])) : [];
  if (X.length){ const [o, r] = pick(B, X), b = pick(B, st.filter(h => h !== a)); const strip = s => s.replace(/^\{[a-z]+\}/, '').replace(/^([a-z]+\|)+/, '');
    noteSaid(M, o); return {id: `h.${kind}.${va}.${o.length}`, lines: [{h: a, text: voiced(B, a, strip(o))}, {h: b, text: voiced(B, b, strip(r))}], topic: 'hook:' + kind, pair: [a, b]}; }
  const L = linesFor(kind, 'company', va).filter(s => ok(s) && !saidLately(M, s)); if (!L.length) return null;
  const s = pick(B, L); noteSaid(M, s); return {id: `h.${kind}.${va}.${s.length}`, lines: [{h: a, text: voiced(B, a, s.replace(/^\{[a-z]+\}/, '').replace(/^([a-z]+\|)+/, ''))}], topic: 'hook:' + kind, pair: null}; }
function fromFacts(run, B, st){
  let best = null;
  for (const f of run.bb || []){ const s = scoreFact(run, f, st) * (.85 + B()*.3); if (s > .25 && (!best || s > best.s)) best = {f, s}; }
  if (!best) return null;
  const f = best.f; f.used = true;
  if (f.k === 'hook') return fromHook(run, B, f.kind, st);      // a floor's turn, a puzzle, a master's mechanic: its own lines (sim/talkhook.js)
  const sub = subjectOf(run, f);
  // what people would say (iq-m5-114): a new piece is "boots" or "the sword", not its full name (a great find keeps its
  // name); a handful of draughts in words; gold and the tally without numbers (nobody counts out loud mid-crypt)
  const thing = shortNoun(f.item), slots = {item: f.k === 'equip' ? thing : f.item || 'that', thing, boss: f.boss || 'it', n: f.n != null ? numWord(f.n) : '', floor: f.floor || ''};
  const topic = f.k === 'lieutenant_down' ? 'boss_down' : f.k;
  const c = build(run, B, topic, sub, slots, st);
  if (c && run.heard.has(c.id) && B() < .7) return null;     // heard this exact exchange before: usually let something else speak
  return c;
}
/* memories rare and earned (iq-m5-326; the user, 19 Nov: "how often the company references old dungeons in conversations
   'do you remember,' etc, it gets really old and its not realistic"): a look back only at what mattered (a fall, a
   master put down, a retreat, a friend lost or nearly), only when something calls for it (back in the place it
   happened, a friend there wearing its scar, a newcomer to tell it to), at most once a contract, and each memory only in
   one contract of RECALL.span, by its words and the contract's count, so it never comes round again inside that span
   (deterministic: no state kept, a replay says the same). Cosmetic: the banter stream */
export const RECALL = {span: 30, chance: .55, pick: .15, matters: /\b(went down at depth|went down on floor|the retreat from|when we lost|nearly died|put down)\b/};
const hashT = t => { let x = 2166136261; for (let i = 0; i < t.length; i++){ x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
export function recallable(run, st){ const M = run.memory || []; if (!M.length || (run.talk && run.talk.recalled)) return [];
  const cur = Math.max(0, ...M.map(m => m.n || 0)) + 1, here = String(run.name || '').replace(/^the /i, '').toLowerCase(), newcomer = (st || []).filter(h => h.join);
  const scarred = (st || []).filter(h => (h.scars || []).length).map(h => h.name);
  return M.filter(m => { const t = String(m.text || ''); if (!RECALL.matters.test(t) || (hashT(t) + cur) % RECALL.span) return false;
    return (here && t.toLowerCase().includes(here)) || newcomer.some(h => (m.n || 0) < cur - (h.ran || 0)) /* (told to somebody who was not there, never one who was: 456) */ || scarred.some(n => t.includes(n)); }); }
function recall(run, B, st){ const L = recallable(run, st); if (!L.length || B() >= RECALL.chance) return null;
  const c = build(run, B, 'memory', null, {mem: pick(B, L).text}, st); if (c){ run.talk.recalled = true; c.topic = 'memory'; } return c; }
/* relationships, moods and memories fill the quieter moments */
function fromPeople(run, B, st){
  if (st.length < 2) return null;
  const r = B();
  const shaken = st.find(h => (h.mood || 0) < -.45);
  if (shaken && r < .5) return build(run, B, 'shaken', shaken, {}, st);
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
/* what a part's lines ask of whoever says them (iq-m5-147, a Company of five or six): a line about a bow, spells,
   prayers or a shield wants the calling that carries one, when its part's own calling would; a founder's own story (the
   Ridge, Reedmarsh, Odrin's years, Brynja's gran and the north) and the founding (the first winter, the old seat) wants
   the founder, while they are there; so does a line that calls someone he or she (heroes are never gendered otherwise) */
const FIT_RE = {R: [/\b(arrows?|bows?|bowstring|string|quiver|fletch\w*|shoot|shot)\b/i, ['ranger']], M: [/\b(spells?|staff|robes?|fireballs?|cantrips?|mana|incantations?|wand|arcane|my magic|my fire|the fire was mine)\b/i, ['mage', 'warlock']],
  C: [/\b(heal\w*|bandag\w*|stitch\w*|salves?|pray\w*|bless\w*|prayers?|poultice|wounds?)\b/i, ['cleric', 'paladin']], K: [/\b(shields?|my mail|my plate)\b/i, ['knight', 'paladin']]};
const LORE_RE = {K: /\b(Millbrook|goose|the Ridge)\b/, R: /\b(Reedmarsh|stilts|my aunt)\b/, M: /\b(my knees|my age|your age|forty years|my treatise|the archivist|my tutors)\b/i, B: /\b(gran|mother|brothers|Hrimgard|the fells|the north|northern)\b/i};
const FOUNDING = /\b(first winter|the old seat|when we started|first year|the four of us|founded)\b/i, GENDERED = /\b(he|him|his|she|her|hers|himself|herself)\b/i;
const FOUNDER_OF = Object.fromEntries(Object.entries(FOUNDER_PART).map(([n, L]) => [L, n]));
export function partFit(c){
  if (c.fit) return c.fit; const fit = {}, all = c.lines.map(l => l[1]).join(' '), lockAll = FOUNDING.test(all) || GENDERED.test(all);
  for (const L of c.cast){ const own = c.lines.filter(l => l[0] === L).map(l => l[1]).join(' '), F = FIT_RE[L], is = c.tags.find(t => t.startsWith('is:' + L + ':'));
    const cls = is ? [is.split(':')[2]] : F && F[0].test(own) ? F[1] : null, lock = FOUNDER_OF[L] && (lockAll || (LORE_RE[L] && LORE_RE[L].test(all))) ? FOUNDER_OF[L] : null;      // (a founder's story told by anyone in it: "You grew up on stilts")
    if (cls || lock) fit[L] = {cls, own: lock}; }
  return (c.fit = fit); }
/* the casting's own test with the founders present: {part: [callings or the founder's name]} as castParts reads it */
const fitFor = (c, st) => { const F = partFit(c), out = {};
  for (const [L, f] of Object.entries(F)){ if (f.own && st.some(h => h.name === f.own)) out[L] = ['@' + f.own]; else if (f.cls) out[L] = f.cls; }
  return out; };
/* may this hero say this line of this part? (theme answers and muttering: the same tests as a conversation's cast) */
export const suits = (h, L, text) => { const F = FIT_RE[L], lock = FOUNDER_OF[L]; if (!wordsFit(text, h, {part: L})) return false;      // (the one gate, sim/wordfit.js, iq-m5-232)
  if (F && F[0].test(text) && !F[1].includes(h.cls)) return false;
  if (lock && h.name !== lock && ((LORE_RE[L] && LORE_RE[L].test(text)) || FOUNDING.test(text))) return false;
  return true; };
/* fairness (iq-m5-147): who has said little in this contract is brought into a conversation now and then; the cast is
   drawn by the banter stream, a founder keeping the lead in their own part (sim/classes.js FAIR_CAST) */
export const FAIR_TUNE = {low: .7, pull: .55, min: 2, group: .45};
const saidOf = run => run.talk.said || (run.talk.said = {});
function quietOne(run, st){ if (st.length < 3) return null; const S = saidOf(run), mean = st.reduce((a, h) => a + (S[h.name] || 0), 0) / st.length; if (mean < FAIR_TUNE.min) return null;
  const q = st.slice().sort((a, b) => (S[a.name] || 0) - (S[b.name] || 0))[0]; return (S[q.name] || 0) < mean*FAIR_TUNE.low ? q : null; }
/* the conversation's parts, each to a hero who can play it (sim/classes.js: a founder plays their own part, iq-m5-066) */
const castOf = (st, c, o) => castParts(st, c.cast, Object.assign({fit: fitGate(c, st, fitFor(c, st))}, o || {}));
/* the one gate (sim/wordfit.js, iq-m5-232): a part goes only to a hero its own lines fit (what they carry, their calling):
   where the gate turns anyone away, the part's list becomes the named heroes it may go to */
function fitGate(c, st, fit){
  for (const L of c.cast){ const own = c.lines.filter(l => l[0] === L).map(l => l[1]), prev = fit[L];
    const ok = st.filter(h => (!prev || prev.includes(h.cls) || prev.includes('@' + h.name)) && own.every(t => wordsFit(t, h, {part: L})));
    if (ok.length < st.filter(h => !prev || prev.includes(h.cls) || prev.includes('@' + h.name)).length) fit[L] = ok.length ? ok.map(h => '@' + h.name) : ['@-']; }
  return fit; }
export const castWith = (st, c) => castOf(st, c);      // (the language engine's property test, tools/police/language.mjs wordsFit)
/* names in a line: {K} and the like are the heroes cast in this conversation (else the party's one of that calling);
   an old line that names a founder names whoever of that calling is here instead, when the founder is not */
const FOUNDER = FOUNDER_PART;
function fillNames(run, text, cast){ const who = L => (cast && cast[L]) || run.heroes.find(q => letterOf(q) === L) || run.heroes.find(q => partsOf(q).includes(L));
  let t = text.replace(/\{([KRMCBNXY])\}/g, (m, L) => { const h = who(L); return h ? h.name : 'friend'; });
  for (const [n, L] of Object.entries(FOUNDER)) if (t.includes(n) && (!run.heroes.some(q => q.name === n) || (cast && cast[L] && cast[L].name !== n))){ const h = who(L); t = t.replace(new RegExp('\\b' + n + '\\b', 'g'), h ? h.name : 'friend'); }      // (a founder here but cast in another part, as a Company of six can: the line names whoever plays the part it was written for, never its own speaker; iq-m5-093)
  return t; }
/* a newcomer's story (iq-m5-147, sim/newtalk.js): a hero new to the Company (h.join: welcome, settling, friends,
   belong) and the founders, each strictly in their own part; a conversation that names a founder waits for them */
const FOUNDER_NAMES = Object.keys(FOUNDER_PART);
function fromNewcomer(run, B, st){
  const news = st.filter(h => h.join && JOIN_TUNE.dungeon[h.join]); if (!news.length || st.length < 2) return null;
  // two newcomers take turns: the one who has had less of their own story so far (iq-m5-147)
  const told = run.talk.newTold || (run.talk.newTold = {}), least = Math.min(...news.map(h => told[h.name] || 0)), turn = news.filter(h => (told[h.name] || 0) === least);
  const n = pick(B, turn), stage = stageIn(run, n); if (B() >= JOIN_TUNE.dungeon[stage] && (told[n.name] || 0) > 0) return null;      // (a newcomer's own story comes up at the first chance in a contract, then now and then: a cleric in her first weeks went a whole Grade III contract without one, 12 Dec)
  // a hello once from each founder and never again
  const met = run.talk.met || (run.talk.met = {}), seen = met[n.name] || (met[n.name] = (n.met || []).slice()), says = c => c.kind !== 'welcome' || !c.cast.some(L => seen.includes(FOUNDER_OF[L]));
  const here = new Set(st.map(h => h.name)), pool = NEW_CONVOS.filter(c => !run.heard.has(c.id) && fitsNew(c, n, stage) && says(c) && c.cast.every(L => L === 'N' || here.has(FOUNDER_OF[L]))
    && FOUNDER_NAMES.every(f => here.has(f) || !c.lines.some(l => new RegExp('\\b' + f + '\\b').test(l[1]))));
  if (!pool.length) return null;
  let use = pool; { const q = quietOne(run, st); if (q && FOUNDER_PART[q.name] && B() < FAIR_TUNE.pull){ const mine = pool.filter(c => c.cast.includes(FOUNDER_PART[q.name])); if (mine.length) use = mine; } }      /* (412: a founder well behind the others in the talk is the one who answers, as the library's own conversations bring the quietest in: a newcomer's story at the first chance must not crowd the rest out) */
  const c = pick(B, use), cast = {N: n}; for (const L of c.cast) if (L !== 'N') cast[L] = st.find(h => h.name === FOUNDER_OF[L]);
  told[n.name] = (told[n.name] || 0) + 1; if (c.kind === 'welcome') for (const L of c.cast) if (L !== 'N') seen.push(FOUNDER_OF[L]);
  return {id: c.id, pri: 0, newcomer: stage, nn: n.name, lines: c.lines.map(([L, t]) => ({h: cast[L], text: fillNew(fillNames(run, t, cast), n)}))};
}
function fromLibrary(run, B, st){
  const tryTag = (tag, pri) => {
    const pool = CONVOS.filter(c => c.tags.includes(tag) && !run.heard.has(c.id) && castOf(st, c));
    if (!pool.length) return null;
    // the quietest, when well behind the others, brought in (iq-m5-147): a conversation they have a part in
    const q = quietOne(run, st); let use = pool, must = null;
    if (q && B() < FAIR_TUNE.pull){ const mine = pool.filter(c => castOf(st, c, {must: q})); if (mine.length){ use = mine; must = q; } }
    else if (st.length >= 5 && B() < FAIR_TUNE.group){ const all = pool.filter(c => c.cast.length >= 5); if (all.length) use = all; }      // a full Company talking together, now and then
    const c = pick(B, use), cast = castOf(st, c, {r: B, said: saidOf(run), must}) || castOf(st, c);
    return {id: c.id, pri, lines: c.lines.map(([L, t]) => ({h: cast[L], text: fillNames(run, t, cast)}))};
  };
  const tags = run.ctx.slice().sort((a, b) => b.pri - a.pri);
  for (const c of tags){ if (c.pri >= 2 || B() < .75){ const t = tryTag(c.tag, c.pri); if (t){ run.ctx = run.ctx.filter(q => q !== c); return t; } } }
  { const t = fromNewcomer(run, B, st); if (t) return t; }      // a newcomer's own story (iq-m5-147)
  // the written look-backs (tagged memory, iq-m5-326): only told to a newcomer, at most once a contract, like any memory
  if (!run.talk.recalled && st.some(h => h.join) && B() < .25){ const t = tryTag('memory', 0); if (t){ run.talk.recalled = true; return t; } }
  const roll = B();
  if (roll < .3){
    const free = THEMES.filter(t => !run.talk.themes.has(t.i));
    if (free.length && st.length >= 2){
      for (let k = 0; k < 6; k++){
        const th = pick(B, free), asker = pick(B, st), others = st.filter(h => h !== asker), n = Math.min(others.length, B() < .5 ? 2 : 1);
        const ai = B.int(0, th.ask.length - 1), ans = B.shuffle(others.slice()).slice(0, n).map(h => { const L = keyOf(th.ans, h), ok = th.ans[L].map((t, j) => j).filter(j => suits(h, L, th.ans[L][j])); if (!ok.length) return null; const j = ok[B.int(0, ok.length - 1)]; return {h, j, L}; }).filter(Boolean);
        if (!ans.length) continue;
        const id = `t${th.i}.${ai}.` + ans.map(a => a.L + a.j).join('');
        if (run.heard.has(id)) continue;
        run.talk.themes.add(th.i);
        return {id, pri: 0, lines: [{h: asker, text: th.ask[ai]}, ...ans.map(a => ({h: a.h, text: th.ans[a.L][a.j]}))]};
      }
    }
  }
  if (roll < .45){ const h = pick(B, st); if (h){ const L = keyOf(SOLO, h), own = !FOUNDER_PART[h.name] && SOLO_CLS[h.cls];      // (a calling with no part of its own mutters its own, iq-m5-147)
      const lines = (own || (SOLO[L] || []).filter(t => suits(h, L, t))).filter(t => !run.talk.solo.has(t)); if (lines.length){ const t = pick(B, lines); run.talk.solo.add(t); return {id: null, pri: 0, lines: [{h, text: t}]}; } } }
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
  if (run.scene){ add('road', 1.4); const L = run.scene.land || {}, m = run.scene.map;      // the country and the kit on their backs (iq-m5-209)
    if (L.region === 'gloamfen' || L.terrain === 'marsh' || L.terrain === 'fen') add('fenland', 1.2); else if (L.region === 'cinder' || L.terrain === 'ash') add('cinder', 1.2);
    if (m === 'ford' || m === 'ferry' || m === 'bridge') add('waterside', 1); if (!run.scene.place) add('pack', .6); } else if (!run.raid){ add(SET_FAM[run.where && run.where.set] || 'crypt', 1.3);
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

/* everyday small talk in a lull (sim/everyday.js, TK): deep inside, on the road in a scene, round the camp's fire; one
   says something about nothing much, now and then another answers */
function fromEveryday(run, B, st){ const where = run.camp ? 'camp' : run.scene ? 'road' : 'dungeon', hs = (st || []).filter(h => !h.asleep), grave = friendDown(run); if (!hs.length) return null;
  const h = hs[Math.floor(B()*hs.length)], v = voiceOf(h), mates = hs.filter(x => x !== h), C = new Set(where === 'camp' ? ['night'] : where === 'road' ? ['day'] : []); if (grave) C.add('hurt');      /* fitted: the camp by night, the road by day, a friend hurt */
  // friends' talk (iq-m5-326): two founders' running joke, a full Company drifting through small talk, else an exchange
  // of two to four lines, the opener and one of the others in turn
  { const said = t => saidLately(vmem(run), t), pj = hs.length >= 2 && B() < FRIEND_TUNE.pair ? pairEx(hs.map(q => q.name), B, grave, said) : null;
    if (pj){ const a = hs.find(q => q.name === pj.a), b = hs.find(q => q.name === pj.b); if (a && b) return {id: 'everyday', pri: 0, topic: 'everyday', mood: null, lines: pj.lines.map((t, i) => ({h: i % 2 ? b : a, text: t}))}; }
    const gx = hs.length >= 5 && B() < FRIEND_TUNE.group ? groupEx(where === 'dungeon' ? 'camp' : where, hs.length, B, grave, said) : null;
    if (gx){ const who = [h, ...B.shuffle(mates.slice())]; return {id: 'everyday', pri: 0, topic: 'everyday', mood: null, lines: gx.map((t, i) => ({h: who[i % who.length], text: t}))}; } }
  if (mates.length && B() < (mates.length <= 2 ? .7 : .4)){ const x = everydayEx(where, v, B, grave, C); if (x){ const m = mates[Math.floor(B()*mates.length)]; return {id: 'everyday', pri: 0, topic: 'everyday', mood: null, lines: x.map((t, i) => ({h: i % 2 ? m : h, text: t}))}; } }
  const L = everydaySay(where, v, grave, C); if (!L.length) return null; return {id: 'everyday', pri: 0, topic: 'everyday', mood: null, lines: [{h, text: bare(L[Math.floor(B()*L.length)])}]}; }

/* the moment decides what fits (iq-m5-114, the user: talk that fits the situation): with a friend down nobody cheers a
   find or a tally, and nothing is said in a light voice; a line said lately is not said again inside the span */
const CHEERY = new Set(['power_find', 'power_fired', 'gold', 'equip', 'great_loot', 'kills', 'cache', 'nat20', 'interrupt', 'close', 'odds', 'memory']);
export const friendDown = run => (run.heroes || []).some(h => h.downed && h.alive && !h.dead) || (run.bb || []).some(f => f.k === 'ally_down' && run.t - f.t < 60);
/* what is going on in this contract (sim/talkrun.js, iq-m5-202): a doorway held, a tale proved wrong, new tenants, an epic's
   long dark, a friend shaken; an exchange of two, once a contract each */
/* the pause between one conversation and the next (iq-m5-408; the user, 14 Dec: "the heroes seem to not talk a lot when
   it's just 3"): fewer heroes make fewer moments to talk about, so a party of three had about a quarter fewer
   conversations than a party of five. The pause shrinks with the party, so a small party talks about as often as a big
   one; what they say still never repeats inside its span (saidLately), and a fight still cuts in */
export const TALK_REST = {base: 6, spread: 12, full: 5, least: .55};
export function talkRest(run, n){ const k = Math.max(TALK_REST.least, Math.min(1, (n || TALK_REST.full)/TALK_REST.full)); return k*(TALK_REST.base + run.br()*TALK_REST.spread); }
export const BANK_RUN = {chance: .3};
function fromBank(run, B, st){ if (st.length < 2) return null; const L = runTopics(run, friendDown(run)); if (!L.length) return null; const x = pick(B, L), v = x.v;
  const about = v.b ? st.find(h => h.name === v.b) : null; let a, b;
  if (x.E.b === 'about'){ if (!about) return null; b = about; a = pick(B, st.filter(h => h !== about)); } else { a = pick(B, st); b = pick(B, st.filter(h => h !== a)); }
  if (!a || !b) return null; const fl = t => t.replace(/\{b\}/g, b.name); (run.talk.bank || (run.talk.bank = new Set())).add(x.E.id);
  return {id: 'bank:' + x.E.id, pri: 1, topic: 'bank', mood: x.mood, lines: [{h: a, text: fl(x.open)}, {h: b, text: fl(x.reply)}]}; }
const HUSH = {}, NIGHT_ROOM = {pitch: DCAMP.pitch, strike: DCAMP.strike};
export function chooseTalk(run, st){
  const B = run.br; run.ctx = run.ctx.filter(c => c.until > run.t);
  const night = run.busy && run.busy.kind === 'night' ? run.busy : null, them = night || run.scene || run.raid ? [] : themNear(run, st), near = them.length > 0 && B() < DEEP.met, deep = () => deepTalk(run, B, st.filter(h => !h.asleep), runMood(run), {them: near ? them : null, down: friendDown(run), room: night ? NIGHT_ROOM[night.phase] - night.pt : 0, beside: run.allies ? run.heroes.filter(h => h.ally != null && h.alive && !h.downed && !h.asleep && st.some(q => Math.hypot(q.x - h.x, q.y - h.y) <= DEEP.beside)) : null}), lull = !run.scene && !run.raid && B() < (st.some(h => h.join) ? DEEP.joined : DEEP.chance);
  /* at supper and as they get up only what belongs to it, short enough for the time there is; with a foe in sight a whisper or nothing */
  const c = night ? deep() : fromFacts(run, B, st) || (near ? deep() : null)      /* (another party close by: a word with them, or theirs overheard, 28 Dec) */ || (!run.scene && !run.raid && hushed(run) ? deep() || HUSH : null) || (st.some(h => h.join && JOIN_TUNE.dungeon[h.join] && !((run.talk.newTold || {})[h.name])) ? fromNewcomer(run, B, st) : null)      /* (412: a newcomer's own story at the first chance in a contract, as fromNewcomer means it, not only once the bank, the people and the mood have passed: of two in their first weeks, a knight went a whole Grade III contract without hers) */
    || (!run.talk.recalled && B() < RECALL.pick ? recall(run, B, st) : null) || (B() < BANK_RUN.chance ? fromBank(run, B, st) : null) || (B() < .35 ? fromPeople(run, B, st) : null) || (lull ? deep() : null) || (B() < .45 ? fromMood(run, B, st) : null) || (B() < EVERY.run && !st.some(h => h.join && JOIN_TUNE.dungeon[h.join]) ? fromEveryday(run, B, st) : null)      /* (a newcomer's first weeks keep their own story first) */ || fromLibrary(run, B, st) || fromPeople(run, B, st) || deep();
  if (!c || c === HUSH) return null;
  const down = friendDown(run), M = vmem(run);
  if (down && (CHEERY.has(c.topic) || (c.mood && ['merry', 'lively', 'wry', 'triumphant'].includes(c.mood)) || (!c.topic && !c.mood && c.pri === 0))) return null;
  if (c.lines.some(ln => saidLately(M, ln.text))) return null;
  const S = saidOf(run);
  for (const ln of c.lines){ noteSaid(M, ln.text); if (ln.h){ if (c.topic !== 'deep') /* (written to be said as it stands) */ ln.text = inVoice(run, ln.h, ln.text, c.mood || (down ? 'tense' : null)); S[ln.h.name] = (S[ln.h.name] || 0) + 1; } }      // (who has spoken, for a fair cast)
  return c;
}
/* a fight breaks into a conversation: whoever was about to speak cuts it short */
export function cutLine(run, h){ const L = inPlace(run, h, at(CUT, voiceOf(h)), 'cut'), ok = L.filter(t => !saidLately(vmem(run), t)), t = pick(run.br, ok.length ? ok : L); noteSaid(vmem(run), t); return inVoice(run, h, t); }
export function resumeLine(run, h){ return pick(run.br, at(RESUME, voiceOf(h))); }
/* a line a puzzle, a quest or a meeting has a hero say: said in their voice, unless it was said lately (by anyone) and is
   more than a word or two, when the moment passes in silence instead (iq-m5-114: no line echoing round the party).
   Returns the line, or null */
/* a shout from a list, not one said lately (a shout of a word or two may come round again); null when all were */
// (14 Dec, the talk check's variety: a short shout of one or two words, which the memory of lines does not hold, is not said
//  again by anyone while it is among the last twelve such shouts; wider, a hero's whole set, is tried before one is repeated)
const isShort = t => t.split(' ').length < 3;
export function freshBark(run, set, wider){ const M = vmem(run), R = run.shortBarks || (run.shortBarks = []), ok = set.filter(t => !saidLately(M, t)); if (!ok.length) return null;
  const notRecent = L => L.filter(t => !(isShort(t) && R.includes(t))), w = wider ? notRecent(wider.filter(t => !saidLately(M, t))) : [], pool = notRecent(ok).length ? notRecent(ok) : w.length ? w : ok;
  const t = pick(run.br, pool); noteSaid(M, t); if (isShort(t)){ R.push(t); if (R.length > 12) R.shift(); } return t; }
export function freshLine(run, h, text){ const M = vmem(run); if (saidLately(M, text)) return null; noteSaid(M, text); return inVoice(run, h, text); }
/* how the way two heroes talked should move their bond, applied when the contract ends */
export function talkBond(run, c){
  if (!c || !c.pair) return; const [a, b] = c.pair, k = [a.name, b.name].sort().join('|');
  const d = c.topic === 'odds' ? -.015 : c.topic === 'close' || c.topic === 'rescue' || c.topic === 'shaken' ? .015 : .004;
  run.bondTalk = run.bondTalk || {}; run.bondTalk[k] = (run.bondTalk[k] || 0) + d;
}
/* ---------------------------------------------------------------- battle banter (iq-m5-114; the user, 3 Nov: "small
   talk during battle is fine", friendly rivalry and quips between heroes mid-fight). Short and punchy, in each voice,
   and fitting how the fight is going: keeping score of kills, a dry word after a kill, checking on a friend who took a
   blow, lighter as the fight turns their way; terse and urgent when a friend is down or it is going badly (no cheer
   then). Cosmetic: the run's banter stream only. {n} the speaker's tally, {m} the other's, {b} the friend */
const BT = (o) => o;
export const BATTLE = {
  // keeping score: the one who just landed a kill opens with their tally; the other answers with theirs
  score: BT({gruff: ['That\'s {n}.', '{n}. Keep up.', '{n} for me.'], dry: ['{n}. Not that I\'m counting.', 'That\'s {n}. Do try.', '{n}. Your turn.'], grand: ['{n}, by my count.', 'That makes {n}. Do keep up.', '{n}. Note it.'],
    warm: ['That\'s {n}, love.', '{n}! Mind yourselves.', '{n} down.'], eager: ['{n}! Did you see?', 'That\'s {n}! Beat that!', '{n}! I\'m counting!'], nervous: ['Was that {n}? I think {n}.', '{n}. Is that good?', 'That\'s {n}. Oh gods.'],
    blunt: ['{n}.', '{n}. Next.', 'That\'s {n}.'], poetic: ['{n}, if anyone\'s asking.', 'That\'s {n}.', '{n}. Keep count for me.'], devout: ['That\'s {n}.', '{n}. Saints forgive me.', '{n} down.'],
    sly: ['{n}. Loser buys.', 'That\'s {n}. Pay up later.', '{n}. Bet you\'re short.'], cheerful: ['{n}! Lovely!', 'That\'s {n}!', '{n}, and smiling!'], stoic: ['{n}.', 'That\'s {n}.', '{n}. On.'],
    fierce: ['{n}! Keep up, cubs!', 'That\'s {n}!', '{n}! Who\'s next?']}),
  scoreBack: BT({gruff: ['{m}. Mind your own.', '{m} here.', 'I\'m on {m}.'], dry: ['{m}. Adorable.', 'Only {n}? I\'m on {m}.', '{m}. Keep going, you\'ll get there.'], grand: ['{m}, actually.', 'I make it {m}. Mine.', '{m}. Do try harder.'],
    warm: ['{m}, love. Not that it matters.', 'I\'ve {m}. Careful!', '{m}. Stay close.'], eager: ['I\'ve got {m}!', '{m}! I\'m winning!', 'Only {n}? {m}!'], nervous: ['I... {m}? I lost count.', '{m}, I think.', 'Is it a contest? {m}.'],
    blunt: ['{m}.', '{m}. Behind.', 'I\'m on {m}.'], poetic: ['{m}. Who\'s counting.', 'I make it {m}.', '{m}, and it\'s not a race.'], devout: ['{m}. It\'s not a contest.', '{m}. Behind you!', '{m}. Keep your eyes up.'],
    sly: ['{m}. Pay up.', '{m}. You owe me.', 'Only {n}? I\'m on {m}.'], cheerful: ['{m}! Ha!', 'I\'ve {m}!', '{m}! Close one!'], stoic: ['{m}.', '{m}. On.', 'I have {m}.'],
    fierce: ['{m}! Ha HA!', 'Only {n}? I\'m on {m}!', '{m}! Catch me if you can!']}),
  // a word after a friend's kill
  kill: BT({gruff: ['Nice.', 'Good blow.', 'That\'s the way.'], dry: ['Show-off.', 'Oh, very nice.', 'Leave some for me.'], grand: ['Tidy work.', 'Textbook.', 'Elegant. Mostly.'],
    warm: ['Well done!', 'Good, love!', 'Oh, well hit!'], eager: ['Whoa! Nice!', 'Did you see that?', 'Again!'], nervous: ['Oh. Good. Good!', 'Is it dead? Good.', 'Nice. Nice.'],
    blunt: ['Good.', 'Next.', 'Clean.'], poetic: ['Lovely stroke.', 'Down it went.', 'Sweet as anything.'], devout: ['Well struck.', 'Good.', 'That\'s one.'],
    sly: ['I softened that one up.', 'That was mine, you know.', 'Pinched it. Typical.'], cheerful: ['Ha! Lovely!', 'Nice one!', 'Lovely blow!'], stoic: ['Good.', 'One less.', 'Clean.'],
    fierce: ['Good!', 'That\'s it! Again!', 'Lovely blow!']}),
  killBack: BT({gruff: ['Hm.', 'Watch your left.', 'Eyes front.'], dry: ['I know.', 'Practice.', 'You\'re welcome.'], grand: ['Naturally.', 'One tries.', 'Quite.'], warm: ['Thanks, love.', 'Careful, you!', 'Thank you!'],
    eager: ['I know!', 'Watch this!', 'I\'m on fire!'], nervous: ['I didn\'t mean to!', 'Is it? Good.', 'Oh. Good.'], blunt: ['Next.', 'Move.', 'Yes.'], poetic: ['It was asking.', 'Thank you.', 'Lucky.'],
    devout: ['Thank you.', 'Stay close.', 'Mind yourself.'], sly: ['Mine fair and square.', 'Finders keepers.', 'Too slow.'], cheerful: ['Ha!', 'Cheers!', 'Lovely!'], stoic: ['Yes.', 'Next.', 'Hm.'],
    fierce: ['More!', 'Next one\'s yours.', 'Keep up!']}),
  // a friend took a hard blow and is still standing
  blow: BT({gruff: ['You all right?', 'Still with us?', 'On your feet?'], dry: ['That looked fun.', 'Still alive?', 'Ooh. You all right?'], grand: ['Are you hurt?', 'Steady! Still whole?', 'That was a nasty one.'],
    warm: ['Are you all right, love?', 'I saw that! You hurt?', 'Hold on, I\'m coming!'], eager: ['You all right?', 'Whoa! Still up?', 'That was a big one!'], nervous: ['Are you hurt? Are you?', 'Oh gods, you all right?', 'That one hit you!'],
    blunt: ['Hurt?', 'Still up?', 'You good?'], poetic: ['That was close.', 'You all right?', 'Still breathing?'], devout: ['Are you hurt?', 'Stay up! I\'m here.', 'Easy. Still standing?'],
    sly: ['That\'ll leave a mark.', 'Still in one piece?', 'You owe me a look at that.'], cheerful: ['Still standing? Good!', 'Ooh! You all right?', 'Shake it off!'], stoic: ['Hurt?', 'Still up?', 'Steady.'],
    fierce: ['Who hit you? Point!', 'Still up? Good!', 'I\'ve got you!']}),
  blowBack: BT({gruff: ['Fine.', 'Scratch.', 'Keep swinging.'], dry: ['Never better.', 'Just a flesh wound.', 'Fine. Mostly.'], grand: ['Merely winded.', 'I\'m quite all right.', 'A glancing blow.'],
    warm: ['I\'m all right!', 'Don\'t worry about me!', 'Fine, love!'], eager: ['I\'m fine!', 'Barely felt it!', 'Still up!'], nervous: ['I think so? Yes.', 'Ow. Yes. Fine.', 'I\'m fine. I\'m fine.'],
    blunt: ['Fine.', 'Up.', 'Go.'], poetic: ['I\'ll live.', 'Still here.', 'Stung a bit.'], devout: ['I\'m all right.', 'Still standing.', 'It\'s nothing.'],
    sly: ['Worse things in my purse.', 'Fine. Bill them.', 'Still pretty.'], cheerful: ['Fine! Ha!', 'Tickled!', 'Still smiling!'], stoic: ['Fine.', 'I stand.', 'On.'],
    fierce: ['That all?', 'Now I\'m cross.', 'Barely felt it!']}),
  // the fight is turning their way
  turn: BT({gruff: ['They\'re breaking.', 'Push now.', 'Nearly there.'], dry: ['Oh, they\'re running out.', 'Almost done. Pity.', 'Is that all of them?'], grand: ['The tide turns!', 'They falter. Press on!', 'Almost done.', 'The day is ours!', 'One last push!'],
    warm: ['Nearly there, loves!', 'Keep going, nearly done!', 'Not long now!'], eager: ['We\'re winning!', 'They\'re running!', 'Nearly done!'], nervous: ['Are we winning? We\'re winning?', 'Nearly done. Please.', 'Is that the last?'],
    blunt: ['Push.', 'Finish it.', 'Last ones.'], poetic: ['Hear that? They\'re quieter.', 'They\'re fading.', 'Nearly there.'], devout: ['Nearly through!', 'Hold, nearly done!', 'Steady, last few.'],
    sly: ['They\'re losing their nerve.', 'Nearly done. Pockets after.', 'They\'ve had enough.'], cheerful: ['Nearly done!', 'Ha! They\'re running!', 'Almost there!'], stoic: ['Nearly.', 'Finish it.', 'Last ones.'],
    fierce: ['Don\'t run! Come back!', 'They\'re breaking!', 'More! Where are the rest?', 'Is that all you have?', 'No! It was just getting good!']}),
  turnBack: BT({gruff: ['About time.', 'Don\'t get cocky.', 'Keep it tight.'], dry: ['Don\'t jinx it.', 'Finally.', 'Shame.'], grand: ['As expected.', 'Quite.', 'Steady, now.'], warm: ['Careful still!', 'Nearly, love.', 'Stay close.'],
    eager: ['Yes!', 'Let\'s get them!', 'Come on!'], nervous: ['Don\'t say that!', 'Don\'t jinx it!', 'Nobody relax.'], blunt: ['Finish it.', 'Go.', 'Don\'t stop.'], poetic: ['Don\'t count it yet.', 'Steady.', 'Almost.'],
    devout: ['Steady still.', 'Keep your guard.', 'Not yet.'], sly: ['Pockets first.', 'Don\'t jinx it.', 'Ha.'], cheerful: ['Ha! Yes!', 'Come on!', 'Lovely!'], stoic: ['Not yet.', 'Finish.', 'Hm.'],
    fierce: ['Chase them!', 'Come on!', 'More!']}),
  // it is going badly: terse and urgent, nothing light
  urgent: BT({gruff: ['Close up!', 'On me! Now!', 'Hold the line!'], dry: ['This is bad.', 'Need help here!', 'Back to back!'], grand: ['To me! Quickly!', 'Close ranks!', 'Hold them!'],
    warm: ['Stay with me!', 'Hold on, I\'m coming!', 'Together! Now!'], eager: ['Help! Over here!', 'There\'s too many!', 'Hold on!'], nervous: ['Too many! Too many!', 'Help me!', 'We need to go!'],
    blunt: ['Close up.', 'Hold.', 'Now!'], poetic: ['Together! Now!', 'Hold on!', 'Don\'t let go!'], devout: ['Stay with me!', 'Hold on! Hold!', 'Get behind me!'],
    sly: ['Bad odds! Bad odds!', 'Watch your backs!', 'Need a hand here!'], cheerful: ['Hold on, all!', 'Together!', 'Not like this!'], stoic: ['Hold.', 'Close up.', 'Steady.'],
    fierce: ['Behind me! All of you!', 'Nobody touches them!', 'Get up! Get up!']}),
  // a friend is down: their name, short
  down: BT({gruff: ['Get to {b}!', 'Cover {b}!', '{b}! Up!'], dry: ['{b}! Not now!', 'Get {b} up!', 'Somebody get {b}!'], grand: ['{b} is down! Cover them!', 'To {b}! Quickly!', '{b}!'],
    warm: ['{b}! Hold on!', 'I\'m coming, {b}!', 'Stay with me, {b}!'], eager: ['{b}! No!', '{b}, get up!', 'Somebody help {b}!'], nervous: ['{b}! Oh gods!', '{b} is down! {b}!', 'No, no, {b}!'],
    blunt: ['{b} down!', 'Cover {b}.', 'Get {b}.'], poetic: ['{b}! Hold on!', 'Not {b}. Not {b}.', '{b}!'], devout: ['{b}! Hold on!', 'I\'m coming, {b}!', 'Stay with us, {b}!'],
    sly: ['Get {b} up!', '{b}! Don\'t you dare!', 'Cover {b}!'], cheerful: ['{b}! Up you get!', 'Hold on, {b}!', '{b}!'], stoic: ['{b}.', 'Cover {b}.', 'To {b}.'],
    fierce: ['{b}! Nobody touches {b}!', 'Get away from {b}!', '{b}! Get up!']}),
  /* iq-m5-202: the battle AI's calls answered (iq-m5-167, 171), a shaken friend steadied and courage found (iq-m5-190),
     the hall defended against raiders (iq-m5-197). Short, and never light */
  callBack: BT({gruff: ['On it.', 'Got it.', 'With you.'], dry: ['Fine. That one.', 'If you insist.', 'On it.'], grand: ['As you say!', 'At once!', 'Consider it done.'],
    warm: ['Right with you!', 'Got it, love!', 'On my way!'], eager: ['On it!', 'Got it! Going!', 'Leave it to me!'], nervous: ['That one? Right!', 'Going! Going!', 'Yes, yes!'],
    blunt: ['On it.', 'Yes.', 'Moving.'], poetic: ['That one, then.', 'With you.', 'Going.'], devout: ['With you!', 'I\'m on it.', 'Right behind you.'],
    sly: ['Already there.', 'Mine, then.', 'Thought you\'d say that.'], cheerful: ['On it!', 'Right you are!', 'Going!'], stoic: ['Yes.', 'Moving.', 'On it.'],
    fierce: ['Mine!', 'Point and I go!', 'On it!']}),
  pullBack: BT({gruff: ['Back. Fine.', 'Door it is.', 'Let them come.'], dry: ['Running away, then.', 'The door. Lovely.', 'After you.'], grand: ['To the door!', 'A sound plan.', 'Fall back to the door!'],
    warm: ['Coming!', 'Back with you!', 'To the door, all!'], eager: ['Back! Got it!', 'To the door!', 'Ooh, clever!'], nervous: ['Back! Yes! Back!', 'The door, the door!', 'Going back!'],
    blunt: ['Back.', 'Door.', 'Moving.'], poetic: ['Let them come to us.', 'To the doorway.', 'Back, then.'], devout: ['To the door!', 'Stay together!', 'With you!'],
    sly: ['Make them queue.', 'Bottleneck. Nice.', 'Let them squeeze.'], cheerful: ['To the door!', 'Back we go!', 'Coming!'], stoic: ['Back.', 'Door.', 'Hold there.'],
    fierce: ['Fine! Come to me, then!', 'Back! Only a step!', 'Let them squeeze!']}),
  regroupBack: BT({gruff: ['With you.', 'Close up.', 'Back a step.'], dry: ['Tactical, is it?', 'Coming.', 'Two steps. Fine.'], grand: ['To you!', 'Reform the line!', 'Together!'],
    warm: ['Coming, love!', 'Together, all!', 'I\'m here!'], eager: ['Coming!', 'On you!', 'Here!'], nervous: ['Wait for me!', 'Coming! Coming!', 'Here! Here!'],
    blunt: ['Here.', 'Closing.', 'On you.'], poetic: ['Together, then.', 'Here.', 'Closing in.'], devout: ['Here! Close in!', 'With you!', 'Together!'],
    sly: ['Right behind you.', 'Here. Mostly.', 'Coming.'], cheerful: ['Here!', 'Coming!', 'All together!'], stoic: ['Here.', 'Closing.', 'With you.'],
    fierce: ['Fine! Then forward!', 'Here! Again!', 'On you!']}),
  steady: BT({gruff: ['Breathe, {b}.', 'Steady, {b}. I\'m here.', 'Look at me, {b}.'], dry: ['Deep breath, {b}.', 'Stay with us, {b}.', 'One thing at a time.'], grand: ['Courage, {b}!', 'Steady, {b}!', 'Hold fast, {b}.'],
    warm: ['I\'ve got you, {b}.', 'Breathe, love.', 'Stay by me, {b}.'], eager: ['You\'re all right, {b}!', 'Stay with me!', 'We\'ve got this, {b}!'], nervous: ['Easy, {b}. Easy.', 'Breathe, {b}.', 'Stay close, {b}.'],
    blunt: ['Breathe.', 'Eyes on me.', 'Steady, {b}.'], poetic: ['Breathe, {b}.', 'I\'m here, {b}.', 'Slow now.'], devout: ['Peace, {b}. I\'m here.', 'Breathe, {b}.', 'Stay by me.'],
    sly: ['Easy, {b}. Easy.', 'With me, {b}.', 'Breathe.'], cheerful: ['Steady, {b}!', 'Stay with me!', 'Breathe, {b}.'], stoic: ['Breathe.', 'Steady.', 'With me.'],
    fierce: ['Behind me, {b}!', 'Breathe, cub. I\'ve got you.', 'Stay by me, {b}!']}),
  steadyBack: BT({gruff: ['I\'m here.', 'I\'m fine.', 'Give me a moment.'], dry: ['Working on it.', 'I\'m here. Mostly.', 'Trying.'], grand: ['I am... I\'m here.', 'A moment.', 'I\'ll hold.'],
    warm: ['I\'m here.', 'Thank you.', 'I\'m all right.'], eager: ['I\'m here!', 'I\'m all right!', 'Still here.'], nervous: ['I can\'t...', 'I\'m here. I\'m here.', 'Don\'t leave me.'],
    blunt: ['Here.', 'Fine.', 'Moving.'], poetic: ['I\'m here.', 'A moment.', 'Breathing.'], devout: ['I\'m here.', 'Thank you.', 'Still standing.'],
    sly: ['Fine. Fine.', 'Still here.', 'I\'m all right.'], cheerful: ['I\'m here.', 'Still standing.', 'Right. I\'m here.'], stoic: ['Here.', 'Yes.', 'Holding.'],
    fierce: ['I\'m here.', 'Still standing.', 'I\'ll hold.']}),
  brave: BT({gruff: ['Come on, then!', 'Right. My turn.', 'Not one step back.'], dry: ['Oh, enough of this.', 'My turn.', 'Right. Watch this.'], grand: ['To me! Now!', 'Not one step back!', 'Follow me!'],
    warm: ['Not them. Not today.', 'I\'ve got this.', 'Stay behind me!'], eager: ['I can do this!', 'Come on!', 'Now!'], nervous: ['No more running.', 'I can. I can!', 'Not today.'],
    blunt: ['Enough.', 'My turn.', 'Now.'], poetic: ['Not today.', 'Here I stand.', 'Come, then.'], devout: ['Not today!', 'Stand with me!', 'I\'ll hold here!'],
    sly: ['Right. Enough.', 'My turn now.', 'Watch this.'], cheerful: ['Come on, then!', 'Not today!', 'Right!'], stoic: ['Enough.', 'Now.', 'I stand.'],
    fierce: ['COME ON!', 'Who\'s next?', 'Not one step!']}),
  braveBack: BT({gruff: ['That\'s it.', 'Good.', 'With you.'], dry: ['Well, look at you.', 'There it is.', 'About time.'], grand: ['That\'s the spirit!', 'Well done!', 'Bravely!'],
    warm: ['That\'s it, love!', 'With you!', 'Good!'], eager: ['Yes! Go!', 'That\'s it!', 'Go on!'], nervous: ['Oh. Good.', 'Go on, then!', 'Yes!'],
    blunt: ['Good.', 'Go.', 'There.'], poetic: ['There you are.', 'Go on.', 'That\'s it.'], devout: ['With you!', 'Good, good!', 'Stand firm!'],
    sly: ['Show-off.', 'There it is.', 'Go on, then.'], cheerful: ['That\'s it!', 'Go on!', 'Ha! Yes!'], stoic: ['Good.', 'Go.', 'There.'],
    fierce: ['THAT\'S IT!', 'Go! Go!', 'With you!']}),
  raid: BT({gruff: ['Not in our hall.', 'Hold the stair!', 'Nobody gets past.'], dry: ['Uninvited. Rude.', 'Wipe your feet.', 'We\'re closed.'], grand: ['Hold the hall!', 'Not one step further!', 'Defend the vault!'],
    warm: ['Not our home!', 'Hold them here!', 'Protect the hall!'], eager: ['They\'re in! Get them!', 'Hold the gate!', 'Not our vault!'], nervous: ['They\'re in the hall!', 'Hold them! Please!', 'The vault!'],
    blunt: ['Hold.', 'Out.', 'Not here.'], poetic: ['Not under our roof.', 'Hold the door.', 'This is ours.'], devout: ['Hold the hall!', 'Not here!', 'Stand together!'],
    sly: ['Hands off the gold.', 'Wrong door, friend.', 'Nice try.'], cheerful: ['Out you go!', 'Hold the gate!', 'Not today!'], stoic: ['Hold.', 'Not here.', 'Out.'],
    fierce: ['Our hall! OUT!', 'Come on, thieves!', 'Not one coin!']}),
  raidBack: BT({gruff: ['Hold.', 'With you.', 'Shoulder to shoulder.'], dry: ['Doing my best.', 'Working on it.', 'Agreed.'], grand: ['To the vault!', 'Hold!', 'With you!'],
    warm: ['With you!', 'Together!', 'Hold on!'], eager: ['Yes!', 'On it!', 'Get them!'], nervous: ['Trying!', 'Hold! Hold!', 'With you!'],
    blunt: ['Hold.', 'Yes.', 'Moving.'], poetic: ['With you.', 'Hold.', 'Ours.'], devout: ['With you!', 'Hold!', 'Together!'],
    sly: ['Agreed.', 'Get them out.', 'With you.'], cheerful: ['Right!', 'Together!', 'On it!'], stoic: ['Hold.', 'Yes.', 'With you.'],
    fierce: ['OUT!', 'With you!', 'Break them!']}),
  raidIn: BT({gruff: ['Through them.', 'Keep moving.', 'Find the vault.'], dry: ['So much for quiet.', 'Well, they know now.', 'Lovely hall. Shame.'], grand: ['Press on!', 'The vault is ours!', 'Break their line!'],
    warm: ['Stay close!', 'Watch each other!', 'Nearly there!'], eager: ['Go, go, go!', 'The vault, quick!', 'We\'ve got them!'], nervous: ['They\'ve seen us!', 'Keep going, keep going!', 'Watch your back!'],
    blunt: ['Push.', 'Vault.', 'Move.'], poetic: ['Their gold is waiting.', 'Through, then out.', 'Steady, and in.'], devout: ['Keep faith, press on!', 'Together now!', 'Hold fast!'],
    sly: ['Grab and go.', 'Don\'t stop to chat.', 'Mind the guards.'], cheerful: ['Here we go!', 'In and out!', 'Keep it up!'], stoic: ['Onward.', 'Press.', 'Keep moving.'],
    fierce: ['THROUGH THEM!', 'Take the vault!', 'Nobody stops us!']}),
  raidInBack: BT({gruff: ['Moving.', 'Right behind you.', 'Aye.'], dry: ['Working on it.', 'Noted.', 'If you insist.'], grand: ['With you!', 'Onward!', 'Lead on!'],
    warm: ['Got you!', 'Right here!', 'Together!'], eager: ['Yes!', 'On it!', 'Right behind you!'], nervous: ['Going!', 'Right, right!', 'Behind you!'],
    blunt: ['Yes.', 'Moving.', 'Here.'], poetic: ['With you.', 'Onward.', 'Lead.'], devout: ['With you!', 'Onward!', 'Together!'],
    sly: ['Already on it.', 'Sure.', 'Fine.'], cheerful: ['Right!', 'Coming!', 'On it!'], stoic: ['Yes.', 'Moving.', 'Here.'],
    fierce: ['GO!', 'With you!', 'Break them!']})
};
Object.assign(BATTLE, MECH_TALK);
Object.assign(BATTLE, GRAND_TALK, OPEN_TALK, PATROL_TALK, HARD_TALK);      /* a grand skill remarked on, and its caster's answer (sim/grandtalk.js, iq-m5-308; said by sim/run.js grandSay) */
Object.assign(BATTLE, FRIEND_TALK);      /* a heal on a friendly party, and its thanks (sim/friendtalk.js, 14 Nov; said by sim/run.js friendSaid) */
/* a friendly party's battle line in the hero's voice, never twice running (null: nothing fresh) */
export function friendLine(run, h, kind){ const B = run.br; if (!B || !BATTLE[kind]) return null; const L0 = inPlace(run, h, BATTLE[kind][voiceOf(h)] || BATTLE[kind].stoic, kind), L = L0.filter(t => !saidLately(vmem(run), t)); if (!L.length) return null; const t = pick(B, L); noteSaid(vmem(run), t); return t; }      // a master's ways: seen, answered, hurting, its last stand (sim/mechtalk.js, iq-m5-226; said by sim/run.js mechSay)
/* a call of the fight's plan answered by one of the others (sim/tactics.js CALLS: the focus, the pull to the doorway, the
   regroup; iq-m5-202): queued a moment after the call, on the run's banter stream only */
export const ANSWER_CALL = {call: 'callBack', pull: 'pullBack', hold: 'pullBack', regroup: 'regroupBack', chance: .5, after: 1.3};
export function answerCall(run, by, kind){
  const tk = run.talk, k = ANSWER_CALL[kind], B = run.br; if (!tk || !k || !B) return; tk.called = {kind, t: run.t};      // (talked over after the fight, sim/talkrun.js)
  const st = run.heroes.filter(h => h !== by && h.alive && !h.downed && !h.dead && !h.asleep && !h.sleep); if (!st.length || B() >= ANSWER_CALL.chance) return;
  const h = pick(B, st), L0 = inPlace(run, h, (BATTLE[k] || {})[voiceOf(h)] || BATTLE[k].stoic, k), L = L0.filter(t => !saidLately(vmem(run), t)); if (!L.length) return;
  const t = pick(B, L); noteSaid(vmem(run), t); (tk.bq || (tk.bq = [])).push({t: run.t + ANSWER_CALL.after, h, text: t, meta: {way: 'even', kind: k, light: false}}); }
/* the hall defended (iq-m5-202): now and then a defender shouts, another answers. The raid's own banter stream (run.br) */
export const RAID_TALK = {every: [5, 10], answer: .55};
/* side 'in': the raiders' own calls once the fight is on (job 5), on their own clock, from the 'raidIn' banks */
export function raidTalk(run, heroes, say, side){
  const inn = side === 'in', K = inn ? 'raidTalkIn' : 'raidTalk', T = run[K] || (run[K] = {next: (inn ? run.t : 0) + 2 + run.br()*3, q: []}), B = run.br;
  if (T.q.length && T.q[0].t <= run.t){ const q = T.q.shift(); if (q.h.alive && !q.h.downed) say(q.h, q.text); }
  if (run.t < T.next) return; T.next = run.t + RAID_TALK.every[0] + B()*(RAID_TALK.every[1] - RAID_TALK.every[0]);
  const st = heroes.filter(h => h.alive && !h.downed && !h.asleep && !h.sleep); if (!st.length) return;
  const line = (k, h) => { const L0 = inPlace(run, h, BATTLE[k][voiceOf(h)] || BATTLE[k].stoic, k), L = L0.filter(t => !saidLately(vmem(run), t)); if (!L.length) return null; const t = pick(B, L); noteSaid(vmem(run), t); return t; };
  const a = pick(B, st), t = line(inn ? 'raidIn' : 'raid', a); if (!t) return; say(a, t);
  const o = st.filter(h => h !== a); if (o.length && B() < RAID_TALK.answer){ const b = pick(B, o), t2 = line(inn ? 'raidInBack' : 'raidBack', b); if (t2) T.q.push({t: run.t + 1.4, h: b, text: t2}); } }
const BWORD = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const bnum = n => BWORD[n] || String(n);
const capFirst = t => t.replace(/^([a-z])/, m => m.toUpperCase());
/* how the fight is going: 'bad' (a friend down, or the party worn below half), 'good' (well and few foes left), else 'even' */
export function fightWay(run, st){
  if (friendDown(run)) return 'bad';
  const hp = st.reduce((a, h) => a + h.hp/h.maxHp, 0) / Math.max(1, st.length), foes = (run.foes || []).filter(f => f.alive && f.aware && f.team !== 0).length;
  if (hp < .45) return 'bad';
  return hp > .6 && foes <= Math.max(1, Math.floor(st.length/2)) ? 'good' : 'even'; }
/* called every tick of a fight (run.js talkStep): watches who landed a kill and who took a blow, and now and then says a
   line, with an answer a moment later. Returns nothing; bubbles through say(h, text) */
/* iq-m5-200 (the user, 11 Nov: talk for every new feature): another party fighting beside the Company, and a foe that
   lay still in its niche or under the water waking as they pass; said once a fight, never while a friend is down */
Object.assign(BATTLE, {
  allies: BT({gruff: ['Good. More blades.', 'Took their time.', 'Help\'s help. Take it.'], dry: ['Company. How thoughtful.', 'Oh, now they join in.', 'Reinforcements. How novel.'],
    grand: ['Welcome, friends! To arms!', 'Allies at our side!', 'Well met, and well timed!'], warm: ['Oh, thank goodness. Help!', 'Bless them, they\'re with us.', 'Friends! Stay close, all of you.'],
    eager: ['They\'re with us! Brilliant!', 'More of us! Come on!', 'Look, help!'], nervous: ['They\'re on our side? Good. Good.', 'Oh thank the gods.', 'Are they helping? They\'re helping.'],
    blunt: ['Help. Use it.', 'They\'re with us.', 'Good. Fight.'], poetic: ['Strangers become shield-friends.', 'Two fires against one dark.', 'Well. Not alone after all.'],
    devout: ['The gods send help.', 'Blessed are those who stand with us.', 'Light keep them too.'], sly: ['Free help? I\'ll take it.', 'Watch them. Then thank them.', 'Handy. Who\'s paying?'],
    cheerful: ['Ooh, friends! Lovely!', 'The more the merrier!', 'Hello there! Mind the axe!'], stoic: ['Allies. Hold together.', 'With them, then.', 'Good. Hold.'],
    fierce: ['Ha! More for the fight!', 'Welcome to the fray!', 'Fight with us, then!']}),
  woke: BT({gruff: ['That one\'s awake.', 'Wasn\'t dead. Is now.', 'Watch the walls.'], dry: ['Oh good, it was only napping.', 'Not as dead as advertised.', 'Lovely. It moves.'],
    grand: ['It wakes! Stand fast!', 'The sleeper stirs!', 'Up it comes. Meet it!'], warm: ['Careful! That one\'s up!', 'Oh no you don\'t. Back!', 'Mind yourselves, it\'s moving!'],
    eager: ['It moved! It\'s alive!', 'Whoa! Up it comes!', 'Got a live one!'], nervous: ['It moved. Did that just move?', 'Oh gods it\'s awake.', 'I knew it. I knew it!'],
    blunt: ['Awake. Kill it.', 'It\'s up.', 'Moving one.'], poetic: ['The stone remembers how to walk.', 'What slept, wakes.', 'Old bones, new anger.'],
    devout: ['Rest denied. Back to your sleep!', 'The unquiet wakes. Light, guard us.', 'Back to your grave!'], sly: ['Playing dead. Clever thing.', 'Saw that coming. Mostly.', 'Sneaky. I like it. Kill it.'],
    cheerful: ['Ooh, a surprise one!', 'Up and about, are we?', 'Morning! Now go back down.'], stoic: ['It wakes. Ready.', 'Steady. It\'s up.', 'Meet it.'],
    fierce: ['Awake? Good! Come on!', 'Wake up and fight me!', 'Ha! Up you come!']})});
/* a puzzle given up: the lock broken when the key cannot be had, or the long way round (iq-m5-200) */
export const PUZZLE_TALK = {
  broke: BT({gruff: ['Enough looking. Break it.', 'Key or no key, it opens.', 'Stand back. I\'ll have it off.'], dry: ['We could keep looking. Or we could hit it.', 'The key\'s clearly shy. Hammer, then.', 'Subtlety is overrated.'],
    grand: ['No lock shall hold us!', 'We shall make our own key!', 'Stand aside. This door yields today.'], warm: ['Let\'s not lose the whole day to it.', 'Right. We\'ll open it the hard way.', 'Careful of your hands, now.'],
    eager: ['Can I break it? Let me break it!', 'Forget the key!', 'Smash it!'], nervous: ['Is breaking it allowed?', 'Fine, break it. Quickly.', 'Please let it open.'],
    blunt: ['Break it.', 'No key. Force it.', 'Hammer.'], poetic: ['Every lock has a weaker friend: the hinge.', 'Iron yields to patience. Or to iron.', 'The key is lost. The door need not be.'],
    devout: ['Forgive us. We must go on.', 'The way must open. Gods, give me strength.', 'May this be the right path.'], sly: ['Locks are only polite requests.', 'I know a trick or two. Mostly this one.', 'Keys are for the honest.'],
    cheerful: ['Right! Hitting time!', 'New key coming up!', 'One smashed lock, coming up!'], stoic: ['We go through.', 'Force it.', 'Through, then.'],
    fierce: ['Out of my way, door!', 'I\'ll make a hole!', 'Doors fear me!']}),
  round: BT({gruff: ['Long way, then.', 'Not worth it. Round.', 'Fine. We walk.'], dry: ['The scenic route it is.', 'I did want more walking.', 'Defeated by a door. Charming.'],
    grand: ['Another road shall serve!', 'We go around. For now.', 'This puzzle may keep its secret.'], warm: ['Never mind. There\'s another way.', 'Let\'s not fret over it.', 'Round we go, then.'],
    eager: ['Round it is! Come on!', 'Shortcut, but backwards!', 'Another way! Let\'s go!'], nervous: ['Is the long way safe?', 'Round. Fine. Stay close.', 'I didn\'t like that door anyway.'],
    blunt: ['Round.', 'Other way.', 'Leave it.'], poetic: ['The long road has its own stories.', 'Some doors are only for looking at.', 'Around, then, like water.'],
    devout: ['Another path is given.', 'The gods close one door.', 'We go where we may.'], sly: ['Never liked front doors.', 'There\'s always a back way.', 'We\'ll come back for it. Maybe.'],
    cheerful: ['A nice walk, then!', 'Round we go!', 'More to see this way!'], stoic: ['We go round.', 'Leave it.', 'Onward.'],
    fierce: ['Bah! Round, then!', 'It got lucky.', 'Next time, door.']}),
  /* a way just opened, and the party going through it (iq-m5-336h) */
  through: BT({gruff: ['In we go. Eyes open.', 'Open. Let\'s see what it kept.', 'Through. Stay close.'], dry: ['After all that, we\'d better look.', 'Let\'s see what was worth a lock.', 'It would be rude not to go in.'],
    grand: ['The way is ours. Onward!', 'Behold what it guarded!', 'Through, and see!'], warm: ['Mind the step, everyone.', 'Gently in. No telling what\'s there.', 'Come on, let\'s have a look.'],
    eager: ['It\'s open! Come on!', 'In! In! Let\'s see!', 'What\'s in there? Let\'s go!'], nervous: ['You first. No, fine, me.', 'Something wanted that shut.', 'Slowly. Please.'],
    blunt: ['In.', 'Through.', 'Look inside.'], poetic: ['A door opened is a question asked.', 'What it kept, we go to meet.', 'The dark beyond, at last.'],
    devout: ['Light go before us.', 'Watch over us within.', 'Bless the way in.'], sly: ['Now for the good part.', 'Locked things are worth looking at.', 'Let\'s see what they hid.'],
    cheerful: ['Ta-da! In we go!', 'Ooh, let\'s see!', 'Worth a peek!'], stoic: ['In.', 'Through, and look.', 'We go in.'],
    fierce: ['In! Before it shuts!', 'Whatever\'s in there, it\'s ours!', 'Through!']})};
export function puzzleLine(run, h, kind){ const L0 = (PUZZLE_TALK[kind] || {})[voiceOf(h)] || (PUZZLE_TALK[kind] || {}).stoic; if (!L0) return null; const M = vmem(run), L = L0.filter(t => !saidLately(M, t)); if (!L.length) return null; const t = pick(run.br, L); noteSaid(M, t); return tidy(run, t); }
export function battleTalk(run, st, say){
  const tk = run.talk, B = run.br, snap = tk.bsnap || (tk.bsnap = {});
  let kill = null, blow = null;
  for (const h of run.heroes){ const s = snap[h.id] || (snap[h.id] = {k: h.kills || 0, hp: h.hp});
    if (h.alive && !h.downed){ if ((h.kills || 0) > s.k) kill = h; if (s.hp - h.hp > h.maxHp*.24 && h.hp > 0) blow = h; }
    s.k = h.kills || 0; s.hp = h.hp; }
  // a friend shaken, or one who finds courage (sim/stress.js nerve, iq-m5-202): a word to them, their answer
  const nv = tk.nv || (tk.nv = {}); let shook = null, brave = null;
  for (const h of run.heroes){ const s = nv[h.id] || (nv[h.id] = {sh: !!h.shaken, v: h.virtue || null}); if (h.alive && !h.downed){ if (h.shaken && !s.sh) shook = h; if (h.virtue && h.virtue !== s.v) brave = h; } s.sh = !!h.shaken; s.v = h.virtue || null; }
  if (tk.bq && tk.bq.length){ const q = tk.bq[0]; if (q.t <= run.t){ tk.bq.shift(); tk.bmeta = q.meta; if (q.h.alive && !q.h.downed && !(q.meta.light && friendDown(run))) say(q.h, q.text); } }
  if ((shook || brave) && st.length >= 2){ const fl = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m), one = (k, h) => { const L0 = inPlace(run, h, (BATTLE[k] || {})[voiceOf(h)] || BATTLE[k].stoic, k), L = L0.filter(t => !saidLately(vmem(run), t)); if (!L.length) return null; const t = pick(B, L); noteSaid(vmem(run), t); return t; };
    if (shook){ const by = pick(B, st.filter(q => q !== shook)), t = by && one('steady', by); if (t){ tk.bmeta = {way: fightWay(run, st), kind: 'steady', light: false}; say(by, capFirst(fl(t, {b: shook.name}))); const t2 = one('steadyBack', shook); if (t2) (tk.bq || (tk.bq = [])).push({t: run.t + 1.5, h: shook, text: t2, meta: {way: 'bad', kind: 'steadyBack', light: false}}); tk.bnext = run.t + 3; return; } }
    if (brave){ const t = one('brave', brave); if (t){ tk.bmeta = {way: fightWay(run, st), kind: 'brave', light: false}; say(brave, t); const by = pick(B, st.filter(q => q !== brave)), t2 = by && one('braveBack', by); if (t2) (tk.bq || (tk.bq = [])).push({t: run.t + 1.4, h: by, text: t2, meta: {way: 'even', kind: 'braveBack', light: false}}); tk.bnext = run.t + 3; return; } } }
  if (run.t < (tk.bnext || 0) || st.length < 2) return;
  let k1 = null; const way = fightWay(run, st), line = (kind, h) => { if (!k1) k1 = kind; const L0 = inPlace(run, h, (BATTLE[kind] || {})[voiceOf(h)] || (BATTLE[kind] || {}).stoic, kind), L = L0 && L0.filter(t => !saidLately(vmem(run), t)); if (!L || !L.length) return null; const t = pick(B, L); noteSaid(vmem(run), t); return t; };
  const LIGHT = new Set(['score', 'scoreBack', 'kill', 'killBack', 'turn', 'turnBack']);
  const others = h => st.filter(q => q !== h), out = (h, text, k2, h2, sub) => { tk.bmeta = {way, kind: k1, light: LIGHT.has(k1)}; say(h, capFirst(text)); if (k2 && h2){ const t2 = line(k2, h2); if (t2) (tk.bq || (tk.bq = [])).push({t: run.t + 1.6, h: h2, text: capFirst(fill(t2, sub)), meta: {way, kind: k2, light: LIGHT.has(k2)}}); } tk.bnext = run.t + 7 + B()*8; };
  const fill = (t, s) => t.replace(/\{(\w+)\}/g, (m, k) => s[k] != null ? s[k] : m);
  if (way !== 'bad' && !friendDown(run)){      // others come to the fight, or a sleeper wakes (iq-m5-200): once each a fight
    const M = run.meet; if (M && M.mode && M.mode.k === 'team' && M.mode.assist && tk.allyFight !== run.fightNo){ tk.allyFight = run.fightNo; const a = pick(B, st), t = line('allies', a); if (t){ out(a, t); return; } }
    if (tk.woke != null && run.t - tk.woke < 3 && tk.wokeFight !== run.fightNo){ tk.wokeFight = run.fightNo; const a = pick(B, st), t = line('woke', a); if (t){ out(a, t); return; } } }
  if (way === 'bad'){ if (B() > .35) { tk.bnext = run.t + 3; return; }
    const down = run.heroes.find(h => h.downed && h.alive && !h.dead), a = pick(B, st);
    if (down && a !== down){ const t = line('down', a); if (t){ out(a, fill(t, {b: down.name})); return; } }
    const t = line('urgent', a); if (t) out(a, t); else tk.bnext = run.t + 3; return; }
  if (kill && B() < .5){ const rival = others(kill).filter(q => (q.kills || 0) >= 2).sort((x, y) => (y.kills || 0) - (x.kills || 0))[0];
    if (rival && (kill.kills || 0) >= 2 && B() < .6){ const sub = {n: bnum(kill.kills), m: bnum(rival.kills)}, t = line('score', kill); if (t){ out(kill, fill(t, sub), 'scoreBack', rival, sub); return; } }
    const by = pick(B, others(kill)), t = by && line('kill', by); if (t){ out(by, t, B() < .5 ? 'killBack' : null, kill, {}); return; } }
  if (blow && B() < .6){ const by = pick(B, others(blow)), t = by && line('blow', by); if (t){ out(by, t, 'blowBack', blow, {}); return; } }
  if (way === 'good' && B() < .25){ const a = pick(B, st), b = pick(B, others(a)), t = line('turn', a); if (t){ out(a, t, B() < .5 ? 'turnBack' : null, b, {}); return; } }
  tk.bnext = run.t + 2;
}

export { voiceOf, FIERCE };
