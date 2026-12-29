/* The morning after others rode for our hall (29 Dec): a.rode or b.rode somebody who came, by what they are (rode.guild,
   rode.town, rode.person), why (rode.brought and the rest) and whether they lost one of their own (rode.lost) or are hurt
   (rode.hurt); r.r and f.f them among themselves. The form: view/lifetalk.js. Private: never quoted */
export default `
# rode.first @hall h.r b.rode !b.rode.lost any plain
You smell of horse. / I was on one for hours. / I'm not complaining.
How did you know? / We saw the fire. / From there? / My sister wouldn't stop looking at the hill. So we all did.
~Sorry about the flower bed. / What flower bed? / There was one. By the gate. / It'll come back. They do.
I'd stopped listening for anybody. / So had we, nearly. Then the wind turned and we heard you shouting. / That was the cook.
Who blew the horn? / I did. / It was flat. / I'd been riding for an hour. You blow it. / No, it was a lovely flat.
Whose idea was it to come by the wet road? / Mine. / And? / And I've been told.
You could have stayed at home. / We talked about it. / For long? / Somebody was already holding the horses.
Eat something. / I've eaten. / That was an hour ago. / What is it?
~Is it always this loud? / This is the quiet bit. / Ah.
Your hands are shaking. / They'll stop. Yours are too. / Mine are cold. / Mine as well, then.
Where did you leave your cloak? / Over somebody. / One of ours? / I didn't ask. He was cold.
Stay a day or two. / There's a roof half off at ours. / Then we'll come and hold the ladder. / I'll tell them that.
# rode.first.town @hall h.f b.rode !b.rode.lost any plain
Is that a hay fork? / It was. / What happened to it? / He was wearing a breastplate.
You walked all this way? / Ran, mostly. Then walked. Then somebody shouted, so ran.
What do you do, at home? / Not this.
Were you frightened? / I'm frightened now. Out there I was busy.
Who's minding the village? / My mother. / By herself? / You haven't met my mother.
~Which one's the lord here? / There isn't one. / Who do I say good morning to? / Anyone. Start with the cook.
You ought to sit down. / If I sit down I'll start thinking. / Then help me with this bench.
~Do we wipe our feet? / Look at the floor. / I know, but do we?
I didn't think anybody would come. / Nor did we. Then we looked round and we were all in the road.
You've still got your apron on. / I was in the middle of something. / What? / Bread. It'll be a brick by now.
~He's never held a spear before, my neighbour. / He did all right. / He held it the wrong way round for most of it.
Take a loaf for the road. / We've bread at home. / Take it anyway. Tell me which is better.
# rode.first.person @hall h.f b.rode.person any plain
You came by yourself. / There's only one of me.
Did you think about turning round? / At every gate. / But you didn't. / They were all shut behind me by then.
You were in a bad way when we found you. / I was. / You look better. / I look terrible. But thank you.
Have you a place to go back to? / I have now. It's got a door and everything.
~I wasn't sure you'd know me. / You've cut your hair. / They cut it for me, down there. / It's grown out well.
Why did you ride out in front like that? / I thought if I slowed down I'd stop.
Sit by the fire. / I sleep better near a way out. / Then sit by the door, and I'll bring the fire a bit closer.
# rode.why @hall x.r b.rode any plain
[b.rode.brought] You didn't owe us anything. / You carried ours home. You never sent a word about it. / Who told you? / They did.
[b.rode.brought] I remember that road. / So does she. She made me promise. / Promise what? / This.
[b.rode.held] That night by the wall, you had the end next to mine. / I remember your cough. / It's better now.
[b.rode.held] We'd have come sooner. / You came. / I know, but sooner.
[b.rode.lent] You lent us a pair of hands once. / Did we ever get them back? / With interest.
[b.rode.lent] It was only a few days' work. / It was the days we needed.
[b.rode.caravan] You rode with our wagons. / It rained the whole way. / And you sang. Somebody did. / We've had words with him.
[b.rode.boss] I still dream about that thing. / Which end of it? / The end that was near you.
[b.rode.joint] It was very dark down there. / You kept saying so. / I wanted it known.
[b.rode.hunt] You stood in front of that thing so I could get up. / You'd dropped your hat. / I'd dropped more than that.
# rode.why.town @hall x.f b.rode any plain
[b.rode.fire] You dug that ditch all night. / It was a good ditch. / The barley came up on the far side of it. All of it.
[b.rode.fire] My roof's still on because of you. / Is it dry? / No. But it's on.
[b.rode.rebuilt] I live in a house you put up. / Does the door still stick? / Every winter. I wouldn't change it.
[b.rode.rebuilt] There's a beam at ours with somebody's name cut in it. / Whose? / We think it's one of yours. We've left it.
[b.rode.quest] You came when we asked. / It was a small thing. / It wasn't small from where we were standing.
[b.rode.quest] The children play at being you. / Who wins? / Whoever's you.
[b.rode.held] We heard your boots before we saw you, that night. / And this time you heard ours. / Clogs, mostly.
# rode.lost @hall x.r b.rode.lost any plain
Who was it? / {b.fallen}. / I saw. By the gate. / Then you saw the best of it.
I'm sorry. / Don't be. / I am, though. / I know. Sit here a minute.
Can I do anything? / There's a horse wants brushing. / I'll do it. / Slowly. It doesn't like strangers.
{b.fallen} told me a joke on the way in. / Was it any good? / No. I'll tell you it one day.
You don't have to stay with them. / I know. / Shall I bring you something? / Bring a chair. And one for you.
Is there family? / A brother. / Do you want one of us to come with you? / Yes. I hadn't thought I would.
We'll put the name up. In the hall, with ours. / Spell it right. / Tell me how.
# rode.ours @hall r.r a.rode !a.rode.lost any plain
Did you see me? / When? / At the gate. / I was looking at the other end of the spear.
We're never going to hear the last of this. / From them? / From you. That's four times already.
Have you seen their beds? / I've been in one. / And? / I'm thinking of getting hurt.
My legs won't bend. / That's the saddle. / They won't unbend either.
You said we'd only be an hour. / It was an hour. Then there was the rest.
They keep thanking me. / So? / I don't know where to put my face.
Which of theirs was it, the one who gave me the water? / Why? / No reason. / Go and ask, then.
I dropped my good knife. / Where? / In somebody.
~Is the grey all right? / Eating. / And you? / Also eating.
# rode.ours.town @hall f.f a.rode !a.rode.lost any plain
Don't tell my sister about the ladder. / What ladder? / Exactly.
You ran past me. / I wasn't running at them. I couldn't stop.
They've got glass in the windows. / I saw. / All of them. / I saw, I said.
What day is it? / Washing day. / Oh, she'll kill me.
Were you scared? / No. / You were holding my sleeve. / It was a crowd. I didn't want you getting lost.
How much would a table like that be? / Don't. / I'm only asking. / You've got a table.
Is it very wrong that I enjoyed the pie? / Which one? / The one at the end. After. / No. I had two.
# rode.oursad @hall r.r a.rode.lost any plain
Who's telling them at home? / I will. / Do you want me there? / Stand at the gate. So I can see you.
We should have gone the other way round. / It wouldn't have mattered. / I know. Let me say it, though.
{a.fallen} still owes me for the boots. / Let it go. / I was never going to ask. I just liked having it.
Shall we go? / In a bit. / There's no hurry.
Who's got the horse? / It'll follow. It always followed.
Eat something. / You first. / I had some. / You had a look at it.
# rode.hurt @hall x.r b.rode.hurt any plain
Does it hurt? / Only when people ask. / Right. / Go on, ask me something else.
Hold still. / I am still. / Your foot's going. / It does that. It's an optimistic foot.
You'll have a scar. / Where people can see? / If you roll your sleeve up. / I'll be warm all winter, then.
They'll carry you home on a cart if you like. / I'll ride. / You'll fall off. / Then I'll want the cart.
# rode.hurt.town @hall x.f b.rode.hurt any plain
Drink that. / What is it? / Better not to know. / That's what they say about my soup.
How's the arm? / It's still there. I keep checking.
Is this your first one? / My first what? / Stitches. / I shut a door on myself once. This is worse. Not by much.
# rode.osric @hall a.r.steward b.rode any plain
I've put you down in the book. / As what? / I left the line empty. I couldn't find the word.
You'll take food for the road. / We've food. / That wasn't a question. It's by the door.
Your horses have had the good hay. / They'll be spoiled. / They've earned it. So have you, but we've no hay your size.
How many of you were there? / Why? / I'm counting bowls. I'd like to have it right.
We don't owe each other now. / No. / So the next time will only be a visit. / I'd like that.
# rode.cook @hall a.r.cook b.rode any plain
Another? / I couldn't. / That's what you said last time. / And I couldn't then, either.
You've been stood there a while. / It's warm. / Then hold this. / What is it? / A spoon. Stir.
# rode.again @hall x.r b.rode.again any plain
You've done this before. / I know where the bucket is now.
That's twice. / Who's counting? / Osric is. He's got a book.
# rode.empty @hall raidalone h.h any plain
I kept looking at the road. / Me too. / There wasn't anyone, was there. / No.
Who would have come, do you think? / I tried to make a list, after. / How long was it? / I didn't need the back of the page.
When did we last do somebody a good turn? / I don't know. / That's what I thought.
We should get out more. See people. / Now? / Not now. But before the next fire.
The light went right up over the hill. / Somebody must have seen it. / They'll have wondered whose it was.
`;
