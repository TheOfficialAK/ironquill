/* What is said of a turn done on the way (sim/onway.js, played by view/onwayview.js): start as it is taken up, way as they
   walk with it, end as it is handed over. Who speaks: g gives it, r is waiting for it, p walks along; a the hero who carries
   it or walks nearest, b, c others of the Company; or a founder by name, when they are there. {to} {at} {from} {town} {p} {r}
   {g} as sim/onway.js onWayFill has them, {a} the hero's name. Private: counts only in reports. */
export const ONWAY_TALK = {
  letter: {
    start: [
      'g: Wait! Wait. Are you going by {to}? / a: Past the door of it. / g: Then you\'re faster than the carter. He stops to talk to his horses. / a: Who is it for? / g: {r}. It says so on the front, I had it written properly.',
      'g: You there, with the packs! This is for {r}, {at}. / a: Anything we should say with it? / g: Say I\'m well. No. Say I\'m not dead, and the letter does the rest.',
      'g: It\'s sealed, so you needn\'t read it. / a: We wouldn\'t. / g: You could, though. If it got wet. You\'d tell {r} the middle part. / a: We\'ll keep it dry.',
      'g: Eleven years I\'ve owed {r} this letter. / a: What changed? / g: I found the ink. / a: ... / g: And I got old. Go on, before I ask for it back.'],
    way: [
      'b: It\'s a thick one. / a: It is. / b: Nobody writes that much to say they\'re well. / a: Put your hand down.',
      'b: Would you want to know, if it was bad news? / a: Yes. / b: On your own step, though, from people you\'d never seen? / a: Better than from the carter. He\'d tell the horses first.',
      'b: Who would you write to? / a: Nobody who\'d believe it was me. / b: That\'s not an answer. / a: My old teacher, then. To say about the river.',
      'Odrin: The hand is a hired one. Look at those capitals. / a: You\'re not to look at it at all. / Odrin: The outside of a letter is public. It is the whole point of an outside.'],
    end: [
      'a: {r}? This is for you. / r: From {g}? That\'s {g}\'s thumb in the wax, look, always too soon. / a: Will you read it now? / r: When you\'ve gone. I\'ll make a face, and I don\'t know which yet.',
      'r: Is somebody dead? / a: Not that we were told. / r: Then why four pages? / a: You\'d have to ask {g}. / r: Four pages. I\'ll need my chair.',
      'r: You\'ve walked that all the way? / a: We were passing. / r: Nobody passes here. Sit a moment. / a: We can\'t stop. / r: Then take the thanks walking. Thank you!',
      'a: From {g}. Sealed, dry and not read. / r: You sound proud of that. / a: It was a long road and it\'s a thick letter.']},
  answer: {
    start: [
      'g: You\'re the ones who brought the letter! I\'ve had this ready for days. / a: For {r}? / g: Who else. It\'s one page. {r} will count them. / a: Is one good or bad? / g: It\'s all I had to say. It\'s yes.',
      'g: I was going to give it to the carter, and then I saw your shields. / a: We\'re going back that way. / g: I know. I asked at the inn. Every day, if you must have it.'],
    way: [
      'b: So we\'re the carter now. / a: Two letters. Hardly a trade. / b: That\'s how he started, I expect.',
      'b: One page back for four. / a: Some people talk and some people answer. / b: Which are you? / a: ... / b: I see.'],
    end: [
      'r: That\'s from {g}. That\'s an answer. / a: One page, we were to say. / r: One\'s plenty! One\'s... would you hold this gate for me? My knees have gone. / a: Take your time.',
      'r: I told everybody I didn\'t expect one. / a: And did you? / r: I swept the step every morning. What do you think?']},
  seed: {
    start: [
      'g: It\'s good seed. It\'s next year\'s, truth be told, but {r} lost the lot to damp. / a: So what will you sow? / g: Less. / a: We\'ll see it gets there. / g: Off the ground, mind. Mice can smell a kindness.',
      'g: Mind the seam, I sewed it by candle. / a: It\'ll hold. / g: If it doesn\'t, walk in a straight line and {r} can come and harvest you.'],
    way: [
      'b: Swap? / a: I\'m all right. / b: You\'ve been leaning left since the milestone. / a: The road leans. / b: Give it here at the next stile.',
      'b: How many loaves is that? / a: None, if you eat it. / b: And if you don\'t? / a: Ask at harvest. More than we could carry.',
      'Brynja: My gran kept seed under her bed. / a: From mice? / Brynja: From my uncles.'],
    end: [
      'r: Is that the whole sack? {g} can\'t spare a whole sack. / a: That\'s what we were given. / r: Then I know what they\'ll be eating in spring. / a: What? / r: Mine. Put it down there, out of the wet.',
      'a: Seed corn, from {g}. / r: I\'d ploughed for it. Everybody said I was a fool to plough with nothing to put in. / a: And were you? / r: Until just now.']},
  flour: {
    start: [
      'g: It\'s for {r}, {at}. Paid for in eggs, so don\'t let them pay you again. / a: They\'ll try? / g: They\'ll try eggs. / a: And you\'re tired of eggs. / g: I dream about them.',
      'g: Can one of you manage a sack? / a: One of us can. / g: The mule went lame, and I said today. When I say today I like it to be today.'],
    way: [
      'b: You\'ve gone white down one side. / a: Which side? / b: The one I\'d ask you to walk on, if we meet anybody.',
      'b: If it rains we\'re carrying glue. / a: Then don\'t look at the sky like that. / b: I\'m only looking. / a: It takes it as asking.'],
    end: [
      'r: You\'re not the miller. / a: The mule\'s lame. / r: It\'s been lame every third week since I married. Here, let me take that. / a: It\'s paid for, we were told. / r: Were you told to refuse an egg?',
      'a: Flour. Dry, most of it. / r: Most? / a: The rest is on me. / r: So it is! Stand still, I\'ve a brush. No? Well, bake yourself, then.']},
  bees: {
    start: [
      'g: They\'re asleep, near enough. Walk as if you were too. / a: And if they wake? / g: Tell them where they\'re going. / a: Out loud? / g: Quietly. They don\'t like to be moved without being told.',
      'g: Hold it from under. Not by the band. / a: What happens if I hold it by the band? / g: You find out how fast you are. {r}\'s waiting, you can\'t miss the clover.'],
    way: [
      'b: Is it humming louder? / a: No. / b: Is it humming? / a: It\'s bees. / b: I\'ll walk over here.',
      'b: Have you told them where we\'re going? / a: I have. / b: And? / a: They\'d like you to stop asking.',
      'c: One\'s out. / a: Where? / c: On your collar. / a: ... / c: It\'s only looking. It\'s gone round the back.'],
    end: [
      'r: Set them down facing the morning. / a: Which way is that? / r: Where I\'m standing. Gently... there. Did you talk to them? / a: The whole way. / r: I can tell. They\'re bored.',
      'a: Where do you want them? / r: Were you stung? / a: Once. / r: Then they\'ll settle. When nobody\'s stung, that means they\'re planning.']},
  elder: {
    start: [
      'g: He will go today, and he won\'t have me with him. / p: You walk too slow. / g: I walk slow because I\'m holding your arm! / a: We\'re going by {to}. / p: There. They\'re going by {to}. I\'ll hold theirs.',
      'g: Would you see {p} as far as {to}? / p: I know the way. / g: You knew it last time. / p: I arrived. / g: Two days late, with somebody else\'s dog. / a: We\'ll walk with him.'],
    way: [
      'p: That was all wood, once. / a: The whole hill? / p: I cut that side. My brother cut the other, and we met at the top. / a: And then? / p: We were cold. We\'d sold all the wood.',
      'p: You\'re walking slow for me. / a: It\'s a pleasant road. / p: It\'s a dull road. I\'ve walked it sixty years. But you lie kindly.',
      'p: What do they call you? / a: {a}. / p: I had a cow called that. / a: A good one? / p: She got out a lot.'],
    end: [
      'r: You\'ve brought him! He said after the hay. / p: It is after the hay. / r: It\'s after last year\'s hay. / a: He set the pace, coming here. / p: I did. I had to wait for them.',
      'p: This is my gate. I hung it. / r: It sticks. / p: It never stuck when I was here to be polite to it. / a: Will you manage from here? / p: From here I could do it dead. Go on. Good road to you.']},
  dog: {
    start: [
      'g: She\'s a good dog. It\'s only that there are nine of them and one of me. / a: Does she follow? / g: She follows sausages. / a: We\'ve bread. / g: She\'s not proud.',
      'g: Take her to {r}. Don\'t let her tell you she hasn\'t eaten. / a: Has she? / g: Twice. Once was mine.'],
    way: [
      'b: What are we calling her? / a: Nothing. She\'s {r}\'s dog. / b: I\'ve been calling her Bishop. / a: Since when? / b: Since she sat down and waited to be served.',
      'b: She\'s brought you a stick. / a: That\'s a fence rail. / b: She thinks well of you.',
      'b: We could keep a dog. / a: In a dungeon? / b: I kept you in a dungeon. / a: I can climb a ladder.'],
    end: [
      'r: Is that her? She\'s bigger than I was told. / a: She was smaller this morning. / r: Does she guard? / a: She guarded our lunch. / r: From whom? / a: From us, as it turned out.',
      'r: Come here, then. Oh, she comes! / a: She\'s been here before? / r: Never. She just knows a soft one. / a: Look after each other.']},
  hens: {
    start: [
      'g: Four hens in the coop, and there\'ll be four when you get there. / a: Do they mind being carried? / g: They mind everything. Keep them level. / b: We\'ve fought worse. / g: Have you? Mind the speckled one.',
      'g: Don\'t swing it. / a: I won\'t. / g: And don\'t put your ear to it, whatever you hear. / a: What would I hear? / g: Opinions.'],
    way: [
      'b: One, two, three. / a: The fourth\'s behind them. / b: I can\'t see her. / a: Put your finger in, then. / b: ... Four.',
      'b: She\'s looking at me. / a: She\'s looking at your buttons. / b: Turn round, would you? / a: Then she\'d be looking at the road, and she\'s seen that.',
      'c: If we meet anybody from the guild. / a: Yes? / c: It\'s a prisoner. / a: It\'s clucking. / c: A stubborn prisoner. Walk taller.'],
    end: [
      'r: Four! The last lot came with a carter, and two of them came. / a: What happened? / r: He said foxes. He had feathers on his spoon. / a: These have only had my back to look at. / r: And that\'s an egg in there. You\'ve been good company.',
      'a: Set them down here? / r: Gently. Open the little door and stand back. / b: How far back? / r: Further than that. / b: She\'s only a... ow. / r: That\'s the speckled one.']},
  cradle: {
    start: [
      'p: Is it too much to ask? I can carry him or I can carry the cradle. / a: Give us the pole. He can stay where he is. / p: He\'s only just gone off. / b: Then nobody sneezes. / a: Nobody was going to sneeze.',
      'p: The wheel broke, and it\'s a long way on one arm. / a: Where\'s home? / p: {to}. / a: We\'ll take an end each. What\'s his name? / p: We\'re still arguing about it.'],
    way: [
      'b: You\'re bouncing. / a: I\'m walking. / b: You\'re walking bouncily. Knees. / p: He likes it, he\'s smiling. / b: That\'s wind. / a: It\'s a smile.',
      'p: Have you done this before? / a: Carried people home? Often. / p: Like this? / a: They were heavier, and they swore more.',
      'b: He\'s got hold of the strap. / a: Leave him it. / b: It\'s a good strap. / a: It\'s his now. You were never going to win that.'],
    end: [
      'p: Here, by the door. Slowly. / a: Down on three. / b: On three, or after it? / a: ... He\'s asleep. Just put it down. / p: All that way, and he never knew you. I\'ll tell him.',
      'r: You\'re back! And who are all these? / p: They carried him. The whole road. / r: What, with swords on? / b: It\'s how we come. / r: Then he\'s had a better guard than the king\'s ever had.']},
  lad: {
    start: [
      'g: This is {p}. He\'s to start with {r}, {at}, and he\'s only been sick once. / p: Twice. / g: He\'s honest, too. / a: Nervous? / p: No. A bit. What if I drop something? / a: Then you\'ll know where the floor is.',
      'g: You\'ll do as they tell you till you\'re there. / p: Yes. / g: And after that you\'ll do as {r} tells you. / p: When do I do what I want? / g: When you\'re so good at it they\'re afraid to ask you.'],
    way: [
      'p: Is that sword heavy? / a: By evening. / p: Can I hold it? / a: You can hold my gloves. / p: ... They\'re warm. / a: That\'s most of the trade, keeping them warm.',
      'p: Were you ever new? / a: At everything. / p: What was the worst? / a: The second day. On the first they forgive you. / p: What about the third? / a: There\'s somebody newer.',
      'p: What does a master do if you\'re no good? / b: Teaches you. / p: And if you\'re still no good? / b: Teaches you louder.'],
    end: [
      'r: You\'re {p}. You\'re early. / p: They walk fast. / r: Can you sweep? / p: Yes. / r: Everybody says yes. Can you carry water without being told? / a: He asked us that much himself. / r: Did he. Come in, then.',
      'p: Do I say goodbye or do I just go in? / a: Say it on the step, and then don\'t look round. / p: Why not? / a: Because we\'ll be waving, and you\'ll be no use all morning. / r: Is that him? There\'s soup.']},
  horse: {
    start: [
      'g: He\'s sold, and I\'ve no wish to walk him there and shake on it. / a: You\'re fond of him. / g: Nine years. {r}\'s field is better. Go on, take him, before he looks at me.',
      'g: He\'ll walk by you all day. He won\'t be pulled. / a: And bridges? / g: He\'ll stop, and look, and then go. Let him look. It\'s only manners.'],
    way: [
      'b: He\'s got his nose in your pack. / a: I know. / b: He\'s got your bread. / a: I know. / b: You\'re not stopping him. / a: He\'s had a hard morning.',
      'b: Why don\'t you ride him? / a: He\'s sold. / b: He wouldn\'t tell. / a: I would.'],
    end: [
      'r: There he is. Let me see him walk. / a: He\'s been walking since morning. / r: So he has. Sound as a bell. What does he like? / a: Bread. / r: Whose? / a: Anybody\'s.',
      'a: {g} asks that you put him where he can see the road. / r: Did {g} say that? / a: No. / r: ... / a: But I would. / r: I\'ve just the corner for him.']},
  midwife: {
    start: [
      'p: Are you for {to}? Good. So am I, and I\'m in a hurry. / a: What\'s the hurry? / p: It\'s about so long, and it\'s coming whether I\'m there or not. / a: We\'ll keep up. / p: You\'ll try.',
      'p: They don\'t like me walking alone since the wolves. / a: Have you seen any? / p: One. I told it I was busy. You may come, if you don\'t dawdle.'],
    way: [
      'p: Come along, come along! / a: How many have you seen into the world? / p: Three hundred and four. / a: You count them? / p: I count shoes. They all come to my door for shoes.',
      'b: Is it frightening? / p: The first one was. / b: Because of the blood? / p: Because of the father. He fainted into the only clean water.',
      'p: You people fight things, don\'t you. / a: Now and then. / p: And do you ever wash your hands after? / a: ... / p: That\'s what I thought.'],
    end: [
      'r: She\'s been asking for you since dawn! / p: How far between? / r: Since breakfast. / p: Between the pains, bless you! Hot water, now. Not you, you\'ve done your walking.',
      'p: That\'s the house. Lamp in the window, see, in broad day. / a: Shall we wait? / p: Could be an hour, could be tomorrow. Listen as you go. Loud is good news.']},
  scholar: {
    start: [
      'p: One thousand and six. One thousand and seven. Would you mind if I walked with you? / a: Not at all. / p: Good. One thousand and... ah. / a: Eight? / p: You are very kind. It may be seven again.',
      'p: The guildhall says this road is nine miles. My feet say eleven. / a: Which do you believe? / p: My feet have no reason to please the mayor. May I come along, for a witness?'],
    way: [
      'p: This stone was a gatepost. See the hole? / a: Where\'s the gate? / p: Now that is the question. Where is the town it was the gate of?',
      'b: What\'s it for, all this counting? / p: So that somebody who has never been here can be right about it. / b: Is that worth it? / p: You\'ve used a map, I take it. / b: Not a good one. / p: Well, then.',
      'Odrin: You are counting in paces? / p: In paces. / Odrin: Yours or the standard one? / p: Mine. I am correcting for it. / Odrin: Uphill as well? / p: ... Oh, that\'s unkind.'],
    end: [
      'p: And... there. Eleven miles, and a bit for the pond. / a: What will you do with it? / p: Write to the guildhall. They\'ll be furious. / a: You look pleased. / p: I haven\'t had anybody furious since spring.',
      'p: I turn off here, I\'ve a church to measure. / a: What\'s wrong with it? / p: Nothing, from the front. Thank you. You take very even steps, did you know?']},
  child: {
    start: [
      'a: Are you by yourself? / p: No. I\'ve got a beetle. / a: Where do you live? / p: {town} way. I was following something. / a: What was it? / p: It was a bird, and then it was a different bird. / a: Come on. We\'re going there.',
      'p: I\'m not lost. / a: No? / p: Everybody else is. I haven\'t moved. / a: That\'s good sense. Shall we go and find them? / p: Do you have anything to eat?'],
    way: [
      'p: Is that your real hair? / a: Yes. / p: Is that your real sword? / a: Yes. / p: Have you got a real house? / a: ... A big one. With a lot of people in it. / p: Do you get lost?',
      'p: My beetle\'s called Bread. / a: Why Bread? / p: Because it\'s my favourite. / b: Bread\'s your favourite, or the beetle is? / p: Yes.',
      'p: What do monsters eat? / b: Travellers, mostly. / a: Porridge. They eat porridge. / p: Ugh. No wonder.'],
    end: [
      'r: {p}! Where have you been? / p: Here. You went away. / r: We\'ve had the whole village out! / a: He was sitting by the road. He\'d stayed where he was. / r: That\'s what I told him to do. He\'s never once listened before.',
      'p: They\'ve got real swords and they don\'t get lost, and that one said travellers. / r: Said what? / a: Porridge. We talked about porridge. / r: Thank you. Oh, come here, you. What\'s in your hand? / p: Bread.']},
  cook: {
    start: [
      'p: You look like people who\'ve been eating out of a bag. / a: It\'s a good bag. / p: I\'m for {to}, and this basket\'s too heavy. You could help. / a: Carry it? / p: Empty it.',
      'p: Going far? I\'m for {to}, there\'s a wedding and their cook has quit. / a: Why? / p: He met the bride\'s mother. Here, have a bun. I want friends before I get there.'],
    way: [
      'b: What\'s in this? / p: Guess. / b: Onion. / p: And? / b: More onion. / p: And something you\'ve never had, so I\'ll let you be happy.',
      'p: Who cooks for you lot? / a: We take turns. / p: And whose turn is the bad one? / b: ... / c: ... / a: We\'d rather not say. / p: You all looked at the same person.',
      'Brann: That\'s the best thing I\'ve eaten since the hall. / p: Who cooks at the hall? / Brann: I\'ll deny I said it.'],
    end: [
      'p: This is me. You\'ve been a pleasure to feed. / a: Good luck with the wedding. / p: Weddings are easy. Everybody cries, nobody tastes. Take the last two, go on.',
      'p: Down that lane, by the smoke. That\'s too much smoke. / a: Is that the kitchen? / p: It was. I\'d better run. Keep the cloth!']}};
