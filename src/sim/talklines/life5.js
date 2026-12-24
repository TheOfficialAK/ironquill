/* What is going on for them now: wounds, gear, new hands, the guild's days, the Company away, raids and rivals. Every
   topic here is about something, so each names what must be so before it is said (sim/lifetalk.js has the format) */
export default `
# now.hurt a.hurt plain
~How's it healing? / It itches. / That's good. / Nobody who says that has ever had the itch.
~Let me see. / It's only a bandage. / It's a very big only.
~Does it hurt? / When I laugh. / I'll be dull, then. / You've been practising.
~You should be lying down. / I've counted that ceiling. There's nothing new on it.
~Who's looking after you? / Everybody. That's the trouble. I've had four soups.
~Can I get you anything? / Yesterday. / I'll see what they've got.
~You gave us a fright. / I gave me a fright.
I keep reaching for things with the wrong hand. / Here. / I can do it! / I know you can. Here.
~You were lucky. / I know. / I mean it. / So do I. I've not stopped thinking about it.
Don't make me sneeze. / I wasn't going to... / You're holding pepper!
[did.now.hurt] ~Better? / Better than when you last asked. / Which was? / At breakfast. You ask a lot.
[did.now.hurt] ~I brought you a cushion. / I've got three. / Now you've four. Don't argue.
# now.bothhurt a.hurt b.hurt plain
What've you got? / Ribs. You? / Arm. / Swap? / How would we swap?
We're a fine pair. / Between us there's one good person.
Race you to the door. / Ready? / ...I've not got up yet. / Nor me.
Does yours ache when it rains? / Mine aches when people ask. / Sorry. / There it goes.
You take that side and I'll take this side, and we might get the lid off. / On three? / I can't count and pull.
# now.mended a.mended any plain
~Look at you, up and about! / I walked to the well. / And back? / Let's not run before we can walk.
~Bandage off? / This morning. / How is it? / Pale. It's like having someone else's arm.
I'd forgotten what stairs were like. / And? / I preferred forgetting.
~First thing you did? / Had a proper scratch. / Was it good? / I nearly wept.
~You're not to lift anything. / I lifted a cup. / Was it full? / ...It was when I started.
# now.scar a.scar plain
~Does it bother you? The scar? / I forget it's there. Then I see somebody seeing it.
~It suits you. / Don't. / It does. It makes your face look finished.
~Children always ask. / What do you tell them? / A different thing every time. Last time it was a swan.
I don't like people being careful round me. / All right. Your hair looks dreadful. / Thank you.
~Do you ever dream about it? / Less. / That's something. / It's a lot, some nights.
# now.gear a.gear any plain
~Is that new? / Don't touch it. / I'm only looking. / You're looking with your fingers.
~You keep turning it to the light. / Do I? / You've not looked at your dinner once.
~Does it fit? / It will when I've grown into it. / You're a grown... never mind.
~What'll you do with the old one? / Keep it. / What for? / We've been through things together.
~You slept with it on. / I did not! / You've got the buckle printed on your face.
I'm nearly afraid to use it. / It's made to be used. / I know. But look at it.
~Show us, then. / There. / Ooh. / That's the noise I was hoping for.
~It squeaks. / It's new. / Squeaks are for boots. / Then it's got something in common with yours.
[did.now.gear] ~Still pleased with it? / I've stopped waking up to check it's there.
# now.higher a.level any plain
~You look taller. / I'm standing up straight. / Since when? / Since they told me well done.
Everybody clapped me on the back. / That's nice. / It's bruised.
~Do you feel any different? / A bit. / How? / I walked into the room and nobody told me to shut the door.
~You've come on. / Do you think so? / I only say it once. Remember where you were sitting.
What do I do now? / Same as before, only people will watch. / I liked it better before.
# now.green a.green any plain
How long till you stop feeling stupid? / I'll let you know.
I put it on backwards. / Everyone does. / Did you? / I put it on Osric. Don't ask.
They all know what they're doing. / They look like they do. / Isn't that the same? / It's most of it.
[a.out] ~You held on out there. / I shut my eyes. / That's allowed, the first few times. Just the one eye, next time.
What's the one thing I should know? / Dry socks. / Really? / Everything else, you can borrow.
I nearly dropped my sword. / On your foot? / On yours. / ...Thank you for not.
Will you show me again? / That's the fifth time. / I nearly had it on the fourth.
Were you ever this bad? / Worse. / Honestly? / There's a dent in that wall with my name on it.
# now.vet a.vet b.green any plain
~How many of these have you done? / Enough to know which knee to kneel on.
~Tell me about the old days. / Colder. Smaller. More turnips.
~What's your secret? / I sit down whenever there's a chair.
~You make it look easy. / You only see it from the front.
~You're doing fine. / How can you tell? / You're asking. The ones who don't ask, I worry about.
~Did you ever want to give up? / Every wet morning. / What stopped you? / By noon it's usually dry.
# now.fresh a.fresh any plain
~Have you got a bunk? / I've got half of one. / Who's got the other half? / I was hoping you'd tell me.
What do I need to know? / Don't sit there. / Why? / You'll find out. Everyone does.
I can't remember everyone's name. / Just say you there. We answer to it.
It's bigger than I thought. / The hall? / The breakfast.
Do they always argue like that? / That's them being friends. / What's it like when they're not? / Quiet.
I got lost looking for the wash house. / Where did you end up? / In with a horse. / Did you wash? / It did.
Do you think they like me? / They've started being rude to you. That's a good sign.
I keep waiting for someone to say there's been a mistake. / Sit down. Eat. Nobody's sending you anywhere.
~Where were you before? / Somewhere else. / And now? / I put my bag down. That's all I know so far.
Is it always this loud? / This is quiet. / Oh. / You'll get to like it. Or you'll go deaf.
# now.captain a.captain any plain
They all look at me before they do anything. / That's what being captain is. / Even eating?
~How do you get them to listen? / I talk quietly and they have to lean in.
~Is it lonely, being captain? / It's never lonely. I'd pay for lonely.
~You've got a captain's face on. / What does it look like? / Like you're counting people.
~Do you miss being one of them? / I miss moaning about the captain.
~What's the hardest bit? / Pretending I've already thought of it.
# now.squad samesquad any plain
You always take the left side. / You always take the right. / We'd be lost if anyone ever changed.
Who had my cup? / It's a squad cup. / Since when? / Since it left your hand.
If we had a name, what'd it be? / The Late Ones. / That's not very fierce. / It's true, though.
I know what you'll say before you say it. / What am I about to say? / That I don't. / ...That's not fair.
We've been worse. / When? / Give me a minute. / That bad? / I'm choosing.
You were quick today. / I had you shouting behind me.
You two know each other well. / Too well. I know what's in those pockets. / And I know what's in yours!
# now.alone a.solo any plain
~Don't you want to be in a squad? / I'd like to be asked. / I'm asking. / Then I'll think about it.
~You sit on your own a lot. / I was here first. Everyone else sits somewhere different.
~Whose table are you at? / Anybody's. / Then you're at ours. Shift up.
I never know who to stand next to. / Stand next to me. I'm always warm.
# now.training a.act.train any
~Hit it like you mean it! / I do mean it! / Tell your elbow.
~You're dropping your shoulder. / I'm resting it! / Rest it higher up!
~How many's that? / Forty. / You started at thirty! / I counted the ones I thought about.
~You're all wrists. / They're good wrists!
~Again? / Again. / My arm's coming off. / Use the other one while you look for it.
~Water? / In a minute. / That's what you said before you fell over.
~That was good. / Was it? / Don't stop to enjoy it!
~You've got sawdust in your hair. / Is it winning? / It's level.
# now.resting a.act.sit any plain
Is there any better feeling than taking your boots off? / Taking them off and not having to put them back on.
~You've been there an hour. / I'm busy. / What with? / This.
~Is that chair comfortable? / I'd tell you, but you'd want it.
~What are you looking at? / Nothing. It's lovely. You should try it.
~Move your feet. / Where to? / Off me. / They like it there.
~Can I sit with you? / If you don't want anything. / I don't want anything. / Then you can sit.
I should get up. / Why? / I can't remember. / Then you shouldn't.
You're in my light. / You're reading with your eyes shut. / I still notice.
# now.fishing a.act.fish any plain
~Anything? / Ripples. / Is that good? / It's something to look at.
~What are you using? / Bread. / And what have you caught? / Wet bread.
~You've been here since morning. / So's the fish. We're getting to know each other.
~Do you even like fish? / Can't stand it. / Then why... / Look round you. Listen. That's why.
Shh. / I didn't say anything! / You breathed like a splash.
There's one! / Where? / Gone. You pointed at it.
# now.pipe a.act.pipe any plain
~That smells of old rope. / It's a good leaf! / From a good rope.
~Can you do rings? / Watch. / That's a cloud. / It's a ring having a rest.
~My father smoked one like that. / Does it bring him back? / A bit. The cough, mainly.
~You'll ruin your chest. / It was ruined when I got it.
# now.cards a.act.cards any
Whose turn? / Yours. / It was mine last time! / Then why've you still got all your cards?
You looked! / I glanced. / You leaned over! / It was a long glance.
I'm out. / You can't be out. You've been losing all night. / I'm out of buttons.
Shuffle properly. / I am! / I can see the queen from here. She waved.
# now.pray a.act.pray plain
~Am I disturbing you? / Sit. There's room for two quiets.
I lit one. / Who for? / I couldn't choose. I said everyone.
~It's cool in here. / That's why half of them come. / And the other half? / To see who's in the first half.
~I don't know the words. / Nor did I. Say whatever's nearest.
# now.serve s.h a.act.serve any plain
~Is there any left? / There's what's on the bottom. / That's the best bit! / That's what I tell people.
~Smaller. / That is a small one. / Then a smaller small one. / You'll be back.
~You gave them more than me. / They said please.
Mind, it's hot. / How hot? / You'll know.
# now.sweep s.h a.act.sweep any plain
Lift your feet. / I've only just put them down.
~You've missed a bit. / I've left it. For you.
Who walks mud through a clean hall? / Someone with muddy boots. / Lift them up. / ...Ah.
~You swept it all behind the door. / It's a big door.
# now.meal.staff cookhere meal any
C: Who said it wanted salt? / A: Not me. / B: Not me. / C: It was a voice just like yours.
C: There's seconds. / A: Is it the same? / C: It's what's left of the same.
C: Eat it while it's hot! / A: It's very hot. / C: Then you know I mean it.
C: Did you like it? / A: I licked the bowl. / C: I know. I saw. So did everybody.
# now.guard x.h a.act.guard any plain
~Anything out there? / A fox. A long time ago. / Friendly? / It didn't stop to say.
~How do you stay awake? / I stand on one leg. / Does that work? / No, but falling over does.
~Cold? / I stopped feeling my toes before you were up.
~What do you think about, all that time? / Pies. Then my mother. Then pies.
Who goes there? / You can see who it is. / I still like saying it.
~Is it always this quiet? / Say that louder and it won't be.
# now.lateguard x.h a.act.guard night any plain
~What was that? / An owl. / And that? / Me. I've got a cold.
~When does your relief come? / When they've finished pretending to be asleep.
~I brought you something hot. / You're my favourite. / You say that to everyone with a cup. / I mean it every time.
You see odd things, this time of night. / Such as? / You, carrying a chicken. / Forget you saw that.
# guild.build build any
What are they putting up over there? / Something with a roof, by the noise of it.
That hammering started before the birds. / The birds have complained.
I stood on a nail. / Was it one of theirs? / It's one of mine now.
Is it straight? / Shut one eye. / Now it's straighter.
They said it'd be done soon. / They've been saying soon since the first stone.
I handed them a plank and now I think I built it. / Which plank? / That one. The good one.
There's dust in my cup. / That's not dust, that's progress. / It tastes of ceiling.
Do you ever watch them work? / For hours. It's restful, other people's work.
# guild.site.done newroom any plain
It still smells of new wood. / I like it. / In a month it'll smell of us.
Have you been in it yet? / I went in and stood there. / And? / It echoes. It wants people.
It's grand, isn't it? For us? / I keep wiping my feet.
# guild.coaway coaway any plain
Any word? / Not yet. / They'll be all right. / I know. I'm only asking.
It's quieter without them. / Do you miss them? / I miss having someone to blame.
What do you think they're eating? / Something out of a bag. / Poor things. Pass the pie.
I always count the days when they're gone. / Does it help? / No. But I'd know if I stopped.
Do you ever wish you were out there with them? / Every time. Till it rains.
Osric keeps going to the window. / He says he's looking at the weather. / There's no weather.
They'll come in hungry. / They always do. / I'll save some. / You ate it. / I'll save some more.
Someone's kept their chairs for them. / Who? / I don't know. Nobody's sat in them.
What if they... / Don't. / I was going to say, what if they're enjoying it. / Oh. Then I'll be cross.
# guild.cohome cohome any plain
It's louder with them in. / I'd got used to the peace. / Do you want it back? / No.
Have you heard the story yet? / Which one? / Both. They don't match.
They've eaten everything. / They've been living on hard biscuit. / So they said. With their mouths full.
Isn't it good to see all the pegs full? / Mine's got somebody else's hat on it.
Did you see the state of those boots? / I smelled them first.
Did they bring you anything? / Washing.
They sleep like stones when they're back. / They snore like stones, too. / Stones don't snore. / Exactly.
# guild.coback coback any plain
You're back! / Most of me. My feet are still coming.
How was it? / Long. / Is that all we get? / Let me sit down, and it'll get longer.
Did you miss us? / I missed that chair. / We were in it. / Then I missed you too, a bit.
You're thinner. / It's the light. / Sit. Eat. It's not the light.
What did you bring back? / A blister and a good story. / Can I see it? / The story? / The blister.
# guild.squadsout squadsout any plain
Half the beds are empty. / I tried three. / And? / Yours is still the worst.
Who's out? / Look for the missing mugs. That's how I tell.
It's strange, laying fewer places. / I always lay one too many. For luck.
Do you think they're cold tonight? / Some of them are always cold.
Someone ought to feed that cat while they're out. / Someone is. Look at the size of it.
# guild.won won any
Did you see the look on their faces? / Whose? / Everyone's. Mine, too, I think.
Drinks are on you. / Why me? / You said if we won. / I said if YOU won!
I can't stop grinning. / I know. It's like sitting next to a lamp.
Say it again. / Say what? / That we won. / We won. / I like that.
What'll you do with your share? / Pay you back. / And then? / Borrow it again.
It went well, didn't it? / It went. / That's you being pleased, is it? / This is me dancing.
# guild.lost lost plain
We'll get them next time. / I know. / You don't sound like you know. / Ask me tomorrow.
You're going over it again. / If I'd only... / You were where you should've been. I saw you.
Nobody's eating. / I'm not hungry. / Nor me. Have half of this anyway.
It wasn't your fault. / Somebody'll have to say it a few more times.
What do we do now? / We sit here. Then we go to bed. Then it's another day.
Sorry I shouted. / I shouted too. / Did you? I couldn't hear over me.
Funny how loud a spoon is. / When nobody's talking? / Yes. Say something. / Something.
# guild.downed grave plain
Have you been up to see them? / I sat a while. / Did they know you? / They squeezed my hand.
I can't stop listening for the stairs. / The healer said to let them sleep. / I know what the healer said.
Eat something. / In a bit. / You said that this morning. / I'm all right. I'm just waiting.
They'll be moaning about the soup by the end of the week. / I'd give a lot to hear them moan.
I keep nearly telling them things. / Tell me. I'll pass it on. / It's nothing. It was about the dog.
# guild.raidsoon raidsoon plain
Can't settle? / I keep looking at the gate. / So does everyone. Look at their heads.
Have you ever been in one? / Once. / What's it like? / Mostly waiting. Then very quick.
Where will you be? / By the door. / I'll be behind you. / Good. Bring a bucket.
I wrote a letter, in case. / In case what? / In case I need reminding who to be cross with.
They'll be sorry they came. / Do you think so? / I think so if I say it out loud.
Eat now. / I'm not hungry. / Nobody ever says, I wish I'd fought that on an empty stomach.
Sharpen that much more and there'll be nothing left of it. / I know. It's my hands. They want a job.
# guild.raidwon raidwon any
I'm still shaking. / That's just your body catching up. / It's late. / It always is.
You had soup on your helmet. / I was having my supper! / You fought well, for someone with a spoon.
My ears are still ringing. / What? / I said my... never mind. / WHAT?
They ran! / They did. / Did you see the one who dropped his boot? / I've got it. It's a good boot.
We held. / We did. / I didn't think we would. / Nor me. I wasn't going to tell you till now.
I've found three buttons that aren't mine. / Keep them. You've earned a button.
# guild.raidlost raidlost plain
Is it all gone? / Not all. / Enough. / We're still here to be angry about it.
I should've been quicker. / So should I. So should the wall.
It feels different in here. / Like someone's been through your pockets. / That's it. That's just what it is.
Help me with this? / What is it? / I think it was a table.
Leave the sweeping. / I can't sit. / Then give me the other broom.
# guild.poor poor any
Turnip again. / It's a different turnip.
Osric's turning the candles upside down to use the other end. / Does that work? / He's got wax in his hair.
Are we all right for money? / Osric smiled at me. / Oh dear.
Mend it, don't buy it. / That's what my mother said. / She'd do well here.
I found a coin in the yard. / What did you do? / I gave it to Osric. He had to sit down.
# guild.rich rich any
New curtains. / In the barracks? / I know. I don't know where to look.
I'm frightened of the good plates. / Eat over the bench. / I'm frightened of the bench now, too.
We never used to have butter on both sides. / Nobody has butter on both sides. / I do.
Do you ever think it'll all go? / Then we'll go back to turnips. I know how to do turnips.
# guild.feast feast any
What's all this for? / Does it matter? There's a cake.
Save me a dance. / You can't dance. / Save me a sit down, then.
I've eaten too much. / There's a pig coming. / I'll make room.
Who's that singing? / That's Osric. / It never is! / Third cup.
I love it when it's like this. All the lamps. / Don't cry in the gravy.
Have you tried the red one? / Which? / The one you won't remember trying.
Someone should make a speech. / Sit down before they think you mean you.
Same again next year? / Same again tomorrow, if there's any left.
# guild.cult cult plain
Do you still leave your boots by the bed? / Laced and ready. / Me too. I don't tell the young ones why.
There was ash on the sill this morning. / From the hearth. / I hope so.
What do you suppose they want? / To be frightened of. It costs nothing to keep them short of it.
My mother writes that they bar the door at night now. / Does she sound scared? / She sounds cross. That's how I know.
I used to like bonfires. / You will again. / Do you think so? / We'll light one ourselves, when it's done.
Talk about something else. / What? / Anything. / ...I had an egg with two yolks. / There. That's better.
# guild.rivals rival any
Have you seen {rival}'s new cloaks? / Lovely. / Whose side are you on? / I'm only saying. Nice stitching.
I met one of {rival}'s lot at a market once. / What were they like? / Same as us. Louder boots.
Would you ever go over to {rival}? / Do they have better beds? / I don't know. / Then no. But find out.
They say {rival} have a fountain. / We've got a well. / It's a very good well.
My cousin's friend's in {rival}. / What do they say about us? / That we eat well and sing badly.
# guild.wage payday any
There it is. / It's lighter than I thought. / It always is. It's heavy going out.
What'll you buy? / Socks. / Is that all? / I've been thinking about those socks for weeks.
You've hidden it already? / I've forgotten where already. / That's very safe.
# guild.level a.vet b.vet any plain
There's not many left who remember that. / There's you and me. / We ought to write it down. / You write. I'll correct you.
Do you count them? The old ones? / Every time there's a feast.
What would we have been, if not this? / Fatter. / Happier? / Ask me when I'm fatter.
We've got old at this. / Speak for yourself. / You groaned when you sat. / I groaned for both of us.
# guild.trophy r.trophy @hall any
Do you ever feel its eyes on you? The one by the door? / It's stuffed. / It's stuffed and it's looking.
Who dusts them all? / Someone brave with a feather.
I say good morning to the big one. / Does it answer? / Not yet. I'd leave if it did.
They look smaller up there. / They were bigger when they were running at us.
# guild.chapel r.chapel @hall any plain
There's always a candle lit in there. / Brother Aldo? / I've never caught him doing it.
I go in to sit down. / Is that all? / Sometimes it turns into something else.
The bench in the chapel's the best place for a sleep. / You never! / Brother Aldo put a blanket on me.
# guild.forge r.forge @hall any
Hadrik let me have a go with the hammer. / And? / He took it back.
Warmest spot in the place, the forge. / And the loudest. / You can't have everything.
What's Hadrik like when he's off? / I've never seen it. I think he hangs up on a hook.
I asked Hadrik for a nail. / Did he give you one? / He gave me a talk about nails. Then he gave me one.
# guild.archive r.archive @hall any plain
Mira shushed me. / What for? / Thinking, I believe.
There's a book in there nobody's opened in a hundred years. / How do you know? / I opened it. It sighed.
I like the smell in the archive. / Dust? / Old people's thoughts. And dust.
# guild.infirmary r.infirmary @hall any plain
Old Ysa told me to stick out my tongue. / Why? / So I'd stop talking.
She gave me something brown. / What was it for? / She said it was for asking questions.
Nurse Tilly says I've got nice veins. / Is that good? / I didn't sleep.
The beds are softer in the infirmary. / Don't you dare. / I've only got a small cough...
# guild.barracks @hall night any
Who's got my blanket? / Whose is it, really? In the dark? / MINE.
Somebody's talking in their sleep. / What about? / Cheese. Listen. It's getting good.
There's a draught. / Shut your mouth, then. It's coming from there.
Are you awake? / No. / Good. Listen...
Top or bottom? / Top. Then nobody can fall on me. / It's you who fell on me!
# guild.wash r.infirmary @hall any
Liesel nearly had my shoulder off. / Did it help? / I can look left again!
I fell asleep in the steam. / How long? / Look at my fingers. / You look like a plum.
Birch twigs. They hit you with them. / On purpose? / You're supposed to say thank you.
# guild.garden day @hall any plain
Pell caught me on the grass. / What did he say? / Nothing. He just looked at the grass, and then at me.
Beans are up. / You said that like they're yours. / I walked past them every day. I encouraged them.
There's a bench by the roses nobody knows about. / I know about it. / So that's whose apple cores they are.
Pell talks to the slugs. / What does he say? / I'd not repeat it.
# guild.osric own @hall any
Osric looked at my boots. / And? / He wrote something down.
Have you ever seen Osric run? / Once. Someone dropped a purse.
What does Osric do for fun? / He counts it twice.
I told Osric a joke. / Did he laugh? / He asked what it cost.
He's not so bad. / Osric? / He paid for my mother's roof and made me swear not to tell. / You've just told me. / ...Oh.
You can hear his pen from here. / That's a cross pen. / That's a wages pen.
`;
