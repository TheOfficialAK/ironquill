/* Jokes a party keeps between them, from one dungeon to a later one (sim/jokes.js). Private.
   "# id" a joke, always about b in [new], [1], [2] and [3] (a: anybody who was there); [tell] a explains it to b, who was
   not, and {owner} is the one it is about; [gone] {owner} has left the guild, and a and b both remember */
export default `
# goose
[new] ~Did I ever tell you about the man with the goose? / No. / Right. So there's this man. / And? / Hang on. I've lost it.
[new] ~That reminds me of the man with the goose. / What man? / The one with the... No. It's gone. I'll think of it.
[1] ~I've remembered the goose one. / Go on. / So there's a man... / With a goose. / Well, now you've spoiled it.
[1] What happened with the goose? / What goose? / The man's goose! / Oh. I don't know. I thought I'd told you.
[2] ~So he takes the goose to market. / Who does? / The man. / We're still on this? / I'm still on this.
[2] Is the goose all right, at least? / Don't jump ahead. / I just want to know about the goose.
[3] ~I asked round about the goose story. / And? / Nobody knows how it ends. / Not even you? / Specially not me.
[3] I've been telling people the goose one. / You don't know the end. / Nor do they, now.
[tell] ~What's all this about a goose? / {owner} has a story. / Is it good? / We don't know. Nobody's got to the end.
[tell] ~Who's the man with the goose? / Ask {owner}. Have you got all night, though?
[gone] We never did hear about the goose. / No. / I'd have liked the end. / I don't think {owner} had one.
# copper
[new] You owe me a copper. / What for? / I said it'd be cold in here. / I never bet on that. / You nodded.
[new under] ~Lend me a copper? / What for? You're in a hole. / For when we're out. / One copper. I'll be counting.
[1] Where's my copper? / What copper? / See, that's how it starts.
[1] ~I've not forgotten your copper. / Have you got it? / No. But I've not forgotten.
[2] It's two coppers now. / Since when? / Since you didn't pay the one.
[2] ~Here's your copper. / This is a button. / It's a good button.
[3] What do you owe me now, then? / I've stopped looking. / It's four and a button.
[3] ~If I paid you, what would we talk about? / ...Keep it a bit longer.
[tell] ~What does {owner} owe you? / A copper. / Is that all? / It isn't about the copper.
[tell] ~Why does everybody keep asking {owner} for money? / It's one copper. It's been one copper for ages.
[gone] {owner} still owes somebody a copper. / Leave it owing. / Yes. I think so too.
# turnip
[new fought] What did you shout, back there? / When? / When it jumped. You shouted turnip. / I meant to shout duck.
[new fought] Did you just say turnip? / It came out. / You were frightened, and you said turnip. / It's a strong word.
[1] What do we shout if there's trouble? / Don't. / I'm only asking. / ...Turnip. Fine. Turnip.
[1] ~I nearly said it again. / Said what? / You know what. The vegetable.
[2] Turnip. / What? Where? / Nothing. I wanted to see if it worked.
[2] ~I've been trying to say duck. / How's it going? / Parsnip.
[3] I said turnip the other day. In the market. / Were you frightened? / I was buying one. I still looked round.
[3] ~You all duck now, when I say it. / Say what? / Turnip. See? You ducked.
[tell] ~Why did somebody say turnip? / It means duck. / Why? / Ask {owner}. It just does.
[tell] ~Is turnip a word we use? / It is now. If {owner} shouts it, get down.
[gone] I nearly shouted turnip. / I know. So did I. / Do we still say it? / Yes. We say it.
# pie
[new] ~When we get home I'll make you all a pie. / Can you make a pie? / How hard can it be?
[new] ~I could do us a pie, you know. / You? / I've seen it done. / From how far away?
[1] How's the pie coming? / I've not started. / You said a pie. / I said when we got home. / Hm. Did you.
[1] ~About that pie. / Yes? / What goes in one?
[2] ~I made the pie. / You made it? / Well, I made the bottom.
[2] Nobody's seen a pie. / It's in hand. / Whose hand?
[3] ~You wouldn't have liked the pie. / There was a pie? / There was. Briefly.
[3] If there's ever a pie, I'm having the first bit. / You're brave. / I'm hungry. It's different.
[tell] ~Is there going to be pie? / Who said pie? / Somebody said {owner} was making one. / Oh. Then no.
[tell] ~What's this about a pie? / {owner} promised us one. Best not to wait up.
[gone] I had a pie the other day. / Any good? / Yes. I thought of {owner}. / You would.
# whistle
[new] ~Can you whistle? / A bit. Can you? / Fffff. / That's just air. / It was better at home.
[new] Give us a whistle. / Phhh. / That's blowing. / That's how it starts!
[1] ~Listen. Ffff-eee. / Was that a note? / It had one in it.
[1] How's the whistling? / I've been practising. / I know. We all know.
[2] ~I did it! This morning. A whole whistle. / Go on, then. / ...Fff. I did, though.
[2] I heard you whistle. / Did you? / It might have been the kettle.
[3] ~I've given up whistling. / Oh, don't. / You said it was awful. / It was. I'd got used to it.
[3] I caught myself doing it. / Doing what? / Your whistle. The one with no whistle in it.
[tell] ~What's that hissing? / It's {owner}, whistling. / That's whistling? / Be kind.
[tell] ~Is there a draught? / No. {owner} is learning to whistle. / Since when? / Don't ask. You'll get a go of it.
[gone] It's too quiet. / I know. / I keep listening for that awful whistle. / Me too.
# left
[new] Which way? / Left. / That's right. / Thank you. / No, that's the right. The other one's left.
[new] You said left. / I did. / And you pointed right. / I pointed at the good one.
[1] Left or right? / Left. / Your left or real left?
[1] ~It's left here. / Show me with your hand. / ...Now I'm not sure.
[2] ~I've worked it out. Left's the one I don't eat with. / And which do you eat with? / Depends what it is.
[2] Go on, which one's your left? / This one. / Good. / Don't say good like that.
[3] I pointed the wrong way today. / You never. / I did. I think I've caught it off you.
[3] ~I got it right that time. / Got what right? / Left. / Say that again, slower.
[tell] ~Why do you all laugh when {owner} says left? / Did you go left? / I did. / And where were we? / ...Oh.
[tell] ~Do I follow {owner}? / Follow the feet. Don't follow the hand.
[gone] Which way did we say? / {owner}'s left. / So, right. / So, right.
# jar
[new] What's in the jar? / What jar? / The one in your bag. I heard it. / It's not ready.
[new] You clink. / That's my jar. / A jar of what? / It's private.
[1] Is it ready yet? / Is what ready? / The jar. / I'll say when.
[1] ~Nobody's touched my jar, have they? / Nobody dares.
[2] I say it's plums. / It isn't plums. / Onions? / I'm not doing this.
[2] ~You can have one guess. / Pickles. / No. / Is it alive? / That's two guesses.
[3] ~I opened the jar. / And? What was it? / I'd left it too long. / But what was it? / Nobody can say, now.
[3] There's no clink. / No. / Did you finish it? / I started another.
[tell] ~What's in {owner}'s jar? / Nobody knows. / Has anybody asked? / Everybody's asked.
[tell] ~Why does {owner} clink? / There's a jar. Don't ask what's in it. / What's in it? / I said don't.
[gone] Did you ever find out about the jar? / No. Did you? / {owner} told me it was a secret. / That's all I got, too.
# list
[new] That's going on the list. / What list? / My list. Of things you've said. / How long is it? / It's got a second page.
[new] ~Do you write down everything I say? / Only the bad ones. / ...How many is that?
[1] ~I don't think this is so bad, in here. / That's going on the list. / Oh, come on.
[1] What was it you said about the stairs? / Nothing. / It's all right. It's on the list.
[2] ~I'd like to see the list. / You can't. / I'm on it! / You're most of it.
[2] ~Take one off. / Which? / The one about the soup. / Never the soup.
[3] I read the list again. / And? / You were right about one. / Which one? / That's going on the list.
[3] ~I've started a list as well. / About who? / Who do you think?
[tell] ~What's this list? / It's of things {owner} said. / Am I on it? / You've not been here long.
[tell] ~Who's writing a list? / All of us, a bit. It's mostly {owner}.
[gone] I've still got the list. / {owner}'s list? / I read it now and then. / Read me some, when we're out.
# captain
[new] ~Follow me. / Yes, Captain. / Don't call me that. / No, Captain.
[new] ~I'd be a good captain. / Of what? / I'd not thought that far. / Aye aye, Captain.
[1] Any orders, Captain? / Please stop. / Is that an order?
[1] Captain on deck. / There's no deck. / There's no captain either. We're doing our best.
[2] ~You know, I quite like it now. / Like what? / Captain. / Then I'll have to stop.
[2] Shall I go first, Captain? / If you want. / A captain would've said yes.
[3] A man at the gate called you Captain. / What did you say? / I said he'd have to earn it.
[3] ~Nobody's called me Captain all day. / Do you want me to? / No. / ...All right, Captain.
[tell] ~Is {owner} a captain? / No. / Then why do you... / It's too late to stop.
[tell] ~Should I be saying Captain? / Only to {owner}. And only if you want the look.
[gone] Somebody said Captain and I looked round. / For {owner}? / For a second. / Yes. It gets me, too.
# song
[new] ~And the miller's old cat had a boat for a hat... / A coat and a hat. / Is it? I like mine.
[new] That's not how it goes. / It is where I'm from. / There's no boat in it. / There is now.
[1] ~Had a boat for a hat... / Coat. / Boat. / I can't even remember it right any more.
[1] ~I asked somebody about the cat song. / And? / They said coat. / Thank you. / They were wrong.
[2] I sang your one by mistake. / With the boat? / In front of people.
[2] ~There's a second bit, you know. / Is there a boat in it? / There's two.
[3] They were singing it at the inn. / The cat one? / With the boat. / ...That was me. I did that.
[3] ~Go on. Sing it properly for me. / Had a... boat for a hat. / There you are.
[tell] ~Does the cat have a boat? / In {owner}'s song it does. / And in the real one? / You'll forget the real one.
[tell] ~I know this song. It's a coat. / Not here. {owner} says boat, so it's boat.
[gone] You sang boat. / Did I? / You did. / Well. It's {owner}'s way or none, now.
# beetle
[new] ~Don't sit there. / Why? / That's Duke. / That's a beetle. / That's Duke, he's a beetle.
[new] Is that a beetle in your pocket? / He got in by himself. / What do you mean, he? / His name's Duke.
[1] How's Duke? / Asleep. / How can you tell? / He's not told me anything.
[1] ~Have you seen Duke? / Your beetle? / He was here at breakfast.
[2] ~Duke's got bigger. / Are you sure it's the same one? / Don't say that in front of him.
[2] Is that him? / That's not Duke. Duke's got a kind face.
[3] ~I let Duke go. / Oh. Are you all right? / He went under a door. He didn't look back.
[3] I saw a beetle at home. / Was it him? / It might have been. I said hello from you.
[tell] ~Who's Duke? / {owner}'s beetle. / A real beetle? / There's been more than one, I think. We don't say.
[tell] ~Somebody told me to mind Duke. / He's {owner}'s. He's small. Look where you sit.
[gone] There's a beetle. / Leave it. / I was going to. / {owner} would've given it a name.
# dream
[new] I had a dream about you. / What did I do? / You were a duck. / Was I a good duck? / You were very cross.
[new] ~You keep looking at me. / I dreamed you were a duck. / And? / I'm just seeing it now.
[1] ~Was I a duck again? / Not last night. / Oh. / You sound sad about it.
[1] Watch the puddle. You'd like that, though. / Is this the duck? / It's a bit the duck.
[2] ~I had one about you. / Was I a duck? / You were a chair. / A nice chair? / You wobbled.
[2] You were in it again. / As the duck? / You had a hat this time.
[3] ~I dreamed I was a duck. / Did you like it? / I got so much done.
[3] I had bread left over, and I thought of you. / I'm not a duck. / I still thought of you.
[tell] ~Why did somebody quack at {owner}? / There was a dream. / And? / {owner} was the duck. It's gone on from there.
[tell] ~What's the thing with ducks? / Somebody had a dream about {owner}. It was a while ago. We can't let it go.
[gone] There were ducks on the pond. / I saw. / Did you say hello? / To the cross one.
`;
