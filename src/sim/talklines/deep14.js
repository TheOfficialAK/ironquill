/* What friends say in the seven harder dungeons (sim/harder.js), each its own place: going in, on the way, resting, after a
   fight, at the last door, and coming back. site.<id> the dungeon; again: the Company has cleared it before; lostbefore: it
   was driven out last time (both only for the founders, who were there). sim/deeptalk.js has the format. Private. */
export default `
# levy.in site.levygate first
What's the board say? / Forty hands from this town. Forty from that one. / And coming out? / There isn't a column.
[a.n.Brann b.n.Odrin] Read me the last line. / It is only a number, Brann. / Read it anyway. / Forty. From Ashby. / Right.
[a.n.Wren b.n.Brynja] You could walk past this gate and take it for a mill. / Why? / It's tidy. Swept. / Then somebody sweeps.
[a.n.Odrin b.n.Wren] They stamped a chit for every one of them. Thousands. / So nobody'd be lost. / So that nobody would be paid twice.
[b.home] Did they ever come to {b.home} for hands? / Not that I heard. / Would anybody tell you? / ...No. I suppose they'd not.
[a.t.greedy] Two shifts, no wages. / That's what's bothering you? / It's how it starts. Always.
[a.c.warlock] It's warm in there. / You say it like a good thing. / I say it like a thing somebody's paying for.
# levy.way site.levygate !first
There's dinner pails here. A whole shelf. / Names on? / Scratched on the lids. / Leave them where they are.
Mind the chain. / Which one? / The one going up. / They all go up. / Then mind all of them.
[a.t.strong] I pulled one of those handles. / Why would you do that? / To see. It's heavy. / And? / Somebody did that all day.
[a.n.Brynja b.n.Brann] Why did they not just walk out? / Where to? / Home. / Home's who sent them, Brynja.
[a.n.Brann b.n.Brynja] You've gone quiet. / I am counting pairs of boots. / Stop that. / I have stopped. I did not like the number.
[a.n.Wren b.n.Odrin] The floor's worn in the middle. / Naturally. Traffic. / In one direction. / ...Ah.
[a.v.eager] What do you think they were making? / Heat. / What for? / I don't think anybody remembered to ask.
[a.t.superstitious] That hammer stopped when we came in. / It's started again now. / That's worse. / Keep walking.
# levy.way3 site.levygate !first three
A: There's a bell up there. C: Don't. B: Nobody's touching it. A: I only said there's a bell. C: You had a look on you.
# levy.fought site.levygate fought
He had a chit on him. / Who did? / That big one. Round his neck. Still legible. / Put it back on him.
[a.v.gruff] They don't stop, do they? / Nobody told them they could. / ...Well, that's us, then. Telling them.
[a.n.Wren b.n.Brann] Did you see that last one? He looked at the clock. / There's no clock. / There was a nail for one.
[a.n.Brynja b.n.Wren] That was hot work. / Is that a joke? / No. My sleeve is burning. / So it is. Stand still.
[a.c.cleric] I'd like to say something over them. / Go on. We'll wait. / I don't know what they'd want. / Say it's the end of the shift.
# levy.rest site.levygate rest
Sit there, it's cooler. / It's not. / It's less hot. / That's not the same thing at all.
[a.n.Odrin b.n.Brann] I worked it out. The levy. How many altogether. / Don't tell me. / I had not intended to. / ...How many?
[a.home] They used to say at {a.home}, be good or the cart'll come. / What cart? / I never asked. I was good.
[a.n.Brann b.n.Wren] Drink something. / I'm all right. / I didn't ask that. / ...Pass it here, then.
# levy.boss site.levygate boss plain
Somebody's still giving orders in there. / To who? / To anybody who'll stand still. / Then don't stand still.
[a.n.Brann] He's got a list. I'd put money on it. / Are we on it? / Not today.
[a.n.Brynja] When this one is down, who tells the others? / Tells them what? / That they can go home.
# levy.again site.levygate again a.founder
Shorter row of pails this time. / Is it? / I counted, last time. / Good. That's good.
[b.n.Brann] You put that chit back. I remember which hook. / Is it still there? / It's still there.
[!b.founder] Last time we came out of here nobody spoke till the river. / And then? / Then somebody asked what was for supper, and we were all right.
# levy.lost site.levygate lostbefore a.founder b.founder
That's where we turned round. / I know where we turned round. / I'm only saying. / Say it going forwards.
It was the second lot that did it. / We stood too long after the first. / So we don't stand. / So we don't stand.
# stair.in site.longpetition first
Are they in a queue? / They were. / Which way does it go? / Same way as us. / Of course it does.
[a.n.Odrin b.n.Wren] I have waited on officials myself. / Longer than this? / It felt so. I withdraw the comparison.
[a.n.Wren b.n.Brynja] There's candle ends on every step. / They ran out here. Look. After this step there are none. / ...Go quietly, then.
[a.n.Brann b.n.Brynja] What would you have come to ask? / Of who? / Whoever was at the bottom. / I would not have waited to ask.
[a.t.cautious] Do we say excuse me? / To them? / We're pushing in. / ...Excuse me. / Thank you. I feel better.
[a.v.sly] Everybody here thought it was worth the wait. / And? / And that's how you know nobody came back up to say.
[a.t.pious] Somebody promised them an answer. / You can't know that. / Nobody waits like this for nothing. / They do, though.
# stair.way site.longpetition !first
This one's brought a chicken. / A what? / In a basket. Look. For a present. / Don't show me any more of them.
Your breath's freezing. / So's yours. / Mine's supposed to. I'm cold. / And what do you think I am?
He's holding a letter. / Is it sealed? / It is. / Leave it sealed, then. It wasn't for us.
[a.t.curious] What if you got to the front? / You'd ask. / And if he said no? / Then you'd have to come all the way up again.
[a.n.Brynja b.n.Odrin] In the north, if you want a thing of a jarl, you go in and say it. / And if he is at dinner? / Then he hears it with his mouth full.
[a.n.Wren b.n.Brann] That woman's shoes don't match. / Wren. / She'd have borrowed one. To look right. / ...I know. I saw.
[a.n.Odrin b.n.Brann] They left gaps, do you see? On the stairs. / For what? / For whoever had gone out for a moment and would be back.
[a.c.rogue] I could've got to the front of this in a night. / And then what? / Been first to freeze, I expect.
# stair.way3 site.longpetition !first three
A: Hold up. The rope's gone here. B: They'd have used it. C: To get down? B: To keep their places. A: ...Give me yours, then.
# stair.fought site.longpetition fought
It said something. That one. Before it fell. / What? / I think it was a name. / Its own? / I didn't ask for it twice.
They weren't after us. / They'd a strange way of showing it. / They thought we were pushing in. / We were pushing in.
[a.n.Brann b.n.Odrin] I don't like fighting folk who are only cold. / They have not been folk for some time. / I know. I still don't like it.
[a.n.Brynja b.n.Brann] That one asked me to hold his place. / What did you say? / I said yes. It cost me nothing.
[a.v.nervous] My hands won't close. / Put them under your arms. / They're under my arms. / Then put them under mine.
# stair.rest site.longpetition rest
Not on the step. / Why not? / It's somebody's. / ...Fine. I'll sit on my pack.
I'd give a month's pay for {a.food}. / Don't. / Hot. / I said don't.
[a.n.Wren b.n.Odrin] What's the longest you ever waited for something? / I am still waiting for it. / What is it? / If I told you, you would hurry me.
[a.n.Odrin b.n.Brynja] You have given that one your scarf. / He looked cold. / He has been dead a very long time. / Then he has been cold a long time.
# stair.boss site.longpetition boss plain
There's no handle. / Knock, then. / And say what? / Say they're all still here.
[a.n.Odrin] I have a number of things to say to whoever is in there. / Keep it short. / I shall not.
[a.n.Wren] He never even opened the door. / He'll open it now.
# stair.again site.longpetition again a.founder
There's fewer of them. / Some went, then. / Where, do you think? / Up. I'd like it to be up.
[b.n.Brynja] He's still got your scarf. / Good. / You could have it back. / Why would I want it back?
# stair.lost site.longpetition lostbefore a.founder b.founder
We got as far as the chicken. / Further. The woman with the shoes. / So we know it as far as the shoes. / And after that we go slowly.
I still can't feel two of my toes, from last time. / You never said. / You'd have turned us round sooner. / I would, yes.
# folds.in site.lastcount first
Folds. Look, wall inside wall. / For sheep? / The outer ones. / And the inner ones? / Look how low the gate is.
[a.n.Wren b.n.Brann] There's scratches all down this post. Fives. / A tally. / Every night the same number. Then one short. / Which night?
[a.n.Brynja b.n.Wren] They did this at home. Bad winters. The high pasture, and all of us in the hay. / And you came down again. / In spring. Yes.
[a.n.Odrin b.n.Brynja] Why bring them up, and not down? / The snow comes off the top and fills the bottom. Everybody knows this. / I did not.
[a.t.vigilant] Somebody stood here. All night, by the wear on it. / Watching for what? / For whoever wasn't in yet.
[a.v.warm] I don't think I like this one. / We've not seen anything. / That's a hook for a small coat.
# folds.way site.lastcount !first
You keep looking back. / I'm counting us. / And? / Same as last time. / Do it again in a bit.
There's wool on the wall here. / It's a sheepfold. / It's knitted.
[a.c.ranger] They come round the edges. Like dogs working a flock. / Who's the flock? / Stay in the middle and don't ask.
[a.n.Brann b.n.Wren] Shut that gate behind you. / There's nothing to keep in. / Shut it all the same. / ...Aye. All right.
[a.n.Wren b.n.Odrin] What would you do, if the count was wrong? / Count again. / And if it was still wrong? / Then I should have to know who was missing. That would be worse.
[a.n.Brynja b.n.Brann] The old shepherd would sing the names. So the little ones would answer. / Did it work? / I always answered. / I'd believe that.
[a.t.lazy] Another wall to climb. / There's a gate. / Another gate to open. / I'll open it. You go through it.
[a.v.nervous] Was that a howl? / That was the wind. / It had a middle. / It was a wind with a middle.
# folds.way3 site.lastcount !first three
A: One, two, three. B: What are you doing? A: Making sure. C: You missed me. A: I was coming to you.
# folds.fought site.lastcount fought
They didn't scatter. / Sheep don't. / They weren't sheep. / Somebody taught them they were.
[a.n.Brann b.n.Brynja] Everybody up? Say so. / I am up. / Louder. / I am UP, Brann.
[a.t.brave] I nearly went after that last one. / That's what it wanted. / I know that now.
[a.n.Odrin b.n.Wren] They broke off when it whistled. / Who whistled? / I had hoped you would say it was you.
[a.v.poetic] They lay down in a row. Did you see? / I saw. / As if somebody had said goodnight.
# folds.rest site.lastcount rest
Come out of the wind. / There's not room. / There was room for thirty, once. Shove up.
[a.kin a.old] We had one go missing for a night. {a.kinn}. / Found? / In the bread oven, asleep. I've never been so angry.
[a.n.Brynja b.n.Wren] I will take the outside. / You always take the outside. / It is where I like to be. / It's where the draught is. / Yes.
[a.n.Brann b.n.Odrin] If it was us stuck up here. All winter. / We should run out of conversation by the third day. / You wouldn't.
# folds.boss site.lastcount boss plain
He's still counting. Listen. / What's he up to? / He's got to us.
[a.n.Brann] Nobody let him call them. Whatever name he says. / What if it's mine? / Specially if it's yours.
[a.v.blunt] He thinks we're late in. / Then let's go in and tell him we aren't his.
# folds.again site.lastcount again a.founder
The last gate's open. / We left it open. / And nobody's shut it. / Good.
[!b.founder] Stay close, here. / You think it'll be bad? / No. I just count better when you're close.
# folds.lost site.lastcount lostbefore a.founder b.founder
We came down in the dark, last time. / We all came down. / I counted you at the bottom four times. / I know. You did it out loud.
It split us up. That's how it got us. / It won't twice. / Then you stay where I can hit you with a stone. / Gladly.
# cradle.in site.cradlewood first
What's that creaking? / Trees. / Trees creak when there's a wind. / ...Then I don't know.
[a.n.Wren b.n.Brann] Cradles. All down the bank. / Empty? / I'm not leaning over to look. / I'll look. ...Empty.
[a.n.Brynja b.n.Wren] The neighbours said I was one of these. / A woven one? / I bit people. / And what did your gran say? / That willow does not eat so much.
[a.n.Odrin b.n.Wren] A child for a child. As bargains go it is at least symmetrical. / Odrin. / I heard it as I said it.
[a.t.superstitious] Don't rock it. / I wasn't going to. / If it's empty and you rock it, you've promised something. / Promised who?
[a.t.loyal] They took somebody else's and reared it as their own. / Some of them must have known. / And kept it all the same. I think that's the better half of it.
# cradle.way site.cradlewood !first
I've trodden on a rattle. / Is it broken? / No. / Put it up on the root, there, where it won't be trodden on.
Do they look like anybody, to you? / The wicker ones? / From the side. / Don't look at them from the side, then.
Who'd weave that well? / Somebody who had all the time there is. / And wanted it to be right. / Yes. That's the sad part.
[a.n.Brann b.n.Odrin] How'd you tell? If yours was one of them. / The tale says you would not. / I'd know. / Every one of them said so, Brann.
[a.n.Wren b.n.Brynja] They're quiet when you sing. / I was not singing. / You were humming. / ...Shall I go on? / I'd go on.
[a.n.Odrin b.n.Brann] It is good work, you know. The joints. / You're admiring it. / I am trying not to look at the faces.
[a.v.dry] That one's got a hat on. / Somebody knitted that. / For a basket. / For what they thought was theirs.
[a.young] Were they happy, do you think? The ones that got swapped. / Which ones? / Either. / Ask me when we're out.
# cradle.way3 site.cradlewood !first three
A: It's rocking by itself. B: There's a string. A: Is there? B: No. C: Why would you say there was? B: I wanted there to be.
# cradle.fought site.cradlewood fought
It let go of me when I shouted. / What did you shout? / Nothing. I just shouted. / Do that again, next time.
[a.n.Brynja b.n.Brann] They mend while you look at them. / Then don't look. Hit. / I was looking so that I could hit.
[a.n.Wren b.n.Brann] It had hold of my hand. Not hard. / Are you hurt? / No. It just had hold of it.
[a.v.gruff] Willow everywhere. It's down my neck. / Hold still. ...There. / What was it? / You'd rather not.
# cradle.rest site.cradlewood rest
Who used to put you to bed? / What a question. / It's the place for it. / ...Nobody had to. I liked my bed.
[a.kin] {a.kinn} had a cradle like that. / With roots? / Without the roots. / I should hope so.
[a.n.Brann b.n.Wren] Sleep if you want. I'll sit up. / In here? / I'll sit up close, then.
[a.n.Odrin b.n.Brynja] Would you know the tune they sang here? / There is only one tune for that. Everywhere. / That cannot be so. / Sing me yours.
# cradle.boss site.cradlewood boss plain
She'll say she only looked after them. / Maybe she thinks so. / Does that change what we do? / No. I just wanted to say it first.
[a.n.Brynja] If she calls me hers, do not wait for me to answer. / I wasn't going to. / Good.
[a.n.Wren] It's stopped. All the creaking. / She's listening. / Then let her hear us come.
# cradle.again site.cradlewood again a.founder
That rattle's gone from the root. / Somebody came back for it. / You think? / I'm choosing to.
[b.n.Brynja] You're humming again. / It is a good place for it. / Last time you said you weren't. / Last time I was frightened.
# cradle.lost site.cradlewood lostbefore a.founder b.founder
Don't sit down this time. / I was tired. / You were asleep. Standing up. We had to carry you. / Which of you sang?
It was the mending that beat us. / So we finish each one. / Before we look at the next. / Even if it looks at you.
# glass.in site.donorglass first
Look at the light. / I'm looking at who's in it. / ...They've all got the same smile.
[a.n.Odrin b.n.Brann] The leading is superb. / There's people in it. / Yes. I was putting off that part.
[a.n.Wren b.n.Brynja] There's a box by the door. For coins. / Is there anything in it? / It's warm. / Then somebody has just paid.
[a.t.glory] I'll say this for them, everybody knows their names. / Do they? What's that one called? / ...It's rubbed off.
[a.t.greedy] How much was enough, do you think? / For what? / For a good pane. By the middle. / Come away from the box.
[a.c.paladin] I've given to temples all my life. / So have I. / Nobody ever told me how much. That was the good of it.
# glass.way site.donorglass !first
There's a gap there. / They never finished it. / It's your height. / Walk on the other side of me.
Careful, it's sharp. / What is? / All of it.
That one turned its head. / It's the sun moving. / The sun's behind us. / ...Then keep it behind us.
[a.n.Brynja b.n.Odrin] What did they buy? / A place in the window. / And what is it for? / To be looked at, for ever. / By who? There is nobody here.
[a.n.Brann b.n.Wren] When I go, a stick with my name on'll do. / How big a stick? / Small. / I'd find you a better stick.
[a.n.Odrin b.n.Wren] I was once asked to give to a window. / And? / I gave a book. They were not at all pleased.
[a.n.Wren b.n.Brann] They're all facing the same way. / At the altar. / There isn't an altar. They're facing the door.
[a.v.cheerful] Red, blue, red, gold. You're gold now. / I'm what? / Stand there. No, you've gone green. / Tell me when I'm me again.
# glass.way3 site.donorglass !first three
A: Someone's sweeping up glass. B: Where? A: Ahead. C: That's not sweeping. A: What is it? C: Walking.
# glass.fought site.donorglass fought
Are you bleeding? / It's only small. / Which bit? / There's eleven of them. They're all small.
It broke, and then there were two. / Smaller, though. / That's what you said at four.
[a.n.Brynja b.n.Wren] I broke a holy window. / You broke three. / Is it a sin? / I'll swear you slipped.
[a.n.Brann b.n.Brynja] That one said thank you. / It did not. / When it cracked. I heard it. / Then you are welcome, glass.
# glass.rest site.donorglass rest
Shake your boots out. / I did. / Do it again. I'll not carry you out for a splinter.
If I'd that sort of money I'd spend it on {a.dream}. / Not on a window? / What would I do with a window?
[a.n.Odrin b.n.Brann] It is rather beautiful, from here. / Everything is, sitting down.
[a.n.Wren b.n.Odrin] What if they'd just said no thank you? / I imagine nobody ever did. / That's what I'd put in a window.
# glass.boss site.donorglass boss plain
It's whoever gave the most. / Then he's got the most to lose. / He's lost it. He just hasn't looked.
[a.n.Brann] Eyes shut when it goes bright. / All of us? / All of us, and hit what you hear.
[a.n.Odrin] He will want us in the empty panes. / There's enough of them. / There are exactly enough. I counted.
# glass.again site.donorglass again a.founder
There's more daylight than there was. / We let some in. / You did. With your elbow.
[b.n.Odrin] Go on, then. Is it still superb? / It is improved by the holes.
# glass.lost site.donorglass lostbefore a.founder b.founder
I still find bits of it in my pack. / So do I. / I kept one. / Why? / So I'd be cross when I got back here.
We looked up, last time. That was all it needed. / So we look at our feet. / And who looks up? / Nobody. We ask the noise.
# ropes.in site.fortyropes first
What's pulled this? / Whatever was on the end of it. / It's a groove as wide as a cart. / And no wheels.
[a.n.Brynja b.n.Brann] They are right, you know. A man should go into the ground. / And if the ground won't have him? / You ask his friends to bring spoons.
[a.n.Wren b.n.Odrin] Forty ropes. / So the tale has it. / There's forty tracks. / You counted? / There's nothing else to look at.
[a.n.Odrin b.n.Brynja] What did your people do, in such a winter? / Put them in the boathouse until spring. / Was that not distressing? / It was very quiet, for a boathouse.
[a.t.loyal] They just kept at it. / They gave their word. / Somebody should have let them off it. / Who? He was dead.
[a.t.strong] What d'you think he weighs? / By now? / With the box. / Please don't offer to help.
# ropes.way site.fortyropes !first
You can hear it. When we stop. / I'd rather we didn't stop. / Like a boat being beached.
The ice is blue here. / It's old. / How old's blue? / Older than anybody you'd ask.
[a.n.Brann b.n.Odrin] I'd have dropped the rope. Some time. / I doubt it. / So do I. That's what bothers me.
[a.n.Brynja b.n.Wren] When I die you may drop me anywhere. / That's not what you said last week. / Last week I was in a better mood. / I wrote down last week's.
[a.n.Wren b.n.Brann] This one's rope's frayed right through. / He's still leaning, though. / He's not noticed.
[a.n.Odrin b.n.Wren] Do you suppose that they talk? / What about? / I had imagined, how much further. / That's not talking. That's a journey with you.
[a.t.grumpy] My shoulder hurts just looking at them. / You've been looking for an hour. / Then it's hurt for an hour.
[a.home] If I went, would you take me back to {a.home}? / That's a long way to carry you. / I know. / ...I'd get a cart.
# ropes.way3 site.fortyropes !first three
A: One, two, heave. B: Don't. A: It's catching. C: It is. I've been walking to it since the bend.
# ropes.fought site.fortyropes fought
Did you see him pick the rope back up? / After you'd knocked him down? / First thing he did. / ...I'll cut it, next time. Kinder.
[a.n.Brann b.n.Wren] Put the rope down by him. / In his hand? / No. Beside. He can choose.
[a.n.Brynja b.n.Odrin] He said a name when he fell. It is a name from the coast. / Did you know it? / There are many of that name. ...I knew one.
[a.v.eager] How many was that? / Six. / Of forty? / There's others come to help, by the look of it. More than forty now.
# ropes.rest site.fortyropes rest
Don't lie on the ice. / I'm lying on my cloak. / And what's your cloak lying on?
[a.n.Wren b.n.Brynja] Would you want ropes? Forty of us? / There are not forty of us. / Four, then. / Four of you would argue about the way. / We'd get you there. / I know it.
[a.n.Odrin b.n.Brann] One ought to leave instructions. Clear ones. / You've left nine pages. / Ten. There was an oversight about the books.
[a.t.pious] I said a word for the jarl. / And the ones pulling? / I said a longer one for them.
# ropes.boss site.fortyropes boss plain
He's sat up. / Who has? / Him they've been pulling. / ...Then he could've walked.
[a.n.Brynja] I will tell him myself that it is over. In his own speech. / And if he won't have it? / Then in mine.
[a.n.Brann] The ones on the ropes. If he goes down, let them be. / All of them? / Unless they start it.
# ropes.again site.fortyropes again a.founder
Listen. / I don't hear anything. / No. Good, isn't it?
[b.n.Brynja] Did they ever find soft ground? / Someone cut a place, by the south wall. It has stones round it. / Who did that? / I did not see. It was well done.
# ropes.lost site.fortyropes lostbefore a.founder b.founder
It was the cold beat us. Not them. / It was them a bit. / It was them a bit.
There's our own tracks. Going out. / We were in a hurry. / One of us was being dragged. / I remember. Thank you.
# lamp.in site.kindlylight first
That's a lamp. / There's no harbour here. / No. / ...How many ships d'you think?
[a.n.Wren b.n.Brann] That door's a hatch cover. That's a cabin window. / It's all ships. / It's all somebody's ship.
[a.n.Brynja b.n.Wren] My brothers told me about a light like this. / What did they say? / If it is where you hoped it would be, turn round.
[a.n.Odrin b.n.Brann] They will have thought of themselves as honest people. / Would they? / They only lit a lamp. The sea did the rest.
[a.v.nervous] It's still lit. / So? / So who's filling it?
[a.t.vigilant] That light moves. / It's on a pole. / Somebody walks it up and down, so it looks like a ship at anchor. / That's a thing people do?
# lamp.way site.kindlylight !first
They've got a ship's bell for a doorbell. / Don't ring it. / I know not to ring it.
Whose are all the boots? / Nobody's. / They're in pairs. / Somebody sorted them. Come on.
There's a cot made out of a figurehead. / Is that a mermaid? / It was. / ...She's got a kind face, anyway.
[a.n.Brann b.n.Odrin] They'd children here. / Several, by the marks upon the doorpost. / Did they know, d'you think? / They would have known when it was to be a good winter.
[a.n.Odrin b.n.Wren] There is a book of names. / Of the ships? / And what each one brought. No other remark. Except here. "None saved." Underlined.
[a.n.Wren b.n.Brynja] Don't look at the lamp. / I am not looking. / You walked three steps towards it. / ...Hold my belt, then.
[a.n.Brynja b.n.Brann] The sea gives and it takes. / They helped it take. / Yes. That is what I was going to say next.
[a.t.greedy] That's good silver. / It is. / I don't want it. / No. / I just want somebody to know I don't want it.
# lamp.way3 site.kindlylight !first three
A: The tide's turning. B: How can you tell? A: The boots have moved. C: I'd like to go in the house now. B: So would the boots.
# lamp.fought site.kindlylight fought
That one had a rope end in his hand. / To throw to somebody? / I'd like to think so. / So would I. Look at the knot, though.
[a.n.Brann b.n.Wren] Which were they? The ones with the lamp, or the ones off the ships? / I couldn't tell. / Nor could they, I don't think.
[a.n.Brynja b.n.Brann] Salt in my eyes. / Tip your head back. / That is not how you do it. / Tip it. ...There.
[a.v.sly] They went for the light when it dropped. Not for us. / Remember that. / I am remembering it out loud.
# lamp.rest site.kindlylight rest
Whose chair's this? / Some captain's. / It's comfortable. / That's what they'd have said.
[a.t.cheerful] Tell me something nice. / There's bread. / That'll do. That'll do very well.
[a.n.Wren b.n.Odrin] If you were lost, out there, and you saw it. / I should be grateful. / Even knowing? / One doesn't know. That is the whole horror of the thing.
[a.n.Brann b.n.Brynja] We'll put a proper one up. After. / A lamp? / Somewhere it's some use. / Then I will carry the oil.
# lamp.boss site.kindlylight boss plain
He'll have kept it burning all this time. / Out of guilt? / Out of habit.
[a.n.Wren] When it goes out we'll be blind. / So will he. / He knows the floor. / Then shout your names. Keep shouting.
[a.n.Brynja] I want to put it out myself. / Any reason? / Yes.
# lamp.again site.kindlylight again a.founder
It's dark. / It's meant to be dark. / I never thought I'd be glad of that.
[b.n.Brynja] You brought oil. / For the other one. The proper one. / That's two days' walk from here. / I know where it is.
# lamp.lost site.kindlylight lostbefore a.founder b.founder
It was the light we followed. Not each other. / I know what I did. / I did it as well. / ...Whose voice do we follow, then? / Brann's. It's the loudest.
My boots never dried, after last time. / They're dry now. / They're not. I just stopped mentioning it.
# hard.after hard kills
That was a great many. / They came in turns. / Manners. / I'd have liked fewer manners and fewer of them.
Anybody miscounted? / Ours or theirs? / Ours. / No. All here. / Then I don't mind about theirs.
[a.n.Brann b.n.Brynja] You went round the side. / They went round the side. I went to meet them. / Tell me, next time. / I shouted. / You always shout.
[a.n.Wren b.n.Odrin] You were stood in the open again. / I was concentrating. / Concentrate behind something.
[!a.founder b.founder] Is it always like that? Rows of them? / No. / Good. / Down here it is.
`;
