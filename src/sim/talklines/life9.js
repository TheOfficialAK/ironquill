/* Many heroes together before a big fight and after it: squads that hardly know each other, waiting, setting out, coming
   back, and a hall that has grown (view/lifetalk.js has the format). Private. */
export default `
# guild.gather raidsoon h.h !samesquad plain
Which squad are you with? / {b.squad}. / Where have they put you? / By the wall. / I'm by the wall! / Good.
Have we ever stood together? / Once, I think. In the rain. / Was that you? You had a good loud voice.
You sleep near the gate, don't you? / I did. / And now? / Now I sit near the gate.
Do you want half of this? / What is it? / I don't know. The cook was handing them out. / Go on.
I don't really know your lot. / They're all right. They look worse than they are. / So do we.
Budge up. / Is there room? / There's always room. We might want you. / Might? / I'm being polite.
Your hands are shaking. / So are yours. / Here. Sit on them. That's what I do.
What do you do, while you wait? / Count things. You? / Eat.
If I get lost, I'm coming to stand by you. / If I get lost, I was going to stand by you. / We'll find each other, then.
Is that everybody? / There's more coming. / Good. I feel better with every one.
You did well, last time. / You saw? / I was behind you. / That was you? You kept treading on my heel.
Nice and quiet, isn't it? / Too quiet. / Say something, then. / I had an egg this morning.
# guild.gather3 raidsoon three !samesquad plain
A: Do you two know each other? B: No. C: No. A: Well, you do now. Hold this.
C: Who's at the back door? A: I am. B: I am. C: Then you'll be company.
B: Is it time? A: Not yet. C: Is it time now? A: Sit down, both of you.
# guild.gathercamp @camp raidsoon plain
They've got trouble at home. / I heard. / It feels wrong, sitting here. / They've got good people there.
I keep thinking of them all, waiting. / They'll be playing cards. / And eating our supper. / They'd better be.
# guild.hunt huntsoon plain
Have you seen it? / Only the feet. / How big were the feet? / I sat in one.
Do you want to come up front with us? / What's at the front? / The beast, mostly.
You've packed a lot. / It's a long way. / It's three hats. / It's a long way in all weathers.
My lot have gone very quiet. / Mine won't stop talking. / Shall we mix them up a bit?
What do we do if it charges? / Get out of the way. / And then? / Get out of the way again.
How many of us are going? / Lots. / It'll hear us coming. / Good. I want it to have a think.
Eat before you go. / I have. / Eat again. Twice, for a big one.
I've never been on one with so many. / It's better. More people to stand behind. / I was going to stand behind you.
# guild.hunt3 huntsoon three plain
A: Who's got rope? B: Me. C: Me. A: Then we've got too much rope. C: You can't have. It's very big.
B: Are your lot coming? C: All of us. A: Ours too. B: I'd better tell the cook.
# guild.huntwon huntwon !raidlost any
I can still smell it. / That's not it. That's us.
Did you see its face? / I saw its foot. For most of the day.
You pulled me out. / Did I? / By the hair. / It was the bit I could reach.
Whose idea was it to go under it? / Mine. / And? / It was warm.
They're telling it wrong, over there. / How big have they made it? / It's got wings now.
I'd not met half of you before. / And now? / Now I know who screams. / We said we wouldn't talk about that.
I'll never get this coat clean. / Hang it up as it is. / On a wall? / As far away as we can.
You were good out there. / So were you. / I ran. / You ran the right way. Half of us didn't.
# guild.huntwon3 huntwon !raidlost three any
A: And then it sat down. B: On what? C: On me. A: On {c.name}! C: I don't think it noticed.
C: Who got it, in the end? A: We all did. B: I tripped it. A: You fell over. B: And it tripped.
# guild.heldmore raidwon h.h !samesquad any
I don't think we've ever talked. / We've shouted. / That's true. You've got a good shout.
You were next to me. / Was I? / For all of it. / I'm sorry about your foot.
I owe you a drink. / What for? / There was one behind me. / Oh, that one. It was only little.
Your squad can sit with us, if you like. / We've already eaten your bread. / Oh. Good.
Which one are you, again? / I had the bucket. / That was you! / It was the nearest thing.
I'd do all that again. / Really? / No.
Everybody's awake. / Would you sleep? / I might, if you'd all stop being happy. / Go on. Have another.
# guild.heldmore3 raidwon three any
A: To the ones on the wall. B: And the door. C: And whoever had the bucket.
B: I thought there'd be more of them. A: There were. C: You had your eyes shut. B: Not the whole time.
A: Sit with us. C: Is there room? B: No. Sit anyway.
# guild.grown @hall h.h big any
I don't know half the people here now. / Do you say hello? / I nod. / I've been nodding for a month.
There's a queue for the stairs. / There used to be six of us. / There used to be stairs you could sit on.
Who's that? / New. / And that? / Newer. / And that one? / That's a coat.
I said good morning eleven times today. / That's nice. / It's only just breakfast.
Somebody was in my chair. / Did you say so? / They got up. I felt awful. We're sharing it.
Do you ever miss when it was small? / Sometimes. / And then? / Then somebody I've never met saves me some cake.
It's loud, isn't it? / It is. / I used to lie awake because it was quiet. / And now? / Now I sleep.
How do you remember all the names? / I don't. I say, there you are! / That's what you say to me. / ...There you are.
# guild.grown3 @hall three big any
A: Have you two met? B: I think so. C: You borrowed my spoon. B: ...We've met.
B: Is this table full? A: Squeeze in. C: It's full. A: It's never full. Squeeze in.
# guild.crossed h.h !samesquad squadsout any
Where've they got you going next? / Nothing settled yet for {b.squad}. / Come by before you go. I'll do you a packed lunch.
Is it good, your squad? / It is. Yours? / Yes. We should all have supper. / There's not a pot that big.
Your {b.chief}'s a bit fierce. / Only till noon. / What happens at noon? / Lunch.
I learned a new song from your lot. / Which one? / I can't sing it in here. / Ah. That one.
`;
