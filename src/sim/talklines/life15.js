/* The travelling players (iq-m5-464; the lines private): what they call out from the boards (PLAY_SAY, view/players.js),
   what the people in front say back, and what is said of it all for a day after. {foe} is what the guild met, {a} {b} {c}
   the heroes they are playing. The library's own form below, sim/talklines/life1.js. */
export const PLAY_SAY = {
  call: ['Come in close! Closer! Not you with the onions.', 'All true! Most of it! Come and see!', 'It has a beast in it! It has two men in the beast!', 'Leave the washing up! It will wait! It always waits!', 'Seen in nine towns! Asked back to one!', 'Tall ones at the back, if you have any manners!'],
  peep: ['There are people out there.', 'Not yet. Not yet. Is it yet?', 'More than last time. Last time was a dog.', 'They have brought children.', 'Somebody in the front looks clever.'],
  early: ['You did not see that.', 'That was not the beast.', 'Forget that. That is for later.', 'It gets nervous.'],
  wig: ['It is my turn for the hair!', 'You were the hero in the last place!', 'You said tonight I could wear it!', 'It itches, and I want it!', 'I have the shoulders for it!'],
  wig2: ['You have not got the forehead!', 'You sneezed in it!', 'You do the voice wrong!', 'You left it in the soup!', 'It has never liked you!'],
  beast1: ['Hear how the brave «G» met {foe}! It was much bigger than this.', '{foe}! The very name! Children, hold on to somebody!', 'We have made the teeth smaller, for the children. {foe}!', 'Some say {foe} was as long as a street. Ours is as long as two cousins.', 'Who here has seen {foe}? Good. Then it was just like this.'],
  raid1: ['Hear how the «G» rode by night on {foe}! Pretend it is night.', 'The gate of {foe} was forty feet high. We have a curtain.', 'Hear of the ride on {foe}! The horses are ill, so we shall gallop ourselves.', '{foe} slept sound that night. Snore, somebody. Thank you.', 'Five walls had {foe}! Kindly think of the other four.'],
  held1: ['They came for the «G»! {foe}, a hundred of them! We have two.', 'It was a night like this one when {foe} came to the gate!', 'Here stood the «G», and there came {foe}, in very bad boots!', 'Bolt the doors! {foe} is coming! No, leave that one. We need it.', '{foe} came over the hill with torches! We are not allowed torches.'],
  deep1: ['Down they went into {foe}, down and down! Mind the step.', '{foe}! Nobody had come out of it! We asked. Nobody.', 'No lamp burned in {foe}! We have left these lit so you can see how dark it was.', 'This is the way into {foe}. It is also the way to the wagon.', 'They say {foe} goes down for ever. We have four paces.'],
  start1: ['Hear how the «G» began, with a roof that was mostly sky!', 'There was a hall with nobody in it. Then there was somebody!', 'Before the «G» there was a door, and no house to go with it!', 'It began with a few friends and one good pot!', 'This very hall was rubble then. Do not look round, you will spoil it.'],
  swear: ['Every word is true. I had it from a man who had it from a cook.', 'Some of you were there. Kindly keep it to yourselves.', 'We have only changed what was dull.', 'Any likeness is the best we could do with wool.', 'It was told us in an inn by somebody lying down.'],
  iam: ['I am {a}! I have never once been afraid! Look at this chin!', 'I am {a}, and I shall now say something wise. Hm.', 'Behold {a}! Taller in the telling!', '{a} is my name, and this is exactly how I stand!', 'I am {a}! I got up very early to be this brave!', 'And I am {a}. I carry everything.'],
  road: ['Three weeks we have walked!', 'How far now? The same as before!', 'I know the way! It is this way! It is that way!', 'My boots have gone home without me!', 'Who packed the map? Who packed the bread? Who packed anything?'],
  tree: ['Have we not passed this tree?', 'That tree is following us.', 'Good evening, tree. Again.', 'It was on the other side last time.', 'Nobody look at it. It likes that.'],
  hush: ['Hush! Something breathes!', 'What was that? Was it you?', 'I smell it. Or it is the wig.', 'It has very warm breath, for the wind.', 'Stop that knocking. Those are my knees. Carry on.'],
  roar: ['RAAAR! Mind my foot. RAAAR!', 'RAAAAAR!', 'RAAR! Who disturbs my supper?', 'GRRR! And furthermore, GRRR!'],
  villain: ['Ha! And ha! And also ha!', 'We are very wicked! Look at our hats!', 'Nobody shall stop us! Is anybody going to stop us?', 'Bring me my supper, and then bring me theirs!', 'I was wicked before breakfast, and I have kept it up!'],
  dare: ['Stand and be stabbed!', 'Come no closer! No, a little closer. There.', 'You have eaten your last cow!', 'I have a sword, and I know which end!', 'We are not lost! We came here on purpose!'],
  afraid: ['I left something at home.', 'Could we come back tomorrow?', 'Let us talk it over. Slowly. From there.', 'I have a knee. It is a bad knee.', 'You go first. I shall tell them how brave you were.'],
  yelp: ['It is behind me, is it not!', 'You might have SAID!', 'Oh no. Oh no. Oh dear, no.', 'It is on my foot! It is ON my FOOT!', 'Nobody move! Everybody run!'],
  blow: ['Take that! And what is left of that!', 'For the «G»! For breakfast!', 'Ow. Its head is wood.', 'That was for the horse!', 'Did it work? Hit it again in case!'],
  die: ['Farewell! Tell my mother! Tell my other mother!', 'I am slain! No, wait. Yes. Slain.', 'It grows dark! Who is holding the lamp?', 'Who will feed the geese?', 'Oh! Ah! Mind the cloth. Oh!'],
  sorry: ['I am so sorry about this.', 'It was all there was in the kitchen!', 'Hold still. No? Very well.', 'I was told there would be a sword!', 'It is heavier than it looks, this!'],
  last: ['Is it this side I fall on?', 'Raar. Oh, I am old. Raar.', 'I only wanted a cuddle. RAAR.', 'Your knee is in my ear.', 'Let the back legs go first. They are tired.'],
  lastv: ['And I had such plans for this hat!', 'Beaten! By that!', 'Tell them it was a bigger one!', 'I shall come back as my own brother!', 'Nobody told me there were more of you!'],
  beast2: ['And {foe} never troubled anybody again, except the two inside it!', 'So fell {foe}! Somebody help them out.', 'And where {foe} lay, there is good grass now, and a smell!', 'And they all went home, and so did the front half!', 'That was the end of {foe}! Until tomorrow, at the next town!'],
  raid2: ['And home they rode, and nobody had brought a bag!', 'So {foe} learned to shut a gate!', 'And they came back singing, and not one of them could sing!', 'And {foe} woke up, and counted the spoons, and wept!', 'And the horses said nothing of it to anybody!'],
  held2: ['And the hall stood! And they swept it after!', 'So {foe} went home and said nothing about it!', 'And in the morning there was porridge, and everybody was there to eat it!', 'And {foe} ran, and a boot stayed behind! This is not that boot.', 'And nobody has knocked so loud at that gate since!'],
  deep2: ['And out they came into the light, and it was raining!', 'And that was {foe}, and it wants a good clean!', 'And they shut the door of {foe} after them, as anybody should!', 'And they came up with their hair white! It was flour. It is always flour.', 'And what they found down there they have still not told us!'],
  start2: ['And they mended the roof! Most of it!', 'And look at it now! Look at it! We had to pay to get in!', 'And more came, and then more, and somebody had to cook for them!', 'And the door has a house now! And the house has you in it!', 'And the good pot is in there still! We have asked. We may not see it.'],
  hat: ['Kindness, or a button. We have need of buttons.', 'No coin from this house. A crust. A clap. An old hat.', 'Did you laugh? You did. I saw your teeth.', 'We take supper, blankets and large praise.', 'If you liked it, we are five. If not, we were never here.'],
  behind: ['Behind you!', 'Behind you! BEHIND you!', 'Turn round!', 'No, the other way!', 'Look! Look!'],
  bill: ['Are you one of them? Say something. I need the voice.', 'What do you eat of a morning? I like to get it right.', 'Is there anybody here with a big laugh? Sit them in front.', 'We need the loan of a ladle. It may come back bent.', 'Do you know the tall one? How does the tall one stand?'],
  mine: ['I do not stand like that.', 'Do I sound like that?', 'I never said that. I wish I had.', 'That is my good side, at least.', 'My hair has never done that.'],
  after: ['It was not like that at all.', 'It was a bit like that.', 'I liked the legs. The back legs.', 'I shall be hearing that voice in my sleep.', 'They got the smell right.', 'I forgot I was there, for a moment.'],
};
export default `
# now.playme play.seen @hall h.h any
Do I really walk like that? / Like what? / You know like what. / ... / Only on stairs.
The one who did you had the hands right. / What about my hands? / That. That's it. That's the hands.
You didn't laugh. / I laughed. / When? / Inwardly. At the ladle.
They made me the frightened one. / You were frightened. / Everybody was frightened. They gave it to me.
I counted. We passed that tree four times. / Five. / You counted too? / It was a good tree.
That isn't how it ended. / No. / Should we tell them? / I liked theirs better.
Who told them about the soup? / What soup? / It was in there. The bit with the hat. Somebody's been talking. / ... / It was funny, though.
It went quicker on the boards. / Fewer blisters. / They left out the waiting. All that waiting. / Nobody'd stand in a yard to watch us wait.
Were you all right, watching it? / The falling down part. I looked at my boots. / So did I. / And then the ladle. / And then the ladle.
I've still got a straw off that wig. / Are you keeping it? / Might be mine by rights.
# now.playfolk play.seen @hall f.h any
Is it true, what they did last night? / Some of it. / Which some? / The part where we came home.
So which were you? / The one with the yellow wool. / I'd never have known. / Thank you.
My little one wants a wooden sword now. / Give it a ladle. / That's what it asked for second.
They asked me for a ladle. I gave them a ladle. / And? / It's got a dent in it with a face.
I've washed your shirts two years and I never knew you talked like that. / I don't talk like that. / You did just then.
# now.play play.seen @hall any
The back legs are married to the drum. / Who said? / The back legs.
I'd be the front half. / You'd be the back half. / Why? / You like to follow and complain.
They sleep under the wagon. All five. / In this cold? / They said the beast is very warm.
Did you see what they cook in? / Don't. / It was the helm. The king's helm. / I said don't.
One of them asked me to say something, and then said it back to me. / Was it like? / I didn't care for it.
Where do they go after? / Wherever's next. They don't choose. The horse has opinions.
# now.players play.here @hall any
There's a wagon in. / Traders? / It's got a face painted on it. / Players, then. / Hide the ladles.
Have you seen what they've got under that sheet? / I lifted the corner. / And? / It's got eyelashes.
They'll want to know things. / What things? / How you stand. / How do I stand? / ... / Don't tell them.
Are they any good? / They're loud. / That's not what I asked. / It's what there is.
I saw some once that did a flood. / How do you do a flood? / Two people and a blue sheet. I was in tears.
Osric's giving them supper. / Both halves of the beast? / They get a plate each. He asked.
Which one of us do you think they'll do? / You. / Why me? / You're easy to do.
`;
