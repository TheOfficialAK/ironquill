/* Other guilds' people and treasure hunters met inside a dungeon: with ours (met: b is one of theirs, with anybody of ours;
   with: going along together for now) and among themselves, ours near enough to hear (theirs: every voice is theirs).
   sim/deeptalk.js has the format. Private. */
export default `
# met.hello met
Are you staying long? / As long as it lasts. You? / Till we're bored or rich.
~You're quieter than I expected. / We're tired. / Oh, good. So are we.
Is it dry, the way you came? / Dry-ish. / That's a no. / That's a no.
~Is this your first time in here? / In this one. / Us too. Don't tell the others I said.
Do you know where you're going? / More or less. / Which? / Less.
~Mind that slab. It wobbles. / Which slab? / That one. The one you're on.
You've got mud on you. / You've got mud on you. / Same mud? / Same mud, I'd say.
~Nice to see a face with skin on it. / That's a low bar. / You haven't seen what we've seen.
Did you hear singing, earlier? / That was us. / Oh. It was... loud. / Thank you.
[under] ~What time is it, up there? / No idea. Supper time? / It's always supper time down here.
# met.guild met guildfolk
What's it like, at {b.guild}? / Draughty. Good people. Bad stairs. / Ours has bad stairs too.
~You're with {a.guild}, aren't you? / We are. / I thought so. You look the sort.
How many are you, back home? / Too many at breakfast. / It's the same with us.
~Is your cook any good? / Very. / Hm. Ours does a thing with turnips. / I'm sorry.
Do they let you choose where you go? / Sometimes. / And this time? / This time we lost the toss.
~Do you get your own bed, at yours? / We do. / Your own? With nobody in it? / Just me.
Who does your washing? / We take turns. / Whose turn is it? / Can't you tell?
~What do people say of us, at yours? / Nice things. / Really? / Well. Things.
What made you join {b.guild}? / They asked. Nobody else had. / That's a good enough reason.
~Does your lot sing on the road? / Badly. / Ours too. We should never meet on a road.
# met.warm met guildfolk warm
Your people were good to ours, once. / Were we? Good. I like us. / So do we, mostly.
~If you're ever near our hall, knock. / Is there soup? / There's always soup.
It's good it was you lot. / Who did you think it was? / Something with more legs.
~We tell people about you. / What do you tell them? / That you wave.
We ought to do this on purpose, one day. / What, get lost together? / Exactly that.
~Tell your lot we said hello. / Which one of you? / All of us. It's cheaper.
# met.cold met guildfolk cold
You're a long way from your own hall. / So are you. / ...Fair.
~We're not here to make friends. / Good. We've got some. / ...How many?
I know that badge. / Then you know to mind your purse. / I was going to say that.
~Your guild still owes ours an apology. / What for? / I don't know. I was told to mention it.
Shall we agree not to talk about it? / About what? / Good. That.
~You keep to your side. / Which is our side? / The one with the puddle.
We've no quarrel with you. Just your guild. / I am my guild. / Then stand a bit further off.
# met.raider met s.raider
You're a rough-looking lot. / Thank you. We work at it. / It shows.
~We don't usually ask first. / What do you usually do? / Not ask.
Do you ever just knock? / On what? / On a door. / What, with a hand?
~Your locks at home. Are they good? / Why? / Just making talk. / Make some other talk.
# met.tradeguild met s.trader
Do you count everything? / Only what there is. / What have you got so far? / Eleven pots and a bad feeling.
~What did you pay for those boots? / I'm not telling you. / That much? Oh dear.
Is it true you weigh your bread? / Before and after. / After what? / After somebody's been near it.
~I could sell you this wall. / It isn't yours. / It wasn't yesterday, either.
# met.builder met s.builder
What are you looking at? / That arch. Look at it. No mortar. / I'll take your word.
[under] ~Somebody cared about this ceiling. / It's dripping on me. / It's a very old drip. Be kind.
Do you do this for the walls? / Partly. / And the other part? / The floors.
~Don't lean on that one. / Why? / It's only being polite, that pillar.
# met.glory met s.glory
~Have you heard of us? / I don't think so. / Really? There's a song. / Is it a long one?
Do you always stand like that? / Like what? / Like there's a painter in the room.
~Who tells it, when you get home? / Whoever's awake. / We've got somebody for that.
What's the biggest thing you ever fought? / How big can you spread your arms? / This big. / Bigger.
# met.with met with
We could get used to this. / Don't. We've got to share the money. / Oh. Yes.
~You go first a lot. / Somebody has to. / Not where I come from. We draw straws.
Are you all right at the back there? / Lovely. You're blocking the wind.
~How do you tell each other what to do? / We shout. / We shout too! What do you shout?
You're quite good at this. / Say it louder. My lot are listening.
~That was us, that noise. Not a monster. / What was it? / Lunch.
Shall we go left or right? / What do you usually do? / Argue. / Let's do that.
~I can't tell your lot apart yet. / I'm the one with the headache. / Got it.
Tell me if I'm in your way. / You're in my way. / ...Kindly, I meant.
~We'd have been a week in here, alone. / You'd have managed. / We'd have managed slowly.
# met.withfought met with fought
You didn't have to step in there. / We were passing. / Pass by again, any time.
~Did we get in your way? / Once. You said sorry, though. / I did. I was brought up well.
Whose was that last one? / Yours, I think. / I thought it was yours. / Let's say it fell over.
~Is everybody of yours still standing? / Everybody of ours. Yours? / One's sitting. By choice.
You fight like you've done it before. / So do you. / I've only ever done it before.
# met.watching met watching
Are you just going to stand there? / That was the plan. / It's a bit odd. / You get used to it.
~Don't stop. You were doing well. / It's hard with you looking. / I'll look at the wall, then.
What are you writing down? / Nothing. / You're writing. / I'm drawing. You've got a nice nose.
~Do you always check behind the door? / Always. / Oh, that's clever. We never do.
You could carry something, you know. / We're only watching. / Watch this bag, then.
~We've a wager on, about you. / What's the wager? / I can't tell you. It'd spoil it.
How long have you been following us? / Since the stairs. / Which stairs? / ...All the stairs.
~Is it always this slow? / It's careful. / Oh. Is that what that is.
# met.followed met followed
You came all this way behind us? / You left the doors open. It seemed rude not to.
~We stepped over a lot, getting here. / Sorry about the mess. / No, no. It was restful.
Was there anything left back there? / Dust. A shoe. / That's my shoe! / I left it where it was.
~You've been busy. / We had a good morning. / We had a very quiet one.
Didn't you want to go in first? / We overslept. / You overslept? / One of us did. We don't talk about it.
~We could follow you all day. It's lovely. / We're not a road. / You're better than most roads.
# met.trading met trading
Is that a fair price? / It's a price. / That's not what I asked. / I noticed.
~Go on, feel the weight of it. / It's heavy. / That's quality, that is. / It's a rock.
What's in the other bag? / Nothing. / It moved. / It's nothing you'd want.
~Two for that. / One. / Two, and I carry it to there. / ...All right, two.
Where did you get these? / Here and there. / More here, or more there? / Mostly there.
~I shouldn't let it go for this. / Then don't. / No, no. Take it. I've started now.
# met.needy met m.needy plain
How long have you been down here? / Since yesterday. I think. What's today? / Tomorrow, then.
~We did have a map. / What happened to it? / We had a fire, as well.
Can you walk? / If you point me at the way out. / That way. Lean on the wall.
~You didn't have to stop. / Yes we did. / ...Yes. Thank you.
Have you eaten? / We had half a biscuit. / Today? / Between us.
~I won't forget your faces. / You can hardly see them. / I'll remember the shape.
# met.neutral met m.neutral
We'll take that side, if you like. / We were going to take that side. / Then we like this one.
~Nothing to see over there. / Is there nothing, or do you want us not to look? / Bit of both.
Busy down here today. / Isn't it? We'll need a queue.
~I'd shake your hand, but mine's sticky. / With what? / I'd rather not know.
Are you nearly done? / Nearly. You? / Nearly. / Good. ...After you.
# met.greedy met m.greedy
Did you leave us anything? / We left you the walls. / That's kind. / We couldn't lift them.
~What have you found? / Nothing much. / What sort of nothing? / The light sort.
Your bag's clinking. / It's my knees. / Your knees are clinking? / I'm not well.
~First one to see it owns it. / Who says? / I saw the rule first.
# met.hunters met hunters
Do you do this every day? / Not feast days. / What do you do on feast days? / Different hole.
~No guild, no hall, no one to tell us off. / Isn't it lonely? / ...It's very quiet.
What's the best thing you ever found? / A door. / A door? / It went out.
~People leave the oddest things behind. / Like what? / Mostly their boots. I've got nine.
Who looks after you, if you're hurt? / We look after us. / Is that enough? / It has been so far.
~We found a tooth this long. / What from? / We didn't stay to ask.
Would you ever join a guild? / Would I have to get up early? / Yes. / Then no.
# met.home met guildfolk
Where are you from, before all this? / A small place. You'd have to be lost to find it. / I'd like that.
~Have you got anybody at home? / A few. They think I do sums. / Mine know. They worry.
What would you be, if you weren't this? / Dry. / I'd be asleep.
~I promised I'd bring something back. / What? / Me, mostly.
[under] Do you miss it? / What, home? Only at night. / It's always night down here. / That's the trouble.
# met.food met
~Have you got any bread? / A bit. / I've got cheese. / ...Sit down. Sit down.
What do you eat, down here? / Whatever's in the bag. / What's in the bag? / I've stopped looking.
~Is that {a.food} I can smell? / I wish. It's my glove.
What do you want most, right now? / {b.food}. Hot. / Don't. I'd only just stopped.
# met.samecls met samecls
You do what I do. / I do. How's your back? / Terrible. How's yours? / Terrible.
~Who taught you to stand like that? / An angry little man. / Mine was angry too! Tall, though.
Do they thank you, your lot? / Sometimes. / Which times? / When I sit down in front of them.
~Do your hands ache in the morning? / Every morning. / Warm water. And complain loudly.
# met.near met plain near
Did you hear that? / Yes. / One of yours? / Mine don't click.
~Stop talking. / You're talking. / I'm whispering. It's different.
There's something round there. / After you. / I wasn't offering.
~How many, do you think? / More than one. / That's not a number. / It's enough of one.
# met.down met plain down
~Is that one of yours? / Yes. / Go to them. We'll watch the way. / ...Thank you.
We've somebody down. / We saw. Do you need hands? / Just quiet. / You'll have it.
# met.shaken met shaken
~Yours looks a bit pale. / It's been a long day. / Tell them it's nearly over. / Is it? / No.
# met.deep met deep under
Have you ever been this far down? / Once. / What was it like? / Shorter, on the way back.
~My ears have gone funny. / Swallow. / ...Oh, that's better. Have you always known that?
Do you think there's a bottom? / There's always a bottom. That's what worries me.
# met.dark met dark
~You've no light! / We noticed. / Stand by us. We've got half a one.
Can I share your light? / If you hold it. My arm's gone dead.
# met.loot met loot
~Ooh. What's that? / Ours. / I only said ooh.
Anything good in yours? / A spoon. / Is it a good spoon? / It's bent in a good way.
~Can I just hold it? / No. / Just for a moment. / That's how it starts.
# met.rest met rest
Is this seat taken? / It's a rock. / Is this rock taken? / Go on.
~We never sit down. / Never? / Our leader says it makes us slow. / Is your leader looking?
# met.floor met floor
~After you. / No, after you. / We'll be here all night. / ...Together, then.
Was the last one as bad as this? / Worse. It had a smell. / This has a smell. / That's us.
# met.three met three
A: Who's in charge of you? B: Nobody. C: Is that allowed? B: It's lovely. You should try it.
B: Do your lot always argue? A: We don't argue. C: We do. A: We don't. B: I see.
C: They seem nice. A: They can hear you. B: We are nice. C: Good. Then I meant it.
A: Have you got enough water? B: Have you? C: We've plenty. A: We haven't. C: ...We've some.
B: One of you snores. A: We haven't slept. B: Awake, then. C: That's how I breathe.
C: What's that badge mean? B: It's a bird. A: I thought it was a boot. B: Everybody does.
# their.plain theirs
Are they looking? / Who? / Them. / One is. Look busy.
Stand up straight. There's another guild. / I am straight. / Then stand up quieter.
I like their lamp. / Our lamp's fine. / Our lamp's fine. I like theirs.
Do we know them? / I waved at one of them once. / Did they wave back? / I had a sack on my head.
Did you pack the rope? / You packed the rope. / ...Let's not need the rope.
My foot's wet. / Which one? / The one I was proud of.
What are we meant to be looking for? / You weren't listening, were you? / I was listening. I wasn't hearing.
You said it was this way. / It was this way. It's moved.
Don't tell them we got lost. / We didn't get lost. / That's the spirit.
How do I look? / Muddy. / Brave muddy or just muddy? / ...Brave.
They've got one more than us. / They've got two. One's behind the pillar. / Oh. Hello.
Can we go home after this? / After this we've another one. / Another what? / Don't make me say it.
You're humming. / It's so nothing creeps up on us. / It's so everything knows where we are.
I've got a stone in my boot. / Take it out. / I've got used to it. It's company.
# their.life theirs
Did you write to your mother? / I sent her a drawing. / Of what? / Me, with a hat on.
I'm giving up onions. / Why? / So people stand nearer.
When we're old, let's have a boat. / You can't swim. / That's what the boat's for.
What did you dream? / I was a goose. / A good goose? / An important one.
You never gave me my scarf back. / I'm wearing it. / I know. I'm looking at it.
Is it your birthday soon? / It was last week. / ...I knew that. I was waiting.
You talk in your sleep, you know. / What do I say? / You haggle.
What's for supper? / You're cooking. / ...What do you want for supper?
If I had a garden, I'd do nothing in it. / You do nothing now. / But in a garden.
I've started counting stairs. / How many so far? / I lost my place when you asked.
Do you think I've got a kind face? / From the side. / Which side? / Turn round. ...No, the other one.
My sister's had her baby. / What's it like? / Red. Cross. They've named it after me.
# their.mates theirs
That's twice you've saved me this week. / Three times. / When was the third? / I'll tell you when you're older.
Lend me your cloth. / Where's yours? / It's holding my boot on.
You go first this time. / I went first last time. / And look how well that went!
You're very quiet. / I'm thinking. / What about? / Whether I shut the gate.
If anything jumps out, I'm behind you. / If anything jumps out, I'm behind you. / Then who's in front?
What did the master say about this place? / Be careful. / Is that all? / And bring back the bucket.
Do you ever think about doing something else? / Every time it drips on me.
I owe you a drink. / You owe me four. / Then one more won't matter.
# their.withus theirs with
They're not so bad, are they? / Shh. They'll hear. / Good. They're not so bad.
They share their bread. / Do they? / They gave me the soft bit.
I like how they do the doors. / What's wrong with how we do doors? / We use your head.
Do we have to go back to our own lot after? / We are our own lot. / Oh. Yes.
Try to keep up with them. / I am keeping up. / You're keeping behind. / That's a sort of up.
Which one do you like best? / The tall one. / They're all tall. / You're just short.
Mind your manners. We're company. / I've wiped my feet. / In a dungeon? / I was nervous.
Did you thank them? / I nodded. / Nod harder.
# their.watching theirs watching
See? They check the corners. / We check corners. / We check corners with our faces.
What are they doing now? / Standing. / Is that part of it? / Must be. Write it down.
Bet you they go left. / Bet you they go right. / What if they sit down? / Then nobody wins.
We could just ask how they do it. / And look like we don't know? / ...Keep watching.
That was neat. / We could do that. / We couldn't. / We could do some of that.
# their.followed theirs followed
I told you we were late. / We're not late. They're early. / They've done six rooms! / Very early.
Did we miss anything? / All of it, by the look. / Good. I've got a cold.
Whose idea was the second breakfast? / Yours. / It was a good breakfast, though.
# their.hunters theirs hunters
Half each? / Half each. / And the small bit left over? / We'll fight for it, as usual.
We should've gone to the other one. / You said the other one was haunted. / This one's got people. It's worse.
Don't show them the good bag. / Which is the good bag? / ...Give me both bags.
Remember when we found that crown? / It was a barrel hoop. / It was a crown for a week.
What'll you do with your share? / A roof. / You always say a roof. / I always need a roof.
# their.raider theirs s.raider
No taking things. We're guests. / It was on the floor. / It was on their floor.
Smile at them. / I am. / That's not... Stop. Stop smiling.
They've left that bag open. / Leave it. / I am leaving it. I'm just leaving it slowly.
# their.trader theirs s.trader
What do you think that's worth? / The chest? / The hinges. / Ooh. The hinges.
Write down the candles. / They're not our candles. / Write down that they're not ours, then.
Did you keep the receipt? / For what? / For all of it.
# their.builder theirs s.builder
Look at the join on that. / Lovely. / You could cry. / I'll wait till we're out.
Who puts a stair there? / Somebody who hated knees.
That wants a prop under it. / We haven't got a prop. / Then don't sneeze.
# their.glory theirs s.glory
How shall we tell this one? / Shorter than last time. / They clapped last time. / They'd nodded off. It was the hands.
Was I heroic just then? / You tripped. / Heroically? / ...You got up well.
They'll have heard of us, surely. / They asked if we were the cooks.
# their.warm theirs guildfolk warm
Oh, it's them! I like them. / Don't run. / I'm not running. I'm walking well.
They remembered my name. / They said "you there". / It was how they said it.
# their.cold theirs guildfolk cold
Don't turn your back. / They're eating a biscuit. / That's how it starts.
Are we being rude to them? / A bit. / Rude enough? / Frown more.
Which of them was it, last time? / That one. No. That one. / So we're cross with all of them. / To be safe.
# their.needy theirs m.needy plain
How's the leg? / Still there. / Good. Keep it that way.
Not much further. / You said that before. / It was true before, as well.
You could've left me. / And carry both bags? Don't be daft.
# their.near theirs plain near
Shh. / I didn't say anything. / You were about to.
Get behind the wall. / Which wall? / The one I'm behind.
# their.fought theirs fought
Are you hurt? / My pride. / Where is it? I'll put something on it.
Did you see me? / I had my eyes shut. / Again? / It's how I aim.
That's my good shirt gone. / That was your good shirt?
Nobody say it was easy. / It wasn't easy. / I know. But nobody say it was.
# their.rest theirs rest
Don't fall asleep. / I'm resting my eyes. / You're resting your whole head.
Budge up. / There's a whole floor! / You've got the warm bit.
# their.loot theirs loot
They found that quickly. / We walked straight past it. / I thought it was a table.
# their.deep theirs deep under
How far down are we? / Don't ask. / That far? / I said don't ask.
# their.three theirs three
A: Everybody here? B: Yes. C: Yes. A: Then who's that? C: That's the other lot. A: Oh. Evening.
B: I'm hungry. C: You had mine. B: I'm hungry again. A: You're not having mine.
A: Who's got the map? B: Not me. C: Not me. A: ...It'll be on the table, then. At home.
C: Can I go in front today? A: No. B: Let them. A: Last time we ended up in a pond.
A: Heads up, chins out. B: Why? A: Company. C: I've got crumbs. A: Chins in, then.
[guildfolk] B: Do we look like a proper guild? A: From far off. C: Tell them to stand back.
C: I had a thought. B: Oh dear. A: Let's hear it. C: It's gone. You frightened it.
A: One of you's treading on my cloak. B: Not me. C: Not me. A: ...It's caught on a nail. As you were.
# their.samehome theirs three guildfolk
B: When do we eat? A: When we're out. C: When are we out? A: When we've eaten what we've got.
C: Will the others have kept us supper? A: They always say so. B: They always eat it, too.
`;
