/* Friends in a dungeon: who they are to each other, others along with them, and nobody at all (sim/deeptalk.js has the
   format). Private. */
export default `
# new.names strangers
Sorry, I've forgotten your name. / {b.name}. / {b.name}. Right. I knew that. / You didn't. / No.
So, where are you from? / {b.home}. / Oh, right. / Do you know it? / No.
Have you been with a guild before? / Sort of. / Sort of? / There were two of us.
Do you want to walk in front or behind? / I don't mind. / I don't mind either. / ...After you. / No, after you.
Is there anything I should know? / About what? / About you. / I'm no good before breakfast. / Good to know.
You can say if I'm doing it wrong. / You're not. / But you'd say. / I'd say.
I'm {a.name}, by the way. / You said. / Did I? / Twice.
What did they tell you about me? / That you were all right. / Just that? / That's quite a lot, from them.
Sorry. Was that your foot? / It's fine. / Sorry. / It's fine, honestly. / Sorry.
Do you always whistle? / Only when I'm nervous. / Are you nervous? / Who's whistling?
[did.new.names] I remembered it. / What? / Your name. {b.name}. / Well done.
[did.new.names] So, two of you? / What? / The other guild. / Oh. He got married.
# new.stiff strangers
Nice sword. / Thanks. It's borrowed. / Oh. Nice borrowing.
Do you... / Were you... / Sorry, you go. / No, you.
It's a bit damp. / It is. / ... / Quite damp.
You've done this a lot, then? / A few times. You? / A few times. / ... / Good.
Do you like {a.food}? / It's all right. / I love it. / I can tell.
Are you always this quiet? / Until I'm not.
[did.new.stiff] Less damp, this bit. / It is, isn't it?
[did.new.stiff] I've been thinking, and I do like it. {a.food}. / I knew you would!
# new.help a.new !b.new
What do I do if it all goes wrong? / Stand near somebody big. / Which one's the big one? / You'll know.
Is it always like this? / Like what? / This. / No. Sometimes it's bad.
Does everybody here know each other? / They do now.
Is that seat, I mean, is that anybody's bit of wall? / Sit down. / I didn't want to take somebody's place. / Sit down!
Did I hold it wrong? / Hold what? / The... all of it. / You held it fine. You can put it down now, though.
~How are you finding it? / Good. Wet. / That's about it, yes.
They all laughed before and I didn't get it. / The bit about the barrel? / Yes. / You had to be there. Next time you'll have been.
[did.new.help] ~Get it yet? / The barrel? / Yes. / No, but I'm laughing anyway.
[did.new.help] I sat down. / I saw. / Nobody minded. / Nobody ever minds.
# friend.know friend
You're doing the thing. / What thing? / Pretending you're not tired.
You've got that voice on. / What voice? / The one before you do something daft.
I know what you're going to say. / Go on, then. / You're going to say you're not hungry. / ...I'm a bit hungry.
What's wrong? / Nothing. / What's wrong? / ...I'll tell you later. / All right.
I saved you the good bit. / Did you? / I ate half of it. But it was the good bit.
Do you want company, or do you want quiet? / Can I have both? / Move over, then.
That laugh. / What laugh? / That one. I could find you anywhere by it.
You had the last one yesterday. / Are you keeping count? / I'm always keeping count.
You're walking on my side. / It's not your side. / It's been my side for ages!
You never told me what happened with the... / Because it's embarrassing. / So tell me. / ...It fell in the well.
[did.friend.know] Is it later yet? / Is what? / You said you'd tell me later. / ...I'm just a bit low. That's all it is. / All right. I'm here.
[did.friend.know] What fell in the well? / The hat. / The good one? / The good one.
# friend.close close
Promise me something. / What? / I haven't thought of it yet. Just promise. / ...Fine.
If I start being an idiot, tell me. / When have I not? / True.
I'm glad it's you. / What is? / Just generally.
I had a whole speech ready for when you came back yesterday. / What was it? / It was mostly swearing.
You know you can talk to me. / I know. / You never do, though. / I'm talking now. / About socks!
Would you have picked me? If you didn't know me? / For what? / For this. / No. You look like trouble. / ...Fair.
I never had anyone to share jokes with, before. / You've still got only the one joke. / It's got better with you in it.
[did.friend.close] I've thought of it. / What? / The promise. No more going in alone. / ...That's a proper one. / You said yes already.
[did.friend.close] It is the one joke, you know. / Do you want to hear it? / Go on.
# friend.old friend
How long have we known each other? / I don't know. How old's that hat? / Longer than the hat. / That's a while, then.
Do you remember when we met? / You were rude. / I was shy! / You were shy very loudly.
We've never once had a proper holiday. / What would we do? / Sit. / We could sit here. / Not here!
Everyone thinks we're cross with each other. / Are we? / I'm not. Are you? / Only about the spoon.
[did.friend.old] I wasn't rude. / You called me a post. / I thought you were a post! It was dark!
[did.friend.old] If we did go. On holiday. / Yes? / I'd want a window.
# odds.sharp odds
What? / I didn't say anything. / You breathed.
Are you going to help? / You looked like you had it. / I didn't. / I could see that, too.
After you. / No. After you. / I'm not walking in front of you.
You could say thank you. / For what? / Forget it.
Is there a problem? / No. / Good. / Good.
You're standing in my light. / It's not your light.
I heard what you said. / Good. I said it quite clearly.
Let's just get this done. / Fine. / Fine.
You always do that. / Do what? / Turn round when I'm talking. / ... / There! That!
[did.odds.sharp] Are we still not talking? / I'm not not talking. / Right. / Right.
[did.odds.sharp] You breathed again. / I'm going to keep doing it.
# odds.thaw odds
I was out of order, before. / When? / You know when. / ...A bit. / I'm not saying it again.
Do you want some of this? / From you? / It's just bread.
Good hit, that. / Was that nice? / Don't make a fuss.
I don't hate you, you know. / I know. / I just find you really annoying. / That's all right. I find you annoying as well.
Why don't we get on? / I don't know. You had that face when I met you. / It's my only face!
[did.odds.thaw] It was good bread. / There's a bit left. / ...Go on, then.
[did.odds.thaw] It's not that bad, actually. / What isn't? / Your face. / I'll try and live up to it.
# same.trade samecls
Do you hold yours like that? / Like what? / With the thumb. / I've always done the thumb. / Huh.
Who taught you? / A woman with one eye. / Mine had one ear! / Between them they'd nearly make one.
Swap for a bit? / No. / Just to feel the weight. / You'd get used to it. Then where would I be?
You do that better than me. / I don't. / You do. Don't tell anyone I said.
Do they always ask you if it's heavy? / Always! / What do you say? / I say it's heavy.
[did.same.trade] I tried it with the thumb. / And? / ...I dropped it. / Give it a week.
# low.mood a.low plain
~Hey. / What? / Nothing. Just, hey.
I'm not much company. / You don't have to be.
~Do you want to talk about it? / No. / Do you want me to talk about something else? / ...Yes. / Right. So, there's these two sheep.
I'm just tired. / Tired tired? / ...The other sort.
~You don't have to be cheerful for us. / Good. / You can walk next to me and be miserable. / Thanks.
I keep waiting to feel better. / It doesn't come if you watch it. Same as the kettle.
[did.low.mood] ~Still here. / I know. I can hear you. / Good.
[did.low.mood] What happened with the sheep? / What sheep? / You had two sheep! / I hadn't thought any further than the sheep.
# scars a.scar
Does that one hurt? / Which? / The old one. / When it's cold. Or when people ask.
~Can I see it? / You've seen it. / I like it. It looks like a fish.
Mine itches before something happens. / Is it itching now? / It's always itching.
[did.scars] ~How's the fish? / Quiet.
# fear.said any
Everybody's scared of something. What's yours? / {b.fear}. / Really? / Don't you dare tell them.
You're not scared of {b.fear}, are you? / Who told you? / You did. You were asleep.
If there was {a.fear} in here, right now. What would you do? / Look after you, I suppose.
Would you hold my hand if there was {a.fear}? / Would you want me to? / I'd want you to not mention it.
I used to be scared of everything. Now it's just {a.fear}. / That's good going. / It's very tidy.
[did.fear.said] I didn't tell anyone. / Tell them what? / About {b.fear}. / You're telling everyone now!
[did.fear.said] Close your eyes a minute. / Why? / Don't ask. Is it {b.fear} you don't like? / ...What have you seen?
# allies.with allies
Do we know them? / Sort of. / Do we like them? / Give it till supper.
They've got better boots than us. / Everyone's got better boots than us.
Did you see their cook's bag? They've got a cook. / We've got you. / I know. I'm just saying they've got a cook.
Stand up straight. / Why? / They're standing up straight!
It's odd, having somebody else's back in front of me. / Nice, though. / Yes. Louder, but nice.
One of them winked at me. / Which? / I'm not saying. / It was dust. / It was not dust!
Be nice. / I am being nice. / You're counting their arrows.
They're quicker than us. / They're showing off. / ...Walk a bit faster.
[did.allies.with] Did they wink again? / I'm not looking. / You are looking. / A bit.
[did.allies.with] They're all right, actually. / I said give it till supper.
# guest.with guest
Keep between us. / I was talking to our friend, there. / So was I. You walk too close to the edge.
Are they managing? / Better than I did, my first time. / You were sick. / That's what I'm saying.
We can't swear with company. / Since when? / Since they looked at me.
Somebody ask if they're thirsty. / You ask. / I'll scare them. / Smile, then. ...No. I'll ask.
Slow down, they've got little legs. / They've got ordinary legs. You've got long ones.
[did.guest.with] Did you ask? / I did. They said yes, please. / Please! Did you hear that, everyone?
# few.left few !alone !down
It's roomy, like this. / Too roomy.
There's not many of us, is there? / There's enough. / Is there? / I'm counting you twice.
I keep turning round to say something to someone who's not here. / Say it to me. / It won't make sense to you. / Nothing you say does.
Who's going to carry the... / You are. / And the... / That, too.
[did.few.left] What was it? / What? / The thing you wanted to say. / Oh. Just that it smells of old socks in here.
# many.here many
Are we all here? / I think so. / Count. / I'm not counting, they keep moving.
There's too many elbows in this. / Whose is that one? / Mine! It's attached!
You can't hear yourself think with this lot. / What do you want to think? / I'll never know now.
It's nice, having a crowd. / Till it's time to eat.
Who's at the back? / I'm at the back. / I thought I was at the back! / Then who's behind me?
[did.many.here] I counted. / How many? / One too many. / Did you count yourself? / ...Twice.
# late.long late
How long have we been in here? / Don't. / I just want to know. / Longer than we said.
What day is it? / It's today. / Is it still, though?
I've forgotten what my own bed looks like. / Flat. With a blanket. / That's the one.
My nails have grown. / Is that how you're telling the time? / It's more use than asking you.
I've told you all my stories. / Start again from the first one. / You'd listen? / I wasn't listening the first time.
They'll be wondering about us. / Let them wonder. We'll walk in and say, what?
We've been in here so long I've started to like that wall. / Which? / See, I can't even show you. It's gone.
I'm down to my last clean thing. / What is it? / A handkerchief.
[did.late.long] What's the first story again? / The goat. / Oh, I like the goat.
[did.late.long] Is it still today? / I'd say it's gone tomorrow.
# night.hour night under
It'll be dark up there now. / It's dark down here. / It's a different dark. That one's got stars.
They'll all be in bed. / Lucky things. / With the fire banked up. / Stop.
I always get chatty at this time of night. / I've noticed. / Do you mind? / ...No. Keep going. It keeps me awake.
Yawn again and I'll start. / I'm not... / There. Now look what you've done.
[did.night.hour] Still awake? / I'm walking! / That doesn't mean anything, with you.
# day.hour day under
It's a proper day up there and we're down here. / There'll be another one.
The baker'll be sweeping up about now. / Which baker? / All of them.
I'd be on a wall somewhere, with my sleeves up. / Doing what? / Being on a wall.
[did.day.hour] How's your wall? / Sunny. Thank you for asking.
# early.start early
Did you lock up? / Lock what up? / I don't know. I always feel like I should've locked something.
Has everybody been? / Been where? / You know. Been.
Fresh as a daisy. / Are you? / No. I'm just saying it early while it's funny.
Did you remember the... / Yes. / You don't know what I was going to say. / I remembered it, though.
Here we go again. / Here we go. / ... / I had a much nicer coat last time.
It always smells the worst right at the start.
[did.early.start] I remembered it. / What? / What you'd forgotten. It was the spoon.
# long.way long
Are we going round in a circle? / No. / I've seen that stone. / It's a different stone. / It's got the same face!
If my legs could talk. / What would they say? / I couldn't repeat it.
We've been going ages. / It's not that long. / You always say that when it's long.
Do you ever just stop hearing yourself walk? / And then you notice. / And then it's all you can hear! / ...Thanks for that.
[did.long.way] There's that stone again. / Wave to it.
[did.long.way] Clomp, clomp, clomp. / Stop it.
# deep.down deep under
It's a long way back up. / Don't think about up.
Would you live here? / For how much? / For nothing. / For nothing? No!
Everything's heavier here. / That's your bag. / It's the same bag! / You keep putting things in it.
[did.deep.down] All right. For how much? / What? / To live here. / A year? With a window? / There's no window. / Then no.
# grand.place grand
Look at the size of it. / You could keep a cow in here. / You could keep all the cows.
Who dusts it? / Look around you. Nobody.
I feel like I ought to take my hat off. / Then you'd be cold. / Cold and polite.
Say something. / Why? / I want to hear how long it takes to come back. / ...Hello. / ... / That's enormous.
How many people do you think it took? / All of them.
[did.grand.place] I found where they'd have the cows. / Where? / That end. Nice light.
# alone.walk solo alone
Right. Just me, then.
Left. No. Left. Yes.
Talk to yourself, why not. Nobody's here to mind.
It's fine. It's just walking. You've done walking.
If I get out of this I'm having two suppers.
Don't look back. ...I looked back.
They'd laugh if they saw me now. I'd let them.
One foot. Other foot. That's all it is.
I should have learned a longer song.
Somebody ought to know I'm in here. I ought to have said it louder.
# mutter.self solo !alone
Where did I put it...
Not that pocket. Not that one. Not... there you are.
Ow. Stupid step.
...and then I'd say, well, if that's how you feel...
Did I shut the gate?
Butter. That's what I forgot.
Fourteen. No. Thirteen.
Come on, feet.
Who ties a knot like that? Oh. I did.
Mm. No. Mm. ...No.
I should have said that. That would've been good.
That's going to bruise.
If the bed's by the window, then the chair... no.
Smells like my old boots in here.
Oh, I know who it was! ...No, I don't.
Just going to... there. Better.
What was I humming?
I had two of those.
Bless me. Nobody? Fine.
`;
