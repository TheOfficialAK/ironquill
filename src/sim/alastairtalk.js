/* The Master Emeritus's family in talk (iq-m5-321; the user's rule "Talk for every new feature"): Alastair (the old
   master, dry and warm, Brann's teacher), Jasmine (his wife, quick and kind, an eye always on her daughter) and Jovane
   (a toddler: short words, questions, delight), their guards and their man, each with casual talk of their own and with
   anyone in the Quarter; whoever speaks or plays with Jovane answers her in kind, simply and playfully. Pairs are
   [opener, reply]. The lines are kept private (counts only in reports); cosmetic, drawn on the view's own random. Read by
   view/hallmap.js (famTalk, talkToFamily); checked by tools/police/alastair321.mjs and the language engine */

/* who a person of the Quarter is, for the talk */
export const roleOf = w => { if (!w) return null; const st = w.staff; if (!st) return 'hero'; if (st.fam) return st.fam;
  if (st.id === 's_steward') return 'steward'; if (st.id === 's_cook' || st.hh === 'cook') return 'cook'; if (st.id === 's_smith' || st.hh === 'apprentice') return 'smith';
  if (st.id === 's_garden' || st.hh === 'gardener') return 'gardener'; if (st.id === 's_ward1' || st.id === 's_ward2') return 'guard'; if (st.hh === 'groom') return 'groom'; if (st.mason) return 'mason';
  return 'house'; };

const SAY = {
  alastair: ['The hall looks well. Better than I left it.', 'Brann keeps the books straighter than I ever did.', 'I taught that boy to hold a sword. Now look at him.', 'Forty years of contracts, and I still miss the road.',
    'Quiet morning. I\'ll take it.', 'My knees know the rain before the sky does.', 'Osric, is that wine or ink in that jug?', 'A good guild is its people. The rest is stone.',
    'I swore I\'d retire to a garden. Jasmine planted it for me.', 'Dawnwarden wants oiling. So do I.', 'They grow up quick, the young ones. Heroes and daughters both.', 'The great hall has its roof again. I never thought I\'d see it.',
    'I remember when this floor was mud and nettles.', 'Old masters should sit still and say little. I\'m trying.', 'Someone tell the smith his anvil is louder than my old war horn.', 'That training dummy has had a hard life.',
    'Never trust a quiet road. Or a quiet toddler.', 'The lads at the gate stand straighter when I pass. Good.', 'I left this guild a cellar and a debt. Look at it now.', 'A raid? Let them come. I\'ve had my breakfast.', 'Osric counts coins the way I counted wolves: twice, to be sure.', 'Brann asked my counsel today. I gave him a cup of wine instead.', 'Good bread. Nell should be knighted.', 'Mind the lanes, Jovane. Slowly.'],
  jasmine: ['Jovane, not in the pond!', 'Slowly, love. Your feet are faster than you are.', 'The roses have come back lovely this year.', 'She has had three breakfasts and asked for a fourth.',
    'Alastair, your boots are in the hall again.', 'Sunshine at last. Out we go.', 'I swear she knows every name in the Quarter.', 'Gentle hands with the dog, sweetheart.',
    'A cup of something warm would mend the day.', 'She calls the smith the fire man. He doesn\'t mind.', 'This house is far too grand for three of us. I love it.', 'Bed soon, little one. Yes, soon.',
    'Hesta, you needn\'t stand so close. We\'re only picking daisies.', 'Fennimore, have you seen the other shoe?', 'She waved at the gate wardens again. They waved back.', 'I married a soldier. I didn\'t marry his sword.', 'Look at the light on the wall. Lovely.', 'Who taught her that word? Was it a porter?', 'The orchard smells of apples already.', 'Keep your shoes on, Jovane. Both of them.'],
  jovane: ['Doggy!', 'Up! Up!', 'Mama, look!', 'What that?', 'Me do it!', 'Big sword!', 'Where Papa?', 'Hen! Hen!', 'Splash!', 'More bread?', 'Not tired!', 'Horsey!', 'Again!', 'Shiny!', 'Mine!', 'Boom!', 'Hello!', 'Look, flower!', 'I runned!', 'Fire man!', 'Bye-bye!', 'Uh oh.'],
  door: ['All quiet at the door.', 'Nobody in but the family, and Fennimore with the tea.', 'The little one waved at me again.', 'Long watch, but a pleasant one.', 'Mind the step, sir.', 'Good day to you. The family is out.'],
  ward: ['Close enough to reach her, far enough to let her play.', 'Eyes on the little one. Always.', 'She runs faster than most recruits.', 'That pond worries me more than raiders.', 'A sword at my side and daisies in my hand.'],
  butler: ['The master\'s tea, and the mistress\'s, and the young lady\'s milk.', 'Polished the stand twice. The sword never notices.', 'Fresh linen on the great bed.', 'If you would wipe your boots, sir.', 'The young lady has hidden a spoon again.', 'Supper laid, and the fire banked.']};

/* [opener, reply] between them and the Quarter, by who speaks and who answers */
const EX = {
  'alastair>steward': [['Osric, how stand the coffers?', 'Standing, master. Leaning a little.'], ['What would you build next, if it were your gold?', 'A roof that never leaks. A dream, I know.'], ['You look tired, old friend.', 'I look like the ledger. It\'s catching.'],
    ['Any trouble on the roads this week?', 'Nothing the Company can\'t walk through.'], ['Brann asks your counsel more than mine.', 'He asks mine. He listens to yours.'], ['Another letter from Greywater?', 'Another bill from Greywater.'],
    ['Pour me one, and write that I paid for it.', 'Already written, master. Twice.'], ['Do you remember the first winter here?', 'I remember the snow in the soup.']],
  'steward>alastair': [['The hall wants a new roof on the archive, master.', 'Then it shall have one. Just not today.'], ['Your sword is in my way again.', 'It\'s been in worse places than your way, Osric.'], ['Will you sit in on the accounts?', 'Only if there is wine in the accounts.'], ['The young ones ask about the old days.', 'Tell them it rained, and we won.']],
  'hero>alastair': [['Any advice for the road, master?', 'Eat when you can. Sleep when you can. Duck when you must.'], ['How did you ever lift that sword?', 'Badly, the first year.'], ['Is it true you fought a wyvern?', 'It fought me. I won on points.'],
    ['Will you come with us next time?', 'When the hall needs me, I\'ll be at the gate.'], ['Brann says you taught him everything.', 'Brann flatters. I taught him to listen.'], ['Do you miss leading the guild?', 'Some mornings. Then I hear the ledgers.'],
    ['Good morning, master.', 'It is. Make the most of it.'], ['Will you show me that guard again?', 'Feet first. Then the blade. Then me.']],
  'alastair>hero': [['You favour your left. Stop it.', 'Yes, master. Sorry, master.'], ['Back in one piece, I see.', 'Most of it, master.'], ['Sit, eat. The road will wait.', 'It never does, master.'], ['That was well fought, I heard.', 'You heard right, for once.'],
    ['Rest that shoulder before you ruin it.', 'I will. Probably.'], ['Have you written to your mother?', 'Not since the last dungeon.']],
  'brann>alastair': [['Master. Your seat is warm, if you want it.', 'It\'s yours now, lad. Keep it warm for me.'], ['I could use your eye on the squads.', 'You have a good eye of your own. Use both.'], ['Did you ever doubt yourself, leading the guild?', 'Every morning. Then I had breakfast.'],
    ['The raid last month. Was I right to hold the gate?', 'You were. And you\'ll doubt it anyway.'], ['Jovane asked me to be her horse.', 'She asks everyone. You should be honoured.']],
  'alastair>brann': [['You carry it well, Guild Master.', 'I carry it because you taught me how.'], ['Don\'t let them call you master. It goes to the knees.', 'Too late, master.'], ['You\'ve grown into the chair, lad.', 'It still creaks when I sit.'], ['Sleep tonight. That\'s an order from an old man.', 'Is it still an order if I\'m in charge?']],
  'jasmine>alastair': [['Your daughter has been teaching the cook to bark.', 'She gets it from you.'], ['Come and walk with us. Your knees will forgive you.', 'My knees never forgive. Lead on.'], ['You\'re smiling at nothing again.', 'I\'m smiling at everything.'], ['Supper in the hall or by our own fire?', 'Our fire. The hall is too loud for an old man.']],
  'alastair>jasmine': [['Where\'s our little storm?', 'With the hens. The hens are losing.'], ['You look tired, love.', 'Your daughter has been up since before the birds.'], ['Shall I take her for a while?', 'Please. Mind your sword round her.']],
  'jasmine>any': [['Good morning to you! Has she been bothering you?', 'Never, my lady. She\'s the best part of the day.'], ['Thank you for minding her a moment.', 'A pleasure. She told me about every hen.'], ['Is that bread I smell?', 'Fresh from the oven, my lady.'],
    ['How is your back today?', 'Better for asking, my lady.'], ['The garden looks wonderful.', 'Thank you. Your daughter helped. Sort of.'], ['Is the Company home yet?', 'Not yet, my lady. Soon, the Steward says.']],
  'any>jasmine': [['Good day, my lady.', 'Good day to you. Lovely weather for once.'], ['She\'s grown since spring.', 'She grows every time I blink.'], ['May I give her an apple?', 'Of course. Cut small, mind.'], ['You\'ve your hands full today.', 'Every day. I wouldn\'t change it.']],
  'jovane>any': [['What you doing?', 'Working, little one. Want to watch?'], ['Hello!', 'Hello yourself, small one!'], ['Me help!', 'All right. Hold this. Gently.'], ['Why?', 'Because it needs doing.'], ['Look! Stick!', 'That is a very good stick.'],
    ['You funny!', 'And you are very funny too.'], ['What that?', 'That\'s a bucket. For water.'], ['Up!', 'Up you go! Oof. Heavy!'], ['Doggy?', 'He went that way. Gently with him.'], ['Bye-bye!', 'Bye-bye, little one!']],
  'jovane>cook': [['Bread?', 'A crust, just one. Don\'t tell your mother.'], ['Hot?', 'Very hot. Stand back, love.'], ['Smell yummy!', 'That\'s the stew. You can have some later.']],
  'jovane>smith': [['Fire man!', 'That\'s me. Stand back from the sparks.'], ['Bang bang!', 'That\'s right. Bang bang. Now stand back.'], ['Big hammer!', 'Too big for you just yet.']],
  'jovane>gardener': [['Flower!', 'Just one, then. Not the roses.'], ['Worm!', 'Put him back, he\'s working too.'], ['Dig?', 'Here, dig this little hole.']],
  'jovane>guard': [['Sword?', 'Not today. Maybe when you\'re bigger.'], ['You big!', 'And you are fierce. Very fierce.'], ['Bad man?', 'No bad men here. I keep them out.']],
  'jovane>hero': [['You go fight?', 'Soon, little one. And come back.'], ['Story!', 'Once there was a dragon... later. I promise.'], ['Papa sword bigger!', 'It is. Much bigger.'], ['Carry me!', 'One lap of the square. Hold on!']],
  'jovane>alastair': [['Papa! Up!', 'Up you come, little storm.'], ['Papa big sword!', 'Not for little hands, my love.'], ['Play horsey?', 'Old horses need sitting down first.']],
  'jovane>jasmine': [['Mama, look!', 'I see it, sweetheart. Lovely.'], ['Mama, more!', 'Later, love. After supper.'], ['Not tired!', 'Of course not. Yawn and all.']],
  'any>jovane': [['Hello, little one!', 'Hello!'], ['Where are you off to?', 'There!'], ['Is that a flower for me?', 'No. Mine!'], ['Careful now!', 'Me careful!'], ['Did you see the hens?', 'Hen! Hen!'],
    ['Have you been good today?', 'Yes!'], ['Peekaboo!', 'Again!'], ['Who\'s that running about?', 'Me!'], ['Shall I chase you?', 'No! Yes!'], ['Want to see the horses?', 'Horsey!']],
  'door>any': [['The family is not to be disturbed, friend.', 'Understood, sergeant.'], ['Wipe your boots if you are bringing that in.', 'Only the post, sergeant.']],
  'ward>jasmine': [['She\'s heading for the pond again, my lady.', 'Of course she is. Thank you, Hesta.'], ['Shall I carry her for a while?', 'She\'ll only climb down again.']],
  'butler>alastair': [['Your tea, sir. With a little something in it.', 'You know me too well, Fennimore.'], ['The stand is ready for the sword tonight, sir.', 'Good man. It sleeps better there than I do.']]};

const pickOf = (L, r) => L[Math.floor(r()*L.length) % L.length];
/* a line of their own: the family, their guards or their man */
export function famSay(role, r){ const L = SAY[role]; return L ? pickOf(L, r) : null; }
/* an exchange between who speaks and who answers: [text, reply], or null. o.brann: the one answering (or speaking) is Brann */
export function famExchange(from, to, r){ const keys = [`${from}>${to}`, from === 'jovane' ? 'jovane>any' : null, to === 'jovane' ? 'any>jovane' : null, from === 'jasmine' && to !== 'alastair' ? 'jasmine>any' : null, to === 'jasmine' && from !== 'alastair' ? 'any>jasmine' : null, from === 'door' ? 'door>any' : null].filter(k => k && EX[k]);
  if (!keys.length) return null; const L = EX[keys[0]]; return pickOf(L, r); }
/* how many lines there are, by kind (the reports' counts; the lines kept private) */
export function famTalkCounts(){ let say = 0, ex = 0; for (const k of Object.values(HIDE)) for (const L of Object.values(k)) say += L.length; for (const L of Object.values(SAY)) say += L.length; for (const L of Object.values(EX)) ex += L.length; return {say, ex, kinds: Object.keys(SAY).length + Object.keys(EX).length}; }
/* raiders at the hall: hurrying into the house as the alarm sounds, and out again at the all clear (view/hallmap.js famTick) */
const HIDE = {
  in: {jasmine: ['Come, little one. Inside with Mama, quick as a mouse.', 'Hold my hand. We\'re going to play at hiding.', 'Shoes on, love. We\'ll be cosy in the house.'],
    jovane: ['Hide and seek?', 'Me hide!', 'Why noisy?', 'Mama carry!'],
    guard: ['Inside, mistress. I have the door.', 'Bar it behind you. Nobody gets past us.', 'Stay from the windows. We\'ll hold here.']},
  out: {jasmine: ['There. All quiet again. Out we go.', 'It\'s over, sweetheart. Let\'s find Papa.', 'Well hidden, little one. You won.'],
    jovane: ['Me win!', 'Again?', 'Out! Out!', 'Found Papa!'],
    guard: ['All clear, mistress.', 'The hall held. You can come out.', 'Quiet again. I\'ll walk you to the square.']}};
export function hideLines(kind, r){ const H = HIDE[kind]; if (!H) return null; const p = L => L[Math.floor(r()*L.length) % L.length]; return {jasmine: p(H.jasmine), jovane: p(H.jovane), guard: p(H.guard)}; }
export const FAM_TALK = {SAY, EX, HIDE};
