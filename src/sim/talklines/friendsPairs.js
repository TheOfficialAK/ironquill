// Friends' talk between particular people (iq-m5-326): pure data, private (never quote a line outside this file).
//   PAIRS   running jokes between two founders: lines said in turn, a first, b second (both must be there and awake)
//   GROUP   a Company of five or six drifting through small talk: the opener, then one after another of the others
//   NEWBIE  a newcomer's everyday questions about how the Company lives, and the founders' answers
//   SQUAD   a squad's captain talking like the leader of a small band, and its members deferring to them, by voice;
//           {cap} the captain's name. Format as friendsTown.js ('quiet|' fine while a friend is hurt)
export const PAIRS = [
  {a: 'Brann', b: 'Wren', ex: [
    "You're humming again. / I'm not. / That tune. The one with no end. / It's got an end. I just haven't found it.",
    "Did you eat my apple? / Which apple? / There was only one. / Then probably.",
    "Your boots squeak. / They don't. / Every step. Like a mouse. / A very quiet mouse, then.",
    "Bet I see the next crow first. / You always say that. / And I'm always right. / You make them up.",
    "That's the third feather you've picked up today. / They're good feathers. / You've a pouch full. / And they're all good."]},
  {a: 'Wren', b: 'Odrin', ex: [
    "Go on. Tell me a fact. / About what? / Anything. You can't help it. / ...Moss grows faster in shade. / There it is.",
    "Where are your spectacles? / On my nose. / Other ones. / Ah. Then I've no idea.",
    "Is that tea again? / It's a different tea. / It smells the same. / That's the leaves' fault, not mine.",
    "How far today, then? / Eleven miles. / You counted? / I always count. / Of course you do."]},
  {a: 'Odrin', b: 'Brynja', ex: [
    "You've eaten four of those. / Five. / That was the whole batch. / They were small.",
    "Please don't call me cub. / You're the oldest of us. / Precisely. / Old cub, then.",
    "Sit down a moment, would you? / I'm fine standing. / You're pacing. / I'm standing quickly.",
    "Must you sharpen that so near my ear? / It's the quietest place. / It was. / Ha!"]},
  {a: 'Brynja', b: 'Brann', ex: [
    "Arm wrestle. Tonight. / We did that last week. / I've been practising. / On what? / Doors.",
    "You snored like a bear. / I don't snore. / I've heard bears. You win. / Thank you. I think.",
    "That's my seat by the fire. / You were up. / I was getting more stew. / Then you lost the seat.",
    "Your singing's getting worse. / I'm not singing. / Then what's that noise? / Breathing."]},
  {a: 'Brann', b: 'Odrin', ex: [
    "Another book? / A small one. / You said that about the last three. / They were small. Each of them.",
    "You've a stain on your sleeve. / Tea. / It's always tea. / It's always tea."]},
  {a: 'Wren', b: 'Brynja', ex: [
    "Race you to the gate. / You'll lose. / I lost last time on purpose. / Course you did.",
    "Stop feeding the dog under the table. / I'm not. / Its tail's going like a drum. / It's a happy dog."]},
];
/* five or six together: the opener, then the others in turn (at most five answers) */
export const GROUP = [
  {w: 'town,hall,camp', lines: ["Who's for supper first?", "Me.", "Me.", "All of us, then.", "I'll get the table.", "Get a big table."]},
  {w: 'town,hall,camp', lines: ["Does anyone know a song that isn't sad?", "One. It's rude.", "That's not sad, at least.", "It's a bit sad at the end.", "They're all a bit sad at the end.", "Sing it anyway."]},
  {w: 'camp,road', lines: ["How far tomorrow?", "Far.", "Further than today?", "About the same.", "My feet heard that.", "Mine fainted."]},
  {w: 'hall,town', lines: ["Somebody's taken all the good chairs.", "Not me.", "Not me either.", "I'm on a stool.", "Stools are fine.", "Stools aren't fine."]},
  {w: 'camp,hall', lines: ["Let's not talk shop tonight.", "Agreed.", "Not a word.", "What do we talk about, then?", "The weather.", "Rain. There. Done."]},
  {w: 'town,hall', lines: ["Wager on who sleeps in longest?", "Easy money.", "Don't look at me.", "We're all looking at you.", "That's slander.", "It's accurate."]},
  {w: 'camp,road,town', lines: ["Anyone got any good news?", "Found a copper.", "Lost a copper.", "Then it evens out.", "That's not good news.", "It's not bad news."]},
  {w: 'hall,camp', lines: ["Six of us round one fire. Squeeze in.", "Mind my elbow.", "Mind my stew.", "Mind my everything.", "Shift up.", "There's no up to shift."]},
];
/* a newcomer's everyday questions (N the newcomer, F a founder) */
export const NEWBIE = [
  "N: Do you lot always eat this late? / F: Only when we've been walking. So always.",
  "N: Who gets the bed by the window? / F: Whoever's up first. Nobody's up first.",
  "N: Is the cook always like that? / F: Only before noon. And after.",
  "N: What do you do on a day off? / F: Sleep. Then argue about where to eat.",
  "N: Does anyone else hum? / F: Constantly. You'll learn to tune it out.",
  "N: Where do I put my wet boots? / F: By the fire, before anyone else does.",
  "N: Is it always this noisy? / F: This is the quiet bit.",
  "N: Who keeps the tea? / F: Everyone. Nobody admits it.",
  "F: Settling in? / N: Getting there. Still finding where things are.",
  "F: Found the good blanket yet? / N: There's a good blanket? / F: Keep looking.",
  "F: You're quiet tonight. / N: Just listening. Learning how you all talk.",
  "F: Fancy a game of cards? / N: Are you good? / F: Terrible. That's why we play.",
];
/* a squad's captain and members, by voice */
export const SQUAD = {
  captain: {
    gruff: ["My lot eat first tonight. They've earned it.", "Squad's boots need seeing to. All of them.", "Got a good four. Wouldn't swap one.", "quiet|Rest the squad. Out again soon."],
    dry: ["My squad's agreed to follow orders. Mostly.", "Somebody in my squad keeps losing the map. Not naming names.", "Leading four is like herding cats. Armed cats.", "quiet|Squad's tired. So am I."],
    grand: ["A captain is only as good as the supper the squad gets.", "I've drawn up a rota. My squad pretends to admire it.", "Small band, sharp blades. I'd take them anywhere.", "quiet|Let them sleep. They've done well."],
    warm: ["Have my lot all eaten? Somebody check for me.", "My squad's the best four in the guild. Don't tell the others.", "One of mine's got a cough. Keep an eye on them.", "quiet|Bed early, squad. I mean it."],
    eager: ["My squad's going to be the best in the guild!", "We beat our own time to the hall! Did you see?", "I've got a plan for the squad's next road!", "quiet|Rest up, squad. Big day soon."],
    nervous: ["I hope my squad thinks I'm doing all right.", "Did I give the right orders? I think I did.", "Four people depend on me. Four.", "quiet|Get some sleep, all of you. Please."],
    blunt: ["Squad. Eat. Sleep. Out at dawn.", "My lot did well. Tell them so.", "Squad needs new boots.", "quiet|Rest. That's an order."],
    poetic: ["A squad's like a hand. Each finger knows the others.", "My four walk in step now without trying.", "I like watching my lot laugh round a fire.", "quiet|Let them rest. The road waits."],
    devout: ["Keep my squad safe on the road. That's all I ask.", "My lot said grace without being asked. Proud of that.", "Four good souls in my care.", "quiet|Sleep well, all of mine."],
    sly: ["My squad's purse is fuller than the guild's. Don't tell the Steward.", "I know which of my lot cheats at cards. All of them.", "Small squad. Big appetite. Bigger bets.", "quiet|Quiet night for my lot."],
    cheerful: ["Best squad! Best captain! Best supper, once it's cooked!", "My lot sang the whole road home. Terribly!", "I'm buying my squad pies. Every one.", "quiet|Rest, squad. You've earned it."],
    stoic: ["Squad's good.", "My lot. Fed?", "Out at dawn.", "quiet|Rest."],
    fierce: ["My cubs fought well. Feed them.", "My squad's the loudest in the hall. Good.", "Nobody touches my lot. Nobody.", "quiet|Sleep, cubs. I'll watch."]},
  member: {
    gruff: ["Ask {cap}. Captain decides.", "{cap} says we're out at dawn. So we are.", "Captain knows the road. I'll follow.", "quiet|{cap} wants us rested."],
    dry: ["{cap} has a plan. {cap} always has a plan.", "Our captain's very keen on rotas.", "I'd argue, but {cap} outranks me.", "quiet|{cap} says rest. Resting."],
    grand: ["Our captain has a fine head for the road.", "I defer to {cap} on matters of the march.", "{cap} keeps us in good order.", "quiet|The captain bids us rest."],
    warm: ["{cap} looks after us. Always has.", "Captain made sure we all ate first.", "I'd follow {cap} anywhere. Gladly.", "quiet|{cap} told us to sleep. We should."],
    eager: ["{cap} says we're the best squad! We are!", "Captain's going to teach me the map!", "I want to be a captain like {cap} one day!", "quiet|{cap} says early start. Bed!"],
    nervous: ["Should I ask {cap} first? I'll ask {cap}.", "{cap} said it was fine. I think.", "I don't want to let the captain down.", "quiet|{cap} said rest. So I'm resting."],
    blunt: ["{cap} decides.", "Captain's call.", "{cap} says out at dawn.", "quiet|Rest. {cap}'s orders."],
    poetic: ["{cap} reads a road like a book.", "We walk the way {cap} walks. Easier that way.", "Our captain's quiet. It suits us.", "quiet|{cap} wants us rested. The road will keep."],
    devout: ["{cap} keeps us together. That's a gift.", "I trust the captain's judgement.", "{cap} never asks of us what they wouldn't do.", "quiet|The captain bids us rest. Gladly."],
    sly: ["I'd tell {cap}, but {cap} already knows.", "Captain's got eyes in the back of the head.", "{cap} lets us keep the dice. Wise captain.", "quiet|{cap} says early. I say early-ish."],
    cheerful: ["Three cheers for {cap}! Or two. Two's fine.", "Our captain's the best captain!", "{cap} bought us all pies! Again!", "quiet|{cap} says bed. Goodnight!"],
    stoic: ["{cap} leads.", "Captain's word.", "As {cap} says.", "quiet|Rest. {cap} said."],
    fierce: ["{cap} leads, I follow. That's the way of it.", "Good captain, {cap}. Hard, but good.", "I'd go through a wall for {cap}.", "quiet|{cap} says rest. Fine. Resting."]},
  ex: [
    "Everyone eaten? / Yes, captain. / Good. Then sleep.",
    "Boots dry? / Nearly, captain. / Nearly won't do. By the fire.",
    "Who's on watch first? / Whoever you say, captain. / Then you.",
    "Good work today, all of you. / Thanks, captain. / Don't thank me. Rest.",
    "Ready for the road tomorrow? / Ready when you are. / I'm always ready. You lot sleep.",
    "Anyone hurt? / Just tired, captain. / Tired I can live with.",
    "We leave at first light. / Right you are. / First light means first light. / Yes, captain.",
    "quiet|Get some rest. / You too, captain. / Soon.",
  ],
};
