/* Callers at our hall (28 Dec): r.r another guild's visitors among themselves, h.r and s.r with ours, by what they came for
   (b.act), gwarm and gcold how their guild stands with ours; m the hands hired in, the masons and a trainer. The form:
   view/lifetalk.js. Private: never quoted */
export default `
# callers.pair @hall r.r any plain
Did you knock? / There's no door. It's a wall with a gap in it. / Did you knock on the gap?
Don't touch anything. / I'm not. / You're touching that. / I'm leaning on that.
Theirs is bigger than ours. / Ours is cosier. / Ours leaks. / Cosily.
How long do we have to stay? / Until it's polite to leave. / When's that? / I'll cough.
Stand up straight. / I am straight. / Then stand up straighter. We're guests.
What do we say if they offer us food? / Yes. / Before or after they offer?
Remember why we came? / Of course. / Tell me, then. / I thought you'd remember.
They've got a dog. / We could get a dog. / We can't even keep a cat. / The cat left on good terms.
I counted the windows. / Why? / You were talking. / And? / A lot of windows.
Do you think they talk about us after we go? / I would. / What would you say? / That we ate well.
Which way did we come in? / That way. / That's a hedge. / Then we came in very quietly.
# callers.met @hall h.r !gcold any plain
You found us all right, then? / We followed the smell of bread. / Everybody does.
Come far? / Up the road and round the hill. / Which hill? / All of them, it felt like.
Can I get you anything? / A chair. / And then? / Somebody else's chair for my feet.
First time here? / First time inside. / What do you think? / I've stopped wiping my hands on things.
You can sit down, you know. / If I sit I'll sleep. / We've had worse guests.
Is it quieter at yours? / There's a man who practises the horn. / Is he good? / He's determined.
Mind the step there. / Which step? / That one. Everyone meets it once.
Do you have a place you go to be alone? / The roof. You? / I'm not telling a guest that.
What's the best thing about your lot? / Nobody asks questions before breakfast. / I may move.
You keep looking up. / You've got good beams. / Nobody's ever said that. / Somebody should.
Stay for something to eat. / We shouldn't. / There's plenty. / We really shouldn't. What is it?
# callers.warm @hall h.r gwarm any plain
Back again! / You left the gate open. / For you, always.
I was hoping they'd send you. / They drew straws. / You lost? / I cheated.
Your usual seat's free. / I've a usual seat? / You've sat in it twice. It's yours.
How's everyone at yours? / Fatter. Happier. Louder. / So, well. / Very well.
You could just visit, you know. No reason needed. / Then who'd believe me at home?
# callers.cold @hall gcold x.r any
You're a long way from your own gate. / I can see it from here if I turn my back.
Stay where people can see you. / That's all right. I like being looked at.
Wipe your boots. / I have. / Wipe them again.
You've come on business? / I haven't come for the company. / That makes two of us.
Is somebody bringing you anything? / Nobody's offered. / No. They won't have.
I'll walk with you. / I know the way. / I'm sure you do. I'll walk with you.
# callers.osric @hall a.r.steward x.r !gcold any plain
You'll take a seat. / Is that an order? / It's a chair. Most people find it obvious.
Your master's well? / Well, and says so at length. / Then nothing's changed. Good.
Have you eaten? / On the road. / That isn't what I asked.
I'll write that down. / I only said good morning. / Then I'll write that down.
You're early. / Is that bad? / It's so rare that I've nothing ready to say about it.
# callers.gate @hall a.r.gate x.r any plain
Name? / You know my name. / I know it. The book doesn't.
Staying long? / Till somebody gets tired of us. / I'll look for you in an hour, then.
Anything to declare? / I'm hungry. / That's not for the gate. That's for the cook.
# callers.cook @hall a.r.cook x.r !gcold any plain
You're thin. / I'm not thin. / You're a guest. Guests are thin. Sit.
What do they feed you over there? / Turnips. / On purpose?
~That was the best thing I've eaten all month. / It was the end of the loaf. / I stand by it.
# callers.letter @hall b.act.letter x.r !gcold any plain
Is that for us? / It's for the Steward's own hand. / He's got two. Try the left.
What's in it? / I don't read them. / Never? / I hold them up to the light sometimes.
You came all this way with a letter? / And I didn't get it wet. Tell people that.
# callers.trophies @hall b.act.trophies x.r !gcold any plain
Go on, which one's your favourite? / The ugly one. / They're all ugly. / The ugliest, then.
~We've only a pair of antlers at ours. / Whose? / Nobody'll say.
~Does anyone dust them? / We take turns. / Who dusts the teeth? / Whoever loses.
# callers.wager @hall b.act.wager x.r !gcold any plain
What did you bet? / My good hat. / And if you win? / His good hat. / Do you need two hats? / I need his.
So who's right? / Me. / Does he know that? / He will when I get home.
# callers.recruit @hall b.act.recruit x.r !gcold any plain
You're asking after somebody? / An old friend. I only want to hear they're eating. / Everybody here's eating.
Shall I pass on a word? / Tell them the dog still looks for them. / I'm not saying that. They'll cry.
# callers.ball @hall b.act.ball x.r !gcold any plain
Do you dance? / I stand near dancing. / That's a kind of dancing.
~Is it true somebody fell in the punch last time? / He says he was pushed. / Was he? / By the punch.
What does one wear? / Something you can sit down in. / I'd not thought of sitting.
# callers.work @hall b.act.contract x.r !gcold any plain
Is it a big job? / Big enough to share. / That's what people say about the small ones.
How do you split things, at yours? / Evenly. / And really? / Loudly, and then evenly.
# hired.masons @hall m.m a.r.mason b.r.mason any plain
Pass me that. / This? / The other that. / You've got the other that. / So I have.
How's the back? / Still there. / That's the main thing.
What did she pack you? / Cheese. / You had cheese yesterday. / Same cheese.
My lad wants to learn it. / Stone? / He wants to learn dropping it.
Is that straight? / It's straight if you stand here. / Then we'll tell them to stand here.
You ever go back and look at one you built? / All the time. / And? / I see the one bad stone.
Who's paying for the ale tonight? / Whoever asked. / I was only wondering.
It'll be here when we're gone. / That's the idea. / It's a funny idea, when you think. / So don't. Pass me that.
# hired.watched @hall h.m b.r.mason any plain
How do you know where to hit it? / It tells you. / And if you don't listen? / Then you've two stones.
Can I help? / You can hold that. / For how long? / Until I say. / ...How long is that usually?
Are your hands always like that? / Since I was twelve. / Do they hurt? / Only when I'm not working.
It looks heavy. / It is heavy. / I meant, well done. / Oh. Ta.
Did you always want to do this? / I wanted to be a baker. / What happened? / I was no good at mornings.
You make it look easy. / Come at the end of the day and say that.
Is there a trick to it? / Lift with your legs, and be nice to the cook.
# hired.kitchen @hall s.m b.r.mason any plain
You'll want something hot. / I'll want two of something hot. / There's a lad who knows himself.
Mind the grass with those boots. / What grass? / Exactly.
Will it be noisy again tomorrow? / Not if you sleep late. / And if I don't? / Then yes.
# hired.trainer @hall h.m b.r.trainer any plain
Were you ever bad at it? / Terrible. / How long for? / I'll tell you when it stops.
Who taught you? / Someone who never once said well done. / Never? / She nodded. In the spring. I still think about it.
Don't you miss home? / I miss my own kettle. People are people anywhere.
Do your knees ever stop hurting? / They take turns.
Is it the same everywhere you go? / Different bread. Same excuses.
What do you do when you're not teaching? / Sleep. Fish. Sit in chairs that stay still.
Did anyone ever beat you? / Yes. / What did you do? / Asked how they did it. Took me a year to like the answer.
You're kinder than they said. / Who said? / Everyone. / Good. Don't tell them.
I was up half the night thinking about it. / Then sleep tonight. That's the lesson. / That's all? / It's the one nobody learns.
# hired.host @hall s.m b.r.trainer any plain
Is the bed all right? / It's a bed that doesn't move. I've no complaints.
You'll have worn them out. / They'll thank me. / When? / Years from now, and not to my face.
Where to after us? / Wherever the letter says. / And if there's no letter? / Then home. I'd forgotten I could.
`;
