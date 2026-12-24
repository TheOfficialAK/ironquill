/* Friends in a dungeon, four to six of them at once (four, five, six: how many speak, A: to F:), and with the guild that
   goes in beside them (ally: b is one of theirs). sim/deeptalk.js has the format. Private. */
export default `
# crowd.count four
A: Sound off. C: Here. D: Here. B: Here. A: Good. ...That's all of us. I was sure we'd lost one.
A: Is everybody here? C: No. A: Who's missing? C: I don't know. They're not here. D: Very good.
B: Who's at the back? D: Me. A: I thought I was at the back. C: Then who's that behind you?
# crowd.count6 six
A: Count off. B: One. C: Two. D: Three. E: Four. F: Five. A: And me. Six. Lovely.
A: One of you's humming. B: Not me. C: Not me. D: No. E: No. F: ...Is it nice, though?
F: There's a lot of us. E: There is. D: It's cosy. C: It's my foot you're on. B: Sorry. A: Sorry. D: Sorry.
# crowd.who four
C: Who smells of onions? A: Not me. B: Not me. D: It was a good lunch.
A: Who's got the bread? B: I gave it to you. A: I gave it to {c.name}. C: I gave it to {d.name}. D: ...It was small.
D: Who's snoring? We're walking. B: It's {c.name}'s nose. C: It's the cold! A: It's quite soothing.
B: Whose turn is it to go first? A: Yours. C: Yours. D: Yours. B: That was quick.
# crowd.vote four
A: Rest now, or a bit further? B: Further. C: Rest. D: Rest. A: Rest. B: I only said it to look keen.
A: Hands up who's tired. C: Me. D: Me. B: I'm too tired to put my hand up.
C: Shall we sing? A: No. B: No. D: Quietly? A: ...Quietly. One song.
# crowd.food five
A: If you could have anything, now? B: {b.food}. C: {c.food}. D: {d.food}. E: A chair.
C: I'd give a lot for a hot supper. D: Me too. E: Me too. B: What have we got? A: A turnip.
E: I'm hungry. D: You're always hungry. C: I'm hungry too. B: And me. A: All right. Next dry spot.
# crowd.home five
A: What'll you do first, when we're out? B: Bath. C: Bed. D: Food. E: All of it. In the bath.
D: Is it raining, up there? C: It was. B: I left my window open. E: I shut it. B: Did you? Oh, you're good.
E: I miss my bed. D: I miss a door. C: I miss quiet. A: Say that again when you've all stopped.
# crowd.hands four
D: My hands are freezing. C: Give them here. B: And mine. A: I've got two hands. Take turns.
C: Has anybody got a dry cloth? B: Dry? D: What's dry? A: Mine's nearly. Go on.
B: Hold this a minute. A: What is it? B: Just hold it. C: Don't hold it. D: Never hold it.
# crowd.after four fought
A: Everybody all right? C: Yes. D: Mostly. B: Ask me again when I've sat down.
C: Did you see that? D: I had my eyes shut. B: I saw it. A: We all saw it. You were wonderful.
D: Is that all of them? A: I think so. B: You think so? C: Everybody hold still a minute.
A: Whose blood's that? B: Not mine. C: Not mine. D: ...Theirs, then. Good.
# crowd.after6 five fought
A: All in one piece? B: Yes. C: Yes. D: Yes. E: I've lost a glove. A: We can live with that.
E: That was close. D: It was. C: Nobody tell them at home. B: I'm telling everyone at home.
# crowd.loot four loot
B: Ooh. C: What is it? D: Let me see. A: One at a time. It isn't going anywhere.
C: Is it worth much? A: No idea. B: It's shiny. D: That's what you said about the spoon.
# crowd.rest four rest
A: Sit. All of you. C: I'm sat. D: I'm sat. B: I'm lying down. Is that all right?
D: Shove up. C: There's no up left. B: Sit on my bag, then. D: It's lumpy. B: That's my lunch.
C: Nobody talk for a bit. D: All right. B: All right. ... A: Isn't it nice when... C: {a.name}!
# crowd.supper five supper
A: Who's cooking? B: I did it last time. C: We remember. D: I'll do it. E: Thank goodness.
D: Pass that along. C: Here. B: Here. E: Here. A: It's empty! E: It had a long way to come.
E: Room for one more? D: Always. C: Mind the pot. B: Mind my leg. A: Mind everything. Sit.
# crowd.supper6 six supper
A: Six bowls. B: Ta. C: Ta. D: Ta. E: Ta. F: There's nothing in mine. A: One at a time!
F: This is nice. E: The soup? F: No. All of us. D: Oh, don't. C: I've got something in my eye. B: Soup.
# crowd.morning five morning
A: Up. B: No. C: No. D: Is it morning? E: It's always dark. How would you know? A: Because I'm up.
C: Who's got my sock? D: Is it wet? C: No. D: Then it's not this one. E: It's this one. A: Boots on!
# crowd.quiet four plain
A: Stay close. B: Yes. C: Yes. D: I'm right behind you.
B: Everybody ready? C: Ready. D: Ready. A: Slowly, then.
A: Eyes open. C: I've got the left. D: I've got the right. B: I'll watch behind us.
# crowd.teach five
D: Who taught you to do that? B: {a.name} did. A: Did I? C: You taught me as well. E: Nobody taught me. I just fell over less.
E: I couldn't do this on my own. D: Nor me. C: Nobody could. B: That's why there's this many of us.
# ally.hello ally
Have we met? / I think so. Weren't you the one in the ditch? / That was a good ditch.
You're with {b.guild}? / I am. Is it true about your cook? / Depends what they say.
Cold hands, warm heart. / Is that what you say in your guild? / No. I've just got cold hands.
How long have you been with them? / Long enough to know who snores. / Who? / Stand by me tonight. You'll hear.
# ally.swap ally
What do they feed you, over there? / Stew. / And here? / Stew. / Well. We're all the same, underneath.
Do you get a good bed, with your lot? / It's all right. There's a draught. / Ours has a goat, some nights.
Who tells the best stories, with you? / Me. Don't ask me. / Why? / We'd never get out.
Do your lot sing? / Too much. / Ours hum. / I'd swap you.
Is it always this loud with yours? / This is them being quiet for company. / Bless them.
# ally.walk ally
You go first. / No, you. / It's your side. / Is there a side? / There's a puddle. It's on yours.
Mind that bit. / Thanks. / We lost a boot there. / Whose? / We're not saying whose.
I like your boots. / I like your hat. / ...Do you want to swap for a bit? / Just to the next door.
We walk quicker than this, usually. / So do we. / So why are we... / I thought I was waiting for you.
# ally.home ally
Where's home, for you? / Wherever they put my bed. You? / Same. It's a good bed, though.
Have you got anybody at home? / A cat. / Is that enough? / It thinks it's too many.
You should come by, after. We've a warm room. / Have you got cheese? / We've got too much cheese. / I'll come by.
# ally.after ally fought
That was a good shove. / Which? / When it came at me. / Oh, that. You'd have done it. / I'd have screamed first.
Your lot are all right. / Don't sound so surprised. / I'm not. I'm out of breath.
Are you hurt? / Only my pride. / Did somebody see? / You did. / I saw nothing.
Thank you, back there. / What for? / You know what for. / Buy me something hot. We're even.
Do you always yell like that? / Like what? / Like a kettle. / It helps. / It helped me. I ran the right way.
# ally.rest ally rest
Is this anybody's spot? / It's yours. Sit down. / Your friends won't mind? / They're your friends too, till supper.
Bit of bread? / Is it yours? / It's {a.guild} bread. / Does it taste different? / It tastes of my pocket.
# ally.loot ally loot
That's a nice one. / You saw it first. / You were nearer. / Let's let them argue. Have a sweet.
Do your lot share it out by turns? / By shouting. / Does it work? / For the loud ones.
# ally.near ally plain
Shall we take that side? / Yes. We'll go round. / Shout if it's bad. / You'll hear me.
You all right there? / Yes. You? / Yes. Stay where I can see you.
# ally.three three ally
A: Who's your friend? C: That's {b.name}. B: Hello. A: Do you like onions? B: ...Is that a test? C: Yes.
C: They've asked us to supper. A: Who have? C: {b.name}'s lot. B: There's plenty. A: Say yes before I do.
`;
