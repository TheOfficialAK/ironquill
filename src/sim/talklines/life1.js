/* People talking about their lives (24 Dec, the owner: "the talk, not necessarily about work. about life too. natural
   language conversations"): the table, sleep, the body, mornings and evenings. The format is sim/lifetalk.js's: a topic is
   '# id conditions', each line under it one conversation, its turns parted by ' / ' (two people by turns unless a turn
   says A:, B: or C:), with its own conditions in [ ]. Private, as all the talk is: counts only in the docs */
export default `
# food.love any plain
What would you eat if you could have anything? / {b.food}. / Not even thinking about it? / I've thought about it for years.
You're smiling at your plate. / It's nearly {b.food}. / It's nothing like it. / Nearly, I said.
[own] My mother made {a.food} on name days. / Good? / I've been chasing it ever since.
If I go first, put {a.food} on the table and tell lies about me. / Big ones? / Enormous.
Somebody mentioned {a.food} and now I can't think. / Who mentioned it? / Me. Just now.
[ours] I could teach the kitchen to make {a.food}. / Could you? / I could stand there and be disappointed, anyway.
What's {b.food} like, where you're from? / Better. / That's all you've got? / Much better.
{b.food} again, is it? In your head? / Is it that plain? / You licked your lips at a wall.
You'd sell me for {a.food}. No, other way round. I'd sell you. / For how much of it? / One helping. A big one.
I had a dream about {a.food}. / Did you get to eat it? / Woke up with the spoon halfway.
[did.food.love] Still thinking about {b.food}? / I wasn't. / Sorry. / Well, I am now.
[did.food.love] I asked about your {b.food}. / And? / They laughed. Kindly.
# food.hate any
Do you want my {a.hate}? / Do you not like {a.hate}? / I like it over there. On yours.
What have you got against {b.hate}? / We've never got on. / It's food. / It's an insult with a crust on.
I found {a.hate} in my pocket. / How? / I hid it at supper and forgot I'd won.
Eat it. It's good for you. / So is falling in a cold river. / It's only {b.hate}. / Only, says you.
They made me finish my {a.hate} as a child. / Did you? / I'm still sitting there, in a way.
You gave your {b.hate} to the dog. / The dog was hungry. / The dog gave it back.
I'd fight anything in the dark. But {a.hate}? / It's soft. / That's what's wrong with it.
Try it. One bite. / I've tried it. / When? / Once. It was plenty.
There's {b.hate} on the way, I can smell it. / I'm not here. / You're sat right there. / Tell them I left.
You've pushed it all to one side. / I'm building something. / Out of {b.hate}? / A wall. To keep it out.
[did.food.hate] No {b.hate} today. I checked for you. / That's the kindest thing anyone's done all week.
[did.food.hate ours] Somebody told the kitchen about you and {b.hate}. / Was it you? / I may have shouted it.
# bread any plain
Pass the bread? / There's one bit left. / Halves? / Halves. You cut, I choose.
You always take the crust. / You always leave it. / So we're both happy. / First time for everything.
This bread's still warm. / Don't tell anyone. / Why? / Look behind you. That's why.
Who puts a wet cup down on the bread? / Someone with no upbringing. / Is that your cup? / ...Yes.
My gran could tell the weather from how the dough sat. / Was she right? / It rained a lot. So, yes.
Smell that. That's a loaf coming out. / I was asleep. / So was I. Now look at us.
I baked bread once. / How was it? / We used it to hold the door.
Is that butter? / It was. / You ate it on its own? / It was a small bit. Several times.
Tear it, don't cut it. / Does it matter? / It tastes sadder cut. / You're a strange one.
Yesterday's bread's better for dipping. / Today's is better for everything else. / Can't argue.
# meal.table meal any plain
Shove up. / There's room there. / There's a draught there. / There's a draught here, with me in it.
Is anyone sitting here? / Depends. Do you chew loudly? / Depends. Do you count?
Salt? / It's by your elbow. / Which elbow? / The one in the butter.
You've got something on your chin. / Here? / Other side. / Here? / No, that's just your chin.
You eat like someone's about to take it off you. / I had six cousins. Someone always was.
Slow down. It's not a race. / It was in our house.
Are you going to finish that? / Yes. / Are you sure? / I was.
Pass that down, would you? / Down where? / Anywhere nearer my mouth.
It's nice, this. All of us at one table. / Don't get soft. / I'm not. Pass the gravy. / There. Softie.
You've taken my spoon. / It was next to my bowl. / Next to is not in.
Don't talk with your mouth full. / Mmf. / That was a yes, was it?
I've had three bowls. / I saw. / I was hoping nobody was counting. / Everyone's counting.
[dinner] That's me done. I can't move. / There's pudding. / I can move a bit.
[lunch] Is that all you're having? / I'm saving myself for supper. / You had supper for breakfast.
[breakfast] Don't talk to me yet. / I only said good morning. / That's what I mean.
# breakfast breakfast any
What's in the porridge? / Oats. / And? / Hope, mostly.
You put salt in it? / Everyone puts salt in it. / Honey. Honey, like a decent person.
You're up. / My body is. / And the rest of you? / Still under the blanket. Lucky thing.
Did you sleep in those clothes? / I got ready early. / For today? / Yesterday, in fact.
Two eggs. That's all I ask of a morning. / There's one. / Then I'll ask again tomorrow.
Is it always this loud at breakfast? / You've only just sat down. / It was quieter before I listened.
Leave me the end of the honey? / I left you the pot. / There's nothing in it. / There's a smell.
I like the first cup best. / Of the day? / Of anything.
Who's singing? / That's the kettle. / It's better than you are. / It's had more practice.
You've porridge on your sleeve. / That's for later.
# supper dinner any plain
Long one, today. / They're all long. / This one had stairs in it.
Sit down before you fall down. / I'm fine. / You're holding your fork by the wrong end.
What did you do today? / Bits. / What sort of bits? / The sort you forget by supper.
That went down well. / You didn't chew it. / It knew where it was going.
Is there any more? / Hold out your bowl and look thin.
I always eat too much of an evening. / Then stop. / And waste the evening?
We never had enough of this at home, some winters. / And now? / Now I eat till it's rude.
Candle's going down. / Let it. I know where my mouth is.
Best bit of the day, this. / The food? / The sitting.
Quiet, aren't you? / Eating. / And after? / Then I'll be quiet and full.
# drink any evening
What are you having? / Whatever you're having. / I'm having water. / Then I'll have better than you.
One more and I'm off to bed. / You said that last time. / And I went to bed. In the end.
Is this ale or did someone rinse a boot? / Bit of both. / It grows on you. / That's what worries me.
To absent friends. / Who's absent? / The ones who owe us a round.
You're a cheap one. Half a cup and you're singing. / I was humming. / There were words.
I've gone off cider. / Since when? / Since the last cider.
My father said never trust a man who won't drink with you. / Mine said never trust one who will.
Hot milk. / Hot milk? / Laugh and I'll tip it on you. / ...Is there any more?
I'll be sorry in the morning. / Then stop. / I'll be sorry anyway. Pour.
How many's that? / Why, are you writing a book? / A short one, at this rate.
# sleep.snore any
You snore. / I don't. / You do. I counted. / You were awake counting? / Well, I wasn't asleep!
Was that thunder last night? / That was you. / It never was. / The shutters moved.
I threw a boot at you. / When? / About midnight. You said thank you.
I can sleep through anything. / We know. We've tried shouting.
Someone was grinding their teeth all night. / It could've been the mice. / Big mice.
How do you sleep on your back like that? / Like a good person. / Like a dropped plank.
You talk in your sleep, you know. / What did I say? / You were very firm with a goose.
You pulled my blanket off me. / You weren't using it. / I was under it!
[ours] I sleep better when there's a bit of noise. / Then you'd like my bunk. / I've heard. We all have.
[did.sleep.snore] Did I snore last night? / Honestly? / Honestly. / I slept in the hay.
[did.sleep.snore] I slept on my side for you. / I noticed. / Better? / It comes out of your ear now.
# sleep.none any plain
You look dreadful. / I've had three hours. / Bad dreams? / Bad mattress. And then bad dreams.
Can't sleep? / My head won't put itself down. / Come and sit. We'll be tired together.
I lay there all night going over it. / Over what? / Something I said at supper. In the spring.
Try counting sheep. / I did. One of them had an opinion.
Did you sleep? / In pieces. / Enough pieces? / Not to make a whole one.
I woke up and didn't know where I was. / And then? / Heard someone snore, and I was home.
I always wake just before dawn. / Worry? / Bladder. / Ah.
You were up in the night. / Thirsty. / You were stood at the window. / Thirsty and nosy, then.
What do you do when you can't sleep? / Listen to who's breathing. Then I can.
Old trick. Put your feet out of the blanket. / In this cold? / I didn't say it was a good trick.
# sleep.dream any
I dreamt I could fly. / Lovely. / I was late for something, though. Even flying.
You were in my dream. / Was I? / You were a cupboard. / A nice one?
Do you ever dream the same thing twice? / The one with the stairs. / Everybody's got stairs.
I dreamt we were all at my mother's table. / All of us? / She was cross about the boots.
What does it mean if you lose your teeth in a dream? / Money, my gran said. / Coming or going? / She never said.
I had a lovely dream. Then somebody rang a bell. / There's no bell at night. / Then who was at my door?
I never dream. / Everybody dreams. / Then I'm wasting mine.
I dreamt I was back in the lesson with no boots on. / What did you do? / Hid behind you. You had none either.
In mine I had {a.dream}. / And? / And it wanted mending. Even in the dream.
I dreamt it was already tomorrow. / How was it? / Much the same. You owed me a drink.
# bed.time night any plain
You're still up. / So are you. / I'm going now. / You said that an hour ago.
That's my eyes going. / Go on, then. / I'm too comfortable to go to bed. / I know that feeling.
Is that the last candle? / Leave it a bit. / Afraid of the dark? / Fond of the light.
I'll sleep when I've finished this. / What is it? / I've forgotten. That's how tired I am.
Quiet, isn't it? / Listen. You can hear the place settling. / Or a mouse. / Don't spoil it.
Last one to bed puts the fire down. / That's always me. / You always sit nearest it.
Tomorrow'll come whether you watch for it or not. / I like to be sure.
Whisper. They're asleep. / I am whispering. / You're whispering like a cart.
Night, then. / Night. / Aren't you going? / In a minute. You go.
What are you thinking about? / Nothing. / At this hour, nobody thinks about nothing. / Supper, then.
# morning.bad morning any
Don't. / I haven't said anything. / You breathed cheerfully.
Lovely morning. / Is it? / Birds and everything. / I'll have a word with them.
You're wearing it inside out. / It's a new way of wearing it. / Since when? / Since you said.
How long have you been up? / Since before the light. / Why? / I ask myself that. Every day.
I've put both boots on the wrong feet. / How far did you get? / Down the stairs and round the yard.
You need a wash. / I had one. / When? / There was a day with rain in it.
Someone's used my comb. / How can you tell? / It's got hair in it. I haven't got that colour.
Is it morning already? / It's been morning a good while. / Nobody told me. / The sun did. Twice.
I said I'd get up early and I did. / And how is it? / Overpraised.
Cold water on the face. Works every time. / I'd rather be tired.
# body.aches any plain
My knee says rain. / Your knee said rain last week. / It's not wrong. It's early.
What's that noise? / My back. / Is it meant to do that? / It never used to.
You made a sound when you sat down. / Everybody does. / Not that many sounds.
I've got a splinter. / Show me. / Don't press it. / I haven't touched it yet.
My hands are like bark. / Goose fat. Every night. / I'd smell like Midwinter. / You could smell worse.
There's a crick in my neck. / Slept badly? / Slept on a boot. / Yours? / I didn't ask it.
I think I'm getting a cold. / Don't breathe on me. / I have to breathe on someone.
You're limping. / It's the boot. / It's always the boot with you. / It's a bad boot!
Bend from the knees. / I'd have to be on speaking terms with them.
I used to jump off the hay loft for fun. / And now? / Now I think about it getting out of bed.
[winter] My fingers don't bend till noon. / Tuck them in your armpits. / At the table? / Under the table, then.
# wash any
When did you last have a bath? / That's a personal question. / It's becoming a public one.
You smell of roses. / It's the soap. / Who gave you soap? / I'm choosing not to be hurt.
I washed my shirt. / It's still got the stain. / It's a clean stain.
Somebody's left wet socks by the fire. / They're drying. / They're cooking.
I like the first minute of a hot bath. / And the second? / I'm usually asleep by the second.
Do I smell? / Of what? / Generally. / ...Compared with who?
I cut my own hair. / I thought you'd been in a fight. / With my own hair, yes.
There's no hot water left. / Someone was in there an hour. / I was thinking! / You were singing.
Whose towel is this? / Everyone's, by the look of it.
You've missed a bit. / Where? / Neck. And ears. And I'd start again, honestly.
# clothes any
Do you ever darn those? / It's mostly darn now. There's hardly any sock.
Is that new? / It's old, but I've washed it. / It suits you. Clean.
You've a button hanging. / It's been hanging since summer. / Brave little button.
Can you sew? / I can stab cloth till it gives in.
I had a good coat once. / What happened to it? / I lent it. / Who to? / If I knew that, I'd have a coat.
These boots have been resoled four times. / So whose boots are they now? / Don't. I'll be up all night.
Does this colour look all right? / On you? / On anyone. / Oh. No.
You wear that hat indoors. / It keeps my thoughts warm. / Both of them?
I've got a hole in my pocket. / Lose anything? / Not yet. I'm keeping an eye on my leg.
My mother would weep if she saw this collar. / Mine would've boiled it with me in it.
[winter] How many shirts have you got on? / All of them.
# kitchen.nell @hall nell
Nell gave me the big slice. / She never gives me the big slice. / You called her pie interesting.
What did you say to Nell? / I said it wanted salt. / You said that? To her face? / I was near the door.
I peeled onions for Nell all morning. / What did you do wrong? / Why does everyone ask that?
Nell's humming. / Good humming or bad? / There's a knife in it. / Bad, then.
She threw a ladle at me. / Nell? / I only lifted the lid. / You're lucky it was the ladle.
If Nell ever leaves, I'm going with her. / As what? / As a customer.
There's a pie cooling on the sill. / No. / I only said it was there. / I know how you say things.
Nell says I'm too thin. / Nell says that to the horses.
I told Nell it was the best stew I'd had. / Was it? / It is now. Look at this bowl.
Do you think Nell knows who took the tart? / She looked at me. / Was it you? / That's not the point.
# food.cook any
Can you cook? / I can heat things. / That's not cooking. / It's halfway there.
My soup caught fire once. / Soup? / I know. People still ask.
What's the secret to a good stew? / Go away and leave it alone. / Same as me, then.
I make one dish. / Is it any good? / It's one dish.
My aunt put cloves in everything. / Everything? / We had to check the tea.
You can't rush onions. / You can shout at them. / Does it help? / Me, yes.
Never trust a thin cook. / Never trust a cook who says never trust a thin cook. / Is that a saying? / It is now.
[own] I tried to make {a.food}, my mother's way. / How was it? / I wrote to say sorry.
Taste this. / What is it? / Just taste it. / That's not an answer, that's a warning.
Is it meant to be that colour? / It was a different colour before. / Better or worse? / Earlier.
# fire.side evening any plain
Budge up, you're hogging the fire. / I was here first. / You were here yesterday first too.
Look at that. You could stare at it all night. / I have. / See anything? / Fire, mostly.
My father could make a fire in the rain. / Mine could put one out just looking at it.
Warm? / Front, yes. Back's in the north. / Turn round, then. / Then I'd have to look at you.
Put another log on. / You put it on. / I'm nearer to being asleep.
There's a face in the coals. / Where? / Gone now. Looked like you. / Handsome? / Hot.
It's good to have somewhere to come and be bored. / That's a funny thing to say. / Is it? Think about it.
Nobody talk for a minute. / Why? / Just listen to it crackle. / ...That's nice, that.
Mind your boot, it's smoking. / So it is. / Aren't you going to move it? / It's warm at last.
We had one fire for nine of us. / Cosy. / That's one word.
# tea any plain
Kettle's on. / You're a saint. / I'm thirsty. It comes to the same.
Nettle tea. / Is it nice? / It's hot. / That's not what I asked.
You've let it go cold again. / I like it cold. / You've never once liked it cold.
Mint or the other one? / What's the other one? / Nobody knows. It was here when we came.
My gran read the leaves. / What did she see? / Leaves, mostly. She was very honest.
Is this your cup? / It's got a chip in it. / So? / So it's mine. I know that chip.
Two hands round a hot cup. That's all I need. / That and a chair. / And a blanket. / And quiet. / Sorry.
Sit. Drink it. Then tell me. / There's nothing to tell. / Then just drink it.
`;
